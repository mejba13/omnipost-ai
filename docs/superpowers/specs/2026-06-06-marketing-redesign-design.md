# OmniPost Marketing Site Redesign — Design

**Date:** 2026-06-06
**Surface:** `apps/web` (Astro marketing site, omnipost.io) — **no changes** to `apps/app`, `apps/admin`, `packages/ui`, or any backend.
**Goal:** Turn every marketing route into a full, standalone, premium landing page with a cohesive design system, refined warm "operator" brand, strong typographic hierarchy, generous whitespace, AA contrast, and tasteful motion.

## Decisions (locked)

- **Brand:** Keep & refine the warm operator palette (pink `#ff3d8b` → magenta `#c13cff` → amber `#ffb13c` on deep purple-black `#0a0712`). The dashboards stay on PRD §13 blue→violet — marketing divergence is intentional and scoped to `apps/web/src/styles/global.css`.
- **Scope:** All existing pages (Home, Features, Pricing, About, Blog, API Docs) **plus** new legal pages (Privacy, Terms).
- **Depth:** Full premium overhaul — new shared primitives + rebuild thin pages; refine the already-strong Home/Nav/Footer in place.
- **Blog engine:** Astro content collection (Markdown, no new dependencies).
- **Nav:** Unchanged (Features / About / FAQ / Pricing / Blog). API Docs stays in footer + Features.

## Current state (audit)

- Rich & high-quality already: `index.astro` (Hero, StackStrip, Stats, Pillars, Founder, Testimonials, Faq, CtaSection), `Nav.astro`, `Footer.astro`. These use refined CSS (masked gradient borders, hover glow, reduced-motion guards).
- **Thin placeholders** (the work): `about.astro` (~1.3KB), `pricing.astro` (~0.6KB), `blog.astro` (placeholder list), `features.astro` (~0.7KB wrapper), `api-docs.astro` (basic table).
- **Bugs to fix:** Footer Privacy/Terms link to `#` (404). Blog has no article template.

## 1. Brand refinement

Edits to `apps/web/src/styles/global.css` only:

