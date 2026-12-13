# Open Civic AI Lab – Architecture Documentation

## 1. System Overview

Open Civic AI Lab (CivicWatch AI Kenya) is a sovereign digital public infrastructure application providing AI-assisted incident verification, public service accountability, and transparent civic participation across all 47 counties of Kenya.

The platform has been migrated from a legacy Node.js/Express backend to an enterprise Laravel (PHP 8.4) backend with Eloquent ORM, paired with an independent React + TypeScript + Vite frontend.

```
                           +-------------------------------------+
                           |         React TypeScript Frontend   |
                           |   (Vite, Tailwind, Recharts, Axios) |
                           +------------------+------------------+
                                              |
                   HttpOnly Cookie ('civicwatch_auth') / Bearer + CSRF
                                              |
                                              v
                           +-------------------------------------+
                           |       Laravel 11 Backend API        |
                           |       (PHP 8.4 / Sanctum RBAC)      |
                           +------------------+------------------+
                                              |
                     +------------------------+------------------------+
                     |                        |                        |
                     v                        v                        v
            +-----------------+      +-----------------+      +-----------------+
            |  MySQL 8.4 DB   |      | Google Gemini   |      | SHA-256 Chained |
            | (39 Tables DDL) |      | 2.5 Flash Engine|      |  Audit Ledger   |
            +-----------------+      +-----------------+      +-----------------+
```

## 2. Directory Structure & Decoupling

The repository is organized into independent root directories:
- `backend/`: Pure Laravel 11 application with zero Blade frontend templates.
- `frontend/`: Independent React TypeScript Single Page Application (SPA) built with Vite.
- `docs/`: Comprehensive technical architecture and migration documentation.

## 3. Five-Persona RBAC Roles

1. **Citizen**:
   - Submits public infrastructure reports with multimedia evidence.
   - Leverages Google Gemini 2.5 Flash to fact-check public statements.
   - Signs Article 119 public petitions and tracks resolution timelines.

2. **Moderator**:
   - Reviews triage queue of submitted community reports.
   - Redacts sensitive whistleblower disclosures.
   - Verifies statutory compliance of public petitions before publication.

3. **Analyst**:
   - Inspects national and county-level incident density trends.
   - Evaluates geographic clustering and SLA adherence rates.
   - Exports sanitized civic datasets in CSV and JSON formats.

4. **County Liaison**:
   - County-scoped operational hub (e.g. Kisumu, Nairobi).
   - Inspects local infrastructure referrals and coordinates municipal remediation.
   - Publishes county budget hearing notices and schedules.

5. **Admin**:
   - Sovereign administration, user management, and role promotions.
   - Inspects SHA-256 continuous cryptographic audit chains.
   - Configures national data retention and security governance policies.

## 4. Google Gemini 2.5 Flash Integration

The backend features `GeminiVerificationService` implementing prompt version v1:
- Model: `gemini-2.5-flash`
- Temperature: 0.1 (low entropy for factual consistency)
- 5-Point Classification: `VERIFIED`, `FALSE`, `UNSUBSTANTIATED`, `DISPUTED`, `PENDING`
- Canonical Source Groundings: KNBS, Kenya Gazette, KeNHA, EACC, KPLC
- Graceful Mock Fallback: Ensures zero application downtime if API quota is reached or keys are missing.

## 5. Cryptographic SHA-256 Audit Chain

All status transitions, referrals, and administrative mutations are immutably logged in `audit_events`.
Each record includes:
$$\text{current\_hash} = \text{SHA-256}(\text{previous\_hash} + \text{actor\_id} + \text{action} + \text{target} + \text{timestamp})$$
A verification endpoint allows administrators to mathematically validate chain continuity at any time.
