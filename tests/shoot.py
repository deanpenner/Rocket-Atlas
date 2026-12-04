import os, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = os.environ.get('CHROME_PATH')  # optional; default is Playwright's own Chromium
import asyncio, sys
from playwright.async_api import async_playwright
URL = (ROOT / 'index.html').as_uri()
views = sys.argv[1].split(',') if len(sys.argv) > 1 else ['lineup','compare','orbits','configure','lab']
sizes = [(1440, 900, 'd'), (390, 844, 'm')] if (len(sys.argv) < 3 or sys.argv[2] == 'both') else ([(1440, 900, 'd')] if sys.argv[2] == 'd' else [(390, 844, 'm')])
OUT = pathlib.Path(os.environ.get('SHOTS_DIR', ROOT / 'shots')); OUT.mkdir(exist_ok=True)
theme = sys.argv[3] if len(sys.argv) > 3 else 'light'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        for (w, h, tag) in sizes:
            ctx = await b.new_context(viewport={'width': w, 'height': h}, color_scheme=theme, device_scale_factor=1)
            pg = await ctx.new_page()
            errs = []
            pg.on('console', lambda m: errs.append(f'{m.type}: {m.text}') if m.type in ('error', 'warning') else None)
            pg.on('pageerror', lambda e: errs.append(f'pageerror: {e}'))
            for v in views:
                await pg.goto(URL + '#' + v)
                await pg.wait_for_timeout(2500 if v == 'lab' else 900)
                await pg.screenshot(path=str(OUT / f'ra_{v}_{tag}_{theme}.png'), full_page=True)
            print(tag, 'errors:', errs[:12])
            await ctx.close()
        await b.close()
asyncio.run(main())
