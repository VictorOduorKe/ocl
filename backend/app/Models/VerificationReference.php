<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VerificationReference extends Model
{
    public $timestamps = false;
    protected $table = 'verification_references';

    protected $fillable = [
        'verification_record_id',
        'title',
        'url',
        'document_number',
        'issuing_authority',
        'publication_date',
        'excerpt',
        'created_at',
    ];

    protected $casts = [
        'publication_date' => 'date',
        'created_at' => 'datetime',
    ];

    public function record(): BelongsTo
    {
        return $this->belongsTo(VerificationRecord::class, 'verification_record_id');
    }
}

