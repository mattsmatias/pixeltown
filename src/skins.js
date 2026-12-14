/* Skinit: kokonaiset hahmot (ei vaatekerroksia, ks. docs/HAHMOT.md).
 * Jokaisella skinillä on yksilöllinen id, nimi, harvinaisuus, 8 suuntaa (ISO.DIRS 0–7), tilat (idle, walk ...),
 * hankintatapa ja omistajuus (myöhemmin). Kuvat ladataan tiedostoina:
 *   assets/skins/<id>/<tila>_<suunta>.png            (tilassa yksi kuva)
 *   assets/skins/<id>/<tila>_<suunta>_<kuva>.png     (animaatio, frames[tila] kuvaa)
 * Kiinnityspiste on skinikohtainen piste kuvan koordinaateissa (kenkien keskikohta seisovassa asennossa): se asetetaan
 * lattiaruudun keskipisteeseen kokonaislukuina. Läpinäkyvät reunat eivät vaikuta sijaintiin.
 * offset[tila][suunta] = [dx, dy]: jos animaation kuvat on viety kankaalle eri kohtaan kuin seisova asento, siirtymä
 * kohdistaa ne (pää ja vartalo pysyvät paikallaan tilan vaihtuessa). Kuvien pikseleitä ei muuteta. */
(function (ISO) {
  'use strict';
  ISO.SKINS = {
    neulepaita: {
      id: 'neulepaita', name: 'Neulepaita', rarity: 'testi', acquisition: null, owner: null,
      size: { w: 96, h: 96 },                 // PixelLab-vienti 96×96
      anchor: { x: 49, y: 77 },               // kenkien keskikohta (8 suunnan keskiarvo 48,5 / 77,0) -> ruudun keskelle
      states: ['idle', 'walk', 'talk', 'smile', 'laugh', 'puhe'],
      frames: { idle: 1, walk: 6, talk: 1, smile: 1, laugh: 1, puhe: 9 },
      // puheanimaatio (PixelLab, 9 kuvaa) suunnissa, joiden seisova kuva on alkuperäinen; muissa vanha suu auki / kiinni
      dirs: { puhe: [0, 2, 3, 6, 7] },   // smile = hymy :), laugh = nauru :D  // kävely 6 kuvaa per suunta; talk = suu auki (vuorottelee idlen kanssa)
      // PixelLabin kävelykuvat ovat kankaalla eri kohdassa kuin seisova asento (kohdistettu pään ja hartioiden mukaan)
      canvas: { walk: { 1: 112, 2: 112, 3: 112, 4: 112, 5: 112 }, puhe: {"2": 104, "3": 100} },   // suunnat 1–5 on viety isommalla kankaalla
    offset: { walk: { 0: [0, 0], 1: [8, 8], 2: [8, 8], 3: [8, 8], 4: [7, 8], 5: [7, 8], 6: [-1, 0], 7: [0, 0] }, puhe: {"0": [0, 0], "2": [4, 4], "3": [2, 2], "6": [0, 0], "7": [0, 0]} },
      base: 'assets/skins/neulepaita/'
    },
    talvitakki: {
      id: 'talvitakki', name: 'Talvitakki', rarity: 'perus', acquisition: null, owner: null,
      size: { w: 96, h: 96 }, anchor: { x: 48, y: 77 },   // PixelLab-vienti sellaisenaan (tools/tuo_skini.py, tuonti.json)
      states: ['idle', 'walk', 'puhe'], frames: {idle: 1, walk: 6, puhe: 9},
      canvas: {walk: {0: 112, 1: 112, 2: 112, 3: 112, 4: 112, 5: 112, 6: 112}, puhe: {0: 100, 1: 104, 2: 104, 3: 104, 4: 104, 5: 104, 6: 100}},
      offset: {walk: {0: [8, 8], 1: [8, 8], 2: [8, 8], 3: [8, 8], 4: [7, 8], 5: [7, 8], 6: [7, 8], 7: [0, 0]}, puhe: {0: [2, 2], 1: [4, 4], 2: [4, 4], 3: [4, 4], 4: [4, 4], 5: [4, 4], 6: [2, 2], 7: [0, 0]}},
      base: 'assets/skins/talvitakki/'
    },
    nahkatakki: {
      id: 'nahkatakki', name: 'Nahkatakki', rarity: 'perus', acquisition: null, owner: null,
      size: { w: 96, h: 96 }, anchor: { x: 49, y: 75 },   // PixelLab-vienti sellaisenaan (tools/tuo_skini.py, tuonti.json)
      states: ['idle', 'walk', 'puhe'], frames: {idle: 1, walk: 6, puhe: 9},
      canvas: {walk: {2: 112, 3: 112, 4: 112}, puhe: {2: 100, 3: 100, 4: 100}},
      offset: {walk: {0: [0, 0], 1: [0, 0], 2: [8, 8], 3: [8, 8], 4: [6, 9], 5: [0, 0], 6: [0, 0], 7: [0, 0]}, puhe: {0: [0, 0], 1: [0, 0], 2: [2, 2], 3: [2, 2], 4: [2, 2], 5: [0, 0], 6: [0, 0], 7: [0, 0]}},
      base: 'assets/skins/nahkatakki/'
    }
  };
  // vaatekaapin pohjahahmo (PixelLab-vienti sellaisenaan, seisova + kävely); käytetään vaatekaapin kautta (src/wardrobe.js)
  ISO.SKINS.pohja = { id: 'pohja', name: 'Pohja', rarity: 'perus', acquisition: null, owner: null,
    size: { w: 128, h: 128 }, anchor: { x: 65, y: 96 }, states: ['idle', 'walk'], frames: { idle: 1, walk: 6 }, base: 'assets/paperdoll/base/' };   // PixelLab paperdoll (Idle_5), 128 × 128
  // valittavissa olevat asut (järjestys valitsimessa); palvelin tarkistaa saman listan
  ISO.SKIN_LIST = ['neulepaita', 'talvitakki', 'nahkatakki'];
  // Kävelynopeus on sama ruudulla joka suuntaan: suora askel (+x, +y, −x, −y) kestää 0,5 s (2 ruutua sekunnissa),
  // sivuttainen askel (näytöllä vaakaan, 64 px) noin 0,89 s ja pystysuora (32 px) noin 0,45 s.
  // Kävelyanimaatio 12 kuvaa/s, joten 6 kuvan sykli vastaa aina samaa matkaa ruudulla (jalat eivät liu'u).
  ISO.WALK = { secondsPerTile: 0.5, fps: 12 };
  ISO.WALK.pxPerSecond = Math.hypot(ISO.TILE_WIDTH / 2, ISO.TILE_HEIGHT / 2) / ISO.WALK.secondsPerTile;   // ≈ 71,6 px/s
  // askeleen kesto ruutuina (ei näytön pikseleinä): sama nopeus kaikissa huoneissa, myös kuvahuoneissa, joissa ruutu on isompi
  ISO.stepSeconds = (dx, dy) => Math.hypot((dx - dy) * 32, (dx + dy) * 16) / ISO.WALK.pxPerSecond;
  const imgs = {};
  let onLoad = null;
  ISO.onSkinLoad = fn => { onLoad = fn; };
  ISO.skinHas = (skinId, state, dir) => { const s = ISO.SKINS[skinId]; return !!(s && s.states.includes(state) && (!s.dirs || !s.dirs[state] || s.dirs[state].includes(dir))); };
  ISO.skinFrames = (skinId, state) => { const s = ISO.SKINS[skinId]; return (s && s.frames && s.frames[state]) || 1; };
  // Kuva skinin tilalle, suunnalle ja animaatiokuvalle; null kunnes ladattu (piirto päivittyy latauksen jälkeen)
  ISO.skinFrame = function (skinId, state, dir, frame) {
    const s = ISO.SKINS[skinId]; if (!s) return null;
    if (!s.states.includes(state)) state = 'idle';       // tila puuttuu skinistä (esim. ei kävelyä) -> seisova asento
    if (s.dirs && s.dirs[state] && !s.dirs[state].includes(dir)) state = 'idle';   // tila puuttuu tästä suunnasta
    const n = ISO.skinFrames(skinId, state), f = n > 1 ? (((frame | 0) % n) + n) % n : 0;
    const key = skinId + '/' + state + '/' + dir + (n > 1 ? '/' + f : '');
    let im = imgs[key];
    if (!im) {
      im = imgs[key] = new Image();
      im.onload = () => onLoad && onLoad(key);
      im.onerror = () => { im.failed = true; console.warn('skin-kuvaa ei löydy', key); };
      if (s.compose) s.compose(state, dir, f).then(url => { if (url) im.src = url; else im.failed = true; });   // vaatekaapin hahmo: kerrokset yhdistetään selaimessa
      else im.src = (ISO.ASSET_BASE || '') + s.base + state + '_' + dir + (n > 1 ? '_' + f : '') + '.png';
    }
    const o = (s.offset && s.offset[state] && s.offset[state][dir]) || [0, 0];
    if (im.complete && im.naturalWidth) return { img: im, ax: s.anchor.x + o[0], ay: s.anchor.y + o[1], w: im.naturalWidth, h: im.naturalHeight, frame: f };
    // kuva ei ole vielä valmis (esim. vaatekaapin hahmon kävelykuvat yhdistetään selaimessa): näytetään seisova kuva, ettei hahmo katoa
    return state !== 'idle' ? ISO.skinFrame(skinId, 'idle', dir, 0) : null;
  };
  // Skinin kuva-alue kiinnityspisteen ympärillä kaikissa tiloissa ja suunnissa (puskurin rajoihin)
  ISO.skinExtent = function (skinId) {
    const s = ISO.SKINS[skinId]; let l = 0, r = 0, t = 0, b = 0;
    for (const st of s.states) for (let d = 0; d < 8; d++) {
      const o = (s.offset && s.offset[st] && s.offset[st][d]) || [0, 0], ax = s.anchor.x + o[0], ay = s.anchor.y + o[1];
      const c = (s.canvas && s.canvas[st] && s.canvas[st][d]) || s.size.w;
      l = Math.max(l, ax); r = Math.max(r, c - ax); t = Math.max(t, ay); b = Math.max(b, c - ay);
    }
    return { left: l, right: r, up: t, down: b };
  };
  ISO.preloadSkin = function (skinId) {
    const s = ISO.SKINS[skinId], jobs = [];
    for (const st of s.states) for (let d = 0; d < 8; d++) if (ISO.skinHas(skinId, st, d)) for (let f = 0; f < ISO.skinFrames(skinId, st); f++) jobs.push(new Promise(res => {
      ISO.skinFrame(skinId, st, d, f); const n = ISO.skinFrames(skinId, st), im = imgs[skinId + '/' + st + '/' + d + (n > 1 ? '/' + f : '')];
      if (im.complete && (im.naturalWidth || im.failed)) res(); else { im.addEventListener('load', res); im.addEventListener('error', res); if (ISO.SKINS[skinId].compose) setTimeout(res, 4000); }
    }));
    return Promise.all(jobs);
  };
})(window.ISO = window.ISO || {});
