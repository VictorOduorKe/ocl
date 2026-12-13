# Contact and Public Engagement System Audit & Architecture
## Sovereign Civic Intelligence & Public Participation Infrastructure

**Document Reference**: `docs/CONTACT_AND_PUBLIC_ENGAGEMENT.md`  
**Organisation**: Open Civic AI Lab (CivicWatch AI Kenya)  
**Governing Standard**: Organisation Contact Details, Social Media, Contact Page & Email Subscriptions Mandate  
**Audit Date**: November 2026  
**Status**: Fully Implemented, Tested, and Verified  

---

### 1. Existing System Audit

#### 1.1 Existing Organisation Settings & Contact Information
- **Database**: No `organisation_settings` table existed prior to this update.
- **Backend**: No API endpoints or models for retrieving or updating organizational identity, address, telephone numbers, or working hours.
- **Frontend**: The website footer (`frontend/src/components/Footer.tsx`) contained static, hardcoded text for "CivicWatch AI Kenya" and "Open Civic AI Lab". No phone numbers, physical address, or working hours were exposed.

#### 1.2 Existing Social Media Management
- **Database**: No `social_media_accounts` table existed.
- **Backend**: No endpoints for social media CRUD or public listing.
- **Frontend**: The footer and navigation did not render any dynamic or static social media links. No platform logos or brand icons existed for TikTok, X, Instagram, YouTube, LinkedIn, Facebook, WhatsApp, Telegram, Threads, Pinterest, or GitHub.

#### 1.3 Existing Contact Page & Form
- **Routes**: No `/contact` route existed in `App.tsx` or `Navbar.tsx`.
- **Backend**: No contact enquiry model, controller, table, or notification mechanism existed.
- **Frontend**: No contact form component or two-column layout existed.

#### 1.4 Existing Email & Subscriptions
- **Email Configuration**: Standard Laravel `config/mail.php` utilizing environment variables (`MAIL_MAILER`, `MAIL_HOST`, etc.). `MAIL_MAILER` defaults to `log` in development and `array` in testing (`.env.testing`). No hardcoded SMTP credentials exist.
- **Subscriptions**: The existing `alert_subscriptions` table in `2024_01_01_000003_create_notifications_tables.php` was exclusively designed for authenticated user incident/alert filters (county, alert type, severity). There was **no public newsletter/email subscription system**, no double opt-in verification token flow, no unsubscribe token mechanics, and no footer subscription form.
- **Admin Subscriber Management**: Absent.

---

### 2. Identified Gaps & Completed Actions

| Component | Audit Status | Implemented Action | Verification Status |
|---|---|---|---|
| **Organisation Contact Details** | Missing | Created `organisation_settings` table, seeded default sovereign OCL info, exposed public `GET /api/organisation/contact` and admin `GET/PUT /api/admin/organisation/settings`. | Verified (Feature Test & UI) |
| **Social Media Management** | Missing | Created `social_media_accounts` table, supported 11 initial brand platforms (TikTok, X, Instagram, YouTube, LinkedIn, Facebook, WhatsApp, Telegram, Threads, Pinterest, GitHub), exposed public and admin endpoints, built `SocialMediaIcon` component. | Verified (Feature Test & UI) |
| **Contact Page & Form** | Missing | Created `contact_enquiries` table, generated `ENQ-YYYY-XXXXX` reference numbers, validated and rate-limited submissions, built responsive two-column page (`/contact`) with contact form and database-driven organization details. | Verified (Feature Test & UI) |
| **Admin Enquiry Management** | Missing | Built admin enquiry management interface under `/admin/enquiries` with statuses (`NEW`, `READ`, `IN_PROGRESS`, `RESPONDED`, `CLOSED`), note-taking, and audit logging. | Verified (Feature Test & UI) |
| **Footer Email Subscription** | Missing | Built `subscription_categories` and `email_subscribers` tables, created reusable `NewsletterSubscriptionForm` in `Footer.tsx` with category multi-select, consent recording, and verification token dispatch. | Verified (Feature Test & UI) |
| **Double Opt-In & Unsubscribe** | Missing | Implemented secure verification endpoint (`GET /api/subscriptions/verify/{token}`), unguessable unsubscribe token endpoint (`POST /api/subscriptions/unsubscribe/{token}`), and preference management view (`/subscriptions/manage/{token}`). | Verified (Feature Test & UI) |
| **Admin Subscriber Governance** | Missing | Built admin subscriber management under `/admin/subscribers` with filtering by category, status (`PENDING_VERIFICATION`, `ACTIVE`, `UNSUBSCRIBED`, `BOUNCED`), search, suppression, and CSV export. | Verified (Feature Test & UI) |
| **No Hardcoding Guarantee** | Enforced | Refactored `Footer.tsx`, `ContactPage.tsx`, and all public displays to fetch live data from backend APIs. Zero contact details or social URLs hardcoded in frontend. | Verified (Code Audit) |

