import asyncio,os,pathlib
from playwright.async_api import async_playwright
ROOT=pathlib.Path(__file__).resolve().parents[2];PAGE='file://'+str(ROOT/'dist'/'GalacticCrisis.html')
SETUP="""()=>{const S=__gc.S,me=S.human;const sys=S.sys;
 // pick an own system with a non-own neighbour
 let a=-1,b=-1;for(const s of sys){if(s.owner!==me)continue;const n=s.adj.find(x=>sys[x].owner>=0&&sys[x].owner!==me&&!sys[x].cap);if(n!=null){a=s.id;b=n;break}}
 const o=sys[b].owner;const k=a<b?a+'|'+b:b+'|'+a;const kw=me<o?me+'|'+o:o+'|'+me;S.war[kw]=S.war[kw]||{t0:S.t,kill:{[me]:0,[o]:0}};
 // a big siege stack already at the enemy system, and a head-on meeting on the lane
 const big=S.fleets.find(f=>f.own===me);big.n.S=(big.n.S||0)+12;big.n.N=(big.n.N||0)+6;big.at=b;big.mv=null;big.path=[];
 for(const f of S.fleets)if(f.at===b&&f.own!==me){f.n={L:0,N:0,S:0,F:0}}sys[b].sb=0;sys[b].sbF=0;
 return [a,b,big.id]}"""
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
        pg=await br.new_page(viewport={'width':1600,'height':900});errs=[];pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(PAGE+'#autotest');await pg.wait_for_timeout(700)
        await pg.click('#title [data-a=newgame]');await pg.click('[data-a=pick][data-k=sol]');await pg.click('[data-a=launch]');await pg.wait_for_timeout(1200)
        a,b,fid=await pg.evaluate(SETUP)
        await pg.evaluate("()=>{__gc.step(0.05);__gc.renderUI()}")
        pos=await pg.evaluate(f"()=>{{const s=__gc.G.sys[{b}];return __gc.toS(s.x,s.y)}}")
        # select the big army by clicking its badge region via the hook
        await pg.evaluate(f"()=>{{window.__selFleet&&0}}")
        await pg.keyboard.press('Tab');await pg.wait_for_timeout(300)
        for i in range(6):
            sel=await pg.evaluate(f"()=>__gc.G.fleets.findIndex(f=>f.id==={fid})")
            txt=await pg.inner_text('#info')
            if 'siege' in txt.lower() and 'limit' in txt.lower(): break
            await pg.keyboard.press('Tab');await pg.wait_for_timeout(200)
        print('dock:',(await pg.inner_text('#info')).replace('\\n',' | ')[:300])
        await pg.screenshot(path='/tmp/gc4/siege_warn.png')
        # lane battle: enemy army from b heads to a, ours from a heads to b
        await pg.evaluate(f"""()=>{{const S=__gc.S,me=S.human,o=S.sys[{b}].owner;const x=S.fleets.find(f=>f.id==={fid});x.n.S=0;
          const e=S.fleets.find(f=>f.own===o)||null;
          const mk=(own,at,n)=>{{const f=JSON.parse(JSON.stringify(x));f.id=9000+own;f.own=own;f.at=at;f.n=n;f.path=[];f.mv=null;f.role='army';S.fleets.push(f);return f}};
          const A=mk(me,{a},{{L:2,N:5,S:0,F:0}}),B=mk(o,{b},{{L:2,N:4,S:0,F:0}});A.path=[{b}];B.path=[{a}];x.at={a};
          for(const f of S.fleets)if(f.at==={b}&&f!==B)f.at={a}}}""")
        for i in range(40):
            await pg.evaluate("()=>__gc.step(0.1)");
            if await pg.evaluate("()=>Object.keys(__gc.S.lbat||{}).length>0"): break
        await pg.evaluate("()=>{__gc.step(0.6);__gc.renderUI()}")
        await pg.evaluate(f"()=>{{const s=__gc.G.sys[{a}],t=__gc.G.sys[{b}];__gc.cam.x=(s.x+t.x)/2;__gc.cam.y=(s.y+t.y)/2;__gc.cam.z=2.2}}")
        await pg.wait_for_timeout(400);await pg.screenshot(path='/tmp/gc4/lane_battle.png')
        print('lane battles',await pg.evaluate("()=>Object.keys(__gc.G.lbat||{}).length"),await pg.evaluate("()=>__gc.G.fleets.filter(f=>f.lb).map(f=>[f.id,f.own,Math.round(f.n.N*10)/10])"),errs)
        await br.close()
asyncio.run(main())
