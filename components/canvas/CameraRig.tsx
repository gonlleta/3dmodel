"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useScrollProgress } from "@/components/ui/ScrollProvider";
import { WORLD_Z } from "@/lib/acts";

interface CameraKeyframe {
  progress: number;
  position: [number, number, number];
  lookAt: [number, number, number];
}

/**
 * Continuous 3D camera rail across all 6 acts:
 * 0.00–0.18: Act 1 Hero + Orange Crane lowering the "I" Cube onto the dark truck
 * 0.18–0.35: Act 2 Rear doors swing open -> fly through dark truck tunnel -> sunlit palm highway
 * 0.35–0.62: Act 3 Empty plot -> 15-story tower builds (001->640) -> Day-to-Night transition
 * 0.62–0.80: Act 4 Zoom to Planta 10 sliding out as an orange-rimmed drawer -> zenithal/isometric view
 * 0.80–1.00: Act 5–6 Diagonal orange wipe into light editorial closing
 */
const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  // Act 1: Hero + Crane lowering "I" cube
  { progress: 0.0, position: [0.0, 4.1, 10.6], lookAt: [0.0, 3.55, WORLD_Z.TRUCK_CENTER] },
  { progress: 0.14, position: [1.3, 3.2, 8.6], lookAt: [0.0, 2.75, WORLD_Z.TRUCK_CENTER] },
  // Act 2: Rotate behind rear doors -> fly through dark interior tunnel -> palm highway
  { progress: 0.19, position: [0.0, 1.85, 5.1], lookAt: [0.0, 1.82, -2.5] },
  { progress: 0.24, position: [0.0, 1.82, 1.3], lookAt: [0.0, 1.82, -14.0] },
  { progress: 0.29, position: [0.0, 2.05, -10.5], lookAt: [0.0, 1.9, -40.0] },
  { progress: 0.35, position: [0.0, 2.9, -47.0], lookAt: [0.0, 2.4, WORLD_Z.TOWER_SITE] },
  // Act 3: 15-story tower builds (001 -> 640) + Day-to-Night transition
  { progress: 0.42, position: [9.4, 4.5, -56.5], lookAt: [0.0, 2.4, WORLD_Z.TOWER_SITE] },
  { progress: 0.55, position: [12.0, 6.8, -56.0], lookAt: [0.0, 4.1, WORLD_Z.TOWER_SITE] },
  { progress: 0.615, position: [11.4, 6.5, -55.4], lookAt: [0.2, 4.3, WORLD_Z.TOWER_SITE] },
  // Act 4: Zoom + zenithal/isometric framing over the pulled-out orange drawer apartment
  { progress: 0.68, position: [8.4, 10.6, -61.8], lookAt: [4.85, 4.45, WORLD_Z.TOWER_SITE] },
  { progress: 0.78, position: [7.4, 11.4, -62.5], lookAt: [4.85, 4.45, WORLD_Z.TOWER_SITE] },
  // Act 5–6: Sweep wide under the orange wipe into editorial closing
  { progress: 0.86, position: [14.2, 7.6, -52.0], lookAt: [0.0, 3.8, WORLD_Z.TOWER_SITE] },
  { progress: 1.0, position: [15.0, 7.8, -50.0], lookAt: [0.0, 3.8, WORLD_Z.TOWER_SITE] },
];

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

function sampleCamera(progress: number): {
  pos: [number, number, number];
  look: [number, number, number];
} {
  const clamped = THREE.MathUtils.clamp(progress, 0, 1);

  for (let i = 0; i < CAMERA_KEYFRAMES.length - 1; i++) {
    const a = CAMERA_KEYFRAMES[i];
    const b = CAMERA_KEYFRAMES[i + 1];

    if (clamped >= a.progress && clamped <= b.progress) {
      const span = b.progress - a.progress;
      const localT = span > 0 ? (clamped - a.progress) / span : 0;
      const eased = smoothstep(localT);

      return {
        pos: [
          THREE.MathUtils.lerp(a.position[0], b.position[0], eased),
          THREE.MathUtils.lerp(a.position[1], b.position[1], eased),
          THREE.MathUtils.lerp(a.position[2], b.position[2], eased),
        ],
        look: [
          THREE.MathUtils.lerp(a.lookAt[0], b.lookAt[0], eased),
          THREE.MathUtils.lerp(a.lookAt[1], b.lookAt[1], eased),
          THREE.MathUtils.lerp(a.lookAt[2], b.lookAt[2], eased),
        ],
      };
    }
  }

  const last = CAMERA_KEYFRAMES[CAMERA_KEYFRAMES.length - 1];
  return { pos: last.position, look: last.lookAt };
}

export function CameraRig() {
  const { progressRef } = useScrollProgress();

  const currentLookAt = useRef(new THREE.Vector3(0, 3.55, WORLD_Z.TRUCK_CENTER));

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const p = progressRef.current;
    const { pos, look } = sampleCamera(p);

    // Disable pointer parallax inside the narrow truck tunnel; attenuate during Act 4 drawer inspection
    const inTunnel = p >= 0.18 && p <= 0.31;
    const inDrawer = p >= 0.63 && p <= 0.8;
    const parallaxAmt = inTunnel ? 0 : inDrawer ? 0.18 : 0.45;

    const targetX = pos[0] + state.pointer.x * parallaxAmt;
    const targetY = Math.max(1.2, pos[1] + state.pointer.y * (parallaxAmt * 0.55));
    const targetZ = pos[2];

    const damping = inTunnel ? 6.5 : 4.8;

    state.camera.position.set(
      THREE.MathUtils.damp(state.camera.position.x, targetX, damping, dt),
      THREE.MathUtils.damp(state.camera.position.y, targetY, damping, dt),
      THREE.MathUtils.damp(state.camera.position.z, targetZ, damping, dt)
    );

    currentLookAt.current.set(
      THREE.MathUtils.damp(currentLookAt.current.x, look[0], damping + 0.6, dt),
      THREE.MathUtils.damp(currentLookAt.current.y, look[1], damping + 0.6, dt),
      THREE.MathUtils.damp(currentLookAt.current.z, look[2], damping + 0.6, dt)
    );

    state.camera.lookAt(currentLookAt.current);
  });

  return null;
}
