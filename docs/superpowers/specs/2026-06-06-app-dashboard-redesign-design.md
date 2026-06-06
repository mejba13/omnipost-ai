# Customer Dashboard Redesign — Design Spec

**Date:** 2026-06-06 · **Branch:** `redesign/app-dashboard` · **Scope:** `apps/app` only

## Goal

Redesign all customer-dashboard pages to a premium, minimalist, high-contrast,
fully-responsive UI aligned with the marketing site (omnipost.io) warm "operator"
brand. Presentation + structure only — no tRPC/business-logic changes.

## Decisions (approved)

- **Shell:** left sidebar (240px) + slim glass topbar, replacing the horizontal top-nav.
- **Depth:** restructure + restyle each page (grids, summary headers, empty/loading states).
- **Motion:** tasteful & subtle — CSS-first (reveal, hover-lift, count-up), all gated on
  `prefers-reduced-motion`. Framer Motion only if a page genuinely needs layout animation.

## Visual language

- Warm brand: `--color-brand #ff3d8b` → `--color-brand-secondary #c13cff`, deep purple-black
  base (`#0a0712`-ish via radial glows), already established in `app-shell.css` / marketing.
- Brand fonts (PRD §13, kept for cross-surface consistency): Space Grotesk (display),
  Inter (body), JetBrains Mono (kickers/chips).
- WCAG 2.1 AA; color never the sole signal (icon + text always).
- Strict 4px spacing scale; bento panels with top sheen + hover lift; monospace kickers.

## Shell

- `DashboardSidebar` — gradient logo, icon+label nav, active item = brand-gradient left bar +
  elevated bg; bottom = account + sign-out + support links. Slide-in drawer under `lg`.
- `DashboardTopbar` — page context left; `+ New post` CTA, credits pill, avatar menu right;
  hamburger under `lg`.
- Content canvas: `max-w-screen-2xl`, consistent padding, vertical rhythm.

## New primitives (`apps/app/src/components/dashboard/`)

`PageHeader` · `Panel` (bento card) · `Metric` (count-up) · `EmptyState` · `Skeleton` ·
`Toast`/`useToast` (ToastProvider in shell) · `SegmentedPlatforms` · `Reveal` (IntersectionObserver).
Icons: `lucide-react` (added to `apps/app`).

## Per-page restructure

- **Agent (home):** metrics row (credits / scheduled this week / accounts) + 2-col workspace
  (compose left, live previews + schedule right). Illustrated empty preview state.
- **Calendar:** polished week grid, sticky day headers, real timezone, drag affordances,
  skeleton + illustrated empty state.
- **Repurpose:** 2-col (source left, variants right) with copy/edit + success toast.
- **Templates:** filter chips (category/vertical) + interactive gallery → "use template".
- **Accounts:** connected grid w/ status pills + platform icons; connect form in side panel.
- **Billing:** hero credit-balance panel (count-up, plan, top-up CTA) + timestamped ledger table.
- **API Keys:** copy-to-clipboard fresh key (reveal-once) + keys table w/ created date.
- **Settings:** sectioned (Profile / Account) with avatar + save toasts.

## Out of scope

`packages/ui` (stays generic §13), `apps/admin` (own brand), auth pages (already aligned),
any backend/tRPC change.

## Verification

`pnpm --filter @omnipost/app lint && typecheck`, then run the app and screenshot each page.
