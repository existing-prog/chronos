// The (imaginary) boutiques. Opening days use getDay() numbering: 0 = Sunday.
export const BOUTIQUES = [
  { id: 'geneve', city: 'Genève', area: 'Vieille-Ville', tz: 'Europe/Zurich', days: [2, 3, 4, 5, 6], open: [10, 0], close: [19, 0],
    note: 'La boutique historique. Toutes les collections, et les pièces uniques en préparation.' },
  { id: 'paris', city: 'Paris', area: '1er arrondissement', tz: 'Europe/Paris', days: [2, 3, 4, 5, 6], open: [10, 30], close: [19, 0],
    note: 'Un salon à l\'étage, au calme. Essais au poignet et configurations sur mesure.' },
  { id: 'londres', city: 'Londres', area: 'Mayfair', tz: 'Europe/London', days: [1, 2, 3, 4, 5, 6], open: [10, 0], close: [18, 0],
    note: 'Collections NOCTIS et VANTAGE au complet. Service après-vente pour le Royaume-Uni.' },
  { id: 'tokyo', city: 'Tokyo', area: 'Ginza', tz: 'Asia/Tokyo', days: [0, 1, 3, 4, 5, 6], open: [11, 0], close: [20, 0],
    note: 'La seule boutique ouverte le dimanche. Pièces ASTRUM réservées au Japon.' },
  { id: 'manufacture', city: 'La manufacture', area: 'Jura suisse', tz: 'Europe/Zurich', days: [4, 5], open: [9, 0], close: [17, 0],
    note: 'Visite de l\'atelier, deux personnes à la fois, sur rendez-vous uniquement.' }
];

const DAY = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const hm = ([h, m]) => (m ? `${h}\u00a0h\u00a0${String(m).padStart(2, "0")}` : `${h}\u00a0h`);

/** "Du mardi au samedi, 10 h – 19 h" from the opening days. */
export function hoursText(b) {
  const d = b.days, run = d.every((x, i) => i === 0 || x === d[i - 1] + 1);
  let days;
  if (d.length === 2) days = `Le ${DAY[d[0]]} et le ${DAY[d[1]]}`;
  else if (run) days = `Du ${DAY[d[0]]} au ${DAY[d[d.length - 1]]}`;
  else { const off = [0, 1, 2, 3, 4, 5, 6].filter(x => !d.includes(x)); days = `Tous les jours sauf le ${off.map(x => DAY[x]).join(' et le ')}`; }
  return `${days}, ${hm(b.open)}\u00a0– ${hm(b.close)}`;
}
export const dayName = i => DAY[i];
