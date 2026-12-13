# Open Civic AI Lab – Authentication & Session Architecture

## 1. Authentication Strategy

The Laravel backend implements a hybrid authentication scheme supporting both secure web browsers and API consumers:
- **Primary Browser Auth**: HttpOnly, SameSite=Lax cookie named `civicwatch_auth`.
- **API Bearer Auth**: Standard `Authorization: Bearer <sanctum_token>` header.
- **Double-Submit CSRF Protection**: Client-readable `XSRF-TOKEN` cookie paired with the `X-XSRF-TOKEN` HTTP header verified on all state-mutating requests (POST, PUT, PATCH, DELETE).

## 2. Bcrypt Password Compatibility

The original database hashed citizen passwords using Bcrypt (`$2a$` / `$2b$`) with cost factor 12.
To ensure existing users can authenticate without password resets:
- Laravel's `Hash::check()` natively evaluates `$2a$` and `$2b$` salt prefixes.
- `app/Models/User.php` overrides `getAuthPasswordName()` to return `password_hash`, transparently binding Eloquent authentication to the existing schema.

## 3. Seed Accounts for Verification

| Role | Email | Password | Permissions |
|---|---|---|---|
| Admin | admin@civicwatch.ke | Password123! | Full Governance & Audit |
| Moderator | moderator@civicwatch.ke | Password123! | Queue Triage & Moderation |
| Analyst | analyst@civicwatch.ke | Password123! | Insights & Data Export |
| County Liaison | liaison.kisumu@civicwatch.ke | Password123! | Scoped to Kisumu County |
| Citizen | victor@example.com | Password123! | Citizen Reporting & Petitions |
