<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LegislativeItem extends Model
{
    protected $table = 'legislative_items';

    protected $fillable = [
        'bill_number',
        'title',
        'summary',
        'sponsoring_committee',
        'jurisdiction',
        'county',
        'submission_deadline',
        'document_url',
        'status',
    ];

    protected $casts = [
        'submission_deadline' => 'date',
    ];

    protected $appends = [
        'reference_code',
        'level',
        'feedback_deadline',
        'sponsoring_body',
        'feedback_count',
    ];

    public function getReferenceCodeAttribute(): string
    {
        return $this->bill_number;
    }

    public function getLevelAttribute(): string
    {
        return $this->jurisdiction;
    }

    public function getFeedbackDeadlineAttribute(): ?string
    {
        return $this->submission_deadline?->toDateString();
    }

    public function getSponsoringBodyAttribute(): ?string
    {
        return $this->sponsoring_committee;
    }

    public function getFeedbackCountAttribute(): int
    {
        return $this->feedback()->where('moderation_status', 'APPROVED')->count();
    }

    public function feedback(): HasMany
    {
        return $this->hasMany(LegislativeFeedback::class, 'legislative_item_id');
    }
}

