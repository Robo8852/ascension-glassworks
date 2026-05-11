# Ascension Glassworks — Implementation Plan (v1)

Build plan for sections 2–9. Hero is shipped. Engineering counterpart to `design.md`: aesthetic intent there, file paths and signatures here.

Stack: Next.js 14 (App Router), React 18, Tailwind 3.4, GSAP 3.12 + `@gsap/react`, TS strict. Montserrat-only. Single landing page from `app/page.tsx`.

---

## 1. Existing Infrastructure

**Layout & font.** `app/layout.tsx` loads Montserrat (300/400/500/600) as `--font-montserrat`, exposed as `font-display`. Body chrome: `bg-ink text-bone font-display antialiased`. `<Nav />` renders above `{children}`. `app/page.tsx` currently renders `<Hero />` plus a placeholder "scroll runway" — **delete the runway when Manifesto lands**.

**Components shipped.**
- `components/Hero.tsx` — pinned, GSAP ScrollTrigger parallax over three layers, respects `prefers-reduced-motion`. Contains a private inline `CornerTick`.
- `components/Nav.tsx` — fixed top, 3 anchors: `#work`, `#approach`, `#contact` → Selected Work, Process, Inquire.
- `components/Logo.tsx` — SVG mark, props `size`, `className`, `title` (pass `""` to mark decorative).
- `components/ui/button.tsx` — `Button`, variants `default | solid | ghost`, sizes `default | sm | lg`.
- `lib/utils.ts` — `cn` (clsx + tailwind-merge).

**Design tokens wired.** Colors `ink`, `bone`, `gold`, `gold-soft` (alpha modifiers work — `text-bone/60`, `border-gold/15`). `font-display`. Tracking: `tracking-tagline` 0.32em (eyebrow), `tracking-subtitle` 0.62em (sectional micro-caps), `tracking-ascend` 0.42em (display wordmark only). Animation `animate-scroll-pulse`.

**CSS utilities in `globals.css`.** `.hairline-grid` (96px gold grid), `.diagonal-hatch` (45° hatch for placeholders), `.placeholder-vignette` (radial), HSL vars `--ink/--bone/--gold/--gold-soft`. Selection is gold-on-ink; `scroll-behavior: smooth` is on `html`.

---

## 2. File Structure Plan

**Recommendation: introduce `components/sections/`.** Hero and Nav are app-chrome and stay flat; sections 2–9 are a coherent family worth grouping. Hero stays at `components/Hero.tsx` (pinned, parallax-driving — structurally distinct).

```
components/
  Hero.tsx                    (existing)
  Nav.tsx                     (existing)
  Logo.tsx                    (existing)
  Footer.tsx                  (new — pairs with Nav as app-chrome)
  ui/button.tsx               (existing)
  sections/
    SectionEyebrow.tsx        (new — shared, see §3)
    _CornerTick.tsx           (new — extracted from Hero)
    _Photo.tsx                (new — placeholder photo well)
    Manifesto.tsx
    SelectedWork.tsx
    Process.tsx
    TheGlass.tsx
    FloridaPerformance.tsx
    TheStudio.tsx
    Inquire.tsx
```

Naming: PascalCase, no `index.tsx` re-exports, default + named exports mirror (matches `Hero.tsx`). Section-internal helpers carry an `_` prefix.

`app/page.tsx` becomes the single source of section order: `Hero → Manifesto → SelectedWork → Process → TheGlass → FloridaPerformance → TheStudio → Inquire → Footer`. Existing `<main className="relative">` wrapper stays.

---

## 3. Cross-Cutting Additions

| Addition | When | Justification |
|---|---|---|
| `SectionEyebrow` | Now | Five sections open with a micro-caps eyebrow (`text-[10px] uppercase tracking-subtitle text-gold`), often preceded by an `h-px w-6 bg-gold` rule. Props: `children`, `rule?: boolean` (default true), `align?: "left" \| "center"`. |
| `_CornerTick` | Now | Lift from Hero so `_Photo` can re-use it. Hero re-imports from the new path. |
| `_Photo` | Now | Selected Work, The Studio, and Florida Performance need a hairline-framed photo well with corner ticks. Props: `aspect?: "portrait" \| "landscape" \| "square"`, `label?: string`, `priority?: boolean`. v1 renders same hatch + vignette + ticks as Hero — no real `<Image>` yet. |
| `.section-spacing` in `globals.css` | Now | Most non-pinned sections want `px-6 py-32 md:px-12 md:py-40 lg:px-24`. One utility avoids drift. Pinned sections opt out. |
| `tracking-editorial` token (~0.02em) | Defer | Apply as `tracking-[0.02em]` inline; promote on third use. |
| `bone-soft` / `ink-elev` tokens | Defer | `text-bone/60` covers every observed case; a midtone risks confusing the binary contrast story. |
| `noise-overlay` utility | Defer | Promote once a second section asks for it. |
| Generic `SectionLayout` wrapper | Never | Sections' containers are too distinct for a shared wrapper to pay off. |

