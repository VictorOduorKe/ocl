<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Programme extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'slug',
        'summary',
        'description',
        'status',
        'lead_person_or_team',
        'contact_email',
        'target_audience',
        'coverage_area',
        'start_date',
        'end_date',
        'is_featured',
        'is_active',
        'display_order',
    ];

    protected $casts = [
        'is_featured' => 'boolean',
        'is_active' => 'boolean',
        'display_order' => 'integer',
        'start_date' => 'date',
        'end_date' => 'date',
    ];

    public function thematicAreas(): BelongsToMany
    {
        return $this->belongsToMany(ThematicArea::class, 'programme_thematic_area')
            ->withTimestamps();
    }

    public function focusAreas(): BelongsToMany
    {
        return $this->belongsToMany(FocusArea::class, 'programme_focus_area')
            ->withTimestamps();
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeFeatured($query)
    {
        return $query->where('is_featured', true);
    }

    public function scopeOrdered($query)
    {
        return $query->orderBy('display_order', 'asc')->orderBy('title', 'asc');
    }
}

