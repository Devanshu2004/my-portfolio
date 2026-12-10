"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import landDots from "@/content/generated/landDots.json";
import { SceneProps, POINT_FRAG, driveCamera, snapCamera, rng } from "../shared";
import { ease, range, stage } from "../stageStore";

/**
 * 03 · US Military Gambling Investigation
 * PDF pages fall in, an amber OCR scanline reads them, their glyphs fly out into a SQL
 * table, and the table wraps into a dot-matrix globe turned to East Asia where 37 light
 * columns rise (heights illustrative) and the top locations flare.
 */

const R = 5;
const LON0 = 128;
const LAT0 = 28;
const GLOBE_Y = 2.6;

function sphere(lon: number, lat: number, r = R) {
  const la = (lat * Math.PI) / 180;
  const lo = ((lon - LON0) * Math.PI) / 180;
  const v = new THREE.Vector3(Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo));
  const t = (LAT0 * Math.PI) / 180;
  const y = v.y * Math.cos(t) - v.z * Math.sin(t);
  const z = v.y * Math.sin(t) + v.z * Math.cos(t);
  return new THREE.Vector3(v.x * r, y * r + GLOBE_Y, z * r);
}

// Illustrative clusters (not exact sites): most in East Asia, the rest in Europe and the Middle East.
const CLUSTERS: [number, number, number][] = [
  [139.4, 35.6, 6], [127.7, 26.4, 4], [127.0, 37.1, 6], [130.2, 33.4, 3], [141.2, 40.6, 2], [144.8, 13.5, 1],
  [8.2, 49.6, 5], [12.4, 45.8, 2], [14.2, 40.9, 1], [-6.2, 36.6, 1],
  [50.5, 26.1, 2], [47.9, 29.3, 2], [35.4, 37.0, 1], [43.1, 11.6, 1],
];

