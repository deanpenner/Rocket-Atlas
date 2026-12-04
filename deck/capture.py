import os, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = os.environ.get('CHROME_PATH')  # optional; default is Playwright's own Chromium
import asyncio
from playwright.async_api import async_playwright
URL = (ROOT / 'index.html').as_uri()
A = str(ROOT / 'deck' / 'images') + '/'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1500, 'height': 900}, device_scale_factor=1.6, color_scheme='light')
        await pg.goto(URL + '#lineup'); await pg.wait_for_timeout(900)
        await pg.locator('.stage-wrap').screenshot(path=A + 'lineup_height.png')
        await pg.click('#start-lessons'); await pg.wait_for_timeout(700)
        async def onward(wait=900):
            await pg.click('#brief-onward'); await pg.wait_for_timeout(wait)
        await onward()   # lesson 2
        await pg.locator('#v-compare .grid2').screenshot(path=A + 'compare_thrust.png')
        await onward()   # lesson 3
        await pg.locator('#v-compare .grid2').screenshot(path=A + 'compare_twr.png')
        await onward()   # lesson 4
        await pg.locator('#v-orbits .grid2').first.screenshot(path=A + 'orbits_gto.png')
        await pg.locator('#v-orbits > .panel').screenshot(path=A + 'orbits_cliff.png')
        await onward(5000)   # lesson 5: lab Saturn V
        await pg.locator('#v-lab .lab').screenshot(path=A + 'lab_saturn.png')
        await onward()   # lesson 6
        await pg.locator('#v-configure .cfg-main').screenshot(path=A + 'config_atlas.png')
        await onward()   # lesson 7
        await pg.locator('#v-configure .cfg-main').screenshot(path=A + 'config_cz5.png')
        await onward()   # lesson 8
        await pg.locator('#v-configure .cfg-main').screenshot(path=A + 'config_f9.png')
        await onward()   # lesson 9
        await pg.locator('.stage-wrap').screenshot(path=A + 'lineup_first_flight.png')
        await pg.click('#brief-close'); await pg.wait_for_timeout(200)
        await pg.evaluate('scrollTo(0,0)')
        await pg.screenshot(path=A + 'tool_overview.png')
        await b.close()
asyncio.run(main())
