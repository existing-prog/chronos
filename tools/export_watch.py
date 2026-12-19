"""Export the site's watch for Blender.

Run `npm run dev` first, then:  python3 tools/export_watch.py [http://localhost:5173/]
Writes blender/assets/watch.glb, every dial (flipped for Blender's image origin),
the perlage / Côtes de Genève / skeleton textures and looks.json.
Needs: pip install playwright pillow && playwright install chromium
"""
import asyncio, base64, io, json, os, sys
from pathlib import Path
from PIL import Image, ImageOps
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:5173/'
OUT = Path(__file__).resolve().parent.parent / 'blender' / 'assets'
JS = r"""
async () => {
  const C = window.__chronos;
  for (const n in C.parts) { let i = 0; C.parts[n].traverse(o => { if (o.isMesh) o.name = n + '_' + (i++); }); }
  C.pushers.forEach((p, i) => p.traverse(o => { if (o.isMesh) o.name = 'pusher_' + i + '_' + o.id; }));
  C.idxMeshes.forEach((m, i) => m.name = 'index_' + i);
  C.plateMesh.name = 'plate_disc'; C.dialSideMesh.name = 'dial_side';
  C.applyExplode(0, 0); C.applyLook(C.cfgLook());
  C.pushers.forEach(p => p.visible = true); C.idxMeshes.forEach(m => m.visible = true);
  for (const n in C.parts) C.parts[n].visible = true;
  C.secH.visible = true; C.plateMesh.visible = true; C.dialSideMesh.visible = true;
  C.hourH.rotation.z = -(10 + 10 / 60) / 12 * Math.PI * 2; C.minH.rotation.z = -10 / 60 * Math.PI * 2; C.secH.rotation.z = -0.6 * Math.PI * 2;
  const w = C.watch.clone(true); w.position.set(0, 0, 0); w.quaternion.identity(); w.scale.setScalar(1); w.updateMatrixWorld(true);
  const glb = await new C.GLTFExporter().parseAsync(w, { binary: true, onlyVisible: true, maxTextureSize: 512 });
  const u8 = new Uint8Array(glb); let bin = ''; for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  const png = t => t.image.toDataURL('image/png');
  const out = { glb: btoa(bin), tex: { perlage: png(C.perlTex), cotes: png(C.cotesTex), skeleton: png(C.skelTex), dial_default: png(C.dialTex) }, looks: {} };
  for (const c of C.COLS) for (const m of c.models) {
    C.applyLook(m.look); out.tex['dial_' + m.ref] = png(C.dialTex);
    const L = m.look;
    out.looks[m.ref] = { col: c.id, bg: c.bg, metal: L.metal, hands: L.hands, strap: L.strap, skeleton: !!L.skeleton, noIdx: !!L.noIdx, noSec: !!L.noSec, chrono: !!L.chrono, rubber: !!L.rubber, dial: { base: L.dial.base, side: L.dial.side, style: L.dial.style || 'sun' } };
  }
  C.applyLook(C.cfgLook());
  return JSON.stringify(out);
}
"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 800})
        await pg.goto(URL); await pg.wait_for_function('window.__chronos', timeout=30000); await pg.evaluate('document.fonts.ready')
        await pg.wait_for_timeout(1500)
        res = json.loads(await pg.evaluate(JS)); await b.close()
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / 'watch.glb').write_bytes(base64.b64decode(res['glb']))
    for k, v in res['tex'].items():
        im = Image.open(io.BytesIO(base64.b64decode(v.split(',', 1)[1])))
        im.save(OUT / f'{k}.png')
        if k.startswith('dial_') or k == 'skeleton': ImageOps.flip(im).save(OUT / f'{k}_flip.png')
    (OUT / 'looks.json').write_text(json.dumps(res['looks'], indent=1))
    print('exported to', OUT)
asyncio.run(main())
