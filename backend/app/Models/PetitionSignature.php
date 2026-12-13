<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PetitionSignature extends Model
{
    public $timestamps = false;
    protected $table = 'petition_signatures';

    protected $fillable = [
        'petition_id',
        'user_id',
        'county',
        'ward',
        'is_anonymous',
        'signed_at',
    ];

    protected $casts = [
        'is_anonymous' => 'boolean',
        'signed_at' => 'datetime',
    ];

    protected $appends = [
        'display_name',
        'is_verified_signer',
    ];

    public function getDisplayNameAttribute(): string
    {
        if ($this->is_anonymous) {
            return 'Anonymous Citizen';
        }
        if (! $this->user) {
            return 'Citizen Signer';
        }
        $name = trim($this->user->full_name);
        $parts = explode(' ', $name);
        if (count($parts) > 1) {
            return $parts[0] . ' ' . mb_substr($parts[count($parts) - 1], 0, 1) . '.';
        }
        return $name ?: 'Citizen Signer';
    }

    public function getIsVerifiedSignerAttribute(): bool
    {
        return $this->user && $this->user->identity_status === 'VERIFIED';
    }

    public function petition(): BelongsTo
    {
        return $this->belongsTo(Petition::class, 'petition_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}

