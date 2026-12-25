// The watch, built part by part: strap, crystal, bezel, hands, dial, motion works,
// case, crown and keyless works, plate, barrel, gear train, escapement, balance,
// bridges and case back. Each part is its own group so it can leave on its own level.
import * as THREE from 'three';
import { scene, moveEnv } from './stage.js';
import { M, P, handM, secM, crownM, crownP, strapM, stitchM, engM, signM } from './materials.js';
import { strapGeo, stitchGeo, lugGeo } from './strap.js';
import { zUp, xAxis, lathe, cyl, add, latheHard, extrude, gearShape, outline, arc, facets } from './geometry.js';
import { TAU, clamp, smooth } from '../lib/math.js';

export const watch = new THREE.Group(); scene.add(watch);
export const parts = {}, seq = [];
// each part = one component that leaves on its own level
function part(name, dz, o = {}) {
  const g = new THREE.Group(); g.name = name; watch.add(g); parts[name] = g;
  seq.push({ name, g, dz, dx: o.dx || 0, spin: o.spin || 0, ghost: o.ghost || null, min: o.min ?? 1, casing: !!o.casing, front: !!o.front, lift: o.lift || 0 });
  if (o.ghost) o.ghost.forEach(m => { m.userData.base = m.opacity; });
  return g;
}
const ghostMat = m => { const c = m.clone(); c.transparent = true; return c; };
const pinionGeo = (r, leaves, h) => { const g = extrude(gearShape(r, leaves, { spokes: 0, root: r * 0.62 }), h); g.translate(0, 0, -h / 2); return g; };
export const B = [-5.37, 3.1], C = [0, 0], T = [3.37, 2.83], F = [5.62, 0.15], E = [4.56, -2.76], BAL = [7.56, -7.96];
const sub = (grp, [x, y], z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); grp.add(g); return g; };
const jewel = (grp, x, y, z) => { add(grp, cyl(0.4, 0.14, 20), M.ruby, x, y, z); add(grp, new THREE.TorusGeometry(0.58, 0.1, 8, 24), M.gold, x, y, z + 0.04); };
const screwGeo = cyl(0.5, 0.22, 24), slotGeo = new THREE.BoxGeometry(0.85, 0.13, 0.1);
const screw = (grp, x, y, z, r = 0) => { add(grp, screwGeo, M.blued, x, y, z); const s = add(grp, slotGeo, M.dark, x, y, z - 0.1); s.rotation.z = r; };

// leather strap closed around the wrist, its stitches and the buckle (strap.js)
export const buckM = ghostMat(M.polish);
const strapG = part('strap', 0, { ghost: [strapM, stitchM, buckM], min: 0, casing: true });
add(strapG, strapGeo, strapM);
add(strapG, stitchGeo, stitchM);
{
  const s = new THREE.Shape(); s.moveTo(-7.8, -4.2); s.lineTo(7.8, -4.2); s.lineTo(7.8, 4.2); s.lineTo(-7.8, 4.2); s.closePath();
  const h = new THREE.Path(); h.moveTo(-6.6, -2.8); h.lineTo(-6.6, 2.8); h.lineTo(6.6, 2.8); h.lineTo(6.6, -2.8); h.closePath(); s.holes.push(h);
  add(strapG, new THREE.ExtrudeGeometry(s, { depth: 0.8, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.35, bevelSegments: 4 }), buckM, 0, 0, -50.4);
  add(strapG, new THREE.BoxGeometry(1.2, 7.6, 0.7), buckM, 0, 0, -50.2);
}

// crystal
const glC = M.glass.clone(), edC = M.glassEdge.clone();
const crys = part('crystal', 22, { front: true, ghost: [glC, edC], casing: true });
add(crys, cyl(16.9, 0.5, 96), glC, 0, 0, 3.55);
add(crys, new THREE.TorusGeometry(16.9, 0.16, 8, 96), edC, 0, 0, 3.55);

// bezel
export const bezM = ghostMat(M.polish);
add(part('bezel', 17.5, { front: true, ghost: [bezM], min: 0.12, casing: true }), latheHard([[19.35, 2.35], [19.35, 2.75], [18.95, 3.05], [17.75, 3.95], [17.2, 4.05], [16.95, 3.85], [16.75, 2.9], [16.35, 1.75]]), bezM);

