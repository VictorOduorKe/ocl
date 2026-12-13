# cPanel Deployment Guide

This guide documents the repository's current Laravel API and React/Vite frontend. It does not change application code. Replace every `<PLACEHOLDER>` with values supplied by the cPanel account or hosting provider; never commit production secrets.

## 1. Confirm the hosting plan first

The repository does not establish what a particular cPanel host permits. Confirm these items with the host before deploying:

- PHP 8.3 or later is available for both the web handler and CLI, with Composer 2 and the `pdo_mysql` extension.
- MySQL or MariaDB is available and the selected PHP runtime has `pdo_mysql`, `openssl`, `mbstring`, `fileinfo`, `json`, and the framework-required extensions. Run `composer check-platform-reqs --no-dev` after installing dependencies; separately verify `pdo_mysql` because Composer may not require a particular database driver.
- SSH/Terminal, Git, and outbound HTTPS are available if you want to build and deploy on cPanel. The repository has a pnpm v9 lockfile; it does not pin a Node version or `packageManager`. Use a maintained Node.js 20+ environment with a compatible pnpm release, or build the frontend on a separate machine.
- Apache `mod_rewrite` and the required `.htaccess` overrides are enabled.
- The host permits document roots outside `public_html`, or supports the safe public-directory copy alternative in section 3.
- The account permits PHP to write to Laravel's `storage` and `bootstrap/cache` directories, and permits outbound connections to your SMTP provider (and to Google's API if AI verification is enabled).
- The host's upload, post-body, execution-time, and memory limits accommodate the application. The report `attachments.*` upload field allows JPEG, JPG, PNG, WEBP, and PDF files up to 5 MiB each; PHP's request limit must allow the multipart request, including multiple attachments.

Do not treat a feature as available merely because it appears in cPanel. Verify it with the commands and browser checks below.

## 2. Layout and domain plan

Use separate frontend and API origins unless the host has explicitly configured and tested a same-origin API path. Example placeholders:

| Purpose | Example | Document root |
|---|---|---|
| Frontend | `https://<FRONTEND_DOMAIN>` | `frontend/dist` |
| Laravel API | `https://<API_DOMAIN>` | `backend/public` |
| Private application checkout | — | `/home/<CPANEL_USER>/apps/open-civic-ai-lab` |

Keep the Git checkout, `.env`, `vendor`, database exports, and uploaded files outside every public document root. Never set a domain's document root to the repository root or to `backend`.

The React app uses `BrowserRouter` without a configured basename, so deploy it at the root of its domain. Deep links such as `/login` require the frontend Apache fallback in section 5.

### If cPanel allows custom document roots

Point the API domain directly to `<APP_ROOT>/backend/public` and the frontend domain to `<APP_ROOT>/frontend/dist`. This is the preferred layout.

### If cPanel forces document roots under `public_html`

Keep the checkout outside `public_html`. Configure an API document root such as `public_html/api` and copy only the contents of `backend/public` there. In the **copied** `index.php`, update the maintenance-file, Composer autoload, and Laravel bootstrap paths to the actual private checkout paths, for example:

```php
if (file_exists($maintenance = '/home/<CPANEL_USER>/apps/open-civic-ai-lab/backend/storage/framework/maintenance.php')) {
    require $maintenance;
}
require '/home/<CPANEL_USER>/apps/open-civic-ai-lab/backend/vendor/autoload.php';
$app = require_once '/home/<CPANEL_USER>/apps/open-civic-ai-lab/backend/bootstrap/app.php';
```

Use these updated paths in place of the corresponding default path statements in the copied front controller; use the actual cPanel username and checkout location. Do not edit the repository's `backend/public/index.php` for this alternative. Copy the Laravel `backend/public/.htaccess` as well. If the host will not permit a private checkout with only the Laravel public directory exposed, stop and ask the host for a supported layout; do not make the application source public as a workaround.

Copy only the built contents of `frontend/dist` into the frontend document root. Add the SPA rewrite rule in section 5 there. Confirm that `.env`, `.git`, PHP source, and uploaded files are not reachable over HTTP.

