"use client";

import { EditorialClosingSection } from "./EditorialClosingSection";

export function ScrollSections() {
  return (
    <main
      data-scroll-container
      className="pointer-events-none relative z-10 w-full"
    >
      {/*
        3D Cinematic Scroll Runway (Acts 1 through 4: 0% -> 80% global scroll).
        Pointer-events stay disabled here so 3D Html hotspots in Act 4 remain
        directly hoverable and clickable while Lenis handles smooth scrolling everywhere.
      */}
      <div aria-hidden="true" className="h-[720vh] w-full" />

      {/*
        Acts 5 & 6 (80% -> 100%): Light editorial closing revealed right behind
        the diagonal #ff3d00 orange wipe.
      */}
      <EditorialClosingSection />
    </main>
  );
}
