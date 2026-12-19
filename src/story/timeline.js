// The scroll choreography. One state object `s` is tweened by GSAP and read by
// the render loop: turn (rotation of the stack), explode (0..1), zoom, focus
// (camera on the movement), cfg (configurator framing) and u (chapter, 0..6).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TAU } from '../lib/math.js';

export const s = { turn: 0.22, explode: 0, zoom: 0, focus: 0, cfg: 0, u: 0 };

export function initTimeline() {
  gsap.registerPlugin(ScrollTrigger);
  const tl = gsap.timeline({ defaults: { ease: 'power2.inOut', duration: 1 } });
  tl.to(s, { turn: 0.95 })                           // 01 the calibre turns
    .to(s, { explode: 1, zoom: 1 })                  // 02 the watch opens
    .to(s, { turn: 1.1, focus: 1 })                  // 03 close-up on the gear train
    .to(s, { turn: 2.2 })                            // 04 round to the balance
    .to(s, { turn: 2.45, ease: 'none' })             // 05 finishes
    .to(s, { explode: 0, zoom: 0, focus: 0, turn: TAU + 0.22 }) // 06 reassembly
    .to(s, { u: 6, ease: 'none', duration: 6 }, 0);
  ScrollTrigger.create({ trigger: '#story', start: 'top top', end: 'bottom bottom', scrub: 0.8, animation: tl });
  gsap.to(s, { cfg: 1, ease: 'none', scrollTrigger: { trigger: '#configurateur', start: 'top bottom', end: 'top 25%', scrub: 0.6 } });
  document.fonts.ready.then(() => ScrollTrigger.refresh());
}
