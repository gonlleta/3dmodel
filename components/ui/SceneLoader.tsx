"use client";

import { useEffect, useState } from "react";
import { useProgress } from "@react-three/drei";

function formatAssetLabel(item: string): string {
  if (!item) return "Inicializando escena 3D…";
  const parts = item.split("/");
  const fileName = parts[parts.length - 1] || item;
  return `Cargando ${fileName}`;
}

export function SceneLoader() {
  const { active, progress, loaded, total, item } = useProgress();
  const [fading, setFading] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const isReady = !active && (progress >= 100 || total === 0);

  useEffect(() => {
    if (!isReady) return;

    const fadeDelay = total === 0 ? 480 : 240;
    let unmountTimer: ReturnType<typeof setTimeout> | undefined;

    const fadeTimer = setTimeout(() => {
      setFading(true);
      unmountTimer = setTimeout(() => {
        setDismissed(true);
      }, 480);
    }, fadeDelay);

    return () => {
      clearTimeout(fadeTimer);
      if (unmountTimer) clearTimeout(unmountTimer);
    };
  }, [isReady, total]);

  if (dismissed) return null;

  const displayPercent = fading
    ? 100
    : Math.min(100, Math.max(0, Math.round(progress)));
  const formattedPercent = String(displayPercent).padStart(3, "0");

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Cargando experiencia 3D: ${displayPercent}%`}
      className={`fixed inset-0 z-[60] flex flex-col justify-between bg-[#111827] px-6 py-8 text-white transition-opacity duration-500 sm:px-12 sm:py-10 ${
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* Top technical header */}
      <div className="flex items-center justify-between border-b border-white/15 pb-4 font-mono text-[10px] font-bold tracking-[0.24em] uppercase">
        <span className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 animate-pulse bg-[#ff3d00]" />
          NIVEL GRUPO CONSTRUCTOR
        </span>
        <span className="text-slate-400">ENTORNO 3D · GLTF / PBR</span>
      </div>

      {/* Center brand mark + numeric progress */}
      <div className="mx-auto flex w-full max-w-xl flex-col items-center text-center">
        <p className="font-mono text-[10px] font-bold tracking-[0.28em] text-[#ff3d00] uppercase">
          PREPARANDO MAQUETA ARQUITECTÓNICA
        </p>

        <div className="mt-4 flex items-baseline gap-2">
          <span className="font-mono text-7xl leading-none font-black tracking-tight tabular-nums sm:text-8xl">
            {formattedPercent}
          </span>
          <span className="font-mono text-2xl font-black text-[#ff3d00]">
            %
          </span>
        </div>

        {/* Construction orange progress bar */}
        <div className="mt-7 h-2 w-full overflow-hidden border border-white/20 bg-white/10">
          <div
            className="h-full bg-[#ff3d00] transition-[width] duration-200 ease-out"
            style={{ width: `${displayPercent}%` }}
          />
        </div>

        <div className="mt-4 flex w-full items-center justify-between font-mono text-[10px] font-bold tracking-[0.18em] text-slate-300 uppercase">
          <span className="truncate">{formatAssetLabel(item)}</span>
          <span className="shrink-0 pl-4 text-slate-400 tabular-nums">
            {total > 0 ? `${loaded} / ${total} ACTIVOS` : "VERIFICANDO ACTIVOS"}
          </span>
        </div>
      </div>

      {/* Bottom architectural strip */}
      <div className="flex items-center justify-between border-t border-white/15 pt-4 font-mono text-[10px] font-bold tracking-[0.2em] text-slate-400 uppercase">
        <span>GRÚA · CAMIÓN · PALMERAS · MAQUINARIA</span>
        <span className="text-[#ff3d00]">ESTRUCTURAS DE ACERO</span>
      </div>
    </div>
  );
}
