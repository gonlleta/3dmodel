"use client";

import { TOWER_STAGES } from "@/lib/acts";
import { useScrollProgress } from "./ScrollProvider";

export function ActOverlays() {
  const {
    scrollPercent,
    towerDays,
    towerStageIndex,
    isNightTheme,
    scrollToAct,
  } = useScrollProgress();

  // Act 1 Hero visibility (0% -> 17%)
  const showAct1 = scrollPercent <= 17;
  const act1Fade =
    scrollPercent <= 11
      ? 1
      : Math.max(0, 1 - (scrollPercent - 11) / 6);

  // Act 2 Tunnel + Palm Highway cue (20% -> 34%)
  const showAct2 = scrollPercent >= 20 && scrollPercent <= 34;

  // Act 3 Tower of 15 floors + 001->640 Counter (36% -> 62%)
  const showAct3 = scrollPercent >= 36 && scrollPercent <= 62;

  // Act 4 Sliding orange-rimmed drawer apartment (62% -> 73%)
  const showAct4 = scrollPercent >= 62 && scrollPercent <= 73;

  const formattedDays = String(towerDays).padStart(3, "0");

  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
      {/* ACTO 1 (0%–18%): HERO + GIANT "NIVEL" LOGO + BOTTOM #111827 BAND */}
      <div
        aria-hidden={!showAct1}
        className="absolute inset-0 flex flex-col justify-between transition-opacity duration-200"
        style={{
          opacity: showAct1 ? act1Fade : 0,
          visibility: showAct1 ? "visible" : "hidden",
        }}
      >
        {/* Top/Center giant NIVEL wordmark leaving crisp central aperture for the 3D "I" Cube */}
        <div className="flex flex-col items-center px-4 pt-20 sm:pt-24">
          <div className="mb-3 flex items-center gap-2.5 bg-[#111827] px-3.5 py-1 font-mono text-[10px] font-bold tracking-[0.26em] text-white uppercase">
            <span className="h-2 w-2 rounded-full bg-[#ff3d00]" />
            NIVEL GRUPO CONSTRUCTOR · INGENIERÍA 3D
          </div>

          <h1
            aria-label="NIVEL"
            className="flex w-full max-w-6xl items-center justify-center gap-3 text-[4.2rem] leading-none font-black tracking-[-0.05em] text-[#111827] select-none sm:gap-6 sm:text-[7.5rem] lg:text-[10.5rem]"
          >
            <span>N</span>
            {/* Central visual aperture aligned over the suspended 3D orange I-beam cube */}
            <span
              aria-hidden="true"
              className="inline-block w-[1.15em] text-center opacity-0"
            >
              I
            </span>
            <span>VEL</span>
          </h1>
        </div>

        {/* Bottom dark #111827 architectural band with giant "ESTRUCTURAS DE ACERO" */}
        <div className="w-full border-t-4 border-[#ff3d00] bg-[#111827] px-5 py-4 sm:px-10 sm:py-5">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 md:flex-row md:items-center">
            <p className="text-3xl leading-[0.9] font-black tracking-[-0.04em] text-white uppercase sm:text-5xl lg:text-6xl">
              ESTRUCTURAS{" "}
              <span className="text-[#ff3d00]">DE ACERO</span>
            </p>
            <button
              type="button"
              onClick={() => scrollToAct(1)}
              className="pointer-events-auto hidden items-center gap-2 border border-white/20 px-4 py-2 font-mono text-[10px] font-bold tracking-[0.22em] text-white uppercase transition-colors hover:border-[#ff3d00] hover:bg-[#ff3d00] md:mr-72 md:inline-flex"
            >
              <span>Deslizar ↓</span>
            </button>
          </div>
        </div>
      </div>

      {/* ACTO 2 (18%–35%): TRUCK TUNNEL & PALM HIGHWAY SUBTLE CAPTION */}
      <div
        aria-hidden={!showAct2}
        className={`absolute inset-x-0 bottom-24 flex justify-center px-6 transition-all duration-500 sm:bottom-12 ${
          showAct2 ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
        }`}
      >
        <div className="flex items-center gap-3 border-l-4 border-[#ff3d00] bg-[#111827]/90 px-5 py-3 text-white backdrop-blur-md">
          <span className="font-mono text-[10px] font-bold tracking-[0.24em] text-[#ff3d00] uppercase">
            02 · TRÁNSITO A OBRA
          </span>
          <span className="text-xs font-bold tracking-wide uppercase sm:text-sm">
            {scrollPercent < 28
              ? "Túnel de carga · Logística de acero"
              : "Ruta directa hacia el solar de emplazamiento"}
          </span>
        </div>
      </div>

      {/* ACTO 3 (35%–62%): 15-STORY TOWER + 001->640 COUNTER + 4 STATES */}
      <div
        aria-hidden={!showAct3}
        className={`absolute inset-0 flex flex-col justify-between px-6 pt-24 pb-24 transition-all duration-500 sm:px-12 sm:pt-28 sm:pb-14 lg:flex-row lg:items-center ${
          showAct3 ? "opacity-100" : "opacity-0"
        }`}
      >
        {/* Left editorial statement */}
        <div className="max-w-md lg:max-w-lg">
          <div className="inline-flex items-center gap-2 bg-[#ff3d00] px-3 py-1 font-mono text-[10px] font-bold tracking-[0.22em] text-white uppercase">
            03 · EJECUCIÓN EN ALTURA
          </div>
          <h2
            className={`mt-4 text-4xl leading-[0.95] font-black tracking-[-0.04em] transition-colors duration-700 sm:text-5xl lg:text-6xl ${
              isNightTheme ? "text-white" : "text-[#111827]"
            }`}
          >
            De un solar vacío a una torre de{" "}
            <span className="text-[#ff3d00]">15 plantas.</span>
          </h2>
          <p
            className={`mt-4 max-w-sm text-sm leading-relaxed font-medium transition-colors duration-700 ${
              isNightTheme ? "text-slate-300" : "text-slate-700"
            }`}
          >
            {isNightTheme
              ? "Obra entregada e iluminada. Precisión estructural lista para habitar."
              : "Montaje secuencial piso a piso con control milimétrico de obra y grúa propia."}
          </p>
        </div>

        {/* Right giant counter 001 -> 640 with 4 active construction states */}
        <div
          className={`mt-auto w-full max-w-xs border-l-4 border-[#ff3d00] p-5 backdrop-blur-md transition-colors duration-700 sm:max-w-sm sm:p-6 lg:mt-0 ${
            isNightTheme
              ? "bg-[#091326]/80 text-white"
              : "bg-white/85 text-[#111827] shadow-xl"
          }`}
        >
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-mono text-[10px] font-bold tracking-[0.24em] text-[#ff3d00] uppercase">
              DÍAS DE OBRA
            </span>
            <span
              className={`font-mono text-[10px] font-bold tracking-[0.18em] uppercase ${
                isNightTheme ? "text-slate-400" : "text-slate-500"
              }`}
            >
              OBJETIVO 640
            </span>
          </div>

          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono text-6xl leading-none font-black tracking-tight tabular-nums sm:text-7xl">
              {formattedDays}
            </span>
            <span className="font-mono text-xs font-bold text-[#ff3d00] uppercase">
              / 640
            </span>
          </div>

          {/* 4 synchronized construction states */}
          <ol className="mt-5 space-y-2 border-t border-current/12 pt-4">
            {TOWER_STAGES.map((stage, idx) => {
              const isActive = idx === towerStageIndex;
              const isDone = idx < towerStageIndex;

              return (
                <li
                  key={stage.label}
                  className={`flex items-center justify-between font-mono text-xs font-bold tracking-wider uppercase transition-colors duration-300 ${
                    isActive
                      ? "text-[#ff3d00]"
                      : isDone
                        ? isNightTheme
                          ? "text-slate-300"
                          : "text-[#111827]"
                        : isNightTheme
                          ? "text-slate-600"
                          : "text-slate-400"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={`h-2 w-2 rounded-full transition-colors ${
                        isActive
                          ? "bg-[#ff3d00]"
                          : isDone
                            ? "bg-current"
                            : "bg-current/30"
                      }`}
                    />
                    {stage.label}
                  </span>
                  <span className="text-[10px] opacity-70 tabular-nums">
                    {String(stage.minDay).padStart(3, "0")}–{stage.maxDay}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* ACTO 4 (62%–80%): SLIDING DRAWER FLOORPLAN COMPACT OVERLAY */}
      <div
        aria-hidden={!showAct4}
        className={`absolute top-24 left-6 max-w-xs transition-all duration-500 sm:top-28 sm:left-12 sm:max-w-sm ${
          showAct4
            ? "translate-y-0 opacity-100"
            : "-translate-y-4 opacity-0"
        }`}
      >
        <div className="border-l-4 border-[#ff3d00] bg-[#091326]/85 p-5 text-white backdrop-blur-md">
          <p className="font-mono text-[10px] font-bold tracking-[0.24em] text-[#ff3d00] uppercase">
            04 · PLANTA 10 · PISO CAJÓN
          </p>
          <h2 className="mt-2 text-2xl leading-tight font-black tracking-[-0.03em] uppercase sm:text-3xl">
            Interiorismo a medida.
          </h2>
          <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
            90 m² totales con terminaciones en madera clara, carpinterías DVH y
            distribución optimizada. Pasá el cursor o hacé clic sobre las
            etiquetas del plano 3D.
          </p>
        </div>
      </div>
    </div>
  );
}
