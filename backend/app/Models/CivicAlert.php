<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CivicAlert extends Model
{
    protected $table = 'civic_alerts';

    protected $fillable = [
        'title',
        'description',
        'alert_type',
        'severity',
        'scope',
        'county',
        'sub_county',
        'ward',
        'utility_type',
        'outage_status',
        'expected_restoration',
        'status',
        'author_id',
        'verified_by',
        'verified_at',
        'published_at',
        'archived_at',
    ];

    protected $casts = [
        'expected_restoration' => 'datetime',
        'verified_at' => 'datetime',
        'published_at' => 'datetime',
        'archived_at' => 'datetime',
    ];

    protected $appends = [
        'is_official',
        'is_demo',
        'verification_status',
    ];

    public function getIsOfficialAttribute(): bool
    {
        return ($this->attributes['alert_type'] ?? '') !== 'COMMUNITY_ADVISORY';
    }

    public function getIsDemoAttribute(): bool
    {
        return false;
    }

    public function getVerificationStatusAttribute(): string
    {
        $status = $this->attributes['status'] ?? '';
        if (in_array($status, ['VERIFIED', 'PUBLISHED', 'ACTIVE'])) {
            return 'VERIFIED';
        }
        if ($status === 'REJECTED') {
            return 'REJECTED';
        }
        return 'PENDING';
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    public function audits(): HasMany
    {
        return $this->hasMany(CivicAlertAudit::class, 'alert_id')->orderBy('created_at', 'desc');
    }
}

