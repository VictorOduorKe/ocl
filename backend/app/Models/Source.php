<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Source extends Model
{
    protected $table = 'sources';

    protected $fillable = [
        'name',
        'organization',
        'source_type',
        'website',
        'description',
        'contact_email',
        'contact_phone',
        'verification_status',
        'trust_score',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'trust_score' => 'integer',
    ];
}

