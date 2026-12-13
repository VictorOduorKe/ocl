# Technology-Inspired Organisational Tree Hero – Architecture & Implementation Plan
**Document ID:** DOC-HERO-TREE-001  
**Project:** Open Civic AI Lab (CivicWatch AI Kenya)  
**Date:** November 21, 2026  
**Status:** Audit Completed – Implementation in Progress  

---

## 1. System Audit & Baseline Findings

### 1.1 Existing Homepage & Hero Components
- **Current File:** `frontend/src/components/HeroSection.tsx` embedded in `frontend/src/pages/LandingPage.tsx`.
- **Current Structure:** Fixed-width container with a text-heavy layout, static checklist items, and basic CTA buttons (`/reports/new` and `/verify`).
- **Gaps:** 
  - Did not feature the full-width technology-inspired organisational tree.
  - Did not provide direct, intuitive visual navigation to the organisation’s three Article 4 thematic pillars.
  - Lacked interactive SVG architecture connecting roots (vision/values), trunk (mission/identity), and branches (thematic areas).

### 1.2 Design System & Design Tokens
- **Colour Palette:**
  - `navy-950` (`#030712` / `#0a1128`), `navy-900` (`#0f172a`), `navy-800` (`#1e293b`)
  - `gold-500` (`#eab308`), `gold-600` (`#ca8a04`), `gold-400` (`#facc15`)
  - `emerald-600` / `emerald-500` (Governance & integrity indicators)
  - `blue-600` / `blue-500` (Technology & society indicators)
  - `amber-600` / `amber-500` (Culture & heritage indicators)
  - `slate-50` (Hero clean light background), `slate-100`, `slate-200`, `slate-300`, `slate-700`, `slate-900`
- **Typography:** Inter / system sans-serif font stack with heavy contrast weights (`font-black`, `font-extrabold`, `font-bold`).
- **Icons:** Lucide React icons (`Cpu`, `Landmark`, `Palette`, `Shield`, `ArrowRight`, `CheckCircle2`, `Sparkles`).

### 1.3 Thematic Area Database & API Layer
- **Eloquent Models:** `ThematicArea`, `FocusArea`, `Programme` in `backend/app/Models/`.
- **Backend API:** `GET /api/thematic-areas` implemented in `ThematicAreaController@index`.
  - Returns active thematic areas in ascending `display_order`.
  - Includes nested active `focusAreas` with focus area counts and published `programmes_count`.
  - Total metadata: 3 thematic areas, 17 focus areas.
- **Frontend Service:** `thematicApi.getThematicAreas()` in `frontend/src/services/api.ts`.
- **Public Navigation Destination:** `frontend/src/pages/ThematicAreasPage.tsx` (`/thematic-areas?tab=<slug>`).
  - Active tab syncs with `?tab=technology-and-society`, `?tab=good-governance-and-leadership`, `?tab=culture-and-heritage`.

---

## 2. Proposed Architectural Redesign

```mermaid
flowchart TD
    subgraph Backend Data Layer
        DB_TA[("thematic_areas (3 Pillars)")] --> API["GET /api/thematic-areas"]
        DB_FA[("focus_areas (17 Areas)")] --> API
    end

    subgraph Frontend Hero Component
        API --> HERO["TechTreeHero Component"]
        HERO --> LEFT["Left Area: Headline, Mission & CTAs"]
        HERO --> SVG["Right Area: Interactive SVG Organisational Tree"]
        
        SVG --> ROOTS["Roots: Article 35, Article 119, Sovereign DPI, Public Trust"]
        SVG --> TRUNK["Trunk: Open Civic AI Lab / CivicWatch AI Kenya"]
        SVG --> B1["Branch 1: Technology & Society (6 Focus Areas)"]
        SVG --> B2["Branch 2: Good Governance & Leadership (6 Focus Areas)"]
        SVG --> B3["Branch 3: Culture & Heritage (5 Focus Areas)"]
    end

    subgraph Navigation Routing
        B1 -->|Click / Keyboard| NAV1["/thematic-areas?tab=technology-and-society"]
        B2 -->|Click / Keyboard| NAV2["/thematic-areas?tab=good-governance-and-leadership"]
        B3 -->|Click / Keyboard| NAV3["/thematic-areas?tab=culture-and-heritage"]
    end
```

---

## 3. Tree Illustration & Interactive SVG Specifications

### 3.1 Anatomical Structure
1. **Roots (Foundation & Constitutional Mandate):**
   - Circuit-inspired root traces spreading across the bedrock base.
   - Root nodes representing foundational anchors:
     - *Article 35:* Access to Information
     - *Article 119:* Right to Petition
     - *Sovereign Architecture:* Chained SHA-256 Ledger & Public Trust
     - *Open Public Infrastructure:* Inclusive citizen access
