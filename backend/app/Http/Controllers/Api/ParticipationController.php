<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BudgetHearing;
use App\Models\LegislativeFeedback;
use App\Models\LegislativeItem;
use App\Models\ParticipationAudit;
use App\Models\Petition;
use App\Models\PetitionSignature;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ParticipationController extends Controller
{
    // --- PETITIONS ---

    public function petitions(Request $request): JsonResponse
    {
        $query = Petition::with(['creator']);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        } else {
            // Default public view shows published & quorum reached
            if (! $request->user() || $request->user()->role === 'Citizen') {
                $query->whereIn('status', ['PUBLISHED', 'QUORUM_REACHED', 'CLOSED']);
            }
        }

        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }

        if ($request->filled('county')) {
            $query->where('county', $request->county);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('summary', 'like', "%{$search}%")
                  ->orWhere('target_authority', 'like', "%{$search}%");
            });
        }

        $petitions = $query->orderBy('created_at', 'desc')->paginate($request->input('limit', 12));

        return response()->json([
            'success' => true,
            'data' => $petitions->items(),
            'pagination' => [
                'total' => $petitions->total(),
                'page' => $petitions->currentPage(),
                'limit' => $petitions->perPage(),
                'totalPages' => $petitions->lastPage(),
            ],
        ]);
    }

    public function myPetitions(Request $request): JsonResponse
    {
        $limit = min(max((int) $request->input('limit', 10), 1), 50);
        $participations = PetitionSignature::query()
            ->where('user_id', $request->user()->id)
            ->with(['petition:id,title,summary,category,county,status,opening_date,closing_date,quorum_requirement,total_signatures,verified_signatures'])
            ->orderByDesc('signed_at')
            ->paginate($limit);

        return response()->json([
            'success' => true,
            'data' => $participations->getCollection()->map(function (PetitionSignature $signature) {
                $petition = $signature->petition;

                return [
                    'id' => $signature->id,
                    'petition_id' => $signature->petition_id,
                    'petition' => [
                        'id' => $petition->id,
                        'title' => $petition->title,
                        'summary' => $petition->summary,
                        'category' => $petition->category,
                        'county' => $petition->county,
                        'status' => $petition->status,
                        'opening_date' => $petition->opening_date,
                        'closing_date' => $petition->closing_date,
                        'quorum_requirement' => $petition->quorum_requirement,
                        'total_signatures' => $petition->total_signatures,
                        'verified_signatures' => $petition->verified_signatures,
                    ],
                    'signed_at' => $signature->signed_at,
                ];
            })->values(),
            'pagination' => [
                'total' => $participations->total(),
                'page' => $participations->currentPage(),
                'limit' => $participations->perPage(),
                'totalPages' => $participations->lastPage(),
            ],
        ]);
    }

    public function showPetition(Request $request, int $id): JsonResponse
    {
        $petition = Petition::with(['creator', 'moderator'])->findOrFail($id);

        $hasSigned = false;
        $userSignature = null;
        if ($request->user()) {
            $sig = PetitionSignature::where('petition_id', $petition->id)
                ->where('user_id', $request->user()->id)
                ->first();
            if ($sig) {
                $hasSigned = true;
                $userSignature = [
                    'id' => $sig->id,
                    'createdAt' => $sig->signed_at?->toISOString(),
                    'signedAt' => $sig->signed_at?->toISOString(),
                ];
            }
        }

        $data = $petition->toArray();
        $data['hasSigned'] = $hasSigned;
        $data['hasUserSigned'] = $hasSigned;
        $data['userSignature'] = $userSignature;

        return response()->json([
            'success' => true,
            'data' => $data,
        ]);
    }

    public function storePetition(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'summary' => 'required|string|max:500',
            'description' => 'required|string',
            'purpose' => 'required|string',
            'category' => 'required|string|max:100',
            'county' => 'nullable|string|max:100',
            'subCounty' => 'nullable|string|max:100',
            'sub_county' => 'nullable|string|max:100',
            'targetAuthority' => 'nullable|string|max:255',
            'target_authority' => 'nullable|string|max:255',
            'requestedAction' => 'nullable|string',
            'requested_action' => 'nullable|string',
            'supportingInformation' => 'nullable|string',
            'supporting_information' => 'nullable|string',
            'closingDate' => 'nullable|date|after:today',
            'closing_date' => 'nullable|date|after:today',
            'quorumRequirement' => 'nullable|integer|min:1',
            'quorum_requirement' => 'nullable|integer|min:1',
        ]);

        $closingDate = $validated['closingDate'] ?? $validated['closing_date'] ?? now()->addDays(60);
        $targetAuthority = $validated['targetAuthority'] ?? $validated['target_authority'] ?? 'County Government';
        $requestedAction = $validated['requestedAction'] ?? $validated['requested_action'] ?? $validated['summary'];

        $petition = Petition::create([
            'title' => $validated['title'],
            'summary' => $validated['summary'],
            'description' => $validated['description'],
            'purpose' => $validated['purpose'],
            'category' => $validated['category'],
            'county' => $validated['county'] ?? null,
            'sub_county' => $validated['subCounty'] ?? $validated['sub_county'] ?? null,
            'target_authority' => $targetAuthority,
            'requested_action' => $requestedAction,
            'supporting_information' => $validated['supportingInformation'] ?? $validated['supporting_information'] ?? null,
            'opening_date' => now(),
            'closing_date' => $validated['closingDate'] ?? $validated['closing_date'] ?? now()->addDays(60),
            'quorum_requirement' => $validated['quorumRequirement'] ?? $validated['quorum_requirement'] ?? 50,
            'status' => 'PENDING_REVIEW',
            'created_by' => $request->user()->id,
        ]);

        ParticipationAudit::create([
            'entity_type' => 'PETITION',
            'entity_id' => $petition->id,
            'actor_id' => $request->user()->id,
            'action' => 'CREATED',
            'metadata' => ['title' => $petition->title],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Petition submitted for moderation review.',
            'data' => $petition,
        ], 201);
    }

    public function updatePetition(Request $request, int $id): JsonResponse
    {
        $petition = Petition::findOrFail($id);

        if ($petition->created_by !== $request->user()->id && $request->user()->role === 'Citizen') {
            abort(403, 'Unauthorized.');
        }

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'summary' => 'sometimes|string|max:500',
            'description' => 'sometimes|string',
            'requestedAction' => 'sometimes|string',
        ]);

        $petition->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Petition updated.',
            'data' => $petition,
        ]);
    }

    public function moderatePetition(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|string|in:PUBLISHED,REJECTED,ARCHIVED',
            'reason' => 'nullable|string',
        ]);

        $petition = Petition::findOrFail($id);

        $petition->update([
            'status' => $validated['status'],
            'rejection_reason' => $validated['status'] === 'REJECTED' ? ($validated['reason'] ?? 'Did not meet moderation criteria') : null,
            'moderated_by' => $request->user()->id,
            'moderated_at' => now(),
        ]);

        ParticipationAudit::create([
            'entity_type' => 'PETITION',
            'entity_id' => $petition->id,
            'actor_id' => $request->user()->id,
            'action' => "MODERATED_{$validated['status']}",
            'metadata' => ['reason' => $validated['reason'] ?? null],
        ]);

        return response()->json([
            'success' => true,
            'message' => "Petition {$validated['status']}.",
            'data' => $petition,
        ]);
    }

    public function signPetition(Request $request, int $id): JsonResponse
    {
        $petition = Petition::findOrFail($id);

        if (! in_array($petition->status, ['PUBLISHED', 'QUORUM_REACHED'])) {
            return response()->json([
                'success' => false,
                'message' => 'This petition is not currently open for signatures.',
            ], 400);
        }

        $user = $request->user();

        $existing = PetitionSignature::where('petition_id', $petition->id)
            ->where('user_id', $user->id)
            ->first();

        if ($existing) {
            return response()->json([
                'success' => false,
                'message' => 'You have already signed this petition.',
            ], 409);
        }

        $isVerifiedSigner = $user->identity_status === 'VERIFIED';

        $quorumResult = DB::transaction(function () use ($petition, $user, $request, $isVerifiedSigner) {
            PetitionSignature::create([
                'petition_id' => $petition->id,
                'user_id' => $user->id,
                'county' => $user->county ?? 'Nairobi',
                'ward' => $user->ward,
                'is_anonymous' => (bool) $request->input('isAnonymous', false),
            ]);

            $total = PetitionSignature::where('petition_id', $petition->id)->count();
            $verified = PetitionSignature::where('petition_id', $petition->id)
                ->whereHas('user', fn ($q) => $q->where('identity_status', 'VERIFIED'))
                ->count();

            $quorumReached = $verified >= $petition->quorum_requirement;
            $newStatus = $quorumReached ? 'QUORUM_REACHED' : $petition->status;

            $petition->update([
                'total_signatures' => $total,
                'verified_signatures' => $verified,
                'status' => $newStatus,
            ]);

            ParticipationAudit::create([
                'entity_type' => 'PETITION',
                'entity_id' => $petition->id,
                'actor_id' => $user->id,
                'action' => 'SIGNED',
                'metadata' => [
                    'signatures' => $total,
                    'verified' => $verified,
                    'isVerifiedSigner' => $isVerifiedSigner,
                ],
            ]);

            return [
                'totalSignatures' => $total,
                'verifiedSignatures' => $verified,
                'quorumRequirement' => $petition->quorum_requirement,
                'quorumReached' => $quorumReached,
            ];
        });

        return response()->json([
            'success' => true,
            'message' => 'Petition signed successfully.',
            'data' => [
                'petition' => $petition->fresh(),
                'isVerifiedSigner' => $isVerifiedSigner,
                'quorumResult' => $quorumResult,
            ],
        ]);
    }

    public function withdrawSignature(Request $request, int $id): JsonResponse
    {
        $petition = Petition::findOrFail($id);
        $user = $request->user();

        $signature = PetitionSignature::where('petition_id', $petition->id)
            ->where('user_id', $user->id)
            ->firstOrFail();

        $quorumResult = DB::transaction(function () use ($petition, $signature, $user) {
            $signature->delete();
            $total = PetitionSignature::where('petition_id', $petition->id)->count();
            $verified = PetitionSignature::where('petition_id', $petition->id)
                ->whereHas('user', fn ($q) => $q->where('identity_status', 'VERIFIED'))
                ->count();

            $quorumReached = $verified >= $petition->quorum_requirement;

            $petition->update([
                'total_signatures' => $total,
                'verified_signatures' => $verified,
                'status' => (! $quorumReached && $petition->status === 'QUORUM_REACHED') ? 'PUBLISHED' : $petition->status,
            ]);

            ParticipationAudit::create([
                'entity_type' => 'PETITION',
                'entity_id' => $petition->id,
                'actor_id' => $user->id,
                'action' => 'SIGNATURE_WITHDRAWN',
            ]);

            return [
                'totalSignatures' => $total,
                'verifiedSignatures' => $verified,
                'quorumRequirement' => $petition->quorum_requirement,
                'quorumReached' => $quorumReached,
            ];
        });

        return response()->json([
            'success' => true,
            'message' => 'Signature withdrawn.',
            'data' => [
                'quorumResult' => $quorumResult,
            ],
        ]);
    }

    public function signatures(int $id): JsonResponse
    {
        $signatures = PetitionSignature::where('petition_id', $id)
            ->with(['user' => fn ($q) => $q->select('id', 'full_name', 'county')])
            ->orderBy('signed_at', 'desc')
            ->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $signatures->items(),
            'pagination' => [
                'total' => $signatures->total(),
                'page' => $signatures->currentPage(),
                'limit' => $signatures->perPage(),
                'totalPages' => $signatures->lastPage(),
            ],
        ]);
    }

    // --- BUDGET HEARINGS ---

    public function hearings(Request $request): JsonResponse
    {
        $query = BudgetHearing::with('creator');

        if ($request->filled('county')) {
            $query->where('county', $request->county);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $hearings = $query->orderBy('hearing_date', 'asc')->paginate($request->input('limit', 15));

        return response()->json([
            'success' => true,
            'data' => $hearings->items(),
            'pagination' => [
                'total' => $hearings->total(),
                'page' => $hearings->currentPage(),
                'limit' => $hearings->perPage(),
                'totalPages' => $hearings->lastPage(),
            ],
        ]);
    }

    public function showHearing(int $id): JsonResponse
    {
        $hearing = BudgetHearing::with('creator')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $hearing,
        ]);
    }

    public function storeHearing(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'county' => 'required|string|max:100',
            'subCounty' => 'nullable|string|max:100',
            'sub_county' => 'nullable|string|max:100',
            'venue' => 'nullable|string|max:255',
            'hearingDate' => 'nullable|date',
            'hearing_date' => 'nullable|date',
            'documentUrl' => 'nullable|url|max:500',
            'document_url' => 'nullable|url|max:500',
        ]);

        $user = $request->user();
        if ($user && $user->role !== 'Admin' && $user->is_county_liaison && $user->liaison_county && $user->liaison_county !== $validated['county']) {
            return response()->json([
                'success' => false,
                'message' => 'Forbidden: County liaisons can only schedule hearings in their assigned county (' . $user->liaison_county . ').',
            ], 403);
        }

        $hearingDate = $validated['hearingDate'] ?? $validated['hearing_date'] ?? now()->addDays(14);
        $venue = $validated['venue'] ?? 'County Headquarters';

        $hearing = BudgetHearing::create([
            'title' => $validated['title'],
            'description' => $validated['description'],
            'county' => $validated['county'],
            'sub_county' => $validated['subCounty'] ?? $validated['sub_county'] ?? null,
            'venue' => $venue,
            'hearing_date' => $hearingDate,
            'document_url' => $validated['documentUrl'] ?? $validated['document_url'] ?? null,
            'status' => 'SCHEDULED',
            'created_by' => $user->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Budget hearing published.',
            'data' => $hearing,
        ], 201);
    }

    public function updateHearing(Request $request, int $id): JsonResponse
    {
        $hearing = BudgetHearing::findOrFail($id);
        $user = $request->user();

        if ($user && $user->role !== 'Admin' && $user->is_county_liaison && $user->liaison_county && $user->liaison_county !== $hearing->county) {
            return response()->json([
                'success' => false,
                'message' => 'Forbidden: County liaisons can only update hearings in their assigned county (' . $user->liaison_county . ').',
            ], 403);
        }

        $hearing->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Hearing updated.',
            'data' => $hearing,
        ]);
    }

    public function cancelHearing(Request $request, int $id): JsonResponse
    {
        $hearing = BudgetHearing::findOrFail($id);
        $user = $request->user();

        if ($user && $user->role !== 'Admin' && $user->is_county_liaison && $user->liaison_county && $user->liaison_county !== $hearing->county) {
            return response()->json([
                'success' => false,
                'message' => 'Forbidden: County liaisons can only cancel hearings in their assigned county (' . $user->liaison_county . ').',
            ], 403);
        }

        $validated = $request->validate([
            'reason' => 'nullable|string',
            'cancellation_reason' => 'nullable|string',
        ]);
        $reason = $validated['reason'] ?? $validated['cancellation_reason'] ?? 'Cancelled by administrator.';

        $hearing->update(['status' => 'CANCELLED']);

        return response()->json([
            'success' => true,
            'message' => 'Hearing cancelled.',
            'data' => $hearing,
        ]);
    }

    // --- LEGISLATIVE ITEMS & FEEDBACK ---

    public function legislativeItems(Request $request): JsonResponse
    {
        $query = LegislativeItem::query();

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('jurisdiction')) {
            $query->where('jurisdiction', $request->jurisdiction);
        } elseif ($request->filled('level')) {
            $query->where('jurisdiction', $request->level);
        }

        if ($request->filled('search')) {
            $search = '%' . $request->search . '%';
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', $search)
                  ->orWhere('bill_number', 'like', $search)
                  ->orWhere('summary', 'like', $search);
            });
        }

        $items = $query->orderBy('submission_deadline', 'asc')->paginate($request->input('limit', 15));

        return response()->json([
            'success' => true,
            'data' => $items->items(),
            'pagination' => [
                'total' => $items->total(),
                'page' => $items->currentPage(),
                'limit' => $items->perPage(),
                'totalPages' => $items->lastPage(),
            ],
        ]);
    }

    public function showLegislativeItem(int $id): JsonResponse
    {
        $item = LegislativeItem::with(['feedback.user' => fn ($q) => $q->select('id', 'full_name', 'county')])
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $item,
        ]);
    }

    public function storeLegislativeItem(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'billNumber' => 'nullable|string|max:50',
            'bill_number' => 'nullable|string|max:50',
            'reference_code' => 'nullable|string|max:50',
            'title' => 'required|string|max:255',
            'summary' => 'required|string',
            'sponsoringCommittee' => 'nullable|string',
            'sponsoring_committee' => 'nullable|string',
            'sponsoring_body' => 'nullable|string',
            'jurisdiction' => 'nullable|string|in:NATIONAL,COUNTY',
            'level' => 'nullable|string|in:NATIONAL,COUNTY',
            'county' => 'nullable|string|max:100',
            'submissionDeadline' => 'nullable|date',
            'submission_deadline' => 'nullable|date',
            'feedback_deadline' => 'nullable|date',
            'documentUrl' => 'nullable|url|max:500',
            'document_url' => 'nullable|url|max:500',
        ]);

        $billNumber = $validated['reference_code'] ?? $validated['bill_number'] ?? $validated['billNumber'] ?? ('BILL-' . date('Y') . '-' . rand(10, 99));
        $jurisdiction = $validated['level'] ?? $validated['jurisdiction'] ?? 'NATIONAL';
        $deadline = $validated['feedback_deadline'] ?? $validated['submission_deadline'] ?? $validated['submissionDeadline'] ?? now()->addDays(30);
        $sponsoring = $validated['sponsoring_body'] ?? $validated['sponsoring_committee'] ?? $validated['sponsoringCommittee'] ?? null;

        $item = LegislativeItem::create([
            'bill_number' => $billNumber,
            'title' => $validated['title'],
            'summary' => $validated['summary'],
            'sponsoring_committee' => $sponsoring,
            'jurisdiction' => $jurisdiction,
            'county' => $validated['county'] ?? null,
            'submission_deadline' => $deadline,
            'document_url' => $validated['documentUrl'] ?? $validated['document_url'] ?? null,
            'status' => 'OPEN_FOR_INPUT',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Legislative memorandum item published.',
            'data' => $item,
        ], 201);
    }

    public function feedback(Request $request, int $itemId): JsonResponse
    {
        $userId = $request->user()?->id;

        $query = LegislativeFeedback::where('legislative_item_id', $itemId)
            ->with(['user' => fn ($q) => $q->select('id', 'full_name', 'county')])
            ->orderBy('created_at', 'desc');

        if ($userId) {
            $query->where(function ($q) use ($userId) {
                $q->where('moderation_status', 'APPROVED')
                  ->orWhere('user_id', $userId);
            });
        } else {
            $query->where('moderation_status', 'APPROVED');
        }

        $feedback = $query->get();

        return response()->json([
            'success' => true,
            'data' => $feedback,
        ]);
    }

    public function submitFeedback(Request $request, int $itemId): JsonResponse
    {
        $item = LegislativeItem::findOrFail($itemId);

        $request->validate([
            'title' => 'nullable|string',
            'feedbackText' => 'nullable|string',
            'feedback_text' => 'nullable|string',
            'position' => 'nullable|string',
            'stance' => 'nullable|string',
        ]);

        $feedbackText = $request->input('feedbackText') ?? $request->input('feedback_text') ?? $request->input('title') ?? '';
        if (empty($feedbackText)) {
            return response()->json([
                'success' => false,
                'message' => 'Feedback content is required.',
            ], 422);
        }

        $rawPosition = strtoupper($request->input('position') ?? $request->input('stance') ?? 'SUPPORT');
        $position = match ($rawPosition) {
            'OPPOSE' => 'OPPOSE',
            'PROPOSAL', 'AMENDMENT_PROPOSED' => 'AMENDMENT_PROPOSED',
            'NEUTRAL', 'GENERAL_COMMENT' => 'GENERAL_COMMENT',
            default => 'SUPPORT',
        };

        $fb = LegislativeFeedback::create([
            'legislative_item_id' => $item->id,
            'user_id' => $request->user()->id,
            'feedback_text' => $feedbackText,
            'position' => $position,
            'moderation_status' => 'PENDING',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Legislative feedback submitted for review.',
            'data' => $fb,
        ], 201);
    }

    public function moderateFeedback(Request $request, int $feedbackId): JsonResponse
    {
        $request->validate([
            'status' => 'required|string',
        ]);

        $rawStatus = strtoupper($request->input('status'));
        $status = match ($rawStatus) {
            'REJECTED' => 'REJECTED',
            default => 'APPROVED',
        };

        $fb = LegislativeFeedback::findOrFail($feedbackId);
        $fb->update([
            'moderation_status' => $status,
            'moderated_by' => $request->user()->id,
            'moderated_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Feedback status updated.',
            'data' => $fb,
        ]);
    }

    public function stats(): JsonResponse
    {
        $totalPetitions = Petition::count();
        $publishedPetitions = Petition::where('status', 'PUBLISHED')->count();
        $pendingPetitions = Petition::whereIn('status', ['DRAFT', 'SUBMITTED', 'PENDING_REVIEW'])->count();
        $quorumReachedPetitions = Petition::where('status', 'QUORUM_REACHED')->count();
        $totalSignatures = (int) Petition::sum('total_signatures');
        $verifiedSignatures = (int) Petition::sum('verified_signatures');

        $totalHearings = BudgetHearing::count();
        $upcomingHearings = BudgetHearing::where('status', 'SCHEDULED')->count();
        $completedHearings = BudgetHearing::where('status', 'COMPLETED')->count();
        $countiesCovered = BudgetHearing::distinct('county')->count('county');

        $totalBills = LegislativeItem::count();
        $openBills = LegislativeItem::where('status', 'OPEN_FOR_INPUT')->count();

        $totalFeedback = LegislativeFeedback::count();
        $publishedFeedback = LegislativeFeedback::where('moderation_status', 'APPROVED')->count();
        $pendingFeedback = LegislativeFeedback::where('moderation_status', 'PENDING')->count();

        return response()->json([
            'success' => true,
            'data' => [
                'petitions' => [
                    'total' => $totalPetitions,
                    'published' => $publishedPetitions,
                    'pendingReview' => $pendingPetitions,
                    'quorumReached' => $quorumReachedPetitions,
                    'totalSignatures' => $totalSignatures,
                    'verifiedSignatures' => $verifiedSignatures,
                    'signatures' => $totalSignatures,
                ],
                'hearings' => [
                    'total' => $totalHearings,
                    'upcoming' => $upcomingHearings,
                    'completed' => $completedHearings,
                    'countiesCovered' => $countiesCovered,
                ],
                'legislation' => [
                    'total' => $totalBills,
                    'open' => $openBills,
                    'feedbackCount' => $totalFeedback,
                ],
                'feedback' => [
                    'total' => $totalFeedback,
                    'published' => $publishedFeedback,
                    'pendingModeration' => $pendingFeedback,
                ],
                // Backward-compatibility keys
                'totalPetitions' => $totalPetitions,
                'activePetitions' => $publishedPetitions + $quorumReachedPetitions,
                'totalSignatures' => $totalSignatures,
                'scheduledHearings' => $upcomingHearings,
                'openBills' => $openBills,
            ],
        ]);
    }

    public function audits(Request $request): JsonResponse
    {
        $query = ParticipationAudit::with('actor');

        if ($request->filled('entityType')) {
            $query->where('entity_type', strtoupper($request->entityType));
        } elseif ($request->filled('entity_type')) {
            $query->where('entity_type', strtoupper($request->entity_type));
        }

        if ($request->filled('entityId')) {
            $query->where('entity_id', $request->entityId);
        } elseif ($request->filled('entity_id')) {
            $query->where('entity_id', $request->entity_id);
        }

        $audits = $query->orderBy('created_at', 'desc')->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $audits->items(),
        ]);
    }
}

