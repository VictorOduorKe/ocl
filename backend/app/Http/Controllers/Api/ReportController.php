<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Report;
use App\Models\ReportAttachment;
use App\Models\ReportCategory;
use App\Services\ReportService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ReportController extends Controller
{
    public function __construct(
        protected ReportService $reportService
    ) {}

    public function categories(): JsonResponse
    {
        $categories = ReportCategory::where('is_active', true)->get(['id', 'name', 'description']);

        return response()->json([
            'success' => true,
            'data' => $categories,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'categoryId' => 'nullable|integer',
            'category_id' => 'nullable|integer',
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'county' => 'required|string|max:100',
            'subCounty' => 'nullable|string|max:100',
            'sub_county' => 'nullable|string|max:100',
            'ward' => 'nullable|string|max:100',
            'landmark' => 'nullable|string|max:255',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'incidentDate' => 'nullable|date',
            'incident_date' => 'nullable|date',
            'isAnonymous' => 'nullable|boolean',
            'is_anonymous' => 'nullable|boolean',
            'preferredContact' => 'nullable|string|in:email,phone,none',
            'preferred_contact' => 'nullable|string|in:email,phone,none',
            'attachments.*' => 'nullable|file|max:5120|mimes:jpeg,jpg,png,webp,pdf',
        ]);

        $files = $request->file('attachments', []);
        if ($request->hasFile('attachment')) {
            $files[] = $request->file('attachment');
        }

        $report = $this->reportService->createReport($request->user(), $validated, $files);

        return response()->json([
            'success' => true,
            'message' => 'Incident report submitted successfully.',
            'data' => [
                'reference' => $report->reference,
                'report' => $report,
            ],
        ], 201);
    }

    public function index(Request $request): JsonResponse
    {
        $result = $this->reportService->getCitizenReports($request->user(), $request->all());

        return response()->json([
            'success' => true,
            'data' => $result['reports'],
            'pagination' => $result['pagination'],
        ]);
    }

    public function stats(Request $request): JsonResponse
    {
        $stats = $this->reportService->getCitizenStats($request->user());

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }

    public function summary(Request $request): JsonResponse
    {
        $summary = $this->reportService->getCitizenSummary($request->user());

        return response()->json([
            'success' => true,
            'data' => $summary,
        ]);
    }

    public function show(Request $request, string $reference): JsonResponse
    {
        $report = Report::with([
            'category',
            'attachments',
            'statusHistory',
            'updates.author:id,full_name,role',
        ])
            ->where('reference', $reference)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        return response()->json([
            'success' => true,
            'data' => $report,
        ]);
    }

    public function downloadAttachment(Request $request, string $reference, int $attachmentId): BinaryFileResponse|JsonResponse
    {
        $report = Report::where('reference', $reference)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        $attachment = ReportAttachment::where('id', $attachmentId)
            ->where('report_id', $report->id)
            ->firstOrFail();

        if (! Storage::disk('local')->exists($attachment->file_path)) {
            return response()->json([
                'success' => false,
                'message' => 'Attachment file not found on disk.',
            ], 404);
        }

        $fullPath = Storage::disk('local')->path($attachment->file_path);

        return response()->download($fullPath, $attachment->original_filename, [
            'Content-Type' => $attachment->mime_type,
        ]);
    }
}

