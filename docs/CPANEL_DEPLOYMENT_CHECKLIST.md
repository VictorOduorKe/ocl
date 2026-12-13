# cPanel Deployment Checklist

Fill in the actual domains and paths in a private operations record; do not commit secrets or this file with credential values.

## Hosting and domains

- [ ] Confirm PHP 8.3+ is available for both web and CLI, plus Composer 2.
- [ ] Confirm `pdo_mysql` and the extensions required by `composer check-platform-reqs --no-dev`.
- [ ] Confirm MySQL/MariaDB version, cPanel database host, PHP limits, private writable storage, Apache `mod_rewrite`, and `.htaccess` overrides with the host.
- [ ] Confirm SSH/Git/Node/pnpm availability or prepare an external frontend build.
- [ ] Confirm outbound TLS SMTP access and (if enabled) outbound HTTPS to the Gemini API.
- [ ] Configure frontend and API domains, DNS, valid HTTPS certificates, and intended document roots.
- [ ] Keep the repository, `.env`, `vendor`, backups, and private uploads outside all public document roots.

## Initial install

- [ ] Clone the intended production branch into a private directory.
- [ ] Create a dedicated cPanel database and restricted user; record the exact host/name/user securely.
- [ ] Create `backend/.env`; set production URLs, `APP_ENV=production`, `APP_DEBUG=false`, DB, CORS origin, mail, and optional AI credentials.
- [ ] Generate `APP_KEY` once and preserve it across releases.
- [ ] Review production CORS: current config also permits localhost and ngrok patterns, regardless of `FRONTEND_URL`; tighten this in application configuration before launch.
- [ ] Install backend dependencies and pass `composer check-platform-reqs --no-dev`.
- [ ] Run `php artisan migrate --force`; verify `php artisan migrate:status`.
- [ ] Do **not** run `db:seed`. Arrange a trusted first-admin provisioning process and test it before public launch.
- [ ] Build frontend with production `VITE_API_BASE_URL`; upload only `frontend/dist`.
- [ ] Configure SPA rewrite fallback if frontend is served by Apache; test a deep link directly.
- [ ] Set safe ownership/permissions for `storage` and `bootstrap/cache`; never use `777`.
- [ ] Do not run `storage:link` for the current private report/verification uploads.

## Release and verification

- [ ] Back up database, `.env`, and `storage/app/private` before deployment.
- [ ] Review `git status`; deploy with fast-forward updates only, without discarding server changes.
- [ ] Install Composer dependencies, migrate, clear/rebuild config cache, rebuild/publish frontend, and preserve host-specific API front-controller paths if using copied public files.
- [ ] Verify `/api/health` JSON reports `status: ok` and `database.status: connected`; HTTP status alone is insufficient.
- [ ] Verify `/up`, frontend root, and a refreshed frontend deep link.
- [ ] Test production browser CORS, login/logout, protected routes, report uploads/download authorization, and error logs.
- [ ] Send a real test email and verify it at a controlled mailbox; inspect SMTP/provider logs.
- [ ] If enabled, test AI verification and ensure no API credential appears in browser assets.
- [ ] Confirm backups and a tested rollback path. Do not blindly run `migrate:rollback`.
- [ ] No queue worker or scheduler is currently required; revisit only if queued jobs or scheduled commands are introduced.
