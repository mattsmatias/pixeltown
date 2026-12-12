# Market UI 3.0: leveydet 320–1440 px (pysty ja vaaka), kaikki näkymät, toiminnot ja kuvakaappaukset.
# Paikallinen testipalvelin + emu/test/value_seed.ts (todellinen 90 pv testikauppahistoria).  python3 tests/ui3_shots.py <tag> '<ids json>'
import asyncio, json, subprocess, sys, time, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; OUT = ROOT / 'shots' / 'ui3'; OUT.mkdir(parents=True, exist_ok=True)
T, IDS = sys.argv[1], json.loads(sys.argv[2]); URL = 'http://127.0.0.1:8895/testi.html?server=ws://127.0.0.1:8090/ws'
ASK = {k: IDS[f'kissapatsas_{k}{T}:ask'] for k in ('juhla', 'sini', 'tasa', 'uusi')}; COM = IDS[f'kissapatsas_tavis{T}']
passed = failed = 0; log = []
def ok(c, m):
    global passed, failed
    if c: passed += 1
    else: failed += 1; print('FAIL', m)
SIZES = [(320, 640), (360, 740), (375, 812), (390, 844), (414, 896), (430, 932), (768, 1024), (1024, 768), (1440, 900), (844, 390), (740, 360), (932, 430)]
CHECK = """(() => {
  const W = innerWidth, H = innerHeight, win = document.querySelector('#mkWin'), wr = win.getBoundingClientRect(), b = document.querySelector('#mkWin .body');
  const bad = [];
  if (wr.left < -1 || wr.right > W + 1 || wr.top < -1 || wr.bottom > H + 1) bad.push('ikkuna ulkona');
  if (b.scrollWidth > b.clientWidth + 1) bad.push('vaakavieritys ' + b.scrollWidth + '>' + b.clientWidth);
  const x = document.querySelector('#mkWin header .x').getBoundingClientRect(); if (x.right > W || x.top < 0 || x.width < 30) bad.push('sulje ei käytettävissä');
  for (const t of document.querySelectorAll('#mkWin .mtab:not([hidden])')) { const r = t.getBoundingClientRect(); if (r.right > wr.right + 1 || r.left < wr.left - 1) bad.push('välilehti ulkona'); const s = t.querySelector('span'); if (s.scrollWidth > s.clientWidth + 1) bad.push('välilehden teksti katkeaa: ' + s.textContent); }
  const cv = document.createElement('canvas').getContext('2d');
  for (const s of document.querySelectorAll('#mkWin .body select')) { const cs = getComputedStyle(s); cv.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    const tw = cv.measureText(s.options[s.selectedIndex].text).width, room = s.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); if (tw > room + 1) bad.push('valinta katkeaa: ' + s.options[s.selectedIndex].text + ' ' + Math.round(tw) + '>' + Math.round(room)); }
  for (const btn of document.querySelectorAll('#mkWin .body .mbtn, #mkWin .body .pager button')) { const r = btn.getBoundingClientRect(); if (r.width && (r.right > wr.right + 1 || r.left < wr.left - 1)) bad.push('nappi ulkona: ' + btn.textContent.trim()); if (r.width && r.height < 28) bad.push('liian pieni kosketusalue: ' + btn.textContent.trim()); if (btn.scrollWidth > btn.clientWidth + 2) bad.push('napin teksti ei mahdu: ' + btn.textContent.trim()); }
  return bad; })()"""
async def login(ctx, name):
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_function("window.ISO && ISO.auth && ISO.auth.screen==='login'")
    await pg.fill('#auth [name=email]', name.lower() + '@t.fi'); await pg.fill('#auth [name=pass]', 'salasana1'); await pg.click('#auth button.main')
    await pg.wait_for_function("ISO.online && ISO.online.active", timeout=10000); await pg.wait_for_timeout(500); return pg, errs
async def tab(pg, t):
    if await pg.evaluate("document.querySelector('#mkWin').hidden"): await pg.click('#mkBtn')
    await pg.click(f'#mkWin .tabs [data-t={t}]'); await pg.wait_for_timeout(450)
