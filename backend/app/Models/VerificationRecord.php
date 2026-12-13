<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class VerificationRecord extends Model
{
    protected $table = 'verification_records';

    protected $fillable = [
        'entity_type',
        'entity_id',
        'status',
        'verified_by',
        'summary',
        'confidence_rating',
        'verified_at',
    ];

    protected $casts = [
        'confidence_rating' => 'integer',
        'verified_at' => 'datetime',
    ];

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    public function references(): HasMany
    {
        return $this->hasMany(VerificationReference::class, 'verification_record_id');
    }

    public function audits(): HasMany
    {
        return $this->hasMany(VerificationAudit::class, 'verification_record_id')->orderBy('created_at', 'desc');
    }
}

