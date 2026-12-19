// Text rises in as each chapter arrives; the hero has its own entrance.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduceMotion as reduce } from '../lib/math.js';

export function initReveals() {
  if (reduce) return;
  gsap.registerPlugin(ScrollTrigger);
  document.querySelectorAll('#story .s:not(#hero) .panel, .col-intro, .col-top, .cards, .sv-head, .sv-row, .cx-head, .cx, #atelier .wrap, .cfg, .gal-head, .fbig').forEach(el => {
    gsap.from(el.children, { opacity: 0, y: 24, duration: 1.4, ease: 'power2.out', stagger: 0.1,
      scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' } });
  });
}

export function heroEntrance() {
  if (reduce) return;
  gsap.from('#hero h1', { opacity: 0, letterSpacing: '0.16em', duration: 2, ease: 'power3.out', delay: 0.5 });
  gsap.from('#hero .panel > :not(h1)', { opacity: 0, y: 22, duration: 1.2, ease: 'power3.out', stagger: 0.14, delay: 0.9 });
  gsap.from('header', { opacity: 0, y: -12, duration: 1.2, ease: 'power2.out', delay: 1.1, clearProps: 'opacity,transform' });   // a leftover transform would trap the fixed mobile menu inside the header
}
