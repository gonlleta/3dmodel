"use client";

import { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

export const MODEL_PATHS = {
  grua: "/models/grua.glb",
  camion: "/models/camion.glb",
  palmera: "/models/palmera.glb",
  maquinaria: "/models/maquinaria.glb",
} as const;

type PaletteMode = "none" | "orange-machinery" | "dark-truck";

const NIVEL_ORANGE = new THREE.Color("#ff3d00");
const NIVEL_CHARCOAL = new THREE.Color("#1f2937");
const NIVEL_DARK_CHASSIS = new THREE.Color("#111827");
const NIVEL_RIM_STEEL = new THREE.Color("#334155");

interface BaseModelProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  castShadow?: boolean;
  receiveShadow?: boolean;
  name?: string;
}

function isYellowOrAmberMaterial(mat: THREE.Material): boolean {
  const lower = (mat.name || "").toLowerCase();
  if (
    lower.includes("yellow") ||
    lower.includes("amarill") ||
    lower.includes("ff9800") ||
    lower.includes("ffeb3b") ||
    lower.includes("ff5722") ||
    lower.includes("amber") ||
    lower.includes("gold")
  ) {
    return true;
  }

  if ("color" in mat && mat.color instanceof THREE.Color) {
    const hsl = { h: 0, s: 0, l: 0 };
    mat.color.getHSL(hsl);
    if (hsl.h >= 0.05 && hsl.h <= 0.19 && hsl.s > 0.35 && hsl.l > 0.2) {
      return true;
    }
  }
  return false;
}

function applyMaterialPalette(
  mat: THREE.Material,
  meshName: string,
  palette: PaletteMode
): THREE.Material {
  if (palette === "none") return mat;

  const clonedMat = mat.clone();
  const matName = (clonedMat.name || "").toLowerCase();
  const meshLower = (meshName || "").toLowerCase();

  if (palette === "orange-machinery") {
    if (
      isYellowOrAmberMaterial(clonedMat) &&
      "color" in clonedMat &&
      clonedMat.color instanceof THREE.Color
    ) {
      clonedMat.color.copy(NIVEL_ORANGE);
      if (clonedMat instanceof THREE.MeshStandardMaterial) {
        clonedMat.roughness = Math.min(clonedMat.roughness, 0.52);
        clonedMat.metalness = Math.max(clonedMat.metalness, 0.2);
      }
      clonedMat.needsUpdate = true;
    }
    return clonedMat;
  }

  if (
    palette === "dark-truck" &&
    "color" in clonedMat &&
    clonedMat.color instanceof THREE.Color
  ) {
    if (matName.includes("base_colour")) {
      // Darken main cab & cargo body to architectural charcoal #1f2937
      clonedMat.color.copy(NIVEL_CHARCOAL);
      if (clonedMat instanceof THREE.MeshStandardMaterial) {
        clonedMat.roughness = 0.48;
        clonedMat.metalness = 0.26;
      }
    } else if (matName.includes("bc_colour2")) {
      // Front grille & cab accent in signature construction orange #ff3d00
      clonedMat.color.copy(NIVEL_ORANGE);
      if (clonedMat instanceof THREE.MeshStandardMaterial) {
        clonedMat.roughness = 0.4;
        clonedMat.metalness = 0.25;
      }
    } else if (matName.includes("metal_light")) {
      if (meshLower.includes("cargo") && !meshLower.includes("tire")) {
        // Cargo container edge trim in signature construction orange #ff3d00
        clonedMat.color.copy(NIVEL_ORANGE);
        if (clonedMat instanceof THREE.MeshStandardMaterial) {
          clonedMat.roughness = 0.42;
          clonedMat.metalness = 0.24;
        }
      } else {
        // Wheel rims & cab steel accents in crisp dark metallic slate
        clonedMat.color.copy(NIVEL_RIM_STEEL);
        if (clonedMat instanceof THREE.MeshStandardMaterial) {
          clonedMat.roughness = 0.44;
          clonedMat.metalness = 0.48;
        }
      }
    } else if (matName.includes("metal_colour")) {
      clonedMat.color.copy(NIVEL_DARK_CHASSIS);
      if (clonedMat instanceof THREE.MeshStandardMaterial) {
        clonedMat.roughness = 0.55;
        clonedMat.metalness = 0.34;
      }
    } else if (matName.includes("windows")) {
      clonedMat.color.set("#334155");
      if (clonedMat instanceof THREE.MeshStandardMaterial) {
        clonedMat.roughness = 0.18;
        clonedMat.metalness = 0.65;
      }
    }
    clonedMat.needsUpdate = true;
  }

  return clonedMat;
}

