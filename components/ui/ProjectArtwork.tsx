"use client";

import Image from "next/image";

interface Props {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}

/**
 * Project artwork with a GPU-only hover: the image scales with `scale3d` and a hairline
 * clip-path frame wipes in over it. No WebGL context, no per-frame JS, only transform and
 * clip-path, which the compositor animates off the main thread.
 */
export function ProjectArtwork({ src, alt, sizes, className = "", priority }: Props) {
  return (
    <span className={`group/art relative block overflow-hidden ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover transition-transform duration-[900ms] [transition-timing-function:var(--ease-gallery)] [transform:translate3d(0,0,0)_scale3d(1,1,1)] will-change-transform group-hover/art:[transform:translate3d(0,0,0)_scale3d(1.03,1.03,1)] group-focus-visible/art:[transform:translate3d(0,0,0)_scale3d(1.03,1.03,1)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 border border-[var(--accent-ochre)] opacity-0 transition-[clip-path,opacity] duration-[700ms] [clip-path:inset(0_100%_0_0)] [transition-timing-function:var(--ease-gallery)] group-hover/art:opacity-80 group-hover/art:[clip-path:inset(0_0_0_0)] group-focus-visible/art:opacity-80 group-focus-visible/art:[clip-path:inset(0_0_0_0)]"
      />
    </span>
  );
}
