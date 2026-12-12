# Rare Market selaimessa: kolikkonappi, ylläpito (uusi esine, julkaisu, anna pelaajalle), myynti, osto, lahja, peruutus, loki.
# Emulaattori: (cd ../emu && TEST_HOOKS=1 MARKET_TEST_ADMIN=<nimi> PORT=8090 npx tsx src/server.ts)
#   python3 tests/market_test.py <tag>   (ylläpitäjän nimi on Ma<tag>)
import asyncio, subprocess, sys, time, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; PORT = 8896
URL = f'http://127.0.0.1:{PORT}/testi.html?server=ws://127.0.0.1:8090/ws'; passed = failed = 0
T = sys.argv[1]
def ok(c, m):
    global passed, failed
    if c: passed += 1
    else: failed += 1; print('FAIL', m)
async def register(ctx, name, email):
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_function("window.ISO && ISO.auth && ISO.auth.screen==='login'")
    await pg.click('#auth .switch button'); await pg.fill('#auth [name=name]', name); await pg.fill('#auth [name=email]', email)
    await pg.fill('#auth [name=pass]', 'salasana1'); await pg.fill('#auth [name=pass2]', 'salasana1'); await pg.click('#auth button.main')
    await pg.wait_for_function("ISO.online && ISO.online.active", timeout=10000); return pg, errs
