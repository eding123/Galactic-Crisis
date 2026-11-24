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
            for n in range(20):
                i=await pg.evaluate("()=>__gc.tutStep")
                if i<0: break
                steps.append(i)
                if W==1600: await pg.screenshot(path=f'{O}/tut{i}.png')
                nxt=await pg.query_selector('#tut [data-a=tutnext]')
                btn=await pg.query_selector('#tut .btn.pri[data-a=tutnext]')
                if btn: await btn.click()
                elif i==3:
                    up=await pg.evaluate("()=>{const s=__gc.G.sys.filter(x=>x.owner===__gc.G.human&&x.dev<5&&!x.job).sort((a,b)=>a.dev-b.dev||a.cap-b.cap)[0];return __gc.toS(s.x,s.y)}")
                    await pg.mouse.click(up[0],up[1]);await pg.wait_for_timeout(500)
                    if W==1600: await pg.screenshot(path=f'{O}/tut3b.png')
                    b=await pg.query_selector('#actbar [data-x=dev]')
                    if b: await b.click()
                elif i==4: await pg.keyboard.press('Tab')
                elif i==7:
                    y=await pg.evaluate("()=>{const L=__gc.G.sys.filter(x=>x.owner===__gc.G.human&&x.yard);const s=L.find(x=>x.cap)||L[0];return __gc.toS(s.x,s.y)}")
                    await pg.mouse.click(y[0],y[1]);await pg.wait_for_timeout(500)
                    if W==1600: await pg.screenshot(path=f'{O}/tut7b.png')
                    b=await pg.query_selector('#actbar [data-a=build]:not(:disabled)')
                    if b: await b.click()
                    else: await pg.click('#tut [data-a=tutnext]')
                elif i==5:
                    pos=await pg.evaluate("()=>{const G=__gc.G;const m=document.querySelector('#tut .tbody p').textContent.match(/Right-click (.+?)[.] /);const t=G.sys.find(x=>x.name===m[1]);return __gc.toS(t.x,t.y)}")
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
