import asyncio,os,pathlib
from playwright.async_api import async_playwright
ROOT=pathlib.Path(__file__).resolve().parents[2];PAGE='file://'+str(ROOT/'dist'/'GalacticCrisis.html')
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
        pg=await br.new_page(viewport={'width':1600,'height':900});errs=[];pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(PAGE+'#autotest');await pg.wait_for_timeout(700)
        await pg.click('#title [data-a=newgame]');await pg.click('[data-a=pick][data-k=kor]');await pg.wait_for_timeout(300);await pg.screenshot(path='/tmp/gc4/setup_medals.png')
        await pg.click('[data-a=launch]');await pg.wait_for_timeout(1200)
        # make the army big to show both warnings, fast forward so a medal is earned
        await pg.evaluate("()=>{const S=__gc.S,me=S.human;const f=S.fleets.find(x=>x.own===me);f.n.N+=20;for(let i=0;i<4*60;i++)__gc.step(0.25);__gc.renderUI()}")
        await pg.keyboard.press('Tab');await pg.wait_for_timeout(300)
        await pg.click('#tnav [data-v=goals]');await pg.wait_for_timeout(400);await pg.screenshot(path='/tmp/gc4/goals.png')
        print(await pg.evaluate("()=>[__gc.G.medal,__gc.G.fac[__gc.G.human].fl,__gc.G.fac[__gc.G.human].mil]"),errs)
        await br.close()
asyncio.run(main())
