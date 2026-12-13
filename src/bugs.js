/* Automaattinen bugiloki: peli ilmoittaa omista virheistään palvelimelle (bug_report), ja ylläpito näkee ne asetuksista.
 * Kerätään: selaimen JavaScript-virheet ja käsittelemättömät lupaukset, pelin omien tiedostojen latausvirheet,
 * palvelimen virhevastaukset ja käyttöliittymän aikakatkaisut (ISO.bugs.report). Ei koskaan salasanoja, viestejä
 * tai lomakkeiden sisältöä: vain virheteksti, lyhennetty pino, sivu, pelin versio / selain lyhyesti ja huone.
 * Yhteys (net): pitkät katkot (≥ 15 s, sivu näkyvissä ja verkko päällä), toistuva katkeilu (3 katkoa 10 minuutissa),
 *   uudelleenyhdistyksestä luopuminen, kirjautumisen tai huoneeseen menon epäonnistuminen yhteyden takia ja hidas
 *   palvelin (vastausaika yli 2 s). Ei kirjata: puhelin lukossa / välilehti taustalla, laitteen netti poissa,
 *   palvelimen päivitys, huolto, väärä salasana tms. käyttäjän omat virheet.
 * Nopeus (perf): peli pyörii näkyvissä ollessaan alle 12 kuvaa sekunnissa 15 sekunnin ajan.
 * Sama virhe lähetetään korkeintaan kerran 10 minuutissa, ja yhdestä istunnosta enintään 30 ilmoitusta.
 * Lähettämättömät ilmoitukset säilyvät laitteessa (myös sivun uudelleenlatauksen yli) ja lähtevät, kun yhteys palaa. */
