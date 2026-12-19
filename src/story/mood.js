// Light mood per chapter: warm bronze around the watch, neutral carbon inside the movement.
import { key, rim } from '../scene/stage.js';
import { sstep, mix3 } from '../lib/math.js';

const stageEl = document.getElementById('stage');
let lastMood = '';
export function mood(s) {
  const m = sstep(1.4, 2.5, s.u) * (1 - sstep(4.9, 5.8, s.u));
  let c0 = mix3([46, 36, 27], [30, 30, 31], m), c1 = mix3([19, 16, 14], [15, 15, 16], m);
  c0 = mix3(c0, [40, 33, 26], s.cfg); c1 = mix3(c1, [18, 16, 14], s.cfg);
  const k = c0 + '|' + c1;
  if (k !== lastMood) { lastMood = k; stageEl.style.setProperty('--c0', `rgb(${c0})`); stageEl.style.setProperty('--c1', `rgb(${c1})`); }
  key.color.setRGB(1, 0.95 - 0.02 * m, 0.86 + 0.1 * m);
  rim.intensity = 1.4 + 1.2 * m;
}
