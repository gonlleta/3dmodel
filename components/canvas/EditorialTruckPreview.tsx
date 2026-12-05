"use client";

import { Suspense, useRef, useState, useSyncExternalStore } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useIsMobile } from "@/lib/useIsMobile";
import { CamionModel, MaquinariaModel } from "./Models";

const emptySubscribe = () => () => {};

type FleetVehicle = "camion" | "maquinaria";

function SpinningFleetVehicle({ vehicle }: { vehicle: FleetVehicle }) {
  const groupRef = useRef<THREE.Group | null>(null);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += Math.min(delta, 0.1) * 0.32;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.78, 0]} rotation={[0, -0.55, 0]}>
      {/* Studio plinth disc */}
      <mesh position={[0, -0.06, 0]} receiveShadow>
        <cylinderGeometry args={[2.65, 2.75, 0.12, 32]} />
        <meshStandardMaterial color="#dce2e7" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.005, 0]}>
        <cylinderGeometry args={[2.7, 2.7, 0.015, 32]} />
        <meshStandardMaterial color="#ff3d00" roughness={0.45} />
      </mesh>

      {vehicle === "camion" ? (
        <CamionModel
          position={[0, 0.012, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={0.54}
          castShadow={false}
          receiveShadow={false}
          name="editorial-camion-glb"
        />
      ) : (
        <MaquinariaModel
          position={[0, 0.01, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={0.88}
          castShadow={false}
          receiveShadow={false}
          name="editorial-maquinaria-glb"
        />
      )}
    </group>
  );
}

export function EditorialTruckPreview() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const isMobile = useIsMobile();
  const [vehicle, setVehicle] = useState<FleetVehicle>("camion");

  return (
    <div className="relative h-[320px] w-full overflow-hidden border-2 border-[#111827] bg-[#e8ecef] sm:h-[400px]">
      {isClient ? (
        <Canvas
          shadows={false}
          dpr={isMobile ? [1, 1.5] : [1, 2]}
          camera={{ position: [4.6, 2.3, 4.8], fov: 36 }}
          gl={{
            antialias: true,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
          }}
        >
          <color attach="background" args={["#e8ecef"]} />
          <ambientLight intensity={0.7} />
          <hemisphereLight args={["#ffffff", "#cbd5e1", 0.95]} />
          <directionalLight
            position={[6, 10, 6]}
            intensity={2.1}
            color="#fffcf5"
          />
          <directionalLight
            position={[-6, 4, -4]}
            intensity={0.75}
            color="#e2e8f0"
          />
          <Suspense fallback={null}>
            <SpinningFleetVehicle vehicle={vehicle} />
          </Suspense>
        </Canvas>
      ) : null}

      <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2 bg-[#111827] px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.2em] text-white uppercase">
        <span className="h-2 w-2 rounded-full bg-[#ff3d00]" />
        {vehicle === "camion"
          ? "FLOTA 3D · CAMIÓN LOGÍSTICO"
          : "FLOTA 3D · MAQUINARIA VOLQUETE"}
      </div>

      {/* Interactive fleet vehicle selector */}
      <div className="absolute right-4 bottom-4 flex border-2 border-[#111827] bg-white font-mono text-[10px] font-bold tracking-[0.16em] uppercase">
        <button
          type="button"
          onClick={() => setVehicle("camion")}
          className={`px-3 py-1.5 transition-colors ${
            vehicle === "camion"
              ? "bg-[#111827] text-white"
              : "bg-white text-[#111827] hover:bg-[#ff3d00] hover:text-white"
          }`}
        >
          Camión
        </button>
        <button
          type="button"
          onClick={() => setVehicle("maquinaria")}
          className={`border-l-2 border-[#111827] px-3 py-1.5 transition-colors ${
            vehicle === "maquinaria"
              ? "bg-[#ff3d00] text-white"
              : "bg-white text-[#111827] hover:bg-[#111827] hover:text-white"
          }`}
        >
          Maquinaria
        </button>
      </div>
    </div>
  );
}
