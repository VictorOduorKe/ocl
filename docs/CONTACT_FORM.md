# Contact Page & Citizen Enquiry Management
## Open Civic AI Lab (CivicWatch AI Kenya)

**Document Reference**: `docs/CONTACT_FORM.md`  
**Status**: Production Ready  
**Last Updated**: November 2026  

---

### 1. Overview
The contact page (`/contact`) offers a sovereign public communication channel empowering citizens, civil society groups, and government liaisons to submit official enquiries. Every enquiry is stored on an immutable ledger, assigned a standardized reference number (`ENQ-YYYY-XXXXX`), and triaged by administrators.

---

### 2. Contact Page Architecture
The public contact page features a responsive two-column desktop layout:
- **Left Column (7 Cols)**: Citizen Enquiry Form
  - Full Name (`required`, min 2, max 100)
  - Official Email (`required`, RFC-compliant)
  - Telephone Number (`optional`, international regex validation)
  - Organisation / Institution Name (`optional`)
  - County (`optional`)
  - Enquiry Category (`required`: `GENERAL`, `PARTNERSHIP`, `MEDIA`, `TECHNICAL`, `WHISTLEBLOWING`, `FEEDBACK`)
  - Subject (`required`, min 5, max 200)
  - Message (`required`, min 10, max 5000)
  - Explicit Consent Checkbox (`required`: Kenya Data Protection Act 2019 compliance)
  - Rate Limiting: 5 submissions per minute per IP to prevent spam abuse.
- **Right Column (5 Cols)**: Organisation Information Panel
  - Real-time identity & address retrieved from `/api/organisation/contact`.
  - Official verified social media cards from `/api/organisation/social-media`.
  - Secretariat operating hours and citizen service charter notice.

---

### 3. Database Schema: `contact_enquiries`

| Column | Type | Nullable | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | No | Primary Key |
| `reference_number` | `VARCHAR(30)` | No | Unique tracking code (`ENQ-YYYY-XXXXX`) |
| `full_name` | `VARCHAR(255)` | No | Citizen or contact name |
| `email` | `VARCHAR(255)` | No | Email address |
| `telephone_number` | `VARCHAR(50)` | Yes | Contact telephone line |
| `organisation_name`| `VARCHAR(255)` | Yes | Submitting institution |
| `county` | `VARCHAR(100)` | Yes | County context |
| `category` | `VARCHAR(50)` | No | Functional category |
| `subject` | `VARCHAR(255)` | No | Subject headline |
| `message` | `TEXT` | No | Full message content |
| `consent_given` | `BOOLEAN` | No | Explicit data consent |
| `status` | `ENUM` | No | `NEW`, `READ`, `IN_PROGRESS`, `RESPONDED`, `CLOSED` |
| `internal_notes` | `TEXT` | Yes | Secretariat triage notes |
| `assigned_to` | `BIGINT UNSIGNED` | Yes | Assigned staff user ID |
| `responded_at` | `TIMESTAMP` | Yes | Date/time marked responded |
| `ip_address` | `VARCHAR(45)` | Yes | Citizen submission IP |
| `user_agent` | `TEXT` | Yes | Citizen browser user agent |
| `created_at` / `updated_at` | `TIMESTAMP` | Yes | Audit timestamps |

---

### 4. Admin Enquiry Triage (`/admin/enquiries`)
Administrators can:
1. Search enquiries by citizen name, email, subject, or tracking reference.
2. Filter enquiries by status and category.
3. Open an enquiry detail modal to review full text and submitter details.
4. Transition status (`NEW` -> `READ` -> `IN_PROGRESS` -> `RESPONDED` -> `CLOSED`).
5. Add internal response notes (which records the actor and timestamp into `audit_events`).
6. Safely delete closed or duplicate enquiries.

