import Modelo from './modelo.js';
let def;
const XL = Object.create(window.XL); XL.explorador = d => { def = d; };
(function () {
  'use strict';
  var M = Modelo, num = XL.num, un = XL.un, pct = XL.pct, kn = XL.kn, NB = XL.NB, nt = XL.nt, C = XL.dib.C, D = XL.dib, entre = M.entre, FJ = M.FIJO;
  // la curva de equilibrio, la rectificación, el agotamiento y lo que sirve de guía
  var CU = '#D6E08A', RE = '#FF9A6B', AG = '#8CC0FF', GR = '#B0BCC6';

  /* ================= Textos y unidades ================= */
  function L33(a, t) { return ['destilacion-continua.html#' + a, t]; }
  function gC(T, d) { return un(T, d == null ? 1 : d, '°C'); }
  function kmh(x, d) { return un(x, d == null ? 1 : d, 'kmol/h'); }
  function kW(x) { return un(x, 0, 'kW'); }
  function kgh(x) { return un(x, 0, 'kg/h'); }
  function met(x, d) { return un(x, d == null ? 1 : d, 'm'); }
  function fr(x) { return num(x, x < 0.0995 && Math.abs(100 * x - Math.round(100 * x)) > 1e-6 ? 3 : 2); }          // una fracción molar
  function N1(x) { return isFinite(x) ? num(x, 1) : 'infinitas'; }
  function R2(x) { return num(x, 2); }
  function may(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function comoEn(st, base) { return Object.keys(base).every(function (k) { return typeof base[k] === 'number' ? Math.abs(st[k] - base[k]) < 1e-6 : st[k] === base[k]; }); }
  function enEscena(id) { var a = window.Explorador; return !!a && !!a.escenas && !!a.escenas[a.escena()] && a.escenas[a.escena()].id === id; }
  function instante() { var a = window.Explorador; return a && a.instante ? a.instante() : null; }
  var XD = 'x<sub>D</sub>', XB = 'x<sub>B</sub>', ZF = 'z<sub>F</sub>', RD = 'R<sub>D</sub>', RM = 'R<sub>D,mín</sub>', NMIN = 'N<sub>mín</sub>';
  function donde(s) { return s.p === 'mar' ? 'a nivel del mar' : 'en Bogotá'; }
  var ALIM = { frio: 'licor frío', sat: 'licor en su burbuja', mez: 'mezcla del preflash', vap: 'vapor saturado' };
  // qué mover para volver a tener una columna
  function ayuda(c) { return 'Para volver a tener columna, ' + ({ azeotropo: 'pida un destilado de menos de ' + num(c.tab.xmax, 3) + '.', orden: 'suba el etanol de la alimentación o baje el de los fondos.', pobre: 'pida un destilado de más de ' + fr(c.yF || 0) + '.', alimento: 'devuelva la alimentación a la etapa que conviene.' }[c.por] || 'suba el reflujo.'); }
  // por qué no hay columna, en palabras
  function porQue(c, s) {
    if (c.por === 'azeotropo') return 'El azeótropo queda en x = <b>' + num(c.tab.xmax, 3) + '</b> ' + donde(s) + ', y el vapor de un plato no pasa de ahí. Un destilado de ' + fr(c.xD) + ' no sale de esta columna.';
    if (c.por === 'orden') return 'La alimentación, de <b>' + fr(c.zF) + '</b>, tiene que quedar entre los fondos y el destilado. Con ' + XB + ' = ' + fr(c.xB) + ' no hay nada que separar por abajo.';
    if (c.por === 'pobre') return 'El vapor en equilibrio con la alimentación ya lleva <b>' + fr(c.yF) + '</b> de etanol, más que el destilado de ' + fr(c.xD) + '. Para eso basta agotar la alimentación, sin reflujo ni rectificación.';
    if (c.por === 'seca') return 'La alimentación trae más vapor del que sube por la rectificación: abajo no queda vapor. Suba el reflujo.';
    if (c.por === 'alimento') return 'Con la alimentación en la etapa <b>' + c.kf + '</b> la recta de agotamiento cruza la curva antes de llegar a ' + XB + ': ni con infinitas etapas se llega a los fondos. La etapa que conviene es la ' + c.op.alim + '.';
    return 'Con ' + RD + ' = <b>' + R2(c.R) + '</b>, menos del mínimo de ' + R2(c.Rmin) + ', las rectas cruzan la curva de equilibrio y los escalones se detienen antes de los fondos.';
  }
  function malo(c, s) { return { alerta: true, html: porQue(c, s) }; }
  function nada(et, nota) { return { etiqueta: et, valor: 'no hay', unidad: '', nota: nota || '', alerta: true }; }

  /* ================= Los controles ================= */
  var deEt = function (k) { return function (st) { return st.al === k; }; };
  // la etapa de la alimentación se guarda como lo que se corre de la que conviene
  var DONDE = function (v) { return v === 0 ? 'donde conviene' : Math.abs(v) + (Math.abs(v) === 1 ? ' etapa ' : ' etapas ') + (v < 0 ? 'antes' : 'después'); };
  var CONTROLES = {
    // la columna de etanol
    F: { etiqueta: 'Alimentación, ṅ<sub>F</sub>', min: 50, max: 200, paso: 5, decimales: 0, unidad: 'kmol/h' },
    zF: { etiqueta: 'Etanol en la alimentación, ' + ZF, min: 0.05, max: 0.45, paso: 0.01, decimales: 2, nota: 'fracción molar' },
    xD: { etiqueta: 'Etanol en el destilado, ' + XD, min: 0.6, max: 0.9, paso: 0.01, decimales: 2, nota: 'fracción molar' },
    xB: { etiqueta: 'Etanol en los fondos, ' + XB, min: 0.002, max: 0.1, paso: 0.002, decimales: 3, nota: 'fracción molar' },
    p: { etiqueta: 'Presión de la columna', tipo: 'opciones', opciones: [{ valor: 'bog', texto: 'Bogotá' }, { valor: 'mar', texto: 'Nivel del mar' }], nota: '73,7 o 101,325 kPa' },
    al: { etiqueta: 'Condición de la alimentación', tipo: 'opciones', columnas: 2, opciones: [{ valor: 'frio', texto: 'Frío' }, { valor: 'sat', texto: 'En su burbuja' }, { valor: 'mez', texto: 'Mezcla' }, { valor: 'vap', texto: 'Vapor' }] },
    TF: { etiqueta: 'Temperatura a la que llega', min: 15, max: 70, paso: 1, decimales: 0, unidad: '°C', nota: 'antes del precalentador' },
    psi: { etiqueta: 'Fracción que llega como vapor, Ψ', min: 0.05, max: 0.95, paso: 0.05, decimales: 2, ver: deEt('mez') },
    f: { etiqueta: 'Reflujo, en veces el mínimo', min: 0.6, max: 3, paso: 0.01, decimales: 2 },
    da: { etiqueta: 'Etapa de la alimentación', tipo: 'contador', min: -4, max: 6, menos: 'Una etapa más arriba', mas: 'Una etapa más abajo', valor: function (v, r) { var c = r.et; return c.op && c.op.Nent ? String(c.kf || c.op.alim) : '–'; }, formato: DONDE, salida: DONDE },
    ef: { etiqueta: 'Eficiencia global, E<sub>o</sub>', tipo: 'opciones', opciones: [{ valor: 'oc', texto: 'O’Connell' }, { valor: 'man', texto: 'Escogida' }] },
    Eo: { etiqueta: 'Eficiencia escogida', min: 25, max: 100, paso: 1, decimales: 0, unidad: '%', ver: function (st) { return st.ef === 'man'; } },
    kmu: { etiqueta: 'Viscosidad, en veces la de la regla', min: 1, max: 2, paso: 0.05, decimales: 2, nota: 'la regla es el promedio molar', ver: function (st) { return st.ef === 'oc'; } },
    esp: { etiqueta: 'Distancia entre platos', tipo: 'opciones', columnas: 2, opciones: [{ valor: 0.3, texto: '0,30 m' }, { valor: 0.4572, texto: '0,46 m' }, { valor: 0.6096, texto: '0,61 m' }, { valor: 0.9144, texto: '0,91 m' }] },
    // la columna de mosto
    fondo: { etiqueta: 'Calor del fondo', tipo: 'opciones', opciones: [{ valor: 'reh', texto: 'Rehervidor' }, { valor: 'vivo', texto: 'Vapor vivo' }] },
    mw: { etiqueta: 'Etanol en el mosto', min: 4, max: 12, paso: 0.5, decimales: 1, unidad: '%', nota: 'en masa' },
    mx: { etiqueta: 'Etanol en las flemas, ' + XD, min: 0.36, max: 0.6, paso: 0.02, decimales: 2, nota: 'fracción molar' },
    mf: { etiqueta: 'Reflujo, en veces el mínimo', min: 1.02, max: 2.5, paso: 0.02, decimales: 2 },
    mF: { etiqueta: 'Mosto', min: 20, max: 100, paso: 5, decimales: 0, unidad: 't/h' },
    // la columna de benceno
    bR: { etiqueta: 'Razón de reflujo, ' + RD, min: 1, max: 3, paso: 0.05, decimales: 2 },
    brec: { etiqueta: 'Recuperación de cada producto', min: 95, max: 99.9, paso: 0.1, decimales: 1, unidad: '%', nota: 'el benceno arriba y el tolueno abajo' },
    balf: { etiqueta: 'Volatilidad relativa, α', min: 1.5, max: 3, paso: 0.005, decimales: 3, nota: 'constante en toda la columna' },
    bTr: { etiqueta: 'Temperatura del reflujo', min: 35.2, max: 113.2, paso: 1, decimales: 1, unidad: '°C', nota: 'hierve a 112,8 °C' }
  };
  var CL1 = ['F', 'zF', 'xD', 'xB', 'p', 'al', 'TF', 'psi', 'f', 'da', 'ef', 'Eo', 'kmu', 'esp'], CL2 = ['fondo', 'mw', 'mx', 'mf', 'mF'], CL3 = ['bR', 'brec', 'balf', 'bTr'];

  /* ================= Dibujo en SVG, como texto ================= */
  function r1(x) { return Math.round(x * 10) / 10; }
  function atr(o) { var s = ''; for (var k in o) if (o[k] != null && o[k] !== '') s += ' ' + k + '="' + o[k] + '"'; return s; }
  function E(tag, a, inner) { return '<' + tag + atr(a) + (inner == null ? '/>' : '>' + inner + '</' + tag + '>'); }
  function TX(x, y, s, cls, anc, extra) { return E('text', Object.assign({ x: r1(x), y: r1(y), class: cls || 'f-ts', 'text-anchor': anc }, extra || {}), s); }
  function LN(x1, y1, x2, y2, a) { return E('line', Object.assign({ x1: r1(x1), y1: r1(y1), x2: r1(x2), y2: r1(y2) }, a || {})); }
  function PA(d, a) { return E('path', Object.assign({ d: d, fill: 'none' }, a || {})); }
  function RC(x, y, w, h, a) { return E('rect', Object.assign({ x: r1(x), y: r1(y), width: r1(Math.max(0, w)), height: r1(Math.max(0, h)) }, a || {})); }
  function poly(p) { return p.map(function (q, i) { return (i ? 'L' : 'M') + r1(q[0]) + ' ' + r1(q[1]); }).join(''); }
  function punto(x, y, r) { return E('circle', { cx: r1(x), cy: r1(y), r: r || 6.5, fill: C.amarillo, stroke: C.tinta, 'stroke-width': 1.6 }); }
  function aro(x, y, col, r) { return E('circle', { cx: r1(x), cy: r1(y), r: r || 4, fill: C.blanco, stroke: col, 'stroke-width': 2 }); }
  function col(c) { return { style: 'fill:' + c }; }
  // un subíndice dentro de un texto de SVG: sb('x', 'D')
  function sb(a, b) { return a + '<tspan dy="4" font-size="78%">' + b + '</tspan><tspan dy="-4">\u200B</tspan>'; }
  function flechaV(x, y1, y2, c, w) { var s = y2 > y1 ? 1 : -1; return LN(x, y1, x, y2 - s * 6, { stroke: c, 'stroke-width': w || 2 }) + PA('M' + r1(x) + ' ' + r1(y2) + 'l-4.5 ' + (-s * 8) + 'h9Z', { fill: c }); }
  function paso(rango, n) { var p = Math.pow(10, Math.floor(Math.log10(rango / n))), m = rango / n / p; return p * (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10); }
  function arriba(v, n) { if (!(v > 0)) return 1; var p = paso(v, n || 5); return Math.ceil(v / p - 1e-9) * p; }
  // un recuadro con sus ejes
  function ejes(o) {
    var lx = function (v) { return o.logX ? Math.log10(v) : v; }, ly = function (v) { return o.logY ? Math.log10(v) : v; };
    var a = lx(o.xa), b = lx(o.xb), c = ly(o.ya), d = ly(o.yb);
    var X = function (v) { return o.x0 + (lx(v) - a) / (b - a) * (o.x1 - o.x0); }, Y = function (v) { return o.y1 - (ly(v) - c) / (d - c) * (o.y1 - o.y0); };
    var xt = o.xt, yt = o.yt, h = '', v, p;
    if (!xt) { p = paso(o.xb - o.xa, o.nx || 5); xt = []; for (v = Math.ceil(o.xa / p - 1e-9) * p; v <= o.xb + p * 1e-6; v += p) xt.push(v); o.dx = p; }
    if (!yt) { p = paso(o.yb - o.ya, o.ny || 5); yt = []; for (v = Math.ceil(o.ya / p - 1e-9) * p; v <= o.yb + p * 1e-6; v += p) yt.push(v); o.dy = p; }
    var dec = function (q) { return q >= 0.999 ? 0 : q >= 0.0999 ? 1 : q >= 0.00999 ? 2 : 3; }, dar = function (t) { return t.every(function (q) { return Math.abs(q - Math.round(q)) < 1e-9; }) ? 0 : t.every(function (q) { return Math.abs(10 * q - Math.round(10 * q)) < 1e-9; }) ? 1 : 2; };
    var fx = o.fx || function (q) { return num(q, o.logX ? dec(q) : o.dx ? dec(o.dx) : dar(xt)); }, fy = o.fy || function (q) { return num(q, o.logY ? dec(q) : o.dy ? dec(o.dy) : dar(yt)); };
    xt.forEach(function (q) { h += LN(X(q), o.y0, X(q), o.y1, { class: 'f-rej' }); if (!o.sinX) h += TX(X(q), o.y1 + 17, fx(q), 'f-ts', 'middle'); });
    yt.forEach(function (q) { h += LN(o.x0, Y(q), o.x1, Y(q), { class: 'f-rej' }) + TX(o.x0 - 7, Y(q) + 5, fy(q), 'f-ts', 'end'); });
    h += PA('M' + o.x0 + ' ' + o.y0 + 'V' + o.y1 + 'H' + o.x1, { class: 'f-eje' });
    if (o.xl) h += TX(o.x1, o.y1 + 35, o.xl, 'f-t', 'end');
    var inv = function (px) { var u = a + (px - o.x0) / (o.x1 - o.x0) * (b - a); return o.logX ? Math.pow(10, u) : u; };
    return { svg: h, X: X, Y: Y, inv: inv, o: o, marco: { x: o.x0, y: o.y0 - 1, width: o.x1 - o.x0, height: o.y1 - o.y0 + 2 } };
  }
  var nClip = 0;
  function recorte(ax, inner) { var id = 'dc-c' + (++nClip); return E('clipPath', { id: id }, E('rect', ax.marco)) + E('g', { 'clip-path': 'url(#' + id + ')' }, inner); }
  // la leyenda: [color, texto, guiones, ancho] en fila
  function leyenda(x, y, items) {
    var h = '', xx = x;
    items.forEach(function (it) { h += LN(xx, y - 5, xx + 18, y - 5, { stroke: it[0], 'stroke-width': 3, 'stroke-dasharray': it[2] || null }) + TX(xx + 23, y, it[1], 'f-ts'); xx += it[3] || 110; });
    return h;
  }
  function enSvg(svg, e) { var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; var m = svg.getScreenCTM(); return m ? p.matrixTransform(m.inverse()) : { x: 0, y: 0 }; }
  // la lectura con el cursor o el dedo
  function lectura(ax, px, titulo, filas) {
    var o = ax.o, x = entre(px, o.x0, o.x1), w = 0, h = '';
    [titulo].concat(filas.map(function (f) { return f[1]; })).forEach(function (t) { w = Math.max(w, t.replace(/<[^>]*>/g, '').length * 7 + 22); });
    var H = 24 + 18 * filas.length, bx = x + 10 + w > o.x1 + 4 ? x - 10 - w : x + 10;
    if (bx < 2) bx = 2;
    h += LN(x, o.y0, x, o.y1, { stroke: C.tinta, 'stroke-width': 1, 'stroke-dasharray': '3 3' });
    h += RC(bx, o.y0 + 4, w, H, { fill: C.blanco, stroke: C.tinta, 'stroke-width': 1.2 }) + TX(bx + 9, o.y0 + 21, titulo, 'f-v');
    filas.forEach(function (f, i) { h += TX(bx + 9, o.y0 + 40 + 18 * i, f[1], 'f-ts', null, col(f[0])); });
    return h;
  }
  function grafica(o) {
    return Object.assign({ tipo: 'svg', vista: [380, 400] }, o, {
      montar: function (g) {
        this.fig = g.closest('figure');
        this.g0 = D.el('g', {}, g); this.g2 = D.el('g', { 'pointer-events': 'none' }, g);
        var yo = this;
        if (o.leer) {
          g.addEventListener('pointermove', function (e) {
            if (!yo.ax || !yo.r) return;
            var q = enSvg(g, e), a = yo.ax.o; yo.g2.innerHTML = q.x < a.x0 - 6 || q.x > a.x1 + 6 ? '' : o.leer.call(yo, yo.r, q.x) || '';
          });
          g.addEventListener('pointerleave', function () { yo.g2.innerHTML = ''; });
        }
      },
      poner: function (r, modo, X) {
        this.r = r; this.g2.innerHTML = ''; this.g0.innerHTML = o.dib.call(this, r, X);
        if (o.tituloDe && this.fig) this.fig.querySelector('.xl-fig-t').textContent = o.tituloDe(r);
      }
    });
  }
  // una curva por tramos: se corta donde no hay dato
  function trazo(P, a) {
    var h = '', t = [];
    P.concat([null]).forEach(function (q) { if (q && isFinite(q[0]) && isFinite(q[1])) t.push(q); else { if (t.length > 1) h += PA(poly(t), a); t = []; } });
    return h;
  }
  // dos renglones seguidos con fracciones se tocan: el segundo lleva un puntal invisible
  function aire(t) { return !t || window.innerWidth < 700 ? t : t.split('\\\\ ').map(function (x, i) { return i && x.indexOf('\\frac') >= 0 ? '\\rule{0pt}{2.1em}' + x : x; }).join('\\\\ '); }
  function pasoSim(titulo, texto, o) { var z = Object.assign({ titulo: titulo, texto: texto }, o); z.ec = aire(z.ec); z.num = aire(z.num); if (!z.ec) delete z.ec; return z; }

  /* ================= El diagrama y-x y el perfil, que comparten las escenas ================= */
  var LEY = function (y) { return leyenda(12, y, [[CU, 'equilibrio', null, 98], [RE, 'rectificación', null, 116], [AG, 'agotamiento', null, 112], [GR, 'recta q', '6 4']]); };
  function tramo(a, x1, y1, x2, y2, c, g, w) { return LN(a.X(x1), a.Y(y1), a.X(x2), a.Y(y2), { stroke: c, 'stroke-width': w || 2.2, 'stroke-dasharray': g || null, 'stroke-linecap': 'round' }); }
  function curva(a, tab) { var cu = [], k, x; for (k = 0; k <= 200; k++) { x = tab.xmax * (1 - Math.cos(Math.PI * k / 200)) / 2; cu.push([a.X(x), a.Y(k ? tab.y(x) : 0)]); } return PA(poly(cu), { stroke: CU, 'stroke-width': 2.8 }); }
  // las dos rectas de operación, de la diagonal hasta su corte; con vapor vivo la de abajo termina en y = 0
  function lasRectas(a, c, g) {
    var r = c.r, x = isFinite(r.xc) ? entre(r.xc, c.xBe != null ? c.xBe : c.xB, c.xD) : c.zF, y = (r.a[0] * x + r.a[2]) / r.a[1], b = c.vivo ? [c.xBe, 0] : [c.xB, c.xB];
    return (r.b[1] > 0 ? tramo(a, x, y, b[0], b[1], AG, g) : '') + tramo(a, c.xD, c.xD, x, y, RE, g);
  }
  function rectaQ(a, c) { return c.int ? tramo(a, c.zF, c.zF, c.int.x, c.int.y, GR, '6 4', 1.8) : ''; }
  // los escalones hasta la etapa k (o todos), con la etapa k en amarillo
  function pasos(a, c, k) {
    var e = c.esc, n = Math.min(k || 1e9, e.xs.length, 60), P = [[c.xD, c.xD]], h = '', i, r = n > 40 ? 2 : 3.4;
    for (i = 0; i < n; i++) { P.push([e.xs[i], e.ys[i]]); if (i < n - 1) P.push([e.xs[i], e.ys[i + 1]]); }
    h += PA(poly(P.map(function (q) { return [a.X(q[0]), a.Y(q[1])]; })), { stroke: C.tinta, 'stroke-width': n > 40 ? 1.2 : 1.8, 'stroke-linejoin': 'round' });
    for (i = 0; i < n; i++) h += aro(a.X(e.xs[i]), a.Y(e.ys[i]), C.tinta, r);
    return h;
  }
  function pie3(c) { return TX(396, 376, sb('z', 'F') + ' ' + fr(c.zF), 'f-ts', 'end'); }
  // un diagrama y-x cuadrado. o.de(r) da la columna; o.con lo que lleva: pasos, k (el instante), q; o.mas(r, c, a) agrega
  function diagrama(o) {
    return grafica({
      titulo: o.titulo, etiqueta: o.etiqueta, ancha: true, vista: [420, 446], alt: o.alt, tituloDe: o.tituloDe,
      dib: function (r) {
        var c = o.de(r), sp = o.sp || 'etanol', a = this.ax = ejes({ x0: 50, x1: 404, y0: 48, y1: 402, xa: 0, xb: 1, ya: 0, yb: 1, nx: 5, ny: 5, xl: sp + ' en el líquido, x' }), h = TX(12, 16, sp + ' en el vapor, y', 'f-t') + LEY(38) + a.svg, i = o.k && instante(), k = i ? i.k : null;
        this.c = c; h += LN(a.X(0), a.Y(0), a.X(1), a.Y(1), { stroke: C.tinta, 'stroke-width': 1, 'stroke-dasharray': '4 3' }) + rectaQ(a, c) + curva(a, c.tab);
        if (o.antes) h += o.antes(r, c, a);
        if (c.r) h += lasRectas(a, c);
        if (o.pasos && c.esc) h += pasos(a, c, k);
        h += punto(a.X(c.xD), a.Y(c.xD), 5.5) + punto(a.X(c.zF), a.Y(c.zF), 5) + punto(a.X(c.xB), a.Y(c.xB), 5);
        if (k) { h += punto(a.X(c.esc.xs[k - 1]), a.Y(c.esc.ys[k - 1]), 6.5); }
        var dx = c.xD > 0.93, f = [c.xD - (c.zF + c.xB) / 2 > 0.1];
        h += TX(a.X(c.xD) + (dx ? -12 : 11), a.Y(c.xD) + (dx ? 5 : 12), sb('x', 'D') + ' ' + num(c.xD, dx ? 4 : 2), 'f-v f-halo', dx ? 'end' : null);
        h += TX(a.X(c.zF) + 11, a.Y(c.zF) + (c.zF - c.xB < 0.07 ? 0 : 14), sb('z', 'F') + ' ' + num(c.zF, c.zF < 0.05 ? 3 : 2), 'f-ts f-halo');
        if (c.zF - c.xB >= 0.07) h += TX(a.X(c.xB) + 11, a.Y(c.xB) - 2, sb('x', 'B') + ' ' + num(c.xB, 3), 'f-ts f-halo');
        var T = o.texto ? o.texto(r, c, k) : []; T.forEach(function (t, j) { h += TX(396, 390 - 19 * (T.length - 1 - j), t[0], (t[2] || 'f-ts') + ' f-halo', 'end', t[1] ? col(t[1]) : null); });
        return h;
      },
      leer: function (r, x) {
        var c = this.c, u = this.ax.inv(x); if (u < 0 || u > c.tab.xmax) return ''; var F = [[CU, 'vapor en equilibrio, y = ' + num(c.tab.y(u), 3)]];
        if (c.r && u >= c.xB && u <= c.xD) F.push([u >= c.r.xc ? RE : AG, 'recta de operación, y = ' + num(M.enRecta(c.r, u), 3)]);
        if (c.tab.p) F.push([C.sec, 'hierve a ' + num(c.tab.T(u), 1) + ' °C']);
        return lectura(this.ax, x, 'x = ' + num(u, 3), F);
      }
    });
  }
  // etapa por etapa: la composición del líquido y del vapor y, si la hay, la temperatura
  function perfil(o) {
    return grafica({
      titulo: o.titulo || 'Etapa por etapa', etiqueta: o.etiqueta, vista: [420, 446], alt: o.alt,
      dib: function (r) {
        var c = o.de(r), e = c.esc, h = TX(12, 16, 'etapa, desde la cima', 'f-t'), sp = o.sp || 'etanol'; this.ax = null;
        if (!e || !e.xs.length) return TX(210, 220, 'no hay etapas que mostrar', 'f-t', 'middle');
        var n = Math.min(e.xs.length, 50), t = c.tab.p, x1 = t ? 262 : 404, p = n <= 10 ? 1 : n <= 22 ? 2 : 5, yt = [1], i, q = o.k && instante(), k = q ? Math.min(q.k, n) : null, b;
        for (i = p === 1 ? 2 : p === 2 ? 3 : 5; i <= n; i += p) yt.push(i);
        var a = this.ax = ejes({ x0: 40, x1: x1, y0: 48, y1: 402, xa: 0, xb: 1, ya: n + 0.6, yb: 0.4, nx: t ? 3 : 5, yt: yt, xl: 'fracción molar de ' + sp }), al = c.ok ? e.alim : null;
        if (al) { var Y = a.Y(al - 0.5); h += RC(40, 48, x1 - 40, Y - 48, { fill: RE, opacity: 0.13 }) + RC(40, Y, x1 - 40, 402 - Y, { fill: AG, opacity: 0.13 }); }
        h += a.svg + leyenda(40, 38, [[C.tinta, 'líquido', null, 84], [CU, 'vapor', '6 4', 80]]);
        var L = [], V = []; for (i = 0; i < n; i++) { L.push([a.X(e.xs[i]), a.Y(i + 1)]); V.push([a.X(e.ys[i]), a.Y(i + 1)]); }
        h += PA(poly(V), { stroke: CU, 'stroke-width': 2, 'stroke-dasharray': '6 4' }) + PA(poly(L), { stroke: C.tinta, 'stroke-width': 2.2 }); if (n < 32) L.forEach(function (z) { h += aro(z[0], z[1], C.tinta, 3); });
        if (al) h += LN(40, a.Y(al), x1, a.Y(al), { stroke: GR, 'stroke-width': 1.4, 'stroke-dasharray': '6 4' }) + TX(x1 - 6, a.Y(al) - 6, 'alimentación, ' + al, 'f-ts f-halo', 'end');
        if (t) {
          var T = e.xs.slice(0, n).map(c.tab.T), T0 = Math.floor(Math.min.apply(null, T) / 5) * 5, T1 = Math.ceil(Math.max.apply(null, T) / 5) * 5; b = ejes({ x0: 296, x1: 404, y0: 48, y1: 402, xa: T0, xb: Math.max(T1, T0 + 10), ya: n + 0.6, yb: 0.4, nx: 2, yt: yt, fy: function () { return ''; }, xl: 'temperatura, °C' }); h += b.svg;
          if (al) h += LN(296, b.Y(al), 404, b.Y(al), { stroke: GR, 'stroke-width': 1.4, 'stroke-dasharray': '6 4' });
          h += PA(poly(T.map(function (z, j) { return [b.X(z), b.Y(j + 1)]; })), { stroke: C.tinta, 'stroke-width': 2.4 });
          if (k) h += punto(b.X(T[k - 1]), b.Y(k), 5.5);
        }
        if (k) h += punto(L[k - 1][0], L[k - 1][1], 5.5);
        this.n = n; this.c = c; return h;
      }
    });
  }
  var et = function (r) { return r.et; };
  function pasoBalance(c) {
    return pasoSim('Los productos', 'Dos balances, el total y el del etanol, dan el destilado y los fondos. No dependen del reflujo ni de las etapas.', { ec: '\\frac{\\dot n_D}{\\dot n_F} = \\frac{z_F - x_B}{x_D - x_B}',
      num: '\\dot n_D = ' + kn(c.F, 0) + '\\times\\frac{' + kn(c.zF, 2) + ' - ' + kn(c.xB, 3) + '}{' + kn(c.xD, 2) + ' - ' + kn(c.xB, 3) + '} = ' + kn(c.D, 2) + '\\ \\mathrm{kmol/h} \\\\ \\dot n_B = ' + kn(c.F, 0) + ' - ' + kn(c.D, 2) + ' = ' + kn(c.B, 2) + '\\ \\mathrm{kmol/h}', libro: L33('eq-dc-global', 'Libro, ecuación 33.1') });
  }
  function pasoFlujos(c) {
    return pasoSim('Los flujos de cada sección', 'Arriba, el líquido es el reflujo y el vapor lleva además el destilado. Abajo se suman las dos fases de la alimentación.', { ec: '\\dot n_L = R_D\\,\\dot n_D \\qquad \\dot n_V = (R_D + 1)\\,\\dot n_D \\\\ \\dot n_L\' = \\dot n_L + q\\,\\dot n_F \\qquad \\dot n_V\' = \\dot n_V - (1 - q)\\,\\dot n_F',
      num: '\\dot n_L = ' + kn(c.L, 2) + ' \\qquad \\dot n_V = ' + kn(c.V, 2) + '\\ \\mathrm{kmol/h} \\\\ \\dot n_L\' = ' + kn(c.Lp, 2) + ' \\qquad \\dot n_V\' = ' + kn(c.Vp, 2) + '\\ \\mathrm{kmol/h}', libro: L33('eq-dc-flujos', 'Libro, ecuación 33.7') });
  }
  function pasoQ(c, s) {
    var a = c.a, b = L33('exm-dc-alimento', 'Libro, ejemplo 33.2');
    if (s.al === 'frio') return pasoSim('La condición de la alimentación', 'El licor entra por debajo de su burbuja. Para llegar a ella condensa vapor de la columna, y por eso q pasa de 1.', { ec: 'q = 1 + \\frac{c_p\\,(T_{\\text{bur}} - T_F)}{\\Delta H_v}', num: 'q = 1 + \\frac{' + kn(1000 * a.cp, 2) + '\\times(' + kn(a.Tb, 2) + ' - ' + kn(a.T0, 0) + ')}{' + kn(1000 * a.lamF, 0) + '} = ' + kn(a.q, 4), libro: L33('eq-dc-q-frio', 'Libro, ecuación 33.6') });
    if (s.al === 'sat') return pasoSim('La condición de la alimentación', 'El licor se calienta antes de la columna hasta su burbuja y entra todo como líquido saturado.', { num: 'q = 1 \\qquad \\dot Q = \\frac{' + kn(c.F, 0) + '\\times ' + kn(1000 * a.cp, 2) + '\\times(' + kn(a.Tb, 2) + ' - ' + kn(a.T0, 0) + ')}{3600} = ' + kn(a.Q, 1) + '\\ \\mathrm{kW}', libro: b });
    return pasoSim('La condición de la alimentación', s.al === 'vap' ? 'Todo entra como vapor saturado, a la temperatura de rocío. El calor lo pone el precalentador.' : 'Un preflash evapora una parte del licor, y las dos fases entran juntas a la columna.', { ec: 'q = 1 - \\Psi', num: 'q = ' + kn(a.q, 2) + ' \\qquad T = ' + kn(a.T, 1) + '\\ ^\\circ\\mathrm{C} \\qquad x = ' + kn(a.x, 4) + ' \\qquad y = ' + kn(a.y, 4) + ' \\\\ \\dot Q = ' + kn(a.Q, 1) + '\\ \\mathrm{kW}', libro: L33('eq-dc-psi', 'Libro, ecuación 33.5') });
  }
  function pasoMinimo(c) {
    var t = c.donde === 'tangente';
    return pasoSim('El reflujo mínimo', 'El simulador baja la recta de rectificación hasta que alguna de las dos rectas toca la curva. ' + (t ? 'Aquí la toca de lado, donde la curva se dobla hacia la diagonal, antes de llegar a la alimentación.' : 'Aquí la toca donde entra la alimentación, en el corte de la recta q con la curva.'), { ec: '\\frac{R_{D,\\text{mín}}}{R_{D,\\text{mín}} + 1} = \\frac{x_D - y_p}{x_D - x_p}',
      num: '\\frac{' + kn(c.xD, 4) + ' - ' + kn(c.piz.y, 4) + '}{' + kn(c.xD, 4) + ' - ' + kn(c.piz.x, 4) + '} = ' + kn(c.Rmin / (c.Rmin + 1), 4) + ' \\;\\Rightarrow\\; R_{D,\\text{mín}} = ' + kn(c.Rmin, 4), res: t ? 'En el corte con la recta q la misma cuenta daría ' + num(c.int.R, 4) + '.' : '', libro: L33('eq-dc-rmin', 'Libro, ecuación 33.9') });
  }
  function filasK(e, de, n) { var f = [], i; for (i = de; i < Math.min(de + n, e.xs.length); i++) f.push('y_{' + (i + 1) + '} = ' + kn(e.ys[i], 4) + ' \\;\\Rightarrow\\; x_{' + (i + 1) + '} = ' + kn(e.xs[i], 4)); return f.join(' \\\\ '); }
  function pasoEscalones(c) {
    var e = c.esc, n = e.Nent; if (!n) return pasoSim('Los escalones', porQue(c, { p: 'bog' }).replace(/<\/?b>/g, ''), { libro: L33('sec-dc-escalones', 'Libro, sección 33.5') });
    return pasoSim('Los escalones', 'Se empieza en x<sub>D</sub>, sobre la diagonal. Cada etapa va de la recta a la curva y baja otra vez a la recta. Desde la etapa ' + e.alim + ' se usa la recta de agotamiento.', { num: filasK(e, 0, 3) + (n > 5 ? ' \\\\ \\vdots \\\\ ' + filasK(e, n - 2, 2) : ''), libro: L33('sec-dc-escalones', 'Libro, sección 33.5') });
  }
  function pasoFraccion(c) {
    var e = c.esc, n = e.Nent; if (!n) return null; var a = n > 1 ? e.xs[n - 2] : c.xD, xB = c.xBe != null ? c.xBe : c.xB, d = xB < 1e-3 ? 6 : 4;
    return pasoSim('La fracción de la última etapa', 'El último escalón pasa de largo de x<sub>B</sub>. Se cuenta la parte que hace falta.', { ec: 'N = (n - 1) + \\frac{x_{n-1} - x_B}{x_{n-1} - x_n}', num: 'N = ' + (n - 1) + ' + \\frac{' + kn(a, d) + ' - ' + kn(xB, d) + '}{' + kn(a, d) + ' - ' + kn(e.xs[n - 1], d) + '} = ' + kn(e.N, 2), libro: L33('eq-dc-fraccion', 'Libro, ecuación 33.10') });
  }
  function pasoCalores(c) {
    var K = c.K; return pasoSim('El calor del condensador y del rehervidor', 'El condensador vuelve líquido todo el vapor de la cima; el rehervidor hace el de abajo. Cada calor latente es el de la mezcla a su composición y su temperatura.', { ec: '\\dot Q_C = \\dot n_V\\,\\Delta H_{v,D} \\qquad \\dot Q_R = \\dot n_V\'\\,\\Delta H_{v,B}',
      num: '\\dot Q_C = \\frac{' + kn(c.V, 2) + '\\times ' + kn(1000 * K.lamD, 0) + '}{3600} = ' + kn(K.Qc, 1) + '\\ \\mathrm{kW} \\\\ \\dot Q_R = \\frac{' + kn(c.Vp, 2) + '\\times ' + kn(1000 * K.lamB, 0) + '}{3600} = ' + kn(K.Qr, 1) + '\\ \\mathrm{kW}', libro: L33('eq-dc-calores', 'Libro, ecuación 33.13') });
  }
  function solo(L) { return L.filter(Boolean); }
  var LIB = { col: L33('sec-dc-columna', 'Sección 33.1, La columna continua'), rec: L33('sec-dc-rectas', 'Sección 33.2, Balances y rectas de operación'), ali: L33('sec-dc-alimento', 'Sección 33.3, La condición de la alimentación'), min: L33('sec-dc-minimo', 'Sección 33.4, El reflujo mínimo'), esc: L33('sec-dc-escalones', 'Sección 33.5, Los escalones'), ene: L33('sec-dc-energia', 'Sección 33.6, El reflujo de diseño y la energía'), efi: L33('sec-dc-eficiencia', 'Sección 33.7, Platos reales y altura') };

  /* ================= 1. La columna ================= */
  var BALANCE = grafica({
    titulo: 'A dónde va cada componente', vista: [420, 446],
    alt: 'Barras con el etanol y el agua de la alimentación, del destilado y de los fondos, en kmol por hora.',
    dib: function (r) {
      var c = r.et, Q = [['alimentación', c.F, c.zF, c.kg.F], ['destilado', c.D, c.xD, c.kg.D], ['fondos', c.B, c.xB, c.kg.B]], m = 1.02 * c.F, h = TX(12, 16, 'flujo, kmol/h', 'f-t') + leyenda(12, 40, [[RE, 'etanol', null, 90], [AG, 'agua', null]]);
      Q.forEach(function (q, i) {
        var y = 66 + 124 * i, w = Math.max(0, q[1]) / m * 396, e = w * q[2]; h += TX(12, y + 8, may(q[0]), 'f-v') + TX(408, y + 8, kmh(q[1]), 'f-v', 'end');
        h += RC(12, y + 20, e, 34, { fill: RE }) + RC(12 + e, y + 20, w - e, 34, { fill: AG }) + RC(12, y + 20, 396, 34, { fill: 'none', stroke: C.rej, 'stroke-width': 1 });
        h += TX(12, y + 76, 'etanol ' + num(q[1] * q[2], 1) + ' · agua ' + num(q[1] * (1 - q[2]), 1), 'f-ts') + TX(408, y + 76, kgh(q[3]) + ', ' + num(100 * M.masa(q[2]), 1) + NB + '% en masa', 'f-ts', 'end');
      });
      return h;
    }
  });
  var PERFIL = perfil({ de: et, titulo: 'Etapa por etapa', alt: 'La composición del líquido y del vapor de cada etapa, desde la cima hasta el rehervidor, y su temperatura de burbuja. Una línea marca la etapa de la alimentación.' });
  var PERFIL_K = perfil({ de: et, k: true, titulo: 'La columna, etapa por etapa', alt: 'La composición y la temperatura de cada etapa, con la etapa del recorrido marcada en amarillo.' });
  var COLUMNA = {
    id: 'columna', titulo: 'La columna', corto: 'Columna',
    pregunta: '¿Cuánto destilado y cuántos fondos salen, y qué parte del etanol se recupera?',
    controles: ['zF', 'xD', 'xB', 'F'], mas: ['p', 'al', 'TF', 'psi', 'f'], datos: ['F', 'zF', 'xD', 'xB', 'p'],
    info: function (r) { return (r.et.ok ? 'Entra el licor que deja la precipitación de la pectina, etanol con agua. Con ' + RD + ' = ' + R2(r.et.R) + ' la separación pide ' + N1(r.et.esc.N) + ' etapas de equilibrio, con el rehervidor.' : ayuda(r.et)); },
    kpis: function (r) {
      var c = r.et, m = !(c.zF > c.xB) || c.D < 0; if (m) return [nada('Destilado'), nada('Fondos'), nada('Etanol recuperado')];
      return [{ etiqueta: 'Destilado', valor: num(c.D, 1), unidad: 'kmol/h', nota: kgh(c.kg.D) + ', ' + num(100 * c.wD, 0) + NB + '% en masa', alerta: c.por === 'azeotropo' },
        { etiqueta: 'Fondos', valor: num(c.B, 1), unidad: 'kmol/h', nota: kgh(c.kg.B) + ', casi todo agua' },
        { etiqueta: 'Etanol recuperado', valor: num(100 * c.rec, 1), unidad: '%', nota: num(c.B * c.xB, 1) + ' kmol/h se van en los fondos' }];
    },
    veredicto: function (r) {
      var c = r.et; if (!c.ok) return malo(c, r.s);
      return { alerta: false, html: 'Por el destilado sale <b>' + pct(c.rec, 1) + '</b> del etanol. La cima queda a ' + gC(c.K.TD) + ' y el fondo a ' + gC(c.K.TB) + ', a ' + (r.s.p === 'mar' ? '101,3' : '73,7') + ' kPa.' };
    },
    prediccion: {
      base: { F: 100, zF: 0.2, xD: 0.8, xB: 0.02, p: 'bog', da: 0, f: 1.3 }, llevar: { zF: 0.2, xD: 0.8, xB: 0.06 },
      pregunta: function (rb) { return 'Con los fondos en ' + fr(rb.et.xB) + ' se recupera ' + pct(rb.et.rec, 0) + ' del etanol. Si se dejan en 0,06, ¿cuánto se recupera?'; },
      opciones: ['Más del 88 %', 'Entre el 80 y el 88 %', 'Menos del 80 %'], instruccion: 'Lleve ' + XB + ' a 0,06 sin mover lo demás.',
      cumple: function (st) { return comoEn(st, { zF: 0.2, xD: 0.8, xB: 0.06 }); }, correcta: function (rn) { var q = 100 * rn.et.rec; return q > 88 ? 0 : q >= 80 ? 1 : 2; },
      explica: function (rn, rb) { return 'Se recupera ' + pct(rn.et.rec, 1) + '. Los fondos son casi cuatro quintas partes de la alimentación, y cada centésima de ' + XB + ' se lleva cerca de ' + num(100 * (rb.et.rec - rn.et.rec) / 4, 0) + ' puntos del etanol.'; }
    },
    figuras: [PERFIL, BALANCE],
    calculo: function (r) {
      var c = r.et; if (!(c.zF > c.xB)) return { intro: 'Con estos datos no hay balance que cerrar: la alimentación tiene menos etanol que los fondos.', pasos: [], libro: [LIB.col] };
      return { intro: 'Una columna continua recibe la alimentación en uno de sus platos y entrega un producto por cada extremo. Sus flujos salen de dos balances, antes de contar una sola etapa.', pasos: solo([pasoBalance(c),
        pasoSim('La recuperación', 'La parte del etanol que sale por arriba.', { num: '\\frac{\\dot n_D\\,x_D}{\\dot n_F\\,z_F} = \\frac{' + kn(c.D, 2) + '\\times ' + kn(c.xD, 2) + '}{' + kn(c.F, 0) + '\\times ' + kn(c.zF, 2) + '} = ' + kn(c.rec, 4), libro: L33('exm-dc-balance', 'Libro, ejemplo 33.1') }),
        pasoSim('Los flujos en masa', 'Cada corriente tiene su masa molar, según su composición. El destilado pesa casi el doble por mol que los fondos.', { num: '\\dot m_D = ' + kn(c.D, 2) + '\\times ' + kn(M.peso(c.xD), 2) + ' = ' + kn(c.kg.D, 0) + '\\ \\mathrm{kg/h} \\\\ \\dot m_B = ' + kn(c.B, 2) + '\\times ' + kn(M.peso(c.xB), 2) + ' = ' + kn(c.kg.B, 0) + '\\ \\mathrm{kg/h}', libro: L33('exm-dc-balance', 'Libro, ejemplo 33.1') }),
        c.Rmin > 0 ? pasoFlujos(c) : null, c.K ? pasoSim('Las temperaturas de los extremos', 'La cima hierve cerca del azeótropo y el fondo cerca del agua. Las dos salen del equilibrio, con el modelo de Wilson.', { num: 'T(x_D) = ' + kn(c.K.TD, 2) + '\\ ^\\circ\\mathrm{C} \\qquad T(x_B) = ' + kn(c.K.TB, 2) + '\\ ^\\circ\\mathrm{C}', libro: L33('tbl-dc-curva', 'Libro, tabla 33.7') }) : null]),
        libro: [LIB.col, L33('fig-dc-columna', 'Figura 33.1, la columna'), LIB.rec] };
    }
  };

  /* ================= 2. La alimentación ================= */
  var estados = function (r) { if (r.et._e) return r.et._e; var s = r.s; return (r.et._e = ['frio', 'sat', 'mez', 'vap'].map(function (k) { return k === s.al ? r.et : M.calcular(Object.assign({}, s, { al: k, da: 0 })).et; })); };
  var YX_ALI = diagrama({ titulo: 'La recta q', de: et, alt: 'Diagrama y-x del etanol con el agua, con la curva de equilibrio, la diagonal, las dos rectas de operación y la recta q, que sale de la composición de la alimentación. Su pendiente cambia con la condición de la alimentación, y las rectas de operación se cortan sobre ella.',
    texto: function (r, c) { return c.a ? [['q = ' + num(c.q, 2), null, 'f-v'], [Math.abs(c.q - 1) < 1e-9 ? 'recta q vertical' : 'pendiente ' + num(c.q / (c.q - 1), 2), GR]] : []; } });
  var FLUJOS = grafica({
    etiqueta: 'Flujos', vista: [420, 446], alt: 'Barras con el líquido y el vapor de la sección de rectificación y de la sección de agotamiento, en kmol por hora.',
    dib: function (r) {
      var c = r.et, h = TX(12, 16, 'flujo de cada sección, kmol/h', 'f-t'); if (!(c.Rmin > 0)) return h + TX(210, 220, 'sin columna con estos datos', 'f-t', 'middle');
      var m = Math.max(c.L, c.V, c.Lp, c.Vp, 1), G = [['Líquido que baja', c.L, c.Lp, 'la alimentación aporta ' + num(c.q * c.F, 1)], ['Vapor que sube', c.V, c.Vp, Math.abs(c.q - 1) < 1e-9 ? 'la alimentación no aporta vapor' : c.q > 1 ? 'el licor frío condensa ' + num((c.q - 1) * c.F, 1) : 'la alimentación aporta ' + num((1 - c.q) * c.F, 1)]];
      G.forEach(function (g, i) {
        var y = 50 + 200 * i; h += TX(12, y, g[0], 'f-v') + TX(408, y, g[3], 'f-ts', 'end');
        [[g[1], RE, 'rectificación'], [g[2], AG, 'agotamiento']].forEach(function (b, j) { var Y = y + 16 + 72 * j, w = Math.max(0, b[0]) / m * 330; h += TX(12, Y + 12, b[2], 'f-ts') + RC(12, Y + 20, w, 28, { fill: b[1] }) + TX(12 + w + 8, Y + 40, num(b[0], 1), 'f-v'); });
      });
      return h;
    }
  });
  var CALOR = grafica({
    etiqueta: 'Calor', vista: [420, 446], alt: 'Barras con el calor del rehervidor y el del precalentador para cuatro condiciones de la alimentación: licor frío, en su burbuja, mezcla del preflash y vapor saturado.',
    dib: function (r) {
      var E = estados(r), s = r.s, h = TX(12, 16, 'calor, kW', 'f-t') + leyenda(12, 38, [[CU, 'rehervidor', null, 104], [GR, 'precalentador', null]]); if (!E.every(function (c) { return c.K; })) return h + TX(210, 220, 'sin columna con estos datos', 'f-t', 'middle');
      var m = Math.max.apply(null, E.map(function (c) { return c.K.total; })), a = ejes({ x0: 52, x1: 408, y0: 52, y1: 388, xa: 0, xb: 4, xt: [], ya: 0, yb: arriba(m * 1.06), ny: 5 }), NMB = ['frío', 'burbuja', 'Ψ ' + num(s.psi, 2), 'vapor']; h += a.svg;
      E.forEach(function (c, i) {
        var x = a.X(i + 0.2), w = a.X(i + 0.8) - x, y1 = a.Y(c.K.Qr), y2 = a.Y(c.K.total), yo = ['frio', 'sat', 'mez', 'vap'][i] === s.al;
        h += RC(x, y1, w, 388 - y1, { fill: CU }) + RC(x, y2, w, y1 - y2, { fill: GR }) + (yo ? RC(x - 3, y2 - 3, w + 6, 388 - y2 + 6, { fill: 'none', stroke: C.amarillo, 'stroke-width': 2.4 }) : '') + TX(x + w / 2, y2 - 9, num(c.K.total, 0), yo ? 'f-v' : 'f-ts', 'middle') + TX(x + w / 2, 408, NMB[i], yo ? 'f-v' : 'f-ts', 'middle');
      });
      return h + TX(408, 436, 'cada una a ' + num(s.f, 2) + ' veces su mínimo', 'f-ts', 'end');
    }
  });
  var ALIMENTACION = {
    id: 'alimentacion', titulo: 'La alimentación', corto: 'Alimentación',
    pregunta: '¿Conviene que el licor entre frío, en su burbuja o ya en parte como vapor?',
    controles: ['al', 'psi', 'TF', 'zF'], mas: ['f', 'xD', 'xB', 'p', 'F'], datos: ['al', 'TF', 'psi', 'zF', 'F', 'f', 'xD', 'xB', 'p'],
    info: function (r) { var a = r.et.a; return 'Entra a ' + gC(a.T) + '. ' + (r.s.al === 'frio' ? 'Su burbuja está a ' + gC(a.Tb) + '.' : 'El precalentador le da ' + kW(a.Q) + ' desde los ' + gC(a.T0, 0) + '.'); },
    kpis: function (r) {
      var c = r.et; if (!(c.Rmin > 0)) return [nada('Condición, ' + nt('q')), nada('Vapor en el agotamiento'), nada('Calor total')];
      return [{ etiqueta: 'Condición, ' + nt('q'), valor: num(c.q, 2), unidad: '', nota: 'moles de líquido por mol que entra' }, { etiqueta: 'Vapor en el agotamiento', valor: num(c.Vp, 1), unidad: 'kmol/h', nota: 'arriba suben ' + num(c.V, 1), alerta: !(c.Vp > 0) },
        c.ok ? { etiqueta: 'Calor total', valor: num(c.K.total, 0), unidad: 'kW', nota: num(c.K.Qr, 0) + ' en el rehervidor' } : nada('Calor total')];
    },
    veredicto: function (r) {
      var c = r.et, E = estados(r); if (!c.ok) return malo(c, r.s); var b = E[1].K, d = c.K.total / b.total - 1;
      if (r.s.al === 'sat') return { alerta: false, html: 'La alimentación entra como líquido y todo el vapor lo hace el rehervidor, con <b>' + kW(c.K.Qr) + '</b>. El precalentador pone ' + kW(c.K.pre) + ' más.' };
      return { alerta: false, html: 'El rehervidor da <b>' + kW(c.K.Qr) + '</b>, contra ' + num(b.Qr, 0) + ' con el licor en su burbuja. Con el precalentador, el total ' + (Math.abs(d) < 0.005 ? 'queda casi igual.' : (d > 0 ? 'sube ' : 'baja ') + pct(Math.abs(d), Math.abs(d) < 0.095 ? 1 : 0) + '.') };
    },
    prediccion: {
      base: { al: 'sat', TF: 35, zF: 0.2, xD: 0.8, xB: 0.02, f: 1.3, p: 'bog', F: 100, da: 0, psi: 0.2 }, llevar: { al: 'mez', psi: 0.2, TF: 35, zF: 0.2, xD: 0.8, xB: 0.02, f: 1.3 },
      pregunta: function (rb) { return 'Con el licor en su burbuja se gastan ' + kW(rb.et.K.total) + ' entre el precalentador y el rehervidor. Si un preflash evapora la quinta parte del licor, ¿qué le pasa a ese total?'; },
      opciones: ['Baja más de 10 %', 'Cambia menos de 10 %', 'Sube más de 10 %'], instruccion: 'Escoja «Mezcla», con Ψ en 0,20.',
      cumple: function (st) { return comoEn(st, { al: 'mez', psi: 0.2, TF: 35, zF: 0.2, xD: 0.8, xB: 0.02, f: 1.3 }); }, correcta: function (rn, rb) { var d = rn.et.K.total / rb.et.K.total - 1; return d < -0.1 ? 0 : d <= 0.1 ? 1 : 2; },
      explica: function (rn, rb) { var a = rn.et.K, b = rb.et.K; return 'Pasa a ' + kW(a.total) + ', ' + pct(a.total / b.total - 1, 1) + ' más. El rehervidor baja de ' + num(b.Qr, 0) + ' a ' + kW(a.Qr) + ', pero ese calor lo pone ahora el preflash, y el reflujo mínimo sube de ' + R2(rb.et.Rmin) + ' a ' + R2(rn.et.Rmin) + '.'; }
    },
    figuras: [YX_ALI, { titulo: 'Según cómo llega', alt: 'El calor del precalentador y del rehervidor, y los flujos de líquido y de vapor de cada sección.', vistas: [CALOR, FLUJOS] }],
    calculo: function (r) {
      var c = r.et, s = r.s; return { intro: 'La alimentación entra como líquido, como vapor o como una mezcla. Su condición q es la parte que baja como líquido, y con ella cambian los flujos del agotamiento.', pasos: solo([pasoQ(c, s),
        pasoSim('La recta q', 'Las dos rectas de operación se cortan sobre una recta que sale de la diagonal en z<sub>F</sub>.', { ec: 'y = \\frac{q}{q-1}\\,x - \\frac{z_F}{q-1}', num: Math.abs(c.q - 1) < 1e-9 ? 'q = 1 \\;\\Rightarrow\\; x = z_F = ' + kn(c.zF, 2) : 'y = ' + kn(c.q / (c.q - 1), 2) + '\\,x ' + (c.q < 1 ? '+' : '-') + ' ' + kn(Math.abs(c.zF / (c.q - 1)), 3), libro: L33('eq-dc-recta-q', 'Libro, ecuación 33.8') }),
        c.Rmin > 0 ? pasoMinimo(c) : null, c.Rmin > 0 ? pasoFlujos(c) : null, c.K ? pasoCalores(c) : null, c.K ? pasoSim('El total', 'El calor que recibe la alimentación antes de entrar también se paga.', { num: '\\dot Q = ' + kn(c.K.Qr, 1) + ' + ' + kn(c.K.pre, 1) + ' = ' + kn(c.K.total, 1) + '\\ \\mathrm{kW}', libro: L33('exm-dc-energia', 'Libro, ejemplo 33.5') }) : null]),
        libro: [LIB.ali, L33('fig-dc-recta-q', 'Figura 33.4, la recta q'), LIB.ene] };
    }
  };

  /* ================= 3. El reflujo mínimo ================= */
  var YX_MIN = diagrama({ titulo: 'Las rectas y la curva', de: et, alt: 'Diagrama y-x del etanol con el agua. La recta de rectificación gira alrededor del destilado cuando cambia el reflujo; una recta gris a trazos es la del reflujo mínimo, la que toca la curva de equilibrio, y un aro marca el punto donde la toca.',
    antes: function (r, c, a) {
      if (!(c.Rmin > 0)) return ''; var R = M.rectas(c, c.Rmin), x = isFinite(R.xc) ? R.xc : c.zF, y = (R.a[0] * x + R.a[2]) / R.a[1]; return tramo(a, c.xD, c.xD, x, y, C.sec, '7 5', 1.8) + tramo(a, x, y, c.xB, c.xB, C.sec, '7 5', 1.8); },
    texto: function (r, c) { return c.Rmin > 0 ? [[sb('R', 'D') + ' = ' + R2(c.R), null, 'f-v'], ['mínimo, ' + R2(c.Rmin) + ' (a trazos)', C.sec]] : []; } });
  var yMin = YX_MIN.poner; YX_MIN.poner = function (r, m, X) { yMin.call(this, r, m, X); var c = r.et, a = this.ax; if (!(c.Rmin > 0)) return; var P = c.piz, h = aro(a.X(P.x), a.Y(P.y), C.amarillo, 6), t = c.donde === 'tangente'; h += TX(a.X(P.x) - 10, a.Y(P.y) - 14, t ? 'tangencia' : 'pellizco', 'f-v f-halo', 'end'); if (c.R < c.Rmin * 0.9995) { var L = [], i, x; for (i = 0; i <= 200; i++) { x = c.xB + (c.xD - c.xB) * i / 200; L.push(M.enRecta(c.r, x) > c.tab.y(x) + 1e-5 ? [a.X(x), a.Y(M.enRecta(c.r, x))] : null); } h += trazoCorte(L, { stroke: C.alerta, 'stroke-width': 4 }); } this.g0.innerHTML += h; };
  function trazoCorte(P, a) { var h = '', t = []; P.concat([null]).forEach(function (q) { if (q) t.push(q); else { if (t.length > 1) h += PA(poly(t), a); t = []; } }); return h; }
  var HOLGURA = grafica({
    titulo: 'La distancia entre la recta y la curva', vista: [420, 446], alt: 'La diferencia entre el vapor en equilibrio y el de la recta de operación a lo largo de la columna. Donde se acerca a cero, las etapas se aprietan; donde es negativa, la separación no se puede hacer.',
    dib: function (r) {
      var c = r.et, h = TX(12, 16, 'y de equilibrio menos y de la recta', 'f-t'); this.ax = null; if (!(c.Rmin > 0)) return h + TX(210, 220, 'sin columna con estos datos', 'f-t', 'middle');
      var S = [], Q = [], i, n = 240, m = 0, mn = 0, r0 = M.rectas(c, c.Rmin), x, g, y; for (i = 0; i <= n; i++) { x = c.xB + (c.xD - c.xB) * i / n; y = c.tab.y(x); g = y - M.enRecta(c.r, x); S.push([x, g]); Q.push([x, y - M.enRecta(r0, x)]); m = Math.max(m, g); mn = Math.min(mn, g); }
      mn = Math.max(mn, -0.4); var a = this.ax = ejes({ x0: 52, x1: 404, y0: 48, y1: 402, xa: 0, xb: arriba(c.xD, 4), ya: mn < -0.004 ? -arriba(-mn, 4) : 0, yb: arriba(m * 1.05, 5), nx: 4, ny: 5, xl: 'etanol en el líquido, x' }), z = a.Y(0), xc = entre(c.r.xc, c.xB, c.xD);
      h += LEY2(38) + a.svg; var ab = S.filter(function (q) { return q[0] <= xc; }), ar = S.filter(function (q) { return q[0] >= xc; }), f = function (L, col1) { if (L.length < 2) return ''; var P = L.map(function (q) { return [a.X(q[0]), a.Y(q[1])]; }); return PA(poly(P.concat([[P[P.length - 1][0], z], [P[0][0], z]])) + 'Z', { fill: col1, opacity: 0.16 }) + PA(poly(P), { stroke: col1, 'stroke-width': 2.6 }); };
      var g0 = f(ab, AG) + f(ar, RE) + PA(poly(Q.map(function (q) { return [a.X(q[0]), a.Y(q[1])]; })), { stroke: C.sec, 'stroke-width': 1.8, 'stroke-dasharray': '7 5' });
      if (mn < -0.004) g0 += trazoCorte(S.map(function (q) { return q[1] < 0 ? [a.X(q[0]), a.Y(q[1])] : null; }), { stroke: C.alerta, 'stroke-width': 4 });
      h += recorte(a, g0) + LN(52, z, 404, z, { stroke: C.tinta, 'stroke-width': 1.4 }) + aro(a.X(c.piz.x), z, C.amarillo, 6); this.c = c; return h;
    },
    leer: function (r, x) { if (!this.ax) return ''; var c = this.c, u = this.ax.inv(x); return u < c.xB || u > c.xD ? '' : lectura(this.ax, x, 'x = ' + num(u, 3), [[C.sec, 'y de equilibrio: ' + num(c.tab.y(u), 3)], [u > c.r.xc ? RE : AG, 'y de la recta: ' + num(M.enRecta(c.r, u), 3)]]); }
  });
  function LEY2(y) { return leyenda(12, y, [[RE, 'rectificación', null, 116], [AG, 'agotamiento', null, 114], [C.sec, 'con el mínimo', '6 4']]); }
  var MINIMO = {
    id: 'minimo', titulo: 'El reflujo mínimo', corto: 'Reflujo mínimo',
    pregunta: '¿Con qué reflujo deja de alcanzar cualquier número de etapas, y en qué parte de la columna se atasca?',
    controles: ['f', 'xD', 'zF'], mas: ['al', 'psi', 'TF', 'xB', 'p'], datos: ['f', 'xD', 'zF', 'xB', 'al', 'psi', 'TF', 'p'],
    info: function (r) { var c = r.et; return !(c.Rmin > 0) ? ayuda(c) : c.donde === 'tangente' ? 'La curva del etanol con el agua se dobla hacia la diagonal cerca del azeótropo. La recta la toca de lado, en x = ' + num(c.piz.x, 2) + ', lejos de la alimentación.' : 'La recta llega a la curva donde entra la alimentación, en x = ' + num(c.piz.x, 2) + '. Con un destilado más puro el toque se iría hacia arriba.'; },
    kpis: function (r) {
      var c = r.et; if (!(c.Rmin > 0)) return [nada('Reflujo mínimo'), nada('Reflujo, ' + RD), nada('Etapas')];
      return [{ etiqueta: 'Reflujo mínimo, ' + nt(RM), valor: num(c.Rmin, 3), unidad: '', nota: c.donde === 'tangente' ? 'tangente en x = ' + num(c.piz.x, 2) : 'en la alimentación' }, { etiqueta: 'Reflujo, ' + RD, valor: R2(c.R), unidad: '', nota: num(c.f, 2) + ' veces el mínimo', alerta: c.R <= c.Rmin },
        c.ok ? { etiqueta: 'Etapas', valor: num(c.esc.N, 1), unidad: '', nota: 'con el rehervidor' } : { etiqueta: 'Etapas', valor: 'infinitas', unidad: '', nota: 'no se llega a los fondos', alerta: true }];
    },
    veredicto: function (r) {
      var c = r.et; if (!c.ok) return malo(c, r.s);
      if (c.donde === 'tangente') return { alerta: false, html: 'El mínimo es <b>' + num(c.Rmin, 3) + '</b>. El corte de la recta q con la curva daría ' + num(c.int.R, 3) + ', y con ese reflujo la columna no trabaja.' };
      return { alerta: false, html: 'El mínimo es <b>' + num(c.Rmin, 3) + '</b> y lo fija la alimentación: ahí la recta q corta la curva de equilibrio.' };
    },
    prediccion: {
      base: { f: 1.3, xD: 0.8, zF: 0.2, xB: 0.02, al: 'sat', p: 'bog', da: 0 }, llevar: { xD: 0.84, zF: 0.2, xB: 0.02, al: 'sat', p: 'bog' },
      pregunta: function (rb) { return 'Para un destilado de 0,80 el reflujo mínimo es ' + R2(rb.et.Rmin) + '. Si se pide 0,84, más cerca del azeótropo de 0,875, ¿cuánto sube?'; },
      opciones: ['Menos de 20 %', 'Entre 20 y 50 %', 'Más de 50 %'], instruccion: 'Lleve ' + XD + ' a 0,84.',
      cumple: function (st) { return comoEn(st, { xD: 0.84, zF: 0.2, xB: 0.02, al: 'sat', p: 'bog' }); }, correcta: function (rn, rb) { var d = rn.et.Rmin / rb.et.Rmin - 1; return d < 0.2 ? 0 : d <= 0.5 ? 1 : 2; },
      explica: function (rn, rb) { return 'Llega a ' + R2(rn.et.Rmin) + ', ' + pct(rn.et.Rmin / rb.et.Rmin - 1) + ' más. Cerca del azeótropo la curva casi se junta con la diagonal, y la recta tiene que ser más empinada para no tocarla. El punto de tangencia pasó de x = ' + num(rb.et.piz.x, 2) + ' a ' + num(rn.et.piz.x, 2) + '.'; }
    },
    figuras: [YX_MIN, HOLGURA],
    calculo: function (r) {
      var c = r.et, s = r.s; if (!(c.Rmin > 0)) return { intro: porQue(c, s).replace(/<\/?b>/g, ''), pasos: [], libro: [LIB.min] };
      return { intro: 'Al bajar el reflujo, la recta de rectificación gira sobre el punto del destilado y se acerca a la curva. El reflujo mínimo es el de la recta que apenas la toca.', pasos: solo([
        pasoSim('El corte de la recta q con la curva', 'Es el primer lugar donde se busca el pellizco. ' + (Math.abs(c.q - 1) < 1e-9 ? 'Con el licor en su burbuja la recta q es vertical.' : 'La recta q sale de la diagonal en z<sub>F</sub>.'), { num: 'x = ' + kn(c.int.x, 4) + ' \\qquad y = ' + kn(c.int.y, 4) + ' \\\\ R_D = \\frac{' + kn(c.xD, 4) + ' - ' + kn(c.int.y, 4) + '}{' + kn(c.int.y, 4) + ' - ' + kn(c.int.x, 4) + '} = ' + kn(c.int.R, 4), res: c.donde === 'tangente' ? 'Con este reflujo la recta todavía pasa por encima de la curva más arriba, en la rectificación.' : 'La recta no toca la curva en ninguna otra parte.', libro: L33('exm-dc-minimo', 'Libro, ejemplo 33.3') }), pasoMinimo(c),
        pasoSim('El reflujo de la columna', 'La columna se diseña por encima del mínimo, con el factor que usted escoja.', { num: 'R_D = ' + kn(c.f, 2) + '\\times ' + kn(c.Rmin, 4) + ' = ' + kn(c.R, 4), libro: L33('sec-dc-energia', 'Libro, sección 33.6') }),
        pasoSim('Las rectas de operación', 'La de arriba sale del balance de la rectificación; la de abajo, del balance del agotamiento.', { ec: 'y = \\frac{R_D}{R_D + 1}\\,x + \\frac{x_D}{R_D + 1} \\\\ y = \\frac{\\dot n_L\'}{\\dot n_V\'}\\,x - \\frac{\\dot n_B\\,x_B}{\\dot n_V\'}', num: 'y = ' + kn(c.L / c.V, 4) + '\\,x + ' + kn(c.xD / (c.R + 1), 4) + (c.Vp > 0 ? ' \\\\ y = ' + kn(c.Lp / c.Vp, 4) + '\\,x - ' + kn(c.B * c.xB / c.Vp, 4) : ''), libro: L33('eq-dc-rectificacion', 'Libro, ecuación 33.2') })]),
        libro: [LIB.min, L33('fig-dc-minimo', 'Figura 33.5, el pellizco'), L33('exm-dc-minimo', 'Ejemplo 33.3, reflujo mínimo de la columna de la pectina')] };
    }
  };

  /* ================= 4. Las etapas ================= */
  var escalera = function (k) { return diagrama({ titulo: 'Los escalones', etiqueta: 'Escalones', de: et, pasos: true, k: k, alt: 'Diagrama y-x del etanol con el agua con los escalones entre las rectas de operación y la curva de equilibrio, desde el destilado hasta los fondos. El punto amarillo es la etapa del recorrido.',
    texto: function (r, c, k) { var e = c.esc; return !e ? [] : k && k < e.xs.length ? [['etapa ' + k, null, 'f-v'], ['x ' + num(e.xs[k - 1], 3) + ' · y ' + num(e.ys[k - 1], 3)]] : [[c.ok ? num(e.N, 1) + ' etapas' : 'no llega a los fondos', c.ok ? null : C.alerta, 'f-v'], e.alim ? ['alimentación en la ' + e.alim] : ['', null]]; } }); }, YX_ESC = escalera(true), YX_REF = escalera(false);
  function resto(c) { return c.op && c.op.Nent ? num(c.esc.N - c.op.N, 1) : ''; }
  var ESCALONES = {
    id: 'escalones', titulo: 'Las etapas', corto: 'Etapas',
    pregunta: '¿Cuántas etapas de equilibrio hacen falta, y en cuál entra la alimentación?',
    controles: ['da', 'f', 'xD'], mas: ['xB', 'zF', 'al', 'psi', 'TF', 'p'], datos: ['f', 'da', 'xD', 'xB', 'zF', 'al', 'psi', 'TF', 'p'],
    info: function (r) { var c = r.et; return !c.op || !c.op.Nent ? ayuda(c) : 'La alimentación rinde más en la etapa ' + c.op.alim + ', donde los escalones cruzan el corte de las dos rectas. Cuentan ' + num(c.op.N, 1) + ' etapas' + (r.s.da ? ', y ahora entra en la ' + c.kf + '.' : '.'); },
    kpis: function (r) {
      var c = r.et, e = c.esc; if (!e) return [nada('Etapas'), nada('Alimentación'), nada('Etapas mínimas')];
      return [c.ok ? { etiqueta: 'Etapas', valor: num(e.N, 1), unidad: '', nota: 'la última es el rehervidor' } : { etiqueta: 'Etapas', valor: 'infinitas', unidad: '', nota: 'los escalones se detienen', alerta: true },
        c.op.Nent ? { etiqueta: 'Alimentación', valor: 'etapa ' + (c.kf || c.op.alim), unidad: '', nota: r.s.da ? 'conviene la ' + c.op.alim : 'desde la cima', alerta: !c.ok } : nada('Alimentación'),
        { etiqueta: 'Etapas mínimas, ' + nt(NMIN), valor: num(c.Nmin, 1), unidad: '', nota: 'a reflujo total' }];
    },
    veredicto: function (r) {
      var c = r.et, e = c.esc; if (!c.ok) return malo(c, r.s);
      if (r.s.da) return { alerta: false, html: 'Con la alimentación en la etapa ' + c.kf + ' hacen falta <b>' + num(e.N, 1) + '</b>, ' + (e.N - c.op.N < 0.05 ? 'las mismas que en la ' + c.op.alim : resto(c) + ' más que en la ' + c.op.alim) + '.' };
      return { alerta: false, html: 'Hacen falta <b>' + num(e.N, 1) + '</b> etapas: ' + (e.Nent - 1) + ' en la columna y el rehervidor. ' + (e.Nent - e.alim > 0 ? 'Debajo de la alimentación ' + (e.Nent - e.alim === 1 ? 'solo está el rehervidor.' : 'quedan ' + (e.Nent - e.alim) + ', con el rehervidor.') : '') };
    },
    prediccion: {
      base: { da: 0, f: 1.3, xD: 0.8, xB: 0.02, zF: 0.2, al: 'sat', p: 'bog' }, llevar: { da: -1, f: 1.3, xD: 0.8, xB: 0.02, zF: 0.2, al: 'sat', p: 'bog' },
      pregunta: function (rb) { return 'La alimentación entra en la etapa ' + rb.et.op.alim + ' y hacen falta ' + num(rb.et.esc.N, 1) + '. Si entra una etapa antes, en la ' + (rb.et.op.alim - 1) + ', ¿cuántas hacen falta?'; },
      opciones: ['Las mismas', 'Una o dos más', 'No hay número que alcance'], instruccion: 'Suba la alimentación una etapa.',
      cumple: function (st) { return comoEn(st, { da: -1, f: 1.3, xD: 0.8, xB: 0.02, zF: 0.2, al: 'sat', p: 'bog' }); }, correcta: function (rn, rb) { return !rn.et.ok ? 2 : rn.et.esc.N - rb.et.esc.N < 0.5 ? 0 : 1; },
      explica: function (rn, rb) { return !rn.et.ok ? 'Ninguno alcanza. En la etapa ' + rn.et.kf + ' el líquido todavía es más rico que el del corte de las rectas, y ahí la recta de agotamiento va por encima de la curva: los escalones se devuelven. Entrar después cuesta menos: dos etapas más abajo hacen falta ' + num(M.calcular(Object.assign({}, rn.s, { da: 2 })).et.esc.N, 1) + '.' : 'Hacen falta ' + num(rn.et.esc.N, 1) + '.'; }
    },
    figuras: [YX_ESC, PERFIL_K],
    calculo: function (r) {
      var c = r.et, s = r.s; if (!c.esc) return { intro: porQue(c, s).replace(/<\/?b>/g, ''), pasos: [], libro: [LIB.esc] };
      var a1 = M.alfa(c.tab, c.xD), a2 = M.alfa(c.tab, c.xB), am = Math.sqrt(a1 * a2);
      return { intro: 'Cada etapa de equilibrio es un escalón entre la curva y la recta de operación. Se cuentan desde la cima, y el último es el rehervidor.', pasos: solo([pasoFlujos(c), pasoEscalones(c), pasoFraccion(c),
        c.op.Nent ? pasoSim('La etapa de la alimentación', 'Se cambia de recta en la primera etapa cuyo líquido queda por debajo del corte de las dos.', { num: 'x_{' + c.op.alim + '} = ' + kn(c.op.xs[c.op.alim - 1], 4) + ' < ' + kn(c.r.xc, 4), res: s.da ? 'Aquí se obliga a cambiar en la etapa ' + c.kf + (c.ok ? ', y la cuenta da ' + num(c.esc.N, 2) + ' en lugar de ' + num(c.op.N, 2) + '.' : ', y no se llega.') : '', libro: L33('exm-dc-escalones', 'Libro, ejemplo 33.4') }) : null,
        pasoSim('Las etapas mínimas', 'A reflujo total las dos rectas son la diagonal. Contadas sobre ella son ' + num(c.Nmin, 2) + '. La ecuación de Fenske, con la media geométrica de la volatilidad relativa de los extremos, se queda corta, porque en esta mezcla la volatilidad cambia mucho de una punta a la otra.', { ec: 'N_{\\text{mín}} = \\frac{\\ln\\left[\\dfrac{x_D}{1 - x_D}\\,\\dfrac{1 - x_B}{x_B}\\right]}{\\ln\\alpha}', num: '\\alpha = \\sqrt{' + kn(a1, 3) + '\\times ' + kn(a2, 2) + '} = ' + kn(am, 3) + ' \\;\\Rightarrow\\; ' + kn(M.fenske(c.xD, c.xB, am), 2), libro: L33('eq-dc-fenske', 'Libro, ecuación 33.11') })]),
        libro: [LIB.esc, L33('fig-dc-escalera', 'Figura 33.7, la escalera'), L33('exm-dc-escalones', 'Ejemplo 33.4, etapas de la columna de la pectina')] };
    }
  };

  /* ================= 5. El reflujo de diseño ================= */
  // dos recuadros, uno sobre otro, con el mismo eje de las abscisas
  var REFLUJO_G = grafica({
    titulo: 'Etapas y vapor contra el reflujo', ancha: true, vista: [420, 446], alt: 'Dos gráficas contra el reflujo, en veces el mínimo. Arriba, las etapas de equilibrio, que se disparan cerca del mínimo y bajan hacia las etapas mínimas. Abajo, el vapor de calefacción del rehervidor, que sube en línea recta.',
    dib: function (r) {
      var c = r.et, h = TX(12, 16, 'etapas de equilibrio', 'f-t'); this.ax = null; if (!(c.Rmin > 0)) return h + TX(210, 220, 'sin columna con estos datos', 'f-t', 'middle');
      var K = M.curvaReflujo(c).filter(function (q) { return isFinite(q.N) && q.Vp > 0; }), v = M.puntoReflujo(c, c.f), a = this.ax = ejes({ x0: 52, x1: 404, y0: 28, y1: 208, xa: 1, xb: 3, ya: 0, yb: 80, ny: 4, nx: 4, sinX: true }), mx = arriba(1.05 * Math.max(v.Vp > 0 ? v.ms : 0, K.length ? K[K.length - 1].ms : 1), 4), b = this.bx = ejes({ x0: 52, x1: 404, y0: 252, y1: 402, xa: 1, xb: 3, ya: 0, yb: mx, ny: 3, nx: 4, xl: 'reflujo, en veces el mínimo' });
      h += RC(a.X(1.05), 28, a.X(1.5) - a.X(1.05), 180, { fill: C.zona }) + RC(a.X(1.05), 252, a.X(1.5) - a.X(1.05), 150, { fill: C.zona }) + a.svg + b.svg + TX(12, 240, 'vapor de 200 kPa, kg/h', 'f-t');
      h += recorte(a, LN(52, a.Y(c.Nmin), 404, a.Y(c.Nmin), { stroke: C.sec, 'stroke-width': 1.6, 'stroke-dasharray': '7 5' }) + PA(poly(K.map(function (q) { return [a.X(q.f), a.Y(q.N)]; })), { stroke: CU, 'stroke-width': 2.8 }));
      h += TX(400, Math.min(a.Y(c.Nmin), a.Y(K[K.length - 1].N)) - 9, 'a trazos, a reflujo total: ' + num(c.Nmin, 1), 'f-ts', 'end') + TX(a.X(1.5) + 8, 44, 'entre 1,05 y 1,5: lo usual', 'f-ts');
      h += PA(poly(K.map(function (q) { return [b.X(q.f), b.Y(q.ms)]; })), { stroke: RE, 'stroke-width': 2.8 });
      if (v.f >= 1 && isFinite(v.N)) h += LN(a.X(v.f), Math.max(28, a.Y(v.N)), a.X(v.f), 402, { stroke: C.amarillo, 'stroke-width': 1.4, 'stroke-dasharray': '3 3' }) + punto(a.X(v.f), Math.max(30, a.Y(v.N))) + punto(b.X(v.f), b.Y(v.ms)) + TX(a.X(v.f) + (v.f > 2.6 ? -12 : 12), Math.max(62, a.Y(v.N) - 10), num(v.N, 1) + ' etapas', 'f-v f-halo', v.f > 2.6 ? 'end' : null) + TX(b.X(v.f) + (v.f > 2.6 ? -12 : 12), b.Y(v.ms) + 20, num(v.ms, 0) + ' kg/h', 'f-v f-halo', v.f > 2.6 ? 'end' : null);
      this.c = c; return h;
    },
    leer: function (r, x) { if (!this.ax) return ''; var f = this.ax.inv(x); if (f < 1.01) return ''; var q = M.puntoReflujo(this.c, f); return lectura(this.ax, x, num(f, 2) + ' veces, ' + sb('R', 'D') + ' ' + R2(q.R), [[CU, N1(q.N) + ' etapas'], [RE, num(q.ms, 0) + ' kg/h de vapor']]); }
  });
  var FT = [1.05, 1.15, 1.3, 1.5, 2, 3];
  var TABLA_R = {
    titulo: 'El reflujo de diseño, en una tabla', etiqueta: 'Tabla', tipo: 'html', altoCel: 400, alt: 'Tabla con las etapas, los platos reales, el calor del rehervidor y el vapor para varios reflujos.',
    montar: function (d) { d.classList.add('dc-html'); this.d = d; },
    poner: function (r) {
      var c = r.et; if (!(c.Rmin > 0)) { this.d.innerHTML = '<p class="dc-nota">Con estos datos no hay columna que calcular.</p>'; return; }
      var E = c.pl.E / 100, F = FT.slice(), yo = Math.round(c.f * 100) / 100; if (yo > 1 && !F.some(function (q) { return Math.abs(q - yo) < 0.005; })) F.push(yo); F.sort(function (a, b) { return a - b; });
      this.d.innerHTML = '<table class="dc-tabla"><thead><tr><th>Veces el mínimo</th><th>' + RD + '</th><th>Etapas</th><th>Platos reales</th><th>Calor, kW</th><th>Vapor, kg/h</th></tr></thead><tbody>' + F.map(function (f) { var q = M.puntoReflujo(c, f), a = Math.abs(f - yo) < 0.005; return '<tr' + (a ? ' class="yo"' : '') + '><td>' + num(f, 2) + '</td><td>' + num(q.R, 3) + '</td><td>' + N1(q.N) + '</td><td>' + (q.Nent ? num(Math.ceil((q.Nent - 1) / E - 1e-9), 0) : 'no hay') + '</td><td>' + num(q.Qr, 0) + '</td><td>' + num(q.ms, 0) + '</td></tr>'; }).join('') + '</tbody></table><p class="dc-nota">El renglón resaltado es el de la columna que está en pantalla. El calor es el del rehervidor. Los platos reales van con una eficiencia de ' + num(c.pl.E, 0) + NB + '%, y la alimentación, en la etapa que conviene.</p>';
    }
  };
  var REFLUJO = {
    id: 'reflujo', titulo: 'El reflujo de diseño', corto: 'Reflujo de diseño',
    pregunta: '¿Cuántas veces el mínimo conviene, si con más reflujo la columna es más baja y gasta más vapor?',
    controles: ['f', 'xD', 'al'], mas: ['zF', 'xB', 'psi', 'TF', 'p', 'F'], datos: ['f', 'F', 'xD', 'zF', 'xB', 'al', 'psi', 'TF', 'p'],
    info: function (r) { var c = r.et; return !c.ok ? ayuda(c) : 'El rehervidor trabaja con vapor de 200 kPa, a 120,2 °C, y el condensador, con agua de torre de 22 a 32 °C. ' + RD + ' = ' + R2(c.R) + '.'; },
    kpis: function (r) {
      var c = r.et; if (!c.ok) return [nada('Etapas'), nada('Rehervidor'), nada('Condensador')];
      return [{ etiqueta: 'Etapas', valor: num(c.esc.N, 1), unidad: '', nota: c.pl.n + ' platos reales' }, { etiqueta: 'Rehervidor', valor: num(c.K.Qr, 0), unidad: 'kW', nota: num(c.K.ms, 0) + ' kg/h de vapor' }, { etiqueta: 'Condensador', valor: num(c.K.Qc, 0), unidad: 'kW', nota: num(c.K.agua / 1000, 1) + ' t/h de agua' }];
    },
    veredicto: function (r) {
      var c = r.et; if (!c.ok) return malo(c, r.s); var a = M.puntoReflujo(c, 1.3), x = Math.abs(c.f - 1.3) < 0.005;
      if (x) return { alerta: false, html: 'Con 1,3 veces el mínimo se gastan <b>' + un(c.K.ms / c.kg.D, 2, 'kg') + '</b> de vapor por kilogramo de destilado.' };
      var dn = c.esc.N / a.N - 1, dm = c.K.ms / a.ms - 1; return { alerta: false, html: 'Frente a 1,3 veces el mínimo, la columna lleva <b>' + pct(Math.abs(dn)) + '</b> ' + (dn > 0 ? 'más' : 'menos') + ' etapas y gasta ' + pct(Math.abs(dm)) + ' ' + (dm > 0 ? 'más' : 'menos') + ' vapor' + (c.f < 1.05 ? '. Tan cerca del mínimo, un error en el equilibrio la deja sin etapas que alcancen.' : c.f > 1.5 ? '. Es más de lo usual.' : '.') };
    },
    prediccion: {
      base: { f: 1.3, xD: 0.8, zF: 0.2, xB: 0.02, al: 'sat', p: 'bog', F: 100, da: 0, TF: 35 }, llevar: { f: 1.15, xD: 0.8, zF: 0.2, xB: 0.02, al: 'sat', p: 'bog', da: 0 },
      pregunta: function (rb) { var c = rb.et; return 'Con 1,30 veces el mínimo la columna tiene ' + num(c.esc.N, 1) + ' etapas y gasta ' + kgh(c.K.ms) + ' de vapor. Si se baja a 1,15, el vapor baja ' + pct(1 - M.puntoReflujo(c, 1.15).ms / c.K.ms) + '. ¿Cuánto suben las etapas?'; },
      opciones: ['Lo mismo, cerca de 6 %', 'Entre 15 y 35 %', 'Más de 35 %'], instruccion: 'Lleve el reflujo a 1,15 veces el mínimo.',
      cumple: function (st) { return comoEn(st, { f: 1.15, xD: 0.8, zF: 0.2, xB: 0.02, al: 'sat', p: 'bog', da: 0 }); }, correcta: function (rn, rb) { var d = rn.et.esc.N / rb.et.esc.N - 1; return d < 0.15 ? 0 : d <= 0.35 ? 1 : 2; },
      explica: function (rn, rb) { return 'Suben ' + pct(rn.et.esc.N / rb.et.esc.N - 1) + ', a ' + num(rn.et.esc.N, 1) + '. Las etapas nuevas se amontonan donde la recta queda cerca de la curva, y cada una separa muy poco.'; }
    },
    figuras: [REFLUJO_G, { titulo: 'El reflujo en números', alt: 'La tabla del reflujo de diseño y los escalones de la columna en pantalla.', vistas: [TABLA_R, YX_REF] }],
    calculo: function (r) {
      var c = r.et, s = r.s; if (!c.K) return { intro: porQue(c, s).replace(/<\/?b>/g, ''), pasos: [], libro: [LIB.ene] }; var K = c.K;
      return { intro: 'El reflujo de diseño reparte el costo entre la columna y el vapor. Lo usual es de 1,05 a 1,5 veces el mínimo.', pasos: solo([pasoMinimo(c), pasoFlujos(c), pasoFraccion(c), pasoCalores(c),
        pasoSim('Los servicios', 'El vapor de 200 kPa entrega su calor latente a 120,2 °C y el agua de torre se calienta 10 K.', { ec: '\\dot m_s = \\frac{\\dot Q_R}{\\hat H_{\\text{fg}}} \\qquad \\dot m_{\\text{agua}} = \\frac{\\dot Q_C}{\\hat c_p\\,(T_{\\text{sal}} - T_{\\text{ent}})}', num: '\\dot m_s = \\frac{' + kn(K.Qr, 1) + '\\times 3600}{' + kn(FJ.hfg200, 1) + '} = ' + kn(K.ms, 0) + '\\ \\mathrm{kg/h} \\\\ \\dot m_{\\text{agua}} = \\frac{' + kn(K.Qc, 1) + '\\times 3600}{' + kn(FJ.cpAgua, 3) + '\\times 10} = ' + kn(K.agua / 1000, 1) + '\\ \\mathrm{t/h}', res: 'Entre el vapor y el fondo hay ' + num(FJ.Ts200 - K.TB, 0) + ' K, y entre el vapor de la cima y el agua que sale, ' + num(K.Tr - FJ.Ts, 0) + ' K.', libro: L33('eq-dc-servicios', 'Libro, ecuación 33.14') })]),
        libro: [LIB.ene, L33('tbl-dc-n-r', 'Tabla 33.3, las etapas contra el reflujo'), L33('fig-dc-n-r', 'Figura 33.6, las etapas contra el reflujo'), L33('exm-dc-energia', 'Ejemplo 33.5, calor, vapor y agua, con y sin el preflash')] };
    }
  };

  /* ================= 6. Platos reales y altura ================= */
  function kf1(e) { return num(e, 0) + NB + '%'; }
  var OCON = grafica({
    titulo: 'La correlación de O’Connell', ancha: true, vista: [420, 446], alt: 'La eficiencia global contra el producto de la volatilidad relativa y la viscosidad, en escala logarítmica. La curva baja hacia la derecha, y un punto amarillo marca la columna.',
    dib: function (r) {
      var c = r.et, h = TX(12, 16, 'eficiencia global, %', 'f-t'), i, P = [], p = c.pl; this.ax = null; if (!p) return h + TX(210, 220, 'sin columna con estos datos', 'f-t', 'middle');
      var a = this.ax = ejes({ x0: 50, x1: 404, y0: 34, y1: 402, xa: 0.1, xb: 10, logX: true, xt: [0.1, 0.2, 0.5, 1, 2, 5, 10], ya: 20, yb: 90, ny: 5, xl: 'α · µ, con µ en mPa·s' }), f = function (x) { return 50.3 * Math.pow(x, -0.226); };
      for (i = 0; i <= 60; i++) { var x = Math.pow(10, -1 + 2 * i / 60); P.push([a.X(x), a.Y(f(x))]); }
      var xp = p.alfa * p.mu, x1 = p.alfa * p.muM; h += a.svg + recorte(a, PA(poly(P), { stroke: CU, 'stroke-width': 2.8 }));
      if (r.s.ef === 'man') return h + LN(50, a.Y(p.E), 404, a.Y(p.E), { stroke: C.amarillo, 'stroke-width': 1.8, 'stroke-dasharray': '6 4' }) + aro(a.X(xp), a.Y(p.Eo), C.tinta, 5) + TX(398, a.Y(p.E) - 8, 'escogida: ' + kf1(p.E), 'f-v f-halo', 'end') + TX(a.X(xp) - 10, a.Y(p.Eo) + 22, 'la correlación: ' + num(p.Eo, 1) + ' %', 'f-ts f-halo', 'end');
      if (Math.abs(p.mu / p.muM - 1) > 0.01) h += aro(a.X(x1), a.Y(f(x1)), C.tinta, 5) + TX(a.X(x1) - 9, a.Y(f(x1)) + 20, 'promedio molar', 'f-ts f-halo', 'end');
      return h + punto(a.X(xp), a.Y(p.Eo)) + TX(a.X(xp) + 9, a.Y(p.Eo) - 14, num(p.Eo, 1) + ' %', 'f-v f-halo');
    },
    leer: function (r, x) { if (!this.ax) return ''; var u = this.ax.inv(x); return lectura(this.ax, x, 'α · µ = ' + num(u, 2), [[CU, 'eficiencia ' + num(50.3 * Math.pow(u, -0.226), 1) + ' %']]); }
  });
  var ALTURA = grafica({
    titulo: 'Los platos según la eficiencia', vista: [420, 446], alt: 'El número de platos reales y la altura de la columna contra la eficiencia global. Los dos bajan en escalera cuando la eficiencia sube.',
    dib: function (r) {
      var c = r.et, h = TX(12, 16, 'platos reales', 'f-t'), p = c.pl; this.ax = null; if (!c.ok) return h + TX(210, 220, 'sin columna con estos datos', 'f-t', 'middle');
      var N = p.Np, H = function (n) { return FJ.arriba + r.s.esp * (n - 1) + FJ.abajo; }, n0 = Math.ceil(N / 0.25), a = this.ax = ejes({ x0: 50, x1: 404, y0: 34, y1: 402, xa: 25, xb: 100, xt: [25, 40, 55, 70, 85, 100], ya: 0, yb: arriba(n0, 5), ny: 5, xl: 'eficiencia global, %' }), P = [], e, n, ant = null;
      for (e = 25; e <= 100.01; e += 0.25) { n = Math.ceil(N / (e / 100) - 1e-9); if (ant != null && n !== ant) P.push([a.X(e), a.Y(ant)]); P.push([a.X(e), a.Y(n)]); ant = n; }
      h += a.svg + LN(50, a.Y(N), 404, a.Y(N), { stroke: C.sec, 'stroke-width': 1.6, 'stroke-dasharray': '7 5' }) + TX(56, a.Y(N) + 18, N + ' etapas en la columna', 'f-ts') + PA(poly(P), { stroke: CU, 'stroke-width': 2.6 });
      return h + punto(a.X(entre(p.E, 25, 100)), a.Y(p.n)) + TX(a.X(p.E) + 12, a.Y(p.n) - 24, p.n + ' platos', 'f-v f-halo') + TX(a.X(p.E) + 12, a.Y(p.n) - 6, met(p.H) + ' de alto', 'f-ts f-halo');
    },
    leer: function (r, x) { if (!this.ax) return ''; var e = this.ax.inv(x), n = Math.ceil(r.et.pl.Np / (e / 100) - 1e-9); return lectura(this.ax, x, 'con ' + num(e, 0) + ' %', [[CU, n + ' platos'], [C.sec, met(FJ.arriba + r.s.esp * (n - 1) + FJ.abajo) + ' de alto']]); }
  });
  var PLATOS = {
    id: 'platos', titulo: 'Platos reales y altura', corto: 'Platos y altura',
    pregunta: '¿Cuántos platos reales lleva la columna, y qué tan alta queda?',
    controles: ['ef', 'Eo', 'kmu', 'esp'], mas: ['f', 'xD', 'zF', 'xB', 'al', 'p', 'F'], datos: ['ef', 'Eo', 'kmu', 'esp', 'f', 'xD', 'zF', 'xB', 'p'],
    info: function (r) { var p = r.et.pl; return !p || !p.n ? ayuda(r.et) : 'La mezcla real es más viscosa que el promedio molar: a 78 °C, 1,6 veces. Con 0,80 m de diámetro el vapor sube a ' + un(p.v, 2, 'm/s') + ' en la cima.'; },
    kpis: function (r) {
      var c = r.et, p = c.pl; if (!c.ok) return [nada('Eficiencia global'), nada('Platos reales'), nada('Altura')];
      return [{ etiqueta: 'Eficiencia global', valor: num(p.E, 0), unidad: '%', nota: r.s.ef === 'oc' ? 'la correlación da ' + num(p.Eo, 1) : 'escogida; O’Connell da ' + num(p.Eo, 0) }, { etiqueta: 'Platos reales', valor: num(p.n, 0), unidad: '', nota: 'la alimentación, en el ' + p.al }, { etiqueta: 'Altura', valor: num(p.H, 1), unidad: 'm', nota: 'entre las tapas de la columna' }];
    },
    veredicto: function (r) {
      var c = r.et, p = c.pl; if (!c.ok) return malo(c, r.s);
      return { alerta: false, html: 'Las ' + p.Np + ' etapas de la columna piden <b>' + p.n + ' platos</b>. ' + (p.n - p.al > 0 ? 'Debajo de la alimentación ' + (p.n - p.al === 1 ? 'queda uno.' : 'quedan ' + (p.n - p.al) + '.') : 'La alimentación entra en el último.') + ' Es ' + num(p.H / FJ.diam, 0) + ' veces más alta que ancha.' };
    },
    prediccion: {
      base: { ef: 'oc', kmu: 1, f: 1.3, xD: 0.8, xB: 0.02, zF: 0.2, al: 'sat', p: 'bog', da: 0, esp: 0.6096 }, llevar: { ef: 'oc', kmu: 1.6, f: 1.3, xD: 0.8, xB: 0.02, zF: 0.2, al: 'sat', p: 'bog', da: 0 },
      pregunta: function (rb) { return 'Con la viscosidad promedio la columna lleva ' + rb.et.pl.n + ' platos. La mezcla real es 1,6 veces más viscosa. ¿Cuántos platos más pide?'; },
      opciones: ['Ninguno o uno', 'Entre tres y ocho', 'Más de veinte'], instruccion: 'Lleve la viscosidad a 1,60 veces.',
      cumple: function (st) { return comoEn(st, { ef: 'oc', kmu: 1.6, f: 1.3, xD: 0.8, xB: 0.02, zF: 0.2, al: 'sat', p: 'bog', da: 0 }); }, correcta: function (rn, rb) { var d = rn.et.pl.n - rb.et.pl.n; return d <= 1 ? 0 : d <= 12 ? 1 : 2; },
      explica: function (rn, rb) { return 'Pide ' + (rn.et.pl.n - rb.et.pl.n) + ' más, ' + rn.et.pl.n + ' en total. La eficiencia baja de ' + kf1(rb.et.pl.E) + ' a ' + kf1(rn.et.pl.E) + ', porque depende de la viscosidad elevada a 0,226, y la columna sube ' + met(rn.et.pl.H - rb.et.pl.H) + '.'; }
    },
    figuras: [OCON, ALTURA],
    calculo: function (r) {
      var c = r.et, s = r.s, p = c.pl; if (!p || !c.ok) return { intro: porQue(c, s).replace(/<\/?b>/g, ''), pasos: [], libro: [LIB.efi] }; var K = c.K;
      return { intro: 'En un plato real el vapor y el líquido no alcanzan el equilibrio. La eficiencia global dice cuántos platos reales hacen el trabajo de las etapas.', pasos: solo([
        pasoSim('La volatilidad y la viscosidad', 'Se toman a la temperatura media de la columna, la de la burbuja de la cima y la del fondo. La viscosidad es el promedio molar con la composición de la alimentación' + (s.kmu > 1.001 ? ', y aquí se multiplica por ' + num(s.kmu, 2) + '.' : '.'), { num: 'T = \\frac{' + kn(K.TD, 2) + ' + ' + kn(K.TB, 2) + '}{2} = ' + kn(p.Tm, 2) + '\\ ^\\circ\\mathrm{C} \\\\ \\alpha = \\frac{' + kn(p.y, 4) + '/' + kn(p.x, 4) + '}{' + kn(1 - p.y, 4) + '/' + kn(1 - p.x, 4) + '} = ' + kn(p.alfa, 3) + ' \\\\ \\mu = ' + kn(c.zF, 2) + '\\times ' + kn(p.muE, 4) + ' + ' + kn(1 - c.zF, 2) + '\\times ' + kn(p.muW, 4) + ' = ' + kn(p.muM, 4) + '\\ \\mathrm{mPa\\cdot s}', libro: L33('exm-dc-platos', 'Libro, ejemplo 33.6') }),
        pasoSim('La eficiencia global', 'La correlación de O’Connell, con la viscosidad en mPa·s. Se baja al por ciento entero.', { ec: 'E_o = 50{,}3\\,(\\alpha\\,\\mu)^{-0{,}226}', num: 'E_o = 50{,}3\\,(' + kn(p.alfa, 3) + '\\times ' + kn(p.mu, 4) + ')^{-0{,}226} = ' + kn(p.Eo, 1) + '\\ \\%', res: s.ef === 'man' ? 'En pantalla va la eficiencia escogida, ' + kf1(p.E) + '.' : '', libro: L33('eq-dc-oconnell', 'Libro, ecuación 33.16') }),
        pasoSim('Los platos y el de la alimentación', 'El rehervidor es una etapa completa y no se divide. Los platos teóricos y los reales se redondean hacia arriba.', { ec: 'N_{\\text{reales}} = \\frac{N_p}{E_o} \\qquad N_p = N - 1', num: 'N_{\\text{reales}} = \\frac{' + p.Np + '}{' + kn(p.E / 100, 2) + '} = ' + kn(p.Np / p.E * 100, 1) + ' \\rightarrow ' + p.n + ' \\qquad \\frac{' + Math.min(p.Np, c.esc.alim) + '}{' + kn(p.E / 100, 2) + '} \\rightarrow ' + p.al, res: 'En la planta, el color de cada plato real se interpola entre las etapas de equilibrio. Eso es del simulador.', libro: L33('eq-dc-eficiencia', 'Libro, ecuación 33.15') }),
        pasoSim('La altura', 'Se agregan 1,22 m arriba, para que el vapor suelte las gotas, y 3,05 m abajo, para el líquido del fondo.', { num: 'H = 1{,}22 + ' + kn(s.esp, 3) + '\\times(' + p.n + ' - 1) + 3{,}05 = ' + kn(p.H, 1) + '\\ \\mathrm{m}', res: Math.abs(s.esp - 0.6096) < 1e-6 ? '' : 'La distancia de ' + num(s.esp, 2) + ' m entre platos es del simulador: el capítulo usa 0,61 m.', libro: L33('sec-dc-eficiencia', 'Libro, sección 33.7') })]),
        libro: [LIB.efi, L33('exm-dc-platos', 'Ejemplo 33.6, platos reales de la columna de la pectina'), L33('sec-dc-convenciones', 'Sección 33.9.5, Las convenciones de la eficiencia'), ['columnas-de-platos.html', 'Capítulo 36, Columnas de platos']] };
    }
  };

  /* ================= 7. El vapor vivo ================= */
  var mo = function (r) { return r.mo; };
  function ppm(x) { return x <= 0 ? '0' : num(1e6 * x, x < 9.95e-5 ? 1 : 0) + ' × 10⁻⁶'; }
  var YX_MO = diagrama({ titulo: 'La columna de mosto', etiqueta: 'Toda la columna', de: mo, pasos: true, alt: 'Diagrama y-x de la columna de mosto: la alimentación tiene tan poco etanol que casi todas las etapas quedan apretadas en la esquina de abajo a la izquierda.',
    texto: function (r, c) { return [[c.ok ? num(c.esc.N, 1) + ' etapas' : 'no llega', c.ok ? null : C.alerta, 'f-v'], [sb('R', 'D') + ' = ' + R2(c.R)]]; } });
  var PIE_G = grafica({
    titulo: 'El fondo, en escala logarítmica', etiqueta: 'El fondo', vista: [420, 446], alt: 'El fondo de la columna de mosto con los dos ejes logarítmicos. Con el rehervidor la recta de agotamiento termina en la diagonal; con vapor vivo baja hacia y igual a cero.',
    dib: function (r) {
      var c = r.mo, a = this.ax = ejes({ x0: 58, x1: 404, y0: 48, y1: 402, xa: 1e-5, xb: 0.1, ya: 1e-5, yb: 1, logX: true, logY: true, xt: [1e-5, 1e-4, 1e-3, 1e-2, 0.1], yt: [1e-5, 1e-4, 1e-3, 1e-2, 0.1, 1], fx: exp10, fy: exp10, xl: 'etanol en el líquido, x' }), h = TX(12, 16, 'etanol en el vapor, y', 'f-t') + leyenda(12, 38, [[CU, 'equilibrio', null, 98], [AG, 'agotamiento', null, 116], [C.sec, 'el otro fondo', '6 4']]) + a.svg, i, g = '', E = [], v = c.vivo, k, x, y, e = c.esc;
      for (i = 0; i <= 120; i++) { x = Math.pow(10, -5 + 4 * i / 120); E.push([a.X(x), a.Y(c.tab.y(x))]); }
      var rec = function (viva, col1, gu, w) { var L = [], xb = viva ? c.vi.xB : c.reh.xB, j, u; for (j = 0; j <= 160; j++) { u = Math.pow(10, Math.log10(xb) + (Math.log10(Math.min(0.1, Math.max(c.r.xc, xb * 2))) - Math.log10(xb)) * j / 160); L.push([u, viva ? c.Bv / c.S * (u - c.vi.xB) : M.enRecta({ a: c.r.b, b: c.r.b, xc: -1 }, u)]); } return PA(poly(L.filter(function (q) { return q[1] > 1e-7; }).map(function (q) { return [a.X(q[0]), a.Y(q[1])]; })), { stroke: col1, 'stroke-width': w, 'stroke-dasharray': gu }); };
      g += LN(a.X(1e-5), a.Y(1e-5), a.X(0.1), a.Y(0.1), { stroke: C.tinta, 'stroke-width': 1, 'stroke-dasharray': '4 3' }) + PA(poly(E), { stroke: CU, 'stroke-width': 2.8 }) + rec(!v, C.sec, '6 4', 1.8) + rec(v, AG, null, 2.4);
      var P = []; for (k = 0; k < e.xs.length; k++) { P.push([a.X(Math.max(e.xs[k], 2e-7)), a.Y(e.ys[k])]); if (k < e.xs.length - 1) P.push([a.X(e.xs[k]), a.Y(Math.max(e.ys[k + 1], 1e-7))]); }
      g += PA(poly(P), { stroke: C.tinta, 'stroke-width': 1.6 }); for (k = 0; k < e.xs.length; k++) if (e.xs[k] > 1e-5) g += aro(a.X(e.xs[k]), a.Y(e.ys[k]), C.tinta, 3);
      h += recorte(a, g); if (v) h += LN(a.X(c.vi.xB), 402, a.X(c.vi.xB), 330, { stroke: AG, 'stroke-width': 1.6, 'stroke-dasharray': '3 3' }) + TX(a.X(c.vi.xB) + 8, 372, sb('x', 'B') + ' ' + ppm(c.vi.xB), 'f-v f-halo') + TX(a.X(c.vi.xB) + 8, 391, 'la recta llega a y = 0', 'f-ts f-halo');
      else h += punto(a.X(c.reh.xB), a.Y(c.reh.xB)) + TX(a.X(c.reh.xB) + 12, a.Y(c.reh.xB) + 5, sb('x', 'B') + ' ' + ppm(c.reh.xB), 'f-v f-halo') + TX(a.X(c.reh.xB) + 12, a.Y(c.reh.xB) + 23, 'la recta llega a la diagonal', 'f-ts f-halo');
      return h;
    }
  });
  function exp10(v) { var n = Math.round(Math.log10(v)); return n === 0 ? '1' : n === -1 ? '0,1' : n === -2 ? '0,01' : n === -3 ? '10⁻³' : n === -4 ? '10⁻⁴' : '10⁻⁵'; }
  var COMPARA = {
    titulo: 'Las dos maneras de calentar', tipo: 'html', altoCel: 420, alt: 'Tabla que compara el rehervidor con el vapor vivo: vapor, vinaza, etapas, etanol en los fondos y condensado.',
    montar: function (d) { d.classList.add('dc-html'); this.d = d; },
    poner: function (r) {
      var c = r.mo, a = c.reh.o, b = c.vi.o, v = c.vivo, F = [['Vapor de calefacción, kg/h', num(a.ms, 0), num(b.ms, 0)], ['Vinaza, kg/h', num(a.vinaza, 0), num(b.vinaza, 0)], ['Etanol en la vinaza, % en masa', num(a.wB, 4), num(b.wB, 4)], ['Etapas, con el condensador', N1(a.N), N1(b.N)], ['Condensado que vuelve, kg/h', num(a.ms, 0), 'ninguno']];
      this.d.innerHTML = '<table class="dc-tabla dc-dos"><thead><tr><th></th><th' + (v ? '' : ' class="yo"') + '>Rehervidor</th><th' + (v ? ' class="yo"' : '') + '>Vapor vivo</th></tr></thead><tbody>' + F.map(function (f) { return '<tr><th>' + f[0] + '</th><td' + (v ? '' : ' class="yo"') + '>' + f[1] + '</td><td' + (v ? ' class="yo"' : '') + '>' + f[2] + '</td></tr>'; }).join('') + '</tbody></table><p class="dc-nota">Con el mismo reflujo y la misma recuperación, 99,9' + NB + '% del etanol. El vapor de 250 kPa entrega ' + num(FJ.hfg250, 0) + ' kJ/kg en el rehervidor y ' + num(c.K.dh, 0) + ' kJ/kg cuando entra vivo, porque su condensado sale con la vinaza a ' + num(FJ.Tvinaza, 0) + ' °C.</p>';
    }
  };
  var VIVO = {
    id: 'vapor-vivo', titulo: 'El vapor vivo', corto: 'Vapor vivo',
    pregunta: '¿Se puede quitar el rehervidor y meter el vapor directo al fondo? ¿Qué se gana y qué se paga?',
    controles: ['fondo', 'mw', 'mf', 'mx'], mas: ['mF'], datos: ['fondo', 'mw', 'mx', 'mf', 'mF'],
    info: function (r) { var c = r.mo; return 'Una columna de una destilería agota ' + num(r.s.mF, 0) + ' t/h de mosto, que entra a ' + gC(c.a.T, 0) + '. El condensador es parcial y cuenta como la primera etapa: las flemas salen como vapor.'; },
    kpis: function (r) {
      var c = r.mo; if (!c.ok) return [nada('Vapor de calefacción'), nada('Vinaza'), nada('Etapas')];
      return [{ etiqueta: c.vivo ? 'Vapor vivo' : 'Vapor al rehervidor', valor: num(c.o.ms / 1000, 2), unidad: 't/h', nota: 'de 250 kPa' }, { etiqueta: 'Vinaza', valor: num(c.o.vinaza / 1000, 1), unidad: 't/h', nota: c.vivo ? 'con el vapor condensado' : 'el condensado sale aparte' }, { etiqueta: 'Etapas', valor: num(c.esc.N, 1), unidad: '', nota: c.vivo ? 'el condensador y ' + num(c.esc.N - 1, 1) + ' más' : 'con el condensador y el rehervidor' }];
    },
    veredicto: function (r) {
      var c = r.mo; if (!c.ok) return malo(c, { p: 'mar' }); var a = c.reh.o, b = c.vi.o, dm = 1 - b.ms / a.ms, dv = b.vinaza / a.vinaza - 1;
      return { alerta: false, html: c.vivo ? 'El vapor vivo ahorra <b>' + pct(dm, 1) + '</b> de vapor y el rehervidor. A cambio salen ' + pct(dv) + ' más de vinaza, y la caldera pierde ese condensado.' : 'El rehervidor recibe <b>' + kW(c.K.Qr) + '</b> y devuelve el condensado. Con vapor vivo se gastaría ' + pct(dm, 1) + ' menos de vapor.' };
    },
    prediccion: {
      base: { fondo: 'reh', mw: 8, mx: 0.4, mf: 1.3, mF: 60 }, llevar: { fondo: 'vivo', mw: 8, mx: 0.4, mf: 1.3 },
      pregunta: function (rb) { return 'El rehervidor gasta ' + num(rb.mo.o.ms / 1000, 1) + ' t/h de vapor y salen ' + num(rb.mo.o.vinaza / 1000, 1) + ' t/h de vinaza. Con vapor vivo, ¿cuánto vapor se ahorra?'; },
      opciones: ['Cerca de 5 %', 'Cerca de 20 %', 'La mitad'], instruccion: 'Escoja «Vapor vivo» en el calor del fondo.',
      cumple: function (st) { return comoEn(st, { fondo: 'vivo', mw: 8, mx: 0.4, mf: 1.3 }); }, correcta: function (rn, rb) { var d = 1 - rn.mo.o.ms / rb.mo.o.ms; return d < 0.12 ? 0 : d < 0.35 ? 1 : 2; },
      explica: function (rn, rb) { return 'Se ahorra ' + pct(1 - rn.mo.o.ms / rb.mo.o.ms, 1) + ': el vapor entrega además el calor de su condensado hasta los ' + num(FJ.Tvinaza, 0) + ' °C de la vinaza. La vinaza sube ' + pct(rn.mo.o.vinaza / rb.mo.o.vinaza - 1) + ', y toda va a tratamiento.'; }
    },
    figuras: [{ titulo: 'Los escalones', alt: 'Los escalones de la columna de mosto, en escala logarítmica para ver el fondo o en el diagrama completo.', vistas: [PIE_G, YX_MO] }, COMPARA],
    calculo: function (r) {
      var c = r.mo, K = c.K, v = c.vivo; return { intro: 'La columna se calcula dos veces, con el mismo reflujo y la misma recuperación. Cambia la manera de meter el calor.', pasos: solo([
        pasoSim('Las corrientes', 'El mosto pasa a moles, y el destilado se lleva 99,9 % del etanol.', { num: '\\dot n_F = ' + kn(c.F, 1) + ' \\qquad z_F = ' + kn(c.zF, 5) + ' \\\\ \\dot n_D = \\frac{0{,}999\\times ' + kn(c.nE, 2) + '}{' + kn(c.xD, 2) + '} = ' + kn(c.D, 1) + '\\ \\mathrm{kmol/h}', libro: L33('exm-dc-vapor-vivo', 'Libro, ejemplo 33.8') }), pasoMinimo(c), pasoFlujos(c),
        v ? pasoSim('La recta con vapor vivo', 'Lo que sube es el vapor vivo y lo que baja son los fondos. El vapor que entra no trae etanol, y la recta llega a y = 0 en x<sub>B</sub>.', { ec: 'y = \\frac{\\dot n_B}{\\dot n_S}\\,(x - x_B)', num: 'y = \\frac{' + kn(c.Bv, 1) + '}{' + kn(c.S, 1) + '}\\,(x - x_B) \\qquad x_B = \\frac{' + kn(c.nEB, 4) + '}{' + kn(c.Bv, 1) + '} = ' + kn(1e5 * c.vi.xB, 2) + '\\times 10^{-5}', libro: L33('eq-dc-vapor-vivo', 'Libro, ecuación 33.23') }) : pasoSim('Los fondos con el rehervidor', 'La recta de agotamiento llega a la diagonal en x<sub>B</sub>.', { num: 'x_B = \\frac{' + kn(c.nEB, 4) + '}{' + kn(c.B, 1) + '} = ' + kn(1e5 * c.reh.xB, 2) + '\\times 10^{-5}', libro: L33('eq-dc-agotamiento', 'Libro, ecuación 33.3') }), c.ok ? pasoFraccion(c) : null,
        pasoSim('El calor del fondo', 'El balance de toda la columna cuenta el calor que se llevan las flemas y la vinaza y el que quita el condensador.', { ec: '\\dot Q_R = \\dot Q_C + \\dot n_D H_D + \\dot n_B H_B - \\dot n_F H_F', num: '\\dot Q_R = ' + kn(K.Qc, 0) + ' + ' + kn(K.flemas, 0) + ' + ' + kn(K.sensible, 0) + ' = ' + kn(K.Qr, 0) + '\\ \\mathrm{kW}', res: 'Las entalpías se miden desde el mosto a ' + num(c.a.T, 0) + ' °C. Con otro mosto u otras flemas el simulador deja esa temperatura y los ' + num(FJ.Tvinaza, 0) + ' °C de la vinaza, que son los del ejemplo.', libro: L33('eq-dc-energia', 'Libro, ecuación 33.21') }),
        pasoSim('El vapor de calefacción', v ? 'El vapor vivo se condensa dentro de la columna y sale como agua a la temperatura de la vinaza.' : 'En el rehervidor entrega solo su calor latente.', { num: '\\dot m_s = \\frac{' + kn(K.Qr, 0) + '\\times 3600}{' + kn(v ? K.dh : FJ.hfg250, 1) + '} = ' + kn(c.o.ms, 0) + '\\ \\mathrm{kg/h}', libro: L33('exm-dc-vapor-vivo', 'Libro, ejemplo 33.8') })]),
        libro: [L33('sec-dc-variantes', 'Sección 33.9.6, Variantes de la columna'), L33('exm-dc-vapor-vivo', 'Ejemplo 33.8, rehervidor o vapor vivo en la columna de mosto'), L33('fig-dc-vapor-vivo', 'Figura 33.10, el fondo de la columna de mosto')] };
    }
  };

  /* ================= 8. La columna de benceno ================= */
  var bt = function (r) { return r.bt; };
  var YX_BT = diagrama({ titulo: 'Los escalones', de: bt, sp: 'benceno', pasos: true, alt: 'Diagrama y-x del benceno con el tolueno, con volatilidad relativa constante. Los escalones se aprietan en las dos puntas, por la pureza de los productos.',
    texto: function (r, c) { return [[c.ok ? num(c.esc.N, 1) + ' etapas' : 'no llega a los fondos', c.ok ? null : C.alerta, 'f-v'], [sb('R', 'D') + ' = ' + R2(c.R)]]; } });
  function curvaB(c) { return c._c || (c._c = [1.005, 1.01, 1.02, 1.03, 1.05, 1.08, 1.12, 1.17, 1.24, 1.3, 1.4, 1.5, 1.65, 1.8, 2, 2.25, 2.5, 2.8, 3.2].map(function (f) { return [f * c.Rmin, M.escalones(c, f * c.Rmin).N]; })); }
  var NR_BT = grafica({
    titulo: 'Las etapas contra el reflujo', etiqueta: 'Contra el reflujo', vista: [420, 446], alt: 'Las etapas de la columna de benceno contra la razón de reflujo. Se disparan en el reflujo mínimo y bajan hacia las etapas mínimas de Fenske.',
    dib: function (r) {
      var c = r.bt, a = this.ax = ejes({ x0: 50, x1: 404, y0: 34, y1: 402, xa: 0.5, xb: 3, xt: [0.5, 1, 1.5, 2, 2.5, 3], ya: 0, yb: 100, ny: 5, xl: 'razón de reflujo, ' + sb('R', 'D') }), K = curvaB(c), h = TX(12, 16, 'etapas de equilibrio', 'f-t') + a.svg;
      h += LN(a.X(c.Rmin), 34, a.X(c.Rmin), 402, { stroke: C.sec, 'stroke-width': 1.6, 'stroke-dasharray': '7 5' }) + LN(50, a.Y(c.fen), 404, a.Y(c.fen), { stroke: C.sec, 'stroke-width': 1.6, 'stroke-dasharray': '7 5' });
      h += recorte(a, PA(poly(K.filter(function (q) { return isFinite(q[1]); }).map(function (q) { return [a.X(q[0]), a.Y(q[1])]; })), { stroke: CU, 'stroke-width': 2.8 })) + TX(a.X(c.Rmin) - 8, 60, 'mínimo ' + R2(c.Rmin), 'f-ts', 'end') + TX(398, a.Y(c.fen) + 18, 'Fenske, ' + num(c.fen, 1), 'f-ts', 'end');
      if (c.ok) h += punto(a.X(c.R), Math.max(36, a.Y(c.esc.N))) + TX(a.X(c.R) + 11, Math.max(58, a.Y(c.esc.N) - 10), num(c.esc.N, 1) + ' etapas', 'f-v f-halo');
      return h;
    },
    leer: function (r, x) { var R = this.ax.inv(x), c = r.bt; if (R <= c.Rmin * 1.002) return ''; return lectura(this.ax, x, 'R = ' + R2(R), [[CU, N1(M.escalones(c, R).N) + ' etapas']]); }
  });
  var BENCENO = {
    id: 'benceno', titulo: 'Benceno y tolueno', corto: 'Benceno y tolueno',
    pregunta: '¿Qué cambia cuando la mezcla es casi ideal y se piden dos productos muy puros?',
    controles: ['bR', 'brec', 'balf', 'bTr'], mas: [], datos: ['bR', 'brec', 'balf', 'bTr'],
    info: function (r) { return 'Es la T-101 de la planta de benceno: 170,8 kmol/h con 75 % molar de benceno, a 100 °C, por debajo de su burbuja. ' + (Math.abs(r.s.balf - 2.085) > 1e-6 ? 'Al cambiar α, el simulador deja quietas las temperaturas.' : 'Con α constante la curva no se dobla hacia la diagonal y el pellizco queda en la alimentación.'); },
    kpis: function (r) {
      var c = r.bt; return [c.ok ? { etiqueta: 'Etapas', valor: num(c.esc.N, 1), unidad: '', nota: 'la alimentación, en la ' + c.esc.alim } : { etiqueta: 'Etapas', valor: 'infinitas', unidad: '', nota: 'el mínimo es ' + R2(c.Rmin), alerta: true }, { etiqueta: 'Etapas mínimas', valor: num(c.fen, 1), unidad: '', nota: 'Fenske; contadas, ' + num(c.Nmin, 1) }, { etiqueta: 'Rehervidor', valor: num(c.K.Qr, 0), unidad: 'kW', nota: c.mas > 0.5 ? 'el reflujo frío pone ' + num(c.K.Qr - c.K.Qr0, 0) : 'con el reflujo en su burbuja' }];
    },
    veredicto: function (r) {
      var c = r.bt; if (!c.ok) return malo(c, { p: 'mar' });
      return { alerta: false, html: 'La columna trabaja a <b>' + num(c.f, 2) + '</b> veces su reflujo mínimo. El destilado sale con ' + num(100 * c.xD, 2) + NB + '% de benceno y los fondos con ' + num(100 * c.xB, 1) + NB + '%.' };
    },
    prediccion: {
      base: { bR: 1.55, brec: 99.5, balf: 2.085, bTr: 40.2 }, llevar: { bR: 1.55, brec: 99.9, balf: 2.085 },
      pregunta: function (rb) { return 'Para recuperar 99,5 % de cada producto hacen falta ' + num(rb.bt.esc.N, 1) + ' etapas. Si se pide 99,9 % con el mismo reflujo, ¿cuántas más?'; },
      opciones: ['Una o dos', 'Cerca de diez', 'El doble'], instruccion: 'Lleve la recuperación a 99,9 %.',
      cumple: function (st) { return comoEn(st, { bR: 1.55, brec: 99.9, balf: 2.085 }); }, correcta: function (rn, rb) { var d = rn.bt.esc.N - rb.bt.esc.N; return d < 4 ? 0 : d < 20 ? 1 : 2; },
      explica: function (rn, rb) { return 'Hacen falta ' + num(rn.bt.esc.N, 1) + ', ' + num(rn.bt.esc.N - rb.bt.esc.N, 1) + ' más. Todas van en las dos puntas, donde los escalones quedan muy pequeños. El rehervidor casi no cambia, porque el reflujo es el mismo.'; }
    },
    figuras: [YX_BT, { titulo: 'La columna', alt: 'La composición de cada etapa y las etapas contra el reflujo.', vistas: [perfil({ de: bt, sp: 'benceno', etiqueta: 'Etapa por etapa', alt: 'La composición del líquido y del vapor de cada etapa de la columna de benceno, con la etapa de la alimentación.' }), NR_BT] }],
    calculo: function (r) {
      var c = r.bt, K = c.K, s = r.s, fx = c.xD / (1 - c.xD) * (1 - c.xB) / c.xB; return { intro: 'Con la volatilidad relativa constante la curva de equilibrio tiene ecuación propia, y las etapas mínimas también.', pasos: solo([
        pasoSim('Los productos', 'Se recupera la misma parte del benceno arriba y del tolueno abajo.', { num: '\\dot n_D = ' + kn(s.brec / 100, 4) + '\\times 128{,}3 + ' + kn(1 - s.brec / 100, 4) + '\\times 42{,}5 = ' + kn(c.D, 2) + '\\ \\mathrm{kmol/h} \\\\ x_D = ' + kn(c.xD, 5) + ' \\qquad x_B = ' + kn(c.xB, 5), libro: L33('exm-dc-benceno', 'Libro, ejemplo 33.7') }),
        pasoSim('El equilibrio', 'Con α constante, la composición del vapor se despeja.', { ec: 'y = \\frac{\\alpha\\,x}{1 + (\\alpha - 1)\\,x}', num: '\\alpha = ' + kn(s.balf, 3), libro: L33('sec-dc-t101', 'Libro, sección 33.9.4') }), pasoMinimo(c), pasoFlujos(c), pasoFraccion(c) || pasoEscalones(c),
        pasoSim('Las etapas mínimas', 'La ecuación de Fenske acierta, porque la volatilidad no cambia de una punta a la otra.', { ec: 'N_{\\text{mín}} = \\frac{\\ln\\left[\\dfrac{x_D}{1 - x_D}\\,\\dfrac{1 - x_B}{x_B}\\right]}{\\ln\\alpha}', num: 'N_{\\text{mín}} = \\frac{' + kn(Math.log(fx), 3) + '}{' + kn(Math.log(s.balf), 4) + '} = ' + kn(c.fen, 2), libro: L33('eq-dc-fenske', 'Libro, ecuación 33.11') }),
        pasoSim('El reflujo frío', c.mas > 0.5 ? 'El reflujo llega por debajo de su burbuja y condensa vapor en el plato de arriba. El rehervidor tiene que hacer ese vapor de más.' : 'El reflujo llega en su burbuja y no condensa vapor de más.', { ec: '\\dot n_{L,\\text{int}} = \\dot n_L\\left[1 + \\frac{c_p\\,(T_{\\text{bur}} - T_L)}{\\Delta H_v}\\right]', num: '\\dot n_{L,\\text{int}} = ' + kn(c.L, 1) + '\\times ' + kn(K.k, 3) + ' = ' + kn(c.Lint, 1) + '\\ \\mathrm{kmol/h} \\\\ \\dot Q_R = \\frac{(' + kn(c.Vp, 1) + ' + ' + kn(c.mas, 1) + ')\\times ' + kn(1000 * K.lamB, 0) + '}{3600} = ' + kn(K.Qr, 0) + '\\ \\mathrm{kW}', res: 'Con el reflujo en su burbuja serían ' + kW(K.Qr0) + '. Las etapas se cuentan con el reflujo de afuera, como en el capítulo.' + (Math.abs(s.balf - 2.085) > 1e-6 ? ' Al cambiar α, el simulador deja quietas las temperaturas y los calores latentes de la T-101.' : ''), libro: L33('eq-dc-reflujo-frio', 'Libro, ecuación 33.20') })]),
        libro: [L33('sec-dc-t101', 'Sección 33.9.4, La T-101 de la planta de benceno'), L33('fig-dc-benceno', 'Figura 33.9, los escalones de la T-101'), L33('sec-dc-reflujo-frio', 'Sección 33.9.3, El reflujo frío y el balance de energía completo')] };
    }
  };

  /* ================= Los casos ================= */
  function cfg(base, o) { return Object.assign({}, base, o); }
  var DE1 = { parte: 'etanol', conserva: CL2.concat(CL3) }, DE2 = { parte: 'mosto', conserva: CL1.concat(CL3) }, DE3 = { parte: 'benceno', conserva: CL1.concat(CL2) };
  function resE(r) { var c = r.et; return c.ok ? num(c.esc.N, 1) + ' etapas y ' + num(c.K.total, 0) + ' kW en total' : 'no hay columna'; }
  function malE(r) { return !r.et.ok; }
  var CONFIGURACIONES = [
    { id: 'caso', parte: 'etanol', conserva: [], ceja: 'Capítulo 33', titulo: 'La columna del licor', escena: 'columna', cambios: {}, fija: 'El licor que deja la precipitación de la pectina, con 20 % molar de etanol, en su burbuja y en Bogotá.', resultado: resE, alerta: malE },
    cfg(DE1, { id: 'frio', ceja: 'Ejemplo 33.2', titulo: 'El licor a 35 °C', escena: 'alimentacion', cambios: { al: 'frio' }, fija: 'El licor entra frío, como sale del proceso, y se calienta dentro de la columna.', resultado: resE, alerta: malE }),
    cfg(DE1, { id: 'preflash', ceja: 'Ejemplo 33.2', titulo: 'La mezcla de un preflash', escena: 'alimentacion', cambios: { al: 'mez', psi: 0.2 }, fija: 'La quinta parte del licor llega como vapor, a 77 °C.', resultado: resE, alerta: malE }),
    cfg(DE1, { id: 'mar', ceja: 'Sección 33.9.1', titulo: 'La columna a nivel del mar', escena: 'minimo', cambios: { p: 'mar' }, fija: 'La misma separación a 101,325 kPa.', resultado: resE, alerta: malE }),
    cfg(DE1, { id: 'puro', ceja: 'Cerca del azeótropo', titulo: 'Un destilado de 0,86', escena: 'minimo', cambios: { xD: 0.86 }, fija: 'El destilado queda a una centésima y media del azeótropo.', resultado: resE, alerta: malE }),
    cfg(DE1, { id: 'tarde', ceja: 'Sección 33.5', titulo: 'La alimentación en la etapa 18', escena: 'escalones', cambios: { da: 2 }, fija: 'La alimentación entra dos etapas más abajo de donde conviene.', resultado: resE, alerta: malE }),
    cfg(DE1, { id: 'r105', ceja: 'Tabla 33.3', titulo: 'Un reflujo de 1,05 veces', escena: 'reflujo', cambios: { f: 1.05 }, fija: 'Casi el mínimo: poco vapor y muchas etapas.', resultado: resE, alerta: malE }),
    cfg(DE1, { id: 'r2', ceja: 'Tabla 33.3', titulo: 'Un reflujo de 2 veces', escena: 'reflujo', cambios: { f: 2 }, fija: 'Una columna más baja que gasta más vapor.', resultado: resE, alerta: malE }),
    cfg(DE1, { id: 'viscosa', ceja: 'Sección 33.7', titulo: 'La viscosidad medida', escena: 'platos', cambios: { kmu: 1.6 }, fija: 'La mezcla con 1,6 veces la viscosidad del promedio molar.', resultado: function (r) { return r.et.pl.n + ' platos y ' + met(r.et.pl.H); } }),
    cfg(DE2, { id: 'mosto', ceja: 'Ejemplo 33.8', titulo: 'El mosto con rehervidor', escena: 'vapor-vivo', cambios: {}, fija: '60 t/h de mosto con 8 % de etanol en masa, a nivel del mar, y flemas de 40 % molar.', resultado: function (r) { return num(r.mo.o.ms, 0) + ' kg/h de vapor'; } }),
    cfg(DE2, { id: 'vivo', ceja: 'Ejemplo 33.8', titulo: 'El mosto con vapor vivo', escena: 'vapor-vivo', cambios: { fondo: 'vivo' }, fija: 'La misma columna sin rehervidor: el vapor de 250 kPa entra al fondo.', resultado: function (r) { return num(r.mo.o.ms, 0) + ' kg/h de vapor'; } }),
    cfg(DE3, { id: 't101', ceja: 'Ejemplo 33.7', titulo: 'La T-101', escena: 'benceno', cambios: {}, fija: 'Benceno y tolueno con α = 2,085, 99,5 % de cada uno y el reflujo a 40,2 °C.', resultado: function (r) { return num(r.bt.esc.N, 1) + ' etapas y ' + num(r.bt.K.Qr, 0) + ' kW'; } }),
    cfg(DE3, { id: 't101-c', ceja: 'Sección 33.9.3', titulo: 'La T-101 con el reflujo caliente', escena: 'benceno', cambios: { bTr: 113.2 }, fija: 'El reflujo vuelve en su burbuja.', resultado: function (r) { return num(r.bt.esc.N, 1) + ' etapas y ' + num(r.bt.K.Qr, 0) + ' kW'; } })
  ];

  window.__CONTROLES = CONTROLES;
  XL.explorador({
    id: 'continua', nombre: 'Simulador de destilación continua', capitulo: ['33', 'destilacion-continua.html'], limpiar: [],
    modelo: { caso: M.CASO, calcular: M.calcular }, controles: CONTROLES, configuraciones: CONFIGURACIONES,
    partes: [
      { id: 'etanol', titulo: 'La columna de etanol', caso: 'caso', claves: CL1, escenas: [COLUMNA, ALIMENTACION, MINIMO, ESCALONES, REFLUJO, PLATOS] },
      { id: 'mosto', titulo: 'La columna de mosto', caso: 'mosto', claves: CL2, escenas: [VIVO] },
      { id: 'benceno', titulo: 'La columna de benceno', caso: 't101', claves: CL3, escenas: [BENCENO] }
    ]
  });
})();
export default def;
