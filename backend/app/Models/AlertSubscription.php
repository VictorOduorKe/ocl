<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AlertSubscription extends Model
{
    public $timestamps = false;
    protected $table = 'alert_subscriptions';

    protected $fillable = [
        'user_id',
        'county',
        'alert_type',
        'severity_threshold',
        'channel',
        'created_at',
    ];

    protected $appends = [
        'alertType',
        'severityThreshold',
    ];

    public function getAlertTypeAttribute(): ?string
    {
        return $this->attributes['alert_type'] ?? null;
    }

    public function getSeverityThresholdAttribute(): ?string
    {
        return $this->attributes['severity_threshold'] ?? null;
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}

