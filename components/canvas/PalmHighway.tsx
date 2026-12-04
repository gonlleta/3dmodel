"use client";

import { WORLD_Z } from "@/lib/acts";

const HIGHWAY_LENGTH = Math.abs(WORLD_Z.HIGHWAY_END - WORLD_Z.HIGHWAY_START);
const HIGHWAY_CENTER_Z = (WORLD_Z.HIGHWAY_START + WORLD_Z.HIGHWAY_END) / 2;

const LANE_DASHES_Z = Array.from({ length: 13 }, (_, i) => -11.5 - i * 3.5);
const PALM_Z_POSITIONS = Array.from({ length: 9 }, (_, i) => -12.5 - i * 5.2);

const FROND_ANGLES = [0, 1.05, 2.1, 3.15, 4.2, 5.25];

function StylizedPalm({
  position,
  tiltSign,
  scale = 1,
}: {
  position: [number, number, number];
  tiltSign: number;
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      {/* Low-poly curved 3-segment palm trunk */}
      <mesh position={[0, 0.9, 0]} rotation={[0, 0, tiltSign * 0.06]} castShadow>
        <cylinderGeometry args={[0.16, 0.22, 1.85, 7]} />
        <meshStandardMaterial color="#8c6d53" roughness={0.88} />
      </mesh>
      <mesh
        position={[-tiltSign * 0.12, 2.65, 0]}
        rotation={[0, 0, tiltSign * 0.11]}
        castShadow
      >
        <cylinderGeometry args={[0.13, 0.16, 1.8, 7]} />
        <meshStandardMaterial color="#7d5f47" roughness={0.88} />
      </mesh>
      <mesh
        position={[-tiltSign * 0.34, 4.3, 0]}
        rotation={[0, 0, tiltSign * 0.14]}
        castShadow
      >
        <cylinderGeometry args={[0.1, 0.13, 1.65, 7]} />
        <meshStandardMaterial color="#70543e" roughness={0.88} />
      </mesh>

      {/* Low-poly stylized palm crown */}
      <group position={[-tiltSign * 0.46, 5.05, 0]}>
        {FROND_ANGLES.map((angle, idx) => (
          <group key={`frond-${idx}`} rotation={[0, angle, 0]}>
            <mesh
              position={[0.85, 0.12, 0]}
              rotation={[0, 0, -0.34]}
              castShadow
            >
              <boxGeometry args={[1.65, 0.06, 0.36]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? "#2e6f52" : "#3a8462"}
                roughness={0.76}
              />
            </mesh>
            <mesh
              position={[1.82, -0.36, 0]}
              rotation={[0, 0, -0.78]}
            >
              <boxGeometry args={[0.82, 0.045, 0.24]} />
              <meshStandardMaterial color="#276147" roughness={0.78} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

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

      {/* Stylized low-poly palm trees lining both sides of the straight road */}
      {PALM_Z_POSITIONS.map((pz, idx) => (
        <group key={`palm-pair-${idx}`}>
          <StylizedPalm
            position={[-5.35, 0, pz]}
            tiltSign={-1}
            scale={0.94 + (idx % 3) * 0.08}
          />
          <StylizedPalm
            position={[5.35, 0, pz - 1.8]}
            tiltSign={1}
            scale={0.96 + ((idx + 1) % 3) * 0.07}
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
