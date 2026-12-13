<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Organisation Identity and Address Details
        Schema::create('organisation_details', function (Blueprint $table) {
            $table->id();
            $table->string('org_name');
            $table->string('official_email');
            $table->string('primary_phone', 50);
            $table->string('secondary_phone', 50)->nullable();
            $table->string('website_url')->nullable();
            $table->string('country', 100)->default('Kenya');
            $table->string('county', 100)->nullable();
            $table->string('city', 100)->nullable();
            $table->text('physical_address')->nullable();
            $table->string('building_street')->nullable();
            $table->string('postal_address')->nullable();
            $table->string('postal_code', 50)->nullable();
            $table->string('general_inquiries_email')->nullable();
            $table->string('partnerships_email')->nullable();
            $table->string('public_engagement_email')->nullable();
            $table->string('working_hours')->nullable();
            $table->text('contact_instructions')->nullable();
            $table->boolean('is_public')->default(true);
            $table->timestamps();
        });

        // 2. Dynamic Social Media Accounts
        Schema::create('social_media_links', function (Blueprint $table) {
            $table->id();
            $table->string('platform', 50); // e.g. tiktok, x, instagram, youtube, linkedin, facebook, etc.
            $table->string('url', 500);
            $table->string('display_label', 100);
            $table->integer('display_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('social_media_links');
        Schema::dropIfExists('organisation_details');
    }
};
