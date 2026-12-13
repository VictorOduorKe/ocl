# Organisational Tree Hero: Architecture, Design & Verification
## Open Civic AI Lab (CivicWatch AI Kenya)

**Document Reference**: `docs/ORGANISATIONAL_TREE_HERO.md`  
**Governing Standard**: Full-Width Technology-Inspired Organisational Tree Hero  
**Implementation Date**: November 2026  
**Status**: Implemented, Verified & Documented  

---

### 1. Architectural & Design Decisions

#### 1.1 Metaphor: The Living Civic Technology Tree
Rather than a conventional static banner, the homepage hero was redesigned into a full-width, technology-inspired organisational tree. This communicates the organisation's mission as a living, digital public infrastructure rooted in constitutional principles and branching out to serve citizens across Kenya:

- **Roots (Constitutional Foundation & Values)**:
  - Cybernetic pathways rooted in the bedrock of Kenyan sovereignty.
  - Represents **Article 35** (Access to Information), **Article 119** (Right to Petition), **Devolved Oversight**, and **Public Trust**.
- **Trunk (Identity & Sovereign Core)**:
  - Vertical central highway representing **Open Civic AI Lab** and the **CivicWatch AI Sovereign Core**, pulsing with live civic data.
- **Three Main Branches (Thematic Pillars)**:
  - Branch 1: **Technology and Society** (Pillar 4.1, Cyan/Sky cybernetic circuit, 6 Focus Areas).
  - Branch 2: **Good Governance and Leadership** (Pillar 4.2, Sovereign Gold circuit, 6 Focus Areas).
  - Branch 3: **Culture and Heritage** (Pillar 4.3, Emerald/Green circuit, 5 Focus Areas).
- **Foliage & Buds**:
  - Secondary circuit traces and glowing node buds representing the 17 areas of focus and grassroots operational programmes.

#### 1.2 Functional Navigation over Decorative Artwork
- Each branch node is an active, keyboard-accessible navigation link (`<Link to="/thematic-areas/:slug">`).
- Clicking or pressing `Enter` on any branch immediately navigates to that thematic area's dedicated public page.
- Direct navigation avoids unnecessary accordion expands, ensuring immediate user access.
- On hover or keyboard focus, the hovered branch illuminates while non-targeted branches subtly dim, focusing user attention.

---

### 2. Component Structure

```
frontend/src/
  ├── components/
  │    ├── HeroSection.tsx              # Full-width Hero container with clean backdrop and copy
  │    └── OrganisationalTree.tsx       # SVG & HTML-in-SVG interactive tree component
  └── pages/
       └── LandingPage.tsx              # Mounts HeroSection at top of homepage
```

#### Component Responsibilities:
1. **`HeroSection.tsx`**:
   - Manages API fetch from `thematicAreaApi.getThematicAreas()`.
   - Renders left-column content:
     - Pill badge: `Sovereign Digital Public Infrastructure`.
     - Organisational Headline: `Sovereign Civic Intelligence. Rooted in Public Trust.`
     - Approved mission statement.
     - Trust points: `17 Article 4 Areas of Focus`, `Article 35 & 119 Grounded`, `SHA-256 Chained Civic Ledger`.
     - Primary CTA: `Explore Our Work` (smooth scroll to thematic areas).
     - Secondary CTA: `Get Involved` (links to `/reports/new`).
   - Renders right-column: `OrganisationalTree`.

2. **`OrganisationalTree.tsx`**:
   - Encapsulates scalable SVG (`viewBox="0 0 860 660"`).
   - Dynamically binds database thematic areas by slug (`technology-and-society`, `good-governance-and-leadership`, `culture-and-heritage`).
   - Renders interactive `<foreignObject>` cards containing semantic `<Link>` components, icon badges, and live focus-area counts.
   - Provides responsive mobile companion cards below SVG for screen widths under 768px.

---

### 3. Database Dependencies & API Integration

