<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('civic_alerts', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description');
            $table->enum('alert_type', [
                'OFFICIAL_COUNTY_ALERT',
                'GOVERNMENT_ADVISORY',
                'UTILITY_DOWNTIME',
                'PUBLIC_SAFETY',
                'WEATHER_ENVIRONMENTAL',
                'COMMUNITY_ADVISORY'
            ]);
            $table->enum('severity', ['INFO', 'LOW', 'MODERATE', 'HIGH', 'CRITICAL'])->default('INFO');
            $table->enum('scope', ['NATIONAL', 'COUNTY', 'SUB_COUNTY', 'WARD'])->default('COUNTY');
            $table->string('county', 100)->nullable();
            $table->string('sub_county', 100)->nullable();
            $table->string('ward', 100)->nullable();
            $table->enum('utility_type', ['ELECTRICITY', 'WATER', 'ROADS', 'SANITATION', 'TELECOM', 'NONE'])->default('NONE');
            $table->enum('outage_status', ['PLANNED', 'ONGOING', 'RESTORED', 'CANCELLED', 'NOT_APPLICABLE'])->default('NOT_APPLICABLE');
            $table->dateTime('expected_restoration')->nullable();
            $table->enum('status', ['DRAFT', 'PENDING_VERIFICATION', 'PENDING_REVIEW', 'VERIFIED', 'PUBLISHED', 'ACTIVE', 'REJECTED', 'ARCHIVED'])->default('DRAFT');
            $table->foreignId('author_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable();
            $table->timestamp('published_at')->nullable();
            $table->timestamp('archived_at')->nullable();
            $table->timestamps();

            $table->index('alert_type');
            $table->index('severity');
            $table->index('status');
            $table->index('county');
            $table->index('published_at');
        });

        Schema::create('civic_alert_audits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('alert_id')->constrained('civic_alerts')->cascadeOnDelete();
            $table->foreignId('actor_id')->constrained('users')->cascadeOnDelete();
            $table->string('action', 100);
            $table->json('previous_state')->nullable();
            $table->json('new_state')->nullable();
            $table->text('notes')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index('alert_id');
            $table->index('actor_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('civic_alert_audits');
        Schema::dropIfExists('civic_alerts');
    }
};

