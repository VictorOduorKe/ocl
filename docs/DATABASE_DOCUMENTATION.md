# Database Documentation: Open Civic AI Lab

## 1. Overview
The database engine for Open Civic AI Lab is **MySQL 8+ / MariaDB 10.5+**.
The database contains **39 tables** organized around user identity, incident intake and tracking, in-app notifications, AI verification, civic alerts, trust provenance, public participation (petitions and hearings), compliance audit logs, and security governance.

In the new Laravel application, the target database is named **`open_civic_ai_lab_laravel`**, completely separated from the original database.

---

## 2. Table Schemas and Relationships

### 2.1 Core Identity & Users
- **`users`**:
  - `id`: INT AUTO_INCREMENT PRIMARY KEY
  - `full_name`: VARCHAR(255) NOT NULL
  - `email`: VARCHAR(255) NOT NULL UNIQUE
  - `phone`: VARCHAR(50) NOT NULL
  - `password_hash`: VARCHAR(255) NOT NULL (Bcrypt standard)
  - `county`: VARCHAR(100) NOT NULL (One of Kenya's 47 counties)
  - `ward`: VARCHAR(100) NULL
  - `role`: ENUM('Citizen', 'Admin', 'Moderator', 'Analyst') NOT NULL DEFAULT 'Citizen'
  - `is_active`: BOOLEAN NOT NULL DEFAULT TRUE
  - `status`: ENUM('ACTIVE', 'SUSPENDED', 'PENDING_VERIFICATION') NOT NULL DEFAULT 'ACTIVE'
  - `identity_status`: ENUM('UNVERIFIED', 'PENDING', 'VERIFIED', 'REJECTED') NOT NULL DEFAULT 'UNVERIFIED'
  - `is_county_liaison`: BOOLEAN NOT NULL DEFAULT FALSE
  - `liaison_county`: VARCHAR(100) NULL
  - `liaison_sub_county`: VARCHAR(100) NULL
  - `suspension_reason`: TEXT NULL
  - `suspended_at`: TIMESTAMP NULL
  - `suspended_by`: INT NULL (FK -> users.id)
  - `email_verified`: BOOLEAN NOT NULL DEFAULT FALSE
  - `created_at`, `updated_at`, `last_login_at`
- **`user_management_audits`**:
  - `id`: INT AUTO_INCREMENT PRIMARY KEY
  - `actor_id`: INT NOT NULL (FK -> users.id)
  - `target_user_id`: INT NOT NULL (FK -> users.id)
  - `action`: VARCHAR(100) NOT NULL
  - `previous_state`: JSON NULL
  - `new_state`: JSON NULL
  - `notes`: TEXT NULL
  - `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- **`staff_invitations`**:
  - `id`: INT AUTO_INCREMENT PRIMARY KEY
  - `email`: VARCHAR(255) NOT NULL
  - `role`: ENUM('Admin', 'Moderator', 'Analyst') NOT NULL
  - `token_hash`: VARCHAR(255) NOT NULL UNIQUE
  - `invited_by`: INT NOT NULL (FK -> users.id)
  - `expires_at`: TIMESTAMP NOT NULL
  - `accepted_at`: TIMESTAMP NULL
  - `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- **`identity_verification_records`**:
  - `id`: INT AUTO_INCREMENT PRIMARY KEY
  - `user_id`: INT NOT NULL (FK -> users.id)
  - `document_type`: ENUM('NATIONAL_ID', 'PASSPORT', 'VOTER_CARD') NOT NULL
  - `document_reference_hash`: VARCHAR(255) NOT NULL
  - `status`: ENUM('PENDING', 'VERIFIED', 'REJECTED') NOT NULL DEFAULT 'PENDING'
  - `reviewed_by`: INT NULL (FK -> users.id)
  - `review_notes`: TEXT NULL
  - `reviewed_at`: TIMESTAMP NULL
  - `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

---

### 2.2 Incident Reporting & Tracking
- **`report_categories`**:
  - `id`: INT AUTO_INCREMENT PRIMARY KEY
  - `name`: VARCHAR(100) NOT NULL UNIQUE
  - `description`: TEXT NOT NULL
  - `is_active`: BOOLEAN NOT NULL DEFAULT TRUE
  - `created_at`, `updated_at`
- **`reports`**:
  - `id`: INT AUTO_INCREMENT PRIMARY KEY
  - `reference`: VARCHAR(32) NOT NULL UNIQUE (`CWK-YYYY-XXXXXX`)
  - `user_id`: INT NOT NULL (FK -> users.id)
  - `category_id`: INT NOT NULL (FK -> report_categories.id)
  - `title`: VARCHAR(255) NOT NULL
  - `description`: TEXT NOT NULL
  - `county`: VARCHAR(100) NOT NULL
  - `sub_county`: VARCHAR(100) NULL
  - `ward`: VARCHAR(100) NULL
  - `landmark`: VARCHAR(255) NULL
  - `latitude`: DECIMAL(10, 8) NULL
  - `longitude`: DECIMAL(11, 8) NULL
  - `incident_date`: DATETIME NOT NULL
  - `status`: ENUM('Submitted', 'Under Review', 'Verified', 'Assigned', 'In Progress', 'Resolved', 'Closed', 'Rejected', 'Dismissed') NOT NULL DEFAULT 'Submitted'
  - `is_anonymous`: BOOLEAN NOT NULL DEFAULT FALSE
  - `preferred_contact`: ENUM('email', 'phone', 'none') NOT NULL DEFAULT 'email'
  - `created_at`, `updated_at`
- **`report_attachments`**:
  - `id`: INT AUTO_INCREMENT PRIMARY KEY
  - `report_id`: INT NOT NULL (FK -> reports.id ON DELETE CASCADE)
  - `original_filename`: VARCHAR(255) NOT NULL
  - `stored_filename`: VARCHAR(255) NOT NULL
  - `file_path`: VARCHAR(500) NOT NULL
  - `file_size`: INT NOT NULL
  - `mime_type`: VARCHAR(100) NOT NULL
  - `sha256_hash`: VARCHAR(64) NOT NULL
  - `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- **`report_status_history`**:
  - `id`: INT AUTO_INCREMENT PRIMARY KEY
  - `report_id`: INT NOT NULL (FK -> reports.id ON DELETE CASCADE)
  - `status`: ENUM(...) NOT NULL
  - `changed_by`: INT NULL (FK -> users.id)
  - `note`: TEXT NULL
  - `is_public`: BOOLEAN NOT NULL DEFAULT TRUE
  - `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- **`report_assignments`**:
  - `id`: INT AUTO_INCREMENT PRIMARY KEY
  - `report_id`: INT NOT NULL (FK -> reports.id ON DELETE CASCADE)
  - `assigned_to`: INT NOT NULL (FK -> users.id)
  - `assigned_by`: INT NOT NULL (FK -> users.id)
  - `assigned_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  - `unassigned_at`: TIMESTAMP NULL
  - `notes`: TEXT NULL
- **`report_internal_notes`**:
  - `id`: INT AUTO_INCREMENT PRIMARY KEY
  - `report_id`: INT NOT NULL (FK -> reports.id ON DELETE CASCADE)
  - `author_id`: INT NOT NULL (FK -> users.id)
  - `note`: TEXT NOT NULL
  - `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- **`report_updates`**:
  - `id`: INT AUTO_INCREMENT PRIMARY KEY
  - `report_id`: INT NOT NULL (FK -> reports.id ON DELETE CASCADE)
  - `author_id`: INT NOT NULL (FK -> users.id)
  - `update_text`: TEXT NOT NULL
  - `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- **`report_referrals`**:
  - `id`: INT AUTO_INCREMENT PRIMARY KEY
  - `report_id`: INT NOT NULL (FK -> reports.id ON DELETE CASCADE)
  - `agency_name`: VARCHAR(255) NOT NULL
  - `agency_type`: VARCHAR(100) NOT NULL
  - `contact_person`: VARCHAR(255) NULL
  - `contact_email`: VARCHAR(255) NULL
  - `referral_reference`: VARCHAR(100) NULL
  - `status`: ENUM('PENDING', 'SENT', 'ACKNOWLEDGED', 'ACTION_TAKEN', 'CLOSED') NOT NULL DEFAULT 'PENDING'
  - `referred_by`: INT NOT NULL (FK -> users.id)
  - `notes`: TEXT NULL
  - `created_at`, `updated_at`

---

### 2.3 Notifications & Citizen Subscriptions
- **`notifications`**:
  - `id`: INT AUTO_INCREMENT PRIMARY KEY
  - `user_id`: INT NOT NULL (FK -> users.id ON DELETE CASCADE)
  - `type`: VARCHAR(50) NOT NULL
  - `title`: VARCHAR(255) NOT NULL
  - `message`: TEXT NOT NULL
  - `action_url`: VARCHAR(255) NULL
  - `metadata`: JSON NULL
  - `dedupe_key`: VARCHAR(128) NULL UNIQUE
  - `is_read`: BOOLEAN NOT NULL DEFAULT FALSE
  - `read_at`: TIMESTAMP NULL
  - `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- **`user_notification_preferences`**:
  - `user_id`: INT PRIMARY KEY (FK -> users.id ON DELETE CASCADE)
  - `email_notifications`: BOOLEAN NOT NULL DEFAULT TRUE
  - `in_app_notifications`: BOOLEAN NOT NULL DEFAULT TRUE
  - `sms_notifications`: BOOLEAN NOT NULL DEFAULT FALSE
  - `frequency`: ENUM('INSTANT', 'DAILY_DIGEST', 'WEEKLY_DIGEST') NOT NULL DEFAULT 'INSTANT'
  - `quiet_hours_enabled`: BOOLEAN NOT NULL DEFAULT FALSE
  - `quiet_hours_start`: TIME NULL
  - `quiet_hours_end`: TIME NULL
  - `updated_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
- **`alert_subscriptions`**:
  - `id`: INT AUTO_INCREMENT PRIMARY KEY
  - `user_id`: INT NOT NULL (FK -> users.id ON DELETE CASCADE)
  - `county`: VARCHAR(100) NULL
  - `alert_type`: VARCHAR(50) NULL
  - `severity_threshold`: ENUM('INFO', 'LOW', 'MODERATE', 'HIGH', 'CRITICAL') NOT NULL DEFAULT 'MODERATE'
  - `channel`: ENUM('IN_APP', 'EMAIL', 'SMS') NOT NULL DEFAULT 'IN_APP'
  - `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

---

### 2.4 AI Information Verification
- **`verification_requests`**:
  - `id`: INT AUTO_INCREMENT PRIMARY KEY
  - `user_id`: INT NOT NULL (FK -> users.id)
  - `claim_text`: TEXT NOT NULL
  - `source_url`: VARCHAR(1000) NULL
  - `source_title`: VARCHAR(255) NULL
  - `image_path`: VARCHAR(500) NULL
  - `image_mime_type`: VARCHAR(100) NULL
  - `status`: ENUM('REQUIRES_VERIFICATION', 'EVIDENCE_SUPPORTS_CLAIM', 'EVIDENCE_CONFLICTS_WITH_CLAIM', 'INSUFFICIENT_EVIDENCE', 'MISSING_CONTEXT') NOT NULL DEFAULT 'REQUIRES_VERIFICATION'
  - `confidence`: ENUM('LOW', 'MEDIUM', 'HIGH') NOT NULL DEFAULT 'MEDIUM'
  - `main_claim`: VARCHAR(500) NULL
  - `summary`: TEXT NULL
  - `supporting_information`: JSON NULL
  - `contradictory_information`: JSON NULL
  - `missing_context`: JSON NULL
  - `recommended_verification`: JSON NULL
  - `limitations`: TEXT NULL
  - `is_opinion_or_speculation`: BOOLEAN NOT NULL DEFAULT FALSE
  - `provider`: VARCHAR(50) NOT NULL DEFAULT 'gemini'
  - `model_used`: VARCHAR(100) NULL
  - `prompt_version`: VARCHAR(20) NULL
  - `response_time_ms`: INT NULL
  - `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

---

### 2.5 Civic Alerts & Advisories
- **`civic_alerts`**:
  - `id`: INT AUTO_INCREMENT PRIMARY KEY
  - `title`: VARCHAR(255) NOT NULL
  - `description`: TEXT NOT NULL
  - `alert_type`: ENUM('OFFICIAL_COUNTY_ALERT', 'GOVERNMENT_ADVISORY', 'UTILITY_DOWNTIME', 'PUBLIC_SAFETY', 'WEATHER_ENVIRONMENTAL', 'COMMUNITY_ADVISORY') NOT NULL
  - `severity`: ENUM('INFO', 'LOW', 'MODERATE', 'HIGH', 'CRITICAL') NOT NULL DEFAULT 'INFO'
  - `scope`: ENUM('NATIONAL', 'COUNTY', 'SUB_COUNTY', 'WARD') NOT NULL DEFAULT 'COUNTY'
  - `county`: VARCHAR(100) NULL
  - `sub_county`: VARCHAR(100) NULL
  - `ward`: VARCHAR(100) NULL
  - `utility_type`: ENUM('ELECTRICITY', 'WATER', 'ROADS', 'SANITATION', 'TELECOM', 'NONE') NOT NULL DEFAULT 'NONE'
  - `outage_status`: ENUM('PLANNED', 'ONGOING', 'RESTORED', 'CANCELLED', 'NOT_APPLICABLE') NOT NULL DEFAULT 'NOT_APPLICABLE'
  - `expected_restoration`: DATETIME NULL
  - `status`: ENUM('DRAFT', 'PENDING_VERIFICATION', 'VERIFIED', 'PUBLISHED', 'REJECTED', 'ARCHIVED') NOT NULL DEFAULT 'DRAFT'
  - `author_id`: INT NOT NULL (FK -> users.id)
  - `verified_by`: INT NULL (FK -> users.id)
  - `verified_at`: TIMESTAMP NULL
  - `published_at`: TIMESTAMP NULL
  - `archived_at`: TIMESTAMP NULL
  - `created_at`, `updated_at`
- **`civic_alert_audits`**:
  - `id`: INT AUTO_INCREMENT PRIMARY KEY
  - `alert_id`: INT NOT NULL (FK -> civic_alerts.id ON DELETE CASCADE)
  - `actor_id`: INT NOT NULL (FK -> users.id)
  - `action`: VARCHAR(100) NOT NULL
  - `previous_state`: JSON NULL
  - `new_state`: JSON NULL
  - `notes`: TEXT NULL
  - `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

---

### 2.6 Verification, Trust Layer & Canonical Sources
- **`sources`**: Canonical registry of civic sources (`GOVERNMENT`, `COUNTY`, `PUBLIC_UTILITY`, `CIVIL_SOCIETY`, `COMMUNITY`, `OFFICIAL_ORGANIZATION`, `MEDIA`, `OTHER`) with trust ratings (1-5).
- **`verification_records`**: Multi-entity trust determinations (`REPORT`, `ALERT`, `PETITION`, `HEARING`, `SOURCE`, `CLAIM`) with categorical status (`UNVERIFIED`, `UNDER_REVIEW`, `VERIFIED`, `DISPUTED`, `CORRECTED`, `WITHDRAWN`).
- **`verification_references`**: External documentary citations, Gazette notices, or URL references backing a verification record.
- **`verification_audits`**: Append-only log of verification mutations.

---

### 2.7 Civic Participation & Petitions
- **`petitions`**: Citizen petitions with quorum threshold (default 50), target authority, status lifecycle (`DRAFT`, `PENDING_REVIEW`, `PUBLISHED`, `CLOSED`, `QUORUM_REACHED`, `REJECTED`, `ARCHIVED`).
- **`petition_signatures`**: Verified citizen signatures with unique constraint `(petition_id, user_id)`.
- **`budget_hearings`**: County public participation hearing schedules, venues, documents, and county scoping.
- **`legislative_items`**: Bills and policy documents open for public memorandum submissions.
- **`legislative_feedback`**: Citizen feedback entries with moderation statuses (`PENDING`, `APPROVED`, `REJECTED`).
- **`participation_audits`**: Audit records for civic participation actions.

---

### 2.8 Governance, System Auditing & Platform Security
- **`audit_events`**: High-security, tamper-evident audit ledger using chained SHA-256 hashes (`event_hash = SHA256(previous_hash + payload)`).
- **`audit_export_jobs`**: Asynchronous batch export logs.
- **`security_events`**: Intrusion monitoring events (brute force, CSRF mismatch, privilege escalation attempt).
- **`api_keys`**: Cryptographically hashed developer API keys with rate limits and scopes.
- **`webhooks` & `webhook_deliveries`**: Outgoing notification event webhooks with HMAC signatures.
- **`security_policies` & `security_policy_history`**: Dynamic platform security controls (MFA requirements, password strength, rate limits).

---

## 3. Seed Data Inventory
Official seed data established in the initial migrations:
1. **Report Categories**: 12 standardized categories (Infrastructure, Public Services, Corruption Concern, Safety Concern, Missing Person, Drug Activity, Environmental Issue, Public Health, Human Rights Concern, Land Dispute, Consumer Protection, Other).
2. **Standard Roles**: Citizen, Moderator, Analyst, Admin.
3. **Canonical Sources**: KNBS, KeNHA, EACC, KNCHR, KPLC, Nairobi Water.
4. **Milestone Roadmap Definitions**: Milestones 0 through 16 with approval criteria.

