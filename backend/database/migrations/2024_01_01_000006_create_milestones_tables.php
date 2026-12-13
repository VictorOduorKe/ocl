<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('milestone_roadmap', function (Blueprint $table) {
            $table->id();
            $table->string('milestone_code', 32)->unique();
            $table->string('title');
            $table->text('description');
            $table->enum('status', ['NOT_STARTED', 'IN_PROGRESS', 'NEEDS_VERIFICATION', 'COMPLETED', 'REGRESSION_REPORTED'])->default('NOT_STARTED');
            $table->integer('order_index')->default(0);
            $table->json('verification_criteria')->nullable();
            $table->timestamps();
        });

        Schema::create('milestone_approval_audits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('milestone_id')->constrained('milestone_roadmap')->cascadeOnDelete();
            $table->foreignId('approver_id')->constrained('users')->cascadeOnDelete();
            $table->enum('decision', ['APPROVED', 'REJECTED', 'REGRESSION_FLAGGED']);
            $table->text('notes')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('milestone_change_audits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('milestone_id')->constrained('milestone_roadmap')->cascadeOnDelete();
            $table->foreignId('actor_id')->constrained('users')->cascadeOnDelete();
            $table->string('field_changed', 100);
            $table->text('old_value')->nullable();
            $table->text('new_value')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('milestone_change_audits');
        Schema::dropIfExists('milestone_approval_audits');
        Schema::dropIfExists('milestone_roadmap');
    }
};

