// A tiny mutable store shared between DOM scroll triggers and the WebGL stage.
// Scroll code writes; useFrame loops read. No React re-renders on scroll.
export type StageMode = "hero" | "experience" | "projects" | "off";

export type SceneState = { p: number; on: number };

type Listener = (mode: StageMode) => void;

export const stage = {
  mode: "hero" as StageMode,
  hero: 0, // 0..1 progress through the hero section
  chapters: Array.from({ length: 6 }, () => 0), // 0..1 progress of each featured chapter
  active: -1, // index of the chapter currently in view
  pointer: { x: 0, y: 0 }, // -1..1
  motion: true,
  listeners: new Set<Listener>(),
  setMode(mode: StageMode) {
    if (mode === this.mode) return;
    this.mode = mode;
    this.listeners.forEach((l) => l(mode));
  },
  subscribe(l: Listener) {
    this.listeners.add(l);
    return () => {
      this.listeners.delete(l);
    };
  },
};

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Maps v from [a,b] to [0,1], clamped. */
export const range = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const ease = (v: number, a: number, b: number) => smooth(range(v, a, b));
