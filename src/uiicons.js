/* Käyttöliittymän ikonit yhdestä spritearkista (assets/ui/icons/ikonit_ui.png), joka pidetään sellaisenaan: tiedostoa ei
 * rajata eikä muokata. Selain lukee kunkin ikonin arkista alkuperäisinä pikseleinä ja asettaa sen kuviin, joilla on
 * data-ui-ic="nimi". Kunnes arkki on ladattu (tai jos se puuttuu), kuvat näyttävät vanhat ikonit. */
(function (ISO) {
  'use strict';
  const SHEET = 'assets/ui/icons/ikonit_ui.png';
  const RECTS = { kauppa: [61, 177, 329, 290], kaverilista: [499, 161, 283, 304], nuoli_vasen: [889, 206, 137, 224], nuoli_oikea: [1245, 204, 139, 226],
    kaveripyynnot: [259, 588, 325, 301], uutiset: [620, 593, 325, 301], asetukset: [967, 571, 328, 326] };
  const urls = {};
  function apply(root) { for (const img of (root || document).querySelectorAll('img[data-ui-ic]')) { const u = urls[img.dataset.uiIc]; if (u && img.src !== u) img.src = u; } }
  const sheet = new Image();
  sheet.onload = () => {
    try {
      for (const [k, [x, y, w, h]] of Object.entries(RECTS)) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(sheet, x, y, w, h, 0, 0, w, h); urls[k] = c.toDataURL('image/png'); }
      apply();
    } catch (e) { /* vanhat ikonit jäävät käyttöön */ }
  };
  sheet.src = SHEET;
  ISO.uiIcons = { apply, url: k => urls[k] || null, RECTS };
})(window.ISO = window.ISO || {});
