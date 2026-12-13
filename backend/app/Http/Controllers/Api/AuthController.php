<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\AuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function __construct(
        protected AuthService $authService
    ) {}

    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'fullName' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
            'county' => 'nullable|string|max:100',
            'phone' => 'nullable|string|max:50',
            'nationalId' => 'nullable|string|max:50',
        ]);

        $result = $this->authService->register($validated);
        $cookie = AuthService::createAuthCookie($result['token']);

        return response()->json([
            'success' => true,
            'message' => 'Account registered successfully.',
            'user' => $result['user'],
            'data' => [
                'user' => $result['user'],
            ],
            'token' => $result['token'],
        ], 201)->withCookie($cookie);
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $result = $this->authService->login($validated['email'], $validated['password']);
        $cookie = AuthService::createAuthCookie($result['token']);

        return response()->json([
            'success' => true,
            'message' => 'Logged in successfully.',
            'user' => $result['user'],
            'data' => [
                'user' => $result['user'],
            ],
            'token' => $result['token'],
        ])->withCookie($cookie);
    }

    public function logout(Request $request): JsonResponse
    {
        if ($request->user()) {
            $this->authService->logout($request->user(), $request);
        }

        $clearCookie = AuthService::clearAuthCookie();

        return response()->json([
            'success' => true,
            'message' => 'Logged out successfully.',
        ])->withCookie($clearCookie);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthenticated.',
            ], 401);
        }

        $userData = $user->toSafeArray();

        return response()->json([
            'success' => true,
            'user' => $userData,
            'data' => [
                'user' => $userData,
            ],
        ]);
    }

    public function csrfToken(Request $request): JsonResponse
    {
        $token = Str::random(40);
        $cookie = AuthService::createCsrfCookie($token);

        return response()->json([
            'success' => true,
            'csrfToken' => $token,
        ])->withCookie($cookie);
    }
}
