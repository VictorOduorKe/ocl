<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Report;
use App\Models\ReportCategory;
use App\Services\AuditService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Tests\TestCase;

class OpenCivicMigrationTest extends TestCase
{
    public function test_health_check_endpoint(): void
    {
        $this->getJson('/api/health')->assertUnauthorized();

        $admin = User::where('role', 'Admin')->firstOrFail();
        $response = $this->actingAs($admin, 'sanctum')->getJson('/api/health');

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'ok')
            ->assertJsonPath('data.checks.database', 'connected')
            ->assertJsonMissingPath('data.system')
            ->assertJsonMissingPath('data.checks.database.message');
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

    public function test_admin_dashboard_analytics_match_database_counts(): void
    {
        $admin = User::where('role', 'Admin')->firstOrFail();
        $expectedTotalReports = Report::count();
        $expectedActiveReports = Report::whereIn('status', [
            'Submitted',
            'Under Review',
            'Verified',
            'Assigned',
            'In Progress',
        ])->count();
        $expectedResolvedReports = Report::where('status', 'Resolved')->count();
        $expectedTotalUsers = User::count();
        $expectedStatusBreakdown = Report::query()
            ->selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status')
            ->map(static fn ($count) => (int) $count)
            ->all();
        $expectedRoleBreakdown = User::query()
            ->selectRaw('role, COUNT(*) as count')
            ->groupBy('role')
            ->pluck('count', 'role')
            ->map(static fn ($count) => (int) $count)
            ->all();
        $expectedCountyCounts = Report::query()
            ->selectRaw('county, COUNT(*) as count')
            ->groupBy('county')
            ->pluck('count', 'county')
            ->map(static fn ($count) => (int) $count)
            ->all();
        $trendCutoff = now()->subDays(30);
        $expectedTrendTotal = Report::where('created_at', '>=', $trendCutoff)->count();

        $response = $this->actingAs($admin, 'sanctum')
            ->getJson('/api/admin/dashboard/summary?days=30')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.stats.totalReports', $expectedTotalReports)
            ->assertJsonPath('data.stats.activeReports', $expectedActiveReports)
            ->assertJsonPath('data.stats.resolvedReports', $expectedResolvedReports)
            ->assertJsonPath('data.stats.totalUsers', $expectedTotalUsers)
            ->assertJsonPath('data.statusBreakdown', $expectedStatusBreakdown)
            ->assertJsonPath('data.roleBreakdown', $expectedRoleBreakdown);

        $categoryCounts = collect($response->json('data.categoryBreakdown'));
        $this->assertSame($expectedTotalReports, (int) $categoryCounts->sum('count'));

        $countyBreakdown = collect($response->json('data.countyBreakdown'));
        foreach ($countyBreakdown as $county) {
            $this->assertSame($expectedCountyCounts[$county['county']], (int) $county['count']);
        }

        $trends = collect($response->json('data.trends'));
        $this->assertSame($expectedTrendTotal, (int) $trends->sum('count'));
        $trendCutoffDate = $trendCutoff->toDateString();
        foreach ($trends as $trend) {
            $this->assertGreaterThanOrEqual($trendCutoffDate, $trend['date']);
        }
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
        $createResponse->assertJsonPath('data.report.reference', $reference);

        $storedReport = Report::where('reference', $reference)->firstOrFail();
        $this->assertSame($citizen->id, $storedReport->user_id);
        $this->assertSame('Submitted', $storedReport->status);
        $this->assertSame(1, Report::where('reference', $reference)->count());
        $this->assertDatabaseHas('reports', [
            'reference' => $reference,
            'user_id' => $citizen->id,
            'status' => 'Submitted',
        ]);

        // Fetch citizen reports
        $listResponse = $this->actingAs($citizen, 'sanctum')
            ->getJson('/api/reports/my');

        $listResponse->assertStatus(200)
            ->assertJsonPath('success', true);
        $this->assertContains($reference, array_column($listResponse->json('data'), 'reference'));

        // Fetch detail dossier
        $detailResponse = $this->actingAs($citizen, 'sanctum')
            ->getJson('/api/reports/my/' . $reference);

        $detailResponse->assertStatus(200)
            ->assertJsonPath('data.reference', $reference)
            ->assertJsonPath('data.status', 'Submitted');

        $this->actingAs(User::factory()->create(['role' => 'Citizen']), 'sanctum')
            ->getJson('/api/reports/my/' . $reference)
            ->assertNotFound();

        $admin = User::where('role', 'Admin')->firstOrFail();
        $adminResponse = $this->actingAs($admin, 'sanctum')
            ->getJson('/api/admin/incidents?search=' . $reference);
        $adminResponse->assertOk()
            ->assertJsonPath('data.0.reference', $reference)
            ->assertJsonPath('data.0.status', 'Submitted');

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/admin/incidents/' . $reference)
            ->assertOk()
            ->assertJsonPath('data.reference', $reference);

        $moderatorResponse = $this->actingAs(User::where('role', 'Moderator')->firstOrFail(), 'sanctum')
            ->getJson('/api/moderator/reports?search=' . $reference);
        $moderatorResponse->assertOk()
            ->assertJsonPath('data.0.reference', $reference)
            ->assertJsonPath('data.0.status', 'Submitted');

        $this->actingAs($citizen, 'sanctum')
            ->getJson('/api/admin/incidents?search=' . $reference)
            ->assertForbidden();
        $this->actingAs($citizen, 'sanctum')
            ->getJson('/api/moderator/reports?search=' . $reference)
            ->assertForbidden();
    }

    public function test_citizen_report_summary_and_list_are_scoped_to_the_authenticated_user(): void
    {
        $owner = User::factory()->create(['role' => 'Citizen']);
        $otherUser = User::factory()->create(['role' => 'Citizen']);
        $category = ReportCategory::query()->firstOrCreate(
            ['name' => 'Dashboard test category'],
            ['description' => 'Category for citizen dashboard tests.']
        );

        foreach ([
            [$owner, 'Submitted'],
            [$owner, 'Closed'],
            [$otherUser, 'In Progress'],
        ] as [$reportOwner, $status]) {
            Report::create([
                'reference' => 'CWK-TEST-' . Str::upper(Str::random(12)),
                'user_id' => $reportOwner->id,
                'category_id' => $category->id,
                'title' => 'Scoped dashboard report',
                'description' => 'Test report used to verify user-scoped dashboard queries.',
                'county' => 'Nairobi',
                'incident_date' => now(),
                'status' => $status,
            ]);
        }

        $this->getJson('/api/reports/my/summary')->assertUnauthorized();

        $this->actingAs($owner, 'sanctum')
            ->getJson('/api/reports/my/summary')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.total', 2)
            ->assertJsonPath('data.byStatus.Submitted', 1)
            ->assertJsonPath('data.byStatus.Closed', 1);

        $reports = $this->actingAs($owner, 'sanctum')
            ->getJson('/api/reports/my')
            ->assertOk();

        $this->assertCount(2, $reports->json('data'));
        $this->assertSame(
            [$owner->id],
            array_values(array_unique(array_column($reports->json('data'), 'user_id')))
        );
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
