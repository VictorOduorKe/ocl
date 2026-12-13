# COMPREHENSIVE INVENTORY OF MISSING & INCOMPLETE FEATURES
## Detailed Gap Analysis Across All Personas & Functional Modules

**Document Reference:** `docs/MIGRATION_MISSING_FEATURES.md`  
**Date of Audit:** 17 November 2026  
**Auditor:** Antigravity Autonomous Agent (Google DeepMind)  
**Status:** Complete Inventory

---

### 1. Overview of Deficit Categories

During the migration from Express.js / React JSX to Laravel 11 / React TypeScript, features fell into four distinct deficit classifications:

1. **Stubbed Components (The 15-to-40 Line Skeleton Pattern):**
   Components that were ported in name, but their entire multi-tab interactive logic, modal forms, filtering, and data tables were replaced with dummy text blocks.
2. **Disconnected Endpoints & Route Mismatches:**
   Features where the backend or frontend was partially written, but URL mismatches (e.g. `/participation/budget-hearings` vs `/participation/hearings`) cause HTTP 404 failures.
3. **Missing Specialized Workspace Routes:**
   Persona-specific endpoints for County Liaisons, Moderators, and Analysts that exist in the original controllers were omitted from `backend/routes/api.php` and controller actions.
4. **Unseeded Baseline Data:**
   Tables that exist in the schema but contain 0 rows due to missing seeders, creating empty state deserts across citizen interfaces.

---

### 2. Deficits by Functional Module

#### 2.1 Civic Participation & Petitions (Milestone 15)
- **Petitions Directory (`PetitionsPage.tsx`):**
  - *Missing:* 47-county filter dropdown.
  - *Missing:* 8 category filters.
  - *Missing:* Status tabs (`ALL`, `PUBLISHED`, `QUORUM_REACHED`, `CLOSED`).
  - *Missing:* "Create Petition" modal with statutory validation fields (target authority, requested action, purpose, closing date).
  - *Missing:* KPI metric counter cards (Active Petitions, Quorum Reached, Signatures).
- **Petition Dossier & Signing (`PetitionDetailPage.tsx`):**
  - *Missing:* Signature submission modal with citizen rationale comment.
  - *Missing:* Signature withdrawal flow (`DELETE /participation/petitions/:id/sign`).
  - *Missing:* Signatures tab displaying verified vs. unverified signer badges.
  - *Missing:* Immutable petition audit history tab.
- **County Budget Hearings (`BudgetHearingsPage.tsx`):**
  - *Missing:* County Liaison "Schedule Hearing" modal with venue and virtual link inputs.
  - *Missing:* 47-county filter and fiscal year sorting.
  - *Broken:* Frontend calls `/participation/budget-hearings` instead of `/participation/hearings` $\to$ 404 error.
  - *Missing:* Hearing cancellation flow with mandatory cancellation reason.
- **Citizen Legislative Feedback (`LegislativeFeedbackPage.tsx`):**
  - *Missing:* Stance selection taxonomy (`SUPPORT`, `OPPOSE`, `NEUTRAL`, `PROPOSAL`).
  - *Missing:* Memorandum submission modal.
  - *Missing:* Expandable bill discussion threads with citizen privacy masking.
- **Admin Participation Management (`AdminParticipationPage.tsx`):**
  - *Missing:* Entire 4-tab administrative management desk (stubbed from 718 lines to 15 lines).
  - *Missing:* Petition moderation queue (Approve & Publish / Reject with mandatory reason).
  - *Missing:* Legislative feedback moderation queue.
  - *Missing:* Budget hearing management and liaison oversight.

---

#### 2.2 Administrative Governance & Settings (Milestones 14 & 16)
- **Admin Governance Hub (`AdminGovernancePage.tsx`):**
  - *Missing:* 4-tab administrative governance center (stubbed from 1,254 lines to 15 lines).
  - *Missing:* Category Schema Registry (lifecycle transitions: `ACTIVE`, `ARCHIVED`, module scoping).
  - *Missing:* Machine-to-machine API Key provisioning, prefix tracking (`cwk_live_`), SHA-512 hashing, rotation, and revocation.
  - *Missing:* Outbound Webhook dispatch configuration with SSRF loopback filtering, test ping trigger, and delivery history logs.
  - *Missing:* Platform Security Policy parameter sliders with min/max validation (`session_timeout_minutes`, `rate_limit_login`, `max_attachment_size_mb`).
- **Admin User Lifecycle & Identity Desk (`AdminUsersPage.tsx`):**
  - *Missing:* Complete user management workspace (stubbed from 1,418 lines to 42 lines).
  - *Missing:* User suspension & reactivation modal with mandatory administrative reason.
  - *Missing:* Staff invitation modal with cryptographically randomized tokens.
  - *Missing:* Citizen National Identity document verification desk (`VERIFIED`, `REJECTED`).
  - *Missing:* County Liaison jurisdiction assignment interface.
  - *Missing:* User action audit log inspector.
