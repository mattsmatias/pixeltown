# Käyttäjän isot kuvat (kuvakkeet ~900 px, huonekalukortit ~720 px) näytetään pelissä pieninä (28 px / 48–88 px).
# Selain pienentää niin suuren kuvan huonosti (sahalaitaa ja suttua), joten tehdään valmiiksi laadukkaasti pienennetyt
# kopiot (Lanczos, läpinäkyvyys oikein) näyttökokoon × 3 (puhelimen tarkkuus). Alkuperäiset kuvat säilyvät ennallaan.
#   python3 tools/pienet_kuvat.py
import glob, os
from PIL import Image
def shrink(src, dst, box):
    im = Image.open(src).convert('RGBA'); w, h = im.size; k = min(box / w, box / h)
    if k >= 1: im.save(dst); return
    out = im.convert('RGBa').resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS).convert('RGBA')
    out.save(dst)
os.makedirs('assets/ui/icons/s', exist_ok=True)
for f in sorted(glob.glob('assets/ui/icons/*.png')): shrink(f, 'assets/ui/icons/s/' + os.path.basename(f), 128)       # 28–40 px × 3
for d in sorted(glob.glob('assets/furni/*/')):
    os.makedirs(d + 'card', exist_ok=True)
    for f in sorted(glob.glob(d + 'kortti_*.png')): shrink(f, d + 'card/' + os.path.basename(f), 300)           # kortissa 88 px korkea × 3
for f in sorted(glob.glob('assets/ui/icons/s/*.png')) + sorted(glob.glob('assets/furni/*/card/*.png')): print(f, Image.open(f).size)
# merkit (40 px) ja profiilin tausta (kortti 248 px leveä)
os.makedirs('assets/ui/badges/s', exist_ok=True)
for f in sorted(glob.glob('assets/ui/badges/*.png')): shrink(f, 'assets/ui/badges/s/' + os.path.basename(f), 128)
os.makedirs('assets/ui/profile/s', exist_ok=True)
for f in sorted(glob.glob('assets/ui/profile/*.png')): shrink(f, 'assets/ui/profile/s/' + os.path.basename(f), 800)
# omat pikselikuvakkeet (tools/ikonit.py) ovat jo pieniä tarkkoja pikseleitä: kopio sellaisenaan, ei pehmennystä
import shutil
for n in ('kaveripyynnot', 'nuoli_vasen', 'nuoli_oikea'): shutil.copy('assets/ui/icons/' + n + '.png', 'assets/ui/icons/s/' + n + '.png')
