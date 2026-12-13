<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MilestoneChangeAudit extends Model
{
    public $timestamps = false;
    protected $table = 'milestone_change_audits';

    protected $fillable = [
        'milestone_id',
        'actor_id',
        'field_changed',
        'old_value',
        'new_value',
        'created_at',
    ];

    public function milestone(): BelongsTo
    {
        return $this->belongsTo(Milestone::class, 'milestone_id');
    }

    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_id');
    }
}

