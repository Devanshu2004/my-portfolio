"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { SceneProps, POINT_FRAG, driveCamera, snapCamera, rng } from "../shared";
import { ease, range, stage } from "../stageStore";

/**
 * 06 · Detection of Flaws in Machine Parts
 * A code model of the low-cost rig: turntable, brass guide rails and a dual-cylinder
 * ultrasonic sensor. The sensor climbs ring by ring, sweeping 360° to build a blue reference
 * cloud. A red test scan overlays it and the damaged top separates out as error points.
 */

/** Shader uniforms take display (sRGB) values directly, so skip colour management. */
const raw = (hex: string) => new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace);

const RINGS = 42;
const PER = 96;
const H = 3.2;
const BASE_Y = 0.32;

/** Radius profile of the scanned part (a stepped, turned component). */
function profile(t: number) {
  if (t < 0.12) return 1.15;
  if (t < 0.18) return 1.15 - (t - 0.12) * 4;
  if (t < 0.55) return 0.9 + Math.sin(t * 9) * 0.03;
  if (t < 0.62) return 0.9 - (t - 0.55) * 3.2;
  if (t < 0.88) return 0.68;
  return 0.68 - (t - 0.88) * 2.2;
}

/** How deep the test part's damage cuts at (t, angle). Zero on healthy surface. */
function dent(t: number, a: number) {
  const dt = (t - 0.93) / 0.09;
  const da = Math.atan2(Math.sin(a - 0.6), Math.cos(a - 0.6)) / 0.9;
  const d = Math.exp(-(dt * dt + da * da) * 1.6);
  return d > 0.08 ? d * 0.32 : 0;
}

const VERT = /* glsl */ `
  attribute float aRing; attribute float aAng; attribute float aErr; attribute vec3 aNorm; attribute float aRand;
  uniform float uBuild; uniform float uOn; uniform float uExit; uniform float uSep; uniform float uTest; uniform float uPR;
  uniform vec3 uColor; uniform vec3 uErrColor;
  varying vec3 vColor; varying float vAlpha;
  void main(){
    float level = uBuild * ${RINGS.toFixed(1)};
    float ring = floor(aRing * ${RINGS.toFixed(1)} + 0.5);
    float shown = ring < floor(level) ? 1.0 : (ring == floor(level) ? step(aAng, fract(level)) : 0.0);
    float isErr = step(0.001, aErr) * uTest;
    vec3 p = position + aNorm * isErr * uSep * (0.6 + aErr * 3.0);
    p.y += uExit * (2.0 + aRand * 5.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vColor = mix(uColor, uErrColor, isErr * smoothstep(0.0, 0.3, uSep));
    vAlpha = shown * uOn * (1.0 - uExit) * (0.75 + isErr * 0.25);
    gl_PointSize = uPR * (22.0 + isErr * uSep * 26.0) / -mv.z;
  }`;

