// Configurator: four option groups applied live to the 3D watch, remembered in
// this browser, with a reference code that can be copied.
import { METALS, DIALS, DIALN, HANDS, STRAPS } from '../data/palette.js';
import { applyLook, lookFromConfig } from '../scene/looks.js';
import { describeConfig, CONFIG_KEY } from '../data/describe.js';

export const cfg = { metal: 'acier', dial: 'noir', hands: 'or', strap: 'noir' };
try { const saved = JSON.parse(localStorage.getItem(CONFIG_KEY) || '{}'); for (const k in cfg) if (saved[k] && { metal: METALS, dial: DIALS, hands: HANDS, strap: STRAPS }[k][saved[k]]) cfg[k] = saved[k]; } catch (e) {}
export function initConfigurator() {
  function applyCfg() {
    applyLook(lookFromConfig(cfg));
    const d = describeConfig(cfg);
    document.getElementById('cfgName').textContent = d.name;
    document.getElementById('cfgRef').textContent = d.ref;
    for (const k in cfg) { const t = document.querySelector(`label[for="${k[0]}-${cfg[k]}"] .t`); if (t) document.getElementById(`cur-${k}`).textContent = '· ' + t.textContent; }
    try { localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg)); } catch (e) {}
  }
  for (const k in cfg) { const el = document.getElementById(`${k[0]}-${cfg[k]}`); if (el) el.checked = true; }
  document.querySelector('.cfg').addEventListener('change', e => { if (e.target.name in cfg) { cfg[e.target.name] = e.target.value; applyCfg(); } });
  document.getElementById('copyRef').addEventListener('click', async e => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(document.getElementById('cfgRef').textContent); b.textContent = 'Référence copiée'; }
    catch (err) { b.textContent = 'Copie impossible ici'; }
    setTimeout(() => { b.textContent = 'Copier la référence'; }, 1800);
  });
    applyCfg();
}
