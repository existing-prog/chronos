// The mechanical tick, synthesised with Web Audio: a short noise burst through a
// band-pass filter, eight times a second, alternating tick and tock.
let actx = null, master = null, tickBuf = null, nextTick = 0, tickN = 0, soundOn = false;
const sndBtn = document.getElementById('snd');
sndBtn.addEventListener('click', () => {
  if (!actx) {
    try {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      master = actx.createGain(); master.gain.value = 0; master.connect(actx.destination);
      tickBuf = actx.createBuffer(1, Math.floor(actx.sampleRate * 0.03), actx.sampleRate);
      const d = tickBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (actx.sampleRate * 0.0035));
    } catch (e) { sndBtn.lastChild.textContent = 'Son indisponible'; return; }
  }
  soundOn = !soundOn;
  if (soundOn) { actx.resume(); nextTick = actx.currentTime + 0.05; }
  sndBtn.classList.toggle('on', soundOn); sndBtn.setAttribute('aria-pressed', String(soundOn));
});
export function ticks(vol) {
  if (!actx) return;
  master.gain.setTargetAtTime(soundOn ? vol : 0, actx.currentTime, 0.12);
  if (!soundOn) return;
  if (nextTick < actx.currentTime) nextTick = actx.currentTime + 0.02;
  while (nextTick < actx.currentTime + 0.15) {
    const src = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
    src.buffer = tickBuf; f.type = 'bandpass'; f.frequency.value = tickN & 1 ? 2600 : 3500; f.Q.value = 5; g.gain.value = tickN & 1 ? 0.6 : 1;
    src.connect(f).connect(g).connect(master); src.start(nextTick); nextTick += 0.125; tickN++;
  }
}
