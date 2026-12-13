<?php

namespace App\Models;

use App\Services\PermissionService;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $table = 'users';

    protected $fillable = [
        'full_name',
        'email',
        'phone',
        'password_hash',
        'county',
        'ward',
        'role',
        'is_active',
        'status',
        'identity_status',
        'is_county_liaison',
        'liaison_county',
        'liaison_sub_county',
        'suspension_reason',
        'suspended_at',
        'suspended_by',
        'email_verified',
        'last_login_at',
    ];

    protected $hidden = [
        'password_hash',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'is_county_liaison' => 'boolean',
            'email_verified' => 'boolean',
            'suspended_at' => 'datetime',
            'last_login_at' => 'datetime',
        ];
    }

    /**
     * Override standard Laravel password column name.
     */
    public function getAuthPasswordName(): string
    {
        return 'password_hash';
    }

    public function reports(): HasMany
    {
        return $this->hasMany(Report::class, 'user_id');
    }

    public function notifications(): HasMany
    {
        return $this->hasMany(Notification::class, 'user_id');
    }

    public function verificationRequests(): HasMany
    {
        return $this->hasMany(VerificationRequest::class, 'user_id');
    }

    public function petitions(): HasMany
    {
        return $this->hasMany(Petition::class, 'created_by');
    }

    public function petitionSignatures(): HasMany
    {
        return $this->hasMany(PetitionSignature::class, 'user_id');
    }

    public function getPermissionsAttribute(): array
    {
        return PermissionService::getPermissionsForUser($this);
    }

    public function toSafeArray(): array
    {
        return [
            'id' => $this->id,
            'fullName' => $this->full_name,
            'email' => $this->email,
            'phone' => $this->phone,
            'county' => $this->county,
            'ward' => $this->ward,
            'role' => $this->role,
            'isActive' => (bool) $this->is_active,
            'status' => $this->status ?: ($this->is_active ? 'ACTIVE' : 'SUSPENDED'),
            'emailVerified' => (bool) $this->email_verified,
            'identity_status' => $this->identity_status,
            'identityStatus' => $this->identity_status,
            'is_county_liaison' => (bool) $this->is_county_liaison,
            'isCountyLiaison' => (bool) $this->is_county_liaison,
            'liaison_county' => $this->liaison_county,
            'liaisonCounty' => $this->liaison_county,
            'permissions' => PermissionService::getPermissionsForUser($this),
            'createdAt' => $this->created_at?->toISOString(),
            'lastLoginAt' => $this->last_login_at?->toISOString(),
        ];
    }
}
