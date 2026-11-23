import asyncio,os,pathlib
from playwright.async_api import async_playwright
ROOT=pathlib.Path(__file__).resolve().parents[2];PAGE='file://'+str(ROOT/'dist'/'GalacticCrisis.html')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
        for W,H,f in [(1920,1080,'kor'),(1366,768,'sol')]:
            pg=await b.new_page(viewport={'width':W,'height':H});errs=[];pg.on('pageerror',lambda e: errs.append(str(e)))
            await pg.goto(PAGE+'#autotest');await pg.wait_for_timeout(700);await pg.click('[data-a=newgame]');await pg.click(f'[data-a=pick][data-k={f}]');await pg.wait_for_timeout(300)
            await pg.hover('.pkwin span:nth-child(2)');await pg.wait_for_timeout(200)
            await pg.screenshot(path=f'/tmp/gc2/setup_{W}.png');print(W,errs);await pg.close()
        await b.close()
asyncio.run(main())
