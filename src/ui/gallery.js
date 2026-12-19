// Macro gallery: a horizontal strip that scrolls by touch, trackpad, keyboard
// (focus the strip, then arrow keys) or the buttons; each picture opens larger
// in a <dialog>, where the arrow keys move between pictures.
export function initGallery() {
  const strip = document.getElementById('galStrip');
  if (!strip) return;
  const items = [...strip.children], n = items.length;
  const count = document.getElementById('galCount');
  const pad = i => String(i + 1).padStart(2, '0');
  let cur = 0;

  // which picture is in front: the one whose left edge is closest to the strip's
  const current = () => {
    const x = strip.getBoundingClientRect().left + parseFloat(getComputedStyle(strip).scrollPaddingLeft || 0);
    let best = 0, d = Infinity;
    items.forEach((it, i) => { const dd = Math.abs(it.getBoundingClientRect().left - x); if (dd < d) { d = dd; best = i; } });
    return best;
  };
  const go = i => { i = Math.max(0, Math.min(n - 1, i)); items[i].scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest', inline: 'start' }); };
  let raf = 0;
  strip.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { cur = current(); count.textContent = `${pad(cur)} / ${pad(n - 1)}`; }); }, { passive: true });
  document.getElementById('galPrev').addEventListener('click', () => go(current() - 1));
  document.getElementById('galNext').addEventListener('click', () => go(current() + 1));
  strip.addEventListener('keydown', e => {
    if (e.target !== strip) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(current() + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(current() - 1); }
  });

  // the larger view
  const box = document.getElementById('galBox'), img = document.getElementById('galImg');
  let open = 0, opener = null;
  const show = i => {
    open = (i + n) % n;
    const src = items[open].querySelector('img'), cap = items[open].querySelector('figcaption');
    img.src = src.currentSrc || src.src; img.alt = src.alt;
    document.getElementById('galK').textContent = cap.querySelector('.k').textContent;
    document.getElementById('galCap').textContent = cap.querySelector('span').textContent;
    box.setAttribute('aria-label', 'Gros plan agrandi : ' + cap.querySelector('.k').textContent.split(' — ')[1]);
  };
  strip.addEventListener('click', e => {
    const b = e.target.closest('.gal-zoom'); if (!b) return;
    opener = b; show(+b.dataset.i);
    document.documentElement.classList.remove('cc');
    try { box.showModal(); } catch (err) { box.setAttribute('open', ''); }
  });
  document.getElementById('gbPrev').addEventListener('click', () => show(open - 1));
  document.getElementById('gbNext').addEventListener('click', () => show(open + 1));
  document.getElementById('gbX').addEventListener('click', () => box.close());
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); show(open + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(open - 1); }
  });
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('close', () => {
    if (document.getElementById('cur').style.display === 'block') document.documentElement.classList.add('cc');
    go(open); opener && items[open].querySelector('.gal-zoom').focus({ preventScroll: true });
  });
}
