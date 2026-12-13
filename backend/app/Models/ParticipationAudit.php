<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ParticipationAudit extends Model
{
    public $timestamps = false;
    protected $table = 'participation_audits';

    protected $fillable = [
        'entity_type',
        'entity_id',
        'actor_id',
        'action',
        'metadata',
        'created_at',
    ];

    protected $casts = [
        'metadata' => 'array',
        'created_at' => 'datetime',
    ];

    protected $appends = [
        'actor_name',
        'actor_role',
        'reason',
    ];

    public function getActorNameAttribute(): ?string
    {
        return $this->actor ? $this->actor->full_name : null;
    }

    public function getActorRoleAttribute(): ?string
    {
        return $this->actor ? $this->actor->role : null;
    }

    public function getReasonAttribute(): ?string
    {
        return $this->metadata['reason'] ?? null;
    }

    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_id');
    }
}

