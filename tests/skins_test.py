# Asut: kolme skiniä, vaihto omasta profiilista, muut näkevät, säilyy uudelleenkirjautuessa, puheanimaatio.
#   (cd ../emu && TEST_HOOKS=1 PORT=8090 npx tsx src/server.ts) ; python3 tests/skins_test.py <tag>
import asyncio, subprocess, sys, time, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; PORT = 8893
URL = f'http://127.0.0.1:{PORT}/testi.html?server=ws://127.0.0.1:8090/ws'; T = sys.argv[1]; passed = failed = 0
SH = ROOT / 'tests' / 'shots'
def ok(c, m):
    global passed, failed
    if c: passed += 1
    else: failed += 1; print('FAIL', m)
async def reg(b, name, mob=False, login=False):
    ctx = await b.new_context(viewport={'width': 390, 'height': 844} if mob else {'width': 1280, 'height': 800}, device_scale_factor=3 if mob else 1, is_mobile=mob, has_touch=mob)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_function("window.ISO&&ISO.auth&&ISO.auth.screen==='login'")
    if not login:
        await pg.click('#auth .switch button'); await pg.fill('#auth [name=name]', name); await pg.fill('#auth [name=email]', name.lower() + '@e.fi')
        await pg.fill('#auth [name=pass]', 'salasana1'); await pg.fill('#auth [name=pass2]', 'salasana1')
    else:
        await pg.fill('#auth [name=email]', name.lower() + '@e.fi'); await pg.fill('#auth [name=pass]', 'salasana1')
    await pg.click('#auth button.main')
    await pg.wait_for_function("ISO.online&&ISO.online.active", timeout=10000); return pg, errs, ctx
async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
            A, ae, actx = await reg(b, f'Asu{T}', True); B, be, _ = await reg(b, f'Kat{T}')
            ok(await A.evaluate("JSON.stringify(ISO.SKIN_LIST)") == '["neulepaita","talvitakki","nahkatakki"]', 'kolme asua')
            # kaikkien kuvien lataus (ei puuttuvia tiedostoja)
            miss = await A.evaluate("""(async()=>{ const bad=[]; for (const id of ISO.SKIN_LIST) { const s=ISO.SKINS[id];
              for (const st of s.states) for (let d=0; d<8; d++) if (ISO.skinHas(id,st,d)) for (let f=0; f<ISO.skinFrames(id,st); f++) {
                const n=ISO.skinFrames(id,st), src=s.base+st+'_'+d+(n>1?'_'+f:'')+'.png'; const r=await fetch(src,{method:'HEAD'}); if(!r.ok) bad.push(src); } } return bad; })()""")
            ok(not miss, f'kaikki skinikuvat löytyvät {miss[:5]}')
            me = await A.evaluate("ISO.auth.user.id")
            ok(await A.evaluate("ISO.app.renderer.actors[0].skin") == 'neulepaita', 'oletus neulepaita')
            # oma profiili: nuolet
            await A.evaluate("ISO.profile.open(ISO.app.renderer.actors[0])"); await A.wait_for_timeout(300)
            ok(await A.is_visible('#profile .sk.next') and await A.inner_text('#profile .skname') == 'Neulepaita', 'nuolet ja asun nimi omassa profiilissa')
            await A.tap('#profile .sk.next'); await A.wait_for_timeout(900)
            ok(await A.inner_text('#profile .skname') == 'Talvitakki', 'vaihto Talvitakkiin')
            await B.wait_for_function(f"ISO.online.byId.get({me}) && ISO.online.byId.get({me}).skin==='talvitakki'", timeout=5000); ok(True, 'toinen pelaaja näkee vaihdon')
            await A.screenshot(path=str(SH / 'skin_talvitakki.png'))
            await A.tap('#profile .sk.next'); await A.wait_for_timeout(900)
            ok(await A.inner_text('#profile .skname') == 'Nahkatakki', 'vaihto Nahkatakkiin')
            await B.wait_for_function(f"ISO.online.byId.get({me}).skin==='nahkatakki'", timeout=5000); ok(True, 'nahkatakki näkyy muille')
            await A.screenshot(path=str(SH / 'skin_nahkatakki.png'))
            await A.tap('#profile .sk.next'); await A.wait_for_timeout(900); await A.tap('#profile .sk.prev'); await A.wait_for_timeout(900)
            ok(await A.inner_text('#profile .skname') == 'Nahkatakki', 'takaisin edelliseen')
            # muiden profiilissa ei nuolia
            await B.evaluate(f"ISO.profile.open(ISO.online.byId.get({me}))"); await B.wait_for_timeout(300)
            ok(not await B.is_visible('#profile .sk.next'), 'toisen profiilissa ei nuolia')
            # puheanimaatio: puhuessa tila puhe ja kuva vaihtuu
            await A.evaluate("ISO.profile.close()")
            await A.fill('#chatBar input', 'Moi kaikki, uusi asu!'); await A.press('#chatBar input', 'Enter'); await A.wait_for_timeout(150)
            st = await A.evaluate("(()=>{const a=ISO.app.renderer.actors[0], R=ISO.Renderer; const s1=R.actorState(a), f1=R.actorFrame(a,s1); return [s1,f1]})()")
            await A.wait_for_timeout(350)
            st2 = await A.evaluate("(()=>{const a=ISO.app.renderer.actors[0], R=ISO.Renderer; const s1=R.actorState(a); return [s1,R.actorFrame(a,s1)]})()")
            ok(st[0] == 'puhe' and st2[0] == 'puhe' and st2[1] != st[1], f'puheanimaatio etenee {st} {st2}')
            await A.screenshot(path=str(SH / 'skin_puhe.png'))
            # neulepaita: puhe suunnissa 0,2,3,6,7, muissa vanha suu auki/kiinni
            ok(await A.evaluate("[0,1,2,3,4,5,6,7].map(d=>ISO.skinHas('neulepaita','puhe',d)?1:0).join('')") == '10110011', 'neulepaidan puhe oikeissa suunnissa')
            ok(await A.evaluate("[0,1,2,3,4,5,6,7].every(d=>ISO.skinHas('talvitakki','puhe',d)&&ISO.skinHas('nahkatakki','puhe',d))"), 'uusilla puhe kaikissa suunnissa')
            # säilyy: kirjaudu ulos ja takaisin
            await A.evaluate("ISO.auth.logout()"); await A.wait_for_timeout(2500)
            await actx.close()
            A2, ae2, _ = await reg(b, f'Asu{T}', True, login=True); await A2.wait_for_timeout(800)
            ok(await A2.evaluate("ISO.app.renderer.actors[0].skin") == 'nahkatakki', 'asu säilyy uudelleenkirjautuessa')
            # palvelin hylkää tuntemattoman asun
            await A2.evaluate("ISO.net.send({h:'px_skin',skin:'ei_ole'})"); await A2.wait_for_timeout(600)
            ok(await B.evaluate(f"ISO.online.byId.get({me}).skin") == 'nahkatakki', 'tuntematon asu hylätään')
            ok(not ae and not be and not ae2, f'ei sivuvirheitä {ae} {be} {ae2}')
            await b.close()
    finally:
        srv.terminate()
    print(f'asut: {passed} ok, {failed} virhettä'); sys.exit(1 if failed else 0)
asyncio.run(main())
