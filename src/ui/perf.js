// Small read-out opened with ?perf in the address (?perf=max also locks the best quality).
export function showPerf(renderer, quality) {
  const el = document.createElement('output'); el.id = 'perf';
  el.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:20;padding:8px 11px;background:rgba(9,9,9,.9);border:1px solid rgba(198,166,107,.5);color:#E5D7B9;font:500 13px/1.5 var(--mono);white-space:pre;pointer-events:none';
  document.body.append(el);
  let n = 0, t0 = performance.now(), f0 = renderer.info.render.frame;
  const tick = () => {
    const now = performance.now();
    if (now - t0 >= 1000) {
      const f = renderer.info.render.frame - f0; f0 += f; n = Math.round(f * 1000 / (now - t0)); t0 = now;
      const r = renderer.info.render;
      el.textContent = `${n ? n + ' images/s' : '3D en pause'}\nqualité ${4 - quality.level}/4 · ×${renderer.getPixelRatio()}\n${(r.triangles / 1000).toFixed(0)} k triangles`;
    }
    requestAnimationFrame(tick);
  };
  tick();
}
