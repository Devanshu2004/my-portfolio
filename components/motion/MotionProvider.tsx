"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "next/navigation";
import { stage } from "@/components/three/stageStore";

gsap.registerPlugin(ScrollTrigger);

type MotionCtx = { motion: boolean; toggle: () => void; scrollTo: (target: string) => void; jump: (y: number) => void };
const Ctx = createContext<MotionCtx>({ motion: true, toggle: () => {}, scrollTo: () => {}, jump: () => {} });
export const useMotion = () => useContext(Ctx);

export default function MotionProvider({ children }: { children: React.ReactNode }) {
  const [motion, setMotion] = useState(true);
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  // Remember the previous in-site page so "Back" can return to it (and to its scroll position).
  useEffect(() => {
    if (lastPath.current && lastPath.current !== pathname) sessionStorage.setItem("dj-prev", lastPath.current);
    else if (!lastPath.current) sessionStorage.removeItem("dj-prev");
    lastPath.current = pathname;
  }, [pathname]);

  // Initial preference: saved choice, else the OS reduced-motion setting.
  useEffect(() => {
    const saved = localStorage.getItem("dj-motion");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setMotion(saved ? saved === "on" : !reduced);
  }, []);

  useEffect(() => {
    stage.motion = motion;
    document.documentElement.classList.toggle("no-motion", !motion);
    if (!motion) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      ScrollTrigger.refresh();
      return;
    }
    const lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [motion]);

  // Pointer for subtle parallax in the 3D stage.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      stage.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      stage.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const toggle = useCallback(() => {
    setMotion((m) => {
      localStorage.setItem("dj-motion", m ? "off" : "on");
      return !m;
    });
  }, []);

  const scrollTo = useCallback((target: string) => {
    const el = document.querySelector(target);
    if (!el) return;
    if (lenisRef.current) lenisRef.current.scrollTo(el as HTMLElement, { offset: 0, duration: 1.1 });
    else (el as HTMLElement).scrollIntoView({ behavior: "auto" });
  }, []);

  const jump = useCallback((y: number) => {
    if (lenisRef.current) lenisRef.current.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo(0, y);
  }, []);

  return <Ctx.Provider value={{ motion, toggle, scrollTo, jump }}>{children}</Ctx.Provider>;
}
