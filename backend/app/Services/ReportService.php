<?php

namespace App\Services;

use App\Models\Report;
use App\Models\ReportAttachment;
use App\Models\ReportCategory;
use App\Models\ReportStatusHistory;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ReportService
{
    public function generateReference(): string
    {
        $year = date('Y');
        $random = strtoupper(Str::random(6));
        $reference = "CWK-{$year}-{$random}";

        while (Report::where('reference', $reference)->exists()) {
            $random = strtoupper(Str::random(6));
            $reference = "CWK-{$year}-{$random}";
        }

        return $reference;
    }

    public function createReport(User $user, array $data, array $files = []): Report
    {
        return DB::transaction(function () use ($user, $data, $files) {
            $reference = $this->generateReference();

            $report = Report::create([
                'reference' => $reference,
                'user_id' => $user->id,
                'category_id' => $data['categoryId'] ?? $data['category_id'],
                'title' => trim($data['title']),
                'description' => trim($data['description']),
                'county' => trim($data['county']),
                'sub_county' => !empty($data['subCounty']) ? trim($data['subCounty']) : (!empty($data['sub_county']) ? trim($data['sub_county']) : null),
                'ward' => !empty($data['ward']) ? trim($data['ward']) : null,
                'landmark' => !empty($data['landmark']) ? trim($data['landmark']) : null,
                'latitude' => !empty($data['latitude']) ? (float) $data['latitude'] : null,
                'longitude' => !empty($data['longitude']) ? (float) $data['longitude'] : null,
                'incident_date' => $data['incidentDate'] ?? $data['incident_date'] ?? now(),
                'status' => 'Submitted',
                'is_anonymous' => !empty($data['isAnonymous']) || !empty($data['is_anonymous']),
                'preferred_contact' => $data['preferredContact'] ?? $data['preferred_contact'] ?? 'email',
            ]);

            // Create initial status history entry
            ReportStatusHistory::create([
                'report_id' => $report->id,
                'status' => 'Submitted',
                'changed_by' => $user->id,
                'note' => 'Report submitted by citizen and queued for triage.',
                'is_public' => true,
            ]);

            // Handle file attachments
            foreach ($files as $file) {
                if ($file instanceof UploadedFile && $file->isValid()) {
                    $this->storeAttachment($report, $file);
                }
            }

            return $report->load(['category', 'attachments', 'statusHistory']);
        });
    }

    public function storeAttachment(Report $report, UploadedFile $file): ReportAttachment
    {
        $hash = hash_file('sha256', $file->getRealPath());
        $storedFilename = Str::uuid() . '.' . $file->getClientOriginalExtension();
        $storedPath = $file->storeAs('attachments/reports/' . $report->id, $storedFilename, 'local');

        return ReportAttachment::create([
            'report_id' => $report->id,
            'original_filename' => $file->getClientOriginalName(),
            'stored_filename' => $storedFilename,
            'file_path' => $storedPath,
            'file_size' => $file->getSize(),
            'mime_type' => $file->getMimeType(),
            'sha256_hash' => $hash,
        ]);
    }

    public function getCitizenReports(User $user, array $params = []): array
    {
        $query = Report::with(['category', 'attachments'])
            ->where('user_id', $user->id);

        if (!empty($params['search'])) {
            $search = $params['search'];
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%")
                  ->orWhere('reference', 'like', "%{$search}%");
            });
        }

        if (!empty($params['status'])) {
            $query->where('status', $params['status']);
        }

        if (!empty($params['category'])) {
            $query->where('category_id', $params['category']);
        }

        $page = (int) ($params['page'] ?? 1);
        $limit = (int) ($params['limit'] ?? 10);

        $total = $query->count();
        $reports = $query->orderBy('created_at', 'desc')
            ->skip(($page - 1) * $limit)
            ->take($limit)
            ->get();

        return [
            'reports' => $reports,
            'pagination' => [
                'total' => $total,
                'page' => $page,
                'limit' => $limit,
                'totalPages' => (int) ceil($total / max($limit, 1)),
            ],
        ];
    }

    public function getCitizenStats(User $user): array
    {
        $total = Report::where('user_id', $user->id)->count();
        $resolved = Report::where('user_id', $user->id)->where('status', 'Resolved')->count();
        $inProgress = Report::where('user_id', $user->id)->whereIn('status', ['Under Review', 'Verified', 'Assigned', 'In Progress'])->count();
        $pending = Report::where('user_id', $user->id)->where('status', 'Submitted')->count();

        return [
            'total' => $total,
            'resolved' => $resolved,
            'inProgress' => $inProgress,
            'pending' => $pending,
        ];
    }

    public function getCitizenSummary(User $user): array
    {
        $statuses = Report::where('user_id', $user->id)
            ->select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->pluck('count', 'status')
            ->toArray();

        return [
            'byStatus' => $statuses,
            'total' => array_sum($statuses),
        ];
    }
}

