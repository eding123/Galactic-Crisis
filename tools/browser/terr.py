import asyncio,os,pathlib
from playwright.async_api import async_playwright
ROOT=pathlib.Path(__file__).resolve().parents[2];PAGE='file://'+str(ROOT/'dist'/'GalacticCrisis.html')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':1920,'height':1080});errs=[];pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(PAGE+'#autotest');await pg.wait_for_timeout(700)
        await pg.click('#title [data-a=newgame]');await pg.click('[data-a=pick][data-k=kor]')
        off=await pg.query_selector('[data-a=fog][data-v=off], [data-k=fog][data-v=false]')
        if off: await off.click()
        await pg.click('[data-a=launch]');await pg.wait_for_timeout(1500)
        await pg.keyboard.press('f');await pg.wait_for_timeout(900);await pg.screenshot(path='/tmp/gc4/terr_on.png')
        await pg.keyboard.press('t');await pg.wait_for_timeout(400);await pg.screenshot(path='/tmp/gc4/terr_off.png')
        await pg.click('#terrBtn');await pg.keyboard.press('h');await pg.wait_for_timeout(900);await pg.screenshot(path='/tmp/gc4/terr_zoom.png')
        t=await pg.evaluate("()=>__gc.terrBench()")
        print('rebuild ms, w, h',t,errs);await b.close()
asyncio.run(main())
