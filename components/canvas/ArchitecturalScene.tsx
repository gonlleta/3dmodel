"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useScrollProgress } from "@/components/ui/ScrollProvider";
import { getNightFactor } from "@/lib/acts";
import { CameraRig } from "./CameraRig";
import { DrawerFloorPlan } from "./DrawerFloorPlan";
import { HeroCraneStage } from "./HeroCraneStage";
import { PalmHighway } from "./PalmHighway";
import { TowerSiteScene } from "./TowerSiteScene";

interface ArchitecturalSceneProps {
  isMobile?: boolean;
}

const DAY_SKY = new THREE.Color("#e8ecef");
const NIGHT_SKY = new THREE.Color("#0b1120");

const DAY_SUN = new THREE.Color("#fffcf5");
const NIGHT_MOON = new THREE.Color("#7aa2f7");

const DAY_AMBIENT = new THREE.Color("#ffffff");
const NIGHT_AMBIENT = new THREE.Color("#64748b");

const DAY_HEMI_SKY = new THREE.Color("#ffffff");
const NIGHT_HEMI_SKY = new THREE.Color("#1e3a8a");

const DAY_HEMI_GROUND = new THREE.Color("#cbd5e1");
const NIGHT_HEMI_GROUND = new THREE.Color("#0b1120");

export function ArchitecturalScene({
  isMobile = false,
}: ArchitecturalSceneProps) {
  const { progressRef } = useScrollProgress();

  const bgColorRef = useRef<THREE.Color | null>(null);
  const fogRef = useRef<THREE.Fog | null>(null);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const fillLightRef = useRef<THREE.DirectionalLight | null>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight | null>(null);
  const ambientLightRef = useRef<THREE.AmbientLight | null>(null);

  const smoothedNightRef = useRef<number>(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const targetNight = getNightFactor(progressRef.current);

    smoothedNightRef.current = THREE.MathUtils.damp(
      smoothedNightRef.current,
      targetNight,
      4.5,
      dt
    );
    const n = smoothedNightRef.current;

    if (bgColorRef.current) {
      bgColorRef.current.lerpColors(DAY_SKY, NIGHT_SKY, n);
    }
    if (fogRef.current) {
      fogRef.current.color.lerpColors(DAY_SKY, NIGHT_SKY, n);
    }
    if (keyLightRef.current) {
      keyLightRef.current.color.lerpColors(DAY_SUN, NIGHT_MOON, n);
      keyLightRef.current.intensity = THREE.MathUtils.lerp(2.5, 0.55, n);
    }
    if (fillLightRef.current) {
      fillLightRef.current.intensity = THREE.MathUtils.lerp(0.75, 0.22, n);
    }
    if (hemiLightRef.current) {
      hemiLightRef.current.color.lerpColors(DAY_HEMI_SKY, NIGHT_HEMI_SKY, n);
      hemiLightRef.current.groundColor.lerpColors(
        DAY_HEMI_GROUND,
        NIGHT_HEMI_GROUND,
        n
      );
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(1.05, 0.3, n);
    }
    if (ambientLightRef.current) {
      ambientLightRef.current.color.lerpColors(DAY_AMBIENT, NIGHT_AMBIENT, n);
      ambientLightRef.current.intensity = THREE.MathUtils.lerp(
        isMobile ? 0.55 : 0.42,
        0.16,
        n
      );
    }
  });

  return (
    <>
      <color ref={bgColorRef} attach="background" args={["#e8ecef"]} />
      <fog ref={fogRef} attach="fog" args={["#e8ecef", 24, 96]} />

      {/* Bright daylight lighting transitioning smoothly into deep night blue */}
      <ambientLight ref={ambientLightRef} intensity={isMobile ? 0.55 : 0.42} />
      <hemisphereLight
        ref={hemiLightRef}
        args={["#ffffff", "#cbd5e1", 1.05]}
      />

      {/* Primary directional sunlight (shadow map disabled on mobile < 768px) */}
      <directionalLight
        ref={keyLightRef}
        position={[18, 28, 16]}
        intensity={2.5}
        color="#fffcf5"
        castShadow={!isMobile}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={130}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={24}
        shadow-camera-bottom={-16}
        shadow-bias={-0.0003}
        shadow-normalBias={0.03}
      />

      {/* Secondary architectural fill light along the tower site */}
      <directionalLight
        ref={fillLightRef}
        position={[-16, 18, -54]}
        intensity={0.75}
        color="#e2e8f0"
      />

      {/* Act 1 & 2: Orange Tower Crane + "I" Cube + Hollow Dark Truck Tunnel */}
      <HeroCraneStage />

      {/* Act 2: Straight 3D Highway lined with stylized low-poly palms */}
      <PalmHighway />

      {/* Act 3: Empty Plot + Orange Crane + 15-Story Tower with warm night windows */}
      <TowerSiteScene />

      {/* Act 4: Sliding Orange-Rimmed Drawer Apartment with interactive Html tags */}
      <DrawerFloorPlan />

      {/* Master 6-Act continuous 3D camera rail */}
      <CameraRig />
    </>
  );
}