## 3. Create the cPanel resources

1. Add the frontend and API domains/subdomains and enable HTTPS for both. Configure the DNS records and wait until the host reports valid certificates.
2. Create a MySQL/MariaDB database and a dedicated database user in cPanel. Grant that user access only to this database. Use the exact database host, database name, and username displayed by cPanel; cPanel often prefixes database/user names.
3. Create or choose a private application directory, for example `/home/<CPANEL_USER>/apps/open-civic-ai-lab`.
4. Clone the production branch there, using cPanel Git Version Control or SSH. For SSH:

   ```bash
   mkdir -p /home/<CPANEL_USER>/apps
   cd /home/<CPANEL_USER>/apps
   git clone --branch <PRODUCTION_BRANCH> <GIT_REMOTE_URL> open-civic-ai-lab
   ```

   For a private repository, use the hosting provider's deploy-key workflow. Do not put an access token in the remote URL or in shell history.

## 4. Configure and install the Laravel API

Run these commands from the private checkout. Use the cPanel PHP/Composer binaries that match the website's PHP runtime; the names may differ by host.

```bash
cd /home/<CPANEL_USER>/apps/open-civic-ai-lab/backend
cp .env.example .env
```

Edit `backend/.env` using cPanel's private file editor or a terminal editor. Set all applicable values; the following is a template, not a set of real credentials:

```dotenv
APP_NAME="Open Civic AI Lab"
APP_ENV=production
APP_DEBUG=false
APP_URL=https://<API_DOMAIN>
LOG_LEVEL=warning

DB_CONNECTION=mysql
DB_HOST=<CPANEL_DATABASE_HOST>
DB_PORT=3306
DB_DATABASE=<CPANEL_DATABASE_NAME>
DB_USERNAME=<CPANEL_DATABASE_USER>
DB_PASSWORD=<UNIQUE_DATABASE_PASSWORD>

FRONTEND_URL=https://<FRONTEND_DOMAIN>
SANCTUM_STATEFUL_DOMAINS=<FRONTEND_DOMAIN>
SESSION_DRIVER=database
CACHE_STORE=database
QUEUE_CONNECTION=database
FILESYSTEM_DISK=local

MAIL_MAILER=smtp
MAIL_SCHEME=smtp
MAIL_HOST=<SMTP_HOST>
MAIL_PORT=<SMTP_PORT>
MAIL_USERNAME=<SMTP_USERNAME>
MAIL_PASSWORD=<SMTP_PASSWORD>
MAIL_FROM_ADDRESS=<VERIFIED_SENDER_ADDRESS>
MAIL_FROM_NAME="Open Civic AI Lab"

# Required only when enabling the AI verification integration:
GEMINI_API_KEY=<SERVER_SIDE_API_KEY>
GEMINI_MODEL=gemini-2.5-flash
```

Keep the generated `APP_KEY` in `.env`; do not regenerate it after deployment. `APP_ENV` must be exactly `production`: the custom auth and CSRF cookies are marked `Secure` only in that environment. Keep `APP_DEBUG=false`, and do not put database, mail, app-key, or AI credentials in any `VITE_` variable. Vite variables are public and compiled into browser assets.

The browser uses credentialed API requests, attaches a bearer token held in browser `localStorage`, and also supports the API's host-only `civicwatch_auth` HttpOnly cookie and `XSRF-TOKEN` cookie. The custom auth cookie uses `SameSite=Lax`; it is not shared across unrelated sites. Keep the frontend and API on HTTPS, configure the exact frontend origin in CORS, and verify login from the real production browser origins. Do not describe this application as cookie-only authentication.

**Production CORS gate:** `backend/config/cors.php` currently adds localhost origins and ngrok origin patterns in addition to `FRONTEND_URL`. Setting `FRONTEND_URL` does not remove those entries. Before going live, have the application owner review and tighten the production CORS allow-list in application configuration, then redeploy. That source-code change is intentionally outside this documentation-only deployment task.

