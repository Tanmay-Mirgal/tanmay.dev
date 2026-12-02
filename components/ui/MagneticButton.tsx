"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";

const SPRING = { stiffness: 320, damping: 24, mass: 0.6 };

/**
 * Pulls an element toward the pointer once it comes within `radius` px, and lets it
 * settle back on a spring. Skipped on touch screens and with reduced motion.
 */
export function useMagnetic<T extends HTMLElement>(radius = 60, pull = 0.35) {
  const box = useRef<T>(null);
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, SPRING);
  const y = useSpring(my, SPRING);

  useEffect(() => {
    if (reduce || window.matchMedia("(pointer: coarse)").matches) return;
    const move = (e: PointerEvent) => {
      const el = box.current;
      if (!el) return;
      // Layout rect minus the current offset, so the hit zone doesn't chase the element
      const r = el.getBoundingClientRect();
      const left = r.left - x.get();
      const top = r.top - y.get();
      const px = e.clientX - left;
      const py = e.clientY - top;
      const dx = Math.max(-px, 0, px - r.width);
      const dy = Math.max(-py, 0, py - r.height);
      if (Math.hypot(dx, dy) <= radius) {
        mx.set((px - r.width / 2) * pull);
        my.set((py - r.height / 2) * pull);
      } else {
        mx.set(0);
        my.set(0);
      }
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [reduce, radius, pull, mx, my, x, y]);

  return { box, x, y };
}

interface CircleProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  /** Diameter in px */
  diameter?: number;
  disabled?: boolean;
  target?: string;
  rel?: string;
  /** Cursor lens label, shown by <MagneticLensCursor /> */
  cursor?: string;
  "aria-label"?: string;
  className?: string;
}

/**
 * A large circular control, drawn with a single hairline. On hover the circle fills with
 * ink from below while the label travels a little further than the shell, which reads as depth.
 */
export function MagneticButton({
  children,
  href,
  onClick,
  type = "button",
  diameter = 132,
  disabled,
  target,
  rel,
  cursor,
  className = "",
  "aria-label": ariaLabel,
}: CircleProps) {
  const { box, x, y } = useMagnetic<HTMLDivElement>(diameter * 0.5, 0.3);
  const lx = useTransform(x, (v) => v * 0.5);
  const ly = useTransform(y, (v) => v * 0.5);

  const inner = (
    <>
      <motion.span
        aria-hidden="true"
        className="absolute inset-0 origin-bottom rounded-full bg-[var(--page-ink)]"
        variants={{ rest: { scaleY: 0 }, hover: { scaleY: 1 } }}
        transition={{ type: "spring", stiffness: 260, damping: 28 }}
      />
      <motion.span
        style={{ x: lx, y: ly }}
        className="t-catalog relative z-10 flex items-center gap-2 text-center text-[var(--page-ink)] transition-colors duration-500 [transition-timing-function:var(--ease-gallery)] group-hover/mb:text-[var(--page-bg)] group-focus-visible/mb:text-[var(--page-bg)]"
      >
        {children}
      </motion.span>
    </>
  );

  const cls = `group/mb relative inline-flex items-center justify-center overflow-hidden rounded-full border border-[color-mix(in_srgb,var(--page-ink)_45%,transparent)] disabled:opacity-40 ${className}`;
  const style = { width: diameter, height: diameter };

  return (
    <motion.div
      ref={box}
      style={{ x, y, width: diameter, height: diameter }}
      className="inline-block"
      initial="rest"
      whileHover={disabled ? undefined : "hover"}
      whileFocus={disabled ? undefined : "hover"}
    >
      {href ? (
        <a
          href={href}
          target={target}
          rel={rel}
          className={cls}
          style={style}
          data-cursor={cursor}
          onClick={onClick}
          aria-label={ariaLabel}
        >
          {inner}
        </a>
      ) : (
        <button
          type={type}
          disabled={disabled}
          className={cls}
          style={style}
          data-cursor={cursor}
          onClick={onClick}
          aria-label={ariaLabel}
        >
          {inner}
        </button>
      )}
    </motion.div>
  );
}
