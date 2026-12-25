// The four case families of the collections, built on the site's movement, dial and strap.
// Only the Blender export uses this module (src/dev/expose.js): visitors never download it.
//   NOCTIS    twelve-sided case and bezel, open-worked plate and hands, tourbillon on N-02
//   ASTRUM    thin case, narrow bezel, leaf hands, moon and calendar in relief
//   VANTAGE   tachymeter bezel, crown guards, mushroom pushers, luminous batons
//   HERITAGE  coin-edge case, onion crown, pomme hands, small seconds
import * as THREE from 'three';
import { toCreasedNormals, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { P } from './materials.js';
import { watch, parts, idxMeshes, plateMesh, dialSideMesh, B, C, T, F, E, wheels } from './watch.js';
import { strapM, stitchM, M } from './materials.js';
import { cyl, xAxis, add, extrude, gearShape, facets, latheHard } from './geometry.js';
import { lugGeo, makeStrap } from './strap.js';
import { TAU, clamp } from '../lib/math.js';

const mat = (name, o = {}) => { const m = P({ metalness: 1, roughness: 0.2, ...o }); m.name = name; return m; };
export const V = { body: mat('v_body'), pol: mat('v_pol'), hand: mat('v_hand'), lume: mat('v_lume', { metalness: 0 }), ins: mat('v_insert', { metalness: 0 }), tach: mat('v_tach', { metalness: 0 }),
  acc: mat('v_accent'), moon: mat('v_moon'), gem: mat('v_gem', { metalness: 0 }), sk: mat('v_skel'), skb: mat('v_skelBev'), rose: mat('v_cage') };

/** Turned shell whose rings can be round (p = 0) or n-sided (p = 1); `bump(angle)` adds to the radius. */
function shell(rings, { n = 12, steps = 360, bump = null, crease = 0.35, closed = false } = {}) {
  const pos = [], idx = [], R = steps, list = closed ? [...rings, rings[0]] : rings;
  list.forEach(([r, z, p = 0, b = 0]) => { for (let i = 0; i < R; i++) {
    const a = i / R * TAU, s = TAU / n, k = ((a + s / 2) % s) - s / 2, rr = r * (1 - p) + p * r / Math.cos(k) + (bump && b ? b * bump(a) : 0);
    pos.push(Math.cos(a) * rr, Math.sin(a) * rr, z);
  } });
  for (let j = 0; j < list.length - 1; j++) for (let i = 0; i < R; i++) { const a = j * R + i, b = j * R + (i + 1) % R, c = a + R, d = b + R; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const o = toCreasedNormals(g, crease); o.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(o.attributes.position.count * 2), 2)); return mergeVertices(o);
}
const bev = (shape, depth, t = 0.06) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: t, bevelSize: t, bevelSegments: 2, curveSegments: 32 });
const poly = (pts, holes = []) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); holes.forEach(h => s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(...p))))); return s; };
const pivot = (g, z, a, x = 0, y = 0) => { const p = new THREE.Group(); p.position.set(x, y, z); p.rotation.z = -a * TAU; g.add(p); return p; };
const lugs = (g, o) => { for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const l = lugGeo(sx, sy, o); add(g, l.body, V.body); add(g, l.bevel, V.pol); } };
const fluted = (r, h, n, d) => { const s = new THREE.Shape(); for (let i = 0; i <= n * 6; i++) { const a = i / (n * 6) * TAU, rr = r - d * Math.pow(Math.abs(Math.sin(a * n / 2)), 0.7); i ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(rr, 0); } const e = bev(s, h, 0.12); e.translate(0, 0, -h / 2); e.rotateY(Math.PI / 2); return e; };
const small = (g, x, y, len, a, m, z = 1.95) => { const p = pivot(g, z, a, x, y); add(p, bev(poly([[-0.09, -0.8], [0.09, -0.8], [0.04, len], [-0.04, len]]), 0.05, 0.03), m); add(p, cyl(0.32, 0.16, 24), m, 0, 0, 0.04); };

