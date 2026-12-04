"use client";

import { ACTS } from "@/lib/acts";
import { useScrollProgress } from "./ScrollProvider";

export function ScrollHUD() {
  const { scrollPercent, activeActIndex, isNightTheme, scrollToAct } =
    useScrollProgress();

  const currentAct = ACTS[activeActIndex] ?? ACTS[0];
  const formattedPercent = String(scrollPercent).padStart(2, "0");

  return (
    <aside
      aria-label="Indicador de progreso y acto actual"
      className={`fixed right-4 bottom-4 z-40 w-[235px] border-2 px-4 py-3 backdrop-blur-md transition-colors duration-500 sm:right-6 sm:bottom-6 sm:w-[270px] ${
        isNightTheme
          ? "border-[#ff3d00] bg-[#091326]/88 text-white"
          : "border-[#111827] bg-white/92 text-[#111827] shadow-lg"
      }`}
    >
      <div className="flex items-baseline justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[9px] font-bold tracking-[0.2em] text-[#ff3d00] uppercase">
            ACTO {currentAct.index} / 0{ACTS.length}
          </p>
          <p className="mt-0.5 truncate text-xs font-black tracking-[0.06em] uppercase">
            {currentAct.name}
          </p>
        </div>

        <div className="shrink-0 text-right">
          <span className="font-mono text-2xl leading-none font-black tabular-nums">
            {formattedPercent}
          </span>
          <span className="ml-0.5 font-mono text-[10px] font-bold text-[#ff3d00]">
            %
          </span>
        </div>
      </div>

      {/* Orange progress track */}
      <div
        className={`mt-2.5 h-1 w-full ${
          isNightTheme ? "bg-white/15" : "bg-slate-200"
        }`}
      >
        <div
          className="h-full bg-[#ff3d00] transition-[width] duration-100 ease-out"
          style={{ width: `${scrollPercent}%` }}
        />
      </div>

      {/* Interactive 6-act jump dots */}
      <div className="mt-2.5 flex items-center justify-between">
        <span
          className={`font-mono text-[9px] font-bold tracking-[0.16em] uppercase ${
            isNightTheme ? "text-slate-400" : "text-slate-500"
          }`}
        >
          NIVEL · 3D
        </span>
        <div className="flex items-center gap-1.5">
          {ACTS.map((act, idx) => {
            const isActive = idx === activeActIndex;
            return (
              <button
                key={act.id}
                type="button"
                aria-label={`Ir al Acto ${act.index}: ${act.name}`}
                onClick={() => scrollToAct(idx)}
                className={`h-1.5 transition-all duration-300 ${
                  isActive
                    ? "w-5 bg-[#ff3d00]"
                    : isNightTheme
                      ? "w-1.5 bg-slate-600 hover:bg-slate-300"
                      : "w-1.5 bg-slate-300 hover:bg-[#111827]"
                }`}
              />
            );
          })}
        </div>
      </div>
    </aside>
  );
}
