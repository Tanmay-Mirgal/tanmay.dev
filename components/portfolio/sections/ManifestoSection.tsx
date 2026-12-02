"use client";

import { Fragment, useMemo, useRef } from "react";
import { useSkillGroups, useSkills } from "@/components/portfolio/PortfolioData";
import { KineticTextMask } from "@/components/ui/KineticTextMask";
import { Rule } from "@/components/ui/Rule";
import { VelocityRibbon } from "@/components/ui/VelocityRibbon";
import { gsap, useGSAP } from "@/lib/gsap";
import { useRuleReveal } from "@/hooks/useRuleReveal";

const pad = (n: number) => String(n + 1).padStart(2, "0");

/**
 * The four engineering pillars. Convex holds the tags; this only sorts them, so nothing is
 * claimed that the database does not already say. Tags that match no pillar land in the last row.
 */
const PILLARS: { title: string; re: RegExp }[] = [
  { title: "Full-stack & backend", re: /next|react|node|express|fastapi|django|flask|postgres|mongo|mysql|sql|convex|firebase|prisma|api|rest|graphql|typescript|tailwind|system design|lld|hld|websocket|redis|spring/i },
  { title: "AI, computer vision & ML", re: /yolo|pytorch|tensorflow|opencv|mediapipe|movenet|scikit|keras|vision|deep learning|machine learning|ml|ai|llm|nlp|pandas|numpy|detection/i },
  { title: "MLOps & data pipelines", re: /airflow|dvc|dagshub|mlflow|mlops|pipeline|etl|kafka|spark|dbt/i },
  { title: "DevOps & cloud infra", re: /docker|kubernetes|k8s|aws|azure|gcp|ci\/cd|github actions|jenkins|linux|terraform|nginx|devops|rds|ec2|s3/i },
];
const OTHER = "Languages & foundations";

const Pulse = ({ className = "" }: { className?: string }) => (
  <span aria-hidden="true" className={`block animate-pulse bg-[color-mix(in_srgb,var(--page-ink)_12%,transparent)] ${className}`} />
);

/**
 * 01 / Manifesto & craft. The first alabaster room: dark ink on museum paper. A pull-quote
 * about the three disciplines, then a Swiss index of the skills held in Convex, divided by
 * 1px hairlines. No badges, no boxes.
 */
