"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SceneProps, driveCamera, snapCamera, rng } from "../shared";
import { ease, range } from "../stageStore";
import { buildCar, carMaterials, rivalGeometry } from "../models/f1car";

/**
 * 01 · Learning Driver Behaviour in Real Time
 * The hero car drives a glowing circuit as you scroll. A dashed 30 s forecast runs ahead
 * with ghost rings every 5 s; up to five nearby rivals are ringed and linked to it with
 * "influence" beams whose thickness is the learned strength. Telemetry panels draw in,
 * the real Pit Wall recording appears, then the car launches out of frame.
 */

const CIRCUIT: [number, number][] = [
  [0, 0], [22, -3], [38, 3], [44, 16], [36, 28], [20, 26], [12, 36], [-4, 40], [-20, 33], [-28, 18], [-24, 4], [-12, -4],
];
const TRACK_W = 3.6;
const N_RIVALS = 19;
const LINKS = 5;
const TEAM = ["#6E7A88", "#8C96A2", "#5E6A7A", "#9AA3AD", "#7B8593"]; // matte "scale model" greys; the hero car carries the colour
const SAGE = new THREE.Color("#3E7C74");

/** Soft elliptical contact shadow, drawn once. */
function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 128;
  const g = c.getContext("2d")!;
  g.translate(32, 64);
  g.scale(1, 2);
  const grd = g.createRadialGradient(0, 0, 2, 0, 0, 31);
  grd.addColorStop(0, "rgba(27,42,65,0.55)");
  grd.addColorStop(0.55, "rgba(27,42,65,0.22)");
  grd.addColorStop(1, "rgba(27,42,65,0)");
  g.fillStyle = grd;
  g.fillRect(-32, -32, 64, 64);
  return new THREE.CanvasTexture(c);
}

