<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ParticipationSeeder extends Seeder
{
    /**
     * Run the database seeds for Civic Participation.
     */
    public function run(): void
    {
        // 1. Seed Initial Baseline Petitions
        DB::table('petitions')->updateOrInsert(
            ['id' => 1],
            [
                'title' => 'Audit and Public Disclosure of Nairobi County Ward Development Projects Expenditure (FY 2025/2026)',
                'summary' => 'Citizen petition compelling Nairobi City County to publish project-level spending, contractor identities, and inspection records for all 85 wards.',
                'description' => 'Nairobi residents have the right to transparent, open, and accountable public financial management under Articles 35 and 201 of the Constitution of Kenya. This petition petitions the County Assembly of Nairobi to mandate real-time project tracking disclosures.',
                'purpose' => 'Enforce constitutional transparency and eliminate ghost projects.',
                'category' => 'Budget & Finance',
                'county' => 'Nairobi',
                'sub_county' => 'Westlands',
                'target_authority' => 'Nairobi City County Assembly Public Accounts Committee',
                'requested_action' => 'Publish quarterly itemized expenditure dashboards for ward development projects and conduct bi-annual physical inspection hearings open to the public.',
                'supporting_information' => 'Official report references from the Auditor-General on Nairobi City County financial statements (2024/2025).',
                'opening_date' => '2026-09-01',
                'closing_date' => '2026-12-31',
                'quorum_requirement' => 50,
                'total_signatures' => 28,
                'verified_signatures' => 28,
                'status' => 'PUBLISHED',
                'rejection_reason' => null,
                'created_by' => 5, // Victor Oduor
                'moderated_by' => 1, // Admin
                'moderated_at' => '2026-09-01 10:00:00',
                'created_at' => '2026-09-01 09:00:00',
                'updated_at' => now(),
            ]
        );

        DB::table('petitions')->updateOrInsert(
            ['id' => 2],
            [
                'title' => 'Establishment of 24-Hour Level 4 Emergency Medical Centers in Kisumu Rural Sub-Counties',
                'summary' => 'Urgent petition to equip and operationalize round-the-clock emergency medical response and maternity wards in Nyando, Muhoroni, and Seme.',
                'description' => 'Residents in rural sub-counties face delays of over two hours during night-time medical emergencies. This petition petitions the Kisumu County Department of Health to allocate capital infrastructure and medical officer staffing to ensure Level 4 facilities operate on a continuous 24-hour cycle.',
                'purpose' => 'Guarantee constitutional right to emergency medical treatment under Article 43(2).',
                'category' => 'Healthcare',
                'county' => 'Kisumu',
                'sub_county' => 'Nyando',
                'target_authority' => 'Kisumu County Executive Committee for Health & Sanitation',
                'requested_action' => 'Allocate FY 2026/2027 supplementary funds for standby ambulances and night clinician rosters at Nyando and Seme Level 4 health centers.',
                'supporting_information' => 'Citizen incident reports filed on CivicWatch indicating average ambulance wait times exceeding 90 minutes.',
                'opening_date' => '2026-09-15',
                'closing_date' => '2026-11-30',
                'quorum_requirement' => 30,
                'total_signatures' => 32,
                'verified_signatures' => 32,
                'status' => 'QUORUM_REACHED',
                'rejection_reason' => null,
                'created_by' => 5,
                'moderated_by' => 1,
                'moderated_at' => '2026-09-15 08:30:00',
                'created_at' => '2026-09-15 08:00:00',
                'updated_at' => now(),
            ]
        );

        // 2. Seed Baseline Petition Signatures
        DB::table('petition_signatures')->updateOrInsert(
            ['petition_id' => 1, 'user_id' => 5],
            [
                'county' => 'Nairobi',
                'ward' => 'Kilimani',
                'is_anonymous' => false,
                'signed_at' => '2026-09-02 11:20:00',
            ]
        );

        DB::table('petition_signatures')->updateOrInsert(
            ['petition_id' => 1, 'user_id' => 2],
            [
                'county' => 'Nairobi',
                'ward' => 'Westlands',
                'is_anonymous' => false,
                'signed_at' => '2026-09-03 14:15:00',
            ]
        );

        DB::table('petition_signatures')->updateOrInsert(
            ['petition_id' => 2, 'user_id' => 4],
            [
                'county' => 'Kisumu',
                'ward' => 'Kisumu Central',
                'is_anonymous' => false,
                'signed_at' => '2026-09-16 10:00:00',
            ]
        );

        // 3. Seed Baseline Budget Hearings
        DB::table('budget_hearings')->updateOrInsert(
            ['id' => 1],
            [
                'title' => 'Nairobi City County FY 2026/2027 Annual Development Plan (ADP) Consultation',
                'description' => 'Public stakeholder consultation on priority infrastructure, water reticulation, and feeder road rehabilitation allocations for the upcoming fiscal year budget.',
                'county' => 'Nairobi',
                'sub_county' => 'Starehe',
                'venue' => 'Charter Hall, City Hall Annex, Nairobi',
                'hearing_date' => '2026-11-28 09:00:00',
                'document_url' => 'https://nairobi.go.ke/budget-documents/adp-2026-2027-draft.pdf',
                'status' => 'SCHEDULED',
                'created_by' => 1,
                'created_at' => '2026-10-01 09:00:00',
                'updated_at' => now(),
            ]
        );

        DB::table('budget_hearings')->updateOrInsert(
            ['id' => 2],
            [
                'title' => 'Mombasa County Citizen Budget Forum — Drainage & Climate Resilience Priorities',
                'description' => 'Public participation hearing focusing on stormwater drainage infrastructure, flood mitigation along Tudor Creek, and solid waste collection budget allocations.',
                'county' => 'Mombasa',
                'sub_county' => 'Mvita',
                'venue' => 'Mvita Sub-County Social Hall, Mombasa',
                'hearing_date' => '2026-12-05 10:00:00',
                'document_url' => 'https://mombasa.go.ke/budget/climate-resilience-memo.pdf',
                'status' => 'SCHEDULED',
                'created_by' => 1,
                'created_at' => '2026-10-02 11:00:00',
                'updated_at' => now(),
            ]
        );

        // 4. Seed Baseline Legislative Items
        DB::table('legislative_items')->updateOrInsert(
            ['id' => 1],
            [
                'bill_number' => 'BILL-2026-001',
                'title' => 'County Governments Budget Transparency & Open Contracting Framework Bill 2026',
                'summary' => 'Proposed legislation mandating real-time open disclosure of procurement awards, subcontractor declarations, and milestone inspection certifications across all 47 counties.',
                'sponsoring_committee' => 'Senate Standing Committee on Finance and Budget',
                'jurisdiction' => 'NATIONAL',
                'county' => null,
                'submission_deadline' => '2026-12-15',
                'document_url' => 'https://parliament.go.ke/bills/open-contracting-2026.pdf',
                'status' => 'OPEN_FOR_INPUT',
                'created_at' => '2026-10-10 14:00:00',
                'updated_at' => now(),
            ]
        );

        DB::table('legislative_items')->updateOrInsert(
            ['id' => 2],
            [
                'bill_number' => 'POLICY-NRB-2026-04',
                'title' => 'Nairobi Urban Green Spaces Protection & Tree Canopy Ordinance 2026',
                'summary' => 'County policy regulation establishing mandatory civic consultation before any commercial rezoning of public parks, road reserves, and riparian reserves in Nairobi.',
                'sponsoring_committee' => 'Nairobi County Assembly Committee on Planning and Housing',
                'jurisdiction' => 'COUNTY',
                'county' => 'Nairobi',
                'submission_deadline' => '2026-12-10',
                'document_url' => 'https://nairobiassembly.go.ke/bills/green-spaces-ordinance.pdf',
                'status' => 'OPEN_FOR_INPUT',
                'created_at' => '2026-10-15 16:30:00',
                'updated_at' => now(),
            ]
        );

        // 5. Seed Baseline Legislative Feedback
        DB::table('legislative_feedback')->updateOrInsert(
            ['id' => 1],
            [
                'legislative_item_id' => 1,
                'user_id' => 5,
                'feedback_text' => 'We strongly support the mandatory disclosure of beneficial ownership for subcontractors on county infrastructure projects. This will curb the conflict of interest where county officials award tenders to proxy entities.',
                'position' => 'SUPPORT',
                'moderation_status' => 'APPROVED',
                'moderated_by' => 1,
                'moderated_at' => '2026-10-12 10:00:00',
                'created_at' => '2026-10-11 15:00:00',
                'updated_at' => now(),
            ]
        );

        DB::table('legislative_feedback')->updateOrInsert(
            ['id' => 2],
            [
                'legislative_item_id' => 2,
                'user_id' => 5,
                'feedback_text' => 'The proposed 60-day public notice is a solid safeguard, but the ordinance must also stipulate an independent environmental impact assessment review published online at least 30 days prior to hearings.',
                'position' => 'AMENDMENT_PROPOSED',
                'moderation_status' => 'APPROVED',
                'moderated_by' => 1,
                'moderated_at' => '2026-10-16 11:30:00',
                'created_at' => '2026-10-15 18:20:00',
                'updated_at' => now(),
            ]
        );

        // 6. Seed Baseline Participation Audits
        DB::table('participation_audits')->updateOrInsert(
            ['id' => 1],
            [
                'entity_type' => 'PETITION',
                'entity_id' => 1,
                'actor_id' => 1,
                'action' => 'MODERATED_PUBLISHED',
                'metadata' => json_encode(['reason' => 'Compliant with Article 119 statutory requirements']),
                'created_at' => '2026-09-01 10:00:00',
            ]
        );

        DB::table('participation_audits')->updateOrInsert(
            ['id' => 2],
            [
                'entity_type' => 'PETITION',
                'entity_id' => 2,
                'actor_id' => 1,
                'action' => 'MODERATED_PUBLISHED',
                'metadata' => json_encode(['reason' => 'Meets public health petition threshold']),
                'created_at' => '2026-09-15 08:30:00',
            ]
        );
    }
}

