"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { useAchievements, useEducation, useExperience } from "@/components/portfolio/PortfolioData";
import { AchievementModal } from "@/components/portfolio/modals/AchievementModal";
import { KineticTextMask } from "@/components/ui/KineticTextMask";
import { Rule } from "@/components/ui/Rule";
import { useRuleReveal } from "@/hooks/useRuleReveal";
import { scrollStore } from "@/lib/scrollStore";
import type { Achievement } from "@/types";

/* ───────── What counts as what ───────── */

const ACHIEVEMENT_KEYS = ["HACKATHON", "IDEATHON", "OFFER", "INTERNSHIP", "RESEARCH", "PUBLICATION", "WINNER"];
const isAchievement = (title: string) => ACHIEVEMENT_KEYS.some((k) => title.toUpperCase().includes(k));

// Convex holds no publications table; the one paper lives here, with its journal link.
const PUBLICATIONS = [
  {
    key: "jaafr-2025",
    date: "May 2025",
    title: "Target Tracking & Advanced Deep Learning Algorithms in Combat Systems",
    venue: "JAAFR Journal",
    summary:
      "Peer-reviewed research paper outlining convolutional tracking algorithms, real-time bounding updates in multi-sensor naval streams, and microservice backend orchestration protocols.",
    href: "https://www.rjwave.org/jaafr/viewpaperforall.php?paper=JAAFR2601296",
  },
];

/* ───────── The cursor-following preview ───────── */

interface Preview {
  key: string;
  kicker: string;
  text?: string;
  image?: string;
}

