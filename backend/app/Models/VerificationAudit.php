<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VerificationAudit extends Model
{
    public $timestamps = false;
    protected $table = 'verification_audits';

    protected $fillable = [
        'verification_record_id',
        'actor_id',
        'action',
        'previous_state',
        'new_state',
        'notes',
        'created_at',
    ];

    protected $casts = [
        'previous_state' => 'array',
        'new_state' => 'array',
        'created_at' => 'datetime',
    ];

    public function record(): BelongsTo
    {
        return $this->belongsTo(VerificationRecord::class, 'verification_record_id');
    }

    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_id');
    }
}

