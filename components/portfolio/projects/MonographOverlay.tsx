"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import type { Doc } from "@/convex/_generated/dataModel";
import { useDialog } from "@/hooks/useDialog";
import { findCaseStudy } from "@/lib/caseStudies";
import { projectStatus } from "@/lib/projectStatus";
import { Rule } from "@/components/ui/Rule";

export type ProjectDoc = Doc<"projects">;

const OPEN = [0.16, 1, 0.3, 1] as const;

// The monograph is its own room: paper and dark ink, whatever room the page is in
const PAPER: CSSProperties = { ["--page-bg" as string]: "#EAE5DC", ["--page-ink" as string]: "#141312" };

interface Props {
  project: ProjectDoc | null;
  /** Zero-based position in the exhibition, for the FIG. number */
  index: number;
  onClose: () => void;
}

/**
 * Full-screen editorial case study. It opens with a clip-path wipe, freezes the page behind it
 * (Lenis stopped by useDialog), closes on Escape, and keeps Tab inside. Content is the verified
 * README write-up when one exists; otherwise only what Convex holds, labelled as such.
 */
export function MonographOverlay({ project, index, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  // Portaled to <body> so it escapes every stacking context in <main>
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useDialog(project !== null, onClose, ref);

  if (!mounted) return null;

  const study = project ? findCaseStudy(project.title) : undefined;
  const notes = study?.beats ?? study?.steps?.map((s) => ({ title: s.label, body: s.detail, evidence: undefined as string | undefined }));
  const status = project ? projectStatus(project) : null;
  const hasSource = !!project && !!project.link && project.link !== "#";
  const fig = `FIG. ${String(index + 1).padStart(2, "0")}`;

  return createPortal(
    <AnimatePresence>
      {project && status && (
        <motion.div
          key={project._id}
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-labelledby="monograph-title"
          tabIndex={-1}
          data-lenis-prevent
          style={PAPER}
          initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
          transition={{ duration: 0.95, ease: OPEN }}
          className="fixed inset-0 z-[55] overflow-y-auto overscroll-contain bg-[#EAE5DC] text-[#141312]"
        >
          <div className="shell pb-24 pt-6">
            <div className="flex items-center justify-between gap-6 pb-6">
              <p className="t-catalog opacity-70">
                {fig} <span aria-hidden="true">/</span> Monograph
              </p>
              <button
                type="button"
                onClick={onClose}
                data-cursor="CLOSE"
                className="t-catalog u-link py-2"
                aria-label="Close monograph (Escape)"
              >
                Close ✕
              </button>
            </div>
            <Rule />

            <div className="mt-[clamp(2rem,5vw,4.5rem)] grid gap-x-[clamp(2rem,5vw,6rem)] gap-y-12 lg:grid-cols-12">
              {/* Left: the plate caption */}
              <div className="lg:col-span-5">
                <div className="lg:sticky lg:top-8">
                  {study && <p className="t-catalog mb-5 opacity-70">{study.kicker}</p>}
                  <h2
                    id="monograph-title"
                    className="t-serif text-[clamp(3.4rem,8.2vw,9rem)] leading-[0.9] tracking-[-0.03em]"
                  >
                    {project.title}
                  </h2>

                  <p className="t-catalog mt-8 flex flex-wrap items-center gap-x-3 gap-y-2">
                    <span className="inline-block h-[7px] w-[7px] rounded-full bg-[var(--accent-vermilion)]" aria-hidden="true" />
                    <span>{status.label}</span>
                    <span aria-hidden="true" className="opacity-40">
                      /
                    </span>
                    <span className="normal-case tracking-normal opacity-70">{status.note}</span>
                  </p>

                  <p className="mt-8 max-w-[44ch] text-[1.05rem] leading-[1.7]">{study?.summary ?? project.desc}</p>

                  <p className="mt-8 text-[0.95rem] leading-[1.9]">
                    {project.tags.map((tag, i) => (
                      <Fragment key={tag}>
                        {i > 0 && (
                          <>
                            {" "}
                            <span aria-hidden="true" className="text-[var(--accent-vermilion)]">
                              /
                            </span>{" "}
                          </>
                        )}
                        {tag}
                      </Fragment>
                    ))}
                  </p>

                  <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
                    {project.liveLink && status.label === "Live" && (
                      <li>
                        <a href={project.liveLink} target="_blank" rel="noopener noreferrer" className="t-catalog u-link py-1">
                          Live demo ↗
                        </a>
                      </li>
                    )}
                    {project.liveLink && status.label === "Offline Archive" && (
                      <li className="t-catalog opacity-60">Demo offline</li>
                    )}
                    {hasSource && (
                      <li>
                        <a href={project.link} target="_blank" rel="noopener noreferrer" className="t-catalog u-link py-1">
                          Source ↗
                        </a>
                      </li>
                    )}
                  </ul>
                </div>
              </div>

              {/* Right: the plate and the write-up */}
              <div className="lg:col-span-7">
                <div className="relative aspect-[16/10] overflow-hidden bg-[#141312]/10">
                  <Image src={project.image} alt={`${project.title}, artwork`} fill sizes="(max-width: 1024px) 100vw, 58vw" className="object-cover" priority />
                </div>
                <p className="t-catalog mt-3 opacity-60">
                  {fig}. {project.title}
                </p>

                <div className="mt-14">
                  <Rule />
                  <div className="grid gap-4 py-8 sm:grid-cols-[10rem_1fr]">
                    <h3 className="t-catalog opacity-70">The problem</h3>
                    <p className="max-w-[56ch] text-[1.05rem] leading-[1.75]">
                      {study?.problem ?? project.fullDesc}
                    </p>
                  </div>
                  <Rule />
                </div>

                {study?.facts && (
                  <dl className="mt-0">
                    {study.facts.map((fact) => (
                      <Fragment key={fact.label}>
                        <div className="grid gap-2 py-4 sm:grid-cols-[10rem_1fr]">
                          <dt className="t-catalog opacity-70">{fact.label}</dt>
                          <dd>{fact.value}</dd>
                        </div>
                        <Rule />
                      </Fragment>
                    ))}
                  </dl>
                )}

                {notes && notes.length > 0 && (
                  <div className="mt-14">
                    <h3 className="t-catalog mb-5 opacity-70">Engineering notes</h3>
                    <Rule />
                    <ol>
                      {notes.map((note, i) => (
                        <Fragment key={note.title}>
                          <li className="grid gap-x-6 gap-y-2 py-7 sm:grid-cols-[3.5rem_1fr]">
                            <span className="t-catalog pt-1 opacity-60">[ {String(i + 1).padStart(2, "0")} ]</span>
                            <div>
                              <h4 className="t-serif text-[clamp(1.6rem,2.6vw,2.4rem)] leading-[1.05]">{note.title}</h4>
                              <p className="mt-3 max-w-[56ch] text-[0.98rem] leading-[1.75] opacity-85">{note.body}</p>
                              {note.evidence && <p className="t-catalog mt-3 normal-case opacity-55">{note.evidence}</p>}
                            </div>
                          </li>
                          <Rule />
                        </Fragment>
                      ))}
                    </ol>
                  </div>
                )}

                {study?.status ? (
                  <p className="mt-10 max-w-[56ch] border-l border-[var(--accent-vermilion)] pl-5 text-[0.95rem] leading-[1.75]">
                    {study.status}
                  </p>
                ) : (
                  !study && (
                    <p className="t-catalog mt-10 max-w-[60ch] normal-case leading-[1.8] tracking-normal opacity-60">
                      Engineering notes for this piece are not written up yet. What is shown here is the description held in
                      the portfolio database, nothing more.
                    </p>
                  )
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
