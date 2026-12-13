# Responsive Layout Guidelines and Container Architecture

**Document Version:** 1.0.0  
**Project:** Open Civic AI Lab (CivicWatch AI Kenya)  
**Date:** November 2026  
**Status:** Canonical Implementation Standard  

---

## 1. Core Principles

The Open Civic AI Lab user interface is built on five core architectural principles:

1. **Effective Viewport Utilization:** Content must dynamically adapt to high-resolution widescreen monitors (1440px to 1920px+) without leaving excessive empty gutters, while preventing uncomfortably long lines of text.
2. **True Geometric Alignment:** Header and navigation elements must maintain geometric balance; central navigation links must remain strictly dead-centered regardless of dynamic sibling widths.
3. **Typographic Readability:** Prose content, articles, and long-form reading passages must never exceed 75 characters per line (optimal range: 45-75 cpl, `max-w-2xl` to `max-w-3xl`).
4. **Ergonomic Forms and Data Grids:** Data tables and analytical dashboards expand across the full 1536px canvas, while interactive input forms are constrained to ergonomic widths (`max-w-xl` to `max-w-3xl`) to prevent horizontal eye fatigue.
5. **Universal Accessibility (WCAG AAA):** All interactive targets must satisfy minimum 44×44px hit dimensions, clear high-contrast focus rings, and full keyboard navigation.

---

## 2. Standard Container Tokens

All public pages, landing sections, and workspace shells adhere to the following Tailwind container specification:

```tsx
// Canonical Container Class
className="w-full max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-12"
```

### Breakpoint Matrix

| Token | Min Width | Max Width Clamping | Horizontal Gutter Padding | Purpose |
|---|---|---|---|---|
| **Mobile Compact** | 320px | 100% | `px-4` (16px per side) | Smartphones (e.g. 360×800) |
| **Mobile Standard** | 390px | 100% | `px-4` (16px per side) | Modern phones (e.g. 390×844) |
| **Tablet Portrait (`sm`)**| 640px | 100% | `sm:px-6` (24px per side) | iPad mini / 768px in portrait |
| **Tablet Landscape (`lg`)**| 1024px| 100% | `lg:px-8` (32px per side) | iPad Pro / Small laptops |
| **Desktop (`xl`)** | 1280px| 100% | `xl:px-12` (48px per side)| 1366×768 / 1440×900 laptops |
| **Large Desktop (`2xl`)** | 1536px| **1536px** (`max-w-screen-2xl`) | `xl:px-12` (48px per side) | 1920×1080 / 4K displays |

---

## 3. Layout Shells Architecture

The application provides 5 distinct authenticated workspace layouts and 1 public layout shell:

### 3.1 Authenticated Workspaces (`AdminLayout`, `CitizenLayout`, etc.)

Authenticated workspaces feature a persistent left sidebar on desktop (`lg:pl-64`), a sticky top header bar, and a scrollable workspace body:

```tsx
<div className="min-h-screen bg-stone-50 flex">
  {/* Fixed Sidebar */}
  <AdminSidebar ... />

  {/* Main Offset Container */}
  <div className="lg:pl-64 flex-1 flex flex-col min-w-0 min-h-screen">
    <AdminHeader ... />

    {/* Fluid Workspace Body */}
    <main className="flex-1 p-4 sm:p-6 lg:p-8 xl:p-10 overflow-y-auto w-full max-w-screen-2xl mx-auto">
      <Outlet />
    </main>
  </div>
</div>
```

**Rule for Child Pages:**  
Child pages rendered inside `<Outlet />` must **never** declare redundant `max-w-7xl`, `max-w-6xl`, or `p-6` wrappers on their root element. Instead, use:
```tsx
export default function AdminPage() {
  return (
    <div className="space-y-6 w-full">
      {/* Content */}
    </div>
  );
}
```

### 3.2 Public Pages (`ThematicAreasPage`, `ProgrammesPage`, `ContactPage`, etc.)

Public pages are wrapped between `<Navbar />` and `<Footer />`:

```tsx
<div className="min-h-screen flex flex-col bg-slate-50">
  <Navbar />
  <main className="flex-1 w-full max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-8 sm:py-10">
    {/* Page Content */}
  </main>
  <Footer />
</div>
```

---

## 4. Typography & Line Length Constraints

To maintain optimal reading comfort, wide container pages must constrain long-form prose and form inputs using interior wrappers:

| Content Type | Tailwind Class | Max Width | Target Characters Per Line |
|---|---|---|---|
| **Editorial Paragraphs** | `max-w-3xl` | 768px | 65 - 75 cpl |
| **Policy Documents / Briefs** | `max-w-4xl` | 896px | 70 - 80 cpl |
| **Single-Column Forms** | `max-w-2xl` | 672px | 50 - 65 cpl |
| **Authentication Modals/Cards**| `max-w-md` or `max-w-lg` | 448px - 512px | Compact dialog |
| **Data Tables / Grids** | `w-full` | 1536px | Multi-column density |

---

## 5. Table Responsiveness & Horizontal Scrolling

Administrative data tables and public registries must never cause root horizontal document scrollbars. All tables must be enclosed in an overflow container:

```tsx
<div className="bg-white border border-stone-200 rounded-xl shadow-xs overflow-hidden">
  <div className="overflow-x-auto">
    <table className="w-full text-left text-xs border-collapse">
      <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 font-bold uppercase tracking-wider">
        <tr>...</tr>
      </thead>
      <tbody className="divide-y divide-stone-100">
        {items.map(item => (
          <tr key={item.id} className="hover:bg-stone-50/50 transition-colors">
            ...
          </tr>
        ))}
      </tbody>
    </table>
  </div>
</div>
```

---

## 6. Accessibility & Touch Standards

1. **Target Dimensions:** All interactive elements (`<button>`, `<a>`, `<input>`) must maintain an accessible minimum hit target of `min-h-[44px]` and `min-w-[44px]` (or equivalent touch padding on mobile).
2. **Keyboard Navigation:** All clickable elements must exhibit explicit visible focus rings: `focus:outline-none focus:ring-2 focus:ring-gold-500 focus:ring-offset-2`.
3. **Contrast Compliance:** Text tokens must maintain WCAG AAA contrast ratios:
   - Body text: `text-slate-700` or `text-stone-800` on white/slate-50 backgrounds.
   - Dark headers: `text-navy-950` or `text-slate-900`.
   - Gold highlights: `text-gold-600` or `text-gold-500` against dark navy surfaces.