---

## 4. Per-Section Implementation Brief

Server-rendered by default — add `"use client"` only when hooks are needed (none in v1 outside Hero).

### Section 2 — Manifesto

- **File:** `components/sections/Manifesto.tsx`
- **Signature:** `export function Manifesto(): React.JSX.Element`.
- **Semantic outline:** `<section id="manifesto" aria-label="Manifesto">` containing `<SectionEyebrow>` and a single `<p>` for the statement. Use `<p>`, not `<h2>` — this is a positional statement, not a heading.
- **Tailwind strategy:** outer `min-h-screen flex items-center bg-ink`, inner `max-w-5xl mx-auto px-6 md:px-12`. Statement `font-display font-light text-[clamp(2rem,5.5vw,4.5rem)] leading-[1.15] tracking-[-0.005em] text-bone [text-wrap:balance]`. Eyebrow `mb-12`.
- **Content placeholders:** **USER TO SUPPLY FINAL COPY** (~20 words). Placeholder: *"Light is the only material we cannot fabricate. We build the frames that decide how it enters a room."* Eyebrow: "The Studio's Position".
- **Dependencies:** `SectionEyebrow`.
- **Deferred-to-motion:** statement fades up on intersection; eyebrow rule draws first.

### Section 3 — Selected Work

- **File:** `components/sections/SelectedWork.tsx`
- **Signature:** `export function SelectedWork(): React.JSX.Element`. Project data in `const PROJECTS` at top of file (CMS swap surface later).
- **Semantic outline:** `<section id="work" aria-label="Selected work">` with a header (eyebrow + `<h2>Selected Work</h2>` + counter `01 / 06`) and an `<ol>`. Each `<li>` wraps `<article aria-labelledby>` containing `<aside>` (metadata `<dl>`: Location, Glazing, Year, Glass Area) and `<figure>` (`_Photo`). `<ol>` because order is editorial.
- **Tailwind strategy:** outer `bg-ink`. Each `<article>` is `min-h-[100svh] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center section-spacing`. Aside `lg:col-span-4`, figure `lg:col-span-8`. Title `font-display font-light text-3xl md:text-5xl tracking-[-0.01em]`. `<dt>` `text-[10px] uppercase tracking-tagline text-gold/70`; `<dd>` `text-bone/85 mt-1 mb-6 font-light`. Index marker top-left `text-gold tracking-subtitle text-[10px]`.
- **Content placeholders:** 4–6 `Project` objects. **USER TO SUPPLY:** `slug`, `title`, `location`, `glazing`, `year`, `glassArea` (e.g., `"1,840 sq ft"`), `image`, optional `description`. Real photography is a hard blocker for design review.
- **Dependencies:** `SectionEyebrow`, `_Photo`.
- **Deferred-to-motion:** each `<article>` pins ~1.2 viewports, metadata cross-fades, image scales `1.02 → 1.00` scrubbed; index counter ticks between articles.

### Section 4 — Process

- **File:** `components/sections/Process.tsx`
- **Signature:** `export function Process(): React.JSX.Element`. Local `const STAGES` (six items).
- **Semantic outline:** `<section id="approach" aria-label="Our process">` with header (eyebrow + `<h2>Process</h2>`) and an `<ol>`. Each `<li>` wraps `<article>` with `<span>` step index, `<h3>` title, `<p>` body.
- **Tailwind strategy:** outer `bg-ink section-spacing`, inner `max-w-6xl mx-auto`. `<ol>` is `flex flex-col divide-y divide-gold/15`. Each stage `grid grid-cols-12 gap-6 py-12 md:py-16`. Step index `col-span-2 text-gold tracking-subtitle text-[11px]`. Title `col-span-10 md:col-span-3 font-display font-light text-xl md:text-2xl`. Body `col-span-12 md:col-span-7 text-bone/70 font-light leading-[1.8] text-[15px]`.
- **Content placeholders:** Six fixed titles (Site Visit, Architectural Consult, Glazing Specification, Fabrication, Installation, Finish Review). Bodies **USER TO SUPPLY** (3–4 sentences each).
- **Dependencies:** `SectionEyebrow`.
- **Deferred-to-motion:** per-row fade-up with 60ms stagger; divider hairlines draw left-to-right.

