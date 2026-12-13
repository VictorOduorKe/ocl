# Feature Mapping: Open Civic AI Lab Migration

This document maps all existing Node.js & React JavaScript modules to the new Laravel (PHP) & React TypeScript implementation.

---

## 1. Authentication & User Identity

| Existing Feature | Existing Node.js Implementation | New Laravel Implementation | Status |
|---|---|---|---|
| User Registration | `backend/src/controllers/authController.js` (`register`) + `authService.js` | `app/Http/Controllers/Api/AuthController.php` (`register`) + `RegisterUserAction.php` | Planned |
| User Login | `backend/src/controllers/authController.js` (`login`) + `authService.js` | `app/Http/Controllers/Api/AuthController.php` (`login`) + `LoginUserAction.php` | Planned |
| User Logout | `backend/src/controllers/authController.js` (`logout`) + `authCookie.js` | `app/Http/Controllers/Api/AuthController.php` (`logout`) + Token/Cookie invalidation | Planned |
| Profile Retrieval (`/me`) | `backend/src/controllers/authController.js` (`getMe`) + `authService.js` | `app/Http/Controllers/Api/AuthController.php` (`me`) + `UserResource.php` | Planned |
| CSRF Token Issuance | `backend/src/controllers/authController.js` (`getCsrfToken`) | `app/Http/Controllers/Api/AuthController.php` (`csrfToken`) + Sanctum/Cookie | Planned |
| Role & Permission Model | `backend/src/config/permissions.js` + `authMiddleware.js` | `app/Services/PermissionService.php` + `EnsureRole` Middleware | Planned |
| Password Compatibility | `bcryptjs` (cost 12) | Laravel Bcrypt (`Hash::check()`) | Planned |
| Frontend Auth State | `frontend/src/context/AuthContext.jsx` | `frontend/src/context/AuthContext.tsx` + `types/auth.ts` | Planned |
| Frontend Login Screen | `frontend/src/pages/LoginPage.jsx` | `frontend/src/pages/LoginPage.tsx` | Planned |
| Frontend Register Screen | `frontend/src/pages/RegisterPage.jsx` | `frontend/src/pages/RegisterPage.tsx` | Planned |
| Protected Route Guards | `frontend/src/components/ProtectedRoute.jsx` + `AdminRoute.jsx` + `ModeratorRoute.jsx` + `AnalystRoute.jsx` + `CountyLiaisonRoute.jsx` | `frontend/src/components/guards/ProtectedRoute.tsx` + Role Guards in TypeScript | Planned |

---

## 2. Health & System Diagnostics

| Existing Feature | Existing Node.js Implementation | New Laravel Implementation | Status |
|---|---|---|---|
| System Health Status | `backend/src/controllers/healthController.js` (`getHealth`) | `app/Http/Controllers/Api/HealthController.php` (`check`) | Planned |
| Frontend Health Status Page | `frontend/src/pages/HealthStatusPage.jsx` | `frontend/src/pages/HealthStatusPage.tsx` | Planned |

---

## 3. Incident Reporting & Citizen Tracking

| Existing Feature | Existing Node.js Implementation | New Laravel Implementation | Status |
|---|---|---|---|
| Category Discovery | `backend/src/controllers/reportController.js` (`getCategories`) | `app/Http/Controllers/Api/ReportController.php` (`categories`) | Planned |
| Incident Submission | `backend/src/controllers/reportController.js` (`createReport`) + `reportService.js` | `app/Http/Controllers/Api/ReportController.php` (`store`) + `ReportService.php` | Planned |
| Secure Attachment Upload | `backend/src/middleware/uploadMiddleware.js` (5MB, PDF/JPG/PNG) | `app/Services/FileStorageService.php` + `StoreReportRequest.php` | Planned |
| Citizen Report Tracking | `backend/src/controllers/reportController.js` (`getMyReports`) | `app/Http/Controllers/Api/ReportController.php` (`index`) | Planned |
| Citizen Stats & Summary | `backend/src/controllers/reportController.js` (`getMyStats`, `getMySummary`) | `app/Http/Controllers/Api/ReportController.php` (`stats`, `summary`) | Planned |
| Incident Dossier View | `backend/src/controllers/reportController.js` (`getMyReportDetail`) | `app/Http/Controllers/Api/ReportController.php` (`show`) | Planned |
| Secure Attachment Download | `backend/src/controllers/reportController.js` (`downloadAttachment`) | `app/Http/Controllers/Api/ReportController.php` (`downloadAttachment`) | Planned |
| Frontend New Report Form | `frontend/src/pages/NewReportPage.jsx` | `frontend/src/pages/NewReportPage.tsx` | Planned |
| Frontend My Reports Feed | `frontend/src/pages/MyReportsPage.jsx` | `frontend/src/pages/MyReportsPage.tsx` | Planned |
| Frontend Report Dossier | `frontend/src/pages/ReportDetailPage.jsx` | `frontend/src/pages/ReportDetailPage.tsx` | Planned |

