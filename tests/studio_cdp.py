#!/usr/bin/env python3
"""Collaudo della sezione Studio: unità, capitoli, verifica con voto, ripasso dilazionato,
ripresa della verifica interrotta, foglio stampabile, report genitori, layout mobile.
Uso: /usr/local/lib/hermes-agent/venv/bin/python tests/studio_cdp.py"""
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

LAYOUT = r"""(() => {
  const vw = window.innerWidth, sw = document.documentElement.scrollWidth;
  return JSON.stringify({vw, sw});
})()"""

async def sbaglia(c):
    """Clicca un'opzione sbagliata ancora attiva, o scrive un numero sbagliato."""
    await c.ev("""(() => {
      const S = __app.S(), ex = S.ex;
      if (ex.type === 'choice') {
        const b = [...document.querySelectorAll('.opt')].find(o => !o.disabled && Number(o.dataset.i) !== ex.answer);
        if (b) b.click();
      } else if (ex.type === 'number') {
        document.querySelector('#num').value = ex.answer + 1;
        document.querySelector('.num-form .ok').click();
      }
      return 1;
    })()""")

async def rispondi(c, giusto):
    """Risponde all'esercizio corrente, giusto o sbagliato che sia."""
    if giusto:
        await c.ev("__app.correct(); 1")
    else:
        await c.ev("""(() => {
          const S = __app.S(), ex = S.ex;
          if (ex.type === 'choice') document.querySelectorAll('.opt')[(ex.answer + 1) % ex.options.length].click();
          else if (ex.type === 'number') { document.querySelector('#num').value = ex.answer + 1; document.querySelector('.num-form .ok').click(); }
          return 1;
        })()""")

