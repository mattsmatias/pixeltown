# Kaupan kuvat (assets/ui/market/) on leikattu käyttäjän kauppaikkunan mallikuvasta: python3 tools/kaupan_kuvat.py <leike.png> <ulos.png>
# Leikattu kuvake: tausta läpinäkyväksi. Täyttö etenee reunoilta naapuripikseliin, jos väri on lähellä naapuria (liukuva tausta)
# ja lähellä reunojen taustaväriä; tumma ääriviiva pysäyttää täytön. Kuvakkeeseen itseensä ei kosketa.
import sys, numpy as np
from PIL import Image
from collections import deque
def key(src, dst, step=14, far=70):
    a = np.array(Image.open(src).convert('RGBA')).astype(int); H, W = a.shape[:2]; c = a[..., :3]
    border = np.concatenate([c[0], c[-1], c[:, 0], c[:, -1]]); bg = np.median(border, axis=0)
    d = lambda p, q: np.sqrt(((p - q) ** 2).sum())
    seen = np.zeros((H, W), bool); q = deque()
    for x in range(W):
        for y in (0, H - 1):
            if d(c[y, x], bg) < far: seen[y, x] = True; q.append((y, x))
    for y in range(H):
        for x in (0, W - 1):
            if not seen[y, x] and d(c[y, x], bg) < far: seen[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= ny < H and 0 <= nx < W and not seen[ny, nx] and d(c[ny, nx], c[y, x]) < step and d(c[ny, nx], bg) < far:
                seen[ny, nx] = True; q.append((ny, nx))
    a[seen, 3] = 0
    ys, xs = np.nonzero(a[..., 3]); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    Image.fromarray(a.astype(np.uint8), 'RGBA').save(dst)
if __name__ == '__main__': key(sys.argv[1], sys.argv[2], *(int(v) for v in sys.argv[3:]))
