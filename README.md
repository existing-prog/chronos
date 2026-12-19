# CHRONOS — L'art du temps

Site vitrine d'une manufacture horlogère suisse **fictive**. Une montre en 3D se démonte pièce par pièce au défilement, montre son mouvement en marche, puis se réassemble. Le site présente aussi quatre collections (douze références), des complications animées, un configurateur et des planches de savoir-faire.

Projet personnel de conception et de développement : identité, direction artistique, 3D temps réel, rendus photoréalistes et intégration.

> CHRONOS est une marque imaginaire. Les modèles, calibres et caractéristiques sont inventés, mais cohérents entre eux.

## Ce qu'il y a à voir

- **Vue éclatée au scroll** : 28 composants modélisés en code (Three.js), chacun sur son propre niveau. Six chapitres pilotés par GSAP ScrollTrigger, avec un zoom caméra sur le rouage puis sur le balancier, des légendes techniques qui apparaissent au fil du texte, et le remontage quand on revient en arrière.
- **Un mouvement qui tourne vraiment** : balancier à 4 Hz, ancre, roue d'échappement qui avance d'une demi-dent par battement. Les aiguilles donnent l'heure réelle.
- **Matières peintes en code** : cadrans soleillés, émail, guilloché, aventurine, carte du ciel, perlage, Côtes de Genève, gravure du fond, cuir. Tout est dessiné sur canvas, aucun fichier image dans la 3D.
- **Configurateur** : boîtier, cadran, aiguilles, bracelet, appliqués en direct sur la montre 3D, avec une référence générée.
- **Complications** : phase de lune (partant de la vraie lune du jour), quantième, réserve de marche, tourbillon, en SVG animé.
- **Rendus photoréalistes** : les 12 modèles, 4 macros et 4 planches sont rendus dans **Blender (Cycles)** à partir de la *même* montre, exportée du site en GLB.
- **Ambiance** : son de tic-tac synthétisé en Web Audio, lumière qui change selon le chapitre, grain, poussières, curseur personnalisé sur ordinateur.

## Stack

- [Three.js](https://threejs.org) 0.170, sans framework : la scène, la géométrie, les matériaux et la boucle de rendu sont écrits à la main.
- [GSAP](https://gsap.com) 3.12 et ScrollTrigger pour la chorégraphie.
- [Vite](https://vite.dev) pour le développement et la compilation. La 3D est chargée dans son propre fichier, après le premier affichage.
- Blender 5 (module Python `bpy`) et Cycles pour les rendus.
- Typographies : Cormorant Garamond (titres), Manrope (interface), IBM Plex Mono (technique).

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
index.html                 balisage de toutes les sections
src/
  main.js                  point d'entrée : interface, puis import différé de la 3D
  experience.js            assemble la scène, le scroll, les légendes, le configurateur
  lib/math.js              utilitaires (smoothstep, interpolations, préférences système)
  data/palette.js          options du configurateur, métaux, cadrans des collections
  data/collections.js      les 4 collections et 12 références (fiches techniques)
  scene/stage.js           renderer, environnement studio, lumières, caméra
  scene/textures.js        cadrans et matières dessinés sur canvas, monogramme
  scene/materials.js       matériaux PBR
  scene/geometry.js        tours (lathe), roues dentées, contours des ponts
  scene/watch.js           la montre pièce par pièce, et la séquence d'éclatement
  scene/looks.js           habille la même montre en n'importe quel modèle
  scene/dust.js            poussières dans la lumière
  story/timeline.js        chorégraphie du scroll (état partagé `s`)
  story/loop.js            boucle de rendu : cadrage, pose, mouvement, ambiance
  story/layout.js          viewport et axes de la vue éclatée
  story/mood.js            lumière par chapitre
  ui/labels.js             légendes techniques
  ui/configurator.js       configurateur
  ui/collections.js        cartes et fiche technique (<dialog>)
  ui/complications.js      les quatre complications en SVG
  ui/chrome.js             en-tête, curseur, grain
  ui/reveals.js            apparitions du texte, entrée du héros
  audio/tick.js            tic-tac synthétisé
  styles/                  feuilles de style par section
public/img/                rendus Blender (JPEG)
blender/                   chaîne de rendu (voir ci-dessous)
tools/export_watch.py      exporte la montre du site vers Blender
```

## Chaîne de rendu Blender

Les visuels des collections et les planches ne sont pas des photos. C'est la montre du site, rendue en photoréaliste.

1. **Export** (facultatif, les fichiers sont déjà dans `blender/assets/`) : lancer `npm run dev`, puis
   `python3 tools/export_watch.py`. Le script écrit la montre en GLB, avec ses pièces et ses matériaux nommés, plus le cadran de chaque modèle tel que le site le dessine.
   Il faut `pip install playwright pillow` puis `playwright install chromium`.
2. **Rendu** avec Blender en module Python (`pip install bpy`) :
   ```bash
   python3 blender/render_watch.py blender/jobs.json        # 12 modèles + 4 macros
   python3 blender/stills.py etabli blender/renders/pl_etabli.png 1200 800 128
   python3 blender/stills.py marbre blender/renders/pl_marbre.png 800 1000 128
   python3 blender/stills.py outils blender/renders/pl_outils.png 1200 800 128
   python3 blender/make_tex.py && python3 blender/ecrin.py -- blender/renders/pl_ecrin.png 800 1000
   python3 blender/composite.py                              # fonds maison + vignettage
   ```
   Compter 2 à 4 minutes par image sur un processeur récent. C'est beaucoup moins avec un GPU : passer `cycles.device` à `GPU`.
3. Copier les JPEG de `blender/final/` et les planches dans `public/img/`.

## Crédits

- Typographies sous licence SIL Open Font License (Google Fonts).
- Conception, code et rendus : projet personnel. Marque, modèles et textes fictifs.
