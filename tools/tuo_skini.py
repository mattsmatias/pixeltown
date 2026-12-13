"""PixelLab-viennin tuonti Pixeltownin skiniksi (assets/skins/<id>/).
Kuvia ei rajata, leikata, peilata eikä muokata: tiedostot kopioidaan sellaisinaan ja nimetään pelin muotoon.
(--peilaa ja --poista-rivit ovat olemassa vain vanhan neulepaidan dokumentointia varten; niitä ei käytetä.)
Suunnat: north-east 0, east 1, south-east 2, south 3, south-west 4, west 5, north-west 6, north 7 (ISO.DIRS).
Kohdistus: jokaiselle tilalle ja suunnalle haetaan siirtymä, jolla kuvan hahmo osuu seisovan kuvan päälle
(pään ja hartioiden alue), koska PixelLab vie animaatiot eri kokoisille kankaille.
  python3 tools/tuo_skini.py <vientikansio> <skin-id> [--vain-puhe] [--peilaa 4=2,5=1] [--poista-rivit 1=30,39,65]
"""
import sys, os, json, glob, argparse
from PIL import Image, ImageOps
import numpy as np

DIRS = ['north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north']

def alpha(im): return np.array(im.convert('RGBA'))[:, :, 3] > 0

def best_offset(frame, idle, top_frac=0.45):
    """siirtymä (dx, dy): frame-kuvan hahmo = idle-kuvan hahmo + (dx, dy); vertaillaan pää ja hartiat"""
    A, B = alpha(frame), alpha(idle)
    ys = np.where(B.any(1))[0]; y0 = ys[0]; y1 = int(y0 + (ys[-1] - y0) * top_frac)
    Bt = B[y0:y1 + 1]
    best = None
    W, H = A.shape[1], A.shape[0]
    for dy in range(-6, H - B.shape[0] + 7):
        for dx in range(-6, W - B.shape[1] + 7):
            sy0, sx0 = y0 + dy, dx
            if sy0 < 0 or sx0 < 0 or sy0 + Bt.shape[0] > H or sx0 + Bt.shape[1] > W: continue
            d = np.count_nonzero(A[sy0:sy0 + Bt.shape[0], sx0:sx0 + Bt.shape[1]] ^ Bt)
            if best is None or d < best[0]: best = (d, dx, dy)
    return [best[1], best[2]], best[0]

def drop_rows(im, rows, oy):
    """poistaa rivit (seisovan kuvan koordinaateissa + oy) ja siirtää yläpuolen alas, kuten neulepaidan sivukuvassa"""
    a = np.array(im.convert('RGBA')); H = a.shape[0]
    rm = sorted(r + oy for r in rows)
    keep = [y for y in range(H) if y not in rm]
    out = np.zeros_like(a); out[len(rm):] = a[keep]
    return Image.fromarray(out)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('id')
    ap.add_argument('--vain-puhe', action='store_true'); ap.add_argument('--peilaa', default=''); ap.add_argument('--poista-rivit', default='')
    o = ap.parse_args()
    out = os.path.join(os.path.dirname(__file__), '..', 'assets', 'skins', o.id); os.makedirs(out, exist_ok=True)
    meta = json.load(open(os.path.join(o.src, 'metadata.json')))
    base = os.path.join(o.src, 'Idle')
    anims = {os.path.basename(p): p for p in glob.glob(os.path.join(base, 'animations', '*'))}
    walk = anims.get('Walking'); talk = next((p for k, p in anims.items() if k.lower().startswith('subtle_talking')), None)
    mirror = {int(k): int(v) for k, v in (x.split('=') for x in o.peilaa.split(',') if x)}
    droprows = {int(k): [int(r) for r in v.split(';')] for k, v in (x.split('=') for x in o.poista_rivit.split(',') if x)}
    idle = {}
    for d, name in enumerate(DIRS):
        p = os.path.join(out, f'idle_{d}.png')
        idle[d] = Image.open(p).convert('RGBA') if o.vain_puhe else Image.open(os.path.join(base, 'rotations', name + '.png')).convert('RGBA')
    info = {'id': o.id, 'source': 'PixelLab', 'group_id': meta.get('group_id'), 'direction_map': {n: i for i, n in enumerate(DIRS)}, 'states': {}, 'notes': []}
    def put(state, frames_by_dir):
        n = len(next(iter(frames_by_dir.values())))
        offs, canv = {}, {}
        for d in range(8):
            fr = frames_by_dir[d]
            if d in droprows:
                off0, _ = best_offset(fr[0], idle[d]); fr = [drop_rows(f, droprows[d], off0[1]) for f in fr]
            if d in mirror: fr = [ImageOps.mirror(f) for f in frames_by_dir[mirror[d]]]; frames_by_dir[d] = fr
            off, miss = best_offset(fr[0], idle[d]); offs[d] = off; canv[d] = fr[0].size[0]
            for i, f in enumerate(fr): f.save(os.path.join(out, f'{state}_{d}_{i}.png' if n > 1 else f'{state}_{d}.png'))
        info['states'][state] = {'frames': n, 'offset': offs, 'canvas': canv}
        print(state, n, 'kuvaa', 'siirtymät', offs)
    if not o.vain_puhe:
        for d in range(8): idle[d].save(os.path.join(out, f'idle_{d}.png'))
        if walk: put('walk', {d: [Image.open(p).convert('RGBA') for p in sorted(glob.glob(os.path.join(walk, DIRS[d], '*.png')))] for d in range(8)})
    if talk:
        fr = {d: [Image.open(p).convert('RGBA') for p in sorted(glob.glob(os.path.join(talk, DIRS[d], '*.png')))] for d in range(8)}
        put('puhe', fr)   # puheanimaatio (useita kuvia); vanha yksikuvainen talk säilyy erikseen
    # kiinnityspiste: kenkien keskikohta seisovissa kuvissa (alimmat pikselit), 8 suunnan keskiarvo
    xs, ys = [], []
    for d in range(8):
        A = alpha(idle[d]); yb = np.where(A.any(1))[0][-1]; xb = np.where(A[yb - 2:yb + 1].any(0))[0]
        xs.append((xb[0] + xb[-1]) / 2); ys.append(yb)
    info['anchor'] = [int(round(sum(xs) / 8)), int(round(sum(ys) / 8))]
    info['notes'] = [f'peilattu: {mirror}' if mirror else '', f'rivejä poistettu: {droprows}' if droprows else '']
    info['notes'] = [n for n in info['notes'] if n]
    json.dump(info, open(os.path.join(out, 'tuonti.json'), 'w'), ensure_ascii=False, indent=1)
    print('anchor', info['anchor'])

if __name__ == '__main__': main()
