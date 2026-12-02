/*!
 * Festas — noite na cidade enfeitada: luzes em bokeh, árvores de Natal, estrela de Belém,
 * câmera na mão e a assinatura Davi Soares na frente.
 * Sem dependências. Cada quadro é função pura do tempo: renderAt(t) serve ao site (requestAnimationFrame)
 * e ao vídeo (HyperFrames posiciona quadro a quadro).
 *
 *   const festas = montarFestas(elemento, { logo: true });   // roda sozinho
 *   const festas = montarFestas(elemento, { modo: 'seek' }); // parado; chame festas.renderAt(segundos)
 *
 * O logo é a porta do motor "Projeto" de componentes/src/animateLogo.ts (guias -> contorno -> cor a 45°),
 * com a geometria de componentes/src/geometry.ts. Ele não balança: o README veta rotação e distorção.
 */
(function (global) {
  'use strict';

  var TAU = Math.PI * 2;
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var FUNDO = '#1a1a1a';
  var SEMENTE = 20261225;

  /* ---------- utilidades ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function suave(a, b, v) { var p = clamp01((v - a) / (b - a)); return p * p * (3 - 2 * p); }
  function cubicBezier(x1, y1, x2, y2) {
    var cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    var cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    function sx(t) { return ((ax * t + bx) * t + cx) * t; }
    function sy(t) { return ((ay * t + by) * t + cy) * t; }
    return function (x) {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      var lo = 0, hi = 1, t = x;
      for (var i = 0; i < 40; i++) {
        var v = sx(t);
        if (Math.abs(v - x) < 1e-6) break;
        if (v < x) lo = t; else hi = t;
        t = (lo + hi) / 2;
      }
      return sy(t);
    };
  }
  var EASE = {
    linear: function (t) { return t; },
    draw: cubicBezier(0.65, 0, 0.35, 1),    // --ease-draw
    guide: cubicBezier(0.33, 1, 0.68, 1),   // --ease-guide
    retract: cubicBezier(0.32, 0, 0.67, 0)  // --ease-retract
  };

  /* ---------- luzes ---------- */
  var QUENTES = ['#ffab2e', '#ffb84d', '#ffc870', '#ff9422', '#ffa01a', '#ffd596'];
  var BRANCO_QUENTE = ['#ffd596', '#ffc870'];
  var VERMELHOS = ['#e8392e', '#ff5140'];
  var VERDES = ['#1fa85c', '#35c979'];
  var ESTRELAS = ['#ffffff', '#f2f5ff', '#fff8ee'];
  var LONGE = 0.12; // paralaxe da estrela

  // Disco de bokeh: miolo plano, borda só um pouco mais clara e queda macia.
  var DISCO = [[0, 0.46], [0.66, 0.48], [0.86, 0.56], [0.93, 0.50], [0.97, 0.22], [1, 0]];
  // Halo: a luz espalhada no ar; esticado, vira os raios da estrela.
  var HALO = [[0, 0.42], [0.2, 0.2], [0.45, 0.07], [0.75, 0.015], [1, 0]];
  var S = 160, NIVEIS = 4;

  function rgbDe(cor) { var n = parseInt(cor.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function clarear(cor) { // lâmpada estourada: o disco puxa para o branco quente
    var alvo = [255, 246, 226];
    return '#' + rgbDe(cor).map(function (v, i) {
      var h = Math.round(lerp(v, alvo[i], 0.62)).toString(16);
      return h.length < 2 ? '0' + h : h;
    }).join('');
  }

  var sprites = {};
  function sprite(cor, tipo, nivel) {
    var chave = cor + tipo + (nivel || 0);
    if (sprites[chave]) return sprites[chave];
    var c = document.createElement('canvas');
    c.width = c.height = S;
    var g = c.getContext('2d'), r = S / 2, rgb = rgbDe(cor).join(',');
    var grad = g.createRadialGradient(r, r, 0, r, r, r);
    (tipo === 'halo' ? HALO : DISCO).forEach(function (s) {
      grad.addColorStop(s[0], 'rgba(' + rgb + ',' + s[1] + ')');
    });
    g.fillStyle = grad;
    g.fillRect(0, 0, S, S);
    if (nivel) {
      // olho de gato: perto das bordas do quadro a lente corta o disco do lado de fora (+x)
      var cx = r - (nivel / NIVEIS) * 0.62 * r;
      var corte = g.createRadialGradient(cx, r, 0, cx, r, r * 1.2);
      corte.addColorStop(0, 'rgba(0,0,0,1)');
      corte.addColorStop(0.9, 'rgba(0,0,0,1)');
      corte.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalCompositeOperation = 'destination-in';
      g.fillStyle = corte;
      g.fillRect(0, 0, S, S);
    }
    return (sprites[chave] = c);
  }

  // Grão de filme: pontos claros e escuros, de média neutra.
  var graoTile = null;
  function grao() {
    if (graoTile) return graoTile;
    var n = 128, c = document.createElement('canvas');
    c.width = c.height = n;
    var g = c.getContext('2d'), img = g.createImageData(n, n), rnd = mulberry32(77);
    for (var i = 0; i < n * n; i++) {
      var v = rnd() < 0.5 ? 0 : 255;
      img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
      img.data[i * 4 + 3] = Math.floor(rnd() * 9); // discreto: grão forte multiplica o peso do vídeo
    }
    g.putImageData(img, 0, 0);
    return (graoTile = c);
  }

  /**
   * A cena em unidades de mundo (1 = menor lado do quadro, origem no centro; hx/hy = meia largura e altura):
   * a cidade ao fundo, árvores de Natal iluminadas, luzes soltas, e a estrela de Belém no alto.
   */
  function criarCena(hx, hy, posArvores) {
    var rnd = mulberry32(SEMENTE);
    var luzes = [];
    function R(a, b) { return a + (b - a) * rnd(); }
    function pick(arr) { return arr[Math.floor(rnd() * arr.length)]; }
    function gauss() { return Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(TAU * rnd()); }
    function corNatal() { var v = rnd(); return v < 0.65 ? pick(QUENTES) : v < 0.83 ? pick(VERMELHOS) : pick(VERDES); }
    function luz(x, y, z, o) {
      o = o || {};
      z = clamp01(z);
      luzes.push({
        x: x, y: y, z: z, arvore: !!o.arvore,
        // o tamanho do disco vem da distância ao plano de foco: luzes do mesmo plano têm discos iguais
        r: (o.r != null ? o.r : lerp(0.008, 0.078, Math.pow(z, 1.5))) * R(0.94, 1.06),
        // energia: poucas lâmpadas muito fortes, muitas fracas
        a: (o.a != null ? o.a : lerp(1.0, 0.26, Math.pow(z, 0.7))) * Math.exp((o.sigma != null ? o.sigma : 0.5) * gauss()),
        cor: o.cor || corNatal(),
        p: R(2.3, 6), f: R(0, TAU), cint: o.cint || 0.22 // cintilação: período, fase e amplitude
      });
    }

    var retrato = hy > hx, area = hx * hy / 0.45;
    var yH = (retrato ? 0.16 : 0.22) * 2 * hy; // horizonte a 66% (retrato) ou 72% da altura
    var Z_ARVORE = 0.45;

    // 1) Árvores iluminadas: cone de luzes, mais cheio na base. Duas em paisagem, uma (à direita) em retrato.
    //    posArvores (opcional): posição de cada árvore em fração da largura; a estrela fica sobre a última.
    var xs = posArvores ? posArvores.map(function (f) { return (f - 0.5) * 2 * hx; })
      : (retrato ? [hx * 0.62] : [-hx * 0.62, hx * 0.62]);
    var arvores = xs.map(function (x, i) {
      var a = { x: x, pe: Math.min(hy * 0.97, yH + 0.36), altura: 0.62 * (i < xs.length - 1 ? 0.9 : 1) };
      a.meia = a.altura * 0.33;
      for (var q = 0; q < 74; q++) {
        var v = Math.sqrt(rnd());
        // um terço das luzes no contorno do cone, para a árvore se ler mesmo desfocada
        var borda = q % 3 === 0 ? (rnd() < 0.5 ? -1 : 1) * R(0.9, 1) : rnd() * 2 - 1;
        luz(a.x + borda * a.meia * v, a.pe - a.altura * (1 - v), Z_ARVORE + R(-0.03, 0.03), { sigma: 0.3, arvore: true });
      }
      // a ponta do cone é estreita e ficaria rala: um fio de luzes liga o corpo ao topo
      for (var c = 0; c < 7; c++) {
        var vc = 0.04 + 0.055 * c;
        luz(a.x + R(-1, 1) * a.meia * vc, a.pe - a.altura * (1 - vc), Z_ARVORE, { sigma: 0.3, arvore: true });
      }
      luz(a.x, a.pe - a.altura - 0.012, Z_ARVORE, { cor: '#ffd596', a: 1.5, sigma: 0, arvore: true });
      return a;
    });

    // 2) A cidade ao fundo: vitrines, faróis e lanternas, mais densas junto ao horizonte.
    var nRua = Math.round(130 * (hx / 0.5));
    for (var s = 0; s < nRua; s++) {
      var prof = rnd(); // quanto mais longe, mais perto do horizonte e menor
      luz(R(-hx - 0.05, hx + 0.05), yH - 0.012 + Math.pow(prof, 1.6) * (retrato ? 0.34 : 0.2) + R(-0.01, 0.01), lerp(0.02, 0.34, prof * prof),
        { cor: rnd() < 0.45 ? pick(BRANCO_QUENTE) : corNatal() });
    }

    // 3) Luzes soltas pela tela: muitas ao longe, algumas a meia distância.
    //    Acima do horizonte só há estrelas: brancas, pequenas (estão todas no infinito) e cintilando mais.
    var nLonge = Math.round(90 * area), nMeio = Math.round(16 * area);
    for (var d = 0; d < nLonge; d++) {
      var ly = R(-hy, hy) * 1.05;
      if (ly < yH - 0.02) luz(R(-hx, hx) * 1.05, ly, R(0, 0.1), { a: 0.55, sigma: 0.7, cor: pick(ESTRELAS), cint: 0.42 });
      else luz(R(-hx, hx) * 1.05, ly, R(0, 0.2), { a: 0.6 });
    }
    for (var m = 0; m < nMeio; m++) luz(R(-hx, hx) * 1.05, R(yH, hy * 1.05), R(0.3, 0.62));

    // 4) Primeiro plano: poucos discos enormes e suaves, do horizonte para baixo.
    for (var e = 0; e < 6; e++) {
      luz(R(-hx, hx) * 1.05, R(yH - 0.05, hy * 1.05), R(0.92, 1), { r: R(0.12, 0.19), a: R(0.10, 0.16), cor: rnd() < 0.7 ? pick(QUENTES) : corNatal() });
    }

    // A árvore é um corpo: tudo o que está atrás dela some (com borda macia, porque ela também está fora de foco).
    luzes.forEach(function (L) {
      if (L.arvore || L.z >= Z_ARVORE - 0.04) return;
      arvores.forEach(function (a) {
        var v = (L.y - (a.pe - a.altura)) / a.altura;
        if (v < -0.04) return;
        var dentro = Math.abs(L.x - a.x) / (a.meia * Math.min(Math.max(v, 0), 1.1) + 0.03);
        L.a *= suave(0.8, 1.2, dentro);
      });
    });

    var direita = arvores[arvores.length - 1];
    return { luzes: luzes, estrela: { x: direita.x - 0.05, y: -hy * 0.62 } };
  }

  /* ---------- logo: assinatura DAVI, motor "Projeto" com seek ---------- */
  var ASSINATURA = {
    viewBox: '180 100 1640 800', largura: 1640, altura: 800, centro: [1000, 500],
    pecas: [
      { id: 'D', evenodd: true, d: 'M204.56 123.45H492.36C505.86 123.45 518.81 128.79 528.38 138.30L700.06 308.98C720.11 328.91 720.16 361.34 700.17 381.33L317.08 764.42L204.56 876.94L203.64 718.73L204.56 717.82ZM317.08 235.96H446.64C460.18 235.96 473.18 241.35 482.76 250.93L540.98 309.15C560.93 329.10 560.93 361.45 540.98 381.39L317.08 605.30Z' },
      { id: 'A', d: 'M236.37 876.94H427.23L854.91 449.26V876.94H989.86V123.45Z' },
      { id: 'V', d: 'M1008.38 126.00H1120.64V606.76L1601.40 126.00H1760.16L1008.38 877.79Z' },
      { id: 'I', d: 'M1684.09 234.87L1796.36 122.61V874.39H1684.09Z' }
    ],
    guias: [
      [0, 123.45, 1, 123.45], [0, 235.96, 1, 235.96], [0, 605.30, 1, 605.30], [0, 876.94, 1, 876.94],
      [204.56, 0, 204.56, 1], [317.08, 0, 317.08, 1], [989.86, 0, 989.86, 1], [1120.64, 0, 1120.64, 1], [1684.09, 0, 1684.09, 1], [1796.36, 0, 1796.36, 1],
      [0, 922.4, 922.4, 0], [0, 1113.3, 1113.3, 0], [0, 1727.4, 1727.4, 0], [0, 1886.2, 1886.2, 0],
      [0, -390.1, 390.1, 0]
    ],
    tempo: { guias: 45, contornos: 140, preenchimento: 1200 }
  };
  var instancias = 0;

  function svgEl(tag, attrs) {
    var node = document.createElementNS(SVG_NS, tag);
    for (var k in attrs) node.setAttribute(k, String(attrs[k]));
    return node;
  }

  function criarLogo(alvo, limites, traco) {
    var G = ASSINATURA, K = Math.SQRT1_2, cx = G.centro[0], cy = G.centro[1];
    var id = 'festas-logo-' + (++instancias);
    var BRANCO = '#ffffff', OPACIDADE_GUIA = 0.38;

    var svg = svgEl('svg', { viewBox: G.viewBox, role: 'img', 'aria-label': 'Assinatura de Davi Soares' });
    svg.style.cssText = 'display:block;width:100%;height:auto;overflow:visible;aspect-ratio:' + G.largura + ' / ' + G.altura;
    var defs = svgEl('defs');
    var clip = svgEl('clipPath', { id: id + '-varredura' });
    var faixa = svgEl('rect', { transform: 'rotate(-45 ' + cx + ' ' + cy + ')', y: -6000, height: 13000 });
    clip.appendChild(faixa);
    defs.appendChild(clip);
    svg.appendChild(defs);

    // 1) Guias: cada linha de construção vira dois raios que nascem no ponto mais próximo do centro.
    var gGuias = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', stroke: BRANCO });
    var guias = G.guias.map(function (l) {
      var len = Math.hypot(l[2] - l[0], l[3] - l[1]);
      var dir = [(l[2] - l[0]) / len, (l[3] - l[1]) / len];
      var t = (cx - l[0]) * dir[0] + (cy - l[1]) * dir[1];
      var ancora = [l[0] + dir[0] * t, l[1] + dir[1] * t];
      var raios = [dir, [-dir[0], -dir[1]]].map(function (d) {
        var linha = svgEl('line', { x1: ancora[0], y1: ancora[1], x2: ancora[0], y2: ancora[1] });
        gGuias.appendChild(linha);
        return { linha: linha, dir: d, comprimento: 1 };
      });
      return { ancora: ancora, raios: raios, desloc: 1, opacidade: 0 };
    });

    // 2) Preenchimento, revelado pela varredura a 45°.
    var gCor = svgEl('g', { 'clip-path': 'url(#' + id + '-varredura)', fill: BRANCO });
    G.pecas.forEach(function (p) {
      var path = svgEl('path', { d: p.d });
      if (p.evenodd) path.setAttribute('fill-rule', 'evenodd');
      gCor.appendChild(path);
    });

    // 3) Contornos.
    var gContorno = svgEl('g', { fill: 'none', 'stroke-linejoin': 'round', stroke: BRANCO });
    var contornos = G.pecas.map(function (p) {
      var path = svgEl('path', { d: p.d });
      gContorno.appendChild(path);
      return { path: path, comprimento: 1, desloc: 0, opacidade: 0 };
    });

    svg.appendChild(gGuias); svg.appendChild(gCor); svg.appendChild(gContorno);
    alvo.appendChild(svg);

    contornos.forEach(function (o) {
      o.comprimento = o.path.getTotalLength() + 1;
      o.path.setAttribute('stroke-dasharray', o.comprimento + ' ' + o.comprimento);
    });
    // Alcance da varredura: o logo projetado no eixo de 45°.
    var lo = Infinity, hi = -Infinity;
    Array.prototype.forEach.call(gCor.querySelectorAll('path'), function (p) {
      var b = p.getBBox();
      [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].forEach(function (pt) {
        var u = cx + (pt[0] - cx) * K - (pt[1] - cy) * K;
        lo = Math.min(lo, u); hi = Math.max(hi, u);
      });
    });
    lo -= 12; hi += 12;

    // Linha do tempo de construção (ms), com as durações e easings dos tokens.
    var tweens = [], duracao = 0;
    function add(inicio, dur, ease, aplica) { tweens.push([inicio, dur, ease, aplica]); duracao = Math.max(duracao, inicio + dur); }
    var varre = 0;
    var GS = G.tempo.guias, OS = G.tempo.contornos, INICIO_COR = 1500, FD = G.tempo.preenchimento;
    var guiasSomem = INICIO_COR + FD * 0.65, contornosSomem = INICIO_COR + FD * 0.75;
    guias.forEach(function (g, i) {
      add(i * GS, 700, EASE.guide, function (p) { g.desloc = 1 - p; });
      add(guiasSomem, 600, EASE.linear, function (p) { g.opacidade = 1 - p; });
    });
    contornos.forEach(function (o, i) {
      add(350 + i * OS, 1000, EASE.draw, function (p) { o.desloc = 1 - p; });
      add(contornosSomem, 500, EASE.linear, function (p) { o.opacidade = 1 - p; });
    });
    add(INICIO_COR, FD, EASE.draw, function (p) { varre = p; });

    var ultimo = duracao, pintado = NaN;
    function seek(ms, forcar) {
      ultimo = ms;
      // depois de montado (ou antes de começar) o quadro não muda: não toca no DOM de novo
      var chave = ms <= 0 ? 0 : ms >= duracao ? duracao : ms;
      if (!forcar && chave === pintado) return;
      pintado = chave;
      for (var i = 0; i < tweens.length; i++) {
        var tw = tweens[i];
        tw[3](tw[2](clamp01((ms - tw[0]) / tw[1])));
      }
      guias.forEach(function (g) {
        g.raios.forEach(function (r) {
          r.linha.setAttribute('stroke-dashoffset', (g.desloc * r.comprimento).toFixed(2));
          r.linha.style.opacity = (g.opacidade * OPACIDADE_GUIA).toFixed(3);
        });
      });
      contornos.forEach(function (o) {
        o.path.setAttribute('stroke-dashoffset', (o.desloc * o.comprimento).toFixed(2));
        o.path.style.opacity = o.opacidade.toFixed(3);
      });
      faixa.setAttribute('x', '-9000');
      faixa.setAttribute('width', Math.max(0, lerp(lo, hi, varre) + 9000).toFixed(2));
    }

    // As guias vão até as bordas de `limites`; os traços mantêm espessura constante na tela.
    function layout() {
      var m = svg.getScreenCTM();
      if (!m) return;
      var inv = m.inverse(), r = limites.getBoundingClientRect();
      var pts = [[r.left, r.top], [r.right, r.top], [r.left, r.bottom], [r.right, r.bottom]].map(function (p) {
        return new DOMPoint(p[0], p[1]).matrixTransform(inv);
      });
      var xs = pts.map(function (p) { return p.x; }), ys = pts.map(function (p) { return p.y; });
      var bx0 = Math.min.apply(null, xs), bx1 = Math.max.apply(null, xs), by0 = Math.min.apply(null, ys), by1 = Math.max.apply(null, ys);
      guias.forEach(function (g) {
        g.raios.forEach(function (raio) {
          var dx = raio.dir[0], dy = raio.dir[1], ax = g.ancora[0], ay = g.ancora[1];
          var tx = dx > 1e-9 ? (bx1 - ax) / dx : dx < -1e-9 ? (bx0 - ax) / dx : Infinity;
          var ty = dy > 1e-9 ? (by1 - ay) / dy : dy < -1e-9 ? (by0 - ay) / dy : Infinity;
          var t = Math.max(0, Math.min(tx, ty)) + 20;
          raio.linha.setAttribute('x2', (ax + dx * t).toFixed(1));
          raio.linha.setAttribute('y2', (ay + dy * t).toFixed(1));
          raio.comprimento = t + 1;
          raio.linha.setAttribute('stroke-dasharray', raio.comprimento + ' ' + raio.comprimento);
        });
      });
      // unidades do viewBox por px do layout (imune a escala de prévia)
      var porPx = G.largura / (alvo.clientWidth || 1);
      gContorno.setAttribute('stroke-width', (traco * porPx).toFixed(3));
      gGuias.setAttribute('stroke-width', (traco * 0.67 * porPx).toFixed(3));
      seek(ultimo, true);
    }

    return { seek: seek, layout: layout, duracao: duracao, remover: function () { svg.remove(); } };
  }

  /* ---------- cena ---------- */
  function montarFestas(container, opcoes) {
    if (!container) throw new Error('montarFestas: passe o elemento que vai receber a cena.');
    var o = opcoes || {};
    var comLogo = o.logo !== false;
    var modo = o.modo === 'seek' ? 'seek' : 'vivo';
    var atrasoLogo = o.atrasoLogo != null ? o.atrasoLogo : 1.2; // s
    var reduzido = !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);

    if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
    container.style.overflow = 'hidden';
    container.style.background = FUNDO;

    var cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block';
    container.appendChild(cv);
    var ctx = cv.getContext('2d');

    var alvoLogo = null, logo = null;
    if (comLogo) {
      alvoLogo = document.createElement('div');
      alvoLogo.style.cssText = 'position:absolute;pointer-events:none';
      container.appendChild(alvoLogo);
    }

    var W = 0, H = 0, dpr = 1, cena = null, padraoGrao = null, tAtual = 0;
    var zona = { x: 0, y: 0, rx: 1, ry: 1 }; // respiro do logo, em px do canvas

    function medir() {
      var w = container.clientWidth, h = container.clientHeight;
      if (!w || !h) return;
      dpr = o.dpr || Math.min(global.devicePixelRatio || 1, 2);
      W = Math.round(w * dpr); H = Math.round(h * dpr);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }

      var u = Math.min(w, h);
      var logoY = o.logoY != null ? o.logoY : (w / h < 0.8 ? 0.45 : 0.46);
      var logoX = o.logoX != null ? o.logoX : 0.5;
      var logoW = Math.min(w * 0.50, h * (o.logoAltura || 0.26) * (ASSINATURA.largura / ASSINATURA.altura));
      var logoH = logoW * ASSINATURA.altura / ASSINATURA.largura;
      if (comLogo) {
        alvoLogo.style.width = logoW.toFixed(1) + 'px';
        alvoLogo.style.left = (w * logoX - logoW / 2).toFixed(1) + 'px';
        alvoLogo.style.top = (h * logoY - logoH / 2).toFixed(1) + 'px';
        if (!logo) logo = criarLogo(alvoLogo, container, o.traco || Math.max(1.5, u / 600));
        logo.layout();
      }
      zona.x = W * logoX; zona.y = H * logoY; zona.rx = logoW * 0.58 * dpr; zona.ry = logoH * 0.85 * dpr;
      if (o.respiro) { // área reservada para outra peça posta por cima (frações do elemento: centro e meios-eixos)
        zona.x = W * o.respiro.x; zona.y = H * o.respiro.y; zona.rx = W * o.respiro.rx; zona.ry = H * o.respiro.ry;
      }
      cena = criarCena(w / (2 * u), h / (2 * u), o.arvores);
      padraoGrao = ctx.createPattern(grao(), 'repeat');
      renderAt(tAtual);
    }

    // brilho esticado (núcleo, clarão e raios da estrela), no sistema de coordenadas atual
    function clarao(x, y, rx, ry, alfa, giro) {
      ctx.save();
      ctx.translate(x, y);
      if (giro) ctx.rotate(giro);
      ctx.scale(rx / (S / 2), ry / (S / 2));
      ctx.globalAlpha = alfa > 1 ? 1 : alfa;
      ctx.drawImage(sprite('#fff6e2', 'halo', 0), -S / 2, -S / 2);
      ctx.restore();
    }

    function renderAt(t) {
      tAtual = t;
      if (!W || !cena) return;
      var u = Math.min(W, H), cxp = W / 2, cyp = H / 2, D = Math.hypot(W, H);

      // câmera na mão: senos de períodos incomensuráveis (nunca repete de forma perceptível)
      var camX = u * 0.018 * (0.60 * Math.sin(TAU * t / 5.3 + 0.4) + 0.30 * Math.sin(TAU * t / 2.9 + 1.7) + 0.10 * Math.sin(TAU * t / 1.3 + 3.1));
      var camY = u * 0.012 * (0.60 * Math.sin(TAU * t / 4.1 + 2.2) + 0.30 * Math.sin(TAU * t / 2.3 + 0.6) + 0.10 * Math.sin(TAU * t / 1.1 + 4.0));
      var giro = (0.4 * Math.PI / 180) * (0.70 * Math.sin(TAU * t / 6.7 + 1.1) + 0.30 * Math.sin(TAU * t / 3.1 + 2.5));
      var cos = Math.cos(giro), sin = Math.sin(giro);
      var zoom = 1 + 0.012 * Math.sin(TAU * t / 11 + 0.8);

      // abertura: as luzes já estão acesas no quadro 0, sobem e desfocam enquanto o logo chega
      var acende = 0.72 + 0.28 * EASE.draw(clamp01(t / 2.5));
      var foco = (0.74 + 0.26 * EASE.draw(clamp01(t / 3.2))) * (1 + 0.04 * Math.sin(TAU * t / 7.3));

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.fillStyle = FUNDO;
      ctx.fillRect(0, 0, W, H);

      /* --- ao longe: a estrela de Belém --- */
      var lx = cxp + camX * LONGE, ly = cyp + camY * LONGE;
      ctx.setTransform(cos * zoom, sin * zoom, -sin * zoom, cos * zoom, lx, ly);
      ctx.globalCompositeOperation = 'lighter';
      // núcleo, clarão, raio vertical com a cauda longa para baixo, raio horizontal e diagonais
      var ex = cena.estrela.x * u, ey = cena.estrela.y * u;
      var E = (0.55 + 0.45 * EASE.draw(clamp01(t / 3))) * (0.86 + 0.10 * Math.sin(TAU * t / 3.1 + 0.7) + 0.04 * Math.sin(TAU * t / 0.83 + 2));
      clarao(ex, ey, 0.14 * u, 0.14 * u, 0.55 * E);
      clarao(ex, ey + 0.07 * u * E, 0.009 * u, 0.33 * u * E, E);
      clarao(ex, ey, 0.155 * u * E, 0.0065 * u, 0.9 * E);
      clarao(ex, ey, 0.065 * u * E, 0.0042 * u, 0.55 * E, Math.PI / 4);
      clarao(ex, ey, 0.065 * u * E, 0.0042 * u, 0.55 * E, -Math.PI / 4);
      clarao(ex, ey, 0.032 * u, 0.032 * u, 1);
      clarao(ex, ey, 0.032 * u, 0.032 * u, E);

      /* --- luzes desfocadas --- */
      // posição da estrela na tela: as luzes abrem espaço para ela
      var exs = (ex * cos - ey * sin) * zoom + lx, eys = (ex * sin + ey * cos) * zoom + ly, re = 0.17 * u;
      var meiaDiag = D / 2, luzes = cena.luzes;

      for (var i = 0; i < luzes.length; i++) {
        var L = luzes[i];
        var par = lerp(0.3, 1, L.z);
        var x = (L.x * cos - L.y * sin) * zoom * u + cxp + camX * par;
        var y = (L.x * sin + L.y * cos) * zoom * u + cyp + camY * par;
        var r = L.r * u * foco;
        if (x < -r || x > W + r || y < -r || y > H + r) continue;

        var a = L.a * (1 - L.cint + L.cint * Math.sin(TAU * t / L.p + L.f)) * acende;
        if (comLogo || o.respiro) {
          var dx = (x - zona.x) / zona.rx, dy = (y - zona.y) / zona.ry;
          a *= 0.25 + 0.75 * suave(0.75, 1.5, Math.sqrt(dx * dx + dy * dy));
        }
        a *= 0.3 + 0.7 * suave(0.5, 1.3, Math.hypot(x - exs, y - eys) / re);
        if (a < 0.004) continue;

        // olho de gato: o disco gira para o corte ficar do lado de fora do quadro
        var ox = x - cxp, oy = y - cyp, dist = Math.sqrt(ox * ox + oy * oy) || 1;
        var nivel = Math.round(NIVEIS * suave(0.45, 1.1, dist / meiaDiag));
        var e = r / (S / 2), c = ox / dist * e, s = oy / dist * e;
        ctx.setTransform(c, s, -s, c, x, y);
        ctx.globalAlpha = a > 1 ? 1 : a;
        ctx.drawImage(sprite(L.cor, 'disco', nivel), -S / 2, -S / 2);
        if (a > 1) { // lâmpada estourada: o que passa de 1 vira branco quente
          ctx.globalAlpha = Math.min(0.9, a - 1);
          ctx.drawImage(sprite(clarear(L.cor), 'disco', nivel), -S / 2, -S / 2);
        }
        if (L.z < 0.9 && a > 0.03) { // halo no ar: dá atmosfera sem lavar o fundo
          var eh = (r * 2.8 + u * 0.012) / (S / 2);
          ctx.setTransform(eh, 0, 0, eh, x, y);
          ctx.globalAlpha = Math.min(1, a * 0.5);
          ctx.drawImage(sprite(L.cor, 'halo', 0), -S / 2, -S / 2);
        }
      }

      /* --- lente: cantos mais escuros e grão --- */
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      var vinheta = ctx.createRadialGradient(cxp, cyp, meiaDiag * 0.55, cxp, cyp, meiaDiag);
      vinheta.addColorStop(0, 'rgba(0,0,0,0)');
      vinheta.addColorStop(1, 'rgba(0,0,0,0.42)');
      ctx.fillStyle = vinheta;
      ctx.fillRect(0, 0, W, H);
      var quadro = Math.floor(t * 30), gx = (quadro * 53) % 128, gy = (quadro * 97) % 128;
      ctx.setTransform(1, 0, 0, 1, -gx, -gy);
      ctx.fillStyle = padraoGrao;
      ctx.fillRect(gx, gy, W, H);
      ctx.setTransform(1, 0, 0, 1, 0, 0);

      if (logo) logo.seek((t - atrasoLogo) * 1000);
    }

    var vivo = null;
    /* @vivo:inicio — relógio próprio para o site. O build dos vídeos remove este bloco:
       no render, quem dá o tempo é a linha do tempo, nunca o relógio de parede. */
    if (modo === 'vivo') vivo = (function () {
      var raf = 0, decorrido = 0, anterior = 0, visivel = true, io = null;
      function passo(agora) {
        decorrido += Math.min(100, agora - anterior);
        anterior = agora;
        renderAt(decorrido / 1000);
        raf = global.requestAnimationFrame(passo);
      }
      function tocar() {
        if (raf || reduzido || !visivel || document.hidden) return;
        anterior = global.performance.now();
        raf = global.requestAnimationFrame(passo);
      }
      function parar() { if (raf) { global.cancelAnimationFrame(raf); raf = 0; } }
      function aoMudarAba() { if (document.hidden) parar(); else tocar(); }
      // pausa fora da tela e com a aba oculta
      if (typeof IntersectionObserver !== 'undefined') {
        io = new IntersectionObserver(function (es) { visivel = es[es.length - 1].isIntersecting; if (visivel) tocar(); else parar(); });
        io.observe(container);
      }
      document.addEventListener('visibilitychange', aoMudarAba);
      return {
        tocar: tocar,
        destruir: function () { parar(); if (io) io.disconnect(); document.removeEventListener('visibilitychange', aoMudarAba); }
      };
    })();
    /* @vivo:fim */

    var ro = null;
    if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(medir); ro.observe(container); }
    else global.addEventListener('resize', medir);

    if (vivo && reduzido) tAtual = 8; // movimento reduzido: um quadro parado, logo montado
    medir();
    if (vivo) vivo.tocar();

    return {
      renderAt: renderAt,
      destroy: function () {
        if (vivo) vivo.destruir();
        if (ro) ro.disconnect(); else global.removeEventListener('resize', medir);
        if (logo) logo.remover();
        if (alvoLogo) alvoLogo.remove();
        cv.remove();
      }
    };
  }

  global.montarFestas = montarFestas;
  if (typeof module === 'object' && module.exports) module.exports = montarFestas;
})(typeof window !== 'undefined' ? window : this);