msg = "document.querySelector('#mkWin .msg').textContent"
async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
            cm = await b.new_context(viewport={'width': 1280, 'height': 800})
            ca = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
            cb = await b.new_context(viewport={'width': 1280, 'height': 800})
            M, me = await register(cm, f'Ma{T}', f'm{T}@e.fi'); A, ae = await register(ca, f'Aa{T}', f'a{T}@e.fi'); B, be = await register(cb, f'Bb{T}', f'b{T}@e.fi')
            # kolikkonappi
            await A.wait_for_function("document.querySelector('#mkBtn .n').textContent==='100'", timeout=8000); ok(True, '')
            r = await A.evaluate("(()=>{const a=document.querySelector('#mkBtn').getBoundingClientRect(),c=document.querySelector('#pxCount').getBoundingClientRect();return [a.top>=c.bottom,a.left<=12,a.right<innerWidth/2]})()")
            ok(r[0] and r[1] and r[2], f'kolikkonappi vasemmalla pelaajamäärän alla {r}')
            await A.tap('#mkBtn'); await A.wait_for_selector('#mkWin:not([hidden])')
            ok(await A.is_hidden('#mkWin .tabs [data-t=admin]'), 'pelaajalla ei ylläpitovälilehteä')
            ok(await A.evaluate("document.querySelector('#mkWin .tabs [data-t=market]').classList.contains('on')"), 'kauppa aukeaa ensin')
            await A.tap('#mkWin .tabs [data-t=mine]'); await A.wait_for_timeout(400)
            ok('esineitä' in (await A.inner_text('#mkWin .body')), 'tyhjä esinelista')
            # ylläpito: uusi LTD, julkaisu, anna Aalle
            await M.click('#mkBtn'); await M.wait_for_selector('#mkWin .tabs [data-t=admin]:not([hidden])', timeout=8000); await M.click('#mkWin .tabs [data-t=admin]')
            await M.wait_for_selector('#mkWin form.nd'); await M.fill('#mkWin [name=f_id]', f'kissapatsas_kulta{T}'); await M.fill('#mkWin [name=f_name]', 'Kultainen kissapatsas')
            await M.fill('#mkWin [name=f_max]', '5'); await M.fill('#mkWin [name=f_reason]', 'ensimmäinen esine'); await M.click('#mkWin form.nd button[type=submit]')
            await M.wait_for_selector(f'#mkWin .it[data-id=kissapatsas_kulta{T}] .rel', timeout=5000); ok(True, '')
            await M.click(f'#mkWin .it[data-id=kissapatsas_kulta{T}] .rel'); await M.fill(f'#mkWin .it[data-id=kissapatsas_kulta{T}] .more input', 'julkaisu')
            await M.click(f'#mkWin .it[data-id=kissapatsas_kulta{T}] .more .go'); await M.wait_for_selector(f'#mkWin .it[data-id=kissapatsas_kulta{T}] .iss', timeout=5000)
            for who in (f'Aa{T}', f'Aa{T}'):
                await M.click(f'#mkWin .it[data-id=kissapatsas_kulta{T}] .iss'); await M.fill(f'#mkWin .it[data-id=kissapatsas_kulta{T}] .more .who', who)
                await M.fill(f'#mkWin .it[data-id=kissapatsas_kulta{T}] .more .why', 'testijako selaimessa'); await M.click(f'#mkWin .it[data-id=kissapatsas_kulta{T}] .more .go')
                await M.wait_for_timeout(800)
            await M.wait_for_function(f"(document.querySelector('#mkWin .it[data-id=kissapatsas_kulta{T}]')||{{}}).textContent.includes('2/5')", timeout=5000); ok(True, 'jaettu 2/5')
            ok('issue' in await M.inner_text('#mkWin .body'), 'loki näkyy')
            # Aa saa ilmoituksen ja näkee esineet kuvineen
            await A.wait_for_function("ISO.market.me && ISO.market.me.items.length===2", timeout=8000)
            await A.tap('#mkWin .tabs [data-t=mine]'); await A.wait_for_selector('#mkWin .it .pic img')
            ok('#1/5' in await A.inner_text('#mkWin .body') and 'LTD' in await A.inner_text('#mkWin .body'), 'sarjanumero ja LTD näkyvät')
            ok(await A.evaluate("document.querySelector('#mkWin .it .pic img').src.includes('kissapatsas/card/kortti_0')"), 'kuva pelin kissapatsaasta')
            ok(await A.evaluate("(()=>{const r=document.querySelector('#mkWin').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight})()"), 'ikkuna mahtuu puhelimen näytölle')
            # B avaa kaupan jo nyt: A:n uusi ilmoitus ilmestyy sinne itsestään (reaaliaikainen kauppa)
            await B.click('#mkBtn'); await B.click('#mkWin .tabs [data-t=market]'); await B.wait_for_timeout(500)
            # myynti 80
            await A.tap('#mkWin .it .sell'); await A.fill('#mkWin .it .more input', '80')
            await A.screenshot(path=str(ROOT / 'shots' / 'market_sell.png'))
            ok('kauppamaksu 4' in await A.inner_text('#mkWin .it .more .net') and 'saat 76' in await A.inner_text('#mkWin .it .more .net'), 'nettosumma näkyy ennen myyntiä')
            await A.tap('#mkWin .it .more .go')
            await A.wait_for_function("ISO.market.me.items.some(i=>i.location==='listing')", timeout=5000); ok(True, 'myynnissä')
            await B.wait_for_selector('#mkWin .it .buy', timeout=5000); ok(True, 'ilmoitus ilmestyi ostajalle ilman päivitystä')
            # esinekortti
            await B.click('#mkWin .it .pic'); await B.wait_for_selector('#mkCard:not([hidden]) .kv', timeout=5000)
            ct = await B.inner_text('#mkCard'); await B.click('#mkCard .ctabs [data-ct=info]'); ct += await B.inner_text('#mkCard'); await B.click('#mkCard .ctabs [data-ct=value]'); ok(f'Aa{T}' in ct and 'Myynnissä 80' in ct and 'Pixeltown → ' in ct and 'Myyjän pyyntö' in ct and 'Ei riittävästi kauppatietoja' in ct, f'esinekortti: omistaja, sijainti, historia {ct[:200]!r}')
            await B.screenshot(path=str(ROOT / 'shots' / 'market_card.png')); ok(await B.is_hidden('#mkCard .x') and await B.is_visible('#mkCard .cbuy'), 'leveällä näytöllä kortti on oikeassa sarakkeessa, osto kortista mahdollinen')
            # B ostaa (kaksoisvarmistus)
            ok(f'Aa{T}' in await B.inner_text('#mkWin .body') and '80' in await B.inner_text('#mkWin .body'), 'kaupassa myyjä ja hinta')
            await B.click('#mkWin .ck:has(input[data-r=ltd])'); ok(await B.evaluate("!document.querySelector('#mkWin .it .buy')"), 'LTD-valinta pois piilottaa LTD:n')
            await B.click('#mkWin .ck:has(input[data-r=ltd])'); await B.wait_for_selector('#mkWin .it .buy')
            await B.click('#mkWin .it .buy'); t = await B.inner_text('#mkWin .it .more'); await B.screenshot(path=str(ROOT / 'shots' / 'market_buy.png')); ok('80' in t and '#1/5' in t and '20' in t, f'vahvistus: esine, sarjanumero, hinta, saldo jälkeen {t!r}')
            await B.click('#mkWin .it .more .ok'); await B.wait_for_function("document.querySelector('#mkBtn .n').textContent==='20'", timeout=5000); ok(True, 'ostajalle jää 20')
            await A.wait_for_function("document.querySelector('#mkBtn .n').textContent==='176'", timeout=5000); ok(True, 'myyjä saa 76 (palkkio 4)')
            # A: myynnin peruminen ja lahja
            await A.tap('#mkWin .tabs [data-t=mine]'); await A.wait_for_function("ISO.market.me.items.length===1")
            await A.tap('#mkWin .it .sell'); await A.fill('#mkWin .it .more input', '999'); await A.tap('#mkWin .it .more .go')
            await A.wait_for_function("ISO.market.me.items.some(i=>i.location==='listing')", timeout=5000)
            await A.tap('#mkWin .tabs [data-t=listings]'); await A.wait_for_selector('#mkWin .it .unsell', timeout=5000)
            ok('Sinulle jää' in await A.inner_text('#mkWin .body') and '950' in await A.inner_text('#mkWin .body'), 'ilmoituksissa nettosumma')
            await A.tap('#mkWin .it .repr'); await A.fill('#mkWin .it .more input', '500')
            ok('saat 475' in await A.inner_text('#mkWin .it .more .net'), 'hinnan muutos näyttää uuden nettosumman')
            await A.tap('#mkWin .it .more .go'); await A.wait_for_function("ISO.market.me.items.some(i=>i.price===500)", timeout=5000)
            ok('Hinta muutettu' in await A.inner_text('#mkWin .msg') and await A.evaluate("document.querySelector('#mkWin .msg').classList.contains('ok')"), 'onnistumisilmoitus (vihreä)')
            await B.wait_for_function("ISO.market && document.querySelector('#mkWin .body').textContent.includes('500')", timeout=5000); ok(True, 'uusi hinta päivittyi ostajalle itsestään')
            await A.tap('#mkWin .it .unsell'); await A.wait_for_function("ISO.market.me.items.every(i=>i.location!=='listing')", timeout=5000)
            await A.tap('#mkWin .tabs [data-t=mine]'); await A.wait_for_selector('#mkWin .it .gift', timeout=5000)
            await A.tap('#mkWin .it .gift'); await A.fill('#mkWin .it .more input', f'Bb{T}'); await A.tap('#mkWin .it .more .go')
            ok('pysyvä' in await A.inner_text('#mkWin .it .more'), 'lahjoitusvaroitus ennen vahvistusta')
            await A.tap('#mkWin .it .more .ok')
            await B.wait_for_function("ISO.market.me && ISO.market.me.items.length===2", timeout=5000); ok(True, 'lahja perillä')
            await A.tap('#mkWin .tabs [data-t=hist]'); await A.wait_for_function("document.querySelector('#mkWin .body').textContent.includes('+76')", timeout=5000); ok(True, 'historia: myyty, +76')
            await B.click('#mkWin .tabs [data-t=mine]'); await B.wait_for_selector('#mkWin .it .sell');
            ok(all(not e for e in (me + ae + be)), f'ei JS-virheitä {me+ae+be}')
            await A.tap('#mkWin .tabs [data-t=mine]'); await A.wait_for_timeout(500)
            await A.screenshot(path=str(ROOT / 'shots' / 'market_mobile_omat.png'))
            await A.tap('#mkWin .tabs [data-t=hist]'); await A.wait_for_timeout(500)
            await A.screenshot(path=str(ROOT / 'shots' / 'market_mobile.png'))
            await B.click('#mkWin .tabs [data-t=market]'); await B.wait_for_timeout(600); await B.screenshot(path=str(ROOT / 'shots' / 'market_desktop.png'))
            await M.screenshot(path=str(ROOT / 'shots' / 'market_admin.png'))
            await b.close()
    finally: srv.terminate()
    print(f'kauppa: {passed} ok, {failed} virhettä'); sys.exit(1 if failed else 0)
asyncio.run(main())
