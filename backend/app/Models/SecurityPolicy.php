<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SecurityPolicy extends Model
{
    protected $table = 'security_policies';

    protected $fillable = [
        'policy_key',
        'policy_name',
        'description',
        'policy_value',
        'is_enforced',
    ];

    protected $casts = [
        'policy_value' => 'array',
        'is_enforced' => 'boolean',
    ];

    public function history(): HasMany
    {
        return $this->hasMany(SecurityPolicyHistory::class, 'policy_id')->orderBy('created_at', 'desc');
    }
}

