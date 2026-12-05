"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useScrollProgress } from "@/components/ui/ScrollProvider";
import {
  getCubeDropProgress,
  getTruckDoorProgress,
  rangeProgress,
  smoothstep,
  WORLD_Z,
} from "@/lib/acts";
import { CamionModel, GruaModel, MaquinariaModel } from "./Models";

const CUBE_TOP_Y = 4.3;
const CUBE_LANDED_Y = 3.56;
// Concrete staging pad strip top is y = 0.0155
const PAD_SURFACE_Y = 0.016;
// Pulley anchor just inside grua.glb's built-in hook block (y ≈ 4.92..5.05 at scale 0.70)
const TROLLEY_Y = 5.05;

// Interior tunnel guide ribs aligned along camion.glb's cargo bay (local Z: +3.6 -> -1.4)
const TUNNEL_RIBS_Z = [3.4, 2.0, 0.6, -0.8];

export function HeroCraneStage() {
  const { progressRef } = useScrollProgress();

  const cubeGroupRef = useRef<THREE.Group | null>(null);
  const cableMeshRef = useRef<THREE.Mesh | null>(null);
  const hookRef = useRef<THREE.Mesh | null>(null);
  const cranePivotRef = useRef<THREE.Group | null>(null);
  const truckShellRef = useRef<THREE.Group | null>(null);
  const leftDoorRef = useRef<THREE.Group | null>(null);
  const rightDoorRef = useRef<THREE.Group | null>(null);
  const tunnelInteriorRef = useRef<THREE.Group | null>(null);

  const smoothedDropRef = useRef<number>(0);
  const smoothedDoorsRef = useRef<number>(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const p = progressRef.current;

    // 1. Lower the "I" Cube from the NIVEL headline onto the truck roof (0% -> 18%)
    const targetDrop = getCubeDropProgress(p);
    smoothedDropRef.current = THREE.MathUtils.damp(
      smoothedDropRef.current,
      targetDrop,
      6.0,
      dt
    );
    const drop = smoothedDropRef.current;

    const cubeY = THREE.MathUtils.lerp(CUBE_TOP_Y, CUBE_LANDED_Y, drop);
    const subtleSway =
      Math.sin(state.clock.elapsedTime * 1.4) * 0.03 * (1 - drop);

    if (cubeGroupRef.current) {
      cubeGroupRef.current.position.set(0, cubeY, WORLD_Z.TRUCK_CENTER);
      cubeGroupRef.current.rotation.z = subtleSway;
      cubeGroupRef.current.rotation.y = (1 - drop) * 0.12;
    }

    // Dynamic steel cable connects the crane pulley to the "I" cube while lowering
    const cubeTopSurfaceY = cubeY + 0.62;
    const cableLen = Math.max(0.08, TROLLEY_Y - cubeTopSurfaceY);

    if (cableMeshRef.current) {
      cableMeshRef.current.position.set(
        0,
        cubeTopSurfaceY + cableLen / 2,
        WORLD_Z.TRUCK_CENTER
      );
      cableMeshRef.current.scale.set(1, cableLen, 1);
    }
    if (hookRef.current) {
      hookRef.current.position.set(0, cubeTopSurfaceY + 0.06, WORLD_Z.TRUCK_CENTER);
    }

    // Subtle tower crane micro-response while lowering
    if (cranePivotRef.current) {
      cranePivotRef.current.rotation.y = -Math.PI / 2 - 0.025 + drop * 0.025;
    }

    // 2. Swing rear truck double doors wide open outward as camera approaches (17.5% -> 22.8%)
    const targetDoors = getTruckDoorProgress(p);
    smoothedDoorsRef.current = THREE.MathUtils.damp(
      smoothedDoorsRef.current,
      targetDoors,
      5.5,
      dt
    );
    const doorOpen = smoothedDoorsRef.current;

    if (leftDoorRef.current) {
      leftDoorRef.current.rotation.y = -doorOpen * 2.15;
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.rotation.y = doorOpen * 2.15;
    }

    // Reveal dark illuminated interior ribs once rear doors start opening
    if (tunnelInteriorRef.current) {
      tunnelInteriorRef.current.visible = doorOpen > 0.04 && p < 0.285;
    }

    // Hide the solid GLB truck shell right at peak tunnel blackout (24.6% -> 28.5%)
    // so the camera exits smoothly onto the Palm Highway without clipping the front cab
    if (truckShellRef.current) {
      const passingFrontBulkhead =
        smoothstep(rangeProgress(p, 0.244, 0.252)) > 0.5 && p < 0.286;
      truckShellRef.current.visible = !passingFrontBulkhead;
    }
  });

  return (
    <group name="act-1-2-hero-crane-and-truck">
      {/* Bright architectural staging pad beneath Hero & truck */}
      <mesh position={[0, -0.06, -1.5]} receiveShadow>
        <boxGeometry args={[28, 0.12, 18]} />
        <meshStandardMaterial
          color="#dce2e7"
          roughness={0.85}
          metalness={0.04}
        />
      </mesh>

      {/* Orange architectural staging strip on the concrete pad */}
      <mesh position={[0, 0.008, WORLD_Z.TRUCK_CENTER]}>
        <boxGeometry args={[3.2, 0.015, 9.2]} />
        <meshStandardMaterial
          color="#cbd5e1"
          roughness={0.75}
          metalness={0.08}
        />
      </mesh>
      <mesh position={[-1.68, 0.012, WORLD_Z.TRUCK_CENTER]}>
        <boxGeometry args={[0.1, 0.018, 9.2]} />
        <meshStandardMaterial color="#ff3d00" roughness={0.5} />
      </mesh>
      <mesh position={[1.68, 0.012, WORLD_Z.TRUCK_CENTER]}>
        <boxGeometry args={[0.1, 0.018, 9.2]} />
        <meshStandardMaterial color="#ff3d00" roughness={0.5} />
      </mesh>

      {/* TOWER CRANE GLB MODEL ON THE LEFT (jib aligned directly over x = 0) */}
      <group
        ref={cranePivotRef}
        position={[-6.37, 0, WORLD_Z.TRUCK_CENTER]}
        rotation={[0, -Math.PI / 2, 0]}
      >
        <GruaModel scale={0.7} name="hero-grua-glb" />
      </group>

      {/* HEAVY CONSTRUCTION MACHINERY GLB PARKED ON RIGHT STAGING BAY */}
      <MaquinariaModel
        position={[5.2, 0, -3.4]}
        rotation={[0, -0.55, 0]}
        scale={0.82}
        name="hero-maquinaria-glb"
      />

      {/* DYNAMIC STEEL CABLE & HOOK */}
      <mesh ref={cableMeshRef} position={[0, 4.95, WORLD_Z.TRUCK_CENTER]}>
        <cylinderGeometry args={[0.022, 0.022, 1, 8]} />
        <meshStandardMaterial
          color="#111827"
          roughness={0.35}
          metalness={0.8}
        />
      </mesh>
      <mesh
        ref={hookRef}
        position={[0, CUBE_TOP_Y + 0.68, WORLD_Z.TRUCK_CENTER]}
        castShadow
      >
        <boxGeometry args={[0.24, 0.2, 0.18]} />
        <meshStandardMaterial
          color="#ff3d00"
          roughness={0.4}
          metalness={0.35}
        />
      </mesh>

      {/* 3D "I" CUBE WITH ORANGE STEEL I-BEAM PROFILE */}
      <group
        ref={cubeGroupRef}
        name="hero-i-beam-cube"
        position={[0, CUBE_TOP_Y, WORLD_Z.TRUCK_CENTER]}
      >
        {/* Main dark charcoal structural cube */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.18, 1.18, 1.18]} />
          <meshStandardMaterial
            color="#111827"
            roughness={0.5}
            metalness={0.28}
          />
        </mesh>

        {/* Top steel lifting ring */}
        <mesh position={[0, 0.64, 0]}>
          <boxGeometry args={[0.26, 0.12, 0.14]} />
          <meshStandardMaterial
            color="#64748b"
            roughness={0.35}
            metalness={0.8}
          />
        </mesh>

        {/* Sculpted ORANGE I-BEAM PROFILE ("I") embedded on front (+Z) and back (-Z) */}
        {[0.58, -0.58].map((zFace, idx) => (
          <group key={`ibeam-face-${idx}`} position={[0, 0, zFace]}>
            {/* Top flange */}
            <mesh position={[0, 0.34, 0]}>
              <boxGeometry args={[0.68, 0.15, 0.08]} />
              <meshStandardMaterial
                color="#ff3d00"
                roughness={0.35}
                metalness={0.22}
              />
            </mesh>
            {/* Bottom flange */}
            <mesh position={[0, -0.34, 0]}>
              <boxGeometry args={[0.68, 0.15, 0.08]} />
              <meshStandardMaterial
                color="#ff3d00"
                roughness={0.35}
                metalness={0.22}
              />
            </mesh>
            {/* Vertical central web */}
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[0.2, 0.72, 0.08]} />
              <meshStandardMaterial
                color="#ff3d00"
                roughness={0.35}
                metalness={0.22}
              />
            </mesh>
          </group>
        ))}

        {/* Side orange accent stripes */}
        {[-0.59, 0.59].map((xFace, idx) => (
          <mesh key={`ibeam-side-${idx}`} position={[xFace, 0, 0]}>
            <boxGeometry args={[0.04, 0.18, 0.86]} />
            <meshStandardMaterial color="#ff3d00" roughness={0.4} />
          </mesh>
        ))}
      </group>

      {/* REAL 3D TRUCK GLB MODEL + ANIMATED REAR DOORS & DARK INTERIOR TUNNEL */}
      <group
        name="hero-truck-glb-container"
        position={[0, PAD_SURFACE_Y, WORLD_Z.TRUCK_CENTER]}
      >
        {/* Solid GLB truck body (briefly cleared during peak tunnel blackout so exit is clip-free) */}
        <group ref={truckShellRef}>
          <CamionModel scale={1} name="hero-camion-glb" />
        </group>

        {/* Rear portal doorway frame mounted flush on camion.glb's rear face (z = +4.02) */}
        <group position={[0, 1.933, 4.02]}>
          {/* Dark charcoal doorway surround */}
          <mesh position={[-1.02, 0, 0]}>
            <boxGeometry args={[0.09, 2.08, 0.08]} />
            <meshStandardMaterial color="#111827" roughness={0.5} metalness={0.35} />
          </mesh>
          <mesh position={[1.02, 0, 0]}>
            <boxGeometry args={[0.09, 2.08, 0.08]} />
            <meshStandardMaterial color="#111827" roughness={0.5} metalness={0.35} />
          </mesh>
          <mesh position={[0, 1.02, 0]}>
            <boxGeometry args={[2.13, 0.09, 0.08]} />
            <meshStandardMaterial color="#ff3d00" roughness={0.42} metalness={0.25} />
          </mesh>
          <mesh position={[0, -1.02, 0]}>
            <boxGeometry args={[2.13, 0.08, 0.08]} />
            <meshStandardMaterial color="#111827" roughness={0.5} metalness={0.35} />
          </mesh>
        </group>

        {/* ANIMATED REAR DOUBLE DOORS (swing outward as camera approaches in Act 2) */}
        <group ref={leftDoorRef} position={[-1.02, 1.933, 4.06]}>
          <mesh position={[0.505, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.0, 2.0, 0.065]} />
            <meshStandardMaterial color="#1f2937" roughness={0.5} metalness={0.3} />
          </mesh>
          {/* Construction orange vertical locking bar */}
          <mesh position={[0.88, 0, 0.045]}>
            <boxGeometry args={[0.06, 1.66, 0.04]} />
            <meshStandardMaterial color="#ff3d00" roughness={0.38} metalness={0.25} />
          </mesh>
          {/* Steel hinge knuckles */}
          <mesh position={[0.05, 0.65, 0.04]}>
            <boxGeometry args={[0.1, 0.08, 0.04]} />
            <meshStandardMaterial color="#111827" roughness={0.4} metalness={0.6} />
          </mesh>
          <mesh position={[0.05, -0.65, 0.04]}>
            <boxGeometry args={[0.1, 0.08, 0.04]} />
            <meshStandardMaterial color="#111827" roughness={0.4} metalness={0.6} />
          </mesh>
        </group>

        <group ref={rightDoorRef} position={[1.02, 1.933, 4.06]}>
          <mesh position={[-0.505, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.0, 2.0, 0.065]} />
            <meshStandardMaterial color="#1f2937" roughness={0.5} metalness={0.3} />
          </mesh>
          {/* Construction orange vertical locking bar */}
          <mesh position={[-0.88, 0, 0.045]}>
            <boxGeometry args={[0.06, 1.66, 0.04]} />
            <meshStandardMaterial color="#ff3d00" roughness={0.38} metalness={0.25} />
          </mesh>
          {/* Steel hinge knuckles */}
          <mesh position={[-0.05, 0.65, 0.04]}>
            <boxGeometry args={[0.1, 0.08, 0.04]} />
            <meshStandardMaterial color="#111827" roughness={0.4} metalness={0.6} />
          </mesh>
          <mesh position={[-0.05, -0.65, 0.04]}>
            <boxGeometry args={[0.1, 0.08, 0.04]} />
            <meshStandardMaterial color="#111827" roughness={0.4} metalness={0.6} />
          </mesh>
        </group>

        {/* DARK INTERIOR TUNNEL RIBS + GLOWING ORANGE CEILING STRIPS (revealed when doors open) */}
        <group ref={tunnelInteriorRef} visible={false}>
          {/* Dark interior recessed backing right behind rear opening */}
          <mesh position={[0, 1.933, 4.006]}>
            <planeGeometry args={[1.98, 1.96]} />
            <meshBasicMaterial
              color="#0b1120"
              transparent
              opacity={0.95}
              depthWrite={false}
            />
          </mesh>

          {TUNNEL_RIBS_Z.map((rz, idx) => (
            <group key={`cargo-tunnel-rib-${idx}`} position={[0, 1.933, rz]}>
              <mesh position={[-0.94, 0, 0]}>
                <boxGeometry args={[0.07, 1.9, 0.1]} />
                <meshStandardMaterial color="#0f172a" roughness={0.7} />
              </mesh>
              <mesh position={[0.94, 0, 0]}>
                <boxGeometry args={[0.07, 1.9, 0.1]} />
                <meshStandardMaterial color="#0f172a" roughness={0.7} />
              </mesh>
              <mesh position={[0, 0.92, 0]}>
                <boxGeometry args={[1.94, 0.07, 0.1]} />
                <meshStandardMaterial color="#0f172a" roughness={0.7} />
              </mesh>
              <mesh position={[0, 0.87, 0]}>
                <boxGeometry args={[0.95, 0.03, 0.05]} />
                <meshStandardMaterial
                  color="#ff3d00"
                  emissive="#ff3d00"
                  emissiveIntensity={1.6}
                />
              </mesh>
              <mesh position={[-0.78, -0.92, 0]}>
                <boxGeometry args={[0.04, 0.02, 1.25]} />
                <meshStandardMaterial
                  color="#ff3d00"
                  emissive="#ff3d00"
                  emissiveIntensity={0.85}
                />
              </mesh>
              <mesh position={[0.78, -0.92, 0]}>
                <boxGeometry args={[0.04, 0.02, 1.25]} />
                <meshStandardMaterial
                  color="#ff3d00"
                  emissive="#ff3d00"
                  emissiveIntensity={0.85}
                />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}
