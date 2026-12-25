// Technical captions of the exploded view. Each names one part during its chapter only.
// The pill sits in a column beside the stack and a thin line runs to the part, so a
// caption never covers what it describes.
import * as THREE from 'three';
import { parts, prog, B, T, E, BAL, FK } from '../scene/watch.js';
import { clamp } from '../lib/math.js';

// part, text, anchor [x, y, z] on the part, side of the stack (-1 left, 1 right), chapter window
const labelDefs = [
  // Ouvrir le temps
  ['crystal', 'Glace saphir', [0, 16.9, 3.6], 1, 1.55, 2.35],
  ['min', 'Aiguilles', [4, 6, 2.2], 1, 1.85, 2.35],
  ['dial', 'Cadran soleillé', [-15.2, 2, 1.6], -1, 1.7, 2.35],
  ['back', 'Fond saphir', [-15, -9, -3], -1, 2.0, 2.35],
  // Le rouage
  ['mainspring', 'Ressort de barillet', [B[0] - 4.4, B[1], -1], -1, 2.6, 3.35],
  ['C', 'Roue de centre', [2.6, 2.6, -0.3], 1, 2.7, 3.35],
  ['F', 'Roue de seconde', [5.62 + 2.4, 0.15, -1.2], 1, 2.8, 3.35],
  // Le cœur
  ['E', "Roue d'échappement", [E[0], E[1] + 1.4, -0.75], 1, 3.6, 4.3],
  ['fork', 'Ancre', [FK[0], FK[1], -0.6], 1, 3.7, 4.3],
  ['balance', 'Balancier-spiral', [BAL[0] + 1.4, BAL[1] - 3.7, -1], 1, 3.55, 4.3],
  // Les finitions: numbers that match the list
  ['bridges', 'F.01', [-10.5, -1.6, -2.3], -1, 4.7, 5.12],
  ['plate', 'F.02', [-2, -11, 0], 1, 4.75, 5.12],
  ['bridges', 'F.03', [12.4, 0.3, -2.4], 1, 4.8, 5.12],
  ['bridges', 'F.04', [-12.6, 8.6, -2.2], -1, 4.85, 5.12]
];
const labelsEl = document.getElementById('labels');
const labels = labelDefs.map(([name, text, a, side, u0, u1]) => {
  const el = document.createElement('div'); el.className = 'lb';
  const line = document.createElement('u'), dot = document.createElement('i'), sp = document.createElement('span'); sp.textContent = text;
  el.append(line, dot, sp); labelsEl.append(el);
  return { name, side, u0, u1, el, line, dot, sp, w: 0, h: 0, local: new THREE.Vector3(...a) };
});
export function measureLabels() { labels.forEach(l => { l.w = l.sp.offsetWidth; l.h = l.sp.offsetHeight; }); }
export function placeLabels() { measureLabels(); }

const v = new THREE.Vector3();
/** Project the anchors and lay the pills out for this frame. */
export function updateLabels({ camera, watch, s, W, H }) {
  watch.updateMatrixWorld();
  const portrait = W / H < 0.85, shown = [];
  for (const l of labels) {
    let op = clamp(((prog[l.name] || 0) - 0.7) / 0.3) * clamp((s.u - l.u0) / 0.12) * clamp((l.u1 - s.u) / 0.12);
    if (!parts[l.name].visible) op = 0;
    if (op > 0) {
      v.copy(l.local); parts[l.name].localToWorld(v); v.project(camera);
      l.x = (v.x + 1) / 2 * W; l.y = (1 - v.y) / 2 * H;
      if (l.x < 0 || l.x > W || l.y < 60 || l.y > H - 8) op = 0;
    }
    if (op <= 0) { if (l.el.style.opacity !== '0') l.el.style.opacity = '0'; continue; }
    // the pill's column: just outside the stack on a wide screen, at the margin on a phone
    const col = portrait ? (l.side < 0 ? 10 : W - 10 - l.w) : (l.side < 0 ? Math.min(l.x - 46, W * (s.fin > 0.5 ? 0.42 : 0.475)) - l.w : Math.min(Math.max(l.x + 34, W * (s.u > 3.5 ? 0.86 : 0.8)), W - l.w - 44));
    l.px = clamp(col, 8, W - l.w - 8); l.py = l.y - l.h / 2 - (portrait ? 26 : 0);
    if (portrait && s.u > 2.5 && s.u < 4.5) l.py = 82;                 // above the stack, lines running down
    l.el.style.opacity = op.toFixed(3);
    shown.push(l);
  }
  for (const side of [-1, 1]) {
    const g = shown.filter(l => l.side === side).sort((a, b) => a.py - b.py);
    for (let i = 1; i < g.length; i++) g[i].py = Math.max(g[i].py, g[i - 1].py + g[i - 1].h + 10);
  }
  for (const l of shown) {
    const ex = l.side < 0 ? l.px + l.w : l.px, ey = l.py + l.h / 2, dx = ex - l.x, dy = ey - l.y;
    l.sp.style.transform = `translate(${l.px.toFixed(1)}px,${l.py.toFixed(1)}px)`;
    l.dot.style.transform = `translate(${(l.x - 4).toFixed(1)}px,${(l.y - 4).toFixed(1)}px) rotate(45deg)`;
    l.line.style.transform = `translate(${l.x.toFixed(1)}px,${l.y.toFixed(1)}px) rotate(${Math.atan2(dy, dx).toFixed(4)}rad) scaleX(${Math.hypot(dx, dy).toFixed(1)})`;
  }
}
