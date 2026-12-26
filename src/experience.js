// The 3D experience, loaded after the first paint: the watch, the scroll story,
// the labels, the configurator and the sound.
import { resize } from './story/layout.js';
import { initTimeline } from './story/timeline.js';
import { start, beginIntro } from './story/loop.js';
import { measureLabels } from './ui/labels.js';
import { fontsReady } from './scene/textures.js';
import { onConfig } from './ui/configurator.js';
import { applyLook, lookFromConfig } from './scene/looks.js';
import { heroEntrance } from './ui/reveals.js';
import './audio/tick.js';

export function initExperience() {
  if (import.meta.env.DEV) import('./dev/expose.js');      // hooks for tools/export_watch.py
  addEventListener('resize', resize); resize();
  fontsReady.then(() => { measureLabels(); resize(); });
  initTimeline();
  onConfig(c => applyLook(lookFromConfig(c)));
  const loadEl = document.getElementById('load');
  start(() => setTimeout(() => { loadEl.classList.add('done'); beginIntro(); heroEntrance(); }, Math.max(200, 1500 - performance.now())));
}
