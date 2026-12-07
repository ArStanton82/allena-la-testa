#!/usr/bin/env python3
"""Verifica la pagina pubblicata su GitHub Pages: 5 classi, livelli 4 e 7 e sudoku 9x9.
Da lanciare DOPO il push (prima la pagina serve ancora la versione vecchia).
Uso: /usr/local/lib/hermes-agent/venv/bin/python tests/live_check.py
     LOGICA_URL=file:///percorso/index.html ... (collaudo locale prima del push)"""
import asyncio, json, os, pathlib, subprocess, tempfile, time, urllib.request
import websockets

CHROME = str(next(pathlib.Path('/root/.hermes/tools').glob('chromium-*/chrome-linux64/chrome')))
# LOGICA_URL permette di collaudare lo script sul file locale prima del push.
URL = os.environ.get('LOGICA_URL') or ('https://arstanton82.github.io/allena-la-testa/?v=' + str(int(time.time())))
BAD = []


def ok(name, cond, extra=None):
    print(('PASS ' if cond else 'FAIL ') + name + (f'  [{extra}]' if extra else ''))
    if not cond:
        BAD.append(name)


async def main():
    udd = tempfile.mkdtemp(prefix='live-', dir='/root/.hermes/cache/scratch')
    p = subprocess.Popen([CHROME, '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
                          '--remote-debugging-port=0', f'--user-data-dir={udd}', URL],
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        f = pathlib.Path(udd) / 'DevToolsActivePort'
        for _ in range(120):
            if f.exists() and f.read_text().strip():
                break
            time.sleep(.25)
        port = int(f.read_text().split()[0])
        ws = None
        for _ in range(60):
            pages = json.load(urllib.request.urlopen(f'http://127.0.0.1:{port}/json/list'))
            cand = [t['webSocketDebuggerUrl'] for t in pages if t.get('type') == 'page'
                    and ('github.io' in t.get('url', '') or 'index.html' in t.get('url', ''))]
            if cand:
                ws = cand[0]
                break
            time.sleep(.25)
        async with websockets.connect(ws, max_size=50_000_000) as w:
            i = [0]

            async def jev(expr) -> dict:
                v = await ev(expr)
                return json.loads(v) if isinstance(v, str) else v

            async def ev(expr):
                i[0] += 1
                await w.send(json.dumps({'id': i[0], 'method': 'Runtime.evaluate',
                                         'params': {'expression': expr, 'awaitPromise': True, 'returnByValue': True}}))
                while True:
                    m = json.loads(await asyncio.wait_for(w.recv(), 60))
                    if m.get('id') == i[0]:
                        r = m.get('result', {}).get('result', {})
                        v = r.get('value')
                        return json.loads(v) if isinstance(v, str) and v[:1] in '{[' else v

            await asyncio.sleep(4)
            ok('pagina live caricata', await ev("document.querySelectorAll('.kid-card').length") == 5)
            ok('cinque etichette neutre', await ev("[...document.querySelectorAll('.kid-name')].map(e=>e.textContent).join('|')")
               == 'Prima elementare|Seconda elementare|Terza elementare|Quarta elementare|Quinta elementare')
            ok('nessun nome di minore nella pagina', await ev("!/Benedetta|Greta/.test(document.body.innerText)"))
            ok('home: link al repository GitHub', await ev("document.querySelector('.foot a.repo')?.href") == 'https://github.com/ArStanton82/allena-la-testa')
            ok('PWA: manifest collegato', (await ev("document.querySelector('link[rel=manifest]')?.href") or '').endswith('/manifest.webmanifest'))
            ok('sette tacche di livello nel codice', await ev(
                "__app.startSession('quarta', Array(2).fill('sudoku')); document.querySelector('.lvl').textContent") == 'livello ★☆☆☆☆☆☆')
            # Seconda: lettura ad alta voce attiva; Terza: no.
            await ev("__app.kidHome('seconda'); 1")
            ok('seconda: interruttore lettura ad alta voce', await ev("!!document.querySelector('#autoread')"))
            await ev("__app.kidHome('terza'); 1")
            ok('terza: nessuna lettura ad alta voce', await ev("!document.querySelector('#autoread')"))
            # Quinta: il livello 4 apre il sudoku 9x9 come la quarta.
            await ev("__app.gamesHome('quinta'); __app.DB().kids['quinta'].cats['sudoku'].level = 4;"
                     "__app.startSession('quinta', Array(2).fill('sudoku')); 1")
            ok('quinta: livello 4 attivo', await ev("__app.S().level") == 4)
            ok('quinta: sudoku 9x9', await ev("__app.S().ex.N === 9 && __app.S().ex.puzzle.filter(Boolean).length <= 30"))
            ok('quinta: 81 caselle in pagina', await ev("document.querySelectorAll('.sc').length") == 81)
            # Quarta: invariata rispetto alla versione pubblicata in precedenza.
            await ev("__app.DB().kids['quarta'].cats['sudoku'].level = 4; __app.kidHome('quarta');"
                     "__app.startSession('quarta', Array(2).fill('sudoku')); 1")
            ok('quarta: livello 4 attivo', await ev("__app.S().level") == 4)
            ok('quarta: sudoku 9x9', await ev("__app.S().ex.N === 9 && __app.S().ex.puzzle.filter(Boolean).length <= 30"))
            spells = await ev("document.querySelectorAll('.sc').length")
            ok('81 caselle in pagina', spells == 81, spells)
            # Quarta: livello 7, con meno numeri dati ma sempre soluzione unica.
            await ev("__app.DB().kids['quarta'].cats['sudoku'].level = 7;"
                     "__app.startSession('quarta', Array(2).fill('sudoku')); 1")
            ok('quarta: livello 7 attivo', await ev("__app.S().level") == 7)
            ok('quarta: sudoku 9x9 più difficile', await ev(
                "__app.S().ex.N === 9 && __app.S().ex.puzzle.filter(Boolean).length <= 28"))
            ok('quarta L7: 81 caselle in pagina', await ev("document.querySelectorAll('.sc').length") == 81)
            ok('nessun traboccamento', await ev("document.documentElement.scrollWidth <= window.innerWidth"))
            ok('motore effetti caricato', await ev("typeof window.FX === 'object' && !!__app.fxState()"))
            await ev("__app.startSession('prima', ['sequenze']); __app.correct(); 1")
            st = await jev("JSON.stringify(__app.fxState().last)")
            ok('coriandoli sul perfetto (prima)', st['kind'] == 'perfect' and st['confetti'] and st['particles'] > 0, st)
            await ev("__app.startSession('seconda', ['sequenze']); __app.correct(); 1")
            st = await jev("JSON.stringify(__app.fxState().last)")
            ok('coriandoli sul perfetto (seconda)', st['kind'] == 'perfect' and st['confetti'] and st['particles'] > 0, st)
            ok('3 pallini della streak', await ev("document.querySelectorAll('.streak i').length") == 3)
            # Sezione Studio servita dalla pagina pubblicata.
            await ev("__app.kidHome('quarta'); 1")
            ok('quarta: tre strade (misto, studio, scegli un gioco)', await ev(
                "['mix','studio','games'].every(i => document.querySelector('#' + i)) && document.querySelectorAll('.mode-card').length === 3"))
            await ev("document.querySelector('#games').click(); 1")
            ok('quarta: elenco dei giochi', await ev("document.querySelectorAll('.cat-card').length") == await ev("__app.CATS.quarta.length"))
            ok('font della pagina servito', await ev("document.fonts.check('600 20px Fredoka')"))
            await ev("__app.kidHome('quarta'); document.querySelector('#studio').click(); document.querySelector('[data-vista=tutti]').click(); 1")
            n_un = await ev("document.querySelectorAll('.unit-card[data-unit]').length")
            ok('studio: unità pubblicate', n_un == await ev("ST.units('quarta').length") and n_un >= 12, n_un)
            ok('studio: compiti di capitolo', await ev("document.querySelectorAll('.unit-card.cap').length") == await ev("ST.materie('quarta').length"))
            ok('studio: pagine del libro', await ev("[...document.querySelectorAll('.unit-meta')].some(e => /libro p\\./.test(e.textContent))"))
            await ev("document.querySelectorAll('.unit-card[data-kind=\"quiz\"]')[0].click(); document.querySelector('#ver').click(); 1")
            ok('studio: verifica da 8 esercizi', await ev("__app.S().list.length") == 8)
            ok('studio: nessun aiutino in verifica', await ev("!document.querySelector('.hint-btn')"))
            await ev("for (let k = 0; k < 8; k++) { __app.correct(); } 1")
    finally:
        p.kill()
    print('OK' if not BAD else 'FALLITI: ' + ', '.join(BAD))
    raise SystemExit(1 if BAD else 0)

asyncio.run(main())
