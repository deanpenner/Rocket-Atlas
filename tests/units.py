import os, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = os.environ.get('CHROME_PATH')  # optional; default is Playwright's own Chromium
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 860})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto((ROOT / 'index.html').as_uri() + '#lineup'); await pg.wait_for_timeout(500)
        await pg.click('.menu summary'); await pg.click('#units button[data-v="us"]'); await pg.wait_for_timeout(300)
        print((await pg.inner_text('#lu-detail .facts')).replace('\n', ' | ')[:400])
        await pg.goto((ROOT / 'index.html').as_uri() + '#configure'); await pg.wait_for_timeout(400)
        print((await pg.inner_text('#cfg-nums')).replace('\n', ' | '))
        await pg.click('.menu summary'); await pg.click('#units button[data-v="metric"]'); await pg.wait_for_timeout(200)
        await pg.click('#lu-show button[data-v="active"]') if False else None
        await pg.goto((ROOT / 'index.html').as_uri() + '#lineup'); await pg.wait_for_timeout(400)
        await pg.click('#lu-show button[data-v="active"]'); await pg.wait_for_timeout(200)
        print('flying count:', await pg.inner_text('#lu-show button[data-v="active"] .ct'))
        await pg.click('#lu-show button[data-v="retired"]'); await pg.wait_for_timeout(200)
        print('retired count:', await pg.inner_text('#lu-show button[data-v="retired"] .ct'))
        print('errors', errs)
        await b.close()
asyncio.run(main())
