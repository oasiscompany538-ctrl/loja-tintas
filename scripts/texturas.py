# Gera as texturas dos revestimentos (cinza; o site tinge com o tom). Rode da raiz: python3 scripts/texturas.py
# Precisa de numpy, opencv-python e pillow.
import numpy as np, cv2
from PIL import Image
S = 800
rng = np.random.default_rng(7)

def noise(scale, seed=None, oct=5, persist=0.5):
    r = np.random.default_rng(seed)
    out = np.zeros((S, S), np.float32); amp = 1; tot = 0
    for o in range(oct):
        n = max(2, int(S / scale * 2 ** o))
        g = r.random((n, n)).astype(np.float32)
        out += cv2.resize(g, (S, S), interpolation=cv2.INTER_CUBIC) * amp
        tot += amp; amp *= persist
    out /= tot
    return (out - out.min()) / (out.max() - out.min() + 1e-6)

def shade(h, strength=3.0, light=(-0.6, -0.7, 0.9)):
    h = h.astype(np.float32)
    gx = cv2.Sobel(h, cv2.CV_32F, 1, 0, ksize=3); gy = cv2.Sobel(h, cv2.CV_32F, 0, 1, ksize=3)
    nx, ny, nz = -gx * strength, -gy * strength, np.ones_like(h)
    l = np.array(light, np.float32); l /= np.linalg.norm(l)
    d = (nx * l[0] + ny * l[1] + nz * l[2]) / np.sqrt(nx**2 + ny**2 + nz**2)
    d = np.clip(d, 0.05, None)
    return (d / d.mean()).astype(np.float32)

OUT = 'public/media/revestimentos'

def save(name, lum):
    lum = np.clip(lum, 0, 1)
    Image.fromarray((lum * 255).astype(np.uint8), 'L').save(f'{OUT}/{name}.webp', quality=86, method=6)
    print(name, round(float(lum.mean()), 3))

# cimento queimado: manchas largas e marcas de desempenadeira
cl = noise(260, 1, 6, 0.55)
strokes = cv2.GaussianBlur(noise(40, 2, 3), (0, 0), sigmaX=40, sigmaY=3)
strokes = cv2.warpAffine(strokes, cv2.getRotationMatrix2D((S/2, S/2), 25, 1.3), (S, S), borderMode=cv2.BORDER_REFLECT)
grain = noise(3, 3, 2)
save('cimento-queimado', 0.80 + 0.16 * cl + 0.05 * (strokes - 0.5) + 0.025 * (grain - 0.5) - 0.07 * cv2.GaussianBlur((noise(90, 4, 4) > 0.68).astype(np.float32), (0, 0), 14))

# textura rústica: relevo granulado
h = noise(14, 5, 4, 0.6) * 0.7 + noise(60, 6, 3) * 0.3
save('textura-rustica', 0.95 * shade(cv2.GaussianBlur(h, (0, 0), 1.4), 2.2) ** 0.75 * (0.96 + 0.04 * noise(200, 7, 3)))

# grafiato: riscos verticais
base = rng.random((S, 1)).astype(np.float32)
lines = np.repeat(cv2.resize(rng.random((1, 420)).astype(np.float32), (S, 1), interpolation=cv2.INTER_LINEAR), S, 0)
wav = noise(120, 8, 3)
yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)
mapx = xx + (wav - 0.5) * 30; mapy = yy
lines = cv2.remap(lines, mapx, mapy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
h = cv2.GaussianBlur(lines, (0, 0), sigmaX=1.4, sigmaY=6) * 0.75 + noise(10, 9, 3) * 0.25
save('grafiato', 0.95 * shade(h, 2.0) ** 0.7)

# marmorato: veios
t = noise(300, 10, 6, 0.6)
v = np.abs(np.sin((xx * 0.6 + yy * 0.9) / 55 + t * 9))
veins = np.clip(1 - v / 0.06, 0, 1) ** 1.5
veins2 = np.clip(1 - np.abs(np.sin((xx - yy * 0.4) / 33 + noise(200, 11, 5) * 12)) / 0.03, 0, 1) * 0.5
cloud = noise(220, 12, 5)
save('marmorato', np.clip(0.90 + 0.09 * cloud - 0.42 * cv2.GaussianBlur(veins, (0, 0), 1.2) - 0.25 * cv2.GaussianBlur(veins2, (0, 0), 0.8), 0, 1))

# pedra em filete: tiras horizontais de comprimento irregular
lum = np.zeros((S, S), np.float32); h = np.zeros((S, S), np.float32)
y = 0
r = np.random.default_rng(13)
while y < S:
    hh = int(r.integers(26, 46)); x = -int(r.integers(0, 120))
    while x < S:
        w = int(r.integers(90, 260))
        tone = r.uniform(0.72, 1.0)
        x0, x1, y0, y1 = max(0, x + 3), min(S, x + w - 3), y + 3, min(S, y + hh - 3)
        if x1 > x0 and y1 > y0:
            lum[y0:y1, x0:x1] = tone
            h[y0:y1, x0:x1] = 1 + r.uniform(-0.15, 0.15)
        x += w
    y += hh
rough = noise(8, 14, 3)
h = cv2.GaussianBlur(h, (0, 0), 1.5) + rough * 0.25
gap = (lum == 0)
lum[gap] = 0.42
lum = cv2.GaussianBlur(lum, (0, 0), 0.8) * (0.9 + 0.2 * noise(30, 15, 3))
save('pedra-filete', lum * shade(h, 3.0) ** 0.6)

# são tomé: placas irregulares com rejunte
pts = np.random.default_rng(16).random((36, 2)) * S
pts = np.vstack([pts + [dx, dy] for dx in (-S, 0, S) for dy in (-S, 0, S)])
d = np.full((S, S), 1e9, np.float32); d2 = np.full((S, S), 1e9, np.float32); idx = np.zeros((S, S), np.int32)
for i, (px, py) in enumerate(pts):
    dd = np.hypot(xx - px, yy - py)
    m = dd < d
    d2 = np.where(m, d, np.minimum(d2, dd)); idx = np.where(m, i, idx); d = np.where(m, dd, d)
bd = np.zeros((S, S), np.uint8)
bd[:, 1:] |= (idx[:, 1:] != idx[:, :-1]); bd[1:, :] |= (idx[1:, :] != idx[:-1, :])
bd = cv2.dilate(bd, np.ones((5, 5), np.uint8))
edge = 1 - cv2.GaussianBlur(bd.astype(np.float32), (0, 0), 1.6)
edge = np.clip(edge * 1.4 - 0.2, 0, 1)
tones = np.random.default_rng(17).uniform(0.8, 1.0, len(pts)).astype(np.float32)
lum = tones[idx] * (0.92 + 0.12 * noise(6, 18, 3)) * (0.95 + 0.08 * noise(80, 19, 3))
lum = lum * edge + 0.55 * (1 - edge)
h = cv2.GaussianBlur(edge, (0, 0), 2.0) + noise(5, 20, 2) * 0.12
save('sao-tome', lum * shade(h, 2.0) ** 0.6)
