import * as React from "react";
import { cn } from "@/lib/utils";

interface LogoProps extends React.SVGAttributes<SVGSVGElement> {
  /** Width in px (height auto-scales). Default 96. */
  size?: number;
  /** Accessible label. Pass empty string to mark decorative. */
  title?: string;
}

/**
 * Ascension Glassworks "A" mark.
 *
 * A clean isoceles triangle (the A) plus three parallel ascending
 * diagonals that form the right side of the A — exactly mirroring
 * the brand sheet primary mark. Stroked in gold, no fill.
 */
export const Logo = React.forwardRef<SVGSVGElement, LogoProps>(
  ({ className, size = 96, title = "Ascension Glassworks", ...props }, ref) => {
    const decorative = title === "";
    return (
      <svg
        ref={ref}
        viewBox="0 0 200 200"
        width={size}
        height={size}
        role={decorative ? "presentation" : "img"}
        aria-hidden={decorative ? true : undefined}
        aria-label={decorative ? undefined : title}
        className={cn("block", className)}
        fill="none"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="square"
        strokeLinejoin="miter"
        {...props}
      >
        {!decorative && <title>{title}</title>}

        {/* Outer triangle (the A silhouette) */}
        {/* Apex at (100, 14), base from (28, 178) to (172, 178) */}
        <path d="M100 14 L28 178 L172 178 Z" />

        {/* Crossbar of the A — short, sits a bit below mid-height */}
        <line x1="64" y1="124" x2="118" y2="124" />

        {/* Three ascending parallel diagonals forming the right side accent */}
        {/* Each is parallel to the right edge of the triangle (slope from
            apex (100,14) to base-right (172,178)). Spaced inward to the left
            so they read as a stack rising into the apex. */}
        <line x1="120" y1="178" x2="74" y2="74" />
        <line x1="138" y1="178" x2="92" y2="74" />
        <line x1="156" y1="178" x2="110" y2="74" />
      </svg>
    );
  }
);
Logo.displayName = "Logo";

export default Logo;
