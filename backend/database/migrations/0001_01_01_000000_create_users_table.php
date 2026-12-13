<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('full_name');
            $table->string('email')->unique();
            $table->string('phone', 50);
            $table->string('password_hash');
            $table->string('county', 100);
            $table->string('ward', 100)->nullable();
            $table->enum('role', ['Citizen', 'Admin', 'Moderator', 'Analyst'])->default('Citizen');
            $table->boolean('is_active')->default(true);
            $table->enum('status', ['ACTIVE', 'SUSPENDED', 'PENDING_VERIFICATION'])->default('ACTIVE');
            $table->enum('identity_status', ['UNVERIFIED', 'PENDING', 'VERIFIED', 'REJECTED'])->default('UNVERIFIED');
            $table->boolean('is_county_liaison')->default(false);
            $table->string('liaison_county', 100)->nullable();
            $table->string('liaison_sub_county', 100)->nullable();
            $table->text('suspension_reason')->nullable();
            $table->timestamp('suspended_at')->nullable();
            $table->unsignedBigInteger('suspended_by')->nullable();
            $table->boolean('email_verified')->default(false);
            $table->timestamp('last_login_at')->nullable();
            $table->rememberToken();
            $table->timestamps();

            $table->index('role');
            $table->index('status');
            $table->index('identity_status');
            $table->index(['is_county_liaison', 'liaison_county']);
            $table->index('created_at');
        });

        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sessions');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('users');
    }
};
