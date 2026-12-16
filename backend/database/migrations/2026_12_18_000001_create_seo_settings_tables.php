<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('seo_settings', function (Blueprint $table) {
            $table->id();
            $table->string('website_name');
            $table->string('canonical_domain')->nullable();
            $table->string('default_page_title', 255);
            $table->text('default_meta_description');
            $table->string('default_social_title', 255)->nullable();
            $table->text('default_social_description')->nullable();
            $table->string('default_social_image_url', 1000)->nullable();
            $table->string('language', 10)->default('en');
            $table->boolean('default_indexable')->default(true);
            $table->boolean('default_follow')->default(true);
            $table->boolean('sitemap_enabled')->default(true);
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('seo_page_metadata', function (Blueprint $table) {
            $table->id();
            $table->string('page_key', 80)->unique();
            $table->string('title_template', 255)->nullable();
            $table->text('description_template')->nullable();
            $table->string('canonical_url', 1000)->nullable();
            $table->string('og_title_template', 255)->nullable();
            $table->text('og_description_template')->nullable();
            $table->string('social_image_url', 1000)->nullable();
            $table->boolean('indexable')->default(true);
            $table->boolean('follow')->default(true);
            $table->boolean('include_in_sitemap')->default(true);
            $table->text('summary')->nullable();
            $table->text('introduction')->nullable();
            $table->json('faqs')->nullable();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('seo_page_metadata');
        Schema::dropIfExists('seo_settings');
    }
};
