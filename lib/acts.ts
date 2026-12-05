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
    end: 0.75,
    darkTheme: true,
  },
  {
    id: "acto-5-trabajo-pesado",
    index: "05",
    name: "Trabajo Pesado",
    start: 0.75,
    end: 0.88,
    darkTheme: false,
  },
  {
    id: "acto-6-flota-contacto",
    index: "06",
    name: "Flota Propia",
    start: 0.88,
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

/** Act 1 (0.00 -> 0.18): Crane lowers the "I" cube onto the truck roof */
export function getCubeDropProgress(p: number): number {
  return smoothstep(rangeProgress(p, 0.02, 0.165));
}

/** Act 2 (0.175 -> 0.23): Rear double doors behind camion.glb swing wide open outward */
export function getTruckDoorProgress(p: number): number {
  return smoothstep(rangeProgress(p, 0.175, 0.228));
}

/** Act 2 (0.224 -> 0.288): Brief dark interior blackout as camera flies through the cargo truck */
export function getTunnelDarkenFactor(p: number): number {
  const enter = smoothstep(rangeProgress(p, 0.224, 0.252));
  const exit = smoothstep(rangeProgress(p, 0.262, 0.288));
  return clamp01(enter * (1 - exit));
}

/** Act 3 (0.36 -> 0.60): Tower rises floor by floor (001 -> 640 days) */
export function getTowerBuildProgress(p: number): number {
  return rangeProgress(p, 0.36, 0.6);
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

/**
 * Smooth Day (#e8ecef) -> Night (#0b1120) transition tightly synced between
 * Day 480 and Day 640 of the tower counter (~54% -> 60% scroll), staying dark
 * through Act 4 and resetting behind the 72%–78% diagonal orange wipe.
 */
export function getNightFactor(p: number): number {
  const exactDays =
    TOWER_DAYS_MIN +
    getTowerBuildProgress(p) * (TOWER_DAYS_MAX - TOWER_DAYS_MIN);
  const enterNight = smoothstep(rangeProgress(exactDays, 480, 640));
  const exitNight = smoothstep(rangeProgress(p, 0.742, 0.768));
  return clamp01(enterNight * (1 - exitNight));
}

/** Act 4 (0.62 -> 0.75): Sliding orange-rimmed drawer apartment */
export function getDrawerSlideProgress(p: number): number {
  const open = smoothstep(rangeProgress(p, 0.618, 0.665));
  const close = smoothstep(rangeProgress(p, 0.735, 0.762));
  return clamp01(open * (1 - close));
}

/** Interactive Html tags enabled during Act 4 */
export function isDrawerInteractive(p: number): boolean {
  return p >= 0.63 && p <= 0.735;
}

/** Act 5 entry (0.72 -> 0.78): Diagonal #ff3d00 wipe covers nocturnal 3D exit before revealing "TRABAJO PESADO." */
export function getOrangeWipeProgress(p: number): number {
  return rangeProgress(p, 0.72, 0.78);
}

/** Active act index (0..5) derived cleanly from scroll progress */
export function getActIndexFromProgress(p: number): number {
  if (p < 0.18) return 0;
  if (p < 0.35) return 1;
  if (p < 0.62) return 2;
  if (p < 0.75) return 3;
  if (p < 0.88) return 4;
  return 5;
}
