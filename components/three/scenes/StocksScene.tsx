"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { SceneProps, driveCamera, snapCamera, rng } from "../shared";
import { ease, range, stage } from "../stageStore";

/**
 * 04 · Dummy Stocks
 * Screens from the demo market turn over like cards above a candlestick chart. The chart stops
 * at "now"; two predictions and a flat "no change" baseline are drawn ahead of it, and only then
 * do the real bars fill in over them. The series is made up and illustrates the rule, not a result.
 */

const SHOTS = ["/photos/dummy-stocks-novalt.webp", "/photos/dummy-stocks-portfolio.webp", "/photos/dummy-stocks-markets.webp"];
const N = 44;
const PAST = 29;
const STEP = 0.166;
const X0 = -((N - 1) * STEP) / 2;
const BASE = -2.7;
const CARD_W = 6;
const CARD_H = 3.75;
const CARD_Y = 2.35;

const xAt = (i: number) => X0 + i * STEP;

function buildSeries() {
  const r = rng(23);
  const bars: { o: number; c: number; h: number; l: number }[] = [];
  let price = 0.75;
  for (let i = 0; i < N; i++) {
    const drift = Math.sin(i * 0.33) * 0.05 + 0.014;
    const o = price;
    const c = THREE.MathUtils.clamp(o + drift + (r() - 0.5) * 0.26, 0.3, 2.15);
    bars.push({ o, c, h: Math.max(o, c) + r() * 0.13, l: Math.min(o, c) - r() * 0.13 });
    price = c;
  }
  return bars;
}

/** A predicted path from "now" to the last bar: starts at the last known price, then follows its own idea. */
function predictionPath(start: number, f: (t: number) => number, z: number) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= N - PAST; i++) {
    const t = i / (N - PAST);
    pts.push(new THREE.Vector3(xAt(PAST - 1 + i), BASE + start + f(t), z));
  }
  return pts;
}

