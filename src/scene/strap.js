// The strap: padded leather that hugs the case between the lugs, closes around
// the wrist, and is saddle-stitched. Also the lugs, which grow out of the case.
import * as THREE from 'three';
import { mergeGeometries } from './geometry.js';
import { clamp, sstep } from '../lib/math.js';

// centre line of one half, from the case to the buckle: [y, z] in millimetres
const LINE = [[17.4, 0.1], [21.5, -0.35], [25.5, -1.9], [29.2, -5.2], [31.9, -10.2], [33.4, -17], [33.1, -25], [30.6, -33], [25.6, -39.8], [18.2, -45], [9, -48], [-0.4, -49]];
const curve = new THREE.CatmullRomCurve3(LINE.map(([y, z]) => new THREE.Vector3(0, y, z)));
curve.arcLengthDivisions = 600;
let caseR = 20.75;                                   // the leather is cut to this radius at the case
const LEN = curve.getLength(), Y0 = LINE[0][0];

const halfWidth = t => 10.15 - 2.0 * sstep(0.1, 0.85, t);
const thick = t => 3.1 - 1.3 * sstep(0.02, 0.5, t);
/** Point, normal of the leather at t (0..1 along) and x (mm across). The end is cut to the curve of the case. */
function frame(t, x) {
  const start = Math.sqrt(caseR * caseR - x * x) - Y0, s = clamp((start + (LEN - start) * t) / LEN);
  const p = curve.getPointAt(s), T = curve.getTangentAt(s);
  return { p, n: new THREE.Vector3(0, -T.z, T.y), T, s };
}
// The seam: a U that follows both edges and turns, with round corners, in front of the case.
const INSET = 1.5, SEAM0 = 2.9, CORNER = 1.9;        // mm from the edge, mm from the case, corner radius
const seamDist = (x, t) => {
  const qx = Math.abs(x) - (halfWidth(t) - INSET) + CORNER, qy = SEAM0 + CORNER - t * LEN;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - CORNER;
};
// height of the leather above its centre line: padded in the middle, thin at the border, pulled in along the seam
function top(t, x, seam) {
  const u = Math.min(1, Math.abs(x) / halfWidth(t)), si = Math.sqrt(1 - Math.pow(u, 10));
  const pad = 0.66 + 0.34 * sstep(0, 0.3, 1 - u), d = seam ? seamDist(x, t) : 9;
  return thick(t) / 2 * Math.pow(si, 0.55) * pad - 0.24 * Math.exp(-(d * d) / 0.12) - 0.07 * Math.exp(-(d * d) / 0.9);
}
// samples across the top (as a share of the half width), tighter where the seam runs; then down the side and underneath
const ACROSS = (() => {
  const h = [0, 0.12, 0.24, 0.36, 0.47, 0.56, 0.63, 0.68, 0.72, 0.75, 0.775, 0.795, 0.81, 0.825, 0.84, 0.855, 0.87, 0.89, 0.915, 0.94, 0.96, 0.975, 0.987, 0.995, 1];
  return [...h.slice(1).reverse().map(v => -v), ...h];
})();
const UNDER = 22, K = ACROSS.length - 1 + UNDER;
function section(t, k, seam) {
  const w = halfWidth(t);
  if (k < ACROSS.length) { const x = ACROSS[k] * w; return [x, top(t, x, seam)]; }
  const a = Math.PI * (k - ACROSS.length + 1) / UNDER, c = Math.cos(a), si = Math.sin(a);
  return [w * Math.sign(c) * Math.pow(Math.abs(c), 0.2), -thick(t) / 2 * Math.pow(Math.abs(si), 0.55) * 0.62];
}
// rows along the strap, tighter where the seam turns
const ROWS = (() => { const r = []; for (let d = 0; d < 6.4; d += 0.2) r.push(d / LEN); for (let i = 0, a = r.at(-1); i < 92; i++) r.push(a + (1 - a) * (i + 1) / 92); return r; })();

