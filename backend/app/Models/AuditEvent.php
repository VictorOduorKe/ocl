<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AuditEvent extends Model
{
    public $timestamps = false;
    protected $table = 'audit_events';

    protected $fillable = [
        'event_id',
        'actor_id',
        'actor_email',
        'actor_role',
        'action',
        'resource_type',
        'resource_id',
        'outcome',
        'severity',
        'ip_address',
        'user_agent',
        'request_id',
        'metadata',
        'previous_hash',
        'event_hash',
        'created_at',
    ];

    protected $casts = [
        'metadata' => 'array',
        'created_at' => 'datetime',
    ];

    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_id');
    }
}

