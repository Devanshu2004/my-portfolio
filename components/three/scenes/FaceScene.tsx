"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import face from "@/content/generated/faceMesh.json";
import { SceneProps, POINT_FRAG, driveCamera, snapCamera, rng } from "../shared";
import { ease, range, stage } from "../stageStore";

/**
 * 04 · AI Face Generator
 * Particles stream in from every side and snap onto the 468 MediaPipe face landmarks
 * (plus points sampled across the mesh). A wireframe connects them, a shaded face fills
 * in with a rim glow, and the jaw moves through visemes as the face "speaks". A small
 * 3D Attention U-Net (shrinking/expanding blocks with skip arcs) sits behind it.
 */

export const FACE_DEFORM = /* glsl */ `
uniform float uJaw; uniform float uMouthY;
vec3 deform(vec3 p){
  float w = smoothstep(uMouthY + 0.2, uMouthY - 2.2, p.y) * (1.0 - smoothstep(2.6, 6.0, abs(p.x)));
  p.y -= uJaw * w * 0.9;
  p.z -= uJaw * w * 0.25;
  return p;
}`;

export function useFaceData() {
  return useMemo(() => {
    const v = face.v as number[];
    const f = face.f as number[];
    const n = v.length / 3;
    const box = new THREE.Box3();
    const verts: THREE.Vector3[] = [];
    for (let i = 0; i < n; i++) {
      const p = new THREE.Vector3(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]);
      verts.push(p);
      box.expandByPoint(p);
    }
    const c = box.getCenter(new THREE.Vector3());
    verts.forEach((p) => p.sub(c));
    const mouthY = (verts[13].y + verts[14].y) / 2;
    const edges = new Set<string>();
    const ePairs: number[] = [];
    for (let i = 0; i < f.length; i += 3) {
      for (let j = 0; j < 3; j++) {
        const a = f[i + j];
        const b = f[i + ((j + 1) % 3)];
        const k = a < b ? `${a}-${b}` : `${b}-${a}`;
        if (!edges.has(k)) {
          edges.add(k);
          ePairs.push(a, b);
        }
      }
    }
    return { verts, faces: f, mouthY, ePairs };
  }, []);
}

