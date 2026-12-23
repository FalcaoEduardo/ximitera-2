"""Prepara as fotos: amplia, trata cor e grava as fontes das cenas (fotos/) e as fotos soltas do site (site/img/).
uso: python preparar.py   (le ferramentas/originais/)"""
import os
import numpy as np
from PIL import Image, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
O = lambda n: Image.open(os.path.join(AQUI, 'originais', n)).convert('RGB')
F = lambda n: os.path.join(AQUI, 'fotos', n)
S = lambda n: os.path.join(AQUI, '..', 'site', 'img', n)


def ampliar(im, w, grao=2.2):
    """Lanczos + nitidez + grao fino: disfarca a ampliacao em tela cheia"""
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2.4, 70, 2))
    a = np.asarray(im, np.float32)
    a = a + np.random.default_rng(3).normal(0, grao, a.shape[:2])[..., None]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def tom(im, cor, forca):
    a = np.asarray(im, np.float32)
    lum = (a @ np.array([.299, .587, .114], np.float32))[..., None]
    return Image.fromarray(np.clip(a * (1 - forca) + lum * np.array(cor, np.float32) * forca, 0, 255).astype(np.uint8))


def main():
    ampliar(O('rastros.jpg'), 2200).save(F('capa.jpg'), quality=93)
    ampliar(O('costa.jpg'), 2200).save(F('rodar.jpg'), quality=93)
    ampliar(tom(O('tunel.jpg').point(lambda v: 255 * (v / 255) ** 1.35), (1.18, .36, .30), .85), 2200).save(F('rota.jpg'), quality=93)
    p = O('porsol.jpg')  # apaga o texto da placa de estrada (e de outro pais)
    cx = (775, 296, 958, 408)
    placa = p.crop(cx).resize((6, 4), Image.BOX).resize((cx[2] - cx[0], cx[3] - cx[1]), Image.BICUBIC)
    m = Image.new('L', p.size, 0); m.paste(255, (787, 306, 946, 398))
    q = p.copy(); q.paste(placa, cx[:2]); p.paste(q, (0, 0), m.filter(ImageFilter.GaussianBlur(4)))
    b = (516, 476, 546, 508)  # borra a placa da moto
    p.paste(p.crop(b).filter(ImageFilter.GaussianBlur(6)), b[:2])
    ampliar(p, 2200).save(F('contato.jpg'), quality=93)
    ampliar(O('noite.jpg'), 1920).save(S('noite.webp'), quality=78, method=6)
    for n in ('penha', 'picarras', 'navegantes'):
        O(n + '.jpg').save(S(n + '.webp'), quality=82, method=6)

    # imagem de compartilhamento (WhatsApp, redes)
    i = Image.open(F('capa.jpg')); w, h = i.size; y = int(h * .2)
    i = i.crop((0, y, w, y + round(w * 630 / 1200))).resize((1200, 630)).point(lambda v: v * .6)
    m = Image.open(S('mascote.webp')); m.thumbnail((620, 500)); i.paste(m, (570, 110), m)
    l = Image.open(S('logo.png')).resize((520, 80)); i.paste(l, (40, 270), l); i.save(S('og.jpg'), quality=86)


main()
