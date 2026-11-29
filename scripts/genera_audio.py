#!/usr/bin/env python3
"""Genera gli mp3 della voce per la prima e la seconda (audio statico, nessun servizio a runtime).

La voce è piper (modello it_IT-paola-medium) in locale: nessuna chiave, nessun costo per ascolto.
Scrive in audio/ e aggiorna js/audio-manifest.js (testo -> file).

Uso: /root/.hermes/tools/piper/venv/bin/python scripts/genera_audio.py [--forza]
"""
import argparse, hashlib, json, pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
VOICE = pathlib.Path('/root/.hermes/tools/piper/voices/it_IT-paola-medium.onnx')
PIPER = pathlib.Path('/root/.hermes/tools/piper/venv/bin/piper')
AUDIO = ROOT / 'audio'
MANIFEST = ROOT / 'js' / 'audio-manifest.js'

# Frasi fisse dei giochi (le stesse scritte in gen-prima.js e gen-classi.js) e i complimenti.
FRASI = [
    'Cosa viene dopo?', 'Chi è l’intruso?', 'Quale numero manca?', 'Cosa manca nella storia?',
    'Cosa va al posto del ❓?', 'Tocca il gruppo dove ci sono più disegni.',
    'Tocca il gruppo dove ci sono meno disegni.',
    'Completa l’analogia.', 'Qual è il numero che viene dopo?',
    'Bravissima!', 'Esatto!', 'Ottimo ragionamento!', 'Perfetto!', 'Grande!', 'Giusto!',
    'Ce l’hai fatta!', 'Brava, ci sei arrivata!', 'Ottimo, con un aiutino!', 'Bene, ragionando insieme!',
    'Fantastico!', 'Bel lavoro!', 'Ripasso fatto',
    'Ottimo: questa parte la sai.', 'Bene: manca poco per averla tutta.',
    'Sufficiente: rileggi con calma i punti sbagliati.', 'Da riprendere: rileggi e poi riprova.',
    'Tutto giusto: ora puoi provare la verifica.', 'Ripassa i punti sbagliati e riprova.',
]


def slug(testo: str) -> str:
    s = testo.lower()
    for a, b in (('à', 'a'), ('è', 'e'), ('é', 'e'), ('ì', 'i'), ('ò', 'o'), ('ù', 'u'), ('’', ' ')):
        s = s.replace(a, b)
    s = re.sub(r'[^a-z0-9]+', '-', s).strip('-')
    return (s[:60] or 'voce') + '-' + hashlib.sha1(testo.encode()).hexdigest()[:8]


def testi_studio() -> list[str]:
    """Tutti i testi della sezione Studio della prima, presi dal catalogo JS."""
    codice = (
        "const fs=require('fs'),vm=require('vm');const c={console,Math};vm.createContext(c);"
        f"vm.runInContext(fs.readFileSync('{ROOT}/js/util.js','utf8')+"
        f"fs.readFileSync('{ROOT}/js/studio-nuove.js','utf8')+"
        f"fs.readFileSync('{ROOT}/js/studio.js','utf8')"
        "+'\\nthis.ST=ST;',c);const t=new Set();"
        "for(const u of c.ST.units('prima'))for(const i of u.items){t.add(i.prompt);i.hints.forEach(h=>t.add(h));t.add(i.explain);}"
        "console.log(JSON.stringify([...t]));")
    r = subprocess.run(['node', '-e', codice], capture_output=True, text=True, check=True)
    return json.loads(r.stdout)


def sintetizza(testo: str, dest: pathlib.Path) -> None:
    wav = dest.with_suffix('.wav')
    subprocess.run([str(PIPER), '-m', str(VOICE), '-f', str(wav), '--length-scale', '1.15'],
                   input=testo, text=True, check=True, capture_output=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wav), '-ac', '1', '-ar', '22050',
                    '-b:a', '24k', str(dest)], check=True)
    wav.unlink(missing_ok=True)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument('--forza', action='store_true', help='rigenera anche i file già presenti')
    a = ap.parse_args()
    if not VOICE.exists():
        print('manca il modello piper:', VOICE, file=sys.stderr)
        return 1
    AUDIO.mkdir(exist_ok=True)
    testi = sorted({t.strip() for t in FRASI + testi_studio() if t and t.strip()})
    mappa, nuovi = {}, 0
    for k, testo in enumerate(testi, 1):
        nome = slug(testo) + '.mp3'
        dest = AUDIO / nome
        if not dest.exists() or a.forza:
            sintetizza(testo, dest)
            nuovi += 1
        mappa[testo] = 'audio/' + nome
        if k % 25 == 0:
            print(f'{k}/{len(testi)}…', flush=True)
    MANIFEST.write_text(
        '// Generato da scripts/genera_audio.py: testi con voce registrata (piper, in locale).\n'
        'window.AUDIO = ' + json.dumps(mappa, ensure_ascii=False, indent=0, sort_keys=True) + ';\n',
        encoding='utf-8')
    pesi = sum(p.stat().st_size for p in AUDIO.glob('*.mp3'))
    print(f'{len(mappa)} voci, {nuovi} nuove, {pesi / 1024 / 1024:.1f} MB totali')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
