<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\StaffInvitation;
use App\Models\User;
use App\Models\UserManagementAudit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class UserManagementController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = User::query();

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('full_name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('county', 'like', "%{$search}%");
            });
        }

        if ($request->filled('role')) {
            $query->where('role', $request->role);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('county')) {
            $query->where('county', $request->county);
        }

        $users = $query->orderBy('created_at', 'desc')->paginate($request->input('limit', 20));

        $safeUsers = collect($users->items())->map(fn ($u) => $u->toSafeArray());

        return response()->json([
            'success' => true,
            'data' => $safeUsers,
            'pagination' => [
                'total' => $users->total(),
                'page' => $users->currentPage(),
                'limit' => $users->perPage(),
                'totalPages' => $users->lastPage(),
            ],
        ]);
    }

    public function show(int $id): JsonResponse
    {
        $user = User::findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $user->toSafeArray(),
        ]);
    }

    public function updateRole(Request $request, int $id): JsonResponse
    {
        $targetUser = User::findOrFail($id);
        $actor = $request->user();

        $validated = $request->validate([
            'role' => 'required|string|in:Admin,Moderator,Analyst,Citizen',
            'notes' => 'nullable|string',
        ]);

        $newRole = $validated['role'];

        // Self-demotion guard
        if ($targetUser->id === $actor->id && $newRole !== 'Admin') {
            return response()->json([
                'success' => false,
                'message' => 'Action blocked: You cannot demote your own administrator account.',
            ], 403);
        }

        // Last-active-admin lockout protection
        if ($targetUser->role === 'Admin' && $newRole !== 'Admin') {
            $adminCount = User::where('role', 'Admin')->where('is_active', true)->count();
            if ($adminCount <= 1) {
                return response()->json([
                    'success' => false,
                    'message' => 'Action blocked: Cannot demote the last remaining active Administrator.',
                ], 409);
            }
        }

        $oldState = ['role' => $targetUser->role];
        $targetUser->update(['role' => $newRole]);

        UserManagementAudit::create([
            'actor_id' => $actor->id,
            'target_user_id' => $targetUser->id,
            'action' => 'ROLE_CHANGE',
            'previous_state' => $oldState,
            'new_state' => ['role' => $newRole],
            'notes' => $validated['notes'] ?? "Role changed from {$oldState['role']} to {$newRole}",
        ]);

        return response()->json([
            'success' => true,
            'message' => "User role updated to {$newRole}.",
            'data' => $targetUser->toSafeArray(),
        ]);
    }

    public function suspend(Request $request, int $id): JsonResponse
    {
        $targetUser = User::findOrFail($id);
        $actor = $request->user();

        $validated = $request->validate([
            'reason' => 'required|string',
        ]);

        // Cannot suspend yourself
        if ($targetUser->id === $actor->id) {
            return response()->json([
                'success' => false,
                'message' => 'Action blocked: You cannot suspend your own account.',
            ], 403);
        }

        // Last-admin guard
        if ($targetUser->role === 'Admin') {
            $adminCount = User::where('role', 'Admin')->where('is_active', true)->count();
            if ($adminCount <= 1) {
                return response()->json([
                    'success' => false,
                    'message' => 'Action blocked: Cannot suspend the last remaining active Administrator.',
                ], 409);
            }
        }

        $oldState = ['is_active' => $targetUser->is_active, 'status' => $targetUser->status];

        $targetUser->update([
            'is_active' => false,
            'status' => 'SUSPENDED',
            'suspension_reason' => $validated['reason'],
            'suspended_at' => now(),
            'suspended_by' => $actor->id,
        ]);

        // Revoke all tokens immediately
        $targetUser->tokens()->delete();

        UserManagementAudit::create([
            'actor_id' => $actor->id,
            'target_user_id' => $targetUser->id,
            'action' => 'SUSPENSION',
            'previous_state' => $oldState,
            'new_state' => ['is_active' => false, 'status' => 'SUSPENDED'],
            'notes' => $validated['reason'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'User account suspended.',
            'data' => $targetUser->toSafeArray(),
        ]);
    }

    public function reactivate(Request $request, int $id): JsonResponse
    {
        $targetUser = User::findOrFail($id);
        $actor = $request->user();

        $oldState = ['is_active' => $targetUser->is_active, 'status' => $targetUser->status];

        $targetUser->update([
            'is_active' => true,
            'status' => 'ACTIVE',
            'suspension_reason' => null,
            'suspended_at' => null,
            'suspended_by' => null,
        ]);

        UserManagementAudit::create([
            'actor_id' => $actor->id,
            'target_user_id' => $targetUser->id,
            'action' => 'REACTIVATION',
            'previous_state' => $oldState,
            'new_state' => ['is_active' => true, 'status' => 'ACTIVE'],
            'notes' => 'Account reactivated by administrator.',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'User account reactivated.',
            'data' => $targetUser->toSafeArray(),
        ]);
    }

    public function updateLiaison(Request $request, int $id): JsonResponse
    {
        $targetUser = User::findOrFail($id);
        $actor = $request->user();

        $validated = $request->validate([
            'isCountyLiaison' => 'nullable|boolean',
            'is_county_liaison' => 'nullable|boolean',
            'liaisonCounty' => 'nullable|string|max:100',
            'liaison_county' => 'nullable|string|max:100',
            'liaisonSubCounty' => 'nullable|string|max:100',
            'liaison_sub_county' => 'nullable|string|max:100',
        ]);

        $isLiaison = $validated['isCountyLiaison'] ?? $validated['is_county_liaison'] ?? false;
        $county = $validated['liaisonCounty'] ?? $validated['liaison_county'] ?? null;
        $subCounty = $validated['liaisonSubCounty'] ?? $validated['liaison_sub_county'] ?? null;

        $targetUser->update([
            'is_county_liaison' => (bool) $isLiaison,
            'liaison_county' => $county,
            'liaison_sub_county' => $subCounty,
        ]);

        UserManagementAudit::create([
            'actor_id' => $actor->id,
            'target_user_id' => $targetUser->id,
            'action' => 'COUNTY_LIAISON_PROVISION',
            'new_state' => ['is_county_liaison' => $isLiaison, 'liaison_county' => $county],
            'notes' => "County liaison status updated to: " . ($isLiaison ? $county : 'Disabled'),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'County liaison jurisdiction updated.',
            'data' => $targetUser->toSafeArray(),
        ]);
    }

    public function updateIdentity(Request $request, int $id): JsonResponse
    {
        $targetUser = User::findOrFail($id);
        $actor = $request->user();

        $validated = $request->validate([
            'identityStatus' => 'required|string|in:UNVERIFIED,PENDING,VERIFIED,REJECTED',
            'notes' => 'nullable|string',
        ]);

        $targetUser->update([
            'identity_status' => $validated['identityStatus'],
        ]);

        UserManagementAudit::create([
            'actor_id' => $actor->id,
            'target_user_id' => $targetUser->id,
            'action' => 'IDENTITY_VERIFICATION',
            'new_state' => ['identity_status' => $validated['identityStatus']],
            'notes' => $validated['notes'] ?? null,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Identity status updated.',
            'data' => $targetUser->toSafeArray(),
        ]);
    }

    public function inviteStaff(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'role' => 'required|string|in:Admin,Moderator,Analyst',
        ]);

        $token = Str::random(64);
        $invitation = StaffInvitation::create([
            'email' => strtolower(trim($validated['email'])),
            'role' => $validated['role'],
            'token_hash' => hash('sha256', $token),
            'invited_by' => $request->user()->id,
            'expires_at' => now()->addDays(7),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Staff invitation generated.',
            'data' => [
                'invitation' => $invitation,
                'invitationToken' => $token,
            ],
        ], 201);
    }

    public function globalAudits(Request $request): JsonResponse
    {
        $audits = UserManagementAudit::with(['actor', 'targetUser'])
            ->orderBy('created_at', 'desc')
            ->take((int) $request->input('limit', 50))
            ->get();

        return response()->json([
            'success' => true,
            'data' => $audits,
        ]);
    }

    public function audits(int $id): JsonResponse
    {
        $audits = UserManagementAudit::where('target_user_id', $id)
            ->with('actor')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $audits,
        ]);
    }

    public function stats(): JsonResponse
    {
        $roleBreakdown = User::select('role', DB::raw('count(*) as count'))
            ->groupBy('role')
            ->pluck('count', 'role');

        $statusBreakdown = User::select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->pluck('count', 'status');

        $identityBreakdown = User::select('identity_status', DB::raw('count(*) as count'))
            ->groupBy('identity_status')
            ->pluck('count', 'identity_status');

        return response()->json([
            'success' => true,
            'data' => [
                'byRole' => $roleBreakdown,
                'byStatus' => $statusBreakdown,
                'byIdentity' => $identityBreakdown,
                'total' => User::count(),
            ],
        ]);
    }
}

