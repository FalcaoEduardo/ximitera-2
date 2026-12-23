"""Logo para fundo escuro: no original "Motors" e so um contorno preto vazado e some no preto; aqui o miolo das letras fica branco. O resto nao muda."""
import os
import numpy as np
from PIL import Image, ImageDraw
A = os.path.dirname(os.path.abspath(__file__))
im = Image.open(os.path.join(A, 'originais', 'logo.png')).convert('RGBA')
a = np.asarray(im).astype(np.float32).copy()
h, w = a.shape[:2]
v = Image.new('L', (w + 2, h + 2), 0); v.paste(Image.fromarray(((a[..., 3] < 110) * 255).astype(np.uint8)), (1, 1))
v.paste(255, (0, 0, w + 2, 1)); v.paste(255, (0, h + 1, w + 2, h + 2)); v.paste(255, (0, 0, 1, h + 2)); v.paste(255, (w + 1, 0, w + 2, h + 2))
ImageDraw.floodfill(v, (0, 0), 128)                                   # 128 = lado de fora; 255 que sobrar = miolo das letras
x = np.arange(w)[None, :] > w * .745
miolo = Image.fromarray((((np.asarray(v)[1:-1, 1:-1] == 255) & x) * 255).astype(np.uint8))
m = (np.asarray(miolo.resize((w * 4, h * 4), Image.BICUBIC).resize((w, h), Image.BOX), np.float32) / 255)[..., None]
al = a[..., 3:] / 255
fundo = np.where(x[..., None], np.maximum(m, 0), 0)                   # branco por baixo do contorno
out = al + fundo * (1 - al)
rgb = (a[..., :3] * al + 255 * fundo * (1 - al)) / np.maximum(out, 1e-4)
Image.fromarray(np.clip(np.concatenate([rgb, out * 255], -1), 0, 255).astype(np.uint8)).save(os.path.join(A, '..', 'site', 'img', 'logo.png'), optimize=True)