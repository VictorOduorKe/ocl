# Organisation Settings & Contact Master Guide
## Open Civic AI Lab (CivicWatch AI Kenya)

**Document Reference**: `docs/ORGANISATION_SETTINGS.md`  
**Status**: Production Ready  
**Last Updated**: November 2026  

---

### 1. Overview & Purpose
This system provides a database-driven administration mechanism for managing Open Civic AI Lab's sovereign identity, official communication channels, physical and postal addresses, operating hours, and public visibility controls.

**Absolute Policy**: The frontend client never hardcodes addresses, telephones, or emails. All contact data is dynamically requested via `/api/organisation/contact` and rendered subject to administrator visibility flags.

---

### 2. Database Schema: `organisation_settings`

| Column | Type | Nullable | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | No | Primary Key |
| `organisation_name` | `VARCHAR(255)` | No | Official registered name |
| `official_email` | `VARCHAR(255)` | No | Secretariat institutional email |
| `primary_phone` | `VARCHAR(50)` | No | Primary official telephone line |
| `alternative_phone` | `VARCHAR(50)` | Yes | Secondary telephone / hotline |
| `official_website_url` | `VARCHAR(255)` | Yes | Canonical sovereign URL |
| `country` | `VARCHAR(100)` | No | Country of headquarters (Kenya) |
| `county` | `VARCHAR(100)` | No | County (e.g. Nairobi) |
| `city` | `VARCHAR(100)` | No | City / Town (e.g. Nairobi) |
| `physical_address` | `TEXT` | No | Full street & premises description |
| `building_or_street` | `VARCHAR(255)` | Yes | Specific building or wing |
| `postal_address` | `VARCHAR(100)` | Yes | P.O. Box address |
| `postal_code` | `VARCHAR(20)` | Yes | Postal code |
| `general_enquiries_email`| `VARCHAR(255)` | No | Inbound citizen enquiries inbox |
| `partnership_enquiries_email` | `VARCHAR(255)` | Yes | Collaboration & CSO partnerships |
| `public_engagement_email` | `VARCHAR(255)` | Yes | County forums & hearings engagement |
| `office_working_hours` | `VARCHAR(255)` | Yes | Operating hours description |
| `additional_contact_instructions` | `TEXT` | Yes | Emergency guidance / directives |
| `is_publicly_visible` | `BOOLEAN` | No | Master public toggle (default true) |
| `show_physical_address`| `BOOLEAN` | No | Toggle display of physical address |
| `show_phone_numbers` | `BOOLEAN` | No | Toggle display of telephone numbers |
| `show_working_hours` | `BOOLEAN` | No | Toggle display of working hours |
| `created_at` / `updated_at` | `TIMESTAMP` | Yes | Audit timestamps |

---

### 3. API Specification

#### 3.1 Public Read
- **Endpoint**: `GET /api/organisation/contact`
- **Authentication**: None (Public)
- **Rate Limit**: Standard throttle
- **Response**: Sanitized organisation object respecting visibility toggles:
  ```json
  {
    "success": true,
    "data": {
      "organisation_name": "Open Civic AI Lab",
      "official_website_url": "https://opencivic.ai.ke",
      "general_enquiries_email": "info@opencivic.ai.ke",
      "partnership_enquiries_email": "partnerships@opencivic.ai.ke",
      "public_engagement_email": "engagement@opencivic.ai.ke",
      "official_email": "secretariat@opencivic.ai.ke",
      "primary_phone": "+254 20 790 0000",
      "alternative_phone": "+254 700 123 456",
      "country": "Kenya",
      "county": "Nairobi",
      "city": "Nairobi",
      "physical_address": "Civic Hub Tower, 4th Floor, Community Area",
      "building_or_street": "Ragati Road, Upper Hill",
      "postal_address": "54321-00200",
      "postal_code": "00200",
      "office_working_hours": "Monday - Friday: 8:00 AM - 5:00 PM EAT",
      "additional_contact_instructions": "For urgent alerts, report incidents via the citizen triage portal.",
      "is_publicly_visible": true,
      "show_physical_address": true,
      "show_phone_numbers": true,
      "show_working_hours": true
    }
  }
  ```

#### 3.2 Admin Management
- **Endpoint**: `GET /api/admin/organisation/settings`
- **Endpoint**: `PUT /api/admin/organisation/settings`
- **Authentication**: Required (`auth:sanctum`), Role = `Admin`
- **Audit Logging**: Every update writes an immutable event into `audit_events` with previous/new settings state and SHA-256 hash chaining.

---

### 4. Admin UI Interface
- **Path**: `/admin/organisation/settings`
- **Features**:
  - Live preview of visibility states.
  - Sectional form grouping: Identity & Telephony, Physical Address, Inboxes, Working Hours.
  - Granular checkboxes to hide/show phone numbers or physical location.
  - Instant audit verification toast.

