<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\AuditService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class OpenCivicMigrationTest extends TestCase
{
    public function test_health_check_endpoint(): void
    {
        $response = $this->getJson('/api/health');

        $response->assertStatus(200)
            ->assertJsonPath('status', 'ok')
            ->assertJsonPath('database.status', 'connected');
    }

    public function test_user_registration_and_login_flow(): void
    {
        $email = 'test_citizen_' . time() . '@example.com';

        // 1. Register
        $regResponse = $this->postJson('/api/auth/register', [
            'fullName' => 'Test Citizen',
            'email' => $email,
            'phone' => '+254711223344',
            'password' => 'Password123!',
            'county' => 'Nairobi',
            'ward' => 'Kilimani',
        ]);

        $regResponse->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.email', $email)
            ->assertJsonPath('data.user.role', 'Citizen');

        // Verify cookie is set
        $regResponse->assertCookie('civicwatch_auth');

        // 2. Login
        $loginResponse = $this->postJson('/api/auth/login', [
            'email' => $email,
            'password' => 'Password123!',
        ]);

        $loginResponse->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.email', $email);

        $token = $loginResponse->json('token');

        // 3. Authenticated /me
        $meResponse = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/auth/me');

        $meResponse->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.email', $email);

        // 4. Logout
        $logoutResponse = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/auth/logout');

        $logoutResponse->assertStatus(200)
            ->assertJsonPath('success', true);
    }

    public function test_seed_user_credentials_and_password_compatibility(): void
    {
        // Tests that seeded users with Bcrypt hashes log in seamlessly
        $loginResponse = $this->postJson('/api/auth/login', [
            'email' => 'admin@civicwatch.ke',
            'password' => 'Password123!',
        ]);

        $loginResponse->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.role', 'Admin');
    }

    public function test_role_based_access_control_barriers(): void
    {
        $citizen = User::where('role', 'Citizen')->first();
        $admin = User::where('role', 'Admin')->first();

        // Citizen is blocked from admin dashboard
        $citizenResponse = $this->actingAs($citizen, 'sanctum')
            ->getJson('/api/admin/dashboard/summary');

        $citizenResponse->assertStatus(403);

        // Admin is authorized
        $adminResponse = $this->actingAs($admin, 'sanctum')
            ->getJson('/api/admin/dashboard/summary');

        $adminResponse->assertStatus(200)
            ->assertJsonPath('success', true);
    }

    public function test_incident_report_lifecycle(): void
    {
        $citizen = User::where('role', 'Citizen')->first();

        $createResponse = $this->actingAs($citizen, 'sanctum')
            ->postJson('/api/reports', [
                'categoryId' => 1,
                'title' => 'Damaged road along Argwings Kodhek',
                'description' => 'Severe potholes causing traffic disruption near Yaya Centre.',
                'county' => 'Nairobi',
                'subCounty' => 'Kilimani',
                'ward' => 'Kilimani',
                'landmark' => 'Near Yaya Centre',
                'latitude' => -1.2921,
                'longitude' => 36.7865,
                'preferredContact' => 'email',
            ]);

        $createResponse->assertStatus(201)
            ->assertJsonPath('success', true);

        $reference = $createResponse->json('data.reference');
        $this->assertStringStartsWith('CWK-', $reference);

        // Fetch citizen reports
        $listResponse = $this->actingAs($citizen, 'sanctum')
            ->getJson('/api/reports/my');

        $listResponse->assertStatus(200)
            ->assertJsonPath('success', true);

        // Fetch detail dossier
        $detailResponse = $this->actingAs($citizen, 'sanctum')
            ->getJson('/api/reports/my/' . $reference);

        $detailResponse->assertStatus(200)
            ->assertJsonPath('data.reference', $reference)
            ->assertJsonPath('data.status', 'Submitted');
    }

    public function test_ai_information_verification_engine(): void
    {
        $citizen = User::where('role', 'Citizen')->first() ?? User::factory()->create(['role' => 'Citizen']);

        $response = $this->actingAs($citizen, 'sanctum')
            ->postJson('/api/verifications', [
                'claimText' => 'Government announced free university education across all 47 counties starting next month.',
                'sourceUrl' => 'https://twitter.com/example_post',
            ]);

        $response->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonStructure([
                'data' => [
                    'id',
                    'claim_text',
                    'status',
                    'confidence',
                    'main_claim',
                    'summary',
                    'supporting_information',
                    'contradictory_information',
                    'recommended_verification',
                ]
            ]);
    }

    public function test_verification_legacy_routes_and_frontend_payload_compatibility(): void
    {
        $citizen = User::where('role', 'Citizen')->first() ?? User::factory()->create(['role' => 'Citizen']);

        // Frontend payload with queryText, non-URL contextInformation citation, and county via /verifications/verify alias
        $verifyAliasResp = $this->actingAs($citizen, 'sanctum')
            ->postJson('/api/verifications/verify', [
                'queryText' => 'Nairobi County suspended all business permits for Q4 2026.',
                'contextInformation' => 'WhatsApp viral message',
                'county' => 'Nairobi',
            ]);

        $verifyAliasResp->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.claim_text', 'Nairobi County suspended all business permits for Q4 2026.')
            ->assertJsonPath('data.source_title', 'WhatsApp viral message');

        $createdId = $verifyAliasResp->json('data.id');

        // Canonical list & /verifications/history alias must not match /verifications/{id}
        $this->actingAs($citizen, 'sanctum')
            ->getJson('/api/verifications')
            ->assertStatus(200)
            ->assertJsonPath('success', true);

        $this->actingAs($citizen, 'sanctum')
            ->getJson('/api/verifications/history')
            ->assertStatus(200)
            ->assertJsonPath('success', true);

        $this->actingAs($citizen, 'sanctum')
            ->getJson("/api/verifications/{$createdId}")
            ->assertStatus(200)
            ->assertJsonPath('data.id', $createdId);

        // Non-numeric non-alias ID must return 404 rather than matching int $id with a 500 TypeError
        $this->actingAs($citizen, 'sanctum')
            ->getJson('/api/verifications/not-an-id')
            ->assertStatus(404);
    }

    public function test_petition_creation_and_signing(): void
    {
        $citizen = User::where('role', 'Citizen')->first();

        $createResponse = $this->actingAs($citizen, 'sanctum')
            ->postJson('/api/participation/petitions', [
                'title' => 'Reinstate Public Park Cleanliness Initiative',
                'summary' => 'Petition for daily municipal cleanup and dedicated bins in Uhuru Park.',
                'description' => 'Detailed description of the civic petition calling for municipal action.',
                'purpose' => 'Promote urban sanitation and environmental protection.',
                'category' => 'Environmental Issue',
                'county' => 'Nairobi',
                'targetAuthority' => 'Nairobi City County Government',
                'requestedAction' => 'Deploy daily sanitation staff and install sorted waste bins.',
                'closingDate' => now()->addDays(30)->toDateString(),
                'quorumRequirement' => 10,
            ]);

        $createResponse->assertStatus(201)
            ->assertJsonPath('success', true);

        $petitionId = $createResponse->json('data.id');

        // Admin publishes petition for signing
        $admin = User::where('role', 'Admin')->first();
        $this->actingAs($admin, 'sanctum')
            ->postJson("/api/participation/petitions/{$petitionId}/moderate", [
                'status' => 'PUBLISHED',
            ])->assertStatus(200);

        // Citizen signs
        $signResponse = $this->actingAs($citizen, 'sanctum')
            ->postJson("/api/participation/petitions/{$petitionId}/sign");

        $signResponse->assertStatus(200)
            ->assertJsonPath('success', true);

        // Duplicate sign attempt should fail with 409
        $duplicateSignResponse = $this->actingAs($citizen, 'sanctum')
            ->postJson("/api/participation/petitions/{$petitionId}/sign");

        $duplicateSignResponse->assertStatus(409);
    }

    public function test_tamper_evident_audit_ledger_integrity(): void
    {
        $admin = User::where('role', 'Admin')->first();

        // Log events
        AuditService::logEvent('SECURITY_POLICY_UPDATE', 'POLICY', '1', $admin, 'SUCCESS', 'NOTICE', ['policy' => 'MFA']);
        AuditService::logEvent('USER_ROLE_PROMOTION', 'USER', '2', $admin, 'SUCCESS', 'INFO', ['role' => 'Moderator']);

        // Verify chain integrity
        $integrity = AuditService::verifyChainIntegrity();

        $this->assertTrue($integrity['is_valid']);
        $this->assertGreaterThanOrEqual(2, $integrity['total_events']);
    }
}
