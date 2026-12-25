# Surfaces a flat print cannot give: the guilloché relief and the aventurine flakes.
# Run after tools/export_watch.py. usage: python3 blender/make_relief.py
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
A = Path(__file__).resolve().parent / 'assets'
S = 3072
y, x = np.mgrid[0:S, 0:S].astype(np.float32); x = (x - S / 2) / (S / 2); y = (S / 2 - y) / (S / 2)      # y up, dial radius = 1
r = np.hypot(x, y); th = np.arctan2(y, x)
sm = lambda a, b, v: (lambda k: k * k * (3 - 2 * k))(np.clip((v - a) / (b - a), 0, 1))
# engine-turned waves: concentric grooves whose phase swings around the dial
h = np.abs(np.sin(np.pi * 30 * r + 1.25 * np.sin(24 * th)))
keep = sm(0.87, 0.855, r) * sm(0.05, 0.06, r)
card = np.maximum(np.abs(x) / 0.42, np.abs(y - 0.33) / 0.075); mono = np.hypot(x, y - 0.51) / 0.125; low = np.maximum(np.abs(x) / 0.3, np.abs(y + 0.38) / 0.045)
suisse = np.maximum(np.abs(x) / 0.2, np.abs(y + 0.62) / 0.045)
for m in (card, mono, low, suisse): keep *= sm(1.0, 1.06, m)
h = h * keep + 0.75 * (1 - keep)
Image.fromarray((h * 255).astype(np.uint8)).transpose(Image.FLIP_TOP_BOTTOM).filter(ImageFilter.GaussianBlur(1)).save(A / 'relief_guilloche_flip.png')
# aventurine: copper flakes of every brightness suspended in deep blue glass
rng = np.random.default_rng(5)
def flakes(ref, n, blue):
    im = np.asarray(Image.open(A / f'dial_{ref}_flip.png').convert('RGB')).astype(np.float32)
    lum = im.max(axis=2); mask = (lum < 70)[..., None]                     # leave the print untouched
    cloud = Image.fromarray(rng.integers(0, 255, (24, 24), np.uint8)).resize((S, S), Image.BICUBIC); c = np.asarray(cloud).astype(np.float32)[..., None] / 255
    base = im * 0.2 + np.array(blue, np.float32) * (0.85 + 0.35 * c)
    add = np.zeros((S, S, 3), np.float32)
    px = rng.integers(3, S - 4, (n, 2)); b = rng.random(n) ** 5; warm = rng.random(n)
    for (i, j), k, w in zip(px, b, warm):
        col = np.array([255, 206 - 40 * w, 140 - 60 * w], np.float32) if w < 0.8 else np.array([190, 215, 255], np.float32)
        s = 1 if k < 0.25 else 2 if k < 0.7 else 3
        add[i:i + s, j:j + s] = np.maximum(add[i:i + s, j:j + s], col * (0.3 + 0.7 * k))
    out = np.where(mask, np.clip(base + add, 0, 255), im)
    Image.fromarray(out.astype(np.uint8)).save(A / f'dial_{ref}_flip.png')
flakes('A-01', 52000, (5, 12, 38)); flakes('A-03', 26000, (5, 10, 30))
print('ok')