// hands, each on its own level
function handPart(name, dz, z) { const piv = new THREE.Group(); piv.position.z = z; part(name, dz, { front: true }).add(piv); return piv; }
// dauphine hand: two polished facets meeting on a ridge, one always catches the light
function dauphine(piv, len, w, tail, mat, hubR) {
  const z = 0.06, r = 0.3, tip = [0, len, z], end = [0, -tail, z], L = [-w, 0.8, z], R = [w, 0.8, z], top = [0, 0.8, r];
  const lo = p => [p[0], p[1], -0.06];
  piv.add(new THREE.Mesh(facets([[tip, L, top], [L, end, top], [end, R, top], [R, tip, top],
    [tip, lo(tip), lo(L), L], [L, lo(L), lo(end), end], [end, lo(end), lo(R), R], [R, lo(R), lo(tip), tip]]), mat));
  add(piv, cyl(hubR, 0.34, 40), mat, 0, 0, 0.1);
  add(piv, cyl(hubR * 0.55, 0.9, 16), mat, 0, 0, -0.4);
}
export const secH = handPart('sec', 15.5, 2.26);
{
  const s = new THREE.Shape(); s.moveTo(-0.13, -3.4); s.lineTo(0.13, -3.4); s.lineTo(0.06, 15); s.lineTo(-0.06, 15); s.closePath();
  secH.add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false }), secM));
  add(secH, cyl(0.7, 0.08, 24), secM, 0, -2.6, 0.03);
  add(secH, cyl(0.5, 0.25, 24), secM, 0, 0, 0.05);
  add(secH, cyl(0.16, 2.4, 8), secM, 0, 0, -1.1);
}
export const minH = handPart('min', 14, 2.06); dauphine(minH, 13.4, 0.72, 2.0, handM, 0.85);
export const hourH = handPart('hour', 12.5, 1.86); dauphine(hourH, 9.2, 0.95, 1.6, handM, 1.15);

// dial + applied indices
const dialG = part('dial', 9.5, { front: true, spin: 0.35 });
add(dialG, new THREE.CircleGeometry(16.6, 128), M.dial, 0, 0, 1.63);
export const dialSideMesh = add(dialG, zUp(new THREE.CylinderGeometry(16.6, 16.6, 0.25, 128, 1, true)), M.dialSide, 0, 0, 1.5);
export const idxMeshes = [];
// applied index: a bar with bevelled sides
const idxGeo = (() => {
  const w = 0.44, l = 1.55, i = 0.2, z = 0.34, b = -0.16;
  const o = [[-w, -l], [w, -l], [w, l], [-w, l]], t = [[-w + i, -l + i], [w - i, -l + i], [w - i, l - i], [-w + i, l - i]];
  const f = [t.map(([x, y]) => [x, y, z])];
  for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; f.push([[...o[k], 0.08], [...o[n], 0.08], [...t[n], z], [...t[k], z]], [[...o[k], b], [...o[n], b], [...o[n], 0.08], [...o[k], 0.08]]); }
  return facets(f);
})();
for (let i = 0; i < 12; i++) {
  const a = i / 12 * TAU, offs = i === 0 ? [-0.65, 0.65] : [0];
  for (const o of offs) {
    const m = add(dialG, idxGeo, handM, Math.sin(a) * 13 + Math.cos(a) * o, Math.cos(a) * 13 - Math.sin(a) * o, 1.78); idxMeshes.push(m);
    m.rotation.z = -a;
  }
}
for (const [x, y] of [[0, 16.2], [0, -16.2]]) add(dialG, cyl(0.35, 1.2, 10), M.brass, x * 0.98, y * 0.98, 0.9); // dial feet

