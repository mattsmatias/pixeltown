/* Vaatekaappi: oman hahmon ulkonäkö.
 * - Välilehdet: Hahmo (valmiit asut + oma hahmo ja ihonväri), Hiukset ja päähineet, Paidat ja takit, Housut ja hameet, Kengät.
 * - Oma hahmo = pohjahahmo (assets/skins/pohja, PixelLab-vienti sellaisenaan) + valitut vaatekerrokset. Kerrokset yhdistetään
 *   selaimessa; kuvatiedostoja ei muuteta. Ihonväri vaihdetaan piirtäessä (vain ihon sävyt, ääriviivat ja alusvaatteet ennallaan).
 * - Ulkonäkö on merkkijono: valmis asu ('neulepaita' …) tai 'pd:<ihonväri>[.<paikka>=<vaate>…]' (esim. 'pd:2.top=huppari').
 *   Palvelin tarkistaa saman muodon ja vaatelistan (emu src/rooms/pixel.ts).
 * - Vaatteet lisätään listaan ISO.PD.items, kun niiden kuvat (erilliset kerrokset samalle pohjahahmolle, 8 suuntaa) ovat pelissä:
 *   { id, slot: 'hair'|'head'|'top'|'bottom'|'shoes', name: { fi, en }, base: 'assets/paperdoll/<slot>/<id>/' } -> idle_<0–7>.png, walk_<0–7>_<0–5>.png (128 × 128).
 *   Tuonti: tools/tuo_vaatteet.py (PixelLabin paperdoll-vienti sellaisenaan). */
