# Kaupan ulkoasu: kuvat kaikista viidestä välilehdestä (puhelin + tietokone, suomi + englanti), pitkät nimet, isot hinnat ja saldot,
# useita ilmoituksia ja vieritys. Emulaattori: TEST_HOOKS=1 MARKET_TEST_ADMIN=Ma<tag> MARKET_TEST_START=1234567 … ; python3 tests/market_shots.py <tag>
import asyncio, subprocess, sys, time, pathlib, uuid
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; PORT = 8899; T = sys.argv[1]
URL = f'http://127.0.0.1:{PORT}/testi.html?luo=0&server=ws://127.0.0.1:8090/ws'; OUT = ROOT / 'shots' / 'ui2'; OUT.mkdir(parents=True, exist_ok=True)
passed = failed = 0
def ok(c, m):
    global passed, failed
    if c: passed += 1
    else: failed += 1; print('FAIL', m)
async def register(ctx, name):
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_function("window.ISO && ISO.auth && ISO.auth.screen==='login'")
    await pg.click('#auth .switch button'); await pg.fill('#auth [name=name]', name); await pg.fill('#auth [name=email]', name.lower() + '@e.fi')
    await pg.fill('#auth [name=pass]', 'salasana1'); await pg.fill('#auth [name=pass2]', 'salasana1'); await pg.click('#auth button.main')
    await pg.wait_for_function("ISO.online && ISO.online.active", timeout=10000); return pg, errs
async def ask(pg, p):
    op = p['h']
    return await pg.evaluate("""p => new Promise(r => { const off = ISO.net.on(m => { if ((m.h === 'mk_ok' || m.h === 'mk_err') && m.op === p.h) { off(); r(m); } }); ISO.net.send(p); })""", p)
ref = lambda: uuid.uuid4().hex
async def shot(pg, name, tab):
    await pg.evaluate("ISO.market.close()"); await pg.click('#mkBtn')
    if tab == 'admin': await pg.evaluate('ISO.market.admin()')   # Ylläpito avataan tulevasta hallintapaneelista
    else: await pg.click(f'#mkWin .tabs [data-t={tab}]')
    await pg.wait_for_timeout(700)
    await pg.screenshot(path=str(OUT / f'{name}.png'))
    # rakenne: ikkuna näytöllä, ei vaakasuuntaista ylivuotoa
    r = await pg.evaluate("(()=>{const w=document.querySelector('#mkWin').getBoundingClientRect(),b=document.querySelector('#mkWin .body');return [w.left>=0&&w.right<=innerWidth&&w.top>=0&&w.bottom<=innerHeight, b.scrollWidth<=b.clientWidth+1]})()")
    ok(r[0] and r[1], f'{name}: ikkuna näytöllä ja ei vaakaylivuotoa {r}')
async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
            mob = dict(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True); desk = dict(viewport={'width': 1280, 'height': 800})
            M, me_ = await register(await b.new_context(**desk), f'Ma{T}')
            B, be = await register(await b.new_context(**mob), f'Bb{T}')
            # tyhjät näkymät (pelaaja ilman esineitä)
            for tab in ('market', 'listings', 'mine', 'hist'): await shot(B, f'tyhja_{tab}_puhelin', tab)
            # aineisto: pitkä nimi, iso painos, isot ja pienet hinnat, monta ilmoitusta
            long_id = f'kissapatsas_juhla{T}'
            for m in [await ask(M, {'h': 'adm_define', 'id': long_id, 'name': 'Kultainen juhlakissapatsas aulan suurista avajaisista', 'rarity': 'ltd', 'max': 500, 'reason': 'ulkoasutesti'}),
                      await ask(M, {'h': 'adm_release', 'id': long_id, 'reason': 'ulkoasutesti'}),
                      await ask(M, {'h': 'adm_define', 'id': f'kissapatsas_r{T}', 'name': 'Kissapatsas', 'rarity': 'rare', 'reason': 'ulkoasutesti'}),
                      await ask(M, {'h': 'adm_release', 'id': f'kissapatsas_r{T}', 'reason': 'ulkoasutesti'})]: ok(m['h'] == 'mk_ok', f'valmistelu {m}')
            ids = []
            for i in range(8):
                m = await ask(M, {'h': 'adm_issue', 'def': long_id if i < 6 else f'kissapatsas_r{T}', 'to': f'Ma{T}', 'reason': 'ulkoasutestin jako', 'ref': ref()}); ids.append(m['id'])
            for iid, price in zip(ids[:6], [999999, 123456, 5000, 50, 2, 1]): ok((await ask(M, {'h': 'mk_sell', 'item': iid, 'price': price, 'ref': ref()}))['h'] == 'mk_ok', f'myynti {price}')
            m = await B.evaluate("ISO.market.me && ISO.market.me.coins"); 
            await B.evaluate("ISO.market.refresh()"); await B.wait_for_timeout(500)
            # B ostaa halvimman (historia)
            lst = await B.evaluate("new Promise(r => { const off = ISO.net.on(m => { if (m.h === 'mk_list') { off(); r(m.list); } }); ISO.net.send({h:'mk_list'}); })")
            cheap = min(lst, key=lambda l: l['price'])
            ok((await ask(B, {'h': 'mk_buy', 'listing': cheap['id'], 'price': cheap['price'], 'ref': ref()}))['h'] == 'mk_ok', 'osto')
            await B.evaluate("ISO.market.close()")
            for lang in ('fi', 'en'):
                for pg, dev in ((B, 'puhelin'), (M, 'tietokone')):
                    await pg.evaluate(f"ISO.setLang('{lang}')")
                    for tab in ('market', 'listings', 'mine', 'hist') + (('admin',) if pg is M else ()): await shot(pg, f'{lang}_{tab}_{dev}', tab)
            await M.set_viewport_size({'width': 390, 'height': 844}); await M.evaluate("ISO.setLang('fi')"); await shot(M, 'fi_admin_puhelin', 'admin'); await shot(M, 'fi_listings_puhelin_myyja', 'listings')
            # vieritys: kauppalista vierii, otsikko ja välilehdet pysyvät
            await B.evaluate("ISO.setLang('fi')"); await shot(B, 'vieritys_ennen', 'market')
            sc = await B.evaluate("(()=>{const b=document.querySelector('#mkWin .body');b.scrollTop=9999;return [b.scrollHeight>b.clientHeight,b.scrollTop>0]})()")
            await B.wait_for_timeout(300); await B.screenshot(path=str(OUT / 'vieritys_jalkeen_puhelin.png')); ok(sc[0] and sc[1], f'kauppalista vierii {sc}')
            # pitkä nimi ei riko riviä
            w = await B.evaluate("(()=>{const r=[...document.querySelectorAll('#mkWin .it')];return r.every(x=>x.scrollWidth<=x.clientWidth+1)})()"); ok(w, 'pitkät nimet eivät riko rivejä')
            ok(all(not e for e in (me_ + be)), f'ei JS-virheitä {me_ + be}')
            await b.close()
    finally: srv.terminate()
    print(f'ulkoasu: {passed} ok, {failed} virhettä'); sys.exit(1 if failed else 0)
asyncio.run(main())
