"use client";

import type { RefObject } from "react";
import { gsap, MOTION_OK, scheduleScrollRefresh, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** Draws every [data-rule] hairline inside `scope` from left to right as it scrolls into view. */
export function useRuleReveal(scope: RefObject<HTMLElement | null>, deps: unknown[]) {
  useGSAP(
    () => {
      const el = scope.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const rules = gsap.utils.toArray<HTMLElement>("[data-rule]", el);
        if (rules.length === 0) return;
        gsap.set(rules, { scaleX: 0, transformOrigin: "0 50%" });
        ScrollTrigger.batch(rules, {
          start: "top 94%",
          once: true,
          onEnter: (batch) => gsap.to(batch, { scaleX: 1, duration: 1.3, ease: "power4.out", stagger: 0.08 }),
        });
      });
      scheduleScrollRefresh();
      return () => mm.revert();
    },
    { scope, dependencies: deps }
  );
}
