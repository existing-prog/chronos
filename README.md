# CHRONOS — L'art du temps

Site vitrine d'une manufacture horlogère suisse **fictive**. Une montre en 3D se démonte pièce par pièce au défilement, montre son mouvement en marche, puis se réassemble. Le site présente aussi quatre collections (douze références), des complications animées, un configurateur, des planches de savoir-faire et une galerie macro. Deux autres pages : l'histoire de la maison (frise de 1897 à aujourd'hui) et les boutiques avec prise de rendez-vous.

Projet personnel de conception et de développement : identité, direction artistique, 3D temps réel, rendus photoréalistes et intégration.

> CHRONOS est une marque imaginaire. Les modèles, calibres et caractéristiques sont inventés, mais cohérents entre eux.

## Ce qu'il y a à voir

- **Vue éclatée au scroll** : 28 composants modélisés en code (Three.js), chacun sur son propre niveau. Six chapitres pilotés par GSAP ScrollTrigger, avec un zoom caméra sur le rouage puis sur le balancier, des légendes techniques qui apparaissent au fil du texte, et le remontage quand on revient en arrière.
- **Un mouvement qui tourne vraiment** : balancier à 4 Hz, ancre, roue d'échappement qui avance d'une demi-dent par battement. Les aiguilles donnent l'heure réelle.
- **Matières peintes en code** : cadrans soleillés, émail, guilloché, aventurine, carte du ciel, perlage, Côtes de Genève, gravure du fond, cuir. Tout est dessiné sur canvas, aucun fichier image dans la 3D.
- **Collections** : une page par collection (`noctis.html`, `astrum.html`, `vantage.html`, `heritage.html`), une adresse par modèle (`vantage.html#v-02`), écrites en HTML à la compilation à partir des données : lisibles sans JavaScript.
- **Configurateur** : boîtier, cadran, aiguilles, bracelet, appliqués en direct sur la montre 3D. Zoom, rotation, référence générée, et un lien qui rouvre la même montre (`?montre=rose-bleu-or-bleu`).
- **Complications** : phase de lune (partant de la vraie lune du jour), quantième, réserve de marche, tourbillon, en SVG animé.
- **Rendus photoréalistes** : les 12 modèles, 4 macros, 6 gros plans et 4 planches sont rendus dans **Blender (Cycles)** à partir de la *même* montre, exportée du site en GLB.
- **Galerie macro** : six gros plans rendus dans Blender (mouvement, balancier, rochet, cadran, couronne, fond saphir), bande défilante au doigt, au clavier ou aux flèches, visionneuse en grand.
- **Histoire** (`histoire.html`) : frise de dix dates qui défile à l'horizontale pendant le scroll sur ordinateur, avec une échelle graduée de 1897 à aujourd'hui dont l'aiguille suit l'année affichée. Simple liste sur téléphone ou avec « réduire les animations ».
- **Boutiques** (`boutiques.html`) : heure locale en direct dans chaque ville sur un petit cadran, ouvert ou fermé selon les horaires, et formulaire de rendez-vous : validation accessible (messages reliés aux champs, récapitulatif des erreurs), jours de fermeture vérifiés, configuration du configurateur jointe à la demande. Le formulaire n'envoie rien.
- **Ambiance** : son de tic-tac synthétisé en Web Audio, lumière qui change selon le chapitre, grain, poussières, curseur dessiné en CSS sur ordinateur (rendu par le système, donc sans retard).

## Stack

- [Three.js](https://threejs.org) 0.170, sans framework : la scène, la géométrie, les matériaux et la boucle de rendu sont écrits à la main.
- [GSAP](https://gsap.com) 3.12 et ScrollTrigger pour la chorégraphie.
- [Vite](https://vite.dev) pour le développement et la compilation. La 3D est chargée dans son propre fichier, après le premier affichage.
- Blender 5 (module Python `bpy`) et Cycles pour les rendus.
- Typographies : Cormorant Garamond (titres), Manrope (interface), IBM Plex Mono (technique), hébergées avec le site (Fontsource, sous-ensemble latin) : aucune requête vers Google.

## Qualité

- **Sans WebGL** : le site le détecte avant de télécharger la 3D (540 ko) et affiche à la place une image fixe de la montre (`public/img/poster-*.webp`, capturée depuis la scène). Le reste de la page fonctionne de la même façon.
- **Images** : WebP avec dimensions déclarées et chargement différé, en deux tailles (`srcset`) : le téléphone reçoit la petite, les écrans haute densité la grande.
- **Accessibilité** : lien d'évitement, contour de focus partout, ordre de tabulation vérifié, contrastes AA (le gris anthracite des petits textes est éclairci à `#86827A`, la teinte de marque `#77736B` reste pour les filets), légendes 3D masquées aux lecteurs d'écran car le texte du récit porte la même information, animations coupées avec « réduire les animations ».
- **Référencement et partage** : description, URL canonique, Open Graph et Twitter avec une image 1200 × 630 (`public/og.jpg`), sitemap, icônes.
- **Défilement sur téléphone** : la hauteur d'écran est figée (`--vh`), donc l'ouverture et la fermeture des barres du navigateur ne changent ni la taille des sections ni la position (`src/lib/scroll.js`).
- **Qualité adaptée** : la page mesure ses propres images par seconde et allège la 3D par paliers (résolution, ombres, décor) jusqu'à être fluide. Ajouter `?perf` à l'adresse affiche les mesures, `?perf=max` bloque la qualité maximale.
- **Perte de la carte graphique** : une image fixe prend le relais, puis la 3D reprend quand le système la rend.
- **Mobile** : dans le configurateur, la caméra place la montre dans l'espace laissé libre au-dessus du panneau, quelle que soit la hauteur de l'écran.

## Lancer le projet

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # version de production dans dist/
npm run preview   # sert dist/ en local
```

## Mettre en ligne

**GitHub Pages (déjà configuré)** : chaque push sur `main` compile et publie le site (`.github/workflows/deploy.yml`). À activer une fois dans *Settings → Pages → Source : GitHub Actions*.

Sinon, le dossier `dist/` est statique et se dépose tel quel :

- **Netlify** : glisser le dossier `dist/` sur https://app.netlify.com/drop
- **Vercel** : `npx vercel` à la racine. Préréglage Vite détecté automatiquement, sortie `dist`.

## Organisation du code

```
index.html                 accueil : la montre 3D et toutes ses sections
noctis.html, astrum.html…  une page par collection (gabarit dans src/templates/)
histoire.html              page Histoire
boutiques.html             page Boutiques et rendez-vous
partials/                  en-tête, pied de page, monogramme, communs aux trois pages
                           (insérés à la compilation par un petit plugin Vite)
src/
  main.js                  point d'entrée de l'accueil : interface, puis import différé de la 3D
  page.js                  point d'entrée commun des pages intérieures
  pages/collection.js      index collant, lien de chaque modèle
  templates/collections.js gabarit HTML des collections, utilisé à la compilation
  pages/histoire.js        frise horizontale
  pages/boutiques.js       heures locales et formulaire de rendez-vous
  experience.js            assemble la scène, le scroll, les légendes, le configurateur
  lib/scroll.js            réglage commun de ScrollTrigger
  lib/share.js             partage ou copie d'un lien
  lib/math.js              utilitaires (smoothstep, interpolations, préférences système)
  data/palette.js          options du configurateur, métaux, cadrans des collections
  data/collections.js      les 4 collections et 12 références (fiches techniques)
  data/boutiques.js        boutiques, fuseaux horaires, horaires
  data/describe.js         configuration en mots et en référence (accueil et rendez-vous)
  scene/stage.js           renderer, environnement studio, lumières, caméra
  scene/textures.js        cadrans et matières dessinés sur canvas, monogramme
  scene/materials.js       matériaux PBR
  scene/geometry.js        tours (lathe), roues dentées, contours des ponts
  scene/watch.js           la montre pièce par pièce, et la séquence d'éclatement
  scene/strap.js           bracelet, coutures et cornes
  scene/variants.js        boîtiers des quatre collections (export Blender seulement)
  scene/looks.js           habille la même montre en n'importe quel modèle
  scene/dust.js            poussières dans la lumière
  story/timeline.js        chorégraphie du scroll (état partagé `s`)
  story/loop.js            boucle de rendu : cadrage, pose, mouvement, ambiance
  story/layout.js          viewport et axes de la vue éclatée
  story/mood.js            lumière par chapitre
  ui/labels.js             légendes techniques
  ui/configurator.js       configurateur
  ui/complications.js      les quatre complications en SVG
  ui/chrome.js             en-tête, menu mobile, grain
  ui/gallery.js            galerie macro et visionneuse
  ui/reveals.js            apparitions du texte, entrée du héros
  audio/tick.js            tic-tac synthétisé
  styles/                  feuilles de style par section
public/img/                rendus Blender (WebP)
blender/                   chaîne de rendu (voir ci-dessous)
tools/export_watch.py      exporte la montre du site vers Blender
```

## Chaîne de rendu Blender

Les visuels des collections et les planches ne sont pas des photos. C'est la montre du site, rendue en photoréaliste.

1. **Export** : lancer `npm run dev`, puis `python3 tools/export_watch.py`.
   Le script écrit dans `blender/assets/` une montre par référence (GLB), les cadrans en 3072 px tels que le site les dessine, et les textures (cuir, lunette tachymétrique, gravures). Ces fichiers lourds se régénèrent, ils ne sont pas dans le dépôt.
   Il faut `pip install playwright pillow` puis `playwright install chromium`.
   Les quatre familles de boîtiers (NOCTIS facetté, ASTRUM fin, VANTAGE tachymètre, HERITAGE classique) sont dans `src/scene/variants.js`, qui ne sert qu'à l'export et n'est pas envoyé aux visiteurs.
2. **Rendu** avec Blender en module Python (`pip install bpy`) :
   ```bash
   python3 blender/make_relief.py                            # relief du guillochage
   python3 blender/render_watch.py blender/jobs.json         # 12 modèles, 4 macros, 6 gros plans
   python3 blender/stills.py etabli blender/renders/pl_etabli.png 1500 1000 128
   python3 blender/stills.py marbre blender/renders/pl_marbre.png 1000 1250 128
   python3 blender/stills.py outils blender/renders/pl_outils.png 1500 1000 128
   python3 blender/make_tex.py && python3 blender/ecrin.py -- blender/renders/pl_ecrin.png 1000 1250
   python3 blender/composite.py                              # fonds, cadrage, vignettage, WebP en deux tailles
   ```
   Compter quelques minutes par image sur un processeur récent. C'est beaucoup moins avec un GPU : passer `cycles.device` à `GPU`.
3. Copier les WebP de `blender/final/` dans `public/img/`.

## Tests

`npm test` compile le site puis le vérifie dans un navigateur (Playwright, axe) : chargement sans erreur, liens, largeur de 320 à 1920 px, accessibilité WCAG AA, configurateur et lien partagé, rendez-vous, défilement sur téléphone, reprise de la 3D après un plantage.
La première fois : `npx playwright install chromium`. Pour utiliser un Chrome déjà installé : `CHROME=/chemin/vers/chrome npm test`.

GitHub Actions lance ces tests à chaque push sur `main` et ne met le site en ligne que s'ils passent tous.

## Crédits

- Typographies sous licence SIL Open Font License, via Fontsource.
- Conception, code et rendus : projet personnel. Marque, modèles et textes fictifs.
