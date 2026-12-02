"use client";

import { motion } from "motion/react";

/**
 * "TM" as an architectural stamp, drawn in one 1.5px line.
 *
 * The T's crossbar runs straight into the apex of the first arch of the M, so the two
 * letters share a stroke. The T's stem is a razor vertical; the M is two sweeping
 * Bezier arches. One vermilion point sits at the apex of the second arch.
 *
 * `size` is the rendered height in px (130 in the preloader, 38 in the header).
 */

const VIEW_W = 116;
const VIEW_H = 100;
const STROKE_PX = 1.5;

/** Subpaths, in drawing order. Each carries pathLength=1 so dash animations are unit-free. */
export const MONOGRAM_PATHS = [
  // T: crossbar, ending exactly on the first arch's apex (72, 21.5)
  "M6 21.5H72",
  // T: stem
  "M34 21.5V84",
  // M: left leg, first arch, middle leg
  "M60 84V38C60 16 84 16 84 38V84",
  // M: second arch and right leg
  "M84 38C84 16 108 16 108 38V84",
] as const;

interface ArtistMonogramProps {
  size?: number;
  /** Stroke colour. Defaults to the current text colour. */
  color?: string;
  className?: string;
  /** Hover rotation and stroke shimmer. Off for the preloader centerpiece. */
  interactive?: boolean;
}

export function ArtistMonogram({ size = 38, color = "currentColor", className = "", interactive = true }: ArtistMonogramProps) {
  const sw = (STROKE_PX * VIEW_H) / size; // 1.5 screen px, whatever the size
  const width = (size * VIEW_W) / VIEW_H;

  return (
    <motion.svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      width={width}
      height={size}
      fill="none"
      role="img"
      aria-label="Tanmay Mirgal monogram"
      className={`overflow-visible ${className}`}
      initial="rest"
      whileHover={interactive ? "hover" : undefined}
      whileFocus={interactive ? "hover" : undefined}
      variants={{ rest: { rotate: 0 }, hover: { rotate: -7 } }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
      style={{ transformOrigin: "50% 60%" }}
    >
      <g stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
        {MONOGRAM_PATHS.map((d) => (
          <path key={d} d={d} data-draw pathLength={1} strokeDasharray="1" strokeDashoffset="0" />
        ))}
      </g>

      {/* Shimmer: a short bright segment travels the whole stroke while hovered */}
      {interactive && (
        <g stroke="#D9A05B" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {MONOGRAM_PATHS.map((d, i) => (
            <motion.path
              key={d}
              d={d}
              pathLength={1}
              strokeDasharray="0.16 0.84"
              variants={{
                rest: { strokeDashoffset: 0.16, opacity: 0 },
                hover: {
                  strokeDashoffset: [0.16, -0.84],
                  opacity: [0, 1, 1, 0],
                  transition: { duration: 0.9, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] },
                },
              }}
            />
          ))}
        </g>
      )}

      {/* The focal point */}
      <circle data-dot cx="96" cy="21.5" r={sw * 1.5} fill="#FF4D2D" />
    </motion.svg>
  );
}