function docTexture(seed: number) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 330;
  const g = c.getContext("2d")!;
  const r = rng(seed);
  g.fillStyle = "#e9e4d8";
  g.fillRect(0, 0, 256, 330);
  g.fillStyle = "#3b3b3b";
  g.fillRect(22, 22, 120, 10);
  for (let y = 48; y < 300; y += 11) {
    if (r() < 0.12) {
      y += 8;
      continue;
    }
    const w = 140 + r() * 80;
    g.globalAlpha = 0.55;
    g.fillRect(22, y, w, 4);
  }
  g.globalAlpha = 0.5;
  g.strokeStyle = "#3b3b3b";
  for (let x = 22; x <= 234; x += 53) g.strokeRect(x, 220, 53, 70);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function GamblingScene({ state }: SceneProps) {
  const { camera } = useThree();
  const root = useRef<THREE.Group>(null);
  const wasOn = useRef(false);

  const pages = useMemo(() => {
    const geo = new THREE.PlaneGeometry(4.2, 5.4);
    const r = rng(21);
    return Array.from({ length: 8 }, (_, i) => {
      const mat = new THREE.MeshStandardMaterial({ map: docTexture(i + 3), roughness: 0.9, transparent: true, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(geo, mat);
      const rest = new THREE.Vector3((i - 3.5) * 0.5, GLOBE_Y + (r() - 0.5) * 0.4, -i * 0.12);
      const rot = (r() - 0.5) * 0.35;
      return { mesh, mat, rest, rot, delay: i * 0.08 };
    });
  }, []);

  const scan = useMemo(() => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.06), new THREE.MeshBasicMaterial({ color: "#C8553D", transparent: true, toneMapped: false }));
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.7), new THREE.MeshBasicMaterial({ color: "#C8553D", transparent: true, opacity: 0.1, toneMapped: false, depthWrite: false }));
    const g = new THREE.Group();
    g.add(glow, m);
    return { g, m, glow };
  }, []);

  const dots = useMemo(() => {
    const ll = landDots as number[];
    const N = ll.length / 2;
    const aPage = new Float32Array(N * 3);
    const aGrid = new Float32Array(N * 3);
    const aGlobe = new Float32Array(N * 3);
    const aRand = new Float32Array(N);
    const r = rng(9);
    const COLS = 86;
    const rows = Math.ceil(N / COLS);
    for (let i = 0; i < N; i++) {
      // page: text rows of the front page
      const row = Math.floor(r() * 30);
      aPage.set([(r() - 0.5) * 3.4, GLOBE_Y + 2.2 - row * 0.15, 0.12], i * 3);
      const c = i % COLS;
      const rr = Math.floor(i / COLS);
      aGrid.set([(c - COLS / 2) * 0.15, GLOBE_Y + (rows / 2 - rr) * 0.15, 0], i * 3);
      const s = sphere(ll[i * 2], ll[i * 2 + 1]);
      aGlobe.set([s.x, s.y, s.z], i * 3);
      aRand[i] = r();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(aPage.slice(), 3));
    geo.setAttribute("aPage", new THREE.BufferAttribute(aPage, 3));
    geo.setAttribute("aGrid", new THREE.BufferAttribute(aGrid, 3));
    geo.setAttribute("aGlobe", new THREE.BufferAttribute(aGlobe, 3));
    geo.setAttribute("aRand", new THREE.BufferAttribute(aRand, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: {
        uAB: { value: 0 }, uBC: { value: 0 }, uOn: { value: 0 }, uExit: { value: 0 }, uTime: { value: 0 },
        uPR: { value: Math.min(window.devicePixelRatio, 1.75) },
      },
      vertexShader: /* glsl */ `
        attribute vec3 aPage; attribute vec3 aGrid; attribute vec3 aGlobe; attribute float aRand;
        uniform float uAB; uniform float uBC; uniform float uOn; uniform float uExit; uniform float uTime; uniform float uPR;
        varying vec3 vColor; varying float vAlpha;
        void main(){
          float ab = clamp(uAB*1.5 - aRand*0.5, 0.0, 1.0); ab = ab*ab*(3.0-2.0*ab);
          float bc = clamp(uBC*1.5 - aRand*0.5, 0.0, 1.0); bc = bc*bc*(3.0-2.0*bc);
          vec3 p = mix(mix(aPage, aGrid, ab), aGlobe, bc);
          // arc a little out of plane while flying
          p.z += sin(ab*3.14159)*2.0*(aRand-0.3) + sin(bc*3.14159)*1.5;
          vec3 n = normalize(aGlobe - vec3(0.0, ${GLOBE_Y.toFixed(1)}, 0.0));
          p += n * uExit * (2.0 + aRand*10.0);
          vec4 mv = modelViewMatrix*vec4(p,1.0); gl_Position = projectionMatrix*mv;
          vec3 ink = vec3(0.106,0.165,0.255); vec3 amber = vec3(0.659,0.482,0.133); vec3 globe = vec3(0.243,0.486,0.455);
          vColor = mix(mix(ink, amber, ab), globe, bc);
          float back = smoothstep(-1.5, 2.0, (p.z) );
          vAlpha = uOn * mix(1.0, 0.25 + back*0.75, bc) * (1.0 - uExit);
          gl_PointSize = uPR * (26.0 / -mv.z) * (1.0 + bc*0.3);
        }`,
      fragmentShader: POINT_FRAG,
    });
    return { geo, mat };
  }, []);

  const cols = useMemo(() => {
    const geo = new THREE.CylinderGeometry(0.05, 0.05, 1, 8, 1, true);
    geo.translate(0, 0.5, 0);
    const mat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, toneMapped: false, depthWrite: false });
    const mesh = new THREE.InstancedMesh(geo, mat, 37);
    const r = rng(17);
    const meta: { pos: THREE.Vector3; n: THREE.Vector3; h: number; delay: number; top: boolean }[] = [];
    CLUSTERS.forEach(([lon, lat, count]) => {
      for (let k = 0; k < count; k++) {
        const pos = sphere(lon + (r() - 0.5) * 2.2, lat + (r() - 0.5) * 1.6);
        const n = pos.clone().sub(new THREE.Vector3(0, GLOBE_Y, 0)).normalize();
        const eastAsia = lon > 120;
        meta.push({ pos, n, h: (eastAsia ? 1.2 : 0.5) + r() * (eastAsia ? 2.2 : 0.9), delay: r() * 0.6, top: false });
      }
    });
    [...meta].sort((a, b) => b.h - a.h).slice(0, 6).forEach((m) => (m.top = true));
    meta.forEach((m, i) => mesh.setColorAt(i, new THREE.Color(m.top ? "#C8553D" : "#C99A3B")));
    return { mesh, meta, mat };
  }, []);

  const v = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), s: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0), cam: new THREE.Vector3(), look: new THREE.Vector3() }), []);
  const globeGroup = useRef<THREE.Group>(null);

  useFrame((st) => {
    const on = state.on > 0.001;
    if (root.current) root.current.visible = on;
    if (!on) {
      wasOn.current = false;
      return;
    }
    const p = state.p;
    const time = stage.motion ? st.clock.elapsedTime : 0;

    // Pages fall in, then fade as their glyphs leave.
    const pageFade = 1 - ease(p, 0.36, 0.46);
    pages.forEach((pg) => {
      const f = ease(p, 0.02 + pg.delay * 0.5, 0.16 + pg.delay * 0.5);
      pg.mesh.position.set(pg.rest.x, pg.rest.y + (1 - f) * 12, pg.rest.z);
      pg.mesh.rotation.set(0, 0, pg.rot * (1 - f * 0.6) + (1 - f) * 1.2);
      pg.mat.opacity = f * pageFade;
      pg.mesh.visible = f > 0.01 && pageFade > 0.01;
    });
    const scanOn = ease(p, 0.16, 0.2) * (1 - ease(p, 0.36, 0.42));
    scan.g.visible = scanOn > 0.01;
    const sweep = ((p - 0.16) / 0.07) % 1;
    scan.g.position.set(pages[7].rest.x * 0 + (pages[0].rest.x + pages[7].rest.x) / 2, GLOBE_Y + 2.6 - Math.abs(sweep) * 5.2, 0.4);
    (scan.m.material as THREE.MeshBasicMaterial).opacity = scanOn;
    (scan.glow.material as THREE.MeshBasicMaterial).opacity = scanOn * 0.15;

    // Glyph dots: page → table → globe → scatter.
    dots.mat.uniforms.uOn.value = ease(p, 0.26, 0.34);
    dots.mat.uniforms.uAB.value = range(p, 0.34, 0.5);
    dots.mat.uniforms.uBC.value = range(p, 0.52, 0.68);
    dots.mat.uniforms.uExit.value = ease(p, 0.88, 1);
    dots.mat.uniforms.uTime.value = time;

    if (globeGroup.current) globeGroup.current.rotation.y = Math.sin(time * 0.15) * 0.08 * ease(p, 0.6, 0.7);

    // Light columns rise; the top six flare.
    const grow = range(p, 0.66, 0.84);
    const flare = ease(p, 0.82, 0.88);
    const colsOff = 1 - ease(p, 0.88, 0.94);
    cols.meta.forEach((m, i) => {
      const g = ease(grow, m.delay * 0.6, m.delay * 0.6 + 0.4);
      const pulse = m.top ? 1 + flare * (0.6 + Math.sin(time * 5 + i) * 0.25) : 1;
      v.q.setFromUnitVectors(v.up, m.n);
      v.s.set(pulse, Math.max(0.0001, g * m.h * pulse * colsOff), pulse);
      v.m.compose(m.pos, v.q, v.s);
      cols.mesh.setMatrixAt(i, v.m);
    });
    cols.mesh.instanceMatrix.needsUpdate = true;
    cols.mat.opacity = 0.9 * colsOff;

    // Camera: frontal on the pages, pull back for the table, settle on the globe.
    const pull = ease(p, 0.36, 0.52);
    const globeIn = ease(p, 0.58, 0.8);
    v.cam.set(Math.sin(p * 1.2 - 0.5) * 3, GLOBE_Y + 1 - globeIn * 0.5, 11 + pull * 6 - globeIn * 3);
    v.look.set(0, GLOBE_Y, 0);
    if (!wasOn.current) snapCamera(camera, v.cam, v.look);
    else driveCamera(camera, v.cam, v.look, 0.08);
    wasOn.current = true;
  });

  return (
    <group ref={root} visible={false}>
      {pages.map((pg, i) => (
        <primitive key={i} object={pg.mesh} />
      ))}
      <primitive object={scan.g} />
      <group ref={globeGroup} position={[0, 0, 0]}>
        <points geometry={dots.geo} material={dots.mat} frustumCulled={false} />
        <primitive object={cols.mesh} frustumCulled={false} />
      </group>
    </group>
  );
}
