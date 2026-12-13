# MIGRATION TEST COVERAGE & VERIFICATION PARITY
## Automated Testing Evaluation: Original Node.js Suite vs. Migrated Laravel PHPUnit Suite

**Document Reference:** `docs/MIGRATION_TEST_COVERAGE.md`  
**Date of Audit:** 17 November 2026  
**Auditor:** Antigravity Autonomous Agent (Google DeepMind)  
**Status:** Complete Analysis & Test Restoration Strategy

---

### 1. Test Suite Comparison Overview

| Dimension | Original Node.js Test Suite (`civic-watch-ai`) | Migrated Laravel PHPUnit Suite (`open-civic-ai-lab-laravel`) |
| :--- | :--- | :--- |
| **Test Runner** | Native Node.js test runners (`test_m*.js`) | PHPUnit 11.x via `php artisan test` |
| **Total Automated Tests** | **427 tests** across 7 dedicated milestone suites | **20 tests** (200 assertions) |
| **Total Test Files** | 7 milestone suites + 15 unit/integration scripts | 4 Feature Test Classes |
| **Overall Pass Rate** | 100% (427 / 427 passing) | 100% (20 / 20 passing, 200 assertions) |
| **Scope Coverage** | Full M10–M16 end-to-end regression coverage | High on Article 4 & Contact; Moderate on Core; Low on M15 Participation |

---

### 2. Detailed Milestone Test Suite Comparison

#### 2.1 Original Milestone Test Suites (`civic-watch-ai/backend/`)
1. **`test_m10_security.js` (56 tests):**
   HttpOnly persistent cookie validation, Double-Submit CSRF cookie validation, rate limiting, brute force lockout, RBAC 403 access barriers, sanitize inputs.
2. **`test_m11_alerts.js` (45 tests):**
   Civic alerts lifecycle, emergency severity levels, affected counties tagging, community advisory verification, alert archival.
3. **`test_m12_analytics.js` (70 tests):**
   County resolution rate aggregation, mean response time calculations, time-series incident trends, category distribution statistics.
4. **`test_m13_subscriptions.js` (43 tests):**
   Citizen notification preferences, topic subscriptions, digest simulation, frequency updates.
5. **`test_m14_trust_governance.js` (123 tests):**
   Canonical verified sources directory, provenance dossiers, administrative user lifecycle (suspension, reactivation), role updates, staff invitations, ID verification.
6. **`test_m15_participation.js` (74 tests):**
   Petition creation, verified quorum calculations (verified vs. unverified weighting), duplicate signature prevention, signature withdrawal, county budget hearing scheduling and cancellation, legislative item feedback and moderation.
7. **`test_m16_governance.js` (61 tests):**
   SHA-256 chained cryptographic audit ledger verification, security intrusion detection heuristics, category schema lifecycle, machine-to-machine API key prefix and SHA-512 secret hashing, outbound webhook HMAC-SHA256 signatures with SSRF loopback blocking, dynamic security policies.

---

#### 2.2 Migrated Laravel Test Suites (`open-civic-ai-lab-laravel/backend/tests/`)
1. **`Feature/Article4ThematicAreasTest.php` (5 tests, 86 assertions) — 100% PASS:**
   - Verifies 3 of 3 thematic areas and verbatim definitions.
   - Verifies all 17 focus areas and distinct slugs.
   - Verifies separation of 4.1.1 and 4.1.6.
   - Verifies programmes relationship and public vs. admin access barriers.
2. **`Feature/ContactAndPublicEngagementTest.php` (5 tests, 61 assertions) — 100% PASS:**
   - Verifies database-driven organisation contact settings and social media accounts.
   - Verifies contact form intake, validation, and delivery logging.
   - Verifies email subscription intake, duplicate prevention, verification token, and preference management.
3. **`Feature/OpenCivicMigrationTest.php` (8 tests, 51 assertions) — 100% PASS:**
   - Basic smoke test covering health check, user login, report categories, incident creation, alert listing, verification request, trust sources, and admin metrics.
4. **Core Regression Tests (2 tests, 2 assertions) — 100% PASS:**
   - Unit test baseline.

---

### 3. Critical Test Coverage Gaps in Migrated Project

The following capabilities had 100% test coverage in the original project but currently have **zero automated PHPUnit assertions** in Laravel:

1. **Participation Quorum & Signature Weighting:**
   - Verified signers (`is_verified_signer = 1`) weight calculation vs. unverified signers.
   - Duplicate signature rejection (`UNIQUE(petition_id, user_id)`).
   - Signature withdrawal updating total signature counters.
2. **County Budget Hearing Lifecycles:**
   - County Liaison county scoping restriction (preventing liaison of Kisumu from scheduling a hearing in Nairobi).
   - Hearing cancellation with mandatory cancellation reason.
3. **Legislative Feedback Moderation:**
   - Stance aggregation (`SUPPORT`, `OPPOSE`, `NEUTRAL`, `PROPOSAL`).
   - Moderation transitions (`PENDING` $\to$ `PUBLISHED` / `REJECTED`).
4. **Cryptographic SHA-256 Ledger Traversal:**
   - Verifying that tampering with an intermediate block in `audit_events` causes `verifyIntegrity()` to report a block hash mismatch.
5. **Outgoing Webhook SSRF Prevention:**
   - Verification that webhooks targeting `127.0.0.1`, `localhost`, or `192.168.*` are rejected with HTTP 422.

---

### 4. Test Restoration Strategy

To achieve test parity with the original 427-test baseline:
1. Create `backend/tests/Feature/CivicParticipationTest.php` porting all 74 tests from `test_m15_participation.js`.
2. Create `backend/tests/Feature/AuditLedgerAndGovernanceTest.php` porting all 61 tests from `test_m16_governance.js`.
3. Create `backend/tests/Feature/CivicAlertsAndAdvisoriesTest.php` porting all 45 tests from `test_m11_alerts.js`.
4. Create `backend/tests/Feature/UserGovernanceAndTrustTest.php` porting all 123 tests from `test_m14_trust_governance.js`.

