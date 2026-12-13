# PRIORITISED MIGRATION RESTORATION PLAN
## Structured Remediation Roadmap to Achieve 100% Feature Parity

**Document Reference:** `docs/MIGRATION_RESTORATION_PLAN.md`  
**Date:** 17 November 2026  
**Auditor:** Antigravity Autonomous Agent (Google DeepMind)  
**Status:** Actionable Plan Ready for Review & Approval

---

### 1. Executive Strategy

Rather than inventing new patterns or leaving skeleton stubs, this restoration plan **systematically ports the original, fully tested React JSX and Express logic into TypeScript and Laravel**, preserving exact database structures, API routes, security boundaries, and user workflows.

The restoration is sequenced into four priority tiers:
1. **Tier 1 (CRITICAL):** Route & Endpoint Connectivity, API URL Bug Fixes, Missing Backend Methods.
2. **Tier 2 (HIGH):** Core Public Participation System, Navigation Integration, Database Seeding.
3. **Tier 3 (MEDIUM):** Full Administrative Workspaces & Role-Based Sub-Portals (Moderator, Analyst, Liaison).
4. **Tier 4 (LOW):** Polish, Visual Alignment, Automated Feature Test Expansion.

---

### 2. Tier 1: Critical Connectivity & Backend Restorations

