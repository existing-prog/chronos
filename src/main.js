// CHRONOS — entry point. The page and its UI work on their own; the 3D
// experience is loaded right after, in its own chunk.
import './styles/base.css';
import './styles/stage.css';
import './styles/header.css';
import './styles/story.css';
import './styles/shared.css';
import './styles/collections.css';
import './styles/complications.css';
import './styles/configurator.css';
import './styles/savoir.css';
import './styles/atelier.css';
import { initChrome } from './ui/chrome.js';
import { initCollections } from './ui/collections.js';
import { initComplications } from './ui/complications.js';
import { initReveals, heroEntrance } from './ui/reveals.js';

initChrome();
initCollections();
initComplications();
initReveals();

import('./experience.js')
  .then(m => m.initExperience())
  .catch(err => {
    console.error(err);
    const loadEl = document.getElementById('load');
    loadEl.querySelector('span').textContent = "La 3D n'est pas disponible sur ce navigateur.";
    setTimeout(() => { loadEl.classList.add('done'); heroEntrance(); }, 1800);
  });
