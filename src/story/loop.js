// The render loop: camera framing, watch pose, running movement, ambiance,
// labels and sound, all read from the scroll state `s`.
import * as THREE from 'three';
import { renderer, scene, camera, canvas } from '../scene/stage.js';
import { watch, applyExplode, hourH, minH, secH, drum, cover, mainspring, wheels, balance, spring, fork, fdir, ratchet } from '../scene/watch.js';
import { dust, dMat, driftDust } from '../scene/dust.js';
import { s } from './timeline.js';
import { view, HEADER } from './layout.js';
import { mood } from './mood.js';
import { updateLabels } from '../ui/labels.js';
import { ticks } from '../audio/tick.js';
import { TAU, clamp, smooth, reduceMotion as reduce, finePointer } from '../lib/math.js';

const railEl = document.getElementById('rail');
const K = 2 * Math.tan(THREE.MathUtils.degToRad(15));     // visible height per unit of distance (30° field of view)
const clock = new THREE.Clock();
const qUser = new THREE.Quaternion(), Yax = new THREE.Vector3(0, 1, 0);
const qTurn = new THREE.Quaternion(), qTilt = new THREE.Quaternion(), qPar = new THREE.Quaternion(), eul = new THREE.Euler();
const focusPt = new THREE.Vector3();

// pointer parallax (desktop)
let px = 0, py = 0, tx = 0, ty = 0;
if (!reduce && finePointer) addEventListener('pointermove', e => { tx = (e.clientX / view.W - 0.5) * 0.22; ty = (e.clientY / view.H - 0.5) * 0.16; });

// drag to turn the watch while configuring
let userYaw = 0, yawVel = 0, dragging = false, lastX = 0;
canvas.style.touchAction = 'pan-y';
canvas.addEventListener('pointerdown', e => { if (s.cfg < 0.6) return; dragging = true; lastX = e.clientX; yawVel = 0; try { canvas.setPointerCapture(e.pointerId); } catch (err) {} });
canvas.addEventListener('pointermove', e => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; yawVel = dx * 0.009; userYaw += yawVel; });
for (const ev of ['pointerup', 'pointercancel']) canvas.addEventListener(ev, () => { dragging = false; });

// render only while the watch can be seen
let storyVis = true, cfgVis = false;
new IntersectionObserver(es => { storyVis = es[0].isIntersecting; }).observe(document.getElementById('story'));
new IntersectionObserver(es => { cfgVis = es[0].isIntersecting; }).observe(document.getElementById('configurateur'));

let introStart = 0, onFirstFrame = null, first = true, lastT = 0;
/** The watch rises out of the dark from now on. */
export function beginIntro() { introStart = performance.now(); }

export function start(firstFrameCallback) { onFirstFrame = firstFrameCallback; requestAnimationFrame(frame); }

