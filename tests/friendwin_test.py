# Kaverit-ikkuna: välilehdet, haku, yksityisviestit, lukemattomat, viimeisimmät, kehys kuvasta.
#   (cd ../emu && TEST_HOOKS=1 PORT=8090 npx tsx src/server.ts) ; python3 tests/friendwin_test.py <tag>
import asyncio, subprocess, sys, time, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; PORT = 8894
URL = f'http://127.0.0.1:{PORT}/testi.html?server=ws://127.0.0.1:8090/ws'; T = sys.argv[1]; passed = failed = 0
def ok(c, m):
    global passed, failed
    if c: passed += 1
    else: failed += 1; print('FAIL', m)
async def reg(b, name, mob=False):
    ctx = await b.new_context(viewport={'width': 390, 'height': 844} if mob else {'width': 1280, 'height': 800}, device_scale_factor=3 if mob else 1, is_mobile=mob, has_touch=mob)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_function("window.ISO&&ISO.auth&&ISO.auth.screen==='login'")
    await pg.click('#auth .switch button'); await pg.fill('#auth [name=name]', name); await pg.fill('#auth [name=email]', name.lower() + '@e.fi')
    await pg.fill('#auth [name=pass]', 'salasana1'); await pg.fill('#auth [name=pass2]', 'salasana1'); await pg.click('#auth button.main')
    await pg.wait_for_function("ISO.online&&ISO.online.active", timeout=10000); return pg, errs
