// Collections: cards rendered from data, a native scroller on mobile, and the
// technical sheet in a <dialog>. Pictures are Blender renders in public/img/.
import { COLS, MODELS } from '../data/collections.js';

export function initCollections() {
const phHTML = (cls, bg, extra = '') => `<figure class="ph ${cls}" style="--b0:${bg[0]};--b1:${bg[1]}"><svg aria-hidden="true"><use href="#mono"/></svg>${extra}</figure>`;
document.getElementById('colList').innerHTML = COLS.map(c => `
  <div class="col" id="col-${c.id}">
    <div class="col-top">
      <div class="col-head">
        <p class="k">${c.no} — Collection ${c.roman}</p>
        <h3>${c.name}</h3>
        <p class="motto">${c.motto}</p>
        <p>${c.text}</p>
        <p class="pos">${c.pos} · 3 références</p>
      </div>
      ${phHTML('macro', c.bg, `<img alt="${MODELS[c.macro].name}, détail macro" src="img/macro_${c.id}.webp" srcset="img/macro_${c.id}-s.webp 720w, img/macro_${c.id}.webp 1440w" sizes="(max-width: 820px) 92vw, 640px" width="1440" height="810" loading="lazy" decoding="async"><figcaption>${MODELS[c.macro].name} · détail</figcaption>`)}
    </div>
    <div class="cards">${c.models.map(m => `
      <button class="card" type="button" data-ref="${m.ref}" aria-label="Fiche technique ${m.name}">
        ${phHTML('', c.bg, `<img alt="${m.name}, réf. ${m.ref}" src="img/${m.ref}.webp" srcset="img/${m.ref}-s.webp 520w, img/${m.ref}.webp 1040w" sizes="(max-width: 820px) 80vw, 410px" width="1040" height="1300" loading="lazy" decoding="async">`)}
        <span class="cap"><span class="k">${c.name} · Réf. ${m.ref}</span><b>${m.name}</b><i>${m.tag}</i><u>Fiche technique</u></span>
      </button>`).join('')}
    </div>
    <div class="cnav"><button class="btn" type="button" data-dir="-1" aria-label="Modèle précédent">←</button><button class="btn" type="button" data-dir="1" aria-label="Modèle suivant">→</button></div>
  </div>`).join('');
document.querySelectorAll('.ph img').forEach(img => {
  const show = () => img.classList.add('in');
  if (img.complete && img.naturalWidth) show(); else img.addEventListener('load', show, { once: true });
});
document.querySelectorAll('.cnav').forEach(n => n.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const row = n.previousElementSibling; row.scrollBy({ left: +b.dataset.dir * row.querySelector('.card').offsetWidth, behavior: 'smooth' });
}));
document.querySelectorAll('.cards').forEach(row => row.addEventListener('keydown', e => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  row.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * row.querySelector('.card').offsetWidth, behavior: 'smooth' });
}));
// detail sheet
const mdl = document.getElementById('mdl');
document.getElementById('colList').addEventListener('click', e => {
  const card = e.target.closest('.card'); if (!card) return;
  const m = MODELS[card.dataset.ref], c = m.col;
  document.getElementById('mdlK').textContent = `${c.name} Collection · Réf. ${m.ref}`;
  document.getElementById('mdlName').textContent = m.name;
  document.getElementById('mdlTag').textContent = m.tag;
  document.getElementById('mdlFn').textContent = m.fn;
  const dl = document.getElementById('mdlSpec'); dl.textContent = '';
  for (const [k, v] of m.spec) { const d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = k; dd.textContent = v; d.append(dt, dd); dl.append(d); }
  const ph = document.getElementById('mdlPh'); ph.style.setProperty('--b0', c.bg[0]); ph.style.setProperty('--b1', c.bg[1]);
  const img = document.getElementById('mdlImg'); img.classList.remove('in'); img.alt = m.name;
  img.src = `img/${m.ref}.webp`; img.decode().then(() => img.classList.add('in')).catch(() => img.classList.add('in'));
  document.documentElement.classList.remove('cc');
  try { mdl.showModal(); } catch (err) { mdl.setAttribute('open', ''); }
});
document.getElementById('mdlX').addEventListener('click', () => mdl.close());
mdl.addEventListener('close', () => { if (document.getElementById('cur').style.display === 'block') document.documentElement.classList.add('cc'); });
mdl.addEventListener('click', e => { if (e.target === mdl) mdl.close(); });
}
