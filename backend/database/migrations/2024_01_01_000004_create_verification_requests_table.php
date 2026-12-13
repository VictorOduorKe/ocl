<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('verification_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->text('claim_text');
            $table->string('source_url', 1000)->nullable();
            $table->string('source_title')->nullable();
            $table->string('image_path', 500)->nullable();
            $table->string('image_mime_type', 100)->nullable();
            $table->enum('status', [
                'REQUIRES_VERIFICATION',
                'EVIDENCE_SUPPORTS_CLAIM',
                'EVIDENCE_CONFLICTS_WITH_CLAIM',
                'INSUFFICIENT_EVIDENCE',
                'MISSING_CONTEXT'
            ])->default('REQUIRES_VERIFICATION');
            $table->enum('confidence', ['LOW', 'MEDIUM', 'HIGH'])->default('MEDIUM');
            $table->string('main_claim', 500)->nullable();
            $table->text('summary')->nullable();
            $table->json('supporting_information')->nullable();
            $table->json('contradictory_information')->nullable();
            $table->json('missing_context')->nullable();
            $table->json('recommended_verification')->nullable();
            $table->text('limitations')->nullable();
            $table->boolean('is_opinion_or_speculation')->default(false);
            $table->string('provider', 50)->default('gemini');
            $table->string('model_used', 100)->nullable();
            $table->string('prompt_version', 20)->nullable();
            $table->integer('response_time_ms')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index('user_id');
            $table->index('status');
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('verification_requests');
    }
};