---

## 4. Administrative Incident Management

| Existing Feature | Existing Node.js Implementation | New Laravel Implementation | Status |
|---|---|---|---|
| Admin Incident Listing & Filtering | `backend/src/controllers/adminIncidentController.js` (`listIncidents`) | `app/Http/Controllers/Api/Admin/IncidentController.php` (`index`) | Planned |
| Incident Assignment & Reassignment | `backend/src/controllers/adminIncidentController.js` (`assignIncident`, `unassignIncident`) | `app/Http/Controllers/Api/Admin/IncidentController.php` (`assign`, `unassign`) | Planned |
| Operational Status Transitions | `backend/src/controllers/adminIncidentController.js` (`updateStatus`) | `app/Http/Controllers/Api/Admin/IncidentController.php` (`updateStatus`) | Planned |
| Internal Staff Notes | `backend/src/controllers/adminIncidentController.js` (`addInternalNote`) | `app/Http/Controllers/Api/Admin/IncidentController.php` (`addInternalNote`) | Planned |
| Citizen Case Updates | `backend/src/controllers/adminIncidentController.js` (`addCitizenUpdate`) | `app/Http/Controllers/Api/Admin/IncidentController.php` (`addUpdate`) | Planned |
| External Agency Referrals | `backend/src/controllers/adminIncidentController.js` (`createReferral`, `updateReferralStatus`) | `app/Http/Controllers/Api/Admin/IncidentController.php` (`createReferral`, `updateReferral`) | Planned |
| Admin Attachment Download | `backend/src/controllers/adminIncidentController.js` (`downloadAttachment`) | `app/Http/Controllers/Api/Admin/IncidentController.php` (`downloadAttachment`) | Planned |
| Frontend Admin Incidents List | `frontend/src/pages/admin/IncidentListPage.jsx` | `frontend/src/pages/admin/IncidentListPage.tsx` | Planned |
| Frontend Admin Incident Detail | `frontend/src/pages/admin/IncidentDetailPage.jsx` | `frontend/src/pages/admin/IncidentDetailPage.tsx` | Planned |

---

## 5. Administrative Dashboard & Analytics

| Existing Feature | Existing Node.js Implementation | New Laravel Implementation | Status |
|---|---|---|---|
| Admin Dashboard Aggregation | `backend/src/controllers/adminDashboardController.js` (`getDashboardSummary`) | `app/Http/Controllers/Api/Admin/DashboardController.php` (`summary`) | Planned |
| Public & Admin Analytics Engine | `backend/src/controllers/analyticsController.js` | `app/Http/Controllers/Api/AnalyticsController.php` | Planned |
| Frontend Admin Dashboard | `frontend/src/pages/admin/AdminDashboardPage.jsx` | `frontend/src/pages/admin/AdminDashboardPage.tsx` | Planned |
| Frontend Public Insights Page | `frontend/src/pages/InsightsPage.jsx` | `frontend/src/pages/InsightsPage.tsx` | Planned |

---

## 6. AI Information Verification Engine

| Existing Feature | Existing Node.js Implementation | New Laravel Implementation | Status |
|---|---|---|---|
| AI Provider Abstraction | `backend/src/services/ai/aiProvider.js` | `app/Services/AI/Contracts/AIProviderInterface.php` | Planned |
| Gemini API Integration | `backend/src/services/ai/geminiProvider.js` (Google GenAI) | `app/Services/AI/Providers/GeminiProvider.php` (Guzzle/Http client) | Planned |
| Prompt & Schema Management | `backend/src/services/ai/verificationPrompt.js` | `app/Services/AI/Prompts/VerificationPrompt.php` | Planned |
| Verification Submission Intake | `backend/src/controllers/verificationController.js` (`submitVerification`) | `app/Http/Controllers/Api/VerificationController.php` (`store`) | Planned |
| Verification History & Dossiers | `backend/src/controllers/verificationController.js` (`getMyVerifications`, `getVerificationDetail`) | `app/Http/Controllers/Api/VerificationController.php` (`index`, `show`) | Planned |
| Frontend Verify Interface | `frontend/src/pages/verification/VerifyInformationPage.jsx` | `frontend/src/pages/verification/VerifyInformationPage.tsx` | Planned |
| Frontend Verification History | `frontend/src/pages/verification/VerificationHistoryPage.jsx` | `frontend/src/pages/verification/VerificationHistoryPage.tsx` | Planned |
| Frontend Verification Detail | `frontend/src/pages/verification/VerificationDetailPage.jsx` | `frontend/src/pages/verification/VerificationDetailPage.tsx` | Planned |