function half(seam) {
  const N = ROWS.length - 1, pos = [], uv = [], col = [], idx = [];
  for (let i = 0; i <= N; i++) for (let k = 0; k <= K; k++) {
    const t = ROWS[i], [x, h] = section(t, k, seam), { p, n, s } = frame(t, x);
    const q = p.clone().addScaledVector(n, h); pos.push(x, q.y, q.z);
    uv.push(x / 20 + 0.5, s * LEN / 20);
    const d = seam && k < ACROSS.length ? seamDist(x, t) : 9;
    const edge = (1 - 0.5 * sstep(0.955, 0.995, Math.abs(x) / halfWidth(t))) * (1 - 0.5 * Math.exp(-(d * d) / 0.1)); col.push(edge, edge, edge);
  }
  const R = K + 1;
  for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i * R + k; idx.push(a, a + 1, a + R, a + 1, a + R + 1, a + R); }
  // cap at the case
  const c0 = pos.length / 3; for (let k = 0; k <= K; k++) { pos.push(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]); uv.push(0, 0); col.push(0.4, 0.4, 0.4); }
  for (let k = 1; k < K; k++) idx.push(c0, c0 + k + 1, c0 + k);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  // weld the shading along the seam of the section
  const nr = g.attributes.normal;
  for (let i = 0; i <= N; i++) { const a = i * R, b = a + K, v = new THREE.Vector3().fromBufferAttribute(nr, a).add(new THREE.Vector3().fromBufferAttribute(nr, b)).normalize(); nr.setXYZ(a, v.x, v.y, v.z); nr.setXYZ(b, v.x, v.y, v.z); }
  return g;
}

