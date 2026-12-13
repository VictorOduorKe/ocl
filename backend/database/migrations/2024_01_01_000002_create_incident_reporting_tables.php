<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('report_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100)->unique();
            $table->text('description');
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index('is_active');
        });

        Schema::create('reports', function (Blueprint $table) {
            $table->id();
            $table->string('reference', 32)->unique();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('category_id')->constrained('report_categories')->cascadeOnDelete();
            $table->string('title');
            $table->text('description');
            $table->string('county', 100);
            $table->string('sub_county', 100)->nullable();
            $table->string('ward', 100)->nullable();
            $table->string('landmark')->nullable();
            $table->decimal('latitude', 10, 8)->nullable();
            $table->decimal('longitude', 11, 8)->nullable();
            $table->dateTime('incident_date');
            $table->enum('status', [
                'Submitted',
                'Under Review',
                'Verified',
                'Assigned',
                'In Progress',
                'Resolved',
                'Closed',
                'Rejected',
                'Dismissed'
            ])->default('Submitted');
            $table->boolean('is_anonymous')->default(false);
            $table->enum('preferred_contact', ['email', 'phone', 'none'])->default('email');
            $table->timestamps();

            $table->index('user_id');
            $table->index('category_id');
            $table->index('status');
            $table->index('county');
            $table->index('created_at');
        });

        Schema::create('report_attachments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('report_id')->constrained('reports')->cascadeOnDelete();
            $table->string('original_filename');
            $table->string('stored_filename');
            $table->string('file_path', 500);
            $table->unsignedBigInteger('file_size');
            $table->string('mime_type', 100);
            $table->string('sha256_hash', 64);
            $table->timestamp('created_at')->useCurrent();

            $table->index('report_id');
        });

        Schema::create('report_status_history', function (Blueprint $table) {
            $table->id();
            $table->foreignId('report_id')->constrained('reports')->cascadeOnDelete();
            $table->enum('status', [
                'Submitted',
                'Under Review',
                'Verified',
                'Assigned',
                'In Progress',
                'Resolved',
                'Closed',
                'Rejected',
                'Dismissed'
            ]);
            $table->foreignId('changed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('note')->nullable();
            $table->boolean('is_public')->default(true);
            $table->timestamp('created_at')->useCurrent();

            $table->index('report_id');
            $table->index('status');
        });

        Schema::create('report_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('report_id')->constrained('reports')->cascadeOnDelete();
            $table->foreignId('assigned_to')->constrained('users')->cascadeOnDelete();
            $table->foreignId('assigned_by')->constrained('users')->cascadeOnDelete();
            $table->timestamp('assigned_at')->useCurrent();
            $table->timestamp('unassigned_at')->nullable();
            $table->text('notes')->nullable();

            $table->index('report_id');
            $table->index('assigned_to');
        });

        Schema::create('report_internal_notes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('report_id')->constrained('reports')->cascadeOnDelete();
            $table->foreignId('author_id')->constrained('users')->cascadeOnDelete();
            $table->text('note');
            $table->timestamp('created_at')->useCurrent();

            $table->index('report_id');
        });

        Schema::create('report_updates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('report_id')->constrained('reports')->cascadeOnDelete();
            $table->foreignId('author_id')->constrained('users')->cascadeOnDelete();
            $table->text('update_text');
            $table->timestamp('created_at')->useCurrent();

            $table->index('report_id');
        });

        Schema::create('report_referrals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('report_id')->constrained('reports')->cascadeOnDelete();
            $table->string('agency_name');
            $table->string('agency_type', 100);
            $table->string('contact_person')->nullable();
            $table->string('contact_email')->nullable();
            $table->string('referral_reference', 100)->nullable();
            $table->enum('status', ['PENDING', 'SENT', 'ACKNOWLEDGED', 'ACTION_TAKEN', 'CLOSED'])->default('PENDING');
            $table->foreignId('referred_by')->constrained('users')->cascadeOnDelete();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index('report_id');
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('report_referrals');
        Schema::dropIfExists('report_updates');
        Schema::dropIfExists('report_internal_notes');
        Schema::dropIfExists('report_assignments');
        Schema::dropIfExists('report_status_history');
        Schema::dropIfExists('report_attachments');
        Schema::dropIfExists('reports');
        Schema::dropIfExists('report_categories');
    }
};

