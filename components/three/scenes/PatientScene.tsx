"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { FeatureCollection, MultiPolygon, Polygon } from "geojson";
import usStates from "us-atlas/states-albers-10m.json";
import { SceneProps, POINT_FRAG, driveCamera, snapCamera, rng } from "../shared";
import { ease, range, stage } from "../stageStore";

/**
 * 02 · Patient Safety Data Initiative
 * 100+ source streams pour into an extruded map of the 50 states. Each state starts in a
 * clashing colour and settles into one unified palette as its data is standardized.
 */

const SCALE = 1 / 38;
const CX = 480;
const CY = 305;

function ringToShapePath(ring: number[][]) {
  const step = ring.length > 260 ? 2 : 1;
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i < ring.length; i += step) pts.push(new THREE.Vector2((ring[i][0] - CX) * SCALE, -(ring[i][1] - CY) * SCALE));
  return pts;
}

export default function PatientScene({ state }: SceneProps) {
  const { camera } = useThree();
  const root = useRef<THREE.Group>(null);
  const wasOn = useRef(false);

  const map = useMemo(() => {
    const topo = usStates as unknown as Topology<{ states: GeometryCollection }>;
    const fc = feature(topo, topo.objects.states) as unknown as FeatureCollection<Polygon | MultiPolygon>;
    const r = rng(11);
    const states = fc.features.map((f, i) => {
      const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
      const shapes: THREE.Shape[] = [];
      const centroid = new THREE.Vector2();
      let cn = 0;
      polys.forEach((poly) => {
        const outer = ringToShapePath(poly[0]);
        if (outer.length < 3) return;
        const shape = new THREE.Shape(outer);
        poly.slice(1).forEach((h) => shape.holes.push(new THREE.Path(ringToShapePath(h))));
        shapes.push(shape);
        outer.forEach((p) => {
          centroid.add(p);
          cn++;
        });
      });
      centroid.divideScalar(Math.max(1, cn));
      const geo = new THREE.ExtrudeGeometry(shapes, { depth: 0.35, bevelEnabled: false });
      geo.rotateX(-Math.PI / 2);
      const start = new THREE.Color().setHSL(r(), 0.5, 0.6);
      const end = new THREE.Color("#3E7C74").lerp(new THREE.Color("#2E5E8C"), (centroid.x + 12) / 24);
      const mat = new THREE.MeshStandardMaterial({ color: start.clone(), metalness: 0.2, roughness: 0.55, emissive: start.clone(), emissiveIntensity: 0.1 });
      const mesh = new THREE.Mesh(geo, mat);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), new THREE.LineBasicMaterial({ color: "#1B2A41", transparent: true, opacity: 0.25, toneMapped: false }));
      const g = new THREE.Group();
      g.add(mesh, edges);
      return { g, mat, start, end, centroid: new THREE.Vector3(centroid.x, 0, -centroid.y), delay: r() * 0.5, h: 0.6 + r() * 1.6, edges, index: i };
    });
    return states;
  }, []);

  const streams = useMemo(() => {
    const STREAMS = 120;
    const PER = 16;
    const N = STREAMS * PER;
    const aStart = new Float32Array(N * 3);
    const aCtrl = new Float32Array(N * 3);
    const aEnd = new Float32Array(N * 3);
    const aOff = new Float32Array(N);
    const r = rng(5);
    for (let s = 0; s < STREAMS; s++) {
      const ang = r() * Math.PI * 2;
      const start = new THREE.Vector3(Math.cos(ang) * 26, 3 + r() * 9, Math.sin(ang) * 18);
      const target = map[Math.floor(r() * map.length)].centroid.clone().setY(0.6);
      const ctrl = start.clone().lerp(target, 0.5).setY(9 + r() * 5);
      const speedOff = r();
      for (let k = 0; k < PER; k++) {
        const i = s * PER + k;
        aStart.set([start.x, start.y, start.z], i * 3);
        aCtrl.set([ctrl.x, ctrl.y, ctrl.z], i * 3);
        aEnd.set([target.x, target.y, target.z], i * 3);
        aOff[i] = speedOff + k / PER;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    geo.setAttribute("aStart", new THREE.BufferAttribute(aStart, 3));
    geo.setAttribute("aCtrl", new THREE.BufferAttribute(aCtrl, 3));
    geo.setAttribute("aEnd", new THREE.BufferAttribute(aEnd, 3));
    geo.setAttribute("aOff", new THREE.BufferAttribute(aOff, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: { uTime: { value: 0 }, uOn: { value: 0 }, uPR: { value: Math.min(window.devicePixelRatio, 1.75) } },
      vertexShader: /* glsl */ `
        attribute vec3 aStart; attribute vec3 aCtrl; attribute vec3 aEnd; attribute float aOff;
        uniform float uTime; uniform float uOn; uniform float uPR; varying vec3 vColor; varying float vAlpha;
        void main(){
          float t = fract(uTime*0.22 + aOff);
          vec3 p = mix(mix(aStart,aCtrl,t), mix(aCtrl,aEnd,t), t);
          vec4 mv = modelViewMatrix*vec4(p,1.0); gl_Position = projectionMatrix*mv;
          vColor = mix(vec3(0.784,0.333,0.239), vec3(0.243,0.486,0.455), t);
          vAlpha = uOn * sin(t*3.14159) * 0.9;
          gl_PointSize = uPR * (40.0 / -mv.z) * (0.6 + 0.6*sin(t*3.14159));
        }`,
      fragmentShader: POINT_FRAG,
    });
    return { geo, mat };
  }, [map]);

  const cam = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);

  useFrame((st) => {
    const on = state.on > 0.001;
    if (root.current) root.current.visible = on;
    if (!on) {
      wasOn.current = false;
      return;
    }
    const p = state.p;
    const time = st.clock.elapsedTime;
    const enter = ease(p, 0.02, 0.18);
    const exit = ease(p, 0.86, 0.98);
    const standardize = range(p, 0.3, 0.72);

    map.forEach((s) => {
      const lp = ease(enter, s.delay * 0.6, s.delay * 0.6 + 0.4);
      const settle = ease(standardize, s.delay, s.delay + 0.5);
      const rise = 0.08 + lp * (0.4 + settle * s.h * 0.8) * (1 - exit);
      s.g.scale.set(1, Math.max(0.001, rise), 1);
      s.g.position.y = (1 - lp) * -3 - exit * 4 * (0.4 + s.delay);
      s.mat.color.copy(s.start).lerp(s.end, settle);
      s.mat.emissive.copy(s.mat.color);
      s.mat.emissiveIntensity = 0.02;
      s.g.visible = lp > 0.01 && exit < 0.99;
      (s.edges.material as THREE.LineBasicMaterial).opacity = 0.12 + settle * 0.22;
    });

    streams.mat.uniforms.uTime.value = stage.motion ? time : 0.5;
    streams.mat.uniforms.uOn.value = ease(p, 0.12, 0.22) * (1 - ease(p, 0.7, 0.82));

    const ang = -0.55 + p * 1.1;
    const dist = 34 - ease(p, 0.2, 0.7) * 5;
    cam.set(Math.sin(ang) * dist, 19 + exit * 10, Math.cos(ang) * dist);
    look.set(0, -exit * 3, 0);
    if (!wasOn.current) snapCamera(camera, cam, look);
    else driveCamera(camera, cam, look, 0.08);
    wasOn.current = true;
  });

  return (
    <group ref={root} visible={false}>
      {map.map((s) => (
        <primitive key={s.index} object={s.g} />
      ))}
      <points geometry={streams.geo} material={streams.mat} frustumCulled={false} />
    </group>
  );
}
