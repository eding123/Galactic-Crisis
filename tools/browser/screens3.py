import asyncio,os,pathlib
from playwright.async_api import async_playwright
ROOT=pathlib.Path(__file__).resolve().parents[2];PAGE='file://'+str(ROOT/'dist'/'GalacticCrisis.html')
O='/tmp/gc3';os.makedirs(O,exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
        for W,H in [(1920,1080),(1366,768)]:
            pg=await b.new_page(viewport={'width':W,'height':H});errs=[];pg.on('pageerror',lambda e: errs.append(str(e)))
            await pg.goto(PAGE+'#autotest');await pg.wait_for_timeout(900);await pg.screenshot(path=f'{O}/title_{W}.png')
            await pg.click('[data-a=mpmenu]');await pg.wait_for_timeout(400);await pg.screenshot(path=f'{O}/mp_{W}.png')
            await pg.click('#mp [data-a=totitle]');await pg.click('#title [data-a=newgame]');await pg.click('[data-a=pick][data-k=dex]');await pg.click('[data-a=launch]');await pg.wait_for_timeout(900)
            await pg.screenshot(path=f'{O}/start_{W}.png')
            await pg.click('#paused [data-a=resume]');await pg.wait_for_timeout(300)
            await pg.keyboard.press('Escape');await pg.wait_for_timeout(300);await pg.screenshot(path=f'{O}/pause_{W}.png')
            await pg.click('#modal [data-a=settings]');await pg.wait_for_timeout(300);await pg.screenshot(path=f'{O}/settings_{W}.png')
            await pg.keyboard.press('Escape');await pg.keyboard.press('Escape');await pg.wait_for_timeout(300)
            await pg.evaluate("()=>{for(let i=0;i<2400;i++)__gc.step(0.1)}");await pg.evaluate("()=>{__gc.endGame()}");await pg.wait_for_timeout(1800)
            await pg.screenshot(path=f'{O}/results_{W}.png')
            await pg.click('#results [data-a=totitle]');await pg.wait_for_timeout(500);await pg.screenshot(path=f'{O}/title2_{W}.png')
            print(W,errs[:3]);await pg.close()
        await b.close()
asyncio.run(main())
