# Navigation Structure & Three-Region Desktop Header

**Document Version:** 1.0.0  
**Project:** Open Civic AI Lab (CivicWatch AI Kenya)  
**Date:** November 2026  
**Status:** Canonical Implementation Specification  

---

## 1. Overview & Architecture

The application navigation architecture has been reorganized to provide a balanced, authoritative, and accessible header across all display resolutions.

The desktop navigation operates on a **Three-Region Grid Architecture**:

```
+---------------------------------------------------------------------------------------------------------------+
|  REGION 1: LEFT          |              REGION 2: CENTRE              |            REGION 3: RIGHT            |
|  Brand & Kenyan Identity |       Primary Navigation Links & Active     |    Authenticated User Actions / CTAs  |
|  CivicWatch AI • KENYA   |  Thematic | Programmes | Alerts | FactCheck | [Bell] [Workspace Pill] [User] [Exit] |
+---------------------------------------------------------------------------------------------------------------+
```

---

## 2. Three-Region Grid Specification

The header container in `frontend/src/components/Navbar.tsx` is structured as:

```tsx
<div className="w-full max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
  <div className="grid grid-cols-[auto_1fr_auto] lg:grid-cols-[auto_1fr_auto] xl:grid-cols-[1fr_auto_1fr] items-center h-16 gap-3 xl:gap-6">
    ...
  </div>
</div>
```

### 2.1 Region 1: Left (Brand Identity)
- **Container:** `<div className="flex items-center justify-start min-w-0">`
- **Contents:**
  - Official high-resolution organization emblem (`logo`).
  - Text Brand: "CivicWatch AI" (`font-black text-navy-950 tracking-tight text-base sm:text-lg`).
  - Sub-brand Badge: "Open Civic AI Lab" (`text-[10px] text-stone-500 font-bold uppercase tracking-wider`).
  - National Badge: "KENYA" (`text-[9px] bg-navy-100 text-navy-900 px-1.5 py-0.2 rounded font-extrabold`).
- **Target Route:** `/` (Homepage).
- **Semantics:** Clean `aria-label="CivicWatch AI Kenya Home"`.

### 2.2 Region 2: Centre (Primary Navigation Links)
- **Container:** `<nav className="hidden lg:flex items-center justify-center gap-1 xl:gap-1.5 flex-wrap" aria-label="Main Navigation">`
- **Column Sizing:**
  - On `xl` displays (>=1280px), the grid track is `auto` bounded by two equal `1fr` tracks, guaranteeing mathematical dead-centering across the entire 1536px header width.
  - On `lg` displays (1024px-1279px), the centre track is `1fr` with `flex justify-center`, preventing item clipping.
- **Navigation Items:**
  1. **Thematic Areas:** `/thematic-areas` (Active on `/thematic-areas*`)
  2. **Programmes:** `/programmes` (Active on `/programmes*`)
  3. **Civic Alerts:** `/alerts` (Active on `/alerts*`)
  4. **Fact Check:** `/verify` (Active on `/verify*`)
  5. **Participate (Dropdown):**
     - Citizens' Petitions (`/participate/petitions`)
     - Budget Hearings (`/participate/hearings`)
     - Legislative Feedback (`/participate/legislation`)
  6. **Roadmap:** `/roadmap` (Active on `/roadmap*`)
  7. **Contact:** `/contact` (Active on `/contact*`)
- **Active State Semantics:**
  - Active items receive: `text-navy-950 font-bold bg-stone-100/80` and `aria-current="page"`.
  - Inactive items receive: `text-stone-700 hover:text-navy-950 hover:bg-stone-50 font-medium`.

### 2.3 Region 3: Right (Actions & User Authentication)
- **Container:** `<div className="flex items-center justify-end gap-2.5 sm:gap-3 shrink-0">`
- **State A: Unauthenticated Visitor (Guest):**
  - "Log In" Button: `/login` (Ghost button with accessible 44px height).
  - "Join CivicWatch" Button: `/register` (High-contrast Navy + Gold CTA with `shadow-xs`).
- **State B: Authenticated User (Citizen, Moderator, Analyst, Liaison, Admin):**
  - **Notification Bell:** Live interactive `NotificationBell` component polling `/api/notifications/unread-count`.
  - **Workspace Access Pill:** Direct quick-switch link to the user's role-specific portal (`/admin`, `/moderator`, `/analyst`, `/county-liaison`, or `/dashboard`) with distinct role badge styling.
  - **User Identity:** Display name with initials avatar.
  - **Logout Action:** Clean sign-out button calling the secure logout workflow.

---

## 3. Mobile and Tablet Drawer (< 1024px)

Below the `lg` breakpoint (1024px), seven full navigation links plus dropdowns and authentication controls cannot fit horizontally without crowding.

- **Trigger:** Accessible hamburger menu toggle button in Region 3 (`min-w-[44px] min-h-[44px]`, `aria-expanded`, `aria-label="Toggle Navigation Menu"`).
- **Drawer Behavior:**
  - Animates smoothly from top of screen below the 64px header.
  - Contains complete, un-truncated navigation hierarchy with clear section dividers:
    - Primary Navigation links (Thematic Areas, Programmes, Alerts, Fact Check, Roadmap, Contact).
    - Public Participation submenu (Petitions, Hearings, Legislative Memoranda).
    - Authentication CTAs or logged-in user profile block with one-tap logout.
  - All touch targets in the mobile drawer have explicit `min-h-[44px]` touch height.
  - Closes automatically on route navigation or backdrop touch.
