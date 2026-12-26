// Renderer, scene, studio lighting and camera. Throws if WebGL is unavailable
// (main.js catches it and keeps the rest of the site working).
import * as THREE from 'three';

export const canvas = document.getElementById('gl');
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0x000000, 0);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;

export const scene = new THREE.Scene();
let pmrem = new THREE.PMREMGenerator(renderer);
function studioEnv(room = 0x24211e, front = 1.3) {
  // a dark studio with softboxes: crisp strip highlights on polished metal
  const sc = new THREE.Scene();
  sc.add(new THREE.Mesh(new THREE.BoxGeometry(100, 100, 100), new THREE.MeshBasicMaterial({ color: room, side: THREE.BackSide })));
  const box = (w, h, k, col, pos) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, 0, 0); sc.add(m);
  };
  box(60, 22, 3.2, 0xffffff, [0, 46, 12]);
  box(9, 70, 6, 0xfff2e0, [-46, 4, 22]);
  box(7, 70, 4.5, 0xe6eeff, [46, 0, 14]);
  box(44, 9, 2.6, 0xffd6a0, [0, -24, -46]);
  box(54, 34, front, 0xffffff, [0, 0, 49]);
  return pmrem.fromScene(sc, 0.02).texture;
}
const DIAL = [0x24211e, 0.3], HAND = [0xb0a899, 1.5];
scene.environment = studioEnv();
/** Same studio without the big front softbox: keeps dark dials dark when seen straight on. */
export const dialEnv = studioEnv(...DIAL);
// Studio of the movement. Soft diagonal bands of light: flat metal shows a gradient that sweeps across as it turns.
function bandsEnv() {
  const c = document.createElement('canvas'), W = c.width = 512, H = c.height = 256, g = c.getContext('2d'), im = g.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const a = x / W * Math.PI * 2, b = (y / H - 0.5) * Math.PI;
    const w = Math.pow(0.5 + 0.5 * Math.sin(a * 7 + b * 9), 2.2) * 0.8 + Math.pow(0.5 + 0.5 * Math.sin(a * 3 - b * 4 + 1.3), 3) * 0.5;
    const v = Math.min(1, 0.07 + w) * 255, i = (y * W + x) * 4; im.data[i] = v; im.data[i + 1] = v * 0.965; im.data[i + 2] = v * 0.92; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
  const sc = new THREE.Scene(); sc.add(new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.7, 1.7, 1.7), side: THREE.BackSide })));
  t.mapping = THREE.UVMapping;
  return pmrem.fromScene(sc, 0).texture;
}
export const moveEnv = bandsEnv();
/** Brighter studio for hands and indices, so they stay legible at every angle. */
export const handEnv = studioEnv(...HAND);
export const key = new THREE.DirectionalLight(0xfff0d8, 2.4); key.position.set(40, 50, 70);
export const rim = new THREE.DirectionalLight(0xd6dbe6, 1.4); rim.position.set(-60, -20, -50);
// the key light casts the shadows: hands on the dial, bezel on the dial, lugs on the strap
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
key.castShadow = true; key.shadow.mapSize.setScalar(matchMedia('(pointer: coarse)').matches ? 1024 : 2048);
Object.assign(key.shadow.camera, { left: -44, right: 44, top: 44, bottom: -44, near: 20, far: 190 });
key.shadow.bias = -0.0004; key.shadow.normalBias = 0.04; key.shadow.radius = 3;
scene.add(key, rim);

export const camera = new THREE.PerspectiveCamera(30, 1, 1, 1000);

/** The studios were drawn by the graphics card: after a lost context they are empty and must be drawn again. */
let live = [scene.environment, dialEnv, handEnv, moveEnv];
export function redrawStudios() {
  pmrem = new THREE.PMREMGenerator(renderer);
  const next = [studioEnv(), studioEnv(...DIAL), studioEnv(...HAND), bandsEnv()], swap = new Map(live.map((t, i) => [t, next[i]]));
  scene.environment = next[0];
  scene.traverse(o => { for (const m of [].concat(o.material || [])) if (swap.has(m.envMap)) m.envMap = swap.get(m.envMap); });
  live = next;
}
