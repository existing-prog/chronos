// Complications explained with live SVG mechanisms: moon phase, date, power
// reserve and tourbillon, driven by one shared "advance time" control.
import { reduceMotion as reduce } from '../lib/math.js';

export function initComplications() {
const NS = 'http://www.w3.org/2000/svg', TAU = Math.PI * 2;
const $ = id => document.getElementById(id);
const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; };

const fmt = n => n.toLocaleString('fr-FR', { maximumFractionDigits: 0 });

// moon disc: stars + two moons
let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
for (let i = 0; i < 46; i++) { const a = rnd() * TAU, r = 10 + rnd() * 78; el('circle', { cx: 120 + Math.cos(a) * r, cy: 140 + Math.sin(a) * r, r: 0.6 + rnd() * 1.2 }, $('stars')); }
for (const sy of [-1, 1]) {
  const g = el('g', {}, $('moons'));
  el('circle', { cx: 120, cy: 140 + sy * 56, r: 30, fill: '#d6bd88' }, g);
  for (const [dx, dy, r] of [[-9, -8, 6], [8, 5, 4.5], [-4, 12, 3.5], [11, -11, 3]]) el('circle', { cx: 120 + dx, cy: 140 + sy * 56 + dy, r, fill: '#b89c66' }, g);
}
// date disc: 31 numbers on a ring, read in the 3 o'clock window
for (let k = 0; k < 31; k++) {
  const a = k / 31 * 360;
  const t = el('text', { x: 190, y: 100, 'font-family': 'IBM Plex Mono,monospace', 'font-size': 16, 'font-weight': 500, fill: '#E5D7B9', 'text-anchor': 'middle', 'dominant-baseline': 'central', transform: `rotate(${a} 120 100)` }, $('dateDisc'));
  t.textContent = k + 1;
}
// tourbillon: fixed wheel teeth and escape wheel
function gearPath(cx, cy, R, n, h) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, da = TAU / n;
    for (const [r, b] of [[R - h, a], [R, a + da * 0.25], [R, a + da * 0.5], [R - h, a + da * 0.75]]) d += (d ? 'L' : 'M') + (cx + Math.cos(b) * r).toFixed(2) + ' ' + (cy + Math.sin(b) * r).toFixed(2);
  }
  return d + 'Z';
}
$('tbWheel').setAttribute('d', gearPath(120, 100, 84, 80, 4));
$('tbEscPath').setAttribute('d', gearPath(120, 50, 11, 15, 4));

// shared clock: days added to today
const now0 = new Date();
const synodic = 29.530588, newMoonRef = Date.UTC(2000, 0, 6, 18, 14);
const age0 = (((now0 - newMoonRef) / 864e5) % synodic + synodic) % synodic;
const phaseName = a => a < 1.85 ? 'Nouvelle lune' : a < 5.54 ? 'Premier croissant' : a < 9.23 ? 'Premier quartier' : a < 12.92 ? 'Lune gibbeuse croissante'
  : a < 16.61 ? 'Pleine lune' : a < 20.3 ? 'Lune gibbeuse décroissante' : a < 23.99 ? 'Dernier quartier' : a < 27.68 ? 'Dernier croissant' : 'Nouvelle lune';
const dateFmt = { format: d => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }).replace(/^1 /, '1er ') };
const range = $('days');
function setDays(days) {
  const whole = Math.floor(days + now0.getHours() / 24);
  $('daysOut').textContent = days < 0.125 ? "aujourd'hui" : `+ ${fmt(Math.floor(days))} jour${Math.floor(days) > 1 ? 's' : ''}${days % 1 ? ` ${fmt((days % 1) * 24)} h` : ''}`;
  range.style.setProperty('--p', days / +range.max * 100 + '%');
  const age = (age0 + days) % synodic;
  $('moonDisc').setAttribute('transform', `rotate(${age / synodic * 180 - 90} 120 140)`);
  $('moonOut').textContent = `${phaseName(age)}, lune de ${fmt(age)} jour${age >= 2 ? 's' : ''}`;
  const steps = now0.getDate() - 1 + whole, shown = steps % 31 + 1;
  $('dateDisc').style.transform = `rotate(${-steps / 31 * 360}deg)`;
  const real = new Date(now0); real.setDate(now0.getDate() + whole);
  $('dateOut').textContent = shown === real.getDate()
    ? `Le disque affiche ${shown}, juste : ${dateFmt.format(real)}`
    : `Le disque affiche ${shown}, mais on est le ${dateFmt.format(real)} : à corriger`;
}
range.addEventListener('input', () => setDays(+range.value));
setDays(+range.value);
let playing = false;
$('play').addEventListener('click', () => {
  playing = !playing; $('play').textContent = playing ? 'Pause' : 'Lecture'; $('play').classList.toggle('on', playing);
  if (playing && +range.value >= +range.max) range.value = 0;
});

// power reserve
let reserve = 52, winding = 0;
function drawReserve() {
  const f = reserve / 72;
  $('prArc').setAttribute('stroke-dasharray', `${(f * 100).toFixed(2)} 100`);
  $('prHand').style.transform = `rotate(${-90 + f * 180}deg)`;
  $('prOut').textContent = reserve > 0.05 ? `Réserve : ${fmt(reserve)} h` : 'La montre est arrêtée';
}
$('wind').addEventListener('click', () => { winding = 1; });
drawReserve();

// tourbillon
let tbSpeed = 1, cageA = 0;
for (const [id, sp] of [['tb1', 1], ['tb10', 10]]) $(id).addEventListener('click', () => {
  tbSpeed = sp;
  for (const b of ['tb1', 'tb10']) { const on = b === id; $(b).classList.toggle('on', on); $(b).setAttribute('aria-pressed', on); }
  $('tbOut').textContent = sp === 1 ? 'Une rotation par minute' : 'Accéléré dix fois : six secondes par tour';
});

let visible = false;
new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe($('complications'));
let last = performance.now(), t = 0;
function tick(nowMs) {
  const dt = Math.min(0.1, (nowMs - last) / 1000); last = nowMs;
  if (visible) {
    t += dt;
    if (playing) {
      const v = Math.min(+range.max, +range.value + dt * 3);
      range.value = v; setDays(v);
      if (v >= +range.max) { playing = false; $('play').textContent = 'Lecture'; $('play').classList.remove('on'); }
    }
    if (winding) { reserve = Math.min(72, reserve + dt * 90); if (reserve >= 72) winding = 0; }
    else if (!reduce) reserve = Math.max(0, reserve - dt * 10);
    drawReserve();
    if (!reduce) {
      cageA = (cageA + dt * 6 * tbSpeed) % 360;
      $('tbCage').setAttribute('transform', `rotate(${cageA} 120 100)`);
      $('tbEsc').setAttribute('transform', `rotate(${(-cageA * 5.3) % 360} 120 50)`);
      $('tbBal').setAttribute('transform', reserve > 0.05 ? `rotate(${Math.sin(t * TAU * 3) * 140} 120 100)` : '');
    }
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
}
