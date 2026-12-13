<?php

namespace Tests\Feature;

use App\Models\FocusArea;
use App\Models\Programme;
use App\Models\ThematicArea;
use App\Models\User;
use Database\Seeders\Article4ThematicAreasSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Article4ThematicAreasTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        // Clean any test-created programmes
        Programme::where('slug', 'like', 'county-budget-oversight-initiative%')->delete();
        // Seed the official Article 4 data
        $this->seed(Article4ThematicAreasSeeder::class);
    }

    protected function tearDown(): void
    {
        Programme::where('slug', 'like', 'county-budget-oversight-initiative%')->delete();
        parent::tearDown();
    }

    public function test_all_three_official_thematic_areas_exist_with_complete_definitions(): void
    {
        $thematicAreas = ThematicArea::ordered()->get();

        $this->assertCount(3, $thematicAreas);

        $expectedNames = [
            'Technology and Society',
            'Good Governance and Leadership',
            'Culture and Heritage',
        ];

        $this->assertEquals($expectedNames, $thematicAreas->pluck('name')->all());

        // Verify full official definitions without truncation
        $tech = ThematicArea::where('slug', 'technology-and-society')->first();
        $this->assertNotNull($tech);
        $this->assertStringContainsString('Technology and Society focuses on the relationship between technological development and social wellbeing.', $tech->definition);
        $this->assertStringContainsString('The Organisation recognises technology as a tool for social transformation, advocacy, education, protection and public participation.', $tech->definition);

        $gov = ThematicArea::where('slug', 'good-governance-and-leadership')->first();
        $this->assertNotNull($gov);
        $this->assertStringContainsString('Good Governance and Leadership focuses on promoting transparency, accountability, democratic participation', $gov->definition);
        $this->assertStringContainsString('The Organisation seeks to strengthen citizen participation and develop responsible leaders', $gov->definition);

        $cult = ThematicArea::where('slug', 'culture-and-heritage')->first();
        $this->assertNotNull($cult);
        $this->assertStringContainsString('Culture and Heritage focuses on the protection, preservation, promotion and development of cultural identity', $cult->definition);
        $this->assertStringContainsString('The Organisation recognises culture as an important foundation for identity, social cohesion', $cult->definition);
    }

    public function test_all_17_official_focus_areas_exist_under_correct_thematic_areas(): void
    {
        $totalFocusAreas = FocusArea::count();
        $this->assertEquals(17, $totalFocusAreas, 'All 17 official areas of focus must exist.');

        // 1. Technology and Society (6 focus areas)
        $tech = ThematicArea::where('slug', 'technology-and-society')->with('focusAreas')->first();
        $this->assertCount(6, $tech->focusAreas);
        $techSlugs = $tech->focusAreas->pluck('slug')->all();

        $this->assertContains('digital-rights-and-safety', $techSlugs);
        $this->assertContains('cybersecurity-and-digital-literacy', $techSlugs);
        $this->assertContains('technology-and-innovation', $techSlugs);
        $this->assertContains('digital-inclusion', $techSlugs);
        $this->assertContains('gender-based-violence-gbv', $techSlugs);
        $this->assertContains('digital-rights-and-technology', $techSlugs);

        // Verify distinct existence of Digital Rights and Safety vs Digital Rights and Technology
        $safety = FocusArea::where('slug', 'digital-rights-and-safety')->first();
        $techRights = FocusArea::where('slug', 'digital-rights-and-technology')->first();
        $this->assertNotNull($safety);
        $this->assertNotNull($techRights);
        $this->assertNotEquals($safety->id, $techRights->id);
        $this->assertStringContainsString('online safety, privacy and data protection', $safety->description);
        $this->assertStringContainsString('protection of human rights in the digital environment', $techRights->description);

        // Verify GBV focus area
        $gbv = FocusArea::where('slug', 'gender-based-violence-gbv')->first();
        $this->assertNotNull($gbv);
        $this->assertStringContainsString('Promoting prevention, awareness, protection, advocacy and referral services addressing gender-based violence', $gbv->description);

        // 2. Good Governance and Leadership (6 focus areas)
        $gov = ThematicArea::where('slug', 'good-governance-and-leadership')->with('focusAreas')->first();
        $this->assertCount(6, $gov->focusAreas);
        $govSlugs = $gov->focusAreas->pluck('slug')->all();
        $this->assertContains('social-accountability', $govSlugs);
        $this->assertContains('democratic-participation', $govSlugs);
        $this->assertContains('youth-leadership-and-empowerment', $govSlugs);
        $this->assertContains('civic-education-and-engagement', $govSlugs);
        $this->assertContains('leadership-integrity-and-ethics', $govSlugs);
        $this->assertContains('policy-advocacy', $govSlugs);

        // 3. Culture and Heritage (5 focus areas)
        $cult = ThematicArea::where('slug', 'culture-and-heritage')->with('focusAreas')->first();
        $this->assertCount(5, $cult->focusAreas);
        $cultSlugs = $cult->focusAreas->pluck('slug')->all();
        $this->assertContains('cultural-identity-and-preservation', $cultSlugs);
        $this->assertContains('arts-and-creative-expression', $cultSlugs);
        $this->assertContains('cultural-heritage-protection', $cultSlugs);
        $this->assertContains('cultural-development-and-entrepreneurship', $cultSlugs);
        $this->assertContains('cultural-awareness-and-exchange', $cultSlugs);
    }

    public function test_public_api_endpoints_return_article_4_content(): void
    {
        // 1. List thematic areas
        $response = $this->getJson('/api/thematic-areas');
        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonCount(3, 'data')
            ->assertJsonPath('data.0.name', 'Technology and Society')
            ->assertJsonPath('data.0.focus_areas_count', 6)
            ->assertJsonCount(6, 'data.0.focus_areas')
            ->assertJsonPath('data.1.name', 'Good Governance and Leadership')
            ->assertJsonPath('data.1.focus_areas_count', 6)
            ->assertJsonPath('data.2.name', 'Culture and Heritage')
            ->assertJsonPath('data.2.focus_areas_count', 5);

        // 2. Show thematic area by slug
        $showResponse = $this->getJson('/api/thematic-areas/good-governance-and-leadership');
        $showResponse->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.name', 'Good Governance and Leadership')
            ->assertJsonCount(6, 'data.focus_areas');

        // 3. List focus areas by thematic area
        $faResponse = $this->getJson('/api/thematic-areas/culture-and-heritage/focus-areas');
        $faResponse->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonCount(5, 'data');

        // 4. Show focus area by slug
        $singleFaResponse = $this->getJson('/api/focus-areas/gender-based-violence-gbv');
        $singleFaResponse->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.name', 'Gender-Based Violence (GBV)')
            ->assertJsonPath('data.thematic_area.slug', 'technology-and-society');
    }

    public function test_admin_rbac_and_management_workflow(): void
    {
        // Unauthenticated access fails
        $unauth = $this->getJson('/api/admin/thematic-areas');
        $unauth->assertStatus(401);

        // Citizen role access is forbidden (403)
        $citizen = User::where('role', 'Citizen')->first();
        if (!$citizen) {
            $citizen = User::factory()->create(['role' => 'Citizen']);
        }
        $forbidden = $this->actingAs($citizen)->getJson('/api/admin/thematic-areas');
        $forbidden->assertStatus(403);

        // Admin role access succeeds
        $admin = User::where('role', 'Admin')->first();
        if (!$admin) {
            $admin = User::factory()->create(['role' => 'Admin']);
        }

        $adminList = $this->actingAs($admin)->getJson('/api/admin/thematic-areas');
        $adminList->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonCount(3, 'data');

        // Admin updates thematic area
        $tech = ThematicArea::where('slug', 'technology-and-society')->first();
        $updateResp = $this->actingAs($admin)->putJson("/api/admin/thematic-areas/{$tech->id}", [
            'description' => 'Updated description for testing.',
        ]);
        $updateResp->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.description', 'Updated description for testing.');

        // Admin toggles status
        $toggleResp = $this->actingAs($admin)->patchJson("/api/admin/thematic-areas/{$tech->id}/toggle-status");
        $toggleResp->assertStatus(200)
            ->assertJsonPath('data.is_active', false);

        // Toggle back to active
        $this->actingAs($admin)->patchJson("/api/admin/thematic-areas/{$tech->id}/toggle-status");
        $this->assertTrue($tech->fresh()->is_active);

        // Accidental delete prevention: Deleting thematic area with focus areas must be rejected
        $deleteResp = $this->actingAs($admin)->deleteJson("/api/admin/thematic-areas/{$tech->id}");
        $deleteResp->assertStatus(422)
            ->assertJsonPath('success', false);
    }

    public function test_programme_lifecycle_and_thematic_association(): void
    {
        $admin = User::where('role', 'Admin')->first();
        if (!$admin) {
            $admin = User::factory()->create(['role' => 'Admin']);
        }

        $gov = ThematicArea::where('slug', 'good-governance-and-leadership')->first();
        $accountability = FocusArea::where('slug', 'social-accountability')->first();

        // Create programme
        $storeResp = $this->actingAs($admin)->postJson('/api/admin/programmes', [
            'title' => 'County Budget Oversight Initiative',
            'summary' => 'Empowering grassroots citizen monitors to audit county budget disbursements.',
            'status' => 'ACTIVE',
            'thematic_area_ids' => [$gov->id],
            'focus_area_ids' => [$accountability->id],
            'is_featured' => true,
        ]);

        $storeResp->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.title', 'County Budget Oversight Initiative');

        $progId = $storeResp->json('data.id');

        // Check public programmes list
        $pubList = $this->getJson('/api/programmes');
        $pubList->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('pagination.total', 1);

        // Check filter by thematic area
        $filterResp = $this->getJson('/api/programmes?thematic_area=good-governance-and-leadership');
        $filterResp->assertStatus(200)
            ->assertJsonPath('pagination.total', 1);

        $filterEmpty = $this->getJson('/api/programmes?thematic_area=culture-and-heritage');
        $filterEmpty->assertStatus(200)
            ->assertJsonPath('pagination.total', 0);

        // Check detail view
        $detailResp = $this->getJson('/api/programmes/county-budget-oversight-initiative');
        $detailResp->assertStatus(200)
            ->assertJsonPath('data.thematic_areas.0.slug', 'good-governance-and-leadership')
            ->assertJsonPath('data.focus_areas.0.slug', 'social-accountability');
    }
}
