<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Milestone extends Model
{
    protected $table = 'milestone_roadmap';

    protected $fillable = [
        'milestone_code',
        'title',
        'description',
        'status',
        'order_index',
        'verification_criteria',
    ];

    protected $casts = [
        'verification_criteria' => 'array',
    ];

    public function approvals(): HasMany
    {
        return $this->hasMany(MilestoneApprovalAudit::class, 'milestone_id')->orderBy('created_at', 'desc');
    }

    public function changeAudits(): HasMany
    {
        return $this->hasMany(MilestoneChangeAudit::class, 'milestone_id')->orderBy('created_at', 'desc');
    }
}