// motion works (under the dial)
const hourW = part('hourW', 7, { front: true });
add(hourW, extrude(gearShape(2.7, 48, { rim: 0.45, hub: 0.7, spokes: 0 }), 0.12), M.brass, 0, 0, 1.2);
add(hourW, cyl(0.95, 0.6, 32), M.brass, 0, 0, 1.55);
const minW = part('minW', 5.8, { front: true });
const MW = [2.4, -2.2];
add(minW, extrude(gearShape(2.0, 36, { rim: 0.35, hub: 0.4, spokes: 4 }), 0.08), M.brass, MW[0], MW[1], 1.11);
add(minW, pinionGeo(0.55, 10, 0.35), M.steel, MW[0], MW[1], 1.3);
const cannon = part('cannon', 4.5, { front: true });
add(cannon, cyl(0.6, 1.3, 20), M.polish, 0, 0, 1.25);
add(cannon, pinionGeo(0.75, 12, 0.3), M.steel, 0, 0, 1.15);

// case middle
export const caseM = ghostMat(M.steel); caseM.roughness = 0.3;
const caseG = part('case', 0, { ghost: [caseM], min: 0.1, casing: true });
add(caseG, latheHard([[17, -2.6], [19.5, -2.6], [20.35, -2.0], [20.6, -1.7], [20.6, 1.35], [20.2, 1.75], [19.4, 2.1], [18.6, 2.5], [17, 2.5]]), caseM);
export const lugM = ghostMat(M.polish); parts.case && seq[seq.length - 1].ghost.push(lugM); lugM.userData.base = 1;
for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const l = lugGeo(sx, sy); add(caseG, l.body, caseM); add(caseG, l.bevel, lugM); }

// crown, winding stem, keyless works
const crownG = part('crown', 0, { front: true, dx: 10 });
add(crownG, xAxis(new THREE.CylinderGeometry(2.3, 2.3, 2.6, 28)), crownM, 22.5, 0, 0);
add(crownG, xAxis(new THREE.CylinderGeometry(1.9, 1.9, 0.2, 32)), crownP, 23.85, 0, 0);
add(crownG, xAxis(new THREE.CylinderGeometry(0.8, 0.8, 1.2, 16)), crownM, 20.8, 0, 0);
export const pushers = [];
for (const sy of [-1, 1]) { const a = sy * 0.55; const pg = new THREE.Group(); pg.rotation.z = a; crownG.add(pg); pushers.push(pg); pg.visible = false;
  add(pg, xAxis(new THREE.CylinderGeometry(1.1, 1.1, 2.4, 20)), crownM, 21.4, 0, 0); add(pg, xAxis(new THREE.CylinderGeometry(1.4, 1.4, 1.2, 20)), crownP, 22.9, 0, 0); }
for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; const r = add(crownG, new THREE.BoxGeometry(2.2, 0.22, 0.22), crownM, 22.5, Math.cos(a) * 2.32, Math.sin(a) * 2.32); r.rotation.x = a; }
const stemG = part('stem', 0, { front: true, dx: 6.5 });
add(stemG, xAxis(new THREE.CylinderGeometry(0.42, 0.42, 9, 12)), M.polish, 16.3, 0, 0.6);
add(stemG, new THREE.BoxGeometry(2.4, 0.75, 0.75), M.polish, 14.6, 0, 0.6);
add(stemG, xAxis(new THREE.CylinderGeometry(0.6, 0.6, 0.5, 16)), M.polish, 12.2, 0, 0.6);
const keyG = part('keyless', -2, { front: true, dx: 3.5 });
const facingX = g => { g.rotateY(Math.PI / 2); return g; };
add(keyG, facingX(extrude(gearShape(0.95, 12, { spokes: 0 }), 1.1)), M.steel, 14.0, 0, 0.6);
add(keyG, facingX(extrude(gearShape(1.05, 14, { spokes: 0 }), 0.8)), M.steel, 16.4, 0, 0.6);
add(keyG, extrude(gearShape(1.9, 24, { spokes: 0 }), 0.25), M.steel, 14.8, 2.4, -0.35);
add(keyG, cyl(0.45, 0.3, 16), M.blued, 14.8, 2.4, -0.5);

// main plate
const plM = ghostMat(M.plate);
export const plateMesh = add(part('plate', -3.5, { lift: 70, spin: -0.12 }), cyl(16.4, 1, 128), plM, 0, 0, 0.6);

