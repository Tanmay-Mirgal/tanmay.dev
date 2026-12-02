"use client";

import { motion } from "motion/react";
import { ArtistMonogram } from "@/components/ui/ArtistMonogram";
import { useMagnetic } from "@/components/ui/MagneticButton";

export const NAV_ITEMS = [
  { id: "top", label: "Index", href: "#top" },
  { id: "works", label: "Works", href: "#works" },
  { id: "archive", label: "Archive", href: "#archive" },
  { id: "dialogue", label: "Dialogue", href: "#dialogue" },
] as const;

function NavLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  const { box, x, y } = useMagnetic<HTMLAnchorElement>(36, 0.4);
  return (
    <motion.a
      ref={box}
      href={href}
      style={{ x, y }}
      aria-current={active ? "location" : undefined}
      className="group relative inline-block py-2 text-[0.7rem] font-extrabold uppercase tracking-[0.14em] [font-family:var(--font-syne)] sm:text-xs"
    >
      <span className={`transition-opacity duration-500 [transition-timing-function:var(--ease-gallery)] ${active ? "opacity-100" : "opacity-60 group-hover:opacity-100"}`}>
        {label}
      </span>
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 bottom-1 h-px origin-left bg-current transition-transform duration-700 [transition-timing-function:var(--ease-gallery)] ${
          active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100"
        }`}
      />
    </motion.a>
  );
}

/**
 * No bar, no border, no glass: a monogram pinned top-left and four words top-right (along the
 * bottom edge on phones, where four words won't fit beside the monogram).
 * The nav is its own fixed layer in mix-blend-mode: difference, so it reads on charcoal and
 * on alabaster alike. (A blend only sees the page when its element is not inside another
 * fixed or z-indexed wrapper, which is why the two halves are separate layers.)
 */
export function GalleryHeader({ activeSection }: { activeSection: string }) {
  return (
    <>
      <a
        href="#top"
        aria-label="Tanmay Mirgal, back to the top"
        data-cursor="INDEX"
        className="fixed left-[var(--gutter)] top-[calc(var(--header-h)/2-22px)] z-40 block text-[var(--page-ink)]"
      >
        <ArtistMonogram size={38} />
      </a>

      <nav
        aria-label="Primary"
        className="fixed inset-x-[var(--gutter)] bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 flex items-center justify-between text-white mix-blend-difference sm:inset-x-auto sm:bottom-auto sm:right-[var(--gutter)] sm:top-[calc(var(--header-h)/2-18px)] sm:justify-end sm:gap-8"
      >
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.id} href={item.href} label={item.label} active={(activeSection || "top") === item.id} />
        ))}
      </nav>
    </>
  );
}
