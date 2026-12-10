"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SceneProps, POINT_FRAG, driveCamera, snapCamera, rng } from "../shared";
import { ease, range, stage } from "../stageStore";
import { useFaceData } from "./FaceScene";

/**
 * 05 · AI Interview System
 * The AI interviewer sits in a call window. A candidate's head casts gaze rays onto a
 * screen where a heatmap builds up; tracking brackets flash red when the gaze leaves the
 * screen. Résumé cards break into dots that settle into an embedding cloud, and a job
 * description card links to its nearest matches.
 */

const GW = 24;
const GH = 14;
const SCREEN = new THREE.Vector3(2.6, 0.9, -1.2);
const SW = 5.2;
const SH = 3.0;

function card(color: string, seed: number) {
  const c = document.createElement("canvas");
  c.width = 200;
  c.height = 260;
  const g = c.getContext("2d")!;
  const r = rng(seed);
  g.fillStyle = color;
  g.fillRect(0, 0, 200, 260);
  g.fillStyle = "rgba(0,0,0,0.55)";
  g.fillRect(16, 18, 90, 10);
  for (let y = 44; y < 240; y += 12) g.fillRect(16, y, 100 + r() * 70, 4);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export default function InterviewScene({ state }: SceneProps) {
  const { camera } = useThree();
  const root = useRef<THREE.Group>(null);
  const wasOn = useRef(false);
  const faceData = useFaceData();

  const call = useMemo(() => {
    const g = new THREE.Group();
    const w = 3.0;
    const h = 2.0;
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: "#FBF8F2", transparent: true }));
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(w, h)), new THREE.LineBasicMaterial({ color: "#1B2A41", transparent: true, toneMapped: false }));
    const pos = new Float32Array(faceData.verts.length * 3);
    faceData.verts.forEach((p, i) => pos.set([p.x * 0.085, p.y * 0.085, 0.05 + p.z * 0.02], i * 3));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: "#3E7C74", size: 0.03, transparent: true, toneMapped: false }));
    const rec = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), new THREE.MeshBasicMaterial({ color: "#C8553D", transparent: true, toneMapped: false }));
    rec.position.set(-w / 2 + 0.2, h / 2 - 0.2, 0.02);
    g.add(bg, frame, pts, rec);
    return { g, bg, frame, pts, rec };
  }, [faceData]);

  const head = useMemo(() => {
    const g = new THREE.Group();
    const geo = new THREE.IcosahedronGeometry(1, 1);
    geo.scale(0.82, 1.08, 0.92);
    const wire = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: "#1B2A41", transparent: true, toneMapped: false }));
    const fill = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#EBE4D7", transparent: true, opacity: 0.75 }));
    const eyeGeo = new THREE.SphereGeometry(0.07, 12, 8);
    const eyeMat = new THREE.MeshBasicMaterial({ color: "#C8553D", toneMapped: false });
    const eL = new THREE.Mesh(eyeGeo, eyeMat);
    const eR = new THREE.Mesh(eyeGeo, eyeMat);
    eL.position.set(-0.28, 0.18, 0.82);
    eR.position.set(0.28, 0.18, 0.82);
    g.add(fill, wire, eL, eR);
    g.position.set(-3.4, 0.2, 1.6);
    // tracking brackets
    const b = 1.5;
    const L = 0.45;
    const bp: number[] = [];
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sy]) => {
      bp.push(sx * b, sy * b * 1.15, 0, sx * b - sx * L, sy * b * 1.15, 0);
      bp.push(sx * b, sy * b * 1.15, 0, sx * b, sy * b * 1.15 - sy * L, 0);
    });
    const bgeo = new THREE.BufferGeometry();
    bgeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(bp), 3));
    const brackets = new THREE.LineSegments(bgeo, new THREE.LineBasicMaterial({ color: "#3E7C74", transparent: true, toneMapped: false }));
    brackets.position.copy(g.position).add(new THREE.Vector3(0, 0, 0.9));
    return { g, wire, fill, eL, eR, brackets };
  }, []);

  const screen = useMemo(() => {
    const g = new THREE.Group();
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(SW, SH)), new THREE.LineBasicMaterial({ color: "#1B2A41", transparent: true, toneMapped: false }));
    const cells = new THREE.InstancedMesh(new THREE.PlaneGeometry(SW / GW - 0.02, SH / GH - 0.02), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, toneMapped: false, depthWrite: false }), GW * GH);
    const m = new THREE.Matrix4();
    for (let y = 0; y < GH; y++)
      for (let x = 0; x < GW; x++) {
        m.makeTranslation((x + 0.5) * (SW / GW) - SW / 2, (y + 0.5) * (SH / GH) - SH / 2, 0);
        cells.setMatrixAt(y * GW + x, m);
        cells.setColorAt(y * GW + x, new THREE.Color("#E6DED0"));
      }
    g.add(cells, frame);
    g.position.copy(SCREEN);
    g.lookAt(new THREE.Vector3(-3.4, 0.2, 6));
    const heat = new Float32Array(GW * GH);
    const rayGeo = new THREE.BufferGeometry();
    rayGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(12), 3));
    const rays = new THREE.LineSegments(rayGeo, new THREE.LineBasicMaterial({ color: "#1B2A41", transparent: true, toneMapped: false }));
    const dot = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.17, 24), new THREE.MeshBasicMaterial({ color: "#C8553D", transparent: true, toneMapped: false, side: THREE.DoubleSide }));
    return { g, frame, cells, heat, rays, dot };
  }, []);

  const embed = useMemo(() => {
    const cards = [0, 1, 2].map((i) => {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.43), new THREE.MeshBasicMaterial({ map: card("#fbf8f2", i + 30), transparent: true, side: THREE.DoubleSide }));
      return { mesh, from: new THREE.Vector3(-7 - i, -4 + i * 0.6, 2), rest: new THREE.Vector3(-1.6 + i * 1.25, -2.2, 2.6) };
    });
    const jd = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.43), new THREE.MeshBasicMaterial({ map: card("#f1d9b8", 77), transparent: true, side: THREE.DoubleSide }));
    jd.position.set(4.6, -1.7, 2.4);
    const N = 720;
    const r = rng(12);
    const centers = [new THREE.Vector3(1.6, -1.2, 2.2), new THREE.Vector3(3.0, -2.6, 1.6), new THREE.Vector3(2.4, -0.2, 0.8)];
    const aFrom = new Float32Array(N * 3);
    const aTo = new Float32Array(N * 3);
    const aRand = new Float32Array(N);
    const aCl = new Float32Array(N);
    const targets: THREE.Vector3[] = [];
    for (let i = 0; i < N; i++) {
      const c = cards[i % 3].rest;
      aFrom.set([c.x + (r() - 0.5) * 0.9, c.y + (r() - 0.5) * 1.2, c.z + 0.02], i * 3);
      const cl = Math.floor(r() * 3);
      const g = () => (r() + r() + r() - 1.5) * 0.55;
      const t = centers[cl].clone().add(new THREE.Vector3(g(), g(), g()));
      targets.push(t);
      aTo.set([t.x, t.y, t.z], i * 3);
      aRand[i] = r();
      aCl[i] = cl;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(aFrom.slice(), 3));
    geo.setAttribute("aFrom", new THREE.BufferAttribute(aFrom, 3));
    geo.setAttribute("aTo", new THREE.BufferAttribute(aTo, 3));
    geo.setAttribute("aRand", new THREE.BufferAttribute(aRand, 1));
    geo.setAttribute("aCl", new THREE.BufferAttribute(aCl, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: { uT: { value: 0 }, uOn: { value: 0 }, uExit: { value: 0 }, uPR: { value: Math.min(window.devicePixelRatio, 1.75) } },
      vertexShader: /* glsl */ `
        attribute vec3 aFrom; attribute vec3 aTo; attribute float aRand; attribute float aCl;
        uniform float uT; uniform float uOn; uniform float uExit; uniform float uPR; varying vec3 vColor; varying float vAlpha;
        void main(){
          float t = clamp(uT*1.5 - aRand*0.5, 0.0, 1.0); t = t*t*(3.0-2.0*t);
          vec3 p = mix(aFrom, aTo, t); p.y += sin(t*3.14159)*1.2;
          p = mix(p, vec3(0.5,0.0,1.0), uExit);
          vec4 mv = modelViewMatrix*vec4(p,1.0); gl_Position = projectionMatrix*mv;
          vec3 c0 = vec3(0.106,0.165,0.255); vec3 c1 = vec3(0.243,0.486,0.455); vec3 c2 = vec3(0.784,0.333,0.239);
          vColor = aCl < 0.5 ? c0 : (aCl < 1.5 ? c1 : c2);
          vAlpha = uOn * (1.0 - uExit);
          gl_PointSize = uPR * 28.0 / -mv.z;
        }`,
      fragmentShader: POINT_FRAG,
    });
    // links from the JD card to its nearest matches
    const jdPos = jd.position.clone();
    const nearest = targets.map((t, i) => ({ i, d: t.distanceTo(jdPos) })).sort((a, b) => a.d - b.d).slice(0, 6);
    const lp = new Float32Array(nearest.length * 6);
    nearest.forEach((n, k) => lp.set([jdPos.x, jdPos.y, jdPos.z, targets[n.i].x, targets[n.i].y, targets[n.i].z], k * 6));
    const lgeo = new THREE.BufferGeometry();
    lgeo.setAttribute("position", new THREE.BufferAttribute(lp, 3));
    const links = new THREE.LineSegments(lgeo, new THREE.LineBasicMaterial({ color: "#C8553D", transparent: true, toneMapped: false }));
    return { cards, jd, geo, mat, links };
  }, []);

  const v = useMemo(
    () => ({ cam: new THREE.Vector3(), look: new THREE.Vector3(), gaze: new THREE.Vector3(), local: new THREE.Vector3(), tmp: new THREE.Vector3(), col: new THREE.Color(), c0: new THREE.Color("#E6DED0"), c1: new THREE.Color("#3E7C74"), c2: new THREE.Color("#C8553D"), c3: new THREE.Color("#C8553D") }),
    [],
  );

  useFrame((st) => {
    const on = state.on > 0.001;
    if (root.current) root.current.visible = on;
    if (!on) {
      wasOn.current = false;
      return;
    }
    const p = state.p;
    const time = stage.motion ? st.clock.elapsedTime : 2;
    const exit = ease(p, 0.88, 0.98);
    const enter = ease(p, 0.02, 0.14);

    // Call window drifts from where the face left (upper right) to the back left.
    const settle = ease(p, 0.08, 0.3);
    call.g.position.set(THREE.MathUtils.lerp(3.5, -0.6, settle), THREE.MathUtils.lerp(1.6, 2.6, settle), THREE.MathUtils.lerp(0, -2.2, settle));
    call.g.scale.setScalar(Math.max(0.0001, enter * (1 - exit)));
    (call.rec.material as THREE.MeshBasicMaterial).opacity = 0.5 + 0.5 * Math.sin(time * 4);
    const pm = call.pts.geometry.attributes.position as THREE.BufferAttribute;
    const jaw = (0.5 + 0.5 * Math.sin(time * 8)) * 0.04;
    for (let i = 0; i < faceData.verts.length; i++) {
      const y = faceData.verts[i].y;
      pm.setY(i, y * 0.085 - (y < faceData.mouthY ? jaw * Math.min(1, (faceData.mouthY - y) / 2) : 0));
    }
    pm.needsUpdate = true;

    // Candidate head + gaze tracking.
    const track = ease(p, 0.14, 0.26) * (1 - exit);
    head.g.scale.setScalar(Math.max(0.0001, track));
    head.brackets.scale.setScalar(Math.max(0.0001, track));
    screen.g.scale.setScalar(Math.max(0.0001, track));
    const away = Math.sin(time * 0.6) > 0.82; // periodically looks away
    const gx = away ? 0.9 + Math.sin(time * 2) * 0.1 : Math.sin(time * 0.9) * 0.42 + Math.sin(time * 2.3) * 0.08;
    const gy = away ? 0.85 : Math.sin(time * 1.3 + 1) * 0.36;
    v.local.set(gx * SW, gy * SH, 0.01);
    v.gaze.copy(v.local).applyMatrix4(screen.g.matrixWorld);
    head.g.lookAt(v.gaze);
    const hm = screen.heat;
    const inside = Math.abs(gx) < 0.5 && Math.abs(gy) < 0.5;
    for (let y = 0; y < GH; y++)
      for (let x = 0; x < GW; x++) {
        const i = y * GW + x;
        const cx = (x + 0.5) / GW - 0.5;
        const cy = (y + 0.5) / GH - 0.5;
        const d2 = (cx - gx) * (cx - gx) * 4 + (cy - gy) * (cy - gy) * 2.2;
        hm[i] = hm[i] * 0.985 + (inside && stage.motion ? Math.exp(-d2 * 60) * 0.08 : 0);
        const h = Math.min(1, hm[i]);
        v.col.copy(v.c0).lerp(v.c1, Math.min(1, h * 2)).lerp(v.c2, Math.max(0, h * 2 - 1));
        screen.cells.setColorAt(i, v.col);
      }
    if (screen.cells.instanceColor) screen.cells.instanceColor.needsUpdate = true;
    const rp = screen.rays.geometry.attributes.position as THREE.BufferAttribute;
    // Rays and the gaze dot live inside the (offset) root group, so convert world → root space.
    const rootG = root.current!;
    const gl = rootG.worldToLocal(v.local.copy(v.gaze));
    rootG.worldToLocal(head.eL.getWorldPosition(v.tmp));
    rp.setXYZ(0, v.tmp.x, v.tmp.y, v.tmp.z);
    rp.setXYZ(1, gl.x, gl.y, gl.z);
    rootG.worldToLocal(head.eR.getWorldPosition(v.tmp));
    rp.setXYZ(2, v.tmp.x, v.tmp.y, v.tmp.z);
    rp.setXYZ(3, gl.x, gl.y, gl.z);
    rp.needsUpdate = true;
    (screen.rays.material as THREE.LineBasicMaterial).opacity = track * 0.7;
    screen.dot.position.copy(gl);
    screen.dot.quaternion.copy(screen.g.quaternion);
    screen.dot.visible = track > 0.01;
    (head.brackets.material as THREE.LineBasicMaterial).color.copy(away ? v.c3 : v.c1);

    // Résumés → embedding cloud → JD matches.
    const cardsIn = range(p, 0.42, 0.52);
    embed.cards.forEach((c, i) => {
      const f = ease(cardsIn, i * 0.15, i * 0.15 + 0.6);
      c.mesh.position.lerpVectors(c.from, c.rest, f);
      c.mesh.rotation.set(-0.2, 0.3 * (1 - f), (1 - f) * 0.8);
      (c.mesh.material as THREE.MeshBasicMaterial).opacity = f * (1 - ease(p, 0.6, 0.68));
      c.mesh.visible = f > 0.01;
    });
    embed.mat.uniforms.uOn.value = ease(p, 0.54, 0.6);
    embed.mat.uniforms.uT.value = range(p, 0.56, 0.76);
    embed.mat.uniforms.uExit.value = exit;
    const jdOn = ease(p, 0.74, 0.8) * (1 - exit);
    embed.jd.scale.setScalar(Math.max(0.0001, jdOn));
    embed.jd.rotation.set(-0.15, -0.4 + Math.sin(time) * 0.05, 0);
    (embed.links.material as THREE.LineBasicMaterial).opacity = ease(p, 0.78, 0.84) * (1 - exit) * (0.6 + 0.4 * Math.sin(time * 5));

    v.cam.set(0.6 + stage.pointer.x * 0.6, 1.2 + stage.pointer.y * 0.3 - ease(p, 0.45, 0.7) * 1.2, 11.5);
    v.look.set(0.4, 0.2 - ease(p, 0.45, 0.7) * 1.2, 0);
    if (!wasOn.current) snapCamera(camera, v.cam, v.look);
    else driveCamera(camera, v.cam, v.look, 0.08);
    wasOn.current = true;
  });

  return (
    <group ref={root} visible={false} position={[2.4, 0, 0]}>
      <primitive object={call.g} />
      <primitive object={head.g} />
      <primitive object={head.brackets} />
      <primitive object={screen.g} />
      <primitive object={screen.rays} frustumCulled={false} />
      <primitive object={screen.dot} />
      {embed.cards.map((c, i) => (
        <primitive key={i} object={c.mesh} />
      ))}
      <primitive object={embed.jd} />
      <points geometry={embed.geo} material={embed.mat} frustumCulled={false} />
      <primitive object={embed.links} frustumCulled={false} />
    </group>
  );
}