export function ManifestoSection() {
  const skills = useSkills();
  const groups = useSkillGroups();
  const root = useRef<HTMLElement>(null);

  useRuleReveal(root, [skills?.length, groups?.length]);



  // The toolkit sorted into engineering pillars, each tag once, in Convex order
  const pillars = useMemo(() => {
    const seen = new Set<string>();
    const buckets = [...PILLARS.map((p) => ({ title: p.title, tags: [] as string[] })), { title: OTHER, tags: [] as string[] }];
    for (const tag of (groups ?? []).flatMap((g) => g.tags)) {
      const key = tag.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      const i = PILLARS.findIndex((p) => p.re.test(tag));
      buckets[i === -1 ? PILLARS.length : i].tags.push(tag);
    }
    return buckets.filter((b) => b.tags.length > 0);
  }, [groups]);

  // The ribbons carry the pillar names only; the tags live in the matrix below
  const pillarNames = useMemo(() => pillars.map((p) => p.title), [pillars]);

  // Each pillar's tag line drifts sideways as it crosses the screen, alternating direction.
  // Pure transform, scrubbed to scroll: no React state involved.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 640px)", () => {
        gsap.utils.toArray<HTMLElement>("[data-drift]", root.current).forEach((el, i) => {
          const dir = i % 2 === 0 ? 1 : -1;
          gsap.fromTo(
            el,
            { x: dir * 56 },
            { x: dir * -56, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 } }
          );
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [pillars.length] }
  );

  return (
    <section
      id="manifesto"
      ref={root}
      data-room="gallery"
      aria-labelledby="manifesto-title"
      className="relative scroll-mt-0 overflow-x-clip py-[clamp(6rem,13vw,13rem)]"
    >
      <div className="shell">
        <p className="t-catalog mb-[clamp(2.5rem,6vw,5rem)] flex items-center gap-3 opacity-70">
          <span>[ 01 ]</span>
          <span aria-hidden="true" className="h-px w-10 bg-current" />
          <span id="manifesto-title">Systems architecture &amp; stack</span>
        </p>

        <KineticTextMask
          as="p"
          by="lines"
          text="Systems that *ship*, models that *serve*, pipelines that *repeat.*"
          className="t-serif-lg max-w-[18ch] text-[clamp(3rem,8.4vw,9.5rem)] !leading-[0.94] sm:max-w-[16ch]"
        />

        <p className="mt-[clamp(2rem,4vw,3.5rem)] max-w-[62ch] text-[1.05rem] leading-[1.75] opacity-85">
          I build for production reliability: typed full-stack applications on Next.js and Convex, computer-vision models that run on a schedule rather than in a notebook, ML pipelines that are versioned and reproducible (Airflow, DVC, MLflow), and containerised infrastructure that deploys the same way twice.
        </p>

        <div className="-mx-[var(--gutter)] mt-[clamp(4rem,9vw,8rem)] border-y border-[color-mix(in_srgb,var(--page-ink)_26%,transparent)] py-[clamp(1rem,2vw,1.6rem)]">
          <VelocityRibbon items={pillarNames} duration={60} />
        </div>

        {/* Practice: Convex `skills` */}
        <div className="mt-[clamp(4rem,9vw,8rem)]">
          <div className="mb-6 flex items-baseline justify-between gap-6">
            <h2 className="t-catalog opacity-70">Disciplines</h2>
            <p className="t-catalog opacity-50">{skills ? `${skills.length} disciplines` : ""}</p>
          </div>
          <Rule />
          {skills === undefined
            ? [0, 1, 2, 3].map((i) => (
                <Fragment key={i}>
                  <div className="py-8">
                    <Pulse className="h-7 w-1/2" />
                  </div>
                  <Rule />
                </Fragment>
              ))
            : skills.map((skill, i) => (
                <Fragment key={skill._id}>
                  <div className="grid grid-cols-12 items-baseline gap-x-6 gap-y-3 py-[clamp(1.4rem,3vw,2.4rem)]">
                    <span className="t-catalog col-span-2 opacity-60 sm:col-span-1">[ {pad(i)} ]</span>
                    <h3 className="t-serif col-span-10 text-[clamp(1.9rem,4vw,4.2rem)] leading-[1] sm:col-span-6">
                      {skill.title}
                    </h3>
                    <p className="col-span-10 col-start-3 max-w-[40ch] text-[0.95rem] leading-[1.6] opacity-80 sm:col-span-4 sm:col-start-8 lg:col-span-4">
                      {skill.desc}
                    </p>
                    <span className="t-catalog hidden text-right opacity-60 lg:col-span-1 lg:block">{skill.category}</span>
                  </div>
                  <Rule />
                </Fragment>
              ))}
        </div>

        {/* Toolkit: Convex `skillGroups` */}
        <div className="mt-[clamp(4rem,9vw,8rem)]">
          <div className="mb-6">
            <h2 className="t-catalog opacity-70">Domain matrix</h2>
          </div>
          <Rule />
          {groups === undefined
            ? [0, 1, 2].map((i) => (
                <Fragment key={i}>
                  <div className="py-8">
                    <Pulse className="h-5 w-3/4" />
                  </div>
                  <Rule />
                </Fragment>
              ))
            : pillars.map((group, i) => (
                <Fragment key={group.title}>
                  <div className="grid grid-cols-12 gap-x-6 gap-y-3 py-[clamp(1.2rem,2.4vw,2rem)]">
                    <span className="t-catalog col-span-2 pt-[0.35em] opacity-60 sm:col-span-1">{pad(i)} /</span>
                    <h3 className="t-syne col-span-10 text-[clamp(0.95rem,1.4vw,1.2rem)] !leading-[1.2] sm:col-span-4">
                      {group.title}
                    </h3>
                    <p data-drift className="col-span-10 col-start-3 text-[0.98rem] leading-[1.9] will-change-transform sm:col-span-7 sm:col-start-6">
                      {group.tags.map((tag, t) => (
                        <Fragment key={`${tag}-${t}`}>
                          {t > 0 && (
                            <>
                              {" "}
                              <span aria-hidden="true" className="text-[var(--accent-vermilion)]">
                                /
                              </span>{" "}
                            </>
                          )}
                          <span>{tag}</span>
                        </Fragment>
                      ))}
                    </p>
                  </div>
                  <Rule />
                </Fragment>
              ))}
        </div>
      </div>
    </section>
  );
}
