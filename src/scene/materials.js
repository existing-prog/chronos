// Physically based materials for the watch. Clones are made where a part
// must fade or change colour on its own (case, bezel, hands, strap).
import * as THREE from 'three';
import { dialEnv, handEnv } from './stage.js';
import { dialTex, perlTex, perlNor, cotesTex, cotesNor, leatherTex, leatherBump, engrTex, signTex } from './textures.js';

export const P = o => new THREE.MeshPhysicalMaterial(o);
export const M = {
  steel: P({ color: 0xd9dce1, metalness: 1, roughness: 0.24 }),
  polish: P({ color: 0xe8eaee, metalness: 1, roughness: 0.07 }),
  gold: P({ color: 0xd9bd86, metalness: 1, roughness: 0.18 }),
  brass: P({ color: 0xd7a55c, metalness: 1, roughness: 0.24 }),
  drum: P({ color: 0xc7974f, metalness: 1, roughness: 0.27 }),
  blued: P({ color: 0x2b52d6, metalness: 1, roughness: 0.2 }),
  spring: P({ color: 0xaebcd8, metalness: 1, roughness: 0.3 }),
  ruby: P({ color: 0xc4122f, metalness: 0, roughness: 0.05, clearcoat: 1, emissive: 0x420010 }),
  // black + additive: the crystal only adds its reflections, it never greys the dial
  glass: P({ color: 0x000000, metalness: 0, roughness: 0.02, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.FrontSide }),
  glassEdge: P({ color: 0xc6d8ff, metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.45, depthWrite: false }),
  dial: P({ map: dialTex, metalness: 0.35, roughness: 0.42, specularIntensity: 0.2, envMapIntensity: 0.55 }),
  dialSide: P({ color: 0x1a2747, metalness: 0.6, roughness: 0.35 }),
  plate: P({ map: perlTex, normalMap: perlNor, metalness: 1, roughness: 0.3 }),
  cotes: P({ map: cotesTex, normalMap: cotesNor, metalness: 1, roughness: 0.22 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x0b0d14, roughness: 0.5 })
};
for (const k in M) M[k].name = k;
export const handM = M.gold.clone();                       // hands + applied indices
export const secM = M.blued.clone(); secM.name = 'secHand';
M.dial.envMap = M.glass.envMap = dialEnv;
secM.color.set(0x2a4ab4);
handM.envMap = secM.envMap = handEnv;
export const crownM = M.steel.clone(), crownP = M.polish.clone();
export const strapM = P({ map: leatherTex, bumpMap: leatherBump, bumpScale: 2.2, vertexColors: true, color: 0x1d1b1a, roughness: 0.62, metalness: 0, specularIntensity: 0.6, envMapIntensity: 0.55, transparent: true });
export const stitchM = P({ color: 0x1d1b1a, roughness: 0.5, metalness: 0, envMapIntensity: 0.9, transparent: true });
export const engM = P({ color: 0x2c2e32, metalness: 1, roughness: 0.6, alphaMap: engrTex, transparent: true, opacity: 0.9, depthWrite: false });
export const signM = P({ color: 0x17130e, metalness: 0, roughness: 0.6, alphaMap: signTex, transparent: true, depthWrite: false });
signM.name = 'signature';
handM.name = 'hands'; crownM.name = 'crown'; crownP.name = 'crownPol'; strapM.name = 'strap'; stitchM.name = 'stitch'; engM.name = 'engr';
