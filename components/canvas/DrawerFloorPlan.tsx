"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { useScrollProgress } from "@/components/ui/ScrollProvider";
import {
  DRAWER_FLOOR_Y,
  getDrawerSlideProgress,
  WORLD_Z,
} from "@/lib/acts";

interface DrawerHotspot {
  id: string;
  label: string;
  area: string;
  detail: string;
  position: [number, number, number];
}

const DRAWER_HOTSPOTS: DrawerHotspot[] = [
  {
    id: "salon",
    label: "Salón",
    area: "38 m²",
    detail:
      "Estar principal con pisos de roble claro, carpintería DVH de piso a techo y salida directa al balcón.",
    position: [-0.95, 0.85, 0.22],
  },
  {
    id: "cocina",
    label: "Cocina",
    area: "16 m²",
    detail:
      "Isla central de piedra clara, mobiliario en madera natural, taburetes de diseño y equipamiento integrado.",
    position: [-0.95, 0.85, -1.18],
  },
  {
    id: "dormitorio",
    label: "Dormitorio",
    area: "22 m²",
    detail:
      "Suite principal con revestimiento en madera cálida, placard integral y aislación termoacústica.",
    position: [1.18, 0.85, -0.35],
  },
  {
    id: "balcon",
    label: "Balcón",
    area: "14 m²",
    detail:
      "Terraza en deck de madera natural con baranda perimetral y visuales panorámicas de la ciudad.",
    position: [0.15, 0.72, 1.56],
  },
];

const DRAWER_SLIDE_DISTANCE = 4.95;