(function (ISO) {
  'use strict';
  const QK = 'pikselihuone.bugq';
  const queue = (() => { try { const q = JSON.parse(localStorage.getItem(QK) || '[]'); return Array.isArray(q) ? q.filter(x => x && x.h === 'bug_report').slice(-30) : []; } catch (e) { return []; } })();
  const keep = () => { try { if (queue.length) localStorage.setItem(QK, JSON.stringify(queue.slice(-30))); else localStorage.removeItem(QK); } catch (e) { /* - */ } };
  const sent = new Map(); let total = 0;
  const ORIGIN = location.origin;
  const clip = (s, n) => String(s == null ? '' : s).slice(0, n);
  // pinon rivit lyhyemmiksi: oma osoite pois, ettei loki täyty pitkistä poluista
  const tidy = st => clip(String(st || '').split(ORIGIN).join(''), 2000);
  function client() {
    const ua = navigator.userAgent || '';
    const os = /iPhone|iPad/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'muu';
    const br = /Edg\//.test(ua) ? 'Edge' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /FxiOS|Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'muu';
    return clip(`web ${os} ${br} ${innerWidth}×${innerHeight}@${window.devicePixelRatio || 1}` + (ISO.LANG ? ' ' + ISO.LANG : ''), 200);
  }
  function room() { try { const r = ISO.app && ISO.app.renderer && ISO.app.renderer.room; return r ? clip(r.name || r.id || '', 40) : null; } catch (e) { return null; } }
  function report(kind, msg, detail) {
    msg = clip(msg, 300).trim(); if (!msg) return;
    if (/^Script error\.?$/i.test(msg) || /ResizeObserver loop/i.test(msg)) return;   // ei tietoa (vieras skripti) / selaimen harmiton varoitus
    const key = kind + '|' + msg + (kind === 'net' || kind === 'perf' ? '' : '|' + clip(detail, 200)), now = Date.now();
    if (sent.has(key) && now - sent.get(key) < 600000) return;
    if (total >= 30) return;
    sent.set(key, now); total++;
    queue.push({ h: 'bug_report', kind, msg, detail: detail ? tidy(detail) : undefined, page: clip(location.pathname, 200), client: client(), room: room() || undefined });
    if (queue.length > 30) queue.splice(0, queue.length - 30);
    keep(); flush();
  }
  function flush() {
    const ok = ISO.net && ISO.auth && ISO.auth.user && ISO.online && ISO.online.active;
    if (!ok) return;
    if (!ISO.net.open) return;
    const n = queue.length;
    while (queue.length) { try { ISO.net.send(queue[0]); queue.shift(); } catch (e) { break; } }
    if (n !== queue.length) keep();
  }
  setInterval(flush, 3000);
  addEventListener('error', e => {
    const t = e.target;
    if (t && t !== window && (t.src || t.href)) {   // tiedoston lataus epäonnistui (vain pelin omat tiedostot)
      const u = String(t.src || t.href); if (!u.startsWith(ORIGIN) || u.startsWith('data:')) return;
      report('resource', 'Lataus epäonnistui: ' + clip(u.slice(ORIGIN.length), 200), t.tagName); return;
    }
    if (e.filename && !String(e.filename).startsWith(ORIGIN)) return;   // selainlaajennukset ym.
    report('js', e.message || 'virhe', (e.error && e.error.stack) || `${clip(e.filename, 200).split(ORIGIN).join('')}:${e.lineno}:${e.colno}`);
  }, true);
  addEventListener('unhandledrejection', e => { const r = e.reason; report('promise', (r && r.message) || String(r), r && r.stack); });

  /* ---------- Yhteys ja nopeus ---------- */
  const NETW = { longMs: 15000, maxMs: 6 * 60000, burst: 3, burstMs: 10 * 60000, slowMs: 2000, fps: 12, fpsWindows: 3 };
  const why = (code, reason) => code === 4900 || reason === 'no_reply' ? 'palvelin ei vastannut' : code === 1006 ? 'yhteys katkesi yllättäen' : code === 1011 ? 'palvelimen virhe' : code === 1000 || code === 1001 ? 'yhteys suljettiin' : 'koodi ' + code;
  let drop = null, lastRestart = 0, drops = [], rtts = [], serverVer = '', hiddenAt = 0, shownAt = 0;
  // Ei kirjata: sivu taustalla nyt tai äskettäin (iOS/Android katkaisee taustalla olevan yhteyden ja ilmoittaa siitä vasta,
  // kun sivu palaa näkyviin), laitteen netti poissa, palvelimen uudelleenkäynnistys tai uusi versio (Fly-julkaisu).
  const quiet = () => { const now = Date.now(); return document.visibilityState !== 'visible' || now - hiddenAt < 30000 || now - shownAt < 5000 || navigator.onLine === false || now - lastRestart < 3 * 60000; };
  document.addEventListener('visibilitychange', () => { const now = Date.now(); if (document.visibilityState !== 'visible') { hiddenAt = now; if (drop) drop.skip = true; } else { shownAt = now; hiddenAt = now; } });
  addEventListener('pagehide', () => { hiddenAt = Date.now(); if (drop) drop.skip = true; });
  addEventListener('offline', () => { if (drop) drop.skip = true; });
  function netPacket(pk) {
    if (pk.h === 'restart' || pk.h === 'restart_soon') { lastRestart = Date.now(); return; }
    if (pk.h === 'welcome') {   // palvelimen versio vaihtui katkon aikana = julkaisu, ei vika
      const v = String(pk.ver || ''); if (serverVer && v && v !== serverVer) { lastRestart = Date.now(); drops = []; if (drop) drop.skip = true; } if (v) serverVer = v; return;
    }
    if (pk.h === '_closed') {
      const live = ISO.online && ISO.online.active, normal = [4002, 4003, 4004, 1012].includes(pk.code) || pk.reason === 'logged_out' || pk.reason === 'restart' || /somewhere else/i.test(pk.reason || '');
      if (drop) { drop.tries++; return; }
      if (!live) return;
      if (normal) { if (pk.code === 1012 || pk.reason === 'restart') lastRestart = Date.now(); return; }
      drop = { at: Date.now(), code: pk.code, reason: pk.reason || '', tries: 0, skip: quiet() };
      return;
    }
    if (pk.h === 'auth_ok' && drop) {
      // arvio vasta kun yhteys palasi: silloin tiedetään, oliko kyse julkaisusta tai taustalla olosta
      const d = drop, ms = Date.now() - d.at; drop = null;
      if (!d.skip && !quiet()) {
        const now = Date.now(); drops = drops.filter(t => now - t < NETW.burstMs); drops.push(d.at);
        if (drops.length >= NETW.burst) { report('net', 'Yhteys katkeilee toistuvasti', `${drops.length} katkoa ${Math.round(NETW.burstMs / 60000)} minuutissa, viimeisin: ${why(d.code, d.reason)}`); drops = []; }
      }
      if (!d.skip && !quiet() && ms >= NETW.longMs && ms <= NETW.maxMs) report('net', `Pitkä yhteyskatko (${why(d.code, d.reason)})`, `kesto ${Math.round(ms / 1000)} s, uusia yrityksiä ${d.tries + 1}, koodi ${d.code}${d.reason ? ' ' + clip(d.reason, 40) : ''}`);
      return;
    }
    if (pk.h === 'pong' && typeof pk.t === 'number' && document.visibilityState === 'visible') {
      rtts.push(Date.now() - pk.t); if (rtts.length > 6) rtts.shift();
      if (rtts.length === 6) { const m = [...rtts].sort((a, b) => a - b)[3]; if (m > NETW.slowMs) { report('net', 'Hidas yhteys palvelimeen', `vastausaika ${m} ms (6 viimeistä: ${rtts.join(', ')})`); rtts = []; } }
    }
  }
  // peli pätkii: kuvia sekunnissa 5 s jaksoissa, vain sivun ollessa näkyvissä (taustalla selain hidastaa tarkoituksella)
  { let frames = 0, t0 = performance.now(), low = 0;
    const tick = now => { frames++; if (now - t0 >= 5000) {
      const fps = frames * 1000 / (now - t0); frames = 0; t0 = now;
      if (document.visibilityState === 'visible' && ISO.online && ISO.online.active && fps < NETW.fps) { if (++low >= NETW.fpsWindows) { low = 0; report('perf', 'Peli pyörii hitaasti', `${fps.toFixed(1)} kuvaa/s ${NETW.fpsWindows * 5} s ajan`); } }
      else low = 0;
    } requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    document.addEventListener('visibilitychange', () => { frames = 0; t0 = performance.now(); low = 0; }); }

  /* ---------- Ylläpito: bugiloki (vain audit_read tai staff_admin; palvelin tarkistaa joka pyynnön) ---------- */
  Object.assign(ISO.T.fi, { bg_admin: 'Ylläpito', bg_log: 'Bugiloki', bg_log_n: 'Bugiloki ({n} uutta)', bg_market: 'Kaupan ylläpito', bg_open: 'Avoimet', bg_fixed: 'Korjatut',
    bg_none_open: 'Ei avoimia bugeja.', bg_none_fixed: 'Ei korjattuja bugeja.', bg_seen: 'Nähty', bg_fix: 'Korjattu', bg_reopen: 'Avaa uudelleen', bg_new: 'Uusi', bg_st_seen: 'Nähty', bg_st_fixed: 'Korjattu',
    bg_times: '{n}×', bg_players: '{n} pelaajaa', bg_player1: '1 pelaaja', bg_last: 'viimeksi {t}', bg_first: 'Ensimmäinen kerta {t}', bg_who: 'Pelaaja {n}', bg_room: 'Huone {r}', bg_page: 'Sivu {p}',
    bg_client: 'Laite {c}', bg_marked: '{s}: {n}, {t}', bg_server: 'palvelin', bg_refresh: 'Päivitä', bg_close: 'Sulje', bg_details: 'Tiedot', bg_toast: 'Uusi bugi: {m}', bg_err: 'Toiminto epäonnistui ({c}).',
    bg_k_js: 'JS-virhe', bg_k_promise: 'JS-virhe', bg_k_resource: 'Lataus', bg_k_server: 'Palvelin', bg_k_ui: 'Käyttöliittymä', bg_k_net: 'Yhteys', bg_k_perf: 'Nopeus' });
  Object.assign(ISO.T.en, { bg_admin: 'Admin', bg_log: 'Bug log', bg_log_n: 'Bug log ({n} new)', bg_market: 'Market admin', bg_open: 'Open', bg_fixed: 'Fixed',
    bg_none_open: 'No open bugs.', bg_none_fixed: 'No fixed bugs.', bg_seen: 'Seen', bg_fix: 'Fixed', bg_reopen: 'Reopen', bg_new: 'New', bg_st_seen: 'Seen', bg_st_fixed: 'Fixed',
    bg_times: '{n}×', bg_players: '{n} players', bg_player1: '1 player', bg_last: 'last {t}', bg_first: 'First seen {t}', bg_who: 'Player {n}', bg_room: 'Room {r}', bg_page: 'Page {p}',
    bg_client: 'Device {c}', bg_marked: '{s}: {n}, {t}', bg_server: 'server', bg_refresh: 'Refresh', bg_close: 'Close', bg_details: 'Details', bg_toast: 'New bug: {m}', bg_err: 'Action failed ({c}).',
    bg_k_js: 'JS error', bg_k_promise: 'JS error', bg_k_resource: 'Loading', bg_k_server: 'Server', bg_k_ui: 'Interface', bg_k_net: 'Connection', bg_k_perf: 'Speed' });
  const api = { report, flush, openLog() {}, closeLog() {}, isStaff: () => false, count: () => 0,
    get staff() { return api.isStaff(); }, get newCount() { return api.count(); }, get pending() { return queue.length; } };
  ISO.bugs = api; api.NETW = NETW;   // rajat (testit voivat muuttaa)
  function setup() {
  const css = `#bugWin{position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:rgba(5,10,18,.55);font:14px 'Ubuntu',system-ui,sans-serif;color:#eef2f8}
    #bugWin[hidden]{display:none!important}
    #bugWin .bw{width:min(560px,calc(100% - 16px));max-height:calc(100% - 24px - env(safe-area-inset-bottom));display:flex;flex-direction:column;box-sizing:border-box;border-radius:12px;background:#141a28;border:1px solid #4a5f86;box-shadow:0 8px 30px rgba(0,0,0,.55)}
    #bugWin header{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid #2e3850}
    #bugWin h3{flex:1;margin:0;font-size:17px}
    #bugWin .x,#bugWin .rf{height:32px;min-width:32px;padding:0 10px;font-size:13px}
    #bugWin .tabs{display:flex;gap:6px;padding:8px 12px 0}
    #bugWin .tabs button{flex:1;height:34px;font-size:13px}#bugWin .tabs button.on{background:linear-gradient(#3a6ea6,#2c5a8c);border-color:#7fb4e2}
    #bugWin .list{overflow-y:auto;padding:8px 12px 12px;flex:1;min-height:120px}
    #bugWin .empty{color:#9fb0c8;text-align:center;padding:30px 0}
    #bugWin .bug{border:1px solid #2f3b55;border-radius:10px;background:#1a2234;padding:9px 10px;margin:0 0 8px}
    #bugWin .bug.new{border-color:#d4a64a;box-shadow:inset 3px 0 0 #eac76b}
    #bugWin .top{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12px;color:#9fb0c8}
    #bugWin .k{padding:1px 7px;border-radius:6px;background:#2a3550;color:#cfe0f5;font-weight:700}
    #bugWin .k.server{background:#5a2b33;color:#ffd5da}#bugWin .k.ui{background:#2d4a3a;color:#cff3dc}#bugWin .k.resource{background:#4a4228;color:#f6e7b4}#bugWin .k.net{background:#24405e;color:#cfe6ff}#bugWin .k.perf{background:#45305e;color:#ead8ff}
    #bugWin .s{margin-left:auto;font-weight:700}#bugWin .s.new{color:#eac76b}#bugWin .s.seen{color:#8fc8ff}#bugWin .s.fixed{color:#55cd8b}
    #bugWin .msg{margin:5px 0 3px;font-weight:700;word-break:break-word}
    #bugWin .meta{font-size:12px;color:#b9c9d9}
    #bugWin details{margin-top:6px;font-size:12px;color:#b9c9d9}#bugWin summary{cursor:pointer;color:#8fc8ff}
    #bugWin pre{white-space:pre-wrap;word-break:break-all;margin:6px 0 0;padding:6px;border-radius:6px;background:#0d1320;color:#d8e2ee;font:11px ui-monospace,Menlo,monospace;max-height:180px;overflow:auto}
    #bugWin .acts{display:flex;gap:6px;margin-top:8px}#bugWin .acts button{height:32px;padding:0 12px;font-size:13px}
    #bugWin .acts .fx{background:linear-gradient(#36a05e,#2a8049);border-color:#6fbf8a}
    #bugWin .say{min-height:18px;padding:0 12px 8px;color:#e76a70;font-size:12px}
    #fbar .gear .bdot{position:absolute;top:3px;right:3px;width:10px;height:10px;border-radius:50%;background:#e76a70;border:2px solid #1a2030}
    #fbar .gear .bdot[hidden]{display:none}`;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  const win = Object.assign(document.createElement('div'), { id: 'bugWin', hidden: true });
  win.setAttribute('role', 'dialog'); win.setAttribute('aria-modal', 'true');
  win.innerHTML = `<div class="bw"><header><h3></h3><button type="button" class="pbtn rf"></button><button type="button" class="pbtn x">✕</button></header>` +
    `<div class="tabs"><button type="button" class="pbtn to on"></button><button type="button" class="pbtn tf"></button></div><div class="list"></div><div class="say"></div></div>`;
  document.body.appendChild(win);
  const W = q => win.querySelector(q);
  let staff = false, openTab = true, rows = null, newCount = 0, asked = false;
  const fmt = t => { try { return new Date(t).toLocaleString(ISO.LANG === 'en' ? 'en-GB' : 'fi-FI', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return String(t); } };
  function isStaff() { const m = ISO.market && ISO.market.me; return !!(m && m.perms && (m.perms.includes('audit_read') || m.perms.includes('staff_admin'))); }
  function dot() {
    const g = document.querySelector('#fbar .gear'); if (!g) return;
    let d = g.querySelector('.bdot'); if (!d) { d = Object.assign(document.createElement('span'), { className: 'bdot' }); g.appendChild(d); }
    d.hidden = !(staff && newCount > 0);
  }
  function texts() {
    W('h3').textContent = ISO.t('bg_log'); W('.rf').textContent = ISO.t('bg_refresh'); W('.x').setAttribute('aria-label', ISO.t('bg_close'));
    W('.to').textContent = ISO.t('bg_open'); W('.tf').textContent = ISO.t('bg_fixed');
  }
  function render() {
    W('.to').classList.toggle('on', openTab); W('.tf').classList.toggle('on', !openTab);
    const box = W('.list');
    if (!rows) { box.innerHTML = '<div class="empty">…</div>'; return; }
    if (!rows.length) { box.innerHTML = `<div class="empty">${esc(ISO.t(openTab ? 'bg_none_open' : 'bg_none_fixed'))}</div>`; return; }
    box.innerHTML = rows.map(b => {
      const st = { new: 'bg_new', seen: 'bg_st_seen', fixed: 'bg_st_fixed' }[b.status];
      const meta = [ISO.t('bg_times', { n: b.count }), b.players > 1 ? ISO.t('bg_players', { n: b.players }) : b.player ? ISO.t('bg_player1') : ISO.t('bg_server'), ISO.t('bg_last', { t: fmt(b.lastAt) })];
      const info = [ISO.t('bg_first', { t: fmt(b.firstAt) })];
      if (b.player) info.push(ISO.t('bg_who', { n: b.player })); if (b.room) info.push(ISO.t('bg_room', { r: b.room }));
      if (b.page) info.push(ISO.t('bg_page', { p: b.page })); if (b.client) info.push(ISO.t('bg_client', { c: b.client }));
      if (b.statusBy) info.push(ISO.t('bg_marked', { s: ISO.t(st), n: b.statusBy, t: fmt(b.statusAt) }));
      const acts = b.status === 'fixed' ? `<button type="button" class="pbtn" data-s="seen">${esc(ISO.t('bg_reopen'))}</button>`
        : (b.status === 'new' ? `<button type="button" class="pbtn" data-s="seen">${esc(ISO.t('bg_seen'))}</button>` : '') + `<button type="button" class="pbtn fx" data-s="fixed">${esc(ISO.t('bg_fix'))}</button>`;
      return `<div class="bug ${b.status}" data-id="${b.id}"><div class="top"><span class="k ${esc(b.kind)}">${esc(ISO.t('bg_k_' + b.kind))}</span><span>${esc(meta.join(' · '))}</span><span class="s ${b.status}">${esc(ISO.t(st))}</span></div>` +
        `<div class="msg">${esc(b.message)}</div><details><summary>${esc(ISO.t('bg_details'))}</summary><div class="meta">${info.map(esc).join('<br>')}</div>${b.detail ? `<pre>${esc(b.detail)}</pre>` : ''}</details>` +
        `<div class="acts">${acts}</div></div>`;
    }).join('');
    for (const btn of box.querySelectorAll('.acts button')) btn.onclick = () => {
      const id = +btn.closest('.bug').dataset.id; W('.say').textContent = '';
      for (const x of box.querySelectorAll('.acts button')) x.disabled = true;
      ISO.net.send({ h: 'bug_mark', id, status: btn.dataset.s, open: openTab });
    };
  }
  function load() { rows = null; render(); ISO.net.send({ h: 'bug_list', open: openTab }); }
  function openLog() { if (!staff) return; texts(); win.hidden = false; W('.say').textContent = ''; load(); }
  function closeLog() { win.hidden = true; }
  W('.x').onclick = closeLog; W('.rf').onclick = load;
  W('.to').onclick = () => { openTab = true; load(); }; W('.tf').onclick = () => { openTab = false; load(); };
  win.addEventListener('click', e => { if (e.target === win) closeLog(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !win.hidden) closeLog(); });
  ISO.onLang(() => { texts(); if (!win.hidden) render(); });
  ISO.net.on(pk => {
    netPacket(pk); if (pk.h === 'auth_ok') setTimeout(flush, 500);
    switch (pk.h) {
      case 'auth_ok': staff = false; asked = false; newCount = 0; rows = null; closeLog(); dot(); return;
      case 'mk_me': staff = isStaff(); if (staff && !asked) { asked = true; ISO.net.send({ h: 'bug_list', open: true }); } dot(); return;
      case 'mk_err': if (pk.code === 'error' || pk.code === 'registry_off') report('server', 'Kaupan pyyntö epäonnistui: ' + pk.code, 'op ' + pk.op); return;
      case 'bug_list': if (pk.open) newCount = pk.list.filter(b => b.status === 'new').length; dot();
        if (!win.hidden && pk.open === openTab) { rows = pk.list; render(); } return;
      case 'bug_new': newCount++; dot(); if (ISO.online && ISO.online.toast) ISO.online.toast(ISO.t('bg_toast', { m: clip(pk.message, 60) }));
        if (!win.hidden && openTab) ISO.net.send({ h: 'bug_list', open: true }); return;
      case 'bug_err': if (!win.hidden) { W('.say').textContent = ISO.t('bg_err', { c: pk.code }); render(); } return;
    }
  });
  api.openLog = openLog; api.closeLog = closeLog; api.isStaff = () => staff; api.count = () => newCount;
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', setup); else setup();
})(window.ISO = window.ISO || {});
