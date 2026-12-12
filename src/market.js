/* Rare Market (online): kolikot, omat esineet, kauppa ja ylläpitotyökalu.
 * - Kolikkonappi vasemmassa yläkulmassa (huoneen pelaajamäärän alla) näyttää saldon ja avaa ikkunan. Välilehdet: Kauppa · Ilmoitukset ·
 *   Omat · Historia · Ylläpito (vain, jos tilillä on ylläpito-oikeuksia). Kaupassa suodatus (harvinaisuus, nimi) ja järjestys.
 * - Myynnissä näkyy hinta, palkkio ja nettosumma ennen myyntiä; osto ja lahjoitus vaativat vahvistuksen.
 * - Omat: oman esineen myynti (hinta kolikoina), myynnin peruminen ja lahjoitus toiselle pelaajalle nimellä.
 * - Kauppa: avoimet myynti-ilmoitukset; Osta veloittaa hinnan, myyjä saa hinnan miinus palkkion (oletus 5 %).
 * - Ylläpito: uusi esinetyyppi (kuva valitaan pelin huonekaluista), julkaisu, kappaleen antaminen pelaajalle, kappaleiden
 *   poisto, oikeuksien antaminen ja loki. Jokainen ylläpitotoiminto vaatii syyn ja jää pysyvästi lokiin.
 * - Säännöt tarkistaa palvelin ja tietokanta; tämä tiedosto vain näyttää ja lähettää. Pyynnöillä on satunnainen viite (ref),
 *   joten sama osto tai myynti ei toteudu kahdesti, vaikka viesti lähtisi uudelleen.
 * - Esineen kuva: pisin pelin huonekalun tunnus, jolla esinetyypin tunnus alkaa (esim. kissapatsas_kulta → kissapatsas). */