function usePreparedGLTF(
  path: string,
  castShadow: boolean,
  receiveShadow: boolean,
  palette: PaletteMode = "none"
): THREE.Group {
  const { scene } = useGLTF(path);

  const { cloned, ownedMaterials } = useMemo(() => {
    const clone = scene.clone(true);
    const createdMats: THREE.Material[] = [];

    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = castShadow;
        mesh.receiveShadow = receiveShadow;
        mesh.frustumCulled = true;

        if (palette !== "none" && mesh.material) {
          if (Array.isArray(mesh.material)) {
            mesh.material = mesh.material.map((m) => {
              const next = applyMaterialPalette(m, mesh.name, palette);
              if (next !== m) createdMats.push(next);
              return next;
            });
          } else {
            const next = applyMaterialPalette(
              mesh.material,
              mesh.name,
              palette
            );
            if (next !== mesh.material) createdMats.push(next);
            mesh.material = next;
          }
        }
      }
    });

    return { cloned: clone, ownedMaterials: createdMats };
  }, [scene, castShadow, receiveShadow, palette]);

  useEffect(() => {
    return () => {
      for (const mat of ownedMaterials) {
        mat.dispose();
      }
    };
  }, [ownedMaterials]);

  return cloned;
}

/**
 * Grúa torre (`grua.glb`) con piezas amarillas unificadas al naranja #ff3d00.
 * - Native bounds: X [-0.80, 0.80], Y [-0.016, 14.59], Z [-13.85, 7.28]
 * - Mast centered at (0, 0, -0.098), long jib extends along -Z (13.85 u),
 *   built-in hook hangs at local (0, 7.014, -9.0).
 */
export function GruaModel({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  castShadow = true,
  receiveShadow = true,
  name = "model-grua",
}: BaseModelProps) {
  const cloned = usePreparedGLTF(
    MODEL_PATHS.grua,
    castShadow,
    receiveShadow,
    "orange-machinery"
  );

  return (
    <group name={name} position={position} rotation={rotation} scale={scale}>
      <primitive object={cloned} position={[0, 0.016, 0.098]} />
    </group>
  );
}

/**
 * Camión de carga (`camion.glb`) con chasis/cabina oscurecidos a #1f2937 y acentos #ff3d00.
 * - Native bounds: X [-0.839, 0.839], Y [-0.0216, 2.4022], Z [-3.320, 3.365]
 * - Normalized so scale=1 yields ~2.05m W × 2.96m H × 8.16m L, tires flush on y = 0,
 *   centered at (0, 0, 0), and tractor cab facing straight down the highway (-Z).
 */
export function CamionModel({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  castShadow = true,
  receiveShadow = true,
  name = "model-camion",
}: BaseModelProps) {
  const cloned = usePreparedGLTF(
    MODEL_PATHS.camion,
    castShadow,
    receiveShadow,
    "dark-truck"
  );

  return (
    <group name={name} position={position} rotation={rotation} scale={scale}>
      <group scale={1.22} rotation={[0, Math.PI, 0]}>
        <primitive object={cloned} position={[0, 0.0216, -0.0224]} />
      </group>
    </group>
  );
}

/**
 * Palmera (`palmera.glb`).
 * - Native bounds: X [-4.82, 5.88], Y [-0.058, 14.12], Z [-5.10, 4.96].
 * - Normalized so scale=1 yields ~5.95m height, trunk centered at (0, 0, 0) and flush on y = 0.
 */
export function PalmeraModel({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  castShadow = true,
  receiveShadow = false,
  name = "model-palmera",
}: BaseModelProps) {
  const cloned = usePreparedGLTF(
    MODEL_PATHS.palmera,
    castShadow,
    receiveShadow,
    "none"
  );

  return (
    <group name={name} position={position} rotation={rotation} scale={scale}>
      <group scale={0.42}>
        <primitive object={cloned} position={[-0.529, 0.058, 0.071]} />
      </group>
    </group>
  );
}

/**
 * Maquinaria pesada / camión volquete de obra (`maquinaria.glb`) con tonos amarillos/ámbar teñidos a #ff3d00.
 * - Native bounds: X [-3.00, 3.02], Y [-0.708, 4.49], Z [-4.97, 5.51] (front faces -Z).
 * - Normalized so scale=1 yields ~2.53m W × 2.18m H × 4.40m L, wheels flush on y = 0,
 *   centered at (0, 0, 0), and front facing -Z.
 */
export function MaquinariaModel({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  castShadow = true,
  receiveShadow = true,
  name = "model-maquinaria",
}: BaseModelProps) {
  const cloned = usePreparedGLTF(
    MODEL_PATHS.maquinaria,
    castShadow,
    receiveShadow,
    "orange-machinery"
  );

  return (
    <group name={name} position={position} rotation={rotation} scale={scale}>
      <group scale={0.42}>
        <primitive object={cloned} position={[-0.013, 0.708, -0.272]} />
      </group>
    </group>
  );
}

// Preload all 4 GLB assets so Suspense + useProgress track the full bundle immediately
useGLTF.preload(MODEL_PATHS.grua);
useGLTF.preload(MODEL_PATHS.camion);
useGLTF.preload(MODEL_PATHS.palmera);
useGLTF.preload(MODEL_PATHS.maquinaria);
