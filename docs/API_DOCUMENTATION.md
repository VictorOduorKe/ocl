# API Documentation: Open Civic AI Lab

## 1. Overview
All API endpoints are served under `/api` and return standardized JSON responses.

### Response Conventions

**Success Response:**
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

**Validation Error Response:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "field": ["Field specific error message"]
  }
}
```

**Authorization / Authentication Error Response:**
```json
{
  "success": false,
  "message": "Unauthorized"
}
```

---

## 2. API Endpoints Catalog

### 2.1 Authentication & Profile (`/api/auth`)
| Method | Endpoint | Auth Required | Request Payload | Response Data |
|---|---|---|---|---|
| `POST` | `/api/auth/register` | Public | `{ fullName, email, phone, password, county, ward? }` | `{ user, token? }` + Sets HttpOnly cookie |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | `{ user, token? }` + Sets HttpOnly cookie |
| `POST` | `/api/auth/logout` | Authenticated | None | `{ success: true }` + Clears cookie |
| `GET` | `/api/auth/me` | Authenticated | None | `{ user }` |
| `GET` | `/api/auth/csrf-token` | Public | None | Sets `XSRF-TOKEN` cookie, returns `{ csrfToken }` |

### 2.2 System Diagnostics (`/api/health`)
| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Returns database connection status, uptime, and system diagnostics |

### 2.3 Incident Reporting (`/api/reports`)
| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `GET` | `/api/reports/categories` | Public | Returns list of 12 active incident categories |
| `POST` | `/api/reports` | Citizen | Submits new incident report with optional attachments (multipart/form-data) |
| `GET` | `/api/reports/my` | Citizen | Paginated list of incident reports submitted by authenticated user |
| `GET` | `/api/reports/stats/me` | Citizen | High-level counters for citizen dashboard |
| `GET` | `/api/reports/my/summary` | Citizen | Categorical status breakdown of citizen's reports |
| `GET` | `/api/reports/my/:reference` | Citizen | Full details, visible updates, and timeline for citizen's report |
| `GET` | `/api/reports/my/:reference/attachments/:id` | Citizen | Secure download of report attachment |

### 2.4 Administrative Incident Management (`/api/admin/incidents`)
| Method | Endpoint | Role Required | Description |
|---|---|---|---|
| `GET` | `/api/admin/incidents` | Admin, Moderator, Analyst | Paginated and filtered incident reports across the platform |
| `GET` | `/api/admin/incidents/assignees` | Admin, Moderator | List of staff members eligible for case assignment |
| `GET` | `/api/admin/incidents/:reference` | Admin, Moderator, Analyst | Comprehensive incident dossier including internal notes |
| `PATCH` | `/api/admin/incidents/:reference/status` | Admin, Moderator | Operational status transition with audit note |
| `POST` | `/api/admin/incidents/:reference/assign` | Admin, Moderator | Assign report to staff member |
| `POST` | `/api/admin/incidents/:reference/unassign` | Admin, Moderator | Unassign report |
| `POST` | `/api/admin/incidents/:reference/internal-notes` | Admin, Moderator, Analyst | Add private staff note |
| `POST` | `/api/admin/incidents/:reference/updates` | Admin, Moderator | Publish official citizen-facing update |
| `POST` | `/api/admin/incidents/:reference/referrals` | Admin, Moderator | Create referral to external agency |
| `PATCH` | `/api/admin/incidents/:reference/referrals/:id` | Admin, Moderator | Update referral status |
| `GET` | `/api/admin/incidents/:reference/attachments/:id` | Admin, Moderator, Analyst | Administrative download of attachment |

### 2.5 Administrative Dashboard & Analytics (`/api/admin/dashboard`, `/api/analytics`)
| Method | Endpoint | Role Required | Description |
|---|---|---|---|
| `GET` | `/api/admin/dashboard/summary` | Admin, Moderator, Analyst | KPI counters, recent incidents, and user role stats |
| `GET` | `/api/analytics/overview` | Public / Citizen | Public aggregate incident statistics |
| `GET` | `/api/analytics/reports` | Public | Historical submission trend series |
| `GET` | `/api/analytics/reports/categories` | Public | Category distribution metrics |
| `GET` | `/api/analytics/reports/status` | Public | Status resolution breakdown |
| `GET` | `/api/analytics/reports/geography` | Public | County-level incident counts |
| `GET` | `/api/analytics/alerts` | Public | Public alert analytics |
| `GET` | `/api/analytics/trends` | Public | Trending civic issues and keywords |
| `GET` | `/api/analytics/admin/overview` | Admin, Analyst | In-depth operational analytics overview |
| `GET` | `/api/analytics/admin/reports` | Admin, Analyst | Detailed timeline analytics with resolution duration |

### 2.6 AI Information Verification (`/api/verifications`)
| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `POST` | `/api/verifications` | Citizen | Submit claim, URL, or screenshot for Gemini AI evidence verification |
| `GET` | `/api/verifications` | Citizen | Paginated history of authenticated user's verification requests |
| `GET` | `/api/verifications/:id` | Citizen | Detailed verification dossier with evidence points and recommendations |

### 2.7 Civic Alerts & Advisories (`/api/alerts`, `/api/admin/alerts`)
| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `GET` | `/api/alerts` | Public | Paginated official civic alerts and verified advisories |
| `GET` | `/api/alerts/:id` | Public | Detailed alert dossier with provenance and utility timeline |
| `POST` | `/api/alerts/community` | Citizen | Submit community advisory for moderation review |
| `GET` | `/api/admin/alerts/summary` | Admin, Moderator | Alert metrics and counts |
| `GET` | `/api/admin/alerts` | Admin, Moderator | Full alert list with status filtering |
| `POST` | `/api/admin/alerts` | Admin, Moderator | Create new official or utility alert |
| `PUT` | `/api/admin/alerts/:id` | Admin, Moderator | Update alert draft |
| `POST` | `/api/admin/alerts/:id/verify` | Admin, Moderator | Verify and transition alert |
| `POST` | `/api/admin/alerts/:id/publish` | Admin, Moderator | Publish alert and trigger in-app notifications |
| `POST` | `/api/admin/alerts/:id/archive` | Admin, Moderator | Archive alert |

### 2.8 In-App Notifications & Citizen Subscriptions (`/api/notifications`, `/api/alert-subscriptions`)
| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `GET` | `/api/notifications` | Authenticated | Paginated notifications inbox for user |
| `GET` | `/api/notifications/unread-count` | Authenticated | Integer count of unread notifications |
| `PATCH` | `/api/notifications/:id/read` | Authenticated | Mark single notification as read |
| `PATCH` | `/api/notifications/read-all` | Authenticated | Mark all notifications as read |
| `GET` | `/api/notifications/preferences` | Authenticated | Retrieve user notification settings |
| `PUT` | `/api/notifications/preferences` | Authenticated | Update quiet hours and delivery preferences |
| `GET` | `/api/alert-subscriptions` | Authenticated | List user's active geographic/topic subscriptions |
| `POST` | `/api/alert-subscriptions` | Authenticated | Create alert subscription |
| `PUT` | `/api/alert-subscriptions/:id` | Authenticated | Update alert subscription |
| `DELETE` | `/api/alert-subscriptions/:id` | Authenticated | Delete alert subscription |

### 2.9 Verification & Trust Layer (`/api/trust`)
| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `GET` | `/api/trust/sources` | Public | Directory of canonical civic sources |
| `GET` | `/api/trust/sources/:id` | Public | Detailed source dossier |
| `POST` | `/api/trust/sources` | Admin, Moderator | Register new civic source |
| `PUT` | `/api/trust/sources/:id` | Admin, Moderator | Update source details |
| `GET` | `/api/trust/verify/:entityType/:entityId` | Public | Provenance record and trust determination |
| `POST` | `/api/trust/verify/:entityType/:entityId` | Admin, Moderator | Perform verification action on entity |
| `POST` | `/api/trust/verify/:entityType/:entityId/references`| Admin, Moderator | Add evidentiary citation reference |
| `GET` | `/api/trust/admin/queue` | Admin, Moderator | Administrative verification queue |

### 2.10 User & Role Management (`/api/admin/users`)
| Method | Endpoint | Role Required | Description |
|---|---|---|---|
| `GET` | `/api/admin/users` | Admin | List users with pagination and search |
| `GET` | `/api/admin/users/:id` | Admin | User detail and activity overview |
| `PATCH` | `/api/admin/users/:id/role` | Admin | Update user role (with self-demotion and last-admin guards) |
| `POST` | `/api/admin/users/:id/suspend` | Admin | Suspend user account with reason |
| `POST` | `/api/admin/users/:id/reactivate` | Admin | Reactivate suspended user |
| `PATCH` | `/api/admin/users/:id/liaison` | Admin | Provision user as county liaison with jurisdiction |
| `PATCH` | `/api/admin/users/:id/identity` | Admin | Approve or reject identity verification document |
| `POST` | `/api/admin/users/invite` | Admin | Generate token-based staff invitation |

### 2.11 Civic Participation & Petitions (`/api/participation`)
| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `GET` | `/api/participation/petitions` | Public / Citizen | List active petitions with search and category filters |
| `GET` | `/api/participation/petitions/:id` | Public / Citizen | Detailed petition view with progress toward quorum |
| `POST` | `/api/participation/petitions` | Citizen | Author and submit citizen petition |
| `POST` | `/api/participation/petitions/:id/sign` | Citizen | Sign petition (enforces unique signature per user) |
| `DELETE` | `/api/participation/petitions/:id/sign` | Citizen | Withdraw petition signature |
| `POST` | `/api/participation/petitions/:id/moderate` | Admin, Moderator | Review and approve/reject petition draft |
| `GET` | `/api/participation/hearings` | Public / Citizen | Schedule of county budget hearings |
| `POST` | `/api/participation/hearings` | Admin, Liaison | Post new county budget hearing |
| `GET` | `/api/participation/legislative-items` | Public / Citizen | Active bills and policy memorandums |
| `POST` | `/api/participation/legislative-items/:id/feedback`| Citizen | Submit citizen memorandum/feedback on bill |
| `PATCH` | `/api/participation/feedback/:id/moderate`| Admin, Moderator | Moderate citizen feedback entry |

### 2.12 Audit Logging & Platform Governance (`/api/admin/audit`, `/api/admin/governance`)
| Method | Endpoint | Role Required | Description |
|---|---|---|---|
| `GET` | `/api/admin/audit` | Admin | Query chained SHA-256 audit log events |
| `GET` | `/api/admin/audit/integrity` | Admin | Verify cryptographic hash chain integrity |
| `POST` | `/api/admin/audit/export` | Admin | Trigger tamper-evident audit export |
| `GET` | `/api/admin/security-events` | Admin | Intrusion monitoring events feed |
| `GET` | `/api/admin/categories` | Admin | List report categories |
| `POST` | `/api/admin/categories` | Admin | Create report category |
| `PUT` | `/api/admin/categories/:id` | Admin | Edit report category |
| `GET` | `/api/admin/api-keys` | Admin | List API keys |
| `POST` | `/api/admin/api-keys` | Admin | Generate new hashed API key |
| `POST` | `/api/admin/api-keys/:id/revoke` | Admin | Revoke API key |
| `GET` | `/api/admin/webhooks` | Admin | List configured webhooks |
| `POST` | `/api/admin/webhooks` | Admin | Register webhook endpoint with HMAC secret |
| `GET` | `/api/admin/security-policies` | Admin | Inspect platform security configuration |
| `PUT` | `/api/admin/security-policies` | Admin | Update security policy rules |

