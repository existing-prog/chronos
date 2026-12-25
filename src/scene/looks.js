// A "look" dresses the same watch as any model: case metal, dial design,
// hands, strap, and which parts show (skeleton, chronograph pushers, indices).
import { Color } from 'three';
import { M, handM, crownM, crownP, strapM, stitchM } from './materials.js';
import { setDial, skelTex } from './textures.js';
import { caseM, bkM, bezM, lugM, buckM, dialSideMesh, plateMesh, idxMeshes, pushers, secH } from './watch.js';
import { METALS, DIALS, HANDS, STRAPS } from '../data/palette.js';

const TINT = new Color(0xcdbb98).multiplyScalar(0.05);   // thread: tone on tone, a shade lighter than the leather

/** { metal: { color, rough, metal? }, dial, hands, strap, skeleton?, noIdx?, noSec?, chrono?, rubber? } */
export function applyLook(L) {
  const mt = L.metal;
  for (const mat of [caseM, bkM, crownM]) { mat.color.set(mt.color); mat.roughness = mt.rough; mat.metalness = mt.metal ?? 1; }
  for (const mat of [bezM, lugM, buckM, crownP]) { mat.color.set(mt.color); mat.roughness = Math.min(mt.rough, 0.1); mat.metalness = mt.metal ?? 1; }
  setDial(L.dial); M.dialSide.color.set(L.dial.side);
  const sk = !!L.skeleton;
  if (!!M.dial.alphaMap !== sk) { M.dial.alphaMap = sk ? skelTex : null; M.dial.alphaTest = sk ? 0.5 : 0; M.dial.needsUpdate = true; }
  dialSideMesh.visible = !sk; plateMesh.visible = !sk;
  idxMeshes.forEach(m => { m.visible = !L.noIdx; });
  pushers.forEach(m => { m.visible = !!L.chrono; });
  secH.visible = !L.noSec;
  handM.color.set(L.hands);
  strapM.color.set(L.strap); strapM.roughness = L.rubber ? 0.85 : 0.62; strapM.bumpScale = L.rubber ? 0.4 : 2.2;
  stitchM.color.set(L.strap).multiplyScalar(1.35).add(TINT);
}

/** The look chosen in the configurator. */
export const lookFromConfig = cfg => ({ metal: { color: METALS[cfg.metal][0], rough: cfg.metal === 'platine' ? 0.26 : 0.3 }, dial: DIALS[cfg.dial], hands: HANDS[cfg.hands][0], strap: STRAPS[cfg.strap][0] });
