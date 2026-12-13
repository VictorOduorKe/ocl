<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('petitions', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('summary', 500);
            $table->text('description');
            $table->text('purpose');
            $table->string('category', 100);
            $table->string('county', 100)->nullable();
            $table->string('sub_county', 100)->nullable();
            $table->string('target_authority');
            $table->text('requested_action');
            $table->text('supporting_information')->nullable();
            $table->date('opening_date');
            $table->date('closing_date');
            $table->integer('quorum_requirement')->default(50);
            $table->integer('total_signatures')->default(0);
            $table->integer('verified_signatures')->default(0);
            $table->enum('status', ['DRAFT', 'PENDING_REVIEW', 'PUBLISHED', 'CLOSED', 'QUORUM_REACHED', 'REJECTED', 'ARCHIVED'])->default('DRAFT');
            $table->text('rejection_reason')->nullable();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->foreignId('moderated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('moderated_at')->nullable();
            $table->timestamps();

            $table->index('status');
            $table->index('county');
            $table->index('category');
            $table->index('created_by');
        });

        Schema::create('petition_signatures', function (Blueprint $table) {
            $table->id();
            $table->foreignId('petition_id')->constrained('petitions')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('county', 100);
            $table->string('ward', 100)->nullable();
            $table->boolean('is_anonymous')->default(false);
            $table->timestamp('signed_at')->useCurrent();

            $table->unique(['petition_id', 'user_id']);
            $table->index('petition_id');
            $table->index('county');
        });

        Schema::create('budget_hearings', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description');
            $table->string('county', 100);
            $table->string('sub_county', 100)->nullable();
            $table->string('venue');
            $table->dateTime('hearing_date');
            $table->string('document_url', 500)->nullable();
            $table->enum('status', ['SCHEDULED', 'ONGOING', 'CONCLUDED', 'CANCELLED'])->default('SCHEDULED');
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->timestamps();

            $table->index('county');
            $table->index('status');
            $table->index('hearing_date');
        });

        Schema::create('legislative_items', function (Blueprint $table) {
            $table->id();
            $table->string('bill_number', 50)->unique();
            $table->string('title');
            $table->text('summary');
            $table->string('sponsoring_committee')->nullable();
            $table->enum('jurisdiction', ['NATIONAL', 'COUNTY'])->default('NATIONAL');
            $table->string('county', 100)->nullable();
            $table->date('submission_deadline');
            $table->string('document_url', 500)->nullable();
            $table->enum('status', ['OPEN_FOR_INPUT', 'UNDER_REVIEW', 'CONCLUDED', 'WITHDRAWN'])->default('OPEN_FOR_INPUT');
            $table->timestamps();

            $table->index('status');
            $table->index('submission_deadline');
        });

        Schema::create('legislative_feedback', function (Blueprint $table) {
            $table->id();
            $table->foreignId('legislative_item_id')->constrained('legislative_items')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->text('feedback_text');
            $table->enum('position', ['SUPPORT', 'OPPOSE', 'AMENDMENT_PROPOSED', 'GENERAL_COMMENT'])->default('GENERAL_COMMENT');
            $table->enum('moderation_status', ['PENDING', 'APPROVED', 'REJECTED'])->default('PENDING');
            $table->foreignId('moderated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('moderated_at')->nullable();
            $table->timestamps();

            $table->index('legislative_item_id');
            $table->index('moderation_status');
        });

        Schema::create('participation_audits', function (Blueprint $table) {
            $table->id();
            $table->enum('entity_type', ['PETITION', 'HEARING', 'LEGISLATIVE_ITEM', 'FEEDBACK']);
            $table->unsignedBigInteger('entity_id');
            $table->foreignId('actor_id')->constrained('users')->cascadeOnDelete();
            $table->string('action', 100);
            $table->json('metadata')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['entity_type', 'entity_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('participation_audits');
        Schema::dropIfExists('legislative_feedback');
        Schema::dropIfExists('legislative_items');
        Schema::dropIfExists('budget_hearings');
        Schema::dropIfExists('petition_signatures');
        Schema::dropIfExists('petitions');
    }
};

