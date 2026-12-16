<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SeoSetting extends Model
{
    protected $fillable = [
        'website_name',
        'canonical_domain',
        'default_page_title',
        'default_meta_description',
        'default_social_title',
        'default_social_description',
        'default_social_image_url',
        'language',
        'default_indexable',
        'default_follow',
        'sitemap_enabled',
        'updated_by',
    ];

    protected $casts = [
        'default_indexable' => 'boolean',
        'default_follow' => 'boolean',
        'sitemap_enabled' => 'boolean',
    ];
}