/* ---------- NOCTIS ---------- */
function noctis(g, L, ref) {
  add(g, shell([[17, -2.6], [19.0, -2.6, 1], [20.1, -1.7, 1], [20.35, 0.9, 1], [19.7, 2.0, 1], [18.4, 2.5, 1], [17, 2.5]]), V.body);
  add(g, shell([[16.35, 1.75], [16.75, 3.1], [16.95, 4.0], [17.35, 4.15], [18.35, 3.75, 1], [19.35, 2.75, 1], [19.35, 2.3, 1], [17, 2.3]]), V.pol);
  lugs(g, { straight: true, c: 1.7, d: 0.4, table: [[10.4, 10.5, 17.3, 1.5, -1.8], [17.5, 10.5, 16.4, 1.5, -2.8], [21.6, 10.5, 15.6, 0.3, -4.2], [25.6, 10.5, 14.5, -3.4, -5.7], [26.6, 11.2, 13.9, -5.0, -5.9]] });
  add(g, fluted(2.5, 2.6, 12, 0.5), V.body, 22.4, 0, 0); add(g, xAxis(cylZ(1.6, 0.3)), V.pol, 23.9, 0, 0); add(g, xAxis(cylZ(1.2, 2.2)), V.body, 20.6, 0, 0);
  // open-worked sword hands
  const [h, m] = L.time;
  const sword = (z, len, w, a) => { const p = pivot(g, z, a), y0 = 2.0; add(p, bev(poly([[-0.35, -2.2], [0.35, -2.2], [0.35, 1], [w, len * 0.62], [0, len], [-w, len * 0.62], [-0.35, 1]], [[[0, y0], [-w * 0.52, len * 0.6], [0, len * 0.82], [w * 0.52, len * 0.6]]]), 0.12, 0.06), V.hand); add(p, cyl(1.0, 0.36, 40), V.hand, 0, 0, 0.1); add(p, cyl(0.45, 0.44, 32), V.pol, 0, 0, 0.12); };
  sword(1.9, 9.4, 0.95, (h + m / 60) / 12); sword(2.14, 13.6, 0.85, m / 60);
  // wedge indices
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, w0 = i % 3 ? 0.42 : 0.62, l0 = i % 3 ? 1.5 : 1.9; const t = facets([[[0, -l0, 0.42], [w0, l0, 0], [0, l0, 0.42]], [[0, -l0, 0.42], [0, l0, 0.42], [-w0, l0, 0]], [[0, -l0, 0.42], [w0 * 0.55, -l0, 0], [w0, l0, 0]], [[0, -l0, 0.42], [-w0, l0, 0], [-w0 * 0.55, -l0, 0]], [[0, l0, 0.42], [w0, l0, 0], [-w0, l0, 0]], [[0, -l0, 0.42], [-w0 * 0.55, -l0, 0], [w0 * 0.55, -l0, 0]]]);
    const k = add(g, t, V.hand, Math.sin(a) * 13.4, Math.cos(a) * 13.4, 1.66); k.rotation.z = -a; }
  // open-worked main plate: a ring and arms to every pivot, polished bevels
  const tb = ref === 'N-02', TB = [0, -7.35], z = 0.15;
  const ring = new THREE.Shape(); ring.absarc(0, 0, 16.4, 0, TAU); const ho = new THREE.Path(); ho.absarc(0, 0, 11.2, 0, TAU, true); ring.holes.push(ho);
  add(g, bev(ring, 0.6, 0.16), [V.sk, V.skb], 0, 0, z);
  const arm = (x0, y0, x1, y1, w = 0.75) => { const a = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0), s = new THREE.Shape(); s.absarc(0, 0, w, Math.PI / 2, Math.PI * 1.5); s.absarc(l, 0, w, -Math.PI / 2, Math.PI / 2); s.closePath(); const q = add(g, bev(s, 0.5, 0.16), [V.sk, V.skb], x0, y0, z + 0.05); q.rotation.z = a; };
  const hub = ([x, y], r = 1.15) => { add(g, bev(new THREE.Shape().absarc(0, 0, r, 0, TAU), 0.6, 0.16), [V.sk, V.skb], x, y, z); add(g, cyl(0.42, 0.2, 24), M.ruby, x, y, z + 0.8); add(g, new THREE.TorusGeometry(0.6, 0.1, 8, 32), M.gold, x, y, z + 0.78); };
  arm(...B, -11.8, 6.4); arm(...B, -3.5, 12.4); arm(...B, ...C); arm(...C, ...T); arm(...T, 9.4, 8.4); arm(...T, ...F); arm(...F, 12.8, 1.2);
  [B, C, T, F].forEach(q => hub(q, q === B ? 1.5 : 1.15));
  if (!tb) { arm(...F, ...E); hub(E, 0.95); }
  // open barrel: toothed ring with spokes, the mainspring in sight
  const bw = add(g, extrude(gearShape(5.4, 72, { rim: 0.55, hub: 0.9, spokes: 5 }), 0.3), M.brass, B[0], B[1], -0.55); bw.rotation.z = 0.3;
  for (const n of ['drum', 'cover']) parts[n].visible = false;
  if (tb) {
    for (const n of ['balance', 'hair', 'cock', 'fork']) parts[n].visible = false; wheels.E.visible = false;
    const t = new THREE.Group(); t.position.set(...TB, 0); g.add(t);
    const rg = (r0, r1) => { const s = new THREE.Shape(); s.absarc(0, 0, r1, 0, TAU); const q = new THREE.Path(); q.absarc(0, 0, r0, 0, TAU, true); s.holes.push(q); return s; };
    add(t, extrude(gearShape(4.75, 90, { rim: 0.5, hub: 0.6, spokes: 0 }), 0.25), M.brass, 0, 0, -1.9);
    add(t, bev(rg(4.0, 4.4), 0.22, 0.07), V.rose, 0, 0, -1.4); add(t, bev(rg(3.95, 4.3), 0.2, 0.07), V.rose, 0, 0, 0.75);
    for (let k = 0; k < 3; k++) { const p = new THREE.Group(); p.rotation.z = k / 3 * TAU + 0.35; t.add(p);
      const c = new THREE.Shape(); c.moveTo(0.3, 0.42); c.quadraticCurveTo(2.2, 0.12, 4.1, 0.75); c.lineTo(4.2, 0.35); c.quadraticCurveTo(2.4, -0.3, 0.3, -0.42); c.closePath(); add(p, bev(c, 0.2, 0.07), V.rose, 0, 0, 0.78); add(p, cyl(0.16, 2.2, 12), V.rose, 4.15, 0.55, -0.3); add(p, cyl(0.3, 0.12, 20), M.blued, 4.15, 0.55, 1.08); }
    add(t, new THREE.TorusGeometry(3.05, 0.2, 12, 96), M.gold, 0, 0, 0.1); for (let k = 0; k < 2; k++) { const q = add(t, new THREE.BoxGeometry(6, 0.26, 0.16), M.gold, 0, 0, 0.1); q.rotation.z = k * Math.PI / 2 + 0.6; }
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; add(t, new THREE.SphereGeometry(0.2, 12, 8), M.gold, Math.cos(a) * 3.3, Math.sin(a) * 3.3, 0.1); }
    class Sp extends THREE.Curve { getPoint(u, o = new THREE.Vector3()) { const a = u * TAU * 8, r = 0.45 + u * 1.75; return o.set(Math.cos(a) * r, Math.sin(a) * r, 0.45); } }
    add(t, new THREE.TubeGeometry(new Sp(), 600, 0.04, 4, false), M.spring); add(t, cyl(0.42, 0.24, 24), V.rose, 0, 0, 0.98); add(t, cyl(0.26, 0.12, 24), M.ruby, 0, 0, 1.12);
    arm(-11.8, -7.35, -4.95, -7.35, 0.6); arm(4.95, -7.35, 11.8, -7.35, 0.6); arm(0, -12.4, 0, -13.5, 0.6);
  }
  return { r: 20.6 };
}
const cylZ = (r, h) => new THREE.CylinderGeometry(r, r, h, 64);

