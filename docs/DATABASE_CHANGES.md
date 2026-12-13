# Database Changes: Article 4 Implementation
## Sovereign Civic Intelligence & Public Participation Infrastructure

**Document Reference**: `docs/DATABASE_CHANGES.md`  
**Governing Standard**: Article 4 – Thematic Areas and Programmes  
**Migration Strategy**: Strictly Additive & Non-Destructive  
**Date**: November 2026  

---

### 1. Overview of Database Modifications

To implement the organizational requirements of Article 4, the database schema was extended using **strictly additive migrations**. No existing tables, columns, constraints, or records were dropped or altered.

- **Migration File**: `backend/database/migrations/2026_11_17_184500_create_thematic_areas_and_programmes_tables.php`
- **Seeder File**: `backend/database/seeders/Article4ThematicAreasSeeder.php`
- **Database Engine**: MariaDB 11 / MySQL 8.4
- **Character Set & Collation**: `utf8mb4` / `utf8mb4_unicode_ci`

---

### 2. Schema Specifications for New Tables

#### 2.1 Table: `thematic_areas`
Stores the three principal organizational thematic areas defined in Article 4.

| Column | Type | Attributes | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | `AUTO_INCREMENT`, `PRIMARY KEY` | Unique identifier |
| `name` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | Official name (e.g., Technology and Society) |
| `slug` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | URL-friendly identifier |
| `definition` | `TEXT` | `NOT NULL` | Authoritative official definition (unabridged) |
| `description` | `TEXT` | `NULLABLE` | Short introductory summary for UI previews |
| `icon` | `VARCHAR(64)` | `NULLABLE` | Lucide icon identifier (e.g., `Cpu`, `ShieldCheck`, `Landmark`) |
| `display_order` | `INT` | `DEFAULT 0`, `NOT NULL` | Ascending sort order for public presentation |
| `is_active` | `TINYINT(1)` | `DEFAULT 1`, `NOT NULL` | Publication visibility flag |
| `created_at` | `TIMESTAMP` | `NULLABLE` | Creation timestamp |
| `updated_at` | `TIMESTAMP` | `NULLABLE` | Last modification timestamp |

#### 2.2 Table: `focus_areas`
Stores the 17 authoritative areas of focus specified in Article 4 under their respective thematic area.

| Column | Type | Attributes | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | `AUTO_INCREMENT`, `PRIMARY KEY` | Unique identifier |
| `thematic_area_id` | `BIGINT UNSIGNED` | `NOT NULL`, `INDEX`, `FOREIGN KEY` | References `thematic_areas(id)` on delete cascade |
| `name` | `VARCHAR(255)` | `NOT NULL` | Official focus area name |
| `slug` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | URL-friendly identifier |
| `description` | `TEXT` | `NOT NULL` | Official mandate description from Article 4 |
| `display_order` | `INT` | `DEFAULT 0`, `NOT NULL` | Sorting order within parent thematic area |
| `is_active` | `TINYINT(1)` | `DEFAULT 1`, `NOT NULL` | Publication visibility flag |
| `created_at` | `TIMESTAMP` | `NULLABLE` | Creation timestamp |
| `updated_at` | `TIMESTAMP` | `NULLABLE` | Last modification timestamp |

- **Compound Constraint**: `UNIQUE KEY unique_thematic_area_focus_name (thematic_area_id, name)`

#### 2.3 Table: `programmes`
Stores operational civic programs, projects, and initiatives.

| Column | Type | Attributes | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | `AUTO_INCREMENT`, `PRIMARY KEY` | Unique identifier |
| `title` | `VARCHAR(255)` | `NOT NULL` | Programme title |
| `slug` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | URL-friendly identifier |
| `summary` | `TEXT` | `NULLABLE` | Executive summary teaser |
| `description` | `LONGTEXT` | `NULLABLE` | Full programme description and objectives |
| `status` | `ENUM` | `'PLANNED', 'ACTIVE', 'COMPLETED', 'ON_HOLD', 'ARCHIVED'` | Lifecycle status (Default `'ACTIVE'`) |
| `lead_person_or_team`| `VARCHAR(255)` | `NULLABLE` | Organizational department or lead |
| `contact_email` | `VARCHAR(255)` | `NULLABLE` | Public inquiry contact |
| `target_audience` | `VARCHAR(255)` | `NULLABLE` | Key beneficiary demographics |
| `coverage_area` | `VARCHAR(255)` | `NULLABLE` | Geographic scope (e.g., National, County) |
| `start_date` | `DATE` | `NULLABLE` | Inception date |
| `end_date` | `DATE` | `NULLABLE` | Scheduled conclusion date |
| `is_featured` | `TINYINT(1)` | `DEFAULT 0`, `NOT NULL` | Highlighted on homepage |
| `is_active` | `TINYINT(1)` | `DEFAULT 1`, `NOT NULL` | Public visibility flag |
| `display_order` | `INT` | `DEFAULT 0`, `NOT NULL` | Presentation sequence |
| `created_at` | `TIMESTAMP` | `NULLABLE` | Creation timestamp |
| `updated_at` | `TIMESTAMP` | `NULLABLE` | Last modification timestamp |

#### 2.4 Table: `programme_thematic_area` (Pivot)
Maps many-to-many relationships between programmes and thematic areas.

