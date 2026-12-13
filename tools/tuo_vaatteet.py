"""PixelLab paperdoll -viennin (layers/paperdoll.json) tuonti vaatekaappiin: assets/paperdoll/.
Kuvat kopioidaan SELLAISINAAN (ei rajausta, leikkausta tai muokkausta), vain nimetään pelin muotoon:
  base/idle_<d>.png, base/walk_<d>_<f>.png, <paikka>/<id>/idle_<d>.png, <paikka>/<id>/walk_<d>_<f>.png
Suunnat: north-east 0, east 1, south-east 2, south 3, south-west 4, west 5, north-west 6, north 7 (ISO.DIRS).
  python3 tools/tuo_vaatteet.py <purettu vienti> <nimet.json>"""
import sys, os, json, shutil, glob
D = ['north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north']
SLOT = {'bottoms': 'bottom', 'shoes': 'shoes', 'top': 'top', 'hair': 'hair', 'head': 'head'}
src, names = sys.argv[1], json.load(open(sys.argv[2]))
root = os.path.join(os.path.dirname(__file__), '..', 'assets', 'paperdoll')
pd = json.load(open(os.path.join(src, 'layers', 'paperdoll.json')))
walk = next((a for a in pd.get('animations', []) if a['action'] == 'Walking'), None)
wdir = next(iter(glob.glob(os.path.join(src, 'layers', 'animations', '*_Walking'))), None)
def cp(a, b): os.makedirs(os.path.dirname(b), exist_ok=True); shutil.copyfile(a, b)
for d, n in enumerate(D):
    cp(os.path.join(src, 'layers', 'poses', 'base', n + '.png'), os.path.join(root, 'base', f'idle_{d}.png'))
    if wdir:
        for f, p in enumerate(sorted(glob.glob(os.path.join(wdir, n, 'base', '*.png')))): cp(p, os.path.join(root, 'base', f'walk_{d}_{f}.png'))
items = []
for slot in pd['slots']:
    for v in slot['variants']:
        folder = v['folder']; key = folder.split('/')[1]; info = names[key]; s = SLOT[slot['name']]
        out = os.path.join(root, s, info['id'])
        for d, n in enumerate(D):
            cp(os.path.join(src, 'layers', 'layers', folder, 'base', n + '.png'), os.path.join(out, f'idle_{d}.png'))
            if wdir:
                for f, p in enumerate(sorted(glob.glob(os.path.join(wdir, n, slot['name'] + '__' + key, '*.png')))): cp(p, os.path.join(out, f'walk_{d}_{f}.png'))
        items.append({'id': info['id'], 'slot': s, 'name': {'fi': info['fi'], 'en': info['en']}, 'source': folder})
order = [SLOT[s['name']] for s in pd['slots']]
json.dump({'size': pd['size'], 'order': order, 'walk_frames': len(glob.glob(os.path.join(wdir, 'south', 'base', '*.png'))) if wdir else 0, 'items': items},
          open(os.path.join(root, 'vaatteet.json'), 'w'), ensure_ascii=False, indent=1)
print(len(items), 'vaatetta, järjestys', order)
