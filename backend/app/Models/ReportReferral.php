<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ReportReferral extends Model
{
    protected $table = 'report_referrals';

    protected $fillable = [
        'report_id',
        'agency_name',
        'agency_type',
        'contact_person',
        'contact_email',
        'referral_reference',
        'status',
        'referred_by',
        'notes',
    ];

    public function report(): BelongsTo
    {
        return $this->belongsTo(Report::class, 'report_id');
    }

    public function referrer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'referred_by');
    }
}

