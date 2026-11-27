#!/usr/bin/env python3
"""Foglio di contatto degli effetti: 6 schermate affiancate + diff misurato A/B.

Uso: /usr/local/lib/hermes-agent/venv/bin/python tests/contact_sheet.py
Prima serve `python tests/smoke_cdp.py`, che scrive le PNG in tests/out/.
"""
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent / 'out'
SHOTS = [
    ('09-fx-perfetto-prima.png', '1 · Perfetto (prima) — coriandoli'),
    ('09-fx-aiutino.png', '2 · Con aiutino — bagliore sobrio'),
    ('09-fx-riflessione.png', '3 · Errore — pausa e indizio nuovo'),
    ('09-fx-spiegazione.png', '4 · Dopo gli errori — il ragionamento'),
    ('09-fx-quarta-A-sobria.png', 'A · Quarta: sobria (default)'),
    ('09-fx-quarta-B-coriandoli.png', 'B · Quarta: con coriandoli'),
]
W, GAP, LABEL, TITLE = 340, 16, 30, 46


def font(size, bold=False):
    name = 'DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf'
    p = Path('/usr/share/fonts/truetype/dejavu') / name
    return ImageFont.truetype(str(p), size) if p.exists() else ImageFont.load_default()


imgs = []
for name, label in SHOTS:
    p = OUT / name
    if not p.exists():
        raise SystemExit(f'Manca {p}: lancia prima tests/smoke_cdp.py')
    im = Image.open(p).convert('RGB')
    h = round(im.height * W / im.width)
    imgs.append((im.resize((W, h), Image.Resampling.LANCZOS), label, h))

cols = 2
rows = (len(imgs) + cols - 1) // cols
H = max(h for _, _, h in imgs)
sheet = Image.new('RGB', (cols * W + (cols + 1) * GAP,
                          TITLE + rows * (H + LABEL) + (rows + 1) * GAP), '#f4f6fb')
d = ImageDraw.Draw(sheet)
d.text((GAP, 12), 'Palestra di logica · feedback visivo (390 px)', font=font(17, True), fill='#1f2433')
for i, (im, label, h) in enumerate(imgs):
    r, c = divmod(i, cols)
    x, y = GAP + c * (W + GAP), TITLE + GAP + r * (H + LABEL + GAP)
    d.rounded_rectangle((x - 2, y - 2, x + W + 2, y + h + 2), radius=8,
                        fill='#ffffff', outline='#dde2ec', width=1)
    sheet.paste(im, (x, y))
    d.text((x + 4, y + h + 6), label, font=font(14, True), fill='#1f2433')

dest = OUT / '09-fx-contatto.png'
sheet.save(dest)

# Quanto cambia davvero la variante con coriandoli: campionamento a scacchiera.
a = Image.open(OUT / SHOTS[4][0]).convert('RGB')
b = Image.open(OUT / SHOTS[5][0]).convert('RGB')
diff, total = 0, 0
if a.size == b.size:
    pa, pb = a.load(), b.load()
    assert pa is not None and pb is not None
    for yy in range(0, a.height, 2):
        for xx in range(0, a.width, 2):
            total += 1
            if pa[xx, yy] != pb[xx, yy]:
                diff += 1
print(json.dumps({
    'foglio': str(dest),
    'dimensioni': list(sheet.size),
    'pixel_diversi_A_B_campionati': diff,
    'campioni': total,
}, ensure_ascii=False))
