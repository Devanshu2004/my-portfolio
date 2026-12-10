"use client";

import dynamic from "next/dynamic";
import type { SceneKey } from "@/content/projects";

const SceneLoop = dynamic(() => import("@/components/three/SceneLoop"), { ssr: false });

export default function HeroCanvas({ scene }: { scene: SceneKey | "hero" }) {
  return <SceneLoop scene={scene} />;
}
