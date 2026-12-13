# ROLE & PERMISSION PARITY AUDIT
## Comprehensive RBAC Evaluation: Original Node.js vs. Migrated Laravel

**Document Reference:** `docs/MIGRATION_ROLE_PERMISSION_PARITY.md`  
**Governing Security Standard:** Role-Based Access Control (RBAC), Least Privilege & Tenant Isolation  
**Date of Audit:** 17 November 2026  
**Auditor:** Antigravity Autonomous Agent (Google DeepMind)  
**Status:** Audit Completed

---

### 1. Discovered Role System

Both applications recognize six operational personas:
1. **Public Visitor (Unauthenticated):** General public browsing landing pages, alerts, sources, thematic areas, and public participation opportunities.
2. **Citizen (Authenticated):** Registered Kenyan citizens with verified or unverified status, authorized to file incident reports, sign petitions, submit budget hearing memoranda, and manage notification preferences.
3. **Content Moderator (`Moderator`):** Operational staff responsible for incident report triage, community advisory verification, petition compliance review, and legislative memoranda moderation.
4. **Data Analyst (`Analyst`):** Intelligence specialists with read-only access to anonymized reports, time-series resolution trends, geographic clustering, and data export tools.
5. **County Liaison (`is_county_liaison = true`):** Regional officers scoped strictly to their assigned county jurisdiction (`liaison_county`), empowered to track localized incidents, schedule county budget hearings, and review county petitions.
6. **Lead Administrator (`Admin`):** Platform owners with full CRUD on users, roles, thematic areas, programmes, security policies, API keys, webhooks, and the cryptographic audit ledger.

---

### 2. Role Capabilities & Parity Matrix

| Role | Original Capabilities (`civic-watch-ai`) | Migrated Capabilities (`open-civic-ai-lab-laravel`) | Missing Permissions | Excess Permissions | Parity Result |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Public Visitor** | - View landing page, principles, roadmap<br>- View published civic alerts & sources<br>- View public petitions & signers<br>- View scheduled budget hearings<br>- Submit contact form & subscribe to newsletter<br>- View Article 4 thematic areas | - View landing page, principles, roadmap<br>- View published civic alerts & sources<br>- View petitions & hearings<br>- Submit contact form & subscribe<br>- View thematic areas & programmes | - Cannot navigate to Participate from Navbar (broken discoverability) | *None* | **PARTIAL** (Navigation blocked) |
| **Citizen** | - All Public Visitor rights<br>- Submit incident reports with GPS & attachments<br>- View personal report tracking dossier<br>- AI claim fact-checking (`/verify`)<br>- Create online petitions with statutory fields<br>- Sign verified petitions & withdraw signature<br>- Submit legislative feedback memoranda<br>- Configure notification & alert preferences | - All Public Visitor rights<br>- Submit incident reports<br>- View personal reports list<br>- Basic AI claim check<br>- Basic petition view & signing<br>- Basic feedback submission | - Create new petition from UI<br>- Withdraw petition signature<br>- Select legislative stance<br>- Configure granular alert subscriptions | *None* | **PARTIAL / REGRESSION** (UI stubs block actions) |
| **Moderator** | - All Citizen rights<br>- Access `/moderator/*` workspace<br>- Moderate incident queue & update status<br>- Review & publish community advisories<br>- Review sensitive cases (whistleblower redaction)<br>- Review & approve citizen petitions<br>- Moderate legislative feedback memoranda | - Access `/moderator/*` workspace<br>- View basic queue & dashboard<br>- Update incident status via API | - `/moderator/sensitive-cases` endpoint & UI<br>- `/moderator/petitions` endpoint & UI<br>- `/moderator/legislative` endpoint & UI | *None* | **BROKEN / STUBBED** |
| **Analyst** | - Access `/analyst/*` workspace<br>- Executive dashboard & resolution KPIs<br>- Geographic heatmap & clustering<br>- Time-series trend analytics<br>- Anonymized report dataset export (CSV/JSON) | - Access `/analyst/*` workspace<br>- View summary dashboard & reports | - `/analyst/insights` endpoint & UI<br>- `/analyst/trends` endpoint & UI<br>- `/analyst/geographic` endpoint & UI<br>- `/analyst/exports` endpoint & UI | *None* | **BROKEN / STUBBED** |
| **County Liaison** | - Strictly scoped to `liaison_county`<br>- Access `/county-liaison/*` workspace<br>- View county-scoped incident reports<br>- Schedule county budget hearings<br>- Review county-targeted citizen petitions<br>- Track county operational activity audit trail | - Access `/county-liaison/*` workspace<br>- View county reports via merged query | - `/county-liaison/hearings` endpoint & UI<br>- `/county-liaison/petitions` endpoint & UI<br>- `/county-liaison/activities` endpoint & UI<br>- Schedule hearing modal | *None* | **BROKEN / STUBBED** |
| **Lead Admin** | - Unrestricted administrative governance<br>- User lifecycle (suspend, reactivate, invite)<br>- Role promotion & demotion<br>- Verification & trust layer provenance<br>- Category schema management<br>- API keys & outgoing webhooks<br>- Global security policies<br>- SHA-256 chained audit ledger & export<br>- Article 4 Thematic Areas & Programmes CRUD<br>- Contact details & subscriber management | - Unrestricted backend API CRUD<br>- Article 4 Thematic Areas & Programmes UI<br>- Organisation Settings & Contact UI<br>- Social Media & Subscribers UI | - Admin Users UI (stubbed to 42 lines)<br>- Admin Governance UI (stubbed to 15 lines)<br>- Admin Participation UI (stubbed to 15 lines)<br>- Admin Security Monitoring UI (stubbed to 15 lines)<br>- Admin Alerts UI (stubbed to 32 lines)<br>- Admin Audit Verifier UI (stubbed to 41 lines) | *None* | **PARTIAL** (Backend APIs present; UI stubbed) |

---

### 3. Backend Authorization & Tenant Isolation Analysis

1. **Middleware Architecture:**
   - Original: Express middleware `requireAuth`, `requireRole(['Admin', ...])`, `requireCountyScope`.
   - Migrated: Laravel Sanctum `auth:sanctum`, custom middleware `EnsureRole` (`role:Admin,Moderator`).
   - *Parity Status:* **COMPLETE & ROBUST.** Non-authorized requests correctly return `401 Unauthorized` or `403 Forbidden`.
2. **Citizen Tenant Isolation:**
   - In `ReportController.php`, queries enforce `$request->user()->id === $report->user_id` unless the user is administrative staff. Prevents Insecure Direct Object References (IDOR).
3. **County Jurisdiction Isolation:**
   - In `CountyLiaisonController.php`, queries strictly filter by `$request->user()->liaison_county`.
4. **Whistleblower Privacy Safeguards:**
   - The original application masked citizen names (`J*** D***`) and redacted telephone/email details on public dossiers. In the migrated backend, `toSafeArray()` correctly suppresses sensitive credentials.

