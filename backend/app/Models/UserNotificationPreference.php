<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserNotificationPreference extends Model
{
    public $timestamps = false;
    protected $table = 'user_notification_preferences';
    protected $primaryKey = 'user_id';
    public $incrementing = false;

    protected $fillable = [
        'user_id',
        'email_notifications',
        'in_app_notifications',
        'sms_notifications',
        'frequency',
        'quiet_hours_enabled',
        'quiet_hours_start',
        'quiet_hours_end',
        'updated_at',
    ];

    protected $casts = [
        'email_notifications' => 'boolean',
        'in_app_notifications' => 'boolean',
        'sms_notifications' => 'boolean',
        'quiet_hours_enabled' => 'boolean',
        'updated_at' => 'datetime',
    ];

    protected $appends = [
        'inAppEnabled',
        'emailConfigured',
        'minSeverity',
        'min_severity',
    ];

    public function getInAppEnabledAttribute(): bool
    {
        return (bool) ($this->attributes['in_app_notifications'] ?? true);
    }

    public function getEmailConfiguredAttribute(): bool
    {
        return false;
    }

    public function getMinSeverityAttribute(): string
    {
        return 'HIGH';
    }

    public function getMinSeverityColumnAttribute(): string
    {
        return 'HIGH';
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}

