# Open Civic AI Lab – Testing Documentation

## 1. Automated Test Suite Summary

The testing suite verifies all core platform capabilities alongside the authoritative organizational requirements of **Article 4 (Thematic Areas and Programmes)**.

```bash
cd backend
php artisan test
```
**Latest Test Run Result**:  
`Tests: 20 passed (100%)`  
`Assertions: 195 passed`  
`Failures: 0`  
`Duration: ~2.3s`

---

## 2. Article 4 Feature Test Suite (`backend/tests/Feature/Article4ThematicAreasTest.php`)

This test suite specifically validates compliance with Article 4 specifications:

1. `test_all_three_official_thematic_areas_exist_with_complete_definitions`:
   - Verifies that all 3 principal thematic areas exist in the database:
     - `Technology and Society`
     - `Good Governance and Leadership`
     - `Culture and Heritage`
   - Verifies that official definitions are saved verbatim without shortening or truncation.
2. `test_all_17_official_focus_areas_exist_under_correct_thematic_areas`:
   - Verifies that exactly 17 focus areas exist.
   - Verifies that Technology and Society has exactly 6 focus areas.
   - Verifies that Good Governance and Leadership has exactly 6 focus areas.
   - Verifies that Culture and Heritage has exactly 5 focus areas.
   - Strictly verifies that `Digital Rights and Safety` (4.1.1) and `Digital Rights and Technology` (4.1.6) are two distinct database records with separate slugs and descriptions.
   - Verifies that `Gender-Based Violence (GBV)` is modeled under Technology and Society with its official protective mandate.
3. `test_public_api_endpoints_return_article_4_content`:
   - Verifies `GET /api/thematic-areas` returns 200 with all active thematic areas and nested focus areas.
   - Verifies `GET /api/thematic-areas/{slug}` returns 200 with nested focus areas and linked programmes.
   - Verifies `GET /api/thematic-areas/{slug}/focus-areas` returns 200.
   - Verifies `GET /api/focus-areas/{slug}` returns 200 with parent thematic area.
4. `test_admin_rbac_and_management_workflow`:
   - Verifies unauthenticated requests to `/api/admin/thematic-areas` receive `401 Unauthorized`.
   - Verifies Citizen role receives `403 Forbidden` on admin endpoints.
   - Verifies Admin role can list, update, and toggle active status.
   - Verifies accidental deletion protection: attempting to delete a thematic area with existing focus areas or programmes fails with `422 Unprocessable Content`.
5. `test_programme_lifecycle_and_thematic_association`:
   - Verifies Admin creation of a programme with many-to-many associations to thematic and focus areas (`POST /api/admin/programmes`).
   - Verifies public listing, filtering by `thematic_area`, filtering by `focus_area`, and detail retrieval (`GET /api/programmes/{slug}`).

---

## 3. Core Regression Test Suite (`backend/tests/Feature/OpenCivicMigrationTest.php`)

Regression tests guarantee that existing application functionality remains completely operational:

1. **System Health Check (`test_health_check_endpoint`)**:
   - Tests `GET /api/health` diagnostics and uptime metrics.
2. **User Registration & Login (`test_user_registration_and_login_flow`)**:
   - Validates user registration, Sanctum token issuance, and authenticated `/me` retrieval.
3. **Legacy Bcrypt Authentication (`test_legacy_bcrypt_login_compatibility`)**:
   - Tests citizen login (`victor@example.com` / `Password123!`).
4. **RBAC Access Control Barriers (`test_role_based_access_control_barriers`)**:
   - Confirms citizens cannot access `/api/admin/incidents`.
5. **Incident Report Lifecycle (`test_incident_report_lifecycle`)**:
   - Tests incident report creation, reference code assignment (`CWK-YYYY-XXXXXX`), category linking, and moderator status update.
6. **Gemini AI Verification Engine (`test_ai_information_verification_engine`)**:
   - Tests verification request creation and AI fact-checking flow.
7. **Public Petitions (`test_petition_creation_and_signing`)**:
   - Tests petition creation, admin publishing, and citizen digital signing with signature counter increment.
8. **Tamper-Evident SHA-256 Audit Ledger (`test_tamper_evident_audit_ledger_integrity`)**:
   - Validates that administrative actions write to the continuous cryptographic hash chain and that `AuditService::verifyChainIntegrity()` reports 100% validity.

---

## 4. Contact & Public Engagement Feature Test Suite (`backend/tests/Feature/ContactAndPublicEngagementTest.php`)

This test suite validates all contact, social media, and email subscription features:

1. `test_public_can_fetch_organisation_contact_details_and_social_media`:
   - Verifies `GET /api/organisation/contact` returns sovereign organisation identity and respects visibility toggles.
   - Verifies `GET /api/organisation/social-media` returns active social accounts ordered by `display_order`.
2. `test_citizen_can_submit_contact_enquiry_with_reference_number`:
   - Verifies `POST /api/contact/enquiries` validates input and consent.
   - Verifies unique reference format `ENQ-YYYY-XXXXX`.
   - Verifies enquiry email dispatch and database record.
3. `test_email_subscription_double_opt_in_and_unsubscribe_flow`:
   - Verifies `POST /api/subscriptions/subscribe` with categories creates pending subscriber with 48h token.
   - Verifies `GET /api/subscriptions/verify/{token}` activates subscriber.
   - Verifies `GET /api/subscriptions/manage/{token}` loads category preferences.
   - Verifies `PUT /api/subscriptions/manage/{token}` updates categories.
   - Verifies `POST /api/subscriptions/unsubscribe/{token}` unsubscribes citizen.
4. `test_admin_can_manage_organisation_settings_and_social_media`:
   - Verifies admin role can view and update settings with audit hash chaining.
   - Verifies admin social media CRUD and toggle status.
5. `test_admin_can_triage_enquiries_and_export_subscribers`:
   - Verifies admin can update enquiry status to `RESPONDED` with internal notes.
   - Verifies admin CSV export of subscribers (`GET /api/admin/subscribers/export`).

---

## 5. Frontend TypeScript & Bundler Verification

```bash
cd frontend
npm run build
```
**Results**:
- **Modules Transformed**: 2,192 modules.
- **TypeScript Errors**: 0.
- **Vite Production Output**:
  - `dist/index.html` (1.09 kB)
  - `dist/assets/index-[hash].css` (46.40 kB)
  - `dist/assets/index-[hash].js` (1,042.71 kB)
- Verified Responsive UI, semantic HTML, and accessibility on desktop and mobile viewports.
