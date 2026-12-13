<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MilestoneApprovalAudit extends Model
{
    public $timestamps = false;
    protected $table = 'milestone_approval_audits';

    protected $fillable = [
        'milestone_id',
        'approver_id',
        'decision',
        'notes',
        'created_at',
    ];

    public function milestone(): BelongsTo
    {
        return $this->belongsTo(Milestone::class, 'milestone_id');
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approver_id');
    }
}

