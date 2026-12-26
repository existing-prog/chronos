// The 3D experience, loaded after the first paint: the watch, the scroll story,
// the labels, the configurator and the sound.
import { resize } from './story/layout.js';
import { initTimeline } from './story/timeline.js';
import { start, beginIntro, pause } from './story/loop.js';
import { initQuality, setLevel } from './story/quality.js';
import { canvas, redrawStudios } from './scene/stage.js';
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
  initQuality();
  initTimeline();
  onConfig(c => applyLook(lookFromConfig(c)));
  const loadEl = document.getElementById('load');
  let open = false;
  const reveal = () => { if (open) return; open = true; loadEl.classList.add('done'); beginIntro(); heroEntrance(); };

  // The system can take the graphics card back at any time (memory, sleep, driver crash). The still
  // of the watch steps in; when the card returns, three.js reloads its data and the 3D resumes.
  let losses = 0;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); losses++; pause(true); document.documentElement.classList.add('no3d'); reveal(); });
  canvas.addEventListener('webglcontextrestored', () => {
    if (losses > 3) return;                                 // it keeps failing: stay on the still
    redrawStudios(); setLevel(losses > 1 ? 3 : 1);
    pause(false); document.documentElement.classList.remove('no3d'); resize();
  });

  start(() => setTimeout(reveal, Math.max(200, 1500 - performance.now())));
}