function makeCloud(test: boolean) {
  const N = RINGS * PER;
  const pos = new Float32Array(N * 3);
  const aRing = new Float32Array(N);
  const aAng = new Float32Array(N);
  const aErr = new Float32Array(N);
  const aNorm = new Float32Array(N * 3);
  const aRand = new Float32Array(N);
  const r = rng(test ? 61 : 60);
  for (let i = 0; i < RINGS; i++) {
    const t = i / (RINGS - 1);
    for (let k = 0; k < PER; k++) {
      const j = i * PER + k;
      const u = k / PER;
      const a = u * Math.PI * 2;
      const d = test ? dent(t, a) : 0;
      const jitter = (r() - 0.5) * 0.025;
      const rad = profile(t) - d + jitter;
      pos.set([Math.cos(a) * rad, BASE_Y + t * H + (r() - 0.5) * 0.015, Math.sin(a) * rad], j * 3);
      aNorm.set([Math.cos(a), 0.25, Math.sin(a)], j * 3);
      aRing[j] = t;
      aAng[j] = u;
      aErr[j] = d;
      aRand[j] = r();
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aRing", new THREE.BufferAttribute(aRing, 1));
  geo.setAttribute("aAng", new THREE.BufferAttribute(aAng, 1));
  geo.setAttribute("aErr", new THREE.BufferAttribute(aErr, 1));
  geo.setAttribute("aNorm", new THREE.BufferAttribute(aNorm, 3));
  geo.setAttribute("aRand", new THREE.BufferAttribute(aRand, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: {
      uBuild: { value: 0 },
      uOn: { value: 0 },
      uExit: { value: 0 },
      uSep: { value: 0 },
      uTest: { value: test ? 1 : 0 },
      uPR: { value: Math.min(window.devicePixelRatio, 1.75) },
      uColor: { value: raw(test ? "#C99A3B" : "#2E5E8C") },
      uErrColor: { value: raw("#C8553D") },
    },
    vertexShader: VERT,
    fragmentShader: POINT_FRAG,
  });
  return { geo, mat };
}

function buildRig() {
  const metal = new THREE.MeshStandardMaterial({ color: "#d9d2c5", metalness: 0.15, roughness: 0.7 });
  const brass = new THREE.MeshStandardMaterial({ color: "#c9a14a", metalness: 0.95, roughness: 0.25 });
  const board = new THREE.MeshStandardMaterial({ color: "#2f6b55", metalness: 0.2, roughness: 0.6 });
  const silver = new THREE.MeshStandardMaterial({ color: "#9aa3ad", metalness: 0.75, roughness: 0.42 });
  const glow = new THREE.MeshBasicMaterial({ color: "#1B2A41", toneMapped: false });

  const rig = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.2, 4.2), metal);
  base.position.y = -0.1;
  rig.add(base);

  const table = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 0.22, 64), silver);
  disc.position.y = 0.11;
  const ticks: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 36; i++) {
    const g = new THREE.BoxGeometry(0.03, 0.02, i % 3 === 0 ? 0.22 : 0.12);
    g.translate(0, 0.23, 1.42);
    g.rotateY((i / 36) * Math.PI * 2);
    ticks.push(g);
  }
  const tickMesh = new THREE.Mesh(mergeGeometries(ticks), glow);
  table.add(disc, tickMesh);
  rig.add(table);

  // Two brass guide rails and a lead screw behind the part.
  const RX = 2.35;
  const rails = new THREE.Group();
  [-0.42, 0.42].forEach((z) => {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, H + 1.0, 16), brass);
    rail.position.set(RX, (H + 1.0) / 2, z);
    rails.add(rail);
  });
  const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, H + 1.0, 8), silver);
  screw.position.set(RX + 0.2, (H + 1.0) / 2, 0);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 1.2), metal);
  cap.position.set(RX + 0.05, H + 1.06, 0);
  rails.add(screw, cap);
  rig.add(rails);

  // Sensor carriage: a small board with the two transducer cylinders facing the part.
  const sensor = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 1.1), board);
  sensor.add(plate);
  [-0.26, 0.26].forEach((z) => {
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.16, 24), silver);
    can.rotation.z = Math.PI / 2;
    can.position.set(-0.15, 0, z);
    const mesh = new THREE.Mesh(new THREE.CircleGeometry(0.12, 24), new THREE.MeshStandardMaterial({ color: "#222", roughness: 0.9 }));
    mesh.rotation.y = -Math.PI / 2;
    mesh.position.set(-0.235, 0, z);
    sensor.add(can, mesh);
  });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: "#C8553D", toneMapped: false }));
  led.position.set(-0.09, 0.16, 0);
  sensor.add(led);
  sensor.position.set(RX - 0.05, BASE_Y, 0);
  rig.add(sensor);

  // Scan beam from the sensor towards the part.
  const beamGeo = new THREE.BufferGeometry();
  beamGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3));
  const beam = new THREE.Line(beamGeo, new THREE.LineBasicMaterial({ color: "#C8553D", transparent: true, toneMapped: false }));

  return { rig, table, sensor, beam, led, rx: RX };
}

