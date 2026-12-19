# Lay the transparent Cycles renders on the house background: side-lit gradient, vignette
import json, sys, math, os
from pathlib import Path
HERE = Path(__file__).resolve().parent
os.chdir(HERE)
os.makedirs('final', exist_ok=True)
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
looks = json.load(open('assets/looks.json'))
BG = {'noctis': ('#1d1512', '#060505'), 'astrum': ('#111a2c', '#05070c'), 'vantage': ('#202124', '#080809'), 'heritage': ('#2b2119', '#0b0907')}
def hx(h): h = h.lstrip('#'); return np.array([int(h[i:i+2], 16) for i in (0, 2, 4)], float)
def ground(w, h, c0, c1, cx=0.26, cy=0.2):
    y, x = np.mgrid[0:h, 0:w].astype(float)
    d = np.sqrt(((x - w * cx) / w) ** 2 + ((y - h * cy) / h) ** 2) / 1.05
    t = np.clip(d, 0, 1)[..., None]
    img = hx(c0) * (1 - t) + hx(c1) * t
    v = np.sqrt(((x - w / 2) / w) ** 2 + ((y - h / 2) / h) ** 2)
    img *= (1 - 0.5 * np.clip((v - 0.28) / 0.45, 0, 1) ** 1.5)[..., None]
    img += np.random.default_rng(1).normal(0, 1.2, img.shape)          # a little grain against banding
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).convert('RGBA')
def comp(src, dst, col, cx=0.26, cy=0.2):
    im = Image.open(src).convert('RGBA'); bg = ground(im.width, im.height, *BG[col], cx, cy)
    bg.alpha_composite(im); out = bg.convert('RGB')
    out.save(dst, quality=86, optimize=True, progressive=True)
    out.save(dst.replace('.jpg', '.webp'), quality=80, method=6)          # what the site serves
for ref, L in looks.items():
    comp(f'renders/{ref}.png', f'final/{ref}.jpg', L['col'])
for col in BG:
    if os.path.exists(f'renders/macro_{col}.png'): comp(f'renders/macro_{col}.png', f'final/macro_{col}.jpg', col, 0.3, 0.25)
# gallery close-ups (render_watch.py, mode "shot")
GAL = {'g1_mouvement': 'noctis', 'g2_balancier': 'noctis', 'g3_rochet': 'noctis', 'g4_cadran': 'astrum', 'g5_couronne': 'heritage', 'g6_fond': 'noctis'}
for name, col in GAL.items():
    if os.path.exists(f'renders/{name}.png'): comp(f'renders/{name}.png', f'final/{name}.jpg', col, 0.3, 0.3)
print('ok')
