"use client";

import * as React from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";

/**
 * V1 — Faithful Black-Tie Monochrome.
 *
 * Parallax mechanic (engine: GSAP + ScrollTrigger):
 *  - Foreground text translates UP fast        (~ -360px over the hero scroll)
 *  - Background placeholder image well drifts UP slowly (~ -120px) and scales to 1.08
 *  - A faint gold hairline grid scales up subtly (1 -> 1.35) and fades out
 *  - All three are tied to scroll progress over the hero's
 *    [start start, end start] range so the effect is sustained and obvious
 *    within the first viewport of scroll.
 */
export function Hero(): React.JSX.Element {
  const heroRef = React.useRef<HTMLElement | null>(null);
  const foregroundRef = React.useRef<HTMLDivElement | null>(null);
  const placeholderRef = React.useRef<HTMLDivElement | null>(null);
  const gridRef = React.useRef<HTMLDivElement | null>(null);
  const scrollIndicatorRef = React.useRef<HTMLDivElement | null>(null);

  // Register the ScrollTrigger plugin once per mount. gsap.registerPlugin is
  // idempotent so re-registering on a remount is safe.
  React.useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
  }, []);

  useGSAP(
    () => {
      // Respect prefers-reduced-motion: skip building the parallax entirely
      // and leave every layer in its resting state.
      if (
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }

      if (!heroRef.current) return;

      // Main parallax timeline — scrubbed to scroll progress over the hero
      // section's full first-viewport range (top top -> bottom top, which is
      // the GSAP equivalent of Motion's offset: ["start start", "end start"]).
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          // scrub: true ties the timeline progress directly to scroll, exactly
          // like Motion's useScroll + useTransform (un-smoothed, linear).
          scrub: true,
        },
      });

      // Layer 3 — Foreground (logo + lockup + CTAs).
      // Motion: y [0,1] -> [0, -360]; opacity [0, 0.55, 0.85] -> [1, 0.85, 0].
      // The y is linear so a single full-duration tween is exact.
      // The opacity has two segments — reproduce as two sequential tweens at
      // the matching timeline positions (timeline duration normalises to 1
      // under scrub, so timeline-time == scrollYProgress).
      tl.to(
        foregroundRef.current,
        { y: -360, duration: 1 },
        0,
      );
      tl.to(
        foregroundRef.current,
        { opacity: 0.85, duration: 0.55 },
        0,
      );
      tl.to(
        foregroundRef.current,
        { opacity: 0, duration: 0.3 },
        0.55,
      );

      // Layer 2 — Placeholder image well.
      // Motion: y [0,1] -> [0, -120]; scale [0,1] -> [1, 1.08].
      tl.to(
        placeholderRef.current,
        { y: -120, scale: 1.08, duration: 1 },
        0,
      );

      // Layer 1 — Faint gold hairline grid.
      // Motion: y [0,1] -> [0, -80]; scale [0,1] -> [1, 1.35];
      // opacity [0, 0.6, 1] -> [0.55, 0.25, 0].
      tl.to(
        gridRef.current,
        { y: -80, scale: 1.35, duration: 1 },
        0,
      );
      tl.to(
        gridRef.current,
        { opacity: 0.25, duration: 0.6 },
        0,
      );
      tl.to(
        gridRef.current,
        { opacity: 0, duration: 0.4 },
        0.6,
      );

      // Scroll indicator — fade out by ~8% of hero scroll progress.
      // Placed on the same scrubbed timeline so timeline-time == scroll
      // progress, matching Motion's [0, 0.08] -> [1, 0] transform.
      tl.to(
        scrollIndicatorRef.current,
        { opacity: 0, duration: 0.08 },
        0,
      );
    },
    { scope: heroRef },
  );

  return (
    <section
      ref={heroRef}
      aria-label="Ascension Glassworks hero"
      className="relative isolate min-h-screen w-full overflow-hidden bg-ink pt-14 sm:pt-[68px]"
    >
      {/* Layer 1 — Faint gold hairline grid (back-most, slow + scaling) */}
      <div
        ref={gridRef}
        aria-hidden
        style={{ opacity: 0.55 }}
        className="hairline-grid pointer-events-none absolute inset-0 -z-10"
      />

      {/* Layer 2 — Photo placeholder well (slow parallax) */}
      <div
        ref={placeholderRef}
        aria-hidden
        className="absolute inset-x-0 bottom-0 top-14 sm:top-[68px] z-0 flex items-center justify-center px-6 sm:px-12 lg:px-24"
      >
        <div className="relative h-[78vh] w-full max-w-[1400px]">
          {/* Hairline gold border frame */}
          <div className="absolute inset-0 border border-gold/40" />
          {/* Inner offset frame for depth */}
          <div className="absolute inset-3 border border-gold/15" />
          {/* Diagonal hatch fill */}
          <div className="diagonal-hatch absolute inset-0" />
          {/* Soft vignette */}
          <div className="placeholder-vignette absolute inset-0" />

          {/* Corner tag */}
          <div className="absolute left-4 top-4 flex items-center gap-2 text-gold/70">
            <span
              aria-hidden
              className="inline-block h-px w-6 bg-gold/60"
            />
            <span className="font-display text-[10px] uppercase tracking-tagline">
              Photo Placeholder
            </span>
          </div>

          {/* Corner registration ticks */}
          <CornerTick className="absolute left-0 top-0" />
          <CornerTick className="absolute right-0 top-0 rotate-90" />
          <CornerTick className="absolute right-0 bottom-0 rotate-180" />
          <CornerTick className="absolute left-0 bottom-0 -rotate-90" />
        </div>
      </div>

      {/* Layer 3 — Foreground lockup (fast parallax) */}
      <div
        ref={foregroundRef}
        className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 text-center"
      >
        {/* Logo mark */}
        <Logo
          size={132}
          className="text-gold"
          title="Ascension Glassworks"
        />

        {/* ASCENSION wordmark */}
        <h1 className="mt-10 font-display text-bone">
          <span className="block text-[clamp(2.75rem,9vw,7.5rem)] font-light leading-none tracking-ascend uppercase">
            Ascension
          </span>
        </h1>

        {/* Gold hairline rules + GLASSWORKS subtitle */}
        <div className="mt-6 flex w-full max-w-[640px] items-center justify-center gap-5">
          <span aria-hidden className="h-px flex-1 bg-gold" />
          <span className="font-display text-gold text-[clamp(0.75rem,1.6vw,1.125rem)] font-medium uppercase tracking-subtitle">
            Glassworks
          </span>
          <span aria-hidden className="h-px flex-1 bg-gold" />
        </div>

        {/* Tagline */}
        <p className="mt-8 font-display text-bone/85 text-[clamp(0.7rem,1.1vw,0.875rem)] uppercase tracking-tagline">
          Elevating Light. Expanding Space.
        </p>

        <p className="mt-10 max-w-lg font-display font-light text-[0.9375rem] sm:text-base leading-[1.8] tracking-[0.015em] text-bone/60">
          Premium window installation for Sarasota&rsquo;s most considered homes.
          Hurricane-rated glazing, architectural precision, and a finish that
          earns its place in the room.
        </p>

        {/* CTAs */}
        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:gap-5">
          <Button variant="solid" size="lg">
            Request a Consultation
          </Button>
          <Button variant="default" size="lg">
            View Portfolio
          </Button>
        </div>
      </div>

      {/* Scroll indicator — bottom center, gold */}
      <div
        ref={scrollIndicatorRef}
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-8 z-20 flex flex-col items-center gap-3 text-gold"
      >
        <span className="font-display text-[10px] uppercase tracking-tagline">
          Scroll
        </span>
        <span className="relative block h-10 w-px bg-gold/30 overflow-hidden">
          <span className="absolute left-0 top-0 block h-3 w-px animate-scroll-pulse bg-gold" />
        </span>
      </div>
    </section>
  );
}

function CornerTick({ className }: { className?: string }): React.JSX.Element {
  return (
    <span
      aria-hidden
      className={"pointer-events-none block h-5 w-5 " + (className ?? "")}
    >
      <span className="absolute left-0 top-0 block h-px w-5 bg-gold" />
      <span className="absolute left-0 top-0 block h-5 w-px bg-gold" />
    </span>
  );
}

export default Hero;
