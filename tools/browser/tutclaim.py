import asyncio,os,pathlib
from playwright.async_api import async_playwright
ROOT=pathlib.Path(__file__).resolve().parents[2];PAGE='file://'+str(ROOT/'dist'/'GalacticCrisis.html')
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
        errs=[];bad=0;n=0
        for k in ['sol','kor','dex','rav']:
            for rep in range(3):
                pg=await br.new_page(viewport={'width':1600,'height':900});pg.on('pageerror',lambda e: errs.append(k+': '+(e.stack or str(e))[:300]))
                await pg.goto(PAGE+'#autotest');await pg.wait_for_timeout(500)
                await pg.click('#title [data-a=newgame]');await pg.click(f'[data-a=pick][data-k={k}]');await pg.click('[data-a=launch]');await pg.wait_for_timeout(500)
                await pg.evaluate("()=>__gc.tut()")
                for i in range(5):
                    b=await pg.query_selector('#tut .tlink[data-a=tutnext], #tut .btn.pri[data-a=tutnext]');await b.click();await pg.wait_for_timeout(120)
                r=await pg.evaluate("""()=>{const G=__gc.G,me=G.human;const h=document.querySelector('#tut h3').textContent;const p0=document.querySelector('#tut .tbody p');const mm=p0&&p0.textContent.match(/Right-click (.+?)[.] /);const name=mm&&mm[1];const s=G.sys.find(x=>x.name===name);
                  const fl=G.fleets.find(f=>f.own===me&&!f.mv);const adjMine=fl?G.sys[fl.at].adj.every(j=>G.sys[j].owner===me):null;return[__gc.tutStep,h,name,s?s.owner:'?',s?!!s.outpost:'?',adjMine]}""")
                n+=1
                ok=r[1]!='Claim new land' or (r[3]==-1 and not r[4])
                if not ok: bad+=1
                print(k,r,'OK' if ok else 'BAD');await pg.close()
        print('bad',bad,'of',n,errs)
        await br.close()
asyncio.run(main())
