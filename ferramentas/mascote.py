"""Limpa o mascote do site antigo: tira o logo colado entre as rodas e refaz, por espelho, o pedaco de pneu que ele cobria.
uso: python mascote.py originais/motoq.png ../site/img/mascote.webp"""
import sys
import numpy as np
from PIL import Image

im = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float32)
H, W = im.shape[:2]
yy, xx = np.mgrid[0:H, 0:W]
LOGO = (xx >= 214) & (xx <= 790) & (yy >= 742)
out = im.copy()
out[LOGO] = 0
# (centro x, centro y, raio, faixa de x coberta pelo logo)
for cx, cy, r, x0, x1 in ((189, 706, 152, 214, 345), (851, 707, 151, 696, 790)):
    alvo = LOGO & (xx >= x0) & (xx <= x1) & (np.hypot(xx - cx, yy - cy) <= r)
    ys, xs = np.nonzero(alvo)
    out[ys, xs] = im[ys, np.clip(2 * cx - xs, 0, W - 1)]
# o que sobrou embaixo do chao da roda some
out[yy > 860] = 0
a = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
a = a.crop(a.getbbox())
a.save(sys.argv[2], quality=90, method=6)
print(a.size)
