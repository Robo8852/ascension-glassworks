import { Hero } from "@/components/Hero";
import { Logo } from "@/components/Logo";

export default function Page(): React.JSX.Element {
  return (
    <main className="relative">
      <Hero />

      {/* Scroll runway — gives the parallax room to play (~150vh).
          Sits beneath the hero in pure brand-black with a few quiet markers
          so the page feels intentional rather than empty. */}
      <section
        aria-label="Scroll runway"
        className="relative min-h-[150vh] w-full bg-ink"
      >
        {/* Top hairline divider in gold */}
        <div className="absolute inset-x-0 top-0 mx-auto h-px w-[min(80%,960px)] bg-gold/30" />

        <div className="mx-auto flex max-w-5xl flex-col items-center px-6 pt-32 text-center">
          <Logo
            size={56}
            className="text-gold"
            title=""
          />
          <p className="mt-10 font-display text-[10px] uppercase tracking-subtitle text-gold">
            Sarasota &middot; Florida
          </p>
          <h2 className="mt-6 font-display text-3xl sm:text-4xl md:text-5xl font-light leading-tight text-bone">
            A window is a quiet decision.
            <br />
            Make it the right one.
          </h2>
          <p className="mt-8 max-w-lg font-display font-light text-[0.9375rem] sm:text-base leading-[1.8] tracking-[0.015em] text-bone/55">
            Continue scrolling. The hero above carries the lockup upward as the
            placeholder beneath drifts at a slower pace — a deliberate
            separation of foreground from frame.
          </p>
        </div>

        {/* Bottom hairline divider */}
        <div className="absolute inset-x-0 bottom-16 mx-auto h-px w-[min(60%,720px)] bg-gold/20" />
      </section>
    </main>
  );
}