async def shot(pg, name): await pg.screenshot(path=str(OUT / f'{name}.png'))
async def open_item(pg, item):
    for _ in range(6):
        if await pg.locator(f'#mkWin .it[data-item="{item}"]').count(): break
        nx = pg.locator('#mkWin .pager button[aria-label]:not([disabled])').last
        if not await nx.count(): break
        await nx.click(); await pg.wait_for_timeout(200)
    await pg.click(f'#mkWin .it[data-item="{item}"] .nm')
    await pg.wait_for_function("(() => { const c = document.querySelector('#mkCard'); return c && !c.hidden && c.querySelector('.sc') && !c.dataset.wait; })()", timeout=6000); await pg.wait_for_timeout(250)
async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8895', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
            A, ae = await login(await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True), 'Aino' + T)
            M, me_ = await login(await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True), 'Ad' + T)
            await A.wait_for_function("document.querySelector('#mkWin').classList.contains('ui') || true")
            # --- leveydet ja asennot (pelaaja ilman ylläpito-oikeuksia ja ylläpitäjä)
            for (w, h) in SIZES:
                for pg, who in ((A, 'pelaaja'), (M, 'yllapito')):
                    await pg.set_viewport_size({'width': w, 'height': h}); await pg.wait_for_timeout(250); await tab(pg, 'market')
                    bad = await pg.evaluate(CHECK); ok(not bad, f'{w}x{h} {who}: {bad}')
                    if who == 'pelaaja' and w in (320, 1440): await shot(pg, f'leveys_{w}x{h}')
            ok(await A.evaluate("document.querySelector('#mkWin .tabs [data-t=admin]').hidden") and not await M.evaluate("document.querySelector('#mkWin .tabs [data-t=admin]').hidden"), 'Ylläpito näkyy vain oikeuksilla')
            ok(await A.evaluate("document.querySelector('#mkWin').classList.contains('ui')"), 'spritearkki ladattu')
            for dev, (w, h) in (('puhelin', (390, 844)), ('tietokone', (1440, 900))):
                for pg in (A, M): await pg.set_viewport_size({'width': w, 'height': h})
                await tab(A, 'market'); await shot(A, f'{dev}_01_kauppa_lista')
                if dev == 'puhelin':
                    await A.click('#mkWin .vw [data-v=grid]'); await A.wait_for_timeout(200); ok(await A.locator('#mkWin .rows.grid3 .it').count() >= 2, 'ruudukkonäkymä'); await shot(A, f'{dev}_02_kauppa_ruudukko'); await A.click('#mkWin .vw [data-v=list]')
                    rows = await A.locator('#mkWin .rows .it').count(); ok(rows >= 4, f'puhelimessa näkyy useita rivejä ({rows})')
                    vis = await A.evaluate("(()=>{const b=document.querySelector('#mkWin .body').getBoundingClientRect();return [...document.querySelectorAll('#mkWin .rows .it')].filter(r=>{const x=r.getBoundingClientRect();return x.bottom<=b.bottom&&x.top>=b.top}).length})()")
                    ok(vis >= 3, f'390 px: vähintään 3 kokonaista esineriviä näkyvissä ({vis})')
                await open_item(A, ASK['juhla']); ok('▲' in await A.inner_text('#mkCard .val'), 'LTD: nouseva arvo'); await shot(A, f'{dev}_09_ltd_arvokayra')
                await A.locator('#mkCard .rng').scroll_into_view_if_needed()
                rb = await A.evaluate("(()=>{const c=document.querySelector('#mkCard .sc').getBoundingClientRect();return [...document.querySelectorAll('#mkCard .rng button')].every(b=>{const r=b.getBoundingClientRect();return r.bottom<=c.bottom+1&&r.top>=c.top-1})})()")
                ok(rb, f'{dev}: aikavälipainikkeet näkyvät kokonaan')
                await A.click('#mkCard .ctabs [data-ct=info]'); await shot(A, f'{dev}_12_tiedot'); t = await A.inner_text('#mkCard .sc')
                ok(all(k in t for k in ('Nimi', 'Harvinaisuus', 'Sarjanumero', 'Painos', 'Omistaja')), 'Tiedot-välilehti')
                await A.click('#mkCard .ctabs [data-ct=value]')
                if dev == 'puhelin': await A.click('#mkCard .x')
                await open_item(A, ASK['sini']); await shot(A, f'{dev}_08_rare_nakyma')
                if dev == 'puhelin': await A.click('#mkCard .x')
                await open_item(A, ASK['uusi']); t = await A.inner_text('#mkCard .sc')
                ok('Ei vielä markkina-arvoa' in t and 'Hyväksytyt kaupat: 2/5' in t and await A.locator('#mkCard .chart').count() == 0, 'ei arvoa: lyhyt selitys, ei käyrälaatikkoa')
                ok('0 %' not in await A.inner_text('#mkCard .sc'), 'ei 0 % ilman vertailua'); await shot(A, f'{dev}_11_ei_arvoa')
                if dev == 'puhelin': await A.click('#mkCard .x')
                # ostovahvistus rivillä
                await A.click(f'#mkWin .it[data-item="{ASK["tasa"]}"] .buy') if await A.locator(f'#mkWin .it[data-item="{ASK["tasa"]}"]').count() else None
                await A.wait_for_timeout(200); await shot(A, f'{dev}_13_ostovahvistus')
                if await A.locator('#mkWin .it .more .no').count(): await A.click('#mkWin .it .more .no')
                await tab(A, 'listings'); await shot(A, f'{dev}_03_ilmoitukset'); t = await A.inner_text('#mkWin .body'); ok('Sinulle jää' in t or 'You get' in t, 'ilmoitukset: nettosumma')
                await tab(A, 'mine'); await shot(A, f'{dev}_04_omat')
                await A.click(f'#mkWin .tile[data-id="{COM}"]'); await A.click('#mkWin .it.selp .sell'); await A.fill('#mkWin .it.selp .more input', '12'); await A.wait_for_timeout(150)
                await shot(A, f'{dev}_13_myyntivahvistus'); ok('kauppamaksu 0' in (await A.inner_text('#mkWin .it.selp .more')).lower(), 'myynti: kauppamaksu ennen vahvistusta')
                await A.click('#mkWin .it.selp .sell')
                await A.click('#mkWin .it.selp .gift'); await A.fill('#mkWin .it.selp .more input', 'Eino' + T); await A.click('#mkWin .it.selp .more .go'); await A.wait_for_timeout(150)
                ok('pysyvä' in await A.inner_text('#mkWin .it.selp .more'), 'lahjoitus: varoitus ennen vahvistusta'); await shot(A, f'{dev}_14_lahjoitus'); await A.click('#mkWin .it.selp .more .no')
                await tab(M, 'mine'); ok(await M.locator('#mkWin .empty.big').count() == 1, 'tyhjä omat'); await shot(M, f'{dev}_05_omat_tyhja')
                await tab(A, 'hist'); await A.wait_for_selector('#mkWin .hcard'); await shot(A, f'{dev}_06_historia')
                ok(await A.locator('#mkWin .hcard.in .price').count() >= 1 and '+' in await A.inner_text('#mkWin .hcard.in .price >> nth=0'), 'historia: myyntitulo vihreä +')
                await tab(M, 'admin'); await M.wait_for_selector('#mkWin .sec'); await shot(M, f'{dev}_07_yllapito')
                bad = await M.evaluate(CHECK); ok(not bad, f'{dev} ylläpito: {bad}')
                await tab(A, 'market'); await tab(M, 'market')
            # --- toiminnot
            await A.set_viewport_size({'width': 390, 'height': 844}); await tab(A, 'market')
            await A.fill('#mkWin .fq', 'hopei'); await A.wait_for_timeout(200); ok(await A.locator('#mkWin .rows .it').count() == 1, 'haku'); await A.fill('#mkWin .fq', ''); await A.wait_for_timeout(200)
            await A.click('#mkWin .ck:has(input[data-r=ltd])'); ok(await A.evaluate("[...document.querySelectorAll('#mkWin .rows .rb')].every(b=>!b.classList.contains('ltd'))"), 'harvinaisuussuodatin LTD pois'); await A.click('#mkWin .ck:has(input[data-r=ltd])')
            await A.select_option('#mkWin .fs', 'cheap'); prices = await A.evaluate("[...document.querySelectorAll('#mkWin .rows .ptag')].map(p=>+p.textContent.replace(/\\D/g,''))"); ok(prices == sorted(prices), f'järjestys halvin ensin {prices}'); await A.select_option('#mkWin .fs', 'new')
            await A.click(f'#mkWin .it[data-item="{ASK["sini"]}"] .fav'); await A.select_option('#mkWin .fc', 'fav'); ok(await A.locator('#mkWin .rows .it').count() == 1, 'suosikki lisätty ja kategoria Suosikit')
            h0 = await A.evaluate(f"document.querySelector('#mkWin .it[data-item=\"{ASK['sini']}\"] .fav').getBoundingClientRect().toJSON()")
            await A.click(f'#mkWin .it[data-item="{ASK["sini"]}"] .fav'); ok('Ei suosikkeja' in await A.inner_text('#mkWin .body'), 'suosikki poistettu'); await A.select_option('#mkWin .fc', 'all')
            h1 = await A.evaluate(f"document.querySelector('#mkWin .it[data-item=\"{ASK['sini']}\"] .fav').getBoundingClientRect().toJSON()")
            ok(abs(h0['width'] - h1['width']) < .5 and abs(h0['height'] - h1['height']) < .5, 'sydämen koko ei muutu tilan mukana')
            await A.select_option('#mkWin .fc', 'up'); ok(await A.evaluate("[...document.querySelectorAll('#mkWin .rows .mv2 .up')].length === document.querySelectorAll('#mkWin .rows .it').length"), 'kategoria Arvo nousussa'); await A.select_option('#mkWin .fc', 'all')
            await open_item(A, ASK['juhla'])
            for r in ('7', '90', 'all', '30'): await A.click(f'#mkCard .rng [data-r="{r}"]'); ok(await A.locator(f'#mkCard .rng [data-r="{r}"].on').count() == 1, f'aikaväli {r}')
            await A.click('#mkCard .hf'); ok(await A.locator('#mkCard .hf.on').count() == 1 and await A.locator('#mkCard .cfav').count() == 0, 'suosikki otsikkorivillä (ei toista painiketta)'); await A.click('#mkCard .hf')
            await A.click('#mkCard .x'); ok(await A.evaluate("document.querySelector('#mkCard').hidden && !document.querySelector('#mkWin').hidden"), 'esinenäkymän sulku ei sulje kauppaa')
            coins0 = await A.evaluate("ISO.market.me.coins")
            await A.click(f'#mkWin .it[data-item="{ASK["sini"]}"] .buy'); await A.click('#mkWin .it .more .ok')
            await A.wait_for_function(f"ISO.market.me.coins === {coins0} - 35", timeout=6000); ok(True, 'osto onnistui (−35)')
            await tab(A, 'listings'); await A.click('#mkWin .it .repr'); await A.fill('#mkWin .it .more input', '460'); await A.click('#mkWin .it .more .go')
            await A.wait_for_function("ISO.market.me.items.some(i=>i.price===460)", timeout=5000); ok(True, 'hinnan muutos')
            await A.click('#mkWin .it .unsell'); await A.wait_for_function("ISO.market.me.items.every(i=>i.location!=='listing')", timeout=5000); ok(True, 'myynnin peruutus')
            # palvelinvirhe näkyy käyttäjälle
            await A.evaluate("ISO.net.send({h:'mk_buy', listing: 999999, price: 5, ref: 'virhetesti12345'})"); await A.wait_for_timeout(500)
            ok(await A.evaluate("document.querySelector('#mkWin .msg').textContent.length > 0"), 'virheilmoitus näkyy')
            ok(not ae and not me_, f'ei JS-virheitä {ae[:1]} {me_[:1]}')
            # puuttuva sprite: kauppa toimii ilman spritearkkia
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}); await ctx.route('**/kauppa_ui.png', lambda r: r.fulfill(status=404, body=''))
            pg = await ctx.new_page(); pe = []; pg.on('pageerror', lambda e: pe.append(str(e)))
            await pg.goto(URL); await pg.wait_for_function("window.ISO && ISO.market"); await pg.wait_for_timeout(600)
            ok(not pe and not await pg.evaluate("document.querySelector('#mkWin').classList.contains('ui')"), 'puuttuva spritearkki: ei virheitä, tavalliset tyylit')
            await b.close()
    finally: srv.terminate()
    print(f'ui3: {passed} ok, {failed} virhettä'); sys.exit(1 if failed else 0)
asyncio.run(main())
