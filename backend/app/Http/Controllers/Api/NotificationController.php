<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Models\UserNotificationPreference;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Notification::where('user_id', $request->user()->id);

        if ($request->input('unreadOnly') === 'true' || $request->input('unread_only') === 'true') {
            $query->where('is_read', false);
        }

        $notifications = $query->orderBy('created_at', 'desc')->paginate($request->input('limit', 20));

        return response()->json([
            'success' => true,
            'data' => $notifications->items(),
            'pagination' => [
                'total' => $notifications->total(),
                'page' => $notifications->currentPage(),
                'limit' => $notifications->perPage(),
                'totalPages' => $notifications->lastPage(),
            ],
        ]);
    }

    public function unreadCount(Request $request): JsonResponse
    {
        $count = Notification::where('user_id', $request->user()->id)
            ->where('is_read', false)
            ->count();

        return response()->json([
            'success' => true,
            'data' => [
                'unreadCount' => $count,
            ],
        ]);
    }

    public function markRead(Request $request, int $id): JsonResponse
    {
        $notification = Notification::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        $notification->update([
            'is_read' => true,
            'read_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Notification marked as read.',
            'data' => $notification,
        ]);
    }

    public function markAllRead(Request $request): JsonResponse
    {
        Notification::where('user_id', $request->user()->id)
            ->where('is_read', false)
            ->update([
                'is_read' => true,
                'read_at' => now(),
            ]);

        return response()->json([
            'success' => true,
            'message' => 'All notifications marked as read.',
        ]);
    }

    public function getPreferences(Request $request): JsonResponse
    {
        $prefs = UserNotificationPreference::firstOrCreate(
            ['user_id' => $request->user()->id],
            [
                'email_notifications' => true,
                'in_app_notifications' => true,
                'sms_notifications' => false,
                'frequency' => 'INSTANT',
                'quiet_hours_enabled' => false,
            ]
        );

        return response()->json([
            'success' => true,
            'data' => $prefs,
        ]);
    }

    public function updatePreferences(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'emailNotifications' => 'nullable|boolean',
            'email_notifications' => 'nullable|boolean',
            'inAppNotifications' => 'nullable|boolean',
            'in_app_notifications' => 'nullable|boolean',
            'smsNotifications' => 'nullable|boolean',
            'sms_notifications' => 'nullable|boolean',
            'frequency' => 'nullable|string|in:INSTANT,DAILY_DIGEST,WEEKLY_DIGEST',
            'quietHoursEnabled' => 'nullable|boolean',
            'quiet_hours_enabled' => 'nullable|boolean',
            'quietHoursStart' => 'nullable|string',
            'quiet_hours_start' => 'nullable|string',
            'quietHoursEnd' => 'nullable|string',
            'quiet_hours_end' => 'nullable|string',
        ]);

        $prefs = UserNotificationPreference::firstOrCreate(['user_id' => $request->user()->id]);

        $prefs->update([
            'email_notifications' => $validated['emailNotifications'] ?? $validated['email_notifications'] ?? $prefs->email_notifications,
            'in_app_notifications' => $validated['inAppNotifications'] ?? $validated['in_app_notifications'] ?? $prefs->in_app_notifications,
            'sms_notifications' => $validated['smsNotifications'] ?? $validated['sms_notifications'] ?? $prefs->sms_notifications,
            'frequency' => $validated['frequency'] ?? $prefs->frequency,
            'quiet_hours_enabled' => $validated['quietHoursEnabled'] ?? $validated['quiet_hours_enabled'] ?? $prefs->quiet_hours_enabled,
            'quiet_hours_start' => $validated['quietHoursStart'] ?? $validated['quiet_hours_start'] ?? $prefs->quiet_hours_start,
            'quiet_hours_end' => $validated['quietHoursEnd'] ?? $validated['quiet_hours_end'] ?? $prefs->quiet_hours_end,
            'updated_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Notification preferences updated.',
            'data' => $prefs,
        ]);
    }
}