async def main():
    udd = tempfile.mkdtemp(prefix='studio-', dir='/root/.hermes/cache/scratch')
    p = subprocess.Popen([CHROME, '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
                          '--remote-debugging-port=0', f'--user-data-dir={udd}', URL], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        f = pathlib.Path(udd) / 'DevToolsActivePort'
        for _ in range(80):
            if f.exists() and f.read_text().strip(): break
            time.sleep(.25)
        port = int(f.read_text().split()[0])
        ws = []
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

            # Il pulsante Studio compare solo dove ci sono unità (prima e quarta).
            await c.ev("__app.kidHome('quarta'); 1")
            ok('quarta: pulsante Studio presente', await c.ev("!!document.querySelector('#studio')"))
            for g in ('seconda', 'terza', 'quinta'):
                await c.ev(f"__app.kidHome('{g}'); 1")
                ok(f'{g}: nessun pulsante Studio', await c.ev("!document.querySelector('#studio')"))

            # Prima elementare: tutto in stampatello; le altre classi no.
            await c.ev("__app.kidHome('prima'); 1")
            ok('prima: stampatello forzato', await c.ev("getComputedStyle(document.body).textTransform") == 'uppercase')
            ok('prima: le etichette escono in maiuscolo', await c.ev("getComputedStyle(document.querySelector('.bar h2')).textTransform") == 'uppercase')
            await c.ev("__app.startSession('prima', ['sequenze']); 1")
            ok('prima: anche gli esercizi in stampatello', await c.ev("getComputedStyle(document.querySelector('.prompt')).textTransform") == 'uppercase')
            # La voce esce dagli mp3 registrati, non da un servizio.
            await c.ev("__app.kidHome('prima'); document.querySelector('#studio').click(); document.querySelector('[data-vista=tutti]').click(); document.querySelectorAll('.unit-card[data-kind=\"quiz\"]')[0].click(); document.querySelector('#rip').click(); 1")
            atteso = await c.ev("!!window.AUDIO && !!window.AUDIO[__app.S().ex.prompt]")
            ok('prima: la domanda ha un mp3 registrato', atteso)
            await c.ev("document.querySelector('.say').click(); 1"); await asyncio.sleep(.4)
            src = await c.ev("(document.querySelector('audio') || {}).src")
            ok('prima: l’audio parte dal file, non dal servizio', bool(src) and '/audio/' in src, src)
            await c.ev("__app.kidHome('quarta'); 1")
            ok('quarta: nessuno stampatello', await c.ev("getComputedStyle(document.body).textTransform") == 'none')
            await c.ev("__app.home(); 1")
            ok('home: nessuno stampatello', await c.ev("getComputedStyle(document.body).textTransform") == 'none')

            await c.ev("__app.kidHome('quarta'); document.querySelector('#studio').click(); document.querySelector('[data-vista=tutti]').click(); 1")
            n_unit = await c.ev("document.querySelectorAll('.unit-card[data-unit]').length")
            ok('tutte le unità raggiungibili', n_unit == await c.ev("ST.units('quarta').length") and n_unit >= 12, n_unit)
            await c.ev("document.querySelector('[data-vista=settimana]').click(); 1")
            giorni = await c.ev("[...document.querySelectorAll('.day')].map(d => d.dataset.day)")
            ok('una card per ogni giorno della settimana', len(giorni) == 5, giorni)
            ok('i cinque giorni vanno da lunedì a venerdì', await c.ev("""(() => [...document.querySelectorAll('.day')]
              .every((x, i) => new Date(x.dataset.day + 'T12:00:00').getDay() === i + 1))()"""))
            ok('un solo giorno marcato «oggi»', await c.ev("document.querySelectorAll('.day.oggi').length") == 1)
            ok('un giorno senza lezioni lo dice', await c.ev("""(() => [...document.querySelectorAll('.day')]
              .every(d => !!d.querySelector('.unit-card') || !!d.querySelector('.day-empty')))()"""))
            ok('ogni lezione sta nel giorno della sua data', await c.ev("""(() => [...document.querySelectorAll('.unit-card[data-unit]')]
              .every(card => {
                const day = card.closest('.day');
                if (!day) return !!card.closest('.past');
                const d = ST.dataDi(ST.unitById('quarta', card.dataset.unit));
                return !!d && ST.isoD(d) === day.dataset.day;
              }))()"""))
            ok('le lezioni fuori settimana stanno sotto «Settimane passate»', await c.ev("""(() => {
              const dentro = new Set([...document.querySelectorAll('.day')].map(d => d.dataset.day));
              return [...document.querySelectorAll('.past .unit-card[data-unit]')]
                .every(card => {
                  const d = ST.dataDi(ST.unitById('quarta', card.dataset.unit));
                  return !d || !dentro.has(ST.isoD(d));
                });
            })()"""))
            ok('le passate dichiarano la data del registro', await c.ev("[...document.querySelectorAll('.past .unit-meta')].every(e => /registro/.test(e.textContent))"))
            ok('alcune unità rimandano alla pagina del libro', await c.ev("[...document.querySelectorAll('.unit-meta')].some(e => /libro p\\./.test(e.textContent))"))
            cap_n = await c.ev("document.querySelectorAll('.unit-card.cap').length")
            ok('compito di capitolo per ogni materia', cap_n == await c.ev("ST.materie('quarta').length"), cap_n)
            L = await c.ev(LAYOUT); ok('settimana: nessun traboccamento a 390px', L['sw'] <= L['vw'], L)
            await c.shot('20-studio-settimana.png')

            # Dal giorno si parte subito: «Ripassa» con aiutini, «Verifica» senza.
            # Le schede «pratica» hanno altri pulsanti (scheda offline, niente verifica):
            # per i controlli su Ripassa/Verifica si prende una lezione quiz.
            oggi_unit = await c.ev("document.querySelector('.day .unit-card[data-kind=\"quiz\"]')?.dataset.unit || 'nessuna'")
            if oggi_unit != 'nessuna':
                await c.ev(f"document.querySelector('.day .unit-card[data-unit=\"{oggi_unit}\"] [data-rip]').click(); 1")
                ok('dal giorno: «Ripassa» parte su quella lezione', await c.ev("__app.S() && __app.S().list[0].unit.id") == oggi_unit, oggi_unit)
                ok('dal giorno: il ripasso ha gli aiutini', await c.ev("!!document.querySelector('.hint-btn')"))
                await c.ev("__app.studioHome('quarta'); 1")
                await c.ev(f"document.querySelector('.unit-card[data-unit=\"{oggi_unit}\"] [data-ver]').click(); 1")
                ok('dal giorno: «Verifica» parte senza aiutini', await c.ev("__app.S() && !__app.S().hints && __app.S().list[0].unit.id") == oggi_unit, oggi_unit)
                await c.ev("__app.studioHome('quarta'); 1")
                await c.ev(f"document.querySelector('.unit-card[data-unit=\"{oggi_unit}\"] .unit-title').click(); 1")
                ok('toccando la lezione si apre il suo dettaglio', await c.ev("!!document.querySelector('#rip') && !!document.querySelector('#ver')"))
            else:
                # Settimana senza lezioni: non è un errore, si prosegue dall'archivio.
                ok('settimana senza lezioni: controlli del giorno non applicabili', True)
                await c.ev("document.querySelector('[data-vista=tutti]').click(); 1")
                oggi_unit = await c.ev("ST.units('quarta')[0].id")
                await c.ev(f"document.querySelector('.unit-card[data-unit=\"{oggi_unit}\"] [data-rip]').click(); 1")
                ok('archivio: «Ripassa» parte su una lezione', await c.ev("__app.S() && __app.S().list[0].unit.id") == oggi_unit, oggi_unit)
                await c.ev("__app.studioHome('quarta'); document.querySelector('[data-vista=tutti]').click(); 1")
                await c.ev(f"document.querySelector('.unit-card[data-unit=\"{oggi_unit}\"] [data-ver]').click(); 1")
                ok('archivio: «Verifica» parte senza aiutini', await c.ev("__app.S() && !__app.S().hints && __app.S().list[0].unit.id") == oggi_unit, oggi_unit)
            await c.ev("__app.studioHome('quarta'); document.querySelector('[data-vista=tutti]').click(); 1")
            await c.shot('20b-studio-unita.png')

            # Unità: pagina del libro, tre modi, link stampa.
            # Anche qui: una scheda pratica non ha il foglio stampabile né il compito di capitolo.
            await c.ev("[...document.querySelectorAll('.unit-card[data-kind=\"quiz\"]')].find(e => /libro p\\./.test(e.textContent)).click(); 1")
            ok('unità: pagina del libro indicata', await c.ev("/Libro: p\\./.test(document.querySelector('.card').textContent)"))
            ok('unità: link al foglio stampabile', await c.ev("/stampa\\.html\\?g=quarta&u=/.test(document.querySelector('a.link').getAttribute('href'))"))
            ok('unità: pulsante compito di capitolo', await c.ev("!!document.querySelector('#cap')"))
            await c.ev("document.querySelector('#rip').click(); 1")
            ok('ripasso: etichetta nell’intestazione', await c.ev("/ripasso/.test(document.querySelector('.lvl').textContent)"))
            ok('ripasso: aiutino presente', await c.ev("!!document.querySelector('.hint-btn')"))
            await c.ev("document.querySelector('.hint-btn').click(); 1")
            ok('ripasso: l’aiutino compare', await c.ev("document.querySelectorAll('.hint').length") >= 1)
            ok('ripasso: nessun voto a metà', await c.ev("!document.querySelector('.grade')"))
            await c.shot('21-studio-ripasso.png')

            # Regressione: un ripasso concluso con le rivelazioni deve arrivare alla fine.
            await c.ev("__app.studioHome('quarta'); document.querySelector('[data-vista=tutti]').click(); document.querySelectorAll('.unit-card[data-kind=\"quiz\"]')[0].click(); document.querySelector('#rip').click(); 1")
            ok('ripasso: sei esercizi tutti diversi', await c.ev("new Set(__app.S().list.map(x => x.item.id)).size") == 6)
            for k in range(6):
                for _ in range(3):
                    await sbaglia(c)
                    await asyncio.sleep(.12)
                await c.ev("document.querySelector('.next-btn').click(); 1"); await asyncio.sleep(.25)
            ok('ripasso con rivelazioni: la schermata finale arriva', await c.ev("/Ripasso fatto/.test(document.body.innerText)"))
            ok('ripasso con rivelazioni: elenco completo', await c.ev("document.querySelectorAll('.res li').length") == 6)
            await c.shot('21b-studio-ripasso-fine.png')

            # Verifica: 8 esercizi, 6 giusti e 2 sbagliati, un solo tentativo.
            await c.ev("__app.studioHome('quarta'); document.querySelector('[data-vista=tutti]').click(); 1")
            await c.ev("document.querySelectorAll('.unit-card[data-kind=\"quiz\"]')[1].click(); document.querySelector('#ver').click(); 1")
            ok('verifica: nessun pulsante aiutino', await c.ev("!document.querySelector('.hint-btn')"))
            ok('verifica: etichetta “verifica”', await c.ev("/verifica/.test(document.querySelector('.lvl').textContent)"))
            opts = await c.ev("[...document.querySelectorAll('.opts button')].map(b => b.innerText.trim())")
            ok('verifica: opzioni leggibili (niente object Object)', bool(opts) and not any('object Object' in t for t in opts), opts)
            ok('verifica: 8 esercizi in elenco', await c.ev("__app.S().list.length") == 8)
            ok('verifica: esercizi tutti diversi', await c.ev("new Set(__app.S().list.map(x => x.item.id)).size") == 8)
            ok('verifica: in corso, segnata per la ripresa', await c.ev("!!__app.DB().kids['quarta'].studio[__app.S().list[0].unit.id].open"))
            await c.shot('22-studio-verifica.png')
            for k in range(8):
                await rispondi(c, k < 6)
                await asyncio.sleep(.25)
                if k == 0:
                    await asyncio.sleep(1.5)
                    conta = await c.ev("document.querySelector('.count').textContent")
                    ok('verifica: non avanza da sola', str(conta).startswith('1/'), conta)
                await c.ev("document.querySelector('.next-btn').click(); 1")
                await asyncio.sleep(.25)
            ok('verifica: schermata di voto', await c.ev("!!document.querySelector('.grade')"))
            voto = await c.ev("Number(document.querySelector('.grade b').textContent)")
            sid = await c.ev("__app.S().list[0].unit.id")
            rec = await c.ev(f"JSON.stringify(__app.DB().kids['quarta'].studio['{sid}'] || {{}})")
            rec = json.loads(rec) if isinstance(rec, str) else (rec or {})
            ok('verifica: voto coerente con 6 su 8', 7 <= voto <= 8, voto)
            ok('verifica: elenco “da ripassare”', await c.ev("document.querySelectorAll('.res li').length") == 2)
            ok('verifica: voto salvato nel dispositivo', rec.get('last') == voto, rec.get('last'))
            ok('verifica: due esercizi in coda di ripasso', len(rec.get('later') or {}) == 2, rec.get('later'))
            ok('verifica: chiusa, niente più ripresa', 'open' not in rec)
            L = await c.ev(LAYOUT); ok('voto: nessun traboccamento a 390px', L['sw'] <= L['vw'], L)
            await c.shot('23-studio-voto.png')
            ok('voto: “riprova” presente', await c.ev("!!document.querySelector('#again')"))
            await c.ev("__app.studioHome('quarta'); document.querySelector('[data-vista=tutti]').click(); document.querySelectorAll('.unit-card[data-kind=\"quiz\"]')[1].click(); 1")
            ok('unità già verificata oggi: lo dice', await c.ev("/già fatta oggi/.test(document.querySelector('#ver').textContent)"))

            # Ripresa di una verifica lasciata a metà.
            await c.ev("__app.studioHome('quarta'); document.querySelector('[data-vista=tutti]').click(); document.querySelectorAll('.unit-card[data-kind=\"quiz\"]')[2].click(); 1")
            await c.ev("document.querySelector('#ver').click(); 1")
            await rispondi(c, True); await asyncio.sleep(.25)
            await c.ev("document.querySelector('.next-btn').click(); 1"); await asyncio.sleep(.3)
            await rispondi(c, False); await asyncio.sleep(.4)
            await c.ev("__app.studioHome('quarta'); document.querySelector('[data-vista=tutti]').click(); 1")
            interrotta = await c.ev("document.querySelectorAll('.unit-card[data-kind=\"quiz\"]')[2].dataset.unit")
            ok('home: badge “riprendi” sull’unità interrotta',
               await c.ev(f"!!document.querySelector('.unit-card[data-unit=\"{interrotta}\"] .badge:not(.due)')"))
            await c.ev("document.querySelectorAll('.unit-card[data-kind=\"quiz\"]')[2].click(); 1")
            ok('unità: pulsante di ripresa', await c.ev("!!document.querySelector('#reso')"))
            await c.ev("document.querySelector('#reso').click(); 1")
            ok('ripresa: si riparte dal punto giusto', await c.ev("__app.S().i") == 2)
            ok('ripresa: risposte già date conservate', await c.ev("__app.S().results.length") == 2)
            ok('ripresa: opzioni leggibili', await c.ev("[...document.querySelectorAll('.opt')].every(b => b.innerText.trim() && !/undefined/.test(b.innerText))"))
            await c.shot('25-studio-ripresa.png')

            # Ripasso dilazionato: un esercizio scaduto compare e, risolto, esce.
            await c.ev("""(() => {
              const k = __app.DB().kids['quarta'], sid = 'b-possessivi';
              k.studio[sid] = k.studio[sid] || { n: 0, best: 0, last: 0 };
              const it = __app.ST.unitById('quarta', sid).items[0].id;
              k.studio[sid].later = { [it]: { s: 0, d: '2000-01-01' } };
              __app.studioHome('quarta'); return 1;
            })()""")
            ok('home: pulsante “da ripassare oggi”', await c.ev("!!document.querySelector('#due')"))
            ok('home: badge sull’unità con esercizi scaduti', await c.ev("!!document.querySelector('.badge.due')"))
            await c.shot('26-studio-da-ripassare.png')
            await c.ev("document.querySelector('#due').click(); 1")
            ok('ripasso dilazionato: sessione con l’esercizio scaduto', await c.ev("__app.S().list.length") == 1)
            ok('ripasso dilazionato: aiutini attivi', await c.ev("!!document.querySelector('.hint-btn')"))
            await c.ev("__app.correct(); 1"); await asyncio.sleep(.8)
            ok('ripasso dilazionato: superato, esce dalla coda', await c.ev("__app.ST.due(__app.DB().kids['quarta'].studio).length") == 0)

            # Ripasso da fare oggi: le scelte multiple devono avere testo (non undefined).
            await c.ev("""(() => {
              const k = __app.DB().kids['quarta'], sid = 'b-possessivi';
              const it = __app.ST.unitById('quarta', sid).items.find((x) => x.type === 'choice');
              k.studio[sid] = k.studio[sid] || { n: 0, best: 0, last: 0 };
              k.studio[sid].later = { [it.id]: { s: 0, d: '2000-01-01' } };
              __app.studioHome('quarta'); document.querySelector('#due').click(); return 1;
            })()""")
            await asyncio.sleep(.35)
            ok('ripasso oggi: opzioni con testo', await c.ev("[...document.querySelectorAll('.opt')].length >= 2 && [...document.querySelectorAll('.opt')].every(b => b.innerText.trim() && !/undefined/.test(b.innerText))"))
            await c.ev("__app.correct(); 1"); await asyncio.sleep(.5)
            await c.ev("document.querySelector('.next-btn').click(); 1"); await asyncio.sleep(.3)

            # Compito di fine capitolo: 10 esercizi da più unità, voto sul compito, non su una unità.
            await c.ev("__app.studioHome('quarta'); 1")
            primaCap = await c.ev("Object.fromEntries(Object.entries(__app.DB().kids['quarta'].studio).filter(([k, r]) => !k.startsWith('cap:') && (r.n || 0) > 0).map(([k, r]) => [k, r.n || 0]))")
            await c.ev("document.querySelector('.cap[data-mid=mate]').click(); 1")
            await asyncio.sleep(.3)
            unitaCap = await c.ev("[...new Set(__app.S().list.map(x => x.unit.id))].length")
            ok('compito: esercizi da più unità', unitaCap >= 2, unitaCap)
            ok('compito: 10 esercizi', await c.ev("__app.S().list.length") == 10)
            for _ in range(10):
                await c.ev("__app.correct(); 1"); await asyncio.sleep(.25)
                await c.ev("document.querySelector('.next-btn').click(); 1"); await asyncio.sleep(.25)
            dopoCap = await c.ev("Object.fromEntries(Object.entries(__app.DB().kids['quarta'].studio).filter(([k, r]) => !k.startsWith('cap:') && (r.n || 0) > 0).map(([k, r]) => [k, r.n || 0]))")
            ok('compito: nessuna unità modificata', json.dumps(primaCap) == json.dumps(dopoCap))
            ok('compito: voto salvato sul compito', await c.ev("__app.DB().kids['quarta'].studio['cap:mate'] && __app.DB().kids['quarta'].studio['cap:mate'].n === 1 && __app.DB().kids['quarta'].studio['cap:mate'].best === 10"))
            ok('compito: schermata di fine corretta', await c.ev("/Compito di fine capitolo/.test(document.body.innerText) && !/Riprova la verifica/.test(document.body.innerText)"))
            await c.shot('26b-studio-capito.png')

            # Unità «Gli amici del 10»: il proprio id apre proprio lei.
            ok('unità amici: cliccabile e se stessa', await c.ev("__app.ST.unitById('prima', 'p-amici').id === 'p-amici'"))
            # Scheda pratica: i passi sono azioni, non domande.
            await c.ev("__app.praticaScreen('prima', __app.ST.unitById('prima', 'p-psicomotoria')); 1")
            ok('scheda pratica: passi senza domande', await c.ev("[...document.querySelectorAll('.checklist .check span')].every(s => !s.textContent.trim().endsWith('?'))"))

            # Foglio stampabile.
            await c.ev("location.href = new URL('stampa.html?g=quarta&u=b-frazioni', location.href).href; 1")
            await asyncio.sleep(1.5)
            ok('stampa: otto esercizi sul foglio', await c.ev("document.querySelectorAll('#foglio ol > li').length") == 8)
            ok('stampa: griglia di correzione con otto righe', await c.ev("document.querySelectorAll('#foglio table tbody tr').length") == 8)
            ok('stampa: origine dichiarata', await c.ev("/registro/.test(document.querySelector('#foglio').textContent)"))
            ok('stampa: quarta senza stampatello', await c.ev("getComputedStyle(document.body).textTransform") == 'none')
            await c.shot('27-studio-stampa.png')

            # Torno alla palestra per il report genitori.
            await c.ev("location.href = new URL('index.html', location.href).href; 1")
            await asyncio.sleep(1.5)

            # Report per i genitori.
            await c.ev("__app.parents(); 1")
            ok('genitori: sezione Studio', await c.ev("/Studio: verifiche/.test(document.body.innerText)"))
            ok('genitori: colonna “da ripassare”', await c.ev("/Da ripassare/.test(document.body.innerText)"))
            ok('genitori: registro citato', await c.ev("/Le unità seguono il registro/.test(document.body.innerText)"))
            ok('genitori: voto visibile', await c.ev("/\\/10/.test(document.body.innerText)"))
            await c.shot('24-studio-genitori.png')

            # Azzeramento: anche i voti spariscono.
            await c.ev("__app.kidHome('quarta'); __app.DB().kids['quarta'].studio = {}; __app.studioHome('quarta'); document.querySelector('[data-vista=tutti]').click(); 1")
            ok('senza voti l’unità invita a provare', await c.ev("/da provare/.test(document.body.innerText)"))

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
