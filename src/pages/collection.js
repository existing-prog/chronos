// Collection pages: the content is already in the HTML. This adds the sticky
// index that follows the model on screen, and the link to each model.
import '../styles/collection.css';
import { startPage } from '../page.js';
import { shareLink } from '../lib/share.js';

startPage();

const links = [...document.querySelectorAll('.co-nav a')];
const seen = new IntersectionObserver(es => {
  for (const e of es) links.find(a => a.hash === '#' + e.target.id).toggleAttribute('data-on', e.isIntersecting);
  for (const a of links) a.hasAttribute('data-on') ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
}, { rootMargin: '-45% 0px -54% 0px' });
document.querySelectorAll('.mo').forEach(m => seen.observe(m));

document.querySelectorAll('[data-share]').forEach(b => b.addEventListener('click', () =>
  shareLink(b, new URL('#' + b.dataset.share, location.href).href, b.dataset.name + ' — CHRONOS')));
