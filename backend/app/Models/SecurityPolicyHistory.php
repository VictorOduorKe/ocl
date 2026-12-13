<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SecurityPolicyHistory extends Model
{
    public $timestamps = false;
    protected $table = 'security_policy_history';

    protected $fillable = [
        'policy_id',
        'changed_by',
        'old_value',
        'new_value',
        'reason',
        'created_at',
    ];

    protected $casts = [
        'old_value' => 'array',
        'new_value' => 'array',
        'created_at' => 'datetime',
    ];

    public function policy(): BelongsTo
    {
        return $this->belongsTo(SecurityPolicy::class, 'policy_id');
    }

    public function changer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by');
    }
}