- **Admin Audit Trail & Cryptographic Verifier (`AdminAuditPage.tsx`):**
  - *Missing:* Cryptographic SHA-256 block ledger inspector (stubbed from 756 lines to 41 lines).
  - *Missing:* One-click "Verify Chain Integrity" button and live block traversal verification modal.
  - *Missing:* Multi-module audit filter (Auth, Incident, Participation, Governance, Security).
  - *Missing:* Compliance export modal generating verified CSV/JSON reports.
- **Admin Security Intrusion Monitoring (`AdminSecurityMonitoringPage.tsx`):**
  - *Missing:* Threat telemetry dashboard (stubbed from 471 lines to 15 lines).
  - *Missing:* Heuristic threat triage lifecycle (`DETECTED` $\to$ `REVIEWING` $\to$ `CONFIRMED` / `DISMISSED` / `RESOLVED`).
  - *Missing:* Intrusion event KPI metric cards.
- **Admin Civic Alerts Workspace (`AdminAlertsPage.tsx`):**
  - *Missing:* Multi-tab alert manager (stubbed from 1,079 lines to 32 lines).
  - *Missing:* Create Alert modal with affected counties selection and emergency severity levels.
  - *Missing:* Community advisory verification queue (verifying citizen-submitted outage advisories).
  - *Missing:* Alert verification and publication gates.
- **Admin Verification & Provenance Desk (`AdminVerificationPage.tsx`):**
  - *Missing:* Trust entity dossier manager (stubbed from 679 lines to 15 lines).
  - *Missing:* Entity verification queue and provenance attribution modal.

---

#### 2.3 Standalone Role Workspaces
- **County Liaison Workspace (`/county-liaison/*`):**
  - *Missing Backend Endpoints:*
    - `GET /api/county-liaison/hearings`
    - `GET /api/county-liaison/petitions`
    - `GET /api/county-liaison/activities`
  - *Missing Frontend Pages:*
    - `CountyLiaisonHearingsPage.tsx`: Stubbed from 88 lines to 14 lines.
    - `CountyLiaisonPetitionsPage.tsx`: Stubbed from 84 lines to 14 lines.
    - `CountyLiaisonActivitiesPage.tsx`: Stubbed from 84 lines to 14 lines.
- **Content Moderator Workspace (`/moderator/*`):**
  - *Missing Backend Endpoints:*
    - `GET /api/moderator/sensitive-cases`
    - `GET /api/moderator/petitions`
    - `GET /api/moderator/legislative`
  - *Missing Frontend Pages:*
    - `ModeratorQueuePage.tsx`: Stubbed from 115 lines to 15 lines.
    - `ModeratorPetitionsPage.tsx`: Stubbed from 93 lines to 15 lines.
    - `ModeratorLegislativePage.tsx`: Stubbed from 90 lines to 15 lines.
    - `ModeratorSensitiveCasesPage.tsx`: Stubbed from 100 lines to 15 lines (lost whistleblower redaction tools).
- **Public Data Analyst Workspace (`/analyst/*`):**
  - *Missing Backend Endpoints:*
    - `GET /api/analyst/insights`
    - `GET /api/analyst/trends`
    - `GET /api/analyst/geographic`
    - `POST /api/analyst/exports`
  - *Missing Frontend Pages:*
    - `AnalystInsightsPage.tsx`: Stubbed from 86 lines to 14 lines.
    - `AnalystTrendsPage.tsx`: Stubbed from 79 lines to 14 lines.
    - `AnalystGeographicPage.tsx`: Stubbed from 88 lines to 14 lines.
    - `AnalystExportsPage.tsx`: Stubbed from 156 lines to 14 lines.

---

#### 2.4 Citizen Workspace & Public Feeds
- **Milestone Roadmap & Gates (`RoadmapPage.tsx`):**
  - *Missing:* Staged milestone approval gates (stubbed from 906 lines to 76 lines).
  - *Missing:* Human project owner sign-off modal and regression reporting interface.
- **Public Civic Insights (`InsightsPage.tsx`):**
  - *Missing:* Aggregated county resolution rate graphs (stubbed from 462 lines to 42 lines).
  - *Missing:* Public service breakdown charts.
- **Citizen Report Dossier (`ReportDetailPage.tsx`):**
  - *Missing:* Multi-file attachment preview and download links.
  - *Missing:* Chronological status history progression bar.
- **Citizen Notification Preferences (`NotificationSettingsPage.tsx`):**
  - *Missing:* Granular notification category toggles (stubbed from 546 lines to 31 lines).
  - *Missing:* County-scoped civic alert subscription preferences.
  - *Missing:* Digest frequency simulation selector.

---

### 3. Summary of Code Volume Discrepancy

```
Original Frontend Pages Total Lines:   ~18,400 lines (53 files)
Migrated Frontend Pages Total Lines:   ~ 5,200 lines (59 files, including new Article 4 & Contact modules)
Net Frontend Implementation Deficit:   ~13,200 lines of production React logic stubbed or omitted
```

