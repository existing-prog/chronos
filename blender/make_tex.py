# Dial print and lid foil mask for the Blender test, drawn at 2x then reduced for clean edges
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
HERE = Path(__file__).resolve().parent
F = str(HERE / 'assets' / 'fonts') + '/'
T = HERE / 'assets' / 'tex'
def serif(px):
    f = ImageFont.truetype(F + 'CormorantGaramond[wght].ttf', px)
    try: f.set_variation_by_axes([500])
    except Exception: pass
    return f
mono = lambda px: ImageFont.truetype(F + 'IBMPlexMono-Medium.ttf', px)
IV = (229, 215, 185, 255)
def monogram(d, cx, cy, size, col):
    k = size / 100
    def circ(r, w): d.ellipse([cx - r*k, cy - r*k, cx + r*k, cy + r*k], outline=col, width=max(1, round(w*k)))
    circ(47.4, .9); circ(44.6, .7)
    for i in range(60):
        a = i/60*2*math.pi; r0 = 38.6 if i % 5 == 0 else 40.8
        d.line([cx+math.cos(a)*r0*k, cy+math.sin(a)*r0*k, cx+math.cos(a)*43*k, cy+math.sin(a)*43*k], fill=col, width=max(1, round(.8*k)))
    for r, w in [(24, 4.4), (18.2, .9)]:
        rr = r*k; d.arc([cx-rr, cy-rr, cx+rr, cy+rr], 40, 320, fill=col, width=max(1, round(w*k)))
    rr = 2.2*k; d.ellipse([cx-rr, cy-rr, cx+rr, cy+rr], fill=col)
def spaced(t): return ' '.join(t)

# dial: transparent print layer over a flat colour (the sunburst comes from the shader)
S = 4096; c = S/2
im = Image.new('RGBA', (S, S), (11, 11, 11, 255)); d = ImageDraw.Draw(im)
for i in range(60):
    a = i/60*2*math.pi; big = i % 5 == 0; r1 = c*0.955; r2 = c*(0.905 if big else 0.928)
    d.line([c+math.sin(a)*r1, c-math.cos(a)*r1, c+math.sin(a)*r2, c-math.cos(a)*r2], fill=IV, width=16 if big else 7)
d.ellipse([c-c*0.965, c-c*0.965, c+c*0.965, c+c*0.965], outline=IV, width=6)
monogram(d, c, c - S*0.255, S*0.095, IV)
d.text((c, c - S*0.165), spaced('CHRONOS'), font=serif(int(S*0.046)), fill=IV, anchor='mm')
d.text((c, c + S*0.19), spaced('CALIBRE CH-1897'), font=mono(int(S*0.019)), fill=IV, anchor='mm')
d.text((c, c + S*0.31), spaced('SUISSE'), font=mono(int(S*0.019)), fill=IV, anchor='mm')
im.resize((2048, 2048), Image.LANCZOS).convert('RGB').save(T / 'dial.png')
# print mask: same artwork, white on black, for the gold foil inside the lid
im = Image.new('L', (S, S), 0); d = ImageDraw.Draw(im)
monogram(d, c, S*0.4, S*0.3, 255)
d.text((c, S*0.64), spaced('CHRONOS'), font=serif(int(S*0.08)), fill=255, anchor='mm')
d.text((c, S*0.735), spaced('MANUFACTURE SUISSE'), font=mono(int(S*0.032)), fill=255, anchor='mm')
im.resize((2048, 2048), Image.LANCZOS).save(T / 'foil.png')
print('ok')
