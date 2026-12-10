"use client";

import { useEffect, RefObject } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { stage, StageMode } from "@/components/three/stageStore";

/** Switches the 3D stage to `mode` while the element crosses the middle of the viewport. */
export function useStageMode(ref: RefObject<HTMLElement>, mode: StageMode, start = "top 50%", end = "bottom 50%") {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      trigger: el,
      start,
      end,
      onToggle: (self) => {
        if (self.isActive) stage.setMode(mode);
      },
      // Jumping straight past the section (nav link, restored scroll) must still switch the stage off.
      onLeave: () => {
        if (mode === "off") stage.setMode("off");
      },
    });
    return () => st.kill();
  }, [ref, mode, start, end]);
}
