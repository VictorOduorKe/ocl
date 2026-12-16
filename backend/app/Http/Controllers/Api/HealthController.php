<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use PDOException;

class HealthController extends Controller
{
    public function check(): JsonResponse
    {
        $databaseStatus = 'connected';

        try {
            DB::connection()->getPdo();
        } catch (PDOException $exception) {
            $databaseStatus = 'unavailable';
            Log::warning('System health check could not establish database connectivity.', [
                'exception_class' => $exception::class,
            ]);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'status' => $databaseStatus === 'connected' ? 'ok' : 'degraded',
                'checked_at' => now()->toISOString(),
                'checks' => [
                    'database' => $databaseStatus,
                ],
            ],
        ]);
    }
}