export function DrawerFloorPlan() {
  const { progressRef, isDrawerActive } = useScrollProgress();

  const drawerGroupRef = useRef<THREE.Group | null>(null);
  const interiorLightRef = useRef<THREE.PointLight | null>(null);
  const smoothedSlideRef = useRef<number>(0);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);

  const expandedId = isDrawerActive ? (hoveredId ?? pinnedId) : null;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const targetSlide = getDrawerSlideProgress(progressRef.current);

    smoothedSlideRef.current = THREE.MathUtils.damp(
      smoothedSlideRef.current,
      targetSlide,
      5.5,
      dt
    );

    const slide = smoothedSlideRef.current;

    if (drawerGroupRef.current) {
      if (slide <= 0.005) {
        drawerGroupRef.current.visible = false;
      } else {
        drawerGroupRef.current.visible = true;
        drawerGroupRef.current.position.set(
          slide * DRAWER_SLIDE_DISTANCE,
          DRAWER_FLOOR_Y,
          WORLD_Z.TOWER_SITE
        );
      }
    }

    if (interiorLightRef.current) {
      interiorLightRef.current.intensity = slide * 10.5;
    }
  });

  return (
    <group
      ref={drawerGroupRef}
      name="act-4-sliding-drawer-apartment"
      position={[0, DRAWER_FLOOR_Y, WORLD_Z.TOWER_SITE]}
      visible={false}
    >
      {/* Warm architectural light illuminating the open drawer interior */}
      <pointLight
        ref={interiorLightRef}
        position={[0.2, 3.1, 0.6]}
        intensity={0}
        distance={12}
        decay={1.6}
        color="#fff6e6"
      />

      {/* STRUCTURAL BASE TRAY WITH BOLD CONSTRUCTION ORANGE (#ff3d00) RIM */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.3, 0.16, 3.96]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.68} />
      </mesh>
      {/* Thick orange drawer border frame */}
      <mesh position={[0, 0.09, 2.02]} castShadow>
        <boxGeometry args={[4.46, 0.22, 0.1]} />
        <meshStandardMaterial
          color="#ff3d00"
          emissive="#ff3d00"
          emissiveIntensity={0.25}
          roughness={0.38}
        />
      </mesh>
      <mesh position={[0, 0.09, -2.02]} castShadow>
        <boxGeometry args={[4.46, 0.22, 0.1]} />
        <meshStandardMaterial
          color="#ff3d00"
          emissive="#ff3d00"
          emissiveIntensity={0.25}
          roughness={0.38}
        />
      </mesh>
      <mesh position={[2.18, 0.09, 0]} castShadow>
        <boxGeometry args={[0.1, 0.22, 3.96]} />
        <meshStandardMaterial
          color="#ff3d00"
          emissive="#ff3d00"
          emissiveIntensity={0.25}
          roughness={0.38}
        />
      </mesh>
      <mesh position={[-2.18, 0.09, 0]} castShadow>
        <boxGeometry args={[0.1, 0.22, 3.96]} />
        <meshStandardMaterial
          color="#ff3d00"
          emissive="#ff3d00"
          emissiveIntensity={0.25}
          roughness={0.38}
        />
      </mesh>

      {/* WARM WOOD & STONE FLOOR FINISHES */}
      {/* Salón + Dormitorio light warm oak */}
      <mesh position={[0, 0.17, -0.45]} receiveShadow>
        <boxGeometry args={[4.16, 0.02, 2.86]} />
        <meshStandardMaterial color="#d9b48a" roughness={0.72} />
      </mesh>
      {/* Cocina crisp light architectural stone */}
      <mesh position={[-0.95, 0.175, -1.22]} receiveShadow>
        <boxGeometry args={[2.15, 0.02, 1.24]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.62} />
      </mesh>
      {/* Balcón slatted deck */}
      <mesh position={[0, 0.17, 1.46]} receiveShadow>
        <boxGeometry args={[4.16, 0.02, 0.92]} />
        <meshStandardMaterial color="#b48358" roughness={0.78} />
      </mesh>

      {/* CRISP LIGHT CUTAWAY INTERIOR WALLS */}
      {/* North back wall */}
      <mesh position={[0, 0.52, -1.9]} castShadow receiveShadow>
        <boxGeometry args={[4.24, 0.72, 0.12]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.55} />
      </mesh>
      {/* West wall */}
      <mesh position={[-2.06, 0.52, -0.46]} castShadow receiveShadow>
        <boxGeometry args={[0.12, 0.72, 2.88]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.55} />
      </mesh>
      {/* East wall */}
      <mesh position={[2.06, 0.52, -0.46]} castShadow receiveShadow>
        <boxGeometry args={[0.12, 0.72, 2.88]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.55} />
      </mesh>
      {/* Dividing wall between Salón/Cocina and Dormitorio */}
      <mesh position={[0.25, 0.52, 0.28]} castShadow receiveShadow>
        <boxGeometry args={[0.1, 0.72, 1.38]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.58} />
      </mesh>
      <mesh position={[0.25, 0.52, -1.46]} castShadow receiveShadow>
        <boxGeometry args={[0.1, 0.72, 0.84]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.58} />
      </mesh>

      {/* SALÓN FURNITURE (wood + orange accents) */}
      <group name="drawer-salon">
        {/* Slate rug */}
        <mesh position={[-0.95, 0.185, 0.18]} receiveShadow>
          <boxGeometry args={[1.76, 0.012, 1.3]} />
          <meshStandardMaterial color="#334155" roughness={0.92} />
        </mesh>
        {/* Cream L-sofa */}
        <mesh position={[-1.56, 0.28, 0.2]} castShadow receiveShadow>
          <boxGeometry args={[0.5, 0.18, 1.24]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.82} />
        </mesh>
        <mesh position={[-1.76, 0.4, 0.2]} castShadow>
          <boxGeometry args={[0.12, 0.28, 1.24]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.82} />
        </mesh>
        {/* Orange accent cushions */}
        <mesh position={[-1.62, 0.41, -0.14]} rotation={[0, 0.2, 0.15]} castShadow>
          <boxGeometry args={[0.14, 0.18, 0.22]} />
          <meshStandardMaterial color="#ff3d00" roughness={0.7} />
        </mesh>
        <mesh position={[-1.62, 0.41, 0.46]} rotation={[0, -0.15, 0.15]} castShadow>
          <boxGeometry args={[0.14, 0.18, 0.22]} />
          <meshStandardMaterial color="#ff3d00" roughness={0.7} />
        </mesh>
        {/* Warm wood coffee table */}
        <mesh position={[-0.82, 0.24, 0.22]} castShadow receiveShadow>
          <boxGeometry args={[0.56, 0.12, 0.76]} />
          <meshStandardMaterial color="#a67346" roughness={0.62} />
        </mesh>
        {/* Wood media console */}
        <mesh position={[0.06, 0.28, 0.22]} castShadow>
          <boxGeometry args={[0.22, 0.18, 1.05]} />
          <meshStandardMaterial color="#8c5a32" roughness={0.65} />
        </mesh>
      </group>

      {/* COCINA FURNITURE (wood + white + orange bar stools) */}
      <group name="drawer-cocina">
        {/* Back wall wood-and-white cabinetry */}
        <mesh position={[-0.95, 0.4, -1.66]} castShadow receiveShadow>
          <boxGeometry args={[1.95, 0.46, 0.34]} />
          <meshStandardMaterial color="#c49464" roughness={0.65} />
        </mesh>
        {/* White kitchen island */}
        <mesh position={[-0.92, 0.35, -1.04]} castShadow receiveShadow>
          <boxGeometry args={[1.45, 0.36, 0.42]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.48} />
        </mesh>
        {/* Two orange architectural bar stools */}
        {[-1.24, -0.62].map((sx, idx) => (
          <group key={`stool-${idx}`} position={[sx, 0.28, -0.68]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.11, 0.1, 0.06, 12]} />
              <meshStandardMaterial color="#ff3d00" roughness={0.45} />
            </mesh>
            <mesh position={[0, -0.09, 0]}>
              <cylinderGeometry args={[0.025, 0.03, 0.16, 8]} />
              <meshStandardMaterial color="#111827" roughness={0.5} />
            </mesh>
          </group>
        ))}
      </group>

      {/* DORMITORIO FURNITURE (wood + warm white + orange throw) */}
      <group name="drawer-dormitorio">
        {/* Wood headboard */}
        <mesh position={[1.93, 0.42, -0.25]} castShadow>
          <boxGeometry args={[0.09, 0.48, 1.48]} />
          <meshStandardMaterial color="#9c6b41" roughness={0.68} />
        </mesh>
        {/* Platform wood bed */}
        <mesh position={[1.28, 0.24, -0.25]} castShadow receiveShadow>
          <boxGeometry args={[1.22, 0.14, 1.04]} />
          <meshStandardMaterial color="#8c5a32" roughness={0.7} />
        </mesh>
        {/* White bedding */}
        <mesh position={[1.25, 0.34, -0.25]} castShadow>
          <boxGeometry args={[1.1, 0.12, 0.94]} />
          <meshStandardMaterial color="#ffffff" roughness={0.85} />
        </mesh>
        {/* Orange architectural accent throw */}
        <mesh position={[0.88, 0.355, -0.25]} castShadow>
          <boxGeometry args={[0.34, 0.13, 0.96]} />
          <meshStandardMaterial color="#ff3d00" roughness={0.68} />
        </mesh>
        {/* Built-in north wardrobe */}
        <mesh position={[1.18, 0.46, -1.66]} castShadow>
          <boxGeometry args={[1.52, 0.58, 0.34]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
        </mesh>
      </group>

      {/* BALCÓN RAILING & SEATING */}
      <group name="drawer-balcon">
        {/* Front slim dark handrail + orange posts */}
        <mesh position={[0, 0.56, 1.92]}>
          <boxGeometry args={[4.16, 0.04, 0.04]} />
          <meshStandardMaterial color="#111827" roughness={0.45} />
        </mesh>
        {[-2.02, -0.68, 0.68, 2.02].map((px, idx) => (
          <mesh key={`balc-post-${idx}`} position={[px, 0.36, 1.92]}>
            <boxGeometry args={[0.045, 0.4, 0.045]} />
            <meshStandardMaterial color="#ff3d00" roughness={0.4} />
          </mesh>
        ))}
        {/* Minimalist terrace chairs */}
        <mesh position={[-1.25, 0.28, 1.46]} castShadow>
          <boxGeometry args={[0.42, 0.18, 0.42]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.78} />
        </mesh>
        <mesh position={[1.25, 0.28, 1.46]} castShadow>
          <boxGeometry args={[0.42, 0.18, 0.42]} />
          <meshStandardMaterial color="#ff3d00" roughness={0.65} />
        </mesh>
      </group>

      {/* FLOATING INTERACTIVE HTML LABELS (Salón 38 m², Cocina 16 m², etc.) */}
      {isDrawerActive
        ? DRAWER_HOTSPOTS.map((room) => {
            const isExpanded = expandedId === room.id;

            return (
              <Html
                key={room.id}
                position={room.position}
                center
                zIndexRange={[16, 11]}
              >
                <div
                  className="pointer-events-auto relative flex flex-col items-center select-none"
                  onMouseEnter={() => setHoveredId(room.id)}
                  onMouseLeave={() =>
                    setHoveredId((prev) => (prev === room.id ? null : prev))
                  }
                >
                  {isExpanded ? (
                    <div
                      role="dialog"
                      aria-label={`${room.label} ${room.area}`}
                      className="absolute bottom-10 left-1/2 z-30 w-56 -translate-x-1/2 border-2 border-[#ff3d00] bg-[#111827]/95 p-3 text-left text-white shadow-2xl backdrop-blur-md"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-black tracking-wide uppercase">
                          {room.label}
                        </span>
                        <span className="font-mono text-xs font-bold text-[#ff3d00]">
                          {room.area}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                        {room.detail}
                      </p>
                    </div>
                  ) : null}

                  <button
                    type="button"
                    onClick={() =>
                      setPinnedId((prev) =>
                        prev === room.id ? null : room.id
                      )
                    }
                    className={`group flex items-center gap-1.5 whitespace-nowrap border-2 px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider uppercase shadow-lg transition-all duration-200 ${
                      isExpanded
                        ? "border-[#ff3d00] bg-[#ff3d00] text-white"
                        : "border-[#111827] bg-[#f8fafc]/95 text-[#111827] hover:border-[#ff3d00] hover:bg-[#ff3d00] hover:text-white"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isExpanded ? "bg-white" : "bg-[#ff3d00]"
                      }`}
                    />
                    <span>
                      {room.label} {room.area}
                    </span>
                  </button>
                </div>
              </Html>
            );
          })
        : null}
    </group>
  );
}
