# Ascension Glassworks — Motion & Microinteractions Specification

> The final word on motion for this project. Read it once. Build to it.

This document governs every animated, transitioned, scrubbed, hovered, focused, and parallaxed pixel on `ascensionglassworks.com`. It does not touch color, type, layout, or spacing — those decisions are already settled in `tailwind.config.ts`, `app/globals.css`, and the existing component files. When this document references the visual system, it does so by token (`text-gold`, `tracking-ascend`, `font-display`) and moves on.

If a motion behavior is not described here, it does not ship.

---

## 1. Motion Philosophy

### 1.1 The thesis: restraint over abundance

Ascension Glassworks sells $20,000-and-up window assemblies to people who own houses on Lido Key. The audience is not impressed by movement. They are impressed by **specificity, consequence, and intention.** A single, perfectly-judged transition reads as taste. Three transitions in the same viewport read as a free template.

Motion on this site exists for exactly two reasons:

1. **To reinforce hierarchy** — to make sure the eye lands on the thing the page wants you to read next, in the order the page wants you to read it.
2. **To make the materiality of glass legible** — light, depth, parallax planes, the slow drift of a sun line across a wall. Glass is a slow material. The motion grammar mirrors that.

Everything else is decoration, and decoration is forbidden.

### 1.2 The "one memorable beat per session" rule

A visitor should leave the site able to describe **one** motion moment to a peer. Not five. One. That moment is the Elevating Light signature (Section 8). Every other piece of motion on the site is supporting cast: it makes the page feel inhabited and considered, but it does not compete for attention with the lead.

Brands that obey this rule, studied as reference:

- **Aesop** — product pages are almost entirely static. The page transitions are a slow opacity fade with no transform. The product image is the motion.
- **Aman Resorts** — full-bleed video is the only kinetic element; UI itself barely moves. Hover states are 200ms color fades, nothing else.
- **Bottega Veneta** — landing reveals are sequential and slow (700ms+), then the page is still until you scroll. Hover effects are absent on most elements.
- **Vitrocsa** — a direct competitor. Their site is content-led to the point of austerity; motion is reserved for revealing technical drawings. The drawings are the show.

The rule, codified: **if a section has more than one motion event happening in the same viewport at the same scroll position, cut all but one of them.**

### 1.3 Structural motion vs. decorative motion

Two governance regimes, never confused.

**Structural motion** is bound to scroll progress or layout. It affects what plane a thing sits on, how fast it moves relative to its neighbors, when it pins and unpins. It uses GSAP + ScrollTrigger. It is scrubbed, deterministic, and reversible. Examples: the hero parallax (already built), the Selected Work pin-and-scrub stack.

**Decorative motion** runs on a clock, not on scroll. It is intersection-observer fade-ups, button hovers, focus-ring transitions, form field state changes. It uses CSS transitions or short GSAP tweens. It plays once on entry and is then done.

Rules diverge:

| Concern             | Structural                                | Decorative                              |
| ------------------- | ----------------------------------------- | --------------------------------------- |
| Engine              | GSAP + ScrollTrigger                      | CSS transitions, IO + class toggle      |
| Timing              | Scrub-linked to scroll                    | Fixed duration                          |
| Reversal            | Bidirectional with scroll                 | Plays once, then static                 |
| `will-change`       | Set on mount, kept for section lifetime   | Set on hover-in, cleared on transition-end |
| Reduced-motion      | Disabled entirely; rest state shown       | Reduced to opacity-only or removed      |

### 1.4 The "no candy" rule

Each of the following is explicitly forbidden, named here so there is no ambiguity in code review:

- **No magnetic buttons.** A cursor that bends toward a CTA reads as a portfolio tic, not a luxury good. Buttons stay where the grid put them.
- **No bouncing icons.** Bounce easings (overshoot) are forbidden everywhere. We do not use `back.out` or `elastic.out`. Glass does not bounce.
- **No rainbow or animated gradients on CTAs.** The gold is a single hue. It does not slide, shimmer, or breathe.
- **No looping kinetic typography.** Words do not loop forever. Once revealed, type is at rest.
- **No flashy page transitions.** Internal anchors are direct scrolls; route changes (if any are added later) cross-fade in under 220ms with no transform.
- **No skeleton pulses.** A pulsing rectangle is a confession of slowness. We serve static placeholders that match the final composition's silhouette, no animation.
- **No floating action buttons that wobble for attention.** If a CTA needs to wobble to be noticed, the layout is wrong.
- **No confetti, no parallax mouse-tracking on the whole viewport, no scroll-driven 3D tilt cards.** Reserved for SaaS marketing sites; not for this category.

---

## 2. Performance & Technical Rules

### 2.1 60fps floor, transform-and-opacity ceiling

Every animation on this site animates **only** `transform` and `opacity`. Animating `top`, `left`, `width`, `height`, `margin`, `padding`, `background-color`, `box-shadow`, or `filter` (with the narrow exception of the signature light moment, Section 8) is a P0 review block.

The compositor handles transform + opacity on the GPU without layout or paint. Anything else triggers layout/paint and risks frame drops on the mid-tier Macs and iPads our audience uses.

### 2.2 `will-change` discipline

`will-change` is a promise to the browser, not a free upgrade. Misused, it costs memory and can demote other layers.

Rules:

- Never apply `will-change` in global CSS or on hundreds of elements.
- Structural sections may set `will-change: transform` on the specific layer being scrubbed, kept for the section's lifetime (it is going to animate the whole time it is visible).
- Decorative interactions set `will-change` on `pointerenter` and remove it on `transitionend`. Use a tiny helper or just toggle a class.

### 2.3 Library budget

GSAP and `@gsap/react` are in. ScrollTrigger is in. That is the animation library budget. **Framer Motion is not to be added.** Picking both means we ship two scheduling loops and double our animation runtime cost for no expressive gain.

CSS handles: hovers, focus rings, intersection-observer fade-ups, form-field state transitions, nav micro-states.

