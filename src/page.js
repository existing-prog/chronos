// Shared start for the inner pages: fonts, base styles, header, footer, cursor and grain.
import './styles/fonts.css';
import './styles/base.css';
import './styles/header.css';
import './styles/shared.css';
import './styles/collections.css';
import './styles/atelier.css';
import './styles/pages.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initChrome } from './ui/chrome.js';
import { reduceMotion as reduce } from './lib/math.js';

export { gsap, ScrollTrigger, reduce };

export function startPage() {
  initChrome();
  // pictures fade in once loaded
  document.querySelectorAll('.ph img').forEach(img => {
    const show = () => img.classList.add('in');
    if (img.complete && img.naturalWidth) show(); else img.addEventListener('load', show, { once: true });
  });
  if (reduce) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.from('.pg-hero h1', { opacity: 0, letterSpacing: '0.12em', duration: 1.8, ease: 'power3.out', delay: 0.2 });
  gsap.from('.pg-hero .wrap > :not(h1)', { opacity: 0, y: 20, duration: 1.2, ease: 'power3.out', stagger: 0.12, delay: 0.5 });
  document.querySelectorAll('[data-reveal], .pg-end .wrap, .fbig').forEach(el => {
    gsap.from(el.children, { opacity: 0, y: 24, duration: 1.3, ease: 'power2.out', stagger: 0.1,
      scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' } });
  });
}
