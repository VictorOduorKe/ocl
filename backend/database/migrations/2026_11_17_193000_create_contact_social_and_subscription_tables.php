<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Organisation Settings & Contact Information
        Schema::create('organisation_settings', function (Blueprint $table) {
            $table->id();
            // Identity
            $table->string('name');
            $table->string('tagline')->nullable();
            $table->text('mission')->nullable();
            $table->string('official_email');
            $table->string('primary_phone');
            $table->string('alternative_phone')->nullable();
            $table->string('website_url')->nullable();
            // Address
            $table->string('country')->default('Kenya');
            $table->string('county')->nullable();
            $table->string('city')->nullable();
            $table->string('physical_address')->nullable();
            $table->string('building_or_street')->nullable();
            $table->string('postal_address')->nullable();
            $table->string('postal_code')->nullable();
            // Additional Contact Info
            $table->string('general_enquiries_email')->nullable();
            $table->string('partnerships_email')->nullable();
            $table->string('public_engagement_email')->nullable();
            $table->string('working_hours')->nullable();
            $table->text('contact_instructions')->nullable();
            // Public Visibility Toggles
            $table->boolean('is_public')->default(true);
            $table->boolean('show_phone')->default(true);
            $table->boolean('show_physical_address')->default(true);
            $table->boolean('show_postal_address')->default(true);
            $table->boolean('show_working_hours')->default(true);
            $table->timestamps();
        });

        // 2. Social Media Accounts
        Schema::create('social_media_accounts', function (Blueprint $table) {
            $table->id();
            $table->string('platform', 50); // tiktok, x, instagram, youtube, linkedin, facebook, whatsapp, telegram, threads, pinterest, github
            $table->string('label', 100);
            $table->string('url', 500);
            $table->integer('display_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index('platform');
            $table->index('is_active');
        });

        // 3. Contact Enquiries
        Schema::create('contact_enquiries', function (Blueprint $table) {
            $table->id();
            $table->string('reference_number', 64)->unique();
            $table->string('full_name');
            $table->string('email');
            $table->string('phone', 50)->nullable();
            $table->string('subject');
            $table->string('category', 100);
            $table->text('message');
            $table->boolean('privacy_acknowledged')->default(true);
            $table->enum('status', ['NEW', 'READ', 'IN_PROGRESS', 'RESPONDED', 'CLOSED'])->default('NEW');
            $table->text('admin_notes')->nullable();
            $table->timestamp('responded_at')->nullable();
            $table->foreignId('responded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('ip_address', 45)->nullable();
            $table->string('user_agent', 500)->nullable();
            $table->timestamps();

            $table->index('status');
            $table->index('category');
            $table->index('created_at');
        });

        // 4. Subscription Categories
        Schema::create('subscription_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('slug', 100)->unique();
            $table->text('description')->nullable();
            $table->integer('display_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 5. Email Subscribers
        Schema::create('email_subscribers', function (Blueprint $table) {
            $table->id();
            $table->string('email')->unique();
            $table->enum('status', ['PENDING_VERIFICATION', 'ACTIVE', 'UNSUBSCRIBED', 'SUPPRESSED'])->default('PENDING_VERIFICATION');
            $table->boolean('consent_given')->default(false);
            $table->timestamp('consent_recorded_at')->nullable();
            $table->string('consent_ip', 45)->nullable();
            $table->string('consent_text', 500)->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->timestamp('unsubscribed_at')->nullable();
            $table->string('unsubscribe_reason', 255)->nullable();
            $table->string('suppression_reason', 255)->nullable();
            $table->string('verification_token', 100)->unique()->nullable();
            $table->timestamp('verification_token_expires_at')->nullable();
            $table->string('unsubscribe_token', 100)->unique()->nullable();
            $table->timestamps();

            $table->index('status');
        });

        // 6. Email Subscriber Category Pivot
        Schema::create('email_subscriber_category', function (Blueprint $table) {
            $table->id();
            $table->foreignId('subscriber_id')->constrained('email_subscribers')->cascadeOnDelete();
            $table->foreignId('category_id')->constrained('subscription_categories')->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['subscriber_id', 'category_id']);
        });

        // 7. Email Delivery Records
        Schema::create('email_delivery_records', function (Blueprint $table) {
            $table->id();
            $table->string('recipient_email');
            $table->string('email_type', 64);
            $table->string('reference_id', 100)->nullable();
            $table->enum('status', ['QUEUED', 'SENT', 'FAILED'])->default('SENT');
            $table->text('error_message')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();

            $table->index('recipient_email');
            $table->index('email_type');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('email_delivery_records');
        Schema::dropIfExists('email_subscriber_category');
        Schema::dropIfExists('email_subscribers');
        Schema::dropIfExists('subscription_categories');
        Schema::dropIfExists('contact_enquiries');
        Schema::dropIfExists('social_media_accounts');
        Schema::dropIfExists('organisation_settings');
    }
};