(function (ISO) {
  'use strict';
  const SLOTS = ['hair', 'head', 'top', 'bottom', 'shoes'];
  const ORDER = ['bottom', 'shoes', 'top', 'hair', 'head'];   // piirtojärjestys pohjan päälle (PixelLabin paperdoll.json: slots)
  ISO.PD = {
    base: 'pohja',
    // ihonvärit vaaleasta tummaan; 2 = pohjahahmon oma sävy
    tones: [[252, 214, 180], [246, 194, 152], [237, 164, 115], [222, 146, 98], [196, 124, 80], [160, 98, 62], [122, 72, 46], [92, 56, 38]],
    defaultTone: 2,
    items: [   // PixelLab Idle_5.zip (layers/paperdoll.json) sellaisinaan: assets/paperdoll/<paikka>/<id>/idle_0–7.png, walk_<suunta>_0–5.png (128 × 128)
      { id: 'sotkuinen_tukka', slot: 'hair', name: { fi: 'Sotkuinen tukka', en: 'Messy hair' }, base: 'assets/paperdoll/hair/sotkuinen_tukka/' },
      { id: 'vaalea_tukka', slot: 'hair', name: { fi: 'Vaalea tukka', en: 'Blonde hair' }, base: 'assets/paperdoll/hair/vaalea_tukka/' },
      { id: 'valkoiset_aurinkolasit', slot: 'head', name: { fi: 'Valkoiset aurinkolasit', en: 'White sunglasses' }, base: 'assets/paperdoll/head/valkoiset_aurinkolasit/' },
      { id: 'valkoinen_toppatakki', slot: 'top', name: { fi: 'Valkoinen toppatakki', en: 'White puffer jacket' }, base: 'assets/paperdoll/top/valkoinen_toppatakki/' },
      { id: 'valkoinen_tpaita', slot: 'top', name: { fi: 'Valkoinen T-paita', en: 'White T-shirt' }, base: 'assets/paperdoll/top/valkoinen_tpaita/' },
      { id: 'sininen_urheilupaita', slot: 'top', name: { fi: 'Sininen urheilupaita', en: 'Blue sports shirt' }, base: 'assets/paperdoll/top/sininen_urheilupaita/' },
      { id: 'liekki_tpaita', slot: 'top', name: { fi: 'Liekki-T-paita', en: 'Flame T-shirt' }, base: 'assets/paperdoll/top/liekki_tpaita/' },
      { id: 'liekkicollege', slot: 'top', name: { fi: 'Liekkicollege', en: 'Flame sweatshirt' }, base: 'assets/paperdoll/top/liekkicollege/' },
      { id: 'raidallinen_neule', slot: 'top', name: { fi: 'Raidallinen neule', en: 'Striped sweater' }, base: 'assets/paperdoll/top/raidallinen_neule/' },
      { id: 'musta_kuviopaita', slot: 'top', name: { fi: 'Musta kuviopaita', en: 'Black print shirt' }, base: 'assets/paperdoll/top/musta_kuviopaita/' },
      { id: 'musta_pitka_paita', slot: 'top', name: { fi: 'Musta pitkä paita', en: 'Long black shirt' }, base: 'assets/paperdoll/top/musta_pitka_paita/' },
      { id: 'punainen_collegetakki', slot: 'top', name: { fi: 'Punainen collegetakki', en: 'Red varsity jacket' }, base: 'assets/paperdoll/top/punainen_collegetakki/' },
      { id: 'valkoiset_cargohousut', slot: 'bottom', name: { fi: 'Valkoiset cargohousut', en: 'White cargo pants' }, base: 'assets/paperdoll/bottom/valkoiset_cargohousut/' },
      { id: 'valkoiset_tennarit', slot: 'shoes', name: { fi: 'Valkoiset tennarit', en: 'White sneakers' }, base: 'assets/paperdoll/shoes/valkoiset_tennarit/' }
    ]
  };
  Object.assign(ISO.T.fi, { wd_title: 'Vaatekaappi', wd_create: 'Luo hahmosi', wd_open: 'Vaatekaappi', wd_save: 'Tallenna muutokset', wd_saved: 'Ulkonäkö tallennettu', wd_close: 'Sulje vaatekaappi',
    wd_t_body: 'Hahmo', wd_t_hair: 'Hiukset ja päähineet', wd_t_top: 'Paidat ja takit', wd_t_bottom: 'Housut ja hameet', wd_t_shoes: 'Kengät',
    wd_ready: 'Valmiit asut', wd_own: 'Oma hahmo', wd_tone: 'Ihonväri', wd_tone_only: 'Ihonväri koskee omaa hahmoa.', wd_none: 'Ei mitään',
    wd_coming: 'Tänne tulevat {what}, kun vaatekuvat lisätään peliin.', wd_rot_l: 'Käännä vasemmalle', wd_rot_r: 'Käännä oikealle',
    wd_no_walk: 'Omalla hahmolla on kävelyanimaatio; puheanimaatio tulee myöhemmin.', skin_pd: 'Oma hahmo', wd_s_hair: 'Hiukset', wd_s_head: 'Päähineet ja lasit' });
  Object.assign(ISO.T.en, { wd_title: 'Wardrobe', wd_create: 'Create your character', wd_open: 'Wardrobe', wd_save: 'Save changes', wd_saved: 'Look saved', wd_close: 'Close wardrobe',
    wd_t_body: 'Character', wd_t_hair: 'Hair and hats', wd_t_top: 'Shirts and jackets', wd_t_bottom: 'Trousers and skirts', wd_t_shoes: 'Shoes',
    wd_ready: 'Ready outfits', wd_own: 'Own character', wd_tone: 'Skin tone', wd_tone_only: 'Skin tone applies to your own character.', wd_none: 'Nothing',
    wd_coming: '{what} will appear here once the clothing images are added.', wd_rot_l: 'Turn left', wd_rot_r: 'Turn right',
    wd_no_walk: 'Your own character walks; a talking animation will come later.', skin_pd: 'Own character', wd_s_hair: 'Hair', wd_s_head: 'Hats and glasses' });

  // ---- ulkonäkö-merkkijono ----
  const itemOf = id => ISO.PD.items.find(i => i.id === id);
  function parse(look) {
    const m = /^pd:([0-9])((?:\.[a-z]+=[a-z0-9_]{1,24})*)$/.exec(String(look || '')); if (!m) return null;
    const tone = +m[1]; if (tone >= ISO.PD.tones.length) return null;
    const out = { tone, hair: null, head: null, top: null, bottom: null, shoes: null };
    for (const part of m[2].split('.').slice(1)) { const [slot, id] = part.split('='); const it = itemOf(id); if (!SLOTS.includes(slot) || !it || it.slot !== slot || out[slot]) return null; out[slot] = id; }
    return out;
  }
  const format = l => 'pd:' + l.tone + SLOTS.filter(k => l[k]).map(k => '.' + k + '=' + l[k]).join('');
  ISO.isLook = look => !!(ISO.SKINS[look] && (ISO.SKIN_LIST || []).includes(look)) || !!parse(look);

  // ---- kuvat: pohja ihonvärillä + vaatekerrokset ----
  const loaded = {};
  const load = src => loaded[src] || (loaded[src] = new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => { delete loaded[src]; res(null); }; im.src = (ISO.ASSET_BASE || '') + src; }));
  const baseCache = {};
  const frameFile = (st, dir, f) => st === 'walk' ? `walk_${dir}_${f}.png` : `idle_${dir}.png`;
  function toneImg(st, dir, f, tone) {
    const key = st + '/' + dir + '/' + f + '/' + tone; if (baseCache[key]) return baseCache[key];
    return (baseCache[key] = load(ISO.SKINS[ISO.PD.base].base + frameFile(st, dir, f)).then(im => {
      if (!im) return null;
      const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
      if (tone === ISO.PD.defaultTone) return c;
      const ref = ISO.PD.tones[ISO.PD.defaultTone], to = ISO.PD.tones[tone], d = g.getImageData(0, 0, c.width, c.height), p = d.data;
      for (let i = 0; i < p.length; i += 4) {
        if (!p[i + 3]) continue; const r = p[i], gg = p[i + 1], b = p[i + 2];
        if (r < 45 || r - b < 30 || r < gg) continue;                       // ääriviivat, silmät, alusvaatteet (valkoinen/harmaa) ennallaan
        for (let ch = 0; ch < 3; ch++) p[i + ch] = Math.max(0, Math.min(255, Math.round([r, gg, b][ch] * to[ch] / ref[ch])));
      }
      g.putImageData(d, 0, 0); return c;
    }));
  }
  async function compose(l, st, dir, f) {
    st = st === 'walk' ? 'walk' : 'idle';
    const base = await toneImg(st, dir, f, l.tone); if (!base) return null;
    const c = document.createElement('canvas'); c.width = base.width; c.height = base.height; const g = c.getContext('2d'); g.drawImage(base, 0, 0);
    for (const slot of ORDER) { const it = l[slot] && itemOf(l[slot]); if (!it) continue; const im = await load(it.base + frameFile(st, dir, f)); if (im) g.drawImage(im, 0, 0); }
    return c.toDataURL();
  }
  // varmistaa, että ulkonäölle on skin-merkintä (valmis asu tai yhdistetty oma hahmo); palauttaa käytettävän tunnuksen
  ISO.lookSkin = look => {
    if (ISO.SKINS[look] && (ISO.SKIN_LIST || []).includes(look)) return look;
    const l = parse(look); if (!l) return (ISO.SKIN_LIST || ['neulepaita'])[0];
    const id = format(l);
    if (!ISO.SKINS[id]) { const b = ISO.SKINS[ISO.PD.base]; ISO.SKINS[id] = { ...b, id, name: 'Oma hahmo', look: l, compose: (st, dir, f) => compose(l, st, dir, f) };
      setTimeout(() => ISO.preloadSkin(id), 0); }   // kaikki suunnat ja kävelykuvat valmiiksi heti, ei vasta kävellessä
    return id;
  };
  const prevName = ISO.skinName; ISO.skinName = id => (/^pd:/.test(id) ? ISO.t('skin_pd') : prevName(id));

  // ---- ikkuna ----
  const css = `#wardrobe{position:fixed;inset:0;z-index:35;display:flex;align-items:center;justify-content:center;background:rgba(5,10,18,.55);font:14px 'Ubuntu',system-ui,sans-serif;color:#eef2f8}
    #wardrobe[hidden]{display:none!important}
    #wardrobe .ww{width:min(560px,calc(100% - 12px));max-height:calc(100% - 16px - env(safe-area-inset-bottom));display:flex;flex-direction:column;box-sizing:border-box;border-radius:12px;background:#141a28;border:1px solid #4a5f86;box-shadow:0 8px 30px rgba(0,0,0,.55);overflow:hidden}
    #wardrobe header{display:flex;align-items:center;gap:8px;padding:8px 8px 8px 14px;background:linear-gradient(#2c6fa8,#245c8c)}
    #wardrobe header h3{flex:1;margin:0;font-size:17px}
    #wardrobe header .x{width:32px;height:32px;padding:0;font-size:18px}
    #wardrobe .tabs{display:flex;gap:6px;padding:10px 12px 0}
    #wardrobe .tabs button{flex:none;width:46px;height:40px;padding:0;display:flex;align-items:center;justify-content:center}
    #wardrobe .tabs button svg{width:24px;height:24px}
    #wardrobe .tabs button.on{background:linear-gradient(#3a6ea6,#2c5a8c);border-color:#7fb4e2}
    #wardrobe .main{display:flex;gap:12px;padding:10px 12px 12px;min-height:0;flex:1}
    #wardrobe .left{flex:1;min-width:0;overflow-y:auto;max-height:min(56vh,420px)}
    #wardrobe .tabname{font-weight:700;margin:0 0 8px}
    #wardrobe .lbl{color:#a9b6ca;font-size:12px;text-transform:uppercase;letter-spacing:.06em;margin:10px 0 6px}.wardrobe-first{margin-top:0}
    #wardrobe .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(62px,1fr));gap:6px}
    #wardrobe .it{position:relative;height:64px;padding:0;border-radius:8px;border:1px solid #2f3a52;background:#1b2232;cursor:pointer;display:flex;align-items:flex-end;justify-content:center;overflow:hidden}
    #wardrobe .it img{margin:auto 0;image-rendering:pixelated;image-rendering:crisp-edges;pointer-events:none}   /* koko asetetaan täysinä näytön pikseleinä (ei pienennystä) */
    #wardrobe .it.cl{min-height:74px;height:auto;flex-direction:column;align-items:center;justify-content:flex-start;padding:4px 2px 2px}
    #wardrobe .it.cl span{position:static;margin-top:2px}
    #wardrobe .it.ready,#wardrobe .it.own{height:auto;min-height:96px;padding:4px 0 16px}
    #wardrobe .it span{position:absolute;left:2px;right:2px;bottom:2px;font-size:10px;line-height:1.1;text-align:center;color:#dfe5ee;text-shadow:0 1px 0 #000;pointer-events:none}
    #wardrobe .it.on{border-color:#7fe0ff;box-shadow:0 0 0 2px #36aed2 inset;background:#203252}
    #wardrobe .it.none{align-items:center;color:#a9b6ca;font-size:12px}
    #wardrobe .tones{display:flex;flex-wrap:wrap;gap:5px}
    #wardrobe .tone{width:28px;height:28px;padding:0;border-radius:6px;border:2px solid #1a2130;cursor:pointer}
    #wardrobe .tone.on{border-color:#fff;box-shadow:0 0 0 2px #36aed2}
    #wardrobe .tone:disabled{opacity:.35;cursor:default}
    #wardrobe .note{color:#a9b6ca;font-size:12px;margin-top:8px;line-height:1.35}
    #wardrobe .right{flex:none;width:160px;display:flex;flex-direction:column;align-items:center;gap:8px}
    #wardrobe .stage{position:relative;width:160px;height:190px;border-radius:10px;background:radial-gradient(ellipse at 50% 85%,#2b3d63 0,#1b2438 60%,#151b2b 100%);border:1px solid #2f3a52;display:flex;align-items:flex-end;justify-content:center;overflow:hidden}
    #wardrobe .stage canvas{image-rendering:pixelated;margin-bottom:12px}
    #wardrobe .rot{display:flex;gap:6px}#wardrobe .rot button{width:44px;height:34px;padding:0;font-size:18px}
    #wardrobe .save{width:100%;height:40px;background:linear-gradient(#36a05e,#2a8049);border-color:#6fbf8a}
    #wardrobe .save:disabled{opacity:.5;cursor:default}
    #wardrobe .who{font-weight:700;font-size:13px;text-align:center}
    @media (max-width:520px){#wardrobe .main{flex-direction:column-reverse;gap:8px}#wardrobe .right{width:100%;flex-direction:row;flex-wrap:wrap;justify-content:center}
      #wardrobe .stage{width:120px;height:140px}#wardrobe .right .side{display:flex;flex-direction:column;gap:6px;flex:1;min-width:140px}#wardrobe .left{max-height:38vh}
      #wardrobe .tabs{gap:4px;padding:8px 8px 0}#wardrobe .tabs button{flex:1;width:auto}}`;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
  const ICON = {
    body: '<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><path fill="#ffd9b0" d="M9 2h6v1h1v6h-1v1H9V9H8V3h1z"/><path fill="#fff" d="M7 11h10v1h1v7h-2v3h-3v-4h-2v4H8v-3H6v-7h1z"/></svg>',
    hair: '<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><path fill="#f0b84a" d="M7 3h10v1h2v2h1v6h-2V8h-1V6H7v2H6v4H4V6h1V4h2z"/><path fill="#ffd9b0" d="M7 8h10v7h-1v2H8v-2H7z"/><path fill="#2a1a10" d="M9 11h2v2H9zM13 11h2v2h-2z"/></svg>',
    top: '<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><path fill="#e25b5b" d="M8 3h2v1h4V3h2v1h3v1h2v5h-3v11H6V10H3V5h2V4h3z"/><path fill="#ffb0b0" d="M10 4h4v2h-4z"/></svg>',
    bottom: '<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><path fill="#4a8fe0" d="M6 3h12v6l1 12h-6l-1-9-1 9H5L6 9z"/><path fill="#2a5fa8" d="M6 3h12v2H6z"/></svg>',
    shoes: '<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><path fill="#f2f2f2" d="M2 11h7v2h3v2h2v4H2z"/><path fill="#f2f2f2" d="M13 8h6v2h2v2h2v4H13z"/><path fill="#d14b4b" d="M2 17h12v2H2zM13 14h10v2H13z"/></svg>'
  };
  const box = Object.assign(document.createElement('div'), { id: 'wardrobe', hidden: true });
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
  box.innerHTML = `<div class="ww"><header><h3></h3><button type="button" class="pbtn x">✕</button></header><div class="tabs" role="tablist"></div>
    <div class="main"><div class="left"></div><div class="right"><div class="stage"><canvas width="1" height="1"></canvas></div>
    <div class="side"><div class="who"></div><div class="rot"><button type="button" class="pbtn rl">↶</button><button type="button" class="pbtn rr">↷</button></div><button type="button" class="pbtn save"></button></div></div></div></div>`;
  document.body.appendChild(box);
  const $ = q => box.querySelector(q);
  let tab = 'body', look = null, saved = null, dir = 2, actor = null, creating = false;
  const TABS = ['body', 'hair', 'top', 'bottom', 'shoes'];
  for (const t of TABS) { const b = document.createElement('button'); b.type = 'button'; b.className = 'pbtn'; b.dataset.t = t; b.setAttribute('role', 'tab'); b.innerHTML = ICON[t]; b.onclick = () => { tab = t; draw(); }; $('.tabs').appendChild(b); }

  // valmiiden asujen pikkukuvat: alkuperäiset pikselit (suunta 3, seisova), tyhjä läpinäkyvä reuna jätetään näyttämättä
  const thumbCache = {};
  function thumb(skinId) {
    if (thumbCache[skinId]) return thumbCache[skinId];
    return (thumbCache[skinId] = new Promise(res => {
      const go = () => { const f = ISO.skinFrame(skinId, 'idle', 3); if (!f) return setTimeout(go, 120); const c = document.createElement('canvas'); c.width = f.w; c.height = f.h; c.getContext('2d').drawImage(f.img, 0, 0);
        const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let t = c.height, b = 0, l = c.width, r = 0;
        for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3]) { t = Math.min(t, y); b = Math.max(b, y); l = Math.min(l, x); r = Math.max(r, x); }
        const o = document.createElement('canvas'); o.width = r - l + 1; o.height = b - t + 1; o.getContext('2d').drawImage(c, l, t, o.width, o.height, 0, 0, o.width, o.height); res(o.toDataURL()); };
      go();
    }));
  }
  // vaatteen pikkukuva: alkuperäisen kerroskuvan pikselit sellaisinaan, tyhjä läpinäkyvä reuna jätetään näyttämättä
  const itemThumbs = {};
  function itemThumb(it) {
    if (!it) return Promise.resolve(null);
    return itemThumbs[it.id] || (itemThumbs[it.id] = load(it.base + 'idle_3.png').then(im => {
      if (!im) return null; const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data; let t = c.height, b = 0, l = c.width, r = 0;
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3]) { t = Math.min(t, y); b = Math.max(b, y); l = Math.min(l, x); r = Math.max(r, x); }
      if (r < l) return null; const o = document.createElement('canvas'); o.width = r - l + 1; o.height = b - t + 1; o.getContext('2d').drawImage(c, l, t, o.width, o.height, 0, 0, o.width, o.height); return o.toDataURL();
    }));
  }
  // pikkukuva täysinä näytön pikseleinä: 1 kuvapikseli = kokonainen määrä näytön pikseleitä (ei sumentavaa pienennystä)
  function px(img, url) { if (!img || !url) return; img.onload = () => { const dpr = window.devicePixelRatio || 1, k = Math.max(1, Math.floor(dpr)) / dpr; img.style.width = img.naturalWidth * k + 'px'; img.style.height = img.naturalHeight * k + 'px'; }; img.src = url; }
  const curLook = () => (look && look.ready) || (look && format(look.pd));
  function draw() {
    for (const b of $('.tabs').children) { const on = b.dataset.t === tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); b.setAttribute('aria-label', ISO.t('wd_t_' + b.dataset.t)); b.title = ISO.t('wd_t_' + b.dataset.t); }
    const L = $('.left'); let h = `<div class="tabname">${esc(ISO.t('wd_t_' + tab))}</div>`;
    if (tab === 'body') {
      h += `<div class="lbl" style="margin-top:0">${esc(ISO.t('wd_ready'))}</div><div class="grid">` +
        (ISO.SKIN_LIST || []).map(id => `<button type="button" class="it ready${look.ready === id ? ' on' : ''}" data-id="${id}"><img alt=""><span>${esc(ISO.skinName(id))}</span></button>`).join('') +
        `<button type="button" class="it own${look.ready ? '' : ' on'}"><img alt=""><span>${esc(ISO.t('wd_own'))}</span></button></div>` +
        `<div class="lbl">${esc(ISO.t('wd_tone'))}</div><div class="tones">` +
        ISO.PD.tones.map((c, i) => `<button type="button" class="tone${!look.ready && look.pd.tone === i ? ' on' : ''}" data-i="${i}" style="background:rgb(${c})" aria-label="${esc(ISO.t('wd_tone'))} ${i + 1}"${look.ready ? ' disabled' : ''}></button>`).join('') + '</div>' +
        `<div class="note">${esc(look.ready ? ISO.t('wd_tone_only') : ISO.t('wd_no_walk'))}</div>`;
    } else {
      const slots = tab === 'hair' ? ['hair', 'head'] : [tab];
      for (const slot of slots) {
        const items = ISO.PD.items.filter(i => i.slot === slot);
        if (slots.length > 1) h += `<div class="lbl"${slot === slots[0] ? ' style="margin-top:0"' : ''}>${esc(ISO.t('wd_s_' + slot))}</div>`;
        h += `<div class="grid"><button type="button" class="it none${!look.ready && !look.pd[slot] ? ' on' : ''}" data-slot="${slot}" data-id="">${esc(ISO.t('wd_none'))}</button>` +
          items.map(i => `<button type="button" class="it cl${!look.ready && look.pd[slot] === i.id ? ' on' : ''}" data-slot="${slot}" data-id="${i.id}"><img alt=""><span>${esc((i.name && (i.name[ISO.LANG] || i.name.fi)) || i.id)}</span></button>`).join('') + '</div>' +
          (items.length ? '' : `<div class="note">${esc(ISO.t('wd_coming', { what: ISO.t(slots.length > 1 ? 'wd_s_' + slot : 'wd_t_' + tab).toLowerCase() }))}</div>`);
      }
    }
    L.innerHTML = h;
    for (const b of L.querySelectorAll('.it.ready')) { thumb(b.dataset.id).then(u => px(b.querySelector('img'), u)); b.onclick = () => { look.ready = b.dataset.id; changed(); }; }
    const own = L.querySelector('.it.own'); if (own) { thumb(ISO.lookSkin(format(look.pd))).then(u => px(own.querySelector('img'), u)); own.onclick = () => { look.ready = null; changed(); }; }
    for (const b of L.querySelectorAll('.tone')) b.onclick = () => { look.pd.tone = +b.dataset.i; look.ready = null; changed(); };
    // vaatteen pikkukuva: vain vaate itse (alkuperäinen kerroskuva suunnassa 3)
    for (const b of L.querySelectorAll('.it.none,.it.cl')) { const slot = b.dataset.slot;
      if (b.classList.contains('cl')) { const it = itemOf(b.dataset.id); itemThumb(it).then(u => px(b.querySelector('img'), u)); }
      b.onclick = () => { look.pd[slot] = b.dataset.id || null; look.ready = null; changed(); }; }
    for (const b of L.querySelectorAll('button')) if (!b.classList.contains('pbtn')) b.addEventListener('pointerdown', () => {});
    preview();
    $('.who').textContent = look.ready ? ISO.skinName(look.ready) : ISO.t('wd_own');
    $('.save').disabled = curLook() === saved;
  }
  function changed() { draw(); }
  let pv = 0;
  function preview() {
    const id = ISO.lookSkin(curLook()), my = ++pv, cv = $('.stage canvas');
    const go = () => { if (my !== pv) return; const f = ISO.skinFrame(id, 'idle', dir); if (!f) return setTimeout(go, 100);
      const small = innerWidth <= 520, k = small ? 1.4 : 2, dpr = window.devicePixelRatio || 1;
      cv.width = f.w; cv.height = f.h; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, f.w, f.h); g.drawImage(f.img, 0, 0);
      // jalat samalle korkeudelle (kiinnityspiste), koko kokonaisina näytön pikseleinä
      const kk = Math.max(1, Math.round(k * dpr)) / dpr; cv.style.width = f.w * kk + 'px'; cv.style.height = f.h * kk + 'px'; cv.style.marginBottom = (12 - (f.h - f.ay) * kk) + 'px'; };
    go();
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  function texts() { $('h3').textContent = ISO.t(creating ? 'wd_create' : 'wd_title'); $('.x').setAttribute('aria-label', ISO.t('wd_close')); $('.save').textContent = ISO.t('wd_save');
    $('.rl').setAttribute('aria-label', ISO.t('wd_rot_l')); $('.rr').setAttribute('aria-label', ISO.t('wd_rot_r')); }
  function open(a, opt) {
    creating = !!(opt && opt.create);
    actor = a || ISO.app.renderer.actors[0]; if (!actor) return;
    saved = actor.skin; const pd = parse(actor.skin);
    look = { ready: pd ? null : actor.skin, pd: pd ? { ...pd } : { tone: ISO.PD.defaultTone, hair: null, head: null, top: null, bottom: null, shoes: null } };
    if (creating) tab = 'body';
    tab = 'body'; dir = 2; texts(); box.hidden = false; draw();
    for (const b of box.querySelectorAll('.pbtn')) if (!b.dataset.pr && ISO.pressable) { b.dataset.pr = 1; ISO.pressable(b); }
  }
  function close() { box.hidden = true; }
  $('.x').onclick = close;
  box.addEventListener('click', e => { if (e.target === box) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) close(); });
  $('.rl').onclick = () => { dir = (dir + 7) % 8; preview(); };
  $('.rr').onclick = () => { dir = (dir + 1) % 8; preview(); };
  $('.save').onclick = () => {
    const l = curLook(); if (!l || l === saved || !actor) return;
    const id = ISO.lookSkin(l); actor.skin = id; saved = id;
    ISO.preloadSkin(id).then(() => { ISO.app.renderer.dirty = true; ISO.app.draw(); });
    if (ISO.online && ISO.online.active) ISO.online.skin(l);
    ISO.app.renderer.dirty = true; ISO.app.draw(); if (ISO.profile) ISO.profile.refresh();
    if (ISO.online && ISO.online.toast) ISO.online.toast(ISO.t('wd_saved'));
    draw();
  };
  ISO.onLang(() => { if (!box.hidden) { texts(); draw(); } });
  ISO.wardrobe = { open, close, el: box, parse, format, get look() { return look; } };
})(window.ISO = window.ISO || {});
