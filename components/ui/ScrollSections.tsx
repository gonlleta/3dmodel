"use client";

import { EditorialClosingSection } from "./EditorialClosingSection";

export function ScrollSections() {
  return (
    <main
      data-scroll-container
      className="pointer-events-none relative z-10 w-full"
    >
      {/*
        3D Cinematic Scroll Runway (Acts 1 through 4: 0% -> ~75% global scroll).
        Sized so EditorialClosingSection enters right behind the 72%–78% diagonal
        orange wipe and reveals "TRABAJO PESADO." completely unobstructed once the wipe clears.
      */}
      <div aria-hidden="true" className="h-[880vh] w-full" />

      {/*
        Acts 5 & 6 (80% -> 100%): Light editorial closing revealed right behind
        the diagonal #ff3d00 orange wipe.
      */}
      <EditorialClosingSection />
    </main>
  );
}
