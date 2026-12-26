// Adaptive quality: the page times its own frames and gives up detail, one step at a
// time, until the watch moves smoothly on the device at hand.
import { renderer, key } from '../scene/stage.js';

// px: pixels rendered per CSS pixel (never more than the screen has); every: frames between
// two updates of the shadows; map: size of the shadow map; lite: stops the decorative CSS loops
const FULL_MAP = key.shadow.mapSize.x;
const LEVELS = [
  { px: 2, every: 1, map: FULL_MAP },
  { px: 1.5, every: 1, map: Math.min(FULL_MAP, 1024) },
  { px: 1.2, every: 2, map: 1024, lite: true },
  { px: 1, every: 4, map: 512, lite: true }
];
const SLOW = 22.5, WINDOW = 50, SETTLE = 12;      // ms per frame (45 a second), frames measured, frames skipped after a change
const asked = new URLSearchParams(location.search).get('perf');

export const quality = { level: 0, ms: 0, locked: asked === 'max' };
let samples = [], skip = 60, last = 0, count = 0, before = 0;

export function setLevel(i) {
  const l = LEVELS[quality.level = Math.max(0, Math.min(LEVELS.length - 1, i))];
  renderer.setPixelRatio(Math.min(devicePixelRatio, l.px));
  if (key.shadow.mapSize.x !== l.map) { key.shadow.mapSize.setScalar(l.map); key.shadow.map?.dispose(); key.shadow.map = null; }
  document.documentElement.classList.toggle('lite', !!l.lite);
  samples = []; skip = SETTLE; renderer.shadowMap.needsUpdate = true;
  try { sessionStorage.setItem('chronos-quality', quality.level); } catch (e) {}
}

function judge(ms) {
  quality.ms = ms;
  if (quality.locked || ms <= SLOW) { before = 0; return; }
  if (quality.level === LEVELS.length - 1) {
    // Nothing gained at the lowest level: the browser itself holds the rate back (30 a second in
    // low-power mode). Losing sharpness would be for nothing, so come back near the top and stop.
    if (before && ms > before * 0.88) setLevel(1);
    quality.locked = true; return;
  }
  const gained = before && ms < before * 0.96;
  if (!before) { before = ms; setLevel(quality.level + 1); }
  else setLevel(gained ? quality.level + 1 : LEVELS.length - 1);
}

/** Call at the start of every rendered frame. */
export function pace(now) {
  const dt = now - last; last = now;
  renderer.shadowMap.needsUpdate ||= count++ % LEVELS[quality.level].every === 0;
  if (dt <= 0 || dt > 400) return;                // the tab was hidden, or the watch out of view
  if (skip > 0) { skip--; return; }
  samples.push(dt);
  if (samples.length < WINDOW) return;
  samples.sort((a, b) => a - b);                  // one long frame is an accident, not a slow device
  const kept = samples.slice(0, WINDOW * 0.9); samples = [];
  judge(kept.reduce((a, b) => a + b, 0) / kept.length);
}

export function initQuality() {
  renderer.shadowMap.autoUpdate = false;
  let saved = 0; try { saved = +sessionStorage.getItem('chronos-quality') || 0; } catch (e) {}
  if (!quality.locked) setLevel(saved); else renderer.shadowMap.needsUpdate = true;
  skip = 60;
  if (asked !== null) import('../ui/perf.js').then(m => m.showPerf(renderer, quality));
}