/* ---------- ASTRUM ---------- */
function astrum(g, L) {
  add(g, shell([[17, -2.3], [18.6, -2.3], [19.3, -1.5], [19.6, -0.2], [19.3, 1.3], [18.4, 2.3], [17, 2.4]], { crease: 0.9 }), V.pol);
  add(g, shell([[16.35, 1.75], [16.85, 3.2], [17.0, 3.75], [17.35, 3.85], [18.1, 3.1], [18.4, 2.3], [17, 2.3]], { crease: 0.5 }), V.pol);
  lugs(g, { c: 0.7, d: 0.35, table: [[11, 10.5, 16.3, 1.0, -1.6], [14, 10.5, 14.9, 1.0, -1.9], [17, 10.5, 14.0, 0.7, -2.3], [20, 10.5, 13.4, 0.0, -2.9], [23, 10.5, 12.95, -1.6, -3.8], [25, 10.55, 12.6, -3.2, -4.6], [25.8, 10.8, 12.2, -4.3, -4.9]] });
  add(g, fluted(1.9, 2.0, 24, 0.16), V.body, 21.0, 0, 0); add(g, xAxis(cylZ(0.8, 1.6)), V.body, 19.8, 0, 0);
  { const q = add(g, new THREE.SphereGeometry(1.25, 32, 16, 0, TAU, 0, Math.PI / 2).rotateZ(-Math.PI / 2).scale(0.7, 1, 1), V.gem, 22.05, 0, 0); q.name = 'cabochon'; }
  const [h, m] = L.time;
  const leaf = (z, len, w, a) => { const p = pivot(g, z, a), s = new THREE.Shape(); s.moveTo(-0.22, -1.9); s.lineTo(0.22, -1.9); s.lineTo(0.16, 0.8); s.bezierCurveTo(w * 1.5, len * 0.35, w, len * 0.7, 0, len); s.bezierCurveTo(-w, len * 0.7, -w * 1.5, len * 0.35, -0.16, 0.8); s.closePath(); add(p, bev(s, 0.07, 0.07), V.hand); add(p, cyl(0.75, 0.32, 40), V.hand, 0, 0, 0.08); add(p, cyl(0.3, 0.42, 24), V.pol, 0, 0, 0.1); };
  leaf(1.9, 9.4, 0.62, (h + m / 60) / 12); leaf(2.14, 14.0, 0.5, m / 60);
  if (!L.noIdx) for (let i = 0; i < 12; i++) { if (i === 6 || (L.dial.cal && (i === 3 || i === 9))) continue; const a = i / 12 * TAU, big = i % 3 === 0; for (const o of i ? [0] : [-0.42, 0.42]) { const q = add(g, bev(poly([[-0.13, -1.5], [0.13, -1.5], [0.13, 1.5], [-0.13, 1.5]]), 0.2, 0.08), V.hand, Math.sin(a) * 13.3 + Math.cos(a) * o, Math.cos(a) * 13.3 - Math.sin(a) * o, 1.64); q.rotation.z = -a; q.scale.y = big ? 1 : 0.72; } }
  if (L.dial.style === 'astro') { const my = -0.25 * 33.2, R = 0.118 * 33.2;
    const arc = (x, r) => add(g, new THREE.TorusGeometry(r, 0.09, 10, 64, Math.PI), V.moon, x, my, 1.7); arc(0, R); arc(-R / 2, R / 2); arc(R / 2, R / 2);
    const s = add(g, new THREE.SphereGeometry(R * 0.36, 48, 24).scale(1, 1, 0.16), V.moon, R * 0.1, my + R * 0.6, 1.62); s.name = 'moon'; }
  if (L.dial.cal) { small(g, -0.215 * 33.2, 0, 2.5, 0.96, V.hand); small(g, 0.215 * 33.2, 0, 2.5, 24 / 31, V.hand); }
  if (L.dial.style === 'chart') { add(g, new THREE.TorusGeometry(13.9, 0.07, 8, 180), V.moon, 0, 0, 1.68); }
  return { r: 19.75 };
}

