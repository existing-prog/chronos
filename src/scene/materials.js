// Physically based materials for the watch. Clones are made where a part
// must fade or change colour on its own (case, bezel, hands, strap).
import * as THREE from 'three';
import { dialTex, perlTex, cotesTex, leatherTex, engrTex } from './textures.js';

export const P = o => new THREE.MeshPhysicalMaterial(o);
export const M = {
  steel: P({ color: 0xd9dce1, metalness: 1, roughness: 0.24 }),
  polish: P({ color: 0xe8eaee, metalness: 1, roughness: 0.07 }),
  gold: P({ color: 0xd9bd86, metalness: 1, roughness: 0.18 }),
  brass: P({ color: 0xd7a55c, metalness: 1, roughness: 0.3 }),
  drum: P({ color: 0xb98b4a, metalness: 1, roughness: 0.4 }),
  blued: P({ color: 0x2b52d6, metalness: 1, roughness: 0.2 }),
  spring: P({ color: 0xaebcd8, metalness: 1, roughness: 0.3 }),
  ruby: P({ color: 0xc4122f, metalness: 0, roughness: 0.05, clearcoat: 1, emissive: 0x420010 }),
  glass: P({ color: 0xeaf2ff, metalness: 0, roughness: 0, transparent: true, opacity: 0.13, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide }),
  glassEdge: P({ color: 0xc6d8ff, metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.45, depthWrite: false }),
  dial: P({ map: dialTex, metalness: 0.3, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.12, envMapIntensity: 0.7 }),
  dialSide: P({ color: 0x1a2747, metalness: 0.6, roughness: 0.35 }),
  plate: P({ map: perlTex, metalness: 1, roughness: 0.38 }),
  cotes: P({ map: cotesTex, metalness: 1, roughness: 0.27 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x0b0d14, roughness: 0.5 })
};
for (const k in M) M[k].name = k;
export const handM = M.gold.clone();                       // hands + applied indices
export const crownM = M.steel.clone(), crownP = M.polish.clone();
export const strapM = P({ map: leatherTex, color: 0x1d1b1a, roughness: 0.55, metalness: 0, sheen: 0.15, sheenRoughness: 0.5, sheenColor: 0x9a9088, clearcoat: 0.08, envMapIntensity: 0.6, transparent: true });
export const engM = P({ color: 0x2c2e32, metalness: 1, roughness: 0.6, alphaMap: engrTex, transparent: true, opacity: 0.9, depthWrite: false });
handM.name = 'hands'; crownM.name = 'crown'; crownP.name = 'crownPol'; strapM.name = 'strap'; engM.name = 'engr';
