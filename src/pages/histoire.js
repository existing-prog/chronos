// Histoire: on a wide screen the timeline is pinned and slides sideways as the
// page scrolls, with a graduated scale from 1897 to today whose needle follows
// the year in front. On a phone, or with reduced motion, it is a plain list.
import '../styles/histoire.css';
import { startPage, gsap, ScrollTrigger, reduce } from '../page.js';

startPage();

const tl = document.getElementById('frise'), track = tl.querySelector('.tl-track');
const needle = tl.querySelector('.tl-needle'), now = tl.querySelector('.tl-now');
const years = [...track.querySelectorAll('time')].map(t => +t.getAttribute('datetime'));
const nowBox = now;
const Y0 = 1897, Y1 = 2026;

if (!reduce) {
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px) and (min-height: 560px)', () => {
    tl.classList.add('tl-h');
    const dist = () => track.scrollWidth - innerWidth;
    const tween = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: tl, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true,
        onUpdate: self => {
          // which item is in front, as a fraction, then the year it stands for
          const f = self.progress * (years.length - 1), i = Math.min(years.length - 2, Math.floor(f));
          const y = years[i] + (years[i + 1] - years[i]) * (f - i);
          needle.style.left = ((y - Y0) / (Y1 - Y0) * 100).toFixed(2) + '%';
          now.textContent = self.progress > 0.995 ? "Aujourd'hui" : Math.round(y);
          nowBox.style.left = needle.style.left;
        }
      }
    });
    return () => { tl.classList.remove('tl-h'); tween.scrollTrigger.kill(); tween.kill(); gsap.set(track, { clearProps: 'transform' }); };
  });
  // each step rises in on the vertical layout
  mm.add('(max-width: 899px), (max-height: 559px)', () => {
    track.querySelectorAll('.tl-it').forEach(it => gsap.from(it.children, { opacity: 0, y: 24, duration: 1.2, ease: 'power2.out', stagger: 0.08,
      scrollTrigger: { trigger: it, start: 'top 86%', toggleActions: 'play none none reverse' } }));
  });
}
document.fonts.ready.then(() => ScrollTrigger.refresh());