export default function FlawScene({ state }: SceneProps) {
  const { camera } = useThree();
  const root = useRef<THREE.Group>(null);
  const wasOn = useRef(false);

  const rig = useMemo(buildRig, []);
  const ref = useMemo(() => makeCloud(false), []);
  const test = useMemo(() => makeCloud(true), []);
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
    const enter = ease(p, 0.02, 0.16);
    const exit = ease(p, 0.86, 0.98);

    // The rig rises out of the dark, and sinks away again as the cloud floats up.
    rig.rig.position.y = (1 - enter) * -3 - exit * 3;
    rig.rig.visible = enter > 0.01 && exit < 0.99;

    const build = range(p, 0.16, 0.52);
    const testBuild = range(p, 0.54, 0.68);
    const scanning = build > 0 && build < 1 ? build : testBuild > 0 && testBuild < 1 ? testBuild : -1;
    const level = scanning >= 0 ? scanning : build >= 1 ? 1 : 0;
    const frac = (level * RINGS) % 1;

    rig.table.rotation.y = scanning >= 0 ? -frac * Math.PI * 2 : time * 0.2;
    rig.sensor.position.y = BASE_Y + Math.min(1, level) * H;
    (rig.led.material as THREE.MeshBasicMaterial).color.set(scanning >= 0 && Math.sin(time * 20) > 0 ? "#C8553D" : "#6b3a2e");

    const bp = rig.beam.geometry.attributes.position as THREE.BufferAttribute;
    const t = Math.min(1, level);
    const a = frac * Math.PI * 2;
    const rad = profile(t);
    bp.setXYZ(0, rig.rx - 0.3, rig.sensor.position.y + rig.rig.position.y, 0);
    bp.setXYZ(1, Math.cos(a) * rad, BASE_Y + t * H + rig.rig.position.y, Math.sin(a) * rad);
    bp.needsUpdate = true;
    (rig.beam.material as THREE.LineBasicMaterial).opacity = scanning >= 0 ? 0.9 : 0;

    ref.mat.uniforms.uBuild.value = build >= 1 ? 1.01 : build;
    ref.mat.uniforms.uOn.value = enter * (1 - ease(p, 0.66, 0.74) * 0.65);
    ref.mat.uniforms.uExit.value = exit;
    test.mat.uniforms.uBuild.value = testBuild >= 1 ? 1.01 : testBuild;
    test.mat.uniforms.uOn.value = ease(p, 0.52, 0.56);
    test.mat.uniforms.uSep.value = ease(p, 0.68, 0.82) * (0.7 + 0.3 * Math.sin(time * 3));
    test.mat.uniforms.uExit.value = exit;

    const orbit = -0.6 + p * 1.2 + stage.pointer.x * 0.15;
    const focusTop = ease(p, 0.66, 0.82);
    const dist = 9.5 - focusTop * 2.5;
    v.cam.set(Math.sin(orbit) * dist, 3.4 + focusTop * 1.8 + exit * 4 + stage.pointer.y * 0.4, Math.cos(orbit) * dist);
    v.look.set(0, 1.9 + focusTop * 1.2 + exit * 4, 0);
    if (!wasOn.current) snapCamera(camera, v.cam, v.look);
    else driveCamera(camera, v.cam, v.look, 0.08);
    wasOn.current = true;
  });

  return (
    <group ref={root} visible={false}>
      <primitive object={rig.rig} />
      <primitive object={rig.beam} frustumCulled={false} />
      <points geometry={ref.geo} material={ref.mat} frustumCulled={false} />
      <points geometry={test.geo} material={test.mat} frustumCulled={false} />
    </group>
  );
}
