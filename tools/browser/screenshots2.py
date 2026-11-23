import asyncio,os,pathlib
from playwright.async_api import async_playwright
ROOT=pathlib.Path(__file__).resolve().parents[2];PAGE='file://'+str(ROOT/'dist'/'GalacticCrisis.html')
OUT=os.environ.get('OUT','/tmp/gc2')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':1920,'height':1080});errs=[];pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(PAGE+'#autotest');await pg.wait_for_timeout(900);await pg.screenshot(path=f'{OUT}/title_1920.png')
        await pg.click('[data-a=mpmenu]');await pg.wait_for_timeout(500);await pg.screenshot(path=f'{OUT}/mphub_1920.png')
        await pg.click('[data-a=totitle]');await pg.click('[data-a=newgame]');await pg.click('[data-a=pick][data-k=sol]');await pg.wait_for_timeout(300);await pg.screenshot(path=f'{OUT}/setup_1920.png')
        await pg.click('[data-a=launch]');await pg.wait_for_timeout(400);await pg.screenshot(path=f'{OUT}/brief_1920.png')
        await pg.click('#paused [data-a=resume]');await pg.wait_for_timeout(500)
        await pg.keyboard.press('Escape');await pg.wait_for_timeout(300);await pg.screenshot(path=f'{OUT}/pause_1920.png')
        await pg.click('#modal [data-a=howto]');await pg.wait_for_timeout(300);await pg.screenshot(path=f'{OUT}/howto_1920.png')
        await pg.keyboard.press('Escape');await pg.wait_for_timeout(200);await pg.keyboard.press('Escape');await pg.wait_for_timeout(200)
        await pg.evaluate("()=>{for(let i=0;i<2400;i++)__gc.step(0.1)}");await pg.wait_for_timeout(1500);await pg.screenshot(path=f'{OUT}/later_1920.png')
        await pg.evaluate("()=>{__gc.endGame&&__gc.endGame()}");await pg.wait_for_timeout(2500);await pg.screenshot(path=f'{OUT}/results_1920.png')
        print('errors',errs[:5]);await b.close()
asyncio.run(main())
