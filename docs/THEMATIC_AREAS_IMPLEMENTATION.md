# Thematic Areas & Programmes Implementation Reference
## Sovereign Civic Intelligence & Public Participation Infrastructure

**Document Reference**: `docs/THEMATIC_AREAS_IMPLEMENTATION.md`  
**Governing Standard**: Article 4 – Thematic Areas and Programmes  
**Implementation Date**: November 2026  
**Status**: Fully Implemented & Verified  

---

### 1. Conceptual & Logical Hierarchy

The application has been extended to support the authoritative organisational hierarchy specified in Article 4 without modifying or replacing existing working components:

```
Organisation (Open Civic AI Lab)
  |
  +-- Thematic Areas (3 Principal Pillars)
        |
        +-- Official Unabridged Definitions
        |
        +-- Areas of Focus (17 Codified Priorities)
              |
              +-- Associated Operational Programmes (Many-to-Many Relational Pivots)
              |
              +-- Public Verification & Civic Action Gateways
```

1. **A Thematic Area** contains multiple Focus Areas (one-to-many relationship).
2. **A Focus Area** belongs to exactly one Thematic Area and can be associated with multiple operational Programmes.
3. **A Programme** can be associated with multiple Thematic Areas and multiple Focus Areas via relational pivot tables (`programme_thematic_area` and `programme_focus_area`).
4. **Authenticity Guarantee**: In strict accordance with the mandate, no fabricated programmes were created merely to populate the interface. When an area has no active programmes, accessible empty states inform the user that only accredited, active programmes are displayed.

---

### 2. Article 4 Content Representation

#### 4.1 Technology and Society (`technology-and-society`)
- **Official Definition**:
  > Technology and Society focuses on the relationship between technological development and social wellbeing. It promotes the responsible, inclusive and ethical use of technology to advance social development, innovation and community empowerment.
  > 
  > The Organisation recognises technology as a tool for social transformation, advocacy, education, protection and public participation.
- **Codified Areas of Focus**:
  1. `digital-rights-and-safety`: *Digital Rights and Safety* – Promoting awareness and protection of digital rights, online safety, privacy and data protection.
  2. `cybersecurity-and-digital-literacy`: *Cybersecurity and Digital Literacy* – Educating communities on cybersecurity, responsible technology use, digital skills and emerging technological threats.
  3. `technology-and-innovation`: *Technology and Innovation* – Promoting innovation, digital solutions and technology-driven approaches to addressing community challenges.
  4. `digital-inclusion`: *Digital Inclusion* – Advocating for equitable access to technology, digital information and opportunities.
  5. `gender-based-violence-gbv`: *Gender-Based Violence (GBV)* – Promoting prevention, awareness, protection, advocacy and referral services addressing gender-based violence, including online harassment, cyberbullying, technology-facilitated abuse, sexual exploitation and other forms of violence.
  6. `digital-rights-and-technology`: *Digital Rights and Technology* – Promoting the protection of human rights in the digital environment and addressing abuses arising from the misuse of technology.

> **Content Distinction Rule Enforced**: `Digital Rights and Safety` and `Digital Rights and Technology` are separately modeled and maintained with distinct database records, slugs, and admin management controls.

#### 4.2 Good Governance and Leadership (`good-governance-and-leadership`)
- **Official Definition**:
  > Good Governance and Leadership focuses on promoting transparency, accountability, democratic participation, ethical leadership and responsible decision-making in public institutions and society.
  > 
  > The Organisation seeks to strengthen citizen participation and develop responsible leaders who contribute to democratic governance and social transformation.
- **Codified Areas of Focus**:
  1. `social-accountability`: *Social Accountability* – Promoting transparency, public oversight, responsible use of public resources and accountability in governance.
  2. `democratic-participation`: *Democratic Participation* – Encouraging meaningful citizen participation in democratic processes, public affairs and policy development.
  3. `youth-leadership-and-empowerment`: *Youth Leadership and Empowerment* – Developing ethical, responsible and transformative leadership among young people.
  4. `civic-education-and-engagement`: *Civic Education and Engagement* – Increasing public awareness of governance, constitutional rights, democratic responsibilities and civic processes.
  5. `leadership-integrity-and-ethics`: *Leadership Integrity and Ethics* – Promoting integrity, responsible leadership, professionalism and ethical decision-making.
  6. `policy-advocacy`: *Policy Advocacy* – Supporting evidence-based advocacy, research and constructive engagement with public institutions.

