# Latausruutu: kuvat puhelimella ja tietokoneella. Kirjautumistunnus + vastaamaton palvelin pitävät ruudun auki "Yhdistetään"-vaiheessa.
import asyncio, socket, subprocess, sys, time, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; OUT = ROOT / 'shots' / 'boot'; OUT.mkdir(parents=True, exist_ok=True)
dead = socket.socket(); dead.bind(('127.0.0.1', 8091)); dead.listen(8)   # ottaa yhteyden vastaan, ei vastaa koskaan
URL = 'http://127.0.0.1:8898/testi.html?luo=0&server=ws://127.0.0.1:8091/ws'
async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8898', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    fails = 0
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
            for name, opt in [('puhelin', dict(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)),
                              ('tietokone', dict(viewport={'width': 1440, 'height': 810})), ('vaaka_puhelin', dict(viewport={'width': 844, 'height': 390}, device_scale_factor=2, is_mobile=True, has_touch=True)),
                              ('neliö', dict(viewport={'width': 1024, 'height': 1024}))]:
                for lang in ('fi', 'en'):
                    ctx = await b.new_context(**opt)
                    await ctx.add_init_script(f"localStorage.setItem('snowstorm.token','x'.repeat(40)); localStorage.setItem('pikselihuone.lang','{lang}')")
                    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
                    await pg.goto(URL); await pg.wait_for_timeout(3500)
                    await pg.screenshot(path=str(OUT / f'{lang}_{name}.png'))
                    info = await pg.evaluate("""(()=>{const r=e=>document.querySelector(e).getBoundingClientRect(),W=innerWidth,H=innerHeight,inn=q=>{const b=r(q);return b.left>=0&&b.right<=W&&b.top>=0&&b.bottom<=H};
                       return {logo:inn('#boot .logo'),bar:inn('#boot .bar'),txt:document.querySelector('#boot .txt').textContent,pct:document.querySelector('#boot .pct').textContent,
                       over:r('#boot .logo').bottom<=r('#boot .bar').top}})()""")
                    ok = info['logo'] and info['bar'] and info['over'] and not errs
                    fails += not ok; print(name, lang, info, errs[:1])
                    await ctx.close()
            # ilman tunnusta: kirjautumissivu tulee esiin ja latausruutu poistuu
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}); pg = await ctx.new_page()
            await pg.goto('http://127.0.0.1:8898/testi.html'); await pg.wait_for_timeout(2500)
            gone = await pg.evaluate("!document.getElementById('boot')"); print('poistuu kirjautumissivulle', gone); fails += not gone
            await pg.screenshot(path=str(OUT / 'kirjautuminen.png'))
            await b.close()
    finally: srv.terminate()
    print('virheitä', fails); sys.exit(1 if fails else 0)
asyncio.run(main())
