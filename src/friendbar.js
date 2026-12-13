/* Kaverilista (palkki ruudun alareunassa, viestikentän alla) – online-tilassa.
 * Järjestys: [Kaverilista] [◀] kaverikortit [▶] [Kaveripyynnöt] [Uutiset] [Asetukset]
 * - Kaverikortit: samankokoiset (ISO.FBAR.cardW × 40 px), tasaisin välein. Paikalla: vihreä piste ja kirkas pää;
 *   ei paikalla: harmaa piste, himmennetty pää ja nimi. Paikalla olevat ensin, sitten aakkosissa.
 * - Selaus: nuolinapit näkyvät, kun kaikki eivät mahdu. Näkyvissä on aina vain kokonaisia kortteja (ei leikkautumista).
 * - Kortin painallus avaa pelaajan profiilin (myös jos kaveri ei ole samassa huoneessa).
 * - Kaveripyynnöt (oma pikselikuvake, punainen numero = saapuneet pyynnöt): hyväksy / hylkää ja kaverin lisäys nimellä.
 * - Kaverilista: kaikki kaverit tiloineen (poisto valikosta) ja odottavat lähetetyt pyynnöt.
 * - Uutiset: assets/news.json; keltainen piste, kun on lukemattomia uutisia. Asetukset: kieli, kirjaudu ulos.
 * - Kaveri tulee paikalle: pieni ilmoitus alapalkin yläpuolella.
 * - Kaikki napit samaa tyyliä (.pbtn): kulmat 8 px, reunus, pikselivarjo, korkeus 40 px; hiiri päällä = vaaleampi,
 *   painettu = painuu alas. Kuvakkeet 34 × 34 px.
 * - Palkin korkeus muuttujassa --fbar: viestikenttä nousee sen yläpuolelle. */