(function (ISO) {
  'use strict';
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  Object.assign(ISO.T.fi, {
    m_banner: '<i>RARE</i> & <i>LTD</i> -markkina', m_banner_sub: 'Seuraa esineiden arvoa ja hintakehitystä!', m_cats: 'Kategoriat', m_filters: 'Suodattimet',
    m_c_all: 'Kaikki kategoriat', m_c_all2: 'Kaikki', m_c_fav: 'Suosikit', m_c_up: 'Arvo nousussa', m_c_down: 'Arvo laskussa', m_rarity: 'Harvinaisuus', m_common: 'Perus',
    m_price: 'Hinta (kolikot)', m_min: 'Min', m_max: 'Max', m_order: 'Järjestys', m_refresh: 'Päivitä', m_s_value: 'Suurin arvo ensin', m_s_trend: 'Suurin nousu ensin',
    m_view_list: 'Lista', m_view_grid: 'Ruudukko', m_edition: 'Painos: {n} kpl', m_circ: 'Kierrossa: {n} kpl', m_30d: '30 päivää', m_noval: 'Ei arvoa', m_page: 'Sivu {n}',
    m_prev: 'Edellinen sivu', m_next: 'Seuraava sivu', m_first: 'Ensimmäinen sivu', m_last: 'Viimeinen sivu', m_fav_add: 'Lisää suosikkeihin', m_fav_del: 'Poista suosikeista',
    m_buy_btn: 'Osta: {p}', m_buy_sure: 'Vahvista osto: {p}', m_tab_value: 'Arvo & historia', m_tab_info: 'Tiedot', m_none_fav: 'Ei suosikkeja vielä – lisää sydämellä.', m_none_found: 'Haulla ei löytynyt esineitä.',
    m_noval2: 'Ei vielä markkina-arvoa', m_val_short: 'Arvo', m_30d_short: '30 pv', v_none2: 'Markkina-arvo muodostuu toteutuneiden kauppojen perusteella.', v_req: 'Hyväksytyt kaupat: {t}/{mt} · Erilliset kauppaparit: {p}/{mp}', v_curve_cap: 'Arvo {v} · {r}', v_name: 'Nimi', v_rarity: 'Harvinaisuus', v_serialno: 'Sarjanumero', v_edition_n: '{n} kpl', h_sold: 'Myynti', h_bought: 'Osto', h_with: 'Ostaja {o}', h_from: 'Myyjä {o}',
    v_value: 'Markkina-arvo', v_ask: 'Myyjän pyyntö', v_last: 'Viimeisin kauppahinta', v_low: 'Halvin myynti-ilmoitus', v_high: 'Korkein hyväksytty kauppa',
    v_count: 'Toteutuneet kaupat', v_count_n: '{n}', v_count_x: '{n} (+{x} ei mukana)', v_updated: 'Arvio päivitetty', v_edition: 'Painos', v_existing: 'Olemassa nyt', v_serial: 'Tämä kappale',
    v_none: 'Ei riittävästi kauppatietoja', v_none_more: '{t}/{mt} kauppaa ja {p}/{mp} ostaja–myyjä-paria viimeisen {d} päivän aikana.',
    v_stale: 'Vanhentunut', v_stale_more: 'Tuoreita kauppoja ei ole tarpeeksi: näytetään viimeisin tunnettu arvio.',
    v_common: 'Tavallisella esineellä ei ole markkina-arvoa.', v_common_short: 'Ei arvoa (Perus)', v_r7: '7 pv', v_r30: '30 pv', v_r90: '90 pv', v_rall: 'Kaikki',
    v_nochange: 'ei vertailuarvoa', v_chart_none: 'Arvokäyrä tulee näkyviin, kun arvio on muodostunut.',
    v_basis: 'Arvo on {d} päivän hyväksyttyjen kauppojen mediaani (vähintään {mt} kauppaa ja {mp} paria). Ilmoitukset, lahjat ja ylläpidon jaot eivät vaikuta.',
    v_row: 'Arvo {v}', v_row_none: 'Arvo: ei tietoja', v_chart: 'Arvokäyrä', v_tip: '{v} · {d}',
    adm_review: 'Kauppojen tarkistus', adm_trades: 'Viimeisimmät kaupat', adm_flags: 'Merkityt kaupat', adm_flag_test: 'Testikauppa', adm_flag_manip: 'Manipulointi',
    adm_flag_go: 'Merkitse', adm_no_flags: 'Ei merkintöjä.', adm_counted: 'mukana arvossa', adm_left_out: 'ei mukana arvossa', perm_market_review: 'Tarkista kaupat',
    fk_self_trade: 'Sama tili', fk_roundtrip: 'Edestakainen kauppa', fk_wash_cycle: 'Toistuva myynti', fk_pair_repeat: 'Toistuva pari', fk_pair_network: 'Tiliverkosto',
    fk_coin_funnel: 'Kolikoiden siirto', fk_price_outlier: 'Poikkeava hinta', fk_test: 'Testikauppa', fk_manipulation: 'Manipulointi',
    mk_coins: 'Kolikot', mk_open: 'Esineet ja kauppa', mk_tab_mine: 'Omat', mk_tab_market: 'Kauppa', mk_tab_admin: 'Ylläpito', mk_close: 'Sulje',
    mk_balance: '{n} kolikkoa', mk_none_items: 'Sinulla ei ole vielä esineitä.', mk_none_market: 'Kaupassa ei ole nyt mitään myynnissä.',
    mk_sell: 'Myy', mk_price: 'Hinta', mk_sell_go: 'Laita myyntiin', mk_unsell: 'Peru myynti', mk_gift: 'Lahjoita', mk_gift_to: 'Pelaajan nimi', mk_gift_go: 'Lahjoita',
    mk_on_sale: 'Myynnissä {n}', mk_in_room: 'Huoneessa', mk_buy: 'Osta', mk_own: 'Oma ilmoitus', mk_seller: 'Myyjä: {n}', mk_fee: 'Kauppamaksu {n} %',
    mk_buy_sure: 'Osta {p}?', mk_bought: 'Ostit esineen {n} hintaan {p}.', mk_listed: 'Esine on myynnissä.', mk_cancelled: 'Myynti peruttu.', mk_gifted: 'Lahjoitettu: {n}.',
    mk_sold: '{b} osti esineesi {n} – sait {g} kolikkoa.', mk_got_item: 'Sait esineen: {n} ({f})',
    mk_loading: 'Ladataan…', mk_closed_market: 'Kauppa on suljettu.',
    adm_new: 'Uusi esinetyyppi', adm_pic: 'Kuva', adm_id: 'Tunnus (pienet kirjaimet, numerot, _)', adm_name: 'Nimi', adm_rarity: 'Harvinaisuus', adm_max: 'Painoksen koko (LTD)',
    adm_reason: 'Syy (pakollinen)', adm_create: 'Luo esinetyyppi', adm_types: 'Esinetyypit', adm_release: 'Julkaise', adm_issue_to: 'Anna pelaajalle', adm_issue_go: 'Anna',
    adm_copies: 'Kappaleet', adm_remove: 'Poista', adm_remove_sure: 'Poistetaanko lopullisesti?', adm_draft: 'Luonnos', adm_released: 'Julkaistu', adm_issued: 'Jaettu {n}',
    adm_perms: 'Oikeudet', adm_perm_player: 'Pelaaja', adm_perm_give: 'Anna oikeus', adm_perm_take: 'Poista oikeus', adm_log: 'Loki', adm_done: 'Tehty.', adm_none: 'Ei esinetyyppejä vielä.',
    adm_no_copies: 'Ei kappaleita.', adm_owner: 'Omistaja {n}',
    perm_item_define: 'Luo esinetyyppejä', perm_item_release: 'Julkaise', perm_item_issue: 'Jaa kappaleita', perm_item_transfer: 'Siirrä kappaleita', perm_item_remove: 'Poista kappaleita',
    perm_audit_read: 'Lue loki', perm_staff_admin: 'Anna oikeuksia',
    me_not_owner: 'Esine ei ole sinun.', me_item_busy: 'Esine on jo myynnissä tai huoneessa.', me_no_coins: 'Kolikot eivät riitä.', me_bad_price: 'Tarkista hinta (1–1 000 000).',
    me_listing_closed: 'Ilmoitus ei ole enää voimassa.', me_own_listing: 'Et voi ostaa omaa esinettäsi.', me_no_player: 'Pelaajaa ei löytynyt.', me_same_owner: 'Esine on jo hänen.',
    me_no_permission: 'Ei oikeutta.', me_reason_required: 'Kirjoita syy (vähintään 3 merkkiä).', me_not_released: 'Esinetyyppiä ei ole julkaistu.', me_edition_full: 'Painos on täynnä.',
    me_exists: 'Tunnus on jo käytössä.', me_bad_def: 'Tarkista esineen tiedot.', me_market_closed: 'Kauppa on suljettu.', me_registry_off: 'Esinepalvelu ei ole nyt käytössä.',
    me_item_removed: 'Esine on poistettu.', me_no_item: 'Esinettä ei löytynyt.', me_no_listing: 'Ilmoitusta ei löytynyt.', me_release_fixed: 'Jo julkaistu.', me_not_logged_in: 'Kirjaudu sisään.',
    me_ref_used: 'Pyyntö on jo käsitelty.', me_error: 'Jokin meni vikaan – yritä uudelleen.',
    me_self_grant: 'Et voi muuttaa omia oikeuksiasi.', me_reason_too_short: 'Kirjoita tarkempi syy (vähintään 10 merkkiä).',
    mk_tab_listings: 'Ilmoitukset', mk_tab_hist: 'Historia', mk_none_listings: 'Sinulla ei ole esineitä myynnissä.', mk_none_hist: 'Ei vielä kauppoja.',
    mk_f_all: 'Kaikki', mk_f_search: 'Hae nimellä', mk_s_new: 'Uusimmat ensin', mk_s_cheap: 'Halvin ensin', mk_s_dear: 'Kallein ensin',
    mk_net: 'Hinta {p} · kauppamaksu {f} · saat {n}', mk_l_price: 'Myyntihinta', mk_l_fee: 'Kauppamaksu', mk_l_net: 'Sinulle jää', mk_pick: 'Valitse esine', mk_confirm_buy: 'Vahvista osto', mk_buy_what: '{n} {s} hintaan {p}. Saldosi jälkeen: {b}.', mk_cancel: 'Peruuta',
    mk_gift_warn: 'Lahjoitus on pysyvä: esine siirtyy pelaajalle {to} etkä saa sitä takaisin.', mk_gift_confirm: 'Vahvista lahjoitus',
    me_price_changed: 'Hinta muuttui juuri – tarkista uusi hinta.', mk_reprice: 'Muuta hintaa', mk_reprice_go: 'Tallenna hinta', mk_repriced: 'Hinta muutettu: {p}.',
    mk_sug_last: 'Viimeisin kauppa {p}', mk_sug_low: 'Halvin myynnissä {p}', mk_card_owner: 'Omistaja', mk_card_where: 'Sijainti', mk_card_last: 'Viimeisin kauppahinta',
    mk_card_low: 'Halvin myynnissä', mk_card_sales: 'Toteutuneet kaupat', mk_card_none: '–', mk_card_hist: 'Omistushistoria', mk_card_note: 'Luvut ovat toteutuneita kauppoja ja avoimia ilmoituksia, eivät arvioita.',
    loc_inventory: 'Tavaraluettelossa', loc_listing: 'Myynnissä {p}', loc_room: 'Huoneessa', loc_removed: 'Poistettu',
    hk_issue: 'Pixeltown → {t}', hk_gift: 'Lahja {f} → {t}', hk_trade: 'Kauppa {f} → {t} ({p})', hk_admin: 'Ylläpito {f} → {t}', hk_remove: 'Poistettu ({f})',
    mk_h_sold: 'Myit {o}:lle', mk_h_bought: 'Ostit {o}:lta', mk_h_got: 'sait {n}', adm_reason10: 'Syy (vähintään 10 merkkiä)',
  });
  Object.assign(ISO.T.en, {
    m_banner: '<i>RARE</i> & <i>LTD</i> market', m_banner_sub: 'Follow item values and price trends!', m_cats: 'Categories', m_filters: 'Filters',
    m_c_all: 'All categories', m_c_all2: 'All', m_c_fav: 'Favourites', m_c_up: 'Value rising', m_c_down: 'Value falling', m_rarity: 'Rarity', m_common: 'Common',
    m_price: 'Price (coins)', m_min: 'Min', m_max: 'Max', m_order: 'Order', m_refresh: 'Refresh', m_s_value: 'Highest value first', m_s_trend: 'Biggest rise first',
    m_view_list: 'List', m_view_grid: 'Grid', m_edition: 'Edition: {n}', m_circ: 'In circulation: {n}', m_30d: '30 days', m_noval: 'No value', m_page: 'Page {n}',
    m_prev: 'Previous page', m_next: 'Next page', m_first: 'First page', m_last: 'Last page', m_fav_add: 'Add to favourites', m_fav_del: 'Remove from favourites',
    m_buy_btn: 'Buy: {p}', m_buy_sure: 'Confirm purchase: {p}', m_tab_value: 'Value & history', m_tab_info: 'Details', m_none_fav: 'No favourites yet – add one with the heart.', m_none_found: 'No items match.',
    m_noval2: 'No market value yet', m_val_short: 'Value', m_30d_short: '30 d', v_none2: 'The market value forms from completed sales.', v_req: 'Accepted sales: {t}/{mt} · Separate trading pairs: {p}/{mp}', v_curve_cap: 'Value {v} · {r}', v_name: 'Name', v_rarity: 'Rarity', v_serialno: 'Serial number', v_edition_n: '{n}', h_sold: 'Sale', h_bought: 'Purchase', h_with: 'Buyer {o}', h_from: 'Seller {o}',
    v_value: 'Market value', v_ask: 'Asking price', v_last: 'Last sale price', v_low: 'Cheapest listing', v_high: 'Highest accepted sale',
    v_count: 'Completed sales', v_count_n: '{n}', v_count_x: '{n} (+{x} not counted)', v_updated: 'Estimate updated', v_edition: 'Edition', v_existing: 'Existing now', v_serial: 'This copy',
    v_none: 'Not enough trade data', v_none_more: '{t}/{mt} sales and {p}/{mp} buyer–seller pairs in the last {d} days.',
    v_stale: 'Outdated', v_stale_more: 'Not enough recent sales: showing the last known estimate.',
    v_common: 'Common items have no market value.', v_common_short: 'No value (Common)', v_r7: '7 d', v_r30: '30 d', v_r90: '90 d', v_rall: 'All',
    v_nochange: 'no comparison', v_chart_none: 'The value curve appears once an estimate exists.',
    v_basis: 'The value is the median of accepted sales in the last {d} days (at least {mt} sales and {mp} pairs). Listings, gifts and staff issues do not count.',
    v_row: 'Value {v}', v_row_none: 'Value: no data', v_chart: 'Value curve', v_tip: '{v} · {d}',
    adm_review: 'Trade review', adm_trades: 'Latest sales', adm_flags: 'Flagged sales', adm_flag_test: 'Test sale', adm_flag_manip: 'Manipulation',
    adm_flag_go: 'Flag', adm_no_flags: 'No flags.', adm_counted: 'counted in value', adm_left_out: 'left out of value', perm_market_review: 'Review trades',
    fk_self_trade: 'Same account', fk_roundtrip: 'Round trip', fk_wash_cycle: 'Repeated resale', fk_pair_repeat: 'Repeated pair', fk_pair_network: 'Account network',
    fk_coin_funnel: 'Coin funnelling', fk_price_outlier: 'Unusual price', fk_test: 'Test sale', fk_manipulation: 'Manipulation',
    mk_coins: 'Coins', mk_open: 'Items and market', mk_tab_mine: 'Mine', mk_tab_market: 'Market', mk_tab_admin: 'Admin', mk_close: 'Close',
    mk_balance: '{n} coins', mk_none_items: "You don't have any items yet.", mk_none_market: 'Nothing is for sale right now.',
    mk_sell: 'Sell', mk_price: 'Price', mk_sell_go: 'Put on sale', mk_unsell: 'Cancel sale', mk_gift: 'Gift', mk_gift_to: 'Player name', mk_gift_go: 'Gift',
    mk_on_sale: 'For sale {n}', mk_in_room: 'In a room', mk_buy: 'Buy', mk_own: 'Your listing', mk_seller: 'Seller: {n}', mk_fee: 'Market fee {n} %',
    mk_buy_sure: 'Buy for {p}?', mk_bought: 'You bought {n} for {p}.', mk_listed: 'Your item is for sale.', mk_cancelled: 'Sale cancelled.', mk_gifted: 'Gifted to {n}.',
    mk_sold: '{b} bought your {n} – you got {g} coins.', mk_got_item: 'You got an item: {n} ({f})',
    mk_loading: 'Loading…', mk_closed_market: 'The market is closed.',
    adm_new: 'New item type', adm_pic: 'Picture', adm_id: 'Id (lowercase letters, digits, _)', adm_name: 'Name', adm_rarity: 'Rarity', adm_max: 'Edition size (LTD)',
    adm_reason: 'Reason (required)', adm_create: 'Create item type', adm_types: 'Item types', adm_release: 'Release', adm_issue_to: 'Give to player', adm_issue_go: 'Give',
    adm_copies: 'Copies', adm_remove: 'Remove', adm_remove_sure: 'Remove for good?', adm_draft: 'Draft', adm_released: 'Released', adm_issued: 'Issued {n}',
    adm_perms: 'Permissions', adm_perm_player: 'Player', adm_perm_give: 'Grant', adm_perm_take: 'Revoke', adm_log: 'Log', adm_done: 'Done.', adm_none: 'No item types yet.',
    adm_no_copies: 'No copies.', adm_owner: 'Owner {n}',
    perm_item_define: 'Create item types', perm_item_release: 'Release', perm_item_issue: 'Issue copies', perm_item_transfer: 'Transfer copies', perm_item_remove: 'Remove copies',
    perm_audit_read: 'Read the log', perm_staff_admin: 'Grant permissions',
    me_not_owner: 'This item is not yours.', me_item_busy: 'The item is already for sale or in a room.', me_no_coins: 'Not enough coins.', me_bad_price: 'Check the price (1–1,000,000).',
    me_listing_closed: 'This listing is no longer open.', me_own_listing: "You can't buy your own item.", me_no_player: 'Player not found.', me_same_owner: 'They already own it.',
    me_no_permission: 'No permission.', me_reason_required: 'Write a reason (at least 3 characters).', me_not_released: 'This item type is not released.', me_edition_full: 'The edition is full.',
    me_exists: 'That id is taken.', me_bad_def: 'Check the item details.', me_market_closed: 'The market is closed.', me_registry_off: 'Items are not available right now.',
    me_item_removed: 'The item was removed.', me_no_item: 'Item not found.', me_no_listing: 'Listing not found.', me_release_fixed: 'Already released.', me_not_logged_in: 'Please log in.',
    me_ref_used: 'Already handled.', me_error: 'Something went wrong – try again.',
    me_self_grant: "You can't change your own permissions.", me_reason_too_short: 'Write a more detailed reason (at least 10 characters).',
    mk_tab_listings: 'Listings', mk_tab_hist: 'History', mk_none_listings: 'You have nothing for sale.', mk_none_hist: 'No trades yet.',
    mk_f_all: 'All', mk_f_search: 'Search by name', mk_s_new: 'Newest first', mk_s_cheap: 'Cheapest first', mk_s_dear: 'Most expensive first',
    mk_net: 'Price {p} · market fee {f} · you get {n}', mk_l_price: 'Sale price', mk_l_fee: 'Market fee', mk_l_net: 'You receive', mk_pick: 'Choose an item', mk_confirm_buy: 'Confirm purchase', mk_buy_what: '{n} {s} for {p}. Your balance after: {b}.', mk_cancel: 'Cancel',
    mk_gift_warn: 'A gift is permanent: the item goes to {to} and you will not get it back.', mk_gift_confirm: 'Confirm gift',
    me_price_changed: 'The price just changed – check the new price.', mk_reprice: 'Change price', mk_reprice_go: 'Save price', mk_repriced: 'Price changed: {p}.',
    mk_sug_last: 'Last sale {p}', mk_sug_low: 'Cheapest for sale {p}', mk_card_owner: 'Owner', mk_card_where: 'Where', mk_card_last: 'Last sale price',
    mk_card_low: 'Cheapest for sale', mk_card_sales: 'Completed sales', mk_card_none: '–', mk_card_hist: 'Ownership history', mk_card_note: 'Numbers are completed sales and open listings, not estimates.',
    loc_inventory: 'In inventory', loc_listing: 'For sale {p}', loc_room: 'In a room', loc_removed: 'Removed',
    hk_issue: 'Pixeltown → {t}', hk_gift: 'Gift {f} → {t}', hk_trade: 'Trade {f} → {t} ({p})', hk_admin: 'Admin {f} → {t}', hk_remove: 'Removed ({f})',
    mk_h_sold: 'Sold to {o}', mk_h_bought: 'Bought from {o}', mk_h_got: 'you got {n}', adm_reason10: 'Reason (at least 10 characters)',
  });
  const PERMS = ['item_define', 'item_release', 'item_issue', 'item_transfer', 'item_remove', 'audit_read', 'staff_admin', 'market_review'];
  const errText = c => ISO.has('me_' + c) ? ISO.t('me_' + c) : ISO.t('me_error');
  const ref = () => { try { return crypto.randomUUID().replace(/-/g, ''); } catch (e) { return Array.from({ length: 24 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.random() * 36 | 0]).join(''); } };
  const feeOf = p => Math.floor(p * ((me && me.eco && me.eco.feePct) || 0) / 100);   // sama laskutapa kuin palvelimella (pyöristys alas)
  const fmt = n => Number(n).toLocaleString(ISO.LANG === 'fi' ? 'fi-FI' : 'en-GB');
  // esineen kuva pelin huonekaluista
  function spriteOf(def) { let best = null; for (const k of Object.keys(ISO.FURNI || {})) if ((def === k || def.startsWith(k + '_')) && (!best || k.length > best.length)) best = k; return best; }
  function picUrl(def) { const k = spriteOf(def); if (!k) return ''; const d = ISO.FURNI[k]; return d.base + (d.card ? 'card/kortti_0' : 'rot_0') + '.png'; }
  const badge = (rar, serial, max) => `<span class="rb ${esc(rar)}">${esc(ISO.t('rar_' + rar))}</span>` + (serial ? `<span class="ser">#${serial}${max ? '/' + max : ''}</span>` : '');

  const css = `#mkBtn{position:fixed;left:10px;top:calc(48px + env(safe-area-inset-top));z-index:6;height:36px;display:flex;align-items:center;gap:6px;padding:0 12px 0 8px;font-size:14px}
    #mkBtn[hidden]{display:none!important}
    #mkBtn .coin{width:22px;height:22px;display:block}
    #mkBtn .n{min-width:1ch;font-variant-numeric:tabular-nums}
    /* kauppaikkuna: tummansininen kehys, kirkkaansininen reunus, oma paneeli alhaalla kaupunkisiluetti (käyttäjän mallikuvan mukaan) */
    #mkWin{position:fixed;z-index:23;left:50%;top:50%;transform:translate(-50%,-50%);width:min(440px,calc(100% - 12px));height:min(86vh,640px);display:flex;flex-direction:column;
      box-sizing:border-box;border-radius:16px;background:linear-gradient(#071d3c,#05162e);border:3px solid #2a6fd0;box-shadow:0 0 0 2px #01060c,inset 0 0 0 2px #0b2a55,0 12px 30px rgba(0,0,0,.6);
      color:#fff;font:14px/1.35 'Ubuntu',system-ui,sans-serif;padding:8px}
    #mkWin[hidden]{display:none!important}
    #mkWin header{display:flex;align-items:center;gap:10px;padding:2px 2px 8px}
    #mkWin header h3{flex:1;margin:0;font:700 21px/1.1 'Ubuntu',system-ui,sans-serif;color:#fff;text-shadow:0 2px 0 #01060c,0 0 2px #01060c;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    #mkWin header .bal{display:flex;align-items:center;gap:8px;height:38px;padding:0 12px 0 8px;border-radius:10px;border:2px solid #2a6fd0;background:#08254a;font:700 19px 'Ubuntu',system-ui,sans-serif;color:#fff;font-variant-numeric:tabular-nums}
    #mkWin header .bal img{width:26px;height:26px}
    #mkWin header .x{flex:none;width:44px;height:42px;padding:0;border:0;background:none;cursor:pointer}#mkWin header .x img{width:44px;height:auto;display:block}
    #mkWin header .x:active{transform:translateY(2px)}
    #mkWin .tabs{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;padding:0 0 8px;border-bottom:2px solid #0d3366;margin-bottom:8px}
    #mkWin .mtab{display:flex;align-items:center;justify-content:center;gap:6px;height:42px;padding:0 6px;border-radius:10px;border:2px solid #2a6fd0;background:linear-gradient(#0e3266,#0a2650);
      color:#fff;font:700 14px 'Ubuntu',system-ui,sans-serif;text-shadow:0 1px 0 #01060c;cursor:pointer;min-width:0;box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}
    #mkWin .mtab img{width:28px;height:28px;object-fit:contain;flex:none}#mkWin .mtab span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    #mkWin .mtab.on{background:linear-gradient(#3cc8f2,#1ea2da);border-color:#9be9ff;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 0 8px rgba(60,200,242,.35)}
    #mkWin .mtab[hidden]{display:none}
    /* 4 välilehteä: 2 + 2; 5 välilehteä (ylläpito): 3 + 2 */
    #mkWin .tabs .mtab{grid-column:span 3}#mkWin .tabs.n5 .mtab{grid-column:span 2}#mkWin .tabs.n5 .mtab:nth-child(n+4){grid-column:span 3}
    @media (max-width:430px){#mkWin header h3{font-size:17px}#mkWin header .bal{height:34px;font-size:16px;padding:0 9px 0 6px;gap:6px}
      #mkWin header .bal img{width:22px;height:22px}#mkWin header .x{width:38px;height:36px}#mkWin header .x img{width:38px}}
    #mkWin .panel{flex:1;min-height:0;display:flex;flex-direction:column;border-radius:12px;border:3px solid #2a6fd0;box-shadow:inset 0 0 0 1px #0a3a78;
      background:url(assets/ui/market/siluetti.png) 50% 100%/100% auto no-repeat,linear-gradient(#06386f,#0c4b8f);overflow:hidden}
    #mkWin .body{flex:1;overflow-y:auto;overflow-x:hidden;padding:8px 10px 12px}
    /* ilmoitus spritearkin info-ruudun tyyliin: kuvake + teksti, vihreä = onnistui, punainen = virhe */
    #mkWin .msg{display:flex;align-items:center;gap:8px;margin:8px 8px 0;padding:7px 10px;border-radius:10px;border:2px solid #2a6fd0;background:rgba(6,30,64,.95);font-size:13px;color:#e8f4ff;text-shadow:0 1px 0 #01060c}
    #mkWin .msg::before{content:'';flex:none;width:22px;height:22px;background:url(assets/ui/market/info.png) center/contain no-repeat}
    #mkWin .msg:empty{display:none}#mkWin .msg.ok{border-color:#3fb54a}#mkWin .msg.err{border-color:#e0483f;color:#ffd4d0}
    #mkWin .chips{display:flex;gap:6px;flex-wrap:wrap;width:100%}#mkWin .chip{height:26px;padding:0 8px;border-radius:13px;border:1px solid #2a6fd0;background:#0b2c58;color:#ffd970;font:700 12px 'Ubuntu',system-ui,sans-serif;cursor:pointer}
    #mkWin .it .pic,#mkWin .it .nm{cursor:pointer}
    #mkCard{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;border-radius:9px;background:linear-gradient(#06386f,#0c4b8f);overflow:hidden}
    #mkCard[hidden]{display:none}
    #mkCard .top{display:flex;align-items:center;gap:8px;padding:8px 8px 6px 12px;border-bottom:2px solid #1f5fb8}#mkCard .top b{flex:1;font-size:16px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    #mkCard .top button{width:32px;height:32px;padding:0;border:0;background:none;cursor:pointer}#mkCard .top button img{width:30px}
    #mkCard .sc{flex:1;overflow-y:auto;padding:8px 12px 14px}
    #mkCard .big{display:flex;justify-content:center;align-items:flex-end;height:150px;margin-bottom:6px;border-radius:10px;background:radial-gradient(#15508f,#082146 70%)}#mkCard .big img{height:140px;width:auto}
    #mkCard .kv{display:grid;grid-template-columns:auto 1fr;gap:3px 12px;font-size:13px;margin:6px 0}#mkCard .kv span{color:#9fc4ec}#mkCard .kv b{text-align:right}
    #mkCard .note{font-size:11px;color:#9fc4ec;margin:4px 0 8px}#mkCard h5{margin:10px 0 4px;font-size:12px;color:#bfe6ff;text-transform:uppercase;letter-spacing:.04em}
    #mkCard .hl{font-size:12px;padding:4px 0;border-bottom:1px solid rgba(31,95,184,.5);display:flex;justify-content:space-between;gap:8px}#mkCard .hl time{color:#9fc4ec;white-space:nowrap}
    #mkWin .it{display:grid;grid-template-columns:52px minmax(0,1fr) auto;min-width:0;gap:8px;align-items:center;padding:6px;margin:5px 0;border-radius:10px;background:rgba(4,22,48,.82);border:2px solid #1f5fb8}
    #mkWin .it .pic{width:52px;height:52px;display:flex;align-items:flex-end;justify-content:center;border-radius:8px;background:linear-gradient(#0e3266,#082146)}
    #mkWin .it .pic img{max-width:48px;max-height:48px;object-fit:contain}
    #mkWin .it .nm{font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#mkWin .it .sub{font-size:12px;color:#9fb0c8;display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center}
    #mkWin .rb{padding:0 5px;border-radius:4px;border:1px solid #6f94c4;background:#22344f;color:#d6e6f8;font:700 10px/14px 'Ubuntu',system-ui,sans-serif;letter-spacing:.05em}
    #mkWin .rb.rare{border-color:#d19a3a;color:#f6cd74}#mkWin .rb.ltd{border-color:#a8873d;color:#e3c46e;background:#2a2d33}#mkWin .rb.rare{background:#3a2a12}
    #mkWin .ser{font-weight:700;color:#f3cf6f}#mkWin .price{font-weight:700;color:#ffd970;white-space:nowrap}
    #mkWin .it .acts{display:flex;flex-direction:column;gap:5px}
    /* napit spritearkin mukaan: värillinen pohja, tumma reunus, vaalea yläreuna, kuvake + teksti */
    #mkWin .mbtn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:34px;padding:0 12px 0 8px;border-radius:9px;border:2px solid #142a52;cursor:pointer;
      color:#fff;font:700 13px 'Ubuntu',system-ui,sans-serif;text-shadow:0 1px 0 rgba(0,0,0,.55);white-space:nowrap;box-shadow:inset 0 2px 0 rgba(255,255,255,.28),inset 0 -2px 0 rgba(0,0,0,.25),0 2px 0 #01060c;
      background:linear-gradient(#3a5b9a,#284478)}
    #mkWin .mbtn img{width:22px;height:22px;object-fit:contain;flex:none}
    @media (hover:hover){#mkWin .mbtn:hover{filter:brightness(1.1)}#mkWin .mtab:hover{background:linear-gradient(#134080,#0d2f60)}}
    #mkWin .mbtn:focus{outline:none}#mkWin .mbtn:focus-visible{outline:2px solid #9be9ff;outline-offset:1px}#mkWin .mbtn:active{transform:translateY(2px);box-shadow:inset 0 2px 0 rgba(0,0,0,.3)}
    #mkWin .mbtn.g{background:linear-gradient(#55c84f,#2f9131);border-color:#1b5a1c}
    #mkWin .mbtn.r{background:linear-gradient(#ea5248,#b92c25);border-color:#6a1611}
    #mkWin .mbtn.p{background:linear-gradient(#a95fe0,#7b38b3);border-color:#45196b}
    #mkWin .mbtn.c{background:linear-gradient(#41cdf3,#1d9fd8);border-color:#0e5b82}
    #mkWin .mbtn.s{background:linear-gradient(#3a5b9a,#284478);border-color:#142a52}
    #mkWin .mbtn:disabled{opacity:.5;cursor:default;filter:none}
    #mkWin form.f .mbtn{grid-column:1 / -1;height:38px}
    #mkWin .it .more{grid-column:1 / -1;display:flex;gap:6px;flex-wrap:wrap}#mkWin .it .more[hidden]{display:none}
    /* kentät ja valinnat käyttäjän spriteistä (9-slice): normaali harmaa reunus, valittuna / kirjoitettaessa sininen */
    #mkWin input,#mkWin select{height:40px;box-sizing:border-box;padding:0 10px;border-style:solid;border-radius:0;background:none;color:#0e1b33;
      font:400 15px 'Ubuntu',system-ui,sans-serif;min-width:0;outline:none;-webkit-appearance:none;appearance:none;
      border-image:url(assets/ui/market/kentta.png) 32 fill / 8px stretch}
    #mkWin input:focus{border-image-source:url(assets/ui/market/kentta_on.png)}
    #mkWin input::placeholder{color:#8a919c}
    #mkWin select{padding-right:34px;cursor:pointer;border-image:url(assets/ui/market/valinta.png) 32 122 32 32 fill / 8px 30px 8px 8px stretch}
    #mkWin select:focus,#mkWin select:hover{border-image-source:url(assets/ui/market/valinta_on.png)}
    #mkWin select option{color:#0e1b33;background:#eef3fb}
    #mkWin .flt{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:2px 0 8px}#mkWin .flt select{width:100%}
    #mkWin .fqw{grid-column:1 / -1;position:relative;display:block}#mkWin .fqw img{position:absolute;left:10px;top:50%;width:22px;height:22px;transform:translateY(-50%);pointer-events:none}
    #mkWin .fqw input{width:100%;padding-left:40px}
    #mkWin .net{width:100%;font-size:12px;color:#ffd970}#mkWin .warn{width:100%;font-size:12px;color:#ffcf8a}
    #mkWin .hrow{display:flex;justify-content:space-between;gap:8px;font-size:13px;color:#e3efff;padding:7px 8px;margin:4px 0;border-radius:8px;background:rgba(4,22,48,.82);border:2px solid #1f5fb8}#mkWin .hrow b{color:#fff}
    #mkWin .more input{flex:1}#mkWin .more button{height:34px;padding:0 12px;font-size:13px}
    #mkWin button.main{background:linear-gradient(#3a76b4,#2c5f97);border-color:#7fb4e2}#mkWin button.buy{background:linear-gradient(#36a05e,#2a8049);border-color:#6fbf8a}
    #mkWin button.danger{background:linear-gradient(#8a3440,#6e2731);border-color:#c25a66}#mkWin button:disabled{opacity:.45;cursor:default}
    #mkWin .empty{color:#d9ecff;padding:14px 4px;text-shadow:0 1px 0 #01060c}
    #mkWin .empty.big{display:flex;flex-direction:column;align-items:center;gap:14px;padding:44px 8px 120px;font-size:18px;text-align:center}#mkWin .empty.big img{width:120px;height:auto}
    #mkWin h4{margin:12px 0 6px;font-size:13px;color:#bfe6ff;text-transform:uppercase;letter-spacing:.04em}
    #mkWin form.f{display:grid;grid-template-columns:1fr 1fr;gap:6px}#mkWin form.f label{display:flex;flex-direction:column;gap:2px;font-size:12px;color:#9fb0c8}
    #mkWin form.f label.w{grid-column:1 / -1}#mkWin form.f button{grid-column:1 / -1;height:36px}
    #mkWin .log{font-size:12px;color:#cfd7e4;border-bottom:1px solid #263049;padding:4px 0}#mkWin .log b{color:#fff}#mkWin .log time{color:#8392ab;margin-right:6px}`;
  // UI 2.0: yhtenäinen tummansininen paletti, vähemmän hehkuja ja liukuvärejä, välistys 4/8/12/16 px
  const css2 = `#mkWin{--win:#0C1C30;--area:#102B48;--card:#15283E;--act:#30A9D2;--bd:#315A80;--gold:#EAC76B;--txt:#E6EEF7;--mut:#9DB3CB}
    #mkWin{background:var(--win);border:2px solid var(--bd);box-shadow:0 0 0 2px #050c16,0 12px 28px rgba(0,0,0,.55);border-radius:12px;padding:12px;color:var(--txt)}
    #mkWin header{gap:8px;padding:0 0 12px}#mkWin header h3{font-size:18px;text-shadow:none}
    #mkWin header .bal{height:32px;padding:0 10px 0 6px;gap:6px;border:2px solid var(--bd);border-radius:8px;background:var(--card);font-size:16px;color:var(--gold)}
    #mkWin header .bal img{width:20px;height:20px}#mkWin header .x{width:34px;height:32px}#mkWin header .x img{width:34px}
    #mkWin .tabs{gap:4px;padding:0 0 12px;margin:0;border:0}
    #mkWin .mtab{height:34px;gap:6px;border-radius:8px;border:2px solid var(--bd);background:var(--card);box-shadow:none;text-shadow:none;font-size:13px}
    #mkWin .mtab img{width:22px;height:22px}
    #mkWin .mtab.on{background:var(--act);border-color:#7FD3EE;box-shadow:none;color:#06192c}
    @media (hover:hover){#mkWin .mtab:not(.on):hover{background:#1b3452}}
    #mkWin .panel{border:2px solid var(--bd);border-radius:10px;box-shadow:none;background:var(--area)}
    #mkWin .panel.sky{background:url(assets/ui/market/siluetti.png) 50% 100%/100% auto no-repeat,var(--area)}
    #mkWin .body{padding:8px;scrollbar-width:thin;scrollbar-color:var(--bd) var(--win)}
    #mkWin .body::-webkit-scrollbar{width:10px}#mkWin .body::-webkit-scrollbar-track{background:var(--win);border-left:2px solid #0a1626}
    #mkWin .body::-webkit-scrollbar-thumb{background:var(--bd);border:2px solid var(--win);border-radius:0}#mkWin .body::-webkit-scrollbar-thumb:hover{background:#3f6f9b}
    #mkWin .msg{margin:8px 8px 0;border:2px solid var(--bd);background:var(--card);border-radius:8px;text-shadow:none}
    /* rivit */
    #mkWin .it{grid-template-columns:48px minmax(0,1fr) auto;gap:8px;padding:8px;margin:0 0 8px;border-radius:8px;background:var(--card);border:2px solid #23415F}
    #mkWin .it .pic{width:48px;height:48px;border-radius:6px;background:#0F2238}#mkWin .it .pic img{max-width:44px;max-height:44px}
    #mkWin .it .nm{font-size:14px;line-height:18px}#mkWin .it .sub{font-size:12px;gap:4px 8px;color:var(--mut);margin-top:4px}
    #mkWin .it .who{width:100%;color:var(--mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    #mkWin .it .acts{flex-direction:column;align-items:stretch;gap:4px}
    #mkWin .ptag{display:flex;align-items:center;justify-content:flex-end;gap:4px;font-size:16px;font-weight:700;color:var(--gold);white-space:nowrap}#mkWin .ptag img{width:18px;height:18px}
    #mkWin .ser{color:var(--gold)}#mkWin .price{color:var(--gold)}#mkWin .gold{color:var(--gold)}
    #mkWin .rb{border-color:#4f78a3;background:#1a3554;color:#d6e6f8}#mkWin .rb.rare{border-color:#c9a24a;background:#3a2a12;color:var(--gold)}#mkWin .rb.ltd{border-color:#a8873d;background:#24272d;color:var(--gold)}
    #mkWin .kv3{display:grid;grid-template-columns:auto auto;gap:2px 12px;width:100%;margin-top:4px;font-size:12px}#mkWin .kv3 span{color:var(--mut)}#mkWin .kv3 b{text-align:right;color:var(--txt)}
    #mkWin .feeline{font-size:12px;color:var(--mut);margin:0 0 8px}
    #mkWin .flt{gap:4px 8px;margin:0 0 8px}
    /* napit: sama korkeus, reunus ja teksti */
    #mkWin .mbtn{height:32px;padding:0 10px 0 8px;gap:6px;border-radius:6px;border-width:2px;font-size:13px;text-shadow:0 1px 0 rgba(0,0,0,.4);box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 2px 0 #050c16}
    #mkWin .mbtn img{width:18px;height:18px}
    #mkWin .mbtn.g{background:#3a9c3c;border-color:#1b5a1c}#mkWin .mbtn.r{background:#c23a32;border-color:#6a1611}#mkWin .mbtn.p{background:#8448b8;border-color:#45196b}
    #mkWin .mbtn.c{background:var(--act);border-color:#13627f;color:#fff}#mkWin .mbtn.s{background:#2b4c74;border-color:#163050}
    #mkWin .more{gap:8px}#mkWin .more button{height:32px;padding:0 10px;font-size:13px}
    #mkWin .chip{height:24px;border:2px solid var(--bd);background:var(--win);color:var(--gold);border-radius:6px}
    /* Omat: ruudukko */
    #mkWin .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin:0 0 12px}
    #mkWin .tile{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px;border-radius:8px;border:2px solid #23415F;background:var(--card);color:var(--txt);cursor:pointer;min-width:0;font:inherit}
    #mkWin .tile.on{border-color:var(--act);background:#173A5A}
    #mkWin .tile .tp{width:56px;height:56px;display:flex;align-items:flex-end;justify-content:center;border-radius:6px;background:#0F2238}#mkWin .tile .tp img{max-width:52px;max-height:52px}
    #mkWin .tile .tn{width:100%;font-size:12px;font-weight:700;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    #mkWin .tile .tb{display:flex;gap:4px;align-items:center;font-size:11px}
    /* historia */
    #mkWin .hrow{background:var(--card);border:2px solid #23415F;border-radius:8px;padding:8px;margin:0 0 8px;color:var(--txt);font-size:13px;align-items:center}
    #mkWin .hrow .price{font-size:15px;font-weight:700;white-space:nowrap}#mkWin .hrow.in .price{color:#5FD36A}#mkWin .hrow.out .price{color:#FF7A6E}
    /* ylläpito: osiot */
    #mkWin .sec{background:var(--card);border:2px solid #23415F;border-radius:8px;padding:12px;margin:0 0 12px}
    #mkWin .sec h4{margin:0 0 8px;color:var(--txt);font-size:13px}#mkWin .sec .it{background:var(--win)}
    #mkWin .sec .logs{max-height:240px;overflow-y:auto}#mkWin .log{border-bottom:1px solid #23415F;padding:4px 0}
    #mkWin form.f{min-width:0}#mkWin form.f label{color:var(--mut);min-width:0}#mkWin form.f input,#mkWin form.f select{width:100%}
    #mkWin .sec .more input{min-width:0;width:100%}
    #mkWin .empty.big{padding:40px 8px 140px;font-size:16px;text-shadow:none}
    #mkCard{background:var(--area)}#mkCard .top{border-bottom:2px solid var(--bd)}#mkCard .big{background:#0F2238}`;
  const css3 = `
    #mkWin .it .mv{display:inline-flex;align-items:center;gap:4px;width:100%;color:var(--mut);white-space:nowrap;overflow:hidden}
    #mkWin .it .mv svg{flex:none;width:44px;height:14px}#mkWin .it .mv b{font-weight:700;color:var(--txt)}
    #mkWin .up{color:#5FD36A!important}#mkWin .dn{color:#FF7A6E!important}#mkWin .fl{color:#9DB3CB!important}
    #mkWin .ptag{flex-direction:column;align-items:flex-end;line-height:1.05}#mkWin .ptag small{font-size:10px;font-weight:400;color:var(--mut)}
    #mkCard .val{display:flex;align-items:center;flex-wrap:wrap;gap:4px 10px;margin:8px 0 4px}
    #mkCard .val .big2{display:flex;align-items:center;gap:6px;font-size:24px;font-weight:700;color:var(--gold)}#mkCard .val .big2 img{width:22px;height:22px;image-rendering:pixelated}
    #mkCard .val .chg{font-size:14px;font-weight:700}#mkCard .val .lbl{width:100%;font-size:11px;color:var(--mut);text-transform:uppercase;letter-spacing:.04em}
    #mkCard .chip2{font-size:11px;font-weight:700;padding:2px 6px;border-radius:4px;background:#3a3f4a;color:#E6EEF7}
    #mkCard .na{padding:10px;border:1px dashed var(--bd);border-radius:6px;color:var(--mut);font-size:13px;margin:8px 0}#mkCard .na b{display:block;color:var(--txt);margin-bottom:2px}
    #mkCard .rng{display:flex;gap:4px;margin:6px 0}#mkCard .rng button{flex:1;height:28px;border:1px solid var(--bd);border-radius:6px;background:var(--card);color:var(--txt);font:700 12px 'Ubuntu',system-ui,sans-serif;cursor:pointer}
    #mkCard .rng button.on{background:var(--act);border-color:var(--act);color:#06213a}
    #mkCard .chart{position:relative;height:150px;border:1px solid var(--bd);border-radius:6px;background:#0F2238;touch-action:pan-y;user-select:none}
    #mkCard .chart svg{display:block;width:100%;height:100%}#mkCard .chart .tip{position:absolute;top:4px;transform:translateX(-50%);padding:3px 6px;border-radius:4px;background:#06213a;border:1px solid var(--bd);font-size:11px;white-space:nowrap;pointer-events:none}
    #mkWin .sec h5.sh{margin:8px 0 4px;font-size:12px;color:var(--mut)}#mkWin .log.tr .more{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;width:100%}#mkWin .log.tr .more[hidden]{display:none}#mkWin .log.tr .more input{flex:1;min-width:120px}
    #mkCard .chgs{display:flex;flex-wrap:wrap;gap:2px 12px;font-size:12px;color:var(--mut);margin-bottom:4px}#mkCard .chgs b{font-weight:700}
    #mkCard .kv{grid-template-columns:minmax(0,1fr) auto}#mkCard .kv b{white-space:nowrap}#mkCard .kv .g{color:var(--gold)}`;
  const css4 = `
    #mkWin .mbtn img{display:none}#mkWin .mbtn{padding:0 12px}
    #mkWin{height:min(86vh,780px)}#mkWin.wide{width:min(1120px,calc(100% - 24px));height:min(92vh,780px)}
    #mkWin.wide:not(.tmk) .body{max-width:760px;margin:0 auto;width:100%;box-sizing:border-box}
    #mkWin.wide.tmk .body{padding-right:384px}#mkWin.wide.tmk #mkCard{left:auto;width:372px;border-left:2px solid var(--bd);border-radius:0 9px 9px 0}#mkWin.wide.tmk #mkCard .x{display:none}#mkWin.wide.tmk #mkCard .big{height:112px}#mkWin.wide.tmk #mkCard .big img{height:100px}
    #mkWin .bnr{position:relative;aspect-ratio:1015/145;background:url(assets/ui/market/banneri.png) center/100% 100% no-repeat;margin-bottom:8px;display:flex;flex-direction:column;justify-content:center;padding:0 23% 0 32%;box-sizing:border-box;min-width:0}
    #mkWin .bnr b{font-size:clamp(11px,3.5vw,19px);line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 2px 0 #1a0b3d}#mkWin .bnr b i{font-style:normal;color:var(--gold)}
    #mkWin .bnr span{font-size:clamp(8px,2.5vw,12px);color:#E6E0FF;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    #mkWin .flt3{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;gap:6px;margin-bottom:6px}#mkWin .flt3 select{min-width:0;width:100%}
    #mkWin .vw{display:flex;gap:4px}#mkWin .vw button,#mkWin .pager button{min-width:34px;height:34px;border:2px solid var(--bd);border-radius:6px;background:var(--card);color:var(--txt);cursor:pointer;font:700 14px 'Ubuntu',system-ui,sans-serif}
    #mkWin .vw button.on,#mkWin .pager button.on{background:var(--act);border-color:var(--act);color:#06213a}
    #mkWin .vw i{display:block;width:14px;height:14px;margin:auto}#mkWin .vw .gi{background:conic-gradient(currentColor 0 0) 0 0/6px 6px,conic-gradient(currentColor 0 0) 8px 0/6px 6px,conic-gradient(currentColor 0 0) 0 8px/6px 6px,conic-gradient(currentColor 0 0) 8px 8px/6px 6px;background-repeat:no-repeat}
    #mkWin .vw .li{background:linear-gradient(currentColor 0 0) 0 1px/14px 2px,linear-gradient(currentColor 0 0) 0 6px/14px 2px,linear-gradient(currentColor 0 0) 0 11px/14px 2px;background-repeat:no-repeat}
    #mkWin .flt4{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;align-items:center;margin-bottom:4px}#mkWin .cks{display:flex;gap:4px}
    #mkWin .ck{display:inline-flex;align-items:center;gap:5px;height:34px;padding:0 7px;border:2px solid var(--bd);border-radius:6px;background:var(--card);font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap}
    #mkWin .ck input{position:absolute;opacity:0;width:1px;height:1px}#mkWin .ck .bx{width:14px;height:14px;border:2px solid #8FA6C0;border-radius:3px;box-sizing:border-box;display:inline-block}
    #mkWin .ck .bx.ltd{border-color:var(--gold)}#mkWin .ck .bx.rare{border-color:#B98CFF}
    #mkWin .ck input:checked+.bx{background:currentColor;box-shadow:inset 0 0 0 2px var(--card)}#mkWin .ck input:checked+.bx.ltd{background:var(--gold)}#mkWin .ck input:checked+.bx.rare{background:#B98CFF}#mkWin .ck input:checked+.bx.common{background:#8FA6C0}
    #mkWin .ck input:focus-visible+.bx{outline:2px solid var(--act);outline-offset:2px}
    #mkWin .rows{display:flex;flex-direction:column;gap:6px}
    #mkWin .it.r2{display:grid;grid-template-columns:58px minmax(0,1fr) auto;grid-template-areas:'p i a' 'p t a';gap:4px 8px;align-items:center;position:relative;padding:8px}
    #mkWin .it.r2 .pic{grid-area:p;align-self:start}#mkWin .it.r2 .inf{grid-area:i}#mkWin .it.r2 .trb{grid-area:t}#mkWin .it.r2 .acts{grid-area:a}
    #mkWin.wide .it.r2{grid-template-columns:64px minmax(0,1fr) 118px auto;grid-template-areas:'p i t a'}#mkWin.wide .it.r2 .pic{align-self:center}
    #mkWin .trb.r{flex-direction:row}
    #mkWin .it.r2.sel{border-color:var(--act);box-shadow:0 0 0 1px var(--act)}
    #mkWin .it.r2 .fav{position:absolute;left:2px;top:2px;width:24px;height:24px;padding:4px;border:0;border-radius:6px;background:rgba(6,33,58,.6);cursor:pointer;z-index:1}#mkWin .it.r2 .fav svg,#mkCard .hf svg{width:100%;height:100%;display:block}
    #mkWin .fr{border-radius:8px;border:2px solid #4C7BB0;background:radial-gradient(circle at 50% 45%,#2b4f86,#0f2240 75%);box-shadow:inset 0 0 0 2px rgba(0,0,0,.25)}
    #mkWin .fr.ltd{border-color:#EAC76B;background:radial-gradient(circle at 50% 45%,#7a5a17,#2a1d07 78%)}#mkWin .fr.rare{border-color:#B98CFF;background:radial-gradient(circle at 50% 45%,#5a2f99,#1f0f3d 78%)}
    #mkWin .it.r2 .pic{width:58px;height:58px;display:flex;align-items:center;justify-content:center;cursor:pointer}#mkWin .it.r2 .pic img{max-width:46px;max-height:48px}
    #mkWin .it.r2 .inf{min-width:0;display:flex;flex-direction:column;gap:1px}#mkWin .it.r2 .nm{font-size:15px;cursor:pointer}#mkWin .it.r2 .who,#mkWin .it.r2 .cnt{font-size:11px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    #mkWin .trb{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:4px;border:1px solid var(--bd);border-radius:6px;background:#0F2238;cursor:pointer;min-width:0}
    #mkWin .trb{display:grid!important;grid-template-columns:auto minmax(0,1fr);grid-template-areas:'b s' 'c c';align-items:center;column-gap:6px}#mkWin .trb .pb{grid-area:b}#mkWin .trb svg{grid-area:s}#mkWin .trb .cap{grid-area:c}
    #mkWin.wide .trb{grid-template-columns:1fr;grid-template-areas:'b' 's' 'c'}#mkWin .trb svg{width:100%;height:22px}#mkWin .trb .cap{font-size:9px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
    #mkWin .pb{font-size:11px;font-weight:700;padding:1px 5px;border-radius:4px;border:1px solid currentColor;white-space:nowrap}
    #mkWin .it.r2 .acts{flex-direction:column;align-items:flex-end;gap:4px}#mkWin .it.r2 .acts .mbtn{height:30px;min-width:64px}
    #mkWin .it.r2 .more{grid-column:1 / -1}
    #mkWin .rows.grid2{display:grid;grid-template-columns:1fr 1fr;gap:6px}
    #mkWin .it.r2.g2{grid-template-columns:1fr;grid-template-areas:'p' 'i' 't' 'a';justify-items:stretch;padding:8px}#mkWin .it.r2.g2 .pic{width:100%;height:84px}#mkWin .it.r2.g2 .pic img{max-width:70px;max-height:76px}
    #mkWin .it.r2.g2 .acts{flex-direction:row;justify-content:space-between;align-items:center;padding-top:2px}#mkWin .it.r2.g2 .acts .ptag{align-items:flex-start}
    #mkWin .pager{display:flex;justify-content:center;align-items:center;gap:4px;margin:10px 0 4px;flex-wrap:wrap}#mkWin .pager button:disabled{opacity:.4;cursor:default}#mkWin .pager span{color:var(--mut)}
    #mkWin .mk3{display:grid;grid-template-columns:200px minmax(0,1fr);gap:10px;align-items:start}
    #mkWin .side{position:sticky;top:0;display:flex;flex-direction:column;gap:8px}#mkWin .side .box{border:2px solid var(--bd);border-radius:8px;background:var(--card);padding:8px;display:flex;flex-direction:column;gap:5px}
    #mkWin .side h4{margin:0 0 2px;font-size:14px}#mkWin .side .cat{height:32px;text-align:left;padding:0 10px;border:2px solid var(--bd);border-radius:6px;background:#0F2238;color:var(--txt);font:700 13px 'Ubuntu',system-ui,sans-serif;cursor:pointer}
    #mkWin .side .cat.on{background:var(--act);border-color:var(--act);color:#06213a}#mkWin .side .grp{display:flex;flex-direction:column;gap:4px;padding:4px 0;border-top:1px solid var(--bd)}#mkWin .side .grp>span{font-size:12px;color:var(--mut)}
    #mkWin .side .ck{height:28px}#mkWin .side .mm{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:4px;align-items:center}
    #mkWin .side .mm input{min-width:0;height:30px;border:2px solid var(--bd);border-radius:6px;background:#0F2238;color:var(--txt);padding:0 6px;font:400 13px 'Ubuntu',system-ui,sans-serif}
    #mkWin .side select{width:100%}#mkWin .flt2{margin-bottom:6px}
    #mkCard .top .hf{width:30px;height:30px;padding:5px;border:0;border-radius:6px;background:rgba(6,33,58,.6);cursor:pointer}
    #mkCard .big.fr{border-radius:10px}#mkCard .ctabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin:8px 0}
    #mkCard .ctabs button{height:30px;border:2px solid var(--bd);border-radius:6px;background:var(--card);color:var(--txt);font:700 13px 'Ubuntu',system-ui,sans-serif;cursor:pointer}#mkCard .ctabs button.on{background:var(--act);border-color:var(--act);color:#06213a}
    #mkCard .cfoot{display:flex;flex-direction:column;gap:6px;padding:8px 12px 10px;border-top:2px solid var(--bd)}#mkCard .cfoot .mbtn{width:100%;height:38px;font-size:15px}
    #mkWin .flt3 select{font-size:13px}
    @media (max-width:380px){#mkWin .it.r2{grid-template-columns:50px minmax(0,1fr) auto;gap:3px 6px}#mkWin .it.r2 .pic{width:50px;height:50px}#mkWin .ck{padding:0 5px;font-size:11px}}`;
  const B9 = (v, sl, w) => `border-style:solid;border-color:transparent;border-image:var(--ui-${v}) ${sl} fill / ${w} stretch;background:none!important;box-shadow:none!important`;
  const css5 = `
    #mkWin .yla{display:none}#mkWin.ui .yla{display:block;flex:none;height:clamp(40px,12vw,72px);margin:-12px -12px 6px;border-radius:10px 10px 0 0;background:var(--ui-yla) center bottom/cover no-repeat}
    #mkWin.ui .tabs button{${B9('tab', 22, '9px')}}#mkWin.ui .tabs button.on{${B9('tab-on', 22, '9px')};color:#06213a}
    #mkWin.ui .mbtn{${B9('sin', 20, '8px')};color:#fff}#mkWin.ui .mbtn:active{border-image-source:var(--ui-sin-p)}
    #mkWin.ui .mbtn.c{border-image-source:var(--ui-syaani)}#mkWin.ui .mbtn.c:active{border-image-source:var(--ui-syaani-p)}
    #mkWin.ui .mbtn.p{border-image-source:var(--ui-viol)}#mkWin.ui .mbtn.p:active{border-image-source:var(--ui-viol-p)}
    #mkWin.ui .mbtn.y{border-image-source:var(--ui-kelt)}#mkWin.ui .mbtn.y:active{border-image-source:var(--ui-kelt-p)}
    #mkWin.ui .mbtn.r{border-image-source:var(--ui-pun)}#mkWin.ui .mbtn:disabled{border-image-source:var(--ui-harm)}
    #mkWin.ui .mbtn.g{border-image:none;background:#2FA84F!important}#mkCard .cfoot .mbtn.g{background:#2FA84F}
    #mkWin.ui select{${B9('valinta', '20 52 20 20', '8px 26px 8px 8px')};appearance:none;-webkit-appearance:none;color:#0e1b33;padding:0 28px 0 10px;height:36px}
    #mkWin.ui .fqw,#mkWin.ui .more input{${B9('kentta', 18, '8px')}}#mkWin.ui .side .mm input{${B9('kentta-t', 16, '7px')};color:#fff}
    #mkWin.ui .vw button{${B9('nak', 18, '7px')}}#mkWin.ui .vw button.on{${B9('nak-on', 20, '8px')};color:#06213a}
    #mkWin.ui .ck .bx{border:0;width:18px;height:18px;background:var(--ui-ruutu) center/100% 100%!important;box-shadow:none!important}
    #mkWin.ui .ck input:checked+.bx{background:var(--ui-ruutu-ok) center/100% 100%!important}
    #mkWin.ui .fr{border:0;background:var(--ui-k-perus) center/100% 100%;box-shadow:none}#mkWin.ui .fr.ltd{background-image:var(--ui-k-ltd)}#mkWin.ui .fr.rare{background-image:var(--ui-k-rare)}
    #mkWin.ui .rb{${B9('p-perus', 16, '5px')};padding:1px 5px;color:#E6EEF7}#mkWin.ui .rb.ltd{border-image-source:var(--ui-p-ltd);color:var(--gold)}#mkWin.ui .rb.rare{border-image-source:var(--ui-p-rare);color:#E7D4FF}
    #mkWin.ui .pager button{${B9('sivu', 20, '8px')}}#mkWin.ui .pager button.on{${B9('sivu-on', 22, '8px')};color:#06213a}
    #mkWin.ui .it.r2.sel{${B9('valittu', 30, '10px')}}`;
  // ---------- Market UI 3.0: yhteinen design system (värit, mitat, spritepohjat 9-viipaleina) ----------
  // 9-viipaleen reunaleveys = puolet arkin pikseleistä: 2× näytöillä arkin pikselit osuvat 1:1 laitteen pikseleihin.
  const S9 = (v, sl, w, fill = ' fill') => `border-style:solid;border-color:transparent;border-width:${w};border-image:var(--ui-${v}) ${sl}${fill} / ${w} stretch`;
  const ARROW = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 5 3' shape-rendering='crispEdges'%3E%3Cpath d='M0 0h5v1H0zM1 1h3v1H1zM2 2h1v1H2z' fill='%230e1b33'/%3E%3C/svg%3E")`;
  const css6 = `
    #mkWin .yla{display:none}#mkWin.ui .yla{display:block}
    #mkWin{--win:#0C1929;--card:#11243B;--area:#102B48;--bd:#304C68;--act:#36AED2;--gold:#EAC76B;--txt:#F1F5FA;--mut:#B9C9D9;--up:#55CD8B;--dn:#E76A70;--fl:#8496AA;
      height:min(86vh,780px);height:min(86dvh,780px);padding:12px 12px max(12px,env(safe-area-inset-bottom));font-family:'Ubuntu',system-ui,sans-serif;color:var(--txt)}
    #mkWin .up{color:var(--up)!important}#mkWin .dn{color:var(--dn)!important}#mkWin .fl{color:var(--fl)!important}
    #mkWin img,#mkCard img{image-rendering:pixelated;image-rendering:crisp-edges}
    /* header: ei vieri sisällön mukana */
    #mkWin.ui .yla{flex:none;height:auto;aspect-ratio:927/116;margin:-12px -12px 8px;background:var(--ui-yla) center/100% 100% no-repeat;border-radius:10px 10px 0 0}
    #mkWin.wide.ui .yla{width:min(760px,100%);margin:-12px auto 8px;border-radius:0 0 8px 8px}
    #mkWin header{flex:none;display:flex;align-items:center;gap:8px;min-height:40px;padding:0 0 8px}
    #mkWin header h3{font:700 18px/1.2 'Ubuntu',system-ui,sans-serif;align-self:center}
    #mkWin header .bal{height:36px;padding:0 12px 0 8px;font:700 15px/1 'Ubuntu',system-ui,sans-serif;align-items:center;gap:8px}#mkWin header .bal img{width:22px;height:22px}
    #mkWin header .x,#mkCard .top .x{flex:none;width:36px;height:36px;padding:0;border:0;background:none;cursor:pointer;display:flex;align-items:center;justify-content:center}
    #mkWin header .x img,#mkCard .top .x img{width:36px;height:36px;object-fit:contain;display:block}
    /* navigointi */
    #mkWin .tabs{flex:none;gap:8px;padding:0 0 8px;margin-bottom:8px;border-bottom:1px solid var(--bd)}
    #mkWin .mtab{height:40px;gap:6px;padding:0 2px;font:700 13px/1 'Ubuntu',system-ui,sans-serif;justify-content:center}#mkWin .mtab img{width:22px;height:22px}
    #mkWin.ui .tabs button{${S9('tab', 22, '8px')}}#mkWin.ui .tabs button.on{${S9('tab-on', 22, '8px')};color:#05202f}
    @media (max-width:430px){#mkWin .tabs{gap:4px}#mkWin .mtab{font-size:12px;gap:4px}#mkWin .mtab img{width:18px;height:18px}}
    @media (max-width:340px){#mkWin .mtab img{display:none}}@media (max-width:380px){#mkWin .tabs.n5 .mtab img{display:none}}
    @media (min-width:600px){#mkWin:not(.wide){width:min(560px,calc(100% - 24px))}}
    #mkWin.wide .tabs{grid-template-columns:repeat(auto-fit,minmax(120px,1fr))}#mkWin.wide .tabs .mtab{grid-column:auto!important}
    /* painikkeet: sama rakenne, vain väri vaihtuu */
    #mkWin .mbtn{height:36px;min-height:36px;padding:0 12px;font:700 13px/1 'Ubuntu',system-ui,sans-serif;white-space:nowrap;justify-content:center;transition:filter .1s}
    #mkWin.ui .mbtn{${S9('sin', 20, '10px')};color:#fff;text-shadow:0 1px 0 rgba(0,0,0,.45)}
    #mkWin.ui .mbtn:hover:not(:disabled){filter:brightness(1.08)}#mkWin .mbtn:focus-visible,#mkWin .mtab:focus-visible,#mkCard button:focus-visible,#mkWin .pager button:focus-visible,#mkWin .vw button:focus-visible{outline:2px solid var(--act);outline-offset:2px}
    #mkWin.ui .mbtn:active:not(:disabled){border-image-source:var(--ui-sin-p)}
    #mkWin.ui .mbtn.c{border-image-source:var(--ui-syaani);color:#05202f;text-shadow:none}#mkWin.ui .mbtn.c:active:not(:disabled){border-image-source:var(--ui-syaani-p)}
    #mkWin.ui .mbtn.g{border-image-source:var(--ui-vihr);background:none!important}#mkWin.ui .mbtn.g:active:not(:disabled){border-image-source:var(--ui-vihr-p)}
    #mkWin.ui .mbtn.p{border-image-source:var(--ui-viol)}#mkWin.ui .mbtn.p:active:not(:disabled){border-image-source:var(--ui-viol-p)}
    #mkWin.ui .mbtn.r{border-image-source:var(--ui-pun)}
    #mkWin.ui .mbtn:disabled{border-image-source:var(--ui-harm);color:#33465a;text-shadow:none;cursor:default;opacity:1}
    /* kentät: tyhjä kenttäpohja + erillinen nuoli; teksti ei mene nuolen päälle */
    #mkWin.ui select{${S9('kentta', 18, '9px', '')};background:#CFE0EF ${ARROW} no-repeat right 10px center/10px 6px;background-clip:padding-box;height:36px;padding:0 26px 0 4px;
      font:400 13px/1 'Ubuntu',system-ui,sans-serif;color:#0e1b33;appearance:none;-webkit-appearance:none;min-width:0;text-overflow:ellipsis}
    #mkWin.ui .fqw{${S9('kentta', 18, '9px')};height:36px;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:0 4px;background:none}
    #mkWin.ui .fqw img{width:18px;height:18px;flex:none;position:static;transform:none;margin:0}#mkWin.ui .fqw input{flex:1;min-width:0;height:100%;border:0!important;background:none!important;outline:none;padding:0;font:400 14px 'Ubuntu',system-ui,sans-serif;color:#0e1b33;border-image:none!important}
    #mkWin.ui .fqw:focus-within{filter:drop-shadow(0 0 0 var(--act)) brightness(1.04)}
    #mkWin.ui form.f input,#mkWin.ui .more input,#mkWin.ui .log.tr input{${S9('kentta', 18, '9px', '')};background:#CFE0EF;background-clip:padding-box;height:36px;box-sizing:border-box;padding:0 4px;font:400 14px 'Ubuntu',system-ui,sans-serif;color:#0e1b33;outline:none;min-width:0}
    #mkWin.ui form.f input:disabled{opacity:.55}
    #mkWin.ui .side .mm input{${S9('kentta-t', 16, '8px', '')};background:#1E4974;background-clip:padding-box;height:34px;padding:0 4px;color:#fff}
    /* suodattimet */
    #mkWin .flt3{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin-bottom:8px}
    #mkWin .flt4{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin-bottom:8px;align-items:center}#mkWin .flt4 .fqw,#mkWin .flt2 .fqw{grid-column:auto}
    #mkWin .cks{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;margin:0 0 8px}#mkWin .cks .feeline{margin:0 0 0 auto}
    #mkWin .own{font-size:11px;color:var(--fl);white-space:nowrap;padding:8px 0}
    #mkWin .ck{height:28px;padding:0;border:0!important;background:none!important;gap:6px;font:700 13px 'Ubuntu',system-ui,sans-serif;border-image:none!important}
    #mkWin.ui .ck .bx{width:18px;height:18px;border:0;border-radius:0;background:var(--ui-ruutu) center/100% 100% no-repeat!important;box-shadow:none!important}#mkWin.ui .ck input:checked+.bx{background-image:var(--ui-ruutu-ok)!important}
    #mkWin .vw{gap:4px}#mkWin .vw button{width:36px;min-width:36px;height:36px;padding:0;display:flex;align-items:center;justify-content:center}
    #mkWin.ui .vw button{${S9('nak', 18, '9px')}}#mkWin.ui .vw button.on{${S9('nak-on', 20, '10px')};color:#05202f}
    #mkWin .feeline{font-size:11px;color:var(--fl);margin:0 0 8px}
    /* banneri: alkuperäinen kuvasuhde */
    #mkWin .bnr{margin-bottom:8px;padding:0 22% 0 33%}#mkWin .bnr b{font-size:clamp(11px,3.3vw,18px)}#mkWin .bnr span{font-size:clamp(10px,2.6vw,12px)}
    @media (max-width:359px){#mkWin .bnr span{display:none}#mkWin .flt3{grid-template-columns:minmax(0,1fr)}}
    /* kauppaan kompaktit rivit */
    #mkWin .rows{gap:8px}
    #mkWin .it.r3{display:grid;grid-template-columns:56px minmax(0,1fr) auto;gap:4px 8px;align-items:center;padding:8px;border:1px solid var(--bd);border-radius:6px;background:var(--card);margin:0}
    #mkWin .it.r3 .pic{width:56px;height:56px;display:flex;align-items:center;justify-content:center;cursor:pointer;box-sizing:border-box}
    #mkWin .it.r3 .pic img{max-width:44px;max-height:44px;object-fit:contain}
    #mkWin .it.r3 .inf{min-width:0;display:flex;flex-direction:column;gap:2px}
    #mkWin .nl{display:flex;align-items:center;gap:4px;min-width:0}#mkWin .nl .nm{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:700 14px/1.2 'Ubuntu',system-ui,sans-serif;cursor:pointer}
    #mkWin .fav,#mkCard .hf{flex:none;width:28px;height:28px;padding:5px;border:0;background:none!important;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;margin:-6px 0}
    #mkWin .fav svg,#mkCard .hf svg{width:18px;height:16px;display:block}
    #mkWin .it.r3 .who{font-size:11px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    #mkWin .mv2{display:flex;align-items:center;gap:4px;font-size:11px;color:var(--mut);white-space:nowrap;overflow:hidden;min-width:0;cursor:pointer}#mkWin .mv2 b{color:var(--txt);font-weight:700}
    #mkWin .mv2 svg{flex:none;width:44px;height:14px}#mkWin .mv2 .per{color:var(--fl)}#mkWin .mv2.none{color:var(--fl);font-style:normal}
    #mkWin .it.r3 .acts{display:flex;flex-direction:column;align-items:flex-end;gap:4px;min-width:0}
    #mkWin .ptag{font:700 15px/1 'Ubuntu',system-ui,sans-serif;color:var(--gold)}#mkWin .ptag img{width:16px;height:16px}#mkWin .ptag small{font:400 10px/1.2 'Ubuntu',system-ui,sans-serif}
    #mkWin .it.r3 .acts .mbtn{height:32px;min-height:32px;min-width:72px;font-size:13px}
    #mkWin .it.r3 .more{grid-column:1 / -1}
    #mkWin.ui .it.r3.sel{${S9('valittu', 30, '8px', '')};background:var(--card);background-clip:padding-box;padding:1px}
    #mkWin .rows.grid3{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
    #mkWin .it.r3.g3{grid-template-columns:1fr;justify-items:stretch}#mkWin .it.r3.g3 .pic{width:100%;height:84px}#mkWin .it.r3.g3 .pic img{max-width:68px;max-height:68px}
    #mkWin .it.r3.g3 .acts{flex-direction:row;justify-content:space-between;align-items:center}#mkWin .it.r3.g3 .acts .ptag{align-items:flex-start}
    /* harvinaisuuskehykset: kehys (9-viipale) + oma taustataso + esine erillään */
    #mkWin .fr,#mkCard .fr{border-radius:6px;box-shadow:none}
    #mkWin.ui .fr,#mkWin.ui #mkCard .fr{${S9('k-perus', 20, '6px', '')};background:radial-gradient(circle at 50% 42%,#264b7d,#0e1f38 72%);background-clip:padding-box}
    #mkWin.ui .fr.rare,#mkWin.ui #mkCard .fr.rare{border-image-source:var(--ui-k-ltd);background:radial-gradient(circle at 50% 42%,#6b5220,#231706 74%);background-clip:padding-box}
    #mkWin.ui .fr.ltd,#mkWin.ui #mkCard .fr.ltd{border-image-source:var(--ui-k-ltd);background:radial-gradient(circle at 50% 42%,#262a36,#08090d 76%);background-clip:padding-box}
    #mkWin .rb{font:700 10px/14px 'Ubuntu',system-ui,sans-serif;letter-spacing:.04em}
    #mkWin.ui .rb{${S9('p-perus', 16, '5px')};padding:0 3px;color:#DCE8F5}#mkWin.ui .rb.rare{border-image-source:var(--ui-p-ltd);color:#FFE3A0}#mkWin.ui .rb.ltd{border-image-source:var(--ui-p-ltd);color:var(--gold)}
    #mkWin .sub{display:flex;align-items:center;gap:8px;flex-wrap:wrap}#mkWin .ser{margin:0;font:700 11px 'Ubuntu',system-ui,sans-serif;color:var(--gold)}
    /* sivutus */
    #mkWin .pager{gap:4px;margin:12px 0 4px}#mkWin .pager button{min-width:36px;height:36px;padding:0 4px;font:700 13px 'Ubuntu',system-ui,sans-serif}
    #mkWin.ui .pager button{${S9('sivu', 20, '10px')}}#mkWin.ui .pager button.on{${S9('sivu-on', 22, '10px')};color:#05202f}
    /* esinenäkymä */
    #mkCard{background:var(--area);display:flex;flex-direction:column}
    #mkCard .top{flex:none;display:flex;align-items:center;gap:4px;min-height:44px;padding:4px 4px 4px 12px;border-bottom:1px solid var(--bd)}
    #mkCard .top b{flex:1;min-width:0;font:700 16px/1.2 'Ubuntu',system-ui,sans-serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    #mkCard .sc{flex:1;min-height:0;overflow-y:auto;padding:8px 12px 16px;scrollbar-width:thin;scrollbar-color:var(--bd) transparent}
    #mkCard .big{display:flex;align-items:center;justify-content:center;height:clamp(88px,16vh,128px);margin:0 0 8px;box-sizing:border-box;padding:12px}
    #mkCard .big img{max-height:100%;max-width:100%;height:auto;width:auto;object-fit:contain}
    #mkWin.wide.tmk #mkCard .big{height:clamp(96px,18vh,132px)}#mkWin.wide.tmk #mkCard .big img{height:auto}
    #mkCard .sub{display:flex;align-items:center;gap:8px;margin-bottom:8px}#mkCard .sub .ed{font-size:11px;color:var(--mut)}
    #mkCard .ctabs{margin:0 0 8px;gap:8px}#mkCard .ctabs button{height:34px;font:700 13px 'Ubuntu',system-ui,sans-serif}
    #mkWin.ui #mkCard .ctabs button{${S9('tab', 22, '11px')};background:none}#mkWin.ui #mkCard .ctabs button.on{${S9('tab-on', 22, '11px')};color:#05202f}
    #mkCard .val{margin:4px 0}#mkCard .val .big2{font-size:22px}#mkCard .val .big2 .coin{width:20px;height:20px}
    #mkCard .chgs{gap:4px 12px;margin:0 0 8px;font-size:11px}
    #mkCard .rng{gap:4px;margin:0 0 4px}#mkCard .rng button{height:32px;font:700 12px 'Ubuntu',system-ui,sans-serif}
    #mkWin.ui #mkCard .rng button{${S9('sivu', 20, '10px')};background:none}#mkWin.ui #mkCard .rng button.on{${S9('sivu-on', 22, '10px')};color:#05202f}
    #mkCard .ccap{font-size:11px;color:var(--mut);margin:4px 0}
    #mkCard .chart{height:140px;margin-bottom:8px}
    #mkCard .nov{display:flex;flex-direction:column;gap:2px;margin:4px 0 8px}#mkCard .nov b{font-size:14px}#mkCard .nov span{font-size:12px;color:var(--mut)}#mkCard .nov small{font-size:11px;color:var(--fl)}
    #mkCard .na2{font-size:13px;color:var(--mut);margin:4px 0 8px}
    #mkCard .kv{grid-template-columns:minmax(0,1fr) auto;gap:0 12px;font-size:13px;margin:4px 0 8px}#mkCard .kv span,#mkCard .kv b{padding:4px 0;border-bottom:1px solid rgba(48,76,104,.6);line-height:1.3}
    #mkCard .kv span{color:var(--mut)}#mkCard .kv b{text-align:right;color:var(--txt)}#mkCard .kv b.g{color:var(--gold)}
    #mkCard .note{font-size:11px;color:var(--fl);margin:4px 0 8px}#mkCard h5{font-size:12px;margin:12px 0 4px;color:var(--mut)}
    #mkCard .cfoot{display:block;padding:8px 0 0;border:0}#mkCard .cfoot .mbtn{width:100%;height:40px;font-size:15px}
    /* ilmoitukset */
    #mkWin.tls .it,#mkWin.tad .sec .it{display:grid!important;grid-template-columns:56px minmax(0,1fr);gap:8px;align-items:start}#mkWin.tls .it .pic,#mkWin.tad .sec .it .pic{width:56px;height:56px;display:flex;align-items:center;justify-content:center;box-sizing:border-box}#mkWin.tls .it .pic img,#mkWin.tad .sec .it .pic img{max-width:44px;max-height:44px}
    #mkWin.tls .it .acts,#mkWin.tad .sec .it .acts{grid-column:1 / -1;display:flex;flex-direction:row;flex-wrap:wrap;justify-content:flex-end;gap:8px}#mkWin.tls .it .acts .mbtn{min-width:120px}#mkWin.tls .it .more,#mkWin.tad .sec .it .more{grid-column:1 / -1}#mkWin.tad .sec .it .sub span{overflow-wrap:anywhere}
    #mkWin .kv3{display:grid;grid-template-columns:auto auto;gap:2px 12px;font-size:12px}#mkWin .kv3 span{color:var(--mut);white-space:nowrap}#mkWin .kv3 b{text-align:right;font-weight:700}
    #mkWin .kv3 b:nth-of-type(1){color:var(--gold)}#mkWin .kv3 b:nth-of-type(2){color:var(--fl)}#mkWin .kv3 b:nth-of-type(3){color:var(--up)}
    #mkWin .it{padding:8px;gap:8px}#mkWin .it .acts{gap:8px}
    /* omat: valitun esineen kompakti toimintopaneeli */
    #mkWin .it.selp{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center}#mkWin .tile.on{border-color:var(--act)!important;box-shadow:0 0 0 1px var(--act)}
    #mkWin .tile .tp img{image-rendering:pixelated;object-fit:contain}
    /* historia */
    #mkWin .hlist{display:flex;flex-direction:column;gap:8px}#mkWin .hday{margin:8px 0 0;font:700 11px 'Ubuntu',system-ui,sans-serif;color:var(--mut);text-transform:uppercase;letter-spacing:.04em}
    #mkWin .hcard{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:8px;align-items:center;padding:8px;border:1px solid var(--bd);border-radius:6px;background:var(--card)}
    #mkWin .hcard .pic{width:44px;height:44px;display:flex;align-items:center;justify-content:center;box-sizing:border-box}#mkWin .hcard .pic img{max-width:34px;max-height:34px}
    #mkWin .hcard .inf{min-width:0;display:flex;flex-direction:column;gap:2px}#mkWin .hcard .nm{font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#mkWin .hcard .who{font-size:11px;color:var(--mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    #mkWin .hcard .price{font:700 15px 'Ubuntu',system-ui,sans-serif;white-space:nowrap}#mkWin .hcard.in .price{color:var(--up)}#mkWin .hcard.out .price{color:var(--dn)}
    /* ylläpito */
    #mkWin .sec{padding:12px;margin-bottom:12px;border:1px solid var(--bd);border-radius:6px;background:var(--card)}#mkWin .sec h4{margin:0 0 8px;font:700 14px 'Ubuntu',system-ui,sans-serif}
    #mkWin form.f{gap:8px}#mkWin form.pm{grid-template-columns:minmax(0,1fr)}#mkWin .log.tr .fg{height:32px;min-height:32px;margin-top:4px}#mkWin form.f label{font-size:12px;display:flex;flex-direction:column;gap:4px}
    /* vieritys: vain sisältö vierii */
    #mkWin .panel{min-height:0}#mkWin .body{overscroll-behavior:contain;padding:8px 8px 16px}
    #mkCard .sc::-webkit-scrollbar{width:8px}#mkCard .sc::-webkit-scrollbar-thumb{background:var(--bd)}`;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css + css2 + css3 + css4 + css6 }));

  const btn = Object.assign(document.createElement('button'), { type: 'button', id: 'mkBtn', className: 'pbtn' });
  btn.innerHTML = '<img class="coin" src="assets/ui/market/kolikko.png" alt="" aria-hidden="true"><span class="n">–</span>';
  const win = Object.assign(document.createElement('div'), { id: 'mkWin', hidden: true }); win.setAttribute('role', 'dialog');
  const MI = 'assets/ui/market/';   // kaupan omat kuvat (leikattu käyttäjän mallikuvasta, tools/kaupan_kuvat.py)
  const tabBtn = (t, ic) => `<button type="button" class="mtab" data-t="${t}">${ic ? `<img src="${MI}${ic}.png" alt="" aria-hidden="true">` : ''}<span></span></button>`;
  win.innerHTML = `<div class="yla" aria-hidden="true"></div><header><h3></h3><span class="bal"><img src="${MI}kolikko.png" alt="" aria-hidden="true"><span class="v">–</span></span><button type="button" class="x"><img src="${MI}sulje.png" alt=""></button></header>
    <div class="tabs">${tabBtn('market', 'kolikot')}${tabBtn('listings', 'lappu')}${tabBtn('mine', 'laatikko')}${tabBtn('hist', 'loki')}${tabBtn('admin', 'ratas')}</div>
    <div class="panel" style="position:relative"><div class="msg" role="status"></div><div class="body"></div><div id="mkCard" hidden></div></div>`;
  document.body.appendChild(win);
  // Käyttöliittymän spritearkki (kauppa_ui.png) käytetään sellaisenaan: tiedostoa ei rajata eikä muokata. Selain lukee
  // palat suoraan arkista alkuperäisinä pikseleinä (ei skaalausta tallennettaessa) ja käyttää ne 9-viipaleina.
  const UI_ATLAS = { yla: [598, 28, 927, 116], tab_on: [605, 155, 177, 65], tab: [787, 156, 175, 64], pun: [1304, 232, 185, 60],
    syaani: [612, 309, 190, 57], syaani_p: [612, 366, 190, 58], sin: [808, 309, 175, 57], sin_p: [808, 366, 175, 58], harm: [989, 309, 173, 57], harm_p: [989, 366, 173, 58],
    kelt: [1168, 309, 167, 57], kelt_p: [1168, 366, 167, 58], viol: [1342, 309, 175, 57], viol_p: [1342, 366, 175, 58],
    valinta: [612, 440, 254, 54], kentta: [613, 501, 497, 50], kentta_t: [1137, 442, 379, 47], nak_on: [614, 560, 87, 67], nak: [1302, 566, 66, 61],
    ruutu: [828, 568, 58, 58], ruutu_ok: [906, 568, 61, 58], k_ltd: [612, 652, 110, 104], k_rare: [612, 776, 110, 98], k_perus: [612, 892, 110, 100],
    p_ltd: [1168, 643, 119, 50], p_rare: [1168, 702, 119, 49], p_perus: [1168, 760, 119, 50], valittu: [1305, 641, 216, 170], sivu: [1172, 932, 64, 66], sivu_on: [1373, 931, 70, 67] };
  { const sheet = new Image(); sheet.onload = () => {
      try { for (const [k, [x, y, w, h]] of Object.entries(UI_ATLAS)) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
          cv.getContext('2d').drawImage(sheet, x, y, w, h, 0, 0, w, h); win.style.setProperty('--ui-' + k.replace('_', '-'), `url(${cv.toDataURL('image/png')})`);
          if (k === 'syaani' || k === 'syaani_p') {   // arkissa ei ole vihreää nappia: väliaikaisesti syaanista sävysiirrolla (ilmoitettu puuttuvana spritenä)
            const g = document.createElement('canvas'); g.width = w; g.height = h; const gc = g.getContext('2d'); gc.filter = 'hue-rotate(-62deg) saturate(1.05)'; gc.drawImage(cv, 0, 0);
            win.style.setProperty(k === 'syaani' ? '--ui-vihr' : '--ui-vihr-p', `url(${g.toDataURL('image/png')})`); } }
        win.classList.add('ui'); } catch (e) { /* ilman spritejä käytetään tavallisia tyylejä */ } };
    sheet.src = 'assets/ui/market/kauppa_ui.png'; }
  const $ = q => win.querySelector(q), body = $('.body');
  let me = null, market = null, adm = null, hist = null, values = {}, vr = '30', cardPk = null, tab = 'market', busy = false, sel = 0; const flt = { rar: 'all', q: '', sort: 'new', cat: 'all', rars: { ltd: true, rare: true, common: true }, min: '', max: '', view: 'list', page: 1 }; let pick = 0, ctab = 'value';

  btn.hidden = true; document.body.appendChild(btn);   // vasemmassa yläkulmassa huoneen pelaajamäärän alla
  function texts() {
    btn.title = ISO.t('mk_open'); btn.setAttribute('aria-label', ISO.t('mk_open')); $('h3').textContent = ISO.t('mk_open'); $('.x').setAttribute('aria-label', ISO.t('mk_close'));
    for (const b of win.querySelectorAll('.tabs button')) b.querySelector('span').textContent = ISO.t('mk_tab_' + b.dataset.t);
  }
  let sayT = 0;
  function say(text, err, good) { const m = $('.msg'); m.textContent = text || ''; m.classList.toggle('err', !!err); m.classList.toggle('ok', !!good); clearTimeout(sayT); if (text && (err || good)) sayT = setTimeout(() => { m.textContent = ''; }, 5000); }
  function coins(n) { sync(); btn.querySelector('.n').textContent = n == null ? '–' : fmt(n); $('.bal .v').textContent = n == null ? '–' : fmt(n); }
  const send = p => { ISO.net.send(p); };

  // nappi spritearkin tyyliin: väri (g vihreä, r punainen, p violetti, c syaani, s sininen) + kuvake + teksti
  const ic = n => `<img src="${MI}${n}.png" alt="" aria-hidden="true">`;
  const priceTag = p => `<span class="ptag"><img src="${MI}kolikko.png" alt="" aria-hidden="true">${esc(fmt(p))}</span>`;
  const askTag = p => `<span class="ptag"><small>${esc(ISO.t('v_ask'))}</small><span style="display:inline-flex;align-items:center;gap:4px"><img src="${MI}kolikko.png" alt="" aria-hidden="true">${esc(fmt(p))}</span></span>`;
  const dirOf = pct => pct == null ? 'fl' : pct > 0 ? 'up' : pct < 0 ? 'dn' : 'fl';
  const pctTxt = pct => pct == null ? '' : (pct > 0 ? '▲ +' : pct < 0 ? '▼ ' : '■ ') + String(pct).replace('.', ISO.LANG === 'fi' ? ',' : '.') + ' %';
  // pieni arvokäyrä kauppariville (arvot palvelimelta; ei keksittyjä pisteitä)
  function spark(arr, cls) {
    const col = { up: '#5FD36A', dn: '#FF7A6E', fl: '#9DB3CB' }[cls];
    if (!arr || arr.length < 2) return `<svg viewBox="0 0 44 14" aria-hidden="true"><line x1="1" y1="7" x2="43" y2="7" stroke="#55708f" stroke-width="1.5" stroke-dasharray="3 3"/></svg>`;
    const lo = Math.min(...arr), hi = Math.max(...arr), sp = hi - lo || 1;
    const pts = arr.map((v, i) => `${(1 + i * 42 / (arr.length - 1)).toFixed(1)},${(12 - (v - lo) * 10 / sp).toFixed(1)}`).join(' ');
    return `<svg viewBox="0 0 44 14" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  }
  function valueLine(def, rarity) {
    if (rarity === 'common') return '';
    const v = values[def]; if (!v || v.value == null) return `<span class="mv">${spark(null)}${esc(ISO.t('v_row_none'))}</span>`;
    const d = v.status === 'stale' ? 'fl' : dirOf(v.pct30);
    return `<span class="mv" title="${esc(ISO.t('v_value'))}">${spark(v.spark, d)}<span>${esc(ISO.t('v_row', { v: '' }))}<b>${esc(fmt(v.value))}</b></span>${v.status === 'stale' ? `<span class="fl">· ${esc(ISO.t('v_stale'))}</span>` : v.pct30 != null ? `<span class="${d}">${esc(pctTxt(v.pct30))}</span>` : ''}</span>`;
  }
  const empty = key => `<div class="empty big"><img src="${MI}laatikko_iso.png" alt="" aria-hidden="true"><span>${esc(ISO.t(key))}</span></div>`;
  function itemRow(it, actions, more, noPic) {
    const pic = picUrl(it.def);
    return `<div class="it${noPic ? ' selp' : ''}" data-id="${it.id}" data-item="${it.item ?? it.id}">${noPic ? '' : `<div class="pic fr ${esc(it.rarity)}">${pic ? `<img src="${esc(pic)}" alt="">` : ''}</div>`}` +
      `<div><div class="nm">${esc(it.name)}</div><div class="sub">${badge(it.rarity, it.serial, it.max)}${more || ''}</div></div><div class="acts">${actions}</div></div>`;
  }
  function renderMine(listed) {
    if (!me) { body.innerHTML = `<div class="empty">${esc(ISO.t('mk_loading'))}</div>`; return; }
    const list = me.items.filter(it => listed ? it.location === 'listing' : it.location !== 'listing');
    if (!list.length) { body.innerHTML = empty(listed ? 'mk_none_listings' : 'mk_none_items'); return; }
    // Omat: kompakti ruudukko; valittu esine näkyy alla toimintoineen (myy, lahjoita)
    let grid = '', rows = list;
    if (!listed) {
      if (!list.some(x => x.id === sel)) sel = (list.find(x => x.location === 'inventory') || list[0]).id;
      grid = `<div class="grid">${list.map(it => { const pu = picUrl(it.def); return `<button type="button" class="tile${it.id === sel ? ' on' : ''}" data-id="${it.id}" title="${esc(it.name)}">` +
        `<span class="tp">${pu ? `<img src="${esc(pu)}" alt="">` : ''}</span><span class="tn">${esc(it.name)}</span><span class="tb">${badge(it.rarity, it.serial, it.max)}</span></button>`; }).join('')}</div>`;
      rows = list.filter(x => x.id === sel);
    }
    body.innerHTML = grid + rows.map(it => {
      const st = it.location === 'listing' ? `<span class="kv3"><span>${esc(ISO.t('mk_l_price'))}</span><b>${esc(fmt(it.price))}</b><span>${esc(ISO.t('mk_l_fee'))} ${me.eco ? me.eco.feePct : 0} %</span><b>−${esc(fmt(feeOf(it.price)))}</b><span>${esc(ISO.t('mk_l_net'))}</span><b class="gold">${esc(fmt(it.price - feeOf(it.price)))}</b></span>`
        : it.location === 'room' ? `<span>${esc(ISO.t('mk_in_room'))}</span>` : '';
      const acts = it.location === 'listing' ? `<button type="button" class="mbtn s repr">${ic('lappu')}${esc(ISO.t('mk_reprice'))}</button><button type="button" class="mbtn r unsell">${ic('rasti')}${esc(ISO.t('mk_unsell'))}</button>`
        : it.location === 'inventory' ? `<button type="button" class="mbtn g sell">${ic('kolikot')}${esc(ISO.t('mk_sell'))}</button><button type="button" class="mbtn p gift">${ic('lahja')}${esc(ISO.t('mk_gift'))}</button>` : '';
      return itemRow(it, acts, st, !listed).replace(/<\/div>$/, `<div class="more" hidden></div></div>`);
    }).join('');
    for (const t of body.querySelectorAll('.tile')) t.onclick = () => { sel = +t.dataset.id; render(); };   // render() kytkee myös kortin avauksen
    for (const row of body.querySelectorAll('.it')) {
      const it = me.items.find(x => x.id === +row.dataset.id), more = row.querySelector('.more');
      const b = q => row.querySelector(q);
      if (b('.sell')) b('.sell').onclick = () => {
        more.hidden = !more.hidden; more.innerHTML = `<input type="number" min="1" max="1000000" inputmode="numeric" placeholder="${esc(ISO.t('mk_price'))}" aria-label="${esc(ISO.t('mk_price'))}"><button type="button" class="mbtn g go">${ic('kolikot')}${esc(ISO.t('mk_sell_go'))}</button><span class="net"></span>`;
        const inp = more.querySelector('input'), net = more.querySelector('.net'); inp.focus();
        const sug = [it.last ? ['mk_sug_last', it.last] : null, it.low ? ['mk_sug_low', it.low] : null].filter(Boolean);
        if (sug.length) { more.insertAdjacentHTML('beforeend', `<div class="chips">${sug.map(([k, p]) => `<button type="button" class="chip" data-p="${p}">${esc(ISO.t(k, { p: fmt(p) }))}</button>`).join('')}</div>`);
          for (const c of more.querySelectorAll('.chip')) c.onclick = () => { inp.value = c.dataset.p; inp.oninput(); }; }
        inp.oninput = () => { const p = Math.floor(+inp.value); net.textContent = p >= 1 && p <= 1000000 ? ISO.t('mk_net', { p: fmt(p), f: fmt(feeOf(p)), n: fmt(p - feeOf(p)) }) : ''; };
        more.querySelector('.go').onclick = () => { const p = Math.floor(+inp.value); if (!(p >= 1 && p <= 1000000)) { say(errText('bad_price'), true); return; } act({ h: 'mk_sell', item: it.id, price: p, ref: ref() }); };
      };
      if (b('.gift')) b('.gift').onclick = () => {
        more.hidden = !more.hidden; more.innerHTML = `<input type="text" maxlength="16" placeholder="${esc(ISO.t('mk_gift_to'))}" aria-label="${esc(ISO.t('mk_gift_to'))}"><button type="button" class="mbtn p go">${ic('lahja')}${esc(ISO.t('mk_gift_go'))}</button>`;
        const inp = more.querySelector('input'); inp.focus();
        more.querySelector('.go').onclick = () => {
          const n = inp.value.trim(); if (!n) return;
          const r = '' + ref();   // sama viite vahvistukseen asti: tuplapainallus ei lahjoita kahdesti
          more.innerHTML = `<span class="warn">${esc(ISO.t('mk_gift_warn', { to: n }))}</span><span class="sub">${esc(it.name)} ${badge(it.rarity, it.serial, it.max)}</span>` +
            `<button type="button" class="mbtn p ok">${ic('lahja')}${esc(ISO.t('mk_gift_confirm'))}</button><button type="button" class="mbtn s no">${ic('rasti')}${esc(ISO.t('mk_cancel'))}</button>`;
          more.querySelector('.ok').onclick = () => act({ h: 'mk_gift', item: it.id, to: n, ref: r });
          more.querySelector('.no').onclick = () => { more.hidden = true; };
        };
      };
      if (b('.unsell')) b('.unsell').onclick = () => act({ h: 'mk_unsell', listing: it.listing });
      if (b('.repr')) b('.repr').onclick = () => {
        more.hidden = !more.hidden; more.innerHTML = `<input type="number" min="1" max="1000000" inputmode="numeric" value="${it.price}" aria-label="${esc(ISO.t('mk_price'))}"><button type="button" class="mbtn g go">${ic('lappu')}${esc(ISO.t('mk_reprice_go'))}</button><span class="net"></span>`;
        const inp = more.querySelector('input'), net = more.querySelector('.net'); inp.focus();
        inp.oninput = () => { const p = Math.floor(+inp.value); net.textContent = p >= 1 && p <= 1000000 ? ISO.t('mk_net', { p: fmt(p), f: fmt(feeOf(p)), n: fmt(p - feeOf(p)) }) : ''; }; inp.oninput();
        more.querySelector('.go').onclick = () => { const p = Math.floor(+inp.value); if (!(p >= 1 && p <= 1000000)) { say(errText('bad_price'), true); return; } act({ h: 'mk_reprice', listing: it.listing, price: p }); };
      };
    }
  }
  function renderHist() {
    if (!hist) { body.innerHTML = `<div class="empty">${esc(ISO.t('mk_loading'))}</div>`; return; }
    if (!hist.length) { body.innerHTML = empty('mk_none_hist'); return; }
    // tapahtumat päivittäin; historia sisältää vain toteutuneet kaupat (lahjat ja jaot eivät ole kauppahistoriassa)
    const loc = ISO.LANG === 'fi' ? 'fi-FI' : 'en-GB'; let day = '', h = '';
    for (const e of hist) {
      const dd = new Date(e.at).toLocaleDateString(loc, { weekday: 'short', day: 'numeric', month: 'numeric', year: 'numeric' });
      if (dd !== day) { day = dd; h += `<h5 class="hday">${esc(dd)}</h5>`; }
      const pic = picUrl(e.def);
      h += `<div class="hcard ${e.sold ? 'in' : 'out'}"><div class="pic fr ${esc(e.rarity)}">${pic ? `<img src="${esc(pic)}" alt="">` : ''}</div>` +
        `<div class="inf"><b class="nm">${esc(e.name)}</b><div class="sub">${badge(e.rarity, e.serial, e.max)}</div>` +
        `<span class="who">${esc(ISO.t(e.sold ? 'h_sold' : 'h_bought'))} · ${esc(ISO.t(e.sold ? 'h_with' : 'h_from', { o: e.other }))} · ${esc(new Date(e.at).toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' }))}</span></div>` +
        `<span class="price">${e.sold ? '+' + esc(fmt(e.price - e.fee)) : '−' + esc(fmt(e.price))}</span></div>`;
    }
    body.innerHTML = `<div class="hlist">${h}</div>`;
  }
  // suosikit: esinetyypit, tallessa tässä selaimessa pelaajakohtaisesti (ei vaikuta kauppaan eikä arvoihin)
  const favKey = () => 'pixeltown.fav.' + ((ISO.auth && ISO.auth.user && ISO.auth.user.id) || 0);
  let favs = null;
  const favSet = () => { if (!favs) { try { favs = new Set(JSON.parse(localStorage.getItem(favKey()) || '[]')); } catch (e) { favs = new Set(); } } return favs; };
  function favToggle(def) { const f = favSet(); if (f.has(def)) f.delete(def); else f.add(def); try { localStorage.setItem(favKey(), JSON.stringify([...f].slice(-300))); } catch (e) { /* - */ } }
  // pikselisydän (oma piirros, 9×8 pikseliä): tyhjä ja täytetty ovat täsmälleen samankokoisia
  const HEART = ['.XX...XX.', 'XooX.XooX', 'XoooXoooX', 'XoooooooX', '.XoooooX.', '..XoooX..', '...XoX...', '....X....'];
  const heart = on => `<svg viewBox="0 0 9 8" shape-rendering="crispEdges" aria-hidden="true">${HEART.map((r, y) => [...r].map((c, x) => c === 'X' ? `<rect x="${x}" y="${y}" width="1" height="1" fill="${on ? '#8E1F3A' : '#C9D7E8'}"/>` : c === 'o' && on ? `<rect x="${x}" y="${y}" width="1" height="1" fill="#FF5C7C"/>` : '').join('')).join('')}</svg>`;
  const wide = () => innerWidth >= 1000 && innerHeight >= 600;
  // arvolaatikko kauppariville: muutos-% ja 30 päivän arvokäyrä (vain todelliset arviot)
  function trendBox(def, rarity) {
    if (rarity === 'common') return `<div class="trb none"><span class="pb fl">–</span><span class="cap">${esc(ISO.t('v_common_short'))}</span></div>`;
    const v = values[def];
    if (!v || v.value == null) return `<div class="trb none"><span class="pb fl">${esc(ISO.t('m_noval'))}</span><svg viewBox="0 0 80 26" aria-hidden="true"><line x1="2" y1="14" x2="78" y2="14" stroke="#55708f" stroke-width="1.5" stroke-dasharray="4 4"/></svg><span class="cap">${esc(ISO.t('m_30d'))}</span></div>`;
    const d = v.status === 'stale' ? 'fl' : dirOf(v.pct30), col = { up: '#5FD36A', dn: '#FF7A6E', fl: '#9DB3CB' }[d], arr = v.spark && v.spark.length > 1 ? v.spark : [v.value, v.value];
    const lo = Math.min(...arr), hi = Math.max(...arr), sp = hi - lo || 1, pts = arr.map((x, i) => [2 + i * 76 / (arr.length - 1), 22 - (x - lo) * 16 / sp]);
    const line = pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
    return `<div class="trb ${d}"><span class="pb ${d}">${v.status === 'stale' ? esc(ISO.t('v_stale')) : v.pct30 == null ? esc(fmt(v.value)) : esc(pctTxt(v.pct30))}</span>` +
      `<svg viewBox="0 0 80 26" aria-hidden="true"><polygon points="2,25 ${line} 78,25" fill="${col}" opacity=".18"/><polyline points="${line}" fill="none" stroke="${col}" stroke-width="1.8" stroke-linejoin="round"/></svg>` +
      `<span class="cap">${esc(ISO.t('v_row', { v: '' }))}${esc(fmt(v.value))} · ${esc(ISO.t('m_30d'))}</span></div>`;
  }
  // pieni arvotieto riville: todellinen arvo + käyrä + muutos, tai lyhyt "ei vielä markkina-arvoa" (ei tyhjää laatikkoa)
  function miniValue(def, rarity) {
    if (rarity === 'common') return '';
    const v = values[def];
    if (!v || v.value == null) return `<span class="mv2 none">${esc(ISO.t('m_noval2'))}</span>`;
    const d = v.status === 'stale' ? 'fl' : dirOf(v.pct30), col = { up: '#55CD8B', dn: '#E76A70', fl: '#8496AA' }[d], arr = v.spark && v.spark.length > 1 ? v.spark : null;
    let svg = '';
    if (arr) { const lo = Math.min(...arr), hi = Math.max(...arr), sp = hi - lo || 1; svg = `<svg viewBox="0 0 48 14" aria-hidden="true"><polyline points="${arr.map((x, i) => (1 + i * 46 / (arr.length - 1)).toFixed(1) + ',' + (12 - (x - lo) * 10 / sp).toFixed(1)).join(' ')}" fill="none" stroke="${col}" stroke-width="1.6" stroke-linejoin="round"/></svg>`; }
    return `<span class="mv2" title="${esc(ISO.t('v_value'))}"><span class="k">${esc(ISO.t('m_val_short'))}</span><b>${esc(fmt(v.value))}</b>${svg}` +
      (v.status === 'stale' ? `<span class="fl">${esc(ISO.t('v_stale'))}</span>` : v.pct30 != null ? `<span class="${d}">${esc(pctTxt(v.pct30))}</span>` : '') + `<span class="per">${esc(ISO.t('m_30d_short'))}</span></span>`;
  }
  function marketRow(l, grid) {
    const pic = picUrl(l.def), on = favSet().has(l.def);
    const cnt = l.rarity === 'ltd' && l.max ? ISO.t('m_edition', { n: fmt(l.max) }) : l.circ != null ? ISO.t('m_circ', { n: fmt(l.circ) }) : '';
    const btn = l.mine ? `<span class="own">${esc(ISO.t('mk_own'))}</span>` : `<button type="button" class="mbtn c buy">${esc(ISO.t('mk_buy'))}</button>`;
    return `<div class="it r3${grid ? ' g3' : ''}${pick === l.item && wide() ? ' sel' : ''}" data-id="${l.id}" data-item="${l.item}">` +
      `<div class="pic fr ${esc(l.rarity)}">${pic ? `<img src="${esc(pic)}" alt="">` : ''}</div>` +
      `<div class="inf"><div class="nl"><span class="nm">${esc(l.name)}</span><button type="button" class="fav${on ? ' on' : ''}" aria-pressed="${on}" aria-label="${esc(ISO.t(on ? 'm_fav_del' : 'm_fav_add'))}" title="${esc(ISO.t(on ? 'm_fav_del' : 'm_fav_add'))}">${heart(on)}</button></div>` +
      `<div class="sub">${badge(l.rarity, l.serial, l.max)}</div><span class="who">${esc(ISO.t('mk_seller', { n: l.seller }))}${cnt ? ' · ' + esc(cnt) : ''}</span>${miniValue(l.def, l.rarity)}</div>` +
      `<div class="acts">${askTag(l.price)}${btn}</div><div class="more" hidden></div></div>`;
  }
  function renderMarket() {
    if (!market) { body.innerHTML = `<div class="empty">${esc(ISO.t('mk_loading'))}</div>`; return; }
    if (me && me.eco && !me.eco.marketOn) { body.innerHTML = `<div class="empty">${esc(ISO.t('mk_closed_market'))}</div>`; return; }
    const W = wide(), fee = me && me.eco ? `<div class="feeline">${esc(ISO.t('mk_fee', { n: me.eco.feePct }))}</div>` : '';
    const q = flt.q.trim().toLowerCase(), f = favSet(), mn = flt.min === '' ? null : +flt.min, mx = flt.max === '' ? null : +flt.max, pv = l => (values[l.def] || {}).pct30;
    const shown = market.filter(l => flt.rars[l.rarity] !== false && (!q || String(l.name).toLowerCase().includes(q)) && (mn == null || l.price >= mn) && (mx == null || l.price <= mx) &&
      (flt.cat === 'all' || (flt.cat === 'fav' && f.has(l.def)) || (flt.cat === 'up' && pv(l) > 0) || (flt.cat === 'down' && pv(l) < 0)))
      .sort((a, b) => flt.sort === 'cheap' ? a.price - b.price : flt.sort === 'dear' ? b.price - a.price
        : flt.sort === 'value' ? ((values[b.def] || {}).value || 0) - ((values[a.def] || {}).value || 0) : flt.sort === 'trend' ? (pv(b) ?? -1e9) - (pv(a) ?? -1e9) : b.id - a.id);
    const per = W ? 6 : 8, pages = Math.max(1, Math.ceil(shown.length / per)); flt.page = Math.min(Math.max(1, flt.page), pages);
    const list = shown.slice((flt.page - 1) * per, flt.page * per);
    const sorts = `<select class="fs" aria-label="${esc(ISO.t('m_order'))}">${[['new', 'mk_s_new'], ['cheap', 'mk_s_cheap'], ['dear', 'mk_s_dear'], ['value', 'm_s_value'], ['trend', 'm_s_trend']].map(([v, k]) => `<option value="${v}">${esc(ISO.t(k))}</option>`).join('')}</select>`;
    const search = `<label class="fqw">${ic('suurennuslasi')}<input class="fq" type="search" maxlength="40" placeholder="${esc(ISO.t('mk_f_search'))}" aria-label="${esc(ISO.t('mk_f_search'))}"></label>`;
    const chk = (k, label) => `<label class="ck"><input type="checkbox" data-r="${k}"${flt.rars[k] ? ' checked' : ''}><span class="bx ${k}"></span>${esc(label)}</label>`;
    const rarChecks = chk('ltd', 'LTD') + chk('rare', 'RARE') + chk('common', ISO.t('m_common'));
    const cats = [['all', W || innerWidth < 420 ? 'm_c_all2' : 'm_c_all'], ['fav', 'm_c_fav'], ['up', 'm_c_up'], ['down', 'm_c_down']];
    let pager = '';
    if (pages > 1) {
      const nums = []; for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - flt.page) <= (W ? 2 : 1)) nums.push(i); else if (nums[nums.length - 1] !== '…') nums.push('…');
      pager = `<nav class="pager">${W ? `<button type="button" data-p="1" aria-label="${esc(ISO.t('m_first'))}">«</button>` : ''}<button type="button" data-p="${flt.page - 1}" aria-label="${esc(ISO.t('m_prev'))}"${flt.page === 1 ? ' disabled' : ''}>‹</button>` +
        nums.map(n => n === '…' ? '<span>…</span>' : `<button type="button" data-p="${n}" class="${n === flt.page ? 'on' : ''}" aria-label="${esc(ISO.t('m_page', { n }))}"${n === flt.page ? ' aria-current="page"' : ''}>${n}</button>`).join('') +
        `<button type="button" data-p="${flt.page + 1}" aria-label="${esc(ISO.t('m_next'))}"${flt.page === pages ? ' disabled' : ''}>›</button>${W ? `<button type="button" data-p="${pages}" aria-label="${esc(ISO.t('m_last'))}">»</button>` : ''}</nav>`;
    }
    const rows = list.length ? `<div class="rows${flt.view === 'grid' && !W ? ' grid3' : ''}">${list.map(l => marketRow(l, flt.view === 'grid' && !W)).join('')}</div>`
      : market.length && flt.cat === 'fav' ? `<div class="empty">${esc(ISO.t('m_none_fav'))}</div>` : market.length ? `<div class="empty">${esc(ISO.t('m_none_found'))}</div>` : empty('mk_none_market');
    if (W) {
      body.innerHTML = `<div class="mk3"><aside class="side"><section class="box"><h4>${esc(ISO.t('m_cats'))}</h4>${cats.map(([v, k]) => `<button type="button" class="cat${flt.cat === v ? ' on' : ''}" data-c="${v}">${esc(ISO.t(k))}</button>`).join('')}</section>` +
        `<section class="box"><h4>${esc(ISO.t('m_filters'))}</h4><div class="grp"><span>${esc(ISO.t('m_rarity'))}</span>${rarChecks}</div>` +
        `<div class="grp"><span>${esc(ISO.t('m_price'))}</span><div class="mm"><input class="pmin" inputmode="numeric" placeholder="${esc(ISO.t('m_min'))}" aria-label="${esc(ISO.t('m_min'))}" value="${esc(flt.min)}"><b>–</b><input class="pmax" inputmode="numeric" placeholder="${esc(ISO.t('m_max'))}" aria-label="${esc(ISO.t('m_max'))}" value="${esc(flt.max)}"></div></div>` +
        `<div class="grp"><span>${esc(ISO.t('m_order'))}</span>${sorts}</div><button type="button" class="mbtn c rf">${esc(ISO.t('m_refresh'))}</button></section></aside>` +
        `<div class="mid"><div class="flt2">${search}</div>${fee}${rows}${pager}</div></div>`;
    } else {
      body.innerHTML = `<div class="bnr"><b>${ISO.t('m_banner')}</b><span>${esc(ISO.t('m_banner_sub'))}</span></div>` +
        `<div class="flt3"><select class="fc" aria-label="${esc(ISO.t('m_cats'))}">${cats.map(([v, k]) => `<option value="${v}">${esc(ISO.t(k))}</option>`).join('')}</select>${sorts}</div>` +
        `<div class="flt4">${search}<div class="vw"><button type="button" data-v="grid" class="${flt.view === 'grid' ? 'on' : ''}" aria-label="${esc(ISO.t('m_view_grid'))}" aria-pressed="${flt.view === 'grid'}"><i class="gi"></i></button>` +
        `<button type="button" data-v="list" class="${flt.view === 'list' ? 'on' : ''}" aria-label="${esc(ISO.t('m_view_list'))}" aria-pressed="${flt.view === 'list'}"><i class="li"></i></button></div></div>` +
        `<div class="cks">${rarChecks}${fee}</div>${rows}${pager}`;
    }
    const $b = x => body.querySelector(x), fs = $b('.fs'), fq = $b('.fq'), fc = $b('.fc');
    fs.value = flt.sort; fq.value = flt.q; if (fc) fc.value = flt.cat;
    fs.onchange = () => { flt.sort = fs.value; flt.page = 1; renderMarket(); };
    if (fc) fc.onchange = () => { flt.cat = fc.value; flt.page = 1; renderMarket(); };
    fq.oninput = () => { flt.q = fq.value; flt.page = 1; const pos = fq.selectionStart; renderMarket(); const f2 = body.querySelector('.fq'); f2.focus(); try { f2.setSelectionRange(pos, pos); } catch (e) { /* - */ } };
    for (const c of body.querySelectorAll('.ck input')) c.onchange = () => { flt.rars[c.dataset.r] = c.checked; flt.page = 1; renderMarket(); };
    for (const c of body.querySelectorAll('.cat')) c.onclick = () => { flt.cat = c.dataset.c; flt.page = 1; renderMarket(); };
    for (const v of body.querySelectorAll('.vw button')) v.onclick = () => { flt.view = v.dataset.v; renderMarket(); };
    for (const p of body.querySelectorAll('.pager button')) p.onclick = () => { flt.page = +p.dataset.p; renderMarket(); body.scrollTop = 0; };
    const pm = (el, k) => { if (el) el.onchange = () => { const v = el.value.replace(/\D/g, ''); flt[k] = v; flt.page = 1; renderMarket(); }; };
    pm($b('.pmin'), 'min'); pm($b('.pmax'), 'max'); if ($b('.rf')) $b('.rf').onclick = () => { send({ h: 'mk_list' }); send({ h: 'mk_me' }); };
    for (const row of body.querySelectorAll('.it[data-item]')) {
      for (const el of row.querySelectorAll('.pic,.nm,.mv2')) el.onclick = () => { pick = +row.dataset.item; if (wide()) for (const r of body.querySelectorAll('.it.sel')) r.classList.remove('sel'); row.classList.toggle('sel', wide()); openCard(pick); };
      const fv = row.querySelector('.fav'); fv.onclick = e => { e.stopPropagation(); const l = market.find(x => x.id === +row.dataset.id); favToggle(l.def); renderMarket(); if (cardPk && cardPk.item.def === l.def) renderCard(cardPk); };
    }
    for (const row of body.querySelectorAll('.it')) {
      const l = market.find(x => x.id === +row.dataset.id), b = row.querySelector('.buy'), more = row.querySelector('.more'); if (!b) continue;
      b.onclick = () => {
        const r = '' + ref(), after = me ? me.coins - l.price : null;
        more.hidden = false;
        more.innerHTML = `<span class="net">${esc(ISO.t('mk_buy_what', { n: l.name, s: l.serial ? '#' + l.serial + (l.max ? '/' + l.max : '') : '', p: fmt(l.price), b: after == null ? '–' : fmt(after) }))}</span>` +
          `<button type="button" class="mbtn c buy ok"${after != null && after < 0 ? ' disabled' : ''}>${esc(ISO.t('mk_confirm_buy'))}</button><button type="button" class="mbtn s no">${esc(ISO.t('mk_cancel'))}</button>`;
        more.querySelector('.ok').onclick = () => { last.buy = l; act({ h: 'mk_buy', listing: l.id, price: l.price, ref: r }); };
        more.querySelector('.no').onclick = () => { more.hidden = true; };
      };
    }
    // leveällä näytöllä valitun esineen tiedot näkyvät oikeassa sarakkeessa
    if (W && list.length) { const c = card(); if (c.hidden || !list.some(l => l.item === pick) && !cardPk) { pick = list.some(l => l.item === pick) ? pick : list[0].item; const r = body.querySelector(`.it[data-item="${pick}"]`); if (r) r.classList.add('sel'); if (c.hidden) openCard(pick); } }
  }
  function renderAdmin() {
    if (!adm) { body.innerHTML = `<div class="empty">${esc(ISO.t('mk_loading'))}</div>`; return; }
    const can = p => adm.perms.includes(p), sprites = Object.keys(ISO.FURNI || {});
    let h = '';
    if (can('item_define')) h += `<section class="sec"><h4>${esc(ISO.t('adm_new'))}</h4><form class="f nd">
      <label>${esc(ISO.t('adm_pic'))}<select name="f_pic">${sprites.map(s => `<option value="${esc(s)}">${esc(ISO.furniName(s))}</option>`).join('')}</select></label>
      <label>${esc(ISO.t('adm_rarity'))}<select name="f_rar"><option value="common">COMMON</option><option value="rare">RARE</option><option value="ltd" selected>LTD</option></select></label>
      <label class="w">${esc(ISO.t('adm_id'))}<input name="f_id" maxlength="40" autocomplete="off" placeholder="kissapatsas_kulta"></label>
      <label class="w">${esc(ISO.t('adm_name'))}<input name="f_name" maxlength="60" autocomplete="off"></label>
      <label>${esc(ISO.t('adm_max'))}<input name="f_max" type="number" min="1" max="100000" value="50"></label>
      <label>${esc(ISO.t('adm_reason'))}<input name="f_reason" maxlength="200"></label>
      <button type="submit" class="mbtn s">${ic('uusi')}${esc(ISO.t('adm_create'))}</button></form></section>`;
    h += `<section class="sec"><h4>${esc(ISO.t('adm_types'))}</h4>`;
    if (!adm.defs.length) h += `<div class="empty">${esc(ISO.t('adm_none'))}</div>`;
    for (const d of adm.defs) {
      const st = d.releasedAt ? ISO.t('adm_released') : ISO.t('adm_draft');
      const acts = (!d.releasedAt && can('item_release') ? `<button type="button" class="mbtn s rel">${ic('julkaise')}${esc(ISO.t('adm_release'))}</button>` : '') +
        (d.releasedAt && can('item_issue') ? `<button type="button" class="mbtn s iss">${ic('anna')}${esc(ISO.t('adm_issue_to'))}</button>` : '') +
        (can('item_remove') ? `<button type="button" class="mbtn s cps">${ic('loki')}${esc(ISO.t('adm_copies'))}</button>` : '');
      h += itemRow({ id: d.id, def: d.id, name: d.name, rarity: d.rarity, serial: null, max: null }, acts,
        `<span>${esc(d.id)}</span><span>${esc(st)}</span><span>${esc(ISO.t('adm_issued', { n: d.issued + (d.maxEdition ? '/' + d.maxEdition : '') }))}</span>`).replace(/<\/div>$/, `<div class="more" hidden></div></div>`);
    }
    h += `</section>`;
    if (can('staff_admin')) h += `<section class="sec"><h4>${esc(ISO.t('adm_perms'))}</h4><form class="f pm">
      <label>${esc(ISO.t('adm_perm_player'))}<input name="p_name" maxlength="16" autocomplete="off"></label>
      <label>&nbsp;<select name="p_perm">${PERMS.map(p => `<option value="${p}">${esc(ISO.t('perm_' + p))}</option>`).join('')}</select></label>
      <label class="w">${esc(ISO.t('adm_reason10'))}<input name="p_reason" maxlength="200"></label>
      <button type="submit" class="mbtn s">${ic('kilpi')}${esc(ISO.t('adm_perm_give'))}</button><button type="button" class="mbtn r take">${ic('miinus')}${esc(ISO.t('adm_perm_take'))}</button></form></section>`;
    if (adm.trades) {
      const fl = adm.flags || [], when = t => new Date(t).toLocaleDateString(ISO.LANG === 'fi' ? 'fi-FI' : 'en-GB');
      h += `<section class="sec"><h4>${esc(ISO.t('adm_review'))}</h4><h5 class="sh">${esc(ISO.t('adm_flags'))}</h5><div class="logs">` +
        (fl.length ? fl.map(f => `<div class="log"><time>${esc(when(f.at))}</time><b>${esc(ISO.t('fk_' + f.kind))}</b> ${esc(f.name)}${f.serial ? ' #' + f.serial : ''} · ${esc(fmt(f.price))} · ` +
          `<span class="${f.excluded ? 'dn' : 'fl'}">${esc(ISO.t(f.excluded ? 'adm_left_out' : 'adm_counted'))}</span><br><span class="fl">${esc(f.note)}${f.by ? ' (' + esc(f.by) + ')' : ''}</span></div>`).join('')
          : `<div class="log">${esc(ISO.t('adm_no_flags'))}</div>`) + `</div>` +
        `<h5 class="sh">${esc(ISO.t('adm_trades'))}</h5><div class="logs">` + adm.trades.map(t => `<div class="log tr" data-l="${t.listing}"><time>${esc(when(t.at))}</time><b>${esc(t.name)}${t.serial ? ' #' + t.serial : ''}</b> ${esc(fmt(t.price))} · ${esc(t.seller)} → ${esc(t.buyer)}` +
          (can('market_review') ? ` <button type="button" class="mbtn s fg">${esc(ISO.t('adm_flag_go'))}</button><div class="more" hidden></div>` : '') + `</div>`).join('') + `</div></section>`;
    }
    if (adm.audit) h += `<section class="sec"><h4>${esc(ISO.t('adm_log'))}</h4><div class="logs">` + adm.audit.map(r => `<div class="log"><time>${esc(new Date(r.at).toLocaleString(ISO.LANG === 'fi' ? 'fi-FI' : 'en-GB'))}</time><b>${esc(r.who)}</b> ${esc(r.action)}${r.def ? ' · ' + esc(r.def) : ''}${r.copy ? ' #' + r.copy : ''}${r.reason ? ' – ' + esc(r.reason) : ''}</div>`).join('') + '</div></section>';
    body.innerHTML = h;
    const nd = body.querySelector('form.nd'), F = (f, n) => f.querySelector(`[name=${n}]`);
    if (nd) {
      const pic = F(nd, 'f_pic'), rar = F(nd, 'f_rar'), fid = F(nd, 'f_id'), max = F(nd, 'f_max');
      const sync = () => { max.disabled = rar.value !== 'ltd'; if (!fid.dataset.edited) fid.value = pic.value + '_'; };
      pic.onchange = sync; rar.onchange = sync; fid.oninput = () => { fid.dataset.edited = 1; }; sync();
      nd.onsubmit = e => { e.preventDefault(); const id = fid.value.trim().toLowerCase();
        if (!spriteOf(id) || !/^[a-z0-9_]{2,40}$/.test(id)) { say(errText('bad_def'), true); return; }
        act({ h: 'adm_define', id, name: F(nd, 'f_name').value.trim(), rarity: rar.value, max: rar.value === 'ltd' ? Math.floor(+max.value) : undefined, reason: F(nd, 'f_reason').value.trim() }); };
    }
    const pm = body.querySelector('form.pm');
    if (pm) { const go = off => act({ h: 'adm_grant', name: F(pm, 'p_name').value.trim(), perm: F(pm, 'p_perm').value, reason: F(pm, 'p_reason').value.trim(), off });
      pm.onsubmit = e => { e.preventDefault(); go(false); }; pm.querySelector('.take').onclick = () => go(true); }
    for (const row of body.querySelectorAll('.log.tr')) { const b = row.querySelector('.fg'), more = row.querySelector('.more'); if (!b) continue;
      b.onclick = () => { more.hidden = !more.hidden; more.innerHTML = `<select class="k"><option value="test">${esc(ISO.t('adm_flag_test'))}</option><option value="manipulation">${esc(ISO.t('adm_flag_manip'))}</option></select>` +
        `<input class="why" placeholder="${esc(ISO.t('adm_reason10'))}" maxlength="200"><button type="button" class="mbtn r go">${esc(ISO.t('adm_flag_go'))}</button>`;
        more.querySelector('.go').onclick = () => act({ h: 'adm_flag', listing: +row.dataset.l, kind: more.querySelector('.k').value, reason: more.querySelector('.why').value.trim() }); }; }
    for (const row of body.querySelectorAll('.it')) {
      const id = row.dataset.id, more = row.querySelector('.more'), q = s => row.querySelector(s);
      if (q('.rel')) q('.rel').onclick = () => { more.hidden = false; more.innerHTML = `<input placeholder="${esc(ISO.t('adm_reason'))}" maxlength="200"><button type="button" class="mbtn s go">${ic('julkaise')}${esc(ISO.t('adm_release'))}</button>`;
        more.querySelector('.go').onclick = () => act({ h: 'adm_release', id, reason: more.querySelector('input').value.trim() }); };
      if (q('.iss')) q('.iss').onclick = () => { more.hidden = false; more.innerHTML = `<input class="who" placeholder="${esc(ISO.t('adm_perm_player'))}" maxlength="16"><input class="why" placeholder="${esc(ISO.t('adm_reason10'))}" maxlength="200"><button type="button" class="mbtn s go">${ic('anna')}${esc(ISO.t('adm_issue_go'))}</button>`;
        more.querySelector('.go').onclick = () => act({ h: 'adm_issue', def: id, to: more.querySelector('.who').value.trim(), reason: more.querySelector('.why').value.trim(), ref: ref() }); };
      if (q('.cps')) q('.cps').onclick = () => { more.hidden = false; more.innerHTML = `<div class="empty">${esc(ISO.t('mk_loading'))}</div>`; copiesFor = { id, more }; send({ h: 'adm_items', def: id }); };
    }
  }
  let copiesFor = null;
  function renderCopies(pk) {
    if (!copiesFor || copiesFor.id !== pk.def) return; const more = copiesFor.more;
    if (!pk.list.length) { more.innerHTML = `<div class="empty">${esc(ISO.t('adm_no_copies'))}</div>`; return; }
    more.innerHTML = pk.list.map(c => `<div class="log" style="width:100%;display:flex;gap:6px;align-items:center"><span style="flex:1">#${c.serial ?? c.id} · ${esc(ISO.t('adm_owner', { n: c.owner }))} · ${esc(c.location)}</span>` +
      `<button type="button" class="mbtn r rm" data-id="${c.id}">${ic('poista')}${esc(ISO.t('adm_remove'))}</button></div>`).join('') +
      `<input class="why" placeholder="${esc(ISO.t('adm_reason10'))}" maxlength="200" style="width:100%">`;
    for (const b of more.querySelectorAll('.rm')) b.onclick = () => {
      if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = ISO.t('adm_remove_sure'); return; }
      act({ h: 'adm_remove', item: +b.dataset.id, reason: more.querySelector('.why').value.trim(), ref: ref() });
    };
  }
  // esinekortti: kuva, omistaja, sijainti, toteutuneet kauppahinnat ja omistushistoria (ei arvioita)
  const card = () => win.querySelector('#mkCard');
  let cardT = 0;
  function openCard(id) {
    const c = card(); c.hidden = false; c.dataset.wait = id; c.innerHTML = `<div class="top"><b>${esc(ISO.t('mk_loading'))}</b><button type="button" class="x" aria-label="${esc(ISO.t('mk_close'))}">${ic('rasti')}</button></div>`;
    c.querySelector('.x').onclick = () => { c.hidden = true; cardPk = null; };
    send({ h: 'mk_item', item: id });
    clearTimeout(cardT); cardT = setTimeout(() => { if (!c.hidden && c.dataset.wait == id) { c.hidden = true; say(ISO.t('me_error'), true); } }, 8000);   // ei vastausta: suljetaan ja kerrotaan
  }
  const dfmt = (t, long) => new Date(t).toLocaleDateString(ISO.LANG === 'fi' ? 'fi-FI' : 'en-GB', long ? { day: 'numeric', month: 'numeric', year: 'numeric' } : { day: 'numeric', month: 'numeric' });
  // arvokortti: myyjän pyyntö, viimeisin toteutunut kauppa ja arvioitu markkina-arvo pidetään erillään
  function renderCard(pk) {
    const c = card(); if (c.hidden) return; clearTimeout(cardT); c.dataset.wait = ''; cardPk = pk;
    const it = pk.item, V = pk.value, none = ISO.t('mk_card_none'), sc0 = c.querySelector('.sc') ? c.querySelector('.sc').scrollTop : 0;
    const k = spriteOf(it.def), d = k && ISO.FURNI[k], pic = d ? d.base + (d.card ? 'card/kortti_0' : 'rot_0') + '.png' : '';
    const where = ISO.t('loc_' + it.location, { p: it.price != null ? fmt(it.price) : '' });
    const hl = pk.hist.map(h => `<div class="hl"><span>${esc(ISO.t('hk_' + h.kind, { f: h.from || 'Pixeltown', t: h.to || '', p: h.price != null ? fmt(h.price) : '' }))}</span><time>${esc(dfmt(h.at, true))}</time></div>`).join('');
    const coin = `<img class="coin" src="${MI}kolikko.png" alt="" aria-hidden="true">`, num = v => v == null ? none : esc(fmt(v)), row = (kk, vv, cls = '') => `<span>${esc(kk)}</span><b class="${cls}">${vv}</b>`;
    const edition = V && V.maxEdition != null ? V.maxEdition : it.max;
    let val = '';
    if (!V) val = '';   // vanha palvelin ilman arvoja: ei arvo-osiota
    else if (V.status === 'none' || it.rarity === 'common') val = `<p class="na2">${esc(ISO.t('v_common'))}</p>`;
    else if (V.value == null) {   // ei riittävästi kauppoja: lyhyt selitys, ei käyrää eikä aikavälejä
      val = `<div class="nov"><b>${esc(ISO.t('m_noval2'))}</b><span>${esc(ISO.t('v_none2'))}</span><small>${esc(ISO.t('v_req', { t: V.trades, mt: V.minTrades, p: V.pairs, mp: V.minPairs }))}</small></div>` +
        `<div class="kv">${it.price != null ? row(ISO.t('v_ask'), esc(fmt(it.price)), 'g') : ''}${row(ISO.t('v_last'), num(V.lastPrice))}${row(ISO.t('v_low'), num(V.lowAsk))}${row(ISO.t('v_count'), esc(fmt(V.count || 0)))}</div>`;
    } else {
      const chg = rangeChange(V, vr), dc = dirOf(chg), rl = ISO.t('v_r' + vr);
      val = `<div class="val"><span class="lbl">${esc(ISO.t('v_value'))}</span><span class="big2">${coin}${esc(fmt(V.value))}</span>` +
        (chg != null ? `<span class="chg ${dc}">${esc(pctTxt(chg))}</span>` : '') + (V.status === 'stale' ? `<span class="chip2">${esc(ISO.t('v_stale'))}</span>` : '') + `</div>` +
        `<div class="chgs">${['24h', '7d', '30d', '90d'].map(kk => { const x = V.change ? V.change[kk] : null; return x == null ? '' : `<span>${esc(kk === '24h' ? '24 h' : ISO.t('v_r' + parseInt(kk)))} <b class="${dirOf(x)}">${esc(pctTxt(x))}</b></span>`; }).join('')}</div>` +
        (V.status === 'stale' ? `<p class="note">${esc(ISO.t('v_stale_more'))}</p>` : '') +
        `<div class="rng" role="group" aria-label="${esc(ISO.t('v_chart'))}">${['7', '30', '90', 'all'].map(r => `<button type="button" data-r="${r}" class="${r === vr ? 'on' : ''}" aria-pressed="${r === vr}">${esc(ISO.t('v_r' + r))}</button>`).join('')}</div>` +
        `<div class="ccap">${esc(ISO.t('v_curve_cap', { v: fmt(V.value), r: rl }))}</div><div class="chart" aria-label="${esc(ISO.t('v_chart'))}"></div>` +
        `<div class="kv">${row(ISO.t('v_value'), num(V.value), 'g')}${it.price != null ? row(ISO.t('v_ask'), esc(fmt(it.price))) : ''}${row(ISO.t('v_last'), num(V.lastPrice))}` +
        `${row(ISO.t('v_low'), num(V.lowAsk))}${row(ISO.t('v_high'), num(V.high))}${row(ISO.t('v_count'), esc(V.excluded ? ISO.t('v_count_x', { n: fmt(V.count), x: fmt(V.excluded) }) : fmt(V.count || 0)))}` +
        `${row(ISO.t('v_updated'), V.updated ? esc(new Date(V.updated).toLocaleString(ISO.LANG === 'fi' ? 'fi-FI' : 'en-GB', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })) : none)}` +
        (it.rarity === 'ltd' ? row(ISO.t('v_existing'), num(V.existing)) : '') + `</div><p class="note">${esc(ISO.t('v_basis', { d: V.windowDays, mt: V.minTrades, mp: V.minPairs }))}</p>`;
    }
    const myName = ISO.auth && ISO.auth.user ? ISO.auth.user.name : null, fv = favSet().has(it.def);
    const canBuy = it.listing && it.price != null && it.owner !== myName;
    const info = `<div class="kv">${row(ISO.t('v_name'), esc(it.name))}${row(ISO.t('v_rarity'), esc(ISO.t('rar_' + it.rarity)))}` +
      (it.serial ? row(ISO.t('v_serialno'), '#' + esc(it.serial)) : '') + (it.rarity === 'ltd' && edition ? row(ISO.t('v_edition'), esc(ISO.t('v_edition_n', { n: fmt(edition) }))) : '') +
      row(ISO.t('mk_card_owner'), esc(it.owner)) + row(ISO.t('mk_card_where'), esc(where)) + (it.price != null ? row(ISO.t('v_ask'), esc(fmt(it.price)), 'g') : '') + `</div><h5>${esc(ISO.t('mk_card_hist'))}</h5>${hl}`;
    const ctabs = val ? `<div class="ctabs" role="tablist">${[['value', 'm_tab_value'], ['info', 'm_tab_info']].map(([kk, t]) => `<button type="button" role="tab" data-ct="${kk}" class="${ctab === kk ? 'on' : ''}" aria-selected="${ctab === kk}">${esc(ISO.t(t))}</button>`).join('')}</div>` : '';
    const favLbl = ISO.t(fv ? 'm_fav_del' : 'm_fav_add');
    c.innerHTML = `<div class="top"><b>${esc(it.name)}</b><button type="button" class="hf${fv ? ' on' : ''}" aria-pressed="${fv}" aria-label="${esc(favLbl)}" title="${esc(favLbl)}">${heart(fv)}</button>` +
      `<button type="button" class="x" aria-label="${esc(ISO.t('mk_close'))}" title="${esc(ISO.t('mk_close'))}"><img src="${MI}sulje.png" alt=""></button></div><div class="sc">` +
      `<div class="big fr ${esc(it.rarity)}">${pic ? `<img src="${esc(pic)}" alt="">` : ''}</div>` +
      `<div class="sub">${badge(it.rarity, it.serial, null)}${it.rarity === 'ltd' && edition ? `<span class="ed">${esc(ISO.t('m_edition', { n: fmt(edition) }))}</span>` : ''}</div>` + ctabs +
      (val && ctab === 'value' ? val : '') + (!val || ctab === 'info' ? info : '') +
      (canBuy ? `<div class="cfoot"><button type="button" class="mbtn g cbuy">${esc(ISO.t('m_buy_btn', { p: fmt(it.price) }))}</button></div>` : '') + `</div>`;
    c.querySelector('.x').onclick = () => { c.hidden = true; cardPk = null; };   // sulkee vain esinenäkymän
    for (const b of c.querySelectorAll('.ctabs button')) b.onclick = () => { ctab = b.dataset.ct; renderCard(cardPk); };
    c.querySelector('.hf').onclick = () => { favToggle(it.def); renderCard(cardPk); if (tab === 'market') renderMarket(); };
    const cb = c.querySelector('.cbuy');
    if (cb) cb.onclick = () => {
      if (!cb.dataset.sure) { cb.dataset.sure = 1; cb.textContent = ISO.t('m_buy_sure', { p: fmt(it.price) }); return; }   // kaksi painallusta: ei vahinko-ostoja
      last.buy = { name: it.name }; act({ h: 'mk_buy', listing: it.listing, price: it.price, ref: '' + ref() });
    };
    c.querySelector('.sc').scrollTop = sc0;
    for (const b of c.querySelectorAll('.rng button')) b.onclick = () => { vr = b.dataset.r; renderCard(cardPk); };
    const ch = c.querySelector('.chart'); if (ch) drawChart(ch, V, vr);
  }
  // muutos valitulla aikavälillä: 7/30/90 pv palvelimelta; "Kaikki" = ensimmäisestä toteutuneesta arviosta nykyiseen
  function rangeChange(V, r) {
    if (V.value == null) return null;
    if (r !== 'all') return V.change ? V.change[r + 'd'] ?? null : null;
    const first = (V.seriesAll || []).find(p => p[2] === 'ok'); if (!first || first[0] * 1000 > Date.now() - 86400000) return null;
    return Math.round((V.value - first[1]) * 1000 / first[1]) / 10;
  }
  function drawChart(el, V, r) {
    const W = Math.max(200, el.clientWidth), H = el.clientHeight || 150, now = Date.now() / 1000;
    const all = (r === 'all' ? V.seriesAll : V.series90) || [], start = r === 'all' ? (all.length ? all[0][0] : now - 86400) : now - (+r) * 86400;
    // porrasviiva: arvo pysyy samana seuraavaan arvioon asti; alkuun vain jos ennen aikaväliä oli todellinen arvo
    const before = all.filter(p => p[0] <= start).pop(), inside = all.filter(p => p[0] > start);
    const steps = [...(before ? [[start, before[1]]] : []), ...inside.map(p => [p[0], p[1]])];
    if (!steps.length || V.value == null) {
      el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><line x1="10" y1="${H / 2}" x2="${W - 10}" y2="${H / 2}" stroke="#55708f" stroke-width="2" stroke-dasharray="6 6"/></svg>` +
        `<div class="tip" style="left:50%;top:${H / 2 + 8}px;background:none;border:0;color:#9DB3CB">${esc(ISO.t('v_chart_none'))}</div>`; return;
    }
    steps.push([now, steps[steps.length - 1][1]]);
    const t0 = steps[0][0], vals = steps.map(p => p[1]); let lo = Math.min(...vals), hi = Math.max(...vals);
    const pad = Math.max(1, (hi - lo) * 0.15); lo = Math.max(0, lo - pad); hi += pad;
    const L = 40, R = 8, T = 10, B = 20, X = t => L + (t - start) * (W - L - R) / Math.max(1, now - start), Y = v => T + (hi - v) * (H - T - B) / (hi - lo);
    let path = `M${X(t0).toFixed(1)},${Y(steps[0][1]).toFixed(1)}`;
    for (let i = 1; i < steps.length; i++) path += `H${X(steps[i][0]).toFixed(1)}V${Y(steps[i][1]).toFixed(1)}`;
    const dc = dirOf(rangeChange(V, r)), col = { up: '#5FD36A', dn: '#FF7A6E', fl: '#9DB3CB' }[dc], fillA = `${path}V${H - B}H${X(t0).toFixed(1)}Z`;
    const lbl = (x, y, t, a) => `<text x="${x}" y="${y}" fill="#9DB3CB" font-size="10" font-family="Ubuntu,system-ui,sans-serif" text-anchor="${a}">${esc(t)}</text>`;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(ISO.t('v_chart'))}">` +
      `<line x1="${L}" y1="${Y(hi - pad).toFixed(1)}" x2="${W - R}" y2="${Y(hi - pad).toFixed(1)}" stroke="#244464" stroke-dasharray="2 4"/><line x1="${L}" y1="${Y(lo + pad).toFixed(1)}" x2="${W - R}" y2="${Y(lo + pad).toFixed(1)}" stroke="#244464" stroke-dasharray="2 4"/>` +
      lbl(L - 5, Y(hi - pad) + 3, fmt(Math.round(hi - pad)), 'end') + lbl(L - 5, Y(lo + pad) + 3, fmt(Math.round(lo + pad)), 'end') +
      lbl(L, H - 5, dfmt(start * 1000), 'start') + lbl(W - R, H - 5, dfmt(now * 1000), 'end') +
      `<path d="${fillA}" fill="${col}" opacity=".12"/><path d="${path}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linejoin="round"${V.status === 'stale' ? ' stroke-dasharray="6 4"' : ''}/>` +
      `<line class="gx" x1="0" y1="${T}" x2="0" y2="${H - B}" stroke="#E6EEF7" stroke-opacity=".5" visibility="hidden"/><circle class="gd" r="4" fill="${col}" stroke="#06213a" stroke-width="2" visibility="hidden"/></svg><div class="tip" hidden></div>`;
    const svg = el.querySelector('svg'), gx = el.querySelector('.gx'), gd = el.querySelector('.gd'), tip = el.querySelector('.tip');
    const show = e => {
      const rc = svg.getBoundingClientRect(), x = Math.min(W - R, Math.max(L, (e.clientX - rc.left) * W / rc.width)), t = start + (x - L) * (now - start) / (W - L - R);
      if (t < t0) { hide(); return; }
      let v = steps[0][1]; for (const p of steps) if (p[0] <= t) v = p[1];
      gx.setAttribute('x1', x); gx.setAttribute('x2', x); gx.setAttribute('visibility', 'visible'); gd.setAttribute('cx', x); gd.setAttribute('cy', Y(v)); gd.setAttribute('visibility', 'visible');
      tip.hidden = false; tip.textContent = ISO.t('v_tip', { v: fmt(v), d: dfmt(t * 1000, true) }); tip.style.left = Math.min(rc.width - 50, Math.max(50, x * rc.width / W)) + 'px';
    };
    const hide = () => { gx.setAttribute('visibility', 'hidden'); gd.setAttribute('visibility', 'hidden'); tip.hidden = true; };
    el.onpointermove = show; el.onpointerdown = show; el.onpointerleave = e => { if (e.pointerType === 'mouse') hide(); };
  }
  function render() {
    for (const b of win.querySelectorAll('.tabs button')) { b.setAttribute('aria-pressed', b.dataset.t === tab); b.classList.toggle('on', b.dataset.t === tab); }
    $('.tabs [data-t=admin]').hidden = !(me && me.perms && me.perms.length); $('.tabs').classList.toggle('n5', !$('.tabs [data-t=admin]').hidden);
    win.classList.toggle('wide', wide()); win.classList.toggle('tmk', tab === 'market'); win.classList.toggle('tls', tab === 'listings'); win.classList.toggle('tad', tab === 'admin');
    if (tab === 'mine') renderMine(false); else if (tab === 'listings') renderMine(true); else if (tab === 'market') renderMarket(); else if (tab === 'hist') renderHist(); else renderAdmin();
    $('.panel').classList.toggle('sky', !!body.querySelector('.empty.big'));
    if (tab !== 'admin') for (const row of body.querySelectorAll('.it[data-item]')) for (const el of row.querySelectorAll('.pic,.nm')) el.onclick = () => openCard(+row.dataset.item);
  }
  const last = {}; let dirtyT = 0;
  function act(p) { if (busy) return; busy = true; say(ISO.t('mk_loading')); last.op = p.h; send(p); setTimeout(() => { busy = false; }, 600); }
  function open(t) { tab = t || tab; win.hidden = false; say(''); if (ISO.friendbar) ISO.friendbar.closePop(); refresh(); render(); }
  function close() { win.hidden = true; card().hidden = true; }
  function refresh() { send({ h: 'mk_me' }); if (tab === 'market') send({ h: 'mk_list' }); if (tab === 'hist') send({ h: 'mk_hist' }); if (tab === 'admin') send({ h: 'adm_get' }); }
  btn.addEventListener('click', () => win.hidden ? open() : close());
  $('.x').addEventListener('click', close);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !win.hidden) close(); });
  let rsT = 0; addEventListener('resize', () => { clearTimeout(rsT); rsT = setTimeout(() => { if (!win.hidden && win.classList.contains('wide') !== wide()) render(); }, 200); });
  for (const b of win.querySelectorAll('.tabs button')) b.addEventListener('click', () => { tab = b.dataset.t; say(''); card().hidden = true; refresh(); render(); });

  ISO.net.on(pk => {
    switch (pk.h) {
      case 'auth_ok': me = null; market = null; adm = null; hist = null; setTimeout(() => send({ h: 'mk_me' }), 300); return;
      case 'mk_me': { const open = !win.hidden && (tab === 'mine' || tab === 'listings') && body.querySelector('.it .more:not([hidden])');
        const keep = open && me && pk.items.some(x => x.id === +open.closest('.it').dataset.id && x.location === (me.items.find(y => y.id === x.id) || {}).location);
        me = pk; Object.assign(values, pk.values || {}); coins(pk.coins); if (!win.hidden && !keep) render(); return; }   // avoin myynti-/lahjoituskenttä ei katoa kesken kirjoittamisen
      case 'mk_list': market = pk.list; Object.assign(values, pk.values || {}); if (!win.hidden && tab === 'market') render(); return;
      case 'mk_hist': hist = pk.list; if (!win.hidden && tab === 'hist') render(); return;
      case 'adm_data': adm = pk; if (!win.hidden && tab === 'admin') render(); return;
      case 'adm_items': renderCopies(pk); return;
      case 'mk_item': renderCard(pk); return;
      case 'mk_dirty': clearTimeout(dirtyT); dirtyT = setTimeout(() => { if (win.hidden) return; if (tab === 'market') send({ h: 'mk_list' }); else if (tab === 'mine' || tab === 'listings') send({ h: 'mk_me' });
        const c = card(); if (!c.hidden && cardPk && !c.dataset.wait) send({ h: 'mk_item', item: cardPk.item.id }); }, 250); return;   // avoin arvokortti päivittyy itsestään
      case 'mk_ok': {
        busy = false; for (const m of body.querySelectorAll('.it .more')) m.hidden = true;   // oma toiminto valmis: seuraava mk_me piirtää näkymän uudelleen
        const m = { mk_reprice: ISO.t('mk_repriced', { p: fmt(pk.price) }), mk_sell: ISO.t('mk_listed'), mk_unsell: ISO.t('mk_cancelled'), mk_gift: ISO.t('mk_gifted', { n: pk.to }),
          mk_buy: last.buy ? ISO.t('mk_bought', { n: last.buy.name, p: fmt(pk.price) }) : ISO.t('adm_done') }[pk.op] || ISO.t('adm_done');
        say(m, false, true); if (pk.op === 'mk_buy' || pk.op === 'mk_sell' || pk.op === 'mk_unsell') send({ h: 'mk_list' }); if (pk.op === 'mk_buy') send({ h: 'mk_hist' });
        return;
      }
      case 'mk_err': busy = false; if (pk.op === 'mk_item') { card().hidden = true; } if (!win.hidden) say(errText(pk.code), true); if (pk.op === 'mk_buy') send({ h: 'mk_list' }); return;
      case 'mk_sold': if (ISO.online) ISO.online.toast(ISO.t('mk_sold', { b: pk.buyer, n: pk.name, g: fmt(pk.got) }), 5000); if (!win.hidden && tab === 'market') send({ h: 'mk_list' }); return;
      case 'mk_gift_in': if (ISO.online) ISO.online.toast(ISO.t('mk_got_item', { n: pk.name, f: pk.from }), 5000); return;
    }
  });
  function sync() { const on = !!(ISO.online && ISO.online.active); btn.hidden = !on; if (!on) close();
    place(); }
  // pelaajamäärän alle: seuraa sen kokoa (fontti ja teksti muuttavat korkeutta)
  function place() { const c = document.getElementById('pxCount'); if (c && !c.hidden && c.offsetHeight) btn.style.top = Math.round(c.getBoundingClientRect().bottom + 6) + 'px'; }
  { const c = document.getElementById('pxCount'); if (c && window.ResizeObserver) new ResizeObserver(place).observe(c); if (document.fonts) document.fonts.ready.then(place); addEventListener('resize', place); }
  texts(); ISO.onLang(() => { texts(); if (!win.hidden) render(); });
  if (ISO.social && ISO.social.onChange) ISO.social.onChange(sync); setInterval(sync, 1500); sync();
  ISO.market = { open, close, refresh, get me() { return me; }, el: win, btn };
})(window.ISO = window.ISO || {});
