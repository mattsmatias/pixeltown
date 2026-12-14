# Asut: kolme skiniä, vaihto omasta profiilista, muut näkevät, säilyy uudelleenkirjautuessa, puheanimaatio.
#   (cd ../emu && TEST_HOOKS=1 PORT=8090 npx tsx src/server.ts) ; python3 tests/skins_test.py <tag>
import asyncio, subprocess, sys, time, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; PORT = 8893
URL = f'http://127.0.0.1:{PORT}/testi.html?luo=0&server=ws://127.0.0.1:8090/ws'; T = sys.argv[1]; passed = failed = 0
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
def ISO_LOOK_OK(l):
    return isinstance(l, str) and l.startswith('pd:') and '.top=' in l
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
            ok(await A.evaluate("ISO.app.renderer.actors[0].skin") == 'pd:2', 'oletus: perushahmo ilman vaatteita (pd:2)')
            ok(await A.evaluate("ISO.lookSkin('neulepaita')==='pd:2' && ISO.lookSkin('talvitakki')==='pd:2' && !ISO.isLook('nahkatakki')"), 'vanha valmis asu näytetään perushahmona')
            # oma profiili: Vaatekaappi-nappi
            await A.evaluate("ISO.profile.open(ISO.app.renderer.actors[0])"); await A.wait_for_timeout(300)
            ok(await A.is_visible('#profile .wdbtn') and await A.inner_text('#profile .skname') == 'Oma hahmo', 'vaatekaappinappi ja asun nimi omassa profiilissa')
            await A.tap('#profile .wdbtn'); await A.wait_for_selector('#wardrobe:not([hidden]) .it.cl')
            ok(await A.evaluate("!document.querySelector('#wardrobe .it.ready') && !document.querySelector('#wardrobe .lbl')"), 'ei valmiita asuja vaatekaapissa')
            ok(await A.evaluate("[...document.querySelectorAll('#wardrobe .tabs button')].map(b=>b.dataset.t).join(',')") == 'top,bottom,shoes,hair,hat,acc', 'välilehdet: paidat & takit, housut, kengät, hiukset, päähineet, asusteet')
            ok(await A.evaluate("(()=>{const r=document.querySelector('#wardrobe .ww').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight})()"), 'vaatekaappi mahtuu puhelimeen')
            ok(await A.is_disabled('#wardrobe .save'), 'tallenna pois päältä ennen muutosta')
            await A.wait_for_timeout(800); await A.screenshot(path=str(SH / 'wd_1_hahmo.png'))
            # oma hahmo + ihonväri
            ok(await A.evaluate("[...document.querySelectorAll('#wardrobe .tabs img, #wardrobe .x img, #wardrobe .save img, #wardrobe .ib img')].every(i=>i.naturalWidth>0)"), 'osat spriteistä (välilehtien ikonit, napit)')
            ok(await A.evaluate("getComputedStyle(document.querySelector('#wardrobe .it')).borderImageSource.startsWith('url')"), 'ruudut sprite-kehyksellä')
            await A.tap('#wardrobe .tone[data-i="5"]'); await A.wait_for_timeout(1200)
            px = await A.evaluate("(()=>{const c=document.querySelector('#wardrobe .stage canvas'),g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]&&Math.abs(d[i]-160)<14&&Math.abs(d[i+1]-98)<14&&Math.abs(d[i+2]-62)<14)n++;return n})()")
            ok(px > 100, f'esikatselussa valittu ihonväri ({px} pikseliä)')
            await A.screenshot(path=str(SH / 'wd_2_oma.png'))
            # vaatteet: jokaiselta välilehdeltä yksi
            for t, ids in [('hair', ['sotkuinen_tukka']), ('acc', ['valkoiset_aurinkolasit']), ('top', ['punainen_collegetakki', 'valkoinen_toppatakki']), ('bottom', ['valkoiset_cargohousut']), ('shoes', ['valkoiset_tennarit'])]:
                await A.tap(f'#wardrobe .tabs button[data-t={t}]'); await A.wait_for_timeout(200)
                for i in ids: await A.tap(f'#wardrobe .it.cl[data-id={i}]'); await A.wait_for_timeout(250)
                if t == 'hair': await A.wait_for_timeout(600); await A.screenshot(path=str(SH / 'wd_3_hiukset.png'))
                if t == 'top': await A.wait_for_timeout(900); await A.screenshot(path=str(SH / 'wd_6_paidat.png'))
                if t == 'top': ok(await A.evaluate("[...document.querySelectorAll('#wardrobe .it.cl img.t')].every(i=>{const k=i.getBoundingClientRect().width*devicePixelRatio/i.naturalWidth;return i.naturalWidth && k>=1 && Math.abs(k-Math.round(k))<0.02})"), 'pikkukuvat täysinä pikseleinä (ei pienennystä)')
            want = 'pd:5.hair=sotkuinen_tukka.head=valkoiset_aurinkolasit.top=valkoinen_toppatakki.bottom=valkoiset_cargohousut.shoes=valkoiset_tennarit'
            cur = lambda: A.evaluate("ISO.wardrobe.format(ISO.wardrobe.look.pd)")
            c0 = await cur(); await A.tap('#wardrobe .undo'); c1 = await cur(); await A.tap('#wardrobe .redo'); c2 = await cur()
            ok(c1 != c0 and 'shoes' not in c1 and c2 == c0, 'kumoa ja tee uudelleen')
            await A.tap('#wardrobe .dice'); c3 = await A.evaluate("ISO.wardrobe.look.ready || ISO.wardrobe.format(ISO.wardrobe.look.pd)"); await A.tap('#wardrobe .undo')
            ok(await cur() == c0 and ISO_LOOK_OK(c3), f'satunnainen asu ({c3}) ja kumoa takaisin')
            await A.fill('#wardrobe .find input', 'collegetakki'); await A.wait_for_timeout(200)
            ok(await A.evaluate("[...document.querySelectorAll('#wardrobe .left .it')].map(b=>b.dataset.id).join()") == 'punainen_collegetakki', 'haku löytää vaatteen')
            await A.fill('#wardrobe .find input', ''); await A.wait_for_timeout(200)
            await A.wait_for_timeout(1200); await A.screenshot(path=str(SH / 'wd_5_puettu.png'))
            await A.tap('#wardrobe .save'); await A.wait_for_timeout(900)
            await B.wait_for_function(f"ISO.online.byId.get({me}).skin==='{want}'", timeout=5000); ok(True, 'puettu hahmo näkyy muille')
            # kerrokset: pohja + vaatteet järjestyksessä 1–5; selaimessa vain irralliset pikkupalat pois ja yhtenäinen ulkoääriviiva.
            # Tarkistus: muutokset vain ulkoreunassa tai pikkupaloissa, eikä hahmon ulkoreunassa ole vaaleita (ääriviivattomia) pikseleitä
            r = await A.evaluate('''(async()=>{ const ld=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s;}); const out={bad:0,light:0,changed:0,opaque:0,frames:0};
              const ITEMS=ISO.PD.items; const looks=[];
              for (const t of ITEMS.filter(i=>i.slot==='top')) looks.push({hair:'sotkuinen_tukka',head:'valkoiset_aurinkolasit',top:t.id,bottom:'valkoiset_cargohousut',shoes:'valkoiset_tennarit'});
              looks.push({hair:'vaalea_tukka'});
              for (const L of looks) { const look='pd:2'+['bottom','shoes','top','hair','head'].filter(k=>L[k]).map(k=>'.'+k+'='+L[k]).join(''); const id=ISO.lookSkin(look); await ISO.preloadSkin(id);
                for (const [st,fn] of [['idle',d=>'idle_'+d],['walk',d=>'walk_'+d+'_2']]) for (let d=0; d<8; d++) { out.frames++;
                  const f=ISO.skinFrame(id,st,d,2); if(!f||!f.img.naturalWidth){out.bad++;continue;}
                  const c=document.createElement('canvas'); c.width=128;c.height=128; const g=c.getContext('2d'); g.drawImage(await ld('assets/paperdoll/base/'+fn(d)+'.png'),0,0);
                  for (const k of ['bottom','shoes','top','hair','head']) if (L[k]) g.drawImage(await ld('assets/paperdoll/'+ITEMS.find(i=>i.id===L[k]).slot+'/'+L[k]+'/'+fn(d)+'.png'),0,0);
                  const e=document.createElement('canvas'); e.width=128;e.height=128; const h=e.getContext('2d'); h.drawImage(f.img,0,0);
                  const a=g.getImageData(0,0,128,128).data, b=h.getImageData(0,0,128,128).data, A=i=>b[i*4+3];
                  for (let i=0;i<128*128;i++) { if (a[i*4+3]) out.opaque++; if (a[i*4]!==b[i*4]||a[i*4+1]!==b[i*4+1]||a[i*4+2]!==b[i*4+2]||a[i*4+3]!==b[i*4+3]) out.changed++;
                    if (!A(i)) continue; const x=i%128,y=(i-x)/128; if (x&&x<127&&y&&y<127&&A(i-1)&&A(i+1)&&A(i-128)&&A(i+128)) continue;
                    if (b[i*4]*.3+b[i*4+1]*.59+b[i*4+2]*.11>60) out.light++; } } }
              return out; })()''')
            ok(r['bad'] == 0 and r['light'] == 0 and r['changed'] < r['opaque'] * 0.03, f'puetut hahmot: yhtenäinen ääriviiva joka reunassa, ei irrallisia pikseleitä, muuten alkuperäiset pikselit ({r})')
            await A.tap('#wardrobe .x'); ok(await A.is_hidden('#wardrobe'), 'vaatekaappi sulkeutuu')
            await A.wait_for_timeout(600); await A.screenshot(path=str(SH / 'wd_4_huone.png'))
            # kävellessä hahmo näkyy koko ajan (uusi ulkonäkö, kuvia ei ladattu etukäteen)
            vis = await A.evaluate('''(async()=>{ const id=ISO.lookSkin('pd:6.hair=vaalea_tukka.top=liekki_tpaita'); let miss=0, n=0;
              for (let t=0; t<30; t++) { await new Promise(r=>setTimeout(r,40)); for (let d=0; d<8; d++) { n++; if (!ISO.skinFrame(id,'walk',d,t%6) && ISO.skinFrame(id,'idle',d)) miss++; } }
              return miss; })()''')
            ok(vis == 0, f'kävelevä oma hahmo ei katoa ({vis} puuttuvaa kuvaa)')
            # muiden profiilissa ei vaatekaappia
            await B.evaluate(f"ISO.profile.open(ISO.online.byId.get({me}))"); await B.wait_for_timeout(300)
            ok(not await B.is_visible('#profile .wdbtn'), 'toisen profiilissa ei vaatekaappia')
            # neulepaita: puhe suunnissa 0,2,3,6,7, muissa vanha suu auki/kiinni
            ok(await A.evaluate("[0,1,2,3,4,5,6,7].map(d=>ISO.skinHas('neulepaita','puhe',d)?1:0).join('')") == '10110011', 'neulepaidan puhe oikeissa suunnissa')
            ok(await A.evaluate("[0,1,2,3,4,5,6,7].every(d=>ISO.skinHas('talvitakki','puhe',d)&&ISO.skinHas('nahkatakki','puhe',d))"), 'uusilla puhe kaikissa suunnissa')
            # säilyy: kirjaudu ulos ja takaisin
            await A.evaluate("ISO.auth.logout()"); await A.wait_for_timeout(2500)
            await actx.close()
            A2, ae2, _ = await reg(b, f'Asu{T}', True, login=True); await A2.wait_for_timeout(800)
            saved_look = await A2.evaluate("ISO.app.renderer.actors[0].skin"); ok(saved_look == want, f'asu säilyy uudelleenkirjautuessa ({saved_look})')
            # palvelin hylkää tuntemattoman asun
            await A2.evaluate("ISO.net.send({h:'px_skin',skin:'ei_ole'})"); await A2.evaluate("ISO.net.send({h:'px_skin',skin:'nahkatakki'})"); await A2.evaluate("ISO.net.send({h:'px_skin',skin:'pd:9'})"); await A2.evaluate("ISO.net.send({h:'px_skin',skin:'pd:1.top=ei_ole'})"); await A2.wait_for_timeout(600)
            ok(await B.evaluate(f"ISO.online.byId.get({me}).skin") == want, 'tuntematon asu ja vanha valmis asu hylätään')
            ok(not ae and not be and not ae2, f'ei sivuvirheitä {ae} {be} {ae2}')
            await b.close()
    finally:
        srv.terminate()
    print(f'asut: {passed} ok, {failed} virhettä'); sys.exit(1 if failed else 0)
asyncio.run(main())
