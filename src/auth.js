/* Kirjautuminen ja rekisteröityminen – perussivut, oikeat tilit Snowstormin palvelimella (src/net.js).
 * Ulkoasu on tarkoituksella yksinkertainen; hiotaan myöhemmin (spritepohjainen versio on gitissä).
 * - Kirjaudu: sähköposti + salasana (+ Muista minut). Rekisteröidy: käyttäjänimi, sähköposti, salasana, vahvistus.
 * - Palvelin tarkistaa kaiken (nimi 3–16: kirjaimet, numerot, välilyönti, _ ja -; sähköposti; salasana ≥ 6;
 *   varattu nimi/sähköposti; liian monta yritystä). Sivu tarkistaa samat ennen lähetystä ja näyttää palvelimen vastaukset suomeksi.
 * - Muista minut: palvelimen antama kirjautumistunnus (30 pv) tallennetaan selaimeen; seuraavalla kerralla kirjaudutaan
 *   sillä automaattisesti. Salasanaa ei tallenneta.
 * - Onnistuminen vie huoneeseen; hahmon nimeksi tulee tilin nimi. Uloskirjautuminen: ISO.auth.logout(). */
(function (ISO) {
  'use strict';
  const TOKEN = 'snowstorm.token';
  const MSG_KEYS = ['bad_name', 'bad_email', 'short_pass', 'email_taken', 'name_taken', 'wrong_login', 'slow_down', 'session_expired', 'banned', 'maintenance', 'origin', 'no_connection', 'timeout', 'error', 'mismatch'];
  const MSG = new Proxy({}, { get: (o, k) => MSG_KEYS.includes(k) ? ISO.t(k) : undefined });   // palvelimen vastaukset valitulla kielellä
  // Etusivu: yläpalkki (logo, Etusivu/Ohjeet/Turvallisuus/Yhteisö, kieli), otsikko, kaksi korttia (kirjautuminen ja uusi tili)
  // ja alapalkki. Ikonit luetaan selaimessa alkuperäisestä arkista (assets/ui/icons/etusivu_ikonit.png), jota ei rajata eikä muokata.
  // Korttien kuvapaikat (.shot) ovat tyhjiä, kunnes kuvat lisätään.
  const ICON_SHEET = 'assets/ui/icons/etusivu_ikonit.png';
  const ICONS = { ovi: [46, 129, 424, 389], uusi: [520, 140, 348, 377], yhteiso: [940, 129, 462, 395], ohjeet: [36, 593, 412, 379], turva: [504, 609, 380, 369], koti: [928, 593, 505, 387] };
  const iconUrl = {};
  const paintIcons = () => { for (const im of root.querySelectorAll('img[data-ic]')) if (iconUrl[im.dataset.ic]) im.src = iconUrl[im.dataset.ic]; };
  { const sh = new Image(); sh.onload = () => { try { for (const [k, [x, y, w, h]] of Object.entries(ICONS)) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(sh, x, y, w, h, 0, 0, w, h); iconUrl[k] = c.toDataURL('image/png'); } paintIcons(); } catch (e) { /* ikonit jäävät pois */ } }; sh.src = (ISO.ASSET_BASE || '') + ICON_SHEET; }
  const ic = (k, cls) => `<img data-ic="${k}" class="${cls || 'ic'}" alt="" aria-hidden="true"${iconUrl[k] ? ` src="${iconUrl[k]}"` : ''}>`;
  const TX = {
    fi: { h_home: 'Etusivu', h_help: 'Ohjeet', h_safe: 'Turvallisuus', h_comm: 'Yhteisö', h_title: 'Tervetuloa Pixeltowniin',
      h_lead: 'Pikselikaupunki, jossa tavataan kavereita, sisustetaan omia huoneita ja vaihdetaan harvinaisia huonekaluja.',
      h_new_title: 'Luo uusi tili', h_new_text: 'Tili on ilmainen. Heti perään pääset valitsemaan hahmosi ulkonäön.', h_new_btn: 'Luo tili',
      h_next_title: 'Seuraavaksi: oma hahmo', h_next_text: 'Kun tili on luotu, vaatekaappi aukeaa. Valitse ihonväri, hiukset ja vaatteet – niitä voi vaihtaa myöhemmin milloin vain.',
      h_back: 'Takaisin etusivulle', h_rules: 'Säännöt', h_copy: '© 2026 Pixeltown', h_nav: 'Sivut',
      help: ['Ohjeet', ['Liiku napauttamalla lattiaa. Hahmo kävelee perille itse.', 'Kirjoita viesti alareunan kenttään. Muut samassa huoneessa näkevät sen puhekuplana.', 'Vaatekaappi löytyy omasta profiilistasi. Sieltä vaihdat ulkonäön.', 'Kaupasta ostat huonekaluja kolikoilla ja voit myydä omiasi muille pelaajille.', 'Kaverilistasta lähetät kaveripyynnöt ja yksityisviestit.']],
      safe: ['Turvallisuus', ['Älä kerro salasanaasi kenellekään. Ylläpito ei kysy sitä koskaan.', 'Älä jaa osoitettasi, puhelinnumeroasi tai muita tietoja, joista sinut voi tunnistaa.', 'Pelissä ei käytetä oikeaa rahaa. Jos joku pyytää maksua tai lahjakortteja, kyse on huijauksesta.', 'Jos joku käyttäytyy ikävästi, voit mykistää hänet tai ilmoittaa hänestä hänen profiilistaan.']],
      comm: ['Yhteisö', ['Ole kohtelias. Kiusaaminen, uhkailu ja syrjivät puheet on kielletty.', 'Kaupassa tehdään reiluja kauppoja. Huijaaminen on kielletty.', 'Älä mainosta muita palveluita äläkä täytä keskustelua samalla viestillä.', 'Sääntöjen rikkomisesta voi seurata porttikielto.']] },
    en: { h_home: 'Home', h_help: 'How to play', h_safe: 'Safety', h_comm: 'Community', h_title: 'Welcome to Pixeltown',
      h_lead: 'A pixel town where you meet friends, decorate your own rooms and trade rare furniture.',
      h_new_title: 'Create a new account', h_new_text: 'Accounts are free. Right after signing up you get to pick your character’s look.', h_new_btn: 'Create account',
      h_next_title: 'Next: your character', h_next_text: 'Once your account is ready, the wardrobe opens. Pick a skin tone, hair and clothes – you can change them any time later.',
      h_back: 'Back to home', h_rules: 'Rules', h_copy: '© 2026 Pixeltown', h_nav: 'Pages',
      help: ['How to play', ['Tap the floor to move. Your character walks there by itself.', 'Type a message in the box at the bottom. Others in the room see it as a speech bubble.', 'The wardrobe is in your own profile. Change your look there.', 'Buy furniture with coins in the shop, and sell your own to other players.', 'Send friend requests and private messages from the friends list.']],
      safe: ['Safety', ['Never tell anyone your password. Staff will never ask for it.', 'Don’t share your address, phone number or anything else that could identify you.', 'The game uses no real money. Anyone asking for payment or gift cards is scamming.', 'If someone behaves badly, you can mute or report them from their profile.']],
      comm: ['Community', ['Be polite. Bullying, threats and hateful talk are not allowed.', 'Trade fairly in the shop. Scamming is not allowed.', 'Don’t advertise other services or flood the chat with the same message.', 'Breaking the rules can lead to a ban.']] }
  };
  const tx = k => (TX[ISO.LANG] || TX.fi)[k];
  const css = `#auth{position:fixed;inset:0;z-index:30;display:flex;flex-direction:column;overflow:auto;box-sizing:border-box;color:#132743;
      background:#6fb6ea linear-gradient(#4f9fdc 0,#79bdee 340px,#9ccff3 100%);font-family:'Ubuntu',system-ui,sans-serif}
    #auth[hidden]{display:none!important}
    #auth *{box-sizing:border-box}
    #auth .top{display:flex;align-items:center;gap:12px;padding:0 20px;min-height:60px;background:#12304f;border-bottom:3px solid #0a1c31;flex:none}
    #auth .logo{display:flex;align-items:center;gap:8px;margin-right:auto;font:700 24px 'Ubuntu',system-ui,sans-serif;letter-spacing:.05em;color:#fff;text-shadow:2px 2px 0 #06121f;text-decoration:none;border:0;background:none;cursor:pointer;padding:0}
    #auth .logo .ic{width:40px;height:auto}
    #auth nav{display:flex;gap:4px}
    #auth nav button{display:flex;align-items:center;gap:6px;height:40px;padding:0 12px;border:2px solid transparent;border-radius:8px;background:none;color:#dbe8f7;font:700 15px 'Ubuntu',system-ui,sans-serif;cursor:pointer}
    #auth nav button:hover{background:#1b4270}
    #auth nav button[aria-current=page]{border-color:#5cc8f0;color:#fff;background:#173b63}
    #auth nav .ic{width:26px;height:auto}
    #auth .top .langpick{border-color:#2f5480}
    #auth main{flex:1 0 auto;width:min(980px,100%);margin:0 auto;padding:34px 20px 40px}
    #auth .hero{text-align:center;margin-bottom:26px}
    #auth .hero h1{margin:0;font:700 clamp(28px,5vw,44px)/1.1 'Ubuntu',system-ui,sans-serif;color:#fff;text-shadow:3px 3px 0 #1b4a7a}
    #auth .hero p{margin:12px auto 0;max-width:600px;font-size:17px;line-height:1.45;color:#0f2a4a}
    #auth .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:22px;align-items:start}
    #auth .card{position:relative;background:#fbfdff;border:3px solid #17365c;border-radius:10px;box-shadow:0 5px 0 #17365c;padding:0 0 20px;overflow:hidden}
    #auth .shot{aspect-ratio:16/7;background:#d6e6f5;border-bottom:3px solid #17365c}
    #auth .shot img{display:block;width:100%;height:100%;object-fit:cover}
    #auth .in{padding:16px 22px 0}
    #auth h2{display:flex;align-items:center;gap:10px;margin:0 0 6px;font:700 22px 'Ubuntu',system-ui,sans-serif;color:#132743}
    #auth h2 .ic{width:46px;height:auto;flex:none}
    #auth .txt{margin:0 0 14px;font-size:15px;line-height:1.45;color:#3a4f6b}
    #auth label{display:block;font-size:14px;font-weight:700;color:#2b4060;margin:10px 0 4px}
    #auth input[type=text],#auth input[type=email],#auth input[type=password]{width:100%;height:44px;padding:0 12px;border-radius:8px;border:2px solid #9db6d2;background:#fff;color:#0e1b33;font:16px 'Ubuntu',system-ui,sans-serif;outline:none}
    #auth input:focus{border-color:#1b8fd2;box-shadow:0 0 0 3px rgba(27,143,210,.22)}
    #auth .row{display:flex;align-items:center;gap:8px;margin:12px 0 2px;font-size:14px;font-weight:400}
    #auth .row input{width:18px;height:18px;margin:0}
    #auth .btn{display:block;width:100%;height:50px;margin-top:14px;border:3px solid #0d4f7c;border-radius:9px;background:#1d9be0;color:#fff;font:700 18px 'Ubuntu',system-ui,sans-serif;cursor:pointer;box-shadow:inset 0 -5px 0 #137bb6;text-shadow:1px 1px 0 #0d4f7c}
    #auth .btn.green{background:#3fae4f;border-color:#21632b;box-shadow:inset 0 -5px 0 #2d8a3b;text-shadow:1px 1px 0 #21632b}
    #auth .btn:hover{filter:brightness(1.06)}
    #auth .btn:active{box-shadow:inset 0 -2px 0 rgba(0,0,0,.2);transform:translateY(2px)}
    #auth .btn:disabled{opacity:.6;cursor:wait}
    #auth .switch{margin:0}
    #auth .alt{margin:14px 0 0;text-align:center;font-size:14px;color:#3a4f6b}
    #auth .alt button{border:0;background:none;color:#136fb0;font:700 14px 'Ubuntu',system-ui,sans-serif;text-decoration:underline;cursor:pointer;padding:4px}
    #auth .msg{min-height:20px;margin-top:10px;font-size:14px;font-weight:700;color:#b5401f;text-align:center}
    #auth .msg.ok{color:#23803a}
    #auth .msg:empty{min-height:0;margin:0}
    #auth .card form,#auth form.card{padding-bottom:18px}
    #auth .info ul{margin:4px 0 0;padding:0 0 0 20px;font-size:16px;line-height:1.5;color:#2b4060}
    #auth .info li{margin:0 0 8px}
    #auth .info .in{padding-top:20px}
    #auth .back{margin-top:10px;border:0;background:none;color:#136fb0;font:700 15px 'Ubuntu',system-ui,sans-serif;text-decoration:underline;cursor:pointer;padding:4px 0}
    #auth footer{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:14px 20px;background:#12304f;border-top:3px solid #0a1c31;color:#b9cbe4;font-size:14px;flex:none}
    #auth footer b{color:#fff;letter-spacing:.05em}
    #auth footer button{margin-left:auto;border:0;background:none;color:#dbe8f7;font:14px 'Ubuntu',system-ui,sans-serif;text-decoration:underline;cursor:pointer}
    #auth .wait{max-width:420px;margin:40px auto;text-align:center;padding:26px}
    @media (max-width:760px){#auth nav button span{display:none}#auth nav button[data-page=home]{display:none}#auth nav button{padding:0 8px}#auth .top{padding:0 10px;gap:6px}#auth .logo{font-size:19px}#auth .logo .ic{width:32px}
      #auth main{padding:22px 14px 30px}#auth .hero p{font-size:15px}}
    @media (max-width:420px){#auth .logo span{display:none}}`;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
  const root = document.createElement('div'); root.id = 'auth'; root.setAttribute('role', 'dialog');
  document.body.appendChild(root);
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* - */ } }, del(k) { try { localStorage.removeItem(k); } catch (e) { /* - */ } } };
  let screen = null;
  const $ = q => root.querySelector(q);
  const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');

  function frame(page, body) {
    const nav = [['home', 'koti', 'h_home'], ['help', 'ohjeet', 'h_help'], ['safe', 'turva', 'h_safe'], ['comm', 'yhteiso', 'h_comm']]
      .map(([p, i, k]) => `<button type="button" data-page="${p}"${p === page ? ' aria-current="page"' : ''}>${ic(i)}<span>${tx(k)}</span></button>`).join('');
    return `<header class="top"><button type="button" class="logo" data-page="home">${ic('koti')}<span>PIXELTOWN</span></button><nav aria-label="${tx('h_nav')}">${nav}</nav></header>
      <main>${body}</main><footer><b>PIXELTOWN</b><span>${tx('h_copy')}</span><button type="button" data-page="comm">${tx('h_rules')}</button></footer>`;
  }
  const hero = `<div class="hero"><h1>${tx('h_title')}</h1><p>${tx('h_lead')}</p></div>`;
  function show(name, note) {
    if (name === 'home') name = 'login';
    screen = name; root.hidden = false; const t = ISO.t;
    root.setAttribute('aria-label', name === 'register' ? t('a_dlg_register') : name === 'login' ? t('a_dlg_login') : 'Pixeltown');
    const page = name === 'login' || name === 'register' ? 'home' : name;
    let body;
    if (name === 'login') body = hero + `<div class="cards">
        <form class="card" novalidate><div class="shot" data-slot="kirjaudu"></div><div class="in">
          <h2>${ic('ovi')}${t('a_login_title')}</h2>
          <label for="a-email">${t('a_email')}</label><input id="a-email" name="email" type="email" autocomplete="email" maxlength="120" required>
          <label for="a-pass">${t('a_pass')}</label><input id="a-pass" name="pass" type="password" autocomplete="current-password" required>
          <label class="row"><input name="remember" type="checkbox" checked> ${t('a_remember')}</label>
          <button class="btn main" type="submit">${t('a_login_btn')}</button><div class="msg" role="alert"></div>
          <p class="alt switch">${t('a_no_account')} <button type="button" data-to="register">${t('a_to_register')}</button></p></div></form>
        <section class="card"><div class="shot" data-slot="uusi"></div><div class="in">
          <h2>${ic('uusi')}${tx('h_new_title')}</h2><p class="txt">${tx('h_new_text')}</p>
          <p class="switch"><button type="button" class="btn green" data-to="register">${tx('h_new_btn')}</button></p></div></section></div>`;
    else if (name === 'register') body = hero + `<div class="cards">
        <form class="card" novalidate><div class="in">
          <h2>${ic('uusi')}${t('a_register_title')}</h2>
          <label for="a-name">${t('a_name')}</label><input id="a-name" name="name" type="text" autocomplete="username" maxlength="16" required>
          <label for="a-email">${t('a_email')}</label><input id="a-email" name="email" type="email" autocomplete="email" maxlength="120" required>
          <label for="a-pass">${t('a_pass')}</label><input id="a-pass" name="pass" type="password" autocomplete="new-password" required>
          <label for="a-pass2">${t('a_pass2')}</label><input id="a-pass2" name="pass2" type="password" autocomplete="new-password" required>
          <button class="btn green main" type="submit">${t('a_register_btn')}</button><div class="msg" role="alert"></div>
          <p class="alt switch">${t('a_have_account')} <button type="button" data-to="login">${t('a_to_login')}</button></p></div></form>
        <section class="card"><div class="shot" data-slot="hahmo"></div><div class="in"><h2>${tx('h_next_title')}</h2><p class="txt">${tx('h_next_text')}</p></div></section></div>`;
    else { const [h, items] = tx(name); const icon = { help: 'ohjeet', safe: 'turva', comm: 'yhteiso' }[name];
      body = `<section class="card info" style="max-width:720px;margin:0 auto"><div class="in"><h2>${ic(icon)}${esc(h)}</h2><ul>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
        <button type="button" class="back" data-page="home">${tx('h_back')}</button></div></section>`; }
    root.innerHTML = frame(page, body);
    $('.top').appendChild(ISO.langPicker());
    for (const b of root.querySelectorAll('[data-page]')) b.addEventListener('click', () => { show(b.dataset.page); root.scrollTop = 0; });
    for (const b of root.querySelectorAll('[data-to]')) b.addEventListener('click', () => { show(b.dataset.to); const f = $('input'); if (f && matchMedia('(pointer:fine)').matches) f.focus(); });
    const form = $('form'); if (form) form.addEventListener('submit', e => { e.preventDefault(); submit(); });
    if (note) setMsg(note.key ? ISO.t(note.key) : note.text, note.ok, note.key);
  }
  // kielen vaihto kesken: sama sivu uudelleen, kentät ja viesti säilyvät (viesti käännetään, jos se on tunnettu)
  let lastMsg = null;
  ISO.onLang(() => {
    if (root.hidden || !['login', 'register', 'help', 'safe', 'comm'].includes(screen)) return;
    const vals = {}; for (const i of root.querySelectorAll('input')) vals[i.name] = i.type === 'checkbox' ? i.checked : i.value;
    const focus = document.activeElement && document.activeElement.name;
    show(screen); for (const i of root.querySelectorAll('input')) if (i.name in vals) { if (i.type === 'checkbox') i.checked = vals[i.name]; else i.value = vals[i.name]; }
    if (lastMsg) setMsg(lastMsg.key ? ISO.t(lastMsg.key) : lastMsg.text, lastMsg.ok);
    if (focus) { const f = root.querySelector(`[name=${focus}]`); if (f) f.focus(); }
  });
  function setMsg(t, ok, key) { lastMsg = t ? { text: t, ok, key } : null; const m = $('.msg'); if (m) { m.textContent = t || ''; m.classList.toggle('ok', !!ok); } }
  const val = n => { const i = $(`[name=${n}]`); return i ? i.value : ''; };
  const NAME_RE = /^[A-Za-z0-9_ -]{3,16}$/, MAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  async function submit() {
    const fail = (why, field) => { setMsg(MSG[why] || why, false, MSG[why] ? why : null); if (field) $(`[name=${field}]`).focus(); };
    const email = val('email').trim().toLowerCase(), pass = val('pass');
    if (screen === 'register' && !NAME_RE.test(val('name').trim())) return fail('bad_name', 'name');
    if (!MAIL_RE.test(email)) return fail('bad_email', 'email');
    if (screen === 'register') {
      if (pass.length < 6) return fail('short_pass', 'pass');
      if (pass !== val('pass2')) return fail('mismatch', 'pass2');
    } else if (!pass) return fail('wrong_login', 'pass');
    const btn = $('button.main'); btn.disabled = true; { const k = screen === 'login' ? 'a_logging_in' : 'a_creating'; setMsg(ISO.t(k), true, k); }
    try {
      const r = screen === 'login' ? await ISO.net.login(email, pass) : await ISO.net.register(val('name').trim(), email, pass);
      const remember = screen === 'register' || $('[name=remember]').checked;
      const fresh = screen === 'register'; enter(r, remember); if (fresh) createCharacter();
    } catch (e) { btn.disabled = false; netFail(screen === 'login' ? 'Kirjautuminen' : 'Rekisteröityminen', e.message); fail(e.message); }
  }
  // sisään huoneeseen: tilin nimi hahmolle; tunnus talteen, jos Muista minut
  // Tunnukset: jokainen välilehti muistaa OMAN tilinsä (sessionStorage + muisti), joten kaksi eri tiliä saman selaimen
  // välilehdissä eivät sekoitu katkoksen jälkeen tai sivua päivittäessä. "Muista minut" (localStorage) on vain uusia välilehtiä varten.
  const TAB = 'snowstorm.tabToken';
  const tab = { get() { try { return sessionStorage.getItem(TAB); } catch (e) { return null; } }, set(v) { try { sessionStorage.setItem(TAB, v); } catch (e) { /* - */ } }, del() { try { sessionStorage.removeItem(TAB); } catch (e) { /* - */ } } };
  let memToken = null;
  // remember: true = tallenna uusia välilehtiä varten, false = älä muista (poista vain oma), undefined = älä koske
  function enter(r, remember) {
    if (r.token) { memToken = r.token; tab.set(r.token); }
    if (remember === true && r.token) store.set(TOKEN, r.token);
    else if (remember === false && store.get(TOKEN) === memToken) store.del(TOKEN);
    const R = ISO.app && ISO.app.renderer, a = R && R.actors[0]; if (a) a.name = r.user.name;
    ISO.auth.user = r.user; root.hidden = true; root.innerHTML = '';
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    if (R) { R.dirty = true; ISO.app.draw(); }
    if (ISO.auth.onEnter) ISO.auth.onEnter(r.user);
  }
  // hiljainen paluu katkoksen jälkeen: aina tämän välilehden oma tili; ei kirjautumissivua; virhe heitetään kutsujalle
  async function reconnect() { const t = memToken || tab.get() || store.get(TOKEN); if (!t) throw new Error('session_expired'); enter(await ISO.net.resume(t)); }
  // uuden tilin jälkeen: vaatekaappi auki "Luo hahmosi" -otsikolla, kun huone on ladattu (enintään 15 s odotus)
  function createCharacter() { if (/[?&]luo=0(&|$)/.test(location.search)) return; let n = 0;   // luo=0: testit, joissa vaatekaappi ei saa peittää peliä
    const go = () => { if (ISO.wardrobe && ISO.app && ISO.app.renderer && ISO.app.renderer.actors[0] && (!ISO.online || ISO.online.active || n > 50)) ISO.wardrobe.open(null, { create: true }); else if (n++ < 60) setTimeout(go, 250); }; setTimeout(go, 300); }
  function logout() {
    const mine = memToken || tab.get(); memToken = null; tab.del(); if (mine && store.get(TOKEN) === mine) store.del(TOKEN);
    ISO.net.logout(); ISO.auth.user = null; show('login', { key: 'a_logged_out', ok: true });
  }
  // alussa: tämän välilehden tili (päivitys) tai muistettu tili (uusi välilehti) -> automaattinen kirjautuminen, muuten kirjautumissivu
  // yhteyden takia epäonnistunut kirjautuminen bugilokiin (lähtee, kun pelaaja pääsee sisään); käyttäjän omat virheet eivät
  function netFail(what, why) { if (!ISO.bugs || !['timeout', 'no_connection', 'origin'].includes(why) || navigator.onLine === false) return; ISO.bugs.report('net', `${what} epäonnistui: ${why === 'timeout' ? 'palvelin ei vastannut' : why === 'origin' ? 'palvelin hylkäsi osoitteen' : 'ei yhteyttä palvelimeen'}`, why); }
  async function start() {
    const t = memToken || tab.get() || store.get(TOKEN);
    if (!t) { show('login'); return; }
    screen = 'resume'; root.hidden = false; root.innerHTML = frame('home', '<div class="card wait"><h2 style="justify-content:center">' + ISO.t('a_logging_in') + '</h2></div>'); $('.top').appendChild(ISO.langPicker());
    try { enter(await ISO.net.resume(t)); }
    catch (e) {
      netFail('Automaattinen kirjautuminen', e.message);
      if (e.message === 'session_expired') { if (tab.get() === t) tab.del(); if (store.get(TOKEN) === t) store.del(TOKEN); if (memToken === t) memToken = null; }
      show('login', MSG[e.message] ? { key: e.message } : { text: e.message });
    }
  }

  ISO.auth = { show, logout, start, reconnect, el: root, user: null, get screen() { return screen; }, get MSG() { return Object.fromEntries(MSG_KEYS.map(k => [k, ISO.t(k)])); } };
  start();
})(window.ISO = window.ISO || {});