function CursorPreview({ preview }: { preview: Preview | null }) {
  const x = useMotionValue(-400);
  const y = useMotionValue(-400);
  const sx = useSpring(x, { stiffness: 220, damping: 26, mass: 0.7 });
  const sy = useSpring(y, { stiffness: 220, damping: 26, mass: 0.7 });
  const active = preview !== null;

  useEffect(() => {
    if (!active) return;
    const place = (cx: number, cy: number) => {
      x.set(Math.min(cx + 32, window.innerWidth - 330));
      y.set(Math.min(Math.max(cy - 120, 12), window.innerHeight - 280));
    };
    // The pointer is already over the row: start from where it is, not from off-screen
    place(((scrollStore.mouse.x + 1) / 2) * window.innerWidth, ((1 - scrollStore.mouse.y) / 2) * window.innerHeight);
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse") place(e.clientX, e.clientY);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [active, x, y]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[45] hidden md:block">
      <AnimatePresence>
        {preview && (
          <motion.div
            key={preview.key}
            style={{ x: sx, y: sy }}
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(100% 0% 0% 0%)" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-0 top-0 w-[300px] bg-[var(--page-ink)] text-[var(--page-bg)]"
          >
            {preview.image && (
              <div className="relative aspect-[4/3] w-full">
                <Image src={preview.image} alt="" fill sizes="300px" className="object-cover" />
              </div>
            )}
            <div className="p-4">
              <p className="t-catalog opacity-70">{preview.kicker}</p>
              {preview.text && <p className="t-serif mt-2 line-clamp-4 text-[1.15rem] italic leading-[1.2]">{preview.text}</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ───────── Index rows ───────── */

interface RowProps {
  date: string;
  title: string;
  sub?: string;
  children?: ReactNode;
  preview: Preview;
  onPreview: (p: Preview | null) => void;
  onSelect?: () => void;
  href?: string;
  action?: string;
}

function Row({ date, title, sub, children, preview, onPreview, onSelect, href, action }: RowProps) {
  const interactive = !!onSelect || !!href;
  const head = (
    <span className="grid w-full grid-cols-12 items-baseline gap-x-6 gap-y-2 text-left">
      <span className="t-catalog col-span-12 opacity-60 sm:col-span-2">{date}</span>
      <span className="col-span-12 min-w-0 sm:col-span-6">
        <span className="t-serif block text-[clamp(1.6rem,3.2vw,3.2rem)] leading-[1.02] transition-transform duration-700 [transition-timing-function:var(--ease-gallery)] group-hover/row:translate-x-3 group-focus-visible/row:translate-x-3">
          {title}
        </span>
      </span>
      <span className="col-span-10 text-[0.92rem] leading-[1.5] opacity-75 sm:col-span-3 sm:pr-2">{sub}</span>
      <span className="t-catalog col-span-2 text-right sm:col-span-1">{interactive ? (href ? "↗" : "+") : ""}</span>
    </span>
  );

  const shared = {
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && onPreview(preview),
    onPointerLeave: () => onPreview(null),
  };

  return (
    <li data-row className="group/row arc-row">
      <Rule />
      <div className="py-[clamp(1.1rem,2.2vw,1.9rem)] transition-opacity duration-500 [transition-timing-function:var(--ease-gallery)]" {...shared}>
        {href ? (
          <a href={href} target="_blank" rel="noopener noreferrer" data-cursor="READ" className="block w-full">
            {head}
          </a>
        ) : onSelect ? (
          <button type="button" onClick={onSelect} data-cursor={action ?? "VIEW"} className="block w-full" aria-label={`${action === "READ" ? "Read" : "View"} ${title}`}>
            {head}
          </button>
        ) : (
          head
        )}
        {children && <div className="mt-5 grid grid-cols-12 gap-x-6"><div className="col-span-12 sm:col-span-6 sm:col-start-3">{children}</div></div>}
      </div>
    </li>
  );
}

function Chapter({ n, label, title, children }: { n: string; label: string; title: string; children: ReactNode }) {
  return (
    <div className="mt-[var(--block-gap)] first:mt-0">
      <div className="mb-[clamp(1.5rem,3vw,2.5rem)] flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <KineticTextMask as="h3" text={title} className="t-serif text-[clamp(2.8rem,6vw,6.5rem)] leading-[0.92] tracking-[-0.03em]" />
        <p className="t-catalog shrink-0 pb-2 opacity-60">
          [ {n} ] {label}
        </p>
      </div>
      <ul className="index-list">{children}</ul>
      <Rule />
    </div>
  );
}

const Pulse = () => (
  <li aria-hidden="true">
    <Rule />
    <div className="py-9">
      <span className="block h-7 w-2/3 animate-pulse bg-[color-mix(in_srgb,var(--page-ink)_12%,transparent)]" />
    </div>
  </li>
);

/**
 * 03 / Chronology & recognition. Borderless Swiss index rows (date, title, source), one
 * chapter each for work, education, achievements, certifications and publications. Hovering
 * a row calls up a card that follows the cursor; rows with a certificate open it in full.
 */
export function ArchiveSection() {
  const experience = useExperience();
  const education = useEducation();
  const records = useAchievements();
  const root = useRef<HTMLElement>(null);

  const [preview, setPreview] = useState<Preview | null>(null);
  const [selected, setSelected] = useState<Achievement | null>(null);
  const setP = useCallback((p: Preview | null) => setPreview(p), []);

  const achievements = useMemo(() => records?.filter((r) => isAchievement(r.title)), [records]);
  const certifications = useMemo(() => records?.filter((r) => !isAchievement(r.title)), [records]);

  useRuleReveal(root, [experience?.length, education?.length, records?.length]);

  const recordRows = (list: typeof achievements) =>
    list === undefined ? (
      <>
        <Pulse />
        <Pulse />
        <Pulse />
      </>
    ) : (
      list.map((r) => (
        <Row
          key={r._id}
          date={r.date}
          title={r.title}
          sub={r.org}
          preview={{ key: r._id, kicker: `${r.org} / ${r.date}`, image: r.type === "image" ? r.url : undefined, text: r.type === "pdf" ? r.desc : undefined }}
          onPreview={setP}
          onSelect={() => setSelected(r)}
        />
      ))
    );

  return (
    <section id="archive" ref={root} data-room="gallery" aria-labelledby="archive-title" className="relative py-[var(--section-y)]">
      <div className="shell">
        <p className="t-catalog mb-[var(--block-gap)] flex items-center gap-3 opacity-70">
          <span>[ 04 ]</span>
          <span aria-hidden="true" className="h-px w-10 bg-current" />
          <span id="archive-title">Engineering track record</span>
        </p>

        <Chapter n="04.1" label="Experience" title="Work">
          {experience === undefined ? (
            <>
              <Pulse />
              <Pulse />
            </>
          ) : (
            experience.map((e) => (
              <Row
                key={e._id}
                date={e.date}
                title={e.role}
                sub={e.company}
                preview={{ key: e._id, kicker: e.company, text: e.bullets[0] }}
                onPreview={setP}
              >
                <ul className="space-y-2 text-[0.95rem] leading-[1.65] opacity-80">
                  {e.bullets.map((b, i) => (
                    <li key={i} className="flex gap-3">
                      <span aria-hidden="true" className="mt-[0.1em] text-[var(--accent-vermilion)]">
                        —
                      </span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </Row>
            ))
          )}
        </Chapter>

        <Chapter n="04.2" label="Learning" title="Education">
          {education === undefined ? (
            <Pulse />
          ) : (
            education.map((e) => (
              <Row
                key={e._id}
                date={e.date}
                title={e.degree}
                sub={e.institution}
                preview={{ key: e._id, kicker: e.institution, text: e.description }}
                onPreview={setP}
              >
                <p className="max-w-[58ch] text-[0.95rem] leading-[1.7] opacity-80">{e.description}</p>
              </Row>
            ))
          )}
        </Chapter>

        <Chapter n="04.3" label="Recognition" title="Achievements">
          {recordRows(achievements)}
        </Chapter>

        <Chapter n="04.4" label="Certification" title="Certifications">
          {recordRows(certifications)}
        </Chapter>

        <Chapter n="04.5" label="Research" title="Publications">
          {PUBLICATIONS.map((p) => (
            <Fragment key={p.key}>
              <Row
                date={p.date}
                title={p.title}
                sub={p.venue}
                href={p.href}
                preview={{ key: p.key, kicker: p.venue, text: p.summary }}
                onPreview={setP}
                action="READ"
              >
                <p className="max-w-[58ch] text-[0.95rem] leading-[1.7] opacity-80">{p.summary}</p>
              </Row>
            </Fragment>
          ))}
        </Chapter>
      </div>

      <CursorPreview preview={preview} />
      <AchievementModal selected={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
