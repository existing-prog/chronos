// Geometry helpers: lathe profiles, cylinders, gear outlines with spokes,
// and smooth bridge outlines.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TAU } from '../lib/math.js';
export { RoundedBoxGeometry, mergeGeometries };

export const zUp = g => { g.rotateX(Math.PI / 2); return g; };
export const xAxis = g => { g.rotateZ(Math.PI / 2); return g; };
export const lathe = pts => zUp(new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), 128));
/** Lathe with crisp edges: each point pair is its own band, as if turned on a machine. */
export const latheHard = (pts, seg = 160) => mergeGeometries(pts.slice(1).map((p, i) => new THREE.LatheGeometry([new THREE.Vector2(...pts[i]), new THREE.Vector2(...p)], seg)).map(zUp));
export const cyl = (r, h, seg = 48) => zUp(new THREE.CylinderGeometry(r, r, h, seg));
export const add = (grp, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); grp.add(m); return m; };
export const extrude = (shape, depth, bevel) => new THREE.ExtrudeGeometry(shape, bevel
  ? { depth, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.3, bevelSegments: 1, curveSegments: 24 }
  : { depth, bevelEnabled: false, curveSegments: 20 });

export function gearShape(R, n, { rim = 0.7, hub = 0.8, spokes = 4, esc = false, root: rootIn } = {}) {
  const s = new THREE.Shape(), root = rootIn ?? (esc ? R - 0.55 : R - Math.max(0.22, R * 0.06)), da = TAU / n;
  for (let i = 0; i < n; i++) {
    const a = i * da;
    const pts = esc
      ? [[root, a], [R, a + da * 0.55], [R - 0.25, a + da * 0.62], [root, a + da * 0.7]]
      : [[root, a], [R, a + da * 0.22], [R, a + da * 0.48], [root, a + da * 0.7]];
    pts.forEach(([r, b], k) => { const x = Math.cos(b) * r, y = Math.sin(b) * r; (i || k) ? s.lineTo(x, y) : s.moveTo(x, y); });
  }
  s.closePath();
  const ri = root - rim, rh = hub + 0.3, sw = 0.28;
  if (spokes && ri > rh + 0.25) {
    for (let j = 0; j < spokes; j++) {
      const a0 = j / spokes * TAU, a1 = (j + 1) / spokes * TAU, p1 = sw / ri, p2 = sw / rh;
      const h = new THREE.Path();
      h.absarc(0, 0, ri, a0 + p1, a1 - p1, false);
      h.absarc(0, 0, rh, a1 - p2, a0 + p2, true);
      h.closePath(); s.holes.push(h);
    }
  }
  return s;
}
export function blob(pts) {
  const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]);
  s.splineThru(pts.slice(1).concat([pts[0]]).map(([x, y]) => new THREE.Vector2(x, y)));
  return s;
}

/** Flat-shaded mesh from quads and triangles given as corner lists. */
export function facets(faces) {
  const pos = [];
  for (const f of faces) for (let i = 1; i < f.length - 1; i++) pos.push(...f[0], ...f[i], ...f[i + 1]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  g.computeVertexNormals(); return g;
}

/** Closed outline through points, corners rounded by `r`; `arc(R, a0, a1)` gives points along a circle (degrees). */
export function outline(pts, r = 0.9) {
  const s = new THREE.Shape(), n = pts.length, V = pts.map(p => new THREE.Vector2(...p));
  for (let i = 0; i < n; i++) {
    const p = V[i], a = V[(i + n - 1) % n], b = V[(i + 1) % n];
    const u = a.clone().sub(p), w = b.clone().sub(p), k = Math.min(r, u.length() / 2.1, w.length() / 2.1);
    const p0 = p.clone().addScaledVector(u.normalize(), k), p1 = p.clone().addScaledVector(w.normalize(), k);
    i ? s.lineTo(p0.x, p0.y) : s.moveTo(p0.x, p0.y); s.quadraticCurveTo(p.x, p.y, p1.x, p1.y);
  }
  s.closePath(); return s;
}
export const arc = (R, a0, a1, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [Math.cos(a) * R, Math.sin(a) * R]; });
