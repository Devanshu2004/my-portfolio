"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SceneEnv, SceneState } from "./shared";
import { stage, StageMode } from "./stageStore";
import HeroScene from "./scenes/HeroScene";
import { SCENES, SCENE_ORDER } from "./scenes";

/**
 * The single fixed WebGL canvas behind the home page. Scroll code writes progress into the
 * `stage` store; the Director copies it into each scene's state every frame. Only the active
 * chapter's scene is switched on, so cameras never fight.
 */
function Director({ states }: { states: SceneState[] }) {
  const { camera, size, scene } = useThree();
  const shift = useRef(0);
  const cols = useMemo(() => ({ hero: new THREE.Color("#F6E6D8"), base: new THREE.Color("#F4EFE6"), cur: new THREE.Color("#F6E6D8") }), []);

  useFrame(() => {
    const projects = stage.mode === "projects";
    states.forEach((s, i) => {
      s.p = stage.chapters[i];
      s.on = projects && stage.active === i ? 1 : 0;
    });

    // On wide screens the text column sits on the left, so frame the scene to the right.
    const target = projects && size.width >= 900 ? size.width * 0.2 : 0;
    shift.current += (target - shift.current) * 0.08;
    // The intro sits on a warm sand; the projects stage on linen.
    cols.cur.lerp(stage.mode === "hero" ? cols.hero : cols.base, 0.06);
    if (scene.background instanceof THREE.Color) scene.background.copy(cols.cur);
    if (scene.fog) (scene.fog as THREE.Fog).color.copy(cols.cur);
    const cam = camera as THREE.PerspectiveCamera;
    if (Math.abs(shift.current) < 0.5) {
      if (cam.view?.enabled) cam.clearViewOffset();
    } else {
      cam.setViewOffset(size.width, size.height, -shift.current, 0, size.width, size.height);
    }
  });
  return null;
}

export default function HomeStage() {
  const [mode, setMode] = useState<StageMode>(stage.mode);
  const [mobile, setMobile] = useState(false);
  const states = useMemo<SceneState[]>(() => SCENE_ORDER.map(() => ({ p: 0, on: 0 })), []);

  useEffect(() => stage.subscribe(setMode), []);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 899px)");
    const on = () => setMobile(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const opacity = mode === "off" ? 0 : mode === "projects" && mobile ? 0.45 : 1;

  return (
    <div className="stage" aria-hidden="true" style={{ opacity }}>
      <Canvas
        frameloop={mode === "off" ? "never" : "always"}
        dpr={[1, mobile ? 1.5 : 1.75]}
        camera={{ fov: 45, near: 0.1, far: 400, position: [0, 3.4, 13] }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        eventSource={document.body}
        eventPrefix="client"
      >
        <color attach="background" args={["#F6E6D8"]} />
        <fog attach="fog" args={["#F6E6D8", 34, 120]} />
        <SceneEnv />
        <Director states={states} />
        <HeroScene />
        {SCENE_ORDER.map((key, i) => {
          const Scene = SCENES[key];
          return <Scene key={key} state={states[i]} />;
        })}
      </Canvas>
    </div>
  );
}