Install dependencies and generate the key once:

```bash
composer install --no-dev --optimize-autoloader --no-interaction
composer check-platform-reqs --no-dev
php artisan key:generate
php artisan migrate --force
```

The Composer `setup` script is for development/bootstrap use and also runs migrations and npm tasks; do not use it as a production deployment command. The first migration creates the database-backed sessions table; migrations also create the database cache and jobs tables.

### Do not seed the production database

Do **not** run `php artisan db:seed` or `php artisan db:seed --force` in production. `DatabaseSeeder` creates demo user accounts using a shared, fixed password and inserts sample civic data. This repository does not currently provide a documented production-safe first-admin provisioning command. Arrange and test a trusted, one-time administrator provisioning procedure with the application owner before public launch; do not enable public access until that administrator can sign in. If the demo seeder has already been run, disable or securely reset every demo account before launch.

### File storage and permissions

The current report attachments and verification images use Laravel's private `local` disk at `storage/app/private`. Downloads are served by authenticated API routes. Back up this directory and keep it outside the web document root. A public `storage:link` is not required for these files; do not run it as a routine deployment step.

Ensure PHP can write to `storage` and `bootstrap/cache` using the host's supported ownership/permission setup. Do not use world-writable permissions such as `777`. Keep `.env` private (for example, mode `600` where supported).

## 5. Build and publish the frontend

Pass the production API URL to the build. The current `frontend/.gitignore` does not exclude `.env.production`, so do not create or commit a production environment file in the checkout.

```bash
cd /home/<CPANEL_USER>/apps/open-civic-ai-lab/frontend
corepack pnpm install --frozen-lockfile
VITE_API_BASE_URL="https://<API_DOMAIN>/api" pnpm build
```

The build command runs TypeScript validation and Vite; its output is `frontend/dist`. If Node/pnpm is unavailable on cPanel, build in a controlled environment and upload only the contents of `dist`. Do not upload `node_modules`, source maps unless intentionally required, `.env.production`, or the full frontend checkout to a public document root.

For a frontend hosted at the root of an Apache domain, add this `.htaccess` to the frontend document root so React Router paths resolve to `index.html`:

```apache
Options -Indexes
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteCond %{REQUEST_FILENAME} -f [OR]
    RewriteCond %{REQUEST_FILENAME} -d
    RewriteRule ^ - [L]
    RewriteRule ^ index.html [L]
</IfModule>

<FilesMatch "^\.">
    Require all denied
</FilesMatch>
```

This requires Apache 2.4-compatible directives and allowed `.htaccess` overrides; confirm with the host. Do not place `.env` files in this document root. Apply security headers through cPanel or the host where available; test any Content Security Policy against the working app before enforcing it, and enable HSTS only after HTTPS is fully working for the domain and its subdomains.

## 6. Production update and rollback procedure

Before each release:

1. Schedule a maintenance window if the release includes schema changes.
2. Back up the database through cPanel's backup/phpMyAdmin facility or a host-approved `mysqldump` command. Back up `.env` and `storage/app/private` separately, storing backups outside the public directory.
3. Confirm the production branch and review pending changes. Never discard unknown server-side changes to force a deployment.

For a Git-based update:

```bash
cd /home/<CPANEL_USER>/apps/open-civic-ai-lab
git status --short
git fetch --prune origin
git pull --ff-only origin <PRODUCTION_BRANCH>
```

If `git status` shows local changes, stop and inspect them rather than resetting or overwriting them. Then install/update dependencies, rebuild the frontend, and run migrations:

```bash
cd /home/<CPANEL_USER>/apps/open-civic-ai-lab/backend
composer install --no-dev --optimize-autoloader --no-interaction
php artisan migrate --force
php artisan config:clear
php artisan config:cache
```

Build and publish `frontend/dist` as in section 5. If the API uses a copied public directory, update that copy from `backend/public` and preserve its host-specific `index.php` path edits.

