// Every surface of the watch is painted in code on a canvas: dials, perlage,
// Côtes de Genève, leather grain, case-back engraving, skeleton openwork.
import * as THREE from 'three';
import { renderer } from './stage.js';
import { DIALS } from '../data/palette.js';
import { TAU } from '../lib/math.js';

const maxAniso = renderer.capabilities.getMaxAnisotropy();
export function canvasTex(size, draw, rep) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); }
  t.userData.redraw = () => { draw(c.getContext('2d'), size); t.needsUpdate = true; };
  return t;
}
let dialCfg = DIALS.noir, printOnly = false;
/** Switch the dial design and repaint the dial texture. */
export function setDial(cfg) { dialCfg = cfg; dialTex.userData.redraw(); }
// the CHRONOS monogram: C inside a graduated wheel (same geometry as the SVG symbol)
export function drawMono(g, x, y, size, col) {
  const k = size / 100; g.save(); g.translate(x, y); g.strokeStyle = col; g.fillStyle = col;
  g.lineWidth = 0.8 * k; g.beginPath(); g.arc(0, 0, 47.4 * k, 0, TAU); g.stroke();
  g.lineWidth = 0.6 * k; g.beginPath(); g.arc(0, 0, 44.6 * k, 0, TAU); g.stroke();
  g.lineWidth = 0.7 * k;
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, r0 = (i % 5 ? 40.8 : 38.6) * k; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * 43 * k, Math.sin(a) * 43 * k); g.stroke(); }
  const o = 40 * Math.PI / 180;
  g.lineWidth = 4.4 * k; g.beginPath(); g.arc(0, 0, 24 * k, -o, o, true); g.stroke();
  g.lineWidth = 0.9 * k; g.beginPath(); g.arc(0, 0, 18.2 * k, -o, o, true); g.stroke();
  g.beginPath(); g.arc(0, 0, 2.2 * k, 0, TAU); g.fill(); g.restore();
}
/** Paint a dial at `k` times its size, without the parts the Blender models carry in relief. */
export function paintDial(cfg, k) {
  const c = document.createElement('canvas'), keep = dialCfg; c.width = c.height = 1024 * k;
  const g = c.getContext('2d'); g.scale(k, k); dialCfg = cfg; printOnly = true; drawDial(g, 1024); dialCfg = keep; printOnly = false; return c;
}
let seedR = 7; const srnd = () => (seedR = (seedR * 16807) % 2147483647) / 2147483647;
// constellations as [right ascension (h), declination (deg)] and the figures joining them
const SKY = [
  { stars: [[11.06, 61.8], [11.03, 56.4], [11.9, 53.7], [12.26, 57], [12.9, 56], [13.4, 54.9], [13.79, 49.3]], lines: [[0, 1, 2, 3, 0], [3, 4, 5, 6]] },                      // Ursa Major
  { stars: [[2.53, 89.3], [17.5, 86.6], [16.77, 82], [15.73, 77.8], [14.85, 74.2], [15.35, 71.8], [16.29, 75.8]], lines: [[0, 1, 2, 3, 4, 5, 6, 3]] },                         // Ursa Minor
  { stars: [[0.15, 59.1], [0.675, 56.5], [0.945, 60.7], [1.43, 60.2], [1.9, 63.7]], lines: [[0, 1, 2, 3, 4]] },                                                                // Cassiopeia
  { stars: [[20.69, 45.3], [20.37, 40.3], [19.51, 28], [20.77, 34], [19.75, 45.1]], lines: [[0, 1, 2], [3, 1, 4]] },                                                            // Cygnus
  { stars: [[5.92, 7.4], [5.42, 6.35], [5.53, -0.3], [5.6, -1.2], [5.68, -1.9], [5.24, -8.2], [5.8, -9.7]], lines: [[0, 1, 2, 5, 6, 4, 0], [2, 3, 4]] },                       // Orion
  { stars: [[10.14, 12], [10.12, 16.8], [10.33, 19.8], [11.24, 20.5], [11.82, 14.6], [11.24, 15.4]], lines: [[0, 1, 2, 3, 4, 5, 0]] },                                         // Leo
  { stars: [[14.26, 19.2], [14.75, 27.1], [15.26, 33.3], [15.03, 40.4], [14.53, 38.3]], lines: [[0, 1, 2, 3, 4, 0]] },                                                         // Bootes
  { stars: [[5.28, 46], [5.99, 44.9], [5.99, 37.2], [5.44, 28.6], [4.95, 33.2]], lines: [[0, 1, 2, 3, 4, 0]] },                                                                // Auriga
  { stars: [[7.58, 31.9], [7.76, 28], [6.63, 16.4], [6.38, 22.5]], lines: [[3, 0, 1, 2]] },                                                                                    // Gemini
  { stars: [[18.62, 38.8], [18.83, 33.4], [18.98, 32.7]], lines: [[0, 1, 2, 0]] }                                                                                              // Lyra
];
const spaced = t => t.split('').join(' ');
function drawDial(g, S) {
  const c = S / 2, dc = dialCfg, st = dc.style || 'sun';
  seedR = 11;
  g.fillStyle = dc.base; g.fillRect(0, 0, S, S);
  if (st === 'sun' || st === 'chrono') for (let i = 0; i < 900; i++) {
    const a = i / 900 * TAU, l = dc.l0 + (Math.cos(a * 2 - 0.6) * 0.5 + 0.5) * dc.l1 + Math.random() * 6;
    g.strokeStyle = `hsla(${dc.hue},${dc.sat}%,${l}%,0.16)`; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a) * c, c + Math.sin(a) * c); g.stroke();
  }
  if (st === 'astro' || st === 'chart') for (let i = 0; i < 1700; i++) {
    const a = srnd() * TAU, r = Math.sqrt(srnd()) * c, z = srnd(), sz = z > 0.985 ? 3.2 : 1.5;
    g.fillStyle = z < 0.3 ? `rgba(198,166,107,${0.25 + z})` : `rgba(229,215,185,${0.1 + z * 0.45})`;
    g.fillRect(c + Math.cos(a) * r, c + Math.sin(a) * r, sz, sz);
  }
  if (st === 'guilloche') for (let k = 0; k < 160; k++) {
    const r = S * 0.02 + k * S * 0.0028; g.beginPath();
    for (let t = 0; t <= 240; t++) { const a = t / 240 * TAU, rr = r + Math.sin(a * 24 + k * 0.35) * S * 0.0018; t ? g.lineTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr) : g.moveTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr); }
    g.strokeStyle = k % 2 ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.13)'; g.lineWidth = 1.3; g.stroke();
  }
  if (st === 'enamel') { const e = g.createRadialGradient(c * 0.8, c * 0.7, 0, c, c, c); e.addColorStop(0, 'rgba(255,255,255,.22)'); e.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = e; g.fillRect(0, 0, S, S); }
  const v = g.createRadialGradient(c, c, c * 0.2, c, c, c);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, st === 'enamel' || st === 'guilloche' ? 'rgba(0,0,0,.16)' : 'rgba(0,0,0,.38)');
  g.fillStyle = v; g.fillRect(0, 0, S, S);
  g.strokeStyle = dc.ink; g.fillStyle = dc.ink;
  if (st === 'chart') {
    g.save(); g.globalAlpha = 0.35; g.lineWidth = 1.5; g.setLineDash([3, 9]);
    for (const r of [0.14, 0.26, 0.38]) { g.beginPath(); g.arc(c, c, S * r, 0, TAU); g.stroke(); }
    g.setLineDash([]); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; g.beginPath(); g.moveTo(c + Math.cos(a) * S * 0.06, c + Math.sin(a) * S * 0.06); g.lineTo(c + Math.cos(a) * S * 0.4, c + Math.sin(a) * S * 0.4); g.stroke(); }
    g.restore();
    g.strokeStyle = 'rgba(198,166,107,.75)'; g.fillStyle = '#d6bd88'; g.lineWidth = 2;
    // the real northern sky, pole at the centre
    const at = ([ra, dec]) => { const a = -(ra - 22.4) / 24 * TAU, r = (90 - dec) / 100 * S * 0.4; return [c + Math.sin(a) * r, c - Math.cos(a) * r]; };
    for (const f of SKY) { const p = f.stars.map(at); g.beginPath(); for (const l of f.lines) l.forEach((n, j) => j ? g.lineTo(...p[n]) : g.moveTo(...p[n])); g.stroke(); p.forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 4.2, 0, TAU); g.fill(); }); }
    g.strokeStyle = dc.ink; g.fillStyle = dc.ink;
  }
  // minute track: railway for the classic dials, dial-maker ticks otherwise
  if (st === 'enamel' || st === 'guilloche') {
    g.lineWidth = 2; for (const r of [0.89, 0.94]) { g.beginPath(); g.arc(c, c, c * r, 0, TAU); g.stroke(); }
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; g.lineWidth = i % 5 ? 1.6 : 4; g.beginPath(); g.moveTo(c + Math.sin(a) * c * 0.89, c - Math.cos(a) * c * 0.89); g.lineTo(c + Math.sin(a) * c * 0.94, c - Math.cos(a) * c * 0.94); g.stroke(); }
  } else {
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * TAU, big = i % 5 === 0, r1 = c * 0.955, r2 = c * (big ? 0.905 : 0.928);
      g.lineWidth = big ? 4 : 2;
      g.beginPath(); g.moveTo(c + Math.sin(a) * r1, c - Math.cos(a) * r1); g.lineTo(c + Math.sin(a) * r2, c - Math.cos(a) * r2); g.stroke();
    }
    g.lineWidth = 1.5; g.beginPath(); g.arc(c, c, c * 0.965, 0, TAU); g.stroke();
  }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (st === 'enamel') {
    g.font = `500 ${S * 0.075}px "Cormorant Garamond", Georgia, serif`;
    for (let k = 1; k <= 12; k++) { if (k === 6) continue; const a = k / 12 * TAU; g.fillText(String(k), c + Math.sin(a) * S * 0.355, c - Math.cos(a) * S * 0.355); }
  }
  if (st === 'enamel') {     // small seconds at 6
    const x = c, y = c + S * 0.215, r = S * 0.108;
    g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, r0 = r * (i % 5 ? 0.84 : 0.74); g.lineWidth = i % 5 ? 1 : 2; g.beginPath(); g.moveTo(x + Math.sin(a) * r0, y - Math.cos(a) * r0); g.lineTo(x + Math.sin(a) * r * 0.96, y - Math.cos(a) * r * 0.96); g.stroke(); }
    g.font = `500 ${S * 0.02}px "IBM Plex Mono", monospace`; for (const n of [15, 30, 45, 60]) { const a = n / 60 * TAU; g.fillText(String(n), x + Math.sin(a) * r * 0.55, y - Math.cos(a) * r * 0.55); }
    if (!printOnly) { g.strokeStyle = '#2b4fc4'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(2.1) * r * 0.85, y - Math.cos(2.1) * r * 0.85); g.stroke(); g.strokeStyle = dc.ink; }
  }
  if (st === 'chrono') for (const sx of [-1, 1]) {
    const x = c + sx * S * 0.2, y = c, r = S * 0.1;
    g.fillStyle = dc.sub; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.strokeStyle = dc.subRing || dc.subInk || dc.ink; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
    g.strokeStyle = dc.subInk || dc.ink;
    for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, r0 = r * (i % 5 ? 0.82 : 0.7); g.lineWidth = i % 5 ? 1 : 2.2; g.beginPath(); g.moveTo(x + Math.sin(a) * r0, y - Math.cos(a) * r0); g.lineTo(x + Math.sin(a) * r * 0.93, y - Math.cos(a) * r * 0.93); g.stroke(); }
    g.font = `500 ${S * 0.019}px "IBM Plex Mono", monospace`; g.fillStyle = dc.subInk || dc.ink; for (const n of sx < 0 ? [20, 40, 60] : [10, 20, 30]) { const a = n / (sx < 0 ? 60 : 30) * TAU; g.fillText(String(n), x + Math.sin(a) * r * 0.5, y - Math.cos(a) * r * 0.5); }
    if (printOnly) continue;
    const ha = sx < 0 ? -0.8 : 2.2; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(ha) * r * 0.8, y - Math.cos(ha) * r * 0.8); g.stroke();
    g.fillStyle = dc.subInk || dc.ink; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill();
  }
  if (st === 'astro') {      // moon-phase aperture at 6
    const mx = c, my = c + S * 0.25, Rm = S * 0.118;
    g.save(); g.beginPath(); g.arc(mx, my, Rm, Math.PI, 0); g.closePath(); g.clip();
    g.fillStyle = dc.sky; g.fillRect(mx - Rm, my - Rm, Rm * 2, Rm);
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(229,215,185,.7)'; g.fillRect(mx - Rm + srnd() * Rm * 2, my - srnd() * Rm, 2, 2); }
    if (!printOnly) { g.fillStyle = '#d6bd88'; g.beginPath(); g.arc(mx + Rm * 0.12, my - Rm * 0.45, Rm * 0.36, 0, TAU); g.fill(); }
    g.restore();
    g.fillStyle = dc.base;
    for (const sx of [-1, 1]) { g.beginPath(); g.arc(mx + sx * Rm / 2, my, Rm / 2, Math.PI, 0); g.fill(); }
    g.strokeStyle = '#C6A66B'; g.lineWidth = 2.5;
    g.beginPath(); g.arc(mx, my, Rm, Math.PI, 0); g.stroke();
    g.beginPath(); g.arc(mx - Rm / 2, my, Rm / 2, Math.PI, 0); g.arc(mx + Rm / 2, my, Rm / 2, Math.PI, 0); g.stroke();
    g.beginPath(); g.moveTo(mx - Rm * 1.1, my); g.lineTo(mx + Rm * 1.1, my); g.stroke();
    g.strokeStyle = dc.ink;
  }
  if (dc.cal) for (const sx of [-1, 1]) {      // annual calendar: month at 9, date at 3
    const x = c + sx * S * 0.215, r = S * 0.098, L = sx < 0 ? 'JFMAMJJASOND'.split('') : ['1', '6', '11', '16', '21', '26'];
    g.fillStyle = dc.sky; g.beginPath(); g.arc(x, c, r, 0, TAU); g.fill(); g.strokeStyle = '#C6A66B'; g.lineWidth = 2; g.beginPath(); g.arc(x, c, r, 0, TAU); g.stroke();
    g.fillStyle = dc.ink; g.strokeStyle = dc.ink; g.font = `500 ${S * 0.0185}px "IBM Plex Mono", monospace`;
    L.forEach((t, i) => { const a = (sx < 0 ? i / 12 : (+t - 1) / 31) * TAU; g.fillText(t, x + Math.sin(a) * r * 0.74, c - Math.cos(a) * r * 0.74); });
    for (let i = 0; i < (sx < 0 ? 12 : 31); i++) { const a = i / (sx < 0 ? 12 : 31) * TAU; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + Math.sin(a) * r * 0.88, c - Math.cos(a) * r * 0.88); g.lineTo(x + Math.sin(a) * r * 0.97, c - Math.cos(a) * r * 0.97); g.stroke(); }
  }
  if (st === 'skeleton') return;
  g.fillStyle = dc.ink;
  drawMono(g, c, c - S * 0.255, S * 0.095, dc.ink);
  g.font = `500 ${S * 0.046}px "Cormorant Garamond", Georgia, serif`;
  g.fillText('C H R O N O S', c, c - S * 0.165);
  g.font = `500 ${S * 0.019}px "IBM Plex Mono", monospace`;
  const ny = { chrono: 0.17, astro: 0.085, enamel: 0.055 }[st] ?? 0.19;
  g.fillText(spaced(dc.name || 'CALIBRE CH-1897'), c, c + S * ny);
  g.fillText('S U I S S E', c, c + S * (st === 'enamel' ? 0.352 : st === 'astro' ? 0.3 : 0.31));
}
// openwork for skeleton dials: the centre of the dial is cut away
export const skelTex = canvasTex(512, (g, S) => { g.fillStyle = '#fff'; g.fillRect(0, 0, S, S); g.fillStyle = '#000'; g.beginPath(); g.arc(S / 2, S / 2, S * 0.355, 0, TAU); g.fill(); });
skelTex.colorSpace = THREE.NoColorSpace;
// Finishes are relief first: a normal map tilts the metal, so each stripe and each
// spot catches the light in turn as the movement rotates.
const relief = (S, f) => g => {                       // f(x, y) -> slope [nx, ny], in texture space
  const im = g.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const [nx, ny] = f(x, y), i = (y * S + x) * 4, nz = Math.sqrt(1 - nx * nx - ny * ny);
    im.data[i] = (nx * 0.5 + 0.5) * 255; im.data[i + 1] = (-ny * 0.5 + 0.5) * 255; im.data[i + 2] = (nz * 0.5 + 0.5) * 255; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0);
};
// perlage: overlapping spun spots, each laid over the previous one
const PN = 8;
function perlAt(x, y, S) {
  const r = S / PN, R = r * 0.72; let hit = null;
  for (let j = Math.floor(y / r) - 1; j <= Math.floor(y / r) + 1; j++) for (let i = Math.floor(x / r) - 1; i <= Math.floor(x / r) + 2; i++) {
    const cx = i * r + (j & 1) * r / 2, cy = j * r + r / 2, dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
    if (d < R) hit = [dx / R, dy / R, d / R];
  }
  return hit || [0, 0, 1];
}
function drawPerlage(g, S) {
  const im = g.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const [, , d] = perlAt(x, y, S), v = 214 + 12 * Math.sin(d * 26) * (1 - d) - 48 * Math.pow(d, 7), i = (y * S + x) * 4;
    im.data[i] = v; im.data[i + 1] = v + 1; im.data[i + 2] = v + 4; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0);
}
const CN = 4;
function drawCotes(g, S) {
  const w = S / CN; g.fillStyle = '#d3d6da'; g.fillRect(0, 0, S, S);
  for (let x = 0; x < S; x++) { const k = (x % w) / w, v = 200 + 40 * k - 70 * Math.pow(1 - k, 16); g.fillStyle = `rgb(${v},${v + 2},${v + 5})`; g.fillRect(x, 0, 1, S); }
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},.05)`; g.fillRect(Math.random() * S, 0, 1, S); }
}
// leather grain: small irregular cells (tileable Worley noise), used as relief and as a light tint
let grain = null;
function leatherGrain(S) {
  if (grain) return grain;
  const n = 44, cs = S / n, px = new Float32Array(n * n), py = new Float32Array(n * n); grain = new Float32Array(S * S); seedR = 23;
  for (let i = 0; i < n * n; i++) { px[i] = srnd(); py[i] = srnd(); }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const cx = Math.floor(x / cs), cy = Math.floor(y / cs); let d1 = 1e9, d2 = 1e9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const k = ((cy + j + n) % n) * n + (cx + i + n) % n, dx = (cx + i + px[k]) * cs - x, dy = (cy + j + py[k]) * cs - y, d = dx * dx + dy * dy;
      if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
    }
    grain[y * S + x] = Math.min(1, (Math.sqrt(d2) - Math.sqrt(d1)) / cs * 1.7);
  }
  return grain;
}
const drawGrain = (lo, hi) => (g, S) => {
  const f = leatherGrain(S), im = g.createImageData(S, S);
  for (let i = 0; i < S * S; i++) { const v = lo + (hi - lo) * Math.sqrt(f[i]); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0);
};
function drawEngraving(g, S) {
  const c = S / 2;
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
  g.strokeStyle = '#fff'; g.lineWidth = 3;
  for (const r of [0.7, 0.97]) { g.beginPath(); g.arc(c, c, c * r, 0, TAU); g.stroke(); }
  const txt = 'CHRONOS · MANUFACTURE SUISSE · CALIBRE CH-1897 · 21 RUBIS · 72 H · ';
  g.fillStyle = '#fff'; g.font = `500 ${S * 0.03}px "IBM Plex Mono", monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const n = txt.length;
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU - Math.PI / 2;
    g.save(); g.translate(c + Math.cos(a) * c * 0.835, c + Math.sin(a) * c * 0.835); g.rotate(a + Math.PI / 2);
    g.fillText(txt[i], 0, 0); g.restore();
  }
}
export const dialTex = canvasTex(1024, drawDial);
export const leatherTex = canvasTex(512, drawGrain(165, 255), 1);
export const leatherBump = canvasTex(512, drawGrain(0, 255), 1); leatherBump.colorSpace = THREE.NoColorSpace;
// engraved, black-filled signature of the train bridge
function drawSign(g, S) {
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.save(); g.scale(1, 4); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `500 ${S * 0.1}px "Cormorant Garamond", Georgia, serif`; g.fillText('C H R O N O S', S / 2, S * 0.09);
  g.font = `500 ${S * 0.05}px "IBM Plex Mono", monospace`; g.fillText('CALIBRE CH-1897 · 21 RUBIS', S / 2, S * 0.185); g.restore();
}
export const signTex = canvasTex(1024, drawSign); signTex.colorSpace = THREE.NoColorSpace;
export const engrTex = canvasTex(1024, drawEngraving); engrTex.colorSpace = THREE.NoColorSpace;
export const perlTex = canvasTex(512, drawPerlage, 5);
export const perlNor = canvasTex(512, relief(512, (x, y) => { const [dx, dy, d] = perlAt(x, y, 512); return d < 1 ? [dx * 0.3, dy * 0.3] : [0, 0]; }), 5);
export const cotesTex = canvasTex(512, drawCotes, 0.1);
export const cotesNor = canvasTex(512, relief(512, x => [((x % (512 / CN)) / (512 / CN) - 0.5) * 0.3, 0]), 0.1);
for (const t of [cotesTex, cotesNor]) t.rotation = 0.5;
for (const t of [perlNor, cotesNor]) t.colorSpace = THREE.NoColorSpace;

/** Fonts arrive after the first paint: repaint the canvases that print text. */
export const fontsReady = Promise.all([document.fonts.load('500 40px "Cormorant Garamond"'), document.fonts.load('500 20px "IBM Plex Mono"'), document.fonts.load('500 14px Manrope')])
  .then(() => { dialTex.userData.redraw(); engrTex.userData.redraw(); signTex.userData.redraw(); }).catch(() => {});
