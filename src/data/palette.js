// Every material choice of the brand in one place: configurator options,
// case metals and the dial designs used by the collections.

/** Dials offered in the configurator (sunburst style, drawn in textures.js). */
export const DIALS = {
  noir: { base: '#0a0a0a', hue: 30, sat: 4, l0: 4, l1: 13, ink: '#E5D7B9', side: 0x101010 },
  ivoire: { base: '#ddcfb0', hue: 40, sat: 34, l0: 66, l1: 18, ink: '#2b241b', side: 0xcfc1a1 },
  bronze: { base: '#30251C', hue: 28, sat: 30, l0: 11, l1: 20, ink: '#E5D7B9', side: 0x2a2018 },
  bleu: { base: '#141d33', hue: 222, sat: 40, l0: 14, l1: 28, ink: '#E5D7B9', side: 0x162036 },
  argent: { base: '#cbc9c3', hue: 40, sat: 8, l0: 66, l1: 24, ink: '#1d1f25', side: 0xb9b7b1 }
};

/** Configurator options: [colour, label, reference code]. */
export const METALS = { acier: [0xd9dce1, 'Acier', 'AC'], rose: [0xe2ae96, 'Or rose', 'OR'], champagne: [0xd9bd86, 'Or champagne', 'OC'], platine: [0xcdd0d4, 'Platine', 'PT'] };
export const DIALN = { noir: ['obsidienne', 'OB'], ivoire: ['ivoire', 'IV'], bronze: ['bronze', 'BZ'], bleu: ['bleu nuit', 'BN'], argent: ['argenté', 'AR'] };
export const HANDS = { or: [0xd9bd86, 'aiguilles or champagne', 'G'], rhodie: [0xe8eaee, 'aiguilles rhodiées', 'R'], bleui: [0x2444a8, 'aiguilles bleuies', 'B'] };
export const STRAPS = { noir: [0x141312, 'cuir noir', 'N'], tabac: [0x5a3920, 'cuir tabac', 'T'], bleu: [0x1a2440, 'cuir bleu nuit', 'B'], gris: [0x3a3937, 'cuir anthracite', 'A'] };

/** Case metals: colour, roughness and metalness for each finish. */
export const MT = {
  acier: { color: 0xd9dce1, rough: 0.3 }, rose: { color: 0xe2ae96, rough: 0.28 }, champagne: { color: 0xd9bd86, rough: 0.28 },
  platine: { color: 0xcdd0d4, rough: 0.26 }, gris: { color: 0xd6d4ce, rough: 0.27 }, titane: { color: 0x8e9298, rough: 0.42 },
  noir: { color: 0x2a2a2d, rough: 0.34 }, ceramique: { color: 0x151517, rough: 0.12, metal: 0.25 }
};

/** Dial designs of the collections (style picks the drawing routine in textures.js). */
export const DL = {
  skel: { base: '#0b0b0b', ink: '#E5D7B9', side: 0x101010, style: 'skeleton' },
  astroBlue: { base: '#0b1430', ink: '#E5D7B9', side: 0x0e1630, style: 'astro', sky: '#060a17', name: 'ASTRUM' },
  astroObs: { base: '#0b0b0d', ink: '#E5D7B9', side: 0x0f0f11, style: 'astro', sky: '#040405', name: 'ASTRUM', cal: true },
  chart: { base: '#0a1124', ink: '#E5D7B9', side: 0x0d1428, style: 'chart', name: 'CÉLESTE' },
  chronoAnth: { base: '#25272b', hue: 220, sat: 5, l0: 14, l1: 14, ink: '#E5D7B9', side: 0x1e2024, style: 'chrono', sub: '#16171a', name: 'VANTAGE' },
  chronoPanda: { base: '#e4dac4', hue: 40, sat: 25, l0: 74, l1: 12, ink: '#1b1b1b', side: 0xd8ccb2, style: 'chrono', sub: '#141414', subInk: '#E5D7B9', name: 'FLYBACK' },
  chronoBlack: { base: '#0b0b0b', hue: 30, sat: 4, l0: 5, l1: 10, ink: '#E5D7B9', side: 0x101010, style: 'chrono', sub: '#0b0b0b', subRing: '#C6A66B', name: 'VANTAGE' },
  enamelIvory: { base: '#ece3cf', ink: '#2a241c', side: 0xdcd2bb, style: 'enamel', name: 'HERITAGE' },
  guilloche: { base: '#cfcdc6', ink: '#1f2126', side: 0xbdbbb4, style: 'guilloche', name: 'HERITAGE' },
  enamelAube: { base: '#d9a88b', ink: '#2b1a12', side: 0xc99a7e, style: 'enamel', name: 'HERITAGE' }
};
