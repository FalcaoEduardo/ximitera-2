/* Ximiteraa Motors · palco imersivo (motor do deck Galapagos Experience, sem alterações de lógica)
   Uma foto real + o mapa de profundidade dela viram uma cena em que a rolagem move a câmera
   para dentro da imagem (cada ponto anda conforme a distância). O título da cena é desenhado
   dentro da foto: o terreno e a camada da frente (braços, volante...) passam na frente das letras.
   Sem bibliotecas: WebGL puro. Sem WebGL, a foto aparece parada e a página continua completa. */
/* versão das imagens das cenas: muda quando uma foto é trocada, para o navegador não usar a cópia antiga guardada */
window.GE_V = '1';
window.GE_u = function (s) { return s + (s.indexOf('?') < 0 ? '?v=' : '&v=') + window.GE_V; };
(function () {
  var VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2((p.x+1.)*.5,(1.-p.y)*.5);gl_Position=vec4(p,0.,1.);}';
  var FS = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH', 'precision highp float;', '#else', 'precision mediump float;', '#endif',
    'uniform sampler2D uT,uF,uD,uA,uB;',                 /* fundo, camada da frente, dados (R prof. fundo, G prof. frente, B terreno), textos */
    'uniform vec4 uR,uFog,uLA,uLB,uQA,uQB;',
    'uniform vec2 uC,uP,uOm;',
    'uniform float uZ,uK0,uK1,uPA,uTemF,uZf,uFa;',            /* uZf: quanto a camada da frente avança a mais; uFa: opacidade dela */
    'varying vec2 v;',
    /* camada de texto: L = (dx, dy, escala, opacidade), Q = (pivô x, pivô y, multiply, limiar de profundidade) */
    'vec4 cam(sampler2D t,vec4 L,vec4 Q){',
    '  vec2 q=(v-Q.xy-L.xy)/L.z+Q.xy;',
    '  float f=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);',
    '  return texture2D(t,q)*f*L.w;',
    '}',
    'vec3 pinta(vec3 c,vec4 t,float mult,float vis){',
    '  if(t.a<.004) return c;',
    '  vec3 cor=t.rgb/t.a;',
    '  return mix(c,mix(cor,c*cor,mult),t.a*vis);',
    '}',
    'void main(){',
    '  vec2 uv=(v-uR.xy)/uR.zw; vec2 s=uv; float d=0.;',
    /* fundo: cada ponto anda conforme a distância. Para cada ponto da tela, anda sobre a reta que vem do ponto de
       fuga, do mais perto para o mais longe, e fica com a primeira superfície que encontra (a que está na frente).
       Assim uma pessoa ou um braço perto da câmera continuam inteiros; só o fundo atrás deles estica um pouco. */
    '  vec2 r=uv-uC; float ta=1./(1.+uZ*(uK0+uK1)), tb=1., dt=(1.-ta)/26., t=ta;',
    '  for(int i=0;i<27;i++){',
    '    d=texture2D(uD,clamp(uC+r*t,0.,1.)).r;',
    '    if(t*(1.+uZ*(uK0+uK1*d))>=1.){ tb=t; break; }',
    '    ta=t; t+=dt;',
    '  }',
    '  for(int i=0;i<5;i++){ float tm=.5*(ta+tb); d=texture2D(uD,clamp(uC+r*tm,0.,1.)).r; if(tm*(1.+uZ*(uK0+uK1*d))>=1.) tb=tm; else ta=tm; }',
    '  s=uC+r*tb; d=texture2D(uD,clamp(s,0.,1.)).r; s+=uP*uPA*(d-.2);',
    '  s=clamp(s,.0015,.9985);',
    '  vec3 c=texture2D(uT,s).rgb;',
    '  float terra=texture2D(uD,s).b;',
    /* camada da frente (braços, volante...): anda mais e passa por cima do fundo e do texto */
    '  vec4 f=vec4(0.);',
    '  if(uTemF>.5){',
    '    vec2 q=uv; float e=0.;',
    '    for(int i=0;i<6;i++){ e=texture2D(uD,clamp(q,0.,1.)).g; q=uC+(uv-uC)/(1.+uZ*uZf*(uK0+uK1*e))+uP*uPA*(e-.2); }',
    '    f=texture2D(uF,q)*step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.)*uFa;',
    '  }',
    '  c=pinta(c,cam(uA,uLA,uQA),uQA.z,1.-max(max(terra*uOm.x,f.a),smoothstep(uQA.w-.03,uQA.w+.03,d)));',
    '  c=pinta(c,cam(uB,uLB,uQB),uQB.z,1.-max(max(terra*uOm.y,f.a),smoothstep(uQB.w-.03,uQB.w+.03,d)));',
    '  c=c*(1.-f.a)+f.rgb;',
    '  gl_FragColor=vec4(mix(c,uFog.rgb,uFog.a),1.);',
    '}'
  ].join('\n');
  var UN = ['uT', 'uF', 'uD', 'uA', 'uB', 'uR', 'uFog', 'uLA', 'uLB', 'uQA', 'uQB', 'uC', 'uP', 'uOm', 'uZ', 'uK0', 'uK1', 'uPA', 'uTemF', 'uZf', 'uFa'];

  /* onde a foto fica na tela: cobre tudo, respeita o foco e, se houver âncora, põe a linha pedida na altura pedida */
  function retangulo(vw, vh, V, folga) {
    var s = Math.max(vw / V.w, vh / V.h) * (folga || 1), an = V.ancora;
    if (an) s = Math.max(s, an[1] * vh / (an[0] * V.h));
    var w = V.w * s, h = V.h * s;
    var x = Math.min(0, Math.max(vw - w, vw / 2 - V.foco[0] * w));
    var y = an ? an[1] * vh - an[0] * h : vh / 2 - V.foco[1] * h;
    y = Math.min(0, Math.max(vh - h, y));
    return { x: x, y: y, w: w, h: h };
  }

  function img(src) {
    return new Promise(function (ok, no) { var i = new Image(); i.decoding = 'async'; i.onload = function () { ok(i); }; i.onerror = no; i.src = window.GE_u(src); });
  }
  function camada() { return { dx: 0, dy: 0, s: 1, a: 1, ix: 0, iy: 0, ia: 1, cx: .5, cy: .5, mult: 0, lim: 9, rec: 1 }; }

  function Palco(canvas, cfg) {
    this.c = canvas; this.cfg = cfg; this.gl = null; this.ok = false; this.serie = 0; this.fontes = [null, null]; this.ultimo = '';
    /* estado da cena: quem anima mexe aqui e chama desenhar() */
    this.e = { z: 0, zf: 1, fa: 1, px: 0, py: 0, fog: 0, cor: [0, .176, .188], A: camada(), B: camada() };
  }
  Palco.suportado = (function () { try { var c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { return false; } })();

  Palco.prototype.medir = function () {
    var c = this.c, vw = c.clientWidth, vh = c.clientHeight;
    if (!vw || !vh) return null;
    var nome = (vh / vw > 1.05 && this.cfg.alta) ? 'alta' : 'larga';
    /* resolução de desenho: o sombreador anda um raio por pixel, então o custo cresce com a área. Teto de ~3,4 MP (2,4 MP no Safari) e 1,5x */
    var safari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    var dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, safari ? 1.25 : 1.5, Math.sqrt((safari ? 2.4e6 : 3.4e6) / (vw * vh))));
    var W = Math.round(vw * dpr), H = Math.round(vh * dpr);
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    this.vw = vw; this.vh = vh; this.dpr = dpr; this.V = this.cfg[nome];
    this.rect = retangulo(vw, vh, this.V, 1 + (this.cfg.ponteiro || 0) * 1.5);
    this.ultimo = '';
    if (nome !== this.nome) { var ligado = !!(this.gl || this.ligando); this.nome = nome; if (ligado) { this.desligar(); this.ligar(); } }
    return this.rect;
  };

  /* ponto da foto (0..1) -> posição na tela em px, com a câmera parada */
  Palco.prototype.naTela = function (x, y) { var r = this.rect; return [r.x + x * r.w, r.y + y * r.h]; };

  Palco.prototype.ligar = function () {
    var me = this;
    if (this.gl || this.ligando) return this.pronto;
    if (!this.nome && !this.medir()) return Promise.resolve(false);
    this.ligando = true;
    var serie = ++this.serie, base = this.cfg.img + (this.nome === 'alta' ? '-m' : '');
    var fr = !!(this.cfg.frente || this.cfg.moldura);        /* frente: recortada da própria foto (fundo refeito em -b); moldura: vinda de outra foto */
    this.pronto = Promise.all([img(base + (this.cfg.frente ? '-b' : '') + '.webp'), img(base + '-d.webp'), fr ? img(base + '-f.webp') : null]).then(function (r) {
      if (serie !== me.serie) return false;
      var c = me.c, gl = c.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }) || c.getContext('experimental-webgl');
      if (!gl) throw new Error('sem webgl');
      function sh(t, src) { var s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
      var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
      gl.useProgram(pr);
      var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      var a = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      function tex(unit, image, fmt) {
        var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, fmt === gl.RGBA);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        if (image) gl.texImage2D(gl.TEXTURE_2D, 0, fmt, fmt, gl.UNSIGNED_BYTE, image);
        else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
        return t;
      }
      tex(0, r[0], gl.RGB); tex(1, r[2], gl.RGBA); tex(2, r[1], gl.RGB);
      me.tx = [tex(3, null), tex(4, null)]; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      me.u = {}; UN.forEach(function (n) { me.u[n] = gl.getUniformLocation(pr, n); });
      gl.uniform1i(me.u.uT, 0); gl.uniform1i(me.u.uF, 1); gl.uniform1i(me.u.uD, 2); gl.uniform1i(me.u.uA, 3); gl.uniform1i(me.u.uB, 4);
      gl.uniform1f(me.u.uTemF, fr ? 1 : 0);
      me.gl = gl; me.ok = true; me.ligando = false;
      c.addEventListener('webglcontextlost', function (e) { e.preventDefault(); me.ok = false; c.classList.remove('on'); });
      me.medir(); me.texto(0, me.fontes[0]); me.texto(1, me.fontes[1]);
      me.desenhar(true); c.classList.add('on');
      return true;
    }).catch(function (err) { me.ok = false; me.ligando = false; me.erro = String(err && err.message || err); return false; });
    return this.pronto;
  };

  /* texto da cena: um <canvas> 2D do tamanho do palco (ou null para limpar) */
  Palco.prototype.texto = function (i, fonte) {
    this.fontes[i] = fonte || null;
    if (!this.ok) return;
    var gl = this.gl; gl.activeTexture(gl.TEXTURE3 + i); gl.bindTexture(gl.TEXTURE_2D, this.tx[i]);
    if (fonte && fonte.width) {
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fonte);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    } else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
    this.ultimo = '';
  };

  Palco.prototype.desenhar = function (forcar) {
    if (!this.ok || !this.rect) return false;
    var e = this.e, A = e.A, B = e.B, V = this.V, r = this.rect, cfg = this.cfg;
    var k = [e.z, e.zf, e.fa, e.px, e.py, e.fog, A.dx + A.ix, A.dy + A.iy, A.s, A.a * A.ia, A.cx, A.cy, A.mult, A.lim, A.rec, B.dx + B.ix, B.dy + B.iy, B.s, B.a * B.ia, B.cx, B.cy, B.mult, B.lim, B.rec].join();
    if (!forcar && k === this.ultimo) return false;
    this.ultimo = k;
    var gl = this.gl, u = this.u, rec = 1;
    gl.viewport(0, 0, this.c.width, this.c.height);
    gl.uniform4f(u.uR, r.x / this.vw, r.y / this.vh, r.w / this.vw, r.h / this.vh);
    gl.uniform2f(u.uC, V.fuga[0], V.fuga[1]); gl.uniform2f(u.uP, e.px, e.py);
    gl.uniform1f(u.uZ, e.z); gl.uniform1f(u.uZf, e.zf); gl.uniform1f(u.uFa, e.fa); gl.uniform1f(u.uK0, cfg.k0); gl.uniform1f(u.uK1, cfg.k1); gl.uniform1f(u.uPA, cfg.ponteiro || 0);
    gl.uniform4f(u.uFog, e.cor[0], e.cor[1], e.cor[2], e.fog);
    gl.uniform4f(u.uLA, A.dx + A.ix, A.dy + A.iy, A.s, A.a * A.ia); gl.uniform4f(u.uQA, A.cx, A.cy, A.mult, A.lim);
    gl.uniform4f(u.uLB, B.dx + B.ix, B.dy + B.iy, B.s, B.a * B.ia); gl.uniform4f(u.uQB, B.cx, B.cy, B.mult, B.lim);
    gl.uniform2f(u.uOm, A.rec * rec, B.rec * rec);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return true;
  };

  /* quanto cresce, no avanço z, um ponto que está à profundidade d (0 longe, 1 perto) */
  Palco.prototype.escala = function (d, z) { return 1 + (z == null ? this.e.z : z) * (this.cfg.k0 + this.cfg.k1 * d); };

  Palco.prototype.desligar = function () {
    this.serie++; this.ligando = false;
    if (!this.gl) return;
    var ext = this.gl.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext();
    var n = this.c.cloneNode(false); n.classList.remove('on'); this.c.parentNode.replaceChild(n, this.c); this.c = n;   /* canvas novo: o contexto antigo não volta */
    this.gl = null; this.ok = false; this.tx = null; this.ultimo = '';
  };

  window.GE_Palco = Palco;
})();
