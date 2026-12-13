<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Seed Official Report Categories
        $categories = [
            ['name' => 'Infrastructure', 'description' => 'Issues involving roads, potholes, drainage, bridges, street lighting, and public buildings.'],
            ['name' => 'Public Services', 'description' => 'Challenges with water supply, power outages, municipal garbage collection, sanitation, and sewer systems.'],
            ['name' => 'Corruption Concern', 'description' => 'Reports of bribery, extortion, embezzlement, misuse of public funds, or procurement irregularities.'],
            ['name' => 'Safety Concern', 'description' => 'Community security risks, unlit dark spots, vandalism, gang activity, and public hazards.'],
            ['name' => 'Missing Person', 'description' => 'Reports regarding missing persons, vulnerable children, or tracing requests for community members.'],
            ['name' => 'Drug Activity', 'description' => 'Concerns regarding illicit substance distribution, drug dens, or unregulated substance sales affecting youth.'],
            ['name' => 'Environmental Issue', 'description' => 'Illegal dumping, deforestation, wetland encroachment, river pollution, and hazardous emissions.'],
            ['name' => 'Public Health', 'description' => 'Outbreaks, contaminated water sources, sanitation hazards, food safety violations, and clinic shortages.'],
            ['name' => 'Human Rights Concern', 'description' => 'Violations of constitutional rights, excessive police force, discrimination, or unlawful eviction.'],
            ['name' => 'Land Dispute', 'description' => 'Public utility land grabs, boundary encroachments, contested tenure, or illegal allotment of community space.'],
            ['name' => 'Consumer Protection', 'description' => 'Adulterated consumer goods, price gouging on essential utilities, or deceptive municipal vendor conduct.'],
            ['name' => 'Other Civic Issue', 'description' => 'Emergent community concerns not categorized above requiring formal civil society or local governance attention.']
        ];

        foreach ($categories as $cat) {
            DB::table('report_categories')->updateOrInsert(
                ['name' => $cat['name']],
                [
                    'description' => $cat['description'],
                    'is_active' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );
        }

        // 2. Seed Default Test/Role Accounts
        $passwordHash = Hash::make('Password123!');

        $users = [
            [
                'full_name' => 'OCL Lead Administrator',
                'email' => 'admin@civicwatch.ke',
                'phone' => '+254700000001',
                'county' => 'Nairobi',
                'ward' => 'Kilimani',
                'role' => 'Admin',
                'is_active' => true,
                'status' => 'ACTIVE',
                'identity_status' => 'VERIFIED',
                'is_county_liaison' => false,
                'liaison_county' => null,
            ],
            [
                'full_name' => 'Civic Oversight Moderator',
                'email' => 'moderator@civicwatch.ke',
                'phone' => '+254700000002',
                'county' => 'Nairobi',
                'ward' => 'Westlands',
                'role' => 'Moderator',
                'is_active' => true,
                'status' => 'ACTIVE',
                'identity_status' => 'VERIFIED',
                'is_county_liaison' => false,
                'liaison_county' => null,
            ],
            [
                'full_name' => 'Public Data Analyst',
                'email' => 'analyst@civicwatch.ke',
                'phone' => '+254700000003',
                'county' => 'Nairobi',
                'ward' => 'Kibra',
                'role' => 'Analyst',
                'is_active' => true,
                'status' => 'ACTIVE',
                'identity_status' => 'VERIFIED',
                'is_county_liaison' => false,
                'liaison_county' => null,
            ],
            [
                'full_name' => 'Kisumu County Liaison',
                'email' => 'liaison.kisumu@civicwatch.ke',
                'phone' => '+254700000004',
                'county' => 'Kisumu',
                'ward' => 'Kisumu Central',
                'role' => 'Moderator',
                'is_active' => true,
                'status' => 'ACTIVE',
                'identity_status' => 'VERIFIED',
                'is_county_liaison' => true,
                'liaison_county' => 'Kisumu',
            ],
            [
                'full_name' => 'Victor Oduor',
                'email' => 'victor@example.com',
                'phone' => '+254700000005',
                'county' => 'Nairobi',
                'ward' => 'Starehe',
                'role' => 'Citizen',
                'is_active' => true,
                'status' => 'ACTIVE',
                'identity_status' => 'VERIFIED',
                'is_county_liaison' => false,
                'liaison_county' => null,
            ]
        ];

        foreach ($users as $u) {
            DB::table('users')->updateOrInsert(
                ['email' => $u['email']],
                array_merge($u, [
                    'password_hash' => $passwordHash,
                    'email_verified' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ])
            );
        }

        // 3. Seed Canonical Sources
        $sources = [
            [
                'name' => 'Kenya National Bureau of Statistics',
                'organization' => 'KNBS',
                'source_type' => 'GOVERNMENT',
                'website' => 'https://www.knbs.or.ke',
                'description' => 'Official national statistical agency of the Government of Kenya.',
                'verification_status' => 'VERIFIED',
                'trust_score' => 5
            ],
            [
                'name' => 'Kenya National Highways Authority',
                'organization' => 'KeNHA',
                'source_type' => 'GOVERNMENT',
                'website' => 'https://www.kenha.co.ke',
                'description' => 'Autonomous road agency responsible for national trunk roads.',
                'verification_status' => 'VERIFIED',
                'trust_score' => 5
            ],
            [
                'name' => 'Ethics and Anti-Corruption Commission',
                'organization' => 'EACC',
                'source_type' => 'GOVERNMENT',
                'website' => 'https://eacc.go.ke',
                'description' => 'Public agency mandated to combat and prevent corruption and economic crime.',
                'verification_status' => 'VERIFIED',
                'trust_score' => 5
            ],
            [
                'name' => 'Kenya Power & Lighting Company',
                'organization' => 'KPLC',
                'source_type' => 'PUBLIC_UTILITY',
                'website' => 'https://kplc.co.ke',
                'description' => 'National electricity transmission and distribution utility.',
                'verification_status' => 'VERIFIED',
                'trust_score' => 4
            ]
        ];

        foreach ($sources as $s) {
            DB::table('sources')->updateOrInsert(
                ['name' => $s['name']],
                array_merge($s, [
                    'is_active' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ])
            );
        }

        // 4. Seed Milestone Roadmap Definitions (M0 to M16)
        $milestones = [
            ['code' => 'M0', 'title' => 'Foundation & System Baseline', 'desc' => 'Technical stack architecture, database schemas, health monitoring.', 'status' => 'COMPLETED', 'order' => 0],
            ['code' => 'M1', 'title' => 'Public Presentation & Landing', 'desc' => 'Responsive public portal, brand identity, responsible civic-tech principles.', 'status' => 'COMPLETED', 'order' => 1],
            ['code' => 'M2', 'title' => 'Authentication & Identity Layer', 'desc' => 'Hardened registration, secure login, persistent session cookies.', 'status' => 'COMPLETED', 'order' => 2],
            ['code' => 'M3', 'title' => 'Citizen Dashboard & Navigation', 'desc' => 'Authenticated citizen workspace, activity overview, quick action triggers.', 'status' => 'COMPLETED', 'order' => 3],
            ['code' => 'M4', 'title' => 'Incident Reporting Intake Module', 'desc' => 'Structured incident submission, multi-file attachments, GPS detection.', 'status' => 'COMPLETED', 'order' => 4],
            ['code' => 'M5', 'title' => 'Citizen Incident Tracking & Dossiers', 'desc' => 'Paginated report tracking, reference lookup, immutable status progression.', 'status' => 'COMPLETED', 'order' => 5],
            ['code' => 'M6', 'title' => 'Administrative Analytics Dashboard', 'desc' => 'Executive KPI aggregation, time-series trends, county breakdown charts.', 'status' => 'COMPLETED', 'order' => 6],
            ['code' => 'M7', 'title' => 'Operational Incident Management', 'desc' => 'Staff triage, status transitions, internal notes, inter-agency referrals.', 'status' => 'COMPLETED', 'order' => 7],
            ['code' => 'M8', 'title' => 'In-App Notification Infrastructure', 'desc' => 'Event-driven notifications, unread counters, preferences.', 'status' => 'COMPLETED', 'order' => 8],
            ['code' => 'M9', 'title' => 'AI Information Verification Engine', 'desc' => 'Google Gemini 2.5 Flash analysis, 5-point truth scale, structured output.', 'status' => 'COMPLETED', 'order' => 9],
            ['code' => 'M10', 'title' => 'Production Security Hardening', 'desc' => 'Full security verification, HttpOnly cookies, zero localStorage tokens.', 'status' => 'COMPLETED', 'order' => 10],
            ['code' => 'M11', 'title' => 'Civic Alerts & Advisories System', 'desc' => 'Official notices, utility downtime tracking, community advisories.', 'status' => 'COMPLETED', 'order' => 11],
            ['code' => 'M12', 'title' => 'Civic Intelligence & Analytics Engine', 'desc' => 'County resolution metrics, response time analysis, public insights.', 'status' => 'COMPLETED', 'order' => 12],
            ['code' => 'M13', 'title' => 'Citizen Notifications & Subscriptions', 'desc' => 'Granular topic subscriptions, county delivery, email digest simulation.', 'status' => 'COMPLETED', 'order' => 13],
            ['code' => 'M14', 'title' => 'Verification, Trust & User Governance', 'desc' => 'Canonical sources, provenance dossiers, administrative user lifecycle.', 'status' => 'COMPLETED', 'order' => 14],
            ['code' => 'M15', 'title' => 'Civic Participation & Petitions', 'desc' => 'Online petitions with quorum, county budget hearings, legislative memorandums.', 'status' => 'COMPLETED', 'order' => 15],
            ['code' => 'M16', 'title' => 'System Audit Logging & Platform Governance', 'desc' => 'SHA-256 chained audit ledger, security intrusion monitoring, dynamic policies.', 'status' => 'COMPLETED', 'order' => 16],
        ];

        foreach ($milestones as $m) {
            DB::table('milestone_roadmap')->updateOrInsert(
                ['milestone_code' => $m['code']],
                [
                    'title' => $m['title'],
                    'description' => $m['desc'],
                    'status' => $m['status'],
                    'order_index' => $m['order'],
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );
        }

        // 5. Seed Security Policies
        $policies = [
            ['key' => 'PASSWORD_MIN_LENGTH', 'name' => 'Minimum Password Length', 'val' => json_encode(['value' => 8])],
            ['key' => 'SESSION_TIMEOUT_MINUTES', 'name' => 'Session Timeout', 'val' => json_encode(['value' => 1440])],
            ['key' => 'RATE_LIMIT_LOGIN', 'name' => 'Max Login Attempts Per 15min', 'val' => json_encode(['value' => 5])],
            ['key' => 'MAX_ATTACHMENT_SIZE_MB', 'name' => 'Maximum File Attachment Size', 'val' => json_encode(['value' => 5])],
            ['key' => 'AI_VERIFICATION_HOURLY_LIMIT', 'name' => 'AI Verification Limit Per User', 'val' => json_encode(['value' => 15])],
        ];

        foreach ($policies as $p) {
            DB::table('security_policies')->updateOrInsert(
                ['policy_key' => $p['key']],
                [
                    'policy_name' => $p['name'],
                    'policy_value' => $p['val'],
                    'is_enforced' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );
        }

        // 6. Seed Official Article 4 Thematic Areas & Focus Areas
        $this->call(Article4ThematicAreasSeeder::class);

        // 7. Seed Organisation Contact Details, Social Media & Email Subscription Categories
        $this->call(ContactAndSocialEngagementSeeder::class);

        // 8. Seed Baseline Civic Participation (Petitions, Budget Hearings, Legislative Items)
        $this->call(ParticipationSeeder::class);
    }
}
