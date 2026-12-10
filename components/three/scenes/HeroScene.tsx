"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SNOISE, POINT_FRAG, driveCamera, snapCamera } from "../shared";
import { stage, ease } from "../stageStore";

/**
 * Intro visual: a living "data terrain" (~90k points shaped by flowing noise, with
 * contour bands) and a floating neural core whose signals pulse along its edges.
 * Scrolling unravels the core into a single strand that drops into the terrain
 * while the camera dives forward.
 */
const TERRAIN_SEG = 299;

export default function HeroScene({ detail = false }: { detail?: boolean }) {
  const { camera, raycaster, pointer, size } = useThree();
  const group = useRef<THREE.Group>(null);
  const wasOn = useRef(false);

  // ── Terrain ──
  const terrain = useMemo(() => {
    const geo = new THREE.PlaneGeometry(90, 90, TERRAIN_SEG, TERRAIN_SEG);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: {
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector3(999, 0, 999) },
        uDim: { value: 1 },
        uPR: { value: Math.min(window.devicePixelRatio, 1.75) },
        uRipple: { value: 0 },
      },
      vertexShader: /* glsl */ `
        uniform float uTime; uniform vec3 uPointer; uniform float uDim; uniform float uPR; uniform float uRipple;
        varying vec3 vColor; varying float vAlpha;
        ${SNOISE}
        void main(){
          vec3 p = position;
          float t = uTime * 0.06;
          float h = snoise(vec3(p.x*0.045, p.z*0.045 + t, t*0.5))*2.2
                  + snoise(vec3(p.x*0.11, p.z*0.11 - t*1.3, 1.7))*0.7
                  + snoise(vec3(p.x*0.3, p.z*0.3, t*2.0))*0.12;
          float d = distance(p.xz, uPointer.xz);
          h += sin(d*1.4 - uTime*3.5) * exp(-d*0.18) * 0.55 * uRipple;
          p.y = h - 1.6;
          vec4 mv = modelViewMatrix * vec4(p,1.0);
          gl_Position = projectionMatrix * mv;
          float band = 1.0 - smoothstep(0.0, 0.09, abs(fract(h*1.6) - 0.5));
          float hn = clamp((h + 2.0) / 4.5, 0.0, 1.0);
          vec3 contour = mix(vec3(0.243,0.486,0.455), vec3(0.784,0.333,0.239), smoothstep(0.45, 1.0, hn));
          vColor = mix(vec3(0.106,0.165,0.255), contour, band);
          float dist = -mv.z;
          vAlpha = (0.16 + band*0.7) * smoothstep(70.0, 18.0, dist) * smoothstep(0.5, 4.0, dist) * uDim;
          gl_PointSize = (1.0 + band*1.3) * uPR * (24.0 / dist);
        }`,
      fragmentShader: POINT_FRAG,
    });
    return { geo, mat };
  }, []);

  // ── Neural core ──
  const core = useMemo(() => {
    const ico = new THREE.IcosahedronGeometry(2.1, 2);
    const pos = ico.attributes.position;
    const keyOf = (i: number) => `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`;
    const map = new Map<string, number>();
    const nodes: THREE.Vector3[] = [];
    const idx: number[] = [];
    for (let i = 0; i < pos.count; i++) {
      const k = keyOf(i);
      if (!map.has(k)) {
        map.set(k, nodes.length);
        nodes.push(new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)));
      }
      idx.push(map.get(k)!);
    }
    const edgeSet = new Set<string>();
    const edges: [number, number][] = [];
    for (let i = 0; i < idx.length; i += 3) {
      const tri = [idx[i], idx[i + 1], idx[i + 2]];
      for (let j = 0; j < 3; j++) {
        const a = tri[j];
        const b = tri[(j + 1) % 3];
        const k = a < b ? `${a}-${b}` : `${b}-${a}`;
        if (!edgeSet.has(k)) {
          edgeSet.add(k);
          edges.push([a, b]);
        }
      }
    }
    // Strand targets, ordered by height so the unravel reads as a single line.
    const order = nodes.map((n, i) => ({ i, y: n.y })).sort((a, b) => a.y - b.y);
    const strand: THREE.Vector3[] = new Array(nodes.length);
    order.forEach((o, rank) => {
      const t = rank / (nodes.length - 1);
      strand[o.i] = new THREE.Vector3(Math.sin(t * 18) * 0.25, (t - 0.5) * 16, Math.cos(t * 18) * 0.25);
    });

    const nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(nodes.length * 3), 3));
    const nodeMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: { uPR: { value: Math.min(window.devicePixelRatio, 1.75) }, uFade: { value: 1 } },
      vertexShader: /* glsl */ `
        uniform float uPR; uniform float uFade; varying vec3 vColor; varying float vAlpha;
        void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*mv;
          vColor = vec3(0.106,0.165,0.255); vAlpha = uFade; gl_PointSize = uPR * 52.0 / -mv.z; }`,
      fragmentShader: POINT_FRAG,
    });

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(edges.length * 6), 3));
    const tAttr = new Float32Array(edges.length * 2);
    const offAttr = new Float32Array(edges.length * 2);
    edges.forEach((_, e) => {
      tAttr[e * 2] = 0;
      tAttr[e * 2 + 1] = 1;
      const o = Math.random();
      offAttr[e * 2] = o;
      offAttr[e * 2 + 1] = o;
    });
    lineGeo.setAttribute("aT", new THREE.BufferAttribute(tAttr, 1));
    lineGeo.setAttribute("aOff", new THREE.BufferAttribute(offAttr, 1));
    const lineMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: { uTime: { value: 0 }, uFade: { value: 1 } },
      vertexShader: /* glsl */ `
        attribute float aT; attribute float aOff; varying float vT; varying float vOff;
        void main(){ vT=aT; vOff=aOff; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: /* glsl */ `
        uniform float uTime; uniform float uFade; varying float vT; varying float vOff;
        void main(){
          float head = fract(uTime*0.35 + vOff*7.0);
          float pulse = smoothstep(0.12, 0.0, abs(vT - head)) * step(0.6, fract(vOff*13.0));
          vec3 col = mix(vec3(0.106,0.165,0.255), vec3(0.784,0.333,0.239), pulse);
          gl_FragColor = vec4(col, (0.3 + pulse*0.7) * uFade);
        }`,
    });
    return { nodes, edges, strand, nodeGeo, nodeMat, lineGeo, lineMat, cur: nodes.map((n) => n.clone()) };
  }, []);

  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 1.6), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const camPos = useMemo(() => new THREE.Vector3(), []);
  const camLook = useMemo(() => new THREE.Vector3(), []);
  const rot = useRef(0);

  useFrame((state, dt) => {
    const mode = stage.mode;
    const on = detail || mode === "hero" || mode === "experience";
    if (group.current) group.current.visible = on;
    if (!on) {
      wasOn.current = false;
      return;
    }
    const time = state.clock.elapsedTime;
    const motion = stage.motion;
    const p = detail ? 0 : stage.hero;
    const exp = !detail && mode === "experience";

    terrain.mat.uniforms.uTime.value = motion ? time : 0;
    terrain.mat.uniforms.uDim.value = THREE.MathUtils.lerp(terrain.mat.uniforms.uDim.value, exp ? 0.55 : 1, 0.05);
    terrain.mat.uniforms.uRipple.value = THREE.MathUtils.lerp(terrain.mat.uniforms.uRipple.value, motion && !exp ? 1 : 0, 0.05);
    raycaster.setFromCamera(pointer, camera);
    if (raycaster.ray.intersectPlane(plane, hit)) terrain.mat.uniforms.uPointer.value.copy(hit);

    // Core: rotate, tilt towards the pointer, unravel into a strand, drop into the terrain.
    if (motion) rot.current += dt * 0.12;
    const unravel = ease(p, 0.18, 0.62);
    const drop = ease(p, 0.55, 0.9);
    const rx = stage.pointer.y * 0.25 * (1 - unravel);
    const ry = rot.current + stage.pointer.x * 0.35 * (1 - unravel);
    const qa = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0));
    const base = new THREE.Vector3(size.width < 900 ? 0 : 2.6, 2.6, 0);
    const npos = core.nodeGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < core.nodes.length; i++) {
      const v = core.cur[i].copy(core.nodes[i]).applyQuaternion(qa);
      v.lerp(core.strand[i], unravel);
      v.add(base);
      v.y -= drop * 12;
      v.z -= drop * 6;
      npos.setXYZ(i, v.x, v.y, v.z);
    }
    npos.needsUpdate = true;
    const lpos = core.lineGeo.attributes.position as THREE.BufferAttribute;
    core.edges.forEach(([a, b], e) => {
      const va = core.cur[a];
      const vb = core.cur[b];
      lpos.setXYZ(e * 2, va.x, va.y, va.z);
      lpos.setXYZ(e * 2 + 1, vb.x, vb.y, vb.z);
    });
    lpos.needsUpdate = true;
    core.lineMat.uniforms.uTime.value = motion ? time : 0.4;
    const fade = 1 - ease(p, 0.75, 0.95);
    core.lineMat.uniforms.uFade.value = fade;
    core.nodeMat.uniforms.uFade.value = fade;

    // Camera: gentle float at rest; dive forward and down as the section scrolls.
    const dive = ease(p, 0.35, 1);
    camPos.set(
      Math.sin(time * 0.1) * 0.4 * (motion ? 1 : 0) + stage.pointer.x * 0.5,
      THREE.MathUtils.lerp(3.4, 1.4, dive) + stage.pointer.y * 0.25,
      THREE.MathUtils.lerp(13, 2, dive),
    );
    camLook.set(0, THREE.MathUtils.lerp(2.1, 0.4, dive), THREE.MathUtils.lerp(0, -24, dive));
    if (!wasOn.current) snapCamera(camera, camPos, camLook);
    else driveCamera(camera, camPos, camLook, 0.08);
    wasOn.current = true;
  });

  return (
    <group ref={group}>
      <points geometry={terrain.geo} material={terrain.mat} frustumCulled={false} />
      <lineSegments geometry={core.lineGeo} material={core.lineMat} frustumCulled={false} />
      <points geometry={core.nodeGeo} material={core.nodeMat} frustumCulled={false} />
    </group>
  );
}