| Column | Type | Attributes | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | `AUTO_INCREMENT`, `PRIMARY KEY` | Pivot record identifier |
| `programme_id` | `BIGINT UNSIGNED` | `NOT NULL`, `FOREIGN KEY` | References `programmes(id)` on delete cascade |
| `thematic_area_id`| `BIGINT UNSIGNED` | `NOT NULL`, `FOREIGN KEY` | References `thematic_areas(id)` on delete cascade |
| `created_at` | `TIMESTAMP` | `NULLABLE` | Association timestamp |
| `updated_at` | `TIMESTAMP` | `NULLABLE` | Last updated timestamp |

- **Compound Constraint**: `UNIQUE KEY unique_prog_thematic (programme_id, thematic_area_id)`

#### 2.5 Table: `programme_focus_area` (Pivot)
Maps many-to-many relationships between programmes and individual focus areas.

| Column | Type | Attributes | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | `AUTO_INCREMENT`, `PRIMARY KEY` | Pivot record identifier |
| `programme_id` | `BIGINT UNSIGNED` | `NOT NULL`, `FOREIGN KEY` | References `programmes(id)` on delete cascade |
| `focus_area_id` | `BIGINT UNSIGNED` | `NOT NULL`, `FOREIGN KEY` | References `focus_areas(id)` on delete cascade |
| `created_at` | `TIMESTAMP` | `NULLABLE` | Association timestamp |
| `updated_at` | `TIMESTAMP` | `NULLABLE` | Last updated timestamp |

- **Compound Constraint**: `UNIQUE KEY unique_prog_focus (programme_id, focus_area_id)`

---

### 3. Schema Specifications: Contact, Social Media & Email Subscriptions

- **Migration File**: `backend/database/migrations/2026_11_17_193000_create_contact_social_and_subscription_tables.php`
- **Seeder File**: `backend/database/seeders/ContactAndSocialEngagementSeeder.php`

#### 3.1 Table: `organisation_settings`
Stores the sovereign organization identity, address, phone numbers, emails, working hours, and frontend visibility flags.
- Columns: `id`, `organisation_name`, `official_email`, `primary_phone`, `alternative_phone`, `official_website_url`, `country`, `county`, `city`, `physical_address`, `building_or_street`, `postal_address`, `postal_code`, `general_enquiries_email`, `partnership_enquiries_email`, `public_engagement_email`, `office_working_hours`, `additional_contact_instructions`, `is_publicly_visible`, `show_physical_address`, `show_phone_numbers`, `show_working_hours`, `created_at`, `updated_at`.

#### 3.2 Table: `social_media_accounts`
Stores social media profiles and ordering.
- Columns: `id`, `platform`, `platform_label`, `account_url`, `handle_or_account_name`, `display_order`, `is_active`, `created_at`, `updated_at`.

#### 3.3 Table: `contact_enquiries`
Stores citizen enquiries submitted via `/contact`.
- Columns: `id`, `reference_number` (unique, e.g. `ENQ-2026-XXXXX`), `full_name`, `email`, `telephone_number`, `organisation_name`, `county`, `category`, `subject`, `message`, `consent_given`, `status` (`NEW`, `READ`, `IN_PROGRESS`, `RESPONDED`, `CLOSED`), `internal_notes`, `assigned_to`, `responded_at`, `ip_address`, `user_agent`, `created_at`, `updated_at`.

#### 3.4 Table: `subscription_categories`
Stores alert and engagement topics available for public subscription.
- Columns: `id`, `name`, `slug` (unique), `description`, `display_order`, `is_active`, `created_at`, `updated_at`.

#### 3.5 Table: `email_subscribers`
Stores citizen email subscribers with double opt-in verification tokens and unguessable unsubscribe tokens.
- Columns: `id`, `email` (unique), `status` (`PENDING_VERIFICATION`, `ACTIVE`, `UNSUBSCRIBED`, `BOUNCED`), `verification_token`, `verification_token_expires_at`, `verified_at`, `unsubscribe_token` (unique), `consent_recorded_at`, `consent_ip`, `consent_user_agent`, `created_at`, `updated_at`.

#### 3.6 Table: `email_subscriber_category` (Pivot)
Relates subscribers to their chosen categories.
- Columns: `subscriber_id`, `category_id`, timestamps.
- Constraint: `UNIQUE (subscriber_id, category_id)`.

#### 3.7 Table: `email_delivery_records`
Audit ledger for email notifications.
- Columns: `id`, `subscriber_id`, `recipient_email`, `mailable_class`, `subject`, `status` (`QUEUED`, `SENT`, `FAILED`), `error_message`, `sent_at`, timestamps.

---

### 4. Seeder Idempotency & Data Integrity

The seeders `Article4ThematicAreasSeeder.php` and `ContactAndSocialEngagementSeeder.php`:
1. Use `updateOrCreate` keyed on unique slugs to ensure execution is 100% idempotent.
2. Can be run repeatedly via `php artisan db:seed` or `php artisan migrate:fresh --seed` without generating duplicate records.
3. Automatically populate:
   - Exactly **3 thematic areas** with their verbatim definitions from Article 4.
   - Exactly **17 focus areas** (6 for Technology and Society, 6 for Good Governance and Leadership, 5 for Culture and Heritage).
   - Default sovereign organisation settings, 11 social media channels, and 5 subscription categories.
4. Strictly preserve the distinction between `digital-rights-and-safety` (Focus 4.1.1) and `digital-rights-and-technology` (Focus 4.1.6).
5. All administrative actions chain SHA-256 cryptographic audit logs into `audit_events`.

