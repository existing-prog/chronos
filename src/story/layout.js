// Viewport state shared by the camera framing and the labels.
import * as THREE from 'three';
import { renderer, camera } from '../scene/stage.js';
import { placeLabels } from '../ui/labels.js';

export const view = { W: 1, H: 1, portrait: false, narrow: false, D: new THREE.Vector3(), U: new THREE.Vector3() };

/** D is the on-screen direction the exploded stack spreads along; U is perpendicular to it. */
export function resize() {
  const v = view;
  v.W = innerWidth; v.H = innerHeight; v.portrait = v.W / v.H < 0.85; v.narrow = v.W < 600;
  renderer.setSize(v.W, v.H, false); camera.aspect = v.W / v.H; camera.updateProjectionMatrix();
  if (v.portrait) v.D.set(0.2, 1, 0).normalize(); else v.D.set(Math.cos(1.05), Math.sin(1.05), 0);
  v.U.set(-v.D.y, v.D.x, 0);
  placeLabels(v.U);
}
