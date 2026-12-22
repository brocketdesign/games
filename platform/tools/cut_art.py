"""Cuts the four image sheets in art/ into the web images in static/img/.
Run from platform/:  python3 tools/cut_art.py   (needs Pillow, numpy)
Also builds the favicon, the app icons and the share picture."""
import os, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw, ImageFont
here = os.path.dirname(os.path.abspath(__file__)); os.chdir(here + '/..')
OUT = 'static/img/'
def webp(im, name, w=None, q=82):
    if w and im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(OUT + name + '.webp', quality=q, method=6)
def trim(im):
    a = np.array(im)[..., 3] > 24
    ys, xs = np.where(a.any(1))[0], np.where(a.any(0))[0]
    return im.crop((xs[0], ys[0], xs[-1] + 1, ys[-1] + 1))

hero = Image.open('art/hero.png').convert('RGB')
crew = Image.open('art/crew.png').convert('RGBA')
soon = Image.open('art/soon.png').convert('RGB')
stories = Image.open('art/stories.png').convert('RGB')
CREW = ['wreck', 'saucer', 'oop', 'oop-bucket', 'oop-run', 'oop-fix', 'oop-sleep', 'stalky', 'captain', 'slug',
        'cow', 'goose', 'cat', 'hen', 'sheep', 'joystick', 'tv', 'signpost', 'megaphone', 'crate',
        'cloud', 'moon', 'wheel', 'handbook', 'face']
SOON = ['cow-abduction', 'gravity-granny', 'toast-grand-prix', 'goose-boss', 'duck-court', 'gnome-guard', 'cat-ceo', 'pigeon-airlines', 'sock-heist']
STORY = ['story-hole', 'story-grill', 'story-sofa', 'ad-salesman', 'ad-cheese', 'ad-billboard']
# Some sprites reach into the next cell, so give each whole blob to the cell its centre is in, instead of cutting on the grid lines.
px = np.array(crew); Q = 4; side = 2560 // Q
solid = (px[..., 3] > 24).reshape(side, Q, side, Q).any((1, 3)); owner = np.full((side, side), -1)
todo = solid.copy()
for y, x in zip(*np.where(solid)):
    if not todo[y, x]: continue
    todo[y, x] = False; blob = [(y, x)]
    for a, b in blob:  # grows while we walk it
        for c, d in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
            if 0 <= c < side and 0 <= d < side and todo[c, d]: todo[c, d] = False; blob.append((c, d))
    if len(blob) < 6: continue
    ys, xs = np.array(blob).T; owner[ys, xs] = int(ys.mean() * Q // 512) * 5 + int(xs.mean() * Q // 512)
def sprite(i): return trim(Image.fromarray(np.where((owner == i).repeat(Q, 0).repeat(Q, 1)[..., None], px, 0).astype('uint8')))
S = {n: sprite(i) for i, n in enumerate(CREW)}
jobs = [lambda: webp(hero, 'hero', 2400, 80), lambda: webp(hero.crop((900, 0, 3072, 1536)), 'hero-small', 1300, 74)]
jobs += [lambda n=n, i=i: webp(i, n, 460, 86) for n, i in S.items()]
jobs += [lambda n=n, i=i: webp(soon.crop((i % 3 * 1024 + 4, i // 3 * 768 + 4, i % 3 * 1024 + 1020, i // 3 * 768 + 764)), 'soon-' + n, 640, 80) for i, n in enumerate(SOON)]
jobs += [lambda n=n, i=i: webp(stories.crop((i % 3 * 1024 + 4, i // 3 * 1024 + 4, i % 3 * 1024 + 1020, i // 3 * 1024 + 1020)), n, 900, 80) for i, n in enumerate(STORY)]
with ThreadPoolExecutor() as ex: list(ex.map(lambda f: f(), jobs))

# Icon: Oop's face on enamel red
def icon(size, round_=True, pad=.1):
    big = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0)); d = ImageDraw.Draw(big)
    d.rounded_rectangle((0, 0, 1023, 1023), 230 if round_ else 0, fill='#e23b26')
    f = S['face']; k = 1024 * (1 - 2 * pad) / max(f.size); f = f.resize((round(f.width * k), round(f.height * k)), Image.LANCZOS)
    big.alpha_composite(f, ((1024 - f.width) // 2, (1024 - f.height) // 2)); return big.resize((size, size), Image.LANCZOS)
icon(180, False).convert('RGB').save(OUT + 'icon-180.png'); icon(192).save(OUT + 'icon-192.png'); icon(512).save(OUT + 'icon-512.png')
icon(512, False, .2).convert('RGB').save(OUT + 'icon-maskable.png'); icon(48, pad=.05).save(OUT + 'icon-48.png')
icon(256, pad=.05).save('static/favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])

# Share picture, 1200 x 630
og = hero.crop((250, 130, 250 + 2600, 130 + 1365)).resize((1200, 630), Image.LANCZOS).convert('RGBA')
def put(n, x, y, w): s = S[n]; s = s.resize((w, round(s.height * w / s.width)), Image.LANCZOS); og.alpha_composite(s, (x, y))
put('wreck', 600, 290, 400); put('oop', 430, 330, 170); put('cow', 1010, 60, 150)
d = ImageDraw.Draw(og); f = ImageFont.truetype('tools/Shrikhand.ttf', 130); g = ImageFont.truetype('tools/Shrikhand.ttf', 44)
d.text((50, 20), 'UFOops', font=f, fill='#fff3d6', stroke_width=9, stroke_fill='#2b1710')
d.text((58, 178), 'Free games from a crashed saucer', font=g, fill='#ffc93c', stroke_width=6, stroke_fill='#2b1710')
og.convert('RGB').save(OUT + 'share.jpg', quality=86)
