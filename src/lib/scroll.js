// ScrollTrigger, set up once for every page.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// On a phone the browser bars open and close while scrolling, which changes the height of the
// window. Some browsers (Chrome on iPhone) change the vh unit with it: every full-screen section
// grows at once and the page jumps by a screen or more. So --vh is written once, in pixels, and
// positions are measured again only when the width changes (rotation).
if (matchMedia('(pointer: coarse)').matches) {
  ScrollTrigger.config({ autoRefreshEvents: 'DOMContentLoaded,load' });
  let w = 0;
  const measure = () => {
    if (innerWidth === w) return;
    const first = !w, root = document.documentElement; w = innerWidth;
    root.style.setProperty('--vh', innerHeight / 100 + 'px');
    root.classList.toggle('short', innerHeight <= 740 && innerWidth / innerHeight < 0.85);
    if (!first) ScrollTrigger.refresh();
  };
  addEventListener('resize', measure); measure();
}
export { gsap, ScrollTrigger };
