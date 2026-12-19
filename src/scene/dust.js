// Floating dust in the light around the watch.
import * as THREE from 'three';
import { scene } from './stage.js';
import { canvasTex } from './textures.js';

const DUST = 360, dPos = new Float32Array(DUST * 3), dVel = new Float32Array(DUST);
for (let i = 0; i < DUST; i++) { dPos[i * 3] = (Math.random() - 0.5) * 150; dPos[i * 3 + 1] = (Math.random() - 0.5) * 110; dPos[i * 3 + 2] = -70 + Math.random() * 110; dVel[i] = 0.4 + Math.random() * 1.2; }
const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
const dTex = canvasTex(64, (g, S) => { const r = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, S, S); });
export const dMat = new THREE.PointsMaterial({ size: 0.75, map: dTex, color: 0xe5d7b9, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending });
export const dust = new THREE.Points(dGeo, dMat); dust.frustumCulled = false; scene.add(dust);

export function driftDust(t, dt) {
  for (let i = 0; i < DUST; i++) {
    const k = i * 3; dPos[k + 1] += dVel[i] * dt; dPos[k] += Math.sin(t * 0.3 + i) * dt * 0.4;
    if (dPos[k + 1] > 55) dPos[k + 1] = -55;
  }
  dGeo.attributes.position.needsUpdate = true;
}
