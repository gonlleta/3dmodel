export interface ActDefinition {
  id: string;
  index: string;
  name: string;
  start: number;
  end: number;
  darkTheme: boolean;
}

export const ACTS: ActDefinition[] = [
  {
    id: "acto-1-hero",
    index: "01",
    name: "Hero + Grúa",
    start: 0.0,
    end: 0.18,
    darkTheme: false,
  },
  {
    id: "acto-2-tunel",
    index: "02",
    name: "Túnel del Camión",
    start: 0.18,
    end: 0.35,
    darkTheme: false,
  },
  {
    id: "acto-3-torre",
    index: "03",
    name: "Torre de 15 Plantas",
    start: 0.35,
    end: 0.62,
    darkTheme: false,
  },
  {
    id: "acto-4-planta",
    index: "04",
    name: "Piso Cajón Interactivo",
    start: 0.62,
    end: 0.8,
    darkTheme: true,
  },
  {
    id: "acto-5-trabajo-pesado",
    index: "05",
    name: "Trabajo Pesado",
    start: 0.8,
    end: 0.9,
    darkTheme: false,
  },
  {
    id: "acto-6-flota-contacto",
    index: "06",
    name: "Flota Propia",
    start: 0.9,
    end: 1.0,
    darkTheme: false,
  },
];

// Shared 3D world landmarks along the Z corridor
export const WORLD_Z = {
  HERO_STAGE: 0,
  TRUCK_CENTER: -1.6,
  HIGHWAY_START: -9,
  HIGHWAY_END: -56,
  TOWER_SITE: -68,
} as const;

export const TOWER_FLOOR_COUNT = 15;
export const TOWER_FLOOR_HEIGHT = 0.46;
export const TOWER_BASE_Y = 0.2;
export const DRAWER_FLOOR_INDEX = 9; // Planta 10 (0-indexed)
export const DRAWER_FLOOR_Y =
  TOWER_BASE_Y + DRAWER_FLOOR_INDEX * TOWER_FLOOR_HEIGHT;

export const TOWER_DAYS_MIN = 1;
export const TOWER_DAYS_MAX = 640;

export type TowerStageLabel =
  | "Cimentación"
  | "Estructura"
  | "Cerramientos"
  | "Entrega de llaves";

export const TOWER_STAGES: {
  label: TowerStageLabel;
  minDay: number;
  maxDay: number;
}[] = [
  { label: "Cimentación", minDay: 1, maxDay: 140 },
  { label: "Estructura", minDay: 141, maxDay: 340 },
  { label: "Cerramientos", minDay: 341, maxDay: 540 },
  { label: "Entrega de llaves", minDay: 541, maxDay: 640 },
];

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function rangeProgress(p: number, start: number, end: number): number {
  if (end <= start) return 0;
  return clamp01((p - start) / (end - start));
}

export function smoothstep(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

/** Act 1 (0.00 -> 0.18): Crane lowers the "I" cube onto the truck */
export function getCubeDropProgress(p: number): number {
  return smoothstep(rangeProgress(p, 0.02, 0.165));
}

/** Act 2 (0.18 -> 0.35): Rear truck doors swing open */
export function getTruckDoorProgress(p: number): number {
  return smoothstep(rangeProgress(p, 0.18, 0.235));
}

/** Act 3 (0.35 -> 0.57): Tower rises floor by floor (001 -> 640 days) */
export function getTowerBuildProgress(p: number): number {
  return rangeProgress(p, 0.36, 0.575);
}

export function getTowerDays(p: number): number {
  const build = getTowerBuildProgress(p);
  return Math.round(
    TOWER_DAYS_MIN + build * (TOWER_DAYS_MAX - TOWER_DAYS_MIN)
  );
}

export function getTowerStageIndex(days: number): number {
  if (days <= 140) return 0;
  if (days <= 340) return 1;
  if (days <= 540) return 2;
  return 3;
}

/** Smooth Day -> Deep Night Blue transition right as counter hits 640 (55% -> 62%), staying night through Act 4 */
export function getNightFactor(p: number): number {
  const enterNight = smoothstep(rangeProgress(p, 0.545, 0.615));
  const exitNight = smoothstep(rangeProgress(p, 0.81, 0.855));
  return clamp01(enterNight * (1 - exitNight));
}

/** Act 4 (0.62 -> 0.80): Sliding orange-rimmed drawer apartment */
export function getDrawerSlideProgress(p: number): number {
  const open = smoothstep(rangeProgress(p, 0.625, 0.685));
  const close = smoothstep(rangeProgress(p, 0.785, 0.83));
  return clamp01(open * (1 - close));
}

/** Interactive Html tags enabled during Act 4 */
export function isDrawerInteractive(p: number): boolean {
  return p >= 0.645 && p <= 0.795;
}

/** Act 5 (0.80 -> 0.86): Diagonal orange wipe sweep across viewport */
export function getOrangeWipeProgress(p: number): number {
  return rangeProgress(p, 0.785, 0.865);
}

/** Active act index (0..5) derived cleanly from scroll progress */
export function getActIndexFromProgress(p: number): number {
  if (p < 0.18) return 0;
  if (p < 0.35) return 1;
  if (p < 0.62) return 2;
  if (p < 0.8) return 3;
  if (p < 0.9) return 4;
  return 5;
}
