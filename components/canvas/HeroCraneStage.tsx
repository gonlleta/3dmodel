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

const CRANE_MAST_TIERS = Array.from({ length: 11 }, (_, i) => i);
const TUNNEL_RIBS_Z = [-3.6, -2.6, -1.6, -0.6, 0.4];
const WHEEL_Z = [-3.4, -2.3, 0.4, -5.2];

const CUBE_TOP_Y = 4.55;
const CUBE_LANDED_Y = 3.56;
const TROLLEY_Y = 8.42;

export function HeroCraneStage() {
  const { progressRef } = useScrollProgress();

  const cubeGroupRef = useRef<THREE.Group | null>(null);
  const cableMeshRef = useRef<THREE.Mesh | null>(null);
  const hookRef = useRef<THREE.Mesh | null>(null);
  const craneHeadRef = useRef<THREE.Group | null>(null);
  const leftDoorRef = useRef<THREE.Group | null>(null);
  const rightDoorRef = useRef<THREE.Group | null>(null);
  const frontCabRef = useRef<THREE.Group | null>(null);

  const smoothedDropRef = useRef<number>(0);
  const smoothedDoorsRef = useRef<number>(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const p = progressRef.current;

    // 1. Lower the "I" Cube from the NIVEL headline onto the truck roof cradle (0% -> 18%)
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
      Math.sin(state.clock.elapsedTime * 1.4) * 0.035 * (1 - drop);

    if (cubeGroupRef.current) {
      cubeGroupRef.current.position.set(0, cubeY, WORLD_Z.TRUCK_CENTER);
      cubeGroupRef.current.rotation.z = subtleSway;
      cubeGroupRef.current.rotation.y = (1 - drop) * 0.14;
    }

    // Dynamic cable length between trolley and cube top ring
    const cubeTopSurfaceY = cubeY + 0.62;
    const cableLen = Math.max(0.2, TROLLEY_Y - cubeTopSurfaceY);
    if (cableMeshRef.current) {
      cableMeshRef.current.position.set(
        0,
        cubeTopSurfaceY + cableLen / 2,
        WORLD_Z.TRUCK_CENTER
      );
      cableMeshRef.current.scale.set(1, cableLen, 1);
    }
    if (hookRef.current) {
      hookRef.current.position.set(0, cubeTopSurfaceY + 0.08, WORLD_Z.TRUCK_CENTER);
    }

    // Subtle crane head micro-response while lowering
    if (craneHeadRef.current) {
      craneHeadRef.current.rotation.y = -0.06 + drop * 0.06;
    }

    // 2. Swing rear truck doors wide open during Act 2 (18% -> 24%)
    const targetDoors = getTruckDoorProgress(p);
    smoothedDoorsRef.current = THREE.MathUtils.damp(
      smoothedDoorsRef.current,
      targetDoors,
      5.5,
      dt
    );
    const doorOpen = smoothedDoorsRef.current;

    if (leftDoorRef.current) {
      leftDoorRef.current.rotation.y = -doorOpen * 2.08;
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.rotation.y = doorOpen * 2.08;
    }

    // Smoothly part/retract the front tractor cab out of the camera exit portal
    // right as the camera emerges from the dark tunnel onto the palm highway (25% -> 29%)
    if (frontCabRef.current) {
      const exitClear = smoothstep(rangeProgress(p, 0.245, 0.29));
      frontCabRef.current.visible = exitClear < 0.98;
      frontCabRef.current.position.y = -exitClear * 2.8;
    }
  });

  return (
    <group name="act-1-2-hero-crane-and-truck">
      {/* Bright architectural staging pad beneath Hero & truck */}
      <mesh
        position={[0, -0.06, -1.5]}
        receiveShadow
      >
        <boxGeometry args={[28, 0.12, 18]} />
        <meshStandardMaterial
          color="#dce2e7"
          roughness={0.85}
          metalness={0.04}
        />
      </mesh>

      {/* Orange architectural staging strip on the concrete pad */}
      <mesh position={[0, 0.008, WORLD_Z.TRUCK_CENTER]}>
        <boxGeometry args={[3.4, 0.015, 7.6]} />
        <meshStandardMaterial
          color="#cbd5e1"
          roughness={0.75}
          metalness={0.08}
        />
      </mesh>
      <mesh position={[-1.78, 0.012, WORLD_Z.TRUCK_CENTER]}>
        <boxGeometry args={[0.1, 0.018, 7.6]} />
        <meshStandardMaterial color="#ff3d00" roughness={0.5} />
      </mesh>
      <mesh position={[1.78, 0.012, WORLD_Z.TRUCK_CENTER]}>
        <boxGeometry args={[0.1, 0.018, 7.6]} />
        <meshStandardMaterial color="#ff3d00" roughness={0.5} />
      </mesh>

      {/* ORANGE TOWER CRANE ON THE LEFT */}
      <group position={[-4.9, 0, WORLD_Z.TRUCK_CENTER]}>
        {/* Heavy concrete anchor base */}
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.44, 1.65]} />
          <meshStandardMaterial color="#1f2937" roughness={0.78} />
        </mesh>

        {/* Four vertical orange steel mast chords */}
        {[
          [-0.3, -0.3],
          [0.3, -0.3],
          [-0.3, 0.3],
          [0.3, 0.3],
        ].map(([cx, cz], idx) => (
          <mesh
            key={`hero-crane-chord-${idx}`}
            position={[cx, 4.4, cz]}
            castShadow
          >
            <boxGeometry args={[0.09, 8.2, 0.09]} />
            <meshStandardMaterial
              color="#ff3d00"
              roughness={0.42}
              metalness={0.28}
            />
          </mesh>
        ))}

        {/* Horizontal lattice mast rings */}
        {CRANE_MAST_TIERS.map((tier) => {
          const y = 0.72 + tier * 0.72;
          return (
            <group key={`hero-crane-tier-${tier}`} position={[0, y, 0]}>
              <mesh position={[0, 0, 0.3]}>
                <boxGeometry args={[0.64, 0.055, 0.055]} />
                <meshStandardMaterial color="#ff3d00" roughness={0.44} metalness={0.25} />
              </mesh>
              <mesh position={[0, 0, -0.3]}>
                <boxGeometry args={[0.64, 0.055, 0.055]} />
                <meshStandardMaterial color="#ff3d00" roughness={0.44} metalness={0.25} />
              </mesh>
              <mesh position={[0.3, 0, 0]}>
                <boxGeometry args={[0.055, 0.055, 0.64]} />
                <meshStandardMaterial color="#ff3d00" roughness={0.44} metalness={0.25} />
              </mesh>
              <mesh position={[-0.3, 0, 0]}>
                <boxGeometry args={[0.055, 0.055, 0.64]} />
                <meshStandardMaterial color="#ff3d00" roughness={0.44} metalness={0.25} />
              </mesh>
            </group>
          );
        })}

        {/* Upper crane head & jib spanning directly over x = 0 */}
        <group ref={craneHeadRef} position={[0, 8.65, 0]}>
          {/* Dark operator cab */}
          <mesh position={[0.52, -0.1, 0.42]} castShadow>
            <boxGeometry args={[0.62, 0.58, 0.52]} />
            <meshStandardMaterial color="#111827" roughness={0.45} metalness={0.35} />
          </mesh>
          <mesh position={[0.84, -0.05, 0.42]}>
            <boxGeometry args={[0.04, 0.34, 0.4]} />
            <meshStandardMaterial color="#93c5fd" roughness={0.18} metalness={0.5} />
          </mesh>

          {/* Orange apex A-frame */}
          <mesh position={[0, 0.78, 0]} castShadow>
            <coneGeometry args={[0.42, 1.35, 4]} />
            <meshStandardMaterial color="#ff3d00" roughness={0.4} metalness={0.3} />
          </mesh>

          {/* Main forward horizontal orange jib reaching past x = +2.5 */}
          <mesh position={[3.6, 0.08, 0]} castShadow>
            <boxGeometry args={[7.8, 0.34, 0.42]} />
            <meshStandardMaterial color="#ff3d00" roughness={0.42} metalness={0.28} />
          </mesh>

          {/* Rear counter-jib + dark charcoal concrete counterweights */}
          <mesh position={[-1.4, 0.08, 0]} castShadow>
            <boxGeometry args={[2.4, 0.28, 0.42]} />
            <meshStandardMaterial color="#ff3d00" roughness={0.44} metalness={0.26} />
          </mesh>
          <mesh position={[-2.25, 0.24, 0]} castShadow>
            <boxGeometry args={[0.82, 0.56, 0.72]} />
            <meshStandardMaterial color="#111827" roughness={0.78} metalness={0.15} />
          </mesh>

          {/* Support tie cables */}
          <mesh position={[2.8, 0.76, 0]} rotation={[0, 0, -0.22]}>
            <boxGeometry args={[5.9, 0.035, 0.035]} />
            <meshStandardMaterial color="#111827" roughness={0.4} metalness={0.75} />
          </mesh>
          <mesh position={[-1.12, 0.76, 0]} rotation={[0, 0, 0.48]}>
            <boxGeometry args={[2.55, 0.035, 0.035]} />
            <meshStandardMaterial color="#111827" roughness={0.4} metalness={0.75} />
          </mesh>

          {/* Trolley block centered directly above x = 0 (local x = +4.9) */}
          <mesh position={[4.9, -0.18, 0]} castShadow>
            <boxGeometry args={[0.56, 0.22, 0.5]} />
            <meshStandardMaterial color="#111827" roughness={0.4} metalness={0.55} />
          </mesh>
        </group>
      </group>

      {/* DYNAMIC STEEL CABLE & HOOK */}
      <mesh ref={cableMeshRef} position={[0, 6.6, WORLD_Z.TRUCK_CENTER]}>
        <cylinderGeometry args={[0.022, 0.022, 1, 8]} />
        <meshStandardMaterial color="#111827" roughness={0.35} metalness={0.8} />
      </mesh>
      <mesh ref={hookRef} position={[0, CUBE_TOP_Y + 0.7, WORLD_Z.TRUCK_CENTER]} castShadow>
        <boxGeometry args={[0.26, 0.22, 0.2]} />
        <meshStandardMaterial color="#ff3d00" roughness={0.4} metalness={0.35} />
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
          <meshStandardMaterial color="#64748b" roughness={0.35} metalness={0.8} />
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

      {/* DARK CHARCOAL 3D TRUCK WITH ORANGE ACCENTS + HOLLOW TUNNEL */}
      <group name="hero-tunnel-truck" position={[0, 0, WORLD_Z.TRUCK_CENTER]}>
        {/* Trailer chassis deck / tunnel floor */}
        <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.86, 0.18, 5.8]} />
          <meshStandardMaterial color="#111827" roughness={0.62} metalness={0.3} />
        </mesh>

        {/* Orange recessed safety rail lines inside tunnel floor */}
        <mesh position={[-1.08, 0.66, 0]}>
          <boxGeometry args={[0.06, 0.02, 5.4]} />
          <meshStandardMaterial
            color="#ff3d00"
            emissive="#ff3d00"
            emissiveIntensity={0.65}
            roughness={0.35}
          />
        </mesh>
        <mesh position={[1.08, 0.66, 0]}>
          <boxGeometry args={[0.06, 0.02, 5.4]} />
          <meshStandardMaterial
            color="#ff3d00"
            emissive="#ff3d00"
            emissiveIntensity={0.65}
            roughness={0.35}
          />
        </mesh>

        {/* Left & right hollow trailer walls */}
        <mesh position={[-1.36, 1.82, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.14, 2.38, 5.76]} />
          <meshStandardMaterial color="#111827" roughness={0.52} metalness={0.28} />
        </mesh>
        <mesh position={[1.36, 1.82, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.14, 2.38, 5.76]} />
          <meshStandardMaterial color="#111827" roughness={0.52} metalness={0.28} />
        </mesh>

        {/* Exterior orange horizontal stripes along left & right trailer sides */}
        <mesh position={[-1.44, 1.15, 0]}>
          <boxGeometry args={[0.03, 0.22, 5.6]} />
          <meshStandardMaterial color="#ff3d00" roughness={0.4} metalness={0.2} />
        </mesh>
        <mesh position={[1.44, 1.15, 0]}>
          <boxGeometry args={[0.03, 0.22, 5.6]} />
          <meshStandardMaterial color="#ff3d00" roughness={0.4} metalness={0.2} />
        </mesh>

        {/* Trailer roof + reinforced orange cargo cradle for the "I" Cube */}
        <mesh position={[0, 2.98, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.86, 0.14, 5.8]} />
          <meshStandardMaterial color="#111827" roughness={0.52} metalness={0.3} />
        </mesh>
        {/* Orange cube landing cradle on roof */}
        <mesh position={[0, 3.07, 0]}>
          <boxGeometry args={[1.56, 0.06, 1.56]} />
          <meshStandardMaterial color="#ff3d00" roughness={0.42} metalness={0.25} />
        </mesh>

        {/* Dark industrial interior tunnel ribs + glowing orange ceiling strips */}
        {TUNNEL_RIBS_Z.map((rz, idx) => (
          <group key={`tunnel-rib-${idx}`} position={[0, 1.82, rz]}>
            <mesh position={[-1.25, 0, 0]}>
              <boxGeometry args={[0.08, 2.26, 0.12]} />
              <meshStandardMaterial color="#1f2937" roughness={0.65} />
            </mesh>
            <mesh position={[1.25, 0, 0]}>
              <boxGeometry args={[0.08, 2.26, 0.12]} />
              <meshStandardMaterial color="#1f2937" roughness={0.65} />
            </mesh>
            <mesh position={[0, 1.07, 0]}>
              <boxGeometry args={[2.45, 0.08, 0.12]} />
              <meshStandardMaterial color="#1f2937" roughness={0.65} />
            </mesh>
            <mesh position={[0, 1.02, 0]}>
              <boxGeometry args={[1.1, 0.03, 0.06]} />
              <meshStandardMaterial
                color="#ff3d00"
                emissive="#ff3d00"
                emissiveIntensity={1.2}
              />
            </mesh>
          </group>
        ))}

        {/* REAR HINGED DOUBLE DOORS (z = +2.88 local -> swing open in Act 2) */}
        <group ref={leftDoorRef} position={[-1.36, 1.82, 2.88]}>
          <mesh position={[0.68, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.34, 2.34, 0.1]} />
            <meshStandardMaterial color="#111827" roughness={0.48} metalness={0.3} />
          </mesh>
          {/* Orange vertical door lock bar */}
          <mesh position={[1.18, 0, 0.07]}>
            <boxGeometry args={[0.08, 1.95, 0.05]} />
            <meshStandardMaterial color="#ff3d00" roughness={0.4} />
          </mesh>
        </group>

        <group ref={rightDoorRef} position={[1.36, 1.82, 2.88]}>
          <mesh position={[-0.68, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.34, 2.34, 0.1]} />
            <meshStandardMaterial color="#111827" roughness={0.48} metalness={0.3} />
          </mesh>
          {/* Orange vertical door lock bar */}
          <mesh position={[-1.18, 0, 0.07]}>
            <boxGeometry args={[0.08, 1.95, 0.05]} />
            <meshStandardMaterial color="#ff3d00" roughness={0.4} />
          </mesh>
        </group>

        {/* Rear orange tail bumper */}
        <mesh position={[0, 0.44, 2.94]} castShadow>
          <boxGeometry args={[2.8, 0.2, 0.14]} />
          <meshStandardMaterial color="#ff3d00" roughness={0.45} />
        </mesh>

        {/* FRONT TRACTOR CAB (faces -Z, smoothly clears when camera exits tunnel) */}
        <group ref={frontCabRef} position={[0, 0, -4.15]}>
          <mesh position={[0, 1.48, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.56, 1.96, 2.05]} />
            <meshStandardMaterial color="#111827" roughness={0.46} metalness={0.32} />
          </mesh>
          {/* Windshield */}
          <mesh position={[0, 1.82, -1.04]}>
            <boxGeometry args={[2.2, 0.78, 0.06]} />
            <meshStandardMaterial color="#64748b" roughness={0.18} metalness={0.65} />
          </mesh>
          {/* Orange front bumper & grille accent */}
          <mesh position={[0, 0.74, -1.06]} castShadow>
            <boxGeometry args={[2.62, 0.34, 0.16]} />
            <meshStandardMaterial color="#ff3d00" roughness={0.42} />
          </mesh>
          <mesh position={[0, 1.24, -1.04]}>
            <boxGeometry args={[1.6, 0.14, 0.06]} />
            <meshStandardMaterial color="#ff3d00" roughness={0.4} />
          </mesh>
        </group>

        {/* Heavy low-poly wheels on left & right axles */}
        {WHEEL_Z.map((wz, idx) => (
          <group key={`truck-axle-${idx}`} position={[0, 0.42, wz]}>
            <mesh position={[-1.38, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.42, 0.42, 0.32, 16]} />
              <meshStandardMaterial color="#0f172a" roughness={0.85} />
            </mesh>
            <mesh position={[-1.55, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.2, 0.2, 0.04, 12]} />
              <meshStandardMaterial color="#ff3d00" roughness={0.4} />
            </mesh>
            <mesh position={[1.38, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.42, 0.42, 0.32, 16]} />
              <meshStandardMaterial color="#0f172a" roughness={0.85} />
            </mesh>
            <mesh position={[1.55, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.2, 0.2, 0.04, 12]} />
              <meshStandardMaterial color="#ff3d00" roughness={0.4} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