// barrel: drum, mainspring, cover
const drumIn = M.drum.clone(); drumIn.side = THREE.DoubleSide;
export const drum = sub(part('drum', -7), B);
add(drum, extrude(gearShape(5.4, 72, { spokes: 0 }), 0.3), M.brass, 0, 0, -0.75);
add(drum, zUp(new THREE.CylinderGeometry(4.9, 4.9, 0.8, 64, 1, true)), drumIn, 0, 0, -1.05);
function ribbon(r0, r1, turns, h, segs) {
  const pos = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, a = t * turns * TAU, r = r0 + (r1 - r0) * Math.pow(t, 0.8);
    const x = Math.cos(a) * r, y = Math.sin(a) * r; pos.push(x, y, 0, x, y, h);
    if (i < segs) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const springM = P({ color: 0x8f98a6, metalness: 1, roughness: 0.28, side: THREE.DoubleSide });
export const mainspring = sub(part('mainspring', -10.5), B);
add(mainspring, ribbon(0.95, 4.75, 9, 0.62, 900), springM, 0, 0, -1.38);
add(mainspring, cyl(0.85, 1.8, 20), M.polish, 0, 0, -1.0);
add(mainspring, pinionGeo(0.95, 3, 0.5), M.polish, 0, 0, -1.0);
export const cover = sub(part('cover', -13.5), B);
add(cover, cyl(4.85, 0.12, 64), M.drum, 0, 0, -1.5);
add(cover, new THREE.TorusGeometry(4.6, 0.08, 6, 64), M.polish, 0, 0, -1.56);

// gear train, each wheel on its own level
export const wheels = {};
function wheel(k, dz, pos, R, n, z, mat, opt, pin, pz) {
  const g = sub(part(k, dz), pos); wheels[k] = g;
  add(g, extrude(gearShape(R, n, opt), 0.3), mat, 0, 0, z);
  if (pin) add(g, pinionGeo(pin, pin < 0.5 ? 7 : 8, pz[1] - pz[0]), M.steel, 0, 0, (pz[0] + pz[1]) / 2);
  add(g, cyl(0.18, 2.6, 8), M.polish, 0, 0, -0.55);
  add(g, cyl(0.5, 0.18, 16), M.polish, 0, 0, z + 0.4);
  return g;
}
wheel('C', -8.5, C, 3.8, 64, -0.3, M.brass, {}, 0.8, [-0.75, -0.3]);
wheel('T', -11, T, 3.0, 60, -0.75, M.brass, {}, 0.6, [-0.3, 0]);
wheel('F', -13, F, 2.7, 56, -1.2, M.brass, {}, 0.5, [-0.75, -0.45]);
wheel('E', -15, E, 1.9, 15, -0.75, M.steel, { esc: true, rim: 0.4, hub: 0.35, spokes: 3 }, 0.4, [-1.2, -0.9]);

// pallet fork
const forkP = part('fork', -16.5);
export const fdir = Math.atan2(BAL[1] - E[1], BAL[0] - E[0]);
export const FK = [E[0] + Math.cos(fdir) * 2.6, E[1] + Math.sin(fdir) * 2.6];
export const fork = sub(forkP, FK, -0.6); fork.rotation.z = fdir;
add(fork, new THREE.BoxGeometry(3.6, 0.32, 0.25), M.steel);
add(fork, new THREE.BoxGeometry(0.28, 2.4, 0.25), M.steel, -1.3, 0, 0);
for (const sy of [-1, 1]) {
  const st = add(fork, new THREE.BoxGeometry(0.3, 0.55, 0.26), M.ruby, -1.3 - 0.25, sy * 1.15, 0); st.rotation.z = sy * 0.35;
  const hn = add(fork, new THREE.BoxGeometry(0.7, 0.22, 0.25), M.steel, 2.0, sy * 0.3, 0); hn.rotation.z = sy * 0.5;
}
add(fork, cyl(0.16, 1.8, 8), M.polish, 0, 0, 0);

// balance wheel
export const balance = sub(part('balance', -18.5), BAL, -1.0);
add(balance, new THREE.TorusGeometry(4.0, 0.3, 12, 96), M.gold);
for (let k = 0; k < 3; k++) { const p = new THREE.Group(); p.rotation.z = k / 3 * TAU; balance.add(p); add(p, new THREE.BoxGeometry(4, 0.32, 0.22), M.gold, 2, 0, 0); }
for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; add(balance, new THREE.SphereGeometry(0.27, 12, 8), M.gold, Math.cos(a) * 4.36, Math.sin(a) * 4.36, 0); }
add(balance, cyl(0.25, 2.6, 12), M.polish);
add(balance, cyl(0.9, 0.2, 24), M.polish, 0, 0, 0.45);
add(balance, new THREE.BoxGeometry(0.18, 0.3, 0.4), M.ruby, 0.72, 0, 0.6);

