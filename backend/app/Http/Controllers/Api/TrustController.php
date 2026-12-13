<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Source;
use App\Models\VerificationAudit;
use App\Models\VerificationRecord;
use App\Models\VerificationReference;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TrustController extends Controller
{
    public function sources(Request $request): JsonResponse
    {
        $query = Source::where('is_active', true);

        if ($request->filled('type')) {
            $query->where('source_type', $request->type);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('organization', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        $sources = $query->orderBy('trust_score', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => $sources,
        ]);
    }

    public function showSource(int $id): JsonResponse
    {
        $source = Source::findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $source,
        ]);
    }

    public function storeSource(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'organization' => 'nullable|string|max:255',
            'sourceType' => 'nullable|string',
            'source_type' => 'nullable|string',
            'website' => 'nullable|url|max:500',
            'description' => 'nullable|string',
            'trustScore' => 'nullable|integer|min:1|max:5',
            'trust_score' => 'nullable|integer|min:1|max:5',
        ]);

        $source = Source::create([
            'name' => $validated['name'],
            'organization' => $validated['organization'] ?? null,
            'source_type' => $validated['sourceType'] ?? $validated['source_type'] ?? 'COMMUNITY',
            'website' => $validated['website'] ?? null,
            'description' => $validated['description'] ?? null,
            'trust_score' => $validated['trustScore'] ?? $validated['trust_score'] ?? 3,
            'verification_status' => 'VERIFIED',
            'is_active' => true,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Source registered successfully.',
            'data' => $source,
        ], 201);
    }

    public function updateSource(Request $request, int $id): JsonResponse
    {
        $source = Source::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'organization' => 'nullable|string|max:255',
            'sourceType' => 'nullable|string',
            'source_type' => 'nullable|string',
            'website' => 'nullable|url|max:500',
            'description' => 'nullable|string',
            'trustScore' => 'nullable|integer|min:1|max:5',
            'trust_score' => 'nullable|integer|min:1|max:5',
        ]);

        $source->update([
            'name' => $validated['name'] ?? $source->name,
            'organization' => $validated['organization'] ?? $source->organization,
            'source_type' => $validated['sourceType'] ?? $validated['source_type'] ?? $source->source_type,
            'website' => $validated['website'] ?? $source->website,
            'description' => $validated['description'] ?? $source->description,
            'trust_score' => $validated['trustScore'] ?? $validated['trust_score'] ?? $source->trust_score,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Source updated.',
            'data' => $source,
        ]);
    }

    public function verifyDossier(string $entityType, string $entityId): JsonResponse
    {
        $normalizedType = strtoupper($entityType);
        $record = VerificationRecord::with(['verifier', 'references', 'audits.actor'])
            ->where('entity_type', $normalizedType)
            ->where('entity_id', $entityId)
            ->first();

        $isVerified = false;
        $badgeText = 'Unverified Community Submission';
        $status = 'UNVERIFIED';
        $confidenceRating = 3;

        if ($record) {
            $status = $record->status;
            $isVerified = ($record->status === 'VERIFIED');
            $confidenceRating = $record->confidence_rating ?? 3;
            $badgeText = $isVerified ? 'Verified Official Record' : "Verification Status: {$record->status}";
        } elseif ($normalizedType === 'ALERT') {
            $alert = \App\Models\CivicAlert::find($entityId);
            if ($alert && in_array($alert->status, ['VERIFIED', 'PUBLISHED', 'ACTIVE'])) {
                $isVerified = true;
                $status = 'VERIFIED';
                $badgeText = 'Verified Official Alert';
            }
        } elseif ($normalizedType === 'REPORT') {
            $report = \App\Models\Report::find($entityId);
            if ($report && $report->status === 'Verified') {
                $isVerified = true;
                $status = 'VERIFIED';
                $badgeText = 'Verified Field Report';
            }
        }

        $dossierData = $record ? $record->toArray() : [
            'entity_type' => $normalizedType,
            'entity_id' => $entityId,
            'status' => $status,
            'references' => [],
            'audits' => [],
        ];

        $dossierData['verificationStatus'] = $status;
        $dossierData['trustIndicators'] = [
            'isVerified' => $isVerified,
            'status' => $status,
            'badgeText' => $badgeText,
            'confidenceRating' => $confidenceRating,
        ];

        return response()->json([
            'success' => true,
            'data' => $dossierData,
        ]);
    }

    public function verifyHistory(string $entityType, string $entityId): JsonResponse
    {
        $record = VerificationRecord::where('entity_type', strtoupper($entityType))
            ->where('entity_id', $entityId)
            ->first();

        $audits = $record ? $record->audits()->with('actor')->get() : [];

        return response()->json([
            'success' => true,
            'data' => $audits,
        ]);
    }

    public function references(string $entityType, string $entityId): JsonResponse
    {
        $record = VerificationRecord::where('entity_type', strtoupper($entityType))
            ->where('entity_id', $entityId)
            ->first();

        $refs = $record ? $record->references : [];

        return response()->json([
            'success' => true,
            'data' => $refs,
        ]);
    }

    public function executeVerificationAction(Request $request, string $entityType, string $entityId): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|string|in:UNVERIFIED,UNDER_REVIEW,VERIFIED,DISPUTED,CORRECTED,WITHDRAWN',
            'summary' => 'nullable|string',
            'confidenceRating' => 'nullable|integer|min:1|max:5',
            'confidence_rating' => 'nullable|integer|min:1|max:5',
            'notes' => 'nullable|string',
        ]);

        $normalizedType = strtoupper($entityType);

        $record = VerificationRecord::firstOrCreate(
            ['entity_type' => $normalizedType, 'entity_id' => $entityId],
            ['status' => 'UNDER_REVIEW']
        );

        $oldState = $record->toArray();

        $record->update([
            'status' => $validated['status'],
            'verified_by' => $request->user()->id,
            'summary' => $validated['summary'] ?? $record->summary,
            'confidence_rating' => $validated['confidenceRating'] ?? $validated['confidence_rating'] ?? $record->confidence_rating,
            'verified_at' => now(),
        ]);

        if ($normalizedType === 'ALERT') {
            $alert = \App\Models\CivicAlert::find($entityId);
            if ($alert && $validated['status'] === 'VERIFIED') {
                $alert->update(['status' => 'ACTIVE', 'verified_by' => $request->user()->id, 'verified_at' => now()]);
            }
        }

        VerificationAudit::create([
            'verification_record_id' => $record->id,
            'actor_id' => $request->user()->id,
            'action' => "STATUS_{$validated['status']}",
            'previous_state' => $oldState,
            'new_state' => $record->fresh()->toArray(),
            'notes' => $validated['notes'] ?? null,
        ]);

        $res = array_merge($record->fresh(['verifier', 'references'])->toArray(), [
            'verificationStatus' => $validated['status'],
        ]);

        return response()->json([
            'success' => true,
            'message' => "Verification updated to {$validated['status']}.",
            'data' => $res,
        ]);
    }

    public function addReference(Request $request, string $entityType, string $entityId): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'url' => 'nullable|url|max:1000',
            'documentNumber' => 'nullable|string|max:100',
            'document_number' => 'nullable|string|max:100',
            'issuingAuthority' => 'nullable|string|max:255',
            'issuing_authority' => 'nullable|string|max:255',
            'excerpt' => 'nullable|string',
        ]);

        $record = VerificationRecord::firstOrCreate(
            ['entity_type' => strtoupper($entityType), 'entity_id' => $entityId],
            ['status' => 'UNDER_REVIEW']
        );

        $ref = VerificationReference::create([
            'verification_record_id' => $record->id,
            'title' => $validated['title'],
            'url' => $validated['url'] ?? null,
            'document_number' => $validated['documentNumber'] ?? $validated['document_number'] ?? null,
            'issuing_authority' => $validated['issuingAuthority'] ?? $validated['issuing_authority'] ?? null,
            'excerpt' => $validated['excerpt'] ?? null,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Reference added.',
            'data' => $ref,
        ], 201);
    }

    public function queue(Request $request): JsonResponse
    {
        $query = VerificationRecord::with(['verifier', 'references']);

        if ($request->filled('entity_type')) {
            $query->where('entity_type', strtoupper($request->entity_type));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('summary', 'like', "%{$s}%")
                  ->orWhere('entity_id', 'like', "%{$s}%");
            });
        }

        $queue = $query->orderBy('created_at', 'desc')->paginate($request->input('limit', 15));

        return response()->json([
            'success' => true,
            'data' => $queue->items(),
            'pagination' => [
                'total' => $queue->total(),
                'page' => $queue->currentPage(),
                'limit' => $queue->perPage(),
                'totalPages' => $queue->lastPage(),
            ],
        ]);
    }

    public function stats(): JsonResponse
    {
        $counts = VerificationRecord::select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->pluck('count', 'status')
            ->toArray();

        $defaultCounts = [
            'VERIFIED' => $counts['VERIFIED'] ?? 0,
            'UNDER_REVIEW' => $counts['UNDER_REVIEW'] ?? 0,
            'DISPUTED' => $counts['DISPUTED'] ?? 0,
            'CORRECTED' => $counts['CORRECTED'] ?? 0,
            'WITHDRAWN' => $counts['WITHDRAWN'] ?? 0,
            'UNVERIFIED' => $counts['UNVERIFIED'] ?? 0,
        ];

        $total = array_sum($defaultCounts);

        return response()->json([
            'success' => true,
            'data' => [
                'totalTracked' => $total,
                'total' => $total,
                'counts' => $defaultCounts,
            ],
        ]);
    }
}