/* ---------- VANTAGE ---------- */
function vantage(g, L) {
  const guard = a => { const k = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); return clamp(1 - Math.abs(k - 0.2) / 0.085) ** 0.6; };
  add(g, shell([[17, -2.9], [19.6, -2.9], [20.6, -2.2, 0, 1.4], [20.8, 0.2, 0, 2.1], [20.5, 1.5, 0, 1.5], [19.4, 2.3], [17, 2.4]], { bump: guard, steps: 720, crease: 0.5 }), V.body);
  add(g, shell([[16.35, 1.75], [16.7, 3.4], [16.8, 4.1], [17.05, 4.25]], {}), V.pol);
  add(g, shell([[17.05, 4.25], [19.85, 3.3]], { crease: 1 }), V.ins);
  add(g, shell([[19.85, 3.3], [20.3, 3.05], [20.35, 2.5], [17, 2.4]], { crease: 0.3 }), V.pol);
  { // printed tachymeter scale, a hair above the insert; UVs are planar so the artwork is a simple ring
    const t = new THREE.RingGeometry(17.05, 19.85, 256, 1), p = t.attributes.position, u = t.attributes.uv;
    for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getY(i)); p.setZ(i, 4.25 - (r - 17.05) / 2.8 * 0.95 + 0.012); u.setXY(i, p.getX(i) / 40 + 0.5, p.getY(i) / 40 + 0.5); }
    t.computeVertexNormals(); add(g, t, V.tach).name = 'tachymeter'; }
  lugs(g, { c: 1.35, d: 0.5, table: [[9.6, 10.5, 18.4, 1.5, -2.2], [13, 10.5, 17.9, 1.5, -2.6], [17, 10.5, 17.0, 1.2, -3.3], [20.5, 10.5, 16.0, 0.3, -4.1], [23.5, 10.5, 15.1, -1.4, -5.0], [25.6, 10.6, 14.5, -3.3, -5.8], [26.5, 11, 13.9, -4.9, -6.1]] });
  add(g, fluted(2.7, 2.5, 20, 0.3), V.body, 23.6, 0, 0); add(g, xAxis(cylZ(2.0, 0.3)), V.pol, 25.0, 0, 0); add(g, xAxis(cylZ(1.4, 2.6)), V.body, 21.6, 0, 0);
  for (const sy of [-1, 1]) { const p = new THREE.Group(); p.rotation.z = sy * 0.56; g.add(p); add(p, xAxis(cylZ(1.05, 3)), V.body, 21.4, 0, 0); add(p, xAxis(cylZ(1.5, 0.5)), V.pol, 22.2, 0, 0); add(p, xAxis(new THREE.CylinderGeometry(1.85, 1.65, 1.1, 48)), V.pol, 23.5, 0, 0); }
  const [h, m, sc] = L.time;
  const baton = (z, len, w, a) => { const p = pivot(g, z, a), i = 0.26; add(p, bev(poly([[-0.3, -2], [0.3, -2], [0.3, 1.2], [w, 1.8], [w, len - 0.9], [0, len], [-w, len - 0.9], [-w, 1.8], [-0.3, 1.2]]), 0.09, 0.06), V.hand); add(p, bev(poly([[-w + i, 3], [w - i, 3], [w - i, len - 1.3], [0, len - 0.8], [-w + i, len - 1.3]]), 0.05, 0.03), V.lume, 0, 0, 0.12); add(p, cyl(1.0, 0.34, 40), V.hand, 0, 0, 0.1); };
  baton(1.9, 9.0, 0.72, (h + m / 60) / 12); baton(2.16, 13.4, 0.62, m / 60);
  { const p = pivot(g, 2.44, sc / 60); add(p, bev(poly([[-0.11, -4.4], [0.11, -4.4], [0.05, 15.2], [-0.05, 15.2]]), 0.05, 0.03), V.acc); add(p, bev(poly([[-0.45, -4.6], [0.45, -4.6], [0.3, -2.2], [-0.3, -2.2]]), 0.05, 0.03), V.acc); add(p, cyl(0.62, 0.3, 32), V.acc, 0, 0, 0.06); }
  for (let i = 0; i < 12; i++) { if (i === 3 || i === 9) continue; const a = i / 12 * TAU; for (const o of i ? [0] : [-0.75, 0.75]) { const q = new THREE.Group(); q.position.set(Math.sin(a) * 13.5 + Math.cos(a) * o, Math.cos(a) * 13.5 - Math.sin(a) * o, 1.64); q.rotation.z = -a; g.add(q); add(q, bev(poly([[-0.52, -1.25], [0.52, -1.25], [0.52, 1.25], [-0.52, 1.25]]), 0.24, 0.07), V.hand); add(q, bev(poly([[-0.3, -1.02], [0.3, -1.02], [0.3, 1.02], [-0.3, 1.02]]), 0.03, 0.02), V.lume, 0, 0, 0.32); } }
  for (const sx of [-1, 1]) { add(g, new THREE.TorusGeometry(3.32, 0.11, 10, 96), V.hand, sx * 0.2 * 33.2, 0, 1.68); small(g, sx * 0.2 * 33.2, 0, 2.5, sx < 0 ? 0.62 : 0.27, sx < 0 ? V.hand : V.acc); }
  return { r: 21.0 };
}

