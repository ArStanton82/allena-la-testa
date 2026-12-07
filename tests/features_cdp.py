#!/usr/bin/env python3
"""Collaudo delle funzioni aggiunte: «Oggi», premi, profili, filtri, pratica,
ripresa generale, segnalazioni, backup JSON e PWA offline.
Uso: /usr/local/lib/hermes-agent/venv/bin/python tests/features_cdp.py"""
import asyncio, json, pathlib, socket, subprocess, sys, tempfile, time, urllib.request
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
        (OUT / name).write_bytes(__import__('base64').b64decode(r['data'])); return str(OUT / name)


checks = []
def ok(n, c, x=None):
    checks.append((n, bool(c), x)); print(('PASS ' if c else 'FAIL ') + n + (f'  [{x}]' if x else ''))


LAYOUT = r"""(() => {
  const vw = window.innerWidth, sw = document.documentElement.scrollWidth;
  const small = [...document.querySelectorAll('button:not(.link):not(:disabled):not(.sc), input:not([type=checkbox])')].filter(b => b.offsetParent)
    .map(b => b.getBoundingClientRect()).filter(r => r.height < 44 || r.width < 40).length;
  return JSON.stringify({vw, sw, small});
})()"""

SBAGLIA = r"""(() => { const S = __app.S(), ex = S.ex;
  for (let k = 0; k < 6 && !S.done; k++) {
    if (ex.type === 'choice') { const b = [...document.querySelectorAll('.opt')].find((b, i) => i !== ex.answer && !b.disabled); b && b.click(); }
    else if (ex.type === 'number') { document.querySelector('#num').value = ex.answer + 1; document.querySelector('.num-form .ok').click(); }
  } return S.done; })()"""


def porta_libera():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p


