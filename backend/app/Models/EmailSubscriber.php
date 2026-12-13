<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class EmailSubscriber extends Model
{
    use HasFactory;

    protected $table = 'email_subscribers';

    protected $fillable = [
        'email',
        'status',
        'consent_given',
        'consent_recorded_at',
        'consent_ip',
        'consent_text',
        'verified_at',
        'unsubscribed_at',
        'verification_token',
        'verification_token_expires_at',
        'unsubscribe_token',
        'unsubscribe_reason',
        'suppression_reason',
    ];

    protected $casts = [
        'consent_recorded_at' => 'datetime',
        'consent_given' => 'boolean',
        'verified_at' => 'datetime',
        'unsubscribed_at' => 'datetime',
        'verification_token_expires_at' => 'datetime',
    ];

    public function categories(): BelongsToMany
    {
        return $this->belongsToMany(SubscriptionCategory::class, 'email_subscriber_category', 'subscriber_id', 'category_id')
            ->withTimestamps();
    }

    public function scopeActive($query)
    {
        return $query->where('status', 'ACTIVE');
    }
}

