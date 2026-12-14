/* Vaatekaappi: oman hahmon ulkonäkö.
 * - Välilehdet: Paidat & takit, Housut, Kengät, Hiukset, Päähineet, Asusteet; ihonväri, kumoa/tee uudelleen ja satunnainen asu ylhäällä.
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
    wd_t_body: 'Hahmo', wd_t_hair: 'Hiukset', wd_t_top: 'Paidat ja takit', wd_t_bottom: 'Housut', wd_t_shoes: 'Kengät',
    wd_ready: 'Valmiit asut', wd_own: 'Oma hahmo', wd_tone: 'Ihonväri', wd_tone_only: 'Ihonväri koskee omaa hahmoa.', wd_none: 'Ei mitään',
    wd_coming: 'Tänne tulevat {what}, kun vaatekuvat lisätään peliin.', wd_rot_l: 'Käännä vasemmalle', wd_rot_r: 'Käännä oikealle',
    wd_no_walk: 'Omalla hahmolla on kävelyanimaatio; puheanimaatio tulee myöhemmin.', skin_pd: 'Oma hahmo', wd_s_hair: 'Hiukset', wd_s_head: 'Päähineet ja lasit',
    wd_t_hat: 'Päähineet', wd_t_acc: 'Asusteet', wd_ts_top: 'Paidat & takit', wd_ts_bottom: 'Housut', wd_ts_shoes: 'Kengät', wd_ts_hair: 'Hiukset', wd_ts_hat: 'Päähineet', wd_ts_acc: 'Asusteet', wd_tm_top: 'Paidat', wd_tm_bottom: 'Housut', wd_tm_shoes: 'Kengät', wd_tm_hair: 'Hiukset', wd_tm_hat: 'Hatut', wd_tm_acc: 'Lasit',
    wd_sub: 'Muokkaa hahmosi tyyli ja tallenna asu.', wd_search: 'Hae vaatteita…', wd_found: 'Hakutulokset', wd_nothing_found: 'Hakuasi vastaavia vaatteita ei löytynyt.',
    wd_undo: 'Kumoa', wd_redo: 'Tee uudelleen', wd_random: 'Satunnainen asu' });
  Object.assign(ISO.T.en, { wd_title: 'Wardrobe', wd_create: 'Create your character', wd_open: 'Wardrobe', wd_save: 'Save changes', wd_saved: 'Look saved', wd_close: 'Close wardrobe',
    wd_t_body: 'Character', wd_t_hair: 'Hair', wd_t_top: 'Shirts and jackets', wd_t_bottom: 'Trousers', wd_t_shoes: 'Shoes',
    wd_ready: 'Ready outfits', wd_own: 'Own character', wd_tone: 'Skin tone', wd_tone_only: 'Skin tone applies to your own character.', wd_none: 'Nothing',
    wd_coming: '{what} will appear here once the clothing images are added.', wd_rot_l: 'Turn left', wd_rot_r: 'Turn right',
    wd_no_walk: 'Your own character walks; a talking animation will come later.', skin_pd: 'Own character', wd_s_hair: 'Hair', wd_s_head: 'Hats and glasses',
    wd_t_hat: 'Hats', wd_t_acc: 'Accessories', wd_ts_top: 'Tops', wd_ts_bottom: 'Trousers', wd_ts_shoes: 'Shoes', wd_ts_hair: 'Hair', wd_ts_hat: 'Hats', wd_ts_acc: 'Accessories', wd_tm_top: 'Tops', wd_tm_bottom: 'Pants', wd_tm_shoes: 'Shoes', wd_tm_hair: 'Hair', wd_tm_hat: 'Hats', wd_tm_acc: 'Extras',
    wd_sub: 'Style your character and save the outfit.', wd_search: 'Search clothes…', wd_found: 'Search results', wd_nothing_found: 'No clothes match your search.',
    wd_undo: 'Undo', wd_redo: 'Redo', wd_random: 'Random outfit' });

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
  // pelissä on vain oma hahmo (valmiit asut poistettu 12/2026); muut ulkonäöt, myös vanhat valmiit asut, näytetään perushahmona ilman vaatteita
  ISO.DEFAULT_LOOK = 'pd:' + ISO.PD.defaultTone;
  ISO.isLook = look => !!parse(look);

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
    for (const slot of ORDER) { const it = l[slot] && itemOf(l[slot]); if (!it) continue; const im = await load(it.base + frameFile(st, dir, f)); if (im) g.drawImage(cleanLayer(im), 0, 0); }
    outline(g, c.width, c.height);
    return c.toDataURL();
  }
  /* Vaatekuvien siistiminen selaimessa (alkuperäiset tiedostot ennallaan):
   * - irralliset pikkupikselit pois: kerroksen erilliset 1–8 pikselin palat (esim. ääriviivan palat käden päällä)
   * - yhtenäinen ääriviiva: hahmon ulkoreunan vaaleat pikselit (vaate ilman ääriviivaa jollain reunalla) pohjahahmon
   *   ääriviivan väriin, jolloin jokainen reuna on samanlainen; tummat reunat (pohjan oma ääriviiva, mustat vaatteet) ennallaan */
  const OUTLINE = [6, 2, 2], STRAY_MAX = 8;
  const cleaned = new WeakMap();
  function cleanLayer(im) {
    if (cleaned.has(im)) return cleaned.get(im);
    const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, w, h), p = d.data, lab = new Int32Array(w * h), sizes = [0];
    for (let i = 0; i < w * h; i++) {
      if (!p[i * 4 + 3] || lab[i]) continue; const id = sizes.length, st = [i]; lab[i] = id; let n = 0;
      while (st.length) { const j = st.pop(), x = j % w, y = (j - x) / w; n++;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const k = Y * w + X; if (p[k * 4 + 3] && !lab[k]) { lab[k] = id; st.push(k); } } }
      sizes.push(n);
    }
    if (sizes.length > 2) { for (let i = 0; i < w * h; i++) if (lab[i] && sizes[lab[i]] <= STRAY_MAX) p[i * 4 + 3] = 0; g.putImageData(d, 0, 0); }
    cleaned.set(im, c); return c;
  }
  function outline(g, w, h) {
    const d = g.getImageData(0, 0, w, h), p = d.data, A = i => p[i * 4 + 3], todo = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!A(i)) continue;
      if (x && x < w - 1 && y && y < h - 1 && A(i - 1) && A(i + 1) && A(i - w) && A(i + w)) continue;
      if (p[i * 4] * .3 + p[i * 4 + 1] * .59 + p[i * 4 + 2] * .11 > 60) todo.push(i); }
    for (const i of todo) { p[i * 4] = OUTLINE[0]; p[i * 4 + 1] = OUTLINE[1]; p[i * 4 + 2] = OUTLINE[2]; p[i * 4 + 3] = 255; }
    if (todo.length) g.putImageData(d, 0, 0);
  }
  ISO.wardrobe_clean = { cleanLayer, outline };
  // varmistaa, että ulkonäölle on skin-merkintä (valmis asu tai yhdistetty oma hahmo); palauttaa käytettävän tunnuksen
  ISO.lookSkin = look => {
    const l = parse(look) || parse(ISO.DEFAULT_LOOK);
    const id = format(l);
    if (!ISO.SKINS[id]) { const b = ISO.SKINS[ISO.PD.base]; ISO.SKINS[id] = { ...b, id, name: 'Oma hahmo', look: l, compose: (st, dir, f) => compose(l, st, dir, f) };
      setTimeout(() => ISO.preloadSkin(id), 0); }   // kaikki suunnat ja kävelykuvat valmiiksi heti, ei vasta kävellessä
    return id;
  };
  const prevName = ISO.skinName; ISO.skinName = id => (/^pd:/.test(id) ? ISO.t('skin_pd') : prevName(id));

  // ---- ikkuna ----
  /* Ulkoasu toimitetuista spriteistä: assets/ui/wardrobe/vk_osat.png (otsikko-, välilehti- ja nappiosat) ja vk_osat2.png
   * (paneelit, napit ja ruudut ilman tekstiä). Tiedostot ovat sellaisinaan; osat poimitaan selaimessa omiksi kuvikseen
   * (kuten kaupan ikonit), kehykset venyvät 9-paloina (border-image), joten kulmat pysyvät ehjinä. Ikonien oma tausta
   * (välilehden väri) poistetaan piirrettäessä, jotta sama ikoni käy valitulle ja valitsemattomalle välilehdelle. */
  const SHEET = { A: 'assets/ui/wardrobe/vk_osat.png', B: 'assets/ui/wardrobe/vk_osat2.png' };
  const PART = {
    i_top: ['A', 101, 177, 61, 45, 1], i_bottom: ['A', 325, 175, 51, 49, 1], i_shoes: ['A', 528, 181, 62, 38, 1], i_hair: ['A', 738, 173, 59, 53, 1],
    i_hat: ['A', 946, 173, 57, 51, 1], i_acc: ['A', 1141, 182, 83, 37, 1], i_save: ['A', 1188, 319, 40, 39, 1], i_search: ['A', 1166, 595, 34, 34, 1],
    badge: ['A', 1328, 660, 59, 62, 1], logo: ['A', 13, 889, 101, 113], x: ['A', 1416, 47, 105, 98], undo: ['A', 1137, 483, 119, 84], redo: ['A', 1263, 483, 118, 84],
    dice: ['A', 1390, 483, 115, 84],
    panel: ['B', 25, 46, 348, 315], banner: ['B', 395, 122, 477, 164], stage: ['B', 894, 23, 269, 347], cabinet: ['B', 1202, 6, 305, 380],
    btn: ['B', 31, 417, 310, 123], btnOn: ['B', 368, 415, 307, 125], save: ['B', 701, 417, 409, 123], field: ['B', 690, 629, 518, 106],
    tile: ['B', 82, 572, 232, 224], tileOn: ['B', 389, 571, 241, 225], rotL: ['B', 123, 818, 201, 190], rotR: ['B', 486, 818, 199, 190]
  };
  const partUrl = {};
  const partsReady = new Promise(done => {
    const sheets = {}; let n = 0;
    for (const [k, src] of Object.entries(SHEET)) { const im = new Image(); im.onload = im.onerror = () => { sheets[k] = im.naturalWidth ? im : null; if (++n === 2) cut(); }; im.src = (ISO.ASSET_BASE || '') + src; }
    function cut() {
      for (const [name, [s, x, y, w, h, key]] of Object.entries(PART)) {
        const im = sheets[s]; if (!im) continue;
        const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, x, y, w, h, 0, 0, w, h);
        if (key) unback(g, w, h);
        partUrl[name] = c.toDataURL('image/png');
      }
      for (const [name, u] of Object.entries(partUrl)) box.style.setProperty('--vk-' + name, `url("${u}")`);
      for (const im of box.querySelectorAll('img[data-p]')) if (partUrl[im.dataset.p]) im.src = partUrl[im.dataset.p];
      done();
    }
  });
  // ikonin tausta pois: reunoilta täyttö, joka poistaa reunan värin kaltaiset pikselit (ikonin ääriviiva on tummempi ja jää)
  function unback(g, w, h) {
    const d = g.getImageData(0, 0, w, h), p = d.data, seen = new Uint8Array(w * h), st = [];
    const ref = i => [p[i * 4], p[i * 4 + 1], p[i * 4 + 2]];
    const near = (i, c) => Math.abs(p[i * 4] - c[0]) + Math.abs(p[i * 4 + 1] - c[1]) + Math.abs(p[i * 4 + 2] - c[2]) < 70;
    for (let x = 0; x < w; x++) st.push([x, 0], [x, h - 1]); for (let y = 0; y < h; y++) st.push([0, y], [w - 1, y]);
    while (st.length) { const [x, y] = st.pop(), i = y * w + x; if (x < 0 || y < 0 || x >= w || y >= h || seen[i]) continue; seen[i] = 1;
      const c = ref(i); p[i * 4 + 3] = 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy, j = Y * w + X; if (X >= 0 && Y >= 0 && X < w && Y < h && !seen[j] && near(j, c)) st.push([X, Y]); } }
    g.putImageData(d, 0, 0);
  }
  const nine = (v, s, wpx) => `border:${wpx}px solid transparent;border-image:var(--vk-${v}) ${s} fill / ${wpx}px stretch;background:none`;
  const css = `#wardrobe{position:fixed;inset:0;z-index:35;display:flex;align-items:center;justify-content:center;background:rgba(3,8,18,.6);font:14px 'Ubuntu',system-ui,sans-serif;color:#eef4ff}
    #wardrobe[hidden]{display:none!important}
    #wardrobe *{box-sizing:border-box}
    #wardrobe .ww{width:min(860px,calc(100% - 12px));max-height:calc(100% - 16px - env(safe-area-inset-bottom));display:flex;flex-direction:column;${nine('panel', 44, 16)};background-color:#0c1a33;border-radius:18px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.6)}
    #wardrobe button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
    #wardrobe header{position:relative;display:flex;align-items:center;gap:10px;min-height:72px;padding:6px 6px 6px 8px;${nine('panel', 44, 10)};overflow:hidden;flex:none}
    #wardrobe header .scene{position:absolute;right:58px;top:4px;bottom:4px;height:calc(100% - 8px);width:auto;pointer-events:none;border-radius:8px;opacity:.95}
    #wardrobe header .logo{width:52px;height:auto;flex:none;position:relative}
    #wardrobe header .tt{position:relative;display:flex;flex-direction:column;flex:1;min-width:0}
    #wardrobe header small{font-size:11px;font-weight:700;letter-spacing:.32em;color:#cfe3ff}
    #wardrobe header h3{margin:0;font-size:28px;line-height:1.05;font-weight:700;color:#fff;text-shadow:0 2px 0 #08142a}
    #wardrobe .x{position:relative;flex:none;width:50px;height:48px;padding:0;border:0;background:none}
    #wardrobe .x img,#wardrobe .ib img{width:100%;height:100%;display:block}
    #wardrobe .body{overflow-y:auto;padding:12px 10px 12px;min-height:0}
    #wardrobe .tabs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;margin-bottom:12px}
    #wardrobe .tabs button{${nine('btn', 34, 9)};min-height:62px;padding:2px 2px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-weight:700;font-size:13px;line-height:1.1;text-align:center}
    #wardrobe .tabs button.on{border-image-source:var(--vk-btnOn)}
    #wardrobe .tabs img{height:24px;width:auto}
    #wardrobe .tabs .sm{display:none}
    #wardrobe .top{display:grid;grid-template-columns:minmax(150px,230px) 1fr;gap:12px;margin-bottom:12px}
    #wardrobe .stage{position:relative;aspect-ratio:269/347;background:var(--vk-stage) center/100% 100% no-repeat;border-radius:14px;overflow:hidden}
    #wardrobe .stage canvas{position:absolute;left:50%;transform:translateX(-50%);image-rendering:pixelated}
    #wardrobe .stage .rot{position:absolute;left:6%;right:6%;bottom:3%;display:flex;justify-content:space-between}
    #wardrobe .rot button{width:44px;height:42px;padding:0;border:0;background:var(--vk-rotL) center/100% 100% no-repeat}
    #wardrobe .rot .rr{background-image:var(--vk-rotR)}
    #wardrobe .info{position:relative;${nine('panel', 44, 12)};padding:10px 12px;display:flex;flex-direction:column;gap:8px;min-width:0;overflow:hidden}
    #wardrobe .info .cab{position:absolute;right:8px;bottom:8px;height:calc(100% - 16px);max-height:220px;width:auto;pointer-events:none}
    #wardrobe .info h4{margin:0;font-size:26px;line-height:1.1;color:#fff}
    #wardrobe .info p{margin:0;color:#a9c4e8;font-size:14px;max-width:62%}
    #wardrobe .acts{display:flex;gap:8px}
    #wardrobe .ib{width:58px;height:42px;padding:0;border:0;background:none}
    #wardrobe .ib:disabled{opacity:.4;cursor:default}
    #wardrobe .tones{display:flex;flex-wrap:wrap;gap:6px;max-width:62%}
    #wardrobe .tone{width:28px;height:28px;padding:0;border-radius:7px;border:2px solid #0a1428;box-shadow:inset 0 -3px 0 rgba(0,0,0,.18)}
    #wardrobe .tone.on{outline:3px solid #33e1f0;outline-offset:1px}
    #wardrobe .save{${nine('save', 36, 10)};display:flex;align-items:center;justify-content:center;gap:10px;height:54px;max-width:62%;font-weight:700;font-size:17px;color:#fff;text-shadow:0 1px 0 #06555c}
    #wardrobe .save img{height:24px;width:auto}
    #wardrobe .save:disabled{filter:saturate(.35) brightness(.8);cursor:default}
    #wardrobe .bar{display:flex;align-items:center;gap:10px;${nine('panel', 44, 10)};padding:6px 10px;margin-bottom:10px}
    #wardrobe .bar .ti{height:24px;width:auto}
    #wardrobe .bar h5{margin:0;flex:1;font-size:20px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    #wardrobe .find{display:flex;align-items:center;gap:8px;width:min(46%,300px);height:42px;${nine('field', 30, 9)};padding:0 8px}
    #wardrobe .find img{height:18px;width:auto}
    #wardrobe .find input{flex:1;min-width:0;border:0;background:none;color:#eef4ff;font:15px 'Ubuntu',system-ui,sans-serif;outline:none}
    #wardrobe .find input::placeholder{color:#8ea8cc}
    #wardrobe .lbl{color:#a9c4e8;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;margin:12px 2px 6px}
    #wardrobe .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px}
    #wardrobe .it{position:relative;${nine('tile', 40, 10)};aspect-ratio:1/.9;padding:4px 4px 6px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;overflow:visible}
    #wardrobe .it.on{border-image-source:var(--vk-tileOn)}
    #wardrobe .it .th{flex:1;display:flex;align-items:center;justify-content:center;min-height:0}
    #wardrobe .it img.t{image-rendering:pixelated;pointer-events:none;max-height:100%}
    #wardrobe .it span{font-size:13px;font-weight:700;line-height:1.15;text-align:center;color:#e6efff;pointer-events:none}
    #wardrobe .it .ok{position:absolute;right:-6px;top:-7px;width:30px;height:auto;display:none;pointer-events:none}
    #wardrobe .it.on .ok{display:block}
    #wardrobe .it.none .th::before{content:'';width:42px;height:42px;border:5px solid #7e93b5;border-radius:50%;box-sizing:border-box;background:linear-gradient(135deg,transparent 45%,#7e93b5 45%,#7e93b5 57%,transparent 57%)}
    #wardrobe .note{color:#a9c4e8;font-size:13px;margin:10px 2px 0;line-height:1.4}
    @media (max-width:640px){#wardrobe .ww{width:100%;max-height:100%;border-radius:0}
      #wardrobe header{min-height:58px}#wardrobe header h3{font-size:22px}#wardrobe header .logo{width:40px}#wardrobe header .scene{display:none}
      #wardrobe .tabs{gap:4px}#wardrobe .tabs button{min-height:50px;font-size:10px;border-width:7px}#wardrobe .tabs .lg{display:none}#wardrobe .tabs .sm{display:inline}#wardrobe .tabs img{height:20px}
      #wardrobe .top{grid-template-columns:42% 1fr;gap:8px}#wardrobe .info{padding:6px 8px}#wardrobe .info h4{font-size:19px}#wardrobe .info p{font-size:12px;max-width:none}
      #wardrobe .info .cab{display:none}#wardrobe .tones,#wardrobe .save{max-width:none}#wardrobe .tone{width:24px;height:24px}
      #wardrobe .save{height:46px;font-size:13px;gap:6px}#wardrobe .save img{height:18px}#wardrobe .find{width:58%}#wardrobe .ib{width:48px;height:35px}#wardrobe .rot button{width:36px;height:34px}
      #wardrobe .bar h5{font-size:16px}#wardrobe .grid{grid-template-columns:repeat(3,1fr);gap:6px}#wardrobe .it span{font-size:11px}}`;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
  const box = Object.assign(document.createElement('div'), { id: 'wardrobe', hidden: true });
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
  box.innerHTML = `<div class="ww"><header><img class="scene" data-p="banner" alt=""><img class="logo" data-p="logo" alt=""><div class="tt"><small>PIXELTOWN</small><h3></h3></div>
      <button type="button" class="x"><img data-p="x" alt=""></button></header>
    <div class="body"><div class="tabs" role="tablist"></div>
      <div class="top"><div class="stage"><canvas width="1" height="1"></canvas><div class="rot"><button type="button" class="rl"></button><button type="button" class="rr"></button></div></div>
        <div class="info"><img class="cab" data-p="cabinet" alt=""><h4 class="who"></h4><p class="sub"></p>
          <div class="acts"><button type="button" class="ib undo"><img data-p="undo" alt=""></button><button type="button" class="ib redo"><img data-p="redo" alt=""></button><button type="button" class="ib dice"><img data-p="dice" alt=""></button></div>
          <div class="tones"></div>
          <button type="button" class="save"><img data-p="i_save" alt=""><b></b></button></div></div>
      <div class="bar"><img class="ti" alt=""><h5></h5><label class="find"><img data-p="i_search" alt=""><input type="search" maxlength="30" autocomplete="off"></label></div>
      <div class="left"></div></div></div>`;
  document.body.appendChild(box);
  const $ = q => box.querySelector(q);
  let tab = 'top', look = null, saved = null, dir = 2, actor = null, creating = false, query = '', hist = [], hpos = 0;
  const TABS = ['top', 'bottom', 'shoes', 'hair', 'hat', 'acc'];
  const TAB_SLOT = { top: 'top', bottom: 'bottom', shoes: 'shoes', hair: 'hair', hat: null, acc: 'head' };   // päähineitä ei vielä ole; lasit ovat head-paikalla
  for (const t of TABS) { const b = document.createElement('button'); b.type = 'button'; b.dataset.t = t; b.setAttribute('role', 'tab'); b.innerHTML = `<img data-p="i_${t}" alt=""><span class="lg"></span><span class="sm"></span>`; b.onclick = () => { tab = t; query = ''; $('.find input').value = ''; draw(); }; $('.tabs').appendChild(b); }
  $('.find input').addEventListener('input', e => { query = e.target.value.trim().toLowerCase(); drawList(); });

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
      if (!im) return null; const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(cleanLayer(im), 0, 0); outline(g, c.width, c.height);
      const d = g.getImageData(0, 0, c.width, c.height).data; let t = c.height, b = 0, l = c.width, r = 0;
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3]) { t = Math.min(t, y); b = Math.max(b, y); l = Math.min(l, x); r = Math.max(r, x); }
      if (r < l) return null; const o = document.createElement('canvas'); o.width = r - l + 1; o.height = b - t + 1; o.getContext('2d').drawImage(c, l, t, o.width, o.height, 0, 0, o.width, o.height); return o.toDataURL();
    }));
  }
  // pikkukuva täysinä näytön pikseleinä: 1 kuvapikseli = kokonainen määrä näytön pikseleitä (ei sumentavaa pienennystä);
  // isompi kerroin, jos ruutuun mahtuu (vaatekerros on pieni)
  function px(img, url, maxCss) { if (!img || !url) return; img.onload = () => { const dpr = window.devicePixelRatio || 1, w = img.naturalWidth, h = img.naturalHeight;
      let n = Math.max(1, Math.floor(dpr)); while ((n + 1) / dpr * Math.max(w, h) <= (maxCss || 56) && n < 8) n++;
      img.style.width = w * n / dpr + 'px'; img.style.height = h * n / dpr + 'px'; img.style.maxHeight = 'none'; }; img.src = url; }
  const curLook = () => (look && look.ready) || (look && format(look.pd));
  const itemName = i => (i.name && (i.name[ISO.LANG] || i.name.fi)) || i.id;
  const tile = (cls, data, label, img) => `<button type="button" class="it ${cls}"${data}><div class="th">${img ? '<img class="t" alt="">' : ''}</div><span>${esc(label)}</span><img class="ok" data-p="badge" alt=""${partUrl.badge ? ` src="${partUrl.badge}"` : ''}></button>`;
  function draw() {
    for (const b of $('.tabs').children) { const on = b.dataset.t === tab, name = ISO.t('wd_t_' + b.dataset.t); b.classList.toggle('on', on); b.setAttribute('aria-selected', on); b.title = name; b.querySelector('.lg').textContent = ISO.t('wd_ts_' + b.dataset.t); b.querySelector('.sm').textContent = ISO.t('wd_tm_' + b.dataset.t); }
    $('.bar .ti').src = partUrl['i_' + tab] || ''; $('.bar h5').textContent = query ? ISO.t('wd_found') : ISO.t((innerWidth <= 640 ? 'wd_tm_' : 'wd_t_') + tab);
    $('.tones').innerHTML = ISO.PD.tones.map((c, i) => `<button type="button" class="tone${!look.ready && look.pd.tone === i ? ' on' : ''}" data-i="${i}" style="background:rgb(${c})" aria-label="${esc(ISO.t('wd_tone'))} ${i + 1}"></button>`).join('');
    for (const b of box.querySelectorAll('.tone')) b.onclick = () => set(l => { l.pd.tone = +b.dataset.i; l.ready = null; });
    $('.who').textContent = look.ready ? ISO.skinName(look.ready) : ISO.t('wd_own');
    $('.save').disabled = curLook() === saved; $('.undo').disabled = hpos <= 0; $('.redo').disabled = hpos >= hist.length - 1;
    drawList(); preview();
  }
  function drawList() {
    const L = $('.left'); let h = '';
    const slot = TAB_SLOT[tab];
    if (query) {
      const items = ISO.PD.items.filter(i => itemName(i).toLowerCase().includes(query));
      h = items.length ? `<div class="grid">${items.map(i => tile('cl' + (!look.ready && look.pd[i.slot] === i.id ? ' on' : ''), ` data-slot="${i.slot}" data-id="${i.id}"`, itemName(i), 1)).join('')}</div>` : `<div class="note">${esc(ISO.t('wd_nothing_found'))}</div>`;
    } else if (!slot) h = `<div class="note">${esc(ISO.t('wd_coming', { what: ISO.t('wd_t_' + tab).toLowerCase() }))}</div>`;
    else {
      const items = ISO.PD.items.filter(i => i.slot === slot);
      h = `<div class="grid">${tile('none' + (!look.ready && !look.pd[slot] ? ' on' : ''), ` data-slot="${slot}" data-id=""`, ISO.t('wd_none'))}` +
        items.map(i => tile('cl' + (!look.ready && look.pd[slot] === i.id ? ' on' : ''), ` data-slot="${slot}" data-id="${i.id}"`, itemName(i), 1)).join('') + '</div>';
    }
    L.innerHTML = h;
    const max = innerWidth <= 640 ? 44 : 76;
    for (const b of L.querySelectorAll('.it.none,.it.cl')) { const s = b.dataset.slot;
      if (b.classList.contains('cl')) itemThumb(itemOf(b.dataset.id)).then(u => px(b.querySelector('img.t'), u, max));
      b.onclick = () => set(l => { l.pd[s] = b.dataset.id || null; l.ready = null; }); }
  }
  // muutos ulkonäköön: kumoa/tee uudelleen -historiaan
  function set(fn) {
    const next = { ready: look.ready, pd: { ...look.pd } }; fn(next);
    const key = o => o.ready || format(o.pd); if (key(next) === key(look)) return;
    look = next; hist = hist.slice(0, hpos + 1); hist.push({ ready: look.ready, pd: { ...look.pd } }); hpos = hist.length - 1; draw();
  }
  function go(d) { const n = hpos + d; if (n < 0 || n >= hist.length) return; hpos = n; look = { ready: hist[n].ready, pd: { ...hist[n].pd } }; draw(); }
  function random() {
    const pick = (slot, p) => { const a = ISO.PD.items.filter(i => i.slot === slot); return a.length && Math.random() < p ? a[Math.floor(Math.random() * a.length)].id : null; };
    set(l => { l.ready = null; l.pd = { tone: Math.floor(Math.random() * ISO.PD.tones.length), hair: pick('hair', .9), head: pick('head', .3), top: pick('top', 1), bottom: pick('bottom', 1), shoes: pick('shoes', 1) }; });
  }
  let pv = 0;
  function preview() {
    const id = ISO.lookSkin(curLook()), my = ++pv, cv = $('.stage canvas');
    const run = () => { if (my !== pv) return; const f = ISO.skinFrame(id, 'idle', dir); if (!f) return setTimeout(run, 100);
      const st = $('.stage'), H = st.clientHeight || 300, dpr = window.devicePixelRatio || 1;
      cv.width = f.w; cv.height = f.h; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, f.w, f.h); g.drawImage(f.img, 0, 0);
      // koko kokonaisina näytön pikseleinä: hahmo noin puolet näyttämön korkeudesta; jalat jalustan keskelle (82 % korkeudesta)
      const n = Math.max(1, Math.round(H * 0.55 / 74 * dpr)), k = n / dpr;
      cv.style.width = f.w * k + 'px'; cv.style.height = f.h * k + 'px'; cv.style.top = Math.round(H * 0.82 - f.ay * k) + 'px'; };
    run();
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  function texts() { $('h3').textContent = ISO.t(creating ? 'wd_create' : 'wd_title'); $('.x').setAttribute('aria-label', ISO.t('wd_close')); $('.save b').textContent = ISO.t('wd_save');
    $('.sub').textContent = ISO.t('wd_sub'); $('.find input').placeholder = ISO.t('wd_search'); $('.find input').setAttribute('aria-label', ISO.t('wd_search'));
    $('.rl').setAttribute('aria-label', ISO.t('wd_rot_l')); $('.rr').setAttribute('aria-label', ISO.t('wd_rot_r'));
    $('.undo').setAttribute('aria-label', ISO.t('wd_undo')); $('.redo').setAttribute('aria-label', ISO.t('wd_redo')); $('.dice').setAttribute('aria-label', ISO.t('wd_random'));
    for (const b of box.querySelectorAll('.ib')) b.title = b.getAttribute('aria-label'); }
  function open(a, opt) {
    creating = !!(opt && opt.create);
    actor = a || ISO.app.renderer.actors[0]; if (!actor) return;
    saved = actor.skin; const pd = parse(actor.skin) || parse(ISO.DEFAULT_LOOK);   // vanha valmis asu -> perushahmo ilman vaatteita
    look = { ready: null, pd: { hair: null, head: null, top: null, bottom: null, shoes: null, ...pd } };
    hist = [{ ready: look.ready, pd: { ...look.pd } }]; hpos = 0; query = ''; $('.find input').value = '';
    tab = 'top'; dir = 2; texts(); box.hidden = false; draw(); partsReady.then(() => { if (!box.hidden) draw(); });
  }
  function close() { box.hidden = true; }
  $('.x').onclick = close;
  box.addEventListener('click', e => { if (e.target === box) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) close(); });
  addEventListener('resize', () => { if (!box.hidden) preview(); });
  $('.rl').onclick = () => { dir = (dir + 7) % 8; preview(); };
  $('.rr').onclick = () => { dir = (dir + 1) % 8; preview(); };
  $('.undo').onclick = () => go(-1); $('.redo').onclick = () => go(1); $('.dice').onclick = random;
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
