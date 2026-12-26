import sys, asyncio, pathlib, json, urllib.parse
from playwright.async_api import async_playwright
PROTO = pathlib.Path(sys.argv[1]); OUT = pathlib.Path(sys.argv[2]); ONLY = sys.argv[3] if len(sys.argv) > 3 and sys.argv[3] != '0' else ''
FMTSEL = sys.argv[4].split(',') if len(sys.argv) > 4 else None
LANG = sys.argv[5] if len(sys.argv) > 5 else 'sv'
V = pathlib.Path('/home/claude/vendor/node_modules'); FONT = V / '@fontsource'
css = []
for fam, d, ws in [('Young Serif', 'young-serif', [400]), ('Figtree', 'figtree', [400, 500, 600, 700, 800])]:
    for w in ws:
        for sub in ['latin', 'latin-ext']:
            css.append(f"@font-face{{font-family:'{fam}';font-style:normal;font-weight:{w};font-display:block;src:url(https://fonts.local/{d}-{sub}-{w}-normal.woff2) format('woff2');}}")
CSS = '\n'.join(css)
P1 = [('01','s-ov','stensota-oversikt'),('02','s-prov','stensota-provkortet'),('03','s-runda','stensota-efter-en-runda'),('04','s-last','stensota-last-prov'),
      ('05','g-ov','teatern-oversikt'),('06','g-prov','teatern-provkortet'),('07','g-runda','teatern-efter-en-runda'),('08','g-last','teatern-last-prov')]
SHOTS = [(f'{n}-{name}', scr, 'spel') for n, scr, name in P1]
FORMS = ['para-ihop','sortera','lagg-i-ordning','kartan','lagg-pa-plats','det-blinda-glaset','rakna','vad-ar-fel','rusningen','dilemmat']
for i, nm in enumerate(FORMS, 1):
    for j, md in enumerate(['tom','spel','ratt','fel'], 1):
        SHOTS.append((f'F{i:02d}-{nm}-{j}-{md}', f'F{i}', md))
GL = [('G01-vila','G1'),('G02a-snurr-full-fart','G2a'),('G02b-snurr-saktar-in','G2b'),('G02c-snurr-nastan-stilla','G2c'),('G02d-stannat','G2d'),('G03a-zoom-landet','G3a'),('G03b-distriktet-brons','G3b'),('G03c-underdistrikt-silver','G3c'),('G03d-by-guld','G3d'),('G04a-fraga-1','G4a'),('G04b-fraga-2-besvarad','G4b'),('G04c-dubbla-greppet','G4c'),('G04d-helt-grepp','G4d'),('G04e-halvt-grepp','G4e'),('G05-ovningslaget','G5'),('G06-nivaerna','G6'),('G07-vinkartan-i-portfoljen','G7')]
import os
if os.environ.get('ONLYG'): SHOTS = []
SHOTS += [(n, s, 'spel') for n, s in GL]
FMTS = {'d1200': (1200, 650), 'd1280': (1280, 720), 'phone': (390, 844)}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for fk in (FMTSEL or list(FMTS)):
            w, h = FMTS[fk]
            ctx = await b.new_context(viewport={'width': max(w + 40, 1400), 'height': h + 40}, device_scale_factor=1)
            async def route(r):
                u = r.request.url
                if 'unpkg.com/react@' in u: return await r.fulfill(path=str(V/'react/umd/react.production.min.js'), content_type='text/javascript')
                if 'unpkg.com/react-dom@' in u: return await r.fulfill(path=str(V/'react-dom/umd/react-dom.production.min.js'), content_type='text/javascript')
                if 'babel' in u and 'unpkg' in u: return await r.fulfill(path=str(V/'@babel/standalone/babel.min.js'), content_type='text/javascript')
                if 'fonts.googleapis.com' in u: return await r.fulfill(body=CSS, content_type='text/css')
                if 'fonts.local/' in u:
                    n = u.split('fonts.local/')[1]; d = 'young-serif' if n.startswith('young') else 'figtree'
                    return await r.fulfill(path=str(FONT/d/'files'/n), content_type='font/woff2')
                if u.startswith('http://proto.local/'):
                    f = PROTO / urllib.parse.unquote(u.split('http://proto.local/')[1].split('?')[0])
                    ct = {'.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png'}.get(f.suffix, 'image/jpeg')
                    return await r.fulfill(path=str(f), content_type=ct)
                if 'fonts.gstatic' in u: return await r.abort()
                return await r.continue_()
            await ctx.route('**/*', route)
            pg = await ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto('http://proto.local/' + urllib.parse.quote('D21 - Ovningsspelen.dc.html'))
            try: await pg.wait_for_function('window.__d21', timeout=20000)
            except Exception: print('NO __d21', errs[:5]); await b.close(); return
            await pg.evaluate('document.fonts.ready'); await pg.evaluate('window.__d21.capture(true)')
            d = OUT / f'{w}x{h}' / LANG; d.mkdir(parents=True, exist_ok=True)
            for name, scr, mode in SHOTS:
                if ONLY and ONLY not in name: continue
                await pg.evaluate(f'window.__d21.shot({json.dumps(scr)}, {json.dumps(fk)}, {json.dumps(LANG)}, {json.dumps(mode)})')
                await pg.wait_for_timeout(250)
                el = await pg.query_selector('[data-screen-label]')
                await el.screenshot(path=str(d / f'{name}.png'))
            if errs: print(fk, 'ERR', errs[:4])
            await ctx.close()
        await b.close()
asyncio.run(main())