export default function StocksScene({ state }: SceneProps) {
  const { camera, size } = useThree();
  const root = useRef<THREE.Group>(null);
  const fit = useRef<THREE.Group>(null);
  const wasOn = useRef(false);

  const chart = useMemo(() => {
    const bars = buildSeries();
    const now = bars[PAST - 1].c;
    const group = new THREE.Group();

    const mat = new THREE.MeshStandardMaterial({ color: "#ffffff", metalness: 0.05, roughness: 0.65 });
    const box = new THREE.BoxGeometry(1, 1, 1);
    const bodies = new THREE.InstancedMesh(box, mat, N);
    const wicks = new THREE.InstancedMesh(box, mat, N);
    const up = new THREE.Color("#3E7C74");
    const down = new THREE.Color("#C8553D");
    bars.forEach((b, i) => {
      bodies.setColorAt(i, b.c >= b.o ? up : down);
      wicks.setColorAt(i, b.c >= b.o ? up : down);
    });
    bodies.frustumCulled = wicks.frustumCulled = false;
    group.add(bodies, wicks);

    const flat = (color: string, opacity: number) =>
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity, toneMapped: false, depthWrite: false, side: THREE.DoubleSide });

    // Price rules behind the bars.
    const W = N * STEP;
    const rules = new THREE.Mesh(
      mergeGeometries([0, 0.6, 1.2, 1.8, 2.4].map((y) => new THREE.PlaneGeometry(W, 0.008).translate(0, BASE + y, -0.2))),
      flat("#1B2A41", 0.16),
    );
    const nowLine = new THREE.Mesh(new THREE.PlaneGeometry(0.014, 2.5).translate(xAt(PAST - 1) + STEP / 2, BASE + 1.25, -0.15), flat("#1B2A41", 0.5));
    group.add(rules, nowLine);

    // Two models and the baseline.
    const a = predictionPath(now, (t) => Math.sin(t * 2.6) * 0.42, 0.14);
    const b = predictionPath(now, (t) => -0.3 * t + Math.sin(t * 5) * 0.12, 0.12);
    const tube = (pts: THREE.Vector3[], color: string) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.022, 8), flat(color, 1));
    const lineA = tube(a, "#A87B22");
    const lineB = tube(b, "#2E5E8C");

    // The range model A gives around its path widens with time.
    const pos: number[] = [];
    const idx: number[] = [];
    a.forEach((p, i) => {
      const w = 0.05 + (i / (a.length - 1)) * 0.36;
      pos.push(p.x, p.y + w, 0.02, p.x, p.y - w, 0.02);
      if (i < a.length - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    });
    const bandGeo = new THREE.BufferGeometry();
    bandGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    bandGeo.setIndex(idx);
    const band = new THREE.Mesh(bandGeo, flat("#C99A3B", 0.24));

    const dashes = new THREE.Mesh(
      mergeGeometries(Array.from({ length: N - PAST }, (_, i) => new THREE.BoxGeometry(STEP * 0.55, 0.02, 0.02).translate(xAt(PAST + i), BASE + now, 0.1))),
      flat("#1B2A41", 0.75),
    );
    const ahead = [band, dashes, lineB, lineA].map((mesh, i) => {
      mesh.renderOrder = 2 + i;
      mesh.frustumCulled = false;
      group.add(mesh);
      return { mesh, count: mesh.geometry.index!.count, opacity: (mesh.material as THREE.MeshBasicMaterial).opacity };
    });
    return { bars, group, bodies, wicks, ahead, nowLine };
  }, []);

  const cards = useMemo(
    () =>
      SHOTS.map(() => {
        const g = new THREE.Group();
        const basic = (color: string) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
        const frame = new THREE.Mesh(new THREE.PlaneGeometry(CARD_W + 0.24, CARD_H + 0.24), basic("#FBF8F2"));
        const edge = new THREE.Mesh(new THREE.PlaneGeometry(CARD_W + 0.26, CARD_H + 0.26), basic("#A9AFB8"));
        const shot = new THREE.Mesh(new THREE.PlaneGeometry(CARD_W, CARD_H), basic("#0f141b"));
        g.add(edge, frame, shot);
        return { g, parts: [edge, frame, shot], shot };
      }),
    [],
  );

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    const loaded = SHOTS.map((src, i) =>
      loader.load(src, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        const m = cards[i].shot.material as THREE.MeshBasicMaterial;
        m.map = tex;
        m.color.set("#ffffff");
        m.needsUpdate = true;
      }),
    );
    return () => loaded.forEach((t) => t.dispose());
  }, [cards]);

  const v = useMemo(() => ({ cam: new THREE.Vector3(), look: new THREE.Vector3(), o: new THREE.Object3D() }), []);

  useFrame(() => {
    const on = state.on > 0.001;
    if (root.current) root.current.visible = on;
    if (!on || !fit.current) {
      wasOn.current = false;
      return;
    }
    const p = state.p;
    const enter = ease(p, 0, 0.12);
    const exit = ease(p, 0.92, 1);

    // Fit the 7-unit-wide composition to the space beside the text, or to a narrow canvas.
    const DIST = 11;
    const visW = 2 * DIST * Math.tan(THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov / 2)) * (size.width / size.height);
    fit.current.scale.setScalar(Math.min(1, (visW * (size.width >= 900 ? 0.47 : 0.92)) / 7.2));

    // Bars: the past grows in first; the bars after "now" wait until the predictions are on the chart.
    const past = range(p, 0.02, 0.24) * (PAST + 5);
    const future = range(p, 0.64, 0.88) * (N - PAST + 3);
    chart.bars.forEach((b, i) => {
      const grow = i < PAST ? THREE.MathUtils.clamp((past - i) / 5, 0, 1) : THREE.MathUtils.clamp((future - (i - PAST)) / 3, 0, 1);
      const s = Math.max(0.0001, grow * (1 - exit));
      const lift = i < PAST ? s : 1 - exit; // past bars rise from the floor; new ones open in place
      v.o.position.set(xAt(i), BASE + ((b.o + b.c) / 2) * lift, 0);
      v.o.scale.set(0.1 * Math.min(1, s * 3), Math.max(0.025, Math.abs(b.c - b.o)) * s, 0.1 * Math.min(1, s * 3));
      v.o.updateMatrix();
      chart.bodies.setMatrixAt(i, v.o.matrix);
      v.o.position.y = BASE + ((b.h + b.l) / 2) * lift;
      v.o.scale.set(0.018 * Math.min(1, s * 3), (b.h - b.l) * s, 0.018);
      v.o.updateMatrix();
      chart.wicks.setMatrixAt(i, v.o.matrix);
    });
    chart.bodies.instanceMatrix.needsUpdate = true;
    chart.wicks.instanceMatrix.needsUpdate = true;

    const draw = range(p, 0.4, 0.6);
    chart.ahead.forEach(({ mesh, count, opacity }) => {
      mesh.visible = draw > 0;
      mesh.geometry.setDrawRange(0, Math.floor((count * draw) / 3) * 3);
      (mesh.material as THREE.MeshBasicMaterial).opacity = opacity * (1 - exit);
    });
    (chart.nowLine.material as THREE.MeshBasicMaterial).opacity = 0.5 * ease(p, 0.24, 0.32) * (1 - exit);

    // Screens: the front card slides out to the right and goes to the back of the stack.
    const front = ease(p, 0.3, 0.42) + ease(p, 0.54, 0.66) + ease(p, 0.78, 0.9);
    cards.forEach(({ g, parts }, k) => {
      const slot = (((k - front) % 3) + 3) % 3;
      const leaving = slot > 2 ? 3 - slot : 0; // 0 at the front, 1 once at the back
      const depth = slot > 2 ? leaving * 2 : slot;
      const swing = Math.sin(leaving * Math.PI);
      g.position.set(-0.3 + depth * 0.3 + swing * 1.2, CARD_Y + depth * 0.24 - (1 - enter) * 1.2 + exit * 0.8, -depth * 0.5);
      const alpha = enter * (1 - exit) * (1 - swing * 0.9);
      const order = leaving > 0 && leaving < 0.5 ? 30 : 20 - Math.round(depth * 4);
      parts.forEach((m, i) => {
        m.renderOrder = order * 4 + i;
        (m.material as THREE.MeshBasicMaterial).opacity = alpha;
      });
    });

    const yaw = -0.16 + p * 0.2 + stage.pointer.x * 0.08;
    v.cam.set(Math.sin(yaw) * DIST, 1.5 + stage.pointer.y * 0.25, Math.cos(yaw) * DIST);
    v.look.set(0, 0.75, 0);
    if (!wasOn.current) snapCamera(camera, v.cam, v.look);
    else driveCamera(camera, v.cam, v.look, 0.08);
    wasOn.current = true;
  });

  return (
    <group ref={root} visible={false}>
      <group ref={fit}>
        <primitive object={chart.group} />
        {cards.map((c, i) => (
          <primitive key={i} object={c.g} />
        ))}
      </group>
    </group>
  );
}
