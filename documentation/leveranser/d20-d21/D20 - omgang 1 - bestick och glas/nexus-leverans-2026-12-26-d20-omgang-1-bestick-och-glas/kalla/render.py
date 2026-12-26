"""SVG till PNG: föremålen i 2× storlek, kontrollbilderna i sin egen storlek (1×) med spelets typsnitt."""
import sys, os, glob, asyncio
from playwright.async_api import async_playwright
OUT = sys.argv[1]
FONTS = '/home/claude/vendor/node_modules/@fontsource'
CSS = f"""@font-face{{font-family:Figtree;src:url(file://{FONTS}/figtree/files/figtree-latin-400-normal.woff2);font-weight:400}}
@font-face{{font-family:Figtree;src:url(file://{FONTS}/figtree/files/figtree-latin-700-normal.woff2);font-weight:700}}
@font-face{{font-family:Figtree;src:url(file://{FONTS}/figtree/files/figtree-latin-800-normal.woff2);font-weight:800}}
html,body{{margin:0;padding:0}} svg{{display:block}}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        jobs = [(f, 2) for f in sorted(glob.glob(f'{OUT}/del-*/svg/*.svg'))] + [(f, 1) for f in sorted(glob.glob(f'{OUT}/kontrollbilder/*.svg'))]
        for f, scale in jobs:
            svg = open(f).read()
            import re
            w, h = [float(v) for v in re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', svg).groups()]
            ctx = await b.new_context(viewport={'width': int(round(w)), 'height': int(round(h))}, device_scale_factor=scale)
            pg = await ctx.new_page()
            await pg.set_content(f'<html><head><style>{CSS}</style></head><body>{svg}</body></html>')
            await pg.evaluate('document.fonts.ready')
            await pg.wait_for_timeout(60)
            if '/kontrollbilder/' in f: png = f[:-4] + '.png'
            else:
                d = os.path.join(os.path.dirname(os.path.dirname(f)), 'png'); os.makedirs(d, exist_ok=True); png = os.path.join(d, os.path.basename(f)[:-4] + '.png')
            await pg.screenshot(path=png, full_page=False)
            await ctx.close()
        await b.close()
        print(len(jobs), 'png')
asyncio.run(main())
