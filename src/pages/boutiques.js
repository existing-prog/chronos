// Boutiques: live local time in each city (a small dial per boutique, with
// open / closed from its hours) and an appointment form with accessible
// validation. The form never sends anything: this is a prototype.
import '../styles/boutiques.css';
import { startPage } from '../page.js';
import { BOUTIQUES, hoursText, dayName } from '../data/boutiques.js';
import { COLS, MODELS } from '../data/collections.js';
import { savedConfig, describeConfig } from '../data/describe.js';

startPage();

/* ---------- boutiques and their local time ---------- */
const list = document.getElementById('bqList');
const NS = 'http://www.w3.org/2000/svg';
const ticks = Array.from({ length: 60 }, (_, i) => {
  const a = i / 60 * Math.PI * 2, r0 = i % 5 ? 40 : 35;
  return `M${(50 + Math.sin(a) * r0).toFixed(2)} ${(50 - Math.cos(a) * r0).toFixed(2)}L${(50 + Math.sin(a) * 44).toFixed(2)} ${(50 - Math.cos(a) * 44).toFixed(2)}`;
}).join('');
list.innerHTML = BOUTIQUES.map(b => `
  <li class="bq-it"><article aria-labelledby="bq-${b.id}">
    <div class="bq-clock" role="img" data-id="${b.id}">
      <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" class="rim"/><path d="${ticks}" class="tk"/>
        <line x1="50" y1="54" x2="50" y2="28" class="hh"/><line x1="50" y1="56" x2="50" y2="15" class="mh"/><line x1="50" y1="60" x2="50" y2="10" class="sh"/><circle cx="50" cy="50" r="2" class="pin"/></svg>
    </div>
    <div class="bq-tx">
      <p class="k">${b.area}</p>
      <h3 id="bq-${b.id}">${b.city}</h3>
      <p class="bq-now"><span class="st"></span><span class="lt"></span></p>
      <p class="bq-h">${hoursText(b)}</p>
      <p class="bq-n">${b.note}</p>
      <a class="btn" href="#rdv" data-bq="${b.id}">Rendez-vous ${b.id === 'manufacture' ? 'à la manufacture' : 'à ' + b.city}</a>
    </div>
  </article></li>`).join('');