(function (ISO) {
  'use strict';
  Object.assign(ISO.T.fi, { fw_recent: 'Viimeisimmät', fw_search: 'Hae kaveria…', fw_send: 'Lähetä', fw_msg: 'Viesti: {name}', fw_more: 'Lisää', fw_nohit: 'Ei hakutuloksia',
    fw_sent: 'Pyyntö lähetetty', fw_wants: 'Haluaa kaveriksi', fw_seen: 'Nähty {t}', fw_recent_none: 'Täällä näkyvät pelaajat, jotka olet tavannut huoneissa.', fw_back: 'Takaisin',
    fw_write: 'Kirjoita viesti…', fw_send_msg: 'Lähetä', fw_dm_none: 'Ei vielä viestejä. Sano hei {name}:lle!', fw_dm_toast: 'Uusi viesti: {name}',
    fw_now: 'juuri nyt', fw_min: '{n} min sitten', fw_h: '{n} t sitten', fw_d: '{n} pv sitten' });
  Object.assign(ISO.T.en, { fw_recent: 'Recent', fw_search: 'Search friends…', fw_send: 'Send', fw_msg: 'Message {name}', fw_more: 'More', fw_nohit: 'No matches',
    fw_sent: 'Request sent', fw_wants: 'Wants to be friends', fw_seen: 'Seen {t}', fw_recent_none: 'Players you have met in rooms show up here.', fw_back: 'Back',
    fw_write: 'Write a message…', fw_send_msg: 'Send', fw_dm_none: 'No messages yet. Say hi to {name}!', fw_dm_toast: 'New message: {name}',
    fw_now: 'just now', fw_min: '{n} min ago', fw_h: '{n} h ago', fw_d: '{n} d ago' });
  ISO.FBAR = { cardW: 120, gap: 6, arrowW: 26, toastMs: 3500 };
  const css = `.pbtn{box-sizing:border-box;height:40px;border-radius:8px;border:1px solid #535d78;background:linear-gradient(#384057,#2b3245);color:#fff;
      box-shadow:inset 0 1px 0 rgba(255,255,255,.09),0 2px 0 #0c101a;cursor:pointer;font:700 14px 'Ubuntu',system-ui,sans-serif;transition:background-color .08s,filter .08s;-webkit-tap-highlight-color:transparent}
    .pbtn:hover{background:linear-gradient(#444d66,#353d54);border-color:#6f7b98}
    .pbtn:active,.pbtn.down{transform:translateY(2px);box-shadow:inset 0 2px 0 rgba(0,0,0,.35),0 0 0 #0c101a}
    .pbtn:focus-visible{outline:2px solid #8fc8ff;outline-offset:1px}
    .pbtn[aria-expanded=true]{background:linear-gradient(#3a6ea6,#2c5a8c);border-color:#7fb4e2}
    .pbtn img.ic{width:34px;height:34px;display:block;pointer-events:none;object-fit:contain;image-rendering:auto}
    #chatBar{gap:6px!important}#chatBar input{height:40px!important;border-radius:8px!important}
    #chatBar .pbtn{height:40px;border-radius:8px;border-width:1px}#chatBar .pbtn.hist{width:40px;padding:0;display:flex;align-items:center;justify-content:center}#chatBar .pbtn.hist img{width:34px;height:34px}
    #chatBar .pbtn[type=submit]{padding:0 14px;background:linear-gradient(#3a76b4,#2c5f97);border-color:#7fb4e2}#chatBar .pbtn[type=submit]:hover{background:linear-gradient(#4785c4,#346aa4)}
    #fbar{position:fixed;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:6;max-width:760px;margin:0 auto;display:flex;gap:6px;align-items:center;
      padding:6px;box-sizing:border-box;border-radius:12px;background:linear-gradient(#252c3f,#1a2030);border:1px solid #444d66;box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 4px 14px rgba(0,0,0,.4);font-family:'Ubuntu',system-ui,sans-serif}
    #fbar[hidden]{display:none!important}
    #fbar .icon{flex:none;position:relative;width:40px;padding:0;display:flex;align-items:center;justify-content:center}
    @media (max-width:420px){#fbar{gap:4px;padding:5px}#fbar .icon{width:38px}#fbar .area{gap:4px}}
    #fbar .track .empty{flex:1;min-width:0}
    #fbar .arrow{flex:none;width:var(--aw);padding:0;display:flex;align-items:center;justify-content:center}
    #fbar .arrow img{width:12px;height:18px;display:block;pointer-events:none;object-fit:contain;image-rendering:auto}
    #fbar .arrow:disabled{opacity:.35;cursor:default}#fbar .arrow:disabled:active{transform:none;box-shadow:inset 0 1px 0 rgba(255,255,255,.09),0 2px 0 #0c101a}
    #fbar .arrow[hidden]{display:none}
    #fbar .area{flex:1;min-width:0;display:flex;align-items:center;gap:6px}
    #fbar .vp{overflow:hidden;flex:none;padding:3px 0 3px;margin:-3px 0}
    #fbar .track{display:flex;gap:var(--gap);transition:transform .22s ease-out;will-change:transform}
    #fbar .chip{flex:none;position:relative;width:var(--cw);display:flex;align-items:center;gap:6px;padding:0 8px 0 36px;text-align:left;font-size:13px}
    #fbar .chip .head{position:absolute;left:5px;bottom:4px;height:28px;width:auto;image-rendering:pixelated;image-rendering:crisp-edges;pointer-events:none}
    #fbar .chip .dot{position:absolute;left:4px;bottom:3px;z-index:1;width:8px;height:8px;border-radius:50%;background:#808898;border:2px solid #1a2030}
    #fbar .chip.on .dot{background:#47d651}
    #fbar .chip .nm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
    #fbar .chip.off{color:#8b93a6}
    #fbar .chip.off .head{filter:grayscale(.8) brightness(.6);opacity:.85}
    #fbar .empty{color:#9aa4ba;font-size:13px;padding:0 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    #fbar .badge{position:absolute;top:-6px;right:-6px;min-width:18px;height:18px;padding:0 5px;box-sizing:border-box;border-radius:9px;background:#e0423b;border:2px solid #1a2030;
      color:#fff;font:700 11px/14px 'Ubuntu',system-ui,sans-serif;text-align:center;pointer-events:none}
    #fbar .ndot{position:absolute;top:3px;right:3px;width:9px;height:9px;border-radius:50%;background:#ffd23f;border:2px solid #1a2030;pointer-events:none}
    #fbar .badge[hidden],#fbar .ndot[hidden]{display:none}
    #fbToast{position:fixed;left:50%;transform:translateX(-50%);z-index:9;display:flex;align-items:center;gap:8px;padding:6px 12px 6px 8px;border-radius:8px;background:rgba(20,26,40,.96);
      border:1px solid #4a5f86;box-shadow:0 2px 0 #0c101a,0 6px 16px rgba(0,0,0,.4);color:#eef2f8;font:13px/1.3 'Ubuntu',system-ui,sans-serif;pointer-events:none;max-width:calc(100% - 24px);
      transition:opacity .25s,translate .25s}
    #fbToast.hide{opacity:0;translate:0 6px}
    #fbToast .dot{flex:none;width:8px;height:8px;border-radius:50%;background:#47d651}
    .fpop{position:fixed;z-index:22;width:min(270px,calc(100% - 16px));box-sizing:border-box;padding:12px;border-radius:12px;background:rgba(20,26,40,.98);border:1px solid #4a5f86;
      box-shadow:0 8px 24px rgba(0,0,0,.5);color:#eef2f8;font:14px/1.35 'Ubuntu',system-ui,sans-serif}
    .fpop[hidden]{display:none!important}
    .fpop h3{margin:0 0 8px;font-size:16px}
    .fpop .st{color:#9fb0c8;font-size:13px;margin-bottom:8px}.fpop .st.on{color:#7fe08f}
    .fpop button.act{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin-top:6px}
    .fpop button.act.main{background:linear-gradient(#3a76b4,#2c5f97);border-color:#7fb4e2}.fpop button.act.danger{background:linear-gradient(#8a3440,#6e2731);border-color:#c25a66}
    .fpop input{width:100%;box-sizing:border-box;height:40px;padding:0 10px;border-radius:8px;border:1px solid #3a4560;background:#eef3fb;color:#0e1b33;font:16px 'Ubuntu',system-ui,sans-serif;outline:none}
    .fpop .row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:4px 0 8px}
    .fpop .frow{display:flex;align-items:center;gap:8px;width:100%;min-height:36px;padding:4px 6px;margin:2px 0;border-radius:8px;border:0;background:transparent;color:#eef2f8;font:14px 'Ubuntu',system-ui,sans-serif;text-align:left;cursor:pointer;box-sizing:border-box}
    .fpop .frow:hover{background:#26314a}.fpop .frow .dot{flex:none;width:8px;height:8px;border-radius:50%;background:#808898}.fpop .frow.on .dot{background:#47d651}
    .fpop .frow .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}.fpop .frow .st{margin:0;font-size:12px}
    .fpop .sec{margin:10px 0 2px;color:#9fb0c8;font-size:12px;text-transform:uppercase;letter-spacing:.04em}
    .fpop .req{display:flex;align-items:center;gap:6px;margin:4px 0}.fpop .req .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;font-weight:700}
    .fpop .req button{height:32px;padding:0 10px;display:flex;align-items:center;gap:4px;font-size:12px}.fpop .req .ok-ic{width:18px;height:18px}.fpop .req .yes{background:linear-gradient(#36a05e,#2a8049);border-color:#6fbf8a}
    .fpop .scroll{max-height:min(50vh,360px);overflow-y:auto;margin:0 -4px;padding:0 4px}
    .fpop .news{margin:8px 0 12px}.fpop .news time{color:#8392ab;font-size:12px}.fpop .news h4{margin:2px 0 4px;font-size:15px}.fpop .news p{margin:0;color:#dfe5ee;white-space:pre-line}
    .fpop form{margin:0}.fpop .sep{height:1px;background:#2e3850;margin:12px 0 10px}
    .fpop.nf{width:min(300px,calc(100% - 16px));padding:46.6px 12.6px 24.0px 12.6px;border:0;border-radius:0;box-shadow:none;background:transparent no-repeat 0 0/100% 100%;filter:drop-shadow(0 6px 12px rgba(0,0,0,.45))}
    .fpop.nf h3{position:absolute;left:58px;right:16px;top:0;height:39px;display:flex;align-items:center;margin:0;font:700 19px 'Ubuntu',system-ui,sans-serif;color:#fff;letter-spacing:.01em;text-shadow:0 2px 0 #0b2357,0 0 1px #0b2357}
    .fpop.nf .scroll{max-height:min(46vh,340px);margin:0;padding:6px 6px 2px}
    .fpop.nf .news{margin:4px 0 12px}.fpop.nf .news:last-child{margin-bottom:4px}
    .fpop.nf .news time{display:flex;align-items:center;gap:6px;color:#aebbd0;font-size:12px}.fpop.nf .news time svg{flex:none;width:14px;height:14px}
    .fpop.nf .news h4{margin:4px 0 6px;padding-bottom:5px;font-size:16px;color:#fff;border-bottom:2px solid #3d78d6}
    .fpop.nf .news p{color:#e6ecf5;font-size:14px;line-height:1.35}
    .fpop.nf .news+.news{border-top:1px solid #2c3a58;padding-top:10px}
    .fpop.kf{width:min(390px,calc(100% - 12px));padding:51px 13px 25px 13px}
    .fpop.kf h3{left:64px;height:45px;font-size:20px}
    .fpop.kf .ftabs{display:grid;grid-template-columns:0.92fr 1.18fr 1.04fr;gap:4px;margin:2px 2px 6px}
    body.fwopen #friendReq{display:none!important}
    .fpop.kf .ft{position:relative;display:flex;align-items:center;justify-content:center;gap:4px;min-width:0;height:34px;padding:0;box-sizing:border-box;background:none;border-style:solid;border-width:9px 6px;border-image:var(--fw-tab_off) 30 fill / 9px 6px stretch;color:#e8f0fb;font:700 11px 'Ubuntu',system-ui,sans-serif;letter-spacing:-.1px;cursor:pointer;-webkit-tap-highlight-color:transparent}
    .fpop.kf .ft>*{margin:-9px 0}.fpop.kf .ft span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .fpop.kf .ft.on{border-image-source:var(--fw-tab_on)}.fpop.kf .ft:active{transform:translateY(1px)}
    .fpop.kf .ft svg{flex:none;width:16px;height:13px}.fpop.kf .ft .gi{flex:none;width:19px;height:15px;object-fit:contain}
    @media (min-width:430px){.fpop.kf .ft{font-size:12px;gap:5px}}
    .fpop.kf .nb{position:absolute;top:-6px;right:-6px;min-width:16px;height:16px;padding:0 4px;box-sizing:border-box;border-radius:8px;background:#e0423b;color:#fff;font:700 10px/16px 'Ubuntu',sans-serif;text-align:center;margin:0}
    .fpop.kf .fsearch{display:flex;align-items:center;gap:6px;height:32px;margin:0 2px 6px;box-sizing:border-box;border-style:solid;border-width:16px 12px 16px 40px;border-image:var(--fw-search) 37 32 37 100 fill / 16px 12px 16px 40px stretch}
    .fpop.kf .fsearch.add,.fpop.kf .fsearch.dmf{border-left-width:12px;border-image-width:16px 12px 16px 12px;border-image-slice:36 30 36 30 fill;border-image-source:var(--fw-row)}
    .fpop.kf .fsearch input{flex:1;min-width:0;height:28px;margin:-14px 0;padding:0 4px;border:0;background:transparent;color:#eef4ff;font:15px 'Ubuntu',system-ui,sans-serif;outline:none;-webkit-appearance:none;appearance:none}
    .fpop.kf .fsearch input::placeholder{color:#8fa6c8}.fpop.kf .fsearch input::-webkit-search-cancel-button{display:none}
    .fpop.kf .fsearch .fadd{flex:none;margin:-14px -8px -14px 0;height:26px;padding:0 10px;border:0;background:none;border-style:solid;border-width:6px;border-image:var(--fw-tab_on) 30 fill / 6px stretch;color:#fff;font:700 12px 'Ubuntu',sans-serif;cursor:pointer}
    .fpop.kf .fadd>*,.fpop.kf .fadd{line-height:14px}
    .fpop.kf .scroll{max-height:min(48vh,330px);margin:0;padding:0 2px 2px;overflow-y:auto;overscroll-behavior:contain}
    .fpop.kf .fr2{display:flex;align-items:center;gap:6px;height:44px;margin:0 0 4px;box-sizing:border-box;border-style:solid;border-width:20px 10px;border-image:var(--fw-row) 36 30 fill / 20px 10px stretch}
    .fpop.kf .fr2>*{margin:-20px 0}
    .fpop.kf .av{flex:none;width:30px;height:30px;display:flex;align-items:center;justify-content:center;margin-left:-2px}
    .fpop.kf .av .hd{width:30px;height:30px;object-fit:contain;image-rendering:auto}
    .fpop.kf .dt{flex:none;width:12px;height:12px;background:var(--fw-dot) 0 0/100% 100%}
    .fpop.kf .fr2.on .sb{color:#6fe08e}
    .fpop.kf .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#fff;font:700 15px 'Ubuntu',system-ui,sans-serif}
    .fpop.kf .sb{flex:none;max-width:34%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#b8c7dc;font-size:12px}
    .fpop.kf .fr2 .sp:not(.back){position:relative;flex:none;width:46px;height:30px;padding:0;border:0;display:flex;align-items:center;justify-content:center;background:var(--fw-more) 0 0/100% 100%;cursor:pointer;-webkit-tap-highlight-color:transparent}
    .fpop.kf .fr2 .sp.chat:not(.back){background-image:var(--fw-chat)}.fpop.kf .fr2 .sp.addf:not(.back),.fpop.kf .fr2 .sp.yes:not(.back){background:none;border:0 solid;border-width:7px 6px;border-image:var(--fw-tab_on) 30 fill / 7px 6px stretch}
    .fpop.kf .fr2 .sp.no:not(.back){background:none;border:0 solid;border-width:7px 6px;border-image:var(--fw-tab_off) 30 fill / 7px 6px stretch}
    .fpop.kf .fr2 .sp.yes>*,.fpop.kf .fr2 .sp.addf>*{margin:-7px 0}
    .fpop.kf .fr2 .sp:active{transform:translateY(1px);filter:brightness(1.1)}
    .fpop.kf .fr2 .addf svg{width:20px;height:16px}.fpop.kf .fr2 .chat svg{width:20px;height:18px}
    .fpop.kf .fr2 .yes,.fpop.kf .fr2 .no{width:auto;min-width:72px;padding:0 8px;color:#fff;font:700 12px 'Ubuntu',sans-serif}
    
    .fpop.kf .req{display:block;margin:0}.fpop.kf .req .sb{display:none}
    .fpop.kf .fmenu{display:flex;gap:6px;margin:-2px 2px 6px}.fpop.kf .fmenu button{flex:1;height:32px;margin:0;font-size:13px}
    .fpop.kf .fmenu .danger{background:linear-gradient(#8a3440,#6e2731);border-color:#c25a66}
    .fpop.kf .st{padding:14px 6px;text-align:center;color:#a9b9d0}
    .fpop.kf .sec{margin:8px 4px 4px}
    .fpop.kf.dmv .ftabs{display:none}
    .fpop.kf .dmhead{position:relative}.fpop.kf .dmhead .fr2{padding-left:30px}
    .fpop.kf .dmhead .back{position:absolute;left:8px;top:8px;width:24px;height:28px;padding:0;border:0;background:none;display:flex;align-items:center;justify-content:center;cursor:pointer}.fpop.kf .dmhead .back svg{width:11px;height:15px}
    .fpop.kf .dmlog{height:min(38vh,260px);display:flex;flex-direction:column;gap:5px;padding:4px 4px 6px}
    .fpop.kf .dmm{max-width:80%;align-self:flex-start;padding:6px 9px;border-radius:10px 10px 10px 3px;background:#243553;border:1px solid #39507a;color:#eef3fb;font-size:14px;line-height:1.3;word-break:break-word}
    .fpop.kf .dmm.me{align-self:flex-end;border-radius:10px 10px 3px 10px;background:#1d6fb8;border-color:#5fb6ee}
    .fpop.kf .dmm time{display:block;margin-top:2px;font-size:10px;color:#a9c0dc;text-align:right}
    #fbar .flist.unread::after{content:'';position:absolute;top:3px;right:3px;width:10px;height:10px;border-radius:50%;background:#e0423b;border:2px solid #1a2030}`;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
  const ic = n => `<img class="ic" src="${n === 'kauppa' ? 'assets/ui/market/kolikot.png' : `assets/ui/icons/s/${n}.png`}" data-ui-ic="${n}" alt="" aria-hidden="true">`;   // uusi ikoni arkista (src/uiicons.js)
  const bar = Object.assign(document.createElement('nav'), { id: 'fbar', hidden: true });
  bar.style.setProperty('--cw', ISO.FBAR.cardW + 'px'); bar.style.setProperty('--gap', ISO.FBAR.gap + 'px'); bar.style.setProperty('--aw', ISO.FBAR.arrowW + 'px');
  bar.innerHTML = `<button type="button" class="pbtn icon flist" aria-expanded="false">${ic('kaverilista')}</button>` +
    `<div class="area"><button type="button" class="pbtn arrow prev" hidden><img src="assets/ui/icons/s/nuoli_vasen.png" data-ui-ic="nuoli_vasen" alt=""></button>` +
    `<div class="vp"><div class="track" role="list"></div></div><button type="button" class="pbtn arrow next" hidden><img src="assets/ui/icons/s/nuoli_oikea.png" data-ui-ic="nuoli_oikea" alt=""></button></div>` +
    `<button type="button" class="pbtn icon shop">${ic('kauppa')}</button>` +
    `<button type="button" class="pbtn icon add" aria-expanded="false">${ic('kaveripyynnot')}<span class="badge" hidden></span></button>` +
    `<button type="button" class="pbtn icon news" aria-expanded="false">${ic('uutiset')}<span class="ndot" hidden></span></button>` +
    `<button type="button" class="pbtn icon gear" aria-expanded="false">${ic('asetukset')}</button>`;
  document.body.appendChild(bar); if (ISO.uiIcons) ISO.uiIcons.apply(bar);
  const $ = q => bar.querySelector(q);
  const area = $('.area'), vp = $('.vp'), track = $('.track'), prevBtn = $('.prev'), nextBtn = $('.next');
  const shopBtn = $('.shop'), listBtn = $('.flist'), addBtn = $('.add'), newsBtn = $('.news'), gearBtn = $('.gear'), badge = $('.badge'), ndot = $('.ndot');
  const pop = Object.assign(document.createElement('div'), { className: 'fpop', id: 'friendPop', hidden: true }); pop.setAttribute('role', 'dialog'); document.body.appendChild(pop);
  const toast = Object.assign(document.createElement('div'), { id: 'fbToast', className: 'hide' }); toast.setAttribute('role', 'status'); document.body.appendChild(toast);
  let popFor = null, first = 0, perPage = 1;
  const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  // kosketus: painettu-efekti myös puhelimessa (:active ei aina näy)
  const pressable = b => { b.addEventListener('pointerdown', () => b.classList.add('down')); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, () => b.classList.remove('down')); };
  for (const b of bar.querySelectorAll('.pbtn')) pressable(b);
  // viestikentän napit samaan tyyliin (historia, Lähetä)
  for (const b of document.querySelectorAll('#chatBar button')) { b.classList.add('pbtn'); pressable(b); }

  function headImg(skin) {
    const d = ISO.chat.headData(skin || 'neulepaita'); if (!d) return null;
    return Object.assign(document.createElement('img'), { className: 'head', src: d.url, alt: '' });
  }
  const friendsSorted = () => [...ISO.social.info].filter(([id]) => ISO.social.friends.get(id) === 'ok')
    .sort(([, a], [, b]) => (b.on - a.on) || a.name.localeCompare(b.name, ISO.LANG));
  function render() {
    track.textContent = '';
    const fr = friendsSorted();
    if (!fr.length) track.appendChild(Object.assign(document.createElement('div'), { className: 'empty', textContent: ISO.t('fb_none') }));
    for (const [id, f] of fr) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pbtn chip ' + (f.on ? 'on' : 'off'); b.dataset.id = id; b.setAttribute('role', 'listitem');
      b.setAttribute('aria-label', f.name + ', ' + ISO.t(f.on ? 'fb_online' : 'fb_offline')); b.title = f.name;
      const h = headImg('neulepaita'); if (h) b.appendChild(h);
      b.appendChild(Object.assign(document.createElement('span'), { className: 'dot' }));
      b.appendChild(Object.assign(document.createElement('span'), { className: 'nm', textContent: f.name }));
      pressable(b); b.addEventListener('click', () => openProfile(id));
      track.appendChild(b);
    }
    const ins = [...ISO.social.friends.values()].filter(s => s === 'in').length;
    badge.hidden = !ins; badge.textContent = ins > 9 ? '9+' : String(ins);
    paging();
  }
  // selaus: vain kokonaisia kortteja näkyvissä
  function paging() {
    const fr = track.querySelectorAll('.chip').length, g = ISO.FBAR.gap;
    const avail = area.clientWidth; if (!avail) return;
    // kapealla näytöllä kortti kapenee niin, että yksi kortti ja nuolet mahtuvat aina palkkiin (vähintään 64 px)
    const cw = Math.min(ISO.FBAR.cardW, Math.max(64, fr * (ISO.FBAR.cardW + g) - g <= avail ? ISO.FBAR.cardW : avail - 2 * (ISO.FBAR.arrowW + 6)));
    bar.style.setProperty('--cw', cw + 'px');
    const all = fr * (cw + g) - g;
    if (!fr || all <= avail) { prevBtn.hidden = nextBtn.hidden = true; vp.style.width = (fr ? all : avail) + 'px'; first = 0; track.style.transform = ''; return; }
    prevBtn.hidden = nextBtn.hidden = false;
    const inner = avail - 2 * (ISO.FBAR.arrowW + 6);
    perPage = Math.max(1, Math.floor((inner + g) / (cw + g)));
    vp.style.width = (perPage * (cw + g) - g) + 'px';
    first = Math.max(0, Math.min(first, fr - perPage));
    track.style.transform = `translateX(${-first * (cw + g)}px)`;
    prevBtn.disabled = first === 0; nextBtn.disabled = first >= fr - perPage;
  }
  prevBtn.addEventListener('click', () => { first -= perPage; paging(); });
  nextBtn.addEventListener('click', () => { first += perPage; paging(); });
  // kaverin profiili: samassa huoneessa oleva hahmo, muuten kaverin tiedoista tehty kortti
  function openProfile(id) {
    closePop();
    const f = ISO.social.info.get(id); if (!f) return;
    const actor = ISO.online.byId.get(id) || { id, name: f.name, skin: 'neulepaita', motto: '', away: true };
    ISO.profile.open(actor);
  }
  // ---- ikkunat ----
  function place(anchor) {
    const r = anchor.getBoundingClientRect(), w = pop.offsetWidth, vw = document.documentElement.clientWidth;
    pop.style.left = Math.round(Math.min(Math.max(8, r.left + r.width / 2 - w / 2), vw - w - 8)) + 'px';
    pop.style.bottom = Math.round(innerHeight - r.top + (pop.classList.contains('nf') ? 1 : 8)) + 'px';
  }
  function show(kind, anchor, html) {
    popFor = kind; pop.innerHTML = html; pop.classList.toggle('nf', kind === 'news' || kind === 'friends'); pop.classList.toggle('kf', kind === 'friends'); if (!FR[kind]) pop.style.backgroundImage = ''; pop.hidden = false; place(anchor);
    for (const [b, k] of [[gearBtn, 'gear'], [newsBtn, 'news']]) b.setAttribute('aria-expanded', kind === k);
    listBtn.setAttribute('aria-expanded', kind === 'friends' && fw.from === 'list'); addBtn.setAttribute('aria-expanded', kind === 'friends' && fw.from === 'add');
    for (const b of pop.querySelectorAll('button:not(.frow):not(.sp)')) { b.classList.add('pbtn'); pressable(b); }
  }
  function closePop() { pop.hidden = true; popFor = null; document.body.classList.remove('fwopen'); for (const b of [addBtn, gearBtn, listBtn, newsBtn]) b.setAttribute('aria-expanded', 'false'); }

  function openGear() {
    show('gear', gearBtn, `<h3>${esc(ISO.t('fb_settings'))}</h3><div class="row"><span>${esc(ISO.t('lang'))}</span></div><button type="button" class="act danger out">${esc(ISO.t('p_logout'))}</button>`);
    pop.querySelector('.row').appendChild(ISO.langPicker());
    pop.querySelector('.out').onclick = () => { closePop(); ISO.auth.logout(); };
    // ylläpito (vain henkilökunta): bugiloki ja kaupan ylläpito
    const B = ISO.bugs, M = ISO.market;
    if ((B && B.staff) || (M && M.canAdmin)) {
      const box = document.createElement('div'); box.className = 'adm';
      box.innerHTML = `<div class="sep"></div><div class="sec">${esc(ISO.t('bg_admin'))}</div>` +
        (B && B.staff ? `<button type="button" class="act bugs">${esc(B.newCount ? ISO.t('bg_log_n', { n: B.newCount }) : ISO.t('bg_log'))}</button>` : '') +
        (M && M.canAdmin ? `<button type="button" class="act mka">${esc(ISO.t('bg_market'))}</button>` : '');
      pop.insertBefore(box, pop.querySelector('.out'));
      for (const b of box.querySelectorAll('button')) { b.classList.add('pbtn'); pressable(b); }
      const bb = box.querySelector('.bugs'), mb = box.querySelector('.mka');
      if (bb) bb.onclick = () => { closePop(); B.openLog(); };
      if (mb) mb.onclick = () => { closePop(); M.admin(); };
      place(gearBtn);
    }
  }
  // koko kaverilista: kaverit tiloineen (painallus: valikko, jossa profiili ja poisto) ja odottavat lähetetyt pyynnöt
  // ---- KAVERIT-ikkuna: välilehdet Kaverit / Kaveripyynnöt / Viimeisimmät, haku, rivit (pää, tila, nimi, viesti, valikko)
  // ja yksityisviestit kaverin kanssa. Kehys: kaverit_ikkuna.png, osat: kaverit_osat.png – molemmat SELLAISENAAN,
  // selain lukee alueet (kuten kaupan spritet). ----
  const fw = { from: 'list', tab: 'friends', q: '', dm: null, menu: null, hist: new Map(), unread: new Map() };
  const UI = { src: 'assets/ui/friends/kaverilista2.png', rects: {
    tab_on: [133, 329, 399, 79], tab_off: [541, 329, 374, 79], chat: [1113, 516, 94, 62], more: [1216, 516, 87, 62] },
    // rivit ja hakukenttä ilman sisältöä: vasen pää + tyhjä keskikohta + oikea pää samasta kuvasta
    strips: { row: { y: 512, h: 73, parts: [[132, 30], [600, 60], [1287, 30]] }, search: { y: 421, h: 75, parts: [[133, 100], [600, 60], [1285, 32]] } },
    group: { src: 'assets/ui/friends/kaverit_osat.png', rect: [154, 136, 136, 104] } };   // välilehden kuvake
  let uiReady = null;
  function uiLoad() {
    return uiReady || (uiReady = imgLoad(UI.src).then(async im => {
      if (!im) return null;
      const url = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); return c.toDataURL(); };
      const out = {};
      for (const [n, [x, y, w, h]] of Object.entries(UI.rects)) out[n] = url(w, h, g => g.drawImage(im, x, y, w, h, 0, 0, w, h));
      for (const [n, st] of Object.entries(UI.strips)) {
        const W = st.parts.reduce((a, [, w]) => a + w, 0);
        out[n] = url(W, st.h, g => { let dx = 0; for (const [x, w] of st.parts) { g.drawImage(im, x, st.y, w, st.h, dx, 0, w, st.h); dx += w; } });
      }
      const gi = await imgLoad(UI.group.src);
      if (gi) { const [x, y, w, h] = UI.group.rect; out.group = url(w, h, g => g.drawImage(gi, x, y, w, h, 0, 0, w, h)); }
      return out;
    }));
  }
  setTimeout(() => uiLoad().then(u => { if (!u) return; for (const [n, v] of Object.entries(u)) pop.style.setProperty('--fw-' + n, `url(${v})`); }), 0);
  const SVG = {
    chat: '<svg viewBox="0 0 20 18" aria-hidden="true" shape-rendering="crispEdges"><path fill="#0b2a52" d="M3 1h14v1h1v1h1v9h-1v1h-1v1H8l-3 3H4v-3H3v-1H2v-1H1V3h1V2h1z"/><path fill="#fff" d="M3 2h14v1h1v9h-1v1H7l-2 2v-2H3v-1H2V3h1z"/><path fill="#0b2a52" d="M5 7h2v2H5zM9 7h2v2H9zM13 7h2v2h-2z"/></svg>',
    more: '<svg viewBox="0 0 20 6" aria-hidden="true" shape-rendering="crispEdges"><path fill="#fff" d="M1 1h4v4H1zM8 1h4v4H8zM15 1h4v4h-4z"/></svg>',
    add: '<svg viewBox="0 0 22 18" aria-hidden="true" shape-rendering="crispEdges"><path fill="#fff" d="M6 1h5v1h1v5h-1v1H6V7H5V2h1zM3 10h11v1h1v6H2v-6h1zM17 8h2v3h3v2h-3v3h-2v-3h-3v-2h3z"/></svg>',
    recent: '<svg viewBox="0 0 22 18" aria-hidden="true" shape-rendering="crispEdges"><path fill="#fff" d="M5 1h5v1h1v5h-1v1H5V7H4V2h1zM2 10h9v1h-1v6H1v-6h1z"/><path fill="#fff" d="M15 7h4v1h1v1h1v4h-1v1h-1v1h-4v-1h-1v-1h-1V9h1V8h1z"/><path fill="#0b2a52" d="M16 9h1v3h2v1h-3z"/></svg>',
    back: '<svg viewBox="0 0 12 16" aria-hidden="true" shape-rendering="crispEdges"><path fill="#fff" d="M7 1h3v3H9v1H8v1H7v1H6v2h1v1h1v1h1v1h1v3H7v-1H6v-1H5v-1H4v-1H3V9H2V7h1V6h1V5h1V4h1V3h1z"/></svg>' };
  // viimeksi tavatut pelaajat (samassa huoneessa), tallessa tässä selaimessa tilikohtaisesti
  const RKEY = () => 'pikselihuone.recent.' + (ISO.auth.user ? ISO.auth.user.id : 0);
  let recent = null;
  function recentList() { if (!recent) { try { recent = JSON.parse(localStorage.getItem(RKEY()) || '[]'); } catch (e) { recent = []; } } return recent; }
  function noteRecent() {
    if (!ISO.online || !ISO.online.active || !ISO.auth.user) return;
    const me = ISO.auth.user.id, list = recentList(), now = Date.now(); let changed = false;
    for (const [id, a] of ISO.online.byId) {
      if (id === me || !a || !a.name) continue;
      const r = list.find(x => x.id === id);
      if (r) { if (now - r.at > 60000) { r.at = now; r.skin = a.skin; changed = true; } } else { list.push({ id, name: a.name, skin: a.skin, at: now }); changed = true; }
    }
    if (!changed) return;
    list.sort((x, y) => y.at - x.at); list.length = Math.min(list.length, 30);
    try { localStorage.setItem(RKEY(), JSON.stringify(list)); } catch (e) { /* - */ }
    if (popFor === 'friends' && fw.tab === 'recent' && !fw.dm) fillFriends();
  }
  setInterval(noteRecent, 5000);
  const skinOf = id => { const a = ISO.online.byId.get(id); return a && a.skin; };
  const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? ISO.t('fw_now') : m < 60 ? ISO.t('fw_min', { n: m }) : m < 1440 ? ISO.t('fw_h', { n: Math.round(m / 60) }) : ISO.t('fw_d', { n: Math.round(m / 1440) }); };
  function head(skin) { const d = ISO.chat.headData(skin || 'neulepaita'); return d ? `<img class="hd" src="${d.url}" alt="">` : ''; }

  function openFriends(tab, from) {
    fw.from = from || fw.from; if (tab) fw.tab = tab; fw.dm = null; fw.menu = null;
    const n = friendsSorted().length, ins = [...ISO.social.friends.values()].filter(s => s === 'in').length;
    show('friends', fw.from === 'add' ? addBtn : listBtn, `<h3>${esc(ISO.t('fb_count', { n }))}</h3><div class="ftabs" role="tablist">` +
      `<button type="button" class="sp ft" data-t="friends" role="tab"><img class="gi" alt="" aria-hidden="true"><span>${esc(ISO.t('fb_count', { n }))}</span></button>` +
      `<button type="button" class="sp ft" data-t="req" role="tab">${SVG.add}<span>${esc(ISO.t('fb_requests'))}</span>${ins ? `<b class="nb">${ins > 9 ? '9+' : ins}</b>` : ''}</button>` +
      `<button type="button" class="sp ft" data-t="recent" role="tab">${SVG.recent}<span>${esc(ISO.t('fw_recent'))}</span></button></div><div class="fbody"></div>`);
    uiLoad().then(u => { const gi = pop.querySelector('.gi'); if (u && gi) gi.src = u.group; });
    for (const b of pop.querySelectorAll('.ft')) b.onclick = () => { fw.tab = b.dataset.t; fw.menu = null; fw.q = ''; fillFriends(true); };
    fillFriends(true);
  }
  function redoFrame() { if (popFor === 'friends') { place(fw.from === 'add' ? addBtn : listBtn); frame('friends'); } }
  // sisältö: koko runko uudelleen (välilehti vaihtui) tai vain lista (tila muuttui) – haku ja kirjoitettu teksti säilyvät
  function fillFriends(full) {
    if (popFor !== 'friends') return;
    document.body.classList.add('fwopen');   // pyynnöt näkyvät ikkunassa: ei päällekkäistä ponnahdusta ikkunan päällä
    for (const b of pop.querySelectorAll('.ft')) { const on = b.dataset.t === fw.tab && !fw.dm; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }
    const body = pop.querySelector('.fbody'); if (!body) return;
    pop.classList.toggle('dmv', !!fw.dm);
    if (fw.dm) { fillDm(body, full); return; }
    if (full || !body.querySelector('.flist2')) {
      const ph = fw.tab === 'req' ? ISO.t('fb_add_ph') : ISO.t('fw_search');
      body.innerHTML = (fw.tab === 'req'
        ? `<form class="fsearch add"><input name="n" type="text" maxlength="16" autocomplete="off" placeholder="${esc(ph)}" aria-label="${esc(ph)}"><button type="submit" class="sp fadd">${esc(ISO.t('fw_send'))}</button></form>`
        : `<div class="fsearch"><input type="search" autocomplete="off" placeholder="${esc(ph)}" aria-label="${esc(ph)}" value="${esc(fw.q)}"></div>`) + '<div class="flist2 scroll"></div>';
      const inp = body.querySelector('input');
      if (fw.tab === 'req') body.querySelector('form').onsubmit = e => {
        e.preventDefault(); const v = inp.value.trim(); if (!v) return;
        if (ISO.auth.user && v.toLowerCase() === String(ISO.auth.user.name).toLowerCase()) { ISO.online.toast(ISO.t('fb_self')); return; }
        ISO.net.send({ h: 'f_add', name: v }); inp.value = '';
      };
      else inp.oninput = () => { fw.q = inp.value; fillList(body.querySelector('.flist2')); };
    }
    fillList(body.querySelector('.flist2'));
    redoFrame();
  }
  const stTxt = (id, on) => ISO.t(on ? 'fb_online' : 'fb_offline');
  function rowHtml(id, name, skin, sub, on, acts) {
    return `<div class="fr2${on ? ' on' : ''}" data-id="${id}"><span class="av">${head(skin)}</span><span class="nm">${esc(name)}</span><span class="sb">${esc(sub)}</span>${acts}</div>`;
  }
  function fillList(box) {
    if (!box) return;
    const top = box.scrollTop, q = fw.q.trim().toLowerCase(), all = [...ISO.social.info].map(([id, f]) => ({ id, ...f, st: ISO.social.friends.get(id) }));
    let h = '';
    if (fw.tab === 'friends') {
      const oks = friendsSorted().filter(([, f]) => !q || f.name.toLowerCase().includes(q));
      const inc = all.filter(f => f.st === 'in');
      const top = inc.map(f => `<div class="req">` + rowHtml(f.id, f.name, skinOf(f.id), ISO.t('fw_wants'), f.on,
          `<button type="button" class="sp yes">${esc(ISO.t('fr_yes'))}</button><button type="button" class="sp no">${esc(ISO.t('fr_no'))}</button>`) + '</div>').join('');
      h = oks.map(([id, f]) => { const u = fw.unread.get(id) || 0;
        return rowHtml(id, f.name, skinOf(id), stTxt(id, f.on), f.on,
          `<button type="button" class="sp chat" aria-label="${esc(ISO.t('fw_msg', { name: f.name }))}">${SVG.chat}${u ? `<b class="nb">${u > 9 ? '9+' : u}</b>` : ''}</button><button type="button" class="sp more" aria-label="${esc(ISO.t('fw_more'))}" aria-expanded="${fw.menu === id}"></button>`) +
          (fw.menu === id ? `<div class="fmenu" data-id="${id}"><button type="button" class="prof">${esc(ISO.t('fb_profile'))}</button><button type="button" class="danger del">${esc(ISO.t('fb_remove'))}</button></div>` : ''); }).join('');
      if (!friendsSorted().length) h = `<div class="st">${esc(ISO.t('fb_none'))}</div>`;
      else if (!oks.length) h = `<div class="st">${esc(ISO.t('fw_nohit'))}</div>`;
      const outs = all.filter(f => f.st === 'out' && (!q || f.name.toLowerCase().includes(q)));
      if (outs.length) h += `<div class="sec">${esc(ISO.t('fb_waiting'))}</div>` + outs.map(f => rowHtml(f.id, f.name, skinOf(f.id), ISO.t('fw_sent'), false, '')).join('');
      h = top + h;
    } else if (fw.tab === 'req') {
      const ins = all.filter(f => f.st === 'in');
      h = ins.length ? ins.map(f => `<div class="req">` + rowHtml(f.id, f.name, skinOf(f.id), ISO.t('fw_wants'), f.on,
          `<button type="button" class="sp yes" aria-label="${esc(ISO.t('fr_yes'))}">${esc(ISO.t('fr_yes'))}</button><button type="button" class="sp no" aria-label="${esc(ISO.t('fr_no'))}">${esc(ISO.t('fr_no'))}</button>`) + '</div>').join('')
        : `<div class="st">${esc(ISO.t('fb_req_none'))}</div>`;
      const outs = all.filter(f => f.st === 'out');
      if (outs.length) h += `<div class="sec">${esc(ISO.t('fb_waiting'))}</div>` + outs.map(f => rowHtml(f.id, f.name, skinOf(f.id), ISO.t('fw_sent'), false, '')).join('');
    } else {
      const rs = recentList().filter(r => !q || r.name.toLowerCase().includes(q));
      h = rs.length ? rs.map(r => { const st = ISO.social.friends.get(r.id), here = ISO.online.byId.has(r.id);
        return rowHtml(r.id, r.name, r.skin, here ? ISO.t('fb_online') : ISO.t('fw_seen', { t: ago(r.at) }), here,
          (st === 'ok' ? `<button type="button" class="sp chat" aria-label="${esc(ISO.t('fw_msg', { name: r.name }))}">${SVG.chat}</button>` :
          st === 'out' || st === 'in' ? '' : `<button type="button" class="sp addf" aria-label="${esc(ISO.t('fb_add'))}">${SVG.add}</button>`) +
          `<button type="button" class="sp more prof1" aria-label="${esc(ISO.t('fb_profile'))}"></button>`); }).join('')
        : `<div class="st">${esc(ISO.t(q ? 'fw_nohit' : 'fw_recent_none'))}</div>`;
    }
    box.innerHTML = h; box.scrollTop = top;
    for (const b of box.querySelectorAll('.fmenu button')) { b.classList.add('pbtn'); pressable(b); }
    for (const row of box.querySelectorAll('.fr2')) {
      const id = +row.dataset.id, $r = q => row.querySelector(q);
      if ($r('.chat')) $r('.chat').onclick = () => openDm(id);
      if ($r('.more:not(.prof1)')) $r('.more').onclick = () => { fw.menu = fw.menu === id ? null : id; fillList(box); redoFrame(); };
      if ($r('.prof1')) $r('.prof1').onclick = () => { const r = recentList().find(x => x.id === id); closePop(); ISO.profile.open(ISO.online.byId.get(id) || { id, name: r ? r.name : '', skin: (r && r.skin) || 'neulepaita', motto: '', away: true }); };
      if ($r('.addf')) $r('.addf').onclick = () => { ISO.net.send({ h: 'f_add', id }); ISO.social.friends.set(id, 'out'); if (!ISO.social.info.has(id)) { const r = recentList().find(x => x.id === id); ISO.social.info.set(id, { name: r ? r.name : '?', on: true }); } fillList(box); };
      if ($r('.yes')) $r('.yes').onclick = () => { if (ISO.social.reply(id, true)) { render(); openFriends(); } };
      if ($r('.no')) $r('.no').onclick = () => { if (ISO.social.reply(id, false)) { render(); openFriends(); } };
    }
    const m = box.querySelector('.fmenu');
    if (m) { const id = +m.dataset.id; m.querySelector('.prof').onclick = () => openProfile(id);
      const del = m.querySelector('.del'); del.onclick = () => { if (del.dataset.sure) { fw.menu = null; ISO.social.remove(id); fillList(box); } else { del.dataset.sure = 1; del.textContent = ISO.t('fb_remove_sure'); } }; }
  }
  // ---- yksityisviestit (kaverit): palvelin dm_hist / dm_send / dm ----
  function openDm(id) {
    if (ISO.social.friends.get(id) !== 'ok') return;
    if (popFor !== 'friends') openFriends('friends');
    fw.dm = id; fw.unread.delete(id); unreadDot(); ISO.net.send({ h: 'dm_hist', with: id }); fillFriends(true);
  }
  function fillDm(body, full) {
    const id = fw.dm, f = ISO.social.info.get(id) || { name: '?', on: false };
    if (full || !body.querySelector('.dmlog')) {
      body.innerHTML = `<div class="dmhead">${rowHtml(id, f.name, skinOf(id), stTxt(id, f.on), f.on, '')}<button type="button" class="sp back" aria-label="${esc(ISO.t('fw_back'))}">${SVG.back}</button></div>` +
        `<div class="dmlog scroll" aria-live="polite"></div><form class="fsearch dmf"><input type="text" maxlength="300" autocomplete="off" placeholder="${esc(ISO.t('fw_write'))}" aria-label="${esc(ISO.t('fw_write'))}"><button type="submit" class="sp fadd">${esc(ISO.t('fw_send_msg'))}</button></form>`;
      body.querySelector('.back').onclick = () => { fw.dm = null; fillFriends(true); };
      const inp = body.querySelector('input');
      body.querySelector('form').onsubmit = e => { e.preventDefault(); const t = inp.value.trim(); if (!t) return; ISO.net.send({ h: 'dm_send', to: id, text: t }); inp.value = ''; };
      if (!matchMedia('(pointer:coarse)').matches) inp.focus();
    }
    const log = body.querySelector('.dmlog'), list = fw.hist.get(id), me = ISO.auth.user && ISO.auth.user.id;
    const atEnd = log.scrollHeight - log.scrollTop - log.clientHeight < 30;
    log.innerHTML = !list ? '<div class="st">…</div>' : !list.length ? `<div class="st">${esc(ISO.t('fw_dm_none', { name: f.name }))}</div>` :
      list.map(m => `<div class="dmm${m.from === me ? ' me' : ''}"><span>${esc(m.text)}</span><time>${esc(new Date(m.at).toLocaleTimeString(ISO.LANG === 'en' ? 'en-GB' : 'fi-FI', { hour: '2-digit', minute: '2-digit' }))}</time></div>`).join('');
    if (atEnd || full) log.scrollTop = log.scrollHeight;
    redoFrame();
  }
  function unreadDot() { let n = 0; for (const v of fw.unread.values()) n += v; listBtn.classList.toggle('unread', n > 0); }
  ISO.net.on(pk => {
    if (pk.h === 'dm_hist') { fw.hist.set(pk.with, pk.list || []); if (popFor === 'friends' && fw.dm === pk.with) fillFriends(); return; }
    if (pk.h === 'dm' && pk.m) {
      const me = ISO.auth.user && ISO.auth.user.id, other = pk.m.from === me ? pk.m.to : pk.m.from;
      const l = fw.hist.get(other); if (l && !l.some(x => x.id === pk.m.id)) l.push(pk.m);
      if (popFor === 'friends' && fw.dm === other) { fillFriends(); if (pk.m.from !== me) ISO.net.send({ h: 'dm_read', from: other }); return; }
      if (pk.m.from !== me) { fw.unread.set(other, (fw.unread.get(other) || 0) + 1); unreadDot(); ISO.online.toast(ISO.t('fw_dm_toast', { name: pk.name || (ISO.social.info.get(other) || {}).name || '?' })); if (popFor === 'friends' && !fw.dm) fillList(pop.querySelector('.flist2')); }
    }
  });
  // uutiset: assets/news.json [{ date, fi: { title, text }, en: { title, text } }], uusin ensin; keltainen piste = lukemattomia
  let news = null; const SEEN = 'pikselihuone.newsSeen';
  const newest = () => news && news.length ? news.map(n => String(n.date)).sort().pop() : '';
  const CAL = '<svg viewBox="0 0 14 14" aria-hidden="true" shape-rendering="crispEdges"><path fill="#aebbd0" d="M3 0h2v2H3zM9 0h2v2H9zM1 2h12v12H1zm1 4v7h10V6z"/><path fill="#aebbd0" d="M3 7h2v2H3zM6 7h2v2H6zM9 7h2v2H9zM3 10h2v2H3zM6 10h2v2H6z"/></svg>';
  async function loadNews() { try { news = await (await fetch('assets/news.json', { cache: 'no-cache' })).json(); } catch (e) { news = null; } newsDot(); }
  function newsDot() { let seen = ''; try { seen = localStorage.getItem(SEEN) || ''; } catch (e) { /* - */ } ndot.hidden = !(newest() > seen); }
  // ---- uutisikkuna: assets/ui/news/uutiset_ikkuna.png SELLAISENAAN (ei rajattu tai muokattu tiedosto) ----
  // Selain piirtää kuvan alueet kankaalle ikkunan kokoon: kulmat ja otsikon kuvake ennallaan, keskiosat venyvät,
  // osoitinkärki siirtyy Uutiset-napin kohdalle. Otsikon oikean reunan ruutukuvio peittyy tasaisella sinisellä
  // (otsikon oikea pää otetaan vasta kuvion jälkeen). Mitat ovat kuvan pikseleitä.
  const FR = {
    news: { src: 'assets/ui/news/uutiset_ikkuna.png', k: 0.2, btn: () => newsBtn,
      x0: 82, xL: 400, xM0: 420, xM1: 640, x1: 1366, xRh: 1290, xN: 1100, hM0: 420, hM1: 1098, xRb: 1300, clean: [1140, 168, 1326, 256],
      y0: 103, yH: 322, yP: 420, yM1: 820, yB: 880, yBody: 951, y1: 993, px0: 664, px1: 786 },
    // kaverilista: kehys samasta kuvasta kuin uutiset (värit täsmäävät), otsikon lapset kaverilista2.png:stä
    friends: { src: 'assets/ui/news/uutiset_ikkuna.png', k: 0.22, btn: () => (fw.from === 'add' ? addBtn : listBtn),
      x0: 82, xL: 400, xLh: 150, xM0: 420, xM1: 640, x1: 1366, xRh: 1290, xN: 1100, hM0: 420, hM1: 1098, xRb: 1300, clean: [1140, 168, 1326, 256],
      y0: 103, yH: 312, yP: 318, yM1: 328, yB: 892, yBody: 951, y1: 993, px0: 664, px1: 786,
      icon: { src: 'assets/ui/friends/kaverilista2.png', box: [150, 120, 222, 176], x0: 81, y0: 104, bg: [450, 1100] } } };
  const frImg = {};
  const imgLoad = src => frImg[src] || (frImg[src] = new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; }));
  // Ikkunan kehys piirretään kuvasta sellaisenaan: kulmat ja kuvake ennallaan, keskiosat venyvät, kärki napin kohdalle,
  // otsikon oikean reunan ruutukuvio jää pois (otsikon oikea pää otetaan kuvion jälkeen). Kuvatiedostoa ei muuteta.
  // Otsikon ruutukuvio pois: muistiin kopio kuvasta, jossa kuvion alue täytetään rivi kerrallaan otsikon omalla
  // liukuvärillä (alueen vasemman ja oikean reunan välillä). Kuvatiedostoa ei muuteta.
  const cleanCache = {};
  async function cleanFrame(F) {
    if (!F.clean) return imgLoad(F.src);
    if (cleanCache[F.src]) return cleanCache[F.src];
    const im = await imgLoad(F.src); if (!im) return null;
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    // ruutujen pikselit pois: joka riville sovitetaan tasainen liukuväri (2. asteen käyrä, kirkkaat ruudut ohitetaan),
    // ruutujen kohdat (ja reunat) korvataan sillä, ja käyrät tasoitetaan pystysuunnassa – muut pikselit ennallaan
    const [x0, y0, x1, y1] = F.clean, w = x1 - x0, h = y1 - y0, d = g.getImageData(x0, y0, w, h), p = d.data;
    const fit2 = (xs, ys) => { let s0 = 0, s1 = 0, s2 = 0, s3 = 0, s4 = 0, t0 = 0, t1 = 0, t2 = 0;
      for (let i = 0; i < xs.length; i++) { const x = xs[i] / w, y = ys[i], x2 = x * x; s0++; s1 += x; s2 += x2; s3 += x2 * x; s4 += x2 * x2; t0 += y; t1 += x * y; t2 += x2 * y; }
      const M = [[s4, s3, s2], [s3, s2, s1], [s2, s1, s0]], v = [t2, t1, t0], det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
      const D = det(M) || 1, col = (k) => det(M.map((r, i) => r.map((q, j) => j === k ? v[i] : q))) / D; const a = col(0), b = col(1), c0 = col(2);
      return x => { const t = x / w; return a * t * t + b * t + c0; }; };
    const fits = [], masks = [];
    for (let y = 0; y < h; y++) {
      const px = (x, ch) => p[(y * w + x) * 4 + ch]; let keep = new Array(w).fill(true), f = null;
      for (let it = 0; it < 4; it++) {
        const xs = [], cs = [[], [], []]; for (let x = 0; x < w; x++) if (keep[x]) { xs.push(x); for (let ch = 0; ch < 3; ch++) cs[ch].push(px(x, ch)); }
        if (xs.length < 6) break;
        f = [0, 1, 2].map(ch => fit2(xs, cs[ch]));
        keep = keep.map((_, x) => (px(x, 0) - f[0](x)) + (px(x, 1) - f[1](x)) + (px(x, 2) - f[2](x)) < 18);
      }
      const bad = keep.map(k => !k), bad2 = bad.map((b, x) => b || bad[x - 1] || bad[x + 1] || bad[x - 2] || bad[x + 2]);
      fits.push(f); masks.push(bad2);
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (masks[y][x] && fits[y]) {
      const i = (y * w + x) * 4;
      for (let ch = 0; ch < 3; ch++) { let sum = 0, n = 0; for (let k = -2; k <= 2; k++) { const fy = fits[y + k]; if (fy) { sum += fy[ch](x); n++; } } p[i + ch] = Math.max(0, Math.min(255, Math.round(sum / n))); }
    }
    g.putImageData(d, x0, y0);
    return (cleanCache[F.src] = c);
  }
  // otsikon kuvake toisesta kuvasta: vain kuvakkeen pikselit (otsikon tausta jää pois), muistissa, tiedostoa ei muuteta
  const iconCache = {};
  async function iconOf(I) {
    if (iconCache[I.src]) return iconCache[I.src];
    const im = await imgLoad(I.src); if (!im) return null;
    const [bx, by, bw, bh] = I.box, c = document.createElement('canvas'); c.width = bw; c.height = bh;
    const g = c.getContext('2d'); g.drawImage(im, bx, by, bw, bh, 0, 0, bw, bh);
    const row = document.createElement('canvas'); row.width = I.bg[1] - I.bg[0]; row.height = bh;
    const rg = row.getContext('2d'); rg.drawImage(im, I.bg[0], by, row.width, bh, 0, 0, row.width, bh);
    const rd = rg.getImageData(0, 0, row.width, bh).data, d = g.getImageData(0, 0, bw, bh);
    for (let y = 0; y < bh; y++) {
      let r = 0, gg = 0, b = 0; for (let x = 0; x < row.width; x++) { const i = (y * row.width + x) * 4; r += rd[i]; gg += rd[i + 1]; b += rd[i + 2]; }
      r /= row.width; gg /= row.width; b /= row.width;
      for (let x = 0; x < bw; x++) { const i = (y * bw + x) * 4, p = d.data;
        if (Math.abs(p[i] - r) + Math.abs(p[i + 1] - gg) + Math.abs(p[i + 2] - b) < 70) p[i + 3] = 0; }
    }
    g.putImageData(d, 0, 0); return (iconCache[I.src] = c);
  }
  async function frame(kind) {
    const F = FR[kind], im = await cleanFrame(F); if (!im || popFor !== kind) return;
    const dpr = Math.min(3, window.devicePixelRatio || 1), W = pop.offsetWidth, H = pop.offsetHeight, k = F.k;
    const c = document.createElement('canvas'); c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    const S = v => v * k * dpr, cw = c.width, ch = c.height, lw = S(F.xL - F.x0);
    // rivi: lähteen y-väli, kohteen y ja korkeus, oikean pään alku, vasemman pään loppu
    // xN: oikean pään eteen luonnollisen kokoinen siirtymä (otsikon liukuväri tummuu oikeaa reunaa kohti)
    const band = (sy0, sy1, dy, dh, xR, xLx = F.xL, xN = xR, m0 = F.xM0, m1 = F.xM1) => {
      const lw2 = S(xLx - F.x0), rw = S(F.x1 - xN), mw = cw - lw2 - rw; if (mw <= 0) return;
      for (const [sx0, sx1, dx, dw] of [[F.x0, xLx, 0, lw2], [m0, m1, lw2, mw], [xN, F.x1, lw2 + mw, rw]]) g.drawImage(im, sx0, sy0, sx1 - sx0, sy1 - sy0, dx, dy, dw, dh);
    };
    const hh = S(F.yH - F.y0), ph = S(F.yP - F.yH), bh = S(F.yBody - F.yB), mh = ch - hh - ph - S(F.y1 - F.yB);
    if (mh <= 0) return;
    // otsikon oikea pää viistettyine kulmineen kokonaan (ruutukuvio on jo poistettu muistissa olevasta kopiosta);
    // xLh: otsikon vasen pää vain reunaan asti (kuvan oma kuvake jää pois, tilalle oma kuvake)
    const xLh = F.xLh || F.xL;
    band(F.y0, F.yH, 0, hh, F.xRh, xLh, Math.min(F.xRh, F.xN || F.xRh), F.hM0 || F.xM0, F.hM1 || F.xM1);
    band(F.yH, F.yP, hh, ph, F.xRb); band(F.yP, F.yM1, hh + ph, mh, F.xRb); band(F.yB, F.yBody, hh + ph + mh, bh, F.xRb);
    const r = F.btn().getBoundingClientRect(), pr = pop.getBoundingClientRect(), pw = S(F.px1 - F.px0), rwb = S(F.x1 - F.xRb);
    const tip = Math.min(Math.max((r.left + r.width / 2 - pr.left) * dpr, lw + pw / 2), cw - rwb - pw / 2);
    g.drawImage(im, F.px0, F.yB, F.px1 - F.px0, F.y1 - F.yB, tip - pw / 2, hh + ph + mh, pw, S(F.y1 - F.yB));
    if (F.icon) { const ic = await iconOf(F.icon); if (ic && popFor === kind) { const I = F.icon; g.drawImage(ic, S(I.box[0] - I.x0), S(I.box[1] - I.y0), S(I.box[2]), S(I.box[3])); } }
    if (popFor !== kind) return;
    pop.style.backgroundImage = `url(${c.toDataURL()})`;
  }
  async function openNews() {
    show('news', newsBtn, `<h3>${esc(ISO.t('fb_news'))}</h3><div class="scroll"></div>`);
    const redo = () => { if (popFor === 'news') { place(newsBtn); frame('news'); } };
    const box = pop.querySelector('.scroll');
    if (!news) await loadNews();
    if (popFor !== 'news') return;
    if (!news) { box.innerHTML = `<div class="st">${esc(ISO.t('n_fail'))}</div>`; redo(); return; }
    try { localStorage.setItem(SEEN, newest()); } catch (e) { /* - */ } newsDot();
    const items = [...news].sort((a, b) => String(b.date).localeCompare(String(a.date)));
    box.innerHTML = items.length ? items.map(n => { const t = n[ISO.LANG] || n.fi || {}; const d = new Date(n.date);
      return `<article class="news"><time datetime="${esc(n.date)}">${CAL}${esc(isNaN(d) ? n.date : d.toLocaleDateString(ISO.LANG === 'fi' ? 'fi-FI' : 'en-GB'))}</time><h4>${esc(t.title || '')}</h4><p>${esc(t.text || '')}</p></article>`; }).join('')
      : `<div class="st">${esc(ISO.t('n_empty'))}</div>`;
    redo();
  }
  listBtn.addEventListener('click', () => popFor === 'friends' && fw.from === 'list' ? closePop() : openFriends('friends', 'list'));
  newsBtn.addEventListener('click', () => popFor === 'news' ? closePop() : openNews());
  shopBtn.addEventListener('click', () => { closePop(); if (ISO.market) ISO.market.open('market'); });
  addBtn.addEventListener('click', () => popFor === 'friends' && fw.from === 'add' ? closePop() : openFriends('req', 'add'));
  gearBtn.addEventListener('click', () => popFor === 'gear' ? closePop() : openGear());
  addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) closePop(); });
  addEventListener('pointerdown', e => { if (!pop.hidden && !pop.contains(e.target) && !bar.contains(e.target)) closePop(); }, true);
  addEventListener('resize', () => { closePop(); layout(); paging(); });
  if (window.ResizeObserver) new ResizeObserver(() => paging()).observe(area);

  // ---- kaveri tuli paikalle: pieni ilmoitus alapalkin yläpuolella ----
  let toastT = 0;
  function cameOnline(name) {
    toast.innerHTML = '<span class="dot"></span><span></span>'; toast.lastChild.textContent = ISO.t('fb_came', { name });
    const cb = document.getElementById('chatBar'), top = cb ? cb.getBoundingClientRect().top : innerHeight - 120;
    toast.style.bottom = Math.round(innerHeight - top + 8) + 'px';
    toast.classList.remove('hide'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.add('hide'), ISO.FBAR.toastMs);
  }
  ISO.net.on(pk => {
    if (pk.h === 'f_on' && pk.on && ISO.social.friends.get(pk.id) === 'ok') { const f = ISO.social.info.get(pk.id); if (f && ISO.online && ISO.online.active) cameOnline(f.name); }
    if (pk.h === 'px_room' || pk.h === 'px_join' || pk.h === 'px_left' || pk.h === '_closed') setTimeout(sync, 0);
  });

  // ---- näkyvyys ja paikka ----
  function layout() {
    const on = !bar.hidden; document.documentElement.style.setProperty('--fbar', on ? (bar.offsetHeight + 8) + 'px' : '0px');
    if (ISO.chat && ISO.chat.layout) ISO.chat.layout();
  }
  function texts() {
    const lab = (b, k) => { b.setAttribute('aria-label', ISO.t(k)); b.title = ISO.t(k); };
    lab(listBtn, 'fb_open_list'); lab(shopBtn, 'mk_tab_market'); lab(newsBtn, 'fb_news'); lab(addBtn, 'fb_req_title'); lab(gearBtn, 'fb_settings'); lab(prevBtn, 'fb_prev'); lab(nextBtn, 'fb_next');
    track.setAttribute('aria-label', ISO.t('fb_list'));
  }
  function sync() {
    const on = !!(ISO.online && ISO.online.active);
    if (bar.hidden === on) { bar.hidden = !on; if (!on) closePop(); layout(); if (on && !news) loadNews(); }
    if (on) { render(); if (popFor === 'friends') { const n = friendsSorted().length, ins = [...ISO.social.friends.values()].filter(x => x === 'in').length;
      pop.querySelector('h3').textContent = ISO.t('fb_count', { n }); const t0 = pop.querySelector('.ft[data-t=friends] span'); if (t0) t0.textContent = ISO.t('fb_count', { n });
      const rq = pop.querySelector('.ft[data-t=req]'); if (rq) { let b = rq.querySelector('.nb'); if (ins && !b) { b = document.createElement('b'); b.className = 'nb'; rq.appendChild(b); } if (b) { if (ins) b.textContent = ins > 9 ? '9+' : ins; else b.remove(); } }
      if (fw.dm) fillFriends(); else fillList(pop.querySelector('.flist2')); } }
  }
  texts(); ISO.onLang(() => { texts(); render(); if (popFor === 'friends') { const d = fw.dm; openFriends(); if (d) openDm(d); } else if (popFor === 'gear') openGear(); else if (popFor === 'news') openNews(); });
  ISO.social.onChange(sync);
  const prevLogout = ISO.auth.logout; ISO.auth.logout = () => { prevLogout(); setTimeout(sync, 0); };
  ISO.friendbar = { openFriends, openDm, el: bar, render, sync, closePop, paging, get popFor() { return popFor; }, get first() { return first; }, get perPage() { return perPage; } };
})(window.ISO = window.ISO || {});
