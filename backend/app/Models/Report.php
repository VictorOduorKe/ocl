<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Report extends Model
{
    protected $table = 'reports';

    protected $fillable = [
        'reference',
        'user_id',
        'category_id',
        'title',
        'description',
        'county',
        'sub_county',
        'ward',
        'landmark',
        'latitude',
        'longitude',
        'incident_date',
        'status',
        'is_anonymous',
        'preferred_contact',
    ];

    protected $casts = [
        'latitude' => 'float',
        'longitude' => 'float',
        'incident_date' => 'datetime',
        'is_anonymous' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(ReportCategory::class, 'category_id');
    }

    public function attachments(): HasMany
    {
        return $this->hasMany(ReportAttachment::class, 'report_id');
    }

    public function statusHistory(): HasMany
    {
        return $this->hasMany(ReportStatusHistory::class, 'report_id')->orderBy('created_at', 'asc');
    }

    public function assignments(): HasMany
    {
        return $this->hasMany(ReportAssignment::class, 'report_id')->orderBy('assigned_at', 'desc');
    }

    public function internalNotes(): HasMany
    {
        return $this->hasMany(ReportInternalNote::class, 'report_id')->orderBy('created_at', 'desc');
    }

    public function updates(): HasMany
    {
        return $this->hasMany(ReportUpdate::class, 'report_id')->orderBy('created_at', 'asc');
    }

    public function referrals(): HasMany
    {
        return $this->hasMany(ReportReferral::class, 'report_id')->orderBy('created_at', 'desc');
    }
}