- **Glow discipline:** one canonical glow recipe via a CSS custom property; remove ad-hoc per-component shadow values where they drift.
- **Contrast:** ensure body copy meets WCAG 2.1 AA on `#0a0712`. Where `--color-fg-secondary` (#94a3b8) is borderline for small text, lighten to a marketing-scoped secondary token.
- **Rhythm & scale:** add spacing/section-rhythm helpers and a consistent inner-page heading scale so all pages share one vertical cadence.
- Keep existing primitives (`.eyebrow`, `.kicker`, `.bento`, `.corner-index`, `.text-brand-gradient`, `.bg-brand-gradient`); add the new ones below.

## 2. New shared primitives (`apps/web/src/components/`)

Each has one clear purpose, a small prop interface, and is independently usable:

- **`PageHero.astro`** — standardized inner-page header. Props: `eyebrow?`, `title` (slottable for gradient spans), `subtitle?`, optional CTA slot. Consistent type hierarchy + entrance reveal across Features/Pricing/About/API/Blog/legal.
- **`Section.astro`** — vertical-rhythm wrapper. Props: `id?`, `eyebrow?`, `heading?`, `subheading?`, `align?`. Wraps content in the max-width container with the standard spacing scale.
- **`Prose.astro`** — long-form typographic container (headings, paragraphs, lists, links, inline code, blockquotes) for Blog articles + legal pages. Renders an Astro `<slot/>`.
- **`StepFlow.astro`** — numbered "how it works" sequence (used on Features). Props: `steps[]`.
- **`FeatureRow.astro`** — alternating media + copy row for capability deep-dives. Props: `eyebrow`, `title`, `body`, `reverse?`, visual slot.
- **`PlatformGrid.astro`** — the 9 supported platforms as labeled chips/tiles (reused on Features + Home if useful).
- **`CompareTable.astro`** — plan/feature comparison matrix for Pricing.

Reuse as-is: `Reveal`, `CtaButton`, `PricingTable`, `Founder`, `Faq`, `CtaSection`, `StackStrip`.

## 3. Per-page builds

### Home (`index.astro`) — refine in place
Tighten spacing/contrast/rhythm to match the new scale. No structural teardown. Verify all sections read as one system.

### Features (`features.astro`) — rebuild
`PageHero` → grouped capability deep-dives via `FeatureRow` (Create · Repurpose · Visual · Distribute · Agent/API) → `StepFlow` (topic → generate → schedule) → `PlatformGrid` (9 platforms) → API/MCP teaser → `CtaSection`.

### Pricing (`pricing.astro`) — rebuild
`PageHero` → `PricingTable` (existing, monthly/annual toggle) → credits explainer ("writing is unlimited; credits meter image/video/voice only" — PRD §12) → `CompareTable` plan matrix → pricing-specific FAQ → `CtaSection`.

### About (`about.astro`) — rebuild
`PageHero` → mission narrative → "the moat: publishing reliability" panel (OAuth/token refresh/rate limits/retries → ≥99% publish success) → `Founder` → operating principles grid → `CtaSection`.

### Blog (`blog.astro` + content collection)
- `src/content/blog/*.md` with typed frontmatter (`title`, `description`, `date`, `author`, `tags`, `readingTime?`, `draft?`) via `src/content/config.ts` (Astro `glob` loader, zod schema).
- `blog.astro`: `PageHero` → featured (most recent) post card → responsive grid of post cards (date, tag, title, excerpt, hover lift).
- `src/pages/blog/[...slug].astro`: article template — title block (title, date, reading time, author), `Prose` body, back-to-blog, end CTA.
- Ship **3 written sample posts** from the existing placeholder titles: agent-first, scheduling-and-reach, publishing-reliability.

### API Docs (`api-docs.astro`) — rebuild
`PageHero` → quickstart (get key → first `POST /v2/posts` with auth header) → endpoints table (existing data, restyled) → MCP tools grid → tabbed/blocked code samples (curl + JS) → integrations strip (Claude, Claude Code, Cursor, n8n, Make) → `CtaSection`. Accurate to `services/public-api` (`/v2`, `omnipost-api-key`, paid-plan gating).

### Privacy (`privacy.astro`) & Terms (`terms.astro`) — new
`PageHero` (title + "Last updated") → `Prose` long-form with anchored sections. Standard, honest, plain-language placeholder legal copy clearly marked as a template to be reviewed by counsel. Update `Footer.astro` links `#` → `/privacy`, `/terms`.

## 4. Motion & accessibility

- Scroll-reveal via existing `Reveal`; hover micro-interactions on cards/links; **all** gated behind `prefers-reduced-motion` (already systemic in theme + components).
- Semantic heading order per page (single H1 via `PageHero`), `focus-visible` rings, labeled interactive elements, color paired with icon/text everywhere. Target WCAG 2.1 AA.

## 5. Non-goals

- No changes to `apps/app`, `apps/admin`, `packages/*`, or any service/backend.
- No real legal review (placeholder copy, flagged as such).
- No new runtime dependencies (Blog uses Astro's built-in Markdown content collections).
- No nav restructure; no brand-direction change.

## Verification

- `pnpm --filter @omnipost/web typecheck` (astro check) and `pnpm --filter @omnipost/web build` pass.
- Manual pass: every route renders, footer legal links resolve, blog index + article render, reduced-motion respected, mobile + desktop breakpoints, keyboard focus visible.
- Repo-wide `pnpm lint` / `typecheck` / `build` remain green.

## Build sequence

1. Brand-refinement tokens/utilities in `global.css` + new shared primitives.
2. Rebuild Features, Pricing, About, API Docs.
3. Blog content collection + index + article template + 3 sample posts.
4. Privacy + Terms + footer link fix.
5. Home refinement pass.
6. Verify (typecheck/build/manual) and commit.
