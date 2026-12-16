<?php

namespace Tests\Feature;

use App\Models\BudgetHearing;
use App\Models\LegislativeFeedback;
use App\Models\LegislativeItem;
use App\Models\Petition;
use App\Models\PetitionSignature;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ParticipationAndPetitionsTest extends TestCase
{
    private User $admin;
    private User $unverifiedCitizen;
    private User $verifiedCitizen;
    private User $countyLiaison;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::firstOrCreate(
            ['email' => 'admin_test@civicwatch.ke'],
            [
                'full_name' => 'Admin Tester',
                'password_hash' => Hash::make('Password123!'),
                'phone' => '+254700000001',
                'role' => 'Admin',
                'county' => 'Nairobi',
                'status' => 'active',
                'identity_status' => 'VERIFIED',
                'is_county_liaison' => false,
            ]
        );

        $this->unverifiedCitizen = User::firstOrCreate(
            ['email' => 'citizen_unverified_test@civicwatch.ke'],
            [
                'full_name' => 'Citizen Unverified',
                'password_hash' => Hash::make('Password123!'),
                'phone' => '+254700000002',
                'role' => 'Citizen',
                'county' => 'Nairobi',
                'status' => 'active',
                'identity_status' => 'UNVERIFIED',
                'is_county_liaison' => false,
            ]
        );

        $this->verifiedCitizen = User::firstOrCreate(
            ['email' => 'citizen_verified_test@civicwatch.ke'],
            [
                'full_name' => 'Citizen Verified',
                'password_hash' => Hash::make('Password123!'),
                'phone' => '+254700000003',
                'role' => 'Citizen',
                'county' => 'Nairobi',
                'status' => 'active',
                'identity_status' => 'VERIFIED',
                'is_county_liaison' => false,
            ]
        );

        $this->countyLiaison = User::firstOrCreate(
            ['email' => 'liaison_kisumu_test@civicwatch.ke'],
            [
                'full_name' => 'Kisumu Liaison Officer',
                'password_hash' => Hash::make('Password123!'),
                'phone' => '+254700000004',
                'role' => 'Moderator',
                'county' => 'Kisumu',
                'liaison_county' => 'Kisumu',
                'status' => 'active',
                'identity_status' => 'VERIFIED',
                'is_county_liaison' => true,
            ]
        );
    }

    public function test_citizen_can_create_petition(): void
    {
        $response = $this->actingAs($this->unverifiedCitizen)->postJson('/api/participation/petitions', [
            'title' => 'Install Solar Street Lights in Mukuru Informal Corridor',
            'summary' => 'Urgent citizen petition requesting solar lighting infrastructure for public safety.',
            'description' => 'Unlit corridors have contributed to elevated nighttime muggings and insecurity.',
            'purpose' => 'Advance constitutional rights to security and public safety under Article 29.',
            'category' => 'Public Safety',
            'county' => 'Nairobi',
            'sub_county' => 'Embakasi South',
            'target_authority' => 'Nairobi City County Directorate of Public Works',
            'requested_action' => 'Install 50 solar masts along high-pedestrian pathways by Q3 2027.',
            'quorum_requirement' => 2,
            'closing_date' => now()->addDays(60)->toDateString(),
        ]);

        $response->assertStatus(201);
        $response->assertJson([
            'success' => true,
            'data' => [
                'title' => 'Install Solar Street Lights in Mukuru Informal Corridor',
                'status' => 'PENDING_REVIEW',
                'quorum_requirement' => 2,
            ],
        ]);

        $this->assertDatabaseHas('petitions', [
            'title' => 'Install Solar Street Lights in Mukuru Informal Corridor',
            'status' => 'PENDING_REVIEW',
            'created_by' => $this->unverifiedCitizen->id,
        ]);
    }

    public function test_admin_can_publish_and_reject_petition(): void
    {
        $petition = Petition::create([
            'title' => 'Petition for Clean Water Boreholes in Garissa',
            'summary' => 'Boreholes required for drought mitigation and pastoral resilience.',
            'description' => 'Water shortages have severely affected pastoralist families in Garissa.',
            'purpose' => 'Fulfill right to clean and safe water under Article 43.',
            'category' => 'Infrastructure',
            'county' => 'Garissa',
            'target_authority' => 'Garissa County Water Services Board',
            'requested_action' => 'Drill 3 solar-powered boreholes in Balambala sub-county.',
            'opening_date' => now(),
            'closing_date' => now()->addDays(90),
            'quorum_requirement' => 5,
            'status' => 'PENDING_REVIEW',
            'created_by' => $this->unverifiedCitizen->id,
        ]);

        // Publish
        $publishResponse = $this->actingAs($this->admin)->postJson("/api/participation/petitions/{$petition->id}/moderate", [
            'status' => 'PUBLISHED',
        ]);

        $publishResponse->assertStatus(200);
        $this->assertEquals('PUBLISHED', $petition->fresh()->status);

        // Reject another petition with mandatory reason
        $petition2 = Petition::create([
            'title' => 'Frivolous Petition with Inappropriate Content',
            'summary' => 'Invalid demands outside jurisdiction.',
            'description' => 'Invalid content.',
            'purpose' => 'None',
            'category' => 'Governance & Accountability',
            'target_authority' => 'National Government',
            'requested_action' => 'None',
            'opening_date' => now(),
            'closing_date' => now()->addDays(30),
            'quorum_requirement' => 10,
            'status' => 'PENDING_REVIEW',
            'created_by' => $this->unverifiedCitizen->id,
        ]);

        $rejectResponse = $this->actingAs($this->admin)->postJson("/api/participation/petitions/{$petition2->id}/moderate", [
            'status' => 'REJECTED',
            'reason' => 'Demand does not meet Article 119 statutory criteria.',
        ]);

        $rejectResponse->assertStatus(200);
        $this->assertEquals('REJECTED', $petition2->fresh()->status);
        $this->assertEquals('Demand does not meet Article 119 statutory criteria.', $petition2->fresh()->rejection_reason);
    }

    public function test_verified_citizen_signature_counts_towards_quorum(): void
    {
        $petition = Petition::create([
            'title' => 'Mandatory Ambulance Standby at Kangemi Health Centre',
            'summary' => 'Emergency medical response in Kangemi health centre.',
            'description' => 'Patients face delays during maternal emergencies.',
            'purpose' => 'Promote emergency healthcare rights under Article 43.',
            'category' => 'Healthcare',
            'county' => 'Nairobi',
            'target_authority' => 'Nairobi City County Health Services',
            'requested_action' => 'Deploy dedicated ambulance at Kangemi Health Centre 24/7.',
            'opening_date' => now(),
            'closing_date' => now()->addDays(45),
            'quorum_requirement' => 1,
            'status' => 'PUBLISHED',
            'created_by' => $this->admin->id,
        ]);

        // Unverified citizen signs
        $unverifiedSign = $this->actingAs($this->unverifiedCitizen)->postJson("/api/participation/petitions/{$petition->id}/sign", [
            'comment' => 'Community support for healthcare',
        ]);
        $unverifiedSign->assertStatus(200);
        $this->assertFalse($unverifiedSign->json('data.isVerifiedSigner'));
        $this->assertEquals(1, $petition->fresh()->total_signatures);
        $this->assertEquals(0, $petition->fresh()->verified_signatures);
        $this->assertEquals('PUBLISHED', $petition->fresh()->status);

        // Verified citizen signs (achieving quorum threshold of 1)
        $verifiedSign = $this->actingAs($this->verifiedCitizen)->postJson("/api/participation/petitions/{$petition->id}/sign", [
            'comment' => 'Verified citizen vote for ambulance',
        ]);
        $verifiedSign->assertStatus(200);
        $this->assertTrue($verifiedSign->json('data.isVerifiedSigner'));
        $this->assertEquals(2, $petition->fresh()->total_signatures);
        $this->assertEquals(1, $petition->fresh()->verified_signatures);
        $this->assertEquals('QUORUM_REACHED', $petition->fresh()->status);

        // Withdraw signature reverts quorum status back to PUBLISHED
        $withdrawResponse = $this->actingAs($this->verifiedCitizen)->postJson("/api/participation/petitions/{$petition->id}/withdraw");
        $withdrawResponse->assertStatus(200);
        $this->assertEquals(1, $petition->fresh()->total_signatures);
        $this->assertEquals(0, $petition->fresh()->verified_signatures);
        $this->assertEquals('PUBLISHED', $petition->fresh()->status);
    }

    public function test_duplicate_signature_is_rejected(): void
    {
        $petition = Petition::create([
            'title' => 'Petition Against Duplicate Signatures Test',
            'summary' => 'Testing duplicate integrity.',
            'description' => 'Test',
            'purpose' => 'Integrity',
            'category' => 'Governance & Accountability',
            'county' => 'Nairobi',
            'target_authority' => 'Electoral Commission',
            'requested_action' => 'Enforce one-citizen-one-vote signature rule.',
            'opening_date' => now(),
            'closing_date' => now()->addDays(30),
            'quorum_requirement' => 10,
            'status' => 'PUBLISHED',
            'created_by' => $this->admin->id,
        ]);

        $firstSign = $this->actingAs($this->unverifiedCitizen)->postJson("/api/participation/petitions/{$petition->id}/sign");
        $firstSign->assertStatus(200);

        $secondSign = $this->actingAs($this->unverifiedCitizen)->postJson("/api/participation/petitions/{$petition->id}/sign");
        $secondSign->assertStatus(409);
    }

    public function test_county_liaison_cannot_schedule_hearing_outside_assigned_county(): void
    {
        // Kisumu Liaison attempts to schedule hearing in Mombasa (Forbidden 403)
        $response = $this->actingAs($this->countyLiaison)->postJson('/api/participation/hearings', [
            'title' => 'Mombasa Port Pre-Budget Forum',
            'description' => 'Budget discussion on port revenues.',
            'county' => 'Mombasa',
            'venue' => 'Mombasa Municipal Hall',
            'hearing_date' => now()->addDays(20)->toDateTimeString(),
        ]);

        $response->assertStatus(403);
        $this->assertStringContainsString('Forbidden: County liaisons can only schedule hearings in their assigned county (Kisumu)', $response->json('message'));
    }

    public function test_county_liaison_can_schedule_hearing_in_assigned_county(): void
    {
        // Kisumu Liaison schedules in Kisumu (Success 201)
        $response = $this->actingAs($this->countyLiaison)->postJson('/api/participation/hearings', [
            'title' => 'Kisumu County FY 2026/2027 Health Budget Public Forum',
            'description' => 'Public consultation on health sector financing and community promoter stipends.',
            'county' => 'Kisumu',
            'sub_county' => 'Kisumu Central',
            'venue' => 'Kisumu Social Hall, Station Road',
            'hearing_date' => now()->addDays(15)->toDateTimeString(),
        ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('budget_hearings', [
            'title' => 'Kisumu County FY 2026/2027 Health Budget Public Forum',
            'county' => 'Kisumu',
            'status' => 'SCHEDULED',
            'created_by' => $this->countyLiaison->id,
        ]);
    }

    public function test_citizen_can_submit_legislative_feedback(): void
    {
        $billNumber = 'BILL-2026-' . rand(10000, 99999);
        $bill = LegislativeItem::create([
            'bill_number' => $billNumber,
            'title' => 'Kenya Digital Health Information Act 2026',
            'summary' => 'Statutory framework for electronic health records and patient data sovereignty.',
            'sponsoring_committee' => 'Parliamentary Committee on Health',
            'jurisdiction' => 'NATIONAL',
            'submission_deadline' => now()->addDays(40),
            'status' => 'OPEN_FOR_INPUT',
        ]);

        $response = $this->actingAs($this->verifiedCitizen)->postJson("/api/participation/legislation/{$bill->id}/feedback", [
            'title' => 'Include Open-Source Interoperability Standards in Section 12',
            'feedback_text' => 'We propose mandating FHIR and open API standards to prevent vendor lock-in across county hospitals.',
            'stance' => 'PROPOSAL',
        ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('legislative_feedback', [
            'legislative_item_id' => $bill->id,
            'user_id' => $this->verifiedCitizen->id,
            'position' => 'AMENDMENT_PROPOSED',
            'moderation_status' => 'PENDING',
        ]);
    }

    public function test_participation_stats_returns_comprehensive_metrics(): void
    {
        $response = $this->getJson('/api/participation/stats');
        $response->assertStatus(200);
        $response->assertJsonStructure([
            'success',
            'data' => [
                'totalPetitions',
                'activePetitions',
                'totalSignatures',
                'scheduledHearings',
                'openBills',
                'petitions' => [
                    'pendingReview',
                    'published',
                    'quorumReached',
                    'totalSignatures',
                    'verifiedSignatures',
                ],
                'hearings' => [
                    'total',
                    'upcoming',
                    'countiesCovered',
                    'completed',
                ],
                'feedback' => [
                    'pendingModeration',
                    'published',
                ],
            ],
        ]);
    }

    public function test_citizen_can_only_retrieve_their_own_petition_participation(): void
    {
        $owner = User::factory()->create(['role' => 'Citizen']);
        $otherUser = User::factory()->create(['role' => 'Citizen']);
        $ownPetition = Petition::create([
            'title' => 'Petition signed by verified citizen ' . time(),
            'summary' => 'User-scoped petition history test.',
            'description' => 'Petition record for participation history testing.',
            'purpose' => 'Test user-scoped participation retrieval.',
            'category' => 'Governance & Accountability',
            'county' => 'Nairobi',
            'target_authority' => 'Nairobi City County',
            'requested_action' => 'Retain the user-scoped signature.',
            'opening_date' => now()->toDateString(),
            'closing_date' => now()->addDays(30)->toDateString(),
            'quorum_requirement' => 1,
            'status' => 'PUBLISHED',
            'created_by' => $this->admin->id,
        ]);
        $otherPetition = Petition::create([
            'title' => 'Petition signed by another citizen ' . time(),
            'summary' => 'Other user petition history test.',
            'description' => 'Petition record for ownership verification.',
            'purpose' => 'Ensure another user signature stays private.',
            'category' => 'Infrastructure',
            'county' => 'Nairobi',
            'target_authority' => 'Nairobi City County',
            'requested_action' => 'Keep participation records private to their owner.',
            'opening_date' => now()->toDateString(),
            'closing_date' => now()->addDays(30)->toDateString(),
            'quorum_requirement' => 1,
            'status' => 'PUBLISHED',
            'created_by' => $this->admin->id,
        ]);

        PetitionSignature::create([
            'petition_id' => $ownPetition->id,
            'user_id' => $owner->id,
            'county' => 'Nairobi',
        ]);
        PetitionSignature::create([
            'petition_id' => $otherPetition->id,
            'user_id' => $otherUser->id,
            'county' => 'Nairobi',
        ]);

        $this->getJson('/api/participation/my-petitions')
            ->assertUnauthorized();

        $response = $this->actingAs($owner)
            ->getJson('/api/participation/my-petitions');

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('pagination.total', 1)
            ->assertJsonPath('data.0.petition.id', $ownPetition->id)
            ->assertJsonPath('data.0.petition.title', $ownPetition->title);

        $this->assertSame(
            [$ownPetition->id],
            array_column($response->json('data'), 'petition_id')
        );
    }
}
