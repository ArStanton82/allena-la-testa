#!/usr/bin/env python3
"""Stampa una verifica in PDF (A4) con la griglia di correzione.

Uso:
  python scripts/verifica_pdf.py quarta b-frazioni
  python scripts/verifica_pdf.py prima p-sillabe -n 6
  python scripts/verifica_pdf.py quarta --materia mate      # compito di fine capitolo
  ... --out /percorso/verifica.pdf                          # default: Documenti/nuvola-palestra/
"""
import argparse, pathlib, subprocess, sys, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = str(next(pathlib.Path('/root/.hermes/tools').glob('chromium-*/chrome-linux64/chrome')))


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument('classe', choices=['prima', 'quarta'])
    ap.add_argument('unita', nargs='?')
    ap.add_argument('-n', '--numero', type=int, default=0)
    ap.add_argument('--materia', help='ita, mate, sto, sci, geo, ing (compito di fine capitolo)')
    ap.add_argument('--out')
    a = ap.parse_args()
    if not a.unita and not a.materia:
        ap.error('serve una unità oppure --materia')

    url = (ROOT / 'stampa.html').as_uri() + f'?g={a.classe}'
    url += f'&u={a.unita}' if a.unita else f'&m={a.materia}'
    if a.numero:
        url += f'&n={a.numero}'

    dest = pathlib.Path(a.out) if a.out else (
        pathlib.Path('/root/Documenti/nuvola-palestra') / f"verifica_{a.classe}_{a.unita or a.materia}.pdf")
    dest.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='stampa-', dir='/root/.hermes/cache/scratch') as udd:
        cmd = [CHROME, '--headless=new', '--no-sandbox', '--disable-gpu', '--run-all-compositor-stages-before-draw',
               '--virtual-time-budget=4000', f'--user-data-dir={udd}', f'--print-to-pdf={dest}',
               '--no-pdf-header-footer', url]
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=90)
    if not dest.exists() or dest.stat().st_size < 2000:
        print('stampa fallita:', r.stderr[-400:], file=sys.stderr)
        return 1
    print(dest)
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
