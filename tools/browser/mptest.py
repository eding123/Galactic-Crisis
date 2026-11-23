import asyncio,sys,json
from playwright.async_api import async_playwright
import os,pathlib
ROOT=pathlib.Path(__file__).resolve().parents[2]
PAGE='file://'+str(ROOT/'dist'/'GalacticCrisis.html')
OUT=os.environ.get('OUT','/tmp/gc');os.makedirs(OUT,exist_ok=True)
URL=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:7740/'
ADDR=URL.split('//')[1].rstrip('/')
async def page(b,name,errs):
    c=await b.new_context(viewport={'width':1920,'height':1080})
    pg=await c.new_page();pg.on('pageerror',lambda e: errs.append(name+': '+str(e)));pg.on('console',lambda m: errs.append(name+' console: '+m.text) if m.type=='error' else None)
    await pg.goto(URL+'#autotest');await pg.wait_for_timeout(900);return pg
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
        errs=[]
        A=await page(b,'A',errs);B=await page(b,'B',errs)
        await A.screenshot(path=OUT+'/mp_title.png')
        await A.click('[data-a=mpmenu]');await A.wait_for_timeout(1500)
        await A.fill('#mpname','Ada');await A.screenshot(path=OUT+'/mp_hub.png')
        await A.click('[data-a=mphost]');await A.wait_for_timeout(1200)
        print('A screen',await A.evaluate('__gc.screen'))
        await B.click('[data-a=mpmenu]');await B.wait_for_timeout(500);await B.fill('#mpname','Brin');await B.fill('#mpaddr',ADDR);await B.click('[data-a=mpjoin]');await B.wait_for_timeout(1200)
        print('B screen',await B.evaluate('__gc.screen'))
        await A.click('#lobby [data-a=mpseat][data-k=kor]');await A.wait_for_timeout(400)
        await B.click('#lobby [data-a=mpseat][data-k=dex]');await B.wait_for_timeout(400)
        await A.fill('#lchatin','gl hf');await A.keyboard.press('Enter');await A.wait_for_timeout(300)
        await A.click('#lobby [data-a=mpopt][data-k=size][data-v=classic]');await A.wait_for_timeout(400)
        await A.screenshot(path=OUT+'/mp_lobby_host.png')
        print('start disabled?',await A.is_disabled('[data-a=mpstart]'),await A.inner_text('#lobby .lact'))
        await B.click('#lobby [data-a=mpready]');await B.wait_for_timeout(500)
        await B.screenshot(path=OUT+'/mp_lobby_guest.png')
        await A.click('[data-a=mpstart]');await A.wait_for_timeout(2500)
        print('screens',await A.evaluate('__gc.screen'),await B.evaluate('__gc.screen'))
        print('A me',await A.evaluate('__gc.G.human'),'B me',await B.evaluate('__gc.G.human'),'fogged',await B.evaluate('__gc.G.fogged'))
        # let it run
        await A.wait_for_timeout(6000)
        tA=await A.evaluate('__gc.G.t');print('t after 6s',round(tA,1))
        # B: move army via UI flow (select army with Tab, click a neighbour twice)
        await B.keyboard.press('Tab');await B.wait_for_timeout(600)
        pos=await B.evaluate("""()=>{const G=__gc.G,me=G.human;const fl=G.fleets.find(f=>f.own===me&&!f.mv);if(!fl)return null;const s=G.sys[fl.at];const t=G.sys[s.adj[0]];return __gc.toS(t.x,t.y)}""")
        if pos:
            await B.mouse.click(pos[0],pos[1]);await B.wait_for_timeout(200);await B.mouse.click(pos[0],pos[1]);await B.wait_for_timeout(900)
        print('B fleet moving',await B.evaluate("()=>__gc.G.fleets.filter(f=>f.own===__gc.G.human).map(f=>!!f.mv||f.path.length>0)"))
        # B: upgrade via Do next
        d=await B.query_selector('#next .act:not([disabled])')
        if d: await d.click();await B.wait_for_timeout(700)
        # pause by B, speed by A
        await B.keyboard.press('Space');await B.wait_for_timeout(700)
        await A.evaluate('__gc.renderUI()');print('after renderUI',await A.evaluate("document.querySelector('#paused').className"),await A.evaluate('__gc.G.over'));print('paused text A:',await A.inner_text('#paused'),'| visible',await A.is_visible('#paused'),await A.evaluate("()=>({p:__gc.NET.paused,sp:__gc.G.speed,cls:document.querySelector('#paused').className,scr:__gc.screen})"))
        await A.screenshot(path=OUT+'/mp_game_A.png')
        await B.keyboard.press('Space');await B.wait_for_timeout(500)
        await A.keyboard.press('3');await A.wait_for_timeout(5000)
        # chat in game
        await B.keyboard.press('Enter');await B.wait_for_timeout(200);await B.keyboard.type('attacking north');await B.keyboard.press('Enter');await B.wait_for_timeout(500)
        await A.screenshot(path=OUT+'/mp_game_A2.png');await B.screenshot(path=OUT+'/mp_game_B.png')
        # fog leak check: B's view vs what B's faction should see
        leak=await B.evaluate("""()=>{const G=__gc.G,me=G.human;const vis=G.vis;let bad=0;for(const fl of G.fleets){if(fl.own===me)continue;const ok=fl.mv?(vis[fl.mv.from]||vis[fl.mv.to]):vis[fl.at];if(!ok)bad++}const otherCr=G.fac.filter((f,i)=>i!==me&&f.cr>0).length;return{bad,otherCr,fog:G.sys.filter(s=>s.fog).length,n:G.sys.length,hasMem:'mem' in G,deck:'deck' in G}}""")
        print('fog check B',leak)
        # reconnect: reload B
        await B.reload();await B.wait_for_timeout(1500);await B.click('[data-a=mpmenu]');await B.wait_for_timeout(300);await B.fill('#mpaddr',ADDR);await B.click('[data-a=mpjoin]');await B.wait_for_timeout(2500)
        print('B after rejoin',await B.evaluate('__gc.screen'),await B.evaluate('__gc.G&&__gc.G.human'))
        # host ends game
        await A.keyboard.press('Escape');await A.wait_for_timeout(300)
        await A.click('#modal [data-a=endask]');await A.click('#modal [data-a=mok]');await A.wait_for_timeout(3500)
        print('end screens',await A.evaluate('__gc.screen'),await B.evaluate('__gc.screen'))
        await B.screenshot(path=OUT+'/mp_results_B.png')
        await A.click('[data-a=mplobby]');await A.wait_for_timeout(1200)
        print('after lobby',await A.evaluate('__gc.screen'),await B.evaluate('__gc.screen'))
        print('errors',errs[:8])
        await b.close()
asyncio.run(main())
