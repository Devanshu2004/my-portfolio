import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * A generic, unbranded open-wheel race car built entirely in code.
 * Forward is +Z, the floor sits at y≈0.1, total length ≈ 5.6 units.
 */

function extrudeProfile(points: [number, number][], width: number, bevel = 0.05) {
  const shape = new THREE.Shape();
  points.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geo.translate(0, 0, -width / 2);
  geo.rotateY(-Math.PI / 2); // profile x → world z
  return geo;
}

function box(w: number, h: number, d: number, x: number, y: number, z: number, rx = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rx) g.rotateX(rx);
  g.translate(x, y, z);
  return g;
}

function rod(a: THREE.Vector3, b: THREE.Vector3, r = 0.018) {
  const len = a.distanceTo(b);
  const g = new THREE.CylinderGeometry(r, r, len, 6);
  g.translate(0, len / 2, 0);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  g.applyQuaternion(q);
  g.translate(a.x, a.y, a.z);
  return g;
}

export type CarMaterials = {
  paint: THREE.MeshPhysicalMaterial;
  carbon: THREE.MeshStandardMaterial;
  tyre: THREE.MeshStandardMaterial;
  rim: THREE.MeshStandardMaterial;
  accent: THREE.MeshStandardMaterial;
  helmet: THREE.MeshStandardMaterial;
};

export function carMaterials(accent = "#C8553D"): CarMaterials {
  return {
    paint: new THREE.MeshPhysicalMaterial({ color: "#1b2a41", metalness: 0.35, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08 }),
    carbon: new THREE.MeshStandardMaterial({ color: "#2a2e35", metalness: 0.3, roughness: 0.5 }),
    tyre: new THREE.MeshStandardMaterial({ color: "#26282c", metalness: 0, roughness: 0.92 }),
    rim: new THREE.MeshStandardMaterial({ color: "#9aa3ad", metalness: 1, roughness: 0.28 }),
    accent: new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.25, metalness: 0.2, roughness: 0.4 }),
    helmet: new THREE.MeshStandardMaterial({ color: "#c99a3b", metalness: 0.3, roughness: 0.3 }),
  };
}