---

## 7. Civic Alerts & Advisories

| Existing Feature | Existing Node.js Implementation | New Laravel Implementation | Status |
|---|---|---|---|
| Public Alert Feeds & Detail | `backend/src/controllers/alertController.js` | `app/Http/Controllers/Api/AlertController.php` | Planned |
| Citizen Community Advisories | `backend/src/controllers/alertController.js` (`submitCommunityAdvisory`) | `app/Http/Controllers/Api/AlertController.php` (`storeCommunity`) | Planned |
| Administrative Alert Workspace | `backend/src/controllers/adminAlertController.js` | `app/Http/Controllers/Api/Admin/AlertController.php` | Planned |
| Utility Outage Tracking | `backend/src/services/alertService.js` | `app/Services/AlertService.php` | Planned |
| Frontend Alert Feeds | `frontend/src/pages/alerts/AlertsFeedPage.jsx` | `frontend/src/pages/alerts/AlertsFeedPage.tsx` | Planned |
| Frontend Alert Dossier | `frontend/src/pages/alerts/AlertDetailPage.jsx` | `frontend/src/pages/alerts/AlertDetailPage.tsx` | Planned |
| Frontend Admin Alerts Workspace | `frontend/src/pages/admin/AdminAlertsPage.jsx` | `frontend/src/pages/admin/AdminAlertsPage.tsx` | Planned |

---

## 8. In-App Notifications & Citizen Subscriptions

| Existing Feature | Existing Node.js Implementation | New Laravel Implementation | Status |
|---|---|---|---|
| Notification Delivery & In-App Inbox | `backend/src/controllers/notificationController.js` | `app/Http/Controllers/Api/NotificationController.php` | Planned |
| Subscription Management | `backend/src/controllers/subscriptionController.js` | `app/Http/Controllers/Api/SubscriptionController.php` | Planned |
| Email Digest Simulation | `backend/src/services/subscriptionService.js` | `app/Services/SubscriptionService.php` | Planned |
| Frontend Notifications Inbox | `frontend/src/pages/NotificationsPage.jsx` | `frontend/src/pages/NotificationsPage.tsx` | Planned |
| Frontend Settings & Preferences | `frontend/src/pages/NotificationSettingsPage.jsx` | `frontend/src/pages/NotificationSettingsPage.tsx` | Planned |

---

## 9. Verification & Trust Layer + User Governance

| Existing Feature | Existing Node.js Implementation | New Laravel Implementation | Status |
|---|---|---|---|
| Canonical Sources Directory | `backend/src/controllers/trustController.js` (`getSources`, `createSource`) | `app/Http/Controllers/Api/TrustController.php` | Planned |
| Entity Provenance & Audits | `backend/src/controllers/trustController.js` (`getProvenanceDossier`) | `app/Http/Controllers/Api/TrustController.php` | Planned |
| Administrative User Governance | `backend/src/controllers/userManagementController.js` | `app/Http/Controllers/Api/Admin/UserManagementController.php` | Planned |
| Suspension & Reactivation | `backend/src/controllers/userManagementController.js` (`suspendUser`, `reactivateUser`) | `app/Http/Controllers/Api/Admin/UserManagementController.php` | Planned |
| Staff Invitations & Identity Verification | `backend/src/controllers/userManagementController.js` (`inviteStaff`, `updateIdentityVerification`) | `app/Http/Controllers/Api/Admin/UserManagementController.php` | Planned |
| Frontend Sources Directory | `frontend/src/pages/SourcesPage.jsx` | `frontend/src/pages/SourcesPage.tsx` | Planned |
| Frontend Admin Users Workspace | `frontend/src/pages/admin/AdminUsersPage.jsx` | `frontend/src/pages/admin/AdminUsersPage.tsx` | Planned |
| Frontend Admin Roles Workspace | `frontend/src/pages/admin/AdminRolesPage.jsx` | `frontend/src/pages/admin/AdminRolesPage.tsx` | Planned |
| Frontend Admin Verification Page | `frontend/src/pages/admin/AdminVerificationPage.jsx` | `frontend/src/pages/admin/AdminVerificationPage.tsx` | Planned |

---

## 10. Civic Participation & Petitions

