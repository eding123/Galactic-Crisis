import asyncio,sys
from playwright.async_api import async_playwright
import os,pathlib
ROOT=pathlib.Path(__file__).resolve().parents[2]
PAGE='file://'+str(ROOT/'dist'/'GalacticCrisis.html')
OUT=os.environ.get('OUT','/tmp/gc');os.makedirs(OUT,exist_ok=True)
W=int(sys.argv[1]) if len(sys.argv)>1 else 1920
H=int(sys.argv[2]) if len(sys.argv)>2 else 1080
FAC=sys.argv[3] if len(sys.argv)>3 else 'kor'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        pg=await b.new_page(viewport={'width':W,'height':H})
        errs=[];pg.on('pageerror',lambda e: errs.append(str(e)));pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto(PAGE+'#autotest');await pg.wait_for_timeout(2500)
        await pg.screenshot(path=f's_title_{W}.png')
        await pg.click('[data-a=newgame]');await pg.wait_for_timeout(400)
        await pg.click(f'[data-a=pick][data-k={FAC}]');await pg.wait_for_timeout(200)
        await pg.screenshot(path=f's_setup_{W}.png')
        await pg.click('[data-a=launch]');await pg.wait_for_timeout(900)
        await pg.screenshot(path=f's_brief_{W}.png')
        await pg.click('#paused [data-a=resume]');await pg.wait_for_timeout(5000)
        await pg.screenshot(path=f's_game_{W}.png')
        # click own capital
        pos=await pg.evaluate("""()=>{const G=__gc.G;const f=G.fac[G.human];const s=G.sys[f.cap>=0?f.cap:f.home];const p=__gc.toS(s.x,s.y);return {x:p[0],y:p[1]}}""")
        await pg.mouse.click(pos['x'],pos['y']);await pg.wait_for_timeout(500)
        await pg.screenshot(path=f's_sys_{W}.png')
        # select army via Tab, target a neighbour, hover
        await pg.keyboard.press('Tab');await pg.wait_for_timeout(700)
        pos=await pg.evaluate("""()=>{const G=__gc.G;const me=G.human;const fl=G.fleets.find(f=>f.own===me);const s=G.sys[fl.at];const t=G.sys[s.adj.find(i=>G.sys[i].owner!==me)??s.adj[0]];const p=__gc.toS(t.x,t.y);return {x:p[0],y:p[1]}}""")
        await pg.mouse.click(pos['x'],pos['y']);await pg.wait_for_timeout(300);await pg.mouse.move(pos['x']+3,pos['y']+2);await pg.wait_for_timeout(500)
        await pg.screenshot(path=f's_target_{W}.png')
        await pg.keyboard.press('Enter');await pg.wait_for_timeout(300)
        await pg.keyboard.press('e');await pg.wait_for_timeout(400)
        await pg.click('#sel .frow[data-a=fac] >> nth=3');await pg.wait_for_timeout(400)
        await pg.screenshot(path=f's_fac_{W}.png')
        await pg.keyboard.press('3');await pg.wait_for_timeout(12000)
        await pg.keyboard.press('q');await pg.wait_for_timeout(500)
        await pg.screenshot(path=f's_later_{W}.png')
        await pg.keyboard.press('Escape');await pg.wait_for_timeout(300)
        if not await pg.is_visible('#modal'): await pg.keyboard.press('Escape')
        await pg.wait_for_timeout(500)
        await pg.screenshot(path=f's_pause_{W}.png')
        await pg.click('#modal [data-a=settings]');await pg.wait_for_timeout(400);await pg.screenshot(path=f's_settings_{W}.png')
        await pg.click('[data-a=mback]');await pg.click('#modal [data-a=howto]');await pg.wait_for_timeout(400);await pg.click('[data-a=howtab][data-k=fight]');await pg.screenshot(path=f's_howto_{W}.png')
        await pg.click('[data-a=mback]');await pg.click('#modal [data-a=savemenu]');await pg.click('[data-a=dosave][data-k="1"]');await pg.wait_for_timeout(300);await pg.screenshot(path=f's_saves_{W}.png')
        await pg.click('[data-a=mback]');await pg.click('[data-a=endask]');await pg.wait_for_timeout(300);await pg.click('[data-a=mok]');await pg.wait_for_timeout(3500)
        await pg.screenshot(path=f's_results_{W}.png')
        print('screen',await pg.evaluate('__gc.screen'),'t',await pg.evaluate('__gc.G.t'))
        print('errors',errs[:8])
        await b.close()
asyncio.run(main())
