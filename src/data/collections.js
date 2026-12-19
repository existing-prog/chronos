// The four collections and their twelve fictional references.
// Specifications stay consistent with the calibres shown on the site.
// `look` describes each model for the Blender pipeline (blender/), which renders public/img/.
import { MT, DL } from './palette.js';

const spec = (mv, type, pr, fr, cs, d, w, prod) => [['Mouvement', mv], ['Type', type], ['Réserve de marche', pr], ['Fréquence', fr], ['Boîtier', cs], ['Diamètre', d], ['Étanchéité', w], ['Production', prod]];
export const COLS = [
  { id: 'noctis', no: '01', name: 'NOCTIS', roman: 'I', motto: 'The mechanics of darkness.', bg: ['#1d1512', '#060505'],
    text: 'La collection emblématique de la manufacture. Montres squelettées, tourbillons, finitions noires et or rose.', pos: 'Haute complication',
    models: [
      { ref: 'N-01', name: 'NOCTIS I', tag: 'The beginning of an obsession.', fn: 'Heures, minutes, secondes. Cadran et platine ajourés : le rouage se lit à travers la montre.',
        look: { metal: MT.rose, dial: DL.skel, hands: 0xe2ae96, strap: 0x141312, skeleton: true },
        spec: spec('CH-1897 SQ', 'Remontage manuel, squeletté', '72 heures', '28 800 alternances/h', 'Or rose 18 carats', '41 mm', '50 mètres', '25 exemplaires') },
      { ref: 'N-02', name: 'NOCTIS Tourbillon', tag: 'Gravity, suspended.', fn: 'Heures, minutes. Tourbillon squeletté, cage en titane faisant un tour par minute.',
        look: { metal: MT.noir, dial: DL.skel, hands: 0xe2ae96, strap: 0x141312, skeleton: true, noSec: true },
        spec: spec('CH-1897 T', 'Remontage manuel, tourbillon', '80 heures', '21 600 alternances/h', 'Titane grade 5, DLC noir, détails or rose', '42 mm', '30 mètres', '12 exemplaires') },
      { ref: 'N-03', name: 'NOCTIS Obsidienne', tag: 'Darkness, perfected.', fn: 'Heures, minutes, secondes. Ponts noircis à la main, aiguilles or champagne.',
        look: { metal: MT.ceramique, dial: DL.skel, hands: 0xd9bd86, strap: 0x0f0f0f, skeleton: true },
        spec: spec('CH-1897 SQN', 'Remontage manuel, squeletté, ponts noircis', '72 heures', '28 800 alternances/h', 'Céramique noire', '41 mm', '50 mètres', '18 exemplaires') }
    ] },
  { id: 'astrum', no: '02', name: 'ASTRUM', roman: 'II', motto: 'Written in the stars.', bg: ['#111a2c', '#05070c'],
    text: "Une collection inspirée de l'astronomie. Phases de lune, indications célestes et cadrans profonds.", pos: 'Complications astronomiques',
    models: [
      { ref: 'A-01', name: 'ASTRUM Lune', tag: 'Written in the stars.', fn: 'Heures, minutes, secondes, phase de lune à 6 h sur cadran aventurine.',
        look: { metal: MT.gris, dial: DL.astroBlue, hands: 0xd9bd86, strap: 0x1a2440 },
        spec: spec('CH-2100 L', 'Automatique, phase de lune', '60 heures', '28 800 alternances/h', 'Or gris 18 carats', '40 mm', '30 mètres', '88 exemplaires') },
      { ref: 'A-02', name: 'ASTRUM Quantième annuel', tag: 'Every day has its sky.', fn: 'Heures, minutes, quantième annuel, phase de lune. Une seule correction par an, fin février.',
        look: { metal: MT.acier, dial: DL.astroObs, hands: 0xe8eaee, strap: 0x141312 },
        spec: spec('CH-2100 QA', 'Automatique, quantième annuel, phase de lune', '60 heures', '28 800 alternances/h', 'Acier', '40 mm', '50 mètres', '150 exemplaires') },
      { ref: 'A-03', name: 'ASTRUM Céleste', tag: 'A map of the night.', fn: "Heures, minutes, carte du ciel de l'hémisphère nord tournant en un jour sidéral.",
        look: { metal: MT.platine, dial: DL.chart, hands: 0xd9bd86, strap: 0x1a2440, noIdx: true },
        spec: spec('CH-2100 SC', 'Automatique, carte du ciel', '55 heures', '28 800 alternances/h', 'Platine 950', '42 mm', '30 mètres', '10 exemplaires') }
    ] },
  { id: 'vantage', no: '03', name: 'VANTAGE', roman: 'III', motto: 'Precision in motion.', bg: ['#202124', '#080809'],
    text: 'Une collection sportive élégante, avec chronographes, tachymètres et matériaux contemporains.', pos: 'Chronographes mécaniques',
    models: [
      { ref: 'V-01', name: 'VANTAGE Chronographe', tag: 'Precision in motion.', fn: 'Chronographe 30 minutes à roue à colonnes, petite seconde, poussoirs à 2 h et 4 h.',
        look: { metal: MT.titane, dial: DL.chronoAnth, hands: 0xe8eaee, strap: 0x2a2a2a, chrono: true, rubber: true },
        spec: spec('CH-3300', 'Automatique, chronographe à roue à colonnes', '55 heures', '36 000 alternances/h', 'Titane grade 5', '42 mm', '100 mètres', '300 pièces par an') },
      { ref: 'V-02', name: 'VANTAGE Flyback', tag: 'The second chance.', fn: "Chronographe flyback : une pression remet à zéro et relance la mesure, sans l'arrêter.",
        look: { metal: MT.acier, dial: DL.chronoPanda, hands: 0x1c1c1c, strap: 0x141312, chrono: true },
        spec: spec('CH-3300 F', 'Automatique, chronographe flyback', '55 heures', '36 000 alternances/h', 'Acier', '41 mm', '100 mètres', '200 exemplaires') },
      { ref: 'V-03', name: 'VANTAGE Céramique', tag: 'Lighter than time.', fn: 'Chronographe, échelle tachymétrique, boîte en céramique noire et aiguilles or champagne.',
        look: { metal: MT.ceramique, dial: DL.chronoBlack, hands: 0xd9bd86, strap: 0x111111, chrono: true, rubber: true },
        spec: spec('CH-3300 T', 'Automatique, chronographe tachymètre', '55 heures', '36 000 alternances/h', 'Céramique noire', '42 mm', '100 mètres', '99 exemplaires') }
    ] },
  { id: 'heritage', no: '04', name: 'HERITAGE', roman: 'IV', motto: 'Timeless by design.', bg: ['#2b2119', '#0b0907'],
    text: 'Une collection classique, inspirée des premières créations de la manufacture.', pos: 'Horlogerie traditionnelle',
    models: [
      { ref: 'H-01', name: 'HERITAGE 1897', tag: 'Timeless by design.', fn: 'Heures, minutes, petite seconde à 6 h. Cadran émail grand feu, chiffres arabes.',
        look: { metal: MT.champagne, dial: DL.enamelIvory, hands: 0x2b52d6, strap: 0x5a3920, noIdx: true, noSec: true },
        spec: spec('CH-1897 PS', 'Remontage manuel, petite seconde', '72 heures', '28 800 alternances/h', 'Or champagne 18 carats', '38 mm', '30 mètres', '50 exemplaires') },
      { ref: 'H-02', name: 'HERITAGE Guilloché', tag: 'Patience, engraved.', fn: 'Heures, minutes, secondes. Cadran guilloché à la main sur tour à tirer.',
        look: { metal: MT.acier, dial: DL.guilloche, hands: 0x2b52d6, strap: 0x141312 },
        spec: spec('CH-1897', 'Remontage manuel', '72 heures', '28 800 alternances/h', 'Acier', '39 mm', '30 mètres', '120 exemplaires') },
      { ref: 'H-03', name: 'HERITAGE Aube', tag: 'The color of first light.', fn: 'Heures, minutes, petite seconde à 6 h. Cadran émail couleur saumon.',
        look: { metal: MT.rose, dial: DL.enamelAube, hands: 0x2b52d6, strap: 0x5a3920, noIdx: true, noSec: true },
        spec: spec('CH-1897 PS', 'Remontage manuel, petite seconde', '72 heures', '28 800 alternances/h', 'Or rose 18 carats', '38 mm', '30 mètres', '60 exemplaires') }
    ] }
];
export const MODELS = {}; COLS.forEach(c => c.models.forEach(m => { m.col = c; MODELS[m.ref] = m; }));
