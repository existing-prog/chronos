"""Export the site's watch for Blender, once as shown on the page and once per model.

Run `npm run dev` first, then:  python3 tools/export_watch.py [http://localhost:5173/]
Writes blender/assets/models/{default,N-01,...}.glb, every dial at 3072 px (flipped for
Blender's image origin), the tachymeter artwork, the leather relief and looks.json.
Needs: pip install playwright pillow && playwright install chromium
"""
import asyncio, base64, io, json, os, sys
from pathlib import Path
from PIL import Image, ImageOps
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:5173/'
OUT = Path(__file__).resolve().parent.parent / 'blender' / 'assets'
SETUP = r"""
() => {
  const C = window.__chronos;
  for (const n in C.parts) { let i = 0; C.parts[n].traverse(o => { if (o.isMesh) o.name = n + '_' + (i++); }); }
  C.idxMeshes.forEach((m, i) => { m.name = 'index_' + i; });
  C.plateMesh.name = 'plate_disc'; C.dialSideMesh.name = 'dial_side';
  window.__glb = async (ref) => {
    C.applyExplode(0, 0); for (const n in C.parts) C.parts[n].visible = true;
    let L = null, undo = null;
    if (ref !== 'default') { const c = C.COLS.find(c => c.models.some(m => m.ref === ref)), m = c.models.find(m => m.ref === ref); L = m.look; C.applyLook(L); undo = C.dress(ref, c.id, L); }
    else { C.applyLook(C.cfgLook()); C.hourH.rotation.z = -(10 + 9 / 60) / 12 * Math.PI * 2; C.minH.rotation.z = -9 / 60 * Math.PI * 2; C.secH.rotation.z = -0.58 * Math.PI * 2; }
    const w = C.watch.clone(true); w.position.set(0, 0, 0); w.quaternion.identity(); w.scale.setScalar(1); w.updateMatrixWorld(true);
    const glb = new Uint8Array(await new C.GLTFExporter().parseAsync(w, { binary: true, onlyVisible: true, maxTextureSize: 512 }));
    undo && undo(); C.applyLook(C.cfgLook());
    let bin = ''; for (let i = 0; i < glb.length; i += 0x8000) bin += String.fromCharCode.apply(null, glb.subarray(i, i + 0x8000));
    return btoa(bin);
  };
  window.__dial = ref => { let cfg = C.cfgLook().dial; for (const c of C.COLS) for (const m of c.models) if (m.ref === ref) cfg = m.look.dial; return C.paintDial(cfg, 3).toDataURL('image/png'); };
  const looks = { default: { col: 'noctis', ...JSON.parse(JSON.stringify(C.cfgLook())) } };
  for (const c of C.COLS) for (const m of c.models) looks[m.ref] = { col: c.id, ...JSON.parse(JSON.stringify(m.look)) };
  return JSON.stringify(looks);
}
"""
def png(data): return Image.open(io.BytesIO(base64.b64decode(data.split(',', 1)[1])))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width': 800, 'height': 600})
        pg.on('pageerror', lambda e: print('PAGE', e))
        await pg.goto(URL); await pg.wait_for_function('window.__chronos', timeout=30000); await pg.evaluate('document.fonts.ready')
        await pg.wait_for_timeout(1500)
        looks = json.loads(await pg.evaluate(SETUP))
        (OUT / 'models').mkdir(parents=True, exist_ok=True)
        only = os.environ.get('ONLY', '').split(',') if os.environ.get('ONLY') else list(looks)
        for ref in only:
            (OUT / 'models' / f'{ref}.glb').write_bytes(base64.b64decode(await pg.evaluate('r => window.__glb(r)', ref)))
            ImageOps.flip(png(await pg.evaluate('r => window.__dial(r)', ref)).convert('RGB')).save(OUT / f'dial_{ref}_flip.png')
        for name, js in (('tachymeter', '__chronos.paintTachymeter().toDataURL()'), ('skeleton', '__chronos.skelTex.image.toDataURL()'), ('leather', '__chronos.leatherBump.image.toDataURL()'), ('engraving', '__chronos.engrTex.image.toDataURL()'), ('signature', '__chronos.signTex.image.toDataURL()')):
            ImageOps.flip(png(await pg.evaluate(js)).convert('L')).save(OUT / f'{name}_flip.png')
        (OUT / 'looks.json').write_text(json.dumps(looks, indent=1))
        await b.close()
    print('exported', only)
asyncio.run(main())
