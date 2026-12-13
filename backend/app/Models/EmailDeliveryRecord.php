<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EmailDeliveryRecord extends Model
{
    use HasFactory;

    protected $table = 'email_delivery_records';

    protected $fillable = [
        'recipient_email',
        'email_type',
        'reference_id',
        'status',
        'error_message',
        'sent_at',
    ];

    protected $casts = [
        'sent_at' => 'datetime',
    ];
}