async def main():
    udd = tempfile.mkdtemp(prefix='features-', dir='/root/.hermes/cache/scratch')
    p = subprocess.Popen([CHROME, '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
                          '--remote-debugging-port=0', f'--user-data-dir={udd}', URL],
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    server = None
    try:
        f = pathlib.Path(udd) / 'DevToolsActivePort'
        for _ in range(80):
            if f.exists() and f.read_text().strip(): break
            time.sleep(.25)
        port = int(f.read_text().split()[0])
        ws = []
        for _ in range(40):
            pages = json.load(urllib.request.urlopen(f'http://127.0.0.1:{port}/json/list'))
            ws = [t['webSocketDebuggerUrl'] for t in pages if t.get('type') == 'page']
            if ws: break
            time.sleep(.25)
        async with websockets.connect(ws[0], max_size=50_000_000) as w:
            c = CDP(w)
            for d in ('Runtime.enable', 'Page.enable', 'Log.enable', 'Network.enable'): await c.send(d)
            await c.send('Emulation.setDeviceMetricsOverride', {'width': 390, 'height': 844, 'deviceScaleFactor': 2, 'mobile': True})
            await c.ev("localStorage.clear(); location.reload(); 1"); await asyncio.sleep(1)

            # Home: repository pubblico e linguaggio senza meccaniche di streak.
            ok('home: link al repository GitHub', await c.ev("document.querySelector('.foot a.repo')?.href") == 'https://github.com/ArStanton82/allena-la-testa')
            ok('home: niente catene o streak', not await c.ev("/streak|catena da|giorni di fila/i.test(document.body.innerText)"))

            # «Oggi»: una sola proposta, obiettivo settimanale non quotidiano.
            await c.ev("__app.kidHome('prima'); 1")
            ok('menu: card «Oggi»', await c.ev("!!document.querySelector('#today .today-title')"))
            ok('menu: tre appuntamenti, non una catena', await c.ev("document.querySelectorAll('#today .week-goal i').length") == 3)
            ok('menu: accesso a mappa e premi', await c.ev("!!document.querySelector('#album')"))
            await c.ev("document.querySelector('#today').click(); 1")
            ok('oggi: parte una sessione breve', await c.ev("__app.S() && __app.S().list.length === 8"))
            L = await c.ev(LAYOUT); ok('oggi: layout mobile e bersagli', L['sw'] <= L['vw'] and not L['small'], L)

            # Profilo locale e avatar sbloccabili.
            await c.ev("__app.albumScreen('prima'); 1")
            await c.ev("document.querySelector('#profile-name').value='Prova'; document.querySelector('#profile-form').dispatchEvent(new Event('submit', {cancelable:true})); 1")
            ok('profilo: nome salvato solo in locale', await c.ev("__app.DB().kids.prima.profileName") == 'Prova')
            await c.ev("__app.DB().kids.prima.sessions.push({t:Date.now(), kind:'logica', total:8, perfect:8}); __app.albumScreen('prima'); 1")
            ok('album: primo premio sbloccato', await c.ev("__app.DB().kids.prima.stickers.includes('primo')"))
            ok('album: premio visibile', await c.ev("document.querySelector('[data-premio=primo]').classList.contains('on')"))
            ok('album: avatar si sblocca con i premi', await c.ev("""(() => { const b=[...document.querySelectorAll('[data-avatar]')].find(x=>x.dataset.avatar==='🐼'); return b && !b.disabled; })()"""))
            await c.ev("""(() => { const b=[...document.querySelectorAll('[data-avatar]')].find(x=>x.dataset.avatar==='🐼'); b.click(); return 1; })()""")
            ok('album: avatar scelto', await c.ev("__app.DB().kids.prima.avatar") == '🐼')
            await c.ev("__app.kidHome('prima'); 1")
            ok('menu: mostra il nome del profilo', await c.ev("document.querySelector('.bar h2').textContent.includes('Prova')"))
            L = await c.ev(LAYOUT); ok('album: nessun traboccamento', L['sw'] <= L['vw'] and not L['small'], L)
            await c.shot('30-album.png')

            # Studio: filtro, archivio completo, fonti e ID canonici.
            await c.ev("__app.studioHome('quarta'); 1")
            ok('studio: filtri presenti', await c.ev("!!document.querySelector('#f-materia') && !!document.querySelector('#f-stato') && !!document.querySelector('#f-q')"))
            await c.ev("document.querySelector('[data-vista=tutti]').click(); 1")
            ok('archivio: tutte le unità canoniche', await c.ev("document.querySelectorAll('.lessons.compact .unit-card').length") == await c.ev("ST.units('quarta').length"))
            await c.ev("document.querySelector('#f-stato').value='pratica'; document.querySelector('#f-stato').dispatchEvent(new Event('change')); 1")
            ok('filtri: solo schede pratiche', await c.ev("document.querySelectorAll('.lessons.compact .unit-card').length > 0 && [...document.querySelectorAll('.lessons.compact .unit-card')].every(x => x.dataset.kind === 'pratica')"))
            await c.ev("document.querySelector('#f-stato').value='tutti'; document.querySelector('#f-stato').dispatchEvent(new Event('change')); 1")
            await c.ev("document.querySelector('#f-q').value='frazion'; document.querySelector('#f-q').dispatchEvent(new Event('change')); 1")
            ok('ricerca: trova le frazioni', await c.ev("document.querySelectorAll('.lessons.compact .unit-card').length > 0 && [...document.querySelectorAll('.lessons.compact .unit-card')].every(x => /frazion/i.test(x.textContent))"))
            u = await c.ev("JSON.stringify((() => { const u=ST.units('quarta').find(x => x.fonti && x.fonti.length > 1); return u && {id:u.id, fonti:u.fonti.length}; })())")
            if u:
                await c.ev("__app.studioHome('quarta'); document.querySelector('[data-vista=settimana]').click(); document.querySelector('[data-vista=tutti]').click(); 1")
                await c.ev(f"document.querySelector('[data-unit=\"{u['id']}\"] .unit-title').click(); 1")
                ok('unità: tutte le fonti conservate', await c.ev("document.querySelectorAll('.fonti li').length") == u['fonti'], u)
                ok('unità: ID tecnico visibile', await c.ev("document.querySelector('.fonti code').textContent") == u['id'])
            ok('alias: vecchio ID risolto', await c.ev("ST.canonicalId('quarta','q-laboratorio-teatro-maestro-massimo-3')") == 'q-teatro')
            ok('alias: unitById non duplica', await c.ev("ST.unitById('quarta','q-laboratorio-teatro-maestro-massimo-3').id") == 'q-teatro')
            ok('unità canoniche senza ID duplicati', await c.ev("new Set(ST.units('quarta').map(x => x.id)).size === ST.units('quarta').length"))

            # Scheda pratica: checklist reale, niente voto.
            pratica = await c.ev("JSON.stringify((() => { const u=ST.units('quarta').find(x => x.kind==='pratica'); return u && {id:u.id, n:u.items.length}; })())")
            ok('pratica: almeno una unità non digitale', bool(pratica), pratica)
            if pratica:
                await c.ev("__app.studioHome('quarta'); document.querySelector('[data-vista=settimana]').click(); document.querySelector('[data-vista=tutti]').click(); 1")
                await c.ev(f"document.querySelector('[data-unit=\"{pratica['id']}\"] .unit-title').click(); 1")
                ok('pratica: nessun voto', await c.ev("!document.querySelector('#ver') && !!document.querySelector('#pratica')"))
                await c.ev("document.querySelector('#pratica').click(); 1")
                ok('pratica: checklist presente', await c.ev("document.querySelectorAll('[data-step]').length > 0"))
                await c.ev("""document.querySelectorAll('[data-step]').forEach(x => { x.checked = true; x.dispatchEvent(new Event('change')); });
                  document.querySelector('#pratica-fatta').click(); 1""")
                ok('pratica: completamento salvato', await c.ev(f"(__app.DB().kids.quarta.studio['{pratica['id']}'] || {{}}).fatte") == 1)
                ok('pratica: chiusura senza voto', await c.ev("/Scheda completata/.test(document.body.innerText) && !document.querySelector('.grade')"))

            # Migrazione dei vecchi ID senza perdere i progressi.
            await c.ev("""(() => { const k=__app.DB().kids.quarta;
              k.studio = { 'q-laboratorio-teatro-maestro-massimo-3': {n:2,best:7,last:6}, 'q-teatro': {n:1,best:8,last:8} };
              delete k.studioMigratedV2; __app.studioHome('quarta'); return 1; })()""")
            rec = await c.ev("JSON.stringify(__app.DB().kids.quarta.studio['q-teatro'] || {})")
            ok('migrazione: vecchi progressi uniti nel canonico', rec.get('n') == 3 and rec.get('best') == 8, rec)
            ok('migrazione: alias rimosso', await c.ev("!__app.DB().kids.quarta.studio['q-laboratorio-teatro-maestro-massimo-3']"))

            # Ripresa generale dopo un reload/cambi schermata.
            await c.ev("__app.startSession('prima', ['sequenze','sequenze','sequenze']); __app.correct(); document.querySelector('.next-btn').click(); __app.home(); __app.kidHome('prima'); 1")
            ok('ripresa: «Oggi» propone di continuare', await c.ev("__app.todayPlan('prima').kind") == 'resume')
            await c.ev("document.querySelector('#today').click(); 1")
            ok('ripresa: torna al passaggio giusto', await c.ev("__app.S().i") == 1 and await c.ev("__app.S().results.length") == 1)

            # Il livello scende dopo due non risolti consecutivi, non dopo uno.
            await c.ev("""(() => { const c=__app.DB().kids.prima.cats.sequenze = {level:2,streak:0,n:0,perfect:0,helped:0,failed:0,failStreak:0};
              __app.startSession('prima',['sequenze','sequenze']); return 1; })()""")
            await c.ev(SBAGLIA)
            await c.ev("document.querySelector('.next-btn').click(); 1")
            ok('livello: primo non risolto non fa scendere', await c.ev("__app.DB().kids.prima.cats.sequenze.level") == 2 and await c.ev("__app.DB().kids.prima.cats.sequenze.failStreak") == 1)
            await c.ev(SBAGLIA)
            await c.ev("document.querySelector('.next-btn').click(); 1")
            ok('livello: secondo non risolto fa scendere', await c.ev("__app.DB().kids.prima.cats.sequenze.level") == 1)

            # Segnalazione con diagnostica tecnica, senza dati personali.
            await c.ev("__app.startSession('prima',['sequenze']); 1")
            await c.ev("document.querySelector('#segnala').click(); 1")
            ok('segnalazione: finestra aperta', await c.ev("document.querySelector('#report-dialog').open"))
            await c.ev("document.querySelector('#rep-motivo').value='testo'; document.querySelector('#rep-note').value='Prova di collaudo'; document.querySelector('#rep-save').click(); 1")
            rep = await c.ev("JSON.stringify(__app.DB().reports[0] || {})")
            ok('segnalazione: salvata con motivo', rep.get('motivo') == 'testo' and rep.get('note') == 'Prova di collaudo', rep)
            ok('segnalazione: diagnostica tecnica presente', bool((rep.get('tech') or {}).get('esercizio')) and rep['tech'].get('classe') == 'prima', rep.get('tech'))
            ok('segnalazione: niente nomi personali', 'Benedetta' not in json.dumps(rep) and 'Greta' not in json.dumps(rep))

            # Backup JSON: esporta, importa e rifiuta file non validi.
            await c.ev("__app.kidHome('prima'); __app.DB().kids.prima.profileName='PrimaDelBackup'; window.__backup=__app.exportData(); 1")
            await c.ev("__app.DB().kids.prima.profileName='Dopo'; __app.DB().kids.prima.cats.finto={level:4}; 1")
            r = await c.ev("__app.importData(window.__backup)")
            ok('backup: importazione valida', r.get('ok') is True, r)
            ok('backup: ripristina i progressi', await c.ev("__app.DB().kids.prima.profileName") == 'PrimaDelBackup')
            ok('backup: sostituisce lo stato', await c.ev("!__app.DB().kids.prima.cats.finto"))
            bad = await c.ev("__app.importData('{non json')")
            ok('backup: rifiuta JSON rotto', bad.get('ok') is False and 'JSON' in bad.get('error', ''), bad)
            bad2 = await c.ev("__app.importData('{\"kids\":{}}')")
            ok('backup: accetta struttura minima senza inventare dati', bad2.get('ok') is True, bad2)
            rot = await c.ev("""__app.importData(JSON.stringify({data:{kids:{prima:{profileName:{x:1},sessions:[null],history:[null],cats:{sequenze:null}}},reports:[null]}}))""")
            await c.ev("__app.kidHome('prima'); __app.parents(); 1")
            ok('backup: dati malformati non bloccano la pagina', isinstance(rot, dict) and rot.get('ok') is True and await c.ev("document.querySelectorAll('section.parent').length === 5"))

            # Genitori: sintesi compatta, dettagli apribili, export.
            await c.ev("__app.parents(); 1")
            ok('genitori: 5 sezioni compatte', await c.ev("document.querySelectorAll('section.parent').length") == 5)
            ok('genitori: una sola classe aperta', await c.ev("document.querySelectorAll('section.parent.open').length") == 1)
            ok('genitori: pulsanti backup', await c.ev("!!document.querySelector('#export') && !!document.querySelector('#import')"))
            ok('genitori: righe vuote nascoste ma presenti', await c.ev("document.querySelectorAll('.parent tr.zero').length > 0 && [...document.querySelectorAll('.parent tr.zero')].every(x => getComputedStyle(x).display === 'none')"))
            L = await c.ev(LAYOUT); ok('genitori: layout mobile e bersagli', L['sw'] <= L['vw'] and not L['small'], L)
            await c.shot('31-genitori-compatti.png')

            # PWA: manifest, service worker e ricarica offline da server locale.
            http_port = porta_libera()
            server = subprocess.Popen([sys.executable, '-m', 'http.server', str(http_port), '--bind', '127.0.0.1'],
                                      cwd=str(ROOT), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            base = f'http://127.0.0.1:{http_port}'
            for _ in range(40):
                try:
                    urllib.request.urlopen(base + '/index.html', timeout=.5); break
                except Exception:
                    time.sleep(.15)
            await c.ev(f"location.href='{base}/index.html'; 1"); await asyncio.sleep(1.5)
            ok('PWA: manifest collegato su HTTP', await c.ev("document.querySelector('link[rel=manifest]')?.href") == base + '/manifest.webmanifest')
            manifest = await c.ev(f"fetch('{base}/manifest.webmanifest').then(r => r.json()).then(x => JSON.stringify(x))")
            ok('PWA: manifest valido', manifest.get('display') == 'standalone' and manifest.get('start_url') == './' and len(manifest.get('icons', [])) >= 3, manifest)
            pronto = False
            for _ in range(60):
                pronto = await c.ev("navigator.serviceWorker.ready.then(r => !!r.active)")
                if pronto: break
                await asyncio.sleep(.25)
            ok('PWA: service worker attivo', pronto)
            await c.ev("location.reload(); 1"); await asyncio.sleep(1.5)
            ok('PWA: app shell in cache', await c.ev("caches.match('js/app.js?v=20261207a').then(r => !!r)"))
            await c.send('Network.emulateNetworkConditions', {'offline': True, 'latency': 0, 'downloadThroughput': 0, 'uploadThroughput': 0})
            await c.send('Page.reload'); await asyncio.sleep(2)
            ok('PWA: ricarica offline', await c.ev("/Allena la testa/.test(document.body.innerText) && document.querySelectorAll('.kid-card').length === 5"))
            await c.shot('32-offline.png')
            await c.send('Network.emulateNetworkConditions', {'offline': False, 'latency': 0, 'downloadThroughput': -1, 'uploadThroughput': -1})

            errori = [e for e in c.events if e.get('method') == 'Log.entryAdded'
                      and e['params']['entry'].get('level') == 'error'
                      and 'favicon' not in e['params']['entry'].get('text', '').lower()]
            ok('nessun errore in console', not errori, errori[:3])

    finally:
        if server:
            server.terminate()
            try: server.wait(timeout=3)
            except Exception: server.kill()
        p.terminate()
        try: p.wait(timeout=5)
        except Exception: p.kill()
    falliti = [n for n, c, _ in checks if not c]
    print(f"\n{len(checks) - len(falliti)}/{len(checks)} verifiche passate")
    if falliti:
        print('FALLITE:', falliti)
        sys.exit(1)


if __name__ == '__main__':
    asyncio.run(main())