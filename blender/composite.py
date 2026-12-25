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
def save(im, name):
    """Full size for dense screens, half size for the others (srcset in the pages)."""
    im.save(f'final/{name}.webp', quality=80, method=6)
    im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(f'final/{name}-s.webp', quality=82, method=6)
def comp(name, col, cx=0.26, cy=0.2):
    if not os.path.exists(f'renders/{name}.png'): return print('missing', name)
    im = Image.open(f'renders/{name}.png').convert('RGBA'); bg = ground(im.width, im.height, *BG[col], cx, cy)
    if name in looks:                                                       # product shots: centre the watch in the frame
        x0, y0, x1, y1 = im.split()[3].point(lambda v: 255 * (v > 40)).getbbox(); c = Image.new('RGBA', im.size)
        c.paste(im, ((im.width - x0 - x1) // 2, (im.height - y0 - y1) // 2)); im = c
    bg.alpha_composite(im); save(bg.convert('RGB'), name)
for j in json.load(open('jobs.json')):
    name, col = j['out'], looks[j['ref']]['col']
    comp(name, col, *((0.26, 0.2) if name in looks else (0.3, 0.27)))
for name in ('pl_etabli', 'pl_marbre', 'pl_ecrin', 'pl_outils'):
    if os.path.exists(f'renders/{name}.png'): save(Image.open(f'renders/{name}.png').convert('RGB'), name)
print('ok')
