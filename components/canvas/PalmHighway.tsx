"use client";

import { WORLD_Z } from "@/lib/acts";
import { PalmeraModel } from "./Models";

const HIGHWAY_LENGTH = Math.abs(WORLD_Z.HIGHWAY_END - WORLD_Z.HIGHWAY_START);
const HIGHWAY_CENTER_Z = (WORLD_Z.HIGHWAY_START + WORLD_Z.HIGHWAY_END) / 2;

const LANE_DASHES_Z = Array.from({ length: 13 }, (_, i) => -11.5 - i * 3.5);
// End palms well before the tower site turn-out (z = -56.5) so the camera never clips any frond
const PALM_Z_POSITIONS = Array.from({ length: 8 }, (_, i) => -12.5 - i * 5.0);

export function PalmHighway() {
  return (
    <group name="act-2-palm-highway">
      {/* Ground plane flanking the highway */}
      <mesh position={[0, -0.08, HIGHWAY_CENTER_Z]} receiveShadow>
        <boxGeometry args={[36, 0.14, HIGHWAY_LENGTH + 14]} />
        <meshStandardMaterial color="#dde3e8" roughness={0.9} />
      </mesh>

      {/* Straight 3D dark slate asphalt highway */}
      <mesh position={[0, 0.01, HIGHWAY_CENTER_Z]} receiveShadow>
        <boxGeometry args={[7.2, 0.05, HIGHWAY_LENGTH + 6]} />
        <meshStandardMaterial
          color="#1f2937"
          roughness={0.82}
          metalness={0.08}
        />
      </mesh>

      {/* Raised concrete curbs */}
      <mesh position={[-3.82, 0.08, HIGHWAY_CENTER_Z]} receiveShadow>
        <boxGeometry args={[0.45, 0.16, HIGHWAY_LENGTH + 6]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>
      <mesh position={[3.82, 0.08, HIGHWAY_CENTER_Z]} receiveShadow>
        <boxGeometry args={[0.45, 0.16, HIGHWAY_LENGTH + 6]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>

      {/* Crisp center highway dashed markings */}
      {LANE_DASHES_Z.map((dz, idx) => (
        <mesh key={`dash-${idx}`} position={[0, 0.042, dz]}>
          <boxGeometry args={[0.16, 0.01, 1.65]} />
          <meshStandardMaterial
            color={idx % 3 === 0 ? "#ff3d00" : "#f8fafc"}
            roughness={0.5}
          />
        </mesh>
      ))}

      {/* 3D GLB palm trees spaced comfortably outside the road corridor */}
      {PALM_Z_POSITIONS.map((pz, idx) => (
        <group key={`palm-pair-${idx}`}>
          <PalmeraModel
            position={[-7.6, 0, pz]}
            rotation={[0, idx * 1.23 + 0.4, 0]}
            scale={0.9 + (idx % 3) * 0.08}
            name={`highway-palmera-left-${idx}`}
          />
          <PalmeraModel
            position={[7.6, 0, pz - 1.6]}
            rotation={[0, idx * 1.47 + 2.1, 0]}
            scale={0.92 + ((idx + 1) % 3) * 0.07}
            name={`highway-palmera-right-${idx}`}
          />

          {/* Minimalist orange road reflector bollard */}
          <mesh position={[-4.2, 0.32, pz]} castShadow>
            <boxGeometry args={[0.12, 0.56, 0.12]} />
            <meshStandardMaterial color="#111827" roughness={0.6} />
          </mesh>
          <mesh position={[-4.2, 0.54, pz]}>
            <boxGeometry args={[0.14, 0.12, 0.14]} />
            <meshStandardMaterial color="#ff3d00" roughness={0.4} />
          </mesh>
          <mesh position={[4.2, 0.32, pz - 1.8]} castShadow>
            <boxGeometry args={[0.12, 0.56, 0.12]} />
            <meshStandardMaterial color="#111827" roughness={0.6} />
          </mesh>
          <mesh position={[4.2, 0.54, pz - 1.8]}>
            <boxGeometry args={[0.14, 0.12, 0.14]} />
            <meshStandardMaterial color="#ff3d00" roughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
