"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ACTS,
  getActIndexFromProgress,
  getNightFactor,
  getTowerDays,
  getTowerStageIndex,
  isDrawerInteractive,
  TOWER_DAYS_MIN,
} from "@/lib/acts";

gsap.registerPlugin(ScrollTrigger);

interface ScrollContextValue {
  /** Exact 0..1 scroll progress read at 60fps in R3F useFrame without re-renders */
  progressRef: React.MutableRefObject<number>;
  /** Integer scroll percentage (0..100) for HUD and transitions */
  scrollPercent: number;
  /** Active act index (0..5) */
  activeActIndex: number;
  /** Act 3 counter (001..640) */
  towerDays: number;
  /** Act 3 stage index (0..3: Cimentación, Estructura, Cerramientos, Entrega de llaves) */
  towerStageIndex: number;
  /** True when the scene sky has shifted into deep night blue (58%–82%) */
  isNightTheme: boolean;
  /** True during Act 4 when drawer Html labels are clickable/hoverable */
  isDrawerActive: boolean;
  /** Smoothly scrolls to a target progress (0..1) or DOM section id via Lenis */
  scrollToAct: (actIndex: number) => void;
  scrollToTop: () => void;
}

const ScrollContext = createContext<ScrollContextValue | null>(null);

export function ScrollProvider({ children }: { children: React.ReactNode }) {
  const progressRef = useRef<number>(0);
  const lenisRef = useRef<Lenis | null>(null);

  const lastPercentRef = useRef<number>(0);
  const lastActRef = useRef<number>(0);
  const lastDaysRef = useRef<number>(TOWER_DAYS_MIN);
  const lastStageRef = useRef<number>(0);
  const lastNightRef = useRef<boolean>(false);
  const lastDrawerRef = useRef<boolean>(false);

  const [scrollPercent, setScrollPercent] = useState<number>(0);
  const [activeActIndex, setActiveActIndex] = useState<number>(0);
  const [towerDays, setTowerDays] = useState<number>(TOWER_DAYS_MIN);
  const [towerStageIndex, setTowerStageIndex] = useState<number>(0);
  const [isNightTheme, setIsNightTheme] = useState<boolean>(false);
  const [isDrawerActive, setIsDrawerActive] = useState<boolean>(false);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 0.85,
      touchMultiplier: 1.4,
    });

    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      const container = document.querySelector<HTMLElement>(
        "[data-scroll-container]"
      );

      if (container) {
        ScrollTrigger.create({
          trigger: container,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = Math.min(1, Math.max(0, self.progress));
            progressRef.current = p;

            const nextPercent = Math.round(p * 100);
            if (nextPercent !== lastPercentRef.current) {
              lastPercentRef.current = nextPercent;
              setScrollPercent(nextPercent);
            }

            const nextAct = getActIndexFromProgress(p);
            if (nextAct !== lastActRef.current) {
              lastActRef.current = nextAct;
              setActiveActIndex(nextAct);
            }

            const nextDays = getTowerDays(p);
            if (nextDays !== lastDaysRef.current) {
              lastDaysRef.current = nextDays;
              setTowerDays(nextDays);
            }

            const nextStage = getTowerStageIndex(nextDays);
            if (nextStage !== lastStageRef.current) {
              lastStageRef.current = nextStage;
              setTowerStageIndex(nextStage);
            }

            const nextNight = getNightFactor(p) > 0.45;
            if (nextNight !== lastNightRef.current) {
              lastNightRef.current = nextNight;
              setIsNightTheme(nextNight);
            }

            const nextDrawer = isDrawerInteractive(p);
            if (nextDrawer !== lastDrawerRef.current) {
              lastDrawerRef.current = nextDrawer;
              setIsDrawerActive(nextDrawer);
            }
          },
        });
      }
    });

    const raf = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(raf);
      ctx.revert();
      gsap.ticker.remove(onTick);
      lenis.off("scroll", ScrollTrigger.update);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollToAct = useCallback((actIndex: number) => {
    const clampedIndex = Math.min(Math.max(actIndex, 0), ACTS.length - 1);
    const act = ACTS[clampedIndex];
    const targetProgress =
      clampedIndex === 0
        ? 0
        : clampedIndex === 3
          ? 0.71
          : clampedIndex === 4
            ? 0.87
            : clampedIndex === 5
              ? 0.96
              : act.start + 0.02;

    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const targetY = maxScroll * targetProgress;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 1.5 });
    } else {
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  }, []);

  const scrollToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 1.6 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const value = useMemo<ScrollContextValue>(
    () => ({
      progressRef,
      scrollPercent,
      activeActIndex,
      towerDays,
      towerStageIndex,
      isNightTheme,
      isDrawerActive,
      scrollToAct,
      scrollToTop,
    }),
    [
      scrollPercent,
      activeActIndex,
      towerDays,
      towerStageIndex,
      isNightTheme,
      isDrawerActive,
      scrollToAct,
      scrollToTop,
    ]
  );

  return (
    <ScrollContext.Provider value={value}>{children}</ScrollContext.Provider>
  );
}

export function useScrollProgress(): ScrollContextValue {
  const context = useContext(ScrollContext);
  if (!context) {
    throw new Error("useScrollProgress must be used within a ScrollProvider");
  }
  return context;
}
