"use client";

import { ACTS } from "@/lib/acts";
import { useScrollProgress } from "./ScrollProvider";

export function NavigationHeader() {
  const { activeActIndex, isNightTheme, scrollToAct, scrollToTop } =
    useScrollProgress();

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-5 py-4 sm:px-10 sm:py-5">
      <button
        type="button"
        onClick={scrollToTop}
        className="pointer-events-auto group flex items-center gap-3 text-left focus:outline-none"
      >
        <span className="flex h-8 w-8 items-center justify-center bg-[#111827] transition-colors group-hover:bg-[#ff3d00]">
          <span className="h-4 w-1.5 bg-[#ff3d00] transition-colors group-hover:bg-white" />
        </span>
        <span className="flex flex-col">
          <span
            className={`text-sm font-black tracking-[0.22em] uppercase transition-colors duration-500 ${
              isNightTheme ? "text-white" : "text-[#111827]"
            }`}
          >
            NIVEL
          </span>
          <span
            className={`font-mono text-[9px] font-bold tracking-[0.18em] uppercase transition-colors duration-500 ${
              isNightTheme ? "text-slate-400" : "text-slate-600"
            }`}
          >
            Grupo Constructor
          </span>
        </span>
      </button>

      <nav
        aria-label="Actos de la experiencia 3D"
        className={`pointer-events-auto hidden items-center gap-5 border px-4 py-2 backdrop-blur-md transition-colors duration-500 lg:flex ${
          isNightTheme
            ? "border-white/15 bg-[#091326]/75"
            : "border-[#111827]/15 bg-white/80"
        }`}
      >
        {ACTS.map((act, idx) => {
          const isActive = idx === activeActIndex;
          return (
            <button
              key={act.id}
              type="button"
              onClick={() => scrollToAct(idx)}
              className={`flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.14em] uppercase transition-colors ${
                isActive
                  ? "text-[#ff3d00]"
                  : isNightTheme
                    ? "text-slate-400 hover:text-white"
                    : "text-slate-500 hover:text-[#111827]"
              }`}
            >
              <span>{act.index}</span>
              <span>{act.name}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
