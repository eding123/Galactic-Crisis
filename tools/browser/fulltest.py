import asyncio
from playwright.async_api import async_playwright
import os,pathlib
ROOT=pathlib.Path(__file__).resolve().parents[2]
PAGE='file://'+str(ROOT/'dist'/'GalacticCrisis.html')
OUT=os.environ.get('OUT','/tmp/gc');os.makedirs(OUT,exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
        for fac,size in [('sol','vast'),('kor','classic'),('dex','large'),('rav','large')]:
            pg=await b.new_page(viewport={'width':1600,'height':900})
            errs=[];pg.on('pageerror',lambda e: errs.append(str(e)));pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
            await pg.goto(PAGE+'#autotest');await pg.wait_for_timeout(800)
            await pg.click('[data-a=newgame]');await pg.click(f'[data-a=pick][data-k={fac}]');await pg.click(f'[data-a=size][data-k={size}]');await pg.click('[data-a=launch]');await pg.wait_for_timeout(400);await pg.click('#paused [data-a=resume]');await pg.wait_for_timeout(300)
            moves=0
            for k in range(36):
                await pg.evaluate("()=>{for(let i=0;i<250;i++){if(__gc.G.over)break;__gc.step(0.1)}}")
                await pg.wait_for_timeout(120)
                if await pg.evaluate('__gc.G.over'):break
                d=await pg.query_selector('#next .act:not([disabled])')
                if d and k%3==0:
                    try: await d.click(timeout=1500)
                    except Exception: pass
                if k%4==1:
                    # select own army with Tab, right-click a system to move
                    await pg.keyboard.press('Tab');await pg.wait_for_timeout(500)
                    pos=await pg.evaluate("""()=>{const G=__gc.G,me=G.human;const fl=G.fleets.find(f=>f.own===me);if(!fl)return null;const s=G.sys[fl.mv?fl.mv.to:fl.at];const vb=[30,90,innerWidth-380,innerHeight-300];let best=null,bd=1e9;for(const t of G.sys){if(t.owner===me)continue;const p=__gc.toS(t.x,t.y);if(p[0]<vb[0]||p[0]>vb[2]||p[1]<vb[1]||p[1]>vb[3])continue;const d=Math.hypot(t.x-s.x,t.y-s.y);if(d<bd){bd=d;best=p}}return best}""")
                    if pos:
                        before=await pg.evaluate("()=>__gc.G.fleets.filter(f=>f.own===__gc.G.human&&(f.mv||f.path.length)).length")
                        await pg.mouse.click(pos[0],pos[1],button='right');await pg.wait_for_timeout(250)
                        after=await pg.evaluate("()=>__gc.G.fleets.filter(f=>f.own===__gc.G.human&&(f.mv||f.path.length)).length")
                        if after>before or after>0: moves+=1
                if k==12:
                    await pg.keyboard.press('F5');await pg.wait_for_timeout(200);t1=await pg.evaluate('__gc.G.t')
                    await pg.evaluate("()=>{for(let i=0;i<100;i++)__gc.step(0.1)}");await pg.keyboard.press('F9');await pg.wait_for_timeout(300)
                    t2=await pg.evaluate('__gc.G.t');print('  quickload t',round(t1,1),'->',round(t2,1))
                    await pg.keyboard.press('1')
            over=await pg.evaluate('__gc.G.over')
            if not over:
                for _ in range(5):
                    if await pg.is_visible('#modal [data-a=endask]'): break
                    await pg.keyboard.press('Escape');await pg.wait_for_timeout(150)
                if not await pg.is_visible('#modal'): await pg.keyboard.press('Escape')
                await pg.click('#modal [data-a=endask]');await pg.click('#modal [data-a=mok]')
            await pg.wait_for_timeout(2500)
            await pg.screenshot(path=f'{OUT}/f_{fac}.png')
            print(fac,size,'t',round(await pg.evaluate('__gc.G.t')),'screen',await pg.evaluate('__gc.screen'),'tiers',await pg.evaluate('__gc.G.res.map(r=>r.tier)'),'winner',await pg.evaluate('__gc.G.winner'),'moves',moves,'errors',errs[:3])
            await pg.close()
        await b.close()
asyncio.run(main())
