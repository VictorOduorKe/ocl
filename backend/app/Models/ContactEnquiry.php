<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ContactEnquiry extends Model
{
    use HasFactory;

    protected $table = 'contact_enquiries';

    protected $fillable = [
        'reference_number',
        'full_name',
        'email',
        'phone',
        'subject',
        'category',
        'message',
        'privacy_acknowledged',
        'status',
        'admin_notes',
        'responded_at',
        'responded_by',
        'ip_address',
        'user_agent',
    ];

    protected $casts = [
        'privacy_acknowledged' => 'boolean',
        'responded_at' => 'datetime',
    ];

    public function responder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'responded_by');
    }
}

