"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useScrollProgress } from "@/components/ui/ScrollProvider";
import {
  DRAWER_FLOOR_INDEX,
  getDrawerSlideProgress,
  getNightFactor,
  getTowerBuildProgress,
  TOWER_BASE_Y,
  TOWER_FLOOR_COUNT,
  TOWER_FLOOR_HEIGHT,
  WORLD_Z,
} from "@/lib/acts";

const SLAB_H = 0.09;
const CLEAR_H = TOWER_FLOOR_HEIGHT - SLAB_H;
const FLOOR_INDICES = Array.from({ length: TOWER_FLOOR_COUNT }, (_, i) => i);
const CRANE_TIERS = Array.from({ length: 12 }, (_, i) => i);

const COLUMN_XZ: [number, number][] = [
  [-1.72, -1.72],
  [-0.58, -1.72],
  [0.58, -1.72],
  [1.72, -1.72],
  [-1.72, 1.72],
  [-0.58, 1.72],
  [0.58, 1.72],
  [1.72, 1.72],
  [-1.72, -0.58],
  [-1.72, 0.58],
  [1.72, -0.58],
  [1.72, 0.58],
];

// Deterministic warm window brightness pattern across the 15 floors
const FLOOR_WARMTH = [
  0.75, 1.15, 0.45, 1.35, 0.9, 1.25, 0.65, 1.4, 0.85, 1.5, 1.05, 0.55, 1.3,
  0.95, 1.45,
];

