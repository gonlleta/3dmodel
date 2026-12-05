"use client";

import { useEffect, useRef } from "react";
import { getTunnelDarkenFactor } from "@/lib/acts";
import { useScrollProgress } from "./ScrollProvider";

/**
 * Brief dark interior blackout as the camera passes through the open rear doors
 * and crosses the interior of camion.glb before emerging onto the sunlit Palm Highway.
 */
export function TunnelDarkenOverlay() {
  const { progressRef } = useScrollProgress();
  const veilRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const veil = veilRef.current;
      if (veil) {
        const darkness = getTunnelDarkenFactor(progressRef.current);
        if (darkness <= 0.002) {
          veil.style.opacity = "0";
        } else {
          veil.style.opacity = (darkness * 0.96).toFixed(3);
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [progressRef]);

  return (
    <div
      ref={veilRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[8] bg-[#0b1120] opacity-0 will-change-[opacity]"
      style={{
        background:
          "radial-gradient(circle at center, rgba(11,17,32,0.88) 0%, rgba(11,17,32,0.99) 70%, #0b1120 100%)",
      }}
    />
  );
}
