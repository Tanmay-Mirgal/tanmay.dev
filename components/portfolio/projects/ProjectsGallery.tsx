"use client";

import { useRef } from "react";
import { ProjectArtwork } from "@/components/ui/ProjectArtwork";
import { KineticTextMask } from "@/components/ui/KineticTextMask";
import { projectDomain } from "@/lib/projectDomain";
import { gsap, scheduleScrollRefresh, useGSAP } from "@/lib/gsap";
import { projectStatus } from "@/lib/projectStatus";
import type { ProjectDoc } from "./MonographOverlay";

const PIN_MQ = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";

interface Props {
  projects: ProjectDoc[];
  onOpen: (project: ProjectDoc, index: number) => void;
}

/**
 * Desktop (768px and up): the section pins and scroll drives a horizontal strip of
 * large-format, borderless artworks (scrub: 1). Below that, or with reduced motion, the
 * strip is a plain native scroller (reduced motion) or a vertical stack (mobile).
 */
export function ProjectsGallery({ projects, onOpen }: Props) {
  const pin = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const counter = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const p = pin.current;
      const v = viewport.current;
      const t = track.current;
      if (!p || !v || !t || projects.length === 0) return;

      const total = String(projects.length).padStart(2, "0");
      const setProgress = (f: number) => {
        if (bar.current) bar.current.style.transform = `scaleX(${f})`;
        if (counter.current) {
          const n = Math.min(projects.length, Math.round(f * (projects.length - 1)) + 1);
          counter.current.textContent = `${String(n).padStart(2, "0")} / ${total}`;
        }
      };
      setProgress(0);

      // Native scrolling (reduced motion on desktop) reports through the same readout
      const onScroll = () => {
        const max = v.scrollWidth - v.clientWidth;
        setProgress(max > 0 ? v.scrollLeft / max : 0);
      };
      v.addEventListener("scroll", onScroll, { passive: true });

      const mm = gsap.matchMedia();
      mm.add(PIN_MQ, () => {
        v.removeEventListener("scroll", onScroll);
        v.style.overflowX = "visible";
        const distance = () => Math.max(0, t.scrollWidth - window.innerWidth);
        const tween = gsap.to(t, {
          x: () => -distance(),
          ease: "none", // scrub maps scroll to position 1:1
          scrollTrigger: {
            trigger: p,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            refreshPriority: 1,
            onUpdate: (self) => setProgress(self.progress),
          },
        });
        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
          gsap.set(t, { clearProps: "transform" });
          v.style.overflowX = "";
          v.addEventListener("scroll", onScroll, { passive: true });
        };
      });
      scheduleScrollRefresh();

      return () => {
        mm.revert();
        v.removeEventListener("scroll", onScroll);
      };
    },
    { scope: pin, dependencies: [projects.length] }
  );

  return (
    <div ref={pin} className="relative flex flex-col justify-center overflow-hidden py-[var(--section-y)] md:h-[100svh] md:py-0">
      <div ref={viewport} className="[scrollbar-width:none] md:overflow-x-auto [&::-webkit-scrollbar]:hidden">
        <ul
          ref={track}
          className="flex flex-col gap-[clamp(5rem,16vw,9rem)] px-[var(--gutter)] will-change-transform md:w-max md:flex-row md:items-center md:gap-[clamp(4rem,7vw,9rem)] md:pr-[14vw] md:pt-[var(--header-h)]"
        >
          {/* Title plate */}
          <li className="md:w-[min(30vw,30rem)] md:shrink-0">
            <p className="t-catalog mb-6 flex items-center gap-3 opacity-70">
              <span>[ 03 ]</span>
              <span aria-hidden="true" className="h-px w-10 bg-current" />
              <span>Production works &amp; systems</span>
            </p>
            <KineticTextMask
              as="h2"
              by="lines"
              text="Systems I've *built*"
              className="t-serif text-[clamp(3.6rem,8vw,9rem)] leading-[0.9] tracking-[-0.03em]"
            />
            <p className="mt-6 max-w-[34ch] text-[0.98rem] leading-[1.7] opacity-80">
              Each system opens as an engineering monograph: the problem, the architecture, the stack, and an honest note on where it stands today.
            </p>
            <p className="t-catalog mt-10 hidden items-center gap-3 opacity-60 md:flex">
              <span aria-hidden="true">←</span> Scroll
            </p>
          </li>

          {projects.map((project, i) => {
            const status = projectStatus(project);
            return (
              <li key={project._id} className="md:w-[min(56vw,calc((100svh-17rem)*1.6))] md:shrink-0">
                <article>
                  <p className="t-catalog mb-4 flex items-center justify-between gap-4">
                    <span>FIG. {String(i + 1).padStart(2, "0")}</span>
                    <span className="flex items-center gap-2 opacity-80">
                      <span
                        aria-hidden="true"
                        className={`inline-block h-[6px] w-[6px] rounded-full ${
                          status.label === "Live" ? "bg-[var(--accent-vermilion)]" : "bg-current opacity-50"
                        }`}
                      />
                      {status.label}
                    </span>
                  </p>

                  <button
                    type="button"
                    onClick={() => onOpen(project, i)}
                    data-cursor="VIEW"
                    aria-label={`Open monograph: ${project.title}`}
                    className="block w-full text-left"
                  >
                    <ProjectArtwork
                      src={project.image}
                      alt={`${project.title}, artwork`}
                      sizes="(max-width: 768px) 92vw, 56vw"
                      className="aspect-[16/10] w-full bg-[color-mix(in_srgb,var(--page-ink)_8%,transparent)]"
                    />
                  </button>

                  <div className="mt-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
                    <h3 className="t-serif min-w-0 text-[clamp(2rem,4.2vw,4.6rem)] leading-[0.95] tracking-[-0.03em]">{project.title}</h3>
                    <button
                      type="button"
                      onClick={() => onOpen(project, i)}
                      className="t-catalog u-link shrink-0 whitespace-nowrap pb-2"
                    >
                      Open Monograph →
                    </button>
                  </div>
                  {projectDomain(project.tags) && (
                    <p className="t-catalog mt-3 opacity-90">{projectDomain(project.tags)}</p>
                  )}
                  <p className="t-catalog mt-2 max-w-[60ch] !normal-case leading-[1.8] opacity-65">
                    {project.tags.slice(0, 7).map((tag, t) => (
                      <span key={`${tag}-${t}`}>
                        {t > 0 && <span className="text-[var(--accent-vermilion)]"> / </span>}
                        {tag}
                      </span>
                    ))}
                  </p>
                  <p className="mt-2 max-w-[52ch] text-[0.9rem] leading-[1.6] opacity-70">{status.note}</p>
                </article>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="shell pointer-events-none mt-[var(--block-gap)] flex items-center gap-5 md:absolute md:inset-x-0 md:bottom-8 md:mt-0">
        <span ref={counter} className="t-catalog tabular-nums">
          01 / {String(projects.length).padStart(2, "0")}
        </span>
        <span className="relative h-px flex-1 bg-[color-mix(in_srgb,var(--page-ink)_26%,transparent)]">
          <span ref={bar} className="absolute inset-0 origin-left bg-[var(--page-ink)]" style={{ transform: "scaleX(0)" }} />
        </span>
      </div>
    </div>
  );
}
