import asyncio
from playwright.async_api import async_playwright
import os,pathlib
ROOT=pathlib.Path(__file__).resolve().parents[2]
PAGE='file://'+str(ROOT/'dist'/'GalacticCrisis.html')
OUT=os.environ.get('OUT','/tmp/gc');os.makedirs(OUT,exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
        for W,H in [(1920,1080),(1280,720)]:
            c=await b.new_context(viewport={'width':W,'height':H});A=await c.new_page()
            await A.goto('http://localhost:7740/#autotest');await A.wait_for_timeout(900)
            await A.click('[data-a=mpmenu]');await A.fill('#mpname','Ada');await A.wait_for_timeout(600);await A.screenshot(path=f'{OUT}/hub_{W}.png')
            await A.click('[data-a=mphost]');await A.wait_for_timeout(900);await A.click('#lobby [data-a=mpseat][data-k=sol]');await A.wait_for_timeout(500)
            await A.screenshot(path=f'{OUT}/lobby_{W}.png')
            await A.click('[data-a=mpleave]');await A.wait_for_timeout(500);await c.close()
        await b.close()
asyncio.run(main())
