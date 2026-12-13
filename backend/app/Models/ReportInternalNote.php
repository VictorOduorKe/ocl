<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ReportInternalNote extends Model
{
    public $timestamps = false;
    protected $table = 'report_internal_notes';

    protected $fillable = [
        'report_id',
        'author_id',
        'note',
        'created_at',
    ];

    public function report(): BelongsTo
    {
        return $this->belongsTo(Report::class, 'report_id');
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }
}

