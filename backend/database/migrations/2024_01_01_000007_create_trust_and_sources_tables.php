<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sources', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('organization')->nullable();
            $table->enum('source_type', [
                'GOVERNMENT',
                'COUNTY',
                'PUBLIC_UTILITY',
                'CIVIL_SOCIETY',
                'COMMUNITY',
                'OFFICIAL_ORGANIZATION',
                'MEDIA',
                'OTHER'
            ])->default('COMMUNITY');
            $table->string('website', 500)->nullable();
            $table->text('description')->nullable();
            $table->string('contact_email')->nullable();
            $table->string('contact_phone', 50)->nullable();
            $table->enum('verification_status', [
                'UNVERIFIED',
                'UNDER_REVIEW',
                'VERIFIED',
                'DISPUTED',
                'FLAGGED'
            ])->default('UNVERIFIED');
            $table->tinyInteger('trust_score')->default(3); // 1 to 5 scale
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index('source_type');
            $table->index('verification_status');
        });

        Schema::create('verification_records', function (Blueprint $table) {
            $table->id();
            $table->enum('entity_type', ['REPORT', 'ALERT', 'PETITION', 'HEARING', 'SOURCE', 'CLAIM']);
            $table->unsignedBigInteger('entity_id');
            $table->enum('status', ['UNVERIFIED', 'UNDER_REVIEW', 'VERIFIED', 'DISPUTED', 'CORRECTED', 'WITHDRAWN'])->default('UNVERIFIED');
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('summary')->nullable();
            $table->tinyInteger('confidence_rating')->default(3);
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();

            $table->index(['entity_type', 'entity_id']);
            $table->index('status');
        });

        Schema::create('verification_references', function (Blueprint $table) {
            $table->id();
            $table->foreignId('verification_record_id')->constrained('verification_records')->cascadeOnDelete();
            $table->string('title');
            $table->string('url', 1000)->nullable();
            $table->string('document_number', 100)->nullable();
            $table->string('issuing_authority')->nullable();
            $table->date('publication_date')->nullable();
            $table->text('excerpt')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index('verification_record_id');
        });

        Schema::create('verification_audits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('verification_record_id')->constrained('verification_records')->cascadeOnDelete();
            $table->foreignId('actor_id')->constrained('users')->cascadeOnDelete();
            $table->string('action', 100);
            $table->json('previous_state')->nullable();
            $table->json('new_state')->nullable();
            $table->text('notes')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index('verification_record_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('verification_audits');
        Schema::dropIfExists('verification_references');
        Schema::dropIfExists('verification_records');
        Schema::dropIfExists('sources');
    }
};

