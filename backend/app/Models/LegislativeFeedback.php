<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LegislativeFeedback extends Model
{
    protected $table = 'legislative_feedback';

    protected $fillable = [
        'legislative_item_id',
        'user_id',
        'feedback_text',
        'position',
        'moderation_status',
        'moderated_by',
        'moderated_at',
    ];

    protected $casts = [
        'moderated_at' => 'datetime',
    ];

    protected $appends = [
        'stance',
        'status',
        'title',
    ];

    public function getStanceAttribute(): string
    {
        return match ($this->position) {
            'AMENDMENT_PROPOSED' => 'PROPOSAL',
            'GENERAL_COMMENT' => 'NEUTRAL',
            default => $this->position ?? 'SUPPORT',
        };
    }

    public function getStatusAttribute(): string
    {
        return match ($this->moderation_status) {
            'APPROVED' => 'PUBLISHED',
            'PENDING' => 'SUBMITTED',
            default => $this->moderation_status ?? 'SUBMITTED',
        };
    }

    public function getTitleAttribute(): string
    {
        return substr($this->feedback_text, 0, 60) . '...';
    }

    public function item(): BelongsTo
    {
        return $this->belongsTo(LegislativeItem::class, 'legislative_item_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function moderator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'moderated_by');
    }
}