For rollback, restore the previous frontend build and application release, then restore the database backup if the migration changed data or schema incompatibly. Do not run `migrate:rollback` blindly; inspect the migration and confirm a database backup first. Keep the previous `.env` and private uploads intact.

No scheduled tasks or queued email jobs are defined in the current repository. Contact and subscription emails are synchronous, so a queue worker or cPanel cron entry is not required for current behavior. If queued jobs or scheduled commands are added later, deploy and monitor their worker/cron configuration as a separate change.

## 7. Smoke tests

Run API commands from a trusted terminal; do not place secrets in command arguments:

```bash
cd /home/<CPANEL_USER>/apps/open-civic-ai-lab/backend
php artisan migrate:status
php artisan route:list --path=api
curl -sS https://<API_DOMAIN>/api/health
curl -sS -I https://<API_DOMAIN>/up
curl -sS -I https://<FRONTEND_DOMAIN>/
curl -sS -I https://<FRONTEND_DOMAIN>/login
```

The API health endpoint returns JSON. Verify its JSON `status` is `ok` and `database.status` is `connected`; it can return an HTTP success response while reporting a degraded database status, so do not check only the HTTP code. `/up` is Laravel's framework health route.

In a browser on the production frontend domain, verify:

- The home page and a deep link such as `/login` load and refresh without an Apache 404.
- Browser developer tools show API requests going to the HTTPS API URL, with no CORS errors, mixed content, or failed preflight.
- Login, logout, a protected page, and the auth-cookie/CSRF behavior work. Confirm the frontend origin is the intended CORS origin.
- The report `attachments.*` upload field accepts supported file types and rejects files over its 5 MiB per-file limit; authenticated users can retrieve their attachments, and unauthenticated users cannot.
- If email is enabled, perform an actual SMTP delivery test to a controlled mailbox and inspect provider and Laravel logs. A successful request alone is not proof of inbox delivery.
- If AI verification is enabled, test one request and confirm the server can reach the configured provider without exposing the API key in browser assets.

Inspect Laravel logs at `backend/storage/logs` and cPanel's PHP/web-server error logs after testing. Never publish or paste logs that contain private user data, tokens, or environment values.

## 8. SEO/AEO files and ongoing deployment

See the [SEO/AEO strategy](./SEO_AEO_STRATEGY.md) for the public route inventory, crawl/index policy, rendering limitations, and privacy gates. The current Vite build is a client-rendered SPA: it does not generate per-route HTML or metadata. The repo has no frontend `robots.txt` or sitemap, while `backend/public/robots.txt` currently allows all crawlers. Do not treat either the SPA fallback or robots rules as access control.

Before submitting URLs to search engines:

1. Resolve the public API publication/privacy gates documented in the strategy. Do not include petition, hearing, legislative, or other dynamic records until the API enforces public status and returns only approved public fields.
2. Implement route-specific prerendered HTML for pages intended for indexing, including visible content, unique title/description, canonical and robots metadata, social tags, and appropriate structured data. If a route remains client-only, do not claim its content or metadata is reliably available to crawlers.
3. Generate the frontend `robots.txt` and canonical-only `sitemap.xml` as part of the production frontend build. Put frontend static files in `frontend/public/` (or generate them into `dist/`); Vite copies public-directory files to the build output. Do not copy the Laravel API's `backend/public/robots.txt` to the frontend domain.
4. Deploy the finished `frontend/dist` as described above. Confirm the deployment keeps existing static files reachable before the SPA rewrite fallback and does not expose `.env`, source, private uploads, or the checkout.
5. Verify the public frontend `robots.txt`, `sitemap.xml`, representative prerendered route HTML, and API access from the production host before submitting the sitemap in Search Console or Bing Webmaster Tools. Verify domain ownership through DNS when possible; never commit verification tokens or secrets.

If the API is hosted on its own domain, keep raw API URLs out of the frontend sitemap. Consider a host-level `X-Robots-Tag: noindex` policy for raw JSON responses, but do not block API requests needed to render approved public pages. The API's current `robots.txt` allows crawling and does not make any endpoint private; server-side authentication and publication filtering remain required.
