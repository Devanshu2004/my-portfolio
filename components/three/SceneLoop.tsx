"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { SceneEnv, SceneState } from "./shared";
import { stage } from "./stageStore";
import HeroScene from "./scenes/HeroScene";
import { SCENES } from "./scenes";
import type { SceneKey } from "@/content/projects";

/** Plays a scene as a slow loop for detail-page heroes: progress ping-pongs through its middle. */
function Looper({ state }: { state: SceneState }) {
  const t = useRef(0.3);
  useFrame((_, dt) => {
    if (stage.motion) t.current += dt * 0.035;
    const ping = 1 - Math.abs(((t.current % 2) + 2) % 2 - 1); // 0→1→0
    state.p = stage.motion ? 0.15 + ping * 0.7 : 0.8;
    state.on = 1;
  });
  return null;
}

export default function SceneLoop({ scene }: { scene: SceneKey | "hero" }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const state = useMemo<SceneState>(() => ({ p: 0.3, on: 1 }), []);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const Scene = scene === "hero" ? null : SCENES[scene];

  return (
    <div ref={wrap} className="d-hero-canvas" aria-hidden="true">
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[1, 1.5]}
        camera={{ fov: 45, near: 0.1, far: 400, position: [0, 3.4, 13] }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={["#F4EFE6"]} />
        <fog attach="fog" args={["#F4EFE6", 34, 120]} />
        <SceneEnv />
        {Scene ? (
          <>
            <Looper state={state} />
            <Scene state={state} />
          </>
        ) : (
          <HeroScene detail />
        )}
      </Canvas>
    </div>
  );
}
