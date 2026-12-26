// CHRONOS — entry point. The page and its UI work on their own; the 3D
// experience is loaded right after, in its own chunk.
import './styles/fonts.css';
import './styles/base.css';
import './styles/stage.css';
import './styles/header.css';
import './styles/story.css';
import './styles/shared.css';
import './styles/collections.css';
import './styles/complications.css';
import './styles/configurator.css';
import './styles/savoir.css';
import './styles/gallery.css';
import './styles/atelier.css';
import { initChrome, fadePictures } from './ui/chrome.js';
import { initConfigurator } from './ui/configurator.js';
import { initComplications } from './ui/complications.js';
import { initGallery } from './ui/gallery.js';
import { initReveals, heroEntrance } from './ui/reveals.js';

initChrome();
fadePictures();
initConfigurator();
initComplications();
initGallery();
initReveals();

// Without WebGL the 540 kB 3D chunk is not even downloaded: a still of the
// watch takes its place and the rest of the page works the same.
function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch (err) { return false; }
}
function without3D() {
  document.documentElement.classList.add('no3d');
  const loadEl = document.getElementById('load');
  loadEl.querySelector('span').textContent = 'Version sans 3D sur ce navigateur';
  setTimeout(() => { loadEl.classList.add('done'); heroEntrance(); }, 1200);
}

if (hasWebGL()) {
  import('./experience.js')
    .then(m => m.initExperience())
    .catch(err => { console.error(err); without3D(); });
} else without3D();
