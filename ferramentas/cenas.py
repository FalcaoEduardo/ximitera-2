"""Gera as cenas imersivas a partir de fotos.
Uso:  python cenas.py <modelo_depth.onnx> [cena ...]
Modelo: Depth Anything V2 Small em ONNX (Apache 2.0),
https://huggingface.co/onnx-community/depth-anything-v2-small (onnx/model_quantized.onnx)
Precisa de: pillow, numpy, onnxruntime.

Para cada cena salva em site/img/cenas: nome.webp, nome-m.webp (celular) e, se "prof",
nome-d.webp e nome-m-d.webp (R = profundidade, B = o que passa na frente do titulo).
Depois grava site/cenas.js. Recortes em fracao da foto: (x0, y0, x1, y1)."""
import base64, io, json, os, sys
import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(AQUI, '..', 'site')
P = lambda **k: k
CENAS = {
    'capa': P(foto='capa.jpg', prof=True, k0=.3, k1=1.5, z=.6, ponteiro=.012,
              larga=P(rec=(0, 0, 1, 1), foco=[.5, .55], fuga=[.68, .38]),
              alta=P(rec=(.3, 0, .86, 1), foco=[.5, .5], fuga=[.6, .38])),
    'rodar': P(foto='rodar.jpg', k0=.5, z=.24, semMascara=True, letra='clara',
              larga=P(rec=(0, 0, 1, 1), foco=[.5, .45], fuga=[.52, .5], ceu=[.04, 0, .96, .38]),
              alta=P(rec=(.28, 0, .8, 1), foco=[.5, .5], fuga=[.5, .5], ceu=[0, 0, 1, .36])),
    'rota': P(foto='rota.jpg', prof=True, k0=.3, k1=1.6, z=.7, letra='clara',
              larga=P(rec=(0, 0, 1, 1), foco=[.55, .55], fuga=[.585, .68], ceu=[.04, 0, .96, .47]),
              alta=P(rec=(.3, 0, .86, 1), foco=[.5, .5], fuga=[.51, .68], ceu=[0, 0, 1, .42])),
    'contato': P(foto='contato.jpg', k0=.5, z=.2, semMascara=True, letra='clara',
              larga=P(rec=(0, 0, 1, 1), foco=[.5, .5], fuga=[.31, .45], ceu=[.04, 0, .96, .36]),
              alta=P(rec=(.1, 0, .72, 1), foco=[.55, .5], fuga=[.34, .45], ceu=[0, 0, 1, .33])),
}


def caixa(a, r):
    """media em janela (2r+1), por soma acumulada"""
    for ax in (0, 1):
        p = np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in (0, 1)], mode='edge')
        c = np.cumsum(p, axis=ax, dtype=np.float64)
        n = a.shape[ax]
        a = (np.take(c, np.arange(2 * r + 1, 2 * r + 1 + n), ax) - np.take(c, np.arange(n), ax)) / (2 * r + 1)
    return a


def guiado(g, p, r, eps):
    """filtro guiado: cola a borda do mapa na borda da foto"""
    mg, mp = caixa(g, r), caixa(p, r)
    a = (caixa(g * p, r) - mg * mp) / (caixa(g * g, r) - mg * mg + eps)
    return caixa(a, r) * g + caixa(mp - a * mg, r)


def profundidade(sess, im):
    w, h = im.size
    s = 770 / min(w, h)
    W, H = round(w * s / 14) * 14, round(h * s / 14) * 14
    x = np.asarray(im.resize((W, H), Image.BICUBIC), np.float32) / 255
    x = ((x - [.485, .456, .406]) / [.229, .224, .225]).transpose(2, 0, 1)[None].astype(np.float32)
    d = sess.run(None, {'pixel_values': x})[0][0]
    d = (d - d.min()) / (d.max() - d.min())
    return d


def abrir(c):
    im = Image.open(os.path.join(AQUI, 'fotos', c['foto'])).convert('RGB')
    if c.get('topo'):  # estica o teto escuro para dar lugar ao titulo
        w, h = im.size
        n = int(h * c['topo'])
        a = np.asarray(im, np.float32)
        faixa = a[:24].mean(0)
        faixa = np.stack([np.convolve(np.pad(faixa[:, i], 60, 'edge'), np.ones(121) / 121, 'valid') for i in range(3)], 1)
        t = np.linspace(.35, 1, n)[:, None, None]
        topo = faixa[None] * t + np.random.default_rng(1).normal(0, 1.6, (n, w, 1))
        a = np.concatenate([topo, a])
        for y in range(90):  # costura suave
            k = (y + 1) / 91
            a[n + y] = faixa * (1 - k) + a[n + y] * k
        im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    return im


