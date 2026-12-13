<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class OrganisationSetting extends Model
{
    use HasFactory;

    protected $table = 'organisation_settings';

    protected $fillable = [
        'name',
        'tagline',
        'mission',
        'official_email',
        'primary_phone',
        'alternative_phone',
        'website_url',
        'country',
        'county',
        'city',
        'physical_address',
        'building_or_street',
        'postal_address',
        'postal_code',
        'general_enquiries_email',
        'partnerships_email',
        'public_engagement_email',
        'working_hours',
        'contact_instructions',
        'is_public',
        'show_phone',
        'show_physical_address',
        'show_postal_address',
        'show_working_hours',
    ];

    protected $casts = [
        'is_public' => 'boolean',
        'show_phone' => 'boolean',
        'show_physical_address' => 'boolean',
        'show_postal_address' => 'boolean',
        'show_working_hours' => 'boolean',
    ];

    /**
     * Get or create the primary organization settings instance.
     */
    public static function instance(): self
    {
        return static::first() ?? static::create([
            'name' => 'Open Civic AI Lab',
            'tagline' => 'Sovereign Civic Intelligence & Public Participation Infrastructure',
            'mission' => 'Empowering Kenyan citizens with AI-assisted incident verification, public service accountability, and transparent civic participation.',
            'official_email' => 'info@civicwatch.ke',
            'primary_phone' => '+254 20 790 3000',
            'alternative_phone' => '+254 700 123 456',
            'website_url' => 'https://civicwatch.ke',
            'country' => 'Kenya',
            'county' => 'Nairobi County',
            'city' => 'Nairobi',
            'physical_address' => 'Kilimani Business Hub, 4th Floor',
            'building_or_street' => 'Argwings Kodhek Road',
            'postal_address' => 'P.O. Box 42100 - 00100',
            'postal_code' => '00100',
            'general_enquiries_email' => 'contact@civicwatch.ke',
            'partnerships_email' => 'partnerships@civicwatch.ke',
            'public_engagement_email' => 'participation@civicwatch.ke',
            'working_hours' => 'Monday - Friday: 8:00 AM - 5:00 PM EAT',
            'contact_instructions' => 'For urgent public utility incidents or whistleblower disclosures, submit an encrypted report directly via our secure citizen reporting portal.',
            'is_public' => true,
            'show_phone' => true,
            'show_physical_address' => true,
            'show_postal_address' => true,
            'show_working_hours' => true,
        ]);
    }
}

