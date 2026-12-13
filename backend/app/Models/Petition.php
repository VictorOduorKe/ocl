<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Petition extends Model
{
    protected $table = 'petitions';

    protected $fillable = [
        'title',
        'summary',
        'description',
        'purpose',
        'category',
        'county',
        'sub_county',
        'target_authority',
        'requested_action',
        'supporting_information',
        'opening_date',
        'closing_date',
        'quorum_requirement',
        'total_signatures',
        'verified_signatures',
        'status',
        'rejection_reason',
        'created_by',
        'moderated_by',
        'moderated_at',
    ];

    protected $casts = [
        'opening_date' => 'date',
        'closing_date' => 'date',
        'quorum_requirement' => 'integer',
        'total_signatures' => 'integer',
        'verified_signatures' => 'integer',
        'moderated_at' => 'datetime',
    ];

    protected $appends = [
        'signature_count',
        'creator_name',
    ];

    public function getSignatureCountAttribute(): int
    {
        return (int) ($this->total_signatures ?? 0);
    }

    public function getCreatorNameAttribute(): ?string
    {
        return $this->creator?->fullName ?? $this->creator?->name ?? null;
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function moderator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'moderated_by');
    }

    public function signatures(): HasMany
    {
        return $this->hasMany(PetitionSignature::class, 'petition_id');
    }
}