export default function F1Scene({ state }: SceneProps) {
  const { camera, size, viewport } = useThree();
  const root = useRef<THREE.Group>(null);
  const carRef = useRef<THREE.Group>(null);
  const wasOn = useRef(false);

  const curve = useMemo(() => {
    const c = new THREE.CatmullRomCurve3(
      CIRCUIT.map(([x, z]) => new THREE.Vector3(x * 1.7 - 14, 0, z * 1.7 - 30)),
      true,
      "centripetal",
    );
    c.arcLengthDivisions = 2000;
    return c;
  }, []);
  const trackLen = useMemo(() => curve.getLength(), [curve]);

  // ── Track ribbon with glowing edges, centre dashes and a "driven path" highlight ──
  const track = useMemo(() => {
    const N = 900;
    const pos = new Float32Array((N + 1) * 2 * 3);
    const uv = new Float32Array((N + 1) * 2 * 2);
    const idx: number[] = [];
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const p = curve.getPointAt(u);
      const t = curve.getTangentAt(u);
      const s = new THREE.Vector3().crossVectors(t, up).normalize();
      const l = p.clone().addScaledVector(s, TRACK_W / 2);
      const r = p.clone().addScaledVector(s, -TRACK_W / 2);
      pos.set([l.x, 0.01, l.z, r.x, 0.01, r.z], i * 6);
      uv.set([u, 0, u, 1], i * 4);
      if (i < N) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    geo.setIndex(idx);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { uFade: { value: 0 }, uCar: { value: 0 }, uLen: { value: trackLen }, uClear: { value: 0 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
      fragmentShader: /* glsl */ `
        uniform float uFade; uniform float uCar; uniform float uLen; uniform float uClear; varying vec2 vUv;
        void main(){
          vec3 asphalt = vec3(0.835,0.800,0.745);
          float edge = smoothstep(0.045,0.0,vUv.y) + smoothstep(0.955,1.0,vUv.y);
          float dash = step(0.5, fract(vUv.x*uLen/5.0)) * smoothstep(0.012,0.0,abs(vUv.y-0.5));
          float behind = uCar - vUv.x; behind = behind < 0.0 ? behind + 1.0 : behind;
          float driven = smoothstep(0.03,0.0,behind) * smoothstep(0.1,0.02,abs(vUv.y-0.5));
          vec3 navy = vec3(0.106,0.165,0.255);
          vec3 col = mix(asphalt, navy, clamp(edge + dash*0.35, 0.0, 1.0));
          col = mix(col, vec3(0.784,0.333,0.239), driven*0.85);
          float a = uFade;
          if (uClear > 0.0) a *= smoothstep(uClear * 0.78, uClear * 1.05, gl_FragCoord.x);
          gl_FragColor = vec4(col, a);
        }`,
    });
    return { geo, mat };
  }, [curve, trackLen]);

  // ── Hero car ──
  const hero = useMemo(() => {
    const mats = carMaterials("#C8553D");
    return { ...buildCar(mats), mats };
  }, []);

  // ── Rivals (instanced) ──
  const rivals = useMemo(() => {
    const geo = rivalGeometry();
    const mat = new THREE.MeshStandardMaterial({ color: "#ffffff", metalness: 0.1, roughness: 0.62 });
    const mesh = new THREE.InstancedMesh(geo, mat, N_RIVALS);
    const r = rng(7);
    const meta = Array.from({ length: N_RIVALS }, (_, i) => {
      const side = i % 2 ? 1 : -1;
      const off = (i < 6 ? (Math.floor(i / 2) + 1) * 0.026 * side + (i % 2 ? 0.009 : 0) : (i - 5) * 0.04 * (i % 3 === 0 ? -1 : 1)) + (r() - 0.5) * 0.003;
      return { off, lat: (r() - 0.5) * 2.2, wob: r() * 6, color: new THREE.Color(TEAM[i % TEAM.length]), strength: 0.55 + r() * 0.35 };
    });
    meta.forEach((m, i) => mesh.setColorAt(i, m.color));
    const shGeo = new THREE.PlaneGeometry(2.3, 5.6);
    shGeo.rotateX(-Math.PI / 2);
    const shTex = shadowTexture();
    const shadows = new THREE.InstancedMesh(shGeo, new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, toneMapped: false }), N_RIVALS);
    const heroShadow = new THREE.Mesh(shGeo, new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, toneMapped: false }));
    return { mesh, meta, shadows, heroShadow };
  }, []);

  // ── Ground: a fine printed dot grid that fades out around the action ──
  const ground = useMemo(() => {
    const geo = new THREE.PlaneGeometry(420, 420);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uCenter: { value: new THREE.Vector3() }, uFade: { value: 0 }, uClear: { value: 0 } },
      vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uCenter; uniform float uFade; uniform float uClear; varying vec3 vW;
        void main(){
          // Minor: a fine dot every 2 units, drawn at a constant ~1.5 px like printed graph paper.
          vec2 c = vW.xz / 2.0;
          vec2 fw = max(fwidth(c), vec2(1e-4));
          float px = length((fract(c) - 0.5) / fw);
          float dotv = 1.0 - smoothstep(0.7, 1.5, px);
          dotv *= smoothstep(0.35, 0.08, max(fw.x, fw.y));           // drop where they would alias
          // Major: small survey crosses every 10 units.
          vec2 C = vW.xz / 10.0;
          vec2 FW = max(fwidth(C), vec2(1e-4));
          vec2 q = abs(fract(C) - 0.5) / FW;
          float arm = 6.0;
          float crs = max((1.0 - smoothstep(0.4, 1.0, q.x)) * step(q.y, arm), (1.0 - smoothstep(0.4, 1.0, q.y)) * step(q.x, arm));
          crs *= smoothstep(0.08, 0.02, max(FW.x, FW.y));
          float fall = smoothstep(60.0, 6.0, distance(vW.xz, uCenter.xz));
          float a = max(dotv * 0.34, crs * 0.38) * fall * uFade;
          if (uClear > 0.0) a *= smoothstep(uClear * 0.8, uClear * 1.05, gl_FragCoord.x); // keep the text column clean
          if (a < 0.003) discard;
          gl_FragColor = vec4(0.106,0.165,0.255, a);
        }`,
    });
    return { geo, mat };
  }, []);

  // ── Forecast dashes + ghost rings + influence beams + affecting rings ──
  const fx = useMemo(() => {
    const dashGeo = new THREE.BoxGeometry(0.14, 0.04, 0.9);
    const dashMat = new THREE.MeshBasicMaterial({ color: "#C8553D", transparent: true, toneMapped: false });
    const dashes = new THREE.InstancedMesh(dashGeo, dashMat, 34);
    const ringGeo = new THREE.TorusGeometry(1.15, 0.035, 8, 64);
    ringGeo.rotateX(Math.PI / 2);
    const ghosts = Array.from({ length: 6 }, () => new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: "#C8553D", transparent: true, toneMapped: false })));
    const beamGeo = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true);
    beamGeo.translate(0, 0.5, 0);
    const beams = Array.from({ length: LINKS }, () => new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: "#3E7C74", transparent: true, toneMapped: false, depthWrite: false })));
    const affGeo = new THREE.TorusGeometry(1.9, 0.04, 8, 64);
    affGeo.rotateX(Math.PI / 2);
    const aff = Array.from({ length: LINKS }, () => new THREE.Mesh(affGeo, new THREE.MeshBasicMaterial({ color: "#3E7C74", transparent: true, toneMapped: false })));
    return { dashes, ghosts, beams, aff };
  }, []);

  // ── Telemetry panels (speed, throttle, brake probability, gear) ──
  const panels = useMemo(() => {
    const group = new THREE.Group();
    const defs = [
      { name: "speed", color: "#1B2A41", f: (t: number) => 0.55 + 0.35 * Math.sin(t * 6.3 + 1) * Math.sin(t * 2.1 + 0.4) + 0.1 * Math.sin(t * 17) },
      { name: "throttle", color: "#3E7C74", f: (t: number) => ((Math.sin(t * 9.4) > -0.55 ? 1 : 0) * 0.9 + 0.05) },
      { name: "brake", color: "#C8553D", f: (t: number) => Math.max(0, Math.exp(-Math.pow((t - 0.16) * 30, 2)) + Math.exp(-Math.pow((t - 0.48) * 30, 2))) * 0.9 + 0.04 },
      { name: "gear", color: "#A87B22", f: (t: number) => Math.round(4 + 3 * Math.sin(t * 5.1 - 1.2)) / 8 },
    ];
    const lines = defs.map((d, k) => {
      const N = 140;
      const pts = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        const t = i / (N - 1);
        pts.set([t * 3.6 - 1.8, d.f(t) * 1.0 - 0.5, 0.01], i * 3);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pts, 3));
      const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: d.color, transparent: true, toneMapped: false }));
      const bg = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 1.45), new THREE.MeshBasicMaterial({ color: "#FBF8F2", transparent: true, opacity: 0.92 }));
      const frame = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.PlaneGeometry(4.1, 1.45)),
        new THREE.LineBasicMaterial({ color: "#1B2A41", transparent: true, opacity: 0.25 }),
      );
      const g = new THREE.Group();
      g.add(bg, frame, line);
      g.position.set((k % 2) * 4.4 - 2.2, -Math.floor(k / 2) * 1.7, 0);
      group.add(g);
      return { line, N, bg, frame };
    });
    return { group, lines };
  }, []);

  // ── Pit Wall recording on a floating screen ──
  const screen = useMemo(() => {
    const video = document.createElement("video");
    video.src = "/media/pitwall.mp4";
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.crossOrigin = "anonymous";
    video.preload = "none";
    const tex = new THREE.VideoTexture(video);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.32), mat);
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(6.7, 3.62)), new THREE.LineBasicMaterial({ color: "#1B2A41", transparent: true, toneMapped: false }));
    const card = new THREE.Mesh(new THREE.PlaneGeometry(6.7, 3.62), new THREE.MeshBasicMaterial({ color: "#FBF8F2", transparent: true, toneMapped: false }));
    card.position.z = -0.01;
    const g = new THREE.Group();
    g.add(card, mesh, frame);
    return { video, mat, frame, card, g };
  }, []);
  useEffect(() => () => screen.video.pause(), [screen]);

  // ── Exit streaks ──
  const streaks = useMemo(() => {
    const N = 160;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 6), 3));
    const mat = new THREE.LineBasicMaterial({ color: "#1B2A41", transparent: true, toneMapped: false });
    const r = rng(3);
    const seeds = Array.from({ length: N }, () => ({ s: (r() - 0.5) * 5, y: r() * 1.6 + 0.1, back: r() * 16, len: 1 + r() * 4 }));
    return { geo, mat, seeds, line: new THREE.LineSegments(geo, mat) };
  }, []);

  const v = useMemo(
    () => ({
      p: new THREE.Vector3(), t: new THREE.Vector3(), s: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0),
      cam: new THREE.Vector3(), look: new THREE.Vector3(), tmp: new THREE.Vector3(), tmp2: new THREE.Vector3(),
      m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), sc: new THREE.Vector3(1, 1, 1),
      k1: new THREE.Vector3(), k2: new THREE.Vector3(), k3: new THREE.Vector3(),
    }),
    [],
  );

  const frameAt = (u: number, lat = 0) => {
    const uu = ((u % 1) + 1) % 1;
    curve.getPointAt(uu, v.p);
    curve.getTangentAt(uu, v.t);
    v.s.crossVectors(v.t, v.up).normalize();
    v.p.addScaledVector(v.s, lat);
    return v.p;
  };

  const ndc = useMemo(() => new THREE.Vector3(), []);

  useFrame((st) => {
    const on = state.on > 0.001;
    if (root.current) root.current.visible = on;
    if (!on) {
      if (wasOn.current && !screen.video.paused) screen.video.pause();
      wasOn.current = false;
      return;
    }
    const p = state.p;
    const time = st.clock.elapsedTime;

    // Car progress: steady laps, then a launch that accelerates away.
    const base = 0.02 + range(p, 0, 0.86) * 0.62;
    const launch = range(p, 0.86, 1);
    const carU = base + launch * launch * 0.12;
    frameAt(carU);
    const P = v.k1.copy(v.p);
    const T = v.k2.copy(v.t);
    const S = v.k3.copy(v.s);

    const car = carRef.current!;
    car.position.copy(P);
    v.tmp.copy(P).add(T);
    car.lookAt(v.tmp);
    hero.wheels.forEach((w) => (w.rotation.x = time * 14 + carU * 400));

    const fadeIn = ease(p, 0, 0.06);
    const fadeOut = 1 - ease(p, 0.93, 1);
    track.mat.uniforms.uFade.value = fadeIn * fadeOut;
    ground.mat.uniforms.uFade.value = fadeIn * fadeOut;
    ground.mat.uniforms.uCenter.value.copy(P);
    ground.mat.uniforms.uClear.value = size.width >= 900 ? size.width * 0.46 * viewport.dpr : 0;
    track.mat.uniforms.uClear.value = ground.mat.uniforms.uClear.value;
    rivals.heroShadow.position.set(P.x, 0.015, P.z);
    rivals.heroShadow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), T);
    (rivals.heroShadow.material as THREE.MeshBasicMaterial).opacity = fadeIn * fadeOut;
    track.mat.uniforms.uCar.value = ((carU % 1) + 1) % 1;

    // Rivals around the hero car.
    const rivalsOn = ease(p, 0.1, 0.18) * (1 - ease(p, 0.84, 0.9));
    const near: { i: number; d: number; pos: THREE.Vector3 }[] = [];
    const narrow = size.width / size.height < 1.2;
    const tanHalf = Math.tan(THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov / 2));
    const aspect = size.width / size.height;
    rivals.meta.forEach((m, i) => {
      const u = base + m.off + Math.sin(time * 0.3 + m.wob) * 0.0012;
      frameAt(u, m.lat);
      const pos = v.p.clone();
      v.q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), v.t);
      // Keep the text column clear: shrink rivals that would sit under it or right against the lens.
      ndc.copy(pos).project(camera);
      let vis = THREE.MathUtils.smoothstep(pos.distanceTo(camera.position), 5, 9);
      if (size.width >= 900) vis *= THREE.MathUtils.smoothstep(ndc.x, -0.12, 0.12);
      const sc = rivalsOn * vis;
      v.sc.setScalar(sc < 0.01 ? 0.0001 : sc);
      v.m.compose(pos, v.q, v.sc);
      rivals.mesh.setMatrixAt(i, v.m);
      v.m.compose(v.tmp2.set(pos.x, 0.012, pos.z), v.q, v.sc);
      rivals.shadows.setMatrixAt(i, v.m);
      const d = pos.distanceTo(P);
      if (d < 26 && sc > 0.6 && ndc.z < 1 && Math.abs(ndc.y) < 0.95 && ndc.x < 0.98 && (size.width < 900 || ndc.x > -0.05)) near.push({ i, d, pos });
    });
    rivals.mesh.instanceMatrix.needsUpdate = true;
    rivals.shadows.instanceMatrix.needsUpdate = true;
    near.sort((a, b) => a.d - b.d);

    // Forecast: dashes + ghost rings ahead of the car.
    const fc = ease(p, 0.2, 0.3) * (1 - ease(p, 0.84, 0.88));
    const ahead = 30 / trackLen; // ~30 units ahead per dash run
    for (let i = 0; i < 34; i++) {
      const u = carU + 0.004 + (i / 34) * ahead * 2.2;
      frameAt(u, Math.sin(i * 0.25 + time * 0.5) * 0.25);
      v.q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), v.t);
      v.sc.setScalar(i % 2 === 0 && fc > 0.01 ? Math.min(1, fc * 1.2) : 0.0001);
      v.m.compose(v.tmp.set(v.p.x, 0.08, v.p.z), v.q, v.sc);
      fx.dashes.setMatrixAt(i, v.m);
    }
    fx.dashes.instanceMatrix.needsUpdate = true;
    fx.ghosts.forEach((g, k) => {
      const u = carU + 0.004 + ((k + 1) / 6) * ahead * 2.2;
      frameAt(u);
      g.position.set(v.p.x, 0.1, v.p.z);
      const pulse = 1 + Math.sin(time * 3 - k) * 0.06;
      g.scale.setScalar(pulse * (1 - k * 0.07));
      (g.material as THREE.MeshBasicMaterial).opacity = fc * (0.9 - k * 0.12);
    });

    // Influence: up to five nearest cars, ringed and linked by beams sized by strength.
    const inf = ease(p, 0.42, 0.52) * (1 - ease(p, 0.84, 0.88));
    for (let k = 0; k < LINKS; k++) {
      const beam = fx.beams[k];
      const ring = fx.aff[k];
      const n = near[k];
      if (!n || inf < 0.01) {
        beam.visible = ring.visible = false;
        continue;
      }
      beam.visible = ring.visible = true;
      const m = rivals.meta[n.i];
      const a = v.tmp.set(P.x, 0.9, P.z);
      const b = v.tmp2.set(n.pos.x, 0.9, n.pos.z);
      const len = a.distanceTo(b);
      beam.position.copy(a);
      beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      const w = (0.03 + m.strength * 0.09) * (0.85 + Math.sin(time * 4 + k) * 0.15);
      beam.scale.set(w, len, w);
      (beam.material as THREE.MeshBasicMaterial).opacity = inf * (0.35 + m.strength * 0.6);
      
      ring.position.set(n.pos.x, 0.12, n.pos.z);
      ring.scale.setScalar(0.9 + Math.sin(time * 3 + k) * 0.05);
      (ring.material as THREE.MeshBasicMaterial).opacity = inf;
      (ring.material as THREE.MeshBasicMaterial).color.copy(SAGE);
    }

    // Telemetry panels: draw in during the side view, face the camera.
    const tel = ease(p, 0.3, 0.36) * (1 - ease(p, 0.56, 0.62));
    const draw = range(p, 0.3, 0.55);
    panels.group.visible = tel > 0.01;
    if (panels.group.visible) {
      panels.group.position.copy(P).addScaledVector(v.up, narrow ? 3.4 : 3.1).addScaledVector(T, narrow ? 0 : 0.8).addScaledVector(S, -1.5);
      panels.group.quaternion.copy(camera.quaternion);
      const depth = Math.max(4, panels.group.position.distanceTo(camera.position));
      const visW = 2 * depth * tanHalf * aspect;
      const ps = Math.min(0.55, (visW * (narrow ? 0.85 : 0.32)) / 8.5);
      panels.group.scale.setScalar(ps * (0.9 + tel * 0.1));
      panels.lines.forEach((l, k) => {
        l.line.geometry.setDrawRange(0, Math.max(2, Math.floor(l.N * Math.min(1, draw * 1.25 - k * 0.06))));
        (l.line.material as THREE.LineBasicMaterial).opacity = tel;
        (l.bg.material as THREE.MeshBasicMaterial).opacity = tel * 0.92;
        (l.frame.material as THREE.LineBasicMaterial).opacity = tel * 0.3;
      });
    }

    // Pit Wall screen (real recording) during the top-down phase.
    const scr = ease(p, 0.6, 0.66) * (1 - ease(p, 0.8, 0.85));
    screen.g.visible = scr > 0.01;
    if (screen.g.visible) {
      if (screen.video.paused) screen.video.play().catch(() => {});
      camera.getWorldDirection(v.tmp);
      screen.g.position.copy(camera.position).addScaledVector(v.tmp, 12);
      v.tmp2.set(1, 0, 0).applyQuaternion(camera.quaternion);
      const sW = 2 * 12 * tanHalf * aspect;
      const sS = Math.min(1, (sW * (narrow ? 0.88 : 0.42)) / 6.7);
      screen.g.position.addScaledVector(v.tmp2, narrow ? 0 : 0.4);
      v.tmp2.set(0, 1, 0).applyQuaternion(camera.quaternion);
      screen.g.position.addScaledVector(v.tmp2, narrow ? 12 * tanHalf * 0.45 : 1.4);
      screen.g.quaternion.copy(camera.quaternion);
      screen.g.scale.setScalar(sS * (0.85 + scr * 0.15));
      screen.mat.opacity = scr;
      (screen.frame.material as THREE.LineBasicMaterial).opacity = scr * 0.5;
      (screen.card.material as THREE.MeshBasicMaterial).opacity = scr;
    } else if (!screen.video.paused) screen.video.pause();

    // Exit streaks while launching.
    streaks.line.visible = launch > 0.01;
    if (streaks.line.visible) {
      const arr = streaks.geo.attributes.position as THREE.BufferAttribute;
      streaks.seeds.forEach((sd, i) => {
        const back = (sd.back + time * 40) % 16;
        const a = v.tmp.copy(P).addScaledVector(T, -back).addScaledVector(S, sd.s);
        a.y = sd.y;
        const b = v.tmp2.copy(a).addScaledVector(T, -sd.len * (0.5 + launch * 2));
        arr.setXYZ(i * 2, a.x, a.y, a.z);
        arr.setXYZ(i * 2 + 1, b.x, b.y, b.z);
      });
      arr.needsUpdate = true;
      streaks.mat.opacity = Math.sin(launch * Math.PI) * 0.35;
    }

    // Camera choreography: car passes the camera → chase → side orbit → top-down → hold while it launches.
    const chase = v.cam.copy(P).addScaledVector(T, -10).addScaledVector(v.up, 3.4).addScaledVector(S, 0.5);
    const sideC = v.tmp.copy(P).addScaledVector(S, 9).addScaledVector(v.up, 2).addScaledVector(T, -1.5);
    const topC = v.tmp2.copy(P).addScaledVector(v.up, 26).addScaledVector(S, 5).addScaledVector(T, -9);
    const w1 = ease(p, 0.28, 0.38);
    const w2 = ease(p, 0.56, 0.66);
    const w3 = ease(p, 0.8, 0.86);
    const camTarget = new THREE.Vector3().copy(chase).lerp(sideC, w1).lerp(topC, w2).lerp(chase, w3);
    const lookTarget = new THREE.Vector3().copy(P).addScaledVector(T, 6 * (1 - w1) + 9 * w2);
    // Intro: the camera waits ahead of the car and lets it drive past.
    const intro = 1 - ease(p, 0.02, 0.1);
    if (intro > 0) {
      const waitPos = frameAt(base + 0.02, 3.5).clone().setY(1.2);
      camTarget.lerp(waitPos, intro);
      lookTarget.lerp(P, intro);
    }
    if (!wasOn.current) snapCamera(camera, camTarget, lookTarget);
    else if (launch < 0.02) driveCamera(camera, camTarget, lookTarget, 0.1);
    else driveCamera(camera, camera.position, lookTarget.copy(P), 0.06);
    wasOn.current = true;
  });

  return (
    <group ref={root} visible={false}>
      <mesh geometry={track.geo} material={track.mat} frustumCulled={false} />
      <mesh geometry={ground.geo} material={ground.mat} position={[0, -0.03, 0]} frustumCulled={false} renderOrder={-1} />
      <primitive object={rivals.heroShadow} />
      <primitive object={rivals.shadows} frustumCulled={false} />
      <group ref={carRef}>
        <primitive object={hero.car} />
      </group>
      <primitive object={rivals.mesh} frustumCulled={false} />
      <primitive object={fx.dashes} frustumCulled={false} />
      {fx.ghosts.map((g, i) => (
        <primitive key={`g${i}`} object={g} />
      ))}
      {fx.beams.map((b, i) => (
        <primitive key={`b${i}`} object={b} />
      ))}
      {fx.aff.map((a, i) => (
        <primitive key={`a${i}`} object={a} />
      ))}
      <primitive object={panels.group} />
      <primitive object={screen.g} />
      <primitive object={streaks.line} frustumCulled={false} />
    </group>
  );
}
