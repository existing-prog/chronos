// Technical captions pinned to parts of the movement. Each one shows only during
// its chapter of the scroll, and pills on the same side never overlap.
import * as THREE from 'three';
import { parts, prog, B, T, BAL, FK } from '../scene/watch.js';
import { clamp } from '../lib/math.js';

const labelDefs = [
  // Ouvrir le temps
  ['crystal', 'Glace saphir', [0, 0], 16.9, 3.6, 1.55, 2.4],
  ['dial', 'Cadran soleillé', [0, 0], 16.6, 1.6, 1.7, 2.4],
  ['min', 'Aiguilles', [0, 0], 9, 2.0, 1.85, 2.4],
  ['stem', 'Tige de remontoir', [17.5, 0], 0.5, 0.6, 2.0, 2.4],
  // Le rouage
  ['mainspring', 'Ressort de barillet', B, 4.7, -1.0, 2.55, 3.4],
  ['T', 'Rouage', T, 3.0, -0.6, 2.75, 3.4],
  // Le cœur
  ['balance', 'Balancier-spiral', BAL, 4.4, -1.0, 3.55, 4.4],
  ['fork', 'Ancre et échappement', FK, 1.9, -0.6, 3.75, 4.4],
  // Les finitions
  ['plate', 'Platine perlée', [0, 0], 16.4, 0.8, 4.55, 5.15],
  ['bridges', 'Ponts Côtes de Genève', [3.4, 0.6], 5.5, -1.8, 4.7, 5.15]
];
const labelsEl = document.getElementById('labels');
const labels = labelDefs.map(([name, text, c, r, z, u0, u1]) => {
  const el = document.createElement('div'); el.className = 'lb';
  const dot = document.createElement('i'), sp = document.createElement('span'); sp.textContent = text;
  el.append(dot, sp); labelsEl.append(el);
  return { name, c, r, z, u0, u1, el, w: 0, h: 0, local: new THREE.Vector3() };
});
export function measureLabels() { labels.forEach(l => { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }); }

/** Anchor each label on the edge of its part, on the side the stack does not cover. */
export function placeLabels(U) {
  labels.forEach(l => l.local.set(l.c[0] + U.x * l.r, l.c[1] + U.y * l.r, l.z));
  measureLabels();
}

const v = new THREE.Vector3(), ctr = new THREE.Vector3();
/** Project the anchors and lay the pills out for this frame. */
export function updateLabels({ camera, watch, s, focusPt, W, H }) {
  watch.updateMatrixWorld();
  ctr.copy(focusPt).project(camera);
  const cx = (ctr.x + 1) / 2 * W;
  const shown = [];
  for (const l of labels) {
    const p = prog[l.name] || 0;
    let op = clamp((p - 0.7) / 0.3) * clamp((s.u - l.u0) / 0.12) * clamp((l.u1 - s.u) / 0.12);
    if (!parts[l.name].visible) op = 0;
    if (op <= 0) { if (l.el.style.opacity !== '0') l.el.style.opacity = '0'; continue; }
    v.copy(l.local); parts[l.name].localToWorld(v); v.project(camera);
    const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H, left = x < cx;
    if (x < 0 || x > W || y < 56 || y > H - 8) { l.el.style.opacity = '0'; continue; }
    l.el.classList.toggle('l', left);
    l.lx = clamp(left ? x - l.w + 3.5 : x - 3.5, 8, W - l.w - 8); l.ly = y - l.h / 2; l.left = left;
    l.el.style.opacity = String(op);
    shown.push(l);
  }
  // keep pills on the same side from overlapping
  for (const side of [true, false]) {
    const g = shown.filter(l => l.left === side).sort((a, b) => a.ly - b.ly);
    for (let i = 1; i < g.length; i++) {
      const prev = g[i - 1], cur = g[i];
      const overlapX = cur.lx < prev.lx + prev.w && prev.lx < cur.lx + cur.w;
      if (overlapX && cur.ly < prev.ly + prev.h + 6) cur.ly = prev.ly + prev.h + 6;
    }
  }
  for (const l of shown) l.el.style.transform = `translate(${l.lx}px,${l.ly}px)`;
}