#### 4.3 Culture and Heritage (`culture-and-heritage`)
- **Official Definition**:
  > Culture and Heritage focuses on the protection, preservation, promotion and development of cultural identity, traditions, historical heritage and artistic expression.
  > 
  > The Organisation recognises culture as an important foundation for identity, social cohesion, creativity and community development.
- **Codified Areas of Focus**:
  1. `cultural-identity-and-preservation`: *Cultural Identity and Preservation* – Promoting appreciation, documentation and preservation of cultural traditions, languages and identities.
  2. `arts-and-creative-expression`: *Arts and Creative Expression* – Supporting artistic talent, creativity and cultural expression through arts, music, literature, performance and other creative platforms.
  3. `cultural-heritage-protection`: *Cultural Heritage Protection* – Promoting the protection and preservation of historical sites, monuments, artefacts and intangible cultural heritage.
  4. `cultural-development-and-entrepreneurship`: *Cultural Development and Entrepreneurship* – Supporting creative industries, cultural innovation and entrepreneurship as opportunities for social and economic development.
  5. `cultural-awareness-and-exchange`: *Cultural Awareness and Exchange* – Promoting intercultural dialogue, diversity, understanding and appreciation of different communities.

---

### 3. Sensitive Content & GBV Safeguards (Phase Six Compliance)

In accordance with Phase Six instructions:
- The public-facing presentation for Gender-Based Violence explicitly communicates organizational commitment to prevention, awareness, protection, advocacy, and referral linkages.
- Focus is maintained on online harassment, cyberbullying, tech-facilitated abuse, and sexual exploitation.
- No fabricated referral partners or emergency phone numbers are published.
- No claims of unverified clinical counselling or protection services are made.
- Strict data confidentiality safeguards are maintained with zero unsolicited collection of personal survivor data.

---

### 4. Database Architecture & Models

#### Database Tables
1. `thematic_areas`:
   - `id`: unsignedBigInteger primary key
   - `name`: string(255) unique
   - `slug`: string(255) unique
   - `definition`: text (stores unabridged official definition)
   - `description`: text nullable
   - `icon`: string(64) nullable
   - `display_order`: integer default 0
   - `is_active`: boolean default true
   - `created_at`, `updated_at`
2. `focus_areas`:
   - `id`: unsignedBigInteger primary key
   - `thematic_area_id`: foreignId constrained to `thematic_areas(id)`
   - `name`: string(255)
   - `slug`: string(255) unique
   - `description`: text
   - `display_order`: integer default 0
   - `is_active`: boolean default true
   - `created_at`, `updated_at`
   - Unique constraint: `[thematic_area_id, name]`
3. `programmes`:
   - `id`: unsignedBigInteger primary key
   - `title`: string(255)
   - `slug`: string(255) unique
   - `summary`: text nullable
   - `description`: longText nullable
   - `status`: enum('PLANNED', 'ACTIVE', 'COMPLETED', 'ON_HOLD', 'ARCHIVED') default 'ACTIVE'
   - `lead_person_or_team`: string(255) nullable
   - `contact_email`: string(255) nullable
   - `target_audience`: string(255) nullable
   - `coverage_area`: string(255) nullable
   - `start_date`: date nullable
   - `end_date`: date nullable
   - `is_featured`: boolean default false
   - `is_active`: boolean default true
   - `display_order`: integer default 0
4. `programme_thematic_area`:
   - `programme_id`, `thematic_area_id`
5. `programme_focus_area`:
   - `programme_id`, `focus_area_id`

#### Eloquent Models
- `App\Models\ThematicArea`: `focusAreas()`, `programmes()`, `scopeActive()`, `scopeOrdered()`
- `App\Models\FocusArea`: `thematicArea()`, `programmes()`, `scopeActive()`, `scopeOrdered()`
- `App\Models\Programme`: `thematicAreas()`, `focusAreas()`, `scopeActive()`, `scopeFeatured()`, `scopeOrdered()`

---

### 5. API Endpoints Catalog

