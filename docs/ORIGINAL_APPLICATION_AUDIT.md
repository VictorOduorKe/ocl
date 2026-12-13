# Original Application Audit: Open Civic AI Lab (CivicWatch AI Kenya)

## 1. Executive Summary

This document presents a comprehensive technical audit of the original Open Civic AI Lab application (located at `/home/alpha/projects/civic-watch-ai`). The application is a production-grade, AI-powered civic engagement, incident reporting, public accountability, and transparency platform designed for Kenya's national and county jurisdictions.

The original application has evolved through 16 foundational milestones, including:
- Milestone 0: Architecture baseline & health monitoring
- Milestone 1: Public landing & civic presentation
- Milestone 2: Hardened identity & authentication
- Milestone 3: Citizen workspace & dashboard
- Milestone 4: Incident reporting intake engine
- Milestone 5: Citizen report tracking & dossiers
- Milestone 6: OCL administrative dashboard & analytics
- Milestone 7: Operational incident management workspace
- Milestone 8: In-app notification infrastructure
- Milestone 9: Gemini-powered AI information verification engine
- Milestone 10: Security audit, CSRF, and RBAC hardening
- Milestone 11: Civic alerts, advisories, and utility outage tracking
- Milestone 12: Civic intelligence & analytics aggregation engine
- Milestone 13: Notification subscriptions & digest simulation
- Milestone 14: Verification, trust layer & administrative user/role governance
- Milestone 15: Civic participation, petitions & county budget hearings
- Milestone 16: System audit logging & platform governance

---

## 2. Technology Stack Audit

### 2.1 Backend
- **Runtime**: Node.js (v20+ / v24.15.0 active in environment)
- **Framework**: Express.js 4.21.2
- **Database Driver**: `mysql2/promise` (connection pooling, parameterized queries)
- **Authentication**: JWT (`jsonwebtoken` v9.0.2) transmitted via HttpOnly, SameSite cookies (`civicwatch_auth`)
- **Password Hashing**: `bcryptjs` v2.4.3 (salt rounds = 12, compatible with standard Bcrypt)
- **Security Middleware**:
  - `helmet` (Strict HSTS, nosniff, DENY frameguard, Permissions-Policy)
  - `cors` (Restricted origin matching with credential support)
  - `express-rate-limit` (Endpoint and domain-scoped rate limits)
  - Custom Double-Submit Cookie CSRF protection (`XSRF-TOKEN` cookie validated against `X-XSRF-TOKEN` header)
- **Validation**: `zod` v3.24.2 (Strict request schema validation across all inputs)
- **File Uploads**: `multer` v1.4.5-lts.1 (Disk storage in randomized hashes outside web root, MIME type allowlist, 5MB limit)
- **AI Integration**: `@google/genai` v0.1.1 (Google Gemini 2.5 Flash, structured JSON schema response, temperature 0.2)
- **Audit Logging**: Chained SHA-256 cryptographic hashes for tamper-evident compliance

### 2.2 Frontend
- **Framework**: React 18.3.1
- **Tooling & Build**: Vite 6.0.7
- **Routing**: React Router v6.28.0 (Browser router, nested routes, protected guards)
- **Styling**: Tailwind CSS v3.4.17, PostCSS, Autoprefixer, Lucide React icons
- **State & Context**:
  - `AuthContext`: Tracks user session, login, logout, identity status, and permissions
  - `NotificationContext`: Polls/fetches unread notifications and triggers alerts
- **API Client**: Axios v1.7.9 (`withCredentials: true`, automated XSRF token attachment, standardized response interceptors)
- **Charts & Visualizations**: Recharts v2.15.0 (AreaChart, BarChart, ResponsiveContainer)
- **Code Language**: JavaScript (JSX / ES Modules), lacking TypeScript definitions

---

## 3. Architecture & Workspaces

The platform enforces five distinct persona workspaces with rigorous server-side authorization:

