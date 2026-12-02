"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

const IDLE = 14;
const HOVER = 36;
const LENS = 84;

/**
 * Spring-physics cursor in mix-blend-mode: difference. At rest it is a small inverting
 * dot with a vermilion core. Over anything marked data-cursor="VIEW" (or EXPLORE, ...) it
 * opens into an 84px aperture that inverts what is beneath it and cuts the label out of
 * the disc. Over plain links and buttons it grows to a ring-sized dot.
 *
 * Off entirely on touch screens and with reduced motion, where the native cursor stays.
 */
export function MagneticLensCursor() {
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string | null>(null);

  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const px = useSpring(x, { stiffness: 520, damping: 40, mass: 0.5 });
  const py = useSpring(y, { stiffness: 520, damping: 40, mass: 0.5 });
  const cx = useSpring(x, { stiffness: 1400, damping: 60, mass: 0.3 });
  const cy = useSpring(y, { stiffness: 1400, damping: 60, mass: 0.3 });
  const size = useSpring(IDLE, { stiffness: 260, damping: 26 });

  useEffect(() => {
    const ok =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEnabled(ok);
    if (!ok) return;
    document.documentElement.dataset.cursor = "on";

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
    };
    const over = (e: PointerEvent) => {
      const t = e.target instanceof Element ? e.target : null;
      const lens = t?.closest<HTMLElement>("[data-cursor]");
      if (lens?.dataset.cursor) {
        setLabel(lens.dataset.cursor);
        size.set(LENS);
      } else if (t?.closest("input, textarea")) {
        setLabel(null);
        size.set(6);
      } else if (t?.closest('a, button, [role="button"], summary')) {
        setLabel(null);
        size.set(HOVER);
      } else {
        setLabel(null);
        size.set(IDLE);
      }
    };
    const leave = () => {
      x.set(-200);
      y.set(-200);
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      document.documentElement.removeEventListener("pointerleave", leave);
      delete document.documentElement.dataset.cursor;
    };
  }, [x, y, size]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[110]">
      <motion.div
        style={{ x: px, y: py, width: size, height: size, translate: "-50% -50%" }}
        className="absolute left-0 top-0 flex items-center justify-center rounded-full bg-white mix-blend-difference"
      >
        <span
          className="t-catalog whitespace-nowrap text-black transition-opacity duration-300 [transition-timing-function:var(--ease-gallery)]"
          style={{ opacity: label ? 1 : 0 }}
        >
          {label}
        </span>
      </motion.div>
      <motion.div
        style={{ x: cx, y: cy, translate: "-50% -50%", opacity: label ? 0 : 1 }}
        className="absolute left-0 top-0 h-[5px] w-[5px] rounded-full bg-[#FF4D2D] transition-opacity duration-300"
      />
    </div>
  );
}
