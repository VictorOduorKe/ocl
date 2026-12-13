<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AuditExportJob extends Model
{
    protected $table = 'audit_export_jobs';

    protected $fillable = [
        'job_id',
        'requested_by',
        'format',
        'status',
        'file_path',
        'filters',
    ];

    protected $casts = [
        'filters' => 'array',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requested_by');
    }
}