async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
            A, ae = await reg(b, f'Aino{T}', True); B, be = await reg(b, f'Bruno{T}'); C, ce = await reg(b, f'Cecil{T}')
            await B.evaluate(f"ISO.net.send({{h:'f_add',name:'Aino{T}'}})"); await A.wait_for_timeout(700)
            await A.evaluate(f"ISO.net.send({{h:'f_add',name:'Bruno{T}'}})"); await A.wait_for_timeout(700)
            await C.evaluate(f"ISO.net.send({{h:'f_add',name:'Aino{T}'}})"); await A.wait_for_timeout(800)
            await A.wait_for_timeout(5500)   # viimeisimmät päivittyvät 5 s välein
            await A.tap('#fbar .flist'); await A.wait_for_selector('#friendPop.kf .fr2')
            ok(await A.inner_text('#friendPop h3') == 'Kaverit (1)', 'otsikko Kaverit (1)')
            ok(await A.evaluate("document.querySelector('#friendPop .ft.on').dataset.t") == 'friends', 'Kaverit-välilehti auki')
            ok(await A.evaluate("document.body.classList.contains('fwopen')"), 'pyyntöponnahdus ei peitä ikkunaa')
            ok(f'Cecil{T}' in await A.inner_text('#friendPop .flist2'), 'saapunut pyyntö näkyy Kaverit-välilehden alussa')
            await A.wait_for_function("document.getElementById('friendPop').style.backgroundImage.startsWith('url(\"data:') || document.getElementById('friendPop').style.backgroundImage.startsWith('url(data:')", timeout=5000); ok(True, 'kehys piirretty kuvasta')
            ok(await A.evaluate("['tab_on','row','search','chat','more','dot','avatar'].every(n=>getComputedStyle(document.getElementById('friendPop')).getPropertyValue('--fw-'+n).includes('data:image'))"), 'osat luettu osat-kuvasta')
            ok(await A.evaluate("(()=>{const r=document.getElementById('friendPop').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0})()"), 'mahtuu puhelimeen')
            ok(f'Bruno{T}' in await A.inner_text('#friendPop .flist2') and 'Paikalla' in await A.inner_text('#friendPop .flist2') and 'Samassa' not in await A.inner_text('#friendPop .flist2'), 'kaveri ja tila (ei samassa huoneessa -tekstiä)')
            ok(await A.evaluate("!!document.querySelector('#friendPop .ft[data-t=req] .nb')"), 'pyynnöissä numero')
            await A.fill('#friendPop .fsearch input', 'zzz'); await A.wait_for_timeout(200)
            ok('Ei hakutuloksia' in await A.inner_text('#friendPop .flist2'), 'haku suodattaa')
            await A.fill('#friendPop .fsearch input', 'brun'); await A.wait_for_timeout(200)
            ok(f'Bruno{T}' in await A.inner_text('#friendPop .flist2'), 'haku löytää')
            # viesti B -> A: lukematon
            await B.evaluate("ISO.net.send({h:'dm_send',to:[...ISO.social.info.keys()].find(k=>ISO.social.friends.get(k)==='ok'),text:'Moi! Tuu kauppaan'})")
            await A.wait_for_selector('#friendPop .fr2 .chat .nb', timeout=5000); ok(True, 'lukematon viesti näkyy napissa')
            ok(await A.evaluate("document.querySelector('#fbar .flist').classList.contains('unread')"), 'kaverilistanapissa piste')
            await A.tap('#friendPop .fr2 .chat'); await A.wait_for_selector('#friendPop .dmm', timeout=5000)
            ok('Moi! Tuu kauppaan' in await A.inner_text('#friendPop .dmlog'), 'historia näkyy')
            ok(not await A.evaluate("document.querySelector('#fbar .flist').classList.contains('unread')"), 'piste pois')
            await A.fill('#friendPop .dmf input', 'Moikka! Tullaan'); await A.press('#friendPop .dmf input', 'Enter')
            await A.wait_for_function("[...document.querySelectorAll('#friendPop .dmm.me')].some(e=>e.textContent.includes('Tullaan'))", timeout=5000); ok(True, 'oma viesti näkyy')
            await B.wait_for_function("ISO.friendbar && true", timeout=1000)
            await B.wait_for_function("document.getElementById('fbar').querySelector('.flist').classList.contains('unread')", timeout=5000); ok(True, 'vastaanottajalle lukematon')
            await B.click('#fbar .flist'); await B.click('#friendPop .fr2 .chat'); await B.wait_for_function("document.querySelectorAll('#friendPop .dmm').length===2", timeout=5000); ok(True, 'molemmat näkevät keskustelun')
            await A.screenshot(path=str(ROOT / 'tests/shots/fw_dm.png'))
            await A.tap('#friendPop .back'); await A.wait_for_selector('#friendPop .ftabs')
            # pyynnöt
            await A.tap('#friendPop .ft[data-t=req]'); await A.wait_for_selector('#friendPop .req .yes')
            ok(f'Cecil{T}' in await A.inner_text('#friendPop .flist2'), 'pyyntö näkyy')
            await A.screenshot(path=str(ROOT / 'tests/shots/fw_req.png'))
            # viimeisimmät
            await A.tap('#friendPop .ft[data-t=recent]'); await A.wait_for_timeout(300)
            t = await A.inner_text('#friendPop .flist2'); ok(f'Bruno{T}' in t and f'Cecil{T}' in t, f'viimeisimmät: tavatut {t!r}')
            await A.screenshot(path=str(ROOT / 'tests/shots/fw_recent.png'))
            await A.tap('#friendPop .ft[data-t=req]'); await A.tap('#friendPop .req .yes'); await A.wait_for_timeout(800)
            ok(await A.inner_text('#friendPop h3') == 'Kaverit (2)', 'hyväksyntä päivittää määrän')
            # valikko ja kielen vaihto
            await A.tap('#friendPop .ft[data-t=friends]'); await A.tap('#friendPop .fr2 .more'); await A.wait_for_selector('#friendPop .fmenu .del'); ok(True, 'valikko aukeaa')
            await A.screenshot(path=str(ROOT / 'tests/shots/fw_friends.png'))
            await A.tap('#fbar .flist'); ok(await A.is_hidden('#friendPop'), 'sulkeutuu napista')
            await A.tap('#fbar .add'); ok(await A.evaluate("document.querySelector('#friendPop .ft.on').dataset.t") == 'req', 'kaveripyyntönappi avaa pyynnöt')
            ok(not ae and not be and not ce, f'ei sivuvirheitä {ae} {be} {ce}')
            await b.close()
    finally:
        srv.terminate()
    print(f'kaverit-ikkuna: {passed} ok, {failed} virhettä'); sys.exit(1 if failed else 0)
asyncio.run(main())
