import asyncio,os,pathlib
from playwright.async_api import async_playwright
ROOT=pathlib.Path(__file__).resolve().parents[2];PAGE='file://'+str(ROOT/'dist'/'GalacticCrisis.html')
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
        for W,H in [(1600,900),(1366,768)]:
            pg=await br.new_page(viewport={'width':W,'height':H});errs=[];pg.on('pageerror',lambda e: errs.append(str(e)))
            await pg.goto(PAGE+'#autotest');await pg.wait_for_timeout(700);await pg.screenshot(path=f'/tmp/gc5/title_{W}.png')
            await pg.click('#title .help');await pg.wait_for_timeout(300)
            how=await pg.evaluate("()=>!!document.querySelector('#modal .howbox')&&!document.querySelector('#modal').classList.contains('hidden')")
            await pg.keyboard.press('Escape');await pg.wait_for_timeout(300)
            await pg.click('#title [data-a=tutnew]');await pg.wait_for_timeout(900)
            tut=await pg.evaluate("()=>__gc.tutStep")
            print(W,'help opens how-to',how,'| tutorial step',tut,errs)
        await br.close()
asyncio.run(main())
