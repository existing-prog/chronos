// Collection pages and the overview on the home page, written as plain HTML at
// build time (see vite.config.js): readable without JavaScript and by search engines.
import { COLS } from '../data/collections.js';

const SITE = 'https://existing-prog.github.io/chronos/';
const esc = t => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const slug = ref => ref.toLowerCase();
const mono = '<svg aria-hidden="true"><use href="#mono"/></svg>';
const vars = c => `--b0:${c.bg[0]};--b1:${c.bg[1]}`;
const img = (name, small, full, w, h, sizes, alt, eager) =>
  `<img src="img/${name}.webp" srcset="img/${name}-s.webp ${small}w, img/${name}.webp ${full}w" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
const packshot = (m, sizes, alt) => img(m.ref, 520, 1040, 1040, 1300, sizes, alt);

/** The four collections side by side on the home page; each one opens its own page. */
export const overview = () => `<ul class="fam">${COLS.map(c => {
  const m = c.models.find(x => x.ref === c.cover);
  return `
    <li class="fam-it" id="col-${c.id}"><a href="${c.id}.html" style="${vars(c)}">
      <span class="ph">${mono}${packshot(m, '(max-width: 900px) 92vw, 520px', '')}</span>
      <span class="fam-tx"><span class="k">${c.pos}</span><b>${c.name}</b><i>${c.motto}</i><u>Voir les 3 modèles</u></span>
    </a></li>`;
}).join('')}
  </ul>`;

const model = (c, m) => `
  <article class="mo" id="${slug(m.ref)}" aria-labelledby="t-${slug(m.ref)}" style="${vars(c)}"><div class="wrap">
    <figure class="ph">${mono}${packshot(m, '(max-width: 900px) 92vw, 600px', `${m.name}, référence ${m.ref} : ${m.spec[4][1].toLowerCase()}, ${m.spec[5][1]}`)}</figure>
    <div class="mo-tx">
      <p class="k">Réf. ${m.ref}</p>
      <h2 id="t-${slug(m.ref)}">${m.name}</h2>
      <p class="motto">${m.tag}</p>
      <p>${m.fn}</p>
      <dl class="spec">${m.spec.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <div class="mo-act"><a class="btn gold" href="boutiques.html?modele=${m.ref}#rdv">La voir en boutique</a><button class="btn" type="button" data-share="${slug(m.ref)}" data-name="${esc(m.name)}">Copier le lien</button></div>
    </div>
  </div></article>`;

/** A complete page for one collection. */
export function collectionPage(id) {
  const i = COLS.findIndex(c => c.id === id), c = COLS[i], prev = COLS[(i + 3) % 4], next = COLS[(i + 1) % 4], url = `${SITE}${id}.html`;
  const title = `${c.name} — Collection CHRONOS`, desc = `${c.text} ${c.models.map(m => m.name).join(', ')}. Manufacture fictive, prototype de site vitrine.`;
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#090909">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="CHRONOS">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${esc(c.text)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}og-${id}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(c.macroAlt)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<!-- @noscript -->
</head>
<body data-page="collections">
<!-- @sprite -->
<!-- @chrome -->
<!-- @header -->
<main id="contenu" tabindex="-1">
  <section class="co-hero" style="${vars(c)}">
    <figure class="ph">${img(`macro_${id}`, 720, 1440, 1440, 810, '(max-width: 900px) 100vw, 1200px', c.macroAlt, true)}</figure>
    <div class="wrap">
      <p class="k"><a href="./#collections">Les collections</a> <em>·</em> ${c.no} / 04</p>
      <h1>${c.name}</h1>
      <p class="motto">${c.motto}</p>
      <p class="lead">${c.text}</p>
    </div>
  </section>
  <nav class="co-nav" aria-label="Modèles de la collection ${c.name}"><div class="wrap">${c.models.map(m => `<a href="#${slug(m.ref)}">${m.name.replace(c.name + ' ', '')}<span>${m.ref}</span></a>`).join('')}</div></nav>
${c.models.map(m => model(c, m)).join('\n')}
  <section class="co-more"><div class="wrap">
    <p class="k">${c.more.k}</p>
    <p class="co-say">${c.more.t}</p>
    <a class="btn" href="${c.more.href}">${c.more.cta}</a>
    <small class="note">Modèles et caractéristiques fictifs, cohérents avec le calibre représenté.</small>
  </div></section>
  <nav class="co-next" aria-label="Autres collections">
    <a href="${prev.id}.html" style="${vars(prev)}"><span class="ph">${img(`macro_${prev.id}`, 720, 1440, 1440, 810, '(max-width: 900px) 100vw, 50vw', '')}</span><span class="tx"><span class="k">Collection précédente</span><b>${prev.name}</b></span></a>
    <a href="${next.id}.html" style="${vars(next)}"><span class="ph">${img(`macro_${next.id}`, 720, 1440, 1440, 810, '(max-width: 900px) 100vw, 50vw', '')}</span><span class="tx"><span class="k">Collection suivante</span><b>${next.name}</b></span></a>
  </nav>
</main>
<!-- @footer -->
<script type="module" src="/src/pages/collection.js"></script>
</body>
</html>
`;
}
