"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { scrollStore } from "@/lib/scrollStore";

interface VelocityRibbonProps {
  items: string[];
  className?: string;
  /** Seconds for one full loop at rest */
  duration?: number;
  /** -1 drifts left (default), 1 drifts right */
  direction?: 1 | -1;
  /** "serif": italic serif. "syne": uppercase architectural outline */
  look?: "serif" | "syne";
}

const BASE = 1;
const MAX_BOOST = 6;

/**
 * A single typographic ribbon: disciplines in italic serif, divided by fine slashes. No
 * pills, no boxes. It drifts left at rest and speeds up with Lenis scroll velocity, then
 * eases back. With reduced motion it stands still and wraps.
 */
export function VelocityRibbon({ items, className = "", duration = 70, direction = -1, look = "serif" }: VelocityRibbonProps) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || items.length === 0) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const track = el.querySelector("[data-track]");
        const loop = gsap.fromTo(track, { xPercent: direction === -1 ? 0 : -50 }, { xPercent: direction === -1 ? -50 : 0, duration, ease: "none", repeat: -1 });
        let boost = BASE;
        const tick = () => {
          const target = BASE + Math.min(Math.abs(scrollStore.velocity) * 0.12, MAX_BOOST);
          boost += (target - boost) * 0.07;
          loop.timeScale(boost);
        };
        gsap.ticker.add(tick);
        return () => {
          gsap.ticker.remove(tick);
          loop.kill();
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [items.length, duration, direction] }
  );

  if (items.length === 0) return null;

  return (
    <div ref={root} className={`overflow-hidden ${className}`}>
      {/* Two identical halves: moving by exactly -50% loops without a seam */}
      <div data-track className="flex w-max will-change-transform motion-reduce:w-full motion-reduce:flex-wrap">
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy === 1}
            aria-label={copy === 0 ? "Disciplines" : undefined}
            className={`flex shrink-0 items-center whitespace-nowrap motion-reduce:flex-wrap motion-reduce:whitespace-normal ${
              copy === 1 ? "motion-reduce:hidden" : ""
            }`}
          >
            {items.map((item, n) => (
              <li key={`${copy}-${item}`} className="flex items-baseline">
                <span aria-hidden="true" className="t-catalog mr-3 self-start pt-[0.4em] opacity-55">
                  {String(n + 1).padStart(2, "0")}
                </span>
                <span
                  className={
                    look === "syne"
                      ? "t-syne text-[clamp(1.1rem,2.4vw,2.2rem)] !leading-none text-transparent [-webkit-text-stroke:1px_var(--page-ink)]"
                      : "t-serif text-[clamp(1.6rem,3.2vw,3rem)] italic leading-none"
                  }
                >
                  {item}
                </span>
                <span
                  aria-hidden="true"
                  className="px-[clamp(1rem,2.2vw,2.2rem)] font-light text-[var(--accent-ochre)] text-[clamp(1.6rem,3.2vw,3rem)] leading-none"
                >
                  /
                </span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
