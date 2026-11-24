import asyncio,os,pathlib
from playwright.async_api import async_playwright
ROOT=pathlib.Path(__file__).resolve().parents[2];PAGE='file://'+str(ROOT/'dist'/'GalacticCrisis.html')
async def run(pg):
    await pg.goto(PAGE);await pg.wait_for_timeout(700)
    await pg.click('#title [data-a=newgame]');await pg.click('[data-a=launch]');await pg.wait_for_timeout(900)
    return await pg.evaluate("()=>{const e=document.querySelector('#tut');return!!e&&!e.classList.contains('hidden')}")
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
        ctx=await br.new_context(viewport={'width':1600,'height':900});pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e: errs.append(str(e)))
        first=await run(pg);await pg.click('#tut [data-a=tutskip]');await pg.wait_for_timeout(300)
        toast=await pg.inner_text('#toast')
        second=await run(pg)
        print('first game shows tutorial',first,'| after skip, next game shows it',second,'| toast:',toast.strip()[:60],errs)
        await br.close()
asyncio.run(main())
