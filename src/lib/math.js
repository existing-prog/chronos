// Small numeric helpers shared by the scene, the story and the UI.
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Quintic smoothstep on [0, 1]: eases parts in and out of the exploded view. */
export const smooth = x => x * x * x * (x * (x * 6 - 15) + 10);
export const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const mix3 = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = matchMedia('(pointer: fine)').matches;
