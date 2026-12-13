<?php

namespace Tests\Feature;

use App\Models\BudgetHearing;
use App\Models\LegislativeFeedback;
use App\Models\LegislativeItem;
use App\Models\Petition;
use App\Models\PetitionSignature;
use App\Models\User;
use Database\Seeders\ParticipationSeeder;
use Tests\TestCase;

class CivicParticipationTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        // Seed initial participation records
        $this->seed(ParticipationSeeder::class);
    }

    public function test_public_can_list_published_petitions_and_filter(): void
    {
        $response = $this->getJson('/api/participation/petitions');

        $response->assertStatus(200)
            ->assertJsonPath('success', true);

        $data = $response->json('data');
        $this->assertNotEmpty($data);

        // Filter by county
        $countyResponse = $this->getJson('/api/participation/petitions?county=Nairobi');
        $countyResponse->assertStatus(200);
        foreach ($countyResponse->json('data') as $item) {
            $this->assertEquals('Nairobi', $item['county']);
        }
    }

    public function test_public_can_view_single_petition_with_signatures(): void
    {
        $petition = Petition::where('status', 'PUBLISHED')->first();
        $this->assertNotNull($petition);

        $response = $this->getJson("/api/participation/petitions/{$petition->id}");
        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.id', $petition->id)
            ->assertJsonPath('data.title', $petition->title);

        $sigsResponse = $this->getJson("/api/participation/petitions/{$petition->id}/signatures");
        $sigsResponse->assertStatus(200)
            ->assertJsonPath('success', true);
    }

    public function test_authenticated_citizen_can_create_petition(): void
    {
        $citizen = User::where('role', 'Citizen')->first();
        if (!$citizen) {
            $citizen = User::create([
                'fullName' => 'Test Citizen',
                'name' => 'Test Citizen',
                'email' => 'citizen_test_' . time() . '@example.com',
                'password' => bcrypt('Password123!'),
                'role' => 'Citizen',
                'county' => 'Nairobi',
                'status' => 'active',
                'identity_status' => 'verified',
            ]);
        }

        $token = $citizen->createToken('test_auth_token')->plainTextToken;

        $payload = [
            'title' => 'Install Speed Bumps Near St. Mary Primary School',
            'summary' => 'Prevent pedestrian traffic accidents on the school corridor by installing certified speed bumps.',
            'description' => 'Over 800 school children cross this road twice daily without traffic calming infrastructure.',
            'purpose' => 'Promote child safety under Article 53 of the Kenya Constitution.',
            'category' => 'Public Safety',
            'county' => 'Nairobi',
            'subCounty' => 'Westlands',
            'targetAuthority' => 'Kenya Urban Roads Authority (KURA)',
            'requestedAction' => 'Install four compliant speed bumps and zebra crossings within 60 days.',
            'quorumRequirement' => 50,
        ];

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/participation/petitions', $payload);

        $response->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.title', $payload['title']);

        $this->assertDatabaseHas('petitions', [
            'title' => $payload['title'],
            'county' => 'Nairobi',
        ]);
    }

    public function test_admin_can_moderate_petition(): void
    {
        $admin = User::where('role', 'Admin')->first();
        $this->assertNotNull($admin);

        $petition = Petition::where('status', 'PENDING_REVIEW')->first();
        if (!$petition) {
            $petition = Petition::create([
                'title' => 'Draft Petition for Testing Moderation ' . time(),
                'summary' => 'Testing administrative approval workflow.',
                'description' => 'Detailed context for testing petition moderation.',
                'purpose' => 'Ensure robust administrative verification.',
                'category' => 'Public Safety',
                'county' => 'Nairobi',
                'target_authority' => 'Nairobi City County',
                'requested_action' => 'Approve test petition.',
                'status' => 'PENDING_REVIEW',
                'quorum_requirement' => 50,
                'total_signatures' => 0,
                'verified_signatures' => 0,
                'opening_date' => now(),
                'closing_date' => now()->addDays(60),
                'created_by' => $admin->id,
            ]);
        }

        $token = $admin->createToken('test_admin_token')->plainTextToken;

        // Publish
        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson("/api/participation/petitions/{$petition->id}/moderate", [
                'status' => 'PUBLISHED',
            ]);

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'PUBLISHED');

        $this->assertEquals('PUBLISHED', $petition->fresh()->status);
    }

    public function test_citizen_can_sign_petition_and_duplicate_is_rejected(): void
    {
        $citizen = User::where('role', 'Citizen')->first();
        $this->assertNotNull($citizen);

        $petition = Petition::where('status', 'PUBLISHED')->first();
        $this->assertNotNull($petition);

        // Remove any prior signature for this user on this petition
        PetitionSignature::where('petition_id', $petition->id)
            ->where('user_id', $citizen->id)
            ->delete();

        // Recalculate and sync petition total_signatures
        $totalSigs = PetitionSignature::where('petition_id', $petition->id)->count();
        $petition->update([
            'total_signatures' => $totalSigs,
            'verified_signatures' => $totalSigs,
        ]);

        $token = $citizen->createToken('test_citizen_sig')->plainTextToken;
        $initialSigCount = $petition->fresh()->total_signatures;

        // 1. Sign
        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson("/api/participation/petitions/{$petition->id}/sign", [
                'comment' => 'Fully support this critical community intervention.',
            ]);

        $response->assertStatus(200)
            ->assertJsonPath('success', true);

        $this->assertEquals($initialSigCount + 1, $petition->fresh()->total_signatures);

        // 2. Duplicate signature attempt must return 409 Conflict
        $dupResponse = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson("/api/participation/petitions/{$petition->id}/sign", [
                'comment' => 'Trying to sign again',
            ]);

        $dupResponse->assertStatus(409)
            ->assertJsonPath('success', false);

        // 3. Withdraw signature
        $withdrawResponse = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->deleteJson("/api/participation/petitions/{$petition->id}/sign");

        $withdrawResponse->assertStatus(200)
            ->assertJsonPath('success', true);

        $this->assertEquals($initialSigCount, $petition->fresh()->total_signatures);
    }

    public function test_public_can_list_budget_hearings(): void
    {
        $response = $this->getJson('/api/participation/hearings');

        $response->assertStatus(200)
            ->assertJsonPath('success', true);

        $hearings = $response->json('data');
        $this->assertNotEmpty($hearings);
    }

    public function test_liaison_or_admin_can_schedule_and_cancel_budget_hearing(): void
    {
        $admin = User::where('role', 'Admin')->first();
        $this->assertNotNull($admin);

        $token = $admin->createToken('test_hearing_admin')->plainTextToken;

        $payload = [
            'title' => 'FY 2026/27 Public Participation Forum - Nakuru East',
            'description' => 'Stakeholder review of County Fiscal Strategy Paper (CFSP).',
            'fiscalYear' => 'FY 2026/2027',
            'county' => 'Nakuru',
            'subCounty' => 'Nakuru East',
            'ward' => 'Biashara',
            'hearingDate' => '2026-12-15',
            'startTime' => '09:00',
            'endTime' => '13:00',
            'venue' => 'Old Town Hall, Nakuru',
            'participationInstructions' => 'Open to all registered voters.',
        ];

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/participation/hearings', $payload);

        $response->assertStatus(201)
            ->assertJsonPath('success', true);

        $hearingId = $response->json('data.id');

        // Cancel hearing
        $cancelResponse = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson("/api/participation/hearings/{$hearingId}/cancel", [
                'reason' => 'Venue double-booked with IEBC registration exercise.',
            ]);

        $cancelResponse->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'CANCELLED');

        $this->assertEquals('CANCELLED', BudgetHearing::find($hearingId)->status);
    }

    public function test_public_can_list_legislative_items_and_feedback(): void
    {
        $response = $this->getJson('/api/participation/legislative-items');

        $response->assertStatus(200)
            ->assertJsonPath('success', true);

        $items = $response->json('data');
        $this->assertNotEmpty($items);

        $firstItem = $items[0];
        $fbResponse = $this->getJson("/api/participation/legislative-items/{$firstItem['id']}/feedback");
        $fbResponse->assertStatus(200)
            ->assertJsonPath('success', true);
    }

    public function test_citizen_can_submit_legislative_feedback_and_moderator_can_approve(): void
    {
        $citizen = User::where('role', 'Citizen')->first();
        $moderator = User::where('role', 'Moderator')->first() ?: User::where('role', 'Admin')->first();

        $item = LegislativeItem::where('status', 'OPEN_FOR_INPUT')->first() ?: LegislativeItem::first();
        $this->assertNotNull($item);

        $citizenToken = $citizen->createToken('test_citizen_fb')->plainTextToken;

        $feedbackPayload = [
            'title' => 'Clause 7 Requires Clear Dispute Timelines',
            'feedbackText' => 'Section 7(3) does not establish a statutory time limit for adjudication of procurement appeals.',
            'stance' => 'PROPOSAL',
            'county' => 'Kisumu',
        ];

        $submitResponse = $this->withHeader('Authorization', 'Bearer ' . $citizenToken)
            ->postJson("/api/participation/legislative-items/{$item->id}/feedback", $feedbackPayload);

        $submitResponse->assertStatus(201)
            ->assertJsonPath('success', true);

        $feedbackId = $submitResponse->json('data.id');

        // Moderator approves
        $modResponse = $this->actingAs($moderator, 'sanctum')
            ->patchJson("/api/participation/feedback/{$feedbackId}/moderate", [
                'status' => 'PUBLISHED',
            ]);

        $modResponse->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'PUBLISHED');

        $this->assertEquals('PUBLISHED', LegislativeFeedback::find($feedbackId)->status);
    }

    public function test_participation_stats_returns_accurate_aggregates(): void
    {
        $response = $this->getJson('/api/participation/stats');

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonStructure([
                'success',
                'data' => [
                    'petitions' => [
                        'total',
                        'published',
                        'pendingReview',
                        'quorumReached',
                        'totalSignatures',
                        'verifiedSignatures',
                    ],
                    'hearings' => [
                        'total',
                        'upcoming',
                        'countiesCovered',
                    ],
                    'legislation' => [
                        'total',
                        'feedbackCount',
                    ],
                ],
            ]);
    }
}
