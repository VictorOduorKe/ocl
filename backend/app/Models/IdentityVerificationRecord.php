<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IdentityVerificationRecord extends Model
{
    public $timestamps = false;
    protected $table = 'identity_verification_records';

    protected $fillable = [
        'user_id',
        'document_type',
        'document_reference_hash',
        'status',
        'reviewed_by',
        'review_notes',
        'reviewed_at',
        'created_at',
    ];

    protected $casts = [
        'reviewed_at' => 'datetime',
        'created_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}

