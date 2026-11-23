import asyncio,os,pathlib
from playwright.async_api import async_playwright
ROOT=pathlib.Path(__file__).resolve().parents[2];PAGE='file://'+str(ROOT/'dist'/'GalacticCrisis.html')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':1366,'height':768});errs=[];pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(PAGE+'#autotest');await pg.wait_for_timeout(700)
        await pg.click('#title [data-a=newgame]');await pg.click('[data-a=pick][data-k=dex]');await pg.click('[data-a=launch]');await pg.wait_for_timeout(2500)
        await pg.keyboard.press('Tab');await pg.wait_for_timeout(700)
        pos=await pg.evaluate("""()=>{const G=__gc.G,me=G.human;const fl=G.fleets.find(f=>f.own===me);const s=G.sys[fl.at];const t=G.sys[s.adj.find(a=>G.sys[a].owner!==me)??s.adj[0]];return __gc.toS(t.x,t.y)}""")
        await pg.mouse.move(pos[0],pos[1]);await pg.wait_for_timeout(500);await pg.screenshot(path='/tmp/gc4/hover.png')
        await pg.mouse.click(pos[0],pos[1],button='right');await pg.wait_for_timeout(600);await pg.screenshot(path='/tmp/gc4/moved.png')
        print(errs);await b.close()
asyncio.run(main())
