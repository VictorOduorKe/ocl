# Open Civic AI Lab – Security & Hardening Documentation

## 1. Threat Mitigation Matrix

| Vulnerability Vector | Mitigation Mechanism | Verification Test |
|---|---|---|
| **SQL Injection** | PDO Prepared Statements via Eloquent ORM | Tested via parameterized queries in `OpenCivicMigrationTest` |
| **Cross-Site Scripting (XSS)** | React JSX auto-escaping; strict input validation | Evaluated on all form and description inputs |
| **Cross-Site Request Forgery (CSRF)** | Double-Submit CSRF cookie (`XSRF-TOKEN`) & header | Handled in Axios interceptor and Laravel middleware |
| **Session Hijacking / XSS Token Stealing** | HttpOnly cookie storage (`civicwatch_auth`) | Tokens inaccessible to JavaScript `document.cookie` |
| **Horizontal Privilege Escalation** | County Liaison scoping verified at query level | Liaison restricted to designated county data |
| **Vertical Privilege Escalation** | `EnsureRole` middleware halts unauthorized roles | Citizen 403 Forbidden verified on `/api/admin/*` |
| **Audit Log Tampering** | SHA-256 chained hash ledger with genesis hash validation | Cryptographic verification endpoint active |

## 2. File Upload Security

Incident attachments uploaded by citizens are validated for:
- Max file size: 10 MB per file.
- Permitted MIME types: `image/jpeg`, `image/png`, `image/webp`, `application/pdf`.
- Stored outside webroot in `storage/app/private/reports/` with random UUID filenames.
- Downloads served via authenticated controller streaming with `Content-Disposition`.

## 3. Contact Form & Public Subscription Hardening

### 3.1 Rate Limiting & Abuse Prevention
- **Contact Form Submission**: Throttled to 5 requests per minute per IP via route-level throttle middleware to prevent automated spam and denial-of-service.
- **Newsletter Subscription**: Throttled to 5 requests per minute per IP.
- **Verification Endpoint**: Rate-limited to prevent brute-force token enumeration.

### 3.2 Double Opt-In & Cryptographic Token Security
- **Verification Tokens**: Generated using 64-character cryptographic random strings (`Str::random(64)`).
- **Time-Bound**: Verification tokens expire after 48 hours (`verification_token_expires_at`).
- **Unsubscribe Tokens**: Generated using high-entropy random strings. Allows citizens to manage subscription preferences or unsubscribe without exposing session credentials or requiring account logins.

### 3.3 Protection Against Malicious SVG Injection (XSS Prevention)
- **Database Neutrality**: Raw SVG code or HTML markup is **never stored** in `social_media_accounts`.
- **Predefined Vector Rendering**: Frontend components (`SocialMediaIcon.tsx`) map strictly validated platform enum keys to hardcoded, static React SVG vector representations.
- **External Redirection Defense**: All outbound links generated from dynamic social media records enforce `rel="noopener noreferrer"` and `target="_blank"`.

### 3.4 Data Protection Compliance
- In accordance with the Kenya Data Protection Act 2019, citizens must explicitly indicate consent before enquiries or email subscriptions are persisted. Submitter IP addresses and timestamps are recorded for legal verification.
