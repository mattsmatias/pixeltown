# Arvokortti ja arvokäyrät: kuvat ja tarkistukset paikallista testipalvelinta vasten, jolle emu/test/value_seed.ts on
# rakentanut todellisen 90 päivän kauppahistorian.   python3 tests/value_shots.py <tag> '<ids json>'
import asyncio, json, subprocess, sys, time, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; OUT = ROOT / 'shots' / 'value'; OUT.mkdir(parents=True, exist_ok=True)
T, IDS = sys.argv[1], json.loads(sys.argv[2]); URL = 'http://127.0.0.1:8897/testi.html?server=ws://127.0.0.1:8090/ws'
UP, DOWN, FLAT, FEW, COM = (IDS[f'kissapatsas_{k}{T}'] for k in ('juhla', 'sini', 'tasa', 'uusi', 'tavis'))
ASK = {k: IDS[f'kissapatsas_{k}{T}:ask'] for k in ('juhla', 'sini', 'tasa', 'uusi')}
passed = failed = 0
def ok(c, m):
    global passed, failed
    if c: passed += 1
    else: failed += 1; print('FAIL', m)
async def login(ctx, name, lang):
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await ctx.add_init_script(f"localStorage.setItem('pikselihuone.lang','{lang}')")
    await pg.goto(URL); await pg.wait_for_function("window.ISO && ISO.auth && ISO.auth.screen==='login'")
    await pg.fill('#auth [name=email]', name.lower() + '@t.fi'); await pg.fill('#auth [name=pass]', 'salasana1'); await pg.click('#auth button.main')
    await pg.wait_for_function("ISO.online && ISO.online.active", timeout=10000); await pg.wait_for_timeout(600); return pg, errs
async def market(pg):
    await pg.evaluate("ISO.market.close()"); await pg.click('#mkBtn'); await pg.click('#mkWin .tabs [data-t=market]'); await pg.wait_for_selector('#mkWin .it .trb', timeout=5000); await pg.wait_for_timeout(400)
async def card(pg, item, rng=None):
    if await pg.locator(f'#mkWin .it[data-item="{item}"]').count() == 0:   # toisella sivulla
        for _ in range(5):
            await pg.click('#mkWin .pager button[aria-label]:not([disabled]) >> nth=-1'); await pg.wait_for_timeout(200)
            if await pg.locator(f'#mkWin .it[data-item="{item}"]').count(): break
    await pg.click(f'#mkWin .it[data-item="{item}"] .nm'); await pg.wait_for_function(f"document.querySelector('#mkCard .sc') && !document.querySelector('#mkCard').hidden && document.querySelector('#mkCard .top b').textContent !== '' && !document.querySelector('#mkCard').dataset.wait", timeout=6000)
    if rng: await pg.click(f'#mkCard .rng [data-r="{rng}"]')
    await pg.wait_for_timeout(300)
async def no_hscroll(pg, name):
    r = await pg.evaluate("(()=>{const b=document.querySelector('#mkWin .body'),c=document.querySelector('#mkCard .sc'),w=document.querySelector('#mkWin').getBoundingClientRect();"
                          "return [b.scrollWidth<=b.clientWidth+1, !c||c.scrollWidth<=c.clientWidth+1, w.left>=0&&w.right<=innerWidth]})()")
    ok(all(r), f'{name}: ei vaakavieritystä {r}')
