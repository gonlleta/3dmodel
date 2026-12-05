"use client";

import { Suspense, useSyncExternalStore } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { useIsMobile } from "@/lib/useIsMobile";
import { WORLD_Z } from "@/lib/acts";
import { SceneLoader } from "@/components/ui/SceneLoader";
import { ArchitecturalScene } from "./ArchitecturalScene";

const emptySubscribe = () => () => {};

export function SceneCanvas() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const isMobile = useIsMobile();

  return (
    <>
      <div className="fixed inset-0 z-0 h-screen w-screen bg-[#e8ecef]">
        {isClient ? (
          <Canvas
            shadows={isMobile ? false : "percentage"}
            dpr={isMobile ? [1, 1.5] : [1, 2]}
            camera={{
              position: [0, 4.1, 10.6],
              fov: isMobile ? 46 : 38,
              near: 0.1,
              far: 180,
            }}
            gl={{
              antialias: true,
              powerPreference: "high-performance",
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.06,
            }}
            onCreated={({ camera }) => {
              camera.lookAt(0, 3.55, WORLD_Z.TRUCK_CENTER);
            }}
          >
            <Suspense fallback={null}>
              <ArchitecturalScene isMobile={isMobile} />
            </Suspense>
          </Canvas>
        ) : null}
      </div>

      <SceneLoader />
    </>
  );
}
