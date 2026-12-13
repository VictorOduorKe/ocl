# Open Civic AI Lab (CivicWatch AI Kenya)
## Sovereign Civic Intelligence & Public Participation Infrastructure

**Open Civic AI Lab** is an open-source civic technology platform empowering Kenyan citizens to report public service disruptions, verify news claims against official government gazettes using Google Gemini AI, and directly participate in county budgeting and Article 119 public petitions.

This project is a full migration from the legacy Node.js prototype to an enterprise **Laravel 11 (PHP 8.4)** backend and an independent **React 18 + TypeScript + Vite** frontend.

---

## 🏛️ System Architecture

- **Backend**: Laravel 11 (PHP 8.4), Eloquent ORM, Laravel Sanctum, MariaDB/MySQL 8.4.
- **Frontend**: React 18, TypeScript 5.7, Vite 6, Tailwind CSS (OCL Navy & Gold palette), Recharts, Lucide Icons.
- **AI Engine**: Google Gemini 2.5 Flash (`gemini-2.5-flash`) for multi-source fact-checking.
- **Audit Ledger**: Continuous SHA-256 cryptographic hash-chained audit logging for tamper-proof public transparency.
- **RBAC**: 5-Persona Workspace architecture (Citizen, Moderator, Analyst, County Liaison, Admin).

---

## 🚀 Quick Start Guide

### Prerequisites
- PHP 8.2+ with `pdo_mysql`, `mbstring`, `openssl`, `curl`
- Node.js 20+ and npm 10+
- MariaDB / MySQL 8.0+

### 1. Backend Setup
```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
php artisan migrate --seed
php artisan serve --port=8000
```

### 2. Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The frontend will be accessible at `http://localhost:5173`, communicating with the backend API at `http://localhost:8000/api`.

---

## 🧪 Automated Testing

### Backend PHPUnit Tests
```bash
cd backend
php artisan test tests/Feature/OpenCivicMigrationTest.php
```
*Results: 8 Feature Tests, 51 Assertions, 0 Failures.*

### Frontend TypeScript Build
```bash
cd frontend
npm run build
```
*Results: 2,173 modules transformed, 0 type errors, production bundle in `dist/`.*

---

## 👥 Seed Credentials

| Persona | Email | Password | Assigned County |
|---|---|---|---|
| **Admin** | `admin@civicwatch.ke` | `Password123!` | National |
| **Moderator** | `moderator@civicwatch.ke` | `Password123!` | National |
| **Analyst** | `analyst@civicwatch.ke` | `Password123!` | National |
| **County Liaison** | `liaison.kisumu@civicwatch.ke` | `Password123!` | Kisumu County |
| **Citizen** | `victor@example.com` | `Password123!` | Nairobi County |

---

## 📜 Documentation Directory (`docs/`)
- [`ORIGINAL_APPLICATION_AUDIT.md`](docs/ORIGINAL_APPLICATION_AUDIT.md): Legacy system tech stack and endpoint audit.
- [`FEATURE_MAPPING.md`](docs/FEATURE_MAPPING.md): Detailed 1-to-1 migration mapping matrix.
- [`DATABASE_DOCUMENTATION.md`](docs/DATABASE_DOCUMENTATION.md): Complete 39-table MySQL schema specification.
- [`API_DOCUMENTATION.md`](docs/API_DOCUMENTATION.md): 147 REST API endpoints catalog.
- [`ARCHITECTURE.md`](docs/ARCHITECTURE.md): Multi-tier decoupled architecture overview.
- [`AUTHENTICATION.md`](docs/AUTHENTICATION.md): Bcrypt compatibility, HttpOnly cookies, and Double-Submit CSRF.
- [`SECURITY.md`](docs/SECURITY.md): Threat mitigation, RBAC barriers, and SHA-256 hash chains.
- [`TESTING.md`](docs/TESTING.md): Feature testing suite results and coverage.
- [`DEPLOYMENT.md`](docs/DEPLOYMENT.md): Production deployment steps.
- [`KNOWN_ISSUES.md`](docs/KNOWN_ISSUES.md): Environmental details.
- [`MIGRATION_PROGRESS.md`](docs/MIGRATION_PROGRESS.md): 10-stage execution milestone status.

---

## ⚖️ License & Sovereignty
Built under Open Civic AI Lab as a sovereign Digital Public Good. Grounded in Articles 35 (Access to Information) and 119 (Right to Petition) of the Constitution of Kenya.
# ocl
