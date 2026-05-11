import * as React from "react";
import Link from "next/link";
import { Logo } from "@/components/Logo";

export function Nav(): React.JSX.Element {
  return (
    <div className="fixed top-0 inset-x-0 z-50 bg-ink border-b border-gold/15">
      <nav aria-label="Primary">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 sm:px-8 h-14 sm:h-[68px]">
          <Link
            href="/"
            aria-label="Ascension Glassworks — Home"
            className="inline-flex items-center text-gold"
          >
            <Logo size={28} className="sm:hidden" title="" />
            <Logo size={32} className="hidden sm:block" title="" />
          </Link>

          <ul className="flex items-center gap-6 sm:gap-10">
            <li>
              <a
                href="#work"
                className="font-display text-[10px] uppercase tracking-tagline text-bone/75 hover:text-gold transition-colors duration-300"
              >
                Work
              </a>
            </li>
            <li>
              <a
                href="#approach"
                className="font-display text-[10px] uppercase tracking-tagline text-bone/75 hover:text-gold transition-colors duration-300"
              >
                Approach
              </a>
            </li>
            <li>
              <a
                href="#contact"
                className="font-display text-[10px] uppercase tracking-tagline text-bone/75 hover:text-gold transition-colors duration-300"
              >
                Contact
              </a>
            </li>
          </ul>
        </div>
      </nav>
    </div>
  );
}

export default Nav;
