import os, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = os.environ.get('CHROME_PATH')  # optional; default is Playwright's own Chromium
import asyncio, json
from playwright.async_api import async_playwright
URL = (ROOT / 'index.html').as_uri()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 860})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto(URL + '#lineup'); await pg.wait_for_timeout(600)
        await pg.click('.rk[data-id="saturn5"]'); await pg.wait_for_timeout(200)
        print('detail:', await pg.inner_text('#lu-detail h2'))
        await pg.click('#lu-detail .vpick [data-v="skylab"]'); await pg.wait_for_timeout(200)
        print('skylab chip pressed:', await pg.get_attribute('#lu-detail .vpick [data-v="skylab"]', 'aria-pressed'))
        for sort in ['thrust', 'leo', 'first', 'h']:
            await pg.select_option('#lu-sort', sort); await pg.wait_for_timeout(120)
        for show in ['active', 'retired', 'dev', 'all']:
            await pg.click(f'#lu-show button[data-v="{show}"]'); await pg.wait_for_timeout(120)
        await pg.click('#start-lessons'); await pg.wait_for_timeout(500)
        for i in range(9):
            t = await pg.inner_text('#brief-title'); v = await pg.evaluate('location.hash')
            print('lesson', i + 1, v, '|', t)
            if i < 8: await pg.click('#brief-onward'); await pg.wait_for_timeout(900)
        await pg.click('#brief-onward'); await pg.wait_for_timeout(200)
        print('brief hidden after finish:', await pg.is_hidden('#brief'))
        # lab: Saturn V without its third stage
        await pg.goto(URL + '#lab'); await pg.wait_for_timeout(300)
        await pg.select_option('#lab-preset', 'sat5'); await pg.wait_for_timeout(4000)
        print('Saturn V LEO:', await pg.inner_text('#lab-big'), '|', await pg.inner_text('#lab-big-pub'))
        await pg.click('#lab-rm'); await pg.wait_for_timeout(4000)
        print('2-stage Saturn V LEO:', await pg.inner_text('#lab-big'))
        print('2-stage rows:', (await pg.inner_text('#lab-more')).replace('\n', ' | '))
        # boosters and too-heavy case
        await pg.select_option('#lab-preset', 'f9'); await pg.wait_for_timeout(2500)
        await pg.click('#lab-bplus'); await pg.click('#lab-bplus'); await pg.wait_for_timeout(3000)
        print('F9 + 2 GEM63 LEO:', await pg.inner_text('#lab-big'))
        await pg.fill('[data-t="0"]', '4000'); await pg.press('[data-t="0"]', 'Enter'); await pg.wait_for_timeout(2500)
        await pg.select_option('#lab-bt', 'gem40'); await pg.wait_for_timeout(500)
        await pg.click('#lab-bminus'); await pg.click('#lab-bminus'); await pg.wait_for_timeout(2500)
        print('weak F9 msg:', (await pg.inner_text('#lab-more'))[:160].replace('\n', ' '))
        await pg.click('#lab-rec button[data-v="ship"]'); await pg.wait_for_timeout(300)
        # configure all families
        await pg.goto(URL + '#configure'); await pg.wait_for_timeout(400)
        fams = await pg.eval_on_selector_all('#cfg-fam option', 'els => els.map(e => e.value)')
        for f in fams:
            await pg.select_option('#cfg-fam', f); await pg.wait_for_timeout(80)
            opts = await pg.eval_on_selector_all('#cfg-opts button, #cfg-opts option', 'els => els.map(e => e.dataset.v || e.value)')
            for o in opts:
                if await pg.query_selector('#cfg-vsel'): await pg.select_option('#cfg-vsel', o)
                else: await pg.click(f'#cfg-opts button[data-v="{o}"]')
                await pg.wait_for_timeout(40)
        print('configure families walked:', len(fams))
        await pg.goto(URL + '#orbits'); await pg.wait_for_timeout(300)
        for o in ['LEO', 'SSO', 'GTO', 'GEO', 'TLI', 'MARS']:
            await pg.click(f'#orb-key button[data-o="{o}"]'); await pg.wait_for_timeout(80)
            print(o, (await pg.inner_text('#orb-who-h')))
        await pg.goto(URL + '#compare'); await pg.wait_for_timeout(300)
        await pg.click('[data-rm="0"]'); await pg.wait_for_timeout(150)
        await pg.select_option('#cmp-add', label='Electron'); await pg.wait_for_timeout(200)
        print('compare picks:', await pg.eval_on_selector_all('.pick:not(.add) b', 'els => els.map(e => e.textContent)'))
        print('ERRORS:', errs)
        await b.close()
asyncio.run(main())
