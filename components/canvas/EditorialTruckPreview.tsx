"use client";

import { useRef, useSyncExternalStore } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useIsMobile } from "@/lib/useIsMobile";

const emptySubscribe = () => () => {};
const WHEEL_X = [-1.45, -0.78, 1.08];

function SpinningFleetTruck() {
  const groupRef = useRef<THREE.Group | null>(null);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += Math.min(delta, 0.1) * 0.32;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.65, 0]} rotation={[0, -0.55, 0]}>
      {/* Studio plinth disc */}
      <mesh position={[0, -0.06, 0]} receiveShadow>
        <cylinderGeometry args={[2.65, 2.75, 0.12, 32]} />
        <meshStandardMaterial color="#dce2e7" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.005, 0]}>
        <cylinderGeometry args={[2.7, 2.7, 0.015, 32]} />
        <meshStandardMaterial color="#ff3d00" roughness={0.45} />
      </mesh>

      {/* Dark charcoal heavy flatbed/cargo body */}
      <mesh position={[-0.55, 0.44, 0]} castShadow>
        <boxGeometry args={[2.8, 0.18, 1.24]} />
        <meshStandardMaterial color="#111827" roughness={0.55} metalness={0.3} />
      </mesh>
      <mesh position={[-0.78, 1.04, 0]} castShadow>
        <boxGeometry args={[2.25, 1.04, 1.22]} />
        <meshStandardMaterial color="#111827" roughness={0.48} metalness={0.3} />
      </mesh>
      {/* Signature construction orange side bands */}
      <mesh position={[-0.78, 0.78, 0.62]}>
        <boxGeometry args={[2.16, 0.16, 0.03]} />
        <meshStandardMaterial color="#ff3d00" roughness={0.4} />
      </mesh>
      <mesh position={[-0.78, 0.78, -0.62]}>
        <boxGeometry args={[2.16, 0.16, 0.03]} />
        <meshStandardMaterial color="#ff3d00" roughness={0.4} />
      </mesh>
      {/* Carried orange steel I-beam cargo accent on top */}
      <mesh position={[-0.78, 1.66, 0]}>
        <boxGeometry args={[1.6, 0.16, 0.62]} />
        <meshStandardMaterial color="#ff3d00" roughness={0.4} />
      </mesh>

      {/* Forward tractor cab */}
      <mesh position={[0.98, 0.96, 0]} castShadow>
        <boxGeometry args={[1.05, 1.06, 1.16]} />
        <meshStandardMaterial color="#111827" roughness={0.46} metalness={0.32} />
      </mesh>
      {/* Windshield */}
      <mesh position={[1.515, 1.12, 0]}>
        <boxGeometry args={[0.04, 0.44, 0.96]} />
        <meshStandardMaterial color="#64748b" roughness={0.2} metalness={0.6} />
      </mesh>
      {/* Orange grille & front bumper */}
      <mesh position={[1.53, 0.56, 0]}>
        <boxGeometry args={[0.1, 0.22, 1.2]} />
        <meshStandardMaterial color="#ff3d00" roughness={0.4} />
      </mesh>

      {/* Heavy axles & orange wheel hubs */}
      {WHEEL_X.map((wx, idx) => (
        <group key={`fleet-wheel-${idx}`} position={[wx, 0.26, 0]}>
          <mesh position={[0, 0, 0.62]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.26, 0.26, 0.2, 16]} />
            <meshStandardMaterial color="#0f172a" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0, 0.73]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.12, 0.12, 0.03, 12]} />
            <meshStandardMaterial color="#ff3d00" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0, -0.62]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.26, 0.26, 0.2, 16]} />
            <meshStandardMaterial color="#0f172a" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0, -0.73]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.12, 0.12, 0.03, 12]} />
            <meshStandardMaterial color="#ff3d00" roughness={0.4} />
          </mesh>
        </group>
      ))}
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

  return (
    <div className="relative h-[320px] w-full overflow-hidden border-2 border-[#111827] bg-[#e8ecef] sm:h-[400px]">
      {isClient ? (
        <Canvas
          shadows={false}
          dpr={isMobile ? [1, 1.5] : [1, 2]}
          camera={{ position: [4.2, 2.2, 4.4], fov: 36 }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <color attach="background" args={["#e8ecef"]} />
          <ambientLight intensity={0.65} />
          <hemisphereLight args={["#ffffff", "#cbd5e1", 0.9]} />
          <directionalLight position={[6, 10, 6]} intensity={2.1} color="#fffcf5" />
          <directionalLight position={[-6, 4, -4]} intensity={0.7} color="#e2e8f0" />
          <SpinningFleetTruck />
        </Canvas>
      ) : null}

      <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2 bg-[#111827] px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.2em] text-white uppercase">
        <span className="h-2 w-2 rounded-full bg-[#ff3d00]" />
        FLOTA 3D · UNIDAD HORMIGÓN / ACERO
      </div>
    </div>
  );
}