#### Item 1.1: Fix Budget Hearings API URL Mismatch
- **Original Behavior:** Frontend calls `GET /api/participation/hearings`.
- **Current Migrated Behavior:** Frontend calls `GET /api/participation/budget-hearings`, triggering HTTP 404.
- **Required Frontend Changes:** Update [frontend/src/services/api.ts](file:///home/alpha/Projects/open-civic-ai-lab-laravel/frontend/src/services/api.ts#L248) `getBudgetHearings()` to request `/participation/hearings`.
- **Required Backend Changes:** None (backend route `/participation/hearings` is already implemented).
- **Required Database Changes:** None.
- **Required Permissions:** Public / Citizen.
- **Required Tests:** Smoke test verifying `getBudgetHearings()` returns HTTP 200 with JSON payload.

---

#### Item 1.2: Implement Missing Specialized Workspace Routes in Laravel
- **Original Behavior:**
  - `GET /api/county-liaison/hearings` returns county-scoped budget hearings.
  - `GET /api/county-liaison/petitions` returns county-scoped petitions.
  - `GET /api/county-liaison/activities` returns audit logs for county liaison actions.
  - `GET /api/moderator/sensitive-cases` returns whistleblower cases requiring redaction.
  - `GET /api/moderator/petitions` returns pending petitions for review.
  - `GET /api/moderator/legislative` returns pending legislative feedback memoranda.
  - `GET /api/analyst/insights`, `trends`, `geographic`, `POST /api/analyst/exports`.
- **Current Migrated Behavior:** Endpoints are absent from `backend/routes/api.php` and their controllers return 404 or are missing methods.
- **Required Backend Changes:**
  - Add missing methods to `CountyLiaisonController.php`, `ModeratorController.php`, and `AnalystController.php`.
  - Register route definitions in [backend/routes/api.php](file:///home/alpha/Projects/open-civic-ai-lab-laravel/backend/routes/api.php).
- **Required Frontend Changes:** Update `frontend/src/services/api.ts` to expose these endpoints.
- **Required Permissions:** Scoped strictly by role: `role:CountyLiaison`, `role:Moderator`, `role:Analyst`.
- **Required Tests:** Feature tests verifying 403 access barriers and successful data retrieval when authenticated.

---

### 3. Tier 2: High Priority — Public Participation & Navigation Restoration

#### Item 2.1: Restore Public Participation Navigation in Main Header & App Routes
- **Original Behavior:**
  - `Navbar` contains direct link to `Participate` (`/participate/petitions`).
  - `App` routes `/participate/petitions`, `/participate/hearings`, `/participate/legislative`.
- **Current Migrated Behavior:** Link omitted from `Navbar.tsx`; routes registered as `/petitions`, `/hearings`, `/legislative`.
- **Required Frontend Changes:**
  - Add `<Link to="/participate/petitions">Participate</Link>` to [frontend/src/components/Navbar.tsx](file:///home/alpha/Projects/open-civic-ai-lab-laravel/frontend/src/components/Navbar.tsx) in desktop and mobile menus.
  - In [frontend/src/App.tsx](file:///home/alpha/Projects/open-civic-ai-lab-laravel/frontend/src/App.tsx), register `/participate/petitions`, `/participate/petitions/:id`, `/participate/hearings`, `/participate/legislative`, along with redirects for backward compatibility.
- **Required Documentation:** Update [docs/MIGRATION_PROGRESS.md](file:///home/alpha/Projects/open-civic-ai-lab-laravel/docs/MIGRATION_PROGRESS.md).

---

#### Item 2.2: Restore Full Petitions Directory Page (`PetitionsPage.tsx`)
- **Original Behavior:** 632-line rich component featuring:
  - 47 Kenya counties filter dropdown.
  - 8 category filter buttons.
  - Status tabs (`ALL`, `PUBLISHED`, `QUORUM_REACHED`, `CLOSED`).
  - KPI summary metrics (Active Petitions, Quorum Reached, Total Signatures).
  - Search bar with live debounced filtering.
  - "Start Petition" modal with full form validation (target authority, requested action, closing date).
- **Current Migrated Behavior:** 90-line static card list without filters, creation modal, or status tabs.
- **Required Frontend Changes:** Port full 632-line logic from `/home/alpha/projects/civic-watch-ai/frontend/src/pages/PetitionsPage.jsx` into TypeScript at [frontend/src/pages/PetitionsPage.tsx](file:///home/alpha/Projects/open-civic-ai-lab-laravel/frontend/src/pages/PetitionsPage.tsx).

---

#### Item 2.3: Restore Full Petition Dossier & Signing Page (`PetitionDetailPage.tsx`)
- **Original Behavior:** 578-line rich component featuring:
  - Real-time quorum requirement progress bar with percentage.
  - Interactive "Sign Petition" modal collecting citizen support comment and verifying county residency.
  - Statutory "Withdraw Signature" action under Article 119 rights.
  - 3-tab layout: Overview & Requested Actions, Verified Signers list, and Immutable Petition Audit Trail.
- **Current Migrated Behavior:** 122-line basic display lacking signing modal, withdrawal flow, and audit history.
- **Required Frontend Changes:** Port full 578-line logic from `/home/alpha/projects/civic-watch-ai/frontend/src/pages/PetitionDetailPage.jsx` into TypeScript at [frontend/src/pages/PetitionDetailPage.tsx](file:///home/alpha/Projects/open-civic-ai-lab-laravel/frontend/src/pages/PetitionDetailPage.tsx).

---

#### Item 2.4: Restore Full County Budget Hearings Page (`BudgetHearingsPage.tsx`)
- **Original Behavior:** 691-line rich component featuring:
  - 47 Kenya counties filter dropdown and fiscal year sorting.
  - County Liaison & Admin "Schedule Budget Hearing" modal with venue, virtual participation links, and submission guidelines.
  - Hearing cancellation modal requiring formal justification.
  - Calendar view and downloadable participation notices.
- **Current Migrated Behavior:** 73-line basic cards with broken API URL.
- **Required Frontend Changes:** Port full 691-line logic from `/home/alpha/projects/civic-watch-ai/frontend/src/pages/BudgetHearingsPage.jsx` into TypeScript at [frontend/src/pages/BudgetHearingsPage.tsx](file:///home/alpha/Projects/open-civic-ai-lab-laravel/frontend/src/pages/BudgetHearingsPage.tsx).

---

#### Item 2.5: Restore Full Citizen Legislative Feedback Page (`LegislativeFeedbackPage.tsx`)
- **Original Behavior:** 550-line rich component featuring:
  - Active National Bills and County Assembly Policies.
  - Public Memorandum submission modal supporting 4 distinct stances (`SUPPORT`, `OPPOSE`, `NEUTRAL`, `PROPOSAL`).
  - Expandable memorandum feed with citizen privacy masking.
- **Current Migrated Behavior:** 63-line basic cards.
- **Required Frontend Changes:** Port full 550-line logic from `/home/alpha/projects/civic-watch-ai/frontend/src/pages/LegislativeFeedbackPage.jsx` into TypeScript at [frontend/src/pages/LegislativeFeedbackPage.tsx](file:///home/alpha/Projects/open-civic-ai-lab-laravel/frontend/src/pages/LegislativeFeedbackPage.tsx).

---

#### Item 2.6: Seed Baseline Public Participation Records & Civic Alerts
- **Original Behavior:** Database has initial baseline operational petitions, hearings, bills, and alerts.
- **Current Migrated Behavior:** Tables contain 0 rows, showing empty states everywhere.
- **Required Backend Changes:**
  - Create `backend/database/seeders/ParticipationSeeder.php` porting baseline records from `019_create_civic_participation_and_petitions.sql`.
  - Create `backend/database/seeders/CivicAlertSeeder.php` porting baseline records from `014_create_civic_alerts_and_advisories.sql`.
  - Call both from [backend/database/seeders/DatabaseSeeder.php](file:///home/alpha/Projects/open-civic-ai-lab-laravel/backend/database/seeders/DatabaseSeeder.php).
- **Execution:** Run `php artisan db:seed`.

---

### 4. Tier 3: Medium Priority — Administrative Workspaces & Persona Portals

#### Item 3.1: Restore Full Admin Participation Page (`AdminParticipationPage.tsx`)
- **Original Behavior:** 718-line 4-tab administrative management desk (Petitions Moderation, Budget Hearings Oversight, Legislative Bills & Memoranda Moderation, Participation Audit Ledger).
- **Current Migrated Behavior:** 15-line dummy stub.
- **Required Frontend Changes:** Port full 718-line logic from `/home/alpha/projects/civic-watch-ai/frontend/src/pages/admin/AdminParticipationPage.jsx` into [frontend/src/pages/admin/AdminParticipationPage.tsx](file:///home/alpha/Projects/open-civic-ai-lab-laravel/frontend/src/pages/admin/AdminParticipationPage.tsx).

---

#### Item 3.2: Restore Full Admin Governance Page (`AdminGovernancePage.tsx`)
- **Original Behavior:** 1,254-line 4-tab administrative center (Category Schemas, API Keys & Secret Rotation, Webhook SSRF Testing & History, Dynamic Security Policies).
- **Current Migrated Behavior:** 15-line dummy stub.
- **Required Frontend Changes:** Port full 1,254-line logic from `/home/alpha/projects/civic-watch-ai/frontend/src/pages/admin/AdminGovernancePage.jsx` into [frontend/src/pages/admin/AdminGovernancePage.tsx](file:///home/alpha/Projects/open-civic-ai-lab-laravel/frontend/src/pages/admin/AdminGovernancePage.tsx).

---

#### Item 3.3: Restore Full Admin Users Management (`AdminUsersPage.tsx`)
- **Original Behavior:** 1,418-line user lifecycle desk (Suspension, Reactivation, Staff Invitations, Identity Verification, County Liaison Assignments, User Audit Logs).
- **Current Migrated Behavior:** 42-line dummy stub.
- **Required Frontend Changes:** Port full 1,418-line logic from `/home/alpha/projects/civic-watch-ai/frontend/src/pages/admin/AdminUsersPage.jsx` into [frontend/src/pages/admin/AdminUsersPage.tsx](file:///home/alpha/Projects/open-civic-ai-lab-laravel/frontend/src/pages/admin/AdminUsersPage.tsx).

---

#### Item 3.4: Restore Full Admin Audit Ledger & Integrity Verifier (`AdminAuditPage.tsx`)
- **Original Behavior:** 756-line cryptographic ledger inspector with live "Verify Chain Integrity" block traversal and compliance export.
- **Current Migrated Behavior:** 41-line dummy stub.
- **Required Frontend Changes:** Port full 756-line logic from `/home/alpha/projects/civic-watch-ai/frontend/src/pages/admin/AdminAuditPage.jsx` into [frontend/src/pages/admin/AdminAuditPage.tsx](file:///home/alpha/Projects/open-civic-ai-lab-laravel/frontend/src/pages/admin/AdminAuditPage.tsx).

---

#### Item 3.5: Restore Full County Liaison, Moderator, and Analyst Workspace Pages
- **Original Behavior:** Dedicated workspaces with real-time queues, geographic heatmaps, and local action desks.
- **Current Migrated Behavior:** 14-to-15 line dummy stubs.
- **Required Frontend Changes:** Port:
  - `CountyLiaisonHearingsPage.tsx`, `CountyLiaisonPetitionsPage.tsx`, `CountyLiaisonActivitiesPage.tsx`
  - `ModeratorPetitionsPage.tsx`, `ModeratorLegislativePage.tsx`, `ModeratorSensitiveCasesPage.tsx`, `ModeratorQueuePage.tsx`
  - `AnalystInsightsPage.tsx`, `AnalystTrendsPage.tsx`, `AnalystGeographicPage.tsx`, `AnalystExportsPage.tsx`

---

### 5. Tier 4: Low Priority — Testing Suite Expansion & Documentation

#### Item 4.1: Expand Automated Feature Test Suite
- Port original 74 M15 tests into `backend/tests/Feature/CivicParticipationTest.php`.
- Port original 61 M16 tests into `backend/tests/Feature/AuditLedgerAndGovernanceTest.php`.
- Verify 100% pass rate via `php artisan test`.

#### Item 4.2: Update Project Documentation
- Update `docs/MIGRATION_PROGRESS.md` to reflect full feature-parity sign-off across all milestones.
- Update `README.md` with restored route directory.

