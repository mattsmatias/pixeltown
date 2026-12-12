/* Latausruutu: Pixeltown-logo, kattoterassin taustakuva ja oma latauspalkki, jonka teksti ja prosentti ovat oikeaa tekstiä.
 * Edistyminen tulee oikeista vaiheista: skriptit, fontit, kuvat ja yhteys palvelimelle (kirjautumissivu tai huoneeseen pääsy).
 * Kuvat: assets/ui/boot/ (tausta.jpg, logo.png, palkki.png). */
(function (ISO) {
  'use strict';
  Object.assign(ISO.T.fi, { b_loading: 'Ladataan Pixeltownia…', b_files: 'Ladataan pelin tiedostoja…', b_gfx: 'Ladataan grafiikoita…',
    b_net: 'Yhdistetään palvelimeen…', b_ready: 'Valmis!', b_slow: 'Yhteys kestää tavallista kauemmin…' });
  Object.assign(ISO.T.en, { b_loading: 'Loading Pixeltown…', b_files: 'Loading game files…', b_gfx: 'Loading graphics…',
    b_net: 'Connecting to server…', b_ready: 'Ready!', b_slow: 'This is taking longer than usual…' });

  const D = 'assets/ui/boot/', SW = 1672, SH = 941;   // taustakuvan koko
  const css = `
  #boot{position:fixed;inset:0;z-index:2147483000;overflow:hidden;background:linear-gradient(#131a5a 0%,#1f2474 35%,#2a2160 62%,#1a1736 100%);
    font-family:'Ubuntu',system-ui,sans-serif;color:#fff;transition:opacity .35s ease;user-select:none;-webkit-user-select:none}
  #boot.out{opacity:0;pointer-events:none}
  #boot::before{content:'';position:absolute;inset:-40px;background:url(${D}tausta.jpg) center/cover;filter:blur(22px) brightness(.55) saturate(1.1)}
  #boot.port::before{filter:blur(28px) brightness(.42) saturate(1.15)}
  #boot .scene{position:absolute;background:url(${D}tausta.jpg) center/100% 100% no-repeat;
    -webkit-mask-image:linear-gradient(90deg,transparent,#000 2.5%,#000 97.5%,transparent),linear-gradient(transparent,#000 3%,#000 97%,transparent);-webkit-mask-composite:source-in;
    mask-image:linear-gradient(90deg,transparent,#000 2.5%,#000 97.5%,transparent),linear-gradient(transparent,#000 3%,#000 97%,transparent);mask-composite:intersect}
  #boot.port .scene{-webkit-mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent),linear-gradient(transparent,#000 14%,#000 84%,transparent);mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent),linear-gradient(transparent,#000 14%,#000 84%,transparent)}
  #boot .logo{position:absolute;transform:translate(-50%,-50%);display:block;pointer-events:none;filter:drop-shadow(0 6px 10px rgba(5,8,40,.45))}
  #boot .bar{position:absolute;transform:translate(-50%,-50%);aspect-ratio:2153/442;background:url(${D}palkki.png) center/100% 100% no-repeat}
  #boot .txt,#boot .pct{position:absolute;left:0;right:0;text-align:center;white-space:nowrap;font-weight:700;line-height:1;
    text-shadow:-.08em 0 #0a0f35,.08em 0 #0a0f35,0 -.08em #0a0f35,0 .08em #0a0f35,-.06em -.06em #0a0f35,.06em -.06em #0a0f35,-.06em .06em #0a0f35,.06em .06em #0a0f35,0 .14em #050828}
  #boot .txt{top:22.9%;transform:translateY(-50%)}
  #boot .trk{position:absolute;left:5.76%;width:88.39%;top:48.64%;height:23.76%}
  #boot .fill{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:999px;overflow:hidden;transition:width .25s linear;
    background:repeating-linear-gradient(-55deg,#0fe6fb 0 .9em,#45f1ff .9em 1.8em);box-shadow:inset 0 .18em 0 rgba(255,255,255,.45),inset 0 -.2em 0 rgba(0,90,160,.45)}
  #boot .fill::after{content:'';position:absolute;inset:0;background:inherit;animation:bootStripe 1s linear infinite}
  @keyframes bootStripe{from{background-position:0 0}to{background-position:2.2em 0}}
  #boot .pct{top:50%;transform:translateY(-50%)}
  @media (prefers-reduced-motion:reduce){#boot .fill::after{animation:none}#boot .fill{transition:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const root = document.createElement('div'); root.id = 'boot'; root.setAttribute('role', 'progressbar');
  root.setAttribute('aria-valuemin', '0'); root.setAttribute('aria-valuemax', '100');
  root.innerHTML = `<div class="scene"></div><img class="logo" src="${D}logo.png" alt="Pixeltown" draggable="false">` +
    `<div class="bar"><div class="txt"></div><div class="trk"><div class="fill"></div><div class="pct">0 %</div></div></div>`;
  document.body.appendChild(root);
  const $ = s => root.querySelector(s), scene = $('.scene'), logo = $('.logo'), bar = $('.bar'), txt = $('.txt'), fill = $('.fill'), pct = $('.pct');

  // asettelu: vaakanäytöllä kuva täyttää ruudun ja logo ja palkki ovat kuvan omilla paikoillaan;
  // pystynäytöllä hahmot mahtuvat leveyteen, logo nousee taivaalle ja palkki laskee alas
  // Asettelu kuten mallikuvassa: koko kohtaus näkyy rajaamatta, logo ja palkki kohtauksen omilla paikoillaan.
  // Vaakanäytöllä kohtaus mahtuu kokonaan ruutuun (sivuille sumea jatke); pystynäytöllä kohtaus on koko leveydellä,
  // logo nousee sen yläpuolelle taivaalle ja palkki pysyy lattialla isompana, jotta teksti on luettava.
  function layout() {
    const W = innerWidth, H = innerHeight, port = W / H < 1.15;
    const s = port ? W / 1250 : Math.min(W / SW, H / SH), w = SW * s, h = SH * s, left = (W - w) / 2;
    let top, lw, ly, bw, by;
    if (!port) {
      top = (H - h) / 2; lw = 735 * s; ly = top + 165 * s; bw = 1040 * s; by = top + 772 * s;
    } else {
      lw = Math.min(W * 0.84, 560); bw = Math.min(W * 0.92, 600);
      const lh = lw * 748 / 1791, bh = bw * 442 / 2153, vis = h * 0.8;           // kohtauksesta näkyvissä 10–90 %
      const g = Math.min(56, Math.max(10, (H - (lh + vis + bh)) / 5)), y0 = Math.max(8, (H - (lh + vis + bh + 2 * g)) / 2);
      ly = y0 + lh / 2; top = y0 + lh + g - h * 0.1; by = top + h * 0.9 + g + bh / 2;
    }
    Object.assign(scene.style, { left: left + 'px', top: top + 'px', width: w + 'px', height: h + 'px' });
    root.classList.toggle('port', port);
    Object.assign(logo.style, { width: lw + 'px', left: W / 2 + 'px', top: ly + 'px' });
    Object.assign(bar.style, { width: bw + 'px', left: W / 2 + 'px', top: by + 'px' });
    const bh = bw * 442 / 2153;
    txt.style.fontSize = Math.max(12, bh * 0.2) + 'px'; pct.style.fontSize = Math.max(11, bh * 0.165) + 'px'; fill.style.fontSize = bh * 0.08 + 'px';
  }
  layout(); addEventListener('resize', layout);

  // edistyminen: jokainen valmis vaihe nostaa tavoitetta; palkki liukuu kohti sitä ja hiipii hitaasti eteenpäin odottaessa
  let shown = 0, target = 3, cap = 30, key = 'b_loading', done = false;
  const t0 = performance.now();
  function step(to, k, nextCap) { if (done) return; target = Math.max(target, to); cap = Math.max(cap, nextCap); key = k; }
  function label() { txt.textContent = ISO.t(performance.now() - t0 > 15000 && !done && key === 'b_net' ? 'b_slow' : key); }
  ISO.onLang && ISO.onLang(label);
  function tick() {
    if (shown < target) shown = Math.min(target, shown + Math.max(0.6, (target - shown) * 0.12));
    else if (!done && shown < cap) shown += (cap - shown) * 0.0015;   // odotus: hidas eteneminen, ei koskaan yli seuraavan vaiheen
    const p = Math.floor(shown); fill.style.width = p <= 0 ? '0' : `max(${p}%, 1.2em)`; pct.textContent = p + ' %'; root.setAttribute('aria-valuenow', p); label();
    if (done && shown >= 100) return finish();
    requestAnimationFrame(tick);
  }
  function finish() {
    root.classList.add('out'); setTimeout(() => { root.remove(); st.remove(); removeEventListener('resize', layout); }, 400);
  }
  requestAnimationFrame(tick);

  const imgs = [D + 'tausta.jpg', D + 'logo.png', D + 'palkki.png'];
  Promise.all(imgs.map(u => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = u; })));
  document.addEventListener('DOMContentLoaded', () => {
    step(35, 'b_files', 50);
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => step(50, 'b_gfx', 65));
  });
  addEventListener('load', () => step(65, 'b_net', 95));
  // valmis, kun kirjautumissivu näkyy tai pelaaja on huoneessa (automaattinen kirjautuminen)
  const iv = setInterval(() => {
    const a = ISO.auth, ready = (a && (a.screen === 'login' || a.screen === 'register')) || (ISO.online && ISO.online.active);
    if (!ready || document.readyState !== 'complete') return;
    clearInterval(iv); key = 'b_ready'; target = 100; done = true; root.style.pointerEvents = 'none';
  }, 100);
  ISO.boot = { el: root };
})(window.ISO);
