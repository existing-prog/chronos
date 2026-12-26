// A configuration in words and as a reference code. Shared by the configurator
// (home page) and the appointment form (boutiques), which reads the saved one.
import { METALS, DIALS, DIALN, HANDS, STRAPS } from './palette.js';

export const CONFIG_KEY = 'chronos-config';
const SETS = { metal: METALS, dial: DIALS, hands: HANDS, strap: STRAPS };

export function describeConfig(c) {
  const m = METALS[c.metal];
  return {
    name: `${m[1]}, cadran ${DIALN[c.dial][0]}, ${HANDS[c.hands][1]}, ${STRAPS[c.strap][1]}`,
    ref: `CH-1897 · ${m[2]}-${DIALN[c.dial][1]} · ${HANDS[c.hands][2]}${STRAPS[c.strap][2]}`
  };
}

/** The configuration saved in this browser, or null when there is none (or it is not valid). */
export function savedConfig() {
  try { return validConfig(JSON.parse(localStorage.getItem(CONFIG_KEY) || 'null')); } catch (e) { return null; }
}
/** The same configuration when every option exists, or null. */
export const validConfig = c => c && Object.keys(SETS).every(k => Object.hasOwn(SETS[k], c[k])) ? c : null;
