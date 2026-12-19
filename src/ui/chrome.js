// Site chrome: header that turns solid on scroll, desktop cursor, film grain,
// and the soft light that follows the pointer.
import { reduceMotion as reduce } from '../lib/math.js';

export function initChrome() {
const hdr = document.getElementById('top');
const onScroll = () => hdr.classList.toggle('solid', scrollY > 40);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// custom cursor, desktop only
if (matchMedia('(pointer: fine)').matches && !reduce) {
  const ring = document.getElementById('cur'), dot = document.getElementById('curDot');
  let cx = -100, cy = -100, rx = -100, ry = -100;
  ring.style.display = dot.style.display = 'block'; document.documentElement.classList.add('cc');
  addEventListener('pointermove', e => { cx = e.clientX; cy = e.clientY; dot.style.transform = `translate(${cx}px,${cy}px)`; });
  addEventListener('pointerover', e => ring.classList.toggle('hov', !!e.target.closest('a,button,label,input,.card')));
  document.addEventListener('pointerleave', () => { ring.style.opacity = dot.style.opacity = '0'; });
  document.addEventListener('pointerenter', () => { ring.style.opacity = dot.style.opacity = '1'; });
  const follow = () => { rx += (cx - rx) * 0.16; ry += (cy - ry) * 0.16; ring.style.transform = `translate(${rx.toFixed(1)}px,${ry.toFixed(1)}px)`; requestAnimationFrame(follow); };
  follow();
}

// film grain tile
{
  const c = document.createElement('canvas'); c.width = c.height = 140; const g = c.getContext('2d'), im = g.createImageData(140, 140);
  for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0);
  const gr = document.getElementById('grain'); gr.style.backgroundImage = `url(${c.toDataURL()})`; gr.style.mixBlendMode = 'overlay';
}

const stage = document.getElementById('stage');
if (stage && matchMedia('(pointer: fine)').matches) addEventListener('pointermove', e => {
  stage.style.setProperty('--mx', (e.clientX / innerWidth * 100).toFixed(1) + '%');
  stage.style.setProperty('--my', (e.clientY / innerHeight * 100).toFixed(1) + '%');
});

initMenu();
}

// The current page is marked in the navigation; on small screens the links
// live in a full-screen menu that closes with Escape, a
// link, or the button, and gives focus back to the button.
function initMenu() {
  const page = document.body.dataset.page;
  for (const a of document.querySelectorAll('#nav a')) if (a.dataset.nav === page) a.setAttribute('aria-current', 'page');
  const btn = document.getElementById('menuBtn'), nav = document.getElementById('nav'), root = document.documentElement;
  const label = btn.querySelector('.menu-t');
  const set = open => {
    root.classList.toggle('menu-open', open);
    for (const el of document.querySelectorAll('main, footer, .skip')) el.inert = open;   // the page behind the menu is out of reach
    btn.setAttribute('aria-expanded', String(open)); label.textContent = open ? 'Fermer' : 'Menu';
    if (open) nav.querySelector('a').focus();
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a') && root.classList.contains('menu-open')) set(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-open')) { set(false); btn.focus(); } });
  matchMedia('(min-width: 1180px)').addEventListener('change', e => { if (e.matches) set(false); });
}
