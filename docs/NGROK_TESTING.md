# Ngrok External Testing Guide for Civic Watch

This guide explains how to expose and test the **Civic Watch** application externally using [ngrok](https://ngrok.com/).

---

## 1. Architecture Overview

Civic Watch is structured as a decoupled web application:
- **Backend API:** Laravel 11/13 REST API running via PHP (`backend/`, default port `8000`).
- **Frontend SPA:** React 18 with TypeScript and Tailwind CSS built on Vite 6 (`frontend/`, default port `5173`).
- **Database:** MariaDB/MySQL.

Because the frontend and backend are independent development servers, external testing requires either:
1. **Strategy 1 (Recommended for Ngrok Free Accounts): Single Tunnel via Vite API Proxy**  
   Expose port `5173` through ngrok. The Vite dev server serves the React application and automatically proxies all `/api/*` traffic to Laravel on port `8000`. This requires only **one** ngrok tunnel and completely circumvents cross-origin cookie and CORS restrictions.
2. **Strategy 2: Dual Independent Tunnels**  
   Expose Laravel API on port `8000` and React SPA on port `5173` as two separate tunnels. The frontend directly communicates cross-origin with the backend ngrok domain.

---

## 2. Prerequisites & Setup

### 2.1 Ngrok Installation
Ngrok CLI is installed locally at `/usr/local/bin/ngrok`. Verify the installation:

```bash
ngrok version
```

### 2.2 Authtoken Configuration
Verify your ngrok authtoken is configured (stored in `~/.config/ngrok/ngrok.yml`):

```bash
ngrok config add-authtoken <YOUR_NGROK_AUTHTOKEN>
```

To verify your account details and assigned static domain:
```bash
ngrok config check
```

---

## 3. Strategy 1: Single Tunnel via Vite API Proxy (Recommended)

Ngrok free accounts provide **one static custom domain** (e.g. `*.ngrok-free.dev`) and permit **one concurrent tunnel**. Using Vite's built-in reverse proxy allows external testers to access both the frontend and the backend through this single tunnel.

```
External Tester Browser
         │
         ▼
https://your-domain.ngrok-free.dev (port 5173)
         │
         ├── Assets & Pages  ──► Vite Dev Server (React SPA)
         └── /api/* requests ──► Proxied to http://localhost:8000 (Laravel API)
```

### Step 1: Start the Backend Server
In your first terminal, start the Laravel backend bound to all network interfaces:

```bash
cd backend
php artisan serve --host=0.0.0.0 --port=8000
```

### Step 2: Start the Frontend with Relative API Base
In your second terminal, start Vite with `VITE_API_BASE_URL=/api`:

```bash
cd frontend
VITE_API_BASE_URL=/api npm run dev -- --host 0.0.0.0 --port 5173
```

*(Alternatively, set `VITE_API_BASE_URL=/api` in `frontend/.env`)*.

### Step 3: Start the Ngrok Tunnel
In your third terminal, start the tunnel pointing to Vite (port `5173`):

```bash
ngrok http 5173
```

Ngrok will output your public URL:
```text
Forwarding   https://<your-subdomain>.ngrok-free.dev -> http://localhost:5173
```

### Step 4: Share & Test
1. Share `https://<your-subdomain>.ngrok-free.dev` with external testers.
2. When visiting the URL in a browser for the first time, click **"Visit Site"** on the ngrok free tier interstitial notice.
3. All UI pages and API calls (`/api/thematic-areas`, `/api/participation/petitions`, etc.) will execute seamlessly.

---

## 4. Strategy 2: Dual Independent Tunnels

If you have an ngrok account supporting multiple simultaneous tunnels or two separate domains, you can expose the backend and frontend separately.

```
External Tester Browser
   │                     │
   │ (UI & Static Assets)│ (AJAX API Calls with CORS)
   ▼                     ▼
Frontend Tunnel        Backend Tunnel
https://front.ngrok... https://back.ngrok...
(Port 5173)            (Port 8000)
```

### Step 1: Start Backend & Ngrok Backend Tunnel
Start the backend:
```bash
cd backend
php artisan serve --host=0.0.0.0 --port=8000
```

Start the backend tunnel:
```bash
ngrok http 8000
```
Note the backend public URL (e.g. `https://api-civic.ngrok-free.dev`).

### Step 2: Configure Frontend & Start Frontend Tunnel
In `frontend/.env` (or via environment variable), configure `VITE_API_BASE_URL`:

```env
VITE_API_BASE_URL=https://api-civic.ngrok-free.dev/api
```

Start the frontend server:
```bash
cd frontend
npm run dev -- --host 0.0.0.0 --port 5173
```

Start the frontend tunnel:
```bash
ngrok http 5173
```
Note the frontend public URL (e.g. `https://app-civic.ngrok-free.dev`).

---

## 5. Built-in Compatibility & Security Configurations

The application has been preconfigured for ngrok out-of-the-box.

### 5.1 Dynamic CORS Configuration (`backend/config/cors.php`)
- **Credential Support:** `'supports_credentials' => true` is active for cookies and authentication.
- **Dynamic Origin Patterns:** `allowed_origins_patterns` matches all standard ngrok subdomains:
  ```php
  'allowed_origins_patterns' => [
      '#^https://[a-zA-Z0-9-]+\.ngrok-free\.(app|dev)$#',
      '#^https://[a-zA-Z0-9-]+\.ngrok\.(app|dev|io)$#',
  ],
  ```
  This ensures the requesting origin is dynamically validated and echoed in `Access-Control-Allow-Origin: <origin>` without violating the W3C credentialed wildcard prohibition.
- **Allowed Headers:** Includes `ngrok-skip-browser-warning`, `Authorization`, `X-XSRF-TOKEN`, `X-CSRF-Token`, `Content-Type`, and `Accept`.

### 5.2 Vite Allowed Hosts & Reverse Proxy (`frontend/vite.config.ts`)
Vite 6 enforces strict Host header validation (`allowedHosts`) to prevent DNS rebinding attacks. The configuration permits all ngrok domains:

```typescript
server: {
  port: 5173,
  host: '0.0.0.0',
  allowedHosts: [
    '.ngrok-free.app',
    '.ngrok-free.dev',
    '.ngrok.app',
    '.ngrok.dev',
    '.ngrok.io',
    'localhost',
    '127.0.0.1',
  ],
  proxy: {
    '/api': {
      target: process.env.VITE_BACKEND_PROXY_TARGET || 'http://localhost:8000',
      changeOrigin: true,
      secure: false,
    },
  },
}
```

### 5.3 Ngrok Interstitial Bypass (`frontend/src/services/api.ts`)
Ngrok free domains display an HTML warning page for browser traffic. To prevent AJAX calls from receiving this HTML instead of JSON:
- Axios default headers include `'ngrok-skip-browser-warning': 'true'`.
- `resolveApiBaseUrl()` dynamically handles root URLs, paths with or without `/api`, and relative proxy routes.

### 5.4 Root Multi-Tunnel Config (`ngrok.yml`)
The project includes a root `ngrok.yml` file:

```yaml
version: "2"
tunnels:
  backend:
    proto: http
    addr: 8000
    inspect: true
  frontend:
    proto: http
    addr: 5173
    inspect: true
```

You can start a specific named tunnel with:
```bash
ngrok start --config ngrok.yml backend
# or
ngrok start --config ngrok.yml frontend
```

---

## 6. Authentication Handling Over Ngrok

Civic Watch supports two layers of authentication:
1. **Bearer Token Authentication (Primary & Recommended for External Tunnels):**
   - The user logs in via `POST /api/auth/login`.
   - The API returns a personal access token.
   - The frontend stores the token in `localStorage.civicwatch_token`.
   - The Axios request interceptor attaches `Authorization: Bearer <token>` to all subsequent requests.
   - **Why this matters:** Bearer tokens are unaffected by third-party cookie restrictions or cross-origin domain boundaries.
2. **Double-Submit CSRF Token:**
   - The frontend fetches `/api/auth/csrf-token` to initialize the CSRF cookie and token.
   - The Axios request interceptor attaches `X-XSRF-TOKEN`.

---

## 7. Verification Checklist

Run these commands to verify that your ngrok tunnel is functioning properly.

### 7.1 Verify Backend API via Ngrok
Replace with your actual ngrok URL:

```bash
curl -s -H "ngrok-skip-browser-warning: true" \
  https://your-backend.ngrok-free.dev/api/thematic-areas | jq .
```
**Expected Response:** JSON object with `"success": true` and thematic areas array.

### 7.2 Verify CORS Headers
```bash
curl -s -I -H "Origin: https://your-frontend.ngrok-free.dev" \
  -H "ngrok-skip-browser-warning: true" \
  https://your-backend.ngrok-free.dev/api/thematic-areas
```
**Expected Headers:**
```http
access-control-allow-origin: https://your-frontend.ngrok-free.dev
access-control-allow-credentials: true
```

### 7.3 Verify Preflight (OPTIONS)
```bash
curl -s -I -X OPTIONS \
  -H "Origin: https://your-frontend.ngrok-free.dev" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type, Authorization, X-XSRF-TOKEN, ngrok-skip-browser-warning" \
  https://your-backend.ngrok-free.dev/api/auth/login
```
**Expected Status:** `HTTP/2 204` or `HTTP/1.1 204 No Content` with appropriate `access-control-allow-*` headers.

---

## 8. Troubleshooting

| Symptom | Cause | Solution |
| :--- | :--- | :--- |
| **HTTP 403 Forbidden on Vite Page** | Host header rejected by Vite dev server. | Ensure `allowedHosts` in `vite.config.ts` includes your ngrok domain suffix (`.ngrok-free.dev`, `.ngrok-free.app`). |
| **CORS Error: `No 'Access-Control-Allow-Origin' header`** | Frontend ngrok origin not matched by backend. | Check `backend/config/cors.php`. Ensure `allowed_origins_patterns` matches your ngrok domain or set `FRONTEND_URL` in `backend/.env`. |
| **CORS Error: `Cannot use wildcard when credentials flag is true`** | Backend returned `Access-Control-Allow-Origin: *` while `supports_credentials` is `true`. | Do not use `*` with credentials. The application dynamically reflects the exact validated origin. |
| **API returns HTML instead of JSON** | Ngrok free interstitial warning intercepted the API call. | Ensure the request header `ngrok-skip-browser-warning: true` is included (handled automatically by `api.ts`). |
| **`ERR_CONNECTION_REFUSED`** | Server bound to `127.0.0.1` only. | Ensure servers bind to `0.0.0.0`: `php artisan serve --host=0.0.0.0 --port=8000` and `npm run dev -- --host 0.0.0.0`. |
| **`ERR_NGROK_3200` (Too many tunnels)** | Ngrok free plan allows only 1 simultaneous tunnel. | Use **Strategy 1 (Vite API Proxy)**: expose only port `5173` via ngrok, and let Vite proxy `/api` calls to Laravel on port `8000`. |
| **HTTP 419 Page Expired** | CSRF token missing or mismatch. | In single-tunnel proxy mode, CSRF is same-origin. For dual-tunnel mode, the bearer token in `Authorization` header bypasses stateful web session CSRF requirements. |

---

## 9. Teardown & Returning to Localhost

When external testing is complete:
1. Stop the ngrok tunnel (`Ctrl+C` in the ngrok terminal).
2. Restore standard local frontend configuration:
   ```bash
   cd frontend
   npm run dev
   ```
3. The application will continue functioning on `http://localhost:5173` and `http://localhost:8000` with 100% parity.