GSAP handles: anything scroll-scrubbed, anything pinned, the page-load orchestration timeline, the signature light sweep.

If a contributor reaches for a third library, the answer is no.

### 2.4 `prefers-reduced-motion` is non-negotiable

Every motion file checks `window.matchMedia("(prefers-reduced-motion: reduce)").matches` before constructing a GSAP timeline. The hero already does this (`Hero.tsx`, lines 38–43); every new motion file follows the same pattern.

Decorative CSS motion uses the media query directly:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
}
```

Section 9 specifies the resting state each motion category falls back to.

### 2.5 SSR & hydration

Every component that uses GSAP is `"use client"`. Refs are populated after mount; `useGSAP` from `@gsap/react` handles cleanup. Server-rendered markup must already be in its **final visual position** for static (no-JS, no-motion) users — animations transform from a known start state, never from `display: none` or `opacity: 0` baked into the HTML, because that fails for crawlers and reduced-motion users.

In practice: set the start state inside `useGSAP` with `gsap.set()` immediately before the timeline build, after the reduced-motion guard. This way SSR HTML is fully visible; clients with motion get the animation; clients with reduced motion get the rest state.

---

## 3. Easing & Timing System

### 3.1 Duration scale

Six tokens. Every animation on the site uses one of these — no one-off values.

| Token              | ms      | Use for                                                        |
| ------------------ | ------- | -------------------------------------------------------------- |
| `dur-micro`        | 120     | Focus ring appearance, checkbox/radio state, cursor swap       |
| `dur-short`        | 220     | Button hover/active, nav link color shift, form label lift     |
| `dur-medium`       | 420     | Image-card hover scale, swatch tile reveal, error message slide |
| `dur-long`         | 720     | Section entry fade-up (intersection reveal)                    |
| `dur-epic`         | 1200    | Hero letterform stagger, page-load logo arrival                |
| `dur-signature`    | 2800    | The Elevating Light sweep (Section 8). Used exactly once.      |

### 3.2 Easing vocabulary

Five named curves. No animation uses the browser default `ease` — it is sloppy and recognizable.

| Token           | cubic-bezier                  | Character                            | Use for                                   |
| --------------- | ----------------------------- | ------------------------------------ | ----------------------------------------- |
| `atelier-ease`  | `cubic-bezier(0.22, 1, 0.36, 1)` | Quick-start, long tail (ease-out-quint) | Default for arrivals: fade-ups, hover-in, form-field focus |
| `patina-out`    | `cubic-bezier(0.4, 0, 0.2, 1)`   | Material-design standard, slightly snappier | Button states, nav, anything tactile     |
| `slow-arc`      | `cubic-bezier(0.65, 0, 0.35, 1)` | Long settle, symmetric, premium    | Page-load orchestration, signature moment |
| `exit-quiet`    | `cubic-bezier(0.4, 0, 1, 1)`     | Ease-in — accelerates away         | Exits, dismiss, form-success disappear   |
| `scrub-linear`  | `cubic-bezier(0, 0, 1, 1)` (i.e. `linear` / GSAP `"none"`) | No easing | Anything scroll-scrubbed (ScrollTrigger expects linear) |

These belong as CSS custom properties on `:root` so every transition uses them by token:

```css
:root {
  --ease-atelier:   cubic-bezier(0.22, 1, 0.36, 1);
  --ease-patina:    cubic-bezier(0.4, 0, 0.2, 1);
  --ease-slow-arc:  cubic-bezier(0.65, 0, 0.35, 1);
  --ease-exit:      cubic-bezier(0.4, 0, 1, 1);
  --dur-micro:      120ms;
  --dur-short:      220ms;
  --dur-medium:     420ms;
  --dur-long:       720ms;
  --dur-epic:       1200ms;
}
```

### 3.3 Decision tree — pick a duration + easing

| UI action                                  | Duration       | Easing          |
| ------------------------------------------ | -------------- | --------------- |
| Button hover color shift                   | `dur-short`    | `patina-out`    |
| Button press / active                      | `dur-micro`    | `patina-out`    |
| Nav link color underline                   | `dur-short`    | `atelier-ease`  |
| Form field focus ring appear               | `dur-micro`    | `atelier-ease`  |
| Form label lift on focus                   | `dur-short`    | `atelier-ease`  |
| Validation message slide-in                | `dur-medium`   | `atelier-ease`  |
| Image card hover (scale + caption)         | `dur-medium`   | `atelier-ease`  |
| Material swatch reveal                     | `dur-medium`   | `atelier-ease`  |
| Section fade-up on scroll into view        | `dur-long`     | `atelier-ease`  |
| Hero letterform stagger on load            | `dur-epic`     | `slow-arc`      |
| Signature light sweep                      | `dur-signature`| `slow-arc`      |
| Anything scroll-scrubbed                   | (scrub)        | `scrub-linear`  |
| Element dismiss / exit                     | `dur-short`    | `exit-quiet`    |

---

## 4. Page Load Orchestration

The first paint is the most important motion moment on the site. It is also where the temptation to over-animate is strongest. We resist.

### 4.1 The choreography

The browser receives HTML in its final layout — text is in the right places, the photo well frame is drawn. JS hydrates, reduced-motion is checked, then a single GSAP timeline runs the entry. Every element starts at `opacity: 0` and (where noted) a small `translateY` offset; nothing scales up from zero, nothing flies in from the side.

Timeline, anchored to t=0 = first paint:

| t (ms) | Stage                                           | From → To                                                   | Easing       |
| ------ | ----------------------------------------------- | ----------------------------------------------------------- | ------------ |
| 0      | Background hairline grid (faint)                | `opacity: 0` → `0.55`, over `dur-epic`                      | `slow-arc`   |
| 0      | Photo well frame + corner ticks                 | `opacity: 0` → `1`, `y: 16` → `0`, over `dur-epic`          | `slow-arc`   |
| 120    | Nav bar (left aligned logo mark + right links)  | `opacity: 0` → `1`, `y: -8` → `0`, over `dur-long`          | `atelier-ease` |
| 280    | Logo mark (centered, inside hero)               | `opacity: 0` → `1`, `scale: 0.96` → `1`, over `dur-epic`    | `slow-arc`   |
| 480    | "ASCENSION" wordmark — per-character stagger    | per-char `opacity: 0`→`1`, `letter-spacing` from `0.20em` → `tracking-ascend` (0.42em), 60ms between chars, 720ms per char | `slow-arc`   |
| 1280   | Gold hairline rules + "GLASSWORKS" subtitle     | rules draw from center outward (transform-origin center, scaleX 0→1) + subtitle `opacity: 0`→`1`, over `dur-long` | `atelier-ease` |
| 1560   | Tagline "Elevating Light. Expanding Space."     | `opacity: 0` → `1`, `y: 8` → `0`, over `dur-long`           | `atelier-ease` |
| 1760   | Body copy paragraph                             | `opacity: 0` → `0.6` (final), `y: 8` → `0`, over `dur-long` | `atelier-ease` |
| 2080   | CTAs (solid first, outline 80ms after)          | each: `opacity: 0` → `1`, `y: 8` → `0`, over `dur-long`     | `atelier-ease` |
| 2400   | Scroll indicator (bottom)                       | `opacity: 0` → `1`, over `dur-long`. Then `animate-scroll-pulse` takes over. | `atelier-ease` |

Total entrance: ~3.1s from first paint to last element settled. Long by SaaS standards. Right for this category.

### 4.2 The letterform detail

"ASCENSION" is the single moment of typographic motion on the site. Each character begins at `opacity: 0` with `letter-spacing` collapsed to `0.20em` (well below `tracking-ascend` at `0.42em`). The characters fade in left-to-right at 60ms apart, and the **whole wordmark's** `letter-spacing` simultaneously expands from `0.20em` to `0.42em` over the full 1200ms. The effect: the word arrives whole, then settles into its final breath. Read as "inhale."

Implementation note: animate `letter-spacing` as a CSS variable on the wordmark element, since `letter-spacing` is the rare property here that triggers layout — but it's exactly one element, exactly once, on a static load. The cost is acceptable for the signature moment. **This is the only place on the site this exception is granted.**

### 4.3 Below-the-fold rule

Anything not in the first viewport on load does **not** participate in the page-load timeline. It is served static (visible, at rest position), and its motion is owned by its intersection-observer reveal, which only fires when the user scrolls it into view. Hydrating an animation for content the user cannot see is wasted work and risks the scrub timeline starting in a weird state if the user scrolls during the load.

### 4.4 Nav arrival ordering

Nav arrives at t=120ms, **before** the centered logo mark (t=280ms). Rationale: the nav is the site's chrome — it must be there to ground the page before the hero "performs." If the hero arrives first and the nav slides in after, the user has already started reading and the nav reads as an interruption. Chrome first, content second.

---

## 5. Scroll System

### 5.1 The inherited hero rhythm

`components/Hero.tsx` establishes the scroll grammar of the site. Every section that follows must feel like it lives in the same world. The hero's signature is **three layers moving at three different rates over the same scroll range**, scrubbed and linear:

- Foreground content: translateY 0 → -360px (fast)
- Mid-plane photo well: translateY 0 → -120px + scale 1 → 1.08 (slow, gentle zoom)
- Background hairline grid: scale 1 → 1.35 + opacity fade (slow, atmospheric)

All three are tied to `[start start, end start]` — i.e., the hero's full first-viewport scroll. The visual signature is **depth from differential rate**, not from camera tricks.

Every subsequent section either honors this (multiple planes, differential rate, scrub-linear) or refuses motion entirely. Nothing in between.

### 5.2 Scroll-scrub philosophy

Three modes, used in three distinct circumstances. Pick correctly per section.

**Mode A — `ScrollTrigger` pin + scrub.** The section pins to the viewport, scroll progresses an internal timeline. Use when the section has internal state that should advance with scroll (Selected Work: project crossfades; the Signature light sweep). Cost: pinning is expensive on the layout system; reserve it for sections where the payoff is unmistakable.

**Mode B — `ScrollTrigger` scrub without pin.** Layers inside the section move at differential rates as the section passes through the viewport (hero, Florida Performance diagram self-draw). Cheap, deterministic, reversible.

**Mode C — Intersection-observer reveal, fire-once.** When the section enters the viewport (threshold ~0.15), trigger a CSS class change that runs a `dur-long` `atelier-ease` fade-up on the entering content. No scroll binding. This is the default for prose sections (Manifesto, The Studio, copy in Process). The motion plays once on entry and the content is then at rest.

| Section              | Mode | Why                                                          |
| -------------------- | ---- | ------------------------------------------------------------ |
| Hero                 | B    | Already built — differential parallax over hero scroll range |
| Manifesto            | C    | Prose. Single fade-up. Nothing else.                         |
| Selected Work        | A    | Project crossfade benefits from pinned, scrubbed timeline    |
| Process              | C    | Numbered stages reveal one-by-one as IO threshold hits each  |
| The Glass            | C    | Material grid reveals; hover handles per-tile interaction    |
| Florida Performance  | B    | SVG diagram self-draws as the section enters and passes      |
| The Studio           | C    | Portrait + 200-word statement. Single fade-up.               |
| Inquire              | C    | Three fields. Each appears in turn on IO entry. That's it.   |
| Footer               | C    | Bottom-aligned static block fades in on entry.               |

### 5.3 The "no jarring snaps" rule

`html { scroll-behavior: smooth }` is already on (`app/globals.css` line 25). Confirmed and kept. **We do not add Lenis or any other smooth-scroll library.** Native smooth-scroll is sufficient and avoids the well-known accessibility issues (mouse wheel hijack, scrollbar position desync, screen-reader announcement timing) that custom smooth-scroll libraries introduce.

No `scroll-snap-type` is used anywhere on the site. Snapping the viewport to section boundaries breaks the differential-rate grammar — you cannot scrub if the scroll is quantized. The scroll is continuous, and the user's wheel/trackpad governs it.

### 5.4 ScrollTrigger configuration defaults

For every ScrollTrigger instance:

- `scrub: true` (linear scrub, never numeric/smoothed — smoothing fights `prefers-reduced-motion` and adds perceived lag).
- `invalidateOnRefresh: true` so resize/reflow doesn't desync the timeline.
- `fastScrollEnd: true` to terminate gracefully when the user flicks past the section.
- No `markers: true` in committed code.

---

## 6. Per-Element Microinteractions

### 6.1 Hover-state matrix

| Element                         | Idle                                       | Hover                                                              | Active / Pressed                                  | Focus-visible                                                     |
| ------------------------------- | ------------------------------------------ | ------------------------------------------------------------------ | ------------------------------------------------- | ----------------------------------------------------------------- |
| Nav link                        | `text-bone/70`                             | `text-bone` (full), 220ms `atelier-ease`. No underline.            | n/a                                               | 1px `text-gold` underline at 0.25em offset, 120ms in              |
| Button — solid                  | `bg-gold` `text-ink`                       | `bg-gold` brightness +6% (filter or explicit hex), 220ms `patina-out` | scale `0.985`, 120ms `patina-out`               | Outer 1px `text-gold` ring at 3px offset, no shadow               |
| Button — outline                | 1px `border-gold/60` `text-bone`           | `border-gold` (full) + `text-gold`, 220ms `patina-out`             | scale `0.985`, 120ms `patina-out`                 | Same gold ring at 3px offset                                      |
| Inline anchor (body copy)       | `text-bone/85` with 1px `text-gold/40` underline at 0.18em offset | underline goes to full `text-gold`, 220ms `atelier-ease` | n/a                                          | underline thickens to 1.5px (transform: scaleY)                   |
| Project card (Selected Work)    | image at `opacity: 0.92`, caption at `opacity: 0.6` | image to `opacity: 1`, caption to `opacity: 1`, 420ms `atelier-ease`. **No scale.** Hairline gold rule under title draws from left, 420ms. | n/a                                  | Same as hover, plus 1px `text-gold` outer ring at 8px offset      |
| Material swatch (The Glass)     | tile at rest, name visible                 | spec sheet (thickness, U-value, etc.) slides up from bottom edge, 420ms `atelier-ease`. Tile itself does not move. | n/a                  | Same reveal, triggered on focus                                   |
| Process stage number (01–06)    | `text-bone/30`, `font-light`               | n/a (these are not interactive — see Section 7.4)                  | n/a                                               | n/a                                                               |
| Form input (Inquire)            | 1px `border-bone/20`, label inside field   | border to `border-bone/40`, 220ms `atelier-ease`                   | n/a (text fields)                                 | border to `border-gold`, 1px gold outer ring at 2px offset, label lifts and shrinks to caption size, 220ms `atelier-ease` |
| Form submit button              | as solid button above                      | as solid button above                                              | loading: gold text replaced with a 1px hairline gold bar that scaleX 0→1 over the field width while the request runs | as solid button focus       |
| Logo (nav, clickable home)      | `text-gold/85`                             | `text-gold` (full), 220ms `patina-out`. No transform.              | n/a                                               | gold ring at 4px offset                                           |
| Footer links                    | `text-bone/50`                             | `text-bone/85`, 220ms `atelier-ease`                               | n/a                                               | gold underline, same as inline anchors                            |

### 6.2 The "no scale on project cards" decision

Scaling an image card on hover is a Webby Award reflex. Every architecture portfolio does it. We do not, because:

1. It re-paints the image (filter/transform causes a layer promotion that can produce subpixel re-rasterization on retina).
2. It announces "this is clickable" in a way that is louder than the cursor change. Restraint says: the cursor is enough.
3. Project images on this site are art objects. Scaling them implies they belong to the UI, not to the gallery. They belong to the gallery.

What the project card does instead: opacity lifts on image, caption lifts on opacity, and a 1px gold hairline rule draws from left under the project title over 420ms `atelier-ease`. The rule is the **only** signal that motion has occurred — quiet, deliberate, jewelry-like.

### 6.3 Cursor

**Default native cursor. No custom cursor.**

Reasoning: a custom cursor (a circle that lags behind the pointer, transforms on hover, etc.) is the single most overused signal of "this is a portfolio site, please hire me" in the past five years. Our audience is not impressed; they may even read it as inexperienced. Native cursor is the choice of Hermès, Aman, Loro Piana, and every gallery site we benchmarked.

The cursor changes via standard CSS `cursor:` declarations:

- `cursor: pointer` on buttons, links, project cards, material swatches.
- `cursor: text` on form fields (browser default; explicit is fine).
- No `cursor: none` anywhere. No `cursor: url(...)` anywhere.

### 6.4 Focus rings

The default browser focus ring on a dark site is a navy/blue glow — a brand violation. We replace it everywhere with a 1px solid `text-gold` outer ring at a per-element offset, no shadow, no glow.

Rules:

- `:focus` without `:focus-visible` is suppressed (`outline: none`) — clicks should not draw rings.
- `:focus-visible` triggers the gold ring with `outline: 1px solid hsl(var(--gold))`, `outline-offset: 2–8px` per element type (see matrix).
- The ring appears over `dur-micro` (120ms), eased `atelier-ease`. Animate `outline-color` from transparent to gold, not the outline itself (animating outline triggers layout in some engines).
- Never use `box-shadow` for the focus ring — `outline` does not affect layout and is the correct mechanism.

### 6.5 Idle behavior on the logo

The logo does **not** idle-animate. No pulse, no shimmer, no slow rotation. Idle logos are the visual equivalent of a person fidgeting in a quiet room. Restraint says: still.

The single exception is the bottom-of-hero scroll indicator, which uses the existing `animate-scroll-pulse` keyframe (already in `tailwind.config.ts`). That animation is permitted because (a) it teaches a behavior — scroll — at the moment the user needs to learn it, and (b) it fades to zero before the user has scrolled half a viewport. It terminates. It is not decorative.

---

## 7. Per-Section Motion Intent

### 7.1 Nav

**Mode:** decorative only — no scrub.
**On scroll:** the nav does not shrink, does not change height, does not change background. It stays at `h-14 sm:h-[68px]` for the life of the page. At `scrollY > 60px`, the nav's background fades from fully transparent to `bg-ink/85` with a 1px `border-b border-gold/15` over `dur-short` `patina-out`. That is the only scroll-dependent change.
**The reason we do not shrink the nav:** shrinking nav bars are an interaction that signals "responsive web app" — Slack, Notion, Linear. We are not those. The nav is a quiet horizontal rule, and quiet horizontal rules do not move.
**Memorable beat:** none. The nav is plumbing. If you remember the nav, we failed elsewhere.

### 7.2 Hero — already implemented

Documented in Section 5.1 and `components/Hero.tsx`. The page-load orchestration (Section 4) runs first, ending at t≈2.4s with the scroll indicator settling. The user's first scroll event then engages the scrubbed parallax timeline — foreground translates up fast, photo well drifts up slow and scales 1.08, hairline grid scales 1.35 and fades, scroll indicator opacity falls to zero by 8% of progress. The transition between load and scrub is seamless because the load timeline finishes with every layer in its rest state, which is exactly the scrub timeline's t=0 state.
**Memorable beat:** the differential-rate parallax over the first viewport of scroll. It teaches the visual language of the site in three seconds.

### 7.3 Manifesto

A 20-word statement of the studio's belief. It is, by design, the smallest section on the page.
**Mode:** C — intersection-observer reveal, fire-once.
**Trigger:** section enters viewport at threshold 0.4 (i.e., almost half-visible).
**Animation:** the entire paragraph fades from `opacity: 0` to `opacity: 0.85` and translates from `y: 12px` to `y: 0` over `dur-long` (720ms) eased `atelier-ease`. One element, one keyframe. Nothing else moves.
**Forbidden in this section:** per-word stagger, per-character stagger, gradient fades, scroll-bound parallax. The point of the Manifesto is that the words are quiet enough to read. Motion would betray that.
**Memorable beat:** the silence after the words. We deliberately do not animate, so the prose carries.

### 7.4 Selected Work

The most complex motion section on the site. Four to six projects, stacked vertically, presented cinematically — one at a time, full-bleed, with a brief title/location caption.

**Mode:** A — `ScrollTrigger` pin + scrub.

**Mechanism:**

1. The Selected Work section pins to the viewport when its top hits the top of the viewport.
2. Within the pinned duration (`end: "+=" + (projects.length * 100) + "vh"`), the active project crossfades to the next as scroll progresses.
3. Crossfade is opacity-only — outgoing project from 1 → 0, incoming from 0 → 1, with a 15% overlap so neither plane is ever entirely empty.
4. A small scroll-progress indicator (1/4, 2/4, 3/4, 4/4) sits in the bottom-right, with the active number in `text-gold` and the others in `text-bone/30`. The active number changes via `transform: translateY` on a fixed-height column — old number translates up out of frame, new number translates in from below, over `dur-medium` `atelier-ease`. (Yes — this is a single permitted bit of typographic motion outside the hero. It is necessary for affordance.)
5. The project caption (title, location, year) fades in alongside the image with a 120ms delay relative to the image, so the eye lands on the photograph first.

**The companion image / horizontal scrub:** rejected. Two-plane simultaneous scrolling (image left, text right, opposite directions) is the second-most overused luxury-portfolio motion after custom cursors. We do not do it. The image is the show; the text accompanies.

**Memorable beat:** the moment the second project replaces the first. The eye is held by the pinned frame, the scroll wheel keeps turning, and the image dissolves into a new image without the page ever moving. It is the closest thing on the site to a cinema cut.

### 7.5 Process

Six numbered stages, 01 through 06. Each stage has a number, a stage name (e.g., "Site Reading," "Specification," "Fabrication"), and a paragraph of body copy.

**Mode:** C — intersection-observer reveal, fire-once, per stage.

**Layout & motion:**

1. The stage numbers are oversized, set in `font-display font-light` at `text-[clamp(4rem,12vw,9rem)]`, in `text-bone/12` — they read as background numerals more than as content.
2. The stage name and body copy sit to the right of the number (desktop) or below (mobile).
3. As each stage scrolls into view (IO threshold 0.2), three things happen in this order: (a) the number's color lifts from `text-bone/12` to `text-bone/30` over `dur-long`, (b) the stage name fades up `y: 12px → 0` over `dur-long` with a 100ms delay, (c) the body copy fades up `y: 12px → 0` over `dur-long` with a 200ms delay.
4. The number does not animate further. There is no "active stage" highlight as the user scrolls — once revealed, the section is at rest.

**Rejected alternative:** a sticky number column that scrubs as the right-side text scrolls. Too busy, and it breaks the inherited rhythm (the hero's structural motion is layered parallax, not pinned sidebars).

**Memorable beat:** the cumulative effect — by the time the user reaches stage 06, the page has revealed six identical, restrained, sequential gestures. The discipline is the message: this is how the studio works.

### 7.6 The Glass

Material library: 6–10 swatch tiles in a grid, each representing a glass specification (low-E, hurricane-rated, channel-laminated, etc.).

**Mode:** C for entry, decorative-CSS for per-tile interaction.

**Section entry:** the tile grid reveals via a staggered fade-up — `y: 12px → 0`, `opacity: 0 → 1`, 720ms each, **60ms stagger** across the tiles in row-major order. Stagger total budget: with 10 tiles, the last tile finishes ~1.3s after the first starts. Inside our `dur-epic` ceiling. Acceptable.

**Per-tile interaction:** on hover (or focus), the tile reveals a spec sheet that slides up from the bottom edge of the tile, occupying the lower 40% of the tile area. The slide is `transform: translateY(100%) → translateY(0)` on the spec sheet's container, combined with `opacity: 0 → 1`, over `dur-medium` `atelier-ease`. The tile's background image does **not** move, does **not** scale. Only the spec sheet enters.

The spec sheet contains: glass type, thickness (mm), U-value, sound class, certifications. Set in `font-display text-[11px] tracking-tagline uppercase`, in `text-bone/85` over a `bg-ink/85` panel.

On hover-out: spec sheet reverses (`translateY(0) → translateY(100%)`, opacity 1 → 0) over `dur-short` `exit-quiet`. Faster out than in — we are not asking the user to wait to leave.

**Memorable beat:** the moment a user runs their cursor across the row and the spec sheets rise in sequence. Restrained, useful motion that serves the catalog function.

### 7.7 Florida Performance

A single SVG diagram explaining hurricane-rated glazing performance — wind-load arrows, pressure ratings, the layered cross-section of the glass.

**Mode:** B — `ScrollTrigger` scrub without pin.

**Mechanism:** as the section passes through the viewport, the SVG's stroke paths self-draw via `stroke-dashoffset` animation, scrubbed to scroll. `stroke-dasharray` is set equal to each path's `getTotalLength()`, `stroke-dashoffset` is animated from that length to 0 as the section moves from `start: "top bottom"` to `end: "center center"`.

Numeric callouts (pressure ratings, glass thickness) fade in with `opacity: 0 → 1` over a short scrub range (10% of the section's scroll progress, centered on the section's vertical midpoint).

**No fill animations.** Stroke draws are sufficient; filling shapes in is too cartoon-y for the register.

**Memorable beat:** the diagram completes drawing right as it reaches dead center of the viewport — the user arrives at a finished technical illustration without consciously noticing it assembled.

### 7.8 The Studio

Single principal, oversized portrait (left half on desktop, full-width on mobile), 200-word statement (right half).

**Mode:** C — intersection-observer reveal, fire-once.

**Animation:**

1. Portrait: `opacity: 0 → 1`, `scale: 1.03 → 1`, over `dur-epic` (1200ms), `slow-arc`. The very faint zoom-down (not zoom-up) reads as the image "settling" into place, not as a Ken Burns effect — too small to be flashy, large enough to register.
2. Statement: fades up `y: 16px → 0`, `opacity: 0 → 0.85`, over `dur-long`, with a 300ms delay relative to the portrait.

Nothing else.

**Memorable beat:** the portrait's settle. It is the only moment on the site where an image actively (not via scrub) eases into rest.

### 7.9 Inquire

Three-field form: name, email, project location. A textarea for message. A submit button.

**Mode:** C for entry, decorative-CSS for per-field interaction.

**Section entry:** the form fields fade up `y: 12px → 0` in sequence, 100ms stagger, `dur-long` each, `atelier-ease`. Field heading and submit button bracket the fields with their own fade-ups.

**Per-field interactions:**

- **Focus:** border transitions from `border-bone/20` to `border-gold` over `dur-short` `atelier-ease`. Outer 1px gold ring appears at 2px offset over `dur-micro`.
- **Floating label:** the placeholder text is implemented as a positioned label that, on focus or when the field has a value, transitions `translateY` from inside the field down to just above the field's top edge, and shrinks via `transform: scale(0.78)` (not via `font-size` — which would trigger layout) over `dur-short` `atelier-ease`. The label color shifts from `text-bone/50` to `text-gold/80` in the same transition.
- **Validation error:** error message fades and slides in below the field, `opacity: 0 → 1`, `y: -4px → 0`, over `dur-medium` `atelier-ease`. The field border becomes `border-bone/40` (not red — the type and the message do the work). One-line error text in `text-bone/70` set in `font-display text-[11px] tracking-tagline uppercase` — same register as the rest of the site. **Errors do not shake the field. Errors do not pulse. Errors do not flash red.** The field is simply marked, briefly, with a small note.

**Submit pressed → loading state:** the gold solid button's label text fades to `opacity: 0` over `dur-short`. In its place, a 1px hairline gold bar scales horizontally (`scaleX: 0 → 1`) across the full width of the button over ~1.5s, repeating once if the request takes longer. (This is the **only** permitted looping animation on the site, and only while a request is in flight — it terminates the moment the response returns.)

**Submit success:** the form's three fields fade out (`opacity → 0`) and a single success message — "Received. We'll be in touch within two business days." — fades in via `opacity 0 → 1` and `y: 12 → 0` over `dur-long`. No checkmark animation. No confetti. The message is the success.

**Memorable beat:** the loading bar — quiet, deliberate, indistinguishable from a hairline gold rule until it animates. It signals "working" without panic.

### 7.10 Footer

The final frame. Studio name, address, IG handle, copyright, a small repetition of the logo.

**Mode:** C — intersection-observer reveal, fire-once.

**Animation:** the whole footer block fades up `y: 12px → 0`, `opacity: 0 → 1`, over `dur-long` `atelier-ease`, all elements together, no internal stagger. The footer is one chord, not a melody.

**Memorable beat:** none. The site ends in silence.

---

## 8. The "Elevating Light" Signature Moment

This is the single beat the visitor remembers. It is the namesake gesture — "Elevating Light. Expanding Space." rendered as motion.

### 8.1 Location

Exactly one location on the page: **the boundary between the Manifesto and Selected Work sections.** Specifically: it begins as the Manifesto's last line approaches the top of the viewport (i.e., as the user finishes reading the studio's statement), and it completes as the first Selected Work project pins to the viewport.

The Manifesto sits on `bg-ink` with high-contrast bone-colored prose. Selected Work begins with a full-bleed photograph. The signature moment is the transition between them — the moment a sun line crosses the wall the manifesto is written on, lifting briefly, then revealing the work below.

It does not appear anywhere else. Not on hover. Not in the hero. Not in The Glass. The signature is singular by construction.

### 8.2 What it does visually

Across the Manifesto section's wall (the section's `bg-ink` background area), a soft gradient sweep travels diagonally from the lower-left to the upper-right, simulating a sun line that has just cleared a roof and is moving across the room.

**Geometry:** a 45-degree gradient band, ~30vh wide at the perpendicular, with a soft falloff at both edges (radial blur over 8vh). The band travels from `-40vh, +40vh` (off-screen lower-left) to `+140vh, -40vh` (off-screen upper-right), pinned across the Manifesto's scroll range.

**Color:** the gradient is **not gold.** It is a low-saturation warm white — `hsl(38 30% 92% / 0.06)` at the band's brightest point, falling to fully transparent at the edges. Gold-tinted, yes, but barely visible. The user sees a warmth move across the wall, not a colored highlight.

**Shadow on type:** as the gradient passes behind the Manifesto's prose, each line of the manifesto gains a soft `text-shadow` of `0 1px 8px hsl(var(--ink) / 0.85)` for the duration of the band crossing that line — adding apparent depth to the type as if the light were behind it. The shadow eases on as the band's leading edge crosses the line's vertical center, eases off as the trailing edge passes. Implementation: animate `text-shadow` via CSS variable on each manifesto line, value coupled to that line's distance from the band's center, computed once per scroll tick by GSAP.

**Duration:** the full sweep takes `dur-signature` (2.8s) of scroll-bound progress. Because it's scrubbed, the actual wall-clock duration depends on the user's scroll speed; at a typical reading pace through the Manifesto, the sweep completes over ~3–5 wall-clock seconds.

### 8.3 Interaction with content readability

The band's peak opacity is 0.06 — barely above noise floor. At no point is the type made harder to read. The text-shadow lift, importantly, **improves** readability while the band crosses by darkening the immediate background behind each line (the shadow extends down, deepening the apparent shadow under the prose). This is the load-bearing argument: the signature moment makes the manifesto **more legible** at the precise moment the visitor is reading it.

### 8.4 Why it's worth the cost

Implementation cost: ~80 lines of GSAP, one new SVG/CSS gradient layer, one ScrollTrigger pin + scrub, a per-line text-shadow tween. Maybe a day's careful work. Two days with polish.

Brand argument: "Elevating Light. Expanding Space." is the studio's tagline. It appears on the hero. It is the entire premise of premium windows: **what windows do is move light through rooms.** The site has been a black, restrained, content-led document for everything up to this point. Then, for one moment, exactly where the prose hits its emotional peak, the site **demonstrates** the proposition — light moves across a wall, type gains depth from a shadow that wasn't there before, and the user understands viscerally what the studio sells. The proof is not in the technical specs in the Glass section. The proof is in the gesture. That's the beat people tell their architect about.

### 8.5 Reduced-motion fallback

The sweep does not run. Instead, a single static linear-gradient overlay sits on the Manifesto's background at 0.04 opacity, oriented at the same 45-degree angle — a faint warmth, motionless. The manifesto's per-line text-shadow is replaced by a constant subtle `text-shadow: 0 1px 4px hsl(var(--ink) / 0.4)` applied to all lines. The depth is preserved as a static composition; the motion is not.

---

## 9. Reduced Motion Fallback Strategy

`prefers-reduced-motion: reduce` is honored everywhere. The fallback for each motion category:

| Motion category                           | Reduced-motion behavior                                                                                                                          |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hero parallax (3 layers)                  | No GSAP timeline. All three layers rendered at their rest position (this is already the SSR HTML state). Static, viewable, complete.             |
| Hero page-load orchestration              | No timeline. All elements rendered at `opacity: 1`, `y: 0`, `letter-spacing: 0.42em` from first paint. Scroll indicator visible but not pulsing. |
| Scroll indicator pulse                    | Static gold bar at 50% position. No animation.                                                                                                   |
| Intersection-observer fade-ups            | Content visible at full opacity and `y: 0` from initial render. IO callback either skipped or applies a no-op final class.                       |
| Nav scroll fade (background appears)      | Nav background fades on/off as designed — but instantly (`dur-micro` enforced via reduced-motion media query). Behavior preserved; timing collapses. |
| Button / nav / form hovers                | Color shifts retained; **scale removed**; durations collapse to ~10ms via the global `prefers-reduced-motion` rule.                              |
| Project card hover (caption lift, rule draw) | Caption appears at full opacity instantly on hover. Hairline rule drawn full-width statically, not animated.                                 |
| Material swatch reveal                    | Spec sheet appears at full opacity on hover, no slide.                                                                                           |
| Form label float                          | Label remains in floated position permanently (so input is never crowded), no transition between states.                                         |
| Selected Work pinned crossfade            | Pin disabled. Projects rendered as a normal vertical stack, each at full opacity. User scrolls through them naturally.                           |
| Process stage reveals                     | Numbers, headings, body copy all at full opacity from initial render.                                                                            |
| Florida Performance SVG self-draw         | Diagram rendered complete (full strokes, all callouts visible) from initial render. No `stroke-dashoffset` animation.                            |
| The Studio portrait settle                | Portrait at `scale: 1`, full opacity from initial render.                                                                                        |
| Inquire form submit loading bar           | Animated scaleX replaced by a static text label change: "Sending…" → "Received." No motion.                                                      |
| **Elevating Light signature sweep**       | Replaced by a static low-opacity diagonal gradient overlay + constant subtle text-shadow on Manifesto prose (Section 8.5). Composition preserved; motion absent. |

A global `prefers-reduced-motion: reduce` CSS block (Section 2.4) collapses all transition and animation durations to near-zero, so any CSS-based motion automatically falls back even if a specific tween was overlooked.

---

## 10. Implementation Primitives

Minimal abstractions. Motion lives next to the markup it animates — `Hero.tsx` already does this and is the reference pattern.

### 10.1 Hooks worth extracting

**`useReducedMotion()`** — recommended.

```ts
// lib/useReducedMotion.ts (suggested location)
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mql.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);
  return reduced;
}
```

Used in every component that builds a GSAP timeline. Hero.tsx currently checks `matchMedia` inline — that pattern is fine and need not be refactored unless a new section needs the reactive version (i.e., the user toggles the preference live).

**`useReveal()`** — recommended.

A single intersection-observer hook used by every Mode-C section (Manifesto, Process, The Glass entry, The Studio, Inquire entry, Footer). It attaches an observer to a ref, and toggles a `data-revealed="true"` attribute on the element once the threshold is met. CSS handles the actual transition based on the attribute:

```css
[data-reveal] { opacity: 0; transform: translateY(12px); transition: opacity var(--dur-long) var(--ease-atelier), transform var(--dur-long) var(--ease-atelier); }
[data-reveal][data-revealed="true"] { opacity: 1; transform: translateY(0); }
@media (prefers-reduced-motion: reduce) {
  [data-reveal] { opacity: 1; transform: none; transition: none; }
}
```

Authoring stagger via CSS variables (`--reveal-delay: 100ms` set inline or via Tailwind arbitrary value) keeps everything declarative for the simple cases.

### 10.2 Components worth extracting

Skip them, for now. There are exactly two `ScrollTrigger`-pinned sections in the spec (Hero, Selected Work) — and they have different mechanics. A `<ScrollScrub>` wrapper that tries to abstract both will end up with more props than it saves lines of code. **Hand-write the GSAP for each section in its own file.** Co-location with the markup is the rule (see Hero.tsx for the canonical pattern).

The Selected Work pin will live in `components/SelectedWork.tsx`. The Florida Performance scrub in `components/FloridaPerformance.tsx`. The signature light moment in `components/Manifesto.tsx` (since it pins the Manifesto, not Selected Work — Selected Work starts after the signature completes).

### 10.3 What we do **not** extract

- A motion config object listing all durations and easings — they belong as CSS custom properties on `:root` (Section 3.2). One source of truth.
- A `<FadeUp>` component — too granular; the `data-reveal` attribute pattern is lighter.
- A motion variants library à la Framer Motion's `variants` — wrong tool for the job; GSAP timelines and CSS classes are the only motion authoring mechanisms allowed.
- A `motion/` directory. Co-location is the rule. Each component owns its motion.

### 10.4 Conservative ethic

Premature abstraction is the enemy of restraint. Build sections one at a time. When you write the third pinned section (you won't), extract `<ScrollScrub>`. Until then: handcraft.

---

## 11. Anti-patterns — Named and Forbidden

Closing inventory. Each of these is forbidden by default. If a future contributor argues to introduce one, the rationale here is the answer.

| Anti-pattern                                       | Why it's out                                                                                                                                          |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Magnetic button hover (buttons bend toward cursor) | A portfolio-site reflex. Reads as twee, not premium. The cursor is the affordance; the button is the button.                                          |
| Cursor follower / lagging colored blob             | The single most overused "luxury web" signal. Our reference brands (Aman, Aesop, Hermès) do not do this.                                              |
| Text shimmer / sliding gradient on hover           | Indistinguishable from credit-card-rewards-site CTAs. The gold is a hue, not a light source.                                                          |
| Skeleton loaders pulsing                           | Confesses to slowness rather than designing it out. We serve static composition-matched placeholders.                                                 |
| Full-page route transitions (slide / wipe)         | Anchored scrolls on a single page; no route transitions needed. If routes are added later, a `dur-short` opacity cross-fade is the maximum.            |
| Auto-playing carousels                             | Carousels are forbidden entirely on this site. Selected Work is a vertical stack with pinned crossfade, scroll-driven, user-paced.                    |
| Parallax applied to body copy                      | Only compositional layers parallax (the hero's photo well, the hairline grid). Text never has differential rate against its reading column — illegible. |
| Looping hero animations                            | The hero terminates. The scroll indicator pulses briefly and fades. After load, the hero is at rest until the user scrolls.                          |
| Hover-spawned tooltips on every element            | Tooltips appear only on icon-only buttons where the icon's meaning is ambiguous (currently: none). Decorative tooltips are forbidden.                |
| `transition: all` on any selector                  | Transitions are property-specific. `all` accidentally animates layout properties and tanks performance.                                              |
| Browser-default `ease` curve                       | Not in the easing vocabulary. Every transition uses a named token.                                                                                   |
| Animating `box-shadow`, `filter: blur()` on hover  | Both are paint-heavy. Use opacity layering for shadow effects, and pre-rendered blur for any blur visual.                                            |
| Animating `letter-spacing`                         | Triggers layout. Permitted exactly once on the site: the hero's "ASCENSION" wordmark on page load. Nowhere else.                                     |
| Scroll-snap on the section container               | Quantizes the scroll, breaks the differential-rate grammar.                                                                                          |
| Bounce / elastic easings (`back.out`, `elastic`)   | Material overshoot is a cartoon idiom. Glass does not bounce.                                                                                        |
| Confetti, fireworks, particle systems              | Not in this category. Ever.                                                                                                                          |
| Idle micro-animations on the logo                  | The logo is still. Stillness is a brand asset.                                                                                                       |
| Scroll-jacking / virtual scrollers (Lenis, etc.)   | Native smooth-scroll is already on and is sufficient. Custom scrollers introduce accessibility and predictability bugs.                              |
| Mouse-tracked viewport parallax                    | The viewport is governed by scroll, not cursor position. Mouse-tracked parallax is an iPad demo idiom, not a glazing studio's idiom.                |
| Animated SVG icons (drawing themselves)            | The Florida Performance diagram is the one place SVGs self-draw, and it is scroll-bound and terminates. No other icons animate on the site.          |
| Page-load splash screens with the logo             | Forbidden. The first paint **is** the entry. There is no "loading" screen before the hero.                                                           |
| Hover lifts via `box-shadow` increase              | Card-shadow lifts are a SaaS idiom. We do not raise cards. Cards are flush.                                                                          |

---

## Closing note

Every motion decision on this site has a single test: **does this serve the content's hierarchy, or does it perform for the user?** If it performs, cut it. If it serves, keep it — and only if it would survive the same test in print.

The site has one memorable beat (Section 8). Everything else is the quiet that lets that beat land.