// hairspring
class Spiral extends THREE.Curve {
  getPoint(t, out = new THREE.Vector3()) { const a = t * TAU * 11, r = 0.7 + t * 2.6; return out.set(Math.cos(a) * r, Math.sin(a) * r, 0); }
}
const hair = sub(part('hair', -20.5), BAL, -1.45);
export const spring = new THREE.Mesh(new THREE.TubeGeometry(new Spiral(), 700, 0.045, 4, false), M.spring); hair.add(spring);
add(hair, cyl(0.45, 0.4, 16), M.polish);
add(hair, new THREE.BoxGeometry(0.45, 0.45, 0.6), M.steel, 3.3, 0, 0);

// bridges (ghosted when open), with jewels and blued screws
const brM = ghostMat(M.cotes), brBev = ghostMat(M.polish);
const brG = part('bridges', -23, { ghost: [brM, brBev], lift: -80 });
// three-quarter layout: barrel bridge and train bridge follow the plate, the balance stays open
add(brG, extrude(outline([...arc(15.2, 197, 86), [0.5, 9], [-0.3, 5], [-2.3, 1.3], [-3.4, -2.6], [-6.4, -4.6], [-11, -4.8]]), 0.6, true), [brM, brBev], 0, 0, -2.02);
add(brG, extrude(outline([...arc(15.2, 82, -5), [12.4, -1.7], [9, -2.4], [6.7, -2.6], [5.2, -4.2], [3.3, -4.4], [0.4, -3.1], [-2.3, -2.1], [-1.2, 0.9], [0.8, 4.8], [1.6, 9]]), 0.6, true), [brM, brBev], 0, 0, -1.98);
[C, T, F, E].forEach(([x, y]) => jewel(brG, x, y, -2.24));
[[-12.9, -2.6, -2.26], [-11.6, 8.4, -2.26], [-1.4, 13, -2.26], [3.2, 12.9, -2.22], [12.8, 5.6, -2.22], [12.4, 0.3, -2.22], [-0.6, -1.9, -2.22]]
  .forEach(([x, y, z], i) => screw(brG, x, y, z, i * 0.7));
add(brG, new THREE.PlaneGeometry(9.4, 2.35).rotateY(Math.PI), signM, 7.6, 9.3, -2.215).rotation.z = 2.2;
brG.children[brG.children.length - 1].renderOrder = 2;

// ratchet wheel
export const ratchet = sub(part('ratchet', -25.5, { lift: -80 }), B);
add(ratchet, extrude(gearShape(4.2, 48, { spokes: 0 }), 0.3), M.steel, 0, 0, -2.5);
add(ratchet, cyl(1.0, 0.3, 24), M.blued, 0, 0, -2.6);
add(ratchet, new THREE.BoxGeometry(1.7, 0.2, 0.1), M.dark, 0, 0, -2.78);