- **Source of Truth**: `thematic_areas` and `focus_areas` tables.
- **Endpoint**: `GET /api/thematic-areas`
- **Controller**: `ThematicAreaController::index()`
- **Output Structure**:
  ```json
  {
    "success": true,
    "data": [
      {
        "id": 1,
        "name": "Technology and Society",
        "slug": "technology-and-society",
        "icon": "Cpu",
        "display_order": 1,
        "is_active": true,
        "focus_areas_count": 6,
        "focus_areas": [...]
      },
      {
        "id": 2,
        "name": "Good Governance and Leadership",
        "slug": "good-governance-and-leadership",
        "icon": "ShieldCheck",
        "display_order": 2,
        "is_active": true,
        "focus_areas_count": 6,
        "focus_areas": [...]
      },
      {
        "id": 3,
        "name": "Culture and Heritage",
        "slug": "culture-and-heritage",
        "icon": "Landmark",
        "display_order": 3,
        "is_active": true,
        "focus_areas_count": 5,
        "focus_areas": [...]
      }
    ]
  }
  ```
- **Zero Hardcoding**: The tree pulls actual names, slugs, and focus area counts directly from the backend response.

---

### 4. Navigation Mapping

| Tree Branch Node | Target Route | Purpose |
|---|---|---|
| **Technology and Society** | `/thematic-areas/technology-and-society` | Deep-dive into 6 tech focus areas (Digital Rights, GBV, AI ethics) |
| **Good Governance and Leadership** | `/thematic-areas/good-governance-and-leadership` | Deep-dive into 6 governance focus areas (Accountability, Oversight) |
| **Culture and Heritage** | `/thematic-areas/culture-and-heritage` | Deep-dive into 5 heritage focus areas (Preservation, Arts, Indigenous) |
| **Explore Our Work CTA** | `#thematic-areas` (or `/thematic-areas`) | Explores all thematic pillars and programmes |
| **Get Involved CTA** | `/reports/new` | Direct citizen submission pathway |

---

### 5. Animation Architecture & Reduced Motion

The tree implements a staged, calm animation sequence that stabilizes permanently:

1. **Roots Phase** (`0s - 1.2s`): `stroke-dashoffset` path-drawing of foundation roots.
2. **Trunk Phase** (`0.3s - 1.7s`): Central mission data highway draws upward.
3. **Branches Phase** (`0.6s - 2.0s`): Three thematic branches curve into position.
4. **Nodes Phase** (`1.1s - 1.9s`): Gateway cards fade in with smooth translate.
5. **Circuit Flow** (`Continuous`): Subtle 3-second data pulses along circuit paths.
6. **Interaction**: Hovering or focusing a branch dims opposing branches to `opacity: 0.35` and enlarges the active branch stroke.
7. **Accessibility (`prefers-reduced-motion: reduce`)**:
   - All keyframe animations and transitions are bypassed immediately.
   - The final, static tree state is rendered instantly without layout shift.

---

### 6. Responsive Behaviour

- **Desktop (>= 1024px)**:
  - 12-column grid layout: 5 cols for headline/mission/CTAs, 7 cols for the SVG tree.
  - Interactive SVG tree is the dominant visual element.
- **Tablet (768px - 1023px)**:
  - Content stacks cleanly above the tree.
  - Tree scales proportionally with `aspect-[860/660]` and maintains full touch targets.
- **Mobile (< 768px)**:
  - The SVG tree scales to fit viewport width.
  - Below the tree, 3 high-contrast, large-hit-target navigation cards render to ensure effortless touch interaction (min 48px height) on mobile devices without pinching or zooming.

---

### 7. Accessibility (WCAG 2.1 AA Compliance)

- **Semantic HTML**: `<section>`, `<nav>`, `<h1>`, `<p>`, `<Link>`, `<svg role="img">`.
- **Keyboard Navigation**: Users can navigate between thematic area nodes using `Tab` and `Shift+Tab`.
- **Focus Rings**: High-contrast, visible focus rings (`focus:ring-4`) on all interactive nodes.
- **Screen Reader Support**:
  - SVG carries descriptive `aria-label`.
  - Links include explicit `aria-label` stating pillar name and focus area count.
- **Color Contrast**: All text satisfies WCAG AA (>= 4.5:1 against light background).

---

### 8. Verification & Test Results

1. **PHPUnit Automated Test Suite**:
   ```
   Tests: 20 passed (100%)
   Assertions: 200 passed
   Duration: 1.95s
   ```
   - Verified active thematic areas, focus areas, and counts match Article 4 mandate.
   - `GET /api/thematic-areas` verified returning exact `focus_areas_count` (6, 6, 5).

2. **Frontend TypeScript & Bundler Verification**:
   - `npm run build`: **0 TypeScript / Vite errors**.
   - Transformed 2,193 modules cleanly.
