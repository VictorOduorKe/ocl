# Social Media Management Guide
## Open Civic AI Lab (CivicWatch AI Kenya)

**Document Reference**: `docs/SOCIAL_MEDIA_MANAGEMENT.md`  
**Status**: Production Ready  
**Last Updated**: November 2026  

---

### 1. Overview
The Social Media Management module allows administrators to configure, order, activate, and deactivate verified digital platforms for Open Civic AI Lab. Supported platforms are rendered dynamically across the footer and contact pages.

---

### 2. Supported Platforms & Vector Icons
The system ships with vector SVG definitions for 11 officially supported channels:

1. **TikTok** (`tiktok`)
2. **X / Twitter** (`x`, `twitter`)
3. **Instagram** (`instagram`)
4. **YouTube** (`youtube`)
5. **LinkedIn** (`linkedin`)
6. **Facebook** (`facebook`)
7. **WhatsApp Channel** (`whatsapp`)
8. **Telegram Channel** (`telegram`)
9. **Threads** (`threads`)
10. **Pinterest** (`pinterest`)
11. **GitHub** (`github`)

#### Security Architecture for Icons
To prevent Cross-Site Scripting (XSS), SVG markup is **never stored as raw executable HTML in the database**. Instead:
- The database stores canonical platform keys (e.g. `x`, `youtube`, `github`).
- The frontend component `SocialMediaIcon.tsx` safely compiles crisp SVG vectors client-side.
- All outbound external links include `target="_blank" rel="noopener noreferrer"`.

---

### 3. Database Schema: `social_media_accounts`

| Column | Type | Nullable | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | No | Primary Key |
| `platform` | `VARCHAR(50)` | No | Platform identifier (`x`, `tiktok`, etc.) |
| `platform_label` | `VARCHAR(100)` | No | User-facing display title |
| `account_url` | `VARCHAR(255)` | No | Valid external URL (`https://...`) |
| `handle_or_account_name` | `VARCHAR(100)` | Yes | Handle identifier (e.g. `@CivicWatchKenya`) |
| `display_order` | `INT` | No | Ordering weight (Ascending) |
| `is_active` | `BOOLEAN` | No | Active state (Default true) |
| `created_at` / `updated_at` | `TIMESTAMP` | Yes | Audit timestamps |

---

### 4. API Endpoints

#### 4.1 Public Endpoints
- **`GET /api/organisation/social-media`**: Returns all active social media accounts sorted by `display_order` ASC.

#### 4.2 Admin Endpoints (Role = 'Admin')
- **`GET /api/admin/social-media`**: Returns all configured accounts (active and inactive).
- **`POST /api/admin/social-media`**: Creates a new social account.
- **`PUT /api/admin/social-media/{id}`**: Updates existing account details and display order.
- **`PATCH /api/admin/social-media/{id}/toggle-status`**: Toggles `is_active`.
- **`DELETE /api/admin/social-media/{id}`**: Permanently removes an account.

---

### 5. Frontend UI Components
- **`SocialMediaIcon.tsx`**: Renders pure SVG vector matching the platform key.
- **`SocialMediaLinks.tsx`**: Fetches active links from the database and renders in `'footer'`, `'card'`, or `'inline'` variations.
- **`AdminSocialMediaPage.tsx`** (`/admin/social-media`): Admin CRUD interface with modal, order sorting, and quick status toggle.

