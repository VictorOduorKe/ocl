<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class OrganisationDetail extends Model
{
    use HasFactory;

    protected $table = 'organisation_details';

    protected $fillable = [
        'org_name',
        'official_email',
        'primary_phone',
        'secondary_phone',
        'website_url',
        'country',
        'county',
        'city',
        'physical_address',
        'building_street',
        'postal_address',
        'postal_code',
        'general_inquiries_email',
        'partnerships_email',
        'public_engagement_email',
        'working_hours',
        'contact_instructions',
        'is_public',
    ];

    protected $casts = [
        'is_public' => 'boolean',
    ];

    public function scopePublic($query)
    {
        return $query->where('is_public', true);
    }
}
