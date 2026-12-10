// Generates small data files used by the 3D scenes.
// Usage: node scripts/build-data.mjs <path-to-canonical_face_model.obj>
//   - content/generated/faceMesh.json : MediaPipe canonical face mesh (Apache-2.0), 468 landmarks + triangles
//   - content/generated/landDots.json : [lon, lat] points on land, sampled on a Fibonacci sphere (Natural Earth, public domain)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { geoContains } from "d3-geo";
import { feature } from "topojson-client";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "content", "generated");
fs.mkdirSync(outDir, { recursive: true });

// ── Face mesh ──
const objPath = process.argv[2];
if (objPath) {
  const lines = fs.readFileSync(objPath, "utf8").split("\n");
  const v = [];
  const f = [];
  for (const line of lines) {
    const p = line.trim().split(/\s+/);
    if (p[0] === "v") v.push(...p.slice(1, 4).map((n) => Math.round(parseFloat(n) * 1000) / 1000));
    if (p[0] === "f") f.push(...p.slice(1, 4).map((n) => parseInt(n.split("/")[0], 10) - 1));
  }
  fs.writeFileSync(path.join(outDir, "faceMesh.json"), JSON.stringify({ license: "Apache-2.0, MediaPipe canonical face model", v, f }));
  console.log(`faceMesh.json: ${v.length / 3} vertices, ${f.length / 3} triangles`);
}

// ── Land dots ──
const topo = JSON.parse(fs.readFileSync(path.join(root, "node_modules/world-atlas/land-110m.json"), "utf8"));
const land = feature(topo, topo.objects.land);
const N = 16000;
const dots = [];
const golden = Math.PI * (3 - Math.sqrt(5));
for (let i = 0; i < N; i++) {
  const y = 1 - (i / (N - 1)) * 2;
  const theta = golden * i;
  const lat = (Math.asin(y) * 180) / Math.PI;
  const lon = ((((theta * 180) / Math.PI) % 360) + 540) % 360 - 180;
  if (geoContains(land, [lon, lat])) dots.push(Math.round(lon * 10) / 10, Math.round(lat * 10) / 10);
}
fs.writeFileSync(path.join(outDir, "landDots.json"), JSON.stringify(dots));
console.log(`landDots.json: ${dots.length / 2} land points`);
