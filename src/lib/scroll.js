// ScrollTrigger, set up once for every page.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// On a phone the browser bars open and close while scrolling, which changes the height of
// the window. A refresh at that moment rewrites the scroll position and the page jumps:
// there, positions are measured again only when the width changes (rotation).
if (matchMedia('(pointer: coarse)').matches) {
  ScrollTrigger.config({ autoRefreshEvents: 'DOMContentLoaded,load' });
  let w = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; ScrollTrigger.refresh(); } });
}
export { gsap, ScrollTrigger };
