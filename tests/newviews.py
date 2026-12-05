import os, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = os.environ.get('CHROME_PATH')  # optional; default is Playwright's own Chromium
import asyncio, sys
from playwright.async_api import async_playwright
URL = (ROOT / 'index.html').as_uri()
OUT = str(ROOT / 'shots') + '/'
os.makedirs(OUT, exist_ok=True)
async def run(w, h, scheme, tag):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': w, 'height': h}, color_scheme=scheme)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        # compare: FH side version + NG versions
        await pg.goto(URL + '#compare'); await pg.wait_for_timeout(400)
        await pg.select_option('#cmp-picks select[data-i="3"]', 'side'); await pg.wait_for_timeout(200)
        await pg.click('#cmp-picks [data-rm="2"]'); await pg.wait_for_timeout(150)
        await pg.select_option('#cmp-add', 'newglenn:7x2'); await pg.wait_for_timeout(300)
        await (await pg.query_selector('#cmp-table')).screenshot(path=OUT + f'cmp_table_{tag}.png')
        # orbits in comparison mode
        await pg.goto(URL + '#orbits'); await pg.wait_for_timeout(400)
        await pg.click('#orb-mode button[data-m="cmp"]'); await pg.wait_for_timeout(400)
        await pg.click('#orb-key button[data-o="GTO"]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT + f'orbits_cmp_{tag}.png', full_page=True)
        print(tag, 'orbit list:', await pg.inner_text('#orb-who'))
        print(tag, 'cliff note:', await pg.inner_text('#orb-cliff-note'), '| find:', await pg.inner_text('#orb-find'))
        # configure charts
        for fam in (['falcon9', 'newglenn', 'falconheavy', 'saturn5', 'delta4', 'ariane6', 'cz5', 'soyuz2'] if tag == 'desk' else ['newglenn', 'falcon9']):
            await pg.goto(URL + '#configure'); await pg.wait_for_timeout(250)
            await pg.select_option('#cfg-fam', fam); await pg.wait_for_timeout(300)
            el = await pg.query_selector('#cfg-chart')
            await el.screenshot(path=OUT + f'cfg_{fam}_{tag}.png')
            print(tag, fam, '|', await pg.inner_text('#cfg-chart-h'), '|', (await pg.inner_text('#cfg-nums')).replace('\n', ' / '))
        # lineup detail: New Glenn facts
        await pg.goto(URL + '#lineup'); await pg.wait_for_timeout(300)
        await pg.click('.rk[data-id="newglenn"]'); await pg.wait_for_timeout(200)
        print(tag, 'NG facts:', (await pg.inner_text('#lu-detail .facts')).replace('\n', ' / ')[:600])
        print(tag, 'ERRORS:', errs)
        await b.close()
asyncio.run(run(1280, 900, 'light', 'desk'))
asyncio.run(run(1280, 900, 'dark', 'dark'))
asyncio.run(run(390, 844, 'light', 'phone'))