function easeOutCubic(t: number): number {
  const c = THREE.MathUtils.clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

export function TowerSiteScene() {
  const { progressRef } = useScrollProgress();

  const floorRefs = useRef<(THREE.Group | null)[]>([]);
  const windowMatXRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const windowMatZRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const crownRef = useRef<THREE.Group | null>(null);
  const craneHeadRef = useRef<THREE.Group | null>(null);
  const towerWarmGlowRef = useRef<THREE.PointLight | null>(null);

  const smoothedBuildRef = useRef<number>(0);
  const smoothedNightRef = useRef<number>(0);
  const smoothedYawRef = useRef<number>(0.4);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const p = progressRef.current;

    const targetBuild = getTowerBuildProgress(p);
    smoothedBuildRef.current = THREE.MathUtils.damp(
      smoothedBuildRef.current,
      targetBuild,
      6.5,
      dt
    );
    const build = smoothedBuildRef.current;

    const targetNight = getNightFactor(p);
    smoothedNightRef.current = THREE.MathUtils.damp(
      smoothedNightRef.current,
      targetNight,
      4.5,
      dt
    );
    const night = smoothedNightRef.current;

    const drawerSlide = getDrawerSlideProgress(p);

    // 1. Assemble 15 floors bottom-to-top (36% -> 57.5%)
    const staggerSpan = 0.85;
    const floorWindow = 1 - staggerSpan;

    for (let i = 0; i < TOWER_FLOOR_COUNT; i++) {
      const floorGroup = floorRefs.current[i];
      if (!floorGroup) continue;

      const start = (i / TOWER_FLOOR_COUNT) * staggerSpan;
      const localT = THREE.MathUtils.clamp(
        (build - start) / floorWindow,
        0,
        1
      );

      if (localT <= 0.002) {
        floorGroup.visible = false;
        continue;
      }

      // When the interactive drawer slides out from Planta 10, hide its closed facade shell
      if (i === DRAWER_FLOOR_INDEX && drawerSlide > 0.05) {
        floorGroup.visible = false;
        continue;
      }

      const eased = easeOutCubic(localT);
      floorGroup.visible = true;
      const baseY = TOWER_BASE_Y + i * TOWER_FLOOR_HEIGHT;
      const dropOffset = (1 - eased) * 0.35;
      floorGroup.position.set(0, baseY + dropOffset, 0);
      floorGroup.scale.set(
        0.92 + eased * 0.08,
        Math.max(0.01, eased),
        0.92 + eased * 0.08
      );

      // Illuminate warm interior apartment windows smoothly on all 4 facades at night
      const warmIntensity = night * FLOOR_WARMTH[i] * 1.65;
      const winMatX = windowMatXRefs.current[i];
      if (winMatX) {
        winMatX.emissiveIntensity = warmIntensity;
      }
      const winMatZ = windowMatZRefs.current[i];
      if (winMatZ) {
        winMatZ.emissiveIntensity = warmIntensity;
      }
    }

    // Rooftop crown seals floor 15
    if (crownRef.current) {
      const crownT = easeOutCubic((build - 0.92) / 0.08);
      crownRef.current.visible = crownT > 0.01;
      if (crownT > 0.01) {
        crownRef.current.position.set(
          0,
          TOWER_BASE_Y + TOWER_FLOOR_COUNT * TOWER_FLOOR_HEIGHT + (1 - crownT) * 0.3,
          0
        );
        crownRef.current.scale.set(1, Math.max(0.01, crownT), 1);
      }
    }

    // Orange tower crane rotates steadily while building and swings clear in Act 4
    if (craneHeadRef.current) {
      const targetYaw = 0.4 + build * Math.PI * 1.4 + drawerSlide * 1.1;
      smoothedYawRef.current = THREE.MathUtils.damp(
        smoothedYawRef.current,
        targetYaw,
        4.0,
        dt
      );
      craneHeadRef.current.rotation.y = smoothedYawRef.current;
    }

    // Soft warm night-time glow radiating from the finished lit tower
    if (towerWarmGlowRef.current) {
      towerWarmGlowRef.current.intensity = night * 8.5;
    }
  });

  return (
    <group name="act-3-tower-site" position={[0, 0, WORLD_Z.TOWER_SITE]}>
      {/* Warm architectural night-time tower glow */}
      <pointLight
        ref={towerWarmGlowRef}
        position={[0, 3.8, 3.6]}
        intensity={0}
        distance={16}
        decay={1.8}
        color="#ffb85c"
      />

      {/* Empty construction site ground plot */}
      <mesh position={[0, -0.06, 0]} receiveShadow>
        <boxGeometry args={[28, 0.12, 26]} />
        <meshStandardMaterial color="#d9e0e6" roughness={0.88} />
      </mesh>

      {/* Architectural site podium slab */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[10.8, 0.2, 10.8]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>

      {/* Dark structural foundation pad */}
      <mesh position={[0, 0.19, 0]} receiveShadow>
        <boxGeometry args={[4.6, 0.04, 4.6]} />
        <meshStandardMaterial color="#1f2937" roughness={0.78} />
      </mesh>

      {/* Orange corner plot boundary markers */}
      {[
        [-5.1, -5.1],
        [5.1, -5.1],
        [-5.1, 5.1],
        [5.1, 5.1],
      ].map(([bx, bz], idx) => (
        <mesh key={`plot-beacon-${idx}`} position={[bx, 0.44, bz]} castShadow>
          <boxGeometry args={[0.24, 0.54, 0.24]} />
          <meshStandardMaterial color="#ff3d00" roughness={0.42} />
        </mesh>
      ))}

      {/* ORANGE SITE TOWER CRANE BESIDE THE BUILDING */}
      <group position={[-4.5, 0.18, -2.8]}>
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.5, 0.44, 1.5]} />
          <meshStandardMaterial color="#111827" roughness={0.76} />
        </mesh>

        {[
          [-0.26, -0.26],
          [0.26, -0.26],
          [-0.26, 0.26],
          [0.26, 0.26],
        ].map(([cx, cz], idx) => (
          <mesh key={`site-chord-${idx}`} position={[cx, 4.5, cz]} castShadow>
            <boxGeometry args={[0.08, 8.6, 0.08]} />
            <meshStandardMaterial
              color="#ff3d00"
              roughness={0.42}
              metalness={0.28}
            />
          </mesh>
        ))}

        {CRANE_TIERS.map((tier) => (
          <group key={`site-tier-${tier}`} position={[0, 0.72 + tier * 0.68, 0]}>
            <mesh position={[0, 0, 0.26]}>
              <boxGeometry args={[0.56, 0.05, 0.05]} />
              <meshStandardMaterial color="#ff3d00" roughness={0.44} />
            </mesh>
            <mesh position={[0, 0, -0.26]}>
              <boxGeometry args={[0.56, 0.05, 0.05]} />
              <meshStandardMaterial color="#ff3d00" roughness={0.44} />
            </mesh>
            <mesh position={[0.26, 0, 0]}>
              <boxGeometry args={[0.05, 0.05, 0.56]} />
              <meshStandardMaterial color="#ff3d00" roughness={0.44} />
            </mesh>
            <mesh position={[-0.26, 0, 0]}>
              <boxGeometry args={[0.05, 0.05, 0.56]} />
              <meshStandardMaterial color="#ff3d00" roughness={0.44} />
            </mesh>
          </group>
        ))}

        <group ref={craneHeadRef} position={[0, 8.95, 0]}>
          <mesh position={[0.45, -0.1, 0.38]} castShadow>
            <boxGeometry args={[0.54, 0.52, 0.48]} />
            <meshStandardMaterial color="#111827" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.72, 0]} castShadow>
            <coneGeometry args={[0.38, 1.25, 4]} />
            <meshStandardMaterial color="#ff3d00" roughness={0.42} />
          </mesh>
          <mesh position={[3.1, 0.08, 0]} castShadow>
            <boxGeometry args={[6.8, 0.28, 0.36]} />
            <meshStandardMaterial color="#ff3d00" roughness={0.42} />
          </mesh>
          <mesh position={[-1.25, 0.08, 0]} castShadow>
            <boxGeometry args={[2.1, 0.24, 0.36]} />
            <meshStandardMaterial color="#ff3d00" roughness={0.44} />
          </mesh>
          <mesh position={[-2.0, 0.22, 0]} castShadow>
            <boxGeometry args={[0.74, 0.5, 0.64]} />
            <meshStandardMaterial color="#111827" roughness={0.8} />
          </mesh>
        </group>
      </group>

      {/* 15-STORY PROCEDURAL LOW-POLY ARCHITECTURAL TOWER */}
      {FLOOR_INDICES.map((floorIndex) => (
        <group
          key={`tower-floor-${floorIndex}`}
          ref={(el) => {
            floorRefs.current[floorIndex] = el;
          }}
          position={[0, TOWER_BASE_Y + floorIndex * TOWER_FLOOR_HEIGHT, 0]}
          visible={false}
        >
          {/* Architectural concrete floor slab */}
          <mesh
            position={[0, TOWER_FLOOR_HEIGHT - SLAB_H / 2, 0]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[4.02, SLAB_H, 4.02]} />
            <meshStandardMaterial
              color="#e2e8f0"
              roughness={0.72}
              metalness={0.08}
            />
          </mesh>

          {/* Crisp dark slate slab edge reveal */}
          <mesh position={[0, TOWER_FLOOR_HEIGHT - SLAB_H + 0.012, 0]}>
            <boxGeometry args={[4.05, 0.022, 4.05]} />
            <meshStandardMaterial color="#111827" roughness={0.5} />
          </mesh>

          {/* 12 perimeter structural columns */}
          {COLUMN_XZ.map(([cx, cz], colIdx) => (
            <mesh
              key={`tower-col-${floorIndex}-${colIdx}`}
              position={[cx, CLEAR_H / 2, cz]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[0.14, CLEAR_H, 0.14]} />
              <meshStandardMaterial
                color="#1f2937"
                roughness={0.58}
                metalness={0.25}
              />
            </mesh>
          ))}

          {/* Recessed low-poly glazed curtain-wall core */}
          <mesh position={[0, CLEAR_H / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.56, CLEAR_H, 3.56]} />
            <meshStandardMaterial
              color="#334155"
              roughness={0.24}
              metalness={0.55}
            />
          </mesh>

          {/* Warm illuminated apartment window bands (glow on all 4 facades at night) */}
          <mesh position={[0, CLEAR_H / 2, 0]}>
            <boxGeometry args={[3.62, CLEAR_H * 0.68, 3.12]} />
            <meshStandardMaterial
              ref={(mat) => {
                windowMatXRefs.current[floorIndex] = mat;
              }}
              color="#475569"
              emissive="#ffbd59"
              emissiveIntensity={0}
              roughness={0.25}
              metalness={0.35}
            />
          </mesh>
          <mesh position={[0, CLEAR_H / 2, 0]}>
            <boxGeometry args={[3.12, CLEAR_H * 0.68, 3.62]} />
            <meshStandardMaterial
              ref={(mat) => {
                windowMatZRefs.current[floorIndex] = mat;
              }}
              color="#475569"
              emissive="#ffbd59"
              emissiveIntensity={0}
              roughness={0.25}
              metalness={0.35}
            />
          </mesh>
        </group>
      ))}

      {/* Rooftop parapet & crown */}
      <group
        ref={crownRef}
        position={[0, TOWER_BASE_Y + TOWER_FLOOR_COUNT * TOWER_FLOOR_HEIGHT, 0]}
        visible={false}
      >
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.02, 0.28, 4.02]} />
          <meshStandardMaterial color="#111827" roughness={0.6} />
        </mesh>
        {/* Orange architectural signature crown accent */}
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[4.08, 0.05, 4.08]} />
          <meshStandardMaterial color="#ff3d00" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.45, 0]} castShadow>
          <boxGeometry args={[1.8, 0.4, 1.8]} />
          <meshStandardMaterial color="#1f2937" roughness={0.68} />
        </mesh>
      </group>
    </group>
  );
}