#### Public Endpoints
| Verb | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/thematic-areas` | List active thematic areas with active focus areas and programme counts |
| `GET` | `/api/thematic-areas/{identifier}` | Retrieve single thematic area by slug or id with focus areas & programmes |
| `GET` | `/api/thematic-areas/{identifier}/focus-areas` | List focus areas belonging to a thematic area |
| `GET` | `/api/focus-areas` | List all active focus areas with parent thematic areas |
| `GET` | `/api/focus-areas/{identifier}` | Retrieve single focus area by slug or id |
| `GET` | `/api/programmes` | Paginated public programmes with filtering by `thematic_area`, `focus_area`, `status`, `search` |
| `GET` | `/api/programmes/{identifier}` | Retrieve single programme dossier |

#### Admin Endpoints (`auth:sanctum`, `role:Admin`)
| Verb | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/admin/thematic-areas` | List all thematic areas (including inactive) with counts |
| `POST` | `/api/admin/thematic-areas` | Create new thematic area (audited) |
| `GET` | `/api/admin/thematic-areas/{id}` | Retrieve thematic area management details |
| `PUT` | `/api/admin/thematic-areas/{id}` | Update thematic area definition / details (audited) |
| `PATCH` | `/api/admin/thematic-areas/{id}/toggle-status` | Activate / deactivate visibility (audited) |
| `DELETE` | `/api/admin/thematic-areas/{id}` | Safe deletion (fails with 422 if child records exist) |
| `GET` | `/api/admin/focus-areas` | List all focus areas with parent thematic area |
| `POST` | `/api/admin/focus-areas` | Create focus area (audited) |
| `GET` | `/api/admin/focus-areas/{id}` | Retrieve focus area management details |
| `PUT` | `/api/admin/focus-areas/{id}` | Update focus area details (audited) |
| `PATCH` | `/api/admin/focus-areas/{id}/toggle-status` | Activate / deactivate visibility (audited) |
| `DELETE` | `/api/admin/focus-areas/{id}` | Safe deletion (fails with 422 if associated with programmes) |
| `GET` | `/api/admin/programmes` | List all operational programmes with filters |
| `POST` | `/api/admin/programmes` | Create programme and sync relational pivots (audited) |
| `GET` | `/api/admin/programmes/{id}` | Retrieve programme management details |
| `PUT` | `/api/admin/programmes/{id}` | Update programme and sync relational pivots (audited) |
| `PATCH` | `/api/admin/programmes/{id}/toggle-status` | Activate / deactivate visibility (audited) |
| `DELETE` | `/api/admin/programmes/{id}` | Delete programme and detach relations (audited) |

---

### 6. Administrative Interface & Audit Logging

- **Thematic Area Management (`/admin/thematic-areas`)**: Full CRUD interface with live preview, definition editor, status toggle, and safety validation.
- **Focus Area Management (`/admin/focus-areas`)**: Management of all 17 focus areas, filtering by parent pillar, status toggle, and referential integrity protection.
- **Programme Management (`/admin/programmes`)**: Full programmatic management with multi-select association to thematic areas and focus areas.
- **Cryptographic Audit Ledger**: Every administrative creation, modification, status toggle, and deletion generates a tamper-evident audit record hashed with `SHA-256` in `AuditService::logEvent()`.

---

### 7. Public User Experience & Accessibility

- **Homepage Section (`ThematicAreasSection.tsx`)**: High-visibility section directly introducing the Article 4 mandate, full definitions, and key focus highlights.
- **Public Directory (`ThematicAreasPage.tsx`)**: Full catalog of Article 4.1, 4.2, and 4.3 with official unabridged definitions and all 17 priorities.
- **Detail Views (`ThematicAreaDetailPage.tsx`)**: In-depth view for each thematic area, focus area priorities, and linked operational programmes.
- **Programmes Portal (`ProgrammesPage.tsx` & `ProgrammeDetailPage.tsx`)**: Searchable, filterable civic program directory with empty state handling.
- **Navigation Integration**: Linked across `Navbar.tsx` (desktop & mobile) and `Footer.tsx`.
- **Accessibility & Responsiveness**: Fully responsive across mobile, tablet, and desktop viewports, with WCAG-compliant color contrast, semantic HTML, and ARIA labels.

