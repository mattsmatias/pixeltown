/* Fontti koko sivulle: Pixelify Sans Bold (SIL Open Font License 1.1, assets/fonts/PixelifySans-OFL.txt). Testissä 12/2026;
 * paluu Ubuntuun: vanhat tiedostot assets/fonts/ubuntu-* ja tämän tiedoston edellinen versio (git).
 * Ladataan projektin omista tiedostoista, joten näyttää samalta kaikilla laitteilla. Ladataan ennen muita skriptejä. */
(function (ISO) {
  'use strict';
  ISO.FONT = "'Pixelify Sans', system-ui, sans-serif";
  // vain Bold-leikkaus: sama tiedosto kaikille paksuuksille (400–700), joten kaikki teksti on Pixelify Sans Boldia
  const css = `@font-face{font-family:'Pixelify Sans';font-weight:400 700;font-display:swap;src:url(assets/fonts/pixelify-sans-latin-700-normal.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
    @font-face{font-family:'Pixelify Sans';font-weight:400 700;font-display:swap;src:url(assets/fonts/pixelify-sans-latin-ext-700-normal.woff2) format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}
    html, body, button, input, select, textarea { font-family: 'Pixelify Sans', system-ui, sans-serif; }`;
  document.head.appendChild(Object.assign(document.createElement('style'), { id: 'fonts', textContent: css }));
  // canvas-tekstit tarvitsevat ladatun fontin: ladataan heti ja piirretään uudelleen, kun valmis
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load("400 12px 'Pixelify Sans'"), document.fonts.load("700 12px 'Pixelify Sans'")])
    .then(() => { if (ISO.app && ISO.app.renderer) { ISO.app.renderer.dirty = true; ISO.app.draw(); } }).catch(() => {});
})(window.ISO = window.ISO || {});
