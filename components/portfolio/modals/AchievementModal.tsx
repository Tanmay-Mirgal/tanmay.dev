"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import type { Achievement } from "@/types";
import { useDialog } from "@/hooks/useDialog";

const OPEN = [0.16, 1, 0.3, 1] as const;

interface AchievementModalProps {
  selected: Achievement | null;
  onClose: () => void;
}

/** The certificate, full-bleed on charcoal, with its caption. Escape closes; Lenis is held still behind it. */
export function AchievementModal({ selected, onClose }: AchievementModalProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useDialog(selected !== null, onClose, ref);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {selected && (
        <motion.div
          key={selected.url}
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-labelledby="certificate-title"
          tabIndex={-1}
          data-lenis-prevent
          initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(100% 0% 0% 0%)" }}
          transition={{ duration: 0.85, ease: OPEN }}
          onClick={onClose}
          className="fixed inset-0 z-[55] flex flex-col bg-[#0E0D0C] p-[var(--gutter)] text-[#F2EDE4]"
        >
          <div className="flex items-center justify-between gap-6" onClick={(e) => e.stopPropagation()}>
            <p className="t-catalog opacity-70">
              {selected.org} <span aria-hidden="true">/</span> {selected.date}
            </p>
            <button type="button" onClick={onClose} data-cursor="CLOSE" className="t-catalog u-link py-2" aria-label="Close preview (Escape)">
              Close ✕
            </button>
          </div>

          <div className="relative my-6 min-h-0 flex-1" onClick={(e) => e.stopPropagation()}>
            {selected.type === "pdf" ? (
              <iframe src={selected.url} title={selected.title} className="h-full w-full bg-white" />
            ) : (
              <Image src={selected.url} alt={selected.title} fill priority sizes="100vw" className="object-contain" />
            )}
          </div>

          <div className="max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 id="certificate-title" className="t-serif text-[clamp(1.6rem,3vw,2.6rem)] leading-[1.05]">
              {selected.title}
            </h3>
            <p className="mt-3 text-[0.95rem] leading-[1.7] opacity-75">{selected.desc}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
