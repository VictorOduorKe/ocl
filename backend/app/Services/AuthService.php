<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Cookie;

class AuthService
{
    public const AUTH_COOKIE_NAME = 'civicwatch_auth';
    public const CSRF_COOKIE_NAME = 'XSRF-TOKEN';

    public function register(array $data): array
    {
        $normalizedEmail = strtolower(trim($data['email']));

        if (User::where('email', $normalizedEmail)->exists()) {
            throw ValidationException::withMessages([
                'email' => ['An account with this email address already exists.'],
            ]);
        }

        $user = User::create([
            'full_name' => trim($data['fullName']),
            'email' => $normalizedEmail,
            'phone' => trim($data['phone']),
            'password_hash' => Hash::make($data['password']),
            'county' => trim($data['county']),
            'ward' => !empty($data['ward']) ? trim($data['ward']) : null,
            'role' => 'Citizen',
            'is_active' => true,
            'status' => 'ACTIVE',
            'identity_status' => 'UNVERIFIED',
            'email_verified' => false,
        ]);

        $token = $user->createToken('civicwatch_auth_token')->plainTextToken;

        return [
            'user' => $user->toSafeArray(),
            'token' => $token,
        ];
    }

    public function login(string $email, string $password): array
    {
        $normalizedEmail = strtolower(trim($email));
        $user = User::where('email', $normalizedEmail)->first();

        if (! $user || ! Hash::check($password, $user->password_hash)) {
            throw ValidationException::withMessages([
                'email' => ['Invalid email or password.'],
            ]);
        }

        if (! $user->is_active || $user->status === 'SUSPENDED') {
            abort(403, 'Your account is currently inactive or suspended. Please contact support.');
        }

        $user->update(['last_login_at' => now()]);

        $token = $user->createToken('civicwatch_auth_token')->plainTextToken;

        return [
            'user' => $user->toSafeArray(),
            'token' => $token,
        ];
    }

    public function logout(User $user, ?Request $request = null): void
    {
        if ($request && $request->user()) {
            $request->user()->currentAccessToken()?->delete();
        } else {
            $user->tokens()->delete();
        }
    }

    public static function createAuthCookie(string $token): Cookie
    {
        return new Cookie(
            name: self::AUTH_COOKIE_NAME,
            value: $token,
            expire: now()->addDay(),
            path: '/',
            domain: null,
            secure: config('app.env') === 'production',
            httpOnly: true,
            raw: false,
            sameSite: 'lax'
        );
    }

    public static function createCsrfCookie(string $token): Cookie
    {
        return new Cookie(
            name: self::CSRF_COOKIE_NAME,
            value: $token,
            expire: now()->addDay(),
            path: '/',
            domain: null,
            secure: config('app.env') === 'production',
            httpOnly: false, // client-readable for Double-Submit CSRF pattern
            raw: false,
            sameSite: 'lax'
        );
    }

    public static function clearAuthCookie(): Cookie
    {
        return new Cookie(
            name: self::AUTH_COOKIE_NAME,
            value: '',
            expire: now()->subDays(5),
            path: '/',
            domain: null,
            secure: config('app.env') === 'production',
            httpOnly: true,
            raw: false,
            sameSite: 'lax'
        );
    }
}

