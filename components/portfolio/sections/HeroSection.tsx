"use client";

import { KineticTextMask } from "@/components/ui/KineticTextMask";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { LINKS } from "@/lib/links";

/**
 * 00 / Index. The bronze sculpture floats centrally (rendered by the persistent
 * canvas behind), and the name overlaps it in mix-blend-mode: difference, so the
 * letters invert wherever they cross glass and bronze. Both lines wait for the
 * preloader's curtain, then rise out of their masks.
 */
export function HeroSection() {
  return (
    <section
      id="top"
      data-room="void"
      className="relative flex min-h-[100svh] flex-col justify-between pb-28 pt-[var(--header-h)] sm:pb-10"
    >
      <div className="shell relative flex flex-1 flex-col justify-center pt-6">
        <p className="t-catalog mb-[clamp(1rem,3vw,2.5rem)] flex items-center gap-3 opacity-70">
          <span>[ Full-stack • AI/ML • MLOps • DevOps // Mumbai ]</span>
        </p>

        <h1
          aria-label="Tanmay Mirgal"
          className="pointer-events-none relative select-none text-[#F2EDE4] mix-blend-difference"
        >
          <KineticTextMask
            as="span"
            text="Tanmay"
            when="intro"
            className="t-syne block text-[clamp(3.2rem,12.6vw,14.4rem)] !leading-[0.86] tracking-[-0.045em]"
          />
          <KineticTextMask
            as="span"
            text="*Mirgal*"
            when="intro"
            delay={0.18}
            className="t-serif block text-right text-[clamp(5rem,19vw,22rem)] italic !leading-[0.78] sm:pr-[4vw]"
          />
        </h1>
      </div>

      <div className="shell relative flex flex-wrap items-end justify-between gap-x-8 gap-y-8">
        <KineticTextMask
          as="p"
          by="lines"
          when="intro"
          delay={0.7}
          text="Architecting resilient backend systems, end-to-end MLOps pipelines, and production-grade web applications."
          className="max-w-[26rem] text-[0.98rem] leading-[1.65] opacity-90 sm:text-[17px]"
        />

        <nav aria-label="Profiles" className="t-catalog order-last flex w-full flex-wrap gap-x-6 gap-y-2 sm:order-none sm:w-auto">
          {(
            [
              ["GitHub", LINKS.github],
              ["LeetCode (Tanmay_Mirgal)", LINKS.leetcode],
              ["LinkedIn", LINKS.linkedin],
              ["Resume", LINKS.resume],
            ] as const
          ).map(([name, href]) => (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="u-link py-1">
              {name} ↗
            </a>
          ))}
        </nav>

        <MagneticButton href="#manifesto" diameter={96} cursor="SCROLL" aria-label="Scroll to the manifesto">
          <span aria-hidden="true" className="[font-family:var(--font-syne)] text-xl font-bold">
            ↓
          </span>
        </MagneticButton>
      </div>
    </section>
  );
}