1. **Public Persona**:
   - `/`: Landing page, principles, and roadmap
   - `/login`, `/register`: Authentication flows
   - `/status`, `/health`: System diagnostic health status
   - `/alerts`, `/alerts/:id`: Published official civic alerts and community advisories
   - `/insights`: Aggregated county resolution metrics
   - `/sources`: Canonical verified civic sources directory
   - `/roadmap`, `/milestones`: Transparent milestone approval gates

2. **Citizen Persona (`/dashboard`, `/reports`, `/verify`, `/participate`)**:
   - Incident submission with GPS, county metadata, and attachments
   - Report dossier tracking with chronological status timelines
   - In-app notification inbox and granular subscription preferences
   - AI Information verification tool (claim, URL, screenshot evaluation)
   - Petition creation, signing, and signature withdrawal
   - County budget hearing calendar and legislative feedback submissions

3. **Moderator Persona (`/moderator/*`)**:
   - Queue management, community advisory moderation
   - Petition verification and legislative feedback moderation
   - Sensitive case reviews with whistleblower redaction

4. **Analyst Persona (`/analyst/*`)**:
   - Intelligence dashboards, resolution rate analytics, trend forecasting
   - Geographic distribution heatmaps and report export functionality

5. **County Liaison Persona (`/county-liaison/*`)**:
   - County-scoped incident tracking, hearing schedules, and localized citizen activities

6. **Lead Administrator Persona (`/admin/*`)**:
   - High-level platform health, user lifecycle management, role promotions/demotions
   - System audit trail with SHA-256 chain verification
   - Security intrusion monitoring and policy governance
   - API key management and outgoing webhook configuration

---

## 4. Database Schema Summary

The MySQL database contains **39 tables**:
- `_migrations`: Migration audit trail
- `users`: Core identity, password hashes, roles, status, and county liaison scope
- `report_categories`: 12 incident reporting classifications
- `reports`: Citizen incident records with reference codes (`CWK-YYYY-XXXXXX`)
- `report_attachments`: File metadata, hashes, MIME types, and secure paths
- `report_status_history`: Chronological lifecycle status transitions
- `report_assignments`: Staff case assignment history
- `report_internal_notes`: Private administrative staff notes
- `report_updates`: Public notices visible to citizens
- `report_referrals`: Inter-agency escalation tracking (KeNHA, EACC, KNCHR, etc.)
- `notifications`: In-app event delivery with deduplication keys
- `user_notification_preferences` & `alert_subscriptions`: Granular citizen preferences
- `verification_requests`: Submissions to the Gemini AI verification engine
- `civic_alerts` & `civic_alert_audits`: County and national emergency advisories
- `milestones`, `milestone_approval_audits`, `milestone_change_audits`, `milestone_roadmap`: Platform roadmap gates
- `sources`: Directory of verified civic sources
- `verification_records`, `verification_references`, `verification_audits`: Trust and provenance layer
- `user_management_audits`, `staff_invitations`, `identity_verification_records`: User governance
- `petitions`, `petition_signatures`, `budget_hearings`, `legislative_items`, `legislative_feedback`, `participation_audits`: Civic participation
- `audit_events`, `audit_export_jobs`, `security_events`: Compliance & intrusion monitoring
- `api_keys`, `webhooks`, `webhook_deliveries`: Integration governance
- `security_policies`, `security_policy_history`: Platform security rules

---

## 5. Security & Authentication Findings

- **Authentication Continuity**:
  - The database stores passwords as Bcrypt hashes (`$2a$` / `$2b$`).
  - Laravel natively verifies these hashes via `Hash::check()`. Existing users can log in without password changes.
  - The cookie authentication model (`civicwatch_auth`) and Double-Submit CSRF cookie (`XSRF-TOKEN`) can be cleanly powered by Laravel Sanctum or a custom cookie guard matching the exact contract.
- **Role Enforcement**:
  - Roles (`Citizen`, `Moderator`, `Analyst`, `Admin`) and attributes (`is_county_liaison`, `liaison_county`, `status`) must be verified on every request.
- **Tenant Isolation**:
  - Citizen queries enforce `WHERE user_id = ?` to eliminate IDOR vulnerabilities.
  - Attachment downloads verify ownership or administrative staff privileges.