// Saddle stitch: short, close, slightly slanted; a two-ply thread that dives into the leather at both ends.
const PITCH = 1.8, LENGTH = 1.5, THREAD = 0.115, SLANT = 0.09, ALONG = 9, ROUND = 8;
function stitches() {
  const path = [], side = t => halfWidth(t) - INSET, x0 = side(SEAM0 / LEN) - CORNER, q = Math.PI / 2;
  for (let d = 0.975 * LEN; d > SEAM0 + CORNER; d -= 0.1) path.push([-side(d / LEN), d]);
  for (let i = 0; i <= 16; i++) path.push([-x0 - Math.cos(i / 16 * q) * CORNER, SEAM0 + CORNER - Math.sin(i / 16 * q) * CORNER]);
  for (let i = 1; i < 100; i++) path.push([-x0 + 2 * x0 * i / 100, SEAM0]);
  const mid = path.length; for (let i = mid - 100; i >= 0; i--) path.push([-path[i][0], path[i][1]]);
  const acc = [0]; for (let i = 1; i < path.length; i++) acc.push(acc[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  const total = acc.at(-1), count = Math.round(total / PITCH); let at = 1;
  const point = l => { while (at > 1 && acc[at - 1] > l) at--; while (at < acc.length - 1 && acc[at] < l) at++; const f = (l - acc[at - 1]) / (acc[at] - acc[at - 1]), a = path[at - 1], b = path[at]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, b[0] - a[0], b[1] - a[1]]; };
  const pos = [], idx = [], P = new THREE.Vector3(), T = new THREE.Vector3(), B = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    const c = (i + 0.5) * total / count, line = [];
    for (let j = 0; j <= ALONG; j++) {
      const v = j / ALONG * 2 - 1, [x, d, dx, dd] = point(Math.min(total, Math.max(0, c + v * LENGTH / 2))), n = Math.hypot(dx, dd) || 1, o = v * SLANT;
      const X = x - dd / n * o, t = (d + dx / n * o) / LEN, fr = frame(t, X);
      line.push([new THREE.Vector3(X, fr.p.y, fr.p.z).addScaledVector(fr.n, top(t, X, true) + THREAD * 1.3 - 0.34 * Math.pow(Math.abs(v), 6)), fr.n]);
    }
    const base = pos.length / 3;
    line.forEach(([p, n], j) => {
      T.subVectors(line[Math.min(ALONG, j + 1)][0], line[Math.max(0, j - 1)][0]).normalize(); B.crossVectors(T, n).normalize();
      for (let k = 0; k < ROUND; k++) {
        const a = k / ROUND * Math.PI * 2, r = THREAD * (1 + 0.13 * Math.cos(2 * a - j * 1.5));
        P.copy(p).addScaledVector(n, Math.sin(a) * r).addScaledVector(B, Math.cos(a) * r * 1.12); pos.push(P.x, P.y, P.z);
        if (j < ALONG) { const u = base + j * ROUND + k, w = base + j * ROUND + (k + 1) % ROUND; idx.push(u, u + ROUND, w, w, u + ROUND, w + ROUND); }
      }
    });
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const flip = g => g.clone().rotateZ(Math.PI);
/** Leather and stitches for a case of radius `r`; `seam: false` gives a plain rubber strap. */
export function makeStrap(r, seam = true) {
  caseR = r; const g = half(seam), s = stitches();
  return { strap: mergeGeometries([g, flip(g)]), stitch: mergeGeometries([s, flip(s)]) };
}
export const { strap: strapGeo, stitch: stitchGeo } = makeStrap(20.75);

/* ---------- lugs ---------- */
// One lug (x > 0, y > 0): stations from inside the case to the tip. Inner side straight
// (it holds the strap), outer side flowing from the case wall, top falling to the wrist.
const LUG = [ // y, inner x, outer x, top z, bottom z
  [10.6, 10.5, 17.6, 1.35, -1.9], [13, 10.5, 16.65, 1.35, -2.2], [15.3, 10.5, 16.05, 1.3, -2.6], [17.6, 10.5, 15.65, 1.15, -3.0], [20, 10.5, 15.2, 0.85, -3.5],
  [22.3, 10.5, 14.7, -0.15, -4.2], [24.3, 10.5, 14.2, -1.5, -4.95], [25.9, 10.55, 13.75, -3.1, -5.6], [26.8, 10.8, 13.3, -4.6, -5.85]];
/** { body, bevel }: brushed flanks and top, polished chamfers. */
export function lugGeo(sx, sy, { table = LUG, c = 0.95, d = 0.45, straight = false } = {}) {
  const sp = [0, 1, 2, 3, 4].map(c => { const v = table.map(l => new THREE.Vector3(l[0], l[c], 0)); if (!straight) return new THREE.CatmullRomCurve3(v); const p = new THREE.CurvePath(); v.slice(1).forEach((b, i) => p.add(new THREE.LineCurve3(v[i], b))); return p; }), N = straight ? 60 : 28;
  const st = []; for (let i = 0; i <= N; i++) { const v = sp.map((q, c) => { const p = q.getPoint(i / N); return c ? p.y : p.x; }); st.push(v); }
  // section corners, going round: chamfer c on the top edges
  const ring = ([y, xi, xo, zt, zb]) => { return [[xi, y, zb], [xi, y, zt - d], [xi + d, y, zt], [xo - c, y, zt], [xo, y, zt - c], [xo, y, zb + d], [xo - d, y, zb]]; };
  const rings = st.map(ring), n = 7, faceOf = { body: [0, 2, 4, 6], bevel: [1, 3, 5] };
  const flipW = sx * sy < 0, make = list => {
    const pos = [], idx = [];
    for (const k of list) { const b = pos.length / 3; for (const r of rings) for (const q of [r[k], r[(k + 1) % n]]) pos.push(q[0] * sx, q[1] * sy, q[2]);
      for (let i = 0; i < N; i++) { const a = b + i * 2; flipW ? idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) : idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const end = pos.length / 3; if (list === faceOf.body) { for (const q of rings[N]) pos.push(q[0] * sx, q[1] * sy, q[2]); for (let k = 1; k < n - 1; k++) flipW ? idx.push(end, end + k + 1, end + k) : idx.push(end, end + k, end + k + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(pos.length / 3 * 2 ? new Float32Array(pos.length / 3 * 2) : [], 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  return { body: make(faceOf.body), bevel: make(faceOf.bevel) };
}