export default function FaceScene({ state }: SceneProps) {
  const { camera } = useThree();
  const root = useRef<THREE.Group>(null);
  const faceGroup = useRef<THREE.Group>(null);
  const wasOn = useRef(false);
  const data = useFaceData();

  const uniforms = useMemo(() => ({ uJaw: { value: 0 }, uMouthY: { value: data.mouthY } }), [data]);

  const points = useMemo(() => {
    const r = rng(4);
    const targets: THREE.Vector3[] = [...data.verts];
    const tri = data.faces;
    for (let k = 0; k < 2600; k++) {
      const t = Math.floor(r() * (tri.length / 3)) * 3;
      let a = r();
      let b = r();
      if (a + b > 1) {
        a = 1 - a;
        b = 1 - b;
      }
      const A = data.verts[tri[t]];
      const B = data.verts[tri[t + 1]];
      const C = data.verts[tri[t + 2]];
      targets.push(new THREE.Vector3().addScaledVector(A, 1 - a - b).addScaledVector(B, a).addScaledVector(C, b));
    }
    const N = targets.length;
    const aStart = new Float32Array(N * 3);
    const aTarget = new Float32Array(N * 3);
    const aRand = new Float32Array(N);
    const aLm = new Float32Array(N);
    targets.forEach((t, i) => {
      const side = i % 4;
      const s =
        side === 0 ? [(r() - 0.5) * 60, 40, (r() - 0.5) * 20] : side === 1 ? [(r() - 0.5) * 60, -36, (r() - 0.5) * 20] : side === 2 ? [-55, (r() - 0.5) * 40, (r() - 0.5) * 20] : [55, (r() - 0.5) * 40, (r() - 0.5) * 20];
      aStart.set(s, i * 3);
      aTarget.set([t.x, t.y, t.z], i * 3);
      aRand[i] = r();
      aLm[i] = i < data.verts.length ? 1 : 0;
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(aTarget.slice(), 3));
    geo.setAttribute("aStart", new THREE.BufferAttribute(aStart, 3));
    geo.setAttribute("aTarget", new THREE.BufferAttribute(aTarget, 3));
    geo.setAttribute("aRand", new THREE.BufferAttribute(aRand, 1));
    geo.setAttribute("aLm", new THREE.BufferAttribute(aLm, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: { ...uniforms, uAsm: { value: 0 }, uFade: { value: 1 }, uSolid: { value: 0 }, uPR: { value: Math.min(window.devicePixelRatio, 1.75) }, uScale: { value: 0.3 } },
      vertexShader: /* glsl */ `
        attribute vec3 aStart; attribute vec3 aTarget; attribute float aRand; attribute float aLm;
        uniform float uAsm; uniform float uFade; uniform float uSolid; uniform float uPR; uniform float uScale;
        varying vec3 vColor; varying float vAlpha;
        ${FACE_DEFORM}
        void main(){
          float a = clamp(uAsm*1.6 - aRand*0.6, 0.0, 1.0); a = 1.0 - pow(1.0 - a, 3.0);
          vec3 p = mix(aStart, deform(aTarget), a);
          vec4 mv = modelViewMatrix*vec4(p,1.0); gl_Position = projectionMatrix*mv;
          vColor = mix(vec3(0.106,0.165,0.255), vec3(0.784,0.333,0.239), aLm*0.7);
          vAlpha = uFade * (0.35 + aLm*0.65) * (1.0 - uSolid*0.55);
          gl_PointSize = uPR * (aLm > 0.5 ? 2.6 : 1.5) * (12.0 / -mv.z) / uScale * 0.3;
        }`,
      fragmentShader: POINT_FRAG,
    });
    return { geo, mat };
  }, [data, uniforms]);

  const wire = useMemo(() => {
    const pos = new Float32Array(data.ePairs.length * 3);
    data.ePairs.forEach((vi, i) => pos.set([data.verts[vi].x, data.verts[vi].y, data.verts[vi].z], i * 3));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: { ...uniforms, uOp: { value: 0 } },
      vertexShader: `${FACE_DEFORM}\n void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(deform(position),1.0);} `,
      fragmentShader: `uniform float uOp; void main(){ gl_FragColor = vec4(vec3(0.106,0.165,0.255), uOp*0.45); }`,
    });
    return { geo, mat };
  }, [data, uniforms]);

  const solid = useMemo(() => {
    const pos = new Float32Array(data.verts.length * 3);
    data.verts.forEach((p, i) => pos.set([p.x, p.y, p.z], i * 3));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setIndex(data.faces);
    geo.computeVertexNormals();
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: { ...uniforms, uOp: { value: 0 }, uTime: { value: 0 } },
      vertexShader: /* glsl */ `
        ${FACE_DEFORM}
        varying vec3 vN; varying vec3 vV; varying float vY;
        void main(){ vec3 p = deform(position); vec4 mv = modelViewMatrix*vec4(p,1.0);
          vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); vY = position.y; gl_Position = projectionMatrix*mv; }`,
      fragmentShader: /* glsl */ `
        uniform float uOp; uniform float uTime; varying vec3 vN; varying vec3 vV; varying float vY;
        void main(){
          float fr = pow(1.0 - abs(dot(vN, vV)), 2.2);
          float lines = smoothstep(0.985, 1.0, sin(vY*9.0)*0.5+0.5);
          float sweep = exp(-pow((vY - (mod(uTime*1.6, 18.0) - 9.0)) * 1.4, 2.0));
          float diff = max(dot(vN, normalize(vec3(0.4,0.6,0.7))),0.0);
          vec3 base = vec3(0.92,0.89,0.84) * (0.72 + 0.28*diff);
          vec3 rim = mix(vec3(0.243,0.486,0.455), vec3(0.784,0.333,0.239), smoothstep(-2.0, 6.0, vY));
          vec3 col = mix(base, rim, fr*0.85);
          col = mix(col, vec3(0.106,0.165,0.255), lines*0.06);
          col = mix(col, vec3(0.243,0.486,0.455), sweep*0.22);
          gl_FragColor = vec4(col, uOp);
        }`,
    });
    return { geo, mat };
  }, [data, uniforms]);

  // Attention U-Net: encoder blocks shrink, decoder blocks grow, skip connections arc over.
  const unet = useMemo(() => {
    const group = new THREE.Group();
    const sizes = [1.5, 1.15, 0.85, 0.6, 0.45, 0.6, 0.85, 1.15, 1.5];
    const blocks = sizes.map((s, i) => {
      const geo = new THREE.BoxGeometry(0.5, s * 2.2, s * 2.2);
      const fill = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: i === 4 ? "#C8553D" : "#3E7C74", transparent: true, opacity: 0.14, depthWrite: false, toneMapped: false }));
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: i === 4 ? "#C8553D" : "#1B2A41", transparent: true, toneMapped: false }));
      const g = new THREE.Group();
      g.add(fill, edges);
      g.position.set((i - 4) * 1.35, 0, 0);
      group.add(g);
      return { g, fill, edges };
    });
    const arcs = [0, 1, 2, 3].map((i) => {
      const a = new THREE.Vector3((i - 4) * 1.35, sizes[i] * 1.1, 0);
      const b = new THREE.Vector3((4 - i) * 1.35, sizes[i] * 1.1, 0);
      const c = new THREE.Vector3(0, sizes[i] * 1.1 + 1.4 + (3 - i) * 0.25, 0);
      const pts = new THREE.QuadraticBezierCurve3(a, c, b).getPoints(48);
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: "#C99A3B", transparent: true, toneMapped: false }));
      group.add(line);
      return line;
    });
    group.position.set(1.6, -0.4, -8);
    group.scale.setScalar(0.72);
    return { group, blocks, arcs };
  }, []);

  const v = useMemo(() => ({ cam: new THREE.Vector3(), look: new THREE.Vector3() }), []);

  useFrame((st) => {
    const on = state.on > 0.001;
    if (root.current) root.current.visible = on;
    if (!on) {
      wasOn.current = false;
      return;
    }
    const p = state.p;
    const time = stage.motion ? st.clock.elapsedTime : 0;
    const exit = ease(p, 0.86, 0.98);

    points.mat.uniforms.uAsm.value = range(p, 0.04, 0.34);
    const wireOp = ease(p, 0.3, 0.42) * (1 - ease(p, 0.58, 0.7) * 0.6);
    wire.mat.uniforms.uOp.value = wireOp * 0.55 * (1 - exit);
    const solidOp = ease(p, 0.46, 0.6) * (1 - exit);
    solid.mat.uniforms.uOp.value = solidOp;
    solid.mat.uniforms.uTime.value = time;
    points.mat.uniforms.uSolid.value = solidOp;
    points.mat.uniforms.uFade.value = 1 - exit;
    const talk = ease(p, 0.55, 0.62) * (1 - ease(p, 0.84, 0.88));
    uniforms.uJaw.value = talk * (0.5 + 0.5 * Math.sin(time * 9.0)) * (0.55 + 0.45 * Math.sin(time * 2.7 + 1.0)) * 1.1;

    if (faceGroup.current) {
      faceGroup.current.rotation.y = Math.sin(time * 0.35) * 0.32 + stage.pointer.x * 0.25;
      faceGroup.current.rotation.x = -stage.pointer.y * 0.12;
      const s = 0.3 * (1 - exit * 0.65);
      faceGroup.current.scale.setScalar(s);
      faceGroup.current.position.set(exit * 3.5, exit * 1.6, 0);
    }

    const net = range(p, 0.46, 0.72);
    unet.blocks.forEach((b, i) => {
      const g = ease(net, i * 0.06, i * 0.06 + 0.35) * (1 - exit);
      b.g.scale.setScalar(Math.max(0.0001, g));
      (b.edges.material as THREE.LineBasicMaterial).opacity = g * 0.8;
    });
    unet.arcs.forEach((a, i) => {
      const d = ease(net, 0.5 + i * 0.08, 0.8 + i * 0.05);
      a.geometry.setDrawRange(0, Math.floor(49 * d));
      (a.material as THREE.LineBasicMaterial).opacity = (1 - exit) * 0.9;
    });
    unet.group.rotation.y = Math.sin(time * 0.2) * 0.25;

    v.cam.set(stage.pointer.x * 0.6, 0.3 + stage.pointer.y * 0.3, 10.5 - ease(p, 0.1, 0.5) * 1.8);
    v.look.set(0, 0, -1);
    if (!wasOn.current) snapCamera(camera, v.cam, v.look);
    else driveCamera(camera, v.cam, v.look, 0.08);
    wasOn.current = true;
  });

  return (
    <group ref={root} visible={false}>
      <group ref={faceGroup} scale={0.3}>
        <mesh geometry={solid.geo} material={solid.mat} />
        <lineSegments geometry={wire.geo} material={wire.mat} />
        <points geometry={points.geo} material={points.mat} frustumCulled={false} />
      </group>
      <primitive object={unet.group} />
    </group>
  );
}