function frame() {
  requestAnimationFrame(frame);
  if (!(storyVis || cfgVis) && !first) return;
  const { W, H, portrait, D, U } = view;
  const t = clock.getElapsedTime(), dt = Math.min(0.05, t - lastT); lastT = t;
  const a = W / H;
  const dh = portrait ? 54 / (K * a) : Math.max(78, 90 / a) / K;
  // portrait configurator: the watch fits in the space left above the panel
  // (at zoom 1.6 the case and lugs take 29 % of the visible height)
  const free = view.cfgFree, cfgZoom = portrait ? clamp(0.464 / (0.84 * free), 1.1, 2.8) : 1.06;
  const cfgLift = 0.5 - HEADER / H - free / 2;
  const near = s.fin * s.focus;
  const d = dh * (1 + (portrait ? 0.22 : 0.15) * s.zoom) * (1 - (portrait ? 0.4 : 0.52) * (s.focus - near) - (portrait ? 0.34 : 0.4) * near) * (1 - (portrait ? 0.02 : 0.04) * near) * (1 + (cfgZoom - 1) * s.cfg);
  const visH = K * d, visW = visH * a;

  // watch pose: chapter turn, tilt, user drag, pointer parallax, gentle float
  px += (tx - px) * 0.05; py += (ty - py) * 0.05;
  const ie = introStart ? smooth(clamp((performance.now() - introStart) / 2600)) : 0;
  renderer.toneMappingExposure = 0.95 * (0.08 + 0.92 * ie);
  watch.scale.setScalar(0.9 + 0.1 * ie);
  qTurn.setFromAxisAngle(U, s.turn + (1 - ie) * 0.55);
  qTilt.setFromAxisAngle(D, 0.22);
  qPar.setFromEuler(eul.set(py, px, 0));
  if (!dragging) { userYaw += yawVel; yawVel *= 0.93; if (s.cfg < 0.5) userYaw *= 0.9; }
  qUser.setFromAxisAngle(Yax, userYaw);
  watch.quaternion.copy(qPar).multiply(qUser).multiply(qTilt).multiply(qTurn);
  watch.position.set(0, reduce ? 0 : Math.sin(t * 0.8) * 0.5, 0);

  applyExplode(s.explode, s.focus, s.fin);

  // camera: frames the whole watch, then closes in on the movement
  watch.updateMatrixWorld();
  focusPt.set(1.6 - 1.1 * near, -1.6 + 0.8 * near, -17 + 16 * near); watch.localToWorld(focusPt); focusPt.sub(watch.position).multiplyScalar(s.focus).add(watch.position);
  camera.position.set(focusPt.x - (portrait ? 0 : visW * (0.16 + 0.03 * s.cfg)), focusPt.y - (portrait ? visH * (0.15 + (cfgLift - 0.15) * s.cfg) : 0), focusPt.z + d);

  // the hands show the time, the seconds hand steps eight times a second
  const now = new Date(), sec = now.getSeconds() + Math.floor(now.getMilliseconds() / 125) / 8;
  const min = now.getMinutes() + sec / 60, hr = now.getHours() % 12 + min / 60;
  secH.rotation.z = -sec / 60 * TAU; minH.rotation.z = -min / 60 * TAU; hourH.rotation.z = -hr / 12 * TAU;

  // the movement runs at true speed. 28,800 beats an hour: 8 a second, half a tooth of the
  // escape wheel each, so one turn in 3.75 s; fourth wheel 1 min, third 8 min, centre 1 h.
  if (!reduce) {
    const beat = t * 8, st = Math.floor(beat), fr = smooth(clamp((beat - st) / 0.3)), run = (st + fr) / 8;
    wheels.E.rotation.z = (st + fr) * (TAU / 30);
    wheels.F.rotation.z = -run / 60 * TAU; wheels.T.rotation.z = run / 480 * TAU; wheels.C.rotation.z = minH.rotation.z;
    drum.rotation.z = cover.rotation.z = mainspring.rotation.z = run / 25200 * TAU; ratchet.rotation.z = 0;
    const osc = Math.sin(t * TAU * 4);
    balance.rotation.z = osc * 2.2; spring.rotation.z = osc * 1.1; spring.scale.setScalar(1 + osc * 0.04);
    fork.rotation.z = fdir + Math.tanh(osc * 4) * 0.12;
    driftDust(t, dt);
  }
  dust.position.copy(camera.position).setZ(camera.position.z - dh);
  dMat.opacity = 0.4 * ie;
  mood(s);
  const railOn = storyVis && s.cfg < 0.3 && s.u > 0.15 && s.u < 5.95;
  railEl.style.opacity = railOn ? '1' : '0';
  if (railOn) { const y = (s.u / 6 * 180).toFixed(1) + 'px'; railEl.lastChild.style.top = y; railEl.firstChild.style.height = y; }
  ticks(0.5 * (0.3 + 0.7 * Math.max(s.explode * 0.7, s.focus)));

  renderer.render(scene, camera);
  updateLabels({ camera, watch, s, focusPt, W, H });

  if (first) { first = false; onFirstFrame && onFirstFrame(); }
}
