"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { scrollStore } from "@/lib/scrollStore";

let lenisInstance: Lenis | null = null;

/** The case-study monograph and the preloader call this to freeze or release the page. */
export const getLenis = () => lenisInstance;

/**
 * Lenis inertia scroll, driven by GSAP's ticker so ScrollTrigger, Lenis and the
 * WebGL frame all advance on the same clock. Also publishes scroll, velocity,
 * pointer and section weights into `scrollStore`.
 *
 * With prefers-reduced-motion, Lenis is not created: the page scrolls natively
 * and the scene only receives position, never velocity.
 */
export function SmoothScroll() {
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    scrollStore.reduced = mq.matches;
    const onMq = () => {
      scrollStore.reduced = mq.matches;
    };
    mq.addEventListener("change", onMq);

    let lenis: Lenis | null = null;
    if (!mq.matches) {
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 0.9, anchors: { offset: 0 }, autoRaf: false });
      lenisInstance = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      // The preloader holds the page still until its curtain clears
      if (document.documentElement.dataset.intro !== "skip") lenis.stop();
    }

    const dialogue = () => document.getElementById("dialogue");
    const tick = (time: number) => {
      lenis?.raf(time * 1000);
      scrollStore.scrollY = lenis ? lenis.scroll : window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scrollStore.progress = max > 0 ? Math.min(1, Math.max(0, scrollStore.scrollY / max)) : 0;
      scrollStore.velocity = mq.matches || !lenis ? 0 : lenis.velocity;

      const el = dialogue();
      if (el) {
        const r = el.getBoundingClientRect();
        const vh = window.innerHeight;
        // 0 when the section top is at the viewport bottom, 1 once it fills the screen
        const w = (vh - r.top) / vh;
        scrollStore.dialogue = Math.min(1, Math.max(0, w));
      }
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    let lastX = 0;
    let lastY = 0;
    let lastT = performance.now();
    const onPointer = (e: PointerEvent) => {
      const now = performance.now();
      const dt = Math.max(1, now - lastT) / 1000;
      const dx = (e.clientX - lastX) / window.innerHeight;
      const dy = (e.clientY - lastY) / window.innerHeight;
      scrollStore.mouseSpeed = Math.min(6, Math.hypot(dx, dy) / dt);
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = now;
      scrollStore.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      scrollStore.mouse.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("pointermove", onPointer);
      mq.removeEventListener("change", onMq);
      lenis?.destroy();
      lenisInstance = null;
    };
  }, []);

  return null;
}
