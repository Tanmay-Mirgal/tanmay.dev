import { demoOfflineNote } from "@/lib/caseStudies";

export type StatusLabel = "Live" | "Offline Archive" | "Prototype" | "Source only" | "Confidential";

export interface ProjectStatus {
  label: StatusLabel;
  /** One honest sentence for the monograph. Derived only from the links Convex holds and the checked-offline list. */
  note: string;
}

interface ProjectLike {
  title: string;
  fullDesc: string;
  desc: string;
  link: string;
  liveLink?: string;
}

/**
 * Status is never invented. A project is Live only if Convex holds a demo link that is not on
 * the checked-offline list; an offline demo is an Offline Archive; a project with no demo is
 * a Prototype only when its own description says so, otherwise Source only (or Confidential
 * when there is no public source either).
 */
export function projectStatus(project: ProjectLike): ProjectStatus {
  if (project.liveLink) {
    const offline = demoOfflineNote(project.title);
    return offline
      ? { label: "Offline Archive", note: `Demo offline. ${offline}.` }
      : { label: "Live", note: "A live demo is linked." };
  }
  const hasSource = project.link && project.link !== "#";
  if (/prototype/i.test(`${project.fullDesc} ${project.desc}`)) {
    return { label: "Prototype", note: "Built as a prototype; no public demo." };
  }
  return hasSource
    ? { label: "Source only", note: "Source is public; no hosted demo." }
    : { label: "Confidential", note: "Built under confidentiality; no public source or demo." };
}
