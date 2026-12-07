#!/usr/bin/env python3
"""Collaudo in Chromium headless: tutte le schede, percorsi giusti e sbagliati, layout mobile, prove PNG.
Uso: /usr/local/lib/hermes-agent/venv/bin/python tests/smoke_cdp.py"""
import asyncio, base64, json, pathlib, subprocess, sys, tempfile, time, urllib.request
import websockets
ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = str(next(pathlib.Path('/root/.hermes/tools').glob('chromium-*/chrome-linux64/chrome')))
URL = (ROOT / 'index.html').as_uri()
OUT = ROOT / 'tests' / 'out'; OUT.mkdir(exist_ok=True)

class CDP:
    def __init__(s, ws): s.ws, s.i, s.events = ws, 0, []
    async def send(s, m, p=None):
        s.i += 1; i = s.i
        await s.ws.send(json.dumps({'id': i, 'method': m, 'params': p or {}}))
        while True:
            msg = json.loads(await asyncio.wait_for(s.ws.recv(), 60))
            if msg.get('id') == i:
                if 'error' in msg: raise RuntimeError(f"{m}: {msg['error']}")
                return msg.get('result', {})
            s.events.append(msg)
    async def ev(s, expr):
        r = await s.send('Runtime.evaluate', {'expression': expr, 'awaitPromise': True, 'returnByValue': True, 'userGesture': True})
        if r.get('exceptionDetails'): raise RuntimeError(json.dumps(r['exceptionDetails'])[:900])
        v = r['result'].get('value'); return json.loads(v) if isinstance(v, str) and v[:1] in '{[' else v
    async def shot(s, name):
        r = await s.send('Page.captureScreenshot', {'format': 'png', 'captureBeyondViewport': True})
        (OUT / name).write_bytes(base64.b64decode(r['data'])); return str(OUT / name)

checks = []
def ok(n, c, x=None):
    checks.append((n, bool(c), x)); print(('PASS ' if c else 'FAIL ') + n + (f'  [{x}]' if x else ''))

async def jev(c, expr) -> dict:
    """Valuta un'espressione che produce JSON e la restituisce come dict."""
    v = await c.ev(expr)
    return json.loads(v) if isinstance(v, str) else v

LAYOUT = r"""(() => {
  const vw = window.innerWidth, sw = document.documentElement.scrollWidth;
  const small = [...document.querySelectorAll('button:not(.link):not(:disabled):not(.sc), input:not([type=checkbox])')].filter(b => b.offsetParent)
    .map(b => b.getBoundingClientRect()).filter(r => r.height < 44 || r.width < 40).length;
  const sc = [...document.querySelectorAll('.sc')].map(b => b.getBoundingClientRect().width);
  return JSON.stringify({vw, sw, small, scmin: sc.length ? Math.min(...sc) : 999});
})()"""

