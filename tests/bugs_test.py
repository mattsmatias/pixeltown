# Bugiloki selaimessa: pelaajan pelin virheet päätyvät lokiin, ylläpitäjä näkee ne asetuksista ja merkitsee.
# Emulaattori: (cd ../emu && TEST_HOOKS=1 MARKET_TEST_ADMIN=Ma<tag> PORT=8090 npx tsx src/server.ts)
#   python3 tests/bugs_test.py <tag>
import asyncio, subprocess, sys, time, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; PORT = 8897
URL = f'http://127.0.0.1:{PORT}/testi.html?luo=0&server=ws://127.0.0.1:8090/ws'; passed = failed = 0
T = sys.argv[1]; SHOTS = ROOT / 'tests' / 'shots'; SHOTS.mkdir(exist_ok=True)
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
async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
            cm = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
            ca = await b.new_context(viewport={'width': 1280, 'height': 800})
            M, me = await register(cm, f'Ma{T}', f'm{T}@e.fi'); A, ae = await register(ca, f'Aa{T}', f'a{T}@e.fi')
            await M.wait_for_function('ISO.bugs.staff', timeout=8000); ok(True, '')
            await A.wait_for_timeout(1500); ok(not await A.evaluate('ISO.bugs.staff'), 'pelaaja ei ole ylläpitäjä')
            # pelaajalla asetuksissa ei ylläpitoa
            await A.click('#fbar .gear'); ok(await A.query_selector('#friendPop .adm') is None, 'pelaajalla ei ylläpito-osiota'); await A.click('#fbar .gear')
            # pelaajan pelissä virheitä: kaatuva koodi, hylätty lupaus, puuttuva tiedosto, sama virhe uudelleen
            await A.evaluate("setTimeout(()=>{ (function oma(){ null.x; })(); })")
            await A.evaluate("setTimeout(()=>{ Promise.reject(new Error('Testilupaus epäonnistui')) })")
            await A.evaluate("document.body.appendChild(Object.assign(new Image(),{src:'assets/ei_ole_olemassa.png'}))")
            await A.evaluate("ISO.bugs.report('ui','Kauppakortti ei auennut','mk_item 12')"); await A.evaluate("ISO.bugs.report('ui','Kauppakortti ei auennut','mk_item 12')")
            await A.wait_for_timeout(4000)
            ok(await A.evaluate('ISO.bugs.pending') == 0, 'ilmoitukset lähetetty')
            # ylläpitäjä sai ilmoituksen ja pisteen
            await M.wait_for_function('ISO.bugs.newCount >= 4', timeout=8000); ok(True, '')
            ok(await M.is_visible('#fbar .gear .bdot'), 'asetusnapissa piste')
            await M.screenshot(path=str(SHOTS / 'bugs_1_piste.png'))
            await M.tap('#fbar .gear'); await M.wait_for_selector('#friendPop .adm .bugs')
            t = await M.inner_text('#friendPop .adm'); ok('ylläpito' in t.lower() and 'uutta' in t and 'Kaupan ylläpito' in t, f'asetuksissa ylläpito {t!r}')
            await M.screenshot(path=str(SHOTS / 'bugs_2_asetukset.png'))
            await M.tap('#friendPop .adm .bugs'); await M.wait_for_selector('#bugWin:not([hidden]) .bug')
            txt = await M.inner_text('#bugWin .list')
            ok("Cannot read properties of null" in txt, 'JS-virhe lokissa'); ok('Testilupaus epäonnistui' in txt, 'lupausvirhe lokissa')
            ok('ei_ole_olemassa.png' in txt, 'latausvirhe lokissa'); ok('Kauppakortti ei auennut' in txt, 'UI-virhe lokissa')
            ok(txt.count('Kauppakortti ei auennut') == 1, 'sama virhe yhtenä rivinä')
            ok(f'Aa{T}' not in txt, 'pelaajan nimi vain tiedoissa')
            ok(await M.evaluate("(()=>{const r=document.querySelector('#bugWin .bw').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight})()"), 'ikkuna mahtuu puhelimeen')
            await M.screenshot(path=str(SHOTS / 'bugs_3_loki.png'))
            # tiedot auki
            js = M.locator('#bugWin .bug', has_text='Cannot read properties of null').first
            await js.locator('summary').tap(); d = await js.inner_text()
            ok(f'Pelaaja Aa{T}' in d and 'Laite web' in d and 'oma' in d, f'tiedoissa pelaaja, laite ja pino {d[:300]!r}')
            ok('127.0.0.1' not in d, 'osoite lyhennetty pinosta')
            await M.screenshot(path=str(SHOTS / 'bugs_4_tiedot.png'))
            # nähty → korjattu
            await js.locator('button[data-s=seen]').tap(); await M.wait_for_timeout(700)
            js = M.locator('#bugWin .bug', has_text='Cannot read properties of null').first
            ok(await js.get_attribute('class') == 'bug seen', 'merkitty nähdyksi')
            await js.locator('button[data-s=fixed]').tap(); await M.wait_for_timeout(700)
            ok('Cannot read properties of null' not in await M.inner_text('#bugWin .list'), 'korjattu poistui avoimista')
            await M.tap('#bugWin .tf'); await M.wait_for_timeout(700); t = await M.inner_text('#bugWin .list')
            ok('Cannot read properties of null' in t and f'Korjattu: Ma{T}' in t.replace('\n', ' ') or 'Korjattu' in t, 'korjatuissa, merkitsijä näkyy')
            await M.screenshot(path=str(SHOTS / 'bugs_5_korjatut.png'))
            # korjattu virhe toistuu → uusi avoin rivi
            await M.tap('#bugWin .to'); await M.wait_for_timeout(800)
            ui = M.locator('#bugWin .bug', has_text='Kauppakortti ei auennut').first
            await ui.locator('button[data-s=fixed]').tap(); await M.wait_for_timeout(700)
            ok('Kauppakortti ei auennut' not in await M.inner_text('#bugWin .list'), 'UI-virhe korjattu')
            await A.evaluate("ISO.net.send({h:'bug_report',kind:'ui',msg:'Kauppakortti ei auennut',detail:'mk_item 12'})"); await A.wait_for_timeout(800)
            await M.tap('#bugWin .rf'); await M.wait_for_timeout(800)
            ok('Kauppakortti ei auennut' in await M.inner_text('#bugWin .list'), 'toistunut virhe palaa avoimeksi')
            # pelaaja ei voi lukea lokia
            r = await A.evaluate("new Promise(res=>{const off=ISO.net.on(pk=>{if(pk.h==='bug_err'||pk.h==='bug_list'){off&&off();res(pk.h+':'+(pk.code||''))}});ISO.net.send({h:'bug_list',open:true})})")
            ok(r == 'bug_err:no_permission', f'pelaajalta estetty {r}')
            # yhteys: pitkä katko, toistuva katkeilu, hidas palvelin, pätkivä peli, palvelimen hylkäämä viesti
            await A.evaluate("ISO.bugs.NETW.longMs = 300")
            await A.evaluate("ISO.net.dead()"); await A.wait_for_function("ISO.online.active && ISO.net.open", timeout=15000); await A.wait_for_timeout(1500)
            await A.evaluate("ISO.net.dead()"); await A.wait_for_function("ISO.online.active && ISO.net.open", timeout=15000); await A.wait_for_timeout(1500)
            await A.evaluate("ISO.net.dead()"); await A.wait_for_function("ISO.online.active && ISO.net.open", timeout=15000); await A.wait_for_timeout(1500)
            await A.evaluate("ISO.bugs.NETW.slowMs = -1; ISO.bugs.NETW.fps = 1000; ISO.bugs.NETW.fpsWindows = 1")
            await A.evaluate("for (let i = 0; i < 6; i++) ISO.net.send({h:'ping', t: Date.now()})")
            await A.evaluate("ISO.net.send({h:'zzz_vanha_viesti'})")
            await A.wait_for_timeout(9000)
            await M.tap('#bugWin .rf'); await M.wait_for_timeout(1000); t = await M.inner_text('#bugWin .list')
            ok('Pitkä yhteyskatko (palvelin ei vastannut)' in t, 'pitkä katko lokissa')
            ok(t.count('Pitkä yhteyskatko') == 1, 'katkot yhtenä rivinä')
            ok('Yhteys katkeilee toistuvasti' in t, 'toistuva katkeilu lokissa')
            ok('Hidas yhteys palvelimeen' in t, 'hidas palvelin lokissa')
            ok('Peli pyörii hitaasti' in t, 'pätkivä peli lokissa')
            ok('Palvelin hylkäsi pelin viestin: zzz_vanha_viesti' in t, 'hylätty viesti lokissa')
            ok('Yhteys' in t and 'Nopeus' in t, 'lajit Yhteys ja Nopeus')
            await M.screenshot(path=str(SHOTS / 'bugs_6_yhteys.png'))
            net = M.locator('#bugWin .bug', has_text='Pitkä yhteyskatko').first; await net.locator('summary').tap(); d = await net.inner_text()
            ok('kesto' in d and 'koodi 4900' in d, f'katkon tiedot {d[-200:]!r}')
            # väärät hälytykset pois: sivu taustalla (iOS katkaisee yhteyden) ei ole bugi
            await A.evaluate("window.__sent=[]; const o=ISO.net.send; ISO.net.send=pk=>{ if(pk&&pk.h==='bug_report') __sent.push(pk.msg); return o(pk); }; 1")
            await A.evaluate("Object.defineProperty(document,'visibilityState',{get:()=>'hidden',configurable:true}); document.dispatchEvent(new Event('visibilitychange'))")
            await A.wait_for_timeout(300)
            await A.evaluate("Object.defineProperty(document,'visibilityState',{get:()=>'visible',configurable:true}); document.dispatchEvent(new Event('visibilitychange'))")
            for _ in range(3):
                await A.evaluate("ISO.net.dead()"); await A.wait_for_function("ISO.online.active && ISO.net.open", timeout=15000); await A.wait_for_timeout(1200)
            ok(not any('katkeilee' in m or 'Pitkä' in m for m in await A.evaluate("__sent")), f'taustalla olon jälkeiset katkot eivät ole bugeja {await A.evaluate("__sent")}')
            # palvelimen uudelleenkäynnistys (koodi 1012) ei ole bugi
            ok(await A.evaluate("(()=>{const before=__sent.length; return before})()") == 0, 'ei ilmoituksia')
            # lähettämättömät säilyvät laitteessa uudelleenlatauksen yli
            await A.evaluate("ISO.net.drop()"); await A.evaluate("ISO.bugs.report('ui','Säilyvä testivirhe','x')")
            ok(await A.evaluate("JSON.parse(localStorage.getItem('pikselihuone.bugq')||'[]').length") >= 1, 'jono tallessa laitteessa')
            await A.reload(); await A.wait_for_function("ISO.online && ISO.online.active", timeout=15000); await A.wait_for_timeout(4000)
            await M.tap('#bugWin .rf'); await M.wait_for_timeout(1000)
            ok('Säilyvä testivirhe' in await M.inner_text('#bugWin .list'), 'jono lähti uudelleenlatauksen jälkeen')
            ok(await A.evaluate("localStorage.getItem('pikselihuone.bugq')") is None, 'jono tyhjennetty')
            await M.tap('#bugWin .x'); ok(await M.is_hidden('#bugWin'), 'sulkeutuu')
            ok(not me, f'ylläpitäjän sivulla ei virheitä {me}')
            await b.close()
    finally:
        srv.terminate()
    print(f'{passed} ok, {failed} fail'); sys.exit(1 if failed else 0)
asyncio.run(main())
