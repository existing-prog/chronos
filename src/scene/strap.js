// The strap: padded leather that hugs the case between the lugs, closes around
// the wrist, and carries real stitches. Also the lugs, which grow out of the case.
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
// cross-section, from one edge over the top to the other and back underneath
function section(t, k) {
  const w = halfWidth(t), h = thick(t) / 2, a = k * Math.PI * 2;
  const c = Math.cos(a), si = Math.sin(a), ex = 0.2;
  const x = -w * Math.sign(c) * Math.pow(Math.abs(c), ex);
  // padded in the middle, thin at the stitched border
  const pad = 0.66 + 0.34 * sstep(0, 0.3, 1 - Math.abs(x) / w);
  return [x, h * Math.sign(si) * Math.pow(Math.abs(si), 0.55) * (si > 0 ? pad : 0.62)];
}

function half() {
  const N = 110, K = 56, pos = [], uv = [], col = [], idx = [];
  for (let i = 0; i <= N; i++) for (let k = 0; k <= K; k++) {
    const t = i / N, [x, h] = section(t, k / K), { p, n, s } = frame(t, x);
    const q = p.clone().addScaledVector(n, h); pos.push(x, q.y, q.z);
    uv.push(x / 20 + 0.5, s * LEN / 20);
    const edge = 1 - 0.5 * sstep(0.955, 0.995, Math.abs(x) / halfWidth(t)); col.push(edge, edge, edge);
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

function stitches() {
  const out = [], n = Math.floor(LEN / 3.1), X = new THREE.Vector3(1, 0, 0), m = new THREE.Matrix4();
  const put = (x, t, along, len) => {
    const w = halfWidth(t), pad = 0.66 + 0.34 * sstep(0, 0.3, 1 - Math.abs(x) / w), { p, n: nn, T } = frame(t, x);
    const g = new THREE.CapsuleGeometry(0.17, len, 3, 8);
    const Yv = along ? T.clone() : X.clone(), Zv = nn.clone(), Xv = new THREE.Vector3().crossVectors(Yv, Zv);
    m.makeBasis(Xv, Yv, Zv).setPosition(x, p.y + nn.y * (thick(t) / 2 * pad - 0.02), p.z + nn.z * (thick(t) / 2 * pad - 0.02));
    out.push(g.applyMatrix4(m));
  };
  for (let i = 0; i < n; i++) { const t = 0.035 + 0.945 * i / n; for (const s of [-1, 1]) put(s * (halfWidth(t) - 1.35), t, true, 1.7); }
  for (let i = -2; i <= 2; i++) put(i * 2.95, 0.035, false, 1.7);
  return mergeGeometries(out);
}
const flip = g => g.clone().rotateZ(Math.PI);
/** Leather and stitches for a case of radius `r`. */
export function makeStrap(r) {
  caseR = r; const g = half(), s = stitches();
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
