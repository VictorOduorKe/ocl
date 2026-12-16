<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class SystemHealthAccessTest extends TestCase
{
    use DatabaseTransactions;

    public function test_only_administrators_can_read_diagnostics_and_public_liveness_remains_available(): void
    {
        $this->getJson('/api/health')->assertUnauthorized();

        $citizen = User::factory()->create(['role' => 'Citizen']);
        $this->actingAs($citizen, 'sanctum')
            ->getJson('/api/health')
            ->assertForbidden();

        $moderator = User::factory()->create(['role' => 'Moderator']);
        $this->actingAs($moderator, 'sanctum')
            ->getJson('/api/health')
            ->assertForbidden();

        $admin = User::factory()->create(['role' => 'Admin']);
        $response = $this->actingAs($admin, 'sanctum')
            ->getJson('/api/health')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'ok')
            ->assertJsonPath('data.checks.database', 'connected')
            ->assertJsonMissingPath('data.system')
            ->assertJsonMissingPath('data.checks.database.message')
            ->assertJsonMissingPath('data.checks.engine');

        $this->get('/up')->assertOk();
    }
}
