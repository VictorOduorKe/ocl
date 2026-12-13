<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VerificationRequest extends Model
{
    public $timestamps = false;
    protected $table = 'verification_requests';

    protected $fillable = [
        'user_id',
        'claim_text',
        'source_url',
        'source_title',
        'image_path',
        'image_mime_type',
        'status',
        'confidence',
        'main_claim',
        'summary',
        'supporting_information',
        'contradictory_information',
        'missing_context',
        'recommended_verification',
        'limitations',
        'is_opinion_or_speculation',
        'provider',
        'model_used',
        'prompt_version',
        'response_time_ms',
        'created_at',
    ];

    protected $casts = [
        'supporting_information' => 'array',
        'contradictory_information' => 'array',
        'missing_context' => 'array',
        'recommended_verification' => 'array',
        'is_opinion_or_speculation' => 'boolean',
        'created_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}

