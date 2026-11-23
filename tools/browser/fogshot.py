import asyncio,sys
from playwright.async_api import async_playwright
import os,pathlib
ROOT=pathlib.Path(__file__).resolve().parents[2]
PAGE='file://'+str(ROOT/'dist'/'GalacticCrisis.html')
OUT=os.environ.get('OUT','/tmp/gc');os.makedirs(OUT,exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':1920,'height':1080})
        errs=[];pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(PAGE+'#autotest');await pg.wait_for_timeout(800)
        await pg.click('[data-a=newgame]');await pg.click('[data-a=pick][data-k=dex]');await pg.click('[data-a=size][data-k=large]')
        await pg.screenshot(path=OUT+'/setup.png')
        await pg.click('[data-a=launch]');await pg.wait_for_timeout(400);await pg.click('#paused [data-a=resume]');await pg.wait_for_timeout(300)
        await pg.evaluate("()=>{for(let i=0;i<1200;i++)__gc.step(0.1)}");await pg.wait_for_timeout(1500)
        await pg.keyboard.press('Space');await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+'/fog_game.png')
        await pg.keyboard.press('f');await pg.wait_for_timeout(1500)
        await pg.screenshot(path=OUT+'/fog_fit.png')
        # click a fogged system
        pos=await pg.evaluate("()=>{const G=__gc.G;const s=G.sys.find(s=>s.fog&&s.owner>=0);const p=__gc.toS(s.x,s.y);return p}")
        await pg.mouse.move(pos[0],pos[1]);await pg.wait_for_timeout(300);await pg.mouse.click(pos[0],pos[1]);await pg.wait_for_timeout(500)
        await pg.screenshot(path=OUT+'/fog_sys.png')
        print('errors',errs)
        await b.close()
asyncio.run(main())
