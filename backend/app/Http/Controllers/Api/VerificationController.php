<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\VerificationRequest;
use App\Services\AI\GeminiVerificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class VerificationController extends Controller
{
    public function __construct(
        protected GeminiVerificationService $aiService
    ) {}

    public function store(Request $request): JsonResponse
    {
        if (!$request->filled('claimText')) {
            $fallbackClaim = $request->input('claim_text') ?? $request->input('queryText');
            if ($fallbackClaim !== null) {
                $request->merge(['claimText' => $fallbackClaim]);
            }
        }

        $validated = $request->validate([
            'claimText' => 'required_without_all:claim_text,queryText,query_text,screenshot|nullable|string',
            'claim_text' => 'nullable|string',
            'queryText' => 'nullable|string',
            'contextInformation' => 'nullable|string|max:1000',
            'county' => 'nullable|string|max:100',
            'sourceUrl' => 'nullable|url|max:1000',
            'source_url' => 'nullable|url|max:1000',
            'sourceTitle' => 'nullable|string|max:255',
            'source_title' => 'nullable|string|max:255',
            'screenshot' => 'nullable|file|max:5120|mimes:jpeg,jpg,png,webp',
        ]);

        $imagePath = null;
        $mimeType = null;

        if ($request->hasFile('screenshot')) {
            $file = $request->file('screenshot');
            $storedName = Str::uuid() . '.' . $file->getClientOriginalExtension();
            $imagePath = $file->storeAs('uploads/verifications', $storedName, 'local');
            $mimeType = $file->getMimeType();
        }

        $contextInfo = isset($validated['contextInformation']) ? trim($validated['contextInformation']) : null;
        $sourceUrl = $validated['sourceUrl'] ?? $validated['source_url'] ?? null;
        $sourceTitle = $validated['sourceTitle'] ?? $validated['source_title'] ?? null;

        if (!$sourceUrl && $contextInfo) {
            if (filter_var($contextInfo, FILTER_VALIDATE_URL)) {
                $sourceUrl = Str::limit($contextInfo, 1000, '');
            } elseif (!$sourceTitle) {
                $sourceTitle = Str::limit($contextInfo, 255, '');
            }
        }

        $input = [
            'claimText' => $validated['claimText'] ?? $validated['claim_text'] ?? 'Image claim submitted for analysis',
            'sourceUrl' => $sourceUrl,
            'sourceTitle' => $sourceTitle,
            'county' => $validated['county'] ?? null,
            'contextInformation' => $contextInfo,
            'imagePath' => $imagePath ? Storage::disk('local')->path($imagePath) : null,
            'imageMimeType' => $mimeType,
        ];

        $user = $request->user('sanctum') ?: $request->user();
        $userId = $user ? $user->id : (User::where('role', 'Citizen')->value('id') ?? 1);

        $verification = $this->aiService->verify($input, $userId);

        return response()->json([
            'success' => true,
            'message' => 'Information verified successfully.',
            'data' => $this->formatVerification($verification),
        ], 201);
    }

    public function index(Request $request): JsonResponse
    {
        $user = $request->user('sanctum') ?: $request->user();
        $query = VerificationRequest::query();

        if ($user) {
            $query->where('user_id', $user->id);
        } else {
            $citizenId = User::where('role', 'Citizen')->value('id') ?? 1;
            $query->where('user_id', $citizenId);
        }

        $verifications = $query->orderBy('created_at', 'desc')
            ->paginate($request->input('limit', 10));

        $formatted = collect($verifications->items())->map(fn ($v) => $this->formatVerification($v));

        return response()->json([
            'success' => true,
            'data' => $formatted,
            'pagination' => [
                'total' => $verifications->total(),
                'page' => $verifications->currentPage(),
                'limit' => $verifications->perPage(),
                'totalPages' => $verifications->lastPage(),
            ],
        ]);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $user = $request->user('sanctum') ?: $request->user();
        $query = VerificationRequest::where('id', $id);

        if ($user && !in_array($user->role, ['Admin', 'Moderator', 'Analyst'])) {
            $citizenId = User::where('role', 'Citizen')->value('id') ?? 1;
            $query->where(function ($q) use ($user, $citizenId) {
                $q->where('user_id', $user->id)
                  ->orWhere('user_id', $citizenId);
            });
        }

        $verification = $query->firstOrFail();

        return response()->json([
            'success' => true,
            'data' => $this->formatVerification($verification),
        ]);
    }

    private function formatVerification(VerificationRequest $v): array
    {
        $data = $v->toArray();
        $data['queryText'] = $v->claim_text;
        $data['verificationStatus'] = $v->status;

        $confidenceVal = 75.0;
        if (is_numeric($v->confidence)) {
            $confidenceVal = (float) $v->confidence;
        } elseif ($v->confidence === 'HIGH') {
            $confidenceVal = 95.0;
        } elseif ($v->confidence === 'LOW') {
            $confidenceVal = 40.0;
        }
        $data['verificationConfidence'] = $confidenceVal;
        $data['analysisSummary'] = $v->summary;
        $data['createdAt'] = $v->created_at ? $v->created_at->toISOString() : now()->toISOString();

        $citations = [];
        if ($v->source_url) {
            $citations[] = [
                'title' => $v->source_title ?: 'Referenced Source Link',
                'url' => $v->source_url,
                'reliability' => 'User Reference',
            ];
        }
        if (!empty($v->supporting_information) && is_array($v->supporting_information)) {
            foreach ($v->supporting_information as $item) {
                if (is_string($item)) {
                    $citations[] = ['title' => $item, 'url' => '', 'reliability' => 'High Trust Tier 1'];
                } elseif (is_array($item)) {
                    $citations[] = [
                        'title' => $item['title'] ?? $item['source'] ?? 'Verified Official Gazette / Source',
                        'url' => $item['url'] ?? '',
                        'reliability' => $item['reliability'] ?? 'High Trust Tier 1',
                    ];
                }
            }
        }
        $data['sourceCitations'] = $citations;

        return $data;
    }
}
