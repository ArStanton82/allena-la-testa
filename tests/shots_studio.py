#!/usr/bin/env python3
"""Schermate della sezione Studio a misura desktop, per la revisione."""
import asyncio, base64, json, pathlib, subprocess, tempfile, time, urllib.request
import websockets
ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = str(next(pathlib.Path('/root/.hermes/tools').glob('chromium-*/chrome-linux64/chrome')))
URL = (ROOT / 'index.html').as_uri()
OUT = ROOT / 'tests' / 'out'

class CDP:
    def __init__(s, ws): s.ws, s.i = ws, 0
    async def send(s, m, p=None):
        s.i += 1; i = s.i
        await s.ws.send(json.dumps({'id': i, 'method': m, 'params': p or {}}))
        while True:
            msg = json.loads(await asyncio.wait_for(s.ws.recv(), 60))
            if msg.get('id') == i: return msg.get('result', {})
    async def ev(s, expr):
        r = await s.send('Runtime.evaluate', {'expression': expr, 'awaitPromise': True, 'returnByValue': True, 'userGesture': True})
        return r['result'].get('value')
    async def shot(s, name):
        r = await s.send('Page.captureScreenshot', {'format': 'png', 'captureBeyondViewport': True})
        (OUT / name).write_bytes(base64.b64decode(r['data']))

async def main():
    udd = tempfile.mkdtemp(prefix='shot-', dir='/root/.hermes/cache/scratch')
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
            for d in ('Runtime.enable', 'Page.enable'): await c.send(d)
            await c.send('Emulation.setDeviceMetricsOverride', {'width': 1180, 'height': 1000, 'deviceScaleFactor': 2, 'mobile': False})
            await c.ev("localStorage.clear(); location.reload(); 1"); await asyncio.sleep(1)
            await c.ev("__app.kidHome('quarta'); 1"); await asyncio.sleep(.3); await c.shot('30-desktop-classe.png')
            await c.ev("""(() => {
              const k = __app.DB().kids['quarta'] = __app.DB().kids['quarta'] || { cats: {}, seen: [], history: [], autoRead: true };
              k.studio = k.studio || {};
              const sid = __app.ST.units('quarta')[2].id;
              k.studio[sid] = { n: 1, best: 8, last: 8, later: { [__app.ST.unitById('quarta', sid).items[0].id]: { s: 0, d: '2000-01-01' } },
                                open: { ids: __app.ST.verificaList(__app.ST.unitById('quarta', sid)).map(x => x.item.id), i: 3, res: [] } };
              return 1;
            })()""")
            await c.ev("document.querySelector('#studio').click(); 1"); await asyncio.sleep(.3)
            await c.shot('31-desktop-unita.png')
            await c.ev("document.querySelectorAll('.unit-card[data-unit]')[0].click(); 1"); await asyncio.sleep(.3)
            await c.shot('32-desktop-unita-dettaglio.png')
            await c.ev("__app.studioHome('quarta'); document.querySelectorAll('.unit-card[data-unit]')[2].click(); 1"); await asyncio.sleep(.3)
            await c.shot('37-desktop-ripresa.png')
            await c.ev("__app.studioHome('quarta'); document.querySelectorAll('.unit-card[data-unit]')[0].click(); document.querySelector('#ver').click(); 1"); await asyncio.sleep(.3)
            await c.shot('33-desktop-verifica.png')
            for k in range(8):
                await c.ev("__app.correct(); 1"); await asyncio.sleep(.25)
                await c.ev("document.querySelector('.next-btn').click(); 1"); await asyncio.sleep(.3)
            await asyncio.sleep(.6); await c.shot('35-desktop-voto.png')
            await c.ev("location.href = new URL('stampa.html?g=quarta&u=b-sumeri', location.href).href; 1"); await asyncio.sleep(1.2)
            await c.shot('38-desktop-stampa.png')
            await c.ev("location.href = new URL('index.html', location.href).href; 1"); await asyncio.sleep(1.2)
            await c.ev("__app.parents(); 1"); await asyncio.sleep(.3)
            await c.ev("document.querySelectorAll('section.parent')[3].scrollIntoView(); 1"); await asyncio.sleep(.3)
            await c.shot('36-desktop-genitori.png')
            # Prima elementare, a misura telefono.
            await c.send('Emulation.setDeviceMetricsOverride', {'width': 390, 'height': 900, 'deviceScaleFactor': 2, 'mobile': True})
            await c.ev("__app.kidHome('prima'); document.querySelector('#studio').click(); 1"); await asyncio.sleep(.4)
            await c.shot('28-prima-unita.png')
            await c.ev("document.querySelectorAll('.unit-card[data-unit]')[1].click(); 1"); await asyncio.sleep(.3)
            await c.shot('29-prima-unita-dettaglio.png')
    finally:
        p.kill()

asyncio.run(main())
print('schermate in', OUT)
