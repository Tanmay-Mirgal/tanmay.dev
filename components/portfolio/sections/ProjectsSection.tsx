"use client";

import { useMemo, useState } from "react";
import { useProjects } from "@/components/portfolio/PortfolioData";
import { ProjectsGallery } from "@/components/portfolio/projects/ProjectsGallery";
import { MonographOverlay, type ProjectDoc } from "@/components/portfolio/projects/MonographOverlay";
import { caseStudies, findCaseStudy } from "@/lib/caseStudies";

/**
 * 02 / Curated exhibition. The projects held in Convex, hung in a pinned horizontal gallery.
 * Pieces with an authored case study come first (in authoring order); the rest keep their Convex order.
 */
export function ProjectsSection() {
  const projects = useProjects();
  const [open, setOpen] = useState<{ project: ProjectDoc; index: number } | null>(null);

  const ordered = useMemo(() => {
    if (!projects) return [];
    const all = projects.map((project) => ({ project, study: findCaseStudy(project.title) }));
    const withStudy = all
      .filter((e) => e.study)
      .sort((a, b) => caseStudies.indexOf(a.study!) - caseStudies.indexOf(b.study!));
    return [...withStudy, ...all.filter((e) => !e.study)].map((e) => e.project);
  }, [projects]);

  return (
    <section id="works" data-room="void" aria-label="Selected works" className="relative">
      {projects === undefined ? (
        <div className="shell flex min-h-[70svh] items-center">
          <p className="t-catalog opacity-60">[ 03 ] Loading systems…</p>
        </div>
      ) : (
        <ProjectsGallery projects={ordered} onOpen={(project, index) => setOpen({ project, index })} />
      )}
      <MonographOverlay project={open?.project ?? null} index={open?.index ?? 0} onClose={() => setOpen(null)} />
    </section>
  );
}
