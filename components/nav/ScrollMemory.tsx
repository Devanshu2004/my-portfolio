"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "@/components/motion/MotionProvider";

export const RETURN_FLAG = "dj-return";
const KEY = "dj-home-y";

/** Remembers the home-page scroll position and restores it when the visitor comes back from a detail page. */
export default function ScrollMemory() {
  const { jump } = useMotion();

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const returning = sessionStorage.getItem(RETURN_FLAG) === "1";
    sessionStorage.removeItem(RETURN_FLAG);
    const saved = Number(sessionStorage.getItem(KEY) || 0);

    // Saving is paused while we restore and once the visitor leaves for a detail page,
    // so layout shifts during either moment can't overwrite the real position.
    let frozen = false;
    let timer = 0;
    if (returning && !window.location.hash && saved > 0) {
      frozen = true;
      // Pinned sections and the 3D stage measure late: keep jumping until the position holds.
      const started = performance.now();
      let stable = 0;
      const tick = () => {
        ScrollTrigger.refresh();
        jump(saved);
        stable = Math.abs(window.scrollY - saved) < 2 ? stable + 1 : 0;
        if (stable < 3 && performance.now() - started < 2500) timer = window.setTimeout(tick, 100);
        else frozen = false;
      };
      requestAnimationFrame(() => requestAnimationFrame(tick));
    }

    let raf = 0;
    const save = () => sessionStorage.setItem(KEY, String(Math.round(window.scrollY)));
    const onScroll = () => {
      if (frozen) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => !frozen && save());
    };
    const onLeave = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      const href = a?.getAttribute("href") || "";
      if (href.startsWith("/projects/") || href.startsWith("/education/")) {
        save();
        frozen = true;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onLeave, true);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onLeave, true);
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [jump]);

  return null;
}