const WD = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
const fmt = Object.fromEntries(BOUTIQUES.map(b => [b.id, new Intl.DateTimeFormat('en-US', { timeZone: b.tz, weekday: 'short', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' })]));
function localTime(b) {
  const p = Object.fromEntries(fmt[b.id].formatToParts(new Date()).map(x => [x.type, x.value]));
  return { d: WD[p.weekday], h: +p.hour % 24, m: +p.minute, s: +p.second };
}
let lastMinute = -1;
function tick() {
  const minuteChanged = new Date().getMinutes() !== lastMinute; lastMinute = new Date().getMinutes();
  for (const b of BOUTIQUES) {
    const t = localTime(b), card = list.querySelector(`[data-id="${b.id}"]`), svg = card.firstElementChild;
    svg.querySelector('.hh').setAttribute('transform', `rotate(${(t.h % 12 + t.m / 60) * 30} 50 50)`);
    svg.querySelector('.mh').setAttribute('transform', `rotate(${(t.m + t.s / 60) * 6} 50 50)`);
    svg.querySelector('.sh').setAttribute('transform', `rotate(${t.s * 6} 50 50)`);
    if (!minuteChanged) continue;
    const mins = t.h * 60 + t.m, open = b.days.includes(t.d) && mins >= b.open[0] * 60 + b.open[1] && mins < b.close[0] * 60 + b.close[1];
    const hhmm = `${t.h} h ${String(t.m).padStart(2, '0')}`;
    card.setAttribute('aria-label', `Heure locale, ${b.city} : ${hhmm}`);
    const tx = card.nextElementSibling;
    const st = tx.querySelector('.st'); st.textContent = open ? 'Ouvert' : 'Fermé'; st.classList.toggle('open', open);
    tx.querySelector('.lt').textContent = `${hhmm}, heure locale`;
  }
}
tick(); setInterval(tick, 1000);

/* ---------- appointment form ---------- */
const form = document.getElementById('rdvForm'), done = document.getElementById('rdvDone');
const sel = form.elements.boutique, date = form.elements.date;
for (const b of BOUTIQUES) sel.add(new Option(b.id === 'manufacture' ? 'La manufacture — Jura suisse' : `${b.city} — ${b.area}`, b.id));

list.addEventListener('click', e => { const a = e.target.closest('[data-bq]'); if (a) { sel.value = a.dataset.bq; if (tried) check(); } });

// the twelve models; a collection page sends the visitor here with one already chosen
const mod = form.elements.modele, asked = new URLSearchParams(location.search).get('modele');
for (const c of COLS) { const g = document.createElement('optgroup'); g.label = c.name; for (const m of c.models) g.append(new Option(m.name, m.ref)); mod.append(g); }
if (asked && Object.hasOwn(MODELS, asked)) { mod.value = asked; form.elements.motif.value = 'Découvrir une collection'; }

// the configuration saved on the home page can be attached
const conf = savedConfig();
if (conf) {
  const d = describeConfig(conf);
  document.getElementById('cfgAttName').textContent = d.name; document.getElementById('cfgAttRef').textContent = d.ref;
  document.getElementById('cfgAtt').hidden = false;
}

// dates: from tomorrow to three months ahead, in the visitor's own calendar
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = new Date(); today.setHours(0, 0, 0, 0);
const dMin = new Date(today); dMin.setDate(dMin.getDate() + 1);
const dMax = new Date(today); dMax.setMonth(dMax.getMonth() + 3);
date.min = iso(dMin); date.max = iso(dMax);
const longDate = d => d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const parseDate = v => { const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d); };
document.getElementById('h-date').textContent = `Entre le ${longDate(dMin)} et le ${longDate(dMax)}.`;

const RULES = {
  boutique: () => sel.value ? '' : 'Choisissez une boutique.',
  motif: () => form.elements.motif.value ? '' : 'Choisissez le motif de votre visite.',
  date: () => {
    if (!date.value) return 'Indiquez une date.';
    const d = parseDate(date.value);
    if (isNaN(d) || d < dMin || d > dMax) return `Choisissez une date entre le ${longDate(dMin)} et le ${longDate(dMax)}.`;
    const b = BOUTIQUES.find(x => x.id === sel.value);
    if (b && !b.days.includes(d.getDay())) return `${b.id === 'manufacture' ? 'La manufacture' : 'La boutique de ' + b.city} est fermée le ${dayName(d.getDay())}. ${hoursText(b)}.`;
    return '';
  },
  creneau: () => form.elements.creneau.value ? '' : 'Choisissez un moment de la journée.',
  prenom: () => form.elements.prenom.value.trim() ? '' : 'Indiquez votre prénom.',
  nom: () => form.elements.nom.value.trim() ? '' : 'Indiquez votre nom.',
  email: () => {
    const v = form.elements.email.value.trim();
    if (!v) return 'Indiquez votre adresse e-mail.';
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Cette adresse semble incomplète. Exemple : prenom.nom@exemple.fr';
  },
  tel: () => { const v = form.elements.tel.value.trim(); return !v || /^\+?[\d\s().-]{6,20}$/.test(v) ? '' : 'Ce numéro ne semble pas valide. Chiffres, espaces et + uniquement.'; },
  consent: () => form.elements.consent.checked ? '' : 'Cochez cette case pour que nous puissions organiser le rendez-vous.'
};
const ERR = { boutique: 'e-bq', motif: 'e-motif', date: 'e-date', creneau: 'e-creneau', prenom: 'e-prenom', nom: 'e-nom', email: 'e-email', tel: 'e-tel', consent: 'e-ok' };
const fieldsOf = name => { const el = form.elements[name]; return el instanceof RadioNodeList ? [...el] : [el]; };

let tried = false;
function check() {
  const bad = [];
  for (const name in RULES) {
    const msg = RULES[name]();
    document.getElementById(ERR[name]).textContent = msg;
    for (const el of fieldsOf(name)) msg ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid');
    if (msg) bad.push([name, msg]);
  }
  return bad;
}
form.addEventListener('input', () => { if (tried) check(); });
form.addEventListener('change', () => { if (tried) check(); });

const sum = document.getElementById('errSum');
form.addEventListener('submit', e => {
  e.preventDefault(); tried = true;
  const bad = check();
  if (bad.length) {
    sum.querySelector('ul').innerHTML = '';
    for (const [name, msg] of bad) {
      const li = document.createElement('li'), a = document.createElement('a');
      a.href = '#' + fieldsOf(name)[0].id; a.textContent = msg;
      a.addEventListener('click', ev => { ev.preventDefault(); fieldsOf(name)[0].focus(); });
      li.append(a); sum.querySelector('ul').append(li);
    }
    sum.hidden = false; sum.focus();
    return;
  }
  sum.hidden = true;
  const f = form.elements, b = BOUTIQUES.find(x => x.id === sel.value);
  document.getElementById('dName').textContent = f.prenom.value.trim();
  document.getElementById('dMail').textContent = f.email.value.trim();
  const rows = [['Boutique', b.id === 'manufacture' ? 'La manufacture, Jura suisse' : `${b.city}, ${b.area}`], ['Motif', f.motif.value],
    ['Date', `${longDate(parseDate(f.date.value))}, ${f.creneau.value.toLowerCase()}`]];
  if (mod.value) rows.push(['Modèle', MODELS[mod.value].name]);
  if (conf && f.config && f.config.checked) rows.push(['Configuration', describeConfig(conf).name]);
  if (f.tel.value.trim()) rows.push(['Téléphone', f.tel.value.trim()]);
  const dl = document.getElementById('dSpec'); dl.textContent = '';
  for (const [k, v] of rows) { const d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = k; dd.textContent = v; d.append(dt, dd); dl.append(d); }
  form.hidden = true; done.hidden = false; done.focus();
});
document.getElementById('rdvAgain').addEventListener('click', () => {
  form.reset(); tried = false; for (const id of Object.values(ERR)) document.getElementById(id).textContent = '';
  for (const el of form.querySelectorAll('[aria-invalid]')) el.removeAttribute('aria-invalid');
  done.hidden = true; form.hidden = false; sel.focus();
});
