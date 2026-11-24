import asyncio,os,pathlib
from playwright.async_api import async_playwright
ROOT=pathlib.Path(__file__).resolve().parents[2];PAGE='file://'+str(ROOT/'dist'/'GalacticCrisis.html')
O='/tmp/gc5';os.makedirs(O,exist_ok=True)
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
        for W,H in [(1600,900),(1366,768)]:
            pg=await br.new_page(viewport={'width':W,'height':H});errs=[];pg.on('pageerror',lambda e: errs.append(str(e)))
            await pg.goto(PAGE+'#autotest');await pg.wait_for_timeout(700)
            await pg.click('#title [data-a=newgame]');await pg.click('[data-a=pick][data-k=dex]');await pg.click('[data-a=launch]');await pg.wait_for_timeout(900)
            await pg.evaluate("()=>__gc.tut()");await pg.wait_for_timeout(500)
            steps=[]
            for n in range(14):
                i=await pg.evaluate("()=>__gc.tutStep")
                if i<0: break
                steps.append(i)
                if W==1600: await pg.screenshot(path=f'{O}/tut{i}.png')
                nxt=await pg.query_selector('#tut [data-a=tutnext]')
                if nxt: await nxt.click()
                elif i==4: await pg.keyboard.press('Tab')
                elif i==5:
                    pos=await pg.evaluate("()=>{const G=__gc.G,me=G.human;const f=G.fleets.find(x=>x.own===me&&!x.mv);const s=G.sys[f.at];const t=G.sys[s.adj[0]];return __gc.toS(t.x,t.y)}")
                    await pg.mouse.click(pos[0],pos[1],button='right')
                elif i==6: await pg.keyboard.press('Space')
                await pg.wait_for_timeout(600)
            print(W,'steps seen',steps,'still running',await pg.evaluate("()=>__gc.tutStep"))
            # war declared on the player
            await pg.evaluate("""()=>{const S=__gc.S,me=S.human;const o=[0,1,2,3].find(i=>i!==me&&!S.war[(i<me?i+'|'+me:me+'|'+i)]);const k=o<me?o+'|'+me:me+'|'+o;
              S.war[k]={t0:S.t,a:o,b:me,took:{[o]:0,[me]:0},kill:{[o]:0,[me]:0},n:{[o]:5,[me]:5},cap:{},str:{[o]:1,[me]:1}};__gc.step(0.05);__gc.renderUI()}""")
            await pg.wait_for_timeout(700);await pg.screenshot(path=f'{O}/war_{W}.png')
            print(W,'errors',errs)
        await br.close()
asyncio.run(main())
