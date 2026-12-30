import Modelo from './modelo.js';
let def;
const XL = Object.create(window.XL); XL.explorador = d => { def = d; };
(function () {
  'use strict';
  var M = Modelo, num = XL.num, un = XL.un, pct = XL.pct, kn = XL.kn, NB = XL.NB, nt = XL.nt, C = XL.dib.C, D = XL.dib, entre = M.entre;
  var S1 = '#8CC0FF', S2 = '#D6E08A', S3 = '#FF9A6B', GR = '#B0BCC6';

  /* ================= Textos y unidades ================= */
  function L36(a, t) { return ['columnas-de-platos.html#' + a, t]; }
  function L37(a, t) { return ['columnas-empacadas.html#' + a, t]; }
  function L35(a, t) { return ['vacio-azeotropos-y-destilacion-especial.html#' + a, t]; }
  function kPa(p) { return un(p, p < 10 ? 2 : 1, 'kPa'); }
  function gC(T) { return un(T, 1, '°C'); }
  function met(x) { return un(x, 2, 'm'); }
  // el diámetro que pide un límite, frente al que hay: si los dos se leen igual, se redondea hacia arriba
  function pide(x, D0) { return met(met(x) === met(D0) && x > D0 ? Math.ceil(100 * x) / 100 : x); }
  function veces(x) { return num(x, x < 10 ? 1 : 0) + ' veces'; }
  function may(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function plural(n, a, b) { return num(n, 0) + ' ' + (n === 1 ? a : b); }
  function carga(x) { return isFinite(x) ? num(100 * x, 0) + NB + '%' : 'sin dato'; }
  // todo igual a la base, salvo las claves que la predicción pide mover
  function comoEn(st, base) { return Object.keys(base).every(function (k) { return typeof base[k] === 'number' ? Math.abs(st[k] - base[k]) < 1e-6 : st[k] === base[k]; }); }

  /* ================= Los controles ================= */
  var LTS = [{ valor: 300, texto: '0,30 m' }, { valor: 450, texto: '0,45 m' }, { valor: 609.6, texto: '0,61 m' }, { valor: 914.4, texto: '0,91 m' }];
  function enEscena(id) { var a = window.Explorador; return !!a && !!a.escenas && !!a.escenas[a.escena()] && a.escenas[a.escena()].id === id; }
  function secDe(st) { return M.PLATO[st.pl].sec; }
  function aleat(st) { return !M.EMP[st.emp].est; }
  var CONTROLES = {
    // los platos
    pl: { etiqueta: 'Plato', tipo: 'opciones', columnas: 2, opciones: [{ valor: 'cima', texto: 'Cima' }, { valor: 'p39', texto: 'Plato 39' }, { valor: 'fondo', texto: 'Fondo' }, { valor: 'mosto', texto: 'Mosto' }], nota: 'los tres primeros, de la columna de etanol' },
    carga: { etiqueta: 'Carga', min: 20, max: 350, paso: 1, decimales: 0, unidad: '%', nota: 'del vapor y del líquido de diseño' },
    liq: { etiqueta: 'Líquido por kilogramo de vapor', min: 0.2, max: 6, paso: 0.1, formato: function (v) { return num(v, 1) + NB + '×'; }, nota: 'frente al del reflujo; solo en este plato' },
    D: { etiqueta: 'Diámetro de la columna, D', min: 0.5, max: 1.8, paso: 0.05, decimales: 2, unidad: 'm' },
    lt: { etiqueta: 'Distancia entre platos, l<sub>t</sub>', tipo: 'opciones', columnas: 2, opciones: LTS },
    hw: { etiqueta: 'Altura del vertedero, h<sub>w</sub>', min: 25, max: 90, paso: 5, decimales: 0, unidad: 'mm' },
    dh: { etiqueta: 'Diámetro de los orificios, d<sub>h</sub>', min: 3, max: 6.5, paso: 0.5, decimales: 1, unidad: 'mm' },
    ahR: { etiqueta: 'Orificios en la rectificación', min: 4, max: 14, paso: 0.5, decimales: 1, unidad: '%', nota: 'del área activa', ver: function (st) { return enEscena('caida') || secDe(st) === 'r'; } },
    ahS: { etiqueta: 'Orificios en el agotamiento', min: 4, max: 14, paso: 0.5, decimales: 1, unidad: '%', nota: 'del área activa', ver: function (st) { return enEscena('caida') || secDe(st) === 's'; } },
    bj: { etiqueta: 'Área de cada bajante', min: 6, max: 20, paso: 1, decimales: 0, unidad: '%', nota: 'del área de la columna' },
    fr: { etiqueta: 'Inundación de diseño', min: 60, max: 90, paso: 1, decimales: 0, unidad: '%' },
    emv: { etiqueta: 'Eficiencia de Murphree, E<sub>MV</sub>', min: 35, max: 100, paso: 1, decimales: 0, unidad: '%', nota: 'la misma en toda la columna' },
    rr: { etiqueta: 'Reflujo, R<sub>D</sub>', min: 1.05, max: 3, paso: 0.05, formato: function (v) { return num(v * M.COL.Rmin, 2) + ' · ' + num(v, 2) + NB + '× mín'; } },
    // el empaque
    emp: { etiqueta: 'Empaque', tipo: 'opciones', columnas: 2, opciones: M.EMPS.map(function (e) { return { valor: e, texto: e }; }) },
    De: { etiqueta: 'Diámetro de la columna, D', min: 0.3, max: 1.2, paso: 0.05, decimales: 2, unidad: 'm' },
    ce: { etiqueta: 'Carga', min: 20, max: 400, paso: 5, decimales: 0, unidad: '%', nota: 'del vapor y del líquido de diseño' },
    lie: { etiqueta: 'Líquido por kilogramo de vapor', min: 0.2, max: 20, paso: 0.1, formato: function (v) { return num(v, 1) + NB + '×'; }, nota: 'frente al del reflujo' },
    pt: { etiqueta: 'Punto de la columna', tipo: 'opciones', columnas: 2, opciones: [{ valor: 'cima', texto: 'Cima' }, { valor: 'rect', texto: 'Sobre la alimentación' }, { valor: 'agot', texto: 'Bajo la alimentación' }, { valor: 'fondo', texto: 'Fondo' }] },
    fm: { etiqueta: 'Inundación de diseño', min: 50, max: 90, paso: 1, decimales: 0, unidad: '%' },
    dpm: { etiqueta: 'Caída de diseño', min: 100, max: 800, paso: 10, decimales: 0, unidad: 'Pa/m' },
    mat: { etiqueta: 'Superficie de la pieza', tipo: 'opciones', opciones: [{ valor: 'oxidado', texto: 'Oxidada' }, { valor: 'tratado', texto: 'Tratada' }, { valor: 'brillante', texto: 'Brillante' }], nota: 'el metal brillante se moja mal', ver: aleat },
    mar: { etiqueta: 'Margen sobre la altura', min: 0, max: 40, paso: 1, decimales: 0, unidad: '%' },
    kh: { etiqueta: 'HETP real frente a la regla', min: 60, max: 180, paso: 5, decimales: 0, unidad: '%' },
    fs: { etiqueta: 'Corrección por tensión superficial', min: 1, max: 2, paso: 0.1, decimales: 1, nota: 'en el agotamiento' },
    // el vacío
    intr: { etiqueta: 'Interno', tipo: 'opciones', columnas: 2, opciones: [{ valor: 'platos', texto: 'Platos' }, { valor: 'aleatorio', texto: 'Aleatorio' }, { valor: 'estructurado', texto: 'Estructurado' }, { valor: 'diseno', texto: 'Gasa, de diseño' }] },
    Ne: { etiqueta: 'Etapas de equilibrio, N', tipo: 'contador', min: 2, max: 16, menos: 'Una etapa menos', mas: 'Una etapa más', nota: 'contando el calderín' },
    pc: { etiqueta: 'Presión de la cima, p<sub>cima</sub>', min: 0.5, max: 10, paso: 0.05, formato: function (v) { return un(v, 2, 'kPa'); } },
    tmax: { etiqueta: 'Temperatura límite del calderín', min: 60, max: 120, paso: 1, decimales: 0, unidad: '°C' },
    res: { etiqueta: 'Líquido del calderín', tipo: 'opciones', opciones: [{ valor: 'carga', texto: 'Carga inicial' }, { valor: 'residuo', texto: 'Residuo final' }], nota: 'el residuo hierve más caliente' },
    dpo: { etiqueta: 'Caída de diseño del empaque', min: 40, max: 400, paso: 10, decimales: 0, unidad: 'Pa/m', ver: function (st) { return !enEscena('fondo-vacio') || st.intr === 'diseno'; } },
    hb: { etiqueta: 'HETP de la gasa', min: 0.1524, max: 0.6096, paso: 0.0127, decimales: 2, unidad: 'm', ver: function (st) { return enEscena('fondo-vacio') ? st.intr === 'diseno' : st.emb === 'Sulzer BX'; } },
    Vk: { etiqueta: 'Vapor de la cima', min: 50, max: 1000, paso: 25, decimales: 0, unidad: 'kg/h' },
    Ra: { etiqueta: 'Razón de reflujo, R<sub>D</sub>', min: 0.5, max: 10, paso: 0.5, decimales: 1 },
    emb: { etiqueta: 'Empaque', tipo: 'opciones', columnas: 2, opciones: [{ valor: 'Sulzer BX', texto: 'Sulzer BX' }, { valor: 'Flexipac 2Y', texto: 'Flexipac 2Y' }, { valor: 'Pall 25 mm', texto: 'Pall 25 mm' }, { valor: 'Pall 50 mm', texto: 'Pall 50 mm' }] },
    eo: { etiqueta: 'Eficiencia global de los platos, E<sub>o</sub>', min: 40, max: 90, paso: 1, decimales: 0, unidad: '%' },
    hwa: { etiqueta: 'Altura del vertedero, h<sub>w</sub>', min: 25, max: 60, paso: 5, decimales: 0, unidad: 'mm' },
    aha: { etiqueta: 'Orificios de los platos', min: 6, max: 14, paso: 0.5, decimales: 1, unidad: '%', nota: 'del área activa' }
  };
  var CL1 = ['pl', 'carga', 'liq', 'D', 'lt', 'hw', 'dh', 'ahR', 'ahS', 'bj', 'fr', 'emv', 'rr'];
  var CL2 = ['emp', 'De', 'ce', 'lie', 'pt', 'fm', 'dpm', 'mat', 'mar', 'kh', 'fs'];
  var CL3 = ['intr', 'Ne', 'pc', 'tmax', 'res', 'dpo', 'hb', 'Vk', 'Ra', 'emb', 'eo', 'hwa', 'aha'];

  /* ================= Dibujo en SVG, como texto ================= */
  function r1(x) { return Math.round(x * 10) / 10; }
  function atr(o) { var s = ''; for (var k in o) if (o[k] != null && o[k] !== '') s += ' ' + k + '="' + o[k] + '"'; return s; }
  function E(tag, a, inner) { return '<' + tag + atr(a) + (inner == null ? '/>' : '>' + inner + '</' + tag + '>'); }
  // un parche blanco detrás de un rótulo cuando la línea vertical xl le pasa por encima
  function parche(xl, x0, x1, y) { return xl > x0 - 3 && xl < x1 + 3 ? E('rect', { x: r1(xl - 4), y: r1(y - 14), width: 8, height: 19, fill: C.blanco }) : ''; }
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
  function recorte(ax, inner) { var id = 'pe-c' + (++nClip); return E('clipPath', { id: id }, E('rect', ax.marco)) + E('g', { 'clip-path': 'url(#' + id + ')' }, inner); }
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
  function pasoSim(titulo, texto, o) { return Object.assign({ titulo: titulo, texto: texto }, o); }

  /* ================= 1. El plato en operación ================= */
  var NOML = { arrastre: 'el arrastre pasa de 0,1', inundacion: 'el plato se inunda', bajante: 'el bajante se colma' };
  var NOMC = { arrastre: 'arrastre de 0,1', inundacion: 'inundación', bajante: 'colmado del bajante' };
  function ahDe(r) { return r.d.sec === 'r' ? r.s.ahR : r.s.ahS; }
  function platoTx(r) { return r.s.pl === 'mosto' ? 'El plato del mosto' : r.s.pl === 'cima' ? 'La cima' : r.s.pl === 'fondo' ? 'El fondo' : 'El plato 39'; }
  // lo que le pasa al plato con esta carga, de lo más grave a lo menos
  function males(r) {
    var h = r.h, o = [];
    if (h.inund > 1) o.push(['inunda', 'se inunda: el vapor va a <b>' + pct(h.inund) + '</b> de la velocidad de inundación y sube el líquido al plato de arriba']);
    var q = num(h.hb, 0) === num(h.hbLim, 0) ? 1 : 0, lleno = h.hb > r.s.lt + r.s.hw;
    if (h.colma > 1) o.push(['colma', (h.inund > 1 ? 'el bajante no da abasto' : 'se inunda por el bajante') + (lleno ? ': el líquido no cabe en los ' + met(r.s.lt / 1000) + ' que hay entre platos' : ': el líquido llega a <b>' + num(h.hb, q) + ' mm</b> y se admiten ' + num(h.hbLim, q))]);
    if (h.sost < 1) o.push(['llora', 'lloriquea: el vapor sale de los orificios a <b>' + num(h.vh, 1) + ' m/s</b> y hacen falta ' + num(h.vmin, 1) + ' para sostener el líquido']);
    if (h.inund <= 1 && h.psi > 0.1) o.push(['arrastra', 'arrastra demasiado: <b>' + num(h.psi, 2) + '</b> del líquido sube en gotas, y el tope es 0,1']);
    if (!o.length && h.tr < 3) o.push(['corre', 'deja el líquido solo <b>' + num(h.tr, 1) + ' s</b> en el bajante, y hacen falta 3 para que suelte el vapor']);
    if (!o.length && r.g.paso < 2.5) o.push(['paso', 'pide los orificios a <b>' + num(r.g.paso, 1) + '</b> diámetros uno de otro; por debajo de 2,5 los chorros se juntan']);
    return o;
  }
  function kpiPlato(r) {
    var h = r.h; return [
      { etiqueta: 'Inundación', valor: num(100 * h.inund, 0), unidad: '%', nota: num(h.vn, 2) + ' de ' + num(h.vnf, 2) + ' m/s en el área neta', alerta: h.inund > 1 },
      { etiqueta: 'Vapor en los orificios', valor: num(h.vh, 1), unidad: 'm/s', nota: 'lloriquea por debajo de ' + num(h.vmin, 1), alerta: h.sost < 1 },
      { etiqueta: 'Líquido en el bajante', valor: h.hb > r.s.lt + r.s.hw ? 'lleno' : num(h.hb, 0), unidad: h.hb > r.s.lt + r.s.hw ? '' : 'mm', nota: 'límite, ' + num(h.hbLim, 0) + ' mm', alerta: h.colma > 1 }];
  }
  var ventanaTx = function (r) {
    var L = r.lim, t = L.techo; if (L.lloriqueo > (L[t] || 99)) return 'Con esta geometría no hay carga que cumpla: lloriquea hasta ' + carga(L.lloriqueo) + ' y ' + NOML[t] + ' desde ' + carga(L[t]) + '.';
    return 'La carga puede ir de <b>' + num(100 * L.lloriqueo, 0) + ' a ' + carga(L[t]) + '</b>: por debajo lloriquea y por encima ' + NOML[t] + '.';
  };

  function vaporFi(h, g) { return Math.exp(-12.55 * Math.pow(h.QV / g.Aa * Math.sqrt(h.rG / (h.rL - h.rG)), 0.91)); }      // la espuma del dibujo
  var PLATO_CV = {
    titulo: 'El plato por dentro', tipo: 'canvas', ancha: true, vista: [440, 408], pausa: true, altoCel: 390,
    alt: 'Dos platos perforados de la columna, en corte y a escala. El líquido baja por el bajante de un lado, cruza el plato bajo la espuma y pasa el vertedero al bajante del otro lado. El vapor sube por los orificios. Con poco vapor caen gotas por los orificios; con mucho, la espuma crece y las gotas llegan al plato de arriba; con mucho líquido, el bajante se llena.',
    montar: function (cv, X) { this.X = X; this.p = []; this.az = D.azar(11); this.t = 0; },
    poner: function (r, modo, X) {
      var g = r.g, h = r.h, s = Math.min(300 / g.D, 372 / (1.66 * g.lt / 1000)), W = g.D * s, lt = g.lt / 1000 * s, o = this;
      var seg = g.D / 2 * (1 - Math.cos(g.th / 2)) * s, x0 = (440 - W) / 2, yA = 14 + 0.43 * lt, fi = entre(vaporFi(h, g), 0.12, 0.9);
      var hf = (h.hw0 || g.hw + h.how) / fi / 1000 * s, sube = entre((h.inund - 0.92) / 0.16, 0, 1);
      if (h.colma > 1) sube = Math.max(sube, entre((h.colma - 1) / 0.25, 0, 1));
      hf = Math.min(hf, lt * 0.93); hf += (lt - 3 - hf) * sube;
      this.G = { s: s, W: W, lt: lt, seg: seg, x0: x0, x1: x0 + W, yA: yA, yB: yA + lt, hf: Math.max(3, hf), hw: g.hw / 1000 * s, hap: g.hap / 1000 * s, hb: Math.min(h.hb / 1000 * s, lt + g.hw / 1000 * s), hbf: Math.min(h.hb / 500 * s, lt + g.hw / 1000 * s),
        inund: h.inund, sost: h.sost, vh: h.vh, vn: h.vn, vl: h.L / h.rL / g.lw, colma: h.colma, D: g.D, ltm: g.lt / 1000 };
      if (modo === 'entrar') { this.p = []; for (var i = 0; i < 90; i++) this.avanza(0.03); }
      else if (X.reducido() || modo === 'fijo') { this.p = []; for (i = 0; i < 90; i++) this.avanza(0.03); }
      this.pinta(X);
    },
    // los dos platos: el de arriba lleva el líquido hacia la derecha y el de abajo hacia la izquierda
    plato: function (k) { var G = this.G; return k === 0 ? { y: G.yA, xi: G.x0 + G.seg, xs: G.x1 - G.seg, d: 1 } : { y: G.yB, xi: G.x1 - G.seg, xs: G.x0 + G.seg, d: -1 }; },
    avanza: function (dt) {
      var G = this.G, az = this.az, P = this.p, k, q, n = P.length, L = G.x1 - G.x0 - 2 * G.seg, i;
      this.t += dt;
      // burbujas que suben por la espuma; gotas que saltan; gotas que se escurren
      var nb = 0, ng = 0, nl = 0; for (i = 0; i < n; i++) { if (P[i].c === 'b') nb++; else if (P[i].c === 'g') ng++; else nl++; }
      var qb = entre(Math.round(L * G.hf / 95), 14, 230), qg = Math.round(entre(8 + 95 * Math.pow(G.inund, 1.3), 4, 150)), ql = G.sost < 1 ? Math.round(entre(12 + 110 * (1 - G.sost), 12, 90)) : 0;
      for (i = 0; i < 8 && nb < qb; i++, nb++) { k = az() < 0.5 ? 0 : 1; q = this.plato(k); P.push({ c: 'b', k: k, x: G.x0 + G.seg + 4 + az() * (L - 8), y: q.y - 1, r: 1.3 + 2.4 * az(), v: 0.7 + 0.6 * az() }); }
      for (i = 0; i < 6 && ng < qg; i++, ng++) {
        k = az() < 0.45 ? 0 : 1; q = this.plato(k); var alto = (G.lt - G.hf) * entre(0.12 + 1.15 * G.inund * az(), 0.05, 1.6);
        P.push({ c: 'g', k: k, x: G.x0 + G.seg + 4 + az() * (L - 8), y: q.y - G.hf, vy: -Math.sqrt(2 * 260 * Math.max(4, alto)), vx: (az() - 0.5) * 16, r: 0.9 + 1.1 * az() });
      }
      for (i = 0; i < 4 && nl < ql; i++, nl++) { k = az() < 0.6 ? 0 : 1; q = this.plato(k); P.push({ c: 'l', k: k, x: G.x0 + G.seg + 6 + az() * (L - 12), y: q.y + 2 + az() * 6, vy: 10 + 20 * az(), r: 1.6 + az() }); }
      var vb = 40 + 90 * entre(G.vn / 2, 0.1, 1.6), vl = entre(G.vl * 3600 / 2.2, 0.3, 8) * 9;
      for (i = P.length - 1; i >= 0; i--) {
        var u = P[i]; q = this.plato(u.k);
        if (u.c === 'b') { u.y -= vb * u.v * dt; u.x += q.d * vl * dt; if (u.y < q.y - G.hf + u.r || u.x < G.x0 + G.seg + 3 || u.x > G.x1 - G.seg - 3) P.splice(i, 1); }
        else if (u.c === 'g') { u.vy += 260 * dt; u.y += u.vy * dt; u.x += u.vx * dt; if ((u.vy > 0 && u.y > q.y - G.hf) || (u.k === 1 && u.y < G.yA + 2) || u.y < 2 || u.x < G.x0 + 3 || u.x > G.x1 - 3) P.splice(i, 1); }
        else { u.vy += 420 * dt; u.y += u.vy * dt; if (u.k === 0 && u.y > G.yB - G.hf || u.y > 404) P.splice(i, 1); }
      }
    },
    pinta: function (X) {
      var c = X.ctx, G = this.G, o = this, k, q, x; if (!G) return;
      X.limpiar(); c.lineJoin = 'round'; c.lineCap = 'butt';
      var y1 = 8, y2 = 400, xL = G.x0, xR = G.x1;
      c.fillStyle = '#2C4358'; c.fillRect(xL, y1, G.W, y2 - y1);
      var liq = '#A9C6E2', esp = '#3E4C5A';
      c.save(); c.beginPath(); c.rect(xL, y1, G.W, y2 - y1); c.clip();
      // los bajantes: líquido claro y, encima, el que todavía suelta vapor
      var baj = function (x, w, piso, techo) { var a = Math.max(techo, piso - G.hbf), b = Math.max(techo, piso - G.hb); c.fillStyle = esp; c.fillRect(x, a, w, piso - a); c.fillStyle = G.colma > 1 ? '#E9B7A5' : liq; c.fillRect(x, b, w, piso - b); };
      baj(xL, G.seg, G.yA, y1); baj(xR - G.seg, G.seg, G.yB, G.yA - G.hw); baj(xL, G.seg, G.yB + G.lt, G.yB - G.hw);
      // la espuma
      for (k = 0; k < 2; k++) {
        q = this.plato(k); var a = Math.min(q.xi, q.xs), w = Math.abs(q.xs - q.xi), gr = c.createLinearGradient(0, q.y, 0, q.y - G.hf);
        gr.addColorStop(0, liq); gr.addColorStop(1, esp); c.fillStyle = gr; c.beginPath(); c.moveTo(a, q.y);
        for (x = 0; x <= w; x += 6) { var am = Math.min(3.2, 0.05 * G.hf); c.lineTo(a + x, q.y - G.hf + am * Math.sin(x / 9 + this.t * 6 + k) + 0.6 * am * Math.sin(x / 4.3 - this.t * 9)); }
        c.lineTo(a + w, q.y); c.closePath(); c.fill();
        // el líquido que pasa bajo el delantal
        c.fillStyle = liq; c.fillRect(q.d > 0 ? q.xi - 2 : q.xi - 6, q.y - Math.min(G.hap, G.hf), 8, Math.min(G.hap, G.hf));
        // y el que cae del vertedero al bajante
        var yv = q.y - G.hw - Math.min(6, 0.3 * (G.hf - G.hw > 0 ? G.hf - G.hw : 0)), fondo = k === 0 ? G.yB - G.hbf : y2; if (fondo > yv + 6) {
          c.strokeStyle = liq; c.lineWidth = entre(1.5 + G.vl * 3600 * 0.5, 2, 9); c.beginPath(); c.moveTo(q.xs, yv); c.quadraticCurveTo(q.xs + q.d * G.seg * 0.45, yv + 2, q.xs + q.d * G.seg * 0.5, Math.min(fondo, yv + 60)); c.lineTo(q.xs + q.d * G.seg * 0.5, fondo); c.stroke(); }
      }
      // burbujas, gotas y lloriqueo
      this.p.forEach(function (u) {
        c.beginPath(); c.arc(u.x, u.y, u.r, 0, 6.2832);
        if (u.c === 'b') { c.fillStyle = 'rgba(255,255,255,.88)'; c.fill(); } else if (u.c === 'g') { c.fillStyle = G.inund > 1 ? S3 : S1; c.fill(); } else { c.fillStyle = S3; c.fill(); }
      });
      c.restore();
      // el metal: cubiertas con sus orificios, vertederos, delantales y la pared
      c.strokeStyle = C.tinta; var nh = entre(Math.round((G.W - 2 * G.seg) / 11), 6, 34);
      for (k = 0; k < 2; k++) {
        q = this.plato(k); var xa = Math.min(q.xi, q.xs), L = Math.abs(q.xs - q.xi), dx = (L - 14) / nh; c.lineWidth = 3.2;
        c.beginPath(); c.moveTo(q.d > 0 ? xL : xa, q.y); c.lineTo(xa + 7, q.y); c.moveTo(xa + L - 7, q.y); c.lineTo(q.d > 0 ? xa + L : xR, q.y);
        for (var i = 0; i < nh; i++) { c.moveTo(xa + 7 + i * dx + 1.3, q.y); c.lineTo(xa + 7 + (i + 1) * dx - 1.3, q.y); }
        c.stroke(); c.lineWidth = 2.4;
        // el vertedero y, hacia abajo, el delantal de su bajante
        c.beginPath(); c.moveTo(q.xs, q.y - G.hw); c.lineTo(q.xs, k === 0 ? G.yB - G.hap : y2); c.stroke();
        if (k === 0) { c.beginPath(); c.moveTo(q.xi, y1); c.lineTo(q.xi, q.y - G.hap); c.stroke(); }
      }
      c.lineWidth = 3; c.beginPath(); c.moveTo(xL, y1); c.lineTo(xL, y2); c.moveTo(xR, y1); c.lineTo(xR, y2); c.stroke();
      // rótulos
      var F = X.fuente(14), FV = X.fuente(14, 600), t = function (s, x, y, al, f, col) { c.font = f || F; c.textAlign = al || 'left'; c.lineWidth = 4; c.strokeStyle = '#fff'; c.fillStyle = col || C.sec; c.strokeText(s, x, y); c.fillText(s, x, y); };
      var fle = function (x1, y1, x2, y2, col) { var a = Math.atan2(y2 - y1, x2 - x1); c.strokeStyle = c.fillStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2 - 5 * Math.cos(a), y2 - 5 * Math.sin(a)); c.stroke(); c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - 9 * Math.cos(a - 0.42), y2 - 9 * Math.sin(a - 0.42)); c.lineTo(x2 - 9 * Math.cos(a + 0.42), y2 - 9 * Math.sin(a + 0.42)); c.closePath(); c.fill(); };
      var xm = (xL + xR) / 2, ym = (G.yA + G.yB) / 2, lib = G.yB - G.hf - G.yA;
      fle(xm - 40, y2 - 2, xm - 40, y2 - 26, GR); fle(xm + 40, y2 - 2, xm + 40, y2 - 26, GR); t('vapor', xm, y2 - 8, 'center');
      if (xL > 58 && G.yA - y1 > 84) { fle(xL - 26, y1 + 8, xL - 26, y1 + 34, S1); t('líquido', xL - 8, y1 + 50, 'right', F, S1); }
      if (lib > 74) { c.save(); c.translate(xR - G.seg / 2 + 5, (G.yA + Math.max(G.yA + 60, G.yB - G.hbf)) / 2); c.restore(); }
      // la distancia entre platos, a la derecha
      var xd = xR + 14; c.strokeStyle = C.guia; c.lineWidth = 1.2; c.beginPath(); c.moveTo(xR + 5, G.yA); c.lineTo(xd + 6, G.yA); c.moveTo(xR + 5, G.yB); c.lineTo(xd + 6, G.yB); c.moveTo(xd, G.yA); c.lineTo(xd, G.yB); c.stroke();
      t(num(G.ltm, 2) + NB + 'm', xd + 5, ym + 5);
      if (xL > 58) { t('bajante', xL - 8, G.yB + 0.2 * G.lt + 6, 'right'); t('espuma', xL - 8, G.yA - Math.min(G.hf, 40) / 2 + 4, 'right'); t('delantal', xR + 5, G.yB + 0.2 * G.lt + 6); c.strokeStyle = C.guia; c.lineWidth = 1.2; c.beginPath(); c.moveTo(xR + 12, G.yB + 0.2 * G.lt - 7); c.lineTo(xR + 12, G.yB + 9); c.lineTo(xR - G.seg + 3, G.yB - G.hap - 8); c.stroke(); }
      var es = G.inund > 1 ? 'inundado' : G.colma > 1 ? 'bajante colmado' : G.sost < 1 ? 'lloriquea' : ''; if (es) t(es, xm, lib > 40 ? G.yA + 24 : G.yA - 8 + 0, 'center', X.fuente(16, 600), C.alerta);
    },
    cuadro: function (dt, r, X) { this.avanza(Math.min(dt, 0.05)); this.pinta(X); }
  };
  var LIMITES = grafica({
    titulo: 'Los límites del plato', vista: [380, 400], altoCel: 360,
    alt: 'La carga a la que se alcanza cada límite del plato, en barras: el lloriqueo como piso y el arrastre, la inundación y el colmado del bajante como techos. Una línea vertical marca la carga de ahora.',
    dib: function (r) {
      var L = r.lim, f = r.s.carga / 100, F = [['lloriqueo', 'lloriqueo', S3], ['arrastre', 'arrastre de 0,1', S1], ['inundacion', 'inundación', S1], ['bajante', 'bajante colmado', S2]];
      var mx = Math.max(f, 1.2) * 1.12; F.forEach(function (q) { if (isFinite(L[q[0]])) mx = Math.max(mx, Math.min(L[q[0]] * 1.12, Math.max(4, 1.3 * f))); });
      mx = arriba(100 * mx, 4) / 100;
      var a = this.ax = ejes({ x0: 20, x1: 360, y0: 44, y1: 350, xa: 0, xb: 100 * mx, ya: 0, yb: 4, yt: [], nx: 4, xl: 'carga, % de la de diseño' }), h = TX(20, 22, 'lo que admite el plato con este reflujo', 'f-t') + a.svg, dy = (350 - 44) / 4;
      var hv = '';
      F.forEach(function (q, i) {
        var y = 44 + dy * i, v = L[q[0]], x = a.X(100 * Math.min(isFinite(v) ? v : mx, mx)), piso = q[0] === 'lloriqueo', fuera = isFinite(v) && (piso ? f < v : f > v);
        h += RC(piso ? a.o.x0 : x, y + 27, piso ? x - a.o.x0 : a.o.x1 - x, 24, { fill: fuera ? '#8C4F36' : '#3D4043' });
        if (isFinite(v) && v <= mx) h += LN(x, y + 22, x, y + 56, { stroke: q[2], 'stroke-width': 3 });
        hv += parche(a.X(100 * f), 24, 24 + 7 * q[1].length, y + 18) + parche(a.X(100 * f), isFinite(v) ? 318 : 296, 358, y + 18) + TX(24, y + 18, q[1], 'f-t') + TX(358, y + 18, isFinite(v) ? carga(v) : 'no llega', 'f-v', 'end', col(fuera ? C.alerta : C.tinta));
      });
      h += LN(a.X(100 * f), 40, a.X(100 * f), 350, { stroke: C.tinta, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }) + hv + punto(a.X(100 * f), 350, 6);
      return h;
    }
  });
  var LUGARES = { cima: 'El vapor de la cima lleva 80 % de etanol, a 73,7 kPa.', p39: 'Es el último plato de la rectificación, a 102,3 kPa.', fondo: 'Es el plato 43, sobre el rehervidor, a 105,7 kPa.', mosto: 'Es el fondo de la columna que agota un mosto, de 1,40 m de diámetro, con mucho más líquido que vapor.' };
  var DATOS_PL = ['pl', 'carga', 'liq', 'D', 'lt', 'hw', 'dh', 'ahR', 'ahS', 'bj'];
  /* Los pasos del plato, que comparten tres escenas */
  function pGeo(r) {
    var g = r.g, s = r.s; return pasoSim('Las áreas del plato', 'El bajante es un segmento del círculo. El área neta es la de la columna menos un bajante; la activa, menos los dos.', {
      ec: 'A_d = \\frac{D^2}{8}(\\theta-\\sin\\theta) \\qquad l_w = D\\,\\sin\\frac{\\theta}{2} \\qquad A_n = A_c - A_d \\qquad A_a = A_c - 2A_d',
      num: 'A_c = ' + kn(g.Ac, 4) + '\\ \\mathrm{m^2} \\qquad A_d = ' + kn(g.Ad, 4) + ' \\qquad A_n = ' + kn(g.An, 4) + ' \\qquad A_a = ' + kn(g.Aa, 4) + ' \\\\ A_h = ' + kn(g.ah, 3) + '\\times ' + kn(g.Aa, 4) + ' = ' + kn(g.Ah, 5) + '\\ \\mathrm{m^2} \\qquad l_w = ' + kn(g.lw, 3) + '\\ \\mathrm{m}',
      res: g.paso > 0 ? 'Son unos ' + num(g.nh, 0) + ' orificios, separados ' + num(g.paso, 1) + ' diámetros.' + (g.paso < 2.5 ? ' El paso recomendado va de 2,5 a 4.' : '') : 'Los orificios no caben entre las franjas ciegas.', libro: L36('eq-pl-segmento', 'Libro, ecuación 36.6') });
  }
  function pFlv(r) {
    var h = r.h; return pasoSim('El parámetro de flujo y el factor de Fair', 'El parámetro de flujo mide cuánto líquido baja por cada kilogramo de vapor. El ajuste de la carta de Fair vale con orificios de 10 % del área activa; con menos, F<sub>A</sub> lo corrige.', {
      ec: 'F_{\\text{LV}} = \\frac{\\dot m_L}{\\dot m_V}\\sqrt{\\frac{\\rho_V}{\\rho_L}} \\qquad K_{\\text{SB},f} = \\left[0{,}0105 + 8{,}127\\times10^{-4}\\,l_t^{0{,}755}\\,e^{-1{,}463\\,F_{\\text{LV}}^{0{,}842}}\\right]F_A',
      num: 'F_{\\text{LV}} = \\frac{' + kn(h.L, 4) + '}{' + kn(h.V, 4) + '}\\sqrt{\\frac{' + kn(h.rG, 4) + '}{' + kn(h.rL, 1) + '}} = ' + kn(h.FLV, 4) + ' \\\\ K_{\\text{SB},f} = ' + kn(h.K0, 4) + '\\times ' + kn(h.FA, 2) + ' = ' + kn(h.K, 4) + '\\ \\mathrm{m/s}', libro: L36('eq-pl-fair', 'Libro, ecuación 36.2') });
  }
  function pInund(r) {
    var h = r.h; return pasoSim('La fracción de inundación', 'La velocidad de inundación depende también de las densidades y de la tensión superficial, σ, en mN/m. Se compara con la del vapor en el área neta.', {
      ec: 'v_{\\text{nf}} = K_{\\text{SB},f}\\left(\\frac{\\sigma}{20}\\right)^{0{,}2}\\sqrt{\\frac{\\rho_L-\\rho_V}{\\rho_V}} \\qquad v_n = \\frac{Q_V}{A_n}',
      num: 'v_{\\text{nf}} = ' + kn(h.K, 4) + '\\left(\\frac{' + kn(h.sig, 2) + '}{20}\\right)^{0{,}2}\\sqrt{\\frac{' + kn(h.rL - h.rG, 1) + '}{' + kn(h.rG, 4) + '}} = ' + kn(h.vnf, 2) + '\\ \\mathrm{m/s} \\\\ v_n = \\frac{' + kn(h.QV, 4) + '}{' + kn(r.g.An, 4) + '} = ' + kn(h.vn, 2) + '\\ \\mathrm{m/s} \\qquad \\frac{v_n}{v_{\\text{nf}}} = ' + kn(h.inund, 3), res: 'El plato trabaja a <b>' + pct(h.inund) + '</b> de la inundación.', libro: L36('exm-pl-inundacion', 'Libro, ejemplo 36.1') });
  }
  function pLlora(r) {
    var h = r.h, g = r.g; return pasoSim('El lloriqueo', 'La cresta sobre el vertedero sale de la fórmula de Francis. Con ella y el vertedero, K<sub>2</sub> da la velocidad mínima en los orificios que sostiene el líquido, según Eduljee.', {
      ec: 'h_{\\text{ow}} = 750\\left(\\frac{\\dot m_L}{\\rho_L\\,l_w}\\right)^{2/3} \\qquad v_{h,\\text{mín}} = \\frac{K_2 - 0{,}90\\,(25{,}4-d_h)}{\\rho_V^{0{,}5}}',
      num: 'h_{\\text{ow}} = ' + kn(h.how, 1) + '\\ \\mathrm{mm} \\qquad K_2(' + kn(g.hw + h.how, 1) + ') = ' + kn(h.K2, 2) + ' \\\\ v_{h,\\text{mín}} = \\frac{' + kn(h.K2, 2) + ' - 0{,}90\\times ' + kn(25.4 - g.dh, 1) + '}{\\sqrt{' + kn(h.rG, 4) + '}} = ' + kn(h.vmin, 1) + '\\ \\mathrm{m/s} \\qquad v_h = \\frac{' + kn(h.QV, 4) + '}{' + kn(g.Ah, 5) + '} = ' + kn(h.vh, 1) + '\\ \\mathrm{m/s}',
      res: (h.sost < 1 ? 'El vapor va más despacio que el mínimo: <b>el plato lloriquea</b>.' : 'El vapor lleva ' + num(h.sost, 2) + ' veces la velocidad mínima.') + (h.how < 6 ? ' La cresta mide menos de 6 mm, y para repartir el líquido conviene un vertedero dentado.' : ''), libro: L36('exm-pl-lloriqueo', 'Libro, ejemplo 36.3') });
  }
  function pCaida(r) {
    var h = r.h, g = r.g; return pasoSim('La caída de presión', 'El vapor pierde presión en los orificios secos y en el líquido que atraviesa, y hay además una parte residual. Las tres se suman en milímetros de líquido.', {
      ec: 'h_t = \\underbrace{51\\left(\\frac{v_h}{C_0}\\right)^2\\frac{\\rho_V}{\\rho_L}}_{h_d} + (h_w + h_{\\text{ow}}) + \\underbrace{\\frac{12\\,500}{\\rho_L}}_{h_r} \\qquad \\Delta p_t = 9{,}81\\times10^{-3}\\,h_t\\,\\rho_L',
      num: 'h_t = ' + kn(h.hd, 1) + ' + (' + kn(g.hw, 0) + ' + ' + kn(h.how, 1) + ') + ' + kn(h.hr, 1) + ' = ' + kn(h.ht, 1) + '\\ \\mathrm{mm} \\qquad \\Delta p_t = ' + kn(h.dP, 0) + '\\ \\mathrm{Pa}', res: 'C<sub>0</sub> = ' + num(h.C0, 3) + ', con orificios de ' + num(g.dh, 1) + ' mm en lámina de 3 mm.', libro: L36('exm-pl-caida', 'Libro, ejemplo 36.4') });
  }
  function pBajante(r) {
    var h = r.h, g = r.g; return pasoSim('El bajante', 'El líquido sube en el bajante lo que haga falta para vencer la caída del plato, el líquido que ya hay sobre él y la salida por la luz. No debe pasar de la mitad de la distancia entre platos más el vertedero.', {
      ec: 'h_b = (h_w + h_{\\text{ow}}) + h_t + h_{\\text{dc}} \\le \\tfrac12(l_t + h_w) \\qquad h_{\\text{dc}} = 166\\left(\\frac{\\dot m_L}{\\rho_L A_m}\\right)^2',
      num: 'h_b = ' + kn(g.hw + h.how, 1) + ' + ' + kn(h.ht, 1) + ' + ' + kn(h.hdc, 1) + ' = ' + kn(h.hb, 0) + '\\ \\mathrm{mm} \\qquad \\tfrac12(l_t + h_w) = ' + kn(h.hbLim, 0) + '\\ \\mathrm{mm}', res: 'El líquido se queda ' + num(h.tr, 1) + ' s en el bajante; el mínimo es 3 s.', libro: L36('exm-pl-bajante', 'Libro, ejemplo 36.5') });
  }
  function pPsi(r) {
    var h = r.h; return pasoSim('El arrastre', 'La carta del arrastre da la fracción del líquido que sube en gotas, ψ, con el parámetro de flujo y la fracción de inundación. Con más de 0,1 la eficiencia cae.', {
      res: h.inund > 0.9 ? 'La carta llega a 90 % de la inundación, donde ψ = ' + num(M.psi(h.FLV, 0.9), 3) + '; el plato va a ' + pct(h.inund) + '.' : h.inund < 0.3 ? 'La carta empieza en 30 % de la inundación, donde ψ = ' + num(h.psi, 3) + '. El plato, a ' + pct(h.inund) + ', arrastra menos.' : 'ψ = <b>' + num(h.psi, 3) + '</b>, leído a ' + pct(h.inund) + ' de la inundación.', libro: L36('eq-pl-psi', 'Libro, ecuación 36.21') });
  }
  var B1 = { pl: 'cima', liq: 1, D: 0.8, lt: 609.6, hw: 50, dh: 5, ahR: 8, bj: 12 };
  var PLATO_ESC = {
    id: 'plato', titulo: 'El plato en operación', corto: 'Plato',
    pregunta: '¿Qué límite aparece primero cuando la planta baja o sube la carga?',
    controles: ['pl', 'carga', 'ahR', 'ahS'], mas: ['liq', 'D', 'lt', 'hw', 'dh', 'bj'], datos: DATOS_PL,
    info: function (r) { return LUGARES[r.s.pl] + ' La cresta mide ' + num(r.h.how, 1) + ' mm' + (r.h.inund > 1 || r.h.colma > 1 ? '.' : ' y el plato pierde ' + num(r.h.dP, 0) + ' Pa.'); },
    kpis: kpiPlato,
    veredicto: function (r) {
      var m = males(r); if (m.length) return { alerta: true, html: platoTx(r) + ' ' + m[0][1] + (m[1] ? '. Además, ' + m[1][1] : '') + '.' };
      return { alerta: false, html: platoTx(r) + ' trabaja bien. ' + ventanaTx(r) };
    },
    prediccion: {
      base: Object.assign({ carga: 100 }, B1), llevar: Object.assign({ carga: 60 }, B1),
      pregunta: function (rb) { return 'La cima trabaja al ' + pct(rb.h.inund) + ' de la inundación. Si la planta baja la producción a 60 %, ¿qué hace el plato?'; },
      opciones: ['Sigue bien: le sobra margen', 'Lloriquea', 'Se le llena el bajante'],
      instruccion: 'Baje la carga a 60 % y mire los orificios.',
      cumple: function (st) { return st.carga === 60 && comoEn(st, B1); },
      correcta: function (rn) { return rn.h.colma > 1 ? 2 : rn.h.sost < 1 ? 1 : 0; },
      explica: function (rn) { return 'El vapor de los orificios baja a ' + num(rn.h.vh, 1) + ' m/s y hacen falta ' + num(rn.h.vmin, 1) + '. El margen que le sobra a este plato está arriba, lejos de la inundación. Abajo solo puede bajar hasta ' + carga(rn.lim.lloriqueo) + '.'; }
    },
    figuras: [PLATO_CV, LIMITES],
    calculo: function (r) {
      return { intro: 'Con la geometría y los flujos se revisan, uno por uno, los cinco límites del plato: la inundación, el lloriqueo, el colmado del bajante, su tiempo de residencia y el arrastre.', pasos: [pGeo(r), pFlv(r), pInund(r), pLlora(r), pCaida(r), pBajante(r), pPsi(r)],
        libro: [L36('sec-pl-ventana', 'Sección 36.2, La ventana de operación'), L36('tbl-pl-hidraulica', 'Tabla 36.4, la revisión hidráulica'), L36('sec-pl-lloriqueo', 'Sección 36.5, El lloriqueo'), L36('sec-pl-bajante', 'Sección 36.7, El bajante y el arrastre')] };
    }
  };

  /* ================= 2. La ventana de operación ================= */
  var VENTANA = grafica({
    titulo: 'Vapor y líquido que admite el plato', ancha: true, vista: [430, 400], altoCel: 380,
    alt: 'El caudal de vapor contra el de líquido en el plato, con sus límites: la inundación, el arrastre de 0,1 y el colmado del bajante por arriba, y el lloriqueo por abajo. La zona blanca es la ventana de operación. Una recta desde el origen es la línea de operación, con el punto de la carga de ahora.',
    dib: function (r) {
      var v = r.vent, h = r.h, d = r.d, s = r.s, Lm = r.Lmax, f = s.carga / 100, L = r.lim, i;
      var techo = v.L.map(function (_, j) { var t = Infinity; ['arrastre', 'inundacion', 'bajante'].forEach(function (k) { if (isFinite(v[k][j])) t = Math.min(t, v[k][j]); }); return t; });
      var a = this.ax = ejes({ x0: 50, x1: 414, y0: 74, y1: 354, xa: 0, xb: Lm, ya: 0, yb: arriba(Math.max(1.2 * h.V, 1.3 * Math.min(6, L[L.techo] || 2) * d.V), 5), nx: 5, ny: 5, xl: 'líquido que baja, kg/s' });
      var P = function (k) { return v.L.map(function (l, j) { return [a.X(l), a.Y(v[k][j])]; }); }, y0 = a.Y(0), yt = a.o.y0 - 4, g = '';
      // lo que queda fuera de la ventana, en tono de alerta; donde el piso pasa del techo no hay ventana
      var top = v.L.map(function (l, j) { return [a.X(l), Math.max(yt, a.Y(Math.min(techo[j], 1e9)))]; }), bot = v.L.map(function (l, j) { return [a.X(l), a.Y(v.lloriqueo[j])]; });
      g += RC(a.o.x0, a.o.y0 - 1, a.o.x1 - a.o.x0, a.o.y1 - a.o.y0 + 1, { fill: '#483C37' });
      var dentro = []; v.L.forEach(function (l, j) { if (techo[j] > v.lloriqueo[j]) dentro.push(j); });
      var fin = []; if (dentro.length) { i = dentro[dentro.length - 1]; if (i < v.L.length - 1 && isFinite(techo[i]) && isFinite(techo[i + 1])) { var u0 = techo[i] - v.lloriqueo[i], u1 = techo[i + 1] - v.lloriqueo[i + 1], w = u0 / (u0 - u1); fin = [[a.X(v.L[i] + w * (v.L[i + 1] - v.L[i])), a.Y(v.lloriqueo[i])]]; } }      // donde se cierra la ventana
      if (dentro.length > 1) g += PA(poly(dentro.map(function (j) { return top[j]; }).concat(fin,dentro.slice().reverse().map(function (j) { return bot[j]; }))) + 'Z', { fill: C.blanco });
      var xt = a.o, rj = ''; // la retícula encima del tono
      for (i = 1; i < 6; i++) { var yy = a.o.dy * i; if (yy <= a.o.yb) rj += LN(xt.x0, a.Y(yy), xt.x1, a.Y(yy), { class: 'f-rej' }); }
      g += rj + trazo(P('diseno'), { stroke: S1, 'stroke-width': 1.8, 'stroke-dasharray': '7 5' }) + trazo(P('inundacion'), { stroke: S1, 'stroke-width': 3 }) + trazo(P('arrastre'), { stroke: S1, 'stroke-width': 2.4, 'stroke-dasharray': '2 4' }) + trazo(P('bajante'), { stroke: S2, 'stroke-width': 3 }) + trazo(P('lloriqueo'), { stroke: S3, 'stroke-width': 3 });
      if (v.L6 < Lm) g += LN(a.X(v.L6), a.o.y0, a.X(v.L6), a.o.y1, { stroke: C.guia, 'stroke-width': 1.4, 'stroke-dasharray': '3 4' });
      // la línea de operación: el mismo líquido por kilogramo de vapor
      var kk = d.L * s.liq / d.V, Vf = Math.min(a.o.yb, Lm / kk); g += LN(a.X(0), y0, a.X(Vf * kk), a.Y(Vf), { stroke: C.tinta, 'stroke-width': 1.6 });
      var hh = TX(12, 18, 'vapor que sube, kg/s', 'f-t') + leyenda(12, 42, [[S1, 'inundación', null, 104], [S1, 'a ' + pct(s.fr / 100), '7 5', 76], [S1, 'arrastre de 0,1', '2 4', 128]]) + leyenda(12, 62, [[S2, 'bajante', null, 82], [S3, 'lloriqueo', null, 92], [C.tinta, 'línea de operación', null, 140]]) + a.svg + recorte(a, g);
      [['lloriqueo', S3], [L.techo, L.techo === 'bajante' ? S2 : S1]].forEach(function (q) { var u = L[q[0]]; if (isFinite(u) && u * d.V <= a.o.yb && u * d.L * s.liq <= Lm) hh += aro(a.X(u * d.L * s.liq), a.Y(u * d.V), q[1], 5); });
      hh += punto(a.X(h.L), a.Y(h.V));
      if (v.L6 < 0.9 * Lm) { var der = a.X(v.L6) < 260; hh += TX(a.X(v.L6) + (der ? 5 : -5), a.o.y1 - 8, 'cresta de 6 mm', 'f-ts f-halo', der ? null : 'end'); }
      return hh;
    },
    leer: function (r, x) {
      var a = this.ax, l = entre(a.inv(x), 0, a.o.xb), v = r.vent, f = function (k) { return M.interp(v.L, v[k], l); }, q = [];
      [['inundacion', 'inundación', S1], ['bajante', 'bajante', S2], ['lloriqueo', 'lloriqueo', S3]].forEach(function (z) { var y = f(z[0]); if (isFinite(y)) q.push([z[2], z[1] + ', ' + un(y, 2, 'kg/s')]); });
      return lectura(a, x, un(l, 2, 'kg/s') + ' de líquido', q);
    }
  });
  function rangos(r) {     // los tres platos de la columna, o el del mosto
    if (r.s.pl === 'mosto') return [['mosto', 'mosto', r.lim]];
    return [['cima', 'cima'], ['p39', 'plato 39'], ['fondo', 'fondo']].map(function (q) { return [q[0], q[1], q[0] === r.s.pl ? r.lim : M.calcular(Object.assign({}, r.s, { pl: q[0] })).lim]; });
  }
  function rangoCol(r) {
    var R = rangos(r), a = R.slice().sort(function (x, y) { return y[2].lloriqueo - x[2].lloriqueo; })[0], b = R.slice().sort(function (x, y) { return x[2][x[2].techo] - y[2][y[2].techo]; })[0];
    return { lo: a[2].lloriqueo, hi: b[2][b[2].techo], plo: a, phi: b, t: b[2].techo };
  }
  var RANGO_G = grafica({
    titulo: 'El rango de la columna', vista: [380, 400], altoCel: 340, tituloDe: function (r) { return r.s.pl === 'mosto' ? 'El rango del plato' : 'El rango de la columna'; },
    alt: 'Las cargas entre las que trabaja bien cada plato, en barras, y la franja que comparten los tres. La columna solo puede ir por esa franja.',
    dib: function (r) {
      var R = rangos(r), k = rangoCol(r), f = r.s.carga / 100, mx = arriba(100 * Math.max(1.2, 1.06 * f, Math.min(4, 1.05 * Math.max.apply(null, R.map(function (q) { return q[2][q[2].techo]; })))), 4), n = R.length;
      var a = this.ax = ejes({ x0: 20, x1: 360, y0: 52, y1: 350, xa: 0, xb: mx, ya: 0, yb: 1, yt: [], nx: 4, xl: 'carga, % de la de diseño' }), h = (n > 1 ? '' : TX(20, 34, 'el plato del fondo', 'f-t')) + a.svg, dy = 290 / n, hv = '';
      if (k.hi > k.lo) h += RC(a.X(100 * k.lo), 52, a.X(Math.min(mx, 100 * k.hi)) - a.X(100 * k.lo), 298, { fill: '#4A5220' });
      R.forEach(function (q, i) {
        var y = 52 + dy * i + (dy - 54) / 2, lo = 100 * q[2].lloriqueo, hi = 100 * q[2][q[2].techo], sel = q[0] === r.s.pl;
        hv += parche(a.X(100 * f), 24, 24 + 7.5 * q[1].length, y + 14) + parche(a.X(100 * f), 276, 358, y + 14) + TX(24, y + 14, q[1], sel ? 'f-v' : 'f-t');
        if (hi > lo) { h += RC(a.X(lo), y + 22, a.X(Math.min(hi, mx)) - a.X(lo), 22, { fill: sel ? S1 : '#A9BDD6' }); hv += TX(358, y + 14, num(lo, 0) + ' a ' + num(hi, 0) + NB + '%', sel ? 'f-v' : 'f-t', 'end'); }
        else hv += TX(358, y + 14, 'sin rango', 'f-v', 'end', col(C.alerta));
      });
      if (n > 1) h += TX(20, 34, k.hi > k.lo ? 'la columna: ' + num(100 * k.lo, 0) + ' a ' + num(100 * k.hi, 0) + NB + '%' : 'ninguna carga les sirve a los tres', 'f-v');
      h += LN(a.X(100 * f), 50, a.X(100 * f), 350, { stroke: C.tinta, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }) + hv + punto(a.X(100 * f), 350, 6);
      return h;
    }
  });
  var B2 = { pl: 'cima', liq: 1, D: 0.8, lt: 609.6, hw: 50, dh: 5, bj: 12 };
  var VENTANA_ESC = {
    id: 'ventana', titulo: 'La ventana de operación', corto: 'Ventana',
    pregunta: '¿Cuánto puede bajar y subir la producción con el mismo reflujo?',
    controles: ['pl', 'ahR', 'ahS', 'lt', 'hw'], mas: ['carga', 'liq', 'D', 'dh', 'bj'], datos: DATOS_PL,
    info: function (r) { var k = rangoCol(r); return r.s.pl === 'mosto' ? 'Con tanto líquido, el bajante pesa más que en los platos de la columna de etanol.' : k.hi > k.lo ? k.plo[0] === k.phi[0] ? 'En la columna completa, ' + M.PLATO[k.plo[0]].nom + ' pone el piso y el techo.' : 'En la columna completa, el piso lo pone ' + M.PLATO[k.plo[0]].nom + ' y el techo, ' + M.PLATO[k.phi[0]].nom + '.' : 'Los tres platos no coinciden en ninguna carga.'; },
    kpis: function (r) {
      var L = r.lim, f = r.s.carga / 100, hi = L[L.techo]; return [
        { etiqueta: 'Carga mínima', valor: num(100 * L.lloriqueo, 0), unidad: '%', nota: 'por debajo lloriquea', alerta: f < L.lloriqueo },
        { etiqueta: 'Carga máxima', valor: num(100 * hi, 0), unidad: '%', nota: 'la pone ' + { arrastre: 'el arrastre', inundacion: 'la inundación', bajante: 'el bajante' }[L.techo], alerta: f > hi },
        { etiqueta: 'Relación de operación', valor: hi > L.lloriqueo ? num(hi / L.lloriqueo, 1) : 'no hay', unidad: hi > L.lloriqueo ? 'a 1' : '', nota: 'de la carga máxima a la mínima', alerta: hi <= L.lloriqueo }];
    },
    veredicto: function (r) {
      var L = r.lim, f = r.s.carga / 100, hi = L[L.techo];
      if (hi <= L.lloriqueo) return { alerta: true, html: 'Este plato no tiene ventana: cuando el vapor alcanza a sostener el líquido, ' + NOML[L.techo] + '.' };
      if (f < L.lloriqueo) return { alerta: true, html: 'Con ' + carga(f) + ' de carga el plato está debajo del piso: lloriquea con menos de <b>' + carga(L.lloriqueo) + '</b>.' };
      if (f > hi) return { alerta: true, html: 'Con ' + carga(f) + ' de carga el plato está sobre el techo: ' + NOML[L.techo] + ' desde <b>' + carga(hi) + '</b>.' };
      var a = f - L.lloriqueo, b = hi - f; return { alerta: false, html: 'El plato está más cerca del ' + (a < b ? 'piso' : 'techo') + ': la carga puede bajar <b>' + plural(Math.round(100 * a), 'punto', 'puntos') + '</b> y subir ' + num(100 * b, 0) + '. Arriba manda ' + { arrastre: 'el arrastre', inundacion: 'la inundación', bajante: 'el bajante' }[L.techo] + '.' };
    },
    prediccion: {
      base: Object.assign({ ahR: 8, carga: 100 }, B2), llevar: Object.assign({ ahR: 12, carga: 100 }, B2),
      pregunta: function () { return 'Los orificios de la rectificación pasan de 8 a 12 % del área activa. ¿Qué le pasa a la ventana de la cima?'; },
      opciones: ['El piso sube mucho y el techo, poco', 'El piso baja y el techo sube mucho', 'No cambia: la inundación va con el área neta'],
      instruccion: 'Suba los orificios de la rectificación a 12 % y compare las dos cargas.',
      cumple: function (st) { return st.ahR === 12 && comoEn(st, B2); },
      correcta: function (rn, rb) { var a = rn.lim.lloriqueo / rb.lim.lloriqueo - 1; return a > 0.05 ? 0 : a < -0.05 ? 1 : 2; },
      explica: function (rn, rb) { return 'El mínimo pasa de ' + carga(rb.lim.lloriqueo) + ' a ' + carga(rn.lim.lloriqueo) + ', porque el mismo vapor sale más despacio por más orificios. El máximo pasa de ' + carga(rb.lim[rb.lim.techo]) + ' a ' + carga(rn.lim[rn.lim.techo]) + '. Con más orificios se pierde menos presión y se gana poca capacidad, a cambio del rango.'; }
    },
    figuras: [VENTANA, RANGO_G],
    calculo: function (r) {
      var L = r.lim, s = r.s, P = [pasoSim('La línea de operación', 'Con el reflujo fijo, el vapor y el líquido suben y bajan juntos. La carga, f, multiplica los dos caudales de diseño, y F<sub>LV</sub> no cambia.', {
        ec: '\\dot m_V = f\\,\\dot m_{V,0} \\qquad \\dot m_L = f\\,\\dot m_{L,0}', num: '\\dot m_{V,0} = ' + kn(r.d.V, 4) + '\\ \\mathrm{kg/s} \\qquad \\dot m_{L,0} = ' + kn(r.d.L * s.liq, 4) + '\\ \\mathrm{kg/s} \\qquad F_{\\text{LV}} = ' + kn(r.h.FLV, 4), libro: L36('sec-pl-ventana', 'Libro, sección 36.2') })];
      P.push(pFlv(r)); P.push(pInund(r)); P.push(pLlora(r));
      P.push(pasoSim('La carga del lloriqueo', 'La velocidad en los orificios baja con f; la cresta, con f elevado a 2/3. La carga mínima es la que las iguala, y sale por tanteo.', { ec: 'f\\,v_h = \\frac{K_2(h_w + f^{2/3}h_{\\text{ow}}) - 0{,}90\\,(25{,}4-d_h)}{\\rho_V^{0{,}5}}', num: 'f_{\\text{mín}} = ' + kn(L.lloriqueo, 3), res: 'El plato lloriquea por debajo de <b>' + carga(L.lloriqueo) + '</b> de la carga de diseño.', libro: L36('eq-pl-rango', 'Libro, ecuación 36.12') }));
      P.push(pBajante(r));
      P.push(pasoSim('Los techos', 'La inundación crece en proporción a f. El arrastre y el bajante se tantean con sus propias ecuaciones. Manda el que llega primero.', { res: 'Inundación a ' + carga(L.inundacion) + '; bajante colmado a ' + carga(L.bajante) + '; arrastre de 0,1 ' + (isFinite(L.arrastre) ? 'a ' + carga(L.arrastre) : 'fuera de la carta') + '. Manda ' + (L.techo === 'inundacion' ? 'la inundación' : L.techo === 'bajante' ? 'el bajante' : 'el arrastre') + '.', libro: L36('fig-pl-ventana', 'Libro, figura 36.2') }));
      return { intro: 'La ventana es la zona entre el lloriqueo y el primero de los techos. Cada límite se busca con la misma cuenta del plato, moviendo el vapor hasta que la condición se cumple.', pasos: P,
        libro: [L36('fig-pl-ventana', 'Figura 36.2, la ventana de la cima y la del fondo'), L36('sec-pl-lloriqueo', 'Sección 36.5, El lloriqueo'), L36('sec-pl-rango', 'Sección 36.13.4, La ampliación del rango')] };
    }
  };

  /* ================= 3. El diámetro ================= */
  var FLX = []; (function () { for (var i = 0; i <= 40; i++) FLX.push(0.008 * Math.pow(1.6 / 0.008, i / 40)); })();
  var FAIR = grafica({
    titulo: 'La carta de Fair', ancha: true, vista: [430, 400], altoCel: 370,
    alt: 'El factor de capacidad en la inundación contra el parámetro de flujo, en escala logarítmica, con una curva por distancia entre platos. Un punto marca el vapor del plato y un círculo, en la curva, el vapor que lo inunda.',
    dib: function (r) {
      var h = r.h, a = this.ax = ejes({ x0: 56, x1: 372, y0: 40, y1: 346, xa: 0.008, xb: 1.6, ya: 0.02, yb: 0.2, logX: true, logY: true, xt: [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1], yt: [0.02, 0.03, 0.05, 0.1, 0.2], xl: 'parámetro de flujo, ' + sb('F', 'LV') }), g = '', et = '';
      LTS.forEach(function (q) { var sel = q.valor === r.s.lt; g += PA(poly(FLX.map(function (x) { return [a.X(x), a.Y(M.Kfair(x, q.valor))]; })), { stroke: sel ? S1 : C.guia, 'stroke-width': sel ? 3.2 : 1.6 }); });
      var yv = LTS.map(function (q) { return { y: a.Y(M.Kfair(1.6, q.valor)) + 5, q: q }; }); for (var i = 1; i < yv.length; i++) yv[i].y = Math.min(yv[i].y, yv[i - 1].y - 17);
      yv.forEach(function (z) { et += TX(378, z.y, z.q.texto, z.q.valor === r.s.lt ? 'f-v' : 'f-ts', null, z.q.valor === r.s.lt ? col(S1) : null); });
      var x = entre(h.FLV, 0.0082, 1.55), yo = a.Y(entre(h.cap, 0.0204, 0.196)), yf = a.Y(h.K0), fu = h.cap < 0.0204 || h.cap > 0.196;
      g += LN(a.X(x), yf, a.X(x), yo, { stroke: h.inund > 1 ? C.alerta : C.tinta, 'stroke-width': 1.6, 'stroke-dasharray': '4 4' });
      // el rótulo va debajo del punto; al lado, si el punto está al pie de la carta o por encima de su curva
      var der = a.X(x) < 230, ab = yo + 26 < 340 && h.inund <= 1, T = TX(a.X(x) + (ab ? 0 : der ? 12 : -12), ab ? yo + 26 : yo + (h.inund > 1 ? 5 : -4), pct(h.inund) + ' de la inundación', 'f-v f-halo', ab ? (a.X(x) < 130 ? 'start' : a.X(x) > 300 ? 'end' : 'middle') : der ? null : 'end', h.inund > 1 ? col(C.alerta) : null);
      return TX(12, 22, sb('K', 'SB,f') + ', m/s, con 10 % de orificios y 20 mN/m', 'f-t') + a.svg + recorte(a, g) + et + aro(a.X(x), yf, S1, 5) + punto(a.X(x), yo) + T + (fu ? TX(a.X(x) + (der ? 12 : -12), yo + (h.cap < 0.0204 ? -28 : 24), 'fuera de la carta', 'f-ts f-halo', der ? null : 'end') : '');
    },
    leer: function (r, x) { var a = this.ax, v = a.inv(x); return lectura(a, x, 'flujo ' + num(v, v < 0.1 ? 3 : 2), LTS.map(function (q) { return [q.valor === r.s.lt ? S1 : C.sec, q.texto + ', ' + un(M.Kfair(v, q.valor), 3, 'm/s')]; })); }
  });
  var CURD = grafica({
    titulo: 'La inundación y el lloriqueo', vista: [380, 400], altoCel: 360,
    alt: 'La inundación del plato y la carga mínima sin lloriqueo contra el diámetro de la columna: al crecer el diámetro la inundación baja y la carga mínima sube. Una franja marca los diámetros en que una persona entra a revisar los platos.',
    dib: function (r) {
      var c = r.curD, D0 = r.s.D, a = this.ax = ejes({ x0: 44, x1: 366, y0: 62, y1: 346, xa: 0.4, xb: 1.8, ya: 0, yb: 200, xt: [0.4, 0.6, 0.8, 1, 1.2, 1.4, 1.6, 1.8], ny: 4, fx: function (v) { return num(v, 1); }, xl: 'diámetro de la columna, m' }), g = '';
      g += RC(a.X(0.76), 62, a.X(0.91) - a.X(0.76), 284, { fill: '#3D4043' }) + LN(44, a.Y(100), 366, a.Y(100), { stroke: C.guia, 'stroke-width': 1.4 }) + LN(44, a.Y(r.s.fr), 366, a.Y(r.s.fr), { stroke: S1, 'stroke-width': 1.4, 'stroke-dasharray': '6 5' });
      g += trazo(c.map(function (q) { return [a.X(q[0]), a.Y(q[1])]; }), { stroke: S1, 'stroke-width': 3 }) + trazo(c.map(function (q) { return [a.X(q[0]), a.Y(q[2])]; }), { stroke: S3, 'stroke-width': 3 });
      var x = a.X(D0), hh = leyenda(12, 20, [[S1, 'inundación, %', null, 128], [S1, 'la de diseño', '6 5', 110]]) + leyenda(12, 40, [[S3, 'carga mínima, % de la carga', null, 220]]) + a.svg + recorte(a, g);
      hh += LN(x, 62, x, 346, { stroke: C.tinta, 'stroke-width': 1.4, 'stroke-dasharray': '4 4' }) + punto(x, a.Y(entre(100 * r.h.inund, 1, 199)));
      var yl = 100 / r.h.sost; hh += aro(x, a.Y(entre(M.interp(c.map(function (q) { return q[0]; }), c.map(function (q) { return q[2]; }), D0), 1, 199)), S3, 5);
      if (r.D8 > 0.4 && r.D8 < 1.8) hh += aro(a.X(r.D8), a.Y(r.s.fr), S1, 5);
      hh += TX(a.X(0.835), (100 * r.h.inund > 180 || 100 * yl > 180) && Math.abs(x - a.X(0.835)) < 40 ? 96 : 80, 'acceso', 'f-ts f-halo', 'middle'); return hh;
    },
    leer: function (r, x) { var a = this.ax, v = entre(a.inv(x), 0.4, 1.8), c = r.curD, X = c.map(function (q) { return q[0]; }); return lectura(a, x, met(v), [[S1, 'inundación, ' + un(M.interp(X, c.map(function (q) { return q[1]; }), v), 0, '%')], [S3, 'carga mínima, ' + un(M.interp(X, c.map(function (q) { return q[2]; }), v), 0, '%')]]); }
  });
  var B3 = { pl: 'cima', carga: 100, liq: 1, D: 0.8, hw: 50, dh: 5, ahR: 8, bj: 12, fr: 80 };
  var DIAM_ESC = {
    id: 'diametro', titulo: 'El diámetro', corto: 'Diámetro',
    pregunta: '¿Qué diámetro pide la inundación, y cuál termina teniendo la columna?',
    controles: ['pl', 'D', 'lt', 'fr'], mas: ['carga', 'liq', 'ahR', 'ahS', 'bj'], datos: DATOS_PL.concat(['fr']),
    info: function () { return 'Una persona entra a revisar los platos desde unos 0,76 a 0,91 m de diámetro.'; },
    kpis: function (r) {
      var h = r.h; return [
        { etiqueta: 'Inundación con ' + met(r.s.D), valor: num(100 * h.inund, 0), unidad: '%', nota: 'tope de diseño, ' + num(r.s.fr, 0) + ' %', alerta: r.D8 > r.s.D + 0.005 },
        { etiqueta: 'Diámetro a ' + num(r.s.fr, 0) + ' %', valor: num(r.D8, 2), unidad: 'm', nota: 'el que pide este plato' },
        { etiqueta: 'Velocidad de inundación', valor: num(h.vnf, 2), unidad: 'm/s', nota: 'el vapor va a ' + num(h.vn, 2) }];
    },
    veredicto: function (r) {
      var h = r.h, D0 = r.s.D, fr = r.s.fr / 100, ac = D0 < 0.76 ? ' Por ese diámetro no entra una persona a revisar los platos.' : '';
      if (h.inund > 1) return { alerta: true, html: 'Con <b>' + met(D0) + '</b> el plato se inunda. Este plato pide por lo menos ' + pide(r.D8, D0) + '.' };
      if (Math.abs(D0 - r.D8) < 0.005) return { alerta: false, html: 'Los <b>' + met(D0) + '</b> son los que pide la inundación, sin holgura: el plato trabaja a ' + pct(h.inund) + '.' + ac };
      if (h.inund > fr) return { alerta: true, html: 'Con ' + met(D0) + ' el plato pasa del ' + pct(fr) + ' de diseño; pide <b>' + pide(r.D8, D0) + '</b>.' + ac };
      return { alerta: false, html: 'A ' + pct(fr) + ' de la inundación bastan <b>' + met(r.D8) + '</b>. Con ' + met(D0) + ' trabaja a ' + pct(h.inund) + '.' + (ac || (h.sost < 1 ? ' Le sobra tanta área que lloriquea con esta carga.' : '')) };
    },
    prediccion: {
      base: Object.assign({ lt: 609.6 }, B3), llevar: Object.assign({ lt: 300 }, B3),
      pregunta: function (rb) { return 'A ' + num(rb.s.fr, 0) + ' % de la inundación, la cima pide ' + met(rb.D8) + ' con los platos a 0,61 m. ¿Cuánto más ancha sería la columna con los platos a 0,30 m?'; },
      opciones: ['Casi igual, menos de 5 % más', 'Entre 15 y 35 % más ancha', 'El doble'],
      instruccion: 'Ponga la distancia entre platos en 0,30 m.',
      cumple: function (st) { return st.lt === 300 && comoEn(st, B3); },
      correcta: function (rn, rb) { var q = rn.D8 / rb.D8 - 1; return q < 0.1 ? 0 : q < 0.6 ? 1 : 2; },
      explica: function (rn, rb) { return 'Pide ' + met(rn.D8) + ', un ' + pct(rn.D8 / rb.D8 - 1) + ' más. Las gotas tienen la mitad del camino para caer y la velocidad de inundación baja de ' + num(rb.h.vnf, 2) + ' a ' + num(rn.h.vnf, 2) + ' m/s. A cambio, la columna mide poco más de la mitad.'; }
    },
    figuras: [FAIR, CURD],
    calculo: function (r) {
      var h = r.h, fr = r.s.fr / 100; return { intro: 'La correlación de Fair da la velocidad que inunda el plato. El diámetro es el que deja el vapor en la fracción de diseño; después se compara con el que hace falta para entrar a la columna.', pasos: [pGeo(r), pFlv(r), pInund(r),
        pasoSim('El diámetro de diseño', 'El área neta es la de la columna sin un bajante. De ahí sale el diámetro que deja el plato en la fracción de diseño.', { ec: 'D = \\sqrt{\\frac{4}{\\pi}\\,\\frac{Q_V}{f_i\\,v_{\\text{nf}}\\,(1 - A_d/A_c)}}', num: 'D = \\sqrt{\\frac{4}{\\pi}\\,\\frac{' + kn(h.QV, 4) + '}{' + kn(fr, 2) + '\\times ' + kn(h.vnf, 3) + '\\times ' + kn(1 - r.s.bj / 100, 2) + '}} = ' + kn(r.D8, 3) + '\\ \\mathrm{m}', res: 'Se redondea hacia arriba y se mira si cabe una persona.', libro: L36('exm-pl-diametro', 'Libro, ejemplo 36.2') }), pLlora(r)],
        libro: [L36('sec-pl-inundacion', 'Sección 36.3, La inundación'), L36('fig-pl-fair', 'Figura 36.3, la carta de Fair'), L36('sec-pl-geometria', 'Sección 36.4, El diámetro y el plato')].concat(r.s.pl === 'mosto' ? [L36('exm-pl-mosto', 'Ejemplo 36.11, el plato de abajo de la columna de mosto')] : []) };
    }
  };

  /* ================= 4. La caída y el fondo ================= */
  // los 43 platos: qué falla, si algo falla
  function malPerfil(r) {
    var p = r.perf; if (p.corta) return { alerta: true, html: 'Con esta geometría la caída no deja operar la columna: en el plato ' + p.filas[p.filas.length - 1].j + ' la presión ya pasó de 500 kPa.' };
    var in_ = p.filas.filter(function (q) { return q.inund > 1 || q.colma > 1; }), ll = p.filas.filter(function (q) { return q.sost < 1; });
    if (in_.length) return { alerta: true, html: (in_.length === 43 ? 'Los 43 platos se inundan' : in_.length === 1 ? 'El plato ' + in_[0].j + ' se inunda' : 'Se inundan ' + in_.length + ' de los 43 platos') + ', y la caída que da la cuenta deja de valer. El peor es el ' + (p.max.inund > p.col.colma ? p.max.j + ', a <b>' + pct(p.max.inund) + '</b> de la inundación' : p.col.j + ', con el bajante a <b>' + pct(p.col.colma) + '</b> de su límite') + '.' };
    if (ll.length) return { alerta: true, html: (ll.length === 43 ? 'Los 43 platos lloriquean' : ll.length === 1 ? 'El plato ' + ll[0].j + ' lloriquea' : 'Lloriquean ' + ll.length + ' de los 43 platos') + '. El que menos sostiene el líquido es el ' + p.min.j + ', con <b>' + pct(p.min.sost) + '</b> de la velocidad mínima en los orificios.' };
    return null;
  }
  var dT = function (r) { return M.COL.TV - r.perf.TB; };
  var BARRAS = grafica({
    titulo: 'La caída de los 43 platos', ancha: true, vista: [440, 400], altoCel: 366,
    alt: 'La caída de presión de cada uno de los 43 platos, en barras apiladas con sus tres partes: los orificios secos, el líquido sobre el plato y la parte residual. Una línea marca la alimentación, en el plato 40.',
    dib: function (r) {
      var F = r.perf.filas, mx = 0; F.forEach(function (q) { mx = Math.max(mx, q.dP); });
      var a = this.ax = ejes({ x0: 56, x1: 428, y0: 46, y1: 350, xa: 0.4, xb: 43.6, ya: 0, yb: arriba(mx * 1.12, 5), xt: [1, 10, 20, 30, 40], ny: 5, xl: 'plato, contado desde la cima' }), h = a.svg, w = a.X(2) - a.X(1), y0 = a.Y(0);
      F.forEach(function (q) {
        var u = 9.81e-3 * q.rL, z = [[q.hr * u, '#93A9BD'], [(q.how + r.s.hw) * u, S1], [q.hd * u, '#E0A35C']], y = 0, mal = q.inund > 1 || q.colma > 1 || q.sost < 1;
        z.forEach(function (k) { h += RC(a.X(q.j) - w * 0.4, a.Y(y + k[0]), w * 0.8, a.Y(y) - a.Y(y + k[0]), { fill: k[1] }); y += k[0]; });
        if (mal) h += RC(a.X(q.j) - w * 0.4, y0 + 1, w * 0.8, 4, { fill: C.alerta });
      });
      if (F.length > 40) h += LN((a.X(39) + a.X(40)) / 2, 46, (a.X(39) + a.X(40)) / 2, 350, { stroke: C.tinta, 'stroke-width': 1.3, 'stroke-dasharray': '4 4' }) + TX(a.X(39.4) - 5, 60, 'alimentación', 'f-ts f-halo', 'end');
      h += TX(12, 20, 'caída del plato, Pa', 'f-t'); var x = 164;
      [['orificios secos', '#E0A35C', 118], ['líquido', S1, 74], ['residual', '#93A9BD', 80]].forEach(function (k) { h += RC(x, 10, 11, 11, { fill: k[1] }) + TX(x + 15, 20, k[0], 'f-ts'); x += k[2]; });
      return h;
    },
    leer: function (r, x) {
      var a = this.ax, j = entre(Math.round(a.inv(x)), 1, r.perf.filas.length), q = r.perf.filas[j - 1], u = 9.81e-3 * q.rL;
      return lectura(a, a.X(j), 'plato ' + j + ', ' + un(q.dP, 0, 'Pa'), [['#F5AF6F', 'orificios, ' + un(q.hd * u, 0, 'Pa')], [S1, 'líquido, ' + un((q.how + r.s.hw) * u, 0, 'Pa')], [C.sec, 'residual, ' + un(q.hr * u, 0, 'Pa')], [q.inund > 1 ? C.alerta : C.sec, 'inundación, ' + pct(q.inund)], [q.sost < 1 ? C.alerta : C.sec, 'vapor / mínimo, ' + num(q.sost, 2)]]);
    }
  });
  var TPERF = null;   // la temperatura de cada plato si no perdiera presión: no depende de los controles
  function sinCaida() { if (!TPERF) TPERF = M.perfil(M.CASO, 1).filas.map(function (q) { return M.burbuja(q.x, M.COL.p).T; }).concat([M.T_SIN]); return TPERF; }
  var TEMPS = grafica({
    titulo: 'La temperatura de la columna', vista: [380, 400], altoCel: 370,
    alt: 'La temperatura de cada plato, de la cima al rehervidor, con la presión que le deja la caída y, a trazos, la que tendría si los platos no perdieran presión. A la derecha, la temperatura del vapor de calefacción.',
    dib: function (r) {
      var p = r.perf, F = p.filas, T0 = sinCaida(), Tx = Math.max(128, p.corta ? 0 : p.TB + 12); F.forEach(function (q) { Tx = Math.max(Tx, q.T + 6); });
      Tx = Math.min(Tx, 160); var a = this.ax = ejes({ x0: 46, x1: 366, y0: 44, y1: 346, xa: 65, xb: Tx, ya: 44.6, yb: 0.4, yt: [1, 10, 20, 30, 40], nx: 4, xl: 'temperatura, °C' }), g = '';
      g += PA(poly(T0.map(function (t, i) { return [a.X(t), a.Y(i + 1)]; })), { stroke: GR, 'stroke-width': 2, 'stroke-dasharray': '6 4' });
      g += LN(a.X(M.COL.TV), 44, a.X(M.COL.TV), 346, { stroke: S3, 'stroke-width': 2.4 });
      var P = F.map(function (q) { return [a.X(q.T), a.Y(q.j)]; }); if (!p.corta) P.push([a.X(p.TB), a.Y(44)]);
      g += PA(poly(P), { stroke: S1, 'stroke-width': 3 });
      var h = TX(12, 22, 'plato', 'f-t') + leyenda(74, 22, [[S1, 'con su caída', null, 118], [GR, 'sin caída', '6 4', 100]]) + a.svg + recorte(a, g);
      h += TX(a.X(M.COL.TV) - 6, 62, 'vapor de', 'f-ts f-halo', 'end', col(S3)) + TX(a.X(M.COL.TV) - 6, 79, 'calefacción', 'f-ts f-halo', 'end', col(S3));
      if (!p.corta) {
        var yb = a.Y(44), xb = a.X(p.TB), xv = a.X(M.COL.TV); h += aro(a.X(M.T_SIN), yb, GR, 4) + punto(xb, yb);
        if (xv - xb > 50) h += LN(xb + 9, yb, xv - 2, yb, { stroke: C.tinta, 'stroke-width': 1.4 }) + TX((xb + xv) / 2 + 3, yb - 9, 'ΔT ' + un(dT(r), 1, 'K'), 'f-v f-halo', 'middle');
        h += TX(xb - 4, yb - 24, 'rehervidor', 'f-ts f-halo', xb > 250 ? 'end' : null);
      }
      return h;
    }
  });
  var B4 = { carga: 100, ahS: 6, hw: 50, D: 0.8, lt: 609.6, dh: 5, bj: 12 };
  var CAIDA_ESC = {
    id: 'caida', titulo: 'La caída y el fondo', corto: 'Caída',
    pregunta: '¿Cuánto calientan el rehervidor los 43 platos con lo que pierden de presión?',
    controles: ['ahR', 'ahS', 'hw', 'carga'], mas: ['D', 'lt', 'dh', 'bj'], datos: ['carga', 'ahR', 'ahS', 'hw', 'D', 'lt', 'dh', 'bj'],
    info: function (r) { return 'Si los platos no perdieran presión, el rehervidor herviría a ' + gC(M.T_SIN) + '. El vapor de calefacción está a ' + gC(M.COL.TV) + '.'; },
    kpis: function (r) {
      var p = r.perf, c = p.corta; return [
        { etiqueta: 'Caída de la columna', valor: c ? 'no opera' : num(p.dP, 1), unidad: c ? '' : 'kPa', nota: c ? 'pasa de 500 kPa' : num(1000 * p.dP / 43, 0) + ' Pa por plato', alerta: c },
        { etiqueta: 'Rehervidor', valor: c ? 'no opera' : num(p.TB, 1), unidad: c ? '' : '°C', nota: c ? '' : 'a ' + un(p.pB, 1, 'kPa'), alerta: c },
        { etiqueta: 'Diferencia con el vapor', valor: c ? 'no opera' : num(dT(r), 1), unidad: c ? '' : 'K', nota: 'sin caída, ' + num(M.COL.TV - M.T_SIN, 1) + ' K', alerta: c || dT(r) < 10 }];
    },
    veredicto: function (r) {
      var m = malPerfil(r); if (m) return m;
      var p = r.perf, d = dT(r); if (d < 10) return { alerta: true, html: 'Al rehervidor le quedan <b>' + un(d, 1, 'K') + '</b> frente al vapor de calefacción' + (d <= 0 ? ': no hierve.' : ', muy poco para un equipo de tamaño razonable.') };
      return { alerta: false, html: 'La caída de los platos sube el rehervidor <b>' + un(p.TB - M.T_SIN, 1, '°C') + '</b> y le quita ' + pct((p.TB - M.T_SIN) / (M.COL.TV - M.T_SIN)) + ' de la diferencia con el vapor. Ninguno se inunda ni lloriquea.' };
    },
    prediccion: {
      base: Object.assign({ ahR: 8 }, B4), llevar: Object.assign({ ahR: 12 }, B4),
      pregunta: function (rb) { return 'La columna pierde ' + kPa(rb.perf.dP) + '. Si los platos de la rectificación llevan 12 % de orificios en lugar de 8, ¿cuánto baja la caída?'; },
      opciones: ['Menos de 5 %', 'Entre 10 y 25 %', 'La mitad o más'],
      instruccion: 'Suba los orificios de la rectificación a 12 %.',
      cumple: function (st) { return st.ahR === 12 && comoEn(st, B4); },
      correcta: function (rn, rb) { var q = 1 - rn.perf.dP / rb.perf.dP; return q < 0.075 ? 0 : q < 0.38 ? 1 : 2; },
      explica: function (rn, rb) { return 'Baja ' + pct(1 - rn.perf.dP / rb.perf.dP) + ', a ' + kPa(rn.perf.dP) + '. De los orificios solo depende la parte seca; la del líquido y la residual siguen iguales. Mire también cuántos platos empiezan a lloriquear.'; }
    },
    figuras: [BARRAS, TEMPS],
    calculo: function (r) {
      var p = r.perf, F = p.filas, a = F[0], b = F[F.length - 1], P = [
        pasoSim('El punto de partida', 'La cuenta baja plato por plato. El primero trabaja a la presión de la cima, y su temperatura es la de burbuja del líquido que lleva.', { num: 'p_1 = ' + kn(a.p, 1) + '\\ \\mathrm{kPa} \\qquad T_1 = ' + kn(a.T, 2) + '\\ ^\\circ\\mathrm{C} \\qquad \\rho_V = ' + kn(a.rG, 3) + ' \\qquad \\rho_L = ' + kn(a.rL, 1) + '\\ \\mathrm{kg/m^3}', libro: L36('sec-pl-propiedades', 'Libro, sección 36.13.2') }),
        pCaida({ h: a, g: M.geo(r.s, 'r') }),
        pasoSim('Los demás platos', 'Cada plato trabaja a la presión del de arriba más la caída de ese. Con la presión nueva se rehacen la temperatura, las densidades y su propia caída.', { ec: 'p_{j+1} = p_j + \\Delta p_{t,j} \\qquad p_W = p_{\\text{cima}} + \\sum_{j=1}^{43}\\Delta p_{t,j}', num: p.corta ? 'p_{' + b.j + '} > 500\\ \\mathrm{kPa}' : 'p_{43} = ' + kn(b.p, 2) + '\\ \\mathrm{kPa} \\qquad \\Delta p_{43} = ' + kn(b.dP, 0) + '\\ \\mathrm{Pa} \\\\ p_W = ' + kn(M.COL.p, 1) + ' + ' + kn(p.dP, 2) + ' = ' + kn(p.pB, 2) + '\\ \\mathrm{kPa}', libro: L36('sec-pl-caida', 'Libro, sección 36.6') })];
      if (!p.corta) P.push(pasoSim('El rehervidor', 'La temperatura de burbuja del residuo, con 2 % de etanol en fracción molar, a esa presión. La diferencia con el vapor de calefacción es la que mueve el calor.', { num: 'T_W = ' + kn(p.TB, 2) + '\\ ^\\circ\\mathrm{C} \\qquad \\Delta T = ' + kn(M.COL.TV, 1) + ' - ' + kn(p.TB, 1) + ' = ' + kn(dT(r), 1) + '\\ \\mathrm{K}', res: 'Sin caída el residuo herviría a ' + gC(M.T_SIN) + '.', libro: L36('sec-pl-caida', 'Libro, sección 36.6') }));
      return { intro: 'La caída se suma plato por plato, porque cada uno trabaja a una presión, una temperatura y una composición distintas. Aquí están el primero y el último.', pasos: P,
        libro: [L36('sec-pl-caida', 'Sección 36.6, La caída de presión'), L36('fig-pl-perfil', 'Figura 36.4, la presión y la temperatura de la columna'), L36('exm-pl-caida', 'Ejemplo 36.4, la caída de presión del plato de la cima')] };
    }
  };

  /* ================= 5. Los platos reales ================= */
  function altoPl(n, lt) { return 1.2192 + (n - 1) * lt / 1000 + 3.048; }
  var MCCABE = grafica({
    titulo: 'El diagrama de McCabe y Thiele', ancha: true, vista: [430, 400], altoCel: 380,
    alt: 'La fracción de etanol en el vapor contra la del líquido, con la curva de equilibrio, la de pseudoequilibrio, las rectas de operación y un escalón por cada plato real.',
    dib: function (r) {
      var e = r.esc, T = M.tabla(), o = M.yop(e.R), a = this.ax = ejes({ x0: 46, x1: 406, y0: 34, y1: 354, xa: 0, xb: 0.9, ya: 0, yb: 0.9, nx: 5, ny: 5, xl: 'etanol en el líquido, ' + sb('x', '') }), q = [], s = [], i, x;
      for (i = 0; i <= 120; i++) { x = 0.86 * Math.pow(i / 120, 1.7); var y = T.y(x), w = o(x); q.push([a.X(x), a.Y(y)]); if (x >= M.COL.xB && x <= M.COL.xD) s.push([a.X(x), a.Y(w + e.E * (y - w))]); }
      var h = LN(a.X(0), a.Y(0), a.X(0.9), a.Y(0.9), { stroke: C.guia, 'stroke-width': 1.2 }) + PA(poly(q), { stroke: S1, 'stroke-width': 2.6 });
      if (e.E < 0.995) h += PA(poly(s), { stroke: S3, 'stroke-width': 2, 'stroke-dasharray': '6 4' });
      h += PA(poly([[a.X(M.COL.xB), a.Y(M.COL.xB)], [a.X(M.COL.zF), a.Y(o(M.COL.zF))], [a.X(M.COL.xD), a.Y(M.COL.xD)]]), { stroke: S2, 'stroke-width': 2.4 });
      if (e.p) { var d = 'M' + r1(a.X(M.COL.xD)) + ' ' + r1(a.Y(M.COL.xD)); e.p.pasos.forEach(function (k) { d += 'H' + r1(a.X(k.x)) + 'V' + r1(a.Y(k.yn)); }); var xr = T.x(e.p.yB); d += 'H' + r1(a.X(xr)) + 'V' + r1(a.Y(xr)); h += PA(d, { stroke: C.tinta, 'stroke-width': 1.3 }); }
      h += [['xB', 'B'], ['zF', 'F'], ['xD', 'D']].map(function (k) { var v = M.COL[k[0]]; return LN(a.X(v), a.Y(0), a.X(v), a.Y(v), { stroke: C.guia, 'stroke-width': 1.2, 'stroke-dasharray': '3 4' }) + aro(a.X(v), a.Y(v), S2, 4); }).join('');
      return TX(12, 20, 'etanol en el vapor, y', 'f-t') + a.svg.replace(/<tspan[^>]*><\/tspan>/g, '') + recorte(a, h) + TX(a.X(0.3), a.Y(0.16), 'equilibrio', 'f-t', null, col(S1)) + TX(a.X(0.3), a.Y(0.10), e.E < 0.995 ? 'pseudoequilibrio, ' + pct(e.E) : '', 'f-t', null, col(S3)) + TX(a.X(0.3), a.Y(0.04), 'rectas de operación', 'f-t', null, col(S2))
        + TX(a.X(M.COL.xD) + 6, a.Y(M.COL.xD) + 22, sb('x', 'D'), 'f-t f-halo') + TX(a.X(M.COL.zF) + 7, a.Y(M.COL.zF) + 16, sb('z', 'F'), 'f-t f-halo');
    }
  });
  var CONTEO = grafica({
    titulo: 'Los platos y la eficiencia', vista: [380, 400], altoCel: 366,
    alt: 'Los platos reales que pide la columna contra la eficiencia de Murphree, con el reflujo de ahora. Una línea marca los 43 platos instalados.',
    dib: function (r) {
      var c = r.curE, mx = 100; var a = this.ax = ejes({ x0: 46, x1: 366, y0: 40, y1: 352, xa: 35, xb: 100, ya: 0, yb: mx, xt: [40, 60, 80, 100], ny: 5, xl: 'eficiencia de Murphree, %' }), h = '';
      h += LN(46, a.Y(43), 366, a.Y(43), { stroke: S2, 'stroke-width': 2, 'stroke-dasharray': '6 4' }) + trazo(c.map(function (q) { return [a.X(q[0]), a.Y(q[1])]; }), { stroke: S1, 'stroke-width': 3 });
      var n = r.esc.p ? r.esc.p.N : NaN; return TX(12, 20, 'platos reales con ' + sb('R', 'D') + ' = ' + num(r.esc.R, 2), 'f-t') + a.svg + recorte(a, h) + TX(362, a.Y(43) + (c.some(function (q) { return q[0] >= 65 && q[1] > 42 && q[1] < 56; }) ? 18 : -7), 'los 43 instalados', 'f-ts f-halo', 'end', col(S2)) + (n > mx ? TX(a.X(r.s.emv) + (r.s.emv < 60 ? 12 : -12), 60, num(n, 0) + ' platos, fuera de la figura', 'f-ts f-halo', r.s.emv < 60 ? null : 'end') : '') + (isFinite(n) ? punto(a.X(r.s.emv), a.Y(Math.min(n, mx))) : '');
    },
    leer: function (r, x) { var a = this.ax, v = entre(Math.round(a.inv(x) / 5) * 5, 35, 100), n = M.interp(r.curE.map(function (q) { return q[0]; }), r.curE.map(function (q) { return q[1]; }), v); return lectura(a, a.X(v), 'eficiencia de ' + v + NB + '%', [[S1, isFinite(n) ? num(n, 0) + ' platos' : 'no llega']]); }
  });
  var REALES_ESC = {
    id: 'reales', titulo: 'Los platos reales', corto: 'Platos',
    pregunta: '¿Cuántos platos pide la columna si cada uno hace solo una parte de una etapa?',
    controles: ['emv', 'rr', 'lt'], datos: ['emv', 'rr', 'lt'],
    info: function (r) { var e = r.esc; return 'La separación pide ' + num(e.Nid, 1) + ' etapas de equilibrio con este reflujo, y una la hace el rehervidor.'; },
    kpis: function (r) {
      var e = r.esc, p = e.p, R4 = M.reflujo43(e.E), v = (R4 + 1) / (M.COL.R0 + 1) - 1; return [
        { etiqueta: 'Platos reales', valor: p ? num(p.N, 0) : 'más de 200', unidad: '', nota: p ? (p.alim ? 'alimentación en el ' + p.alim : '') : 'el reflujo casi es el mínimo', alerta: !p || p.N > 43 },
        { etiqueta: 'Eficiencia global', valor: p ? num(100 * (e.Nid - 1) / p.N, 0) : 'sin dato', unidad: p ? '%' : '', nota: 'etapas entre platos, sin el rehervidor' },
        { etiqueta: 'Reflujo con 43 platos', valor: isFinite(R4) ? num(R4, 2) : 'no llega', unidad: '', nota: isFinite(R4) ? 'vapor, ' + (v < 0 ? '−' : '+') + num(100 * Math.abs(v), 1) + ' % frente al de diseño' : '' }];
    },
    veredicto: function (r) {
      var e = r.esc, p = e.p; if (!p) return { alerta: true, html: 'Con este reflujo, tan cerca del mínimo, y ' + pct(e.E) + ' de eficiencia, la columna pediría más de 200 platos.' };
      var H = altoPl(p.N, r.s.lt), t = 'La columna pide <b>' + num(p.N, 0) + ' platos</b> y mediría ' + un(H, 1, 'm') + '. ';
      if (p.N > 43) return { alerta: true, html: t + 'La instalada tiene 43: ' + (p.N === 44 ? 'le falta 1.' : 'le faltan ' + num(p.N - 43, 0) + '.') };
      return { alerta: false, html: t + (p.N === 43 ? 'Son los mismos 43 de la instalada, sin margen.' : 'A la instalada, de 43, le ' + (p.N === 42 ? 'sobra 1' : 'sobran ' + num(43 - p.N, 0)) + ', y puede gastarlos en bajar el reflujo a ' + num(M.reflujo43(e.E), 2) + '.') };
    },
    prediccion: {
      base: { emv: 70, rr: 1.3, lt: 609.6 }, llevar: { emv: 50, rr: 1.3, lt: 609.6 },
      pregunta: function (rb) { return 'Con 70 % de eficiencia bastan ' + rb.esc.p.N + ' platos. Si los platos se ensucian y la eficiencia baja a 50 %, ¿cuántos harían falta?'; },
      opciones: ['2 o 3 más', 'Unos 10 más', 'El doble'],
      instruccion: 'Baje la eficiencia de Murphree a 50 %.',
      cumple: function (st) { return st.emv === 50 && Math.abs(st.rr - 1.3) < 1e-6; },
      correcta: function (rn, rb) { var d = rn.esc.p.N - rb.esc.p.N; return d < 6 ? 0 : d < 18 ? 1 : 2; },
      explica: function (rn, rb) { return 'Harían falta ' + rn.esc.p.N + ', casi en proporción inversa a la eficiencia. Los 43 instalados alcanzan todavía: por eso no se corta la columna a los ' + rb.esc.p.N + ' platos que da la cuenta con la eficiencia de diseño.'; }
    },
    figuras: [MCCABE, CONTEO],
    calculo: function (r) {
      var e = r.esc, p = e.p, C0 = M.COL, L = e.R * C0.D, V = L + C0.D, P = [
        pasoSim('Las rectas de operación', 'Salen del balance de etanol con 100 kmol/h de alimentación en su punto de burbuja, x<sub>D</sub> = 0,80 y x<sub>B</sub> = 0,02.', { ec: 'y_{n+1} = \\frac{\\dot n_L}{\\dot n_V}x_n + \\frac{\\dot n_D x_D}{\\dot n_V} \\qquad y_{n+1} = \\frac{\\dot n_L\'}{\\dot n_V\'}x_n - \\frac{\\dot n_B x_B}{\\dot n_V\'}', num: 'R_D = ' + kn(r.s.rr, 2) + '\\times ' + kn(C0.Rmin, 4) + ' = ' + kn(e.R, 4) + ' \\\\ \\dot n_L = ' + kn(L, 2) + ' \\qquad \\dot n_V = ' + kn(V, 2) + ' \\qquad \\dot n_L\' = ' + kn(L + C0.F, 2) + '\\ \\mathrm{kmol/h}', libro: ['destilacion-continua.html#eq-dc-rectificacion', 'Libro, capítulo 33'] }),
        pasoSim('La curva de pseudoequilibrio', 'Un plato con eficiencia E<sub>MV</sub> recorre solo esa fracción de la distancia entre la recta y la curva de equilibrio.', { ec: 'y_n = y_{n+1} + E_{\\text{MV}}\\,[\\,y^*(x_n) - y_{n+1}\\,]', num: p ? (function () { var q = p.pasos[0]; return 'x_1 = ' + kn(q.x, 4) + ' \\qquad y^* = ' + kn(M.tabla().y(q.x), 4) + ' \\qquad y_2 = ' + kn(q.yn, 4) + ' \\\\ y_1 = ' + kn(q.yn, 4) + ' + ' + kn(e.E, 2) + '\\,(' + kn(M.tabla().y(q.x), 4) + ' - ' + kn(q.yn, 4) + ') = ' + kn(q.y, 4); })() : null, libro: L36('eq-pl-pseudo', 'Libro, ecuación 36.23') }),
        pasoSim('El conteo', 'Se escalona desde la cima. Al pasar de z<sub>F</sub> se cambia de recta, y el rehervidor cierra con una etapa de equilibrio.', { res: p ? 'Son <b>' + p.N + ' platos</b>, con la alimentación en el ' + p.alim + '. Las etapas de equilibrio son ' + num(e.Nid, 2) + ' con el rehervidor, así que la eficiencia global es ' + num(100 * (e.Nid - 1) / p.N, 0) + ' %.' : 'Los escalones no llegan a x<sub>B</sub> en 200 platos.', libro: L36('exm-pl-margen', 'Libro, ejemplo 36.6') })];
      return { intro: 'El equilibrio se toma a la presión de la cima, 73,7 kPa, como en el capítulo, y la eficiencia de Murphree es la misma en todos los platos.', pasos: P,
        libro: [L36('sec-pl-eficiencias', 'Sección 36.8, Las eficiencias'), L36('sec-pl-instalada', 'Sección 36.10, La columna instalada'), L36('tbl-pl-reales', 'Tabla 36.6, los platos con varias eficiencias'), L36('exm-pl-margen', 'Ejemplo 36.6, el margen de los 43 platos')] };
    }
  };

  /* ================= 6. La caída del lecho ================= */
  var CARG = 0.70;     // el punto de carga: cerca de 70 % de la inundación
  function malLecho(r) {
    var l = r.le, moj = M.mojado(r.s.emp, r.s.mat), m = [];
    if (r.fe >= 1) m.push('Con este flujo el lecho <b>se inunda</b>: el vapor sostiene el líquido, que ya no baja');
    else if (r.fe > 0.9) m.push('El lecho va a <b>' + pct(r.fe) + '</b> de la inundación, donde la columna se vuelve difícil de controlar');
    if (l.carga < moj) m.push((m.length ? 'además moja mal: ' : 'El líquido no alcanza a mojar el empaque: ') + 'bajan <b>' + num(l.carga, 2) + ' m³/(m²·h)</b> y hacen falta ' + num(moj, 2));
    return m;
  }
  // un trozo de lecho de 160 × 150 mm, a escala
  var LECHO_CV = {
    titulo: 'Un trozo del lecho', tipo: 'canvas', ancha: true, vista: [440, 404], pausa: true, altoCel: 380,
    alt: 'Un trozo de 160 milímetros de lecho, a escala: las láminas corrugadas del empaque estructurado o las piezas del aleatorio, con el líquido que baja en película y el vapor que sube por los canales. Cuando el lecho se acerca a la inundación, el líquido se acumula y tapa los canales.',
    montar: function (cv, X) { this.X = X; this.p = []; this.az = D.azar(5); this.t = 0; },
    poner: function (r, modo, X) {
      var e = M.EMP[r.s.emp], l = r.le, k = r.s.emp;
      var hL = Math.pow(12 * r.pt.mu * 1e-3 * (l.carga / 3600) * e.a * e.a / (9.81 * r.pt.rL), 1 / 3);     // la película que baja sola, para el espesor del dibujo
      var acum = entre((r.fe - CARG) / (1 - CARG), 0, 1), nuevo = !this.G || this.G.k !== k;
      this.G = { k: k, e: e, fe: r.fe, s: 400 / 160, uV: l.uV, carga: l.carga, hL: hL, w: entre(9 * Math.sqrt(hL * 10), 1.2, 5.5), acum: acum, seco: l.carga < M.mojado(k, r.s.mat), vel: entre(l.uV, 0.1, 9) };
      if (nuevo) { this.piezas(); this.p = []; }
      if (modo === 'entrar' || nuevo || X.reducido() || modo === 'fijo') { this.p = []; for (var i = 0; i < 60; i++) this.avanza(0.04); }
      this.pinta(X);
    },
    // las piezas del aleatorio, sin que se monten: se reparten al azar con la distancia de su tamaño
    piezas: function () {
      var G = this.G, az = D.azar(23), P = [], d = (G.e.d || 0) * G.s, n = 0; this.pz = P; if (!d) return;
      while (n++ < 9000 && P.length < 260) { var x = 20 + az() * 400, y = 16 + az() * 376, ok = true, i; for (i = 0; i < P.length; i++) if (Math.hypot(P[i][0] - x, P[i][1] - y) < d * 0.98) { ok = false; break; } if (ok) P.push([x, y, az() * Math.PI, 0.35 + 0.5 * az()]); }
    },
    lado: function (u) { return (u.x - 20) / 400 < 0.70 - 0.26 * (u.y - 10) / 384; },     // si está sobre la lámina de adelante
    // en el estructurado cada gota y cada burbuja nacen sobre una lámina, siguen su canal un rato y desaparecen
    avanza: function (dt) {
      var G = this.G, az = this.az, P = this.p, i, u, nv = 0, nl = 0, est = G.e.est, ini = P.length < 40; this.t += dt; for (i = 0; i < P.length; i++) { if (P[i].c === 'v') nv++; else nl++; }
      var qv = Math.round(entre(26 + 14 * G.vel, 20, 95)), ql = Math.round(entre(8 + 11 * Math.sqrt(G.carga), 6, 110) * (G.fe >= 1 ? 0.5 : 1));
      var nace = function (c, y) { u = { c: c, x: 24 + az() * 392, y: est || ini ? 14 + 372 * az() : y, f: az() * 6, v: 0.8 + 0.5 * az(), t: ini ? az() * 2 : 0, m: est ? 1.6 + 1.6 * az() : 99 }; P.push(u); return u; };
      for (i = 0; i < 4 && nv < qv; i++, nv++) { u = nace('v', 392); u.d = this.lado(u) ? -1 : 1; u.a = this.lado(u); }
      for (i = 0; i < 4 && nl < ql; i++, nl++) { u = nace('l', 12); u.d = this.lado(u) ? 1 : -1; u.a = this.lado(u); }
      var vv = entre(30 + 38 * G.vel, 40, 260) * (G.fe >= 1 ? 0.45 : 1), vl = entre(22 + 6 * G.carga, 22, 90) * (G.fe >= 1 ? -0.35 : 1 - 0.75 * G.acum);
      for (i = P.length - 1; i >= 0; i--) {
        u = P[i]; u.t += dt;
        if (u.c === 'v') { u.y -= vv * u.v * dt * (est ? 0.55 : 1); u.x += (est ? u.d * vv * u.v * 0.55 : 26 * Math.sin(this.t * 3 + u.f)) * dt; }
        else { u.y += vl * u.v * dt; u.x += (est ? u.d * vl * u.v : 20 * Math.sin(u.y / 14 + u.f)) * dt; }
        if (!est) u.x = entre(u.x, 22, 418);
        if (u.y < 8 || u.y > 394 || u.t > u.m || (est && (u.x < 20 || u.x > 420 || this.lado(u) !== u.a))) P.splice(i, 1);
      }
    },
    pinta: function (X) {
      var c = X.ctx, G = this.G, i, x; if (!G) return; X.limpiar(); c.save();
      var x0 = 20, y0 = 10, W = 400, H = 384; c.beginPath(); c.rect(x0, y0, W, H); c.clip(); c.fillStyle = '#3A3C3E'; c.fillRect(x0, y0, W, H);
      if (G.e.est) {
        // dos láminas vecinas, con las corrugaciones cruzadas: la de adelante va cortada para que se vea la de atrás.
        // El ancho del canal es el del área del empaque
        var b = 4 / G.e.a * 1000 * 1.25 * G.s, paso = b * Math.SQRT2, corte = function () { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + W * 0.70, y0); c.lineTo(x0 + W * 0.44, y0 + H); c.lineTo(x0, y0 + H); c.closePath(); };
        var lamina = function (dir, tonos) {
          var m = tonos.length, w = paso / m, i0 = dir > 0 ? -Math.ceil(H / paso) - 1 : -1, i1 = Math.ceil(W / paso) + (dir > 0 ? 1 : Math.ceil(H / paso) + 1), q;
          for (i = i0; i <= i1; i++) for (q = 0; q < m; q++) { var u = x0 + i * paso + q * w; c.beginPath(); c.moveTo(u, y0); c.lineTo(u + w + 0.6, y0); c.lineTo(u + w + 0.6 + dir * H, y0 + H); c.lineTo(u + dir * H, y0 + H); c.closePath(); c.fillStyle = tonos[q]; c.fill(); }
          // la película: corre por el fondo del canal
          c.strokeStyle = 'rgba(46,94,158,' + (G.seco ? 0.30 : 0.70) + ')'; c.lineWidth = Math.min(G.w, paso * 0.34); c.setLineDash(G.seco ? [12, 26] : []); c.beginPath(); for (i = i0; i <= i1; i++) { var v = x0 + (i + 0.62) * paso; c.moveTo(v, y0); c.lineTo(v + dir * H, y0 + H); } c.stroke(); c.setLineDash([]);
        };
        lamina(-1, ['#B4BEC8', '#A7B2BD', '#98A4B0', '#8A97A4', '#98A4B0', '#A7B2BD']);
        c.save(); corte(); c.clip(); lamina(1, ['#3D4043', '#44494E', '#4D555D', '#59646F', '#4D555D', '#44494E']); c.restore();
        c.strokeStyle = '#C4D3E4'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + W * 0.70, y0); c.lineTo(x0 + W * 0.44, y0 + H); c.stroke();
      } else {
        var d = G.e.d * G.s, silla = G.k.indexOf('IMTP') === 0; this.pz.forEach(function (p) {
          c.save(); c.translate(p[0], p[1]); c.rotate(p[2]); var a = d / 2 * 0.94;
          if (silla) {
            var arco = function (col, w) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(0, a * 0.35, a, Math.PI, 2 * Math.PI); c.stroke(); };
            arco('#B5C5D4', d * 0.2); arco('#525B63', d * 0.2 - 2.2); c.strokeStyle = '#B5C5D4'; c.lineWidth = 1.2; for (i = 1; i < 6; i++) { var an = Math.PI + i * Math.PI / 6; c.beginPath(); c.moveTo(Math.cos(an) * a * 0.82, a * 0.35 + Math.sin(an) * a * 0.82); c.lineTo(Math.cos(an) * a * 1.18, a * 0.35 + Math.sin(an) * a * 1.18); c.stroke(); }
            c.beginPath(); c.arc(0, a * 0.35, a * 0.46, Math.PI, 2 * Math.PI); c.lineWidth = d * 0.06; c.strokeStyle = '#7B8895'; c.stroke();
          } else {
            var b2 = a * p[3]; c.fillStyle = '#525B63'; c.strokeStyle = '#B5C5D4'; c.lineWidth = 1.3; c.beginPath(); c.rect(-a * 0.86, -a * 0.72, a * 1.72, a * 1.44); c.fill(); c.stroke();
            c.fillStyle = '#8E9AA6'; for (i = -1; i < 2; i += 2) { c.beginPath(); c.rect(-a * 0.55, i * a * 0.36 - a * 0.16, a * 0.42, a * 0.32); c.rect(a * 0.13, i * a * 0.36 - a * 0.16, a * 0.42, a * 0.32); c.fill(); }
            c.fillStyle = '#93A9BD'; c.beginPath(); c.ellipse(a * 0.86, 0, a * 0.18 + b2 * 0.12, a * 0.72, 0, 0, 6.2832); c.fill(); c.stroke();
          }
          c.strokeStyle = 'rgba(46,94,158,' + (G.seco ? 0.25 : 0.6) + ')'; c.lineWidth = Math.min(G.w, d * 0.12); c.beginPath(); if (silla) c.arc(0, a * 0.35, a * 1.12, Math.PI * (G.seco ? 1.35 : 1.02), Math.PI * (G.seco ? 1.6 : 1.98)); else { c.moveTo(-a * (G.seco ? 0.2 : 0.86), -a * 0.76); c.lineTo(a * (G.seco ? 0.4 : 0.8), -a * 0.76); } c.stroke();
          c.restore();
        });
      }
      // el líquido que se acumula sobre el punto de carga
      if (G.acum > 0) { c.fillStyle = 'rgba(143,176,207,' + (0.10 + 0.55 * G.acum).toFixed(2) + ')'; c.fillRect(x0, y0, W, H); }
      this.p.forEach(function (u) { c.globalAlpha = entre(Math.min(u.t / 0.25, (u.m - u.t) / 0.25), 0, 1); if (u.c === 'l') { c.fillStyle = S1; c.beginPath(); c.arc(u.x, u.y, 2 + G.w * 0.28, 0, 6.2832); c.fill(); } else { c.fillStyle = '#fff'; c.strokeStyle = GR; c.lineWidth = 1.2; c.beginPath(); c.arc(u.x, u.y, G.fe > CARG ? 4 : 2.8, 0, 6.2832); c.fill(); c.stroke(); } }); c.globalAlpha = 1;
      c.restore(); c.strokeStyle = C.tinta; c.lineWidth = 1.4; c.strokeRect(x0, y0, W, H);
      // la escala y lo que se lee en el dibujo
      var F = X.fuente(14), t = function (s, x, y, al, f, col) { c.font = f || F; c.textAlign = al || 'left'; var w = c.measureText(s).width; c.fillStyle = 'rgba(255,255,255,.92)'; c.fillRect((al === 'right' ? x - w : al === 'center' ? x - w / 2 : x) - 5, y - 14, w + 10, 19); c.fillStyle = col || C.tinta; c.fillText(s, x, y); };
      var L = 50 * G.s; c.fillStyle = 'rgba(255,255,255,.92)'; c.fillRect(28, 360, L + 12, 28); c.strokeStyle = C.tinta; c.lineWidth = 2; c.beginPath(); c.moveTo(34, 382); c.lineTo(34 + L, 382); c.moveTo(34, 377); c.lineTo(34, 387); c.moveTo(34 + L, 377); c.lineTo(34 + L, 387); c.stroke(); t('50 mm', 34 + L / 2, 374, 'center');
      t(num(G.e.a, 0) + ' m²/m³', 412, 384, 'right');
      if (G.fe >= 1 || G.seco) t(G.fe >= 1 ? 'inundado' : 'mal mojado', 220, 34, 'center', X.fuente(16, 600), C.alerta); else if (G.fe > CARG) t('el líquido se acumula', 220, 34, 'center', X.fuente(15, 600));
    },
    cuadro: function (dt, r, X) { this.avanza(Math.min(dt, 0.05)); this.pinta(X); }
  };
  function curvaL(r, L) {     // la caída contra el factor de capacidad, con el líquido fijo, en kg/(s·m²)
    var o = [], p = r.pt, F = M.EMP[r.s.emp].Fpd; for (var i = 0; i <= 60; i++) { var Fs = 0.2 * Math.pow(40, i / 60); o.push([Fs, M.robbins(Fs * Math.sqrt(p.rG), L, p.rG, p.rL, p.mu, F).dP]); } return o;
  }
  var CAIDA_FS = grafica({
    etiqueta: 'La curva', titulo: 'La caída y el vapor', vista: [380, 400], altoCel: 370,
    alt: 'La caída de presión por metro de lecho contra el factor de capacidad del vapor, en escala logarítmica, con el lecho seco, con el líquido de ahora y con el triple. Dos líneas marcan la caída en la inundación y la mínima recomendada.',
    dib: function (r) {
      var l = r.le, a = this.ax = ejes({ x0: 54, x1: 366, y0: 58, y1: 354, xa: 0.3, xb: 8, ya: 10, yb: 3000, logX: true, logY: true, xt: [0.5, 1, 2, 5], yt: [10, 30, 100, 300, 1000, 3000], fx: function (v) { return num(v, v < 1 ? 1 : 0); }, fy: function (v) { return num(v, 0); }, xl: 'factor de capacidad, ' + sb('F', 's') + ', √Pa' }), h = '';
      var pl = function (c, o) { return trazo(c.map(function (q) { return [a.X(q[0]), a.Y(Math.max(q[1], 1))]; }), o); };
      h += LN(54, a.Y(l.fl), 366, a.Y(l.fl), { stroke: C.alerta, 'stroke-width': 1.8 }) + LN(54, a.Y(M.PISO), 366, a.Y(M.PISO), { stroke: C.guia, 'stroke-width': 1.6, 'stroke-dasharray': '3 4' });
      h += pl(curvaL(r, 0), { stroke: GR, 'stroke-width': 2, 'stroke-dasharray': '6 4' }) + pl(curvaL(r, l.L), { stroke: S1, 'stroke-width': 3 }) + pl(curvaL(r, 3 * l.L), { stroke: S2, 'stroke-width': 2.2 });
      var px = entre(l.Fs, 0.31, 7.8), py = entre(l.dP, 10.5, 2900), fu = l.dP > 2900 || l.Fs > 7.8;
      return TX(12, 20, 'caída, Pa/m', 'f-t') + leyenda(12, 42, [[GR, 'seco', '6 4', 66], [S1, 'con este líquido', null, 134], [S2, 'con el triple', null, 100]]) + a.svg + recorte(a, h) + TX(60, a.Y(l.fl) - 6, 'inundación, ' + num(l.fl, 0), 'f-ts f-halo', null, col(C.alerta)) + TX(60, a.Y(M.PISO) - 6, 'mínima, 82', 'f-ts f-halo') + punto(a.X(px), a.Y(py)) + (fu ? TX(a.X(px) - 12, a.Y(py) + 22, 'fuera de la figura', 'f-ts f-halo', 'end') : '');
    },
    leer: function (r, x) { var a = this.ax, v = a.inv(x), p = r.pt, F = M.EMP[r.s.emp].Fpd, f = function (L) { return M.robbins(v * Math.sqrt(p.rG), L, p.rG, p.rL, p.mu, F).dP; }, z = function (q) { return q > 9999 ? 'inundado' : un(q, 0, 'Pa/m'); }; return lectura(a, x, 'factor de ' + num(v, 2) + ' √Pa', [[C.sec, 'seco, ' + z(f(0))], [S1, 'con este, ' + z(f(r.le.L))], [S2, 'con el triple, ' + z(f(3 * r.le.L))]]); }
  });
  var SEIS = grafica({
    etiqueta: 'Los empaques', titulo: 'Los seis empaques', vista: [380, 400], altoCel: 370,
    alt: 'La caída de presión por metro y la fracción de la inundación de los seis empaques, en la misma columna y con los mismos flujos.',
    dib: function (r) {
      var s = r.s, f = s.ce / 100, h = TX(12, 22, 'la misma columna y los mismos flujos', 'f-t') + TX(12, 52, 'empaque, y su área', 'f-ts') + TX(290, 52, 'Pa/m', 'f-ts', 'end') + TX(368, 52, 'inundación', 'f-ts', 'end'), mx = 0;
      var F = M.EMPS.map(function (e) { var l = M.lecho(r.pt, s.De, e, f, f * s.lie), q = M.fraccion(r.pt, s.De, e, f, f * s.lie); mx = Math.max(mx, q); return { e: e, l: l, q: q }; });
      F.forEach(function (z, i) {
        var y = 62 + 56 * i, sel = z.e === s.emp, mal = z.q >= 1; h += RC(8, y, 364, 50, { fill: sel ? '#4A5220' : i % 2 ? '#24394D' : '#2C4358' }) + TX(14, y + 21, z.e, sel ? 'f-v' : 'f-t') + TX(290, y + 21, z.l.dP > 9999 ? 'inundado' : num(z.l.dP, 0), 'f-v', 'end', mal ? col(C.alerta) : null) + TX(366, y + 21, pct(z.q), 'f-v', 'end', mal ? col(C.alerta) : null);
        h += RC(14, y + 32, 350, 7, { fill: '#43484D' }) + RC(14, y + 32, 350 * Math.min(1, z.q), 7, { fill: mal ? C.alerta : z.q > CARG ? '#E0A35C' : S1 }) + TX(136, y + 21, num(M.EMP[z.e].a, 0) + ' m²/m³', 'f-ts');
      });
      return h;
    }
  });
  var B6 = { ce: 100, lie: 1, De: 0.5, pt: 'cima' };
  var DATOS_EM = ['emp', 'ce', 'De', 'lie', 'pt', 'mat'];
  var LECHO_ESC = {
    id: 'lecho', titulo: 'La caída del lecho', corto: 'Lecho',
    pregunta: '¿Cuánto vapor aguanta el lecho antes de inundarse?',
    controles: ['emp', 'ce', 'De'], mas: ['pt', 'lie', 'mat'], datos: DATOS_EM,
    info: function (r) { var e = M.EMP[r.s.emp]; return 'El ' + (e.est ? r.s.emp + ' es de lámina corrugada' : r.s.emp + ' es ' + (r.s.emp.indexOf('Pall') === 0 ? 'un anillo suelto' : 'una silla de metal suelta')) + ', con ' + num(e.a, 0) + ' m² de área por metro cúbico. El espesor de la película está exagerado.'; },
    kpis: function (r) {
      var l = r.le, moj = M.mojado(r.s.emp, r.s.mat), inu = r.fe >= 1; return [
        { etiqueta: 'Caída del lecho', valor: inu ? 'inundado' : num(l.dP, 0), unidad: inu ? '' : 'Pa/m', nota: 'seco, ' + num(l.seca, 0) + ' Pa/m', alerta: inu },
        { etiqueta: 'Inundación', valor: num(100 * r.fe, 0), unidad: '%', nota: 'el diseño llega a 70 u 80 %', alerta: inu },
        { etiqueta: 'Carga de líquido', valor: num(l.carga, l.carga < 10 ? 2 : 1), unidad: 'm³/(m²·h)', nota: 'para mojar, ' + num(moj, 2), alerta: l.carga < moj }];
    },
    veredicto: function (r) {
      var m = malLecho(r); if (m.length) return { alerta: true, html: m.join('; ') + '.' };
      if (r.fe > 0.8) return { alerta: true, html: 'El lecho está sobre el punto de carga, a <b>' + pct(r.fe) + '</b> de la inundación. El líquido se acumula y la caída sube cada vez más rápido.' };
      if (r.fe > CARG) return { alerta: false, html: 'El lecho va a <b>' + pct(r.fe) + '</b> de la inundación, al comienzo de la zona de carga: el líquido se empieza a acumular.' };
      if (r.le.dP < M.PISO) return { alerta: false, html: 'El lecho pierde ' + num(r.le.dP, 0) + ' Pa/m, menos de los 82 con que el vapor se reparte parejo: la columna está sobrada.' };
      var g = 1 / r.fe; return { alerta: false, html: 'El lecho trabaja por debajo del punto de carga. Los dos flujos pueden llegar a <b>' + num(g, 2) + ' veces</b> los de ahora antes de inundarlo.' };
    },
    prediccion: {
      base: Object.assign({ emp: 'Flexipac 2Y' }, B6), llevar: Object.assign({ emp: 'Flexipac 1Y' }, B6),
      pregunta: function (rb) { return 'El Flexipac 2Y pierde ' + num(rb.le.dP, 0) + ' Pa/m. El 1Y tiene casi el doble de área, con canales la mitad de anchos. ¿Cuánto pierde con los mismos flujos?'; },
      opciones: ['Casi lo mismo', 'El triple', 'Diez veces más'],
      instruccion: 'Escoja el Flexipac 1Y.',
      cumple: function (st) { return st.emp === 'Flexipac 1Y' && comoEn(st, B6); },
      correcta: function (rn, rb) { var q = rn.le.dP / rb.le.dP; return q < 1.7 ? 0 : q < 6 ? 1 : 2; },
      explica: function (rn, rb) { return 'Pierde ' + num(rn.le.dP, 0) + ' Pa/m, ' + num(rn.le.dP / rb.le.dP, 1) + ' veces lo del 2Y, y pasa de ' + pct(rb.fe) + ' a ' + pct(rn.fe) + ' de la inundación. Con más área baja el HETP, pero sube la caída, y la columna tendría que ser más ancha.'; }
    },
    figuras: [LECHO_CV, { titulo: 'La caída', alt: 'La caída del lecho contra el vapor, y los seis empaques.', vistas: [CAIDA_FS, SEIS] }],
    calculo: function (r) {
      var l = r.le, p = r.pt, e = M.EMP[r.s.emp], f = r.fe; return { intro: 'La correlación de Robbins da la caída con el lecho seco y con el líquido. La inundación se busca por la caída que tiene cada empaque en ese punto.', pasos: [
        pasoSim('Los flujos por área', 'Los dos flujos se dividen por el área de la columna. El factor de capacidad junta la velocidad del vapor con su densidad.', { ec: 'G = \\frac{\\dot m_V}{A} \\qquad L = \\frac{\\dot m_L}{A} \\qquad F_s = \\frac{G}{\\sqrt{\\rho_V}}', num: 'G = ' + kn(l.G, 3) + ' \\qquad L = ' + kn(l.L, 3) + '\\ \\mathrm{kg/(s\\,m^2)} \\qquad F_s = ' + kn(l.Fs, 2) + '\\ \\mathrm{Pa^{0{,}5}}', libro: L37('sec-em-caida', 'Libro, sección 37.2') }),
        pasoSim('La caída de Robbins', 'El primer término es la caída con el vapor y el líquido; el segundo cuenta el líquido que se acumula al acercarse a la inundación. La correlación usa unidades inglesas, y aquí van los resultados en pascales por metro.', { num: '\\Delta p_{\\text{seca}} = ' + kn(l.seca, 1) + ' \\qquad \\Delta p = ' + kn(l.dPY, 1) + ' + ' + (l.dPq > 1e5 ? '\\gg 10^5' : kn(l.dPq, 1)) + (l.dPq > 1e5 ? '' : ' = ' + kn(l.dP, 1)) + '\\ \\mathrm{Pa/m}', res: 'El factor seco del ' + r.s.emp + ' es F<sub>pd</sub> = ' + num(e.Fpd, 0) + ' m⁻¹.', libro: L37('exm-em-robbins', 'Libro, ejemplo 37.1') }),
        pasoSim('La caída en la inundación', 'La regla de Kister y Gill la da con el factor de empaque, F<sub>p</sub>. En la ecuación, F<sub>p</sub> va en ft⁻¹ y la caída, en pulgadas de agua por pie.', { ec: '\\Delta p_{\\text{inund}} = 0{,}115\\,F_p^{0{,}7}', num: 'F_p = ' + kn(e.Fp, 0) + '\\ \\mathrm{m^{-1}} \\qquad \\Delta p_{\\text{inund}} = ' + kn(l.fl, 0) + '\\ \\mathrm{Pa/m}', libro: L37('eq-em-kister-gill', 'Libro, ecuación 37.4') }),
        pasoSim('La fracción de inundación', 'Los dos flujos crecen s veces, sin cambiar la relación entre ellos, hasta que la caída llega a la de la inundación. La fracción es 1/s.', { ec: '\\Delta p(s\\,G,\\ s\\,L) = \\Delta p_{\\text{inund}} \\qquad f = \\frac{1}{s}', num: 's = ' + kn(1 / f, 3) + ' \\qquad f = ' + kn(f, 3), libro: L37('exm-em-inundacion', 'Libro, ejemplo 37.2') }),
        pasoSim('El mojado', 'La carga de líquido tiene que cubrir el metal. El mínimo depende del empaque y, en los aleatorios, de la superficie de la pieza.', { ec: e.est ? null : 'q_{\\text{mín}} = q_0\\sqrt{\\frac{200}{a_p}}', num: 'q = \\frac{' + kn(l.QL, 3) + '}{' + kn(l.A, 4) + '} = ' + kn(l.carga, 2) + '\\ \\mathrm{m^3/(h\\,m^2)} \\qquad q_{\\text{mín}} = ' + kn(M.mojado(r.s.emp, r.s.mat), 2), libro: L37('eq-em-mojado', 'Libro, ecuación 37.8') })],
        libro: [L37('sec-em-caida', 'Sección 37.2, Caída de presión y retención de líquido'), L37('sec-em-inundacion', 'Sección 37.3, Punto de carga e inundación'), L37('tbl-em-datos-empaques', 'Tabla 37.7, los datos de los empaques')] };
    }
  };

  /* ================= 7. El diámetro del lecho ================= */
  var PTS = [['cima', 'cima'], ['rect', 'sobre la alimentación'], ['agot', 'bajo la alimentación'], ['fondo', 'fondo']], PIDE = { caida: 'la caída', inund: 'la inundación' };
  function dCol(r) { return M.entero(PTS.map(function (q) { return [q[0], r.dia[q[0]]]; })); }
  function redondo(d) { return M.red05(d); }
  // las barras de diámetro: de lo que pide el techo más exigente a lo que admite el piso
  function barrasD(self, r, filas, titulo, ancho) {
    var De = r.s.De, mx = 0, mn = 9; filas.forEach(function (q) { mx = Math.max(mx, Math.min(q[1].max, 2.2 * q[1].min)); mn = Math.min(mn, q[1].inund, q[1].caida); }); mx = Math.max(mx, De) * 1.08; mn = Math.max(0, Math.min(mn, De) * 0.85);
    var n = filas.length, y1 = 354, XM = ancho - 20, dy = (y1 - 60) / n, a = self.ax = ejes({ x0: 20, x1: XM, y0: 60, y1: y1, xa: mn, xb: mx, ya: 0, yb: 1, yt: [], nx: 5, fx: function (v) { return num(v, 2); }, xl: 'diámetro de la columna, m' }), h = '', h0 = '';
    filas.forEach(function (q, i) {
      var d = q[1], y = 60 + dy * i + (dy - 46) / 2, ok = d.max > d.min, sel = q[2], bien = De >= d.min && De <= d.max;
      h += parche(a.X(De), 24, 24 + 7.2 * q[0].length, y + 13) + parche(a.X(De), XM - (ok ? 96 : 160), XM - 4, y + 13) + TX(24, y + 13, q[0], (sel ? 'f-v' : 'f-t') + ' f-halo');
      if (ok) h0 += RC(a.X(d.min), y + 20, a.X(Math.min(d.max, mx)) - a.X(d.min), 22, { fill: bien ? '#485E76' : '#44494E' });
      h += LN(a.X(d.inund), y + 17, a.X(d.inund), y + 45, { stroke: S1, 'stroke-width': 3 }) + LN(a.X(d.caida), y + 17, a.X(d.caida), y + 45, { stroke: S2, 'stroke-width': 3 }) + (d.max < mx ? LN(a.X(d.max), y + 17, a.X(d.max), y + 45, { stroke: S3, 'stroke-width': 3 }) : '');
      h += TX(XM - 4, y + 13, ok ? num(d.min, 2) + ' a ' + num(d.max, 2) + NB + 'm' : 'sin diámetro que cumpla', (sel ? 'f-v' : 'f-t') + ' f-halo', 'end', ok ? null : col(C.alerta));
    });
    h = TX(12, 20, titulo, 'f-t') + leyenda(12, 44, [[S1, 'inundación, ' + num(r.s.fm, 0) + NB + '%', null, 140], [S2, num(r.s.dpm, 0) + ' Pa/m', null, 90], [S3, 'máximo', null, 80]]) + a.svg + h0 + LN(a.X(De), 54, a.X(De), y1, { stroke: C.tinta, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }) + h + punto(a.X(De), y1, 6);
    return h;
  }
  var DIAM_P = grafica({
    titulo: 'Lo que pide cada punto', ancha: true, vista: [430, 400], altoCel: 370,
    alt: 'El intervalo de diámetros que sirve en la cima, sobre la alimentación, bajo la alimentación y en el fondo. El mínimo lo pone la inundación o la caída de diseño, y el máximo, la caída mínima o el mojado. Una línea marca el diámetro de ahora.',
    dib: function (r) { return barrasD(this, r, PTS.map(function (q) { return [q[1], r.dia[q[0]], false]; }), 'los cuatro puntos de la columna con ' + r.s.emp, 430); }
  });
  var DIAM_E = grafica({
    titulo: 'Lo que pide cada empaque', vista: [390, 400], altoCel: 380,
    alt: 'El intervalo de diámetros que sirve en toda la columna con cada uno de los seis empaques. El que está en pantalla va resaltado.',
    dib: function (r) { return barrasD(this, r, M.EMPS.map(function (e) { return [e, r.dias[e], e === r.s.emp]; }), 'la columna completa con cada empaque', 390); }
  });
  var B7 = { emp: 'Flexipac 2Y', De: 0.5, ce: 100, fm: 70, mat: 'tratado' };
  var DLECHO_ESC = {
    id: 'diametro-lecho', titulo: 'El diámetro del lecho', corto: 'Diámetro',
    pregunta: '¿Qué manda en el diámetro de la columna empacada: la inundación o la caída de presión?',
    controles: ['emp', 'De', 'fm', 'dpm'], mas: ['ce', 'mat'], datos: ['emp', 'De', 'fm', 'dpm', 'ce', 'mat'],
    info: function (r) { var q = dCol(r), e = M.EMP[r.s.emp]; return q.min ? (e.d ? 'Una columna debe medir por lo menos diez veces la pieza: ' + un(e.d / 100, 2, 'm') + '.' : 'El estructurado se corta a la medida de la columna.') : ''; },
    kpis: function (r) {
      var q = dCol(r); return [
        { etiqueta: 'Diámetro mínimo', valor: num(q.min, 2), unidad: 'm', nota: 'lo pide ' + PIDE[q.manda] + ', en ' + NOMC2[q.pmin], alerta: r.s.De < q.min - 1e-9 },
        { etiqueta: 'Diámetro máximo', valor: num(q.max, 2), unidad: 'm', nota: (q.arriba === 'piso' ? 'por caída mínima, ' : 'por mojado, ') + (q.pmax === 'cima' || q.pmax === 'fondo' ? 'en ' + NOMC2[q.pmax] : PTS.filter(function (z) { return z[0] === q.pmax; })[0][1]), alerta: r.s.De > q.max + 1e-9 },
        { etiqueta: 'Diámetro escogido', valor: num(r.s.De, 2), unidad: 'm', nota: q.max > q.min && redondo(q.min) <= q.max ? 'el mínimo, redondeado, ' + num(redondo(q.min), 2) : 'ningún múltiplo de 0,05 m cumple' }];
    },
    veredicto: function (r) {
      var q = dCol(r), De = r.s.De, f = Math.max.apply(null, PTS.map(function (z) { return M.fraccion(M.PT[z[0]], De, r.s.emp, r.s.ce / 100, r.s.ce / 100); }));
      if (q.max < q.min) return { alerta: true, html: 'Ningún diámetro cumple: ' + NOMC2[q.pmin] + ' pide ' + pide(q.min, q.max) + ' o más, y ' + NOMC2[q.pmax] + ' admite hasta ' + met(q.max) + '.' };
      if (f >= 1) return { alerta: true, html: 'Con <b>' + met(De) + '</b> la columna se inunda. Pide por lo menos ' + pide(q.min, De) + '.' };
      if (De < q.min - 1e-9) return { alerta: true, html: 'Con <b>' + met(De) + '</b> la columna queda angosta: ' + NOMC2[q.pmin] + ' pasa ' + (q.manda === 'caida' ? 'de los ' + num(r.s.dpm, 0) + ' Pa/m de diseño' : 'del ' + num(r.s.fm, 0) + ' % de la inundación') + '. Pide ' + pide(q.min, De) + '.' };
      if (De > q.max + 1e-9) return { alerta: true, html: 'Con <b>' + met(De) + '</b> la columna queda ancha: en ' + NOMC2[q.pmax] + (q.arriba === 'piso' ? ' el lecho pierde menos de 82 Pa/m y el vapor se reparte mal.' : ' el líquido no moja el empaque.') };
      if (M.EMP[r.s.emp].d && De < M.EMP[r.s.emp].d / 100 - 1e-9) return { alerta: true, html: 'Los ' + met(De) + ' no llegan a diez veces la pieza, <b>' + un(M.EMP[r.s.emp].d / 100, 2, 'm') + '</b>: junto a la pared el lecho queda flojo y el líquido se va por ahí.' };
      return { alerta: false, html: 'Los ' + met(De) + ' cumplen en los cuatro puntos. El mínimo, ' + met(q.min) + ', lo pone <b>' + PIDE[q.manda] + '</b> en ' + NOMC2[q.pmin] + '.' };
    },
    prediccion: {
      base: Object.assign({ dpm: 200 }, B7), llevar: Object.assign({ dpm: 400 }, B7),
      pregunta: function (rb) { return 'La caída de diseño, 200 Pa/m, pide ' + met(dCol(rb).min) + '. Si se permite el doble, 400 Pa/m, ¿cuánto se angosta la columna?'; },
      opciones: ['Poco: aparece el otro techo', 'La mitad', 'Un 30 %'],
      instruccion: 'Suba la caída de diseño a 400 Pa/m.',
      cumple: function (st) { return st.dpm === 400 && comoEn(st, B7); },
      correcta: function (rn, rb) { var q = 1 - dCol(rn).min / dCol(rb).min; return q < 0.17 ? 0 : q < 0.4 ? 2 : 1; },
      explica: function (rn, rb) { return 'Baja solo a ' + met(dCol(rn).min) + '. La caída ya admitiría ' + met(dCol(rn).caida) + ', pero el límite de ' + num(rn.s.fm, 0) + ' % de la inundación pide más, y pasa a mandar él.'; }
    },
    figuras: [DIAM_P, DIAM_E],
    calculo: function (r) {
      var q = dCol(r), d = r.dia[q.pmin], p = M.PT[q.pmin], f = r.s.ce / 100, l = M.lecho(p, d.min, r.s.emp, f, f), m = r.dia[q.pmax], pm = M.PT[q.pmax]; return { intro: 'El diámetro se busca en cuatro puntos de la columna. En cada uno, dos techos ponen el mínimo y dos pisos, el máximo. La columna toma el mínimo más grande y el máximo más chico.', pasos: [
        pasoSim('El punto que manda', 'En ' + NOMC2[q.pmin] + ' los flujos y las propiedades son estos.', { num: '\\dot m_V = ' + kn(p.mV * f, 4) + ' \\qquad \\dot m_L = ' + kn(p.mL * f, 4) + '\\ \\mathrm{kg/s} \\\\ \\rho_V = ' + kn(p.rG, 3) + ' \\qquad \\rho_L = ' + kn(p.rL, 1) + '\\ \\mathrm{kg/m^3} \\qquad \\mu_L = ' + kn(p.mu, 3) + '\\ \\mathrm{mPa\\,s}', libro: L37('tbl-em-caso', 'Libro, tabla 37.1') }),
        pasoSim('El techo de la inundación', 'Se busca el diámetro que deja el lecho en la fracción de diseño, con la caída de Robbins.', { ec: 'f(D) = f_{\\text{dis}}', num: 'f_{\\text{dis}} = ' + kn(r.s.fm / 100, 2) + ' \\quad\\Rightarrow\\quad D = ' + kn(d.inund, 3) + '\\ \\mathrm{m}', libro: L37('sec-em-inundacion', 'Libro, sección 37.3') }),
        pasoSim('El techo de la caída', 'Se busca el diámetro que deja la caída en el valor de diseño.', { ec: '\\Delta p(D) = \\Delta p_{\\text{dis}}', num: '\\Delta p_{\\text{dis}} = ' + kn(r.s.dpm, 0) + '\\ \\mathrm{Pa/m} \\quad\\Rightarrow\\quad D = ' + kn(d.caida, 3) + '\\ \\mathrm{m}', res: 'Manda ' + PIDE[q.manda] + ', con <b>' + un(q.min, 3, 'm') + '</b>. Ahí G = ' + num(l.G, 3) + ' kg/(s·m²).', libro: L37('exm-em-diametro', 'Libro, ejemplo 37.3') }),
        pasoSim('Los pisos', 'Con más diámetro el vapor va más despacio. Por debajo de 82 Pa/m se reparte mal, y por debajo de la carga mínima el líquido no moja el empaque.', { num: 'D_{82} = ' + kn(m.piso, 3) + '\\ \\mathrm{m} \\qquad D_{\\text{mojado}} = ' + kn(m.mojado, 2) + '\\ \\mathrm{m}', res: 'El más exigente está en ' + NOMC2[q.pmax] + ': la columna no debe pasar de ' + un(q.max, 2, 'm') + '.', libro: L37('sec-em-diametro', 'Libro, sección 37.4') })],
        libro: [L37('sec-em-diametro', 'Sección 37.4, El diámetro'), L37('tbl-em-diametros', 'Tabla 37.3, el diámetro que pide cada techo'), L37('exm-em-diametro', 'Ejemplo 37.3, el diámetro de la columna de la pectina')] };
    }
  };
  var NOMC2 = { cima: 'la cima', rect: 'el punto sobre la alimentación', agot: 'el punto bajo la alimentación', fondo: 'el fondo' };

  /* ================= 8. La altura y los lechos ================= */
  // las etapas que hace la altura instalada si el HETP real es kh veces el de la regla
  function hace(r) { var k = r.col, f = (1 + r.s.mar / 100) / (r.s.kh / 100); return { N: k.N * f, falta: k.N * (1 - f), f: f }; }
  var COLUMNA = grafica({
    titulo: 'La columna empacada', ancha: true, vista: [430, 400], altoCel: 390,
    alt: 'La columna empacada, con las alturas a escala y el ancho ampliado tres veces, con sus lechos, el distribuidor de la cima, los redistribuidores, la alimentación y el fondo. A la izquierda va la altura de cada lecho y a la derecha, la presión y la temperatura de la cima y del fondo.',
    dib: function (r) {
      var k = r.col, h = ''; if (k.alta) return TX(215, 190, 'la columna no opera con esta carga', 'f-vg', 'middle', col(C.alerta)) + TX(215, 216, 'el lecho se inunda y la altura deja de valer', 'f-t', 'middle');
      var H = k.H, s = Math.min(372 / Math.max(H, 6), 21), W = entre(k.D * s * 3, 20, 96), xc = 150, xl = xc - W / 2, y0 = 14, yy = function (z) { return y0 + z * s; }, z = 1.2192, piso = y0 + H * s, dentro = '', et = '';
      h += E('rect', { x: r1(xl), y: r1(y0), width: r1(W), height: r1(H * s), rx: 8, fill: '#3A3C3E', stroke: C.tinta, 'stroke-width': 2.2 });
      var ym = [], lecho = function (Z, n, sec) {
        var y = yy(z), hh = Z * s; dentro += RC(xl + 1.5, y, W - 3, hh, { fill: sec === 'r' ? '#47515A' : '#5B4B36' }); var p = 7; for (var i = -hh; i < W; i += p) dentro += PA('M' + r1(xl + Math.max(0, i)) + ' ' + r1(y + Math.max(0, -i)) + 'L' + r1(xl + Math.min(W, i + hh)) + ' ' + r1(y + Math.min(hh, W - i)), { stroke: sec === 'r' ? '#8FA3B8' : '#BFA077', 'stroke-width': 0.9 });
        dentro += LN(xl, y + hh, xl + W, y + hh, { stroke: C.tinta, 'stroke-width': 1.6 }); ym.push([y, y + hh, Z, sec]); z += Z;
      }, dist = function (alto, tipo) {
        var y = yy(z + alto) - Math.min(5, 0.4 * alto * s); dentro += LN(xl + 3, y - 3, xl + W - 3, y - 3, { stroke: S1, 'stroke-width': 4 }); for (var i = 0; i < 6; i++) dentro += LN(xl + W * (i + 0.7) / 6.4, y, xl + W * (i + 0.7) / 6.4, yy(z + alto) + 5, { stroke: S1, 'stroke-width': 1.1 });
        var a = y - 3; et += LN(xl + W + 2, a, xl + W + 22, a, { stroke: C.guia, 'stroke-width': 1.2 }) + TX(xl + W + 26, a + 5, tipo, 'f-ts'); z += alto;
      };
      var i; dist(0.40, 'distribuidor'); for (i = 0; i < k.lr.n; i++) { lecho(k.lr.Z, k.lr.N, 'r'); if (i < k.lr.n - 1) dist(0.62, 'redistribuidor'); }
      var zf = z; dist(0.62, 'alimentación'); for (i = 0; i < k.la.n; i++) { lecho(k.la.Z, k.la.N, 's'); if (i < k.la.n - 1) dist(0.62, 'redistribuidor'); }
      z += 0.30; var yl = yy(H - 1.6); dentro += RC(xl + 1.5, yl, W - 3, piso - yl - 8, { fill: '#485E76' });
      h += dentro + et + E('rect', { x: r1(xl), y: r1(y0), width: r1(W), height: r1(H * s), rx: 8, fill: 'none', stroke: C.tinta, 'stroke-width': 2.2 });
      ym.forEach(function (q) { var m = (q[0] + q[1]) / 2; h += LN(xl - 10, q[0] + 1, xl - 10, q[1] - 1, { stroke: C.guia, 'stroke-width': 1.4 }) + LN(xl - 14, q[0] + 1, xl - 6, q[0] + 1, { stroke: C.guia, 'stroke-width': 1.4 }) + LN(xl - 14, q[1] - 1, xl - 6, q[1] - 1, { stroke: C.guia, 'stroke-width': 1.4 }) + TX(xl - 17, m + 5, un(q[2], 2, 'm'), 'f-v', 'end'); });
      var yf = yy(zf + 0.3); h += flechaH(18, xl - 2, yf, S1);
      // a la derecha, la presión y la persona de 1,75 m
      h += TX(424, y0 + 14, kPa(M.COL.p) + ' · ' + gC(M.burbuja(M.COL.xD, M.COL.p).T), 'f-t', 'end') + TX(424, piso - 24, kPa(k.pB) + ' · ' + gC(k.TB), 'f-t', 'end') + TX(424, piso - 5, 'altura total, ' + un(H, 1, 'm'), 'f-v', 'end') + TX(424, y0 + 36, 'ancho ampliado 3 veces', 'f-ts', 'end');
      h += persona(xl + W + 26, piso, 1.75 * s) + LN(12, piso, 424, piso, { stroke: C.tinta, 'stroke-width': 1.4 });
      return h;
    }
  });
  function flechaH(x1, x2, y, c) { return LN(x1, y, x2 - 6, y, { stroke: c, 'stroke-width': 2 }) + PA('M' + r1(x2) + ' ' + r1(y) + 'l-8 -4.5v9Z', { fill: c }); }
  function persona(x, y, h) { var c = h * 0.075; return E('circle', { cx: r1(x), cy: r1(y - h + c), r: r1(c), fill: C.sec }) + E('path', { d: 'M' + r1(x) + ' ' + r1(y - h + 2 * c) + 'V' + r1(y - 0.47 * h) + 'M' + r1(x - 0.12 * h) + ' ' + r1(y - 0.5 * h) + 'L' + r1(x - 0.05 * h) + ' ' + r1(y - 0.80 * h) + 'H' + r1(x + 0.05 * h) + 'L' + r1(x + 0.12 * h) + ' ' + r1(y - 0.5 * h) + 'M' + r1(x - 0.07 * h) + ' ' + r1(y) + 'L' + r1(x) + ' ' + r1(y - 0.47 * h) + 'L' + r1(x + 0.07 * h) + ' ' + r1(y), fill: 'none', stroke: C.sec, 'stroke-width': r1(Math.max(1.6, 0.07 * h)), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); }
  var HETPS = grafica({
    titulo: 'El HETP de cada etapa', vista: [380, 400], altoCel: 370,
    alt: 'La altura que pide cada etapa de equilibrio, de la cima al fondo, en barras: la de la regla y lo que agregan la corrección por la pendiente y la de la tensión superficial.',
    dib: function (r) {
      var k = r.col, et = k.E.et, n = et.length, mx = 0; et.forEach(function (e) { mx = Math.max(mx, e.H); }); var a = this.ax = ejes({ x0: 46, x1: 366, y0: 56, y1: 354, xa: 0, xb: arriba(mx * 1.05, 4), ya: n + 0.6, yb: 0.4, yt: et.filter(function (e) { return e.n === 1 || e.n % 5 === 0 || e.n === n; }).map(function (e) { return e.n; }), nx: 4, fy: function (v) { return num(v, 0); }, xl: 'HETP, m' }), h = '', w = Math.abs(a.Y(2) - a.Y(1)) * 0.76;
      et.forEach(function (e) {
        var y = a.Y(e.n) - w / 2, x1 = a.X(e.h0), x2 = a.X(e.h0 * e.cl), x3 = a.X(e.H); h += RC(a.X(0), y, x1 - a.X(0), w, { fill: '#A9BDD6' }) + RC(x1, y, x2 - x1, w, { fill: S1 }) + RC(x2, y, x3 - x2, w, { fill: '#E0A35C' });
      });
      return TX(12, 20, 'etapa, desde la cima', 'f-t') + [['la regla', '#A9BDD6', 12], ['pendiente', S1, 96], ['tensión superficial', '#E0A35C', 194]].map(function (q) { return RC(q[2], 32, 11, 11, { fill: q[1] }) + TX(q[2] + 15, 42, q[0], 'f-ts'); }).join('') + a.svg + h;
    }
  });
  var B8 = { emp: 'Flexipac 2Y', De: 0.5, ce: 100, fs: 1.5, mar: 12 };
  var ALTURA_ESC = {
    id: 'altura', titulo: 'La altura y los lechos', corto: 'Altura',
    pregunta: '¿Cuántos metros de empaque hacen la separación, y en cuántos lechos se reparten?',
    controles: ['emp', 'De', 'mar', 'kh'], mas: ['fs', 'ce'], datos: ['emp', 'De', 'mar', 'kh', 'fs', 'ce'],
    info: function (r) { var k = r.col; return k.alta ? '' : 'Cada lecho mide como mucho ' + un(k.lr.zm, 1, 'm') + ': 10 diámetros, sin pasar de 6 m ni de 10 etapas. Entre uno y otro va un redistribuidor.'; },
    kpis: function (r) {
      var k = r.col, h = hace(r); if (k.alta) return [{ etiqueta: 'Altura de empaque', valor: 'no opera', unidad: '', nota: 'el lecho se inunda', alerta: true }, { etiqueta: 'Etapas que hace', valor: 'no opera', unidad: '', nota: '', alerta: true }, { etiqueta: 'Caída de la columna', valor: 'no opera', unidad: '', nota: '', alerta: true }];
      return [
        { etiqueta: 'Altura de empaque', valor: num(k.Z, 2), unidad: 'm', nota: 'en ' + plural(k.lr.n + k.la.n, 'lecho', 'lechos') + '; HETP de la regla, ' + num(k.h0, 2) + ' m' },
        { etiqueta: 'Etapas que hace', valor: num(h.N, 1), unidad: '', nota: 'la separación pide ' + num(k.N, 1), alerta: h.falta > 0.05 },
        { etiqueta: 'Caída de la columna', valor: num(k.pB - M.COL.p, 1), unidad: 'kPa', nota: 'el fondo queda a ' + gC(k.TB) }];
    },
    veredicto: function (r) {
      var k = r.col, h = hace(r); if (k.alta) return { alerta: true, html: 'Con ' + met(r.s.De) + ' el lecho <b>se inunda</b> en ' + NOMC2[k.peor] + ', y la columna pide más diámetro.' };
      if (k.fr[k.peor] > 0.8) return { alerta: true, html: 'El lecho va a <b>' + pct(k.fr[k.peor]) + '</b> de la inundación en ' + NOMC2[k.peor] + '. Antes de contar metros, pide más diámetro.' };
      if (h.falta > 0.05) return { alerta: true, html: (r.s.mar > 0 ? 'El margen de ' + num(r.s.mar, 0) + ' % no alcanza: con ese HETP, los ' : 'La altura va sin margen: con ese HETP, los ') + un(k.Z, 2, 'm') + ' hacen ' + num(h.N, 1) + ' etapas y <b>faltan ' + num(h.falta, 1) + '</b>.' };
      return { alerta: false, html: 'Son <b>' + un(k.Z, 2, 'm') + '</b> de empaque en ' + plural(k.lr.n + k.la.n, 'lecho', 'lechos') + ', y la columna mide ' + un(k.H, 1, 'm') + '. ' + (h.f > 1.005 ? (num(-h.falta, 1) === '1,0' ? 'Le sobra una etapa' : 'Le sobran ' + num(-h.falta, 1) + ' etapas') + '.' : 'Las etapas salen justas, sin margen.') };
    },
    prediccion: {
      base: Object.assign({ kh: 100 }, B8), llevar: Object.assign({ kh: 120 }, B8),
      pregunta: function (rb) { return 'La altura tiene un margen de 12 %. Si el HETP real resulta 20 % mayor que el de la regla, ¿cuántas de las ' + num(rb.col.N, 1) + ' etapas le faltan a la columna?'; },
      opciones: ['Ninguna: el margen alcanza', 'Poco más de una', 'Más de tres'],
      instruccion: 'Suba el HETP real a 120 %.',
      cumple: function (st) { return st.kh === 120 && comoEn(st, B8); },
      correcta: function (rn) { var f = hace(rn).falta; return f <= 0.05 ? 0 : f < 2.5 ? 1 : 2; },
      explica: function (rn) { var h = hace(rn); return 'Faltan ' + num(h.falta, 1) + ': los ' + un(rn.col.Z, 2, 'm') + ' hacen ' + num(h.N, 1) + ' etapas. La regla suele dar más HETP del que se mide, y entonces sobra empaque; para esta mezcla no hay uno medido.'; }
    },
    figuras: [COLUMNA, HETPS],
    calculo: function (r) {
      var k = r.col, e = M.EMP[r.s.emp], q = k.E.et.filter(function (x) { return !x.rec; })[0], u = k.E.et[0]; return { intro: 'Las etapas se cuentan con la presión de cada una, y la presión depende de la altura. La cuenta se repite hasta que las dos cierran; aquí está la última vuelta.', pasos: [
        pasoSim('Las etapas', 'Se escalona con el equilibrio a la presión de cada etapa. El rehervidor hace una, y el empaque, las demás.', { num: 'N = ' + kn(k.E.N, 2) + ' \\qquad N_e = ' + kn(k.Nr, 0) + ' + ' + kn(k.Na, 2) + ' = ' + kn(k.N, 2), libro: L37('sec-em-altura', 'Libro, sección 37.6') }),
        pasoSim('El HETP de la regla', e.est ? 'Para la lámina corrugada a 45°, solo depende del área del empaque.' : 'Para el aleatorio se toma el mayor de los dos valores, y en columnas de menos de 0,67 m no se toma menor que el diámetro.', { ec: e.est ? '\\mathrm{HETP}_0 = \\frac{100}{a_p} + 0{,}10' : '\\mathrm{HETP}_0 = \\text{máx}\\left(18\\,d_p,\\ \\frac{93}{a_p}\\right)', num: e.est ? '\\mathrm{HETP}_0 = \\frac{100}{' + kn(e.a, 0) + '} + 0{,}10 = ' + kn(k.h0, 3) + '\\ \\mathrm{m}' : '18\\times ' + kn(e.d / 1000, 3) + ' = ' + kn(18 * e.d / 1000, 2) + ' \\qquad \\frac{93}{' + kn(e.a, 0) + '} = ' + kn(93 / e.a, 2) + ' \\qquad \\mathrm{HETP}_0 = ' + kn(k.h0, 2) + '\\ \\mathrm{m}', libro: L37(e.est ? 'eq-em-regla-estructurado' : 'eq-em-regla-aleatorio', e.est ? 'Libro, ecuación 37.11' : 'Libro, ecuación 37.12') }),
        pasoSim('La corrección por la pendiente', 'La razón λ compara la pendiente del equilibrio con la de la recta de operación. Lejos de 1, la etapa pide más altura.', { ec: '\\lambda = \\frac{m\\,\\dot n_V}{\\dot n_L} \\qquad \\frac{\\mathrm{HETP}}{\\mathrm{HETP}_0} = 1 + 0{,}278\\,\\lvert\\ln\\lambda\\rvert^3', num: '\\lambda_1 = ' + kn(u.lam, 3) + ' \\Rightarrow ' + kn(u.cl, 3) + (q ? ' \\qquad {\\lambda_{' + q.n + '} = ' + kn(q.lam, 3) + ' \\Rightarrow ' + kn(q.cl, 3) + '}' : ''), res: q ? 'La etapa ' + q.n + ' es la primera bajo la alimentación, donde el líquido crece casi cinco veces.' : null, libro: L37('eq-em-lambda', 'Libro, ecuación 37.14') }),
        pasoSim('La altura', 'Se suman las etapas de cada sección. En el agotamiento el líquido lleva más agua, moja peor y su HETP se multiplica por ' + num(r.s.fs, 1) + '. Al total se le agrega el margen.', { ec: 'Z = (1 + \\text{margen})\\sum \\mathrm{HETP}_j', num: 'Z_{\\text{rect}} = ' + kn(k.Zr, 2) + ' \\qquad Z_{\\text{agot}} = ' + kn(k.Za, 2) + ' \\qquad Z = ' + kn(k.Z, 2) + '\\ \\mathrm{m}', libro: L37('exm-em-hetp', 'Libro, ejemplo 37.5') }),
        pasoSim('Los lechos', 'El líquido se va hacia la pared a medida que baja. Por eso cada lecho se corta a 10 diámetros, 6 m o 10 etapas, lo que llegue primero.', { num: 'n_{\\text{rect}} = ' + k.lr.n + '\\ \\text{de}\\ ' + kn(k.lr.Z, 2) + '\\ \\mathrm{m} \\qquad n_{\\text{agot}} = ' + k.la.n + '\\ \\text{de}\\ ' + kn(k.la.Z, 2) + '\\ \\mathrm{m}', libro: L37('sec-em-internos', 'Libro, sección 37.5') }),
        pasoSim('La presión y la altura total', 'A la caída del empaque se suman 0,10 kPa por cada distribuidor y 0,02 de la última rejilla. A los lechos, el espacio de los internos, 1,22 m arriba y 3,05 abajo.', { num: k.alta ? null : 'p_W = ' + kn(M.COL.p, 1) + ' + ' + kn(k.dLechos, 2) + ' + ' + kn(k.dInter, 2) + ' = ' + kn(k.pB, 2) + '\\ \\mathrm{kPa} \\qquad H = ' + kn(k.H, 2) + '\\ \\mathrm{m}', libro: L37('exm-em-columna', 'Libro, ejemplo 37.6') })],
        libro: [L37('sec-em-hetp', 'Sección 37.7, El HETP'), L37('fig-em-hetp', 'Figura 37.6, el HETP de cada etapa'), L37('exm-em-columna', 'Ejemplo 37.6, la columna empacada de la pectina'), L37('fig-em-comparacion', 'Figura 37.8, la columna con platos y con empaque')] };
    }
  };

  /* ================= 9. La presión del fondo ================= */
  var INTR = { platos: 'platos', aleatorio: 'empaque aleatorio', estructurado: 'empaque estructurado', diseno: 'la gasa' }, LIQTX = { residuo: 'el residuo final', carga: 'la carga inicial' };
  var IC = { platos: S3, aleatorio: S2, estructurado: S1, diseno: C.tinta };
  function etapasTx(n) { return !(n >= 1) ? 'ninguna' : n > 100 ? 'más de 100' : num(Math.floor(n + 1e-9), 0); }
  var TvsN = grafica({
    titulo: 'La temperatura del calderín', ancha: true, vista: [430, 400], altoCel: 370,
    alt: 'La temperatura del calderín contra el número de etapas de la columna, con platos, con empaque aleatorio, con estructurado y con la gasa a la caída de diseño. Una línea horizontal marca el límite.',
    dib: function (r) {
      var s = r.s, T0 = r.fon.Tsin, f = function (i, N) { return M.tBurb(s.res, s.pc + (N - 1) * M.dpEtapa(s, i)); }, mx = Math.max(s.tmax, f('platos', 16)) + 6, mn = Math.min(T0, s.tmax) - 6, a = this.ax = ejes({ x0: 46, x1: 414, y0: 58, y1: 354, xa: 1, xb: 16, ya: Math.floor(mn / 5) * 5, yb: Math.ceil(mx / 5) * 5, xt: [1, 4, 7, 10, 13, 16], ny: 5, xl: 'etapas de equilibrio, contando el calderín' }), h = '', k;
      h += RC(46, 58, 368, a.Y(s.tmax) - 58, { fill: '#483C37' });
      a.svg = a.svg; var c = '';
      ['platos', 'aleatorio', 'estructurado', 'diseno'].forEach(function (i) { var P = []; for (k = 1; k <= 16; k += 0.5) P.push([a.X(k), a.Y(f(i, k))]); c += PA(poly(P), { stroke: IC[i], 'stroke-width': i === s.intr ? 3.8 : 2, opacity: i === s.intr ? null : 0.75 }); });
      c += LN(46, a.Y(s.tmax), 414, a.Y(s.tmax), { stroke: C.alerta, 'stroke-width': 1.8, 'stroke-dasharray': '7 4' });
      // el rótulo del límite va arriba de su línea, o debajo si ahí pasa una curva
      var yl = a.Y(s.tmax), pasa = function (lo, hi) { return ['platos', 'aleatorio', 'estructurado', 'diseno'].some(function (i) { return [12, 13.5, 15, 16].some(function (N) { var y = a.Y(f(i, N)); return y > lo && y < hi; }); }); }, abajo = pasa(yl - 22, yl + 1) && !pasa(yl - 1, yl + 22);
      return TX(12, 20, 'temperatura, °C', 'f-t') + leyenda(12, 42, [[IC.platos, 'platos', null, 76], [IC.aleatorio, 'aleatorio', null, 94], [IC.estructurado, 'estructurado', null, 116], [IC.diseno, 'gasa', null, 60]]) + recorte(a, h) + a.svg + recorte(a, c) + TX(410, yl + (abajo ? 17 : -7), 'límite, ' + num(s.tmax, 0) + ' °C', 'f-ts f-halo', 'end', col(C.alerta)) + punto(a.X(s.Ne), a.Y(entre(r.fon.T, a.o.ya, a.o.yb)));
    },
    leer: function (r, x) { var a = this.ax, s = r.s, N = entre(Math.round(a.inv(x)), 1, 16); return lectura(a, a.X(N), plural(N, 'etapa', 'etapas'), ['platos', 'aleatorio', 'estructurado', 'diseno'].map(function (i) { return [IC[i], { platos: 'platos', aleatorio: 'aleatorio', estructurado: 'estructurado', diseno: 'gasa' }[i] + ', ' + gC(M.tBurb(s.res, s.pc + (N - 1) * M.dpEtapa(s, i)))]; })); }
  });
  var BURB = grafica({
    titulo: 'La presión que admite el fondo', vista: [380, 400], altoCel: 370,
    alt: 'La presión de burbuja del líquido del calderín contra la temperatura. La temperatura límite fija la presión máxima del fondo; de ahí para abajo está la presión de la cima, y entre las dos, la caída que puede gastar la columna.',
    dib: function (r) {
      var s = r.s, F = r.fon, pmx = Math.max(F.pm, F.p, s.pc) * 1.25, Tb = Math.max(s.tmax, F.T) + 8, Ta = Math.min(F.Tsin, s.tmax) - 12, a = this.ax = ejes({ x0: 52, x1: 366, y0: 38, y1: 354, xa: Math.floor(Ta / 5) * 5, xb: Math.ceil(Tb / 5) * 5, ya: 0, yb: arriba(pmx, 5), nx: 4, ny: 5, xl: 'temperatura del calderín, °C' }), P = [], Q = [], t, h = '';
      for (var i = 0; i <= 50; i++) { t = a.o.xa + (a.o.xb - a.o.xa) * i / 50; P.push([a.X(t), a.Y(M.pBurb(s.res, t))]); Q.push([a.X(t), a.Y(M.pBurb(s.res === 'residuo' ? 'carga' : 'residuo', t))]); }
      if (F.pm > s.pc) h += RC(52, a.Y(F.pm), 314, a.Y(s.pc) - a.Y(F.pm), { fill: '#4A5220' });
      h += PA(poly(Q), { stroke: GR, 'stroke-width': 1.8, 'stroke-dasharray': '6 4' }) + PA(poly(P), { stroke: S1, 'stroke-width': 3 });
      h += LN(a.X(s.tmax), 38, a.X(s.tmax), 354, { stroke: C.alerta, 'stroke-width': 1.8, 'stroke-dasharray': '7 4' }) + LN(52, a.Y(F.pm), a.X(s.tmax), a.Y(F.pm), { stroke: C.alerta, 'stroke-width': 1.4, 'stroke-dasharray': '3 3' }) + LN(52, a.Y(s.pc), 366, a.Y(s.pc), { stroke: S2, 'stroke-width': 2 });
      var h2 = TX(12, 20, 'presión, kPa', 'f-t') + leyenda(106, 20, [[S1, s.res === 'residuo' ? 'residuo' : 'carga', null, 80], [GR, s.res === 'residuo' ? 'carga' : 'residuo', '6 4', 72], [S2, 'cima, ' + num(s.pc, 2), null, 90]]) + a.svg + recorte(a, h) + aro(a.X(s.tmax), a.Y(F.pm), C.alerta, 5) + punto(a.X(entre(F.T, a.o.xa, a.o.xb)), a.Y(Math.min(F.p, a.o.yb)));
      var ba = F.pm < s.pc && a.Y(F.pm) - a.Y(s.pc) < 20;      // el rótulo de la máxima, sin tocar la línea de la cima
      h2 += TX(58, a.Y(F.pm) + (ba ? 17 : -6), 'máxima, ' + num(F.pm, 2), 'f-ts f-halo', null, col(C.alerta));
      return h2;
    },
    leer: function (r, x) { var a = this.ax, t = a.inv(x); return lectura(a, x, un(t, 1, '°C'), [[S1, (r.s.res === 'residuo' ? 'residuo' : 'carga') + ', ' + un(M.pBurb(r.s.res, t), 2, 'kPa')]]); }
  });
  var B9 = { Ne: 10, pc: 1.5, tmax: 90, res: 'residuo' };
  var FONDO_ESC = {
    id: 'fondo-vacio', titulo: 'La presión del fondo', corto: 'Fondo',
    pregunta: '¿Cuántas etapas caben entre la presión de la cima y la que aguanta el calderín?',
    controles: ['intr', 'Ne', 'pc', 'tmax'], mas: ['res', 'dpo', 'hb'], datos: ['intr', 'Ne', 'pc', 'tmax', 'res', 'dpo', 'hb'],
    info: function (r) { return 'Es la columna del aceite de cítricos, por lotes y al vacío. Con platos cada etapa pierde 1,03 kPa; con la gasa a la caída de diseño, ' + num(M.dpEtapa(r.s, 'diseno'), 3) + '.'; },
    kpis: function (r) {
      var F = r.fon, n = Math.floor(F.Nm + 1e-9); return [
        { etiqueta: 'Calderín', valor: num(F.T, 1), unidad: '°C', nota: 'límite, ' + num(r.s.tmax, 0) + ' °C', alerta: F.T > r.s.tmax },
        { etiqueta: 'Presión del fondo', valor: num(F.p, 2), unidad: 'kPa', nota: 'admite hasta ' + num(F.pm, 2), alerta: F.p > F.pm },
        { etiqueta: 'Etapas que caben', valor: etapasTx(F.Nm), unidad: '', nota: F.Nm > 0 ? num(1000 * F.de, F.de < 0.1 ? 1 : 0) + ' Pa por etapa' : 'la cima ya pasa del límite', alerta: r.s.Ne > F.Nm }];
    },
    veredicto: function (r) {
      var F = r.fon, s = r.s, x; if (F.Nm <= 0) return { alerta: true, html: 'Con la cima a ' + kPa(s.pc) + ' ' + LIQTX[s.res] + ' hierve a <b>' + gC(F.Tsin) + '</b> antes de contar la columna. Hace falta más vacío.' };
      if (F.T > s.tmax) { x = ['aleatorio', 'estructurado', 'diseno'].filter(function (i) { return F.nm[i] >= s.Ne && F.de > M.dpEtapa(s, i); })[0]; return { alerta: true, html: 'Con ' + INTR[s.intr] + ' el calderín llega a <b>' + gC(F.T) + '</b>. ' + (Math.floor(F.Nm) < 2 ? 'Solo cabe el calderín' : 'Solo caben ' + etapasTx(F.Nm) + ' etapas') + (x ? '; con ' + INTR[x] + ' caben ' + etapasTx(F.nm[x]) + '.' : '. Ningún otro interno alcanza para ' + s.Ne + '.') }; }
      return { alerta: false, html: 'Con ' + INTR[s.intr] + ' el calderín queda a <b>' + gC(F.T) + '</b>. La columna gasta ' + pct((F.p - s.pc) / (F.pm - s.pc)) + ' de la caída disponible, que son ' + kPa(F.pm - s.pc) + '.' };
    },
    prediccion: {
      base: Object.assign({ intr: 'diseno' }, B9, { dpo: 120, hb: 0.2032 }), llevar: Object.assign({ intr: 'aleatorio' }, B9),
      pregunta: function (rb) { return 'Con la gasa el calderín queda a ' + gC(rb.fon.T) + '. Un empaque aleatorio pierde ' + num(1000 * M.CAIDA.aleatorio, 0) + ' Pa por etapa. Con las mismas 10 etapas, ¿cuánto sube el calderín?'; },
      opciones: ['Unos 2 °C', 'Unos 18 °C', 'Más de 40 °C'],
      instruccion: 'Escoja el empaque aleatorio.',
      cumple: function (st) { return st.intr === 'aleatorio' && comoEn(st, B9); },
      correcta: function (rn, rb) { var d = rn.fon.T - rb.fon.T; return d < 7 ? 0 : d < 32 ? 1 : 2; },
      explica: function (rn, rb) { return 'Sube ' + num(rn.fon.T - rb.fon.T, 1) + ' °C, a ' + gC(rn.fon.T) + ', y pasa del límite. Nueve etapas pierden ' + num(rn.fon.p - rn.s.pc, 1) + ' kPa, más que toda la presión de la cima. A la presión atmosférica esa caída casi no se notaría.'; }
    },
    figuras: [TvsN, BURB],
    calculo: function (r) {
      var s = r.s, F = r.fon, x = M.LIQ[s.res]; return { intro: 'La cuenta empieza en el calderín: la temperatura que aguanta el líquido fija la presión máxima del fondo. Lo que queda por encima de la cima es lo que puede gastar la columna.', pasos: [
        pasoSim('La presión máxima del fondo', 'A la temperatura límite, la presión de burbuja ' + (s.res === 'residuo' ? 'del residuo final' : 'de la carga inicial') + ' por la ley de Raoult, con limoneno, linalol y citral.', { ec: 'p_{W,\\text{máx}} = \\sum_i x_i\\,p_i^{\\text{sat}}(T_{\\text{máx}})', num: [['lim', '\\text{limoneno}'], ['lin', '\\text{linalol}'], ['cit', '\\text{citral}']].map(function (q) { return kn(x[q[0]], 4) + '\\times ' + kn(M.pvC(q[0], s.tmax), 3); }).join(' + ') + ' = ' + kn(F.pm, 3) + '\\ \\mathrm{kPa}', libro: L35('exm-ve-presion', 'Libro, ejemplo 35.1') }),
        pasoSim('La caída disponible', 'Es la diferencia con la presión de la cima, que la fijan la bomba de vacío y el condensador.', { num: '\\Delta p_{\\text{disp}} = ' + kn(F.pm, 3) + ' - ' + kn(s.pc, 2) + ' = ' + kn(F.pm - s.pc, 3) + '\\ \\mathrm{kPa}', libro: L35('sec-ve-presion', 'Libro, sección 35.2') }),
        pasoSim('Las etapas que caben', 'El calderín hace una etapa sin columna. Las demás gastan cada una la caída del interno.', { ec: 'N_{\\text{máx}} = 1 + \\frac{\\Delta p_{\\text{disp}}}{\\Delta p_{\\text{et}}}', num: (s.intr === 'diseno' ? '\\Delta p_{\\text{et}} = ' + kn(s.dpo, 0) + '\\times ' + kn(s.hb, 4) + ' = ' + kn(1000 * F.de, 1) + '\\ \\mathrm{Pa} \\\\ ' : '') + (F.pm > s.pc ? 'N_{\\text{máx}} = 1 + \\frac{' + kn(F.pm - s.pc, 3) + '}{' + kn(F.de, 4) + '} = ' + kn(F.Nm, 2) : '\\text{la cima ya pasa de la presión máxima}'), libro: L35('tbl-ve-caida', 'Libro, tabla 35.3') }),
        pasoSim('La temperatura del calderín', 'Con las etapas escogidas, la presión del fondo y la temperatura a la que hierve ahí el líquido.', { ec: 'p_W = p_{\\text{cima}} + (N-1)\\,\\Delta p_{\\text{et}}', num: 'p_W = ' + kn(s.pc, 2) + ' + ' + (s.Ne - 1) + '\\times ' + kn(F.de, 4) + ' = ' + kn(F.p, 3) + '\\ \\mathrm{kPa} \\qquad T_W = ' + kn(F.T, 1) + '\\ ^\\circ\\mathrm{C}', res: 'Sin columna herviría a ' + gC(F.Tsin) + '.', libro: L35('exm-ve-perfil', 'Libro, ejemplo 35.2') })],
        libro: [L35('sec-ve-presion', 'Sección 35.2, La presión de operación'), L35('sec-ve-perfil', 'Sección 35.3, La caída de presión de la columna'), L35('fig-ve-perfil', 'Figura 35.3, la temperatura del fondo con cada interno')] };
    }
  };

  /* ================= 10. Platos o empaque ================= */
  function minEmp(r) { var a = r.ea; return a.fpiso > a.ds.fmin ? { f: a.fpiso, t: 'el lecho pierde menos de 82 Pa/m' } : { f: a.ds.fmin, t: 'el distribuidor se queda sin cabeza' }; }
  var DOS = grafica({
    titulo: 'Las dos columnas', ancha: true, vista: [420, 390], altoCel: 370,
    alt: 'Las dos columnas a la misma escala, sin sus fondos ni sus cabezas: a la izquierda la de platos y a la derecha la de empaque, con la presión del fondo y la temperatura del calderín de cada una, y una persona de 1,75 metros.',
    dib: function (r) {
      var p = r.pa, e = r.ea, s = r.s, alto = Math.max(p.Z + 0.45, e.Z, 2.1), k = Math.min(268 / alto, 90), base = 306, h = '';
      var tubo = function (xc, D, Z, dib) { var W = D * k, y = base - Z * k; return RC(xc - W / 2, y, W, Z * k, { fill: '#3A3C3E' }) + dib(xc - W / 2, y, W, Z * k) + PA('M' + r1(xc - W / 2) + ' ' + r1(y - 10) + 'V' + r1(base + 8) + 'M' + r1(xc + W / 2) + ' ' + r1(y - 10) + 'V' + r1(base + 8), { stroke: C.tinta, 'stroke-width': 2.4 }); };
      h += LN(10, base, 420, base, { stroke: C.guia, 'stroke-width': 1.2 });
      var Zp = p.Z + 0.45; h += tubo(118, p.D, Zp, function (x, y, W, H) { var o = '', dy = 0.45 * k; for (var j = 0; j < p.n; j++) { var yy = base - (j + 0.18) * dy, b = W * 0.11, der = j % 2; o += RC(x, yy - Math.min(0.35 * dy, 9), W, Math.min(0.35 * dy, 9), { fill: '#3E4C5A' }) + LN(der ? x : x + b, yy, der ? x + W - b : x + W, yy, { stroke: C.tinta, 'stroke-width': 1.6 }) + LN(der ? x + W - b : x + b, yy - 0.12 * dy, der ? x + W - b : x + b, Math.min(base, yy + 0.72 * dy), { stroke: C.tinta, 'stroke-width': 1.3 }); } return o; });
      h += tubo(312, e.D, Math.max(e.Z, 0.02), function (x, y, W, H) { var o = '', q = Math.max(5, 0.05 * k); for (var i = -H; i < W; i += q) o += PA('M' + r1(x + Math.max(0, i)) + ' ' + r1(y + Math.max(0, -i)) + 'L' + r1(x + Math.min(W, i + H)) + ' ' + r1(y + Math.min(H, W - i)) + 'M' + r1(x + W - Math.max(0, i)) + ' ' + r1(y + Math.max(0, -i)) + 'L' + r1(x + W - Math.min(W, i + H)) + ' ' + r1(y + Math.min(H, W - i)), { stroke: '#8FA3B8', 'stroke-width': 0.9 }); for (i = 1; i < e.lech.n; i++) o += RC(x, y + H * i / e.lech.n - 4, W, 8, { fill: C.blanco, stroke: S1, 'stroke-width': 1.2 }); return o + LN(x - 4, y - 5, x + W + 4, y - 5, { stroke: S1, 'stroke-width': 4 }); });
      h += persona(222, base, 1.75 * k);
      [[118, 'con platos', p.D, Zp, p.pW, p.T, p.n + ' platos en ' + un(p.Z, 2, 'm')], [312, 'con ' + s.emb, e.D, e.Z, e.pW, e.T, un(e.Z, 2, 'm') + ' de empaque']].forEach(function (q) {
        var mal = q[5] > s.tmax; h += TX(q[0], 18, q[1], 'f-v', 'middle') + TX(q[0], 328, q[6], 'f-ts', 'middle') + TX(q[0], 346, un(q[2], 2, 'm') + ' de diámetro', 'f-ts', 'middle') + TX(q[0], 376, gC(q[5]), 'f-vg', 'middle', col(mal ? C.alerta : C.tinta)) ;
        h += q[0] < 200 ? TX(q[0] - q[2] * k / 2 - 9, base - 8, kPa(q[4]), 'f-t f-halo', 'end') : TX(q[0] + q[2] * k / 2 + 9, base - 8, kPa(q[4]), 'f-t f-halo');
      });
      return h;
    }
  });
  var TABLA = grafica({
    titulo: 'La comparación', vista: [380, 390], altoCel: 370,
    alt: 'Una tabla con las dos columnas: diámetro, altura, caída por etapa, presión del fondo, temperatura del calderín, inundación en la cima y carga mínima.',
    dib: function (r) {
      var p = r.pa, e = r.ea, s = r.s, m = minEmp(r), F = [
        ['diámetro, m', num(p.D, 2), num(e.D, 2)], ['altura de contacto, m', num(p.Z, 2), num(e.Z, 2)], ['caída por etapa, Pa', num(1000 * p.de, 0), num(1000 * e.de, 0)], ['presión del fondo, kPa', num(p.pW, 2), num(e.pW, 2)],
        ['calderín, °C', num(p.T, 1), num(e.T, 1), p.T > s.tmax, e.T > s.tmax], ['inundación en la cima, %', num(100 * p.inund, 0), num(100 * e.f, 0), p.inund > 1, e.f > 1], ['carga mínima, %', num(100 * p.fmin, 0), num(100 * m.f, 0), p.fmin > 1, m.f > 1]], h = TX(268, 22, 'platos', 'f-v', 'end') + TX(368, 22, s.emb, 'f-v', 'end') + LN(8, 32, 372, 32, { stroke: C.tinta, 'stroke-width': 1.6 });
      F.forEach(function (q, i) { var y = 34 + 40 * i; if (i % 2) h += RC(8, y, 364, 40, { fill: '#2C4358' }); h += TX(14, y + 26, q[0], 'f-t') + TX(268, y + 26, q[1], 'f-v', 'end', q[3] ? col(C.alerta) : null) + TX(368, y + 26, q[2], 'f-v', 'end', q[4] ? col(C.alerta) : null); });
      h += TX(14, 337, 'lo que limita la carga baja', 'f-t') + TX(14, 359, 'platos: el del fondo lloriquea', 'f-ts') + TX(14, 379, 'empaque: ' + m.t, 'f-ts'); return h;
    }
  });
  var B10 = { emb: 'Sulzer BX', pc: 1.5, eo: 65, Vk: 225, Ra: 3, hwa: 40, aha: 10, tmax: 90, res: 'residuo' };
  var INTERNOS_ESC = {
    id: 'internos', titulo: 'Platos o empaque', corto: 'Internos',
    pregunta: '¿Qué interno deja el calderín por debajo de su límite con la misma separación?',
    controles: ['Ne', 'emb', 'eo', 'Vk'], mas: ['pc', 'Ra', 'dpo', 'hb', 'tmax', 'res', 'hwa', 'aha'], datos: ['Ne', 'emb', 'eo', 'Vk', 'pc', 'Ra', 'dpo', 'hb', 'tmax', 'res'],
    info: function (r) {
      var p = r.pa, x = p.colma > 1 ? ' A los platos se les llena el bajante.' : p.inund > 1 ? ' Los platos se inundan.' : p.fmin > 1 ? ' Los platos de abajo lloriquean aun con la carga completa: allá la presión es ' + num(p.pW / r.s.pc, 1) + ' veces la de la cima y el vapor va más despacio.' : '';
      return (r.s.pc < 6.77 ? 'La carta de Fair no trae datos por debajo de 6,77 kPa: el diámetro con platos es una extrapolación.' : 'Los platos van a 0,45 m uno de otro, y la columna, al 80 % de la inundación.') + x;
    },
    kpis: function (r) {
      var p = r.pa, e = r.ea; return [
        { etiqueta: 'Calderín con platos', valor: num(p.T, 1), unidad: '°C', nota: 'pierden ' + kPa(p.dP), alerta: p.T > r.s.tmax },
        { etiqueta: 'Calderín con empaque', valor: num(e.T, 1), unidad: '°C', nota: 'pierde ' + kPa(e.dP), alerta: e.T > r.s.tmax },
        { etiqueta: 'Altura de contacto, m', valor: num(p.Z, 2) + ' y ' + num(e.Z, 2), unidad: '', nota: 'con ' + p.n + ' platos y con empaque' }];
    },
    veredicto: function (r) {
      var p = r.pa, e = r.ea, t = r.s.tmax, a = p.T > t, b = e.T > t;
      if (a && b) return { alerta: true, html: 'El calderín pasa de ' + num(t, 0) + ' °C con los dos: ' + gC(p.T) + ' con platos y <b>' + gC(e.T) + '</b> con empaque. Hace falta más vacío o menos etapas.' };
      if (a) return { alerta: true, html: 'Con platos el calderín llega a <b>' + gC(p.T) + '</b>, sobre el límite. Con empaque queda a ' + gC(e.T) + ', y la columna va empacada.' };
      if (b) return { alerta: true, html: 'Con este empaque el calderín llega a <b>' + gC(e.T) + '</b>, sobre el límite; con platos queda a ' + gC(p.T) + '. Escoja un empaque que pierda menos.' };
      return { alerta: false, html: 'Los dos caben: ' + gC(p.T) + ' con platos y <b>' + gC(e.T) + '</b> con empaque. Deciden el costo, la limpieza y la carga baja.' };
    },
    prediccion: {
      base: Object.assign({ Ne: 10, dpo: 120, hb: 0.2032 }, B10), llevar: Object.assign({ Ne: 6, dpo: 120, hb: 0.2032 }, B10),
      pregunta: function (rb) { return 'Con 10 etapas los platos dejan el calderín a ' + gC(rb.pa.T) + '. Si la separación se hace con 6 etapas, ¿queda por debajo de los 90 °C?'; },
      opciones: ['Sí, con margen', 'Sí, apenas', 'No, sigue por encima'],
      instruccion: 'Baje las etapas a 6.',
      cumple: function (st) { return st.Ne === 6 && comoEn(st, B10); },
      correcta: function (rn) { var d = 90 - rn.pa.T; return d > 4 ? 0 : d >= 0 ? 1 : 2; },
      explica: function (rn) { return 'Queda a ' + gC(rn.pa.T) + ' con ' + rn.pa.n + ' platos, que pierden ' + kPa(rn.pa.dP) + '. El empaque pierde ' + kPa(rn.ea.dP) + ' y deja el calderín a ' + gC(rn.ea.T) + '.'; }
    },
    figuras: [DOS, TABLA],
    calculo: function (r) {
      var p = r.pa, e = r.ea, s = r.s, q = p.filas[0], g = p.g, d = e.d, ru = s.emb === 'Sulzer BX', u = p.filas[p.n - 1]; return { intro: 'La misma separación, con las mismas etapas y el mismo vapor, se diseña dos veces. El vapor se toma como limoneno, que es casi todo lo que destila.', pasos: [
        pasoSim('El vapor de la cima', 'A tan poca presión el vapor es muy liviano, y su volumen manda en el diámetro.', { ec: '\\rho_V = \\frac{p_{\\text{cima}}\\,M}{R\\,T}', num: 'T = ' + kn(d.T, 1) + '\\ ^\\circ\\mathrm{C} \\qquad \\rho_V = ' + kn(d.rG, 4) + ' \\qquad \\rho_L = ' + kn(d.rL, 1) + '\\ \\mathrm{kg/m^3} \\\\ \\dot m_V = ' + kn(d.mV, 4) + ' \\qquad \\dot m_L = ' + kn(d.mL, 4) + '\\ \\mathrm{kg/s}', libro: L35('exm-ve-diametro', 'Libro, ejemplo 35.3') }),
        pasoSim('Los platos', 'Las etapas sobre el calderín se dividen por la eficiencia global. El diámetro sale de la carta de Fair al 80 % de la inundación, con una tensión superficial de 20 mN/m, y se redondea a 0,05 m.', { ec: 'n = \\frac{N-1}{E_o}', num: 'n = \\frac{' + (s.Ne - 1) + '}{' + kn(s.eo / 100, 2) + '} \\rightarrow ' + p.n + ' \\qquad v_{\\text{nf}} = ' + kn(p.vnf, 2) + '\\ \\mathrm{m/s} \\qquad D = ' + kn(p.Dh, 3) + ' \\rightarrow ' + kn(p.D, 2) + '\\ \\mathrm{m}', res: s.pc < 6.77 ? 'El parámetro de flujo es ' + num(p.FLV, 4) + ', y la carta no tiene medidas por debajo de 6,77 kPa: el diámetro es una extrapolación.' : 'El parámetro de flujo es ' + num(p.FLV, 4) + '.', libro: L36('eq-pl-diametro', 'Libro, ecuación 36.5') }),
        pasoSim('La caída de los platos', 'Se suma plato por plato, porque la densidad del vapor crece hacia abajo y los de la cima pierden más.', { num: '\\Delta p_1 = ' + kn(q.dP, 0) + ' \\qquad \\Delta p_{' + p.n + '} = ' + kn(u.dP, 0) + '\\ \\mathrm{Pa} \\\\ p_W = ' + kn(s.pc, 2) + ' + ' + kn(p.dP, 2) + ' = ' + kn(p.pW, 2) + '\\ \\mathrm{kPa} \\qquad T_W = ' + kn(p.T, 1) + '\\ ^\\circ\\mathrm{C}', res: 'Los ' + num(s.hwa, 0) + ' mm del vertedero ya son unos ' + num(9.81e-3 * s.hwa * q.rL, 0) + ' Pa en cada plato.', libro: L36('eq-pl-total', 'Libro, ecuación 36.16') }),
        pasoSim('El diámetro del lecho', 'La caída de Robbins, llevada al valor de diseño, pide un diámetro; el 70 % de la inundación, otro. Se toma el mayor y se redondea.', { num: 'D_{\\Delta p} = ' + kn(e.Dc, 3) + ' \\qquad D_{70} = ' + kn(e.Di, 3) + ' \\rightarrow ' + kn(e.D, 2) + '\\ \\mathrm{m} \\\\ \\Delta p = ' + kn(e.l.dP, 1) + '\\ \\mathrm{Pa/m} \\qquad f = ' + kn(e.f, 2), libro: ru ? L35('exm-ve-diametro', 'Libro, ejemplo 35.3') : L37('sec-em-diametro', 'Libro, sección 37.4') }),
        pasoSim('La altura y el fondo del empaque', ru ? 'El HETP de la gasa es el medido con decalina, porque para los terpenos no hay medidas.' : 'El HETP es el de la regla del capítulo 37, porque de este empaque con terpenos no hay medidas.', { ec: 'Z = (N-1)\\,\\mathrm{HETP}', num: 'Z = ' + (s.Ne - 1) + '\\times ' + kn(e.H, 4) + ' = ' + kn(e.Z, 2) + '\\ \\mathrm{m} \\qquad p_W = ' + kn(e.pW, 3) + '\\ \\mathrm{kPa} \\qquad T_W = ' + kn(e.T, 1) + '\\ ^\\circ\\mathrm{C}', libro: L35('eq-ve-altura', 'Libro, ecuación 35.4') }),
        pasoSim('La carga baja', 'Cada columna tiene su piso. En los platos es el lloriqueo; en el empaque, los 25 mm de cabeza del distribuidor o los 82 Pa/m del lecho.', { num: '\\text{platos: } ' + kn(100 * p.fmin, 0) + '\\ \\% \\qquad \\text{distribuidor: } ' + kn(100 * e.ds.fmin, 0) + '\\ \\% \\qquad \\text{lecho: } ' + kn(100 * e.fpiso, 0) + '\\ \\%', res: 'El distribuidor lleva ' + e.ds.n + ' orificios de 3 mm con ' + num(e.ds.h, 0) + ' mm de líquido encima.', libro: L37('exm-em-aceite', 'Libro, ejemplo 37.9') })],
        libro: [L37('sec-em-eleccion', 'Sección 37.10.8, Platos o empaque'), L37('sec-em-aceite', 'Sección 37.10.7, La columna del aceite esencial'), L35('sec-ve-diametro', 'Sección 35.4, El empaque y el diámetro'), L36('sec-pl-eleccion', 'Sección 36.13.10, Platos o empaque')] };
    }
  };

  /* ================= Las configuraciones ================= */
  function cfg(base, o) { return Object.assign({}, base, o); }
  var DE1 = { parte: 'platos', conserva: CL2.concat(CL3) }, DE2 = { parte: 'empaque', conserva: CL1.concat(CL3) }, DE3 = { parte: 'vacio', conserva: CL1.concat(CL2) };
  function resPl(r) { var L = r.lim, hi = L[L.techo]; return pct(r.h.inund) + ' de la inundación; de ' + carga(L.lloriqueo) + ' a ' + carga(hi) + ' de carga'; }
  function malPl(r) { return males(r).length > 0; }
  var CONFIGURACIONES = [
    { id: 'caso', parte: 'platos', conserva: [], ceja: 'Capítulo 36', titulo: 'La cima de la columna de etanol', escena: 'plato', cambios: {}, fija: 'El plato 1 de la columna de etanol y agua de Bogotá, de 0,80 m, con 8 % de orificios y platos a 0,61 m.', resultado: resPl, alerta: malPl },
    cfg(DE1, { id: 'fondo', ceja: 'Capítulo 36', titulo: 'El fondo de la misma columna', escena: 'plato', cambios: { pl: 'fondo' }, fija: 'El plato 43, con 2,3 kg de líquido por cada kilogramo de vapor y 6 % de orificios.', resultado: resPl, alerta: malPl }),
    cfg(DE1, { id: 'fondo10', ceja: 'Capítulo 36', titulo: 'El fondo con 10 % de orificios', escena: 'plato', cambios: { pl: 'fondo', ahS: 10 }, fija: 'El plato del fondo con el área de orificios que se usa para empezar un diseño.', resultado: function (r) { return 'el vapor lleva ' + pct(r.h.sost) + ' de la velocidad mínima'; }, alerta: malPl }),
    cfg(DE1, { id: 'd060', ceja: 'Sección 36.4', titulo: 'El diámetro que pide la hidráulica', escena: 'diametro', cambios: { D: 0.6 }, fija: 'La misma columna con 0,60 m, sin contar el acceso.', resultado: function (r) { return pct(r.h.inund) + ' de la inundación; ' + num(r.h.psi, 2) + ' del líquido se arrastra'; }, alerta: malPl }),
    cfg(DE1, { id: 'or7', ceja: 'Sección 36.5', titulo: 'Más rango en la rectificación', escena: 'ventana', cambios: { ahR: 7 }, fija: 'La rectificación con 7 % de orificios en lugar de 8.', resultado: resPl, alerta: malPl }),
    cfg(DE1, { id: 'mosto', ceja: 'Ejemplo 36.11', titulo: 'La columna de mosto', escena: 'diametro', cambios: { pl: 'mosto', D: 1.4, ahS: 10 }, fija: 'El fondo de una columna de 1,40 m que agota un mosto, con 7 kg de líquido por cada kilogramo de vapor.', resultado: resPl, alerta: malPl }),
    cfg(DE2, { id: 'flexipac', ceja: 'Capítulo 37', titulo: 'La columna con Flexipac 2Y', escena: 'lecho', cambios: {}, fija: 'La misma separación con empaque estructurado de 220 m²/m³ en 0,50 m.', resultado: function (r) { return num(r.le.dP, 0) + ' Pa/m, ' + pct(r.fe) + ' de la inundación y ' + un(r.col.Z, 2, 'm') + ' de empaque'; } }),
    cfg(DE2, { id: 'pall50', ceja: 'Sección 37.4', titulo: 'Anillos Pall de 50 mm', escena: 'diametro-lecho', cambios: { emp: 'Pall 50 mm', De: 0.6 }, fija: 'Un aleatorio de 105 m²/m³ en 0,60 m, de inoxidable tratado.', resultado: function (r) { return num(r.le.dP, 0) + ' Pa/m, ' + pct(r.fe) + ' de la inundación y ' + un(r.col.Z, 1, 'm') + ' de empaque'; } }),
    cfg(DE2, { id: 'pall25', ceja: 'Sección 37.4', titulo: 'Anillos Pall de 25 mm', escena: 'altura', cambios: { emp: 'Pall 25 mm', De: 0.75 }, fija: 'La pieza chica, de 205 m²/m³, en 0,75 m.', resultado: function (r) { return num(r.le.dP, 0) + ' Pa/m, ' + pct(r.fe) + ' de la inundación y ' + un(r.col.Z, 1, 'm') + ' de empaque'; } }),
    cfg(DE2, { id: 'carcasa', ceja: 'Sección 37.10', titulo: 'El empaque en la carcasa de los platos', escena: 'lecho', cambios: { De: 0.8 }, fija: 'Los 0,80 m de la columna de platos, llenos de Flexipac 2Y y con los mismos flujos.', resultado: function (r) { return num(r.le.dP, 0) + ' Pa/m: el lecho queda flojo, a ' + pct(r.fe) + ' de la inundación'; } }),
    cfg(DE3, { id: 'aceite', ceja: 'Ejemplo 35.2', titulo: 'La columna del aceite con 10 etapas', escena: 'fondo-vacio', cambios: {}, fija: 'La cima a 1,5 kPa, el residuo final y un límite de 90 °C, con la gasa a 120 Pa/m.', resultado: function (r) { return 'calderín a ' + gC(r.fon.T) + '; caben ' + etapasTx(r.fon.Nm) + ' etapas'; }, alerta: function (r) { return r.fon.T > r.s.tmax; } }),
    cfg(DE3, { id: 'revisada', ceja: 'Ejemplo 37.9', titulo: 'La columna del aceite, revisada', escena: 'internos', cambios: { Ne: 6 }, fija: 'Seis etapas, 225 kg/h de vapor y Sulzer BX, al lado de la misma separación con platos.', resultado: function (r) { return un(r.ea.D, 2, 'm') + ' y ' + gC(r.ea.T) + ' con empaque; ' + gC(r.pa.T) + ' con platos'; } }),
    cfg(DE3, { id: 'cima05', ceja: 'Sección 35.2', titulo: 'Un vacío más hondo', escena: 'fondo-vacio', cambios: { intr: 'aleatorio', pc: 0.75 }, fija: 'La cima a la mitad, 0,75 kPa, con empaque aleatorio y 10 etapas.', resultado: function (r) { return 'calderín a ' + gC(r.fon.T) + '; caben ' + etapasTx(r.fon.Nm) + ' etapas'; }, alerta: function (r) { return r.fon.T > r.s.tmax; } }),
    cfg(DE3, { id: 'aguanta', ceja: 'Otro producto', titulo: 'Un residuo que aguanta 110 °C', escena: 'internos', cambios: { Ne: 6, tmax: 110 }, fija: 'La misma columna de seis etapas con un límite más alto en el calderín.', resultado: function (r) { return gC(r.pa.T) + ' con platos y ' + gC(r.ea.T) + ' con empaque: caben los dos'; } })
  ];

  window.__CONTROLES = CONTROLES;
  XL.explorador({
    id: 'platos',
    nombre: 'Explorador de platos y empaques',
    capitulo: '36',
    curso: 'POU · 2027-10',
    limpiar: ['pou-platos:', 'pou-torre:'],
    modelo: { caso: M.CASO, calcular: M.calcular },
    libro: { pie: 'El modelo es el de los capítulos 35, 36 y 37 del libro.', enlaces: [['columnas-de-platos.html', 'Abrir el 36'], ['columnas-empacadas.html', 'Abrir el 37'], ['vacio-azeotropos-y-destilacion-especial.html', 'Abrir el 35']] },
    textos: { configuraciones: 'Las seis primeras tarjetas son de los platos; las cuatro siguientes, del empaque, y las cuatro últimas, de la columna al vacío. Al cargar una, las otras dos partes conservan lo que usted tenía. Los resultados salen del mismo modelo.' },
    controles: CONTROLES,
    configuraciones: CONFIGURACIONES,
    partes: [
      { id: 'platos', titulo: 'Los platos', caso: 'caso', claves: CL1, escenas: [PLATO_ESC, VENTANA_ESC, DIAM_ESC, CAIDA_ESC, REALES_ESC] },
      { id: 'empaque', titulo: 'El empaque', caso: 'flexipac', claves: CL2, escenas: [LECHO_ESC, DLECHO_ESC, ALTURA_ESC] },
      { id: 'vacio', titulo: 'La columna al vacío', caso: 'aceite', claves: CL3, escenas: [FONDO_ESC, INTERNOS_ESC] }
    ]
  });
})();
export default def;