async def main():
    udd = tempfile.mkdtemp(prefix='logica-', dir='/root/.hermes/cache/scratch')
    p = subprocess.Popen([CHROME, '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
                          '--remote-debugging-port=0', f'--user-data-dir={udd}', URL], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        f = pathlib.Path(udd) / 'DevToolsActivePort'
        for _ in range(80):
            if f.exists() and f.read_text().strip(): break
            time.sleep(.25)
        port = int(f.read_text().split()[0])
        for _ in range(40):
            pages = json.load(urllib.request.urlopen(f'http://127.0.0.1:{port}/json/list'))
            ws = [t['webSocketDebuggerUrl'] for t in pages if t.get('type') == 'page' and 'index.html' in t.get('url', '')]
            if ws: break
            time.sleep(.25)
        async with websockets.connect(ws[0], max_size=50_000_000) as w:
            c = CDP(w)
            for d in ('Runtime.enable', 'Page.enable', 'Log.enable'): await c.send(d)
            await c.send('Emulation.setDeviceMetricsOverride', {'width': 390, 'height': 844, 'deviceScaleFactor': 2, 'mobile': True})
            await c.ev("localStorage.clear(); location.reload(); 1"); await asyncio.sleep(1)
            ok('home con 5 classi', await c.ev("document.querySelectorAll('.kid-card').length") == 5)
            ok('etichette neutre, nessun nome di minore', await c.ev("!/Benedetta|Greta/.test(document.body.innerText)"))
            await c.shot('01-home.png')
            L = await c.ev(LAYOUT); ok('home: nessun traboccamento a 390px', L['sw'] <= L['vw'], L)

            KIDS = [('prima', 'prima'), ('seconda', 'seconda'), ('terza', 'terza'), ('quarta', 'quarta'), ('quinta', 'quinta')]
            for kid, grade in KIDS:
                await c.ev(f"__app.kidHome('{kid}'); 1")
                nmodi = 3 if await c.ev(f"ST.units('{grade}').length > 0") else 2
                ok(f'{kid}: menu con {nmodi} strade', await c.ev("document.querySelectorAll('.mode-card').length") == nmodi)
                ok(f'{kid}: misto e scegli un gioco presenti', await c.ev("!!document.querySelector('#mix') && !!document.querySelector('#games')"))
                ok(f'{kid}: nessun gioco nel menu della classe', await c.ev("document.querySelectorAll('.cat-card').length") == 0)
                tts = await c.ev("!!document.querySelector('#autoread')")
                ok(f'{kid}: lettura ad alta voce solo nelle prime due', tts == (kid in ('prima', 'seconda')), tts)
                L = await c.ev(LAYOUT); ok(f'{kid}: menu senza traboccamenti e bersagli ≥ 44px', L['sw'] <= L['vw'] and not L['small'], L)
                await c.shot(f'02-menu-{kid}.png')
                await c.ev("document.querySelector('#games').click(); 1")
                ncat = await c.ev(f"__app.CATS.{grade}.length")
                ok(f'{kid}: «Scegli un gioco» con {ncat} giochi', await c.ev("document.querySelectorAll('.cat-card').length") == ncat)
                L = await c.ev(LAYOUT); ok(f'{kid}: elenco giochi senza traboccamenti e bersagli ≥ 44px', L['sw'] <= L['vw'] and not L['small'], L)
                await c.shot(f'02-giochi-{kid}.png')
                # un gioco scelto dall'elenco: «Menu» a fine giro riporta all'elenco dei giochi
                await c.ev("document.querySelector('.cat-card').click(); 1")
                for _ in range(6):
                    await c.ev("__app.correct(); document.querySelector('.next-btn').click(); 1")
                await c.ev("document.querySelector('#menu').click(); 1")
                ok(f'{kid}: dal gioco si torna all\'elenco dei giochi', await c.ev("document.querySelectorAll('.cat-card').length") == ncat)
                await c.ev("document.querySelector('.back').click(); 1")
                ok(f'{kid}: dall\'elenco si torna al menu della classe', await c.ev("!!document.querySelector('#games')"))
                cats = await c.ev(f"JSON.stringify(__app.CATS.{grade}.map(c => c.id))")
                for cat in cats:
                    await c.ev(f"__app.startSession('{kid}', Array(6).fill('{cat}')); 1")
                    seen_types, overflow, small = set(), [], 0
                    for step in range(6):
                        t = await c.ev("__app.S().ex.type"); seen_types.add(t)
                        L = await c.ev(LAYOUT)
                        if L['sw'] > L['vw']: overflow.append(step)
                        small = max(small, L['small'])
                        if step == 0: await c.shot(f'03-{kid}-{cat}.png')
                        if step in (1, 4):
                            # percorso sbagliato: esaurisce i tentativi e mostra la spiegazione
                            await c.ev(r"""(() => { const S = __app.S(), ex = S.ex;
                              for (let k = 0; k < 4 && !S.done; k++) {
                                if (ex.type === 'choice') { const b = [...document.querySelectorAll('.opt')].find((b, i) => i !== ex.answer && !b.disabled); b && b.click(); }
                                else if (ex.type === 'number') { document.querySelector('#num').value = ex.answer + 1; document.querySelector('.num-form .ok').click(); }
                                else if (ex.type === 'cell') { document.querySelector(`.rc[data-i="${(ex.answer + 1) % (ex.N*ex.N)}"]`).click(); }
                                else if (ex.type === 'sudoku') { S.values = ex.solution.map((v, i) => ex.puzzle[i] ? v : (v % ex.N) + 1); document.querySelector('#sud-check').click(); }
                              } return 1; })()""")
                            st = await jev(c, "JSON.stringify({done: __app.S().done, expl: !!document.querySelector('.feedback.explain'), hints: document.querySelectorAll('.hint').length})")
                            if not (st['done'] and st['expl']): ok(f'{kid}/{cat}: spiegazione dopo errori', False, st)
                            if step == 1: await c.shot(f'04-{kid}-{cat}-spiegazione.png')
                        else:
                            await c.ev("__app.correct(); 1")
                            if not await c.ev("__app.S().done && document.querySelector('.feedback').classList.contains('ok')"):
                                ok(f'{kid}/{cat}: risposta giusta accettata', False, step)
                        await c.ev("document.querySelector('.next-btn').click(); 1")
                    ok(f'{kid}/{cat}: 6 esercizi completati', await c.ev("!!document.querySelector('.card.end')"), seen_types)
                    if overflow: ok(f'{kid}/{cat}: traboccamento orizzontale', False, overflow)
                    if small: ok(f'{kid}/{cat}: bersagli < 44px', False, small)
                # allenamento misto
                await c.ev(f"__app.kidHome('{kid}'); document.querySelector('#mix').click(); 1")
                for _ in range(8):
                    await c.ev("__app.correct(); document.querySelector('.next-btn').click(); 1")
                ok(f'{kid}: allenamento misto da 8 completato', await c.ev("!!document.querySelector('.card.end')"))
                await c.shot(f'05-fine-{kid}.png')
                # livelli 4 e 7: risposta giusta, poi percorso sbagliato, layout e caselle
                for lv in (4, 7):
                    for cat in cats:
                        await c.ev(f"__app.DB().kids['{kid}'].cats['{cat}'].level = {lv}; __app.startSession('{kid}', Array(2).fill('{cat}')); 1")
                        lv_now = await c.ev("__app.S().level"); ok(f'{kid}/{cat}: parte dal livello {lv}', lv_now == lv, lv_now)
                        L = await c.ev(LAYOUT)
                        ok(f'{kid}/{cat} L{lv}: nessun traboccamento', L['sw'] <= L['vw'], L['sw'])
                        ok(f'{kid}/{cat} L{lv}: caselle ≥ 36px', L['scmin'] >= 36, L['scmin'])
                        await c.shot(f'06-l{lv}-{kid}-{cat}.png')
                        await c.ev("__app.correct(); 1")
                        ok(f'{kid}/{cat} L{lv}: risposta giusta accettata', await c.ev("__app.S().done && document.querySelector('.feedback').classList.contains('ok')"))
                        await c.ev("document.querySelector('.next-btn').click(); 1")
                        await c.ev(r"""(() => { const S = __app.S(), ex = S.ex;
                          for (let k = 0; k < 4 && !S.done; k++) {
                            if (ex.type === 'choice') { const b = [...document.querySelectorAll('.opt')].find((b, i) => i !== ex.answer && !b.disabled); b && b.click(); }
                            else if (ex.type === 'number') { document.querySelector('#num').value = ex.answer + 1; document.querySelector('.num-form .ok').click(); }
                            else if (ex.type === 'cell') { document.querySelector(`.rc[data-i="${(ex.answer + 1) % (ex.N*ex.N)}"]`).click(); }
                            else if (ex.type === 'sudoku') { S.values = ex.solution.map((v, i) => ex.puzzle[i] ? v : (v % ex.N) + 1); document.querySelector('#sud-check').click(); }
                          } return 1; })()""")
                        ok(f'{kid}/{cat} L{lv}: spiegazione dopo errori', await c.ev("!!document.querySelector('.feedback.explain')"))

            # persistenza e pagina genitori
            db1 = await c.ev("localStorage.getItem('logica.v1')")
            await c.ev("location.reload(); 1"); await asyncio.sleep(1)
            db2 = await c.ev("localStorage.getItem('logica.v1')")
            ok('progressi salvati dopo ricarica', db1 and db1 == db2)
            h = await c.ev("JSON.stringify(Object.fromEntries(Object.entries(__app.DB().kids).map(([k,v]) => [k, v.history.length])))")
            expected = {}
            for k, g in KIDS:
                expected[k] = 8 * int(await c.ev(f"__app.CATS.{g}.length")) + 8
            ok('storico registrato per tutte le 5 classi', all(h.get(k, 0) >= expected[k] for k, _ in KIDS),
               {'storico': h, 'minimo': expected})
            await c.ev("__app.parents(); 1")
            L = await c.ev(LAYOUT); ok('genitori: nessun traboccamento a 390px', L['sw'] <= L['vw'], L)
            rows_expected = sum([int(await c.ev(f"__app.CATS.{g}.length")) for _, g in KIDS])
            ok('genitori: righe per tutte le classi', await c.ev("document.querySelectorAll('.parent > .table-wrap:first-of-type tbody tr').length") == rows_expected, rows_expected)
            ok('genitori: tabella delle verifiche separata', await c.ev("document.querySelectorAll('.parent table').length") > 5)
            ok('genitori: 5 sezioni', await c.ev("document.querySelectorAll('section.parent').length") == 5)
            await c.shot('06-genitori.png')
            # ---------- effetti di feedback ----------
            await c.send('Emulation.setDeviceMetricsOverride', {'width': 390, 'height': 844, 'deviceScaleFactor': 2, 'mobile': True})
            await c.ev("window.__savedKids = JSON.stringify(__app.DB().kids); __app.DB().kids = {}; __app.fxEnabled(true); 1")  # livelli a 1, stato pulito
            ok('FX: motore presente', await c.ev("typeof window.FX === 'object' && !!__app.fxState()"))
            await c.ev("__app.startSession('prima', ['sequenze']); 1")
            ok('FX: 3 pallini della streak', await c.ev("document.querySelectorAll('.streak i').length") == 3)
            await c.ev("__app.correct(); 1")
            await asyncio.sleep(.12)  # lascia partire almeno un frame del burst
            st = await jev(c, "JSON.stringify(__app.fxState().last)")
            ok('FX: perfetto -> coriandoli per la prima', st['kind'] == 'perfect' and st['confetti'] and st['particles'] > 0, st)
            ok('FX: feedback ok resta sincrono', await c.ev("document.querySelector('.feedback').classList.contains('ok')"))
            ok('FX: canvas non intercetta i tap', await c.ev("getComputedStyle(document.getElementById('fx-canvas')).pointerEvents") == 'none')
            # Verifica di resa: conta i pixel non trasparenti davvero disegnati, non solo lo stato.
            px = int(await c.ev("""(() => { const c = document.getElementById('fx-canvas'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++; return n; })()"""))
            ok('FX: coriandoli visibili sul canvas', px > 100, px)
            await c.shot('09-fx-perfetto-prima.png')
            await c.ev("document.querySelector('.next-btn').click(); 1")
            ok('FX: tap su Avanti durante il burst', await c.ev("__app.S().i") == 1)
            # successo con aiutino: gratificazione sobria, nessun coriandolo
            await c.ev("__app.startSession('prima', ['sequenze']); document.querySelector('.hint-btn').click(); __app.correct(); 1")
            st = await jev(c, "JSON.stringify(__app.fxState().last)")
            ok('FX: con aiutino nessun coriandolo', st['kind'] == 'helped' and not st['confetti'] and st['particles'] == 0, st)
            await c.shot('09-fx-aiutino.png')
            # errore non finale: pausa + indizio, senza rimprovero rosso
            await c.ev("__app.startSession('prima', ['sequenze']); 1")
            await c.ev("""(() => { const S = __app.S(), ex = S.ex; const b = [...document.querySelectorAll('.opt')].find((x, i) => i !== ex.answer); b && b.click(); return 1; })()""")
            st = await jev(c, "JSON.stringify({think: !!document.querySelector('.card.ex.fx-think'), hints: document.querySelectorAll('.hint').length, color: getComputedStyle(document.querySelector('.feedback.no')).color, wrong: getComputedStyle(document.querySelector('.opt.wrong')).backgroundColor})")
            ok('FX: errore -> pausa e aiutino nuovo', st['think'] and st['hints'] == 1, st)
            ok('FX: niente rosso davanti alla bambina', st['color'] != 'rgb(214, 69, 69)' and st['wrong'] != 'rgb(253, 232, 232)', st)
            await asyncio.sleep(.12)
            await c.shot('09-fx-riflessione.png')
            # errori fino alla spiegazione: l'animazione sta sul ragionamento, non sulla casella
            await c.ev("""(() => { const S = __app.S(), ex = S.ex; for (let k = 0; k < 4 && !S.done; k++) { const b = [...document.querySelectorAll('.opt')].find((x, i) => i !== ex.answer && !x.disabled); b && b.click(); } return 1; })()""")
            ok('FX: spiegazione animata', await c.ev("!!document.querySelector('.feedback.explain.fx-explain')"))
            ok('FX: nessun pulse sulla casella rivelata', await c.ev("getComputedStyle(document.querySelector('.opt.reveal') || document.body).animationName") == 'none')
            await c.shot('09-fx-spiegazione.png')
            # A/B per la quarta: sobria (default) contro coriandoli forzati
            await c.ev("__app.startSession('quarta', ['successioni']); __app.correct(); 1")
            st = await jev(c, "JSON.stringify(__app.fxState().last)")
            ok('FX: quarta sobria di default', st['kind'] == 'perfect' and not st['confetti'] and st['particles'] == 0, st)
            await c.shot('09-fx-quarta-A-sobria.png')
            await c.ev("__app.fx('perfect', {grade:'quarta', confetti:true, origin: document.querySelector('.card.ex')}); 1")
            await asyncio.sleep(.12)
            await c.shot('09-fx-quarta-B-coriandoli.png')
            ok('FX: variante B genera particelle', await c.ev("__app.fxState().last.particles") > 0)
            # Registro per età: seconda festosa come la prima, terza sobria come la quarta.
            await c.ev("__app.startSession('seconda', ['sequenze']); __app.correct(); 1")
            st = await jev(c, "JSON.stringify(__app.fxState().last)")
            ok('FX: seconda vivace (coriandoli)', st['kind'] == 'perfect' and st['confetti'] and st['particles'] > 0, st)
            await c.ev("__app.startSession('terza', ['successioni']); __app.correct(); 1")
            st = await jev(c, "JSON.stringify(__app.fxState().last)")
            ok('FX: terza sobria (nessun coriandolo)', st['kind'] == 'perfect' and not st['confetti'] and st['particles'] == 0, st)
            await c.ev("__app.startSession('quinta', ['sistemi']); __app.correct(); 1")
            st = await jev(c, "JSON.stringify(__app.fxState().last)")
            ok('FX: quinta sobria (nessun coriandolo)', st['kind'] == 'perfect' and not st['confetti'] and st['particles'] == 0, st)
            # prefers-reduced-motion: solo colore, zero particelle
            await c.send('Emulation.setEmulatedMedia', {'features': [{'name': 'prefers-reduced-motion', 'value': 'reduce'}]})
            await c.ev("__app.startSession('prima', ['sequenze']); __app.correct(); 1")
            st = await jev(c, "JSON.stringify(__app.fxState().last)")
            ok('FX: reduced motion senza particelle', st['reduced'] and st['particles'] == 0, st)
            ok('FX: reduced motion mantiene il feedback', await c.ev("document.querySelector('.feedback').classList.contains('ok')"))
            await c.send('Emulation.setEmulatedMedia', {'features': []})
            # interruttore dalla UI: spento, persistente anche cambiando sessione
            await c.ev("__app.kidHome('prima'); document.querySelector('#fxon').click(); 1")
            ok('FX: interruttore spento marca il body', await c.ev("document.body.classList.contains('fx-off')"))
            await c.ev("__app.startSession('prima', ['sequenze']); __app.correct(); 1")
            st = await jev(c, "JSON.stringify(__app.fxState().last)")
            ok('FX: interruttore spento azzera gli effetti', not st['enabled'] and st['particles'] == 0, st)
            await c.ev("__app.kidHome('prima'); document.querySelector('#fxon').click(); 1")
            ok('FX: interruttore riacceso', await c.ev("!document.body.classList.contains('fx-off')"))
            await c.ev("__app.startSession('prima', ['sequenze']); 1")
            L = await c.ev(LAYOUT)
            ok('FX: nessun traboccamento a 390px', L['sw'] <= L['vw'], L)
            ok('FX: contatore effetti', await c.ev("__app.fxState().count") > 0)
            # Ridà al controllo desktop i livelli a 4 impostati dai cicli precedenti.
            await c.ev("__app.DB().kids = JSON.parse(window.__savedKids); 1")
            # desktop
            await c.send('Emulation.setDeviceMetricsOverride', {'width': 1280, 'height': 900, 'deviceScaleFactor': 1, 'mobile': False})
            await c.ev("__app.DB().kids['quarta'].cats['sudoku'].level = 4; __app.startSession('quarta', ['sudoku']); 1"); await c.shot('08-desktop-sudoku-9.png')

            errs = [e for e in c.events if e.get('method') == 'Runtime.exceptionThrown'
                    or (e.get('method') == 'Runtime.consoleAPICalled' and e['params']['type'] in ('error', 'warning'))
                    or (e.get('method') == 'Log.entryAdded' and e['params']['entry']['level'] == 'error')]
            ok('nessun errore in console', not errs, json.dumps(errs)[:600])
    finally:
        p.kill()
    bad = [n for n, c, _ in checks if not c]
    print(f"\n{len(checks) - len(bad)}/{len(checks)} verifiche passate")
    sys.exit(1 if bad else 0)
asyncio.run(main())
