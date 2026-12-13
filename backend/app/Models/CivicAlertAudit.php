<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CivicAlertAudit extends Model
{
    public $timestamps = false;
    protected $table = 'civic_alert_audits';

    protected $fillable = [
        'alert_id',
        'actor_id',
        'action',
        'previous_state',
        'new_state',
        'notes',
        'created_at',
    ];

    protected $casts = [
        'previous_state' => 'array',
        'new_state' => 'array',
        'created_at' => 'datetime',
    ];

    public function alert(): BelongsTo
    {
        return $this->belongsTo(CivicAlert::class, 'alert_id');
    }

    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_id');
    }
}

