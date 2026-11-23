import asyncio,sys,os,pathlib
from playwright.async_api import async_playwright
ROOT=pathlib.Path(__file__).resolve().parents[2];PAGE='file://'+str(ROOT/'dist'/'GalacticCrisis.html')
OUT=os.environ.get('OUT','/tmp/gc2');os.makedirs(OUT,exist_ok=True)
FAC=sys.argv[1] if len(sys.argv)>1 else 'dex'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
        for W,H in [(1920,1080),(1366,768)]:
            pg=await b.new_page(viewport={'width':W,'height':H});errs=[];pg.on('pageerror',lambda e: errs.append(str(e)))
            await pg.goto(PAGE+'#autotest');await pg.wait_for_timeout(800)
            if W==1920: await pg.screenshot(path=f'{OUT}/title_{W}.png')
            await pg.click('[data-a=newgame]');await pg.click(f'[data-a=pick][data-k={FAC}]');await pg.click('[data-a=size][data-k=large]')
            if W==1920: await pg.screenshot(path=f'{OUT}/setup_{W}.png')
            await pg.click('[data-a=launch]');await pg.wait_for_timeout(300)
            if W==1920: await pg.screenshot(path=f'{OUT}/brief_{W}.png')
            await pg.click('#paused [data-a=resume]');await pg.wait_for_timeout(600)
            await pg.evaluate("()=>{for(let i=0;i<300;i++)__gc.step(0.1)}");await pg.keyboard.press('Space');await pg.wait_for_timeout(700)
            await pg.screenshot(path=f'{OUT}/game_{W}.png')
            # click own capital
            pos=await pg.evaluate("()=>{const G=__gc.G;const s=G.sys[G.fac[G.human].cap];return __gc.toS(s.x,s.y)}")
            await pg.mouse.click(pos[0],pos[1]);await pg.wait_for_timeout(500);await pg.screenshot(path=f'{OUT}/sys_{W}.png')
            # select army with Tab and click a target
            await pg.keyboard.press('Tab');await pg.wait_for_timeout(900)
            await pg.screenshot(path=f'{OUT}/army_{W}.png')
            tp=await pg.evaluate("()=>{const G=__gc.G,me=G.human;const fl=G.fleets.find(f=>f.own===me);const s=G.sys[fl.at];const t=G.sys[G.sys[s.adj[0]].adj.find(x=>x!==s.id)??s.adj[0]];return __gc.toS(t.x,t.y)}")
            await pg.mouse.click(tp[0],tp[1]);await pg.wait_for_timeout(600);await pg.screenshot(path=f'{OUT}/target_{W}.png')
            await pg.keyboard.press('Escape');await pg.keyboard.press('Escape');await pg.keyboard.press('q');await pg.wait_for_timeout(500);await pg.screenshot(path=f'{OUT}/realm_{W}.png')
            await pg.keyboard.press('e');await pg.wait_for_timeout(400);await pg.screenshot(path=f'{OUT}/diplo_{W}.png')
            await pg.keyboard.press('g');await pg.wait_for_timeout(400);await pg.screenshot(path=f'{OUT}/goals_{W}.png')
            print(W,'errors',errs[:5]);await pg.close()
        await b.close()
asyncio.run(main())
