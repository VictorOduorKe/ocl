<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Thematic Areas
        Schema::create('thematic_areas', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->string('slug')->unique();
            $table->text('definition');
            $table->text('description')->nullable();
            $table->string('icon', 64)->nullable();
            $table->integer('display_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();
        });

        // 2. Areas of Focus
        Schema::create('focus_areas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('thematic_area_id')->constrained('thematic_areas')->cascadeOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description');
            $table->integer('display_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['thematic_area_id', 'name']);
        });

        // 3. Programmes
        Schema::create('programmes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('thematic_area_id')->nullable()->constrained('thematic_areas')->nullOnDelete();
            $table->foreignId('focus_area_id')->nullable()->constrained('focus_areas')->nullOnDelete();
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('summary')->nullable();
            $table->longText('description')->nullable();
            $table->json('objectives')->nullable();
            $table->enum('status', ['PLANNED', 'PLANNING', 'ACTIVE', 'COMPLETED', 'ON_HOLD', 'ARCHIVED'])->default('ACTIVE');
            $table->enum('visibility', ['DRAFT', 'PUBLISHED', 'ARCHIVED'])->default('PUBLISHED');
            $table->string('lead_person_or_team')->nullable();
            $table->string('lead_person')->nullable();
            $table->decimal('budget', 14, 2)->nullable();
            $table->string('location')->nullable();
            $table->string('contact_email')->nullable();
            $table->string('target_audience')->nullable();
            $table->string('coverage_area')->nullable();
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_active')->default(true);
            $table->integer('display_order')->default(0);
            $table->timestamps();
            $table->softDeletes();
        });

        // 4. Programme - Thematic Area Pivot
        Schema::create('programme_thematic_area', function (Blueprint $table) {
            $table->id();
            $table->foreignId('programme_id')->constrained('programmes')->cascadeOnDelete();
            $table->foreignId('thematic_area_id')->constrained('thematic_areas')->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['programme_id', 'thematic_area_id']);
        });

        // 5. Programme - Focus Area Pivot
        Schema::create('programme_focus_area', function (Blueprint $table) {
            $table->id();
            $table->foreignId('programme_id')->constrained('programmes')->cascadeOnDelete();
            $table->foreignId('focus_area_id')->constrained('focus_areas')->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['programme_id', 'focus_area_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('programme_focus_area');
        Schema::dropIfExists('programme_thematic_area');
        Schema::dropIfExists('programmes');
        Schema::dropIfExists('focus_areas');
        Schema::dropIfExists('thematic_areas');
    }
};

