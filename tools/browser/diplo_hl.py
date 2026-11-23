import asyncio,os,pathlib
from playwright.async_api import async_playwright
ROOT=pathlib.Path(__file__).resolve().parents[2];PAGE='file://'+str(ROOT/'dist'/'GalacticCrisis.html')
O='/tmp/gc4';os.makedirs(O,exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
        for W,H in [(1920,1080),(1366,768)]:
            pg=await b.new_page(viewport={'width':W,'height':H});errs=[];pg.on('pageerror',lambda e: errs.append(str(e)))
            await pg.goto(PAGE+'#autotest');await pg.wait_for_timeout(700)
            await pg.click('#title [data-a=newgame]');await pg.click('[data-a=pick][data-k=kor]');await pg.click('[data-a=launch]');await pg.wait_for_timeout(500)
            await pg.click('#paused [data-a=resume]')
            n=0
            while n<120 and not await pg.query_selector('#next [data-hl]'):
                await pg.wait_for_timeout(250);n+=1
            await pg.keyboard.press('Space');await pg.wait_for_timeout(200)
            hl=await pg.query_selector('#next [data-hl]')
            print(W,'suggestion',hl and await hl.get_attribute('data-hl'))
            if hl:
                await hl.click();await pg.wait_for_timeout(450);await pg.screenshot(path=f'{O}/hl_{W}.png')
                await pg.wait_for_timeout(2000);await pg.screenshot(path=f'{O}/after_{W}.png')
            await pg.click('#tnav [data-v=realm]');await pg.wait_for_timeout(300);await pg.screenshot(path=f'{O}/realm_{W}.png')
            print(W,errs)
        await b.close()
asyncio.run(main())