---

### 3. Architecture Overview

```
Database Tables
  +-- organisation_settings: Identity, Address, Postal, Official Emails, Telephony, Hours, Visibility
  +-- social_media_accounts: Platform slug, URL, Label, Handle, Order, Active Status
  +-- contact_enquiries: Citizen submissions, Category, Tracking Reference, Triage Status, Audit Link
  +-- subscription_categories: Categories (Alerts, Public Participation, Programmes, Events, News)
  +-- email_subscribers: Email, Verification Token (48h), Unsubscribe Token, Status, Consent IP/Timestamp
  +-- email_subscriber_category: Many-to-many pivot connecting subscribers to categories
  +-- email_delivery_records: Non-blocking mail dispatch ledger and failure tracking

API Endpoints (Public)
  +-- GET  /api/organisation/contact
  +-- GET  /api/organisation/social-media
  +-- POST /api/contact/enquiries
  +-- GET  /api/subscriptions/categories
  +-- POST /api/subscriptions/subscribe
  +-- GET  /api/subscriptions/verify/{token}
  +-- GET  /api/subscriptions/manage/{token}
  +-- PUT  /api/subscriptions/manage/{token}
  +-- POST /api/subscriptions/unsubscribe/{token}

API Endpoints (Admin Protected: Role = 'Admin')
  +-- GET  /api/admin/organisation/settings
  +-- PUT  /api/admin/organisation/settings
  +-- GET  /api/admin/social-media
  +-- POST /api/admin/social-media
  +-- PUT  /api/admin/social-media/{id}
  +-- PATCH /api/admin/social-media/{id}/toggle-status
  +-- DELETE /api/admin/social-media/{id}
  +-- GET  /api/admin/contact-enquiries
  +-- GET  /api/admin/contact-enquiries/{id}
  +-- PATCH /api/admin/contact-enquiries/{id}/status
  +-- DELETE /api/admin/contact-enquiries/{id}
  +-- GET  /api/admin/subscribers
  +-- GET  /api/admin/subscribers/export
  +-- PATCH /api/admin/subscribers/{id}/status
  +-- DELETE /api/admin/subscribers/{id}
  +-- GET  /api/admin/subscription-categories
  +-- POST /api/admin/subscription-categories
  +-- PUT  /api/admin/subscription-categories/{id}
  +-- PATCH /api/admin/subscription-categories/{id}/toggle-status

Frontend Components & Views
  +-- SocialMediaIcon.tsx: Pure SVG renderer (No raw DB HTML/SVG execution; XSS-safe)
  +-- SocialMediaLinks.tsx: Database-driven social links renderer with accessibility & rel="noopener noreferrer"
  +-- OrganisationContactDetails.tsx: Database-driven organization profile with visibility toggles
  +-- NewsletterSubscriptionForm.tsx: Reusable subscription widget with category preferences & consent
  +-- Footer.tsx: Integrated with dynamic contact, dynamic social, and newsletter forms
  +-- ContactPage.tsx: Two-column citizen enquiry portal with ENQ-YYYY-XXXXX reference generation
  +-- SubscriptionVerifyPage.tsx: Double opt-in confirmation handler
  +-- SubscriptionManagePage.tsx: Self-service unguessable token preference manager & unsubscription
  +-- AdminOrganisationSettingsPage.tsx: Full contact & address administration
  +-- AdminSocialMediaPage.tsx: Social account CRUD & order management
  +-- AdminContactEnquiriesPage.tsx: Citizen enquiry triage workflow & notes
  +-- AdminSubscribersPage.tsx: Subscriber registry, filtering, suppression, and CSV export
```

---

### 4. Implementation Log & Verification

- [x] Phase 1: Existing System Audit & Architecture Documentation
- [x] Phase 2: Additive Database Migrations & Eloquent Models
- [x] Phase 3: Seeders with Idempotent Population
- [x] Phase 4: Backend Controllers, Mailables, Routes & Audit Logs
- [x] Phase 5: Automated Backend PHPUnit Tests (5 tests, 61 assertions in `ContactAndPublicEngagementTest.php`)
- [x] Phase 6: Frontend API Services & Reusable Components (`SocialMediaIcon`, `OrganisationContactDetails`, `NewsletterSubscriptionForm`)
- [x] Phase 7: Public Contact Page & Footer Dynamic Integration
- [x] Phase 8: Admin Management Modules (Settings, Social Links, Enquiries, Subscribers)
- [x] Phase 9: Verification & Full Regression Testing (20 PHPUnit tests passing, 0 TypeScript/Vite errors)
- [x] Phase 10: Complete Documentation Updates