def main():
    import onnxruntime as ort
    op = ort.SessionOptions(); op.intra_op_num_threads = max(1, (os.cpu_count() or 4) // 2)
    sess = ort.InferenceSession(sys.argv[1], op)
    so = sys.argv[2:]
    saida, dst = {}, os.path.join(SITE, 'img', 'cenas')
    os.makedirs(dst, exist_ok=True)
    pronto = os.path.join(SITE, 'cenas.js')
    antes = json.loads(open(pronto, encoding='utf8').read().split('window.GE_CENAS = ')[1].rstrip().rstrip(';')) if so and os.path.exists(pronto) else {}
    for nome, c in CENAS.items():
        if nome not in so and nome in antes:  # so refaz as cenas pedidas
            saida[nome] = antes[nome]
            continue
        im = abrir(c)
        o = {'img': 'img/cenas/' + nome, 'k0': c['k0'], 'k1': c.get('k1', 0), 'z': c['z'], 'ponteiro': c.get('ponteiro', 0)}
        for k in ('letra', 'semMascara'):
            if c.get(k): o[k] = c[k]
        mapa = None
        if c.get('prof') and (not so or nome in so):
            if c.get('topo'):  # mede a foto original; o teto criado fica como fundo
                orig = Image.open(os.path.join(AQUI, 'fotos', c['foto'])).convert('RGB')
                d = profundidade(sess, orig)
            else:
                d = profundidade(sess, im)
            if c.get('lateral'):  # frente = o que esta mais perto que as laterais da mesma linha
                n = int(d.shape[1] * c['lateral'])
                d = np.clip(d - np.maximum(d[:, :n].mean(1), d[:, -n:].mean(1))[:, None], 0, 1)
            if c.get('topo'):
                zero = np.zeros((round(d.shape[0] * c['topo']), d.shape[1]), d.dtype)
                d = np.concatenate([zero, d])
            H, W = d.shape[0] * 2, d.shape[1] * 2
            g = np.asarray(im.convert('L').resize((W, H), Image.LANCZOS), np.float64) / 255
            d = np.asarray(Image.fromarray(d.astype(np.float32)).resize((W, H), Image.BICUBIC), np.float64)
            R = np.clip(guiado(g, d, 6, 1e-3), 0, 1)
            B = np.zeros_like(R)
            if 'corte' in c:
                m = np.clip((d - c['corte'] + .03) / .06, 0, 1)
                B = np.clip((guiado(g, m, 5, 1e-4) - .3) / .4, 0, 1)
            mapa = Image.fromarray((np.stack([R, B * 0, B], 2) * 255).astype(np.uint8))
        for ver, suf in (('larga', ''), ('alta', '-m')):
            v = c[ver]; w, h = im.size
            q = [round(a * b) for a, b in zip(v['rec'], (w, h, w, h))]
            f = im.crop(q)
            if ver == 'larga' and f.width > 2560: f = f.resize((2560, round(f.height * 2560 / f.width)), Image.LANCZOS)
            if ver == 'alta' and f.width > 1300: f = f.resize((1300, round(f.height * 1300 / f.width)), Image.LANCZOS)
            if not so or nome in so:
                f.save(os.path.join(dst, nome + suf + '.webp'), quality=80, method=5)
                if mapa:
                    e = mapa.width / w
                    mapa.crop([round(a * e) for a in q]).save(os.path.join(dst, nome + suf + '-d.webp'), quality=88, method=5)
            b = io.BytesIO(); t = f.copy(); t.thumbnail((32, 32)); t.save(b, 'WEBP', quality=60)
            o[ver] = {'w': f.width, 'h': f.height, 'foco': v['foco'], 'fuga': v['fuga'],
                      'mini': 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()}
            if 'ceu' in v: o[ver]['ceu'] = v['ceu']
        saida[nome] = o
        print('ok', nome, flush=True)
    with open(os.path.join(SITE, 'cenas.js'), 'w', encoding='utf8') as a:
        a.write('/* Gerado por ferramentas/cenas.py: nao edite aqui. */\nwindow.GE_CENAS = ' + json.dumps(saida, indent=1) + ';\n')


main()