export function buildCar(m: CarMaterials) {
  const car = new THREE.Group();

  // Monocoque + nose + engine cover (side profile, extruded across the width).
  const body = extrudeProfile(
    [
      [-2.3, 0.14],
      [2.72, 0.14],
      [2.78, 0.2],
      [1.35, 0.38],
      [0.62, 0.52],
      [0.18, 0.58],
      [-0.34, 0.56],
      [-0.5, 0.96],
      [-0.98, 0.94],
      [-2.05, 0.5],
      [-2.3, 0.42],
    ],
    0.44,
    0.07,
  );
  car.add(new THREE.Mesh(body, m.paint));

  // Sidepods
  const pod = (side: number) => {
    const g = extrudeProfile(
      [
        [-1.62, 0.14],
        [0.34, 0.14],
        [0.52, 0.22],
        [0.46, 0.44],
        [-0.2, 0.5],
        [-1.62, 0.3],
      ],
      0.42,
      0.06,
    );
    g.translate(side * 0.47, 0, 0);
    return g;
  };
  car.add(new THREE.Mesh(mergeGeometries([pod(1), pod(-1)]), m.paint));

  // Floor, front wing, rear wing (carbon)
  const carbon = mergeGeometries([
    box(1.55, 0.035, 3.4, 0, 0.1, -0.45),
    // front wing: two elements + endplates
    box(1.92, 0.03, 0.42, 0, 0.1, 2.62),
    box(1.8, 0.025, 0.22, 0, 0.18, 2.5, -0.25),
    box(0.03, 0.22, 0.52, 0.96, 0.17, 2.6),
    box(0.03, 0.22, 0.52, -0.96, 0.17, 2.6),
    // rear wing: main plane, flap, endplates, pylon
    box(1.04, 0.05, 0.34, 0, 0.94, -2.34),
    box(1.04, 0.03, 0.18, 0, 1.06, -2.44, 0.35),
    box(0.03, 0.58, 0.56, 0.52, 0.8, -2.36),
    box(0.03, 0.58, 0.56, -0.52, 0.8, -2.36),
    box(0.06, 0.42, 0.1, 0, 0.66, -2.26),
    // diffuser
    box(1.0, 0.18, 0.4, 0, 0.18, -2.25, 0.35),
  ]);
  car.add(new THREE.Mesh(carbon, m.carbon));

  // Halo: arc over the cockpit + centre pillar
  const halo = new THREE.TorusGeometry(0.33, 0.028, 8, 28, Math.PI);
  halo.rotateX(-Math.PI / 2);
  halo.rotateY(Math.PI);
  halo.translate(0, 0.78, -0.02);
  const pillar = rod(new THREE.Vector3(0, 0.55, 0.42), new THREE.Vector3(0, 0.79, 0.3), 0.03);
  car.add(new THREE.Mesh(mergeGeometries([halo, pillar]), m.carbon));

  // Helmet
  const helmet = new THREE.SphereGeometry(0.13, 20, 14);
  helmet.translate(0, 0.66, -0.08);
  car.add(new THREE.Mesh(helmet, m.helmet));

  // Accent stripes (glow)
  const stripes = mergeGeometries([
    box(0.06, 0.012, 1.4, 0, 0.45, 1.8, -0.17),
    box(0.06, 0.012, 1.1, 0, 0.8, -1.5, 0.37),
    box(0.012, 0.05, 1.3, 0.69, 0.33, -0.6),
    box(0.012, 0.05, 1.3, -0.69, 0.33, -0.6),
    box(1.9, 0.012, 0.03, 0, 0.12, 2.83),
    box(1.0, 0.012, 0.03, 0, 1.12, -2.52),
  ]);
  car.add(new THREE.Mesh(stripes, m.accent));

  // Wheels + suspension
  const wheels: THREE.Group[] = [];
  const susp: THREE.BufferGeometry[] = [];
  const corner = (x: number, z: number, r: number, w: number) => {
    const g = new THREE.Group();
    const tyre = new THREE.CylinderGeometry(r, r, w, 36, 1);
    tyre.rotateZ(Math.PI / 2);
    g.add(new THREE.Mesh(tyre, m.tyre));
    const rim = new THREE.CylinderGeometry(r * 0.62, r * 0.62, w + 0.01, 24);
    rim.rotateZ(Math.PI / 2);
    g.add(new THREE.Mesh(rim, m.rim));
    const band = new THREE.TorusGeometry(r * 0.8, 0.012, 6, 40);
    band.rotateY(Math.PI / 2);
    band.translate(Math.sign(x) * (w / 2 + 0.006), 0, 0);
    g.add(new THREE.Mesh(band, m.accent));
    g.position.set(x, r, z);
    car.add(g);
    wheels.push(g);
    const inner = new THREE.Vector3(Math.sign(x) * 0.24, 0.3, z);
    const hub = new THREE.Vector3(x - Math.sign(x) * (w / 2), r, z);
    susp.push(rod(inner.clone().add(new THREE.Vector3(0, 0.08, 0.18)), hub), rod(inner.clone().add(new THREE.Vector3(0, -0.08, -0.18)), hub));
  };
  corner(0.82, 1.78, 0.33, 0.32);
  corner(-0.82, 1.78, 0.33, 0.32);
  corner(0.8, -1.86, 0.36, 0.42);
  corner(-0.8, -1.86, 0.36, 0.42);
  car.add(new THREE.Mesh(mergeGeometries(susp), m.carbon));

  car.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      o.castShadow = false;
      o.receiveShadow = false;
    }
  });
  return { car, wheels };
}

/** Low-poly merged geometry for rival cars (instanced). */
export function rivalGeometry() {
  const parts: THREE.BufferGeometry[] = [
    box(0.5, 0.42, 4.6, 0, 0.36, 0.2),
    box(1.3, 0.3, 1.8, 0, 0.3, -0.7),
    box(1.9, 0.05, 0.4, 0, 0.1, 2.6),
    box(1.0, 0.05, 0.35, 0, 0.95, -2.3),
    box(0.04, 0.55, 0.5, 0.5, 0.75, -2.3),
    box(0.04, 0.55, 0.5, -0.5, 0.75, -2.3),
  ];
  const wheel = (x: number, z: number, r: number) => {
    const g = new THREE.CylinderGeometry(r, r, 0.36, 12);
    g.rotateZ(Math.PI / 2);
    g.translate(x, r, z);
    return g;
  };
  parts.push(wheel(0.82, 1.78, 0.33), wheel(-0.82, 1.78, 0.33), wheel(0.8, -1.86, 0.36), wheel(-0.8, -1.86, 0.36));
  return mergeGeometries(parts.map((g) => g.toNonIndexed()));
}
