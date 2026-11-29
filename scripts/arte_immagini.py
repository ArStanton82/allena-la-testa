#!/usr/bin/env python3
"""Immagini schematiche per le unità di arte e tecnologia (SVG, nessuna dipendenza).

Le scelte di risposta nelle unità di arte sono disegni: qui stanno i disegni,
generati una volta e riusati dalle unità. Ogni file è un SVG quadrato 160x160,
sobrio, con i colori dell'app. Rigenerarli: python3 scripts/arte_immagini.py
"""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'img' / 'arte'
BLU, VERDE, ROSSO, GIALLO, INCHIOSTRO = '#4f7cff', '#2f9e6f', '#d9534f', '#e8b530', '#22262e'


def svg(corpo: str) -> str:
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160">'
            f'<rect width="160" height="160" fill="#fff"/>{corpo}</svg>\n')


IMMAGINI = {
    # forme
    'cerchi-concentrici': '<circle cx="80" cy="80" r="62" fill="none" stroke="%s" stroke-width="6"/>'
                          '<circle cx="80" cy="80" r="42" fill="none" stroke="%s" stroke-width="6"/>'
                          '<circle cx="80" cy="80" r="22" fill="none" stroke="%s" stroke-width="6"/>'
                          '<circle cx="80" cy="80" r="7" fill="%s"/>' % (ROSSO, GIALLO, BLU, VERDE),
    'quadrato': '<rect x="30" y="30" width="100" height="100" fill="none" stroke="%s" stroke-width="6"/>' % BLU,
    'triangolo': '<path d="M80 28 L138 128 H22 Z" fill="none" stroke="%s" stroke-width="6"/>' % VERDE,
    'spirale': '<path d="M80 80 m0 -6 a6 6 0 1 1 -6 6 a14 14 0 1 1 14 14 a24 24 0 1 1 -24 -24 '
               'a34 34 0 1 1 34 34 a44 44 0 1 1 -44 -44" fill="none" stroke="%s" stroke-width="5"/>' % INCHIOSTRO,
    'linea-ondulata': '<path d="M16 110 q20 -50 40 0 t40 0 t40 0" fill="none" stroke="%s" stroke-width="6"/>' % BLU,
    'macchia': '<path d="M80 24 c30 0 56 20 56 52 s-24 60-56 60 -56-26-56-58 26-54 56-54z" '
               'fill="%s" opacity=".85"/>' % VERDE,
    # colore
    'colori-caldo': '<rect width="160" height="160" fill="%s"/><circle cx="80" cy="80" r="46" fill="%s"/>'
                    % (ROSSO, GIALLO),
    'colori-freddo': '<rect width="160" height="160" fill="%s"/><circle cx="80" cy="80" r="46" fill="#7fd4e8"/>' % BLU,
    'bianco-nero': '<rect width="80" height="160" fill="#fff"/><rect x="80" width="80" height="160" fill="%s"/>'
                   % INCHIOSTRO,
    # attrezzi
    'pennello': '<rect x="70" y="18" width="20" height="70" rx="6" fill="%s"/>'
                '<path d="M66 88 h28 l-6 34 q-8 16-16 0z" fill="%s"/>' % (INCHIOSTRO, BLU),
    'matita': '<path d="M70 20 h20 v96 l-10 24 -10-24z" fill="%s"/><path d="M70 20 h20 v20 h-20z" fill="%s"/>'
              % (GIALLO, INCHIOSTRO),
    'forbici': '<path d="M40 24 L110 104 M120 24 L50 104" stroke="%s" stroke-width="7" fill="none"/>'
               '<circle cx="40" cy="120" r="16" fill="none" stroke="%s" stroke-width="6"/>'
               '<circle cx="120" cy="120" r="16" fill="none" stroke="%s" stroke-width="6"/>' % (INCHIOSTRO, BLU, BLU),
    'colla': '<rect x="58" y="46" width="44" height="96" rx="10" fill="%s"/>'
             '<rect x="72" y="24" width="16" height="24" rx="4" fill="%s"/>' % (BLU, INCHIOSTRO),
    'compasso': '<path d="M80 26 L44 128 M80 26 L116 128" stroke="%s" stroke-width="6" fill="none"/>'
                '<circle cx="80" cy="20" r="10" fill="%s"/><circle cx="44" cy="134" r="5" fill="%s"/>'
                % (INCHIOSTRO, VERDE, INCHIOSTRO),
    'rullo': '<rect x="34" y="30" width="92" height="26" rx="6" fill="%s"/>'
             '<rect x="70" y="56" width="14" height="70" fill="%s"/>' % (GIALLO, INCHIOSTRO),
    'spugna': '<rect x="26" y="46" width="108" height="70" rx="14" fill="%s" opacity=".85"/>'
              '<circle cx="60" cy="78" r="6" fill="#fff"/><circle cx="86" cy="92" r="5" fill="#fff"/>'
              '<circle cx="104" cy="70" r="4" fill="#fff"/>' % VERDE,
    # soggetti
    'albero-natale': '<path d="M80 20 L124 82 H36 Z" fill="%s"/><rect x="72" y="82" width="16" height="30" fill="#8b5a2b"/>'
                     '<circle cx="80" cy="52" r="8" fill="%s"/><circle cx="62" cy="72" r="6" fill="%s"/>'
                     '<circle cx="98" cy="72" r="6" fill="%s"/>' % (VERDE, GIALLO, ROSSO, GIALLO),
    'stella': '<path d="M80 20 L94 62 H138 L102 88 L116 132 L80 106 L44 132 L58 88 L22 62 H66 Z" fill="%s"/>' % GIALLO,
    'pallina-cerchi': '<circle cx="80" cy="80" r="56" fill="%s"/><circle cx="80" cy="80" r="38" fill="none" '
                      'stroke="%s" stroke-width="6"/><circle cx="80" cy="80" r="18" fill="%s"/>' % (BLU, GIALLO, ROSSO),
    'notte': '<rect width="160" height="160" fill="#1b2a4a"/><circle cx="112" cy="44" r="20" fill="%s"/>'
             '<circle cx="40" cy="60" r="3" fill="#fff"/><circle cx="58" cy="34" r="2" fill="#fff"/>'
             '<circle cx="96" cy="92" r="2" fill="#fff"/>' % GIALLO,
    'albero-autunno': '<rect x="72" y="92" width="16" height="48" fill="#8b5a2b"/>'
                      '<circle cx="80" cy="66" r="42" fill="%s"/>' % '#c8702a',
    'collage': '<rect x="24" y="24" width="52" height="52" fill="%s"/><rect x="84" y="40" width="52" height="52" fill="%s"/>'
               '<rect x="40" y="88" width="60" height="44" fill="%s"/>' % (ROSSO, BLU, GIALLO),
    'tempera': '<path d="M30 120 q30 -80 60 -40 t40 -30" stroke="%s" stroke-width="14" fill="none" stroke-linecap="round"/>'
               % VERDE,
    'pastello': '<rect x="24" y="60" width="112" height="34" rx="6" fill="%s" transform="rotate(-12 80 77)"/>' % '#c8702a',
}


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    for nome, corpo in IMMAGINI.items():
        (OUT / f'{nome}.svg').write_text(svg(corpo), encoding='utf-8')
    print(f'{len(IMMAGINI)} immagini in {OUT}')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
