// Development only: exposes the scene to tools/export_watch.py, which exports the
// watch as GLB and paints every dial for the Blender pipeline.
import { renderer } from '../scene/stage.js';
import { watch, parts, applyExplode, pushers, idxMeshes, plateMesh, dialSideMesh, secH, minH, hourH } from '../scene/watch.js';
import { applyLook, lookFromConfig } from '../scene/looks.js';
import { dialTex, perlTex, cotesTex, skelTex } from '../scene/textures.js';
import { COLS } from '../data/collections.js';
import { cfg } from '../ui/configurator.js';
import { dress, paintTachymeter } from '../scene/variants.js';
import { paintDial, leatherBump, engrTex, signTex } from '../scene/textures.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

window.__chronos = { renderer, dress, paintTachymeter, paintDial, leatherBump, engrTex, signTex, watch, parts, applyExplode, pushers, idxMeshes, plateMesh, dialSideMesh, secH, minH, hourH, applyLook, cfgLook: () => lookFromConfig(cfg), dialTex, perlTex, cotesTex, skelTex, COLS, GLTFExporter };
