<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('audit_events', function (Blueprint $table) {
            $table->id();
            $table->string('event_id', 64)->unique();
            $table->foreignId('actor_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('actor_email')->nullable();
            $table->string('actor_role', 50)->nullable();
            $table->string('action', 100);
            $table->string('resource_type', 100);
            $table->string('resource_id', 100)->nullable();
            $table->enum('outcome', ['SUCCESS', 'FAILURE', 'DENIED', 'BLOCKED'])->default('SUCCESS');
            $table->enum('severity', ['INFO', 'NOTICE', 'WARNING', 'SECURITY', 'CRITICAL'])->default('INFO');
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->string('request_id', 64)->nullable();
            $table->json('metadata')->nullable();
            $table->string('previous_hash', 64)->nullable();
            $table->string('event_hash', 64);
            $table->timestamp('created_at')->useCurrent();

            $table->index('actor_id');
            $table->index('action');
            $table->index(['resource_type', 'resource_id']);
            $table->index('severity');
            $table->index('created_at');
        });

        Schema::create('audit_export_jobs', function (Blueprint $table) {
            $table->id();
            $table->string('job_id', 64)->unique();
            $table->foreignId('requested_by')->constrained('users')->cascadeOnDelete();
            $table->string('format', 20)->default('CSV');
            $table->enum('status', ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'])->default('PENDING');
            $table->string('file_path', 500)->nullable();
            $table->json('filters')->nullable();
            $table->timestamps();
        });

        Schema::create('security_events', function (Blueprint $table) {
            $table->id();
            $table->string('event_type', 100);
            $table->enum('severity', ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])->default('MEDIUM');
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->json('details')->nullable();
            $table->enum('status', ['OPEN', 'INVESTIGATING', 'RESOLVED', 'FALSE_POSITIVE'])->default('OPEN');
            $table->text('resolution_notes')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index('event_type');
            $table->index('severity');
            $table->index('status');
        });

        Schema::create('api_keys', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('key_prefix', 16);
            $table->string('key_hash', 64)->unique();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->json('scopes')->nullable();
            $table->integer('rate_limit_per_minute')->default(60);
            $table->boolean('is_active')->default(true);
            $table->timestamp('last_used_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();

            $table->index('key_prefix');
            $table->index('is_active');
        });

        Schema::create('webhooks', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('url', 1000);
            $table->string('secret_token');
            $table->json('events');
            $table->boolean('is_active')->default(true);
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->timestamps();

            $table->index('is_active');
        });

        Schema::create('webhook_deliveries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('webhook_id')->constrained('webhooks')->cascadeOnDelete();
            $table->string('event_type', 100);
            $table->json('payload');
            $table->integer('response_status')->nullable();
            $table->text('response_body')->nullable();
            $table->integer('duration_ms')->nullable();
            $table->boolean('success')->default(false);
            $table->timestamp('attempted_at')->useCurrent();

            $table->index('webhook_id');
            $table->index('success');
        });

        Schema::create('security_policies', function (Blueprint $table) {
            $table->id();
            $table->string('policy_key', 100)->unique();
            $table->string('policy_name');
            $table->text('description')->nullable();
            $table->json('policy_value');
            $table->boolean('is_enforced')->default(true);
            $table->timestamps();
        });

        Schema::create('security_policy_history', function (Blueprint $table) {
            $table->id();
            $table->foreignId('policy_id')->constrained('security_policies')->cascadeOnDelete();
            $table->foreignId('changed_by')->constrained('users')->cascadeOnDelete();
            $table->json('old_value')->nullable();
            $table->json('new_value');
            $table->text('reason')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index('policy_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('security_policy_history');
        Schema::dropIfExists('security_policies');
        Schema::dropIfExists('webhook_deliveries');
        Schema::dropIfExists('webhooks');
        Schema::dropIfExists('api_keys');
        Schema::dropIfExists('security_events');
        Schema::dropIfExists('audit_export_jobs');
        Schema::dropIfExists('audit_events');
    }
};