/* ---------- HERITAGE ---------- */
function heritage(g, L) {
  const coin = a => Math.abs(Math.sin(a * 90));
  add(g, shell([[17, -2.6], [19.6, -2.6], [20.2, -2.0], [20.2, -1.6]], { crease: 0.5 }), V.pol);
  add(g, shell([[20.05, -1.6, 0, 0.26], [20.05, 1.3, 0, 0.26]], { bump: coin, steps: 2160, crease: 1.2 }), V.body);
  add(g, shell([[20.2, 1.3], [20.2, 1.7], [19.5, 2.4], [17, 2.4]], { crease: 0.5 }), V.pol);
  add(g, shell([[16.35, 1.75], [16.8, 3.2], [16.95, 3.8], [17.3, 4.0], [17.7, 3.95], [17.85, 3.65], [18.4, 3.6], [19.0, 3.3], [19.3, 2.8], [19.3, 2.3], [17, 2.3]], { crease: 0.6 }), V.pol);
  lugs(g, { c: 0.6, d: 0.5, table: [[12.5, 10.5, 15.4, 0.9, -1.7], [15, 10.5, 14.7, 1.0, -1.9], [17.5, 10.5, 14.2, 0.95, -2.2], [20, 10.5, 13.9, 0.5, -2.7], [22.6, 10.5, 13.7, -0.6, -3.5], [24.6, 10.5, 13.5, -2.3, -4.5], [25.6, 10.8, 13.1, -3.9, -4.9]] });
  { // onion crown
    const n = 16, rings = [[0.1, 25.0], [0.9, 24.95], [1.8, 24.5], [2.45, 23.6], [2.55, 22.8], [2.0, 21.9], [1.0, 21.4], [0.9, 20]].map(([r, z]) => [r, z, 0, r > 1.2 ? 1 : 0]);
    const o = shell(rings, { bump: a => -0.42 * Math.pow(Math.abs(Math.sin(a * n / 2)), 1.6), steps: 480, crease: 0.9 }); o.rotateY(Math.PI / 2); const ix = o.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } o.computeVertexNormals(); add(g, o, V.pol); }
  const [h, m, sc] = L.time;
  const pomme = (z, len, a, r, at) => { const p = pivot(g, z, a), y = len * at, s = new THREE.Shape();
    add(p, bev(poly([[-0.24, -1.8], [0.24, -1.8], [0.13, y - r + 0.1], [-0.13, y - r + 0.1]]), 0.06, 0.06), V.hand);
    s.absarc(0, y, r, 0, TAU); const q = new THREE.Path(); q.absarc(0.0, y + r * 0.1, r * 0.6, 0, TAU, true); s.holes.push(q); add(p, bev(s, 0.06, 0.06), V.hand);
    add(p, bev(poly([[-0.2, y + r - 0.08], [0.2, y + r - 0.08], [0, len]]), 0.06, 0.05), V.hand); add(p, cyl(0.8, 0.3, 40), V.hand, 0, 0, 0.08); };
  pomme(1.9, 9.2, (h + m / 60) / 12, 0.95, 0.68); pomme(2.12, 13.7, m / 60, 0.85, 0.74);
  if (L.dial.style === 'enamel') { small(g, 0, -0.215 * 33.2, 2.9, sc / 60, V.hand); add(g, new THREE.TorusGeometry(3.62, 0.05, 8, 96), V.pol, 0, -0.215 * 33.2, 1.64); }
  else { const p = pivot(g, 2.36, sc / 60); add(p, bev(poly([[-0.1, -3.6], [0.1, -3.6], [0.04, 14.6], [-0.04, 14.6]]), 0.04, 0.03), V.hand); add(p, cyl(0.45, 0.26, 24), V.hand, 0, 0, 0.05); add(p, new THREE.TorusGeometry(0.62, 0.12, 10, 32), V.hand, 0, -3.0, 0.04);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; for (const o of i ? [0] : [-0.5, 0.5]) { const q = add(g, facets([[[0, -1.5, 0.05], [0.42, 0.4, 0.05], [0, 0.4, 0.34]], [[0, -1.5, 0.05], [0, 0.4, 0.34], [-0.42, 0.4, 0.05]], [[0.42, 0.4, 0.05], [0, 1.2, 0.05], [0, 0.4, 0.34]], [[-0.42, 0.4, 0.05], [0, 0.4, 0.34], [0, 1.2, 0.05]]]), V.hand, Math.sin(a) * 13 + Math.cos(a) * o, Math.cos(a) * 13 - Math.sin(a) * o, 1.62); q.rotation.z = -a; } } }
  return { r: 20.5 };
}
const FAMILY = { noctis, astrum, vantage, heritage };

