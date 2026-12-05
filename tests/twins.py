import os, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = os.environ.get('CHROME_PATH')  # optional; default is Playwright's own Chromium
os.makedirs(ROOT / 'shots', exist_ok=True)
import asyncio
from playwright.async_api import async_playwright
URL = (ROOT / 'index.html').as_uri()
async def run(w, h, tag):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto(URL + '#compare'); await pg.wait_for_timeout(500)
        # start full (4 picks): remove two, then add New Glenn three times
        await pg.click('#cmp-picks [data-rm="3"]'); await pg.wait_for_timeout(150)
        await pg.click('#cmp-picks [data-rm="2"]'); await pg.wait_for_timeout(150)
        await pg.select_option('#cmp-add', 'newglenn:7x2'); await pg.wait_for_timeout(200)
        groups = await pg.eval_on_selector_all('#cmp-add optgroup', 'gs => gs.map(g => g.label + ": " + [...g.children].map(o => o.textContent).slice(0, 4).join(" | "))')
        print(tag, 'groups after 1st New Glenn:', groups)
        print(tag, 'placeholder:', await pg.inner_text('#cmp-add option[value=""]'))
        await pg.select_option('#cmp-add', 'newglenn:9x4'); await pg.wait_for_timeout(300)
        print(tag, 'picks:', await pg.eval_on_selector_all('#cmp-picks .pick:not(.add)', 'ps => ps.map(p => p.querySelector("b").textContent + " / " + (p.querySelector("select") ? p.querySelector("select").selectedOptions[0].textContent : "-"))'))
        print(tag, 'fig labels:', await pg.eval_on_selector_all('#cmp-fig text', 'ts => ts.map(t => t.textContent).filter(t => !/^\\d+ (m|ft)$/.test(t))'))
        print(tag, 'table head:', await pg.eval_on_selector_all('#cmp-table .chead', 'hs => hs.map(h => h.innerText.replace(/\\n/g, " / "))'))
        print(tag, 'insights:'); [print('   -', t) for t in await pg.eval_on_selector_all('#cmp-insights li', 'ls => ls.map(l => l.innerText)')]
        print(tag, 'add select shown:', await pg.is_visible('#cmp-add'), '| note:', await pg.inner_text('#cmp-picks'))
        await pg.screenshot(path=str(ROOT / 'shots' / f'twins_{tag}.png'), full_page=False)
        # swap the 9x4 for the GS3 version and check the stage insight
        await pg.select_option('#cmp-picks select[data-i="3"]', '9x4gs3'); await pg.wait_for_timeout(300)
        print(tag, 'insights after GS3:'); [print('   -', t) for t in await pg.eval_on_selector_all('#cmp-insights li', 'ls => ls.map(l => l.innerText)')]
        # lineup: the detail button adds another version
        await pg.goto(URL + '#lineup'); await pg.wait_for_timeout(400)
        await pg.click('.rk[data-id="newglenn"]'); await pg.wait_for_timeout(200)
        print(tag, 'detail button (7x2 shown):', await pg.inner_text('#d-cmp'))
        await pg.click('#lu-detail .vpick [data-v="9x4"]'); await pg.wait_for_timeout(200)
        print(tag, 'detail button (9x4 shown):', await pg.inner_text('#d-cmp'))
        print(tag, 'ERRORS:', errs)
        await b.close()
asyncio.run(run(1280, 900, 'desk'))
asyncio.run(run(390, 844, 'phone'))
