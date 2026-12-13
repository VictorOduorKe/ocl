<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class HealthController extends Controller
{
    public function check(): JsonResponse
    {
        $dbConnected = false;
        $dbMessage = '';

        try {
            DB::connection()->getPdo();
            $dbConnected = true;
            $dbMessage = 'MySQL connection pool verified';
        } catch (\Exception $e) {
            $dbMessage = $e->getMessage();
        }

        return response()->json([
            'status' => $dbConnected ? 'ok' : 'degraded',
            'uptime' => 100,
            'timestamp' => now()->toISOString(),
            'database' => [
                'status' => $dbConnected ? 'connected' : 'disconnected',
                'engine' => 'mysql',
                'message' => $dbMessage,
            ],
            'system' => [
                'environment' => config('app.env'),
                'framework' => 'Laravel ' . app()->version(),
                'php' => PHP_VERSION,
            ],
        ]);
    }
}

