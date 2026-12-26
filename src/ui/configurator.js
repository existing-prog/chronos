// Configurator: four option groups, remembered in this browser and written in the
// address (?montre=rose-bleu-or-bleu) so that a link opens the same watch.
// Works without the 3D; the experience plugs in with onConfig() to dress the watch.
import { describeConfig, CONFIG_KEY, savedConfig, validConfig } from '../data/describe.js';
import { shareLink } from '../lib/share.js';

const KEYS = ['metal', 'dial', 'hands', 'strap'];
const fromLink = () => { const v = (new URLSearchParams(location.search).get('montre') || '').split('-'); return validConfig(Object.fromEntries(KEYS.map((k, i) => [k, v[i]]))); };

export const cfg = { ...(fromLink() || savedConfig() || { metal: 'acier', dial: 'noir', hands: 'or', strap: 'noir' }) };
const listeners = [];
/** Calls `fn(cfg)` now and at every change. */
export function onConfig(fn) { listeners.push(fn); fn(cfg); }

const link = () => { const u = new URL(location.href); u.search = '?montre=' + KEYS.map(k => cfg[k]).join('-'); u.hash = 'configurateur'; return u.href; };

export function initConfigurator() {
  const $ = id => document.getElementById(id);
  function show() {
    const d = describeConfig(cfg);
    $('cfgName').textContent = d.name; $('cfgRef').textContent = d.ref;
    for (const k of KEYS) $(`cur-${k}`).textContent = '· ' + document.querySelector(`label[for="${k[0]}-${cfg[k]}"] .t`).textContent;
    try { localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg)); } catch (e) {}
  }
  for (const k of KEYS) $(`${k[0]}-${cfg[k]}`).checked = true;
  document.querySelector('.cfg').addEventListener('change', e => {
    if (!(e.target.name in cfg)) return;
    cfg[e.target.name] = e.target.value; show(); listeners.forEach(fn => fn(cfg));
    if (location.search) history.replaceState(null, '', link());      // a shared address keeps matching the watch on screen
  });
  $('cfgShare').addEventListener('click', e => shareLink(e.currentTarget, link(), 'Ma CHRONOS : ' + $('cfgName').textContent, $('cfgSay')));
  show();
}
