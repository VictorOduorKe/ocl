# Migration Plan: Open Civic AI Lab

## 1. Plan Overview

This migration plan outlines the end-to-end strategy for transitioning Open Civic AI Lab from a Node.js (Express) + React (JavaScript) application into an independent, modular Laravel (PHP) + React (TypeScript) architecture.

The migration is executed across 10 sequential stages:
1. **Stage 1 – Discovery & Audit**: (Completed) Thorough audit of backend, frontend, database, auth, and AI workflows.
2. **Stage 2 – Project Initialization**: Initialize independent Laravel backend and React TypeScript Vite frontend under `/home/alpha/Projects/open-civic-ai-lab-laravel/`.
3. **Stage 3 – Database Reconstruction**: Reconstruct MySQL schema using Laravel migrations and seeders under an isolated database (`open_civic_ai_lab_laravel`).
4. **Stage 4 – Laravel Backend Reimplementation**: Reimplement models, controllers, services, actions, requests, resources, middleware, and AI provider in Laravel.
5. **Stage 5 – React TypeScript Frontend Migration**: Rebuild the React frontend in strict TypeScript with comprehensive type definitions, preserving 100% of the UI, styling, and workflows.
6. **Stage 6 – Integration & Verification**: Connect React to Laravel, verify cookie authentication, CSRF, file uploads, and AI verification.
7. **Stage 7 – Security Hardening**: Enforce RBAC, rate limiting, sanitization, secure headers, and CORS policies.
8. **Stage 8 – Testing & Quality Assurance**: Run backend PHPUnit/Pest tests, frontend TypeScript compiler checks, and integration tests.
9. **Stage 9 – Technical Documentation**: Complete `README.md`, `ARCHITECTURE.md`, `SECURITY.md`, `TESTING.md`, `DEPLOYMENT.md`, and `MIGRATION_PROGRESS.md`.
10. **Stage 10 – Final Acceptance**: Acceptance criteria validation and final delivery report.

---

## 2. Key Migration Strategies

### 2.1 Project & Database Isolation
- Original project `/home/alpha/projects/civic-watch-ai` remains completely untouched.
- The new project lives at `/home/alpha/Projects/open-civic-ai-lab-laravel`.
- The new database will be `open_civic_ai_lab_laravel` running on local MySQL/MariaDB.
- No symlinks to the original project will be introduced.

### 2.2 Authentication Continuity
- Original password hashes use standard Bcrypt (`$2a$` / `$2b$`) with 12 rounds.
- Laravel natively verifies these using `Hash::check($password, $user->password_hash)`. Existing user credentials will continue working seamlessly.
- Authentication tokens are issued via Laravel Sanctum or a secure HttpOnly cookie guard matching the existing `civicwatch_auth` cookie and `XSRF-TOKEN` Double-Submit CSRF cookie.

### 2.3 AI Verification Continuity
- The Gemini AI verification provider will be implemented in PHP using Laravel's HTTP client (`Illuminate\Support\Facades\Http`) connecting to the Gemini 2.5 Flash API endpoint with the exact same system instructions, prompts, and JSON schema constraints.
- A mock/fallback mode is supported when `GEMINI_API_KEY` is not present, ensuring CI and test suites pass reliably.

### 2.4 Frontend TypeScript Architecture
- All React components will be migrated from `.jsx` to `.tsx` with strict typing.
- Dedicated type definitions under `src/types/` for Users, Reports, Alerts, Verifications, Petitions, Notifications, Governance, and API contracts.
- Centralized Axios client under `src/services/api.ts` with error handling, credentials, and CSRF token propagation.

---

## 3. Risk Assessment & Mitigation

| Risk | Impact | Mitigation Strategy |
|---|---|---|
| Password Hash Incompatibility | High | Bcrypt compatibility verified; Laravel's `Hash::check()` natively accepts standard bcrypt hashes. |
| AI API Timeout or Rate Limit | Medium | 25-second timeout wrapper, error handling, and mock fallback response for testing. |
| Multipart Upload & Storage Divergence | Medium | Store attachments outside public root via Laravel `Storage::disk('local')` with SHA-256 validation. |
| Frontend Breaking Changes | High | 1:1 migration of pages, components, and Tailwind classes without redesigning existing UI. |
| CSRF & CORS Cross-Domain Blocks | Medium | Laravel Sanctum / custom Double-Submit CSRF cookie configured with `withCredentials: true`. |

