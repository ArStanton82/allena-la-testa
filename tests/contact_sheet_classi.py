#!/usr/bin/env python3
"""Foglio di contatto delle 5 classi + controllo che le PNG non siano vuote.

Uso: /usr/local/lib/hermes-agent/venv/bin/python tests/contact_sheet_classi.py
Prima serve `python tests/smoke_cdp.py`, che scrive le PNG in tests/out/.
"""
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageStat

OUT = Path(__file__).resolve().parent / 'out'
SHOTS = [
    ('01-home.png', 'Home · 5 classi'),
    ('02-menu-seconda.png', 'Seconda · menu (6 giochi)'),
    ('02-menu-terza.png', 'Terza · menu (7 giochi)'),
    ('02-menu-quinta.png', 'Quinta · menu (8 giochi)'),
    ('03-seconda-salti.png', 'Seconda · Conta a salti'),
    ('03-seconda-griglie.png', 'Seconda · Griglia magica'),
    ('03-terza-deduzione.png', 'Terza · Il detective'),
    ('03-terza-sudoku.png', 'Terza · Sudoku 4×4'),
    ('03-quinta-sistemi.png', 'Quinta · La frutta segreta'),
    ('03-quinta-combinatoria.png', 'Quinta · Quanti modi?'),
    ('06-l4-quinta-sudoku.png', 'Quinta L4 · Sudoku 9×9'),
    ('06-genitori.png', 'Pagina genitori · 5 sezioni'),
]
W, GAP, LABEL, TITLE = 330, 14, 28, 44


def font(size, bold=False):
    name = 'DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf'
    p = Path('/usr/share/fonts/truetype/dejavu') / name
    return ImageFont.truetype(str(p), size) if p.exists() else ImageFont.load_default()


imgs = []
stats = []
for name, label in SHOTS:
    p = OUT / name
    if not p.exists():
        raise SystemExit(f'Manca {p}: lancia prima tests/smoke_cdp.py')
    im = Image.open(p).convert('RGB')
    # Deviazione standard dei canali: una schermata vuota (tutta bianca) darebbe ~0.
    sd = sum(ImageStat.Stat(im).stddev) / 3
    stats.append({'file': name, 'dimensioni': list(im.size), 'deviazione': round(sd, 1)})
    if sd < 3:
        raise SystemExit(f'Schermata quasi vuota: {name} (deviazione {sd:.1f})')
    # Le PNG sono catture full-page (fino a 5470 px): nel foglio mostriamo la parte alta,
    # così la griglia resta leggibile e uniforme.
    im = im.crop((0, 0, im.width, min(im.height, 1500)))
    h = round(im.height * W / im.width)
    imgs.append((im.resize((W, h), Image.Resampling.LANCZOS), label, h))

cols = 3
rows = (len(imgs) + cols - 1) // cols
H = max(h for _, _, h in imgs)
sheet = Image.new('RGB', (cols * W + (cols + 1) * GAP,
                          TITLE + rows * (H + LABEL) + (rows + 1) * GAP), '#f4f6fb')
d = ImageDraw.Draw(sheet)
d.text((GAP, 12), 'Palestra di logica · dalla prima alla quinta (parte alta delle schermate, 390 px)',
       font=font(15, True), fill='#1f2433')
for i, (im, label, h) in enumerate(imgs):
    r, c = divmod(i, cols)
    x, y = GAP + c * (W + GAP), TITLE + GAP + r * (H + LABEL + GAP)
    d.rounded_rectangle((x - 2, y - 2, x + W + 2, y + h + 2), radius=8,
                        fill='#ffffff', outline='#dde2ec', width=1)
    sheet.paste(im, (x, y))
    d.text((x + 4, y + h + 5), label, font=font(13, True), fill='#1f2433')

dest = OUT / '10-classi-contatto.png'
sheet.save(dest)
print(json.dumps({'foglio': str(dest), 'dimensioni': list(sheet.size),
                  'schermate': stats}, ensure_ascii=False, indent=2))
