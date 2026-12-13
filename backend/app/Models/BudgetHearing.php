<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BudgetHearing extends Model
{
    protected $table = 'budget_hearings';

    protected $fillable = [
        'title',
        'description',
        'county',
        'sub_county',
        'venue',
        'hearing_date',
        'document_url',
        'status',
        'created_by',
    ];

    protected $casts = [
        'hearing_date' => 'datetime',
    ];

    protected $appends = [
        'creator_name',
    ];

    public function getCreatorNameAttribute(): ?string
    {
        return $this->creator ? $this->creator->full_name : null;
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}