/** Dress the watch as one model; returns a function that puts the site's watch back. */
export function dress(ref, col, L) {
  const g = new THREE.Group(); g.name = 'variant'; watch.add(g);
  const off = [...['case', 'bezel', 'crown', 'hour', 'min', 'sec', 'strap'].map(n => parts[n]), ...idxMeshes]; off.forEach(o => { o.visible = false; });
  const { r } = FAMILY[col](g, L, ref);
  const st = makeStrap(r + 0.15, !L.rubber), sg = new THREE.Group(); sg.name = 'v_strap'; g.add(sg); add(sg, st.strap, strapM); if (!L.rubber) add(sg, st.stitch, stitchM);
  parts.strap.children.slice(2).forEach(m => { const c = m.clone(); c.material = V.pol; sg.add(c); });
  return () => { watch.remove(g); off.forEach(o => { o.visible = true; }); for (const n of ['drum', 'cover', 'balance', 'hair', 'cock', 'fork']) parts[n].visible = true; wheels.E.visible = true; };
}

/** Tachymeter artwork: white ring on black, planar over 40 mm. */
export function paintTachymeter(S = 3072) {
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), k = S / 40;
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.translate(S / 2, S / 2); g.fillStyle = g.strokeStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `500 ${1.32 * k}px Manrope, sans-serif`;
  for (const v of [500, 400, 300, 250, 220, 200, 180, 160, 150, 140, 130, 120, 110, 100, 90, 80, 75, 70, 65, 60]) { const a = 60 / v * TAU; g.save(); g.rotate(a); g.fillText(String(v), 0, -18.62 * k); g.beginPath(); g.arc(0, -17.5 * k, 0.17 * k, 0, TAU); g.fill(); g.restore(); }
  g.font = `600 ${1.0 * k}px Manrope, sans-serif`; [...'TACHYMÈTRE'].forEach((ch, i) => { g.save(); g.rotate(0.14 + i * 0.054); g.fillText(ch, 0, -18.62 * k); g.restore(); });
  return c;
}
