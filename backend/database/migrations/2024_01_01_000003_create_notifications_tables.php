<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('type', 50);
            $table->string('title');
            $table->text('message');
            $table->string('action_url')->nullable();
            $table->json('metadata')->nullable();
            $table->string('dedupe_key', 128)->nullable()->unique();
            $table->boolean('is_read')->default(false);
            $table->timestamp('read_at')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['user_id', 'is_read']);
            $table->index('created_at');
        });

        Schema::create('user_notification_preferences', function (Blueprint $table) {
            $table->foreignId('user_id')->primary()->constrained('users')->cascadeOnDelete();
            $table->boolean('email_notifications')->default(true);
            $table->boolean('in_app_notifications')->default(true);
            $table->boolean('sms_notifications')->default(false);
            $table->enum('frequency', ['INSTANT', 'DAILY_DIGEST', 'WEEKLY_DIGEST'])->default('INSTANT');
            $table->boolean('quiet_hours_enabled')->default(false);
            $table->time('quiet_hours_start')->nullable();
            $table->time('quiet_hours_end')->nullable();
            $table->timestamp('updated_at')->useCurrent();
        });

        Schema::create('alert_subscriptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('county', 100)->nullable();
            $table->string('alert_type', 50)->nullable();
            $table->enum('severity_threshold', ['INFO', 'LOW', 'MODERATE', 'HIGH', 'CRITICAL'])->default('MODERATE');
            $table->enum('channel', ['IN_APP', 'EMAIL', 'SMS'])->default('IN_APP');
            $table->timestamp('created_at')->useCurrent();

            $table->index('user_id');
            $table->index(['county', 'alert_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('alert_subscriptions');
        Schema::dropIfExists('user_notification_preferences');
        Schema::dropIfExists('notifications');
    }
};

