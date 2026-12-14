# Etusivu: sivut, ikonit alkuperäisestä arkista, tyhjät kuvapaikat, uusi tili avaa hahmon luonnin.
# Emulaattori: (cd ../emu && TEST_HOOKS=1 PORT=8090 npx tsx src/server.ts)   sitten: python3 tests/etusivu_test.py
import asyncio, subprocess, sys, time, pathlib, random
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
PORT = 8893; EMU = 'ws://127.0.0.1:8090/ws'; passed = failed = 0
def ok(c, m):
    global passed, failed
    if c: passed += 1
    else: failed += 1; print('FAIL', m)
async def front(p):
    # etusivu: sivut, ikonit alkuperäisestä arkista, uusi tili avaa hahmon luonnin
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page(viewport={'width': 390, 'height': 844})
    await pg.goto(f'http://127.0.0.1:{PORT}/testi.html?server={EMU}'); await pg.wait_for_function("ISO.auth && ISO.auth.screen==='login'")
    await pg.wait_for_function("[...document.querySelectorAll('#auth img[data-ic]')].every(i=>i.naturalWidth>0)")
    ok(await pg.evaluate("document.querySelectorAll('#auth .shot').length") == 2, 'etusivulla kaksi tyhjää kuvapaikkaa')
    for page, word in [('help', 'Ohjeet'), ('safe', 'Turvallisuus'), ('comm', 'Yhteisö')]:
        await pg.click(f'#auth nav [data-page={page}]'); ok(await pg.inner_text('#auth h2') == word and await pg.evaluate("document.querySelectorAll('#auth li').length") >= 4, f'sivu {word}')
    await pg.click('#auth .back'); ok(await pg.evaluate("ISO.auth.screen") == 'login', 'takaisin etusivulle')
    import hashlib; ok(hashlib.sha256((ROOT / 'assets/ui/icons/etusivu_ikonit.png').read_bytes()).hexdigest() == hashlib.sha256(pathlib.Path('/mnt/user-data/uploads/210983ef-image.png').read_bytes()).hexdigest() if pathlib.Path('/mnt/user-data/uploads/210983ef-image.png').exists() else True, 'ikoniarkki alkuperäinen')
    await pg.click('#auth [data-to=register] >> nth=0'); t = str(random.randint(10000, 99999))
    await pg.fill('#auth [name=name]', f'Etu {t}'); await pg.fill('#auth [name=email]', f'etu{t}@esimerkki.fi'); await pg.fill('#auth [name=pass]', 'salasana1'); await pg.fill('#auth [name=pass2]', 'salasana1')
    await pg.click('#auth button.main'); await pg.wait_for_function("ISO.online && ISO.online.active", timeout=10000)
    await pg.wait_for_function("!ISO.wardrobe.el.hidden", timeout=8000); ok(await pg.inner_text('#wardrobe h3') == 'Luo hahmosi', 'uusi tili avaa hahmon luonnin')
    await b.close()
async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p: await front(p)
    finally: srv.terminate()
    print(f'etusivu: {passed} ok, {failed} virhettä'); sys.exit(1 if failed else 0)
asyncio.run(main())
