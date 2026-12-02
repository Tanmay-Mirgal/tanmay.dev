"use client";

import React from "react";

import { GalleryHeader, NAV_ITEMS } from "@/components/portfolio/GalleryHeader";
import { RoomInversion } from "@/components/portfolio/RoomInversion";
import { ExhibitionPreloader } from "@/components/ui/ExhibitionPreloader";
import { MagneticLensCursor } from "@/components/ui/MagneticLensCursor";
import { SceneRoot } from "@/components/webgl/SceneRoot";
import { SmoothScroll } from "@/components/webgl/SmoothScroll";
import { useActiveSection } from "@/hooks/useActiveSection";

import { HeroSection } from "@/components/portfolio/sections/HeroSection";
import { ManifestoSection } from "@/components/portfolio/sections/ManifestoSection";
import { LeetCodeArchive } from "@/components/sections/LeetCodeArchive";
import { ProjectsSection } from "@/components/portfolio/sections/ProjectsSection";
import { ArchiveSection } from "@/components/portfolio/sections/ArchiveSection";
import { DialogueSection } from "@/components/portfolio/sections/DialogueSection";

const SECTION_IDS = NAV_ITEMS.map((item) => item.id);

export function HomeClient() {
  const activeSection = useActiveSection(SECTION_IDS);

  return (
    <>
      <ExhibitionPreloader />
      <SmoothScroll />
      <RoomInversion />
      <SceneRoot />
      <MagneticLensCursor />
      <GalleryHeader activeSection={activeSection} />

      {/* No z-index here: <main> must not become a stacking context, or the blend-mode type
          in the hero could not see the WebGL canvas behind it. Sections are `relative`, which
          paints them above the canvas without isolating them. */}
      <main id="main" className="relative">
        <HeroSection />
        <ManifestoSection />
        <LeetCodeArchive />
        <ProjectsSection />
        <ArchiveSection />
        <DialogueSection />
      </main>
    </>
  );
}