// balance cock
const ckM = ghostMat(M.polish);
const cockG = part('cock', -27, { ghost: [ckM] });
{
  const s = new THREE.Shape(), foot = [13.2, -3.4], phi = Math.atan2(foot[1] - BAL[1], foot[0] - BAL[0]);
  s.absarc(BAL[0], BAL[1], 1.9, phi + 0.45, phi - 0.45 + TAU, false);
  s.absarc(foot[0], foot[1], 1.1, phi - Math.PI / 2, phi + Math.PI / 2, false);
  s.closePath();
  add(cockG, extrude(s, 0.45, true), [ckM, ckM], 0, 0, -2.55);
  jewel(cockG, BAL[0], BAL[1], -2.8);
  screw(cockG, foot[0], foot[1], -2.8, 1.2);
  const ra = phi + 2.4;
  const reg = add(cockG, new THREE.BoxGeometry(5.4, 0.28, 0.12), ckM, BAL[0] + Math.cos(ra) * 2.6, BAL[1] + Math.sin(ra) * 2.6, -2.8); reg.rotation.z = ra;
  add(cockG, new THREE.TorusGeometry(1.3, 0.13, 8, 32), ckM, BAL[0], BAL[1], -2.8);
}

// case back
export const bkM = ghostMat(M.steel), glB = M.glass.clone(), edB = M.glassEdge.clone();
const backG = part('back', -33, { ghost: [bkM, glB, edB, engM], min: 0.1, casing: true });
add(backG, new THREE.RingGeometry(11.6, 17.4, 128).rotateY(Math.PI), engM, 0, 0, -3.56);
add(backG, lathe([[11.2, -3.35], [17.6, -3.5], [19.2, -3.2], [19.6, -2.6], [17, -2.6], [11.2, -2.75], [11.2, -3.35]]), bkM);
add(backG, cyl(11.25, 0.35, 96), glB, 0, 0, -3.05);
add(backG, new THREE.TorusGeometry(11.25, 0.14, 8, 96), edB, 0, 0, -3.05);

// stable material names for the Blender pipeline (blender/render_watch.py maps them)
Object.entries({ crystal: glC, crystalEdge: edC, bezel: bezM, case: caseM, plate: plM, drumIn, mainspring: springM, bridges: brM, bridgesBev: brBev, cock: ckM, back: bkM, backGlass: glB, backEdge: edB, lugBevel: lugM, buckle: buckM })
  .forEach(([k, m]) => { m.name = k; });

/* ---------- explode sequence ---------- */
export const prog = {};
/** Explode (0..1) the watch along its axis. `focus` fades the case and sends the dial
    side out of the frame, `fin` closes the movement again for a look at its finishes. */
export function applyExplode(Ex, focus, fin = 0) {
  const n = seq.length, step = 0.5 / (n - 1);
  seq.forEach((it, i) => {
    const p = smooth(clamp((Ex - i * step) / 0.5)); prog[it.name] = p;
    const open = it.front ? 1 : 1 - fin;
    it.g.position.z = (it.dz * p + it.lift * focus) * open + (it.front ? 75 * focus : 0);
    it.g.position.x = it.dx * p; it.g.rotation.z = it.spin * p * open;
    if (it.front && !it.ghost) it.g.visible = focus < 0.97; else if (it.lift && !it.ghost) it.g.visible = focus * open < 0.97;
    if (it.ghost) {
      const o = (1 - (1 - it.min) * p) * (it.casing ? 1 - focus : 1);
      for (const m of it.ghost) { m.opacity = m.userData.base * o; m.depthWrite = o > 0.98 && m.userData.base === 1; }
      it.g.visible = o > 0.01 && !(it.lift && focus * open >= 0.97);
      const cast = o > 0.6; if (it.cast !== cast) { it.cast = cast; it.g.traverse(q => { if (q.isMesh) q.castShadow = cast && !NO_CAST.has(q.material); }); }
    }
  });
}

// the movement gets its own, brighter studio: dark metal on a black page would vanish
for (const m of [M.brass, M.drum, drumIn, M.gold, M.steel, M.spring, M.blued, M.polish, springM, plM, brM, brBev, ckM]) m.envMap = moveEnv;

/* ---------- shadows ---------- */
// Opaque parts cast and receive; glass and ghosted parts do not cast.
const NO_CAST = new Set([glC, edC, glB, edB, engM, stitchM, signM]);
watch.traverse(o => { if (o.isMesh) { o.castShadow = !NO_CAST.has(o.material); o.receiveShadow = !NO_CAST.has(o.material); } });