2. **Trunk (Core Identity & Mission):**
   - Central ascending conduits representing the core lab platform.
   - Vertical data pulse animations signaling the flow of civic information from citizens into public impact.
   - Central plaque/emblem: `Open Civic AI Lab` / `CivicWatch AI Kenya`.
3. **Three Major Thematic Branches:**
   - **Branch 1 (Left / Cyber-Blue):** *Technology and Society*
     - Navigates to `/thematic-areas?tab=technology-and-society`
     - Terminal node pill displaying dynamic focus-area count from API (6 Focus Areas).
     - Sub-branch twigs representing Digital Rights, Cybersecurity, Innovation, Digital Inclusion, GBV Protection, and Tech Rights.
   - **Branch 2 (Center / Emerald-Green):** *Good Governance and Leadership*
     - Navigates to `/thematic-areas?tab=good-governance-and-leadership`
     - Terminal node pill displaying dynamic focus-area count from API (6 Focus Areas).
     - Sub-branch twigs representing Social Accountability, Democratic Participation, Youth Leadership, Civic Education, Leadership Ethics, and Policy Advocacy.
   - **Branch 3 (Right / Amber-Gold):** *Culture and Heritage*
     - Navigates to `/thematic-areas?tab=culture-and-heritage`
     - Terminal node pill displaying dynamic focus-area count from API (5 Focus Areas).
     - Sub-branch twigs representing Cultural Identity, Arts & Creative Expression, Heritage Protection, Cultural Entrepreneurship, and Intercultural Exchange.
4. **Leaves & Data Nodes:**
   - Delicate circuit nodes, hexagonal leaf glyphs, and pulse lights accenting branch tips.

---

## 4. Interaction, Animation & Accessibility Specifications

### 4.1 Staged Animation Sequence
1. **Stage 1 (0.0s - 0.4s):** Root circuits illuminate and trace into the base.
2. **Stage 2 (0.3s - 0.7s):** Central trunk data conduits rise upward.
3. **Stage 3 (0.6s - 1.1s):** The three thematic branches diverge smoothly.
4. **Stage 4 (1.0s - 1.5s):** Terminal pillar nodes and decorative leaves illuminate.
5. **Stage 5:** Stable idle state with subtle ambient data flow pulses.

### 4.2 Interactive States
- **Hover State:** Hovering over a branch illuminates only that branch's circuit paths, node card, and leaves, while gently dimming the sibling branches (40% opacity).
- **Keyboard Navigation:**
  - Each branch node has `tabIndex={0}`, `role="link"`, and descriptive `aria-label`.
  - Focus triggers a high-contrast focus ring (`ring-2 ring-gold-500`) and the active illumination state.
  - Supports `Enter` and `Space` key activations to trigger navigation.
- **Prefers-Reduced-Motion:**
  - Uses CSS media query `@media (prefers-reduced-motion: reduce)`.
  - Disables staged delays and continuous pulses, presenting the complete tree in its steady illuminated state immediately.

### 4.3 Responsive Strategy
- **Desktop (>=1024px):** Full-width split hero: Headline, mission, foundation badges, and CTAs on the left; dominant interactive SVG tree on the right.
- **Tablet (768px - 1023px):** Compact scaling of the SVG tree with readable font labels and adjusted padding.
- **Mobile (<768px):** Vertically stacked layout. The top section presents the headline and CTAs, followed by an optimized compact tree graphic and three large, touch-accessible thematic area cards (`min-h-[48px]` touch targets) to ensure maximum usability and readability on small viewports.

---

## 5. Verification & Testing Results

1. **Frontend Production Build:**
   - Command: `cd frontend && npm run build`
   - Result: 2,191 modules transformed, 0 TypeScript errors, bundle compiled in `dist/`.
2. **Backend Regression Test Suite:**
   - Command: `cd backend && php artisan test`
   - Result: 29 tests passed, 332 assertions (100% PASS).
3. **Responsive Viewport Validation:**
   - Desktop (1440px / 1280px): Full-width hero with balanced text and dominant interactive SVG tree.
   - Tablet (768px - 1024px): Balanced scale, accessible hit targets, no overlapping text.
   - Mobile (375px - 640px): Stacked layout with interactive tree plus 3 touch-friendly navigation cards (`min-h-[52px]`) for seamless navigation on touchscreens.
4. **Accessibility & Reduced Motion:**
   - Fully keyboard accessible (`tabIndex={0}`, Enter / Space triggers navigation to `/thematic-areas?tab=<slug>`).
   - `prefers-reduced-motion` fully supported via CSS media queries in `frontend/src/index.css`.