### Section 5 — The Glass

- **File:** `components/sections/TheGlass.tsx`
- **Signature:** `export function TheGlass(): React.JSX.Element`. Local `const MATERIALS` (four items).
- **Semantic outline:** `<section id="materials" aria-label="The glass library">` with header and `<dl>`. Each material is `<dt>` (name) + `<dd>` (summary `<p>` and spec `<ul>` of label-value pairs).
- **Tailwind strategy:** outer `bg-ink section-spacing`, container `max-w-5xl mx-auto`. `<dt>` `font-display text-3xl md:text-4xl text-bone font-light tracking-[-0.005em] mb-6 pt-12 border-t border-gold/15`. `<dd>` body `text-bone/70 font-light leading-[1.8] max-w-2xl`. Specs `mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-[11px] uppercase tracking-tagline text-bone/55`, values in `text-gold`.
- **Content placeholders:** Four fixed names (Low-E coated, Hurricane-impact laminate, Electrochromic, Anti-reflective museum-grade). Summaries + specs **USER TO SUPPLY** (e.g., SHGC/VLT/U-factor for Low-E; Miami-Dade NOA # for laminate; switching time for electrochromic; reflectance % for AR).
- **Dependencies:** `SectionEyebrow`.
- **Deferred-to-motion:** each `<dt>` slides in from `translate-y-4 opacity-0`; hairline above draws.

### Section 6 — Florida Performance

- **File:** `components/sections/FloridaPerformance.tsx`
- **Signature:** `export function FloridaPerformance(): React.JSX.Element`.
- **Semantic outline:** `<section id="performance" aria-label="Florida performance certifications">` with header, then a two-column grid: `<figure aria-label="Pressure-load diagram">` (inline SVG) and a body column with `<h2>`, paragraph, authoritative `<p>`, and `<ul aria-label="Certifications">`.
- **Tailwind strategy:** outer `bg-ink section-spacing`, grid `gap-12 lg:gap-24 items-center`. Figure `aspect-square border border-gold/30 p-12` with SVG centered. Body `max-w-md`. Authoritative line `mt-8 font-display text-gold tracking-tagline text-[11px] uppercase`. Cert list `flex flex-wrap gap-x-6 gap-y-2 text-[11px] tracking-tagline text-bone/65`.
- **Content placeholders:** Diagram authored inline in JSX (window plan with arrows for TAS 201/202/203 — impact/cyclic/water-pressure). Paragraph (~80–100 words) and authoritative line **USER TO SUPPLY**. Placeholder: *"Engineered to the highest impact standards in North America."* Cert list fixed: Miami-Dade NOA, FBC TAS 201, FBC TAS 202, FBC TAS 203.
- **Dependencies:** `SectionEyebrow`.
- **Deferred-to-motion:** diagram strokes draw on intersection (`stroke-dasharray`); paragraph fades.

### Section 7 — The Studio

- **File:** `components/sections/TheStudio.tsx`
- **Signature:** `export function TheStudio(): React.JSX.Element`.
- **Semantic outline:** `<section id="studio" aria-label="The studio">` with a two-column grid: `<figure>` (portrait via `_Photo aspect="portrait"`) and a body column with eyebrow, `<h2>`, statement `<p>`, signature `<p>`.
- **Tailwind strategy:** outer `bg-ink section-spacing`. Grid `grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24 items-center`; portrait `lg:col-span-5 aspect-[3/4]`; body `lg:col-span-7`. Headline `font-display text-3xl md:text-4xl font-light tracking-[-0.005em] mt-6 [text-wrap:balance]`. Statement `mt-8 text-bone/75 font-light leading-[1.85] text-[15px] max-w-prose tracking-[0.015em]`. Signature `mt-8 text-gold tracking-tagline text-[10px] uppercase`.
- **Content placeholders:** Principal name, 3:4 portrait, ~200-word statement all **USER TO SUPPLY**. Placeholder draft: *"A small studio in Sarasota built around a single conviction: every window decides what the room will become. We design and install the ones worth living behind."*
- **Dependencies:** `SectionEyebrow`, `_Photo`.
- **Deferred-to-motion:** three-chunk reveal (headline, body, signature) staggered ~120ms; portrait scales `1.04 → 1.00`.

### Section 8 — Inquire

- **File:** `components/sections/Inquire.tsx`
- **Signature:** `export function Inquire(): React.JSX.Element`. No submit handler in v1 — top-of-file `TODO` for unknown endpoint.
- **Semantic outline:** `<section id="contact" aria-label="Inquire">` with header, then `<form aria-label="Project inquiry">` containing three label+control pairs (`name`, `address` — `<input type="text" required>`; `brief` — `<textarea rows={4} required>`) plus `<Button variant="solid" size="lg" type="submit">`.
- **Tailwind strategy:** outer `bg-ink section-spacing`, form `max-w-2xl mx-auto mt-16`. Each field `flex flex-col gap-3 pb-10 border-b border-gold/15`. Labels `text-[10px] uppercase tracking-tagline text-gold`. Inputs/textarea `bg-transparent border-0 border-b border-gold/20 text-bone font-light text-lg py-3 focus:outline-none focus:border-gold transition-colors placeholder:text-bone/30` — hairline-underline, not boxed. Submit `mt-12`.
- **Content placeholders:** Labels fixed. Optional helper line ("By appointment. Response within two business days.") **USER TO CONFIRM**.
- **Dependencies:** `SectionEyebrow`, `Button`.
- **Deferred-to-motion:** label tracking tightens on focus; underline thickens 200ms; success state on submit when wired.
- **Open behaviour:** wire a no-op `onSubmit={(e) => e.preventDefault()}` inside a tiny `"use client"` wrapper to prevent the default page reload.

### Section 9 — Footer

- **File:** `components/Footer.tsx`
- **Signature:** `export function Footer(): React.JSX.Element`.
- **Semantic outline:** `<footer aria-label="Site footer">` with a four-column grid (Logo / `<address>` block / license `<p>` / "By appointment" `<p>` + optional social `<ul>`), plus copyright `<p>` below. `<address>` is correct for the contact block.
- **Tailwind strategy:** outer `bg-ink border-t border-gold/15 section-spacing`. Grid `grid-cols-1 md:grid-cols-4 gap-12`. Each column `flex flex-col gap-3`. Text `text-[11px] uppercase tracking-tagline text-bone/65`; column labels in `text-gold/70`. Copyright `mt-20 text-center text-bone/40 text-[10px] tracking-tagline`.
- **Content placeholders:** Address, phone, email, Florida license number **USER TO SUPPLY** — license is a hard credibility requirement. Optional single social link (Instagram only) **USER TO CONFIRM**.
- **Dependencies:** `Logo`.
- **Deferred-to-motion:** none.

---

## 5. Build Order

Pure-typography first (locks the type system in real composition); structured/technical next (validates editorial tokens at higher density); form alone; Selected Work last (its scroll choreography depends on everything above being stable).

| # | Section | Complexity | Rationale |
|---|---|---|---|
| 1 | Cross-cutting (`SectionEyebrow`, `_CornerTick`, `_Photo`, `.section-spacing`) | Low | Required by every section. Build once. |
| 2 | Manifesto | Low | Locks display-type scale at hero-adjacent sizes. |
| 3 | The Studio | Low | Validates editorial body register and portrait `_Photo` aspect. |
| 4 | Footer | Low | Pure micro-caps. Closes the document. |
| 5 | Process | Medium | First multi-row editorial; validates 12-col grid + step-index. |
| 6 | The Glass | Medium | Stresses `<dl>` + spec micro-grid. |
| 7 | Florida Performance | Medium | Introduces inline-SVG diagram. |
| 8 | Inquire | Medium | Hairline-underline form fields; no logic wiring. |
| 9 | Selected Work | High | Longest, most content-hungry, most photography-sensitive. Build last so surrounding sections have proven the type and Photo systems. |

After section 9, run a full static review against `design.md` before the motion pass.

---

## 6. Motion Pass (Deferred Phase)

Begin only after all nine sections ship static and are reviewed.

| Section | Motion |
|---|---|
| Manifesto | Statement fades up on intersection (50% threshold), ~700ms ease-out; eyebrow rule draws first. IntersectionObserver. |
| Selected Work | GSAP ScrollTrigger pin per `<article>`; metadata cross-fades; image scales `1.02 → 1.00` scrubbed; counter ticks. Candidate for the **"elevating light" signature moment** — a one-shot gold-bloom on each active project image as it locks into pin. |
| Process | Per-row fade-up with 60ms stagger; divider hairlines draw left-to-right. IntersectionObserver. |
| The Glass | Per-material slide-in from `translate-y-4 opacity-0`; hairline above each draws. IntersectionObserver. |
| Florida Performance | Diagram SVG path stroke-draws (`stroke-dasharray` + GSAP); paragraph fades. |
| The Studio | Headline / body / signature stagger ~120ms; portrait scales `1.04 → 1.00` scrubbed in its viewport. |
| Inquire | Underline focus thickening + label tracking tighten. CSS only. |
| Footer | None. |

Every motion block must check `prefers-reduced-motion` and short-circuit to rest state, following Hero's pattern. The Selected Work gold-bloom warrants a dedicated design review before merge.

---

## 7. Acceptance Criteria — Static-Done Definitions

"Static-done" per section means: renders listed content at typography defined in `design.md`; passes WCAG AA contrast for bone-on-ink and gold-on-ink; no JS animations; responsive without horizontal scroll at 360 / 768 / 1280 px; Nav anchor lands at the section header.

| Section | Static-done criteria |
|---|---|
| Manifesto | Statement at `clamp(2rem, 5.5vw, 4.5rem)`; section `min-h-screen`; eyebrow present; `text-wrap: balance`. |
| Selected Work | 4–6 projects from `PROJECTS`; each row `min-h-[100svh]` on `lg`, stacked on mobile; `<dl>` paired; `_Photo` placeholder when no real image; `#work` lands on header. |
| Process | Six stages as `<ol>`; step indices `01`–`06`; hairline dividers; single-column on mobile; `#approach` lands on header. |
| The Glass | Four materials as `<dl>` pairs; spec grid in each `<dd>`; hairline above each `<dt>`; gold values pass AA. |
| Florida Performance | Two-column on `lg`; inline-SVG diagram in square hairline frame; paragraph + authoritative line + cert list. |
| The Studio | Two-column on `lg`; portrait at 3:4; ~200-word statement; signature in gold micro-caps. |
| Inquire | Three labelled required fields; underline inputs; Submit renders; default submit prevented. |
| Footer | Address, phone, license, "By appointment" all render; copyright present; top hairline border. |
| Cross-cutting | `SectionEyebrow`, `_Photo`, `_CornerTick` extracted; Hero re-imports `_CornerTick` and parallax is unchanged. |

Full-site smoke test: deep-link each Nav anchor; scroll top-to-bottom on mobile + desktop; zero console errors; confirm `prefers-reduced-motion` has nothing yet to short-circuit.

---

## 8. Risks & Open Questions

**Content blockers (user to supply):** Manifesto copy (~20 words); 4–6 Selected Work project objects + real photography (16:9 or 3:2); six Process bodies; four The Glass summaries + specs; Florida Performance paragraph, authoritative line, and diagram-concept confirmation; principal name + portrait + ~200-word studio statement; Florida contractor license number; contact email + phone; Footer social-link decision.

**Technical risks:**
- Selected Work pinning: `min-h-screen` is too tall on mobile landscape (URL bar). Use `min-h-[100svh]`; re-validate at motion pass.
- Inquire submit target unknown — wire a no-op `onSubmit` preventing default in a tiny client wrapper to avoid page reload.
- `_CornerTick` extraction: re-import in Hero from the new path; manual scroll-test before merge.
- `scroll-behavior: smooth` can fight GSAP ScrollTrigger pinning. If Selected Work motion shows jank, remove it and let GSAP handle scrolling.
- Nav covers only 3 of 8 new sections. Keep Nav at three; let the rest be scroll-discovered (`design.md` adjudicates).

Branch off `main`, build in order.
