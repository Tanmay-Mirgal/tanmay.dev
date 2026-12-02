"use client";

import { useRef, useState } from "react";
import { ArtistMonogram } from "@/components/ui/ArtistMonogram";
import { getLenis } from "@/components/webgl/SmoothScroll";
import { markExhibitionReady } from "@/lib/exhibition";
import { gsap, useGSAP } from "@/lib/gsap";

/**
 * Signature opening, played once per browser session.
 *   1. The TM monogram draws itself in alabaster ink.
 *   2. An italic serif counter runs 00 to 100 beneath it. No progress bar.
 *   3. Monogram and counter float up and out, then the charcoal curtain sweeps upward.
 * The page is held still (Lenis stopped, body overflow hidden) until the curtain clears;
 * on completion the hero reveal and the sculpture's camera settle are triggered together.
 *
 * Skipped, with the same hand-off, on later visits in the session and with reduced motion.
 * The server HTML contains the curtain, and an inline script in <head> hides it before
 * first paint when the intro should not play, so there is no flash either way.
 */
export function ExhibitionPreloader() {
  const root = useRef<HTMLDivElement>(null);
  const stack = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const [done, setDone] = useState(false);

  useGSAP(
    () => {
      const el = root.current;
      const s = stack.current;
      const c = counter.current;
      if (document.documentElement.dataset.intro === "skip" || !el || !s || !c) {
        markExhibitionReady();
        setDone(true);
        return;
      }

      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      window.scrollTo(0, 0);

      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        document.body.style.overflow = prevOverflow;
        getLenis()?.start();
        setDone(true);
        markExhibitionReady();
      };

      const paths = gsap.utils.toArray<SVGPathElement>("[data-draw]", s);
      const dot = s.querySelector("[data-dot]");
      gsap.set(paths, { strokeDashoffset: 1 });
      gsap.set(dot, { opacity: 0, scale: 0, transformOrigin: "50% 50%" });

      const progress = { v: 0 };
      const tl = gsap.timeline({ onComplete: finish });

      // Stage 1: the ink stroke draws itself
      tl.to(paths, { strokeDashoffset: 0, duration: 1.35, ease: "power2.inOut", stagger: 0.08 }, 0);
      tl.to(dot, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 1.4);

      // Stage 2: the editorial counter, 00 to 100
      tl.to(
        progress,
        {
          v: 100,
          duration: 1.9,
          ease: "power3.inOut",
          onUpdate: () => {
            c.textContent = String(Math.round(progress.v)).padStart(2, "0");
          },
        },
        0
      );

      // Stage 3: float up, then the curtain sweeps upward off the screen
      tl.to(s, { y: -28, opacity: 0, duration: 0.55, ease: "power3.out" }, ">+0.25");
      tl.to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.95, ease: "expo.inOut" }, ">-0.1");

      // Never trap a visitor behind the curtain
      const failsafe = window.setTimeout(finish, 9000);

      return () => {
        window.clearTimeout(failsafe);
        tl.kill();
        document.body.style.overflow = prevOverflow;
      };
    },
    { scope: root }
  );

  if (done) return null;

  return (
    <div
      ref={root}
      role="status"
      aria-label="Loading portfolio"
      className="preloader fixed inset-0 z-[100] flex items-center justify-center bg-[#0E0D0C]"
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
    >
      <div ref={stack} className="flex flex-col items-center gap-7">
        <ArtistMonogram size={130} color="#EAE5DC" interactive={false} />
        <p
          aria-hidden="true"
          className="t-serif flex items-baseline gap-1 text-[#EAE5DC] italic"
          style={{ fontSize: "clamp(3.5rem, 8vw, 6.5rem)", lineHeight: 1 }}
        >
          <span ref={counter} className="tabular-nums">
            00
          </span>
        </p>
      </div>
    </div>
  );
}
