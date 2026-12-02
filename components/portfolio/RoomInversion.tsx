"use client";

import { useEffect } from "react";
import { gsap, scheduleScrollRefresh } from "@/lib/gsap";
import { scrollStore } from "@/lib/scrollStore";

const ROOMS = {
  void: { bg: "#0E0D0C", ink: "#F2EDE4", light: 0 },
  gallery: { bg: "#EAE5DC", ink: "#141312", light: 1 },
} as const;
type Room = keyof typeof ROOMS;

// A room change plays between these two lines of the viewport, as the new section rises
const START = 0.88;
const END = 0.38;

const mixBg = gsap.utils.interpolate(ROOMS.void.bg, ROOMS.gallery.bg);
const mixInk = gsap.utils.interpolate(ROOMS.void.ink, ROOMS.gallery.ink);

const lightOf = (el: HTMLElement) => ROOMS[(el.dataset.room as Room) ?? "void"].light;

/**
 * The page is a sequence of rooms. Each section declares data-room="void" or "gallery"; as a
 * section rises into view the page background and ink cross-fade from the previous room's
 * pair, so the whole viewport inverts like the lights changing between galleries.
 *
 * The blend is a pure function of where the sections are on screen right now, evaluated on
 * GSAP's ticker, so it is correct however the visitor arrives (scrolling, jumping to an
 * anchor, reloading mid-page) and never depends on the order animations ran in. The same
 * value feeds scrollStore.light, which the sculpture reads to step out of the way of dark type.
 * With reduced motion the rooms flip at the midpoint and ease over about half a second.
 */
export function RoomInversion() {
  // Convex content arrives after first paint and changes the page height, which moves every
  // ScrollTrigger start (the pinned gallery's included). Re-measure when <main> resizes.
  useEffect(() => {
    const main = document.getElementById("main");
    if (!main) return;
    const ro = new ResizeObserver(() => scheduleScrollRefresh());
    ro.observe(main);
    document.fonts?.ready.then(() => scheduleScrollRefresh());
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-room]"));
    if (sections.length === 0) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");

    let last = -1;
    let current = lightOf(sections[0]);
    let prevT = performance.now();
    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.1, (now - prevT) / 1000);
      prevT = now;

      const vh = window.innerHeight;
      const start = vh * START;
      const end = vh * END;

      let target = lightOf(sections[0]);
      for (let i = 1; i < sections.length; i++) {
        const top = sections[i].getBoundingClientRect().top;
        if (top >= start) break; // this room, and every later one, hasn't been reached
        const p = Math.min(1, Math.max(0, (start - top) / (start - end)));
        const from = lightOf(sections[i - 1]);
        const to = lightOf(sections[i]);
        // Reduced motion keeps the colour change but takes the scroll position out of it:
        // the room flips at the midpoint and eases over about half a second
        target = from + (to - from) * (mq.matches ? (p >= 0.5 ? 1 : 0) : p);
      }

      // Ease toward the target so jumps (anchor links, fast flicks) still glide
      current += (target - current) * (1 - Math.exp(-dt * (mq.matches ? 6 : 10)));
      if (Math.abs(target - current) < 0.002) current = target;

      if (Math.abs(current - last) < 0.0005) return;
      last = current;
      scrollStore.light = current;
      root.style.setProperty("--page-bg", mixBg(current));
      root.style.setProperty("--page-ink", mixInk(current));
      root.style.colorScheme = current > 0.5 ? "light" : "dark";
    };

    gsap.ticker.add(tick);
    // Native scroll and resize too, so the room is right even if frames are being throttled
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
    tick();
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", tick);
    };
  }, []);

  return null;
}
