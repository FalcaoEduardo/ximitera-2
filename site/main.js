/* Ximiteraa Motors · monta a página a partir de content.js e liga as animações.
   Estrutura herdada dos sites imersivos (palco WebGL, portal, cenas fixas e mapa 3D); aqui a borda entre seções é em pixels, como o logo. */
(function () {
  var C = window.XM, CENAS = window.GE_CENAS || {};
  var STATIC = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ANIM = !STATIC && typeof gsap !== 'undefined', raiz = document.documentElement;
  /* modo leve (celular e tablet): sem WebGL e sem mapa 3D */
  var LEVE = ANIM && (window.innerWidth < 820 || window.matchMedia('(hover: none)').matches);
  raiz.classList.add(ANIM ? 'anim' : 'static'); if (LEVE) raiz.classList.add('leve');

  function fmt(v) { return Number(v).toLocaleString('pt-BR'); }
  function attr(s) { return String(s == null ? '' : s).replace(/"/g, '&quot;'); }
  function ext(u) { return /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ''; }
  function botao(b, cls) { return '<a class="btn ' + (cls || '') + '" href="' + attr(b[1]) + '"' + ext(b[1]) + '>' + b[0] + '</a>'; }

  var ALTA = window.innerHeight / window.innerWidth > 1.05;
  /* cada palavra vira um bloco com um marcador da linha de base: é o que permite desenhar o título dentro da foto */
  function palavras(html) {
    var t = document.createElement('div'); t.innerHTML = html;
    (function anda(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (k) {
        if (k.nodeType === 3) {
          var f = document.createDocumentFragment();
          k.nodeValue.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { f.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'w'; w.appendChild(document.createTextNode(p));
            var b = document.createElement('i'); b.className = 'bl'; w.appendChild(b); f.appendChild(w);
          });
          n.replaceChild(f, k);
        } else if (k.nodeType === 1 && k.tagName !== 'BR') anda(k);
      });
    })(t);
    return t.innerHTML;
  }
  function palcoBase(id, extra) {
    var c = CENAS[id], q = ALTA && c.alta ? c.alta : c.larga;
    return '<img class="st-plate" src="' + attr(GE_u(c.img + (ALTA && c.alta ? '-m' : '') + '.webp')) + '" alt=""' + (extra || '') + ' style="background:url(' + q.mini + ') center/cover no-repeat"><canvas class="st-gl" aria-hidden="true"></canvas>';
  }

  /* borda entre seções: degraus quadrados, sorteados com semente fixa (igual a cada visita) */
  var RISE_N = 0;
  function rnd(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function degraus(r, base, amp) {
    var L = 30, Q = 32, P = [r() * 6.28, r() * 6.28, r() * 6.28], d = 'M-150,520', x;
    for (x = -150; x < 1590; x += L) {
      var y = base + amp * (Math.sin(x / 210 + P[0]) + .6 * Math.sin(x / 80 + P[1]) + .5 * Math.sin(x / 34 + P[2]));
      d += ' V' + Math.round(y / Q) * Q + ' H' + (x + L);
    }
    return d + ' V520 Z';
  }
  function subida() {
    var r = rnd(7 + ++RISE_N * 101);
    return '<svg class="rise" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true"><path class="rb" d="' + degraus(r, 110, 32) + '"/><path class="rf" d="' + degraus(r, 170, 30) + '"/></svg>';
  }

  function cenaCeu(id, ancora, titulo, o) {
    o = o || {};
    return '<div class="stage ceu noite" id="' + ancora + '" data-palco="' + id + '" data-coreo="ceu"' + (o.fica ? ' data-fica="1"' : '') +
      ' style="--viagem:' + (LEVE ? (o.fica ? .3 : 1.2) : (o.fica ? .6 : 1.7)) + '"><div class="st-pin"><div class="st-view">' + palcoBase(id, ' loading="lazy"') +
      '<div class="cx-tit" data-tit>' + (o.kicker ? '<p class="cx-kick">' + o.kicker + '</p>' : '') + '<h2 class="st-type" data-camada="0">' + palavras(titulo) + '</h2></div>' + (o.extra || '') + '</div></div></div>';
  }
  function flui(id, ancora, titulo, grupo) {
    return '<section class="stage flui noite" id="' + ancora + '" data-palco="' + id + '" data-coreo="trilha" style="--viagem:1"><div class="st-pin"><div class="st-view">' + palcoBase(id, ' loading="lazy"') +
      '<div class="tr-tit" data-tit><h2 class="st-type" data-camada="0">' + palavras(titulo) + '</h2></div></div></div><div class="fl-over">' + grupo + '</div></section>';
  }
  function sec(cls, id, dentro, sobe) { return '<section class="sec ' + cls + (sobe ? ' sobe' : '') + '"' + (id ? ' id="' + id + '"' : '') + '>' + (sobe ? subida() : '') + '<div class="wrap">' + dentro + '</div></section>'; }
  function lista(l) { return '<ul class="checa">' + l.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul>'; }
  function preco(v) { return '<p class="preco"><small>R$</small><b>' + v + '</b><small>/dia</small></p>'; }

  function nav() {
    return '<nav class="nav" aria-label="Principal"><a class="nav-logo" href="#topo"><img src="' + C.logo + '" alt="Ximiteraa Motors" width="657" height="101"></a><div class="nav-caps">' +
      C.menu.map(function (k) { return '<a href="' + k[1] + '">' + k[0] + '</a>'; }).join('') + '</div><a class="nav-cta" href="' + attr(C.menuBotao[1]) + '" target="_blank" rel="noopener">' + C.menuBotao[0] + '</a></nav>';
  }
  function capa() {
    var c = C.capa;
    return '<header class="stage capa" id="topo" data-palco="capa" style="--viagem:' + (LEVE ? 1.3 : 1.5) + '"><div class="st-pin">' + palcoBase('capa', ' fetchpriority="high"') + '<div class="capa-luz" aria-hidden="true"></div>' +
      '<img class="capa-logo" src="' + C.logo + '" alt="Ximiteraa Motors" width="657" height="101">' +
      '<div class="capa-txt"><p class="px">' + c.kicker + '</p><h1>' + c.titulo + '</h1><p class="body">' + c.texto + '</p><p class="acoes">' + botao(c.botoes[0]) + botao(c.botoes[1], 'vazado') + '</p></div>' +
      '<div class="piloto"><div class="piloto-in"><i class="rastro" aria-hidden="true"></i><i class="farol" aria-hidden="true"></i><i class="sombra" aria-hidden="true"></i><img src="' + C.mascote + '" alt="Mascote da Ximiteraa, uma caveira vermelha de capacete, pilotando uma moto com baú de entregas" width="997" height="835" fetchpriority="high"></div></div>' +
      '</div></header>';
  }
  function portal() {
    var s = C.portal, txt = '<h2 class="display">' + s.titulo + '</h2><p class="body">' + s.texto + '</p>';
    if (!ANIM || LEVE) return sec('preto', 'como-funciona', '<div class="duas"><div data-rv>' + txt + '</div><img class="foto" data-rv src="' + s.foto + '" alt="' + attr(s.alt) + '" loading="lazy"></div><ul class="chips" data-rv>' + s.pilulas.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>', true);
    return '<section class="portal preto sobe" id="como-funciona" style="--viagem:1.7">' + subida() + '<div class="pt-pin"><div class="pt-frame"><img src="' + s.foto + '" alt="' + attr(s.alt) + '"></div>' +
      '<div class="pt-txt"><div class="pt-in">' + txt + '</div></div><ul class="pt-pills">' + s.pilulas.map(function (t, i) { return '<li class="pt-pill p' + i + '">' + t + '</li>'; }).join('') + '</ul></div></section>';
  }
  function numeros() {
    return '<section class="sec vermelho num-sec"><div class="wrap"><ul class="stats">' + C.numeros.map(function (n) {
      return '<li data-rv><span class="stat-n">' + (n.p ? '<small>' + n.p + '</small>' : '') + '<span class="num" data-to="' + n.v + '">' + fmt(n.v) + '</span>' + (n.s ? '<small>' + n.s + '</small>' : '') + '</span><span class="stat-l">' + n.l + '</span></li>'; }).join('') +
      '</ul></div><div class="pista" aria-hidden="true"><img src="' + C.mascote + '" alt="" loading="lazy"></div></section>';
  }
  function rodar() {
    var s = C.rodar;
    return flui('rodar', 'vantagens', s.titulo, '<div class="fl-grid">' + s.cartoes.map(function (c, i) { return '<div class="fl-card k' + i + '"><h3>' + c[0] + '</h3><p>' + c[1] + '</p></div>'; }).join('') + '</div>');
  }
  var IC = {
    frota: '<circle cx="14" cy="44" r="9"/><circle cx="50" cy="44" r="9"/><path d="M14 44l10-16h16l10 16M24 28l-4-6h-6M40 28l-3-9h7"/><path class="an-vento" d="M2 14h12M6 22h6"/>',
    economia: '<path d="M10 54V14a4 4 0 014-4h18a4 4 0 014 4v40M6 54h34M16 18h14v10H16zM36 30h6a4 4 0 014 4v10a4 4 0 008 0V24l-8-8"/><path class="an-pisca" d="M20 40h6"/>',
    manutencao: '<path class="an-chave" d="M42 10a13 13 0 00-15 17L9 45a6 6 0 008 9l19-18a13 13 0 0017-15l-8 7-7-2-2-7z"/>',
    suporte: '<path d="M10 12h44v30H30L18 54V42h-8z"/><g class="an-digita"><path d="M22 27h.1M32 27h.1M42 27h.1"/></g>',
    indique: '<circle cx="22" cy="22" r="9"/><path d="M6 52c0-10 7-16 16-16s16 6 16 16"/><path class="an-bate" d="M50 18v16M42 26h16"/>'
  };
  function vantagens() {
    var s = C.vantagens;
    return sec('claro', '', '<h2 class="display" data-rv>' + s.titulo + '</h2><ul class="vant">' + s.itens.map(function (v) {
      return '<li data-rv><svg viewBox="0 0 64 64" aria-hidden="true">' + IC[v[0]] + '</svg><h3>' + v[1] + '</h3><p>' + v[2] + '</p></li>'; }).join('') + '</ul>');
  }
  function planos() {
    var s = C.planos;
    return sec('preto', 'planos', '<div class="topo2"><h2 class="display" data-rv>' + s.titulo + '</h2><p class="body" data-rv>' + s.texto + '</p></div><ul class="planos">' + s.itens.map(function (p) {
      return '<li class="plano' + (p.selo ? ' hl' : '') + '" data-rv>' + (p.selo ? '<span class="selo">' + p.selo + '</span>' : '') + '<h3>' + p.nome + '</h3><p class="moto">' + p.moto + '</p>' + preco(p.dia) +
        '<p class="cobra"><b>' + p.semana + '</b><br>' + p.contrato + '</p>' + lista(p.lista) + botao(p.botao, p.selo ? 'claro-b' : '') + '</li>'; }).join('') +
      '</ul><div class="pl-pe" data-rv><p>' + s.nota + '</p><a href="' + s.ponte[1] + '">' + s.ponte[0] + '</a></div>');
  }
  function rota() {
    var s = C.rota;
    return cenaCeu('rota', 'rota-final', s.titulo, { kicker: s.kicker }) +
      sec('vermelho rota', '', '<div class="rota-g"><div data-rv><h3 class="display">' + s.chamada + '</h3>' + lista(s.lista) + '</div><div class="rota-p" data-rv>' + preco(s.dia) + '<p class="cobra"><b>' + s.semana + '</b><br>' + s.contrato + '</p>' + botao(s.botao, 'claro-b') + '</div></div>', true);
  }
  function regiao() {
    var s = C.regiao;
    return sec('preto mapa', 'regiao', '<h2 class="display" data-rv>' + s.titulo + '</h2><div class="mp-grid"><ol class="mp-cards">' + s.paradas.map(function (p) {
      return '<li class="mp-card"><h3>' + p.nome + '</h3><p class="body">' + p.texto + '</p>' + (LEVE ? '' : '<img src="' + p.foto + '" alt="' + attr(p.alt) + '" loading="lazy">') + '</li>'; }).join('') +
      '</ol><div class="mp-map" aria-hidden="true"><div class="mp-frame">' + s.paradas.map(function (p, i) { return '<img class="mp-still' + (i ? '' : ' on') + '" src="' + p.foto + '" alt="" loading="lazy">'; }).join('') + (ANIM && !LEVE ? '<div id="mp-gl"></div>' : '') + '<span class="mp-leg">' + s.paradas[0].nome + '</span></div></div></div>');
  }
  function faq() {
    var s = C.faq;
    return sec('claro', 'duvidas', '<div class="faq-g"><h2 class="display" data-rv>' + s.titulo + '</h2><div class="faq">' + s.itens.map(function (q) { return '<details><summary>' + q[0] + '</summary><p>' + q[1] + '</p></details>'; }).join('') + '</div></div>');
  }
  function contato() {
    var s = C.contato, r = C.rodape;
    return cenaCeu('contato', 'contato', s.titulo, { fica: true, extra: '<div class="cx-cta"><p>' + s.texto + '</p>' + botao(s.botao) + '<a class="insta" href="' + s.insta[1] + '" target="_blank" rel="noopener">' + s.insta[0] + '</a></div>' }) +
      '<footer class="preto rodape"><div class="wrap"><img src="' + C.logo + '" alt="Ximiteraa Motors" width="657" height="101"><p>' + r.texto + ' <a href="' + r.autor[1] + '" target="_blank" rel="noopener">' + r.autor[0] + '</a></p><small>' + r.creditos + '</small></div></footer>';
  }
  function flutua() {
    return '<a class="zap" href="' + attr(C.zap) + '" target="_blank" rel="noopener" aria-label="Falar no WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 00-8.6 15L2 22l5.2-1.4A10 10 0 1012 2zm0 1.8a8.2 8.2 0 11-4.2 15.3l-.3-.2-3 .8.8-3-.2-.3A8.2 8.2 0 0112 3.800zM8.500 7.300c-.2 0-.5.1-.7.4-.3.300-.9.900-.9 2.100s.9 2.400 1 2.600c.2.200 1.800 2.800 4.400 3.800 2.200.900 2.600.700 3.100.600.500 0 1.500-.600 1.700-1.200.2-.600.2-1.100.2-1.200-.1-.1-.3-.2-.500-.3l-1.700-.8c-.3-.1-.4-.1-.6.100l-.8 1c-.1.200-.3.200-.5.100-.3-.1-1.100-.4-2-1.200-.7-.7-1.300-1.500-1.400-1.700-.1-.300 0-.4.100-.500l.4-.500.2-.400v-.400l-.8-1.900c-.2-.500-.4-.500-.6-.500z"/></svg></a>';
  }

  document.getElementById('app').innerHTML = nav() + '<main>' + capa() + portal() + numeros() + rodar() + vantagens() + planos() + rota() + regiao() + faq() + '</main>' + contato() + flutua();

  /* ---------- cenas imersivas: medida, título e texto dentro da foto ---------- */
  var temGL = ANIM && !LEVE && !!(window.GE_Palco && GE_Palco.suportado), cenas = [], COREO = {};
  function gutPx() { return Math.min(72, Math.max(20, window.innerWidth * .05)); }
  function navPx() { var n = document.querySelector('.nav'); return ANIM ? n.offsetTop + n.offsetHeight : 0; }

  /* acha o maior tamanho de letra em que o título cabe entre y0 e a linha de base yb (px dentro do palco) */
  function encaixar(el, x0, x1, y0, yb) {
    el.style.left = x0 + 'px'; el.style.width = Math.max(120, x1 - x0) + 'px'; el.style.top = '0px'; el.style.fontSize = '';
    var max = parseFloat(getComputedStyle(el).fontSize), tipo = el.querySelector('.st-type');
    var bls = tipo.querySelectorAll('.bl'), ult = bls[bls.length - 1], lim = yb - y0;
    function med(fs) { el.style.fontSize = fs + 'px'; return { h: ult.getBoundingClientRect().top - el.getBoundingClientRect().top, fora: tipo.scrollWidth > tipo.clientWidth + 1 }; }
    var lo = 12, hi = max, m = med(hi);
    if (m.h > lim || m.fora) {
      for (var i = 0; i < 10; i++) { var mid = (lo + hi) / 2; m = med(mid); if (m.h > lim || m.fora) hi = mid; else lo = mid; }
      m = med(Math.floor(lo * 2) / 2);
    }
    el.style.top = (yb - m.h) + 'px';
  }
  function escrever(x, t, px, py, ls) {
    if (!ls) { x.fillText(t, px, py); return; }
    if ('letterSpacing' in x) { x.letterSpacing = ls + 'px'; x.fillText(t, px, py); x.letterSpacing = '0px'; return; }
    for (var i = 0; i < t.length; i++) x.fillText(t.charAt(i), px + x.measureText(t.slice(0, i)).width + i * ls, py);
  }

  function Cena(el) {
    this.el = el; this.id = el.getAttribute('data-palco'); this.cfg = CENAS[this.id]; this.pin = el.querySelector('.st-pin');
    this.view = el.querySelector('.st-view') || this.pin; this.plate = el.querySelector('.st-plate');
    this.dom = !!this.cfg.semMascara; if (this.dom) el.classList.add('tit-dom');   /* título em HTML por cima da foto e câmera em CSS */
    this.palco = new GE_Palco(el.querySelector('.st-gl'), this.cfg); this.e = this.palco.e; this.cv = null; this.co = COREO[el.getAttribute('data-coreo') || this.id] || {}; this.chave = '';
  }
  Cena.prototype.medir = function (forcar) {
    var P = this.palco, r = P.medir(); if (!r) return;
    var chave = [P.vw, P.vh, P.nome, document.fonts ? document.fonts.status : ''].join();
    if (!forcar && chave === this.chave) return;
    this.chave = chave;
    var st = this.view.style; st.setProperty('--rx', r.x + 'px'); st.setProperty('--ry', r.y + 'px'); st.setProperty('--rw', r.w + 'px'); st.setProperty('--rh', r.h + 'px');
    var src = GE_u(this.cfg.img + (P.nome === 'alta' ? '-m' : '') + '.webp');
    if (this.plate.getAttribute('src') !== src) this.plate.setAttribute('src', src);
    if (this.co.layout) this.co.layout(this);
    this.riscar();
  };
  /* desenha as palavras do título, na posição exata em que o navegador as colocou, na camada de texto do palco */
  Cena.prototype.riscar = function () {
    var P = this.palco, c = P.c, R = c.getBoundingClientRect(), ws = this.view.querySelectorAll('[data-camada="0"] .w');
    if (!ws.length || this.dom) { P.texto(0, null); return; }
    var cv = this.cv || (this.cv = document.createElement('canvas')); cv.width = c.width; cv.height = c.height;
    var x = cv.getContext('2d'); x.setTransform(P.dpr, 0, 0, P.dpr, 0, 0); x.textBaseline = 'alphabetic';
    Array.prototype.forEach.call(ws, function (w) {
      var cs = getComputedStyle(w), r = w.getBoundingClientRect(), b = w.lastChild.getBoundingClientRect();
      x.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; x.fillStyle = cs.color;
      escrever(x, w.firstChild.nodeValue, r.left - R.left, b.top - R.top, parseFloat(cs.letterSpacing) || 0);
    });
    P.texto(0, cv);
  };
  /* capa e túnel usam WebGL (profundidade); nas outras a câmera é um zoom em CSS, bem mais leve */
  Cena.prototype.ligar = function () {
    var me = this; if (!temGL || this.dom) { this.el.classList.add('sem-gl'); return Promise.resolve(false); }
    return this.palco.ligar().then(function (ok) { me.el.classList.toggle('gl-on', !!ok); me.el.classList.toggle('sem-gl', !ok); return ok; });
  };
  Cena.prototype.desligar = function () { this.palco.desligar(); this.el.classList.remove('gl-on'); };

  COREO.capa = {};
  COREO.trilha = { layout: function (c) {
    var P = c.palco, g = gutPx(), t = c.view.querySelector('.tr-tit'), y0 = navPx() + Math.max(12, P.vh * .025);
    encaixar(t, g, P.vw - g, y0, P.naTela(0, P.V.ceu[3])[1] - Math.max(12, P.vh * .02));
    t.style.top = (y0 + Math.max(0, parseFloat(t.style.top) - y0) * .45) + 'px';
  } };
  COREO.ceu = { layout: function (c) {
    var P = c.palco, b = P.V.ceu, g = gutPx();
    encaixar(c.view.querySelector('[data-tit]'), Math.max(g, P.naTela(b[0], 0)[0]), Math.min(P.vw - g, P.naTela(b[2], 0)[0]), navPx() + Math.max(10, P.vh * .025), P.naTela(0, b[3])[1] - Math.max(12, P.vh * .028));
    c.e.A.rec = 0;   /* nenhuma destas fotos tem terreno na frente do título */
  } };
  Array.prototype.forEach.call(document.querySelectorAll('.stage[data-palco]'), function (el) { cenas.push(new Cena(el)); });
  function medirCenas(forcar) { cenas.forEach(function (c) { c.medir(forcar); }); }
  medirCenas(true);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { medirCenas(true); });
  window.addEventListener('load', function () { medirCenas(true); });
  var tmr; window.addEventListener('resize', function () { clearTimeout(tmr); tmr = setTimeout(function () { medirCenas(false); }, 120); });
  if (!ANIM) { cenas.forEach(function (c) { c.el.classList.add('sem-gl'); }); return; }
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  var lenis = null;
  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.08, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var t = document.querySelector(a.getAttribute('href')); if (!t) return;
        e.preventDefault(); lenis.scrollTo(t, { offset: 0, duration: 1.4 });
      });
    });
  }
  window.XM_DEBUG = { lenis: lenis, cenas: cenas };

  gsap.to('.prog i', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .2 } });
  ScrollTrigger.create({ trigger: '#como-funciona', start: 'top 60%', end: 'max', toggleClass: { targets: '.nav, .zap', className: 'on' } });
  /* na cena final o botão do WhatsApp já está grande no meio da tela */
  ScrollTrigger.create({ trigger: '#contato', start: 'top 40%', end: 'max', toggleClass: { targets: '.zap', className: 'fim' } });

  var TOQUE = window.matchMedia('(hover: none)').matches, alvoP = [0, 0];
  if (!TOQUE) window.addEventListener('pointermove', function (ev) { alvoP = [(ev.clientX / window.innerWidth - .5) * 2, (ev.clientY / window.innerHeight - .5) * 2]; }, { passive: true });
  var perto = new IntersectionObserver(function (es) { es.forEach(function (en) { var c = en.target.__cena; if (en.isIntersecting) c.ligar(); else if (c.palco.gl) c.desligar(); }); }, { rootMargin: '130% 0px' });
  var naTela = new IntersectionObserver(function (es) { es.forEach(function (en) { en.target.__cena.ativa = en.isIntersecting; }); });
  cenas.forEach(function (c) { c.el.__cena = c; perto.observe(c.el); naTela.observe(c.el); });
  gsap.ticker.add(function () {
    cenas.forEach(function (c) {
      if (!c.ativa) return;
      c.e.px += (alvoP[0] - c.e.px) * .05; c.e.py += (alvoP[1] - c.e.py) * .05;
      if (Math.abs(alvoP[0] - c.e.px) < .0005) c.e.px = alvoP[0];
      if (Math.abs(alvoP[1] - c.e.py) < .0005) c.e.py = alvoP[1];
      c.palco.desenhar();
    });
  });

  /* capa: o mascote chega pela esquerda e, na rolagem, acelera e sai pela direita enquanto a câmera entra na estrada */
  /* a entrada move .piloto-in; a tremida do motor é CSS na <img> e a saída na rolagem move .piloto. Um elemento para cada movimento:
     dois transforms no mesmo elemento brigam e a moto pula. A linha nasce pausada, já com a moto fora da tela. */
  COREO.capa.intro = function (c) {
    if (window.pageYOffset > window.innerHeight * .4) return null;
    return gsap.timeline({ paused: true, onComplete: function () { gsap.ticker.lagSmoothing(0); } })
      .from(c.pin.querySelector('.piloto-in'), { x: function () { return -window.innerWidth * 1.02; }, duration: 1.7, ease: 'power3.out' }, 0)
      .from(c.pin.querySelector('.farol'), { opacity: 0, duration: .5 }, 1.2)
      .from(c.pin.querySelectorAll('.capa-logo, .capa-txt > *'), { autoAlpha: 0, y: 22, duration: .8, ease: 'power3.out', stagger: .08 }, .1);
  };
  COREO.capa.linha = function (c, tl, D) {
    if (!LEVE) tl.to(c.e, { z: c.cfg.z, duration: D }, 0);
    tl.to(c.pin.querySelectorAll('.capa-txt, .capa-logo'), { yPercent: -14, autoAlpha: 0, duration: D * .34 }, D * .06)
      .to(c.pin.querySelector('.piloto'), { x: function () { return window.innerWidth * 1.05; }, duration: D * .62, ease: 'power2.in' }, D * .08);
  };
  COREO.trilha.linha = function (c, tl, D) { tl.to(c.view.querySelector('[data-tit]'), { autoAlpha: 0, duration: D * .26, ease: 'power1.in' }, D * .24); };
  COREO.ceu.linha = function (c, tl, D) {
    var t0 = Math.max(.3, D - 1.2), ks = c.view.querySelectorAll('.cx-kick');
    if (!c.dom) tl.to(c.e, { z: c.cfg.z, duration: D }, 0);
    if (c.el.hasAttribute('data-fica')) return;
    if (c.dom) tl.to(c.view.querySelector('[data-tit]'), { autoAlpha: 0, duration: .5 }, t0);
    else { tl.to(c.e.A, { a: 0, s: 1.25, duration: .6, ease: 'power1.in' }, t0).to(c.view.querySelector('.st-type'), { autoAlpha: 0, duration: .6 }, t0); }
    if (ks.length) tl.to(ks, { autoAlpha: 0, duration: .3 }, t0);
  };
  cenas.forEach(function (c) {
    var D = parseFloat(getComputedStyle(c.el).getPropertyValue('--viagem')) || 2;
    var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: c.el, start: 'top top', end: 'bottom bottom', scrub: LEVE ? true : .15, invalidateOnRefresh: true } });
    tl.to({}, { duration: D }, 0);
    if (LEVE) {
      tl.fromTo(c.plate, { scale: 1 }, { scale: 1.12, duration: D }, 0);
      if (c.co === COREO.capa) c.co.linha(c, tl, D);
      else if (!c.el.hasAttribute('data-fica')) tl.to(c.view.querySelector('[data-tit]'), { autoAlpha: 0, duration: D * .28 }, D * (c.el.classList.contains('flui') ? .22 : .45));
      return;
    }
    if (c.dom) {
      var fg = c.palco.V.fuga; c.plate.style.transformOrigin = fg[0] * 100 + '% ' + fg[1] * 100 + '%'; c.plate.style.willChange = 'transform';
      tl.fromTo(c.plate, { scale: 1 }, { scale: 1 / (1 - c.cfg.z * c.cfg.k0), duration: D }, 0);
    }
    if (c.co.linha) c.co.linha(c, tl, D);
  });
  /* a moto só larga depois do trabalho pesado (WebGL, imagem e carregamento), com teto de 1,8 s */
  var entrada = cenas[0].co.intro(cenas[0]), motoImg = document.querySelector('.piloto img');
  if (entrada) gsap.ticker.lagSmoothing(500, 33);   /* se um quadro atrasar durante a entrada, ela desacelera em vez de pular */
  Promise.race([
    Promise.all([cenas[0].ligar(), motoImg.decode ? motoImg.decode().catch(function () {}) : 0, new Promise(function (ok) { if (document.readyState === 'complete') ok(); else window.addEventListener('load', ok); })]),
    new Promise(function (ok) { setTimeout(ok, 1800); })
  ]).then(function () { if (entrada) requestAnimationFrame(function () { requestAnimationFrame(function () { entrada.play(); }); }); });

  /* portal: a foto começa numa moldura e cresce até a tela cheia */
  var pt = document.querySelector('.portal');
  if (pt) {
    var quadro = pt.querySelector('.pt-frame'), pim = quadro.querySelector('img'), pil = gsap.utils.toArray('.pt-pill');
    gsap.set(quadro, { clipPath: 'inset(14% 5% 14% 54%)' }); gsap.set(pim, { xPercent: 4, scale: 1.1 });
    gsap.timeline({ scrollTrigger: { trigger: pt, start: 'top top', end: 'bottom bottom', scrub: .5, invalidateOnRefresh: true } })
      .fromTo(pil, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: .22, stagger: .08, ease: 'power2.out' }, 0)
      .to(pil, { y: function (i) { return -34 - i * 16; }, duration: .6, ease: 'none' }, .1)
      .to(pt.querySelector('.pt-in'), { autoAlpha: 0, y: -64, duration: .3, ease: 'power1.in' }, .42).to(pil, { autoAlpha: 0, duration: .22 }, .5)
      .to(quadro, { clipPath: 'inset(0% 0% 0% 0%)', duration: .8, ease: 'power2.inOut' }, .52).to(pim, { scale: 1, xPercent: 0, duration: .8, ease: 'power2.inOut' }, .52).to({}, { duration: .3 });
  }
  gsap.utils.toArray('.sobe>.rise').forEach(function (sv) {
    var st = function () { return { trigger: sv.parentNode, start: 'top 108%', end: 'top 20%', scrub: .8 }; };
    gsap.fromTo(sv.querySelector('.rb'), { x: -90 }, { x: 60, ease: 'none', scrollTrigger: st() });
    gsap.fromTo(sv.querySelector('.rf'), { x: 60 }, { x: -60, ease: 'none', scrollTrigger: st() });
  });
  /* pista: o mascote atravessa a seção dos números com a rolagem */
  gsap.fromTo('.pista img', { x: function () { return -document.querySelector('.pista img').offsetWidth; } }, { x: function () { return window.innerWidth; }, ease: 'none', scrollTrigger: { trigger: '.pista', start: 'top bottom', end: 'bottom top', scrub: .4, invalidateOnRefresh: true } });

  /* mapa: fotos servem de base (celular e reserva); no computador o mapa 3D entra por cima quando carrega */
  var paradas = C.regiao.paradas, cards = gsap.utils.toArray('.mp-card'), stills = gsap.utils.toArray('.mp-still'), leg = document.querySelector('.mp-leg'), mpEl = document.getElementById('mp-gl'), mp = null, pronto = false, atual = 0;
  function voar() {
    if (!pronto) return; var p = paradas[atual], i = atual;
    mp.flyTo({ center: [p.lng, p.lat], zoom: p.z, pitch: p.pitch, bearing: p.brg, duration: 3200, curve: 1.5, essential: true });
    mp.once('moveend', function () { if (atual === i) mp.rotateTo(p.brg + 30, { duration: 22000, easing: function (t) { return t; } }); });
  }
  function ativar(i) { atual = i; cards.forEach(function (c, k) { c.classList.toggle('on', k === i); }); stills.forEach(function (c, k) { c.classList.toggle('on', k === i); }); leg.textContent = paradas[i].nome; voar(); }
  var linha = LEVE ? '74%' : '58%';
  cards.forEach(function (c, i) { ScrollTrigger.create({ trigger: c, start: 'top ' + linha, end: 'bottom ' + linha, onToggle: function (s) { if (s.isActive) ativar(i); } }); });
  function criarMapa() {
    var esri = 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', dem = ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'], p = paradas[0];
    try {
      mp = new maplibregl.Map({ container: mpEl, interactive: false, attributionControl: false, maxPitch: 85, center: [p.lng, p.lat], zoom: p.z, pitch: p.pitch,
        style: { version: 8, sources: { sat: { type: 'raster', tileSize: 256, maxzoom: 18, tiles: [esri] }, dem: { type: 'raster-dem', tileSize: 256, maxzoom: 15, encoding: 'terrarium', tiles: dem } },
          layers: [{ id: 'sat', type: 'raster', source: 'sat' }], terrain: { source: 'dem', exaggeration: 1.4 } } });
    } catch (e) { return; }
    mpEl.addEventListener('webglcontextlost', function () { mpEl.classList.remove('on'); });
    mp.once('load', function () {
      pronto = true; mpEl.classList.add('on');
      paradas.forEach(function (s) {
        var pin = document.createElement('div'); pin.className = 'mp-pin'; pin.innerHTML = '<i></i><b>' + s.nome + '</b>';
        new maplibregl.Marker({ element: pin, anchor: 'bottom' }).setLngLat([s.lng, s.lat]).addTo(mp);
      });
      voar();
    });
  }
  if (mpEl) ScrollTrigger.create({ trigger: '#regiao', start: 'top 350%', once: true, onEnter: function () {
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'vendor/maplibre-gl.css'; document.head.appendChild(l);
    var s = document.createElement('script'); s.src = 'vendor/maplibre-gl.js'; s.onload = function () { setTimeout(criarMapa, 80); }; document.head.appendChild(s);
  } });

  gsap.utils.toArray('[data-rv]').forEach(function (el) {
    var li = el.tagName === 'LI', i = li ? Array.prototype.indexOf.call(el.parentNode.children, el) % 3 : 0;
    gsap.from(el, LEVE ? { y: 12, opacity: 0, duration: .32, clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 98%', once: true } }
      : { y: li ? 54 : 36, opacity: 0, duration: .9, delay: i * .08, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
  });
  if (!LEVE) gsap.utils.toArray('.num').forEach(function (el) {
    var o = { v: 0 }, to = +el.dataset.to; el.textContent = '0';
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: function () { gsap.to(o, { v: to, duration: 1.4, ease: 'power2.out', onUpdate: function () { el.textContent = fmt(Math.round(o.v)); } }); } });
    window.addEventListener('beforeprint', function () { el.textContent = fmt(to); });
  });
  document.querySelectorAll('details').forEach(function (d) { d.addEventListener('toggle', function () { ScrollTrigger.refresh(); }); });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
