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
// Two seams run along the strap, at the bottom of a deep crease between the padded centre and
// the padded edges. The thread pulls the leather in at every hole, which is where the shadow sits.
const INSET = 3.1, START = 4.6, PITCH = 1.95;         // mm from the edge, mm from the case, mm between two holes
const seamX = t => halfWidth(t) - INSET;
/** How deep in the crease a point is: { v: the narrow valley, w: its wide shoulders }, both 0..1. */
function crease(x, t) {
  const d = Math.abs(x) - seamX(t), mm = t * LEN, on = sstep(START - 1.6, START + 0.5, mm), hole = 0.5 + 0.5 * Math.cos((mm - START) / PITCH * Math.PI * 2);
  return { v: on * Math.exp(-(d * d) / (0.13 + 0.07 * hole)) * (0.62 + 0.38 * hole), w: on * Math.exp(-(d * d) / 1.15) };
}
// height of the leather above its centre line
function top(t, x, seam) {
  const u = Math.min(1, Math.abs(x) / halfWidth(t)), round = Math.pow(Math.sqrt(1 - Math.pow(u, 7)), 0.6);
  const dome = 1.06 - 0.2 * u * u; if (!seam) return thick(t) / 2 * round * dome;
  const { v, w } = crease(x, t); return thick(t) / 2 * round * (dome + 0.1 * sstep(2, 9, t * LEN)) - 0.36 * v - 0.42 * w;
}
// samples across the top, in mm: loose in the middle, tight around the seam and on the rounded edge
const NEAR = [-1.7, -1.3, -1, -0.75, -0.55, -0.38, -0.24, -0.12, 0, 0.12, 0.24, 0.38, 0.55, 0.75, 1, 1.3, 1.6], RIM = [1.15, 0.8, 0.5, 0.28, 0.12, 0.03, 0];
const across = t => { const w = halfWidth(t), c = seamX(t), h = [1.3, 2.6, 3.8].map(v => v * (c - 1.7) / 4.7).concat(NEAR.map(o => c + o), RIM.map(o => w - o)); return [...h.slice().reverse().map(v => -v), 0, ...h]; };
const TOP = across(0).length, UNDER = 18, K = TOP - 1 + UNDER;
function section(t, k, xs, seam) {
  if (k < TOP) return [xs[k], top(t, xs[k], seam)];
  const w = halfWidth(t), a = Math.PI * (k - TOP + 1) / UNDER, c = Math.cos(a), si = Math.sin(a);
  return [w * Math.sign(c) * Math.pow(Math.abs(c), 0.2), -thick(t) / 2 * Math.pow(Math.abs(si), 0.55) * 0.62];
}

function half(seam) {
  const N = Math.round(LEN / PITCH * (seam ? 5 : 2.5)), pos = [], uv = [], col = [], idx = [];   // five rows per stitch
  for (let i = 0; i <= N; i++) { const t = i / N, xs = across(t); for (let k = 0; k <= K; k++) {
    const [x, h] = section(t, k, xs, seam), { p, n, s } = frame(t, x);
    const q = p.clone().addScaledVector(n, h); pos.push(x, q.y, q.z);
    uv.push(x / 20 + 0.5, s * LEN / 20);
    let c = 1 - 0.5 * sstep(0.955, 0.995, Math.abs(x) / halfWidth(t));
    if (seam && k < TOP) { const { v, w } = crease(x, t); c *= (1 - 0.8 * v) * (1 - 0.42 * w); }      // light does not reach the bottom
    col.push(c, c, c);
  } }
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

// Saddle stitch, from hole to hole: slightly slanted, two-ply, diving into the leather at both ends.
const THREAD = 0.18, SLANT = 0.16, ALONG = 9, ROUND = 8;
function stitches() {
  const pos = [], idx = [], P = new THREE.Vector3(), T = new THREE.Vector3(), B = new THREE.Vector3();
  for (const side of [-1, 1]) for (let i = 0; START + (i + 1) * PITCH < LEN * 0.985; i++) {
    const line = [];
    for (let j = 0; j <= ALONG; j++) {
      const v = j / ALONG * 2 - 1, t = (START + (i + 0.5 + v * 0.43) * PITCH) / LEN, X = side * (seamX(t) + v * SLANT), fr = frame(t, X), mid = top(t, side * seamX(t), true);
      line.push([new THREE.Vector3(X, fr.p.y, fr.p.z).addScaledVector(fr.n, mid + THREAD * 1.15 - 0.42 * Math.pow(Math.abs(v), 4)), fr.n]);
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