| Existing Feature | Existing Node.js Implementation | New Laravel Implementation | Status |
|---|---|---|---|
| Petition Lifecycle & Quorum | `backend/src/controllers/participationController.js` | `app/Http/Controllers/Api/ParticipationController.php` | Planned |
| Verified Citizen Signing | `backend/src/controllers/participationController.js` (`signPetition`, `withdrawSignature`) | `app/Http/Controllers/Api/ParticipationController.php` | Planned |
| County Budget Hearings | `backend/src/controllers/participationController.js` (`listHearings`, `createHearing`) | `app/Http/Controllers/Api/ParticipationController.php` | Planned |
| Legislative Items & Feedback | `backend/src/controllers/participationController.js` (`listLegislativeItems`, `submitFeedback`) | `app/Http/Controllers/Api/ParticipationController.php` | Planned |
| Frontend Petitions List | `frontend/src/pages/PetitionsPage.jsx` | `frontend/src/pages/PetitionsPage.tsx` | Planned |
| Frontend Petition Detail | `frontend/src/pages/PetitionDetailPage.jsx` | `frontend/src/pages/PetitionDetailPage.tsx` | Planned |
| Frontend Budget Hearings | `frontend/src/pages/BudgetHearingsPage.jsx` | `frontend/src/pages/BudgetHearingsPage.tsx` | Planned |
| Frontend Legislative Feedback | `frontend/src/pages/LegislativeFeedbackPage.jsx` | `frontend/src/pages/LegislativeFeedbackPage.tsx` | Planned |
| Frontend Admin Participation | `frontend/src/pages/admin/AdminParticipationPage.jsx` | `frontend/src/pages/admin/AdminParticipationPage.tsx` | Planned |

---

## 11. Governance, Audit Trails & Intrusion Monitoring

| Existing Feature | Existing Node.js Implementation | New Laravel Implementation | Status |
|---|---|---|---|
| Chained Audit Trail (`audit_events`) | `backend/src/controllers/auditController.js` + `auditService.js` | `app/Http/Controllers/Api/Admin/AuditController.php` + `AuditService.php` | Planned |
| Security Intrusion Events | `backend/src/controllers/securityMonitoringController.js` | `app/Http/Controllers/Api/Admin/SecurityMonitoringController.php` | Planned |
| Dynamic Categories Schema | `backend/src/controllers/governanceController.js` | `app/Http/Controllers/Api/Admin/GovernanceController.php` | Planned |
| API Keys Management | `backend/src/controllers/governanceController.js` | `app/Http/Controllers/Api/Admin/GovernanceController.php` | Planned |
| Outgoing Webhooks & Deliveries | `backend/src/controllers/governanceController.js` | `app/Http/Controllers/Api/Admin/GovernanceController.php` | Planned |
| Security Policy Configuration | `backend/src/controllers/governanceController.js` | `app/Http/Controllers/Api/Admin/GovernanceController.php` | Planned |
| Frontend Admin Audit Page | `frontend/src/pages/admin/AdminAuditPage.jsx` | `frontend/src/pages/admin/AdminAuditPage.tsx` | Planned |
| Frontend Security Monitoring Page | `frontend/src/pages/admin/AdminSecurityMonitoringPage.jsx` | `frontend/src/pages/admin/AdminSecurityMonitoringPage.tsx` | Planned |
| Frontend Admin Governance Page | `frontend/src/pages/admin/AdminGovernancePage.jsx` | `frontend/src/pages/admin/AdminGovernancePage.tsx` | Planned |

---

## 12. Role-Based Standalone Workspaces

| Existing Feature | Existing Node.js Implementation | New Laravel Implementation | Status |
|---|---|---|---|
| Moderator Workspace | `backend/src/controllers/moderatorController.js` | `app/Http/Controllers/Api/ModeratorController.php` | Planned |
| Analyst Workspace | `backend/src/controllers/analystController.js` | `app/Http/Controllers/Api/AnalystController.php` | Planned |
| County Liaison Workspace | `backend/src/controllers/countyLiaisonController.js` | `app/Http/Controllers/Api/CountyLiaisonController.php` | Planned |
| Citizen Workspace Shortcuts | `backend/src/controllers/citizenController.js` | `app/Http/Controllers/Api/CitizenController.php` | Planned |
| Frontend Moderator Pages | `frontend/src/pages/moderator/*` | `frontend/src/pages/moderator/*.tsx` | Planned |
| Frontend Analyst Pages | `frontend/src/pages/analyst/*` | `frontend/src/pages/analyst/*.tsx` | Planned |
| Frontend County Liaison Pages | `frontend/src/pages/county/*` | `frontend/src/pages/county/*.tsx` | Planned |

