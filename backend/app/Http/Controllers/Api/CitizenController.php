<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\ReportService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CitizenController extends Controller
{
    public function __construct(
        protected ReportService $reportService
    ) {}

    public function dashboard(Request $request): JsonResponse
    {
        $stats = $this->reportService->getCitizenStats($request->user());

        return response()->json([
            'success' => true,
            'data' => [
                'user' => $request->user()->toSafeArray(),
                'stats' => $stats,
            ],
        ]);
    }
}

