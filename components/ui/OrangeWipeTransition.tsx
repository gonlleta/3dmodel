"use client";

import { useEffect, useRef } from "react";
import { getOrangeWipeProgress } from "@/lib/acts";
import { useScrollProgress } from "./ScrollProvider";

/**
 * Full-screen diagonal #ff3d00 construction-orange wipe crossing the viewport
 * smoothly between 72% and 78% scroll so it covers the nocturnal 3D exit and
 * clears completely before revealing the white "TRABAJO PESADO." editorial section.
 */
export function OrangeWipeTransition() {
  const { progressRef } = useScrollProgress();
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const panel = panelRef.current;
      if (panel) {
        const t = getOrangeWipeProgress(progressRef.current);

        if (t <= 0.001 || t >= 0.999) {
          panel.style.opacity = "0";
          panel.style.transform = "translate3d(135%, 0, 0) skewX(-14deg)";
        } else {
          // Sweep cleanly across viewport from +125% (right) to -125% (left)
          const translateX = 125 - t * 250;
          panel.style.opacity = "1";
          panel.style.transform = `translate3d(${translateX.toFixed(2)}%, 0, 0) skewX(-14deg)`;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [progressRef]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      <div
        ref={panelRef}
        className="absolute inset-y-0 -left-[15%] w-[130%] bg-[#ff3d00] opacity-0 will-change-transform"
        style={{ transform: "translate3d(135%, 0, 0) skewX(-14deg)" }}
      >
        <div className="flex h-full w-full items-center justify-center">
          <span className="font-mono text-xs font-bold tracking-[0.4em] text-white/80 uppercase">
            NIVEL GRUPO CONSTRUCTOR · OBRA EN MARCHA
          </span>
        </div>
      </div>
    </div>
  );
}