async def text(pg, sel): return await pg.inner_text(sel)
async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8897', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
            desk = dict(viewport={'width': 1280, 'height': 820}); mob = dict(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
            # --- tietokone, suomi
            D, de = await login(await b.new_context(**desk), 'Ad' + T, 'fi')
            await market(D); await D.screenshot(path=str(OUT / 'fi_kauppa_tietokone.png'))
            rows = await text(D, '#mkWin .body')
            ok('Arvo' in rows and 'Myyjän pyyntö' in rows, 'kaupparivillä arvo ja myyjän pyyntö erikseen')
            ok(await D.locator(f'#mkWin .it[data-item="{ASK["juhla"]}"] .trb.up').count() == 1, 'nouseva arvo: vihreä ▲ rivillä')
            ok(await D.locator(f'#mkWin .it[data-item="{ASK["sini"]}"] .trb.dn').count() == 1, 'laskeva arvo: punainen ▼ rivillä')
            ok('Ei arvoa' in await text(D, f'#mkWin .it[data-item="{ASK["uusi"]}"] .trb'), 'ei arvoa: "Ei arvoa"')
            await card(D, ASK['juhla']); c = await text(D, '#mkCard .sc')
            for k in ('Markkina-arvo', 'Viimeisin kauppahinta', 'Halvin myynti-ilmoitus', 'Korkein hyväksytty kauppa', 'Toteutuneet kaupat', 'Arvio päivitetty', 'Painos', 'Olemassa nyt', 'Tämä kappale', 'Myyjän pyyntö'):
                ok(k in c, f'arvokortissa: {k}')
            ok(await D.locator('#mkCard .val .chg.up').count() == 1 and '▲' in await text(D, '#mkCard .val .chg'), 'nouseva: vihreä nuoli ylös')
            ok(await D.locator('#mkCard .chart svg path').count() == 2, 'arvokäyrä piirretty')
            await D.locator('#mkCard .chart').scroll_into_view_if_needed(); box = await D.locator('#mkCard .chart').bounding_box(); await D.mouse.move(box['x'] + box['width'] * 0.6, box['y'] + box['height'] / 2); await D.wait_for_timeout(200)
            ok(not await D.locator('#mkCard .chart .tip').is_hidden(), 'käyrä on interaktiivinen: arvo ja päivä osoittimen kohdalla')
            await D.screenshot(path=str(OUT / 'fi_arvokortti_nouseva_30pv.png'))
            for r in ('7', '90', 'all'):
                await D.click(f'#mkCard .rng [data-r="{r}"]'); await D.wait_for_timeout(200)
                ok(await D.locator(f'#mkCard .rng [data-r="{r}"].on').count() == 1, f'aikaväli {r} valittu')
            await D.screenshot(path=str(OUT / 'fi_arvokortti_nouseva_kaikki.png'))
            await card(D, ASK['sini'], '30')
            ok(await D.locator('#mkCard .val .chg.dn').count() == 1, 'laskeva: punainen nuoli alas'); await D.screenshot(path=str(OUT / 'fi_arvokortti_laskeva_30pv.png'))
            await card(D, ASK['tasa'], '30')
            ok(await D.locator('#mkCard .val .chg.fl').count() == 1 and '0 %' in await text(D, '#mkCard .val .chg'), 'muuttumaton: harmaa 0 %'); await D.screenshot(path=str(OUT / 'fi_arvokortti_tasainen.png'))
            await card(D, ASK['uusi'])
            c = await text(D, '#mkCard .sc'); ok('Ei riittävästi kauppatietoja' in c and '2/5' in c, 'liian vähän kauppoja: selittävä teksti, ei arvoa')
            ok('Arvokäyrä tulee näkyviin' in c, 'ei arvoa: neutraali viiva ja selitys'); await D.screenshot(path=str(OUT / 'fi_arvokortti_ei_tietoja.png'))
            await D.click('#mkWin .tabs [data-t=admin]'); await D.wait_for_selector('#mkWin .log.tr', timeout=5000)
            await D.evaluate("document.querySelector('#mkWin .log.tr').scrollIntoView()"); await D.screenshot(path=str(OUT / 'fi_yllapito_tarkistus.png'))
            ok(await D.locator('#mkWin .log.tr .fg').count() >= 5, 'ylläpito näkee kaupat ja merkintäpainikkeet')
            # --- puhelin, suomi ja englanti (Aino: tavallinen esine omissa)
            for lang in ('fi', 'en'):
                Mo, me = await login(await b.new_context(**mob), 'Aino' + T, lang)
                await market(Mo); await no_hscroll(Mo, f'{lang} kauppa puhelin'); await Mo.screenshot(path=str(OUT / f'{lang}_kauppa_puhelin.png'))
                await Mo.click('#mkWin .vw [data-v=grid]'); await Mo.wait_for_timeout(200); await no_hscroll(Mo, f'{lang} ruudukko'); await Mo.screenshot(path=str(OUT / f'{lang}_ruudukko_puhelin.png'))
                ok(await Mo.locator('#mkWin .rows.grid2 .it').count() >= 2, f'{lang}: ruudukkonäkymä'); await Mo.click('#mkWin .vw [data-v=list]')
                await card(Mo, ASK['juhla']); await no_hscroll(Mo, f'{lang} arvokortti puhelin'); await Mo.screenshot(path=str(OUT / f'{lang}_arvokortti_puhelin.png'))
                await Mo.evaluate("document.querySelector('#mkCard .sc').scrollTop=400"); await Mo.wait_for_timeout(150); await Mo.screenshot(path=str(OUT / f'{lang}_arvokortti_puhelin_alas.png'))
                if lang == 'en': ok('Market value' in await text(Mo, '#mkCard .sc') and 'Asking price' in await text(Mo, '#mkCard .sc'), 'englanniksi')
                await Mo.click('#mkCard .x'); await Mo.click('#mkWin .tabs [data-t=mine]'); await Mo.wait_for_selector(f'#mkWin .tile[data-id="{COM}"]', timeout=5000)
                await Mo.click(f'#mkWin .tile[data-id="{COM}"]'); await Mo.click(f'#mkWin .it[data-item="{COM}"] .nm'); await Mo.wait_for_selector('#mkCard .sc')
                ok(('ei ole markkina-arvoa' if lang == 'fi' else 'no market value') in await text(Mo, '#mkCard .sc'), f'{lang}: tavallisella esineellä ei arvoa')
                await Mo.screenshot(path=str(OUT / f'{lang}_tavallinen_puhelin.png'))
                ok(not me, f'{lang}: ei JS-virheitä {me[:1]}')
            # --- reaaliaikainen päivitys: avoin kortti päivittyy, kun joku ostaa
            await D.click('#mkWin .tabs [data-t=market]'); await D.wait_for_selector('#mkWin .it .trb'); await card(D, ASK['tasa'])
            before = await text(D, '#mkCard .sc')
            E, ee = Mo, []   # Aino (puhelin) ostaa – uusi kirjautuminen ylittäisi testipalvelimen kirjautumisrajan
            await E.evaluate(f"""new Promise(r => {{ const off = ISO.net.on(m => {{ if (m.h === 'mk_list') {{ off(); const l = m.list.find(x => x.item === {ASK['tasa']}); ISO.net.send({{ h: 'mk_buy', listing: l.id, price: l.price, ref: 'shot' + Date.now() }}); setTimeout(r, 800); }} }}); ISO.net.send({{ h: 'mk_list' }}); }})""")
            await D.wait_for_function('b => document.querySelector("#mkCard .sc").innerText !== b', arg=before, timeout=6000)
            after = await text(D, '#mkCard .sc')
            ok(before != after, 'avoin arvokortti päivittyi toisen pelaajan oston jälkeen')
            ok(not de and not ee, f'tietokone: ei JS-virheitä {de[:1]} {ee[:1]}')
            await b.close()
    finally: srv.terminate()
    print(f'arvokortti: {passed} ok, {failed} virhettä'); sys.exit(1 if failed else 0)
asyncio.run(main())
