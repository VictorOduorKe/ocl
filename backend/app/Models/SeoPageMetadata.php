<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SeoPageMetadata extends Model
{
    protected $table = 'seo_page_metadata';

    protected $fillable = [
        'page_key',
        'title_template',
        'description_template',
        'canonical_url',
        'og_title_template',
        'og_description_template',
        'social_image_url',
        'indexable',
        'follow',
        'include_in_sitemap',
        'summary',
        'introduction',
        'faqs',
        'updated_by',
    ];

    protected $casts = [
        'indexable' => 'boolean',
        'follow' => 'boolean',
        'include_in_sitemap' => 'boolean',
        'faqs' => 'array',
    ];
}
