import Modelo from './modelo.js';
let def;
const XL = Object.create(window.XL); XL.explorador = d => { def = d; };
/* El explorador: el armazón (/classroom/explorador-libro.js) pone la página; aquí van los controles, las configuraciones
   y las nueve escenas, con sus figuras: el alambique y la columna en isométrico y las gráficas con la paleta del libro. */
(function () {
  'use strict';
  var M = Modelo, D = XL.dib, C = D.C, entre = D.entre;
  var num = XL.num, un = XL.un, pct = XL.pct, kn = XL.kn, kc = XL.kc, NB = XL.NB, reducido = XL.reducido;
  // la paleta de las gráficas del libro: azul, oliva, naranja, tinta y gris
  var S1 = '#8CC0FF', S2 = '#D6E08A', S3 = '#FF9A6B', S5 = C.guia;
  // en las escenas del alambique, el naranja, el azul y el oliva son solo los tres cortes, como en el libro: lo que gotea y
  // lo juntado van en tinta (lo juntado, a trazos) y lo del calderín, en gris
  var GRIS = '#B0BCC6', TRAZOS = '7 4';

  /* ================= Lo que se repite en los textos ================= */
  function L31(a, t) { return ['destilacion-por-lotes.html#' + a, t]; }
  function L35(a, t) { return ['vacio-azeotropos-y-destilacion-especial.html#' + a, t]; }
  function gv(v, d) { return num(v, d == null ? 1 : d) + NB + '% vol'; }
  function vx(x) { return M.vol(x); }
  function dL(v) { return v < 10 ? 2 : 1; }
  function lit(v) { return un(v, dL(v), 'L'); }
  function dH(t) { return t < 1 ? 3 : t < 10 ? 2 : 1; }
  function horas(t) { return un(t, dH(t), 'h'); }
  function mj(kJ) { var v = kJ / 1000; return un(v, v < 10 ? 2 : v < 100 ? 1 : 0, 'MJ'); }
  function perd(f) { var p = 100 * f; return num(p, p < 0.1 ? 3 : p < 10 ? 2 : 1); }
  function sitioTx(s) { return s === 'mar' ? 'al nivel del mar' : 'en Bogotá'; }
  function xs4(x) { return num(x, x < 0.1 ? 4 : 3); }
  // «12 % más» o «12 % menos», de una razón
  function masMenos(q) { return pct(Math.abs(q)) + (q < 0 ? ' menos' : ' más'); }

  /* ================= Los controles: cada uno cambia solo su clave ================= */
  function Tmin(st) { return Math.ceil((M.burbuja(M.xDeVol(st.vol), M.P_SITIO[st.sitio]).T + 0.3) * 10) / 10; }
  function Tmax(st) { return Math.floor((M.tabla(st.sitio).Tagua - 0.04) * 20) / 20; }
  function x0Col(st) { return M.xDeVol(st.cvol); }
  var CONTROLES = {
    // el alambique
    av: { etiqueta: 'Avance del lote', min: 0, max: 100, paso: 1, formato: function (v) { return num(v, 0) + NB + '%'; }, nota: 'de lo que se destila en total' },
    vol: { etiqueta: 'Grado de la carga', min: 3, max: 40, paso: 0.1, formato: function (v) { return gv(v); } },
    L: { etiqueta: 'Volumen de la carga', min: 2, max: 50, paso: 0.5, decimales: 1, unidad: 'L' },
    sitio: { etiqueta: 'Presión del sitio', tipo: 'opciones', opciones: [{ valor: 'bog', texto: 'Bogotá' }, { valor: 'mar', texto: 'Nivel del mar' }], nota: '73,7 o 101,3 kPa' },
    Tc: { etiqueta: 'Temperatura de la carga', min: 12, max: 40, paso: 1, decimales: 0, unidad: '°C' },
    Q: { etiqueta: 'Calor que recibe el calderín', min: 0.2, max: 3, paso: 0.005, decimales: 3, unidad: 'kW', nota: 'neto, sin las pérdidas al aire' },
    Tfin: { etiqueta: 'Temperatura en que se para el lote', min: Tmin, max: Tmax, paso: 0.05, formato: function (v) { return un(v, Math.abs(v * 10 - Math.round(v * 10)) < 1e-6 ? 1 : 2, '°C'); }, nota: 'la del calderín', ver: function (st) { return !(enEscena('rayleigh') && st.met === 'flash'); } },
    met: { etiqueta: 'Manera de sumar', tipo: 'opciones', opciones: [{ valor: 'trap', texto: 'Trapecios' }, { valor: 'flash', texto: 'Flashes en serie' }] },
    nt: { etiqueta: 'Trapecios', tipo: 'contador', min: 1, max: 24, menos: 'Un trapecio menos', mas: 'Un trapecio más', ver: function (st) { return st.met === 'trap'; } },
    nf: { etiqueta: 'Flashes', tipo: 'contador', min: 1, max: 24, menos: 'Un flash menos', mas: 'Un flash más', ver: function (st) { return st.met === 'flash'; } },
    psiF: { etiqueta: 'Fracción que se destila', min: 0.05, max: 0.4, paso: 0.01, decimales: 2, nota: 'entre todos los flashes', ver: function (st) { return st.met === 'flash'; } },
    cab: { etiqueta: 'Corte de las cabezas', min: 0, max: 5, paso: 0.1, decimales: 1, unidad: '%', nota: 'de los moles de la carga' },
    fc: { etiqueta: 'Fin del corazón', min: 1, max: 80, paso: 0.5, formato: function (v) { return gv(v); }, nota: 'grado de lo que gotea' },
    // la columna
    N: { etiqueta: 'Etapas de equilibrio', tipo: 'contador', min: 2, max: 10, menos: 'Una etapa menos', mas: 'Una etapa más', nota: 'contando el calderín' },
    R: { etiqueta: 'Razón de reflujo, R<sub>D</sub>', min: 0.5, max: 20, paso: 0.1, decimales: 1, ver: function (st) { return st.pol === 'cte' || !enEscena('escalones'); } },
    pol: { etiqueta: 'Manejo del reflujo', tipo: 'opciones', opciones: [{ valor: 'cte', texto: 'Reflujo constante' }, { valor: 'comp', texto: 'Composición constante' }] },
    xDo: { etiqueta: 'Grado que se pide', min: 70, max: 95, paso: 0.5, formato: function (v) { return gv(v); }, nota: 'el de todo lo que se junta' },
    Rmax: { etiqueta: 'Reflujo en que se para', min: 5, max: 60, paso: 1, decimales: 0, nota: 'a composición constante' },
    xw: { etiqueta: 'Etanol en el calderín, x<sub>W</sub>', min: 0.002, max: function (st) { return Math.floor(x0Col(st) * 1e4) / 1e4; }, paso: 0.0001, formato: function (v) { return num(v, 4) + ' · ' + gv(vx(v)); }, nota: 'baja a medida que avanza el lote' },
    cL: { etiqueta: 'Volumen de la carga', min: 2, max: 50, paso: 0.5, decimales: 1, unidad: 'L' },
    cvol: { etiqueta: 'Grado de la carga', min: 3, max: 40, paso: 0.1, formato: function (v) { return gv(v); } },
    cQ: { etiqueta: 'Calor que recibe el calderín', min: 0.2, max: 3, paso: 0.005, decimales: 3, unidad: 'kW', nota: 'neto, sin las pérdidas al aire' },
    cTc: { etiqueta: 'Temperatura de la carga', min: 12, max: 40, paso: 1, decimales: 0, unidad: '°C' },
    // el aceite
    aN: { etiqueta: 'Etapas de equilibrio', tipo: 'contador', min: 3, max: 8, menos: 'Una etapa menos', mas: 'Una etapa más', nota: 'contando el calderín' },
    aR: { etiqueta: 'Razón de reflujo, R<sub>D</sub>', min: 0.5, max: 8, paso: 0.1, decimales: 1 },
    akg: { etiqueta: 'Residuo en que se para', min: 35, max: 200, paso: 1, decimales: 0, unidad: 'kg', nota: 'de los 500 kg de la carga' },
    aP: { etiqueta: 'Presión en la cima', min: 5, max: 100, paso: 1, decimales: 0, unidad: 'mbar' },
    adp: { etiqueta: 'Caída de presión por etapa', min: 0, max: 3, paso: 0.02, decimales: 2, unidad: 'mbar', nota: 'la del empaque del capítulo' },
    aV: { etiqueta: 'Vapor que sube', min: 50, max: 400, paso: 5, decimales: 0, unidad: 'kg/h', nota: 'el que admite la columna' },
    af: { etiqueta: 'Volatilidad relativa', tipo: 'opciones', opciones: [{ valor: 1, texto: 'Raoult' }, { valor: 0.8, texto: '20 % menor' }, { valor: 0.6, texto: '40 % menor' }], nota: 'limoneno respecto al linalol' },
    lim: { etiqueta: 'Pérdida que se acepta', min: 0.1, max: 5, paso: 0.1, decimales: 1, unidad: '%', nota: 'del linalol de la carga' }
  };
  // Lo físicamente necesario de la misma magnitud: con otra presión, la temperatura en que se para el lote se corre lo
  // que se corre la ebullición del agua, y queda siempre entre la burbuja de la carga y la del agua sola.
  var DT_SITIO = 8.7, sitioAntes = M.CASO.sitio;
  function ajustar(st, k) {
    if (k === 'sitio' && st.sitio !== sitioAntes) { st.Tfin = Math.round((st.Tfin + (st.sitio === 'mar' ? DT_SITIO : -DT_SITIO)) * 100) / 100; sitioAntes = st.sitio; }
    if (k === 'sitio' || k === 'vol') st.Tfin = entre(st.Tfin, Tmin(st), Tmax(st));
    if (k === 'cvol') st.xw = Math.min(st.xw, Math.floor(x0Col(st) * 1e4) / 1e4);
  }

  /* ================= Las configuraciones ================= */
  var CL1 = ['av', 'vol', 'L', 'sitio', 'Tc', 'Q', 'Tfin', 'met', 'nt', 'nf', 'psiF', 'cab', 'fc'];
  var CL2 = ['N', 'R', 'pol', 'xDo', 'Rmax', 'xw', 'cL', 'cvol', 'cQ', 'cTc'];
  var CL3 = ['aN', 'aR', 'akg', 'aP', 'adp', 'aV', 'af', 'lim'];
  function resOlla(r) { return 'En ' + horas(r.o.t) + ' junta ' + lit(r.o.LD) + ' de ' + gv(r.o.volD) + ', con ' + pct(1 - r.o.queda) + ' del etanol de la carga.'; }
  function resCorte(r) { return 'El corazón queda en ' + lit(r.cor.cor.L) + ' de ' + gv(r.cor.cor.vol) + ', con ' + pct(r.cor.cor.et) + ' del etanol. ' + 'El lote dura ' + horas(r.o.t) + '.'; }
  function resCol(r) {
    var q = r.s.pol === 'comp' ? r.pol.comp : r.pol.cte;
    if (!q.cumple) return 'La columna no llega a ' + gv(r.s.xDo) + '.';
    return 'Junta ' + lit(q.L) + ' de ' + gv(r.s.xDo) + ' en ' + horas(q.t) + ', con ' + pct(q.rec) + ' del etanol y ' + mj(q.Q) + '.';
  }
  function resAc(r) { return 'Se pierde ' + perd(r.a.perd) + NB + '% del linalol en ' + horas(r.a.h) + '; el residuo hierve a ' + un(r.a.Tf, 1, '°C') + '.'; }
  var DE1 = { parte: 'alambique', conserva: CL2.concat(CL3) }, DE2 = { parte: 'columna', conserva: CL1.concat(CL3) }, DE3 = { parte: 'aceite', conserva: CL1.concat(CL2) };
  function cfg(base, o) { return Object.assign({}, base, o); }
  var CONFIGURACIONES = [
    { id: 'caso', parte: 'alambique', conserva: [], ceja: 'Tabla 31.1 del libro', titulo: 'Diez litros en el alambique', cambios: {}, resultado: resOlla,
      fija: 'Una carga de 10 L de etanol con agua, de 10 % vol y a 16 °C, en Bogotá, con 1,015 kW en el calderín, que se para a 90 °C.' },
    cfg(DE1, { id: 'lab-olla', ceja: 'Laboratorio 3 · modo de olla', titulo: 'Cuatro litros en la olla', resultado: resOlla,
      cambios: { L: 4, Q: 0.3, Tc: 20, Tfin: 88.4, cab: 0 },
      fija: 'Los 4 L de 10 % vol del laboratorio, desde 20 °C, con la columna vacía y 300 W netos, un valor supuesto mientras se mide la pérdida de calor. Se para a 88,4 °C, cerca de una hora después de la primera gota.' }),
    cfg(DE1, { id: 'mosto', ceja: 'Ejemplo 31.8 del libro', titulo: 'Primera pasada de un mosto', escena: 'cortes', resultado: resOlla,
      cambios: { vol: 8, cab: 0, fc: 1, Tfin: 91.217 },
      fija: 'Un mosto de 8 % vol que se destila sin cortes, casi hasta agotarlo, para juntar los vinos bajos. La carga es de 10 L.' }),
    cfg(DE1, { id: 'vinos', ceja: 'Ejemplo 31.8 del libro', titulo: 'Segunda pasada con cortes', escena: 'cortes', resultado: resCorte,
      cambios: { vol: 20.7, cab: 3, fc: 60, Tfin: 91.2 },
      fija: 'Los vinos bajos de 20,7 % vol, con un 3 % de cabezas y el corazón hasta que gotea 60 % vol. La carga es de 10 L.' }),
    cfg(DE1, { id: 'mar', ceja: 'Sección 31.3 del libro', titulo: 'El alambique al nivel del mar', escena: 'calor', resultado: resOlla,
      cambios: { sitio: 'mar', Tfin: 98.7 },
      fija: 'La carga del caso a 101,3 kPa. Se para a 98,7 °C, tan cerca de la ebullición del agua sola como los 90 °C en Bogotá.' }),
    cfg(DE2, { id: 'col4', ceja: 'Ejemplo 31.5 del libro', titulo: 'Cinco etapas con reflujo 4', escena: 'escalones', cambios: {}, resultado: resCol,
      fija: 'La misma carga de 10 L con una columna de cuatro etapas sobre el calderín y R<sub>D</sub> = 4, hasta que todo lo juntado baja a 90 % vol.' }),
    cfg(DE2, { id: 'comp90', ceja: 'Ejemplo 31.6 del libro', titulo: 'Composición constante de 90 % vol', escena: 'politicas', cambios: { pol: 'comp' }, resultado: resCol,
      fija: 'La misma columna, con el reflujo que sube a medida que el calderín se empobrece para que siempre gotee 90 % vol. Se para cuando R<sub>D</sub> llega a 20.' }),
    cfg(DE2, { id: 'lab-reflujo', ceja: 'Laboratorio 3 · modo de reflujo', titulo: 'Cuatro litros con reflujo', escena: 'escalones', resultado: resCol,
      cambios: { cL: 4, cQ: 0.3, cTc: 20, N: 4, R: 3, xDo: 87 },
      fija: 'Los 4 L del laboratorio con el empaque puesto, 300 W netos, cuatro etapas con el calderín y R<sub>D</sub> = 3. Las etapas y el reflujo son supuestos; los suyos salen de los datos de su corrida.' }),
    cfg(DE3, { id: 'aceite', ceja: 'Ejemplo 35.4 del libro', titulo: 'Quinientos kilogramos de aceite', escena: 'aceite', cambios: {}, resultado: resAc, alerta: function (r) { return r.a.Tf > 90; },
      fija: 'El aceite winterizado, con 94 % de limoneno, 4 % de linalol y 2 % de citral, a 15 mbar, con seis etapas y R<sub>D</sub> = 2, hasta dejar 50 kg.' }),
    cfg(DE3, { id: 'margen', ceja: 'Tabla 35.9 del libro', titulo: 'Volatilidad 40 % menor', escena: 'politica-aceite', cambios: { af: 0.6, aN: 7, aR: 4 }, resultado: resAc, alerta: function (r) { return r.a.Tf > 90; },
      fija: 'El mismo lote si el linalol fuera bastante más volátil de lo que dice la ley de Raoult. Ni con siete etapas y R<sub>D</sub> = 4 la pérdida baja del 1 % que se acepta.' })
  ];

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
  // un subíndice dentro de un texto de SVG: sb('x', 'D')
  function sb(a, b) { return a + '<tspan dy="4" font-size="78%">' + b + '</tspan><tspan dy="-4">\u200B</tspan>'; }
  var paso = M.paso, arriba = M.arriba;
  /* Un recuadro con sus ejes: { x0, x1, y0, y1 } en la vista, { xa, xb, ya, yb } en datos, nx y ny marcas; logX, logY para
     escala logarítmica con las marcas de xt, yt; xl el rótulo del eje x, sinX sin números abajo */
  function ejes(o) {
    var lx = function (v) { return o.logX ? Math.log10(v) : v; }, ly = function (v) { return o.logY ? Math.log10(v) : v; };
    var a = lx(o.xa), b = lx(o.xb), c = ly(o.ya), d = ly(o.yb);
    var X = function (v) { return o.x0 + (lx(v) - a) / (b - a) * (o.x1 - o.x0); }, Y = function (v) { return o.y1 - (ly(v) - c) / (d - c) * (o.y1 - o.y0); };
    var xt = o.xt, yt = o.yt, h = '', v, p;
    if (!xt) { p = paso(o.xb - o.xa, o.nx || 5); xt = []; for (v = Math.ceil(o.xa / p - 1e-9) * p; v <= o.xb + p * 1e-6; v += p) xt.push(v); o.dx = p; }
    if (!yt) { p = paso(o.yb - o.ya, o.ny || 5); yt = []; for (v = Math.ceil(o.ya / p - 1e-9) * p; v <= o.yb + p * 1e-6; v += p) yt.push(v); o.dy = p; }
    var dec = function (q) { return q >= 1 ? 0 : q >= 0.1 ? 1 : q >= 0.01 ? 2 : 3; };
    var fx = o.fx || function (q) { return num(q, o.logX ? dec(q) : dec(o.dx)); }, fy = o.fy || function (q) { return num(q, o.logY ? dec(q) : dec(o.dy)); };
    xt.forEach(function (q) { h += LN(X(q), o.y0, X(q), o.y1, { class: 'f-rej' }); if (!o.sinX) h += TX(X(q), o.y1 + 17, fx(q), 'f-ts', 'middle'); });
    yt.forEach(function (q) { h += LN(o.x0, Y(q), o.x1, Y(q), { class: 'f-rej' }) + TX(o.x0 - 7, Y(q) + 5, fy(q), 'f-ts', 'end'); });
    h += PA('M' + o.x0 + ' ' + o.y0 + 'V' + o.y1 + 'H' + o.x1, { class: 'f-eje' });
    if (o.xl) h += TX(o.x1, o.y1 + 35, o.xl, 'f-t', 'end');
    if (o.yl) h += TX(o.x0 - (o.sangria == null ? 34 : o.sangria), o.y0 - 12, o.yl, 'f-t');
    var inv = function (px) { var u = a + (px - o.x0) / (o.x1 - o.x0) * (b - a); return o.logX ? Math.pow(10, u) : u; };
    return { svg: h, X: X, Y: Y, inv: inv, o: o, marco: { x: o.x0, y: o.y0 - 1, width: o.x1 - o.x0, height: o.y1 - o.y0 + 2 } };
  }
  // un recorte por figura, para que las curvas no se salgan del recuadro
  var nClip = 0;
  function recorte(ax, inner) { var id = 'dl-c' + (++nClip); return E('clipPath', { id: id }, E('rect', ax.marco)) + E('g', { 'clip-path': 'url(#' + id + ')' }, inner); }
  // la leyenda: [color, texto, guiones] en fila
  function leyenda(x, y, items) {
    var h = '', xx = x;
    items.forEach(function (it) { h += LN(xx, y - 5, xx + 20, y - 5, { stroke: it[0], 'stroke-width': 3, 'stroke-dasharray': it[2] || null }) + TX(xx + 26, y, it[1], 'f-ts'); xx += it[3] || 110; });
    return h;
  }
  function enSvg(svg, e) { var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; var m = svg.getScreenCTM(); return m ? p.matrixTransform(m.inverse()) : { x: 0, y: 0 }; }
  // la lectura con el cursor o el dedo: una línea vertical y un recuadro con lo que valen las curvas ahí
  function lectura(ax, px, titulo, filas) {
    var o = ax.o, x = entre(px, o.x0, o.x1), w = 0, h = '';
    [titulo].concat(filas.map(function (f) { return f[1]; })).forEach(function (t) { w = Math.max(w, t.replace(/<[^>]*>/g, '').length * 7 + 22); });
    var H = 24 + 18 * filas.length, bx = x + 10 + w > o.x1 + 4 ? x - 10 - w : x + 10;
    if (bx < 2) bx = 2;
    h += LN(x, o.y0, x, o.y1, { stroke: C.tinta, 'stroke-width': 1, 'stroke-dasharray': '3 3' });
    h += RC(bx, o.y0 + 4, w, H, { fill: C.blanco, stroke: C.tinta, 'stroke-width': 1.2 }) + TX(bx + 9, o.y0 + 21, titulo, 'f-v');
    filas.forEach(function (f, i) { h += TX(bx + 9, o.y0 + 40 + 18 * i, f[1], 'f-ts', null, { style: 'fill:' + f[0] }); });
    return h;
  }
  /* Una gráfica: dib(r) devuelve el dibujo y guarda en this.ax sus ejes; mov(r) lo que se mueve encima (la marca del
     instante); leer(r, x) lo que dice el cursor. */
  function grafica(o) {
    return Object.assign({ tipo: 'svg', vista: [380, 400] }, o, {
      montar: function (g) {
        this.fig = g.closest('figure');
        this.g0 = D.el('g', {}, g); this.g1 = D.el('g', {}, g); this.g2 = D.el('g', { 'pointer-events': 'none' }, g);
        var yo = this;
        if (o.leer) {
          g.addEventListener('pointermove', function (e) {
            if (!yo.ax || !yo.r) return;
            var q = enSvg(g, e), a = yo.ax.o; yo.g2.innerHTML = q.x < a.x0 - 6 || q.x > a.x1 + 6 ? '' : o.leer.call(yo, yo.r, q.x) || '';
          });
          g.addEventListener('pointerleave', function () { yo.g2.innerHTML = ''; });
        }
        if (o.alMontar) o.alMontar.call(this);
      },
      poner: function (r, modo, X) {
        this.r = r; this.g2.innerHTML = ''; this.g0.innerHTML = o.dib.call(this, r, X);
        if (o.tituloDe && this.fig) this.fig.querySelector('.xl-fig-t').textContent = o.tituloDe(r);
        if (o.alPoner) o.alPoner.call(this, r, modo, X);
        this.g1.innerHTML = o.mov ? o.mov.call(this, r) : '';
      }
    });
  }

  /* ================= El alambique en isométrico ================= */
  // el color de un líquido según su grado: del agua (azul) al etanol (ámbar), con los tonos del libro
  var RAMPA = [[0, [143, 176, 207]], [18, [188, 208, 230]], [38, [243, 233, 190]], [65, [227, 207, 122]], [95, [224, 146, 47]]];
  function colorVol(v) {
    v = entre(v, 0, 95);
    for (var i = 1; i < RAMPA.length; i++) if (v <= RAMPA[i][0]) { var a = RAMPA[i - 1], b = RAMPA[i], f = (v - a[0]) / (b[0] - a[0]); return a[1].map(function (q, k) { return q + (b[1][k] - q) * f; }); }
    return RAMPA[RAMPA.length - 1][1];
  }
  function rgb(c) { return 'rgb(' + c.map(Math.round).join(',') + ')'; }
  var GRAD = XL.gradiente(RAMPA.map(function (q) { return rgb(q[1]); }));
  // los rótulos en vivo: se reescriben solo cuando cambia un texto y a lo sumo cinco veces por segundo
  function rotularVivo(F, X, lista, forzar) {
    var clave = lista.map(function (q) { return q.lineas.join('|'); }).join('||'), ahora = performance.now();
    if (!forzar && (clave === F.claveRot || ahora - (F.tRot || 0) < 200)) return;
    F.claveRot = clave; F.tRot = ahora; X.rotulos(lista);
  }

  /* ================= 1. El lote en marcha ================= */
  function enEscena(id) { var a = window.Explorador; return !!a && !!a.escenas && !!a.escenas[a.escena()] && a.escenas[a.escena()].id === id; }
  var LOTE = { p: 0, corre: false };       // la fracción destilada que se ve: la comparten el alambique y las curvas
  var DUR = 6;                             // segundos que dura la animación de un lote completo
  // el instante que muestran los números y el veredicto: el de la animación mientras corre, y si no, el del avance
  function instanteLote(r) { return enEscena('lote') && LOTE.vivo ? M.enPsi(r.o, Math.min(LOTE.p, r.o.psi), r.s.Q) : r.q; }
  // los números siguen a la animación cinco veces por segundo; el lector de pantalla solo oye el final
  function contarLote(X, forzar) {
    var t = performance.now(); if (!forzar && t - (LOTE.tk || 0) < 200) return;
    LOTE.tk = t; LOTE.vivo = LOTE.corre;
    ['kpis', 'veredicto'].forEach(function (id) { document.getElementById(id).setAttribute('aria-live', LOTE.corre ? 'off' : 'polite'); });
    X.app.repintar();
  }
  // los tres recibos cuando se ha destilado p: cabezas, corazón y colas
  function recibos(r, p) {
    var k = r.cor, o = r.o, s = r.s, c = function (a, b, id) { return b - a > 1e-9 ? M.corte(o, s, a, b, id) : { L: 0, vol: 0 }; };
    return [c(0, Math.min(p, k.pc), 'cab'), c(k.pc, entre(p, k.pc, k.ph), 'cor'), c(k.ph, Math.max(p, k.ph), 'col')];
  }
  function estadoAlambique(r, p) {
    var q = M.enPsi(r.o, p, r.s.Q), J = recibos(r, p), k = r.cor, may = Math.max(k.cab.L, k.cor.L, k.col.L, 1e-6);
    var toca = p < k.pc ? 0 : p < k.ph ? 1 : 2, fin = p >= r.o.psi - 1e-9;
    return { q: q, J: J, toca: toca, fin: fin,
      o: { wr: 1 - p, T: q.T, Pst: 3, run: true, xd: entre(vx(q.y) / 95, 0, 1), jars: J.map(function (j, i) { return { fill: j.L > 0 ? Math.max(0.05, 0.82 * j.L / may) : 0, on: i === toca }; }) },
      col: { w: colorVol(vx(q.x)), d: colorVol(vx(q.y)), jars: J.map(function (j) { return j.L > 0 ? colorVol(j.vol) : null; }) } };
  }
  var NOM_CORTE = ['cabezas', 'corazón', 'colas'], COL_CORTE = [S3, S1, S2];
  function rotAlambique(e) {
    var q = e.q;
    if (window.innerWidth < 600) return [{ x: 228, y: 428, lado: 'i', lineas: ['calderín', num(vx(q.x), 1) + ' %'] }, { x: 645, y: 236, lado: 'd', lineas: ['gotea', num(vx(q.y), 1) + ' %'] }];
    return [
      { x: 236, y: 428, lado: 'i', lineas: ['calderín', un(q.T, 1, '°C'), gv(vx(q.x))] },
      { x: 645, y: 236, lado: 'd', lineas: ['gotea', gv(vx(q.y))] }
    ];
  }
  function leyAlambique(e) {
    return '<span class="dl-fila"><span>agua</span>' + GRAD + '<span>etanol</span></span><span class="dl-fila">' + NOM_CORTE.map(function (n, i) { return '<em>' + XL.muestra(COL_CORTE[i]) + n + '</em>'; }).join('') + '</span>';
  }
  var ALAMBIQUE = {
    titulo: 'El alambique', tipo: 'iso', ancha: true, peso: 1.35, plantilla: 'fig-alambique',
    alt: 'Alambique de cobre en isométrico. El calderín, en su camisa de vapor, lleva un visor de nivel que baja a medida que el lote avanza, una mirilla y un termómetro. El vapor pasa por el cuello de cisne al serpentín, sumergido en agua. El destilado cae por el loro, donde flota el densímetro, y va a uno de tres recibos: cabezas, corazón y colas. El color de cada líquido va del azul, casi agua, al ámbar, casi etanol.',
    vista: function () { return [ST_VISTA[2], ST_VISTA[3]]; }, origen: function () { return [ST_VISTA[0], ST_VISTA[1]]; },
    pausa: true, repetirTexto: 'Repetir el lote',
    montar: function (slot) { this.f = new FStill(slot, ST_DATA); },
    pintar: function (r, dt, snap, X, forzar) {
      var e = estadoAlambique(r, LOTE.p); e.o.dt = dt; e.o.snap = snap;
      this.f.colors(e.col); this.f.update(e.o);
      rotularVivo(this, X, rotAlambique(e), forzar);
      var ley = leyAlambique(e); if (ley !== this.ley && (forzar || performance.now() - (this.tLey || 0) > 200)) { this.ley = ley; this.tLey = performance.now(); X.leyenda(ley, 'abajo'); }
    },
    poner: function (r, modo, X) {
      if (modo === 'entrar' && !reducido()) { LOTE.p = 0; LOTE.corre = true; } else if (modo !== 'fijo' || !LOTE.corre) { LOTE.p = r.q.psi; LOTE.corre = false; }
      this.pintar(r, 0, true, X, true);
      if (LOTE.corre || LOTE.vivo) contarLote(X, true);
    },
    repetir: function (r, X) { if (!reducido()) { LOTE.p = 0; LOTE.corre = true; contarLote(X, true); } },
    cuadro: function (dt, r, X) {
      if (!this.f) return;
      var quieto = X.pausada() || reducido();
      if (LOTE.corre && !quieto) { LOTE.p += dt * r.o.psi / DUR; if (LOTE.p >= r.q.psi) { LOTE.p = r.q.psi; LOTE.corre = false; } contarLote(X, !LOTE.corre); }
      this.pintar(r, quieto ? 0 : dt, quieto, X, false);
    },
    desmontar: function () { this.f = null; }
  };
  // el instante que muestra la planta, si el lote va corriendo: una línea en las gráficas
  function instante() { var a = window.Explorador; return a && a.instante ? a.instante() : null; }
  var AHORA = { stroke: C.amarillo || '#FFF500', 'stroke-width': 1.6 };
  var CURVAS = grafica({
    titulo: 'El lote contra lo destilado', altoCel: 400,
    alt: 'Dos gráficas contra la fracción destilada. Arriba, el grado alcohólico de lo que gotea, de lo que se ha juntado y del líquido del calderín: los tres bajan, y lo juntado queda siempre por encima de lo que gotea. Abajo, la temperatura del calderín, que sube. Una línea marca el instante que muestra el alambique.',
    dib: function (r) {
      var c = r.o.cu, i, n = c.x.length - 1, P = [[], [], [], []], vm = arriba(vx(c.y[0]) * 1.02, 4), xb = r.o.psi * 1.001;
      for (i = 0; i <= n; i += 10) { var z = Math.min(i, n); P[0].push([c.psi[z], vx(c.y[z])]); P[1].push([c.psi[z], vx(c.xb[z])]); P[2].push([c.psi[z], vx(c.x[z])]); P[3].push([c.psi[z], c.T[z]]); }
      P[0].push([c.psi[n], vx(c.y[n])]); P[1].push([c.psi[n], vx(c.xb[n])]); P[2].push([c.psi[n], vx(c.x[n])]); P[3].push([c.psi[n], c.T[n]]);
      var a = this.ax = ejes({ x0: 44, x1: 364, y0: 58, y1: 222, xa: 0, xb: xb, ya: 0, yb: vm, nx: 4, ny: 4, sinX: true });
      var Ta = Math.floor(r.o.T0 - 0.2), Tb = Math.ceil(r.o.Tfin + 0.2);
      var b = this.bx = ejes({ x0: 44, x1: 364, y0: 262, y1: 346, xa: 0, xb: xb, ya: Ta, yb: Tb, nx: 4, ny: 3, xl: 'Ψ, fracción destilada' });
      var L = function (q, ax, col, guion) { return PA(poly(q.map(function (u) { return [ax.X(u[0]), ax.Y(u[1])]; })), { stroke: col, 'stroke-width': 2.6, 'stroke-dasharray': guion }); };
      return TX(10, 18, 'grado alcohólico, % vol', 'f-t') + leyenda(44, 42, [[C.tinta, 'gotea', null, 88], [C.tinta, 'juntado', TRAZOS, 100], [GRIS, 'calderín']]) + a.svg + L(P[2], a, GRIS) + L(P[1], a, C.tinta, TRAZOS) + L(P[0], a, C.tinta) +
        TX(10, 250, 'temperatura del calderín, °C', 'f-t') + b.svg + L(P[3], b, GRIS);
    },
    alPoner: function (r) { LOTE.p = r.q.psi; this.pv = null; },
    marca: function (r) {
      var q = M.enPsi(r.o, LOTE.p, r.s.Q), a = this.ax, b = this.bx, x = a.X(q.psi);
      var tr = { stroke: C.tinta, 'stroke-width': 1.1, 'stroke-dasharray': '4 3' }; return LN(x, 58, x, 222, tr) + LN(x, 262, x, 346, tr) + punto(x, a.Y(vx(q.y)), 6) + punto(x, a.Y(vx(q.xb)), 6) + punto(x, a.Y(vx(q.x)), 6) + punto(x, b.Y(q.T), 6);
    },
    mov: function (r) { this.pv = LOTE.p; return this.marca(r); },
    cuadro: function (dt, r) { if (this.ax && LOTE.p !== this.pv) { this.pv = LOTE.p; this.g1.innerHTML = this.marca(r); } },
    leer: function (r, x) {
      var q = M.enPsi(r.o, this.ax.inv(x), r.s.Q);
      return lectura(this.ax, x, 'Ψ = ' + num(q.psi, 3) + ' · ' + un(q.T, 1, '°C'), [[C.tinta, 'gotea ' + gv(vx(q.y))], [C.tinta, 'juntado ' + gv(vx(q.xb))], [GRIS, 'calderín ' + gv(vx(q.x))]]);
    }
  });
  function pasoCarga(c, p, T0, y0) {
    return { titulo: 'La carga', texto: 'El grado en % vol pasa a fracción en masa con la densidad de la mezcla a 20 °C, y la fracción en masa, a fracción molar. Con la masa salen los moles que se cargan.',
      ec: '\\varphi_E = \\frac{w_E\\,\\rho_{\\text{mezcla}}}{\\rho_E} \\qquad x_0 = \\frac{w_E/M_E}{w_E/M_E + (1-w_E)/M_W} \\qquad n_0 = \\frac{V\\rho_{\\text{mezcla}}}{M}',
      num: 'w_E = \\frac{' + kn(c.vol / 100, 3) + '\\times ' + kn(M.RHO_E20, 5) + '}{' + kn(c.rho, 4) + '} = ' + kn(c.w0, 4) + ' \\\\ x_0 = ' + kn(c.x0, 5) + ' \\\\ n_0 = \\frac{' + kn(c.L, 1) + '\\times ' + kn(1000 * c.rho, 1) + '}{' + kn(M.masaMolar(c.x0), 2) + '} = ' + kn(c.n0, 1) + '\\ \\mathrm{mol}',
      res: T0 ? 'La carga hierve a ' + un(T0, 2, '°C') + ' y su primer vapor lleva y = ' + num(y0, 4) + ', ' + gv(vx(y0)) + '.' : 'Son ' + un(c.etanol, 2, 'mol') + ' de etanol.',
      fuente: 'La densidad de la mezcla a 20 °C es la de la tabla 2‑112 del manual de Perry.', libro: L31('eq-dl-grado', 'Libro, ecuación 31.1') };
  }
  var LOTE_ESC = {
    id: 'lote', titulo: 'El lote en marcha', corto: 'El lote',
    pregunta: '¿Qué gotea, qué se ha juntado y qué queda en el calderín en cada momento?',
    controles: ['av', 'vol', 'Tfin'], mas: ['sitio', 'L', 'cab', 'fc'], datos: ['av', 'vol', 'L', 'Tfin', 'sitio'],
    kpis: function (r) {
      var q = instanteLote(r);
      return [
        { etiqueta: 'Gotea', valor: num(vx(q.y), 1), unidad: '% vol', nota: 'x<sub>D</sub> = ' + num(q.y, 4) },
        { etiqueta: 'Se ha juntado', valor: num(q.LD, dL(q.LD)), unidad: 'L', nota: q.psi > 0 ? 'de ' + gv(vx(q.xb)) + ' · ' + pct(q.rec) + ' del etanol' : 'cae la primera gota' },
        { etiqueta: 'Queda en el calderín', valor: num(vx(q.x), 1), unidad: '% vol', nota: 'x<sub>W</sub> = ' + num(q.x, 4) + ' · ' + un(q.T, 1, '°C') }
      ];
    },
    veredicto: function (r) {
      var q = instanteLote(r);
      if (q.psi <= 0) return { alerta: false, html: 'La primera gota sale con <b>' + gv(vx(q.y)) + '</b>, el vapor en equilibrio con una carga de ' + gv(r.s.vol) + ' que hierve a ' + un(q.T, 1, '°C') + '.' };
      return { alerta: false, html: 'Ya gotea ' + gv(vx(q.y)) + ', y lo juntado tiene <b>' + gv(vx(q.xb)) + '</b>, porque lo primero que salió era más rico.' };
    },
    prediccion: {
      base: { vol: 10, av: 0 }, llevar: { vol: 20, av: 0 },
      pregunta: function (rb) { return 'Con una carga de 10 % vol la primera gota sale con ' + gv(vx(rb.o.y0)) + '. Si la carga trae 20 % vol, ¿con qué grado sale?'; },
      opciones: ['Con el doble de grado', 'Con más grado, sin llegar al doble', 'Con el mismo grado'],
      instruccion: 'Lleve el avance a 0 % y el grado de la carga a 20 % vol, y mire lo que gotea.',
      cumple: function (st) { return st.av === 0 && Math.abs(st.vol - 20) < 0.05; },
      correcta: function (rn, rb) { var q = vx(rn.o.y0) / vx(rb.o.y0); return q > 1.9 ? 0 : q > 1.03 ? 1 : 2; },
      explica: function (rn, rb) { return 'Sale con ' + gv(vx(rn.o.y0)) + ', apenas ' + num(vx(rn.o.y0) / vx(rb.o.y0), 2) + ' veces los ' + gv(vx(rb.o.y0)) + ' de antes. La curva de equilibrio sube muy rápido con poco etanol en el líquido y después se acuesta.'; }
    },
    figuras: [ALAMBIQUE, CURVAS],
    calculo: function (r) {
      var o = r.o, q = r.q, c = o.c, I = -Math.log(1 - q.psi), P = [pasoCarga(c, o.p, o.T0, o.y0)];
      P.push({ titulo: 'El líquido que queda', texto: 'Lo que pierde el calderín en cada instante se lo lleva el vapor, que está en equilibrio con el líquido. Al integrar ese balance entre la carga y el instante, la ecuación de Rayleigh dice cuánto queda cuando el calderín llega a una composición.',
        ec: '\\ln\\frac{n_0}{n_W} = \\int_{x_W}^{x_0}\\frac{dx}{y-x} \\qquad \\Psi = 1 - \\frac{n_W}{n_0}',
        num: '\\int_{' + kn(q.x, 5) + '}^{' + kn(c.x0, 5) + '}\\frac{dx}{y-x} = ' + kn(I, 4) + ' \\\\ n_W = ' + kn(c.n0, 1) + '\\,e^{-' + kn(I, 4) + '} = ' + kn(q.nW, 1) + '\\ \\mathrm{mol} \\qquad \\Psi = ' + kn(q.psi, 4),
        res: 'Se han destilado ' + un(q.nD, 1, 'mol') + '.', fuente: 'El vapor en equilibrio sale de la ley de Raoult modificada con los coeficientes de Wilson, a ' + un(o.p, 1, 'kPa') + ', y la integral, de 1200 tramos.', libro: L31('eq-dl-rayleigh', 'Libro, ecuación 31.3') });
      P.push(q.psi > 0 ? { titulo: 'El destilado que se ha juntado', texto: 'Su composición media sale de restar lo que queda de lo que se cargó.',
        ec: '\\bar x_D = \\frac{n_0x_0 - n_Wx_W}{n_0 - n_W}',
        num: '\\bar x_D = \\frac{' + kn(c.etanol, 2) + ' - ' + kn(q.nW, 1) + '\\times ' + kn(q.x, 5) + '}{' + kn(q.nD, 1) + '} = ' + kn(q.xb, 4),
        res: 'Son ' + lit(q.LD) + ' de ' + gv(vx(q.xb)) + '.', libro: L31('eq-dl-promedio', 'Libro, ecuación 31.4') } :
        { titulo: 'El destilado que se ha juntado', texto: 'Con el avance en cero cae la primera gota, que tiene la composición del vapor en equilibrio con la carga. Mueva el avance para ver el balance del recibo.', libro: L31('eq-dl-promedio', 'Libro, ecuación 31.4') });
      P.push({ titulo: 'Lo que gotea y la temperatura', texto: 'En un alambique sin columna el destilado de cada instante es el vapor condensado. El líquido hierve en su punto de burbuja a la presión del sitio, y ese punto sube a medida que pierde etanol.',
        ec: 'x_D = y(x_W) \\qquad T = T_{\\text{burbuja}}(x_W)',
        num: 'x_D = y(' + kn(q.x, 5) + ') = ' + kn(q.y, 4) + ' \\\\ T = ' + kn(q.T, 2) + '\\ ^\\circ\\mathrm{C}',
        res: 'El agua sola hierve ' + sitioTx(r.s.sitio) + ' a ' + un(o.Tagua, 1, '°C') + ', y de ahí no pasa el lote.', libro: L31('sec-dl-rayleigh', 'Libro, sección 31.2') });
      return { intro: 'El calderín nunca llega a un estado estacionario, porque su composición cambia en cada instante. El cálculo sigue el lote con un balance de etanol y el equilibrio, y da lo que queda, lo que gotea y lo que se ha juntado.', pasos: P,
        libro: [L31('sec-dl-rayleigh', 'Sección 31.2, La destilación diferencial'), L31('exm-dl-alambique', 'Ejemplo 31.2, el alambique de 10 L'), L31('fig-dl-curvas', 'Figura 31.4, el lote contra la fracción destilada')] };
    }
  };

  /* ================= 2. La ecuación de Rayleigh ================= */
  var AREA = grafica({
    titulo: 'El área por trapecios', ancha: true, vista: [420, 400],
    tituloDe: function (r) { return r.s.met === 'flash' ? 'Los flashes en serie' : 'El área por trapecios'; },
    alt: 'Con los trapecios, la curva de 1/(y − x) contra la composición del calderín, entre la del final del lote y la de la carga, con los trapecios que aproximan el área bajo ella: el último, al lado del final, es el que más se aparta. Con los flashes en serie, la curva de equilibrio y una recta por cada flash, que va del líquido que entra al vapor y al líquido que salen; cada líquido es la carga del flash siguiente.',
    dib: function (r) { return r.s.met === 'flash' ? this.dibF(r) : this.dibT(r); },
    dibT: function (r) {
      var t = r.tr, F = t.filas, n = t.k, tb = r.o.tb, x0 = r.o.c.x0, xf = r.o.xf, xm = x0 * 1.06, f = function (x) { return 1 / (tb.y(x) - x); }, ym = arriba(F[n].f * 1.08, 4), h = '', i;
      var a = this.ax = ejes({ x0: 46, x1: 404, y0: 52, y1: 332, xa: 0, xb: xm, ya: 0, yb: ym, nx: 4, ny: 5, xl: 'etanol en el calderín, ' + sb('x', 'W') });
      h += TX(12, 20, '1/(y − x)', 'f-t');
      var g = '';
      for (i = 1; i <= n; i++) g += E('path', { d: poly([[a.X(F[i].x), a.Y(0)], [a.X(F[i].x), a.Y(F[i].f)], [a.X(F[i - 1].x), a.Y(F[i - 1].f)], [a.X(F[i - 1].x), a.Y(0)]]) + 'Z', fill: i % 2 ? C.aguaM : C.agua, stroke: C.tinta, 'stroke-width': 1, 'stroke-dasharray': '4 3' });
      var cu = []; for (i = 0; i <= 160; i++) { var x = xf + (x0 - xf) * i / 160; cu.push([a.X(x), a.Y(f(x))]); }
      var cl = []; for (i = 0; i <= 40; i++) { x = xf * 0.5 + xf * 0.5 * i / 40; cl.push([a.X(x), a.Y(f(x))]); }
      h += a.svg + recorte(a, g + PA(poly(cl), { stroke: S1, 'stroke-width': 1.6, 'stroke-dasharray': '2 4' }) + PA(poly(cu), { stroke: S1, 'stroke-width': 2.8 }));
      F.forEach(function (q) { h += aro(a.X(q.x), a.Y(q.f), S1, 3.6); });
      h += punto(a.X(x0), a.Y(F[0].f)) + TX(a.X(x0) + 2, a.Y(F[0].f) - 14, 'carga: ' + num(F[0].f, 2), 'f-v f-halo', 'end') + TX(a.X(xf) + 12, Math.max(66, a.Y(F[n].f) + 4), un(r.o.Tfin, 1, '°C') + ': ' + num(F[n].f, 1), 'f-v f-halo');
      h += TX(240, 96, 'el lote va de derecha', 'f-ts') + TX(240, 113, 'a izquierda', 'f-ts');
      return h;
    },
    dibF: function (r) {
      var p = r.fl, tb = r.o.tb, x0 = r.o.c.x0, xm = x0 * 1.1, ym = arriba(tb.y(x0) * 1.05, 5), h = TX(12, 20, 'etanol en el vapor, y', 'f-t'), i, cu = [];
      var a = this.ax = ejes({ x0: 46, x1: 404, y0: 52, y1: 332, xa: 0, xb: xm, ya: 0, yb: ym, nx: 4, ny: 5, xl: 'etanol en el líquido, x' });
      for (i = 0; i <= 120; i++) cu.push([a.X(xm * i / 120), a.Y(tb.y(Math.max(1e-7, xm * i / 120)))]);
      h += a.svg;
      var g = PA(poly(cu), { stroke: S5, 'stroke-width': 2.4 }) + LN(a.X(0), a.Y(0), a.X(xm), a.Y(xm), { stroke: C.tinta, 'stroke-width': 1, 'stroke-dasharray': '4 3' });
      p.pasos.forEach(function (q) { g += LN(a.X(q.xa), a.Y(q.xa), a.X(q.x), a.Y(q.y), { stroke: S1, 'stroke-width': 1.8 }) + LN(a.X(q.x), a.Y(q.y), a.X(q.x), a.Y(q.x), { stroke: S1, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }); });
      h += recorte(a, g);
      p.pasos.forEach(function (q) { h += aro(a.X(q.x), a.Y(q.y), S1, 3.8); });
      h += punto(a.X(x0), a.Y(x0)) + TX(a.X(x0) - 6, a.Y(x0) - 14, 'carga', 'f-v f-halo', 'end');
      h += TX(58, 72, 'equilibrio', 'f-ts f-halo');
      return h;
    }
  });
  var N_FL = [1, 2, 3, 5, 10, 20, 50, 100];
  var CONVERGE = grafica({
    titulo: 'Error y número de trapecios', vista: [380, 400],
    tituloDe: function (r) { return r.s.met === 'flash' ? 'Grado y número de flashes' : 'Error y número de trapecios'; },
    alt: 'Con los trapecios, una barra por cada número de tramos con el error del área: cuando los tramos ya son pequeños, doblarlos baja el error a cerca de la cuarta parte. Con los flashes, el grado del destilado acumulado contra el número de flashes, que sube hacia el del lote de Rayleigh, marcado con una línea a trazos.',
    dib: function (r) { return r.s.met === 'flash' ? this.dibF(r) : this.dibT(r); },
    dibT: function (r) {
      var L = [2, 3, 4, 6, 8, 12, 16, 24], n = r.s.nt, h = TX(12, 20, 'error del área, %', 'f-t');
      if (L.indexOf(n) < 0) { L.push(n); L.sort(function (a, b) { return a - b; }); }
      var V = L.map(function (k) { return 100 * (M.trapecios(r.o.tb, r.o.c.x0, r.o.xf, k).I / r.o.I - 1); }), m = Math.max.apply(null, V), y0 = 40, dy = (332 - y0) / L.length, bw = Math.min(26, dy * 0.66);
      L.forEach(function (k, i) {
        var y = y0 + dy * (i + 0.5), w = V[i] / m * 215, sel = k === n;
        h += TX(92, y + 5, k + (k === 1 ? ' trapecio' : ' trapecios'), sel ? 'f-v' : 'f-ts', 'end') + RC(100, y - bw / 2, Math.max(1.5, w), bw, { fill: sel ? S1 : C.aguaM, stroke: sel ? C.tinta : 'none', 'stroke-width': 1.2 }) + TX(106 + w, y + 5, num(V[i], V[i] < 1 ? 2 : 1) + ' %', sel ? 'f-v' : 'f-ts');
      });
      h += LN(100, y0, 100, 332, { class: 'f-eje' }) + TX(12, 362, 'Con tramos ya pequeños, doblar los trapecios', 'f-ts') + TX(12, 380, 'baja el error a cerca de la cuarta parte.', 'f-ts');
      return h;
    },
    dibF: function (r) {
      var s = r.s, tb = r.o.tb, x0 = r.o.c.x0, lim = vx(r.ray.xb), P = [], i, h = TX(12, 20, 'grado de lo juntado, % vol', 'f-t');
      var K = this.k === s.psiF + '|' + x0 + '|' + s.sitio ? this.v : (this.k = s.psiF + '|' + x0 + '|' + s.sitio, this.v = N_FL.map(function (n) { return vx(M.flashes(tb, x0, s.psiF, n).xb); }));
      var ya = Math.floor(K[0] - 1), yb = Math.ceil(lim + 1), a = this.ax = ejes({ x0: 46, x1: 364, y0: 52, y1: 332, xa: 1, xb: 100, ya: ya, yb: yb, logX: true, xt: [1, 2, 5, 10, 20, 50, 100], ny: 5, xl: 'flashes en serie', fx: function (q) { return String(q); } });
      N_FL.forEach(function (n, i) { P.push([a.X(n), a.Y(K[i])]); });
      h += a.svg + LN(46, a.Y(lim), 364, a.Y(lim), { stroke: C.tinta, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }) + TX(364, a.Y(lim) - 9, 'Rayleigh: ' + gv(lim), 'f-v f-halo', 'end');
      h += PA(poly(P), { stroke: S1, 'stroke-width': 2.2 }); P.forEach(function (q) { h += aro(q[0], q[1], S1); });
      return h + punto(a.X(s.nf), a.Y(vx(r.fl.xb)));
    }
  });
  function errT(t, o) { return t.I / o.I - 1; }
  // la parte del error que pone el último trapecio, el del final del lote
  function ultimo(r) { var F = r.tr.filas, n = r.tr.k, c = r.o.cu, x = F[n - 1].x, i = 1; while (i < c.x.length - 1 && c.x[i] > x) i++; var L = function (k) { return -Math.log(c.r[k]); }, I = L(i - 1) + (L(i) - L(i - 1)) * (x - c.x[i - 1]) / (c.x[i] - c.x[i - 1]); return (F[n].area - (r.o.I - I)) / (r.tr.I - r.o.I); }
  var RAYLEIGH = {
    id: 'rayleigh', titulo: 'La ecuación de Rayleigh', corto: 'Rayleigh',
    pregunta: '¿En cuántos tramos hay que partir el lote para que la cuenta salga bien?',
    controles: ['met', 'nt', 'nf', 'psiF', 'Tfin'], mas: ['vol', 'sitio'], datos: ['met', 'nt', 'nf', 'psiF', 'vol'],
    info: function (r) { return r.s.met === 'flash' ? 'Todos los flashes vaporizan la misma parte de su carga, y juntos destilan Ψ = ' + num(r.s.psiF, 2) + '.' : 'Los trapecios parten en tramos iguales de x<sub>W</sub> el camino entre la carga y ' + un(r.o.Tfin, 1, '°C') + '.'; },
    kpis: function (r) {
      if (r.s.met === 'flash') { var f = r.fl; return [
        { etiqueta: 'Destilado de ' + f.N + (f.N === 1 ? ' flash' : ' flashes'), valor: num(vx(f.xb), 1), unidad: '% vol', nota: XL.nt('x̄') + '<sub>D</sub> = ' + num(f.xb, 4) },
        { etiqueta: 'El lote de Rayleigh', valor: num(vx(r.ray.xb), 1), unidad: '% vol', nota: 'infinitos flashes' },
        { etiqueta: 'Queda en el calderín', valor: num(vx(f.x), 2), unidad: '% vol', nota: 'x<sub>W</sub> = ' + num(f.x, 5) + ' · en el lote: ' + num(r.ray.x, 5) }]; }
      var t = r.tr; return [
        { etiqueta: 'Área con ' + t.k + (t.k === 1 ? ' trapecio' : ' trapecios'), valor: num(t.I, 4), unidad: '', nota: 'integral fina: ' + num(r.o.I, 4) },
        { etiqueta: 'Error del área', valor: num(100 * errT(t, r.o), errT(t, r.o) < 1 ? 2 : 0), unidad: '%', nota: 'siempre por encima' },
        { etiqueta: 'Fracción destilada', valor: num(t.psi, 4), unidad: '', nota: 'integral fina: ' + num(r.o.psi, 4) }];
    },
    veredicto: function (r) {
      if (r.s.met === 'flash') { var f = r.fl, d = vx(r.ray.xb) - vx(f.xb); return { alerta: false, html: 'Con ' + f.N + (f.N === 1 ? ' flash' : ' flashes') + ' el destilado sale <b>' + num(d, 1) + '</b> puntos por debajo de los ' + gv(vx(r.ray.xb)) + ' del lote, que retira cada gota de vapor apenas se forma.' }; }
      var e = errT(r.tr, r.o), u = ultimo(r); return { alerta: false, html: 'Con ' + r.tr.k + (r.tr.k === 1 ? ' trapecio' : ' trapecios') + ' el área se pasa <b>' + num(100 * e, e < 0.01 ? 2 : e < 1 ? 1 : 0) + NB + '%</b>' + (r.tr.k > 1 ? ', y ' + pct(u) + ' de ese error está en el último, donde la curva se empina.' : '.') };
    },
    prediccion: {
      base: { sitio: 'bog', vol: 10, met: 'flash', psiF: 0.2, nf: 1 }, llevar: { sitio: 'bog', vol: 10, met: 'flash', psiF: 0.2, nf: 5 },
      pregunta: function (rb) { return 'Un solo flash que vaporiza el 20 % de los moles de la carga da un destilado de ' + gv(vx(rb.fl.xb)) + '. Si ese 20 % sale en cinco flashes en serie y se junta todo el vapor, ¿qué grado tiene?'; },
      opciones: ['El mismo grado, o casi', 'Entre 2 y 6 puntos más', 'Más de 6 puntos más'],
      instruccion: 'Pase a flashes en serie, ponga cinco y mire el destilado.',
      cumple: function (st) { return st.met === 'flash' && st.nf === 5 && Math.abs(st.psiF - 0.2) < 0.003 && Math.abs(st.vol - 10) < 0.05 && st.sitio === 'bog'; },
      correcta: function (rn, rb) { var d = vx(rn.fl.xb) - vx(rb.fl.xb); return d < 2 ? 0 : d <= 6 ? 1 : 2; },
      explica: function (rn, rb) { return 'Tiene ' + gv(vx(rn.fl.xb)) + ', ' + num(vx(rn.fl.xb) - vx(rb.fl.xb), 1) + ' puntos más. Cada flash retira un vapor en equilibrio con un líquido todavía rico, y solo el último llega al líquido pobre del final. Con infinitos flashes, que es lo que hace el alambique, serían ' + gv(vx(rn.ray.xb)) + '.'; }
    },
    figuras: [AREA, CONVERGE],
    calculo: function (r) {
      var o = r.o, t = r.tr, f = r.fl, P = [], n = t.k, F = t.filas;
      if (r.s.met === 'trap') {
        P.push({ titulo: 'Los extremos', texto: 'La integral va de la composición del calderín al final del lote hasta la de la carga. El final se fija con el termómetro, y x<sub>W</sub> es la del líquido que hierve a esa temperatura.',
          num: 'x_0 = ' + kn(o.c.x0, 5) + ' \\qquad x_W = x(' + kn(o.Tfin, 2) + '\\ ^\\circ\\mathrm{C}) = ' + kn(o.xf, 5), libro: L31('exm-dl-alambique', 'Libro, ejemplo 31.2') });
        P.push({ titulo: 'Un trapecio', texto: 'Cada tramo tiene el mismo ancho en x<sub>W</sub>, y su área es el ancho por el promedio de 1/(y − x) en los dos bordes. Este es el último, el del final del lote.',
          ec: '\\Delta I = \\Delta x\\,\\frac12\\left[\\frac{1}{(y-x)_a} + \\frac{1}{(y-x)_b}\\right]',
          num: '\\Delta x = \\frac{' + kn(o.c.x0, 5) + ' - ' + kn(o.xf, 5) + '}{' + n + '} = ' + kn((o.c.x0 - o.xf) / n, 6) + ' \\\\ \\Delta I = ' + kn((o.c.x0 - o.xf) / n, 6) + '\\times\\frac{' + kn(F[n - 1].f, 2) + ' + ' + kn(F[n].f, 2) + '}{2} = ' + kn(F[n].area, 4),
          res: 'Ese solo trapecio tiene ' + pct(F[n].area / t.I) + ' del área.', libro: L31('tbl-dl-trapecios', 'Libro, tabla 31.4') });
        P.push({ titulo: 'La fracción destilada', texto: 'La suma de los trapecios es el logaritmo de n<sub>0</sub>/n<sub>W</sub>.',
          ec: '\\ln\\frac{n_0}{n_W} = \\sum\\Delta I \\qquad \\Psi = 1 - e^{-\\sum\\Delta I}',
          num: '\\sum\\Delta I = ' + kn(t.I, 4) + ' \\qquad \\Psi = 1 - e^{-' + kn(t.I, 4) + '} = ' + kn(t.psi, 4) + ' \\\\ \\text{error} = \\frac{' + kn(t.I, 4) + ' - ' + kn(o.I, 4) + '}{' + kn(o.I, 4) + '} = ' + kn(100 * errT(t, o), 2) + '\\ \\%',
          fuente: 'La integral fina va con 1200 tramos.', libro: L31('eq-dl-rayleigh', 'Libro, ecuación 31.3') });
      } else {
        P.push({ titulo: 'La parte de cada flash', texto: 'Los flashes van en serie: el líquido de uno es la carga del siguiente, y su vapor se retira. Si todos vaporizan la misma parte de lo que reciben, lo que queda después de N es el producto.',
          ec: '\\Psi_k = 1 - (1-\\Psi)^{1/N}', num: '\\Psi_k = 1 - (1 - ' + kn(r.s.psiF, 2) + ')^{1/' + f.N + '} = ' + kn(f.f, 4), libro: L31('exm-dl-flashes', 'Libro, ejemplo 31.1') });
        P.push({ titulo: 'El primer flash', texto: 'El balance de etanol y la curva de equilibrio dan el líquido y el vapor que salen. En la gráfica, la recta une la carga con el vapor.',
          ec: 'x_W = (1-\\Psi_k)\\,x_W\' + \\Psi_k\\,y(x_W\')',
          num: kn(f.pasos[0].xa, 5) + ' = ' + kn(1 - f.f, 4) + '\\times ' + kn(f.pasos[0].x, 5) + ' + ' + kn(f.f, 4) + '\\times ' + kn(f.pasos[0].y, 4),
          res: 'Ese flash hierve a ' + un(f.pasos[0].T, 2, '°C') + '.', libro: L31('sec-dl-rayleigh', 'Libro, sección 31.2') });
        P.push({ titulo: 'El destilado de todos', texto: 'El balance entre la carga y el líquido del último flash da la composición media de los vapores. Con más flashes el resultado se acerca al del lote, donde cada gota de vapor sale apenas se forma.',
          ec: '\\bar x_D = \\frac{x_0 - (1-\\Psi)\\,x_W}{\\Psi}',
          num: '\\bar x_D = \\frac{' + kn(o.c.x0, 5) + ' - ' + kn(1 - r.s.psiF, 2) + '\\times ' + kn(f.x, 5) + '}{' + kn(r.s.psiF, 2) + '} = ' + kn(f.xb, 4) + ' \\\\ \\text{Rayleigh: } \\bar x_D = ' + kn(r.ray.xb, 4),
          libro: L31('tbl-dl-flashes-n', 'Libro, tabla 31.3') });
      }
      return { intro: 'El lote es una suma. Se puede hacer con los trapecios de la integral de Rayleigh o con flashes en serie, y las dos cuentas llegan al mismo lugar si los tramos son bastante pequeños.', pasos: P,
        libro: [L31('sec-dl-rayleigh', 'Sección 31.2, La destilación diferencial'), L31('fig-dl-area', 'Figura 31.3, la integral con seis trapecios'), L31('fig-dl-camino', 'Figura 31.2, los flashes en el diagrama de equilibrio')] };
    }
  };

  /* ================= 3. El calor y el tiempo ================= */
  function tramosT(r) { var o = r.o, k = r.cor; return [[0, o.tpre, C.zona, 'precalentamiento'], [o.tpre, k.cab.tb, '#5D4439', 'cabezas'], [k.cab.tb, k.cor.tb, '#414A57', 'corazón'], [k.cor.tb, o.t, '#4B4A34', 'colas']]; }
  var TIEMPO = grafica({
    titulo: 'El lote en el tiempo', ancha: true, vista: [420, 400],
    alt: 'Dos gráficas contra el tiempo. Arriba, la temperatura del calderín: una recta a trazos mientras la carga se calienta y una curva casi horizontal desde que hierve. Abajo, el grado de lo que gotea, que solo existe desde que hierve y baja hasta el final. Las franjas de color son el precalentamiento, las cabezas, el corazón y las colas.',
    dib: function (r) {
      var o = r.o, c = o.cu, n = c.x.length - 1, s = r.s, tm = o.t * 1.001, A = [], B = [], h = '', i;
      for (i = 0; i <= n; i += 12) { var z = Math.min(i, n), t = o.tpre + c.Q[z] / s.Q / 3600; A.push([t, c.T[z]]); B.push([t, vx(c.y[z])]); }
      A.push([o.t, c.T[n]]); B.push([o.t, vx(c.y[n])]);
      var a = this.ax = ejes({ x0: 46, x1: 404, y0: 40, y1: 180, xa: 0, xb: tm, ya: 0, yb: 100, ny: 4, sinX: true }), b = this.bx = ejes({ x0: 46, x1: 404, y0: 222, y1: 346, xa: 0, xb: tm, ya: 0, yb: arriba(vx(c.y[0]) * 1.02, 3), ny: 3, xl: 'tiempo, h' });
      h += TX(12, 24, 'temperatura del calderín, °C', 'f-t') + TX(12, 210, 'grado de lo que gotea, % vol', 'f-t');
      tramosT(r).forEach(function (q) { h += RC(a.X(q[0]), 40, a.X(q[1]) - a.X(q[0]), 140, { fill: q[2] }) + RC(b.X(q[0]), 222, b.X(q[1]) - b.X(q[0]), 124, { fill: q[2] }); });
      h += a.svg + b.svg;
      tramosT(r).forEach(function (q, k) { var w = a.X(q[1]) - a.X(q[0]); if (w > q[3].length * 7.2 + 6) h += TX((a.X(q[0]) + a.X(q[1])) / 2, 172, q[3], 'f-ts', 'middle', { style: k ? 'fill:' + COL_CORTE[k - 1] : null }); });
      h += LN(a.X(0), a.Y(s.Tc), a.X(o.tpre), a.Y(o.T0), { stroke: GRIS, 'stroke-width': 2.4, 'stroke-dasharray': '6 4' });
      h += PA(poly(A.map(function (q) { return [a.X(q[0]), a.Y(q[1])]; })), { stroke: GRIS, 'stroke-width': 2.8 }) + PA(poly(B.map(function (q) { return [b.X(q[0]), b.Y(q[1])]; })), { stroke: C.tinta, 'stroke-width': 2.8 });
      h += punto(a.X(o.tpre), a.Y(o.T0)) + punto(a.X(o.t), a.Y(o.Tfin)) + punto(b.X(o.tpre), b.Y(vx(o.y0))) + punto(b.X(o.t), b.Y(vx(o.yf)));
      h += TX(a.X(o.tpre) + 4, a.Y(o.T0) + 24, 'hierve a ' + un(o.T0, 1, '°C'), 'f-v f-halo');
      h += TX(b.X(o.tpre) - 10, b.Y(vx(o.y0)) + 6, gv(vx(o.y0)), 'f-v f-halo', 'end') + TX(b.X(o.t) - 10, b.Y(vx(o.yf)) + 15 > 343 ? b.Y(vx(o.yf)) - 12 : b.Y(vx(o.yf)) + 15, gv(vx(o.yf)), 'f-v f-halo', 'end');
      return h;
    },
    leer: function (r, x) {
      var t = this.ax.inv(x), o = r.o, c = o.cu;
      if (t < o.tpre) return lectura(this.ax, x, horas(t), [[C.sec, 'la carga va en ' + un(r.s.Tc + (o.T0 - r.s.Tc) * Math.max(0, t) / o.tpre, 0, '°C')]]);
      var q = M.enPsi(o, M.interp(c.Q, c.psi, (t - o.tpre) * 3600 * r.s.Q), r.s.Q);
      return lectura(this.ax, x, horas(q.t) + ' · ' + un(q.T, 1, '°C'), [[C.tinta, 'gotea ' + gv(vx(q.y))], [C.tinta, 'juntado ' + lit(q.LD)], [C.tinta, 'con ' + pct(q.rec) + ' del etanol']]);
    }
  });
  function porL(r) { return r.o.Qtot / 1000 / M.litrosE(1 - r.o.queda, r.o.c); }
  var CALOR = grafica({
    titulo: 'El calor y el etanol', vista: [380, 400],
    alt: 'Arriba, una barra con el calor del lote partido en tres: el que calienta la carga hasta que hierve, el que vaporiza lo que sale y el que calienta el líquido que queda. Abajo, el etanol recogido, en porcentaje del etanol de la carga, contra el calor gastado: no hay nada hasta que la carga hierve, después crece rápido y al final se acuesta.',
    dib: function (r) {
      var o = r.o, c = o.cu, n = c.x.length - 1, Q = o.Qtot, h = TX(12, 24, 'calor del lote: ' + mj(Q), 'f-t'), x = 12, W = 352, P = [], i;
      [[o.Qpre, C.metal, 'calentar la carga'], [o.Qlat, C.tinta, 'vaporizar'], [o.Qsens, C.blanco, 'calentar lo que queda']].forEach(function (q, k) {
        var w = q[0] / Q * W; h += RC(x, 38, w, 34, { fill: q[1], stroke: C.tinta, 'stroke-width': 1 }); x += w;
        h += RC(12, 88 + 22 * k, 12, 12, { fill: q[1], stroke: C.tinta, 'stroke-width': 0.8 }) + TX(32, 99 + 22 * k, q[2], 'f-ts') + TX(364, 99 + 22 * k, mj(q[0]) + ' · ' + pct(q[0] / Q), 'f-v', 'end');
      });
      var a = this.ax = ejes({ x0: 46, x1: 364, y0: 190, y1: 346, xa: 0, xb: Q / 1000 * 1.001, ya: 0, yb: 100, ny: 4, xl: 'calor gastado, MJ' });
      h += TX(12, 176, 'recogido, % del etanol de la carga', 'f-t');
      for (i = 0; i <= n; i += 12) { var z = Math.min(i, n); P.push([a.X((o.Qpre + c.Q[z]) / 1000), a.Y(100 * c.psi[z] * c.xb[z] / o.c.x0)]); }
      P.push([a.X(Q / 1000), a.Y(100 * (1 - o.queda))]);
      h += a.svg + PA(poly([[a.X(0), a.Y(0)], [a.X(o.Qpre / 1000), a.Y(0)]].concat(P)), { stroke: C.tinta, 'stroke-width': 2.8 }) + punto(a.X(Q / 1000), a.Y(100 * (1 - o.queda))) + TX(a.X(Q / 1000) - 8, a.Y(100 * (1 - o.queda)) + 26, pct(1 - o.queda), 'f-v f-halo', 'end');
      return h;
    }
  });
  var CALOR_ESC = {
    id: 'calor', titulo: 'El calor y el tiempo', corto: 'Calor',
    pregunta: '¿Cuánto calor y cuántas horas pide el lote, y hasta qué temperatura vale la pena llevarlo?',
    controles: ['Tfin', 'Q', 'L'], mas: ['Tc', 'vol', 'sitio', 'cab', 'fc'], datos: ['Tfin', 'Q', 'L', 'Tc', 'vol'],
    kpis: function (r) {
      var o = r.o; return [
        { etiqueta: 'Duración del lote', valor: num(o.t, dH(o.t)), unidad: 'h', nota: un(o.tpre * 60, 0, 'min') + ' antes de la primera gota' },
        { etiqueta: 'Calor', valor: num(o.Qtot / 1000, 2), unidad: 'MJ', nota: num(porL(r), 1) + ' MJ por litro de etanol' },
        { etiqueta: 'Etanol recogido', valor: num(100 * (1 - o.queda), 1), unidad: '%', nota: lit(o.LD) + ' de ' + gv(o.volD) }];
    },
    veredicto: function (r) {
      var o = r.o; return { alerta: false, html: 'El lote dura <b>' + horas(o.t) + '</b> y ' + pct(o.Qpre / o.Qtot) + ' de ese tiempo se va en calentar la carga; al final gotea ' + gv(vx(o.yf)) + ', a ' + un(o.Tagua - o.Tfin, 1, '°C') + ' de la ebullición del agua.' };
    },
    prediccion: {
      base: { sitio: 'bog', vol: 10, Tfin: 90 }, llevar: { sitio: 'bog', vol: 10, Tfin: 91 },
      pregunta: function (rb) { return 'Hasta 90 °C el lote dura ' + horas(rb.o.t) + ' y recoge ' + pct(1 - rb.o.queda) + ' del etanol. Si sigue hasta 91 °C, un grado más, ¿cuánto se alarga?'; },
      opciones: ['Menos del 10 %', 'Entre el 10 y el 25 %', 'Más del 25 %'],
      instruccion: 'Lleve la temperatura en que se para a 91 °C y mire la duración.',
      cumple: function (st) { return Math.abs(st.Tfin - 91) < 0.03 && st.sitio === 'bog' && Math.abs(st.vol - 10) < 0.05; },
      correcta: function (rn, rb) { var q = rn.o.t / rb.o.t - 1; return q < 0.1 ? 0 : q < 0.25 ? 1 : 2; },
      explica: function (rn, rb) { return 'Se alarga ' + pct(rn.o.t / rb.o.t - 1) + ', a ' + horas(rn.o.t) + ', y recoge ' + pct(1 - rn.o.queda) + ' del etanol. Cerca de los ' + un(rn.o.Tagua, 1, '°C') + ' a los que hierve el agua, la temperatura sube cada vez más despacio y lo que gotea es casi agua: termina en ' + gv(vx(rn.o.yf)) + '.'; }
    },
    figuras: [TIEMPO, CALOR],
    calculo: function (r) {
      var o = r.o, c = o.c, s = r.s;
      return { intro: 'La ecuación de Rayleigh no tiene tiempo. El tiempo sale del balance de energía: el calor que recibe el calderín primero calienta la carga y después vaporiza lo que sale.', pasos: [
        { titulo: 'El precalentamiento', texto: 'La carga entra a ' + un(s.Tc, 0, '°C') + ' y se calienta hasta su punto de burbuja sin que salga una gota.',
          ec: 'Q_{\\text{pre}} = n_0\\,\\bar c_p\\,[T(x_0) - T_{\\text{carga}}] \\qquad t_{\\text{pre}} = \\frac{Q_{\\text{pre}}}{\\dot Q}',
          num: 'Q_{\\text{pre}} = ' + kn(c.n0, 1) + '\\times ' + kn(1000 * o.cpPre, 1) + '\\times (' + kn(o.T0, 2) + ' - ' + kn(s.Tc, 0) + ') = ' + kn(o.Qpre / 1000, 2) + '\\ \\mathrm{MJ} \\\\ t_{\\text{pre}} = \\frac{' + kn(o.Qpre, 0) + '}{' + kn(s.Q, 3) + '} = ' + kn(o.Qpre / s.Q, 0) + '\\ \\mathrm{s} = ' + kn(o.tpre * 60, 1) + '\\ \\mathrm{min}',
          fuente: 'La capacidad calorífica media, en J/(mol·K), se toma a ' + un(o.TmPre, 1, '°C') + '.', libro: L31('eq-dl-precalentamiento', 'Libro, ecuación 31.6') },
        { titulo: 'El primer vapor', texto: 'Apenas hierve, si todo el calor vaporizara, el caudal de vapor sería el calor entre el calor de vaporización de la mezcla.',
          ec: '\\Delta H_v = y\\,\\Delta H_{v,E} + (1-y)\\,\\Delta H_{v,\\text{agua}} \\qquad \\dot n_V = \\frac{\\dot Q}{\\Delta H_v}',
          num: '\\Delta H_v = ' + kn(o.y0, 4) + '\\times ' + kn(M.lamE(o.T0), 2) + ' + ' + kn(1 - o.y0, 4) + '\\times ' + kn(M.lamW(o.T0), 2) + ' = ' + kn(o.lam0, 2) + '\\ \\mathrm{kJ/mol} \\\\ \\dot n_V = \\frac{' + kn(s.Q, 3) + '\\times 3600}{' + kn(o.lam0, 2) + '} = ' + kn(o.nV0, 1) + '\\ \\mathrm{mol/h}', libro: L31('exm-dl-tiempo', 'Libro, ejemplo 31.3') },
        { titulo: 'La destilación', texto: 'Desde que hierve, el calor vaporiza lo que sale y calienta el líquido que queda, porque su punto de burbuja sube. El balance se suma sobre todo el lote.',
          ec: '\\dot Q\\,dt = \\Delta H_v\\,dn_D + n_W c_p\\,dT',
          num: 'Q = ' + kn(o.Qlat / 1000, 2) + ' + ' + kn(o.Qsens / 1000, 2) + ' = ' + kn(o.Qdest / 1000, 2) + '\\ \\mathrm{MJ} \\\\ t = \\frac{' + kn(o.Qdest, 0) + '}{' + kn(s.Q, 3) + '\\times 3600} = ' + kn(o.tdest, 2) + '\\ \\mathrm{h}',
          res: 'Con un vapor constante de ' + un(o.nV0, 1, 'mol/h') + ' serían ' + horas(o.nD / o.nV0) + '. La diferencia es el calor del líquido y el vapor cada vez más rico en agua.', libro: L31('eq-dl-energia', 'Libro, ecuación 31.5') },
        { titulo: 'El lote completo', texto: 'Se suman las dos partes. El calor es neto: lo que el equipo pierde al aire va aparte y se mide.',
          num: 't = ' + kn(o.tpre, 2) + ' + ' + kn(o.tdest, 2) + ' = ' + kn(o.t, 2) + '\\ \\mathrm{h} \\\\ Q_{\\text{lote}} = ' + kn(o.Qpre / 1000, 2) + ' + ' + kn(o.Qdest / 1000, 2) + ' = ' + kn(o.Qtot / 1000, 2) + '\\ \\mathrm{MJ}',
          libro: L31('sec-dl-energia', 'Libro, sección 31.3') }],
        libro: [L31('sec-dl-energia', 'Sección 31.3, Temperatura, calor y tiempo'), L31('exm-dl-tiempo', 'Ejemplo 31.3, el calor y el tiempo del lote'), L31('fig-dl-tiempo', 'Figura 31.5, el lote en el tiempo')] };
    }
  };

  /* ================= 4. Los cortes ================= */
  var FRANJA = ['#5D4439', '#414A57', '#4B4A34'];
  var CORTES_G = grafica({
    titulo: 'Lo que gotea', ancha: true, vista: [420, 400],
    alt: 'El grado de lo que gotea contra la fracción destilada, que baja de principio a fin, partido en tres franjas: las cabezas, el corazón y las colas. Una línea a trazos marca el grado en que se cierra el corazón, y una horizontal en cada franja, el grado medio de su recibo.',
    dib: function (r) {
      var o = r.o, c = o.cu, n = c.x.length - 1, k = r.cor, P = [], h = TX(12, 20, 'grado de lo que gotea, % vol', 'f-t'), i;
      var a = this.ax = ejes({ x0: 46, x1: 404, y0: 34, y1: 340, xa: 0, xb: o.psi * 1.001, ya: 0, yb: arriba(vx(c.y[0]) * 1.02, 5), nx: 4, ny: 6, xl: 'Ψ, fracción destilada' });
      var Z = [[0, k.pc, k.cab], [k.pc, k.ph, k.cor], [k.ph, o.psi, k.col]];
      Z.forEach(function (z, j) { h += RC(a.X(z[0]), 34, a.X(z[1]) - a.X(z[0]), 306, { fill: FRANJA[j] }); });
      h += a.svg;
      for (i = 0; i <= n; i += 10) { var z = Math.min(i, n); P.push([a.X(c.psi[z]), a.Y(vx(c.y[z]))]); }
      P.push([a.X(o.psi), a.Y(vx(o.yf))]);
      h += PA(poly(P), { stroke: C.tinta, 'stroke-width': 2.8 });
      if (k.cor.n > 1e-6 && r.s.fc > 4) h += LN(46, a.Y(r.s.fc), 404, a.Y(r.s.fc), { stroke: C.tinta, 'stroke-width': 1.2, 'stroke-dasharray': '5 4' });
      Z.forEach(function (z, j) {
        var xa = a.X(z[0]), xb = a.X(z[1]), w = xb - xa; if (w < 2) return;
        if (j) h += LN(xa, a.Y(z[2].vol), xb, a.Y(z[2].vol), { stroke: COL_CORTE[j], 'stroke-width': 2.4 });
        if (w > 74) h += TX((xa + xb) / 2, 316, NOM_CORTE[j], 'f-v', 'middle', { style: 'fill:' + COL_CORTE[j] }) + (w < 112 ? '' : TX((xa + xb) / 2, 333, 'media ' + gv(z[2].vol), 'f-ts', 'middle'));
      });
      if (k.ph > 0 && k.ph < o.psi) h += punto(a.X(k.ph), a.Y(r.s.fc)) + TX(a.X(k.ph) + (a.X(k.ph) > 288 ? -12 : 12), a.Y(r.s.fc) + (a.X(k.ph) > 288 ? 24 : -14), 'corte: ' + gv(r.s.fc), 'f-v f-halo', a.X(k.ph) > 288 ? 'end' : null);
      return h;
    },
    leer: function (r, x) { var q = M.enPsi(r.o, this.ax.inv(x), r.s.Q); return lectura(this.ax, x, 'Ψ = ' + num(q.psi, 3), [[C.tinta, 'gotea ' + gv(vx(q.y))], [C.sec, un(q.T, 1, '°C') + ' · ' + horas(q.t)]]); }
  });
  var RECIBOS = grafica({
    titulo: 'Los tres recibos', vista: [380, 400],
    alt: 'Tres recibos de vidrio con el volumen de las cabezas, del corazón y de las colas, a la misma escala, con su grado. Abajo, una barra parte el etanol de la carga entre los tres recibos y lo que queda en el calderín.',
    dib: function (r) {
      var k = r.cor, V = [k.cab, k.cor, k.col], m = Math.max(V[0].L, V[1].L, V[2].L, 0.01), h = '', y1 = 196, H = 130, x = 12, W = 352;
      V.forEach(function (q, i) {
        var cx = 66 + 124 * i, w = 78, hh = H * 0.9 * q.L / m;
        h += RC(cx - w / 2, y1 - hh, w, hh, { fill: rgb(colorVol(q.L > 0 ? q.vol : 0)) }) + PA('M' + (cx - w / 2) + ' ' + (y1 - H) + 'V' + y1 + 'H' + (cx + w / 2) + 'V' + (y1 - H), { class: 'f-pared' });
        h += RC(cx - w / 2 - 1, y1 + 2, w + 2, 6, { fill: COL_CORTE[i] });
        h += TX(cx, 28, NOM_CORTE[i], 'f-t', 'middle') + TX(cx, 50, lit(q.L), 'f-vg', 'middle') + TX(cx, y1 + 28, q.L > 0 ? gv(q.vol) : 'vacío', 'f-v', 'middle');
      });
      h += TX(12, 272, 'dónde queda el etanol de la carga, %', 'f-t');
      [[k.cab.et, S3, '#101A24'], [k.cor.et, S1, '#101A24'], [k.col.et, S2, '#101A24'], [k.queda, C.metal, '#101A24']].forEach(function (q) {
        var w = q[0] * W; h += RC(x, 284, w, 40, { fill: q[1] }); if (w > 24) h += TX(x + w / 2, 309, num(100 * q[0], 0), 'f-v', 'middle', { style: 'fill:' + q[2] }); x += w;
      });
      [[S3, 'cabezas', 12], [S1, 'corazón', 100], [S2, 'colas', 190], [C.metal, 'calderín', 262]].forEach(function (q) { h += RC(q[2], 344, 12, 12, { fill: q[0] }) + TX(q[2] + 18, 355, q[1], 'f-ts'); });
      return h;
    }
  });
  // el lote se para antes de que salga la fracción de las cabezas
  function soloCabezas(r) { return r.cor.pc >= r.o.psi - 1e-9; }
  var CORTES_ESC = {
    id: 'cortes', titulo: 'Los cortes', corto: 'Cortes',
    pregunta: '¿Hasta dónde se junta el corazón, y cuánto etanol se va con las cabezas y las colas?',
    controles: ['fc', 'cab', 'Tfin'], mas: ['vol', 'L', 'Q', 'sitio'], datos: ['fc', 'cab', 'Tfin', 'vol'],
    kpis: function (r) {
      var k = r.cor; return [
        { etiqueta: 'Corazón', valor: num(k.cor.L, dL(k.cor.L)), unidad: 'L', nota: k.cor.L > 0 ? 'de ' + gv(k.cor.vol) : 'no hay corazón', alerta: !(k.cor.L > 0) },
        { etiqueta: 'Etanol en el corazón', valor: num(100 * k.cor.et, 1), unidad: '%', nota: 'del etanol de la carga' },
        { etiqueta: 'Etanol en las colas', valor: num(100 * k.col.et, 1), unidad: '%', nota: k.col.L > 0 ? lit(k.col.L) + ' de ' + gv(k.col.vol) : 'el lote se para antes' }];
    },
    veredicto: function (r) {
      var k = r.cor;
      if (soloCabezas(r)) return { alerta: true, html: 'El lote se para antes de que se acaben las cabezas: con <b>' + un(r.o.Tfin, 1, '°C') + '</b> en el calderín no hay corazón ni colas.' };
      if (!(k.cor.L > 0)) return { alerta: true, html: 'Lo que gotea ya va por debajo de <b>' + gv(r.s.fc) + '</b> cuando se acaban las cabezas: con este corte no hay corazón.' };
      if (k.col.n < 1e-6) return { alerta: false, html: 'El lote se para antes de que gotee ' + gv(r.s.fc) + ': todo sigue siendo corazón, con <b>' + gv(k.cor.vol) + '</b>, y no hay colas.' };
      return { alerta: false, html: 'El corazón se cierra a las ' + horas(k.cor.tb) + ', con el calderín a <b>' + un(k.cor.Tb, 1, '°C') + '</b>, y queda en ' + gv(k.cor.vol) + ', por encima del grado del corte.' };
    },
    prediccion: {
      base: { sitio: 'bog', vol: 10, Tfin: 90, cab: 1, fc: 30 }, llevar: { sitio: 'bog', vol: 10, Tfin: 90, cab: 1, fc: 40 },
      pregunta: function (rb) { return 'Con el corazón hasta 30 % vol se junta ' + pct(rb.cor.cor.et) + ' del etanol, a ' + gv(rb.cor.cor.vol) + '. Si se cierra en 40 % vol, ¿cuánto del etanol del corazón pasa a las colas?'; },
      opciones: ['Más de la cuarta parte', 'Entre la décima y la cuarta parte', 'Menos de la décima parte'],
      instruccion: 'Suba el fin del corazón a 40 % vol y mire los recibos.',
      cumple: function (st) { return Math.abs(st.fc - 40) < 0.1 && Math.abs(st.vol - 10) < 0.05 && Math.abs(st.cab - 1) < 0.05 && Math.abs(st.Tfin - 90) < 0.03 && st.sitio === 'bog'; },
      correcta: function (rn, rb) { var q = 1 - rn.cor.cor.et / rb.cor.cor.et; return q > 0.25 ? 0 : q >= 0.1 ? 1 : 2; },
      explica: function (rn, rb) { return 'Pasa ' + pct(1 - rn.cor.cor.et / rb.cor.cor.et) + ': el corazón queda con ' + pct(rn.cor.cor.et) + ' del etanol y gana solo ' + num(rn.cor.cor.vol - rb.cor.cor.vol, 1) + ' puntos de grado, hasta ' + gv(rn.cor.cor.vol) + '. El corte cambia mucho lo que se recoge y poco el grado, porque el recibo promedia.'; }
    },
    figuras: [CORTES_G, RECIBOS],
    calculo: function (r) {
      var o = r.o, k = r.cor, s = r.s, qa = M.enPsi(o, k.pc, s.Q), qb = M.enPsi(o, k.ph, s.Q), hay = k.cor.n > 1e-6 && k.col.n > 1e-6;   // si el corte del corazón ocurre en este lote
      return { intro: 'Los cortes parten el mismo destilado en tres recibos. Cada uno se calcula con el balance del lote entre el instante en que se abre y el instante en que se cierra.', pasos: [
        { titulo: 'Las cabezas', texto: 'Lo primero que sale lleva los compuestos más volátiles y se aparta. El corte se decide aquí por lo que ha salido, como una fracción de los moles de la carga.' + (soloCabezas(r) ? ' Este lote se para antes de llegar a ella.' : ''),
          num: 'n_{\\text{cab}} = ' + kn(soloCabezas(r) ? o.psi : s.cab / 100, 3) + '\\times ' + kn(o.c.n0, 1) + ' = ' + kn(k.cab.n, 1) + '\\ \\mathrm{mol}', res: k.cab.L > 0 ? 'Son ' + lit(k.cab.L) + ' de ' + gv(k.cab.vol) + '.' : 'Con el corte en cero no se apartan cabezas.', libro: L31('sec-dl-cortes', 'Libro, sección 31.4') },
        { titulo: 'El fin del corazón', texto: 'El corazón se cierra cuando el densímetro marca el grado del corte. Ese grado es una composición del vapor, y con ella se encuentran la del calderín y la fracción destilada.',
          num: gvK(s.fc) + ' \\;\\Rightarrow\\; y = ' + kn(M.xDeVol(s.fc), 4) + (hay ? ' \\\\ x_W = ' + kn(qb.x, 5) + ' \\qquad \\Psi = ' + kn(k.ph, 4) + ' \\qquad T = ' + kn(qb.T, 1) + '\\ ^\\circ\\mathrm{C}' : ''),
          res: hay ? '' : 'En este lote el corte no se alcanza: ' + (soloCabezas(r) ? 'se para antes de que se acaben las cabezas.' : k.cor.n < 1e-6 ? 'cuando se acaban las cabezas ya gotea ' + gv(vx(qa.y)) + ', por debajo del corte.' : 'al parar todavía gotea ' + gv(vx(o.yf)) + ', por encima del corte.'), libro: L31('exm-dl-cortes', 'Libro, ejemplo 31.4') },
        k.cor.n < 1e-6 ? { titulo: 'Lo que trae el corazón', texto: 'Su etanol sería lo que pierde el calderín entre los dos cortes. Aquí no sale nada entre ellos, y el recibo del corazón queda vacío.', ec: '\\bar x_{\\text{cor}} = \\frac{(n_Wx_W)_a - (n_Wx_W)_b}{(n_W)_a - (n_W)_b}', libro: L31('eq-dl-promedio', 'Libro, ecuación 31.4') } :
        { titulo: 'Lo que trae el corazón', texto: 'El etanol del corazón es lo que perdió el calderín entre ' + (hay ? 'los dos cortes' : 'el corte de las cabezas y el final del lote') + ', y su composición, ese etanol entre los moles que salieron.',
          ec: '\\bar x_{\\text{cor}} = \\frac{(n_Wx_W)_a - (n_Wx_W)_b}{(n_W)_a - (n_W)_b}',
          num: '\\bar x_{\\text{cor}} = \\frac{' + kn(qa.nW * qa.x, 2) + ' - ' + kn(qb.nW * qb.x, 2) + '}{' + kn(qa.nW, 1) + ' - ' + kn(qb.nW, 1) + '} = ' + kn(k.cor.x, 4), res: 'Son ' + lit(k.cor.L) + ' de ' + gv(k.cor.vol) + ', con ' + pct(k.cor.et, 1) + ' del etanol de la carga.', libro: L31('eq-dl-promedio', 'Libro, ecuación 31.4') },
        { titulo: 'Las colas y el calderín', texto: (k.col.n > 1e-6 ? 'Las colas salen del mismo balance, entre ' + (hay ? 'el corte' : 'el fin de las cabezas') + ' y la temperatura en que se para.' : 'En este lote no hay colas.') + ' El etanol de los tres recibos y el que queda suman el de la carga.',
          num: kn(100 * k.cab.et, 1) + ' + ' + kn(100 * k.cor.et, 1) + ' + ' + kn(100 * k.col.et, 1) + ' + ' + kn(100 * k.queda, 1) + ' = 100\\ \\%', libro: L31('tbl-dl-cortes', 'Libro, tabla 31.6') }],
        libro: [L31('sec-dl-cortes', 'Sección 31.4, Los cortes'), L31('exm-dl-cortes', 'Ejemplo 31.4, cabezas, corazón y colas'), L31('fig-dl-cortes', 'Figura 31.6, los cortes del lote'), L31('sec-dl-doble', 'Sección 31.5, La doble destilación')] };
    }
  };

  /* ================= 5. Los escalones ================= */
  var RD = 'R<sub>D</sub>';
  function rTx(R) { return R > 1000 && isFinite(R) ? 'total' : isFinite(R) ? num(R, R < 9.995 ? 2 : 1) : 'infinito'; }
  var MCCABE = grafica({
    titulo: 'El instante en el diagrama', ancha: true, vista: [420, 400],
    alt: 'Diagrama de McCabe y Thiele del instante: la curva de equilibrio del etanol con el agua, la diagonal, la recta de operación y los escalones entre las dos, que empiezan en la composición del destilado y bajan hasta la del calderín. Una recta gris a trazos es la del reflujo mínimo para el grado que se pide, la que apenas toca la curva de equilibrio.',
    dib: function (r) {
      var i = r.i, tb = i.b.tb, a = this.ax = ejes({ x0: 46, x1: 404, y0: 30, y1: 346, xa: 0, xb: 1, ya: 0, yb: 1, nx: 5, ny: 5, xl: 'etanol en el líquido, x' }), h = TX(12, 16, 'etanol en el vapor, y', 'f-t'), cu = [], k;
      for (k = 0; k <= 200; k++) { var x = tb.xmax * (1 - Math.cos(Math.PI * k / 200)) / 2; cu.push([a.X(x), a.Y(tb.y(x))]); }
      cu[0] = [a.X(0), a.Y(0)];
      h += a.svg + LN(a.X(0), a.Y(0), a.X(1), a.Y(1), { stroke: C.tinta, 'stroke-width': 1, 'stroke-dasharray': '4 3' });
      var xo = i.b.xDo, Rm = i.Rm.R; if (isFinite(Rm)) h += LN(a.X(xo), a.Y(xo), a.X(0), a.Y(xo / (Rm + 1)), { stroke: S5, 'stroke-width': 1.8, 'stroke-dasharray': '7 4' });
      h += PA(poly(cu), { stroke: S5, 'stroke-width': 2.8 });
      h += LN(a.X(i.xD), a.Y(i.xD), a.X(0), a.Y(i.xD / (i.R + 1)), { stroke: S3, 'stroke-width': 2 });
      h += PA(poly(i.esc.pts.map(function (q) { return [a.X(q[0]), a.Y(q[1])]; })), { stroke: S1, 'stroke-width': 2.4 });
      var P = i.esc.x; P.forEach(function (x, n) { h += aro(a.X(x), a.Y(tb.y(x)), S1, 3.6); });
      h += LN(a.X(i.xw), a.Y(0), a.X(i.xw), a.Y(tb.y(i.xw)), { stroke: S1, 'stroke-width': 1.4, 'stroke-dasharray': '3 3' });
      h += punto(a.X(i.xD), a.Y(i.xD)) + punto(a.X(i.xw), a.Y(tb.y(i.xw)));
      var xe = a.X(i.xD) > 322 ? 414 : 0, ye = a.Y(i.xD) + (xe ? 28 : 16);
      h += TX(xe || a.X(i.xD) + 12, ye, (i.posible ? 'destilado' : 'se pide'), 'f-ts f-halo', xe ? 'end' : null) + TX(xe || a.X(i.xD) + 12, ye + 18, gv(vx(i.xD)), 'f-v f-halo', xe ? 'end' : null);
      h += TX(240, 298, 'calderín: ' + gv(vx(i.xw)), 'f-v') + TX(240, 318, (i.posible ? 'operación, ' + sb('R', 'D') + ' = ' + rTx(i.R) : 'reflujo total'), 'f-ts', null, { style: 'fill:' + S3 }) + TX(240, 336, 'mínimo para ' + gv(r.s.xDo, 0) + ': ' + rTx(Rm), 'f-ts');
      return h;
    }
  });
  function rotColumna(i) {
    if (!i.posible) return [{ x: 114, y: 138, lado: 'd', lineas: ['cabeza', gv(vx(i.xDtot))] }];
    return [{ x: 114, y: 138, lado: 'd', lineas: ['cabeza', un(i.Ttop, 1, '°C'), gv(vx(i.xD))] }];
  }
  var COLUMNA = {
    titulo: 'La columna', tipo: 'iso', svg: 'fig/alambique/columna.svg', peso: 0.86,
    alt: 'El mismo calderín con una columna de cobre encima, abierta por delante para ver los platos. Cada plato lleva el color de su líquido, del ámbar de arriba, casi etanol, al azul de abajo, casi agua. En la cabeza de vidrio, un embudo reparte el condensado: casi siempre lo devuelve a la columna y a ratos lo echa a la copa del destilado, según la razón de reflujo.',
    vista: function () { return [COL_VISTA[2], COL_VISTA[3]]; }, origen: function () { return [COL_VISTA[0], COL_VISTA[1]]; },
    pausa: true,
    montar: function (slot, X) { this.f = new FStill(slot, ST_COL_DATA); X.leyenda('<span class="dl-pila"><span>etanol</span><i style="background:linear-gradient(to top,' + RAMPA.map(function (q) { return rgb(q[1]) + ' ' + q[0] + '%'; }).join(',') + ')"></i><span>agua</span></span>', 'abajo'); },
    poner: function (r, modo, X) {
      var i = r.i, d = colorVol(vx(i.xD));
      this.f.colors({ w: colorVol(vx(i.xw)), d: d, jars: [null, d, null] });
      this.o = { wr: 1 - i.psi, T: i.T, Pst: 3, run: true, xd: entre(vx(i.xD) / 95, 0, 1), jars: [{ fill: 0, on: false }, { fill: 0.1 + 0.7 * i.psi / 0.06 > 0.82 ? 0.82 : 0.1 + 0.7 * i.psi / 0.06, on: true }, { fill: 0, on: false }] };
      this.c = { n: r.s.N - 1, xs: i.esc.x.slice(0, r.s.N - 1).map(function (x) { return colorVol(vx(x)); }), R: i.R, Ttop: i.Ttop, run: true };
      this.mover(0, modo !== 'cambio' || reducido());
      X.rotulos(rotColumna(i));
    },
    mover: function (dt, snap) { this.o.dt = this.c.dt = dt; this.o.snap = this.c.snap = snap; this.f.update(this.o); this.f.updateCol(this.c); },
    cuadro: function (dt, r, X) { if (!this.f || !this.o) return; var q = X.pausada() || reducido(); this.mover(q ? 0 : dt, q); },
    desmontar: function () { this.f = this.o = null; }
  };
  function pasoGrado(xD, v) { return { titulo: 'El grado que se pide', texto: 'El grado en % vol pasa a fracción molar con la densidad de la mezcla a 20 °C.', num: gvK(v) + ' \\;\\Rightarrow\\; x_D = ' + kn(xD, 4), libro: L31('eq-dl-grado', 'Libro, ecuación 31.1') }; }
  function gvK(v) { return kn(v, 1) + '\\ \\%\\,\\text{vol}'; }
  var ESCALONES = {
    id: 'escalones', titulo: 'Los escalones', corto: 'Escalones',
    pregunta: '¿Qué grado da la columna cuando el calderín se empobrece, y qué reflujo haría falta para sostenerlo?',
    controles: ['xw', 'R', 'N'], mas: ['pol', 'xDo', 'cvol'], datos: ['xw', 'N', 'R', 'pol', 'xDo'],
    info: function (r) { return r.s.pol === 'comp' ? 'A composición constante, de ' + gv(r.s.xDo) + ', el reflujo es el que piden los escalones. El manejo se cambia en «Más ajustes».' : 'La carga empieza en x<sub>W</sub> = ' + num(r.b.c.x0, 4) + '. En «Más ajustes» se puede pasar a composición constante, con el reflujo que sube.'; },
    kpis: function (r) {
      var i = r.i; return [
        r.s.pol === 'comp' ? { etiqueta: 'Reflujo que hace falta', valor: i.posible ? rTx(i.R) : 'no hay', unidad: '', nota: 'para que gotee ' + gv(r.s.xDo), alerta: !i.posible } : { etiqueta: 'Gotea', valor: num(vx(i.xD), 1), unidad: '% vol', nota: 'x<sub>D</sub> = ' + num(i.xD, 4) },
        { etiqueta: 'Reflujo mínimo', valor: rTx(i.Rm.R), unidad: '', nota: 'para ' + gv(r.s.xDo) + ' con infinitas etapas' },
        { etiqueta: 'Con reflujo total', valor: num(vx(i.xDtot), 1), unidad: '% vol', nota: 'lo más que dan ' + r.s.N + ' etapas' }];
    },
    veredicto: function (r) {
      var i = r.i, s = r.s;
      if (s.pol === 'comp') {
        if (!i.posible) return { alerta: true, html: 'Con ' + s.N + ' etapas ningún reflujo da ' + gv(s.xDo) + ' desde este calderín: a reflujo total llega a <b>' + gv(vx(i.xDtot)) + '</b>.' };
        return { alerta: false, html: 'Para sostener ' + gv(s.xDo) + ' con el calderín en ' + gv(vx(i.xw)) + ' hace falta ' + RD + ' = <b>' + rTx(i.R) + '</b>, ' + num(i.R / i.Rm.R, 2) + ' veces el mínimo.' };
      }
      if (Math.abs(vx(i.xD) - s.xDo) < 0.05) return { alerta: false, html: 'La columna da <b>' + gv(vx(i.xD)) + '</b>, justo lo que se pide. De aquí en adelante, si el reflujo no sube, gotea por debajo.' };
      return i.xD > i.b.xDo ? { alerta: false, html: 'La columna da <b>' + gv(vx(i.xD)) + '</b>, por encima de los ' + gv(s.xDo) + ' que se piden, con el calderín ya en ' + gv(vx(i.xw)) + '.' } :
        { alerta: false, html: 'La columna da <b>' + gv(vx(i.xD)) + '</b>: ya gotea por debajo de los ' + gv(s.xDo) + ' que se piden' + (s.R < i.Rm.R ? ', y con ' + RD + ' = ' + num(s.R, 1) + ' no llegaría ni con infinitas etapas.' : '.') };
    },
    prediccion: {
      base: { cvol: 10, N: 5, pol: 'cte', R: 4, xw: 0.016 }, llevar: { cvol: 10, N: 5, pol: 'cte', R: 4, xw: 0.005 },
      pregunta: function (rb) { return 'Con el calderín en 5 % vol gotea ' + gv(vx(rb.i.xD)) + ', con cinco etapas y reflujo 4. Cuando el calderín baja a 1,6 % vol, ¿qué gotea?'; },
      opciones: ['Casi lo mismo, más de 89 % vol', 'Entre 70 y 89 % vol', 'Menos de 70 % vol'],
      instruccion: 'Lleve x<sub>W</sub> a 0,0050 sin mover el reflujo ni las etapas.',
      cumple: function (st) { return Math.abs(st.xw - 0.005) < 0.0002 && Math.abs(st.R - 4) < 0.05 && st.N === 5 && st.pol === 'cte' && Math.abs(st.cvol - 10) < 0.05; },
      correcta: function (rn) { var v = vx(rn.i.xD); return v > 89 ? 0 : v >= 70 ? 1 : 2; },
      explica: function (rn, rb) { return 'Gotea ' + gv(vx(rn.i.xD)) + '. La recta de operación conserva su pendiente, así que para llegar con cinco escalones a un calderín más pobre tiene que bajar entera, y el destilado baja con ella. Para sostener ' + gv(rn.s.xDo) + ' haría falta, como mínimo, un reflujo de ' + rTx(rn.i.Rm.R) + '; con el calderín de antes, ' + rTx(rb.i.Rm.R) + '.'; }
    },
    figuras: [MCCABE, COLUMNA],
    calculo: function (r) {
      var i = r.i, s = r.s, X = i.esc.x, tb = i.b.tb, f = 1 / (i.R + 1), P = [];
      P.push({ titulo: 'La recta de operación', texto: 'El balance de un tramo de la columna, desde un plato hasta la cabeza, une el líquido que baja de cada plato con el vapor que le llega. Con el mismo caudal molar en todos los platos es una recta que empieza en x<sub>D</sub>.',
        ec: 'y_{n+1} = \\frac{R_D}{R_D+1}\\,x_n + \\frac{x_D}{R_D+1}', num: i.posible ? 'y_{n+1} = ' + kn(i.R * f, 4) + '\\,x_n + ' + kn(i.xD * f, 4) : 'R_D \\to \\infty \\;\\Rightarrow\\; y_{n+1} = x_n', res: i.posible ? '' : 'Con ' + s.N + ' etapas ningún reflujo da ' + gv(s.xDo) + ' desde este calderín, y los números van a reflujo total.', libro: L31('eq-dl-recta', 'Libro, ecuación 31.8') });
      var filas = X.map(function (x, n) { var y = n ? (i.R * X[n - 1] + i.xD) * f : i.xD; return 'y_{' + (n + 1) + '} = ' + kn(y, 4) + ' \\;\\Rightarrow\\; x_{' + (n + 1) + '} = ' + kn(x, 4); });
      P.push({ titulo: 'Los escalones', texto: 'Desde y<sub>1</sub> = x<sub>D</sub> se baja a la curva de equilibrio para tener el líquido del plato, y de ahí a la recta para tener el vapor del siguiente. El último escalón es el calderín.' + (s.pol === 'cte' ? ' A reflujo constante se tantea x<sub>D</sub> hasta que el último caiga en x<sub>W</sub>.' : ' A composición constante se tantea R<sub>D</sub> hasta que el último caiga en x<sub>W</sub>.'),
        num: filas.join(' \\\\ '), res: !i.posible ? 'Ni a reflujo total alcanza: el escalón ' + s.N + ' cae en x = ' + num(X[X.length - 1], 4) + ', todavía por encima de x<sub>W</sub> = ' + num(i.xw, 4) + '.' : 'El escalón ' + s.N + ' cae en x<sub>W</sub> = ' + num(i.xw, 4) + ' con x<sub>D</sub> = ' + num(i.xD, 4) + ' y ' + RD + ' = ' + rTx(i.R) + '.', libro: L31('tbl-dl-escalones', 'Libro, tabla 31.7') });
      P.push({ titulo: 'El reflujo mínimo', texto: 'Al bajar el reflujo la recta se acerca a la curva de equilibrio. El mínimo es el de la recta que apenas la toca. En esta mezcla el toque puede quedar en el calderín o más arriba, por la forma de la curva, y por eso se busca el máximo sobre toda x.',
        ec: '\\frac{R_{D,\\text{mín}}}{R_{D,\\text{mín}}+1} = \\max_x\\,\\frac{x_D - y(x)}{x_D - x}',
        num: '\\frac{' + kn(i.b.xDo, 4) + ' - ' + kn(tb.y(i.Rm.x), 4) + '}{' + kn(i.b.xDo, 4) + ' - ' + kn(i.Rm.x, 4) + '} = ' + kn(i.Rm.R / (i.Rm.R + 1), 4) + ' \\;\\Rightarrow\\; R_{D,\\text{mín}} = ' + kn(i.Rm.R, 2),
        res: Math.abs(i.Rm.x - i.xw) < 1e-4 ? 'La recta toca la curva en la composición del calderín.' : 'La recta toca la curva en x = ' + num(i.Rm.x, 3) + ', por encima del calderín.', libro: L31('eq-dl-rmin', 'Libro, ecuación 31.9') });
      if (i.posible) P.push({ titulo: 'Lo que lleva el lote', texto: 'Hasta este instante se ha destilado una parte de la carga, que sale del balance del lote con x<sub>D</sub> en lugar de y.', num: '\\Psi = ' + kn(i.psi, 4) + ' \\qquad \\bar x_D = ' + kn(i.xb, 4), res: i.psi > 0 ? 'Se ha juntado ' + pct(i.rec) + ' del etanol de la carga, a ' + gv(vx(i.xb)) + '.' : 'El lote apenas empieza.', libro: L31('eq-dl-reflujo', 'Libro, ecuación 31.10') });
      return { intro: 'En un instante la columna se comporta como una columna continua alimentada en su propio calderín, y sus etapas se cuentan con escalones. Lo que cambia de un instante a otro es el calderín.', pasos: P,
        libro: [L31('sec-dl-rectificacion', 'Sección 31.6, La rectificación por lotes'), L31('fig-dl-mccabe-lotes', 'Figura 31.8, los escalones al comienzo y al final'), L31('fig-dl-alambique-columna', 'Figura 31.7, el alambique con columna')] };
    }
  };

  /* ================= 6. Las dos políticas ================= */
  var serieCte = M.serieCte, serieComp = M.serieComp;
  function enT(S, t, k) { var i = 1; while (i < S.length - 1 && S[i].t < t) i++; var a = S[i - 1], b = S[i], f = b.t > a.t ? entre((t - a.t) / (b.t - a.t), 0, 1) : 1; return a[k] + (b[k] - a[k]) * f; }
  var POLITICAS_G = grafica({
    titulo: 'Los lotes en el tiempo', ancha: true, vista: [420, 400],
    alt: 'Dos gráficas contra el tiempo desde que hierve. Arriba, la razón de reflujo: constante en un lote y creciente en el otro. Abajo, el grado de lo que gotea: el del reflujo constante empieza por encima del que se pide y cae al final; el de composición constante se queda en el grado pedido. Una línea a trazos es el lote de reflujo constante que junta el mismo destilado que el de composición constante.',
    dib: function (r) {
      var p = r.pol, b = p.b, S = [], h = '', m;
      if (p.cte.cumple) S.push([S3, serieCte(p.cte, b), null]);
      if (p.eq && p.eq.cumple) S.push([S2, serieCte(p.eq, b), '6 4']);
      if (p.comp.cumple) S.push([S1, serieComp(p.comp, b), null]);
      m = M.marcos.politicas(S.map(function (q) { return q[1]; }), r.s.xDo);
      this.S = S; if (!S.length) return TX(210, 190, 'con ' + r.s.N + ' etapas y estos reflujos', 'f-t', 'middle') + TX(210, 210, 'no se llega a ' + gv(r.s.xDo), 'f-t', 'middle');
      var a = this.ax = ejes({ x0: 46, x1: 404, y0: 62, y1: 186, xa: 0, xb: m.t[1], ya: 0, yb: m.R[1], ny: 4, sinX: true }), c = this.bx = ejes({ x0: 46, x1: 404, y0: 230, y1: 346, xa: 0, xb: m.t[1], ya: m.v[0], yb: m.v[1], ny: 4, xl: 'tiempo desde que hierve, h' });
      h += TX(12, 18, 'razón de reflujo, ' + sb('R', 'D'), 'f-t') + leyenda(46, 44, [[S3, 'reflujo constante', null, 142], [S1, 'composición constante', null]]) + TX(12, 216, 'grado de lo que gotea, % vol', 'f-t') + a.svg + c.svg;
      h += LN(46, c.Y(r.s.xDo), 404, c.Y(r.s.xDo), { stroke: C.tinta, 'stroke-width': 1, 'stroke-dasharray': '3 3' });
      S.forEach(function (q) {
        var Z = q[1], u = Z[Z.length - 1], at = { stroke: q[0], 'stroke-width': 2.6, 'stroke-dasharray': q[2] };
        h += PA(poly(Z.map(function (z) { return [a.X(z.t), a.Y(z.R)]; })), at) + PA(poly(Z.map(function (z) { return [c.X(z.t), c.Y(z.v)]; })), at);
        h += q[2] ? aro(a.X(u.t), a.Y(u.R), q[0], 4.5) + aro(c.X(u.t), c.Y(u.v), q[0], 4.5) : punto(a.X(u.t), a.Y(u.R)) + punto(c.X(u.t), c.Y(u.v));
      });
      var z = instante(); if (z && z.ok && z.xD != null) h += LN(a.X(z.t), 62, a.X(z.t), 186, AHORA) + LN(c.X(z.t), 230, c.X(z.t), 346, AHORA) + punto(a.X(z.t), a.Y(z.R), 5) + punto(c.X(z.t), c.Y(vx(z.xD)), 5);
      return h;
    },
    leer: function (r, x) {
      var t = this.ax.inv(x), F = [], NM = {}; NM[S3] = 'constante'; NM[S2] = 'equivalente'; NM[S1] = 'composición';
      this.S.forEach(function (q) { var u = q[1][q[1].length - 1]; if (t <= u.t + 1e-9) F.push([q[0], RD.replace(/<\/?sub>/g, '') + ' ' + num(enT(q[1], t, 'R'), 1) + ' · ' + gv(enT(q[1], t, 'v')) + ' · ' + pct(enT(q[1], t, 'rec'))]); });
      return F.length ? lectura(this.ax, x, horas(t), F) : '';
    }
  });
  var COMPARA = {
    titulo: 'Comparación de los lotes', tipo: 'html', altoCel: 360,
    alt: 'Tabla que compara el lote a reflujo constante escogido, el de composición constante y el de reflujo constante que junta el mismo destilado: reflujo, destilado, etanol recogido, tiempo y calor.',
    montar: function (d) { d.classList.add('dl-html'); this.d = d; },
    poner: function (r) {
      var p = r.pol, s = r.s, q = [p.cte, p.comp, p.eq], na = '<span style="font-weight:400">no llega</span>';
      var f = function (g) { return q.map(function (z) { return '<td>' + (z && z.cumple ? g(z) : na) + '</td>'; }).join(''); };
      this.d.innerHTML = '<table class="dl-tabla"><thead><tr><th></th><th><i style="background:' + S3 + '"></i>Reflujo constante</th><th><i style="background:' + S1 + '"></i>Composición constante</th><th><i style="background:' + S2 + '"></i>Constante, mismo destilado</th></tr></thead><tbody>' +
        '<tr><th>Reflujo, ' + RD + '</th>' + q.map(function (z, k) { return '<td>' + (!z || !z.cumple ? (k === 0 ? num(s.R, 1) : na) : k === 1 ? rTx(z.R0) + ' a ' + num(z.Rf, 0) : rTx(z.R)) + '</td>'; }).join('') + '</tr>' +
        '<tr><th>Destilado, L</th>' + f(function (z) { return num(z.L, 2); }) + '</tr>' +
        '<tr><th>Etanol, %</th>' + f(function (z) { return num(100 * z.rec, 1); }) + '</tr>' +
        '<tr><th>Tiempo, h</th>' + f(function (z) { return num(z.t, dH(z.t)); }) + '</tr>' +
        '<tr><th>Calor, MJ</th>' + f(function (z) { return num(z.Q / 1000, 2); }) + '</tr>' +
        '<tr><th>Queda, % vol</th>' + f(function (z) { return num(vx(z.xWf), 2); }) + '</tr></tbody></table>' +
        '<p class="dl-nota">' + (p.cte.cumple && p.comp.cumple ? 'Los tres entregan' : p.cte.cumple || p.comp.cumple ? 'Los que llegan entregan' : 'Ninguno llega a entregar') + ' destilado de ' + gv(s.xDo) + ' en promedio, con ' + s.N + ' etapas. El tiempo y el calor corren desde que la carga hierve; antes hay ' + un(p.b.tpre * 60, 0, 'min') + ' de precalentamiento.</p>';
    }
  };
  var POLITICAS = {
    id: 'politicas', titulo: 'Las dos políticas', corto: 'Políticas',
    pregunta: '¿Conviene dejar quieto el reflujo o subirlo para que el grado no cambie?',
    controles: ['R', 'Rmax', 'xDo', 'N'], mas: ['cvol', 'cL', 'cQ'], datos: ['R', 'Rmax', 'xDo', 'N', 'cvol', 'cQ'],
    kpis: function (r) {
      var p = r.pol, s = r.s; return [
        { etiqueta: 'Reflujo ' + num(s.R, 1), valor: p.cte.cumple ? num(100 * p.cte.rec, 1) : '0', unidad: '%', nota: p.cte.cumple ? 'del etanol, en ' + horas(p.cte.t) : 'empieza en ' + gv(vx(p.cte.xD0)) + ', bajo lo pedido', alerta: !p.cte.cumple },
        { etiqueta: 'Composición constante', valor: p.comp.cumple ? num(100 * p.comp.rec, 1) : '0', unidad: '%', nota: p.comp.cumple ? 'del etanol, en ' + horas(p.comp.t) : isFinite(p.comp.R0) ? 'pide más de ' + num(s.Rmax, 0) + ' desde el comienzo' : 'ningún reflujo da ese grado', alerta: !p.comp.cumple },
        { etiqueta: 'Reflujo del mismo destilado', valor: p.eq ? rTx(p.eq.R) : 'no hay', unidad: '', nota: p.eq ? horas(p.eq.t) + ', ' + masMenos(p.eq.t / p.comp.t - 1) + ' de tiempo' : '' }];
    },
    veredicto: function (r) {
      var p = r.pol;
      if (!p.comp.cumple && !isFinite(p.comp.R0)) return { alerta: true, html: 'Con ' + r.s.N + ' etapas ningún reflujo da ' + gv(r.s.xDo) + ' desde esta carga: a reflujo total llega a <b>' + gv(vx(M.xDde(p.b.tb, p.b.c.x0, 1e6, r.s.N))) + '</b>.' };
      if (!p.comp.cumple) return { alerta: true, html: 'Con ' + r.s.N + ' etapas y un tope de ' + num(r.s.Rmax, 0) + ' en el reflujo no se puede empezar en <b>' + gv(r.s.xDo) + '</b>.' };
      if (!p.eq) return { alerta: false, html: 'A composición constante se recoge <b>' + pct(p.comp.rec) + '</b> del etanol en ' + horas(p.comp.t) + '.' };
      return { alerta: false, html: 'Para el mismo destilado, el reflujo constante tarda <b>' + masMenos(p.eq.t / p.comp.t - 1) + '</b> y gasta ' + masMenos(p.eq.Q / p.comp.Q - 1) + ' de calor que la composición constante.' };
    },
    prediccion: {
      base: { cvol: 10, N: 5, xDo: 90, Rmax: 20 }, llevar: { cvol: 10, N: 5, xDo: 90, Rmax: 40 },
      pregunta: function (rb) { return 'El lote a composición constante se para cuando el reflujo llega a 20 y ha recogido ' + pct(rb.pol.comp.rec, 1) + ' del etanol. Si se deja subir hasta 40, ¿cuánto más recoge?'; },
      opciones: ['Casi nada, menos de un punto', 'Entre uno y seis puntos', 'Más de seis puntos'],
      instruccion: 'Lleve a 40 el reflujo en que se para y compare lo recogido.',
      cumple: function (st) { return st.Rmax === 40 && st.N === 5 && Math.abs(st.xDo - 90) < 0.1 && Math.abs(st.cvol - 10) < 0.05; },
      correcta: function (rn, rb) { var d = 100 * (rn.pol.comp.rec - rb.pol.comp.rec); return d < 1 ? 0 : d <= 6 ? 1 : 2; },
      explica: function (rn, rb) { var a = rb.pol.comp, b = rn.pol.comp; return 'Recoge ' + num(100 * (b.rec - a.rec), 1) + ' puntos más, y el lote se alarga ' + pct(b.t / a.t - 1) + '. Con el reflujo en 40, de cada 41 moles que suben uno solo sale como destilado, así que el final del lote rinde muy poco por hora.'; }
    },
    figuras: [POLITICAS_G, COMPARA],
    calculo: function (r) {
      var p = r.pol, b = p.b, n0 = b.c.n0, c = p.comp, k = p.cte, e = p.eq, P = [pasoGrado(b.xDo, r.s.xDo)];
      P.push({ titulo: 'El vapor que sube', texto: 'El calderín recibe un calor constante, y el explorador, como el capítulo, supone constante también el vapor que da. Se calcula con el primer vapor.', ec: '\\dot n_V = \\frac{\\dot Q}{\\Delta H_v}', num: '\\dot n_V = \\frac{' + kn(r.s.cQ, 3) + '\\times 3600}{' + kn(b.lam0, 2) + '} = ' + kn(b.V, 1) + '\\ \\mathrm{mol/h}', libro: L31('exm-dl-tiempo', 'Libro, ejemplo 31.3') });
      if (k.cumple) P.push({ titulo: 'El lote a reflujo constante', texto: 'La ecuación de Rayleigh vale con el destilado de los escalones en lugar del vapor. El lote se para cuando todo lo juntado baja al grado que se pide, y cada mol de destilado pide R<sub>D</sub> + 1 moles de vapor.',
        ec: '\\ln\\frac{n_0}{n_W} = \\int_{x_W}^{x_0}\\frac{dx_W}{x_D(x_W)-x_W} \\qquad t = \\frac{(R_D+1)(n_0-n_W)}{\\dot n_V}',
        num: 'x_W = ' + kn(k.xWf, 5) + ' \\qquad n_0 - n_W = ' + kn(k.nD, 2) + '\\ \\mathrm{mol} \\\\ t = \\frac{(' + kn(k.R, 1) + ' + 1)\\times ' + kn(k.nD, 2) + '}{' + kn(b.V, 1) + '} = ' + kn(k.t, 3) + '\\ \\mathrm{h}', res: 'La última gota sale con ' + gv(vx(k.xDf)) + '; la primera salió con ' + gv(vx(k.xD0)) + '.', libro: L31('eq-dl-block', 'Libro, ecuación 31.11') });
      else P.push({ titulo: 'El lote a reflujo constante', texto: 'Con este reflujo la primera gota sale con ' + gv(vx(k.xD0)) + ', menos de lo que se pide. El promedio de lo juntado nunca llega, y el lote no se puede hacer así.', libro: L31('eq-dl-block', 'Libro, ecuación 31.11') });
      if (c.cumple) {
        P.push({ titulo: 'El lote a composición constante', texto: 'Si el destilado no cambia, el balance da el destilado directo, y el tiempo es la integral del reflujo que piden los escalones en cada x<sub>W</sub>.',
          ec: 'n_D = n_0\\,\\frac{x_0-x_W}{x_D-x_W} \\qquad t = \\frac{n_0(x_D-x_0)}{\\dot n_V}\\int_{x_W}^{x_0}\\frac{R_D+1}{(x_D-x_W)^2}\\,dx_W',
          num: 'n_D = ' + kn(n0, 1) + '\\times\\frac{' + kn(b.c.x0, 5) + ' - ' + kn(c.xWf, 5) + '}{' + kn(b.xDo, 4) + ' - ' + kn(c.xWf, 5) + '} = ' + kn(c.nD, 2) + '\\ \\mathrm{mol} \\\\ t = ' + kn(c.t, 3) + '\\ \\mathrm{h}', res: 'El reflujo empieza en ' + rTx(c.R0) + ' y termina en ' + num(c.Rf, 0) + '. El calderín del final es el que las ' + r.s.N + ' etapas piden con ese reflujo.', libro: L31('eq-dl-bogart', 'Libro, ecuación 31.12') });
        P.push({ titulo: 'El calor del reflujo', texto: 'Cada mol de reflujo se vaporizó en el calderín y se condensó arriba sin salir como producto.', ec: 'Q_R = \\Delta H_v\\int R_D\\,dn_D',
          num: 'Q_R = ' + kn(c.QR / 1000, 2) + '\\ \\mathrm{MJ}\\ \\text{de}\\ ' + kn(c.Q / 1000, 2) + '\\ \\mathrm{MJ}' + (e ? ' \\\\ \\text{con } R_D = ' + kn(e.R, 2) + ':\\ Q_R = ' + kn(e.QR / 1000, 2) + '\\ \\mathrm{MJ}\\ \\text{de}\\ ' + kn(e.Q / 1000, 2) + '\\ \\mathrm{MJ}' : ''), res: 'Vaporizar el producto pide solo ' + mj(c.QP) + '.', libro: L31('eq-dl-calor-reflujo', 'Libro, ecuación 31.13') });
      }
      if (e) P.push({ titulo: 'El reflujo constante del mismo destilado', texto: 'Se tantea el reflujo constante que junta los mismos moles al mismo grado. Con él se comparan las dos maneras sin ventaja para ninguna.', num: 'R_D = ' + kn(e.R, 2) + ' \\qquad t = \\frac{(' + kn(e.R, 2) + ' + 1)\\times ' + kn(e.nD, 2) + '}{' + kn(b.V, 1) + '} = ' + kn(e.t, 3) + '\\ \\mathrm{h}', res: 'Es ' + masMenos(e.t / c.t - 1) + ' de tiempo que a composición constante.', libro: L31('exm-dl-composicion', 'Libro, ejemplo 31.6') });
      return { intro: 'Una columna por lotes se puede manejar a reflujo constante, y el grado baja, o a composición constante, y el reflujo sube. El cálculo sigue los dos lotes hasta el mismo grado promedio.', pasos: P,
        libro: [L31('sec-dl-rectificacion', 'Sección 31.6, La rectificación por lotes'), L31('tbl-dl-reflujo', 'Tabla 31.9, el lote con varios reflujos'), L31('tbl-dl-composicion', 'Tabla 31.10, el lote a composición constante'), L31('fig-dl-modos', 'Figura 31.9, los dos lotes en el tiempo')] };
    }
  };

  /* ================= 7. El costo del reflujo ================= */
  var N_FAM = [4, 5, 6, 8], R_MARCA = [2, 3, 4, 6, 10, 16];
  function fam(N) { var L = N_FAM.slice(); if (L.indexOf(N) < 0) { L.push(N); L.sort(function (a, b) { return a - b; }); } return L; }
  var mjL = M.mjPorL;   // MJ por litro de etanol, como en la escena del calor
  // del barrido, el valor en un R cualquiera
  function enR(B, R, k) { for (var i = 1; i < B.length; i++) if (B[i].R >= R && B[i - 1].cumple) return B[i - 1][k] + (B[i][k] - B[i - 1][k]) * Math.log(R / B[i - 1].R) / Math.log(B[i].R / B[i - 1].R); return NaN; }
  var RINDE = grafica({
    titulo: 'Etanol recogido y tiempo', ancha: true, vista: [420, 400],
    alt: 'El etanol recogido al grado pedido contra la duración del lote, con una curva por número de etapas. Sobre cada curva el reflujo crece hacia la derecha: al comienzo cada unidad de reflujo recoge mucho y después la curva se acuesta. Con más etapas la curva sube, pero dos curvas de muchas etapas casi se confunden.',
    dib: function (r) {
      var s = r.s, L = fam(s.N), h = '', act = r.pol.cte, tm = M.marcos.rinde(M.barridoR(s, s.N), act).t[1];
      var a = this.ax = ejes({ x0: 46, x1: 378, y0: 36, y1: 346, xa: 0, xb: tm, ya: 0, yb: 100, ny: 5, xl: 'tiempo desde que hierve, h' }), g = '', et = [];
      h += TX(12, 20, 'etanol recogido a ' + gv(s.xDo) + ', %', 'f-t') + a.svg;
      L.forEach(function (n) {
        var B = M.barridoR(s, n).filter(function (q) { return q.cumple; }), sel = n === s.N; if (!B.length) return;
        if (sel && act.cumple) B = B.concat([act]).sort(function (p, q) { return p.R - q.R; });   // la curva pasa por el lote escogido
        g += PA(suave(B.map(function (q) { return [a.X(q.t), a.Y(100 * q.rec)]; })), { stroke: sel ? S1 : C.guia, 'stroke-width': sel ? 3 : 1.6 });
        var y = 0, i; for (i = 1; i < B.length; i++) if (B[i].t >= tm) { y = 100 * (B[i - 1].rec + (B[i].rec - B[i - 1].rec) * (tm - B[i - 1].t) / (B[i].t - B[i - 1].t)); break; }
        if (!y) y = 100 * B[B.length - 1].rec;
        et.push({ n: n, y: a.Y(y) + 5, sel: sel });
      });
      h += recorte(a, g);
      et.sort(function (p, q) { return Math.abs(p.y - q.y) < 1 ? q.n - p.n : p.y - q.y; }); for (var j = 0; j < et.length; j++) et[j].y = j ? Math.max(et[j].y, et[j - 1].y + 16) : Math.max(et[j].y - 5, 37);
      if (et.length) h += TX(383, 20, 'N', 'f-ts');
      et.forEach(function (q) { h += TX(383, q.y, String(q.n), q.sel ? 'f-v' : 'f-ts', null, q.sel ? { style: 'fill:' + S1 } : null); });
      var B = M.barridoR(s, s.N);
      R_MARCA.forEach(function (R) { var t = enR(B, R, 't'), e = enR(B, R, 'rec'); if (isNaN(t) || t > tm * 0.97 || t < tm * 0.05 || Math.abs(R / s.R - 1) < 0.12 || (act.cumple && a.Y(100 * e) < 50 && Math.abs(a.X(t) - a.X(act.t) + (act.t > 0.78 * tm ? 25 : -38)) < 44)) return; var y = a.Y(100 * e); h += aro(a.X(t), y, S1, 3.6) + (y < 50 ? TX(a.X(t), y + 20, num(R, 0), 'f-ts f-halo', 'middle') : TX(a.X(t) - 5, y - 8, num(R, 0), 'f-ts f-halo', 'end')); });
      if (act.cumple) h += punto(a.X(act.t), a.Y(100 * act.rec)) + (act.t > 0.78 * tm ? TX(a.X(act.t) + 6, a.Y(100 * act.rec) + 26, sb('R', 'D') + ' = ' + num(s.R, 1), 'f-v f-halo', 'end') : TX(a.X(act.t) + 8, a.Y(100 * act.rec) + 24, sb('R', 'D') + ' = ' + num(s.R, 1), 'f-v f-halo'));
      h += TX(370, 334, 'los números sobre la curva son ' + sb('R', 'D'), 'f-ts f-halo', 'end');
      return h;
    }
  });
  var CUESTA = grafica({
    titulo: 'El calor por litro de etanol', vista: [380, 400],
    alt: 'El calor que cuesta cada litro de etanol recogido, con el precalentamiento incluido, contra la razón de reflujo: baja al comienzo, porque el precalentamiento se reparte entre más etanol, pasa por un mínimo y vuelve a subir con el reflujo.',
    dib: function (r) {
      var s = r.s, b = r.b, B = M.barridoR(s, s.N).filter(function (q) { return q.cumple; }), h = TX(12, 20, 'calor, MJ por litro de etanol', 'f-t');
      if (B.length < 3) return h + TX(190, 190, 'con ' + s.N + ' etapas ningún reflujo', 'f-ts', 'middle') + TX(190, 208, 'llega a ' + gv(s.xDo), 'f-ts', 'middle');
      var Ru = M.Rde(b.tb, b.c.x0, b.xDo, s.N); if (isFinite(Ru)) { [1.004, 1.012, 1.03, 1.06, 1.1, 1.16, 1.24, 1.34, 1.46, 1.6, 1.76, 1.94].forEach(function (f) { var q = M.loteR(b, Ru * f, s.N, 120); if (q.cumple) B.push(q); }); }
      var c = r.pol.cte; if (c.cumple) B.push(c); B.sort(function (p, q) { return p.R - q.R; });
      var P = B.map(function (q) { return [q.R, mjL(q, b)]; }), m = P.reduce(function (z, q) { return q[1] < z[1] ? q : z; }), ym = M.marcos.cuesta(m[1], c.cumple ? mjL(c, b) : 0).q[1];
      this.min = m;
      var a = this.ax = ejes({ x0: 46, x1: 364, y0: 36, y1: 346, xa: 0, xb: 20, ya: 0, yb: ym, nx: 4, ny: 5, xl: 'razón de reflujo, ' + sb('R', 'D') });
      var pre = B.map(function (q) { return [q.R, b.Qpre / 1000 / M.litrosE(q.rec, b.c)]; });
      h += a.svg + recorte(a, PA(poly(pre.map(function (q) { return [a.X(q[0]), a.Y(q[1])]; })), { stroke: S5, 'stroke-width': 2, 'stroke-dasharray': '6 4' }) + PA(suave(P.map(function (q) { return [a.X(q[0]), a.Y(q[1])]; })), { stroke: S1, 'stroke-width': 3 }));
      h += TX(364, a.Y(pre[pre.length - 1][1]) - 9, 'solo calentar la carga', 'f-ts f-halo', 'end');
      var v = c.cumple ? mjL(c, b) : 0, x = a.X(s.R), cerca = c.cumple && Math.abs(s.R / m[0] - 1) < 0.3;
      h += aro(a.X(m[0]), a.Y(m[1]), S1, 5);
      if (!cerca) h += TX(a.X(m[0]) + 2, a.Y(m[1]) + 26, 'mínimo: ' + num(m[1], 1), 'f-ts f-halo');
      if (c.cumple) h += punto(x, a.Y(v)) + (cerca ? TX(x - 6, a.Y(v) + 28, un(mjL(c, b), 1, 'MJ/L') + ', cerca del mínimo', 'f-v f-halo') : s.R > m[0] ? TX(x - 12, a.Y(v) - 6, un(mjL(c, b), 1, 'MJ/L'), 'f-v f-halo', 'end') : TX(x + 12, a.Y(v) - 6, un(mjL(c, b), 1, 'MJ/L'), 'f-v f-halo'));
      return h;
    }
  });
  var COSTO = {
    id: 'costo', titulo: 'El costo del reflujo', corto: 'Costo',
    pregunta: '¿Hasta qué reflujo vale la pena subir, y cuánto ahorra una etapa más?',
    controles: ['R', 'N', 'xDo'], mas: ['cvol', 'cL', 'cQ', 'cTc'], datos: ['R', 'N', 'xDo', 'cvol', 'cL', 'cQ', 'cTc'],
    kpis: function (r) {
      var c = r.pol.cte, b = r.b; if (!c.cumple) return [{ etiqueta: 'Etanol recogido', valor: '0', unidad: '%', nota: 'empieza en ' + gv(vx(c.xD0)), alerta: true }, { etiqueta: 'Duración', valor: 'no hay', unidad: '', nota: 'el grado no alcanza' }, { etiqueta: 'Calor por litro de etanol', valor: 'no hay', unidad: '', nota: 'no hay destilado' }];
      return [
        { etiqueta: 'Etanol recogido', valor: num(100 * c.rec, 1), unidad: '%', nota: lit(c.L) + ' de ' + gv(r.s.xDo) },
        { etiqueta: 'Duración', valor: num(c.t, dH(c.t)), unidad: 'h', nota: 'y ' + un(b.tpre * 60, 0, 'min') + ' para que hierva' },
        { etiqueta: 'Calor por litro de etanol', valor: num(mjL(c, b), 1), unidad: 'MJ', nota: 'con el precalentamiento' }];
    },
    veredicto: function (r) {
      var c = r.pol.cte, s = r.s; if (!c.cumple) return { alerta: true, html: 'Con ' + s.N + ' etapas y ' + RD + ' = ' + num(s.R, 1) + ' la primera gota sale con <b>' + gv(vx(c.xD0)) + '</b>: nunca se juntan ' + gv(s.xDo) + '.' };
      var d = M.loteR(r.b, s.R + 1, s.N); return { alerta: false, html: 'Subir el reflujo de ' + num(s.R, 1) + ' a ' + num(s.R + 1, 1) + (100 * (d.rec - c.rec) < 0.05 ? ' ya no recoge más etanol y alarga el lote ' + (d.t - c.t > 2 ? horas(d.t - c.t) : un(60 * (d.t - c.t), 0, 'min')) + '.' : ' recogería <b>' + num(100 * (d.rec - c.rec), 1) + '</b> puntos más de etanol, con ' + (d.t - c.t > 2 ? horas(d.t - c.t) : un(60 * (d.t - c.t), 0, 'min')) + ' más de lote.') };
    },
    prediccion: {
      base: { cvol: 10, xDo: 90, N: 5, R: 4 }, llevar: { cvol: 10, xDo: 90, N: 7, R: 4 },
      pregunta: function (rb) { return 'Con cinco etapas y reflujo 4 se recoge ' + pct(rb.pol.cte.rec) + ' del etanol. Con dos etapas más y el mismo reflujo, ¿cuánto se recoge?'; },
      opciones: ['Más del 90 %', 'Entre el 80 y el 90 %', 'Menos del 80 %'],
      instruccion: 'Sume dos etapas, deje el reflujo en 4 y mire lo que se recoge.',
      cumple: function (st) { return st.N === 7 && Math.abs(st.R - 4) < 0.05 && Math.abs(st.xDo - 90) < 0.1 && Math.abs(st.cvol - 10) < 0.05; },
      correcta: function (rn) { var q = rn.pol.cte.rec; return q > 0.9 ? 0 : q >= 0.8 ? 1 : 2; },
      explica: function (rn, rb) { var k = M.loteR(rn.b, 8, 5, 250); return 'Llega a ' + pct(rn.pol.cte.rec) + '. A reflujo constante, cuando el calderín se empobrece el mínimo pasa de 4 y ninguna cantidad de etapas sostiene el grado. Doblar el reflujo con las cinco etapas de antes recogería ' + pct(k.rec) + ', en ' + horas(k.t) + ' en lugar de ' + horas(rb.pol.cte.t) + '.'; }
    },
    figuras: [RINDE, CUESTA],
    calculo: function (r) {
      var c = r.pol.cte, b = r.b, s = r.s, P = [];
      if (!c.cumple) return { intro: 'Con estas etapas y este reflujo la columna no llega al grado que se pide ni en la primera gota.', pasos: [{ titulo: 'La primera gota', texto: 'Se tantea el destilado con que los escalones caen en la carga.', num: 'x_D = ' + kn(c.xD0, 4) + ' \\;<\\; ' + kn(b.xDo, 4), res: 'Suba el reflujo, sume etapas o pida menos grado.', libro: L31('eq-dl-recta', 'Libro, ecuación 31.8') }], libro: [L31('sec-dl-rectificacion', 'Sección 31.6, La rectificación por lotes')] };
      P.push({ titulo: 'El etanol que se recoge', texto: 'El lote a reflujo constante se integra hasta que el promedio de lo juntado baja al grado que se pide. El etanol del destilado, entre el de la carga, es lo que se recoge.',
        ec: '\\text{etanol recogido} = \\frac{n_D\\,\\bar x_D}{n_0\\,x_0}', num: '\\frac{' + kn(c.nD, 2) + '\\times ' + kn(b.xDo, 4) + '}{' + kn(b.c.etanol, 2) + '} = ' + kn(100 * c.rec, 1) + '\\ \\%', libro: L31('eq-dl-reflujo', 'Libro, ecuación 31.10') });
      P.push({ titulo: 'El tiempo', texto: 'Por cada mol de destilado suben R<sub>D</sub> + 1 moles de vapor. La columna no acorta el lote: con el mismo calor, más reflujo es más tiempo.',
        ec: 't = \\frac{(R_D+1)\\,n_D}{\\dot n_V}', num: 't = \\frac{' + kn(s.R + 1, 1) + '\\times ' + kn(c.nD, 2) + '}{' + kn(b.V, 1) + '} = ' + kn(c.t, 3) + '\\ \\mathrm{h}', libro: L31('eq-dl-block', 'Libro, ecuación 31.11') });
      P.push({ titulo: 'El calor', texto: 'El calor del lote suma el que vaporiza el producto, el que vaporiza el reflujo y el que calienta el líquido que queda. Para comparar por litro de etanol recogido hay que sumarle el precalentamiento, que es el mismo con cualquier reflujo.',
        num: 'Q = ' + kn(c.QP / 1000, 2) + ' + ' + kn(c.QR / 1000, 2) + ' + ' + kn((c.Q - c.QP - c.QR) / 1000, 2) + ' = ' + kn(c.Q / 1000, 2) + '\\ \\mathrm{MJ} \\\\ V_E = ' + kn(b.c.L, 1) + '\\times ' + kn(b.c.vol / 100, 3) + '\\times ' + kn(c.rec, 4) + ' = ' + kn(M.litrosE(c.rec, b.c), 3) + '\\ \\mathrm{L} \\\\ \\frac{Q + Q_{\\text{pre}}}{V_E} = \\frac{' + kn(c.Q / 1000, 2) + ' + ' + kn(b.Qpre / 1000, 2) + '}{' + kn(M.litrosE(c.rec, b.c), 3) + '} = ' + kn(mjL(c, b), 1) + '\\ \\mathrm{MJ/L}',
        res: 'De todo ese calor, ' + pct(c.QR / (c.Q + b.Qpre)) + ' es del reflujo.', fuente: 'El calor por litro, con el precalentamiento adentro, es una cuenta del explorador: el capítulo compara los lotes desde que hierven.', libro: L31('eq-dl-calor-reflujo', 'Libro, ecuación 31.13') });
      var mas = M.loteR(b, s.R, s.N + 1, 250);
      P.push({ titulo: 'Una etapa más', texto: 'La otra manera de recoger más es alargar la columna. Con el mismo reflujo, una etapa más da esto:', num: 'N = ' + (s.N + 1) + ':\\quad ' + kn(100 * mas.rec, 1) + '\\ \\%\\ \\text{en}\\ ' + kn(mas.t, 3) + '\\ \\mathrm{h}', res: 'La ganancia se acaba cuando la columna ya casi alcanza lo que permite el reflujo.', libro: L31('tbl-dl-reflujo', 'Libro, tabla 31.9') });
      return { intro: 'El reflujo se paga en vapor, que es tiempo y calor. El cálculo da lo que recoge un lote a reflujo constante y lo que cuesta cada litro de etanol.', pasos: P,
        libro: [L31('tbl-dl-reflujo', 'Tabla 31.9, el lote con varios reflujos'), L31('exm-dl-reflujo', 'Ejemplo 31.5, la columna a reflujo constante'), L31('eq-dl-calor-reflujo', 'Ecuación 31.13, el calor del reflujo')] };
    }
  };

  /* ================= 8. El lote del aceite ================= */
  var SP = [['limoneno', S1], ['linalol', S3], ['citral', S2]], LIM_T = 90;
  function fKg(v) { return un(v, v < 1 ? 3 : v < 10 ? 2 : 1, 'kg'); }
  function interpS(S, m, f) { for (var i = 1; i < S.length; i++) if (S[i].m >= m) { var a = S[i - 1], b = S[i], t = (m - a.m) / (b.m - a.m); return f(a) + (f(b) - f(a)) * t; } return f(S[S.length - 1]); }
  var CALDERIN = grafica({
    titulo: 'El calderín', ancha: true, vista: [420, 400],
    alt: 'La composición del calderín en masa contra los kilogramos destilados, para el limoneno, el linalol y el citral. El limoneno baja despacio hasta la mitad del lote y cae al final, mientras el linalol y el citral se concentran.',
    dib: function (r) {
      var A = r.a, S = A.S, mm = S[S.length - 1].m, a = this.ax = ejes({ x0: 46, x1: 350, y0: 58, y1: 346, xa: 0, xb: mm * 1.001, ya: 0, yb: 100, nx: 5, ny: 5, xl: 'destilado, kg' }), h = TX(12, 18, 'composición del calderín, % en masa', 'f-t') + leyenda(46, 42, SP.map(function (q) { return [q[1], q[0], null, 116]; })) + a.svg;
      SP.forEach(function (q, k) { h += PA(poly(S.map(function (z) { return [a.X(z.m), a.Y(100 * z.w[k])]; })), { stroke: q[1], 'stroke-width': 2.8 }); });
      var ys = SP.map(function (q, k) { return { y: a.Y(100 * A.wR[k]), t: num(100 * A.wR[k], 1) + ' %', c: q[1] }; });
      ys.forEach(function (q) { h += punto(a.X(mm), q.y); });
      ys.sort(function (p, q) { return p.y - q.y; }); ys.forEach(function (q, i) { q.ly = i ? Math.max(q.y + 5, ys[i - 1].ly + 18) : q.y - (ys[1].y - q.y < 10 ? 4 : -5); });
      ys.forEach(function (q) { h += TX(a.X(mm) + 13, q.ly, q.t, 'f-v', null, { style: 'fill:' + q.c }); });
      var z = instante(); if (z && z.m != null) { h += LN(a.X(z.m), 58, a.X(z.m), 346, AHORA); SP.forEach(function (q, k) { h += punto(a.X(z.m), a.Y(100 * z.w[k]), 5); }); }
      return h;
    },
    leer: function (r, x) { var m = this.ax.inv(x), S = r.a.S; return lectura(this.ax, x, un(m, 0, 'kg') + ' · ' + horas(m * (r.s.aR + 1) / r.s.aV), SP.map(function (q, k) { return [q[1], q[0] + ' ' + num(100 * interpS(S, m, function (z) { return z.w[k]; }), 1) + ' %']; })); }
  });
  var VIGILA = grafica({
    titulo: 'Temperatura y linalol en el destilado', vista: [380, 400],
    alt: 'Dos gráficas contra los kilogramos destilados. Arriba, la temperatura del calderín, que sube al final del lote, con el límite de 90 °C marcado en rojo. Abajo, en escala logarítmica, el linalol del destilado que sale en cada instante, que crece decenas de veces hacia el final.',
    dib: function (r) {
      var A = r.a, S = A.S, mm = S[S.length - 1].m, m = M.marcos.vigila(S, LIM_T), h = '';
      var a = ejes({ x0: 62, x1: 364, y0: 34, y1: 168, xa: 0, xb: mm * 1.001, ya: m.T[0], yb: m.T[1], nx: 4, ny: 4, sinX: true });
      var L = m.L, la = m.e[0], lb = m.e[1], yt = []; for (var k = la; k <= lb; k++) yt.push(Math.pow(10, k));
      var b = this.ax = ejes({ x0: 62, x1: 364, y0: 218, y1: 346, xa: 0, xb: mm * 1.001, ya: Math.pow(10, la), yb: Math.pow(10, lb), logY: true, yt: yt, nx: 4, xl: 'destilado, kg', fy: function (q) { return num(q, q < 1 ? Math.round(-Math.log10(q)) : 0); } });
      h += TX(12, 18, 'temperatura del calderín, °C', 'f-t') + TX(12, 204, 'linalol en el destilado, mg/kg', 'f-t') + a.svg + b.svg;
      h += LN(62, a.Y(LIM_T), 364, a.Y(LIM_T), { stroke: C.alerta, 'stroke-width': 1.8, 'stroke-dasharray': '6 4' }) + TX(64, a.Y(LIM_T) + 17, 'límite: ' + un(LIM_T, 0, '°C'), 'f-ts f-alerta f-halo');
      h += PA(poly(S.map(function (z) { return [a.X(z.m), a.Y(z.T)]; })), { stroke: C.tinta, 'stroke-width': 2.8 }) + punto(a.X(mm), a.Y(A.Tf)) + TX(a.X(mm) - 12, a.Y(A.Tf) + (A.Tf > LIM_T - 6 && A.Tf <= LIM_T + 3 ? 24 : 4), un(A.Tf, 1, '°C'), 'f-v f-halo', 'end');
      h += PA(poly(S.map(function (z, i) { return [b.X(z.m), b.Y(L[i])]; })), { stroke: S3, 'stroke-width': 2.8 }) + punto(b.X(mm), b.Y(L[L.length - 1])) + TX(b.X(mm) - 12, b.Y(L[L.length - 1]) + (b.Y(L[L.length - 1]) < 236 ? 8 : 0), num(L[L.length - 1], 0), 'f-v f-halo', 'end');
      var z = instante(); if (z && z.m != null) h += LN(a.X(z.m), 34, a.X(z.m), 168, AHORA) + LN(b.X(z.m), 218, b.X(z.m), 346, AHORA) + punto(a.X(z.m), a.Y(z.T), 5) + punto(b.X(z.m), b.Y(z.ppm), 5);
      return h;
    }
  });
  function pasosAceite(r) {
    var A = r.a, s = r.s, S = A.S, P = [], n0 = 0, i;
    for (i = 0; i < 3; i++) n0 += M.AW0[i] * M.KG0 / M.AMM[i];
    P.push({ titulo: 'La presión del calderín', texto: 'La cima trabaja a la presión del vacío y el vapor pierde presión en cada etapa del empaque. El calderín hierve a la presión de abajo, que es la mayor.',
      ec: 'p_W = p_{\\text{cima}} + (N-1)\\,\\Delta p_{\\text{et}}', num: 'p_W = ' + kn(s.aP, 0) + ' + ' + (s.aN - 1) + '\\times ' + kn(s.adp, 3) + ' = ' + kn(10 * A.pCal, 2) + '\\ \\mathrm{mbar}', res: 'La carga hierve a ' + un(A.T0, 1, '°C') + ' y el residuo, a ' + un(A.Tf, 1, '°C') + '.', libro: L35('eq-ve-perfil', 'Libro, ecuación 35.1') });
    P.push({ titulo: 'El destilado de un instante', texto: 'La columna se calcula etapa por etapa, desde la cima: cada etapa tiene su líquido en equilibrio con el vapor que sale, a su presión, y la recta de operación da el vapor de la siguiente. Se tantea el destilado hasta que la última etapa cae en la composición del calderín.',
      ec: 'x_{i,j} = \\frac{y_{i,j}\\,p_j}{p_{v,i}(T_j)} \\qquad y_{i,j+1} = \\frac{R_D\\,x_{i,j} + x_{i,D}}{R_D+1}',
      num: 'x_{\\text{linalol},W} = ' + kn(S[0].x[1], 5) + ' \\;\\Rightarrow\\; x_{\\text{linalol},D} = ' + kc(S[0].xD[1], 2) + '\\ \\text{(al comienzo)} \\\\ x_{\\text{linalol},W} = ' + kn(A.xR[1], 5) + ' \\;\\Rightarrow\\; x_{\\text{linalol},D} = ' + kc(S[S.length - 1].xD[1], 2) + '\\ \\text{(al final)}',
      fuente: 'El equilibrio es el de la ley de Raoult con las presiones de vapor de Clará y coautores.' + (s.af < 1 ? ' La presión de vapor del linalol va dividida por ' + num(s.af, 1) + ', con lo que la volatilidad relativa queda ' + num(100 * (1 - s.af), 0) + ' % menor.' : ''), libro: L35('sec-ve-lote', 'Libro, sección 35.5') });
    P.push({ titulo: 'El balance del lote', texto: 'Con el destilado del instante se descuenta del calderín lo que salió y se pasa al instante siguiente.',
      ec: 'dx_{i,W} = (x_{i,D} - x_{i,W})\\,\\frac{dn_W}{n_W}', num: 'n_0 = ' + kn(1000 * n0, 0) + '\\ \\mathrm{mol} \\\\ \\text{linalol en el destilado: } ' + kn(A.kd[1], 3) + '\\ \\mathrm{kg}\\ \\text{de}\\ ' + kn(M.AW0[1] * M.KG0, 1) + '\\ \\mathrm{kg} \\;\\Rightarrow\\; ' + kn(100 * A.perd, A.perd < 0.001 ? 3 : 2) + '\\ \\%',
      res: 'El destilado lleva ' + un(A.kd[0], 2, 'kg') + ' de limoneno y el residuo, de ' + un(A.kgR, 0, 'kg') + ', ' + fKg(A.kr[1]) + ' de linalol.', libro: L35('eq-ve-lote', 'Libro, ecuación 35.6') });
    return P;
  }
  function pasoTiempoAceite(r) {
    var A = r.a, s = r.s; return { titulo: 'El tiempo y el calor', texto: 'El diámetro de la columna fija el caudal de vapor que admite. Cada kilogramo de destilado pide R<sub>D</sub> + 1 de vapor, y el calor del calderín es el del vapor que sube.',
      ec: 't = \\frac{(R_D+1)\\,m_D}{\\dot m_V} \\qquad \\dot Q = \\dot m_V\\,\\Delta H_v', num: 't = \\frac{' + kn(s.aR + 1, 1) + '\\times ' + kn(M.KG0 - s.akg, 0) + '}{' + kn(s.aV, 0) + '} = ' + kn(A.h, 2) + '\\ \\mathrm{h} \\\\ \\dot Q = \\frac{' + kn(s.aV, 0) + '\\times ' + kn(A.lam, 1) + '}{3600} = ' + kn(A.kW, 1) + '\\ \\mathrm{kW}',
      res: 'En todo el lote son ' + un(A.MJ, 0, 'MJ') + '.', fuente: 'El calor de vaporización es el del limoneno a la temperatura de la cima.' + (s.aV !== M.CASO.aV ? ' Los 225 kg/h del capítulo son para una columna de 0,40 m de diámetro; con otro caudal habría que revisarlo.' : ''), libro: L35('exm-ve-lote', 'Libro, ejemplo 35.4') };
  }
  var ACEITE = {
    id: 'aceite', titulo: 'El lote del aceite', corto: 'Aceite',
    pregunta: '¿Hasta dónde se destila el limoneno sin que se vaya el linalol ni se caliente de más el aceite?',
    controles: ['akg', 'aR', 'aN', 'aP'], mas: ['adp', 'aV', 'af'], datos: ['akg', 'aR', 'aN', 'aP', 'adp', 'aV'],
    kpis: function (r) {
      var A = r.a; return [
        { etiqueta: 'Linalol perdido', valor: perd(A.perd), unidad: '%', nota: fKg(A.kd[1]) + ' de los ' + un(M.AW0[1] * M.KG0, 0, 'kg') },
        { etiqueta: 'Duración', valor: num(A.h, 1), unidad: 'h', nota: 'con ' + un(A.kW, 1, 'kW') + ' en el calderín' },
        { etiqueta: 'Calderín al final', valor: num(A.Tf, 1), unidad: '°C', nota: A.Tf > LIM_T ? 'pasa del límite de 90 °C' : 'el límite es de 90 °C', alerta: A.Tf > LIM_T }];
    },
    veredicto: function (r) {
      var A = r.a, w = A.wR;
      if (A.Tf > LIM_T) return { alerta: true, html: 'El residuo hierve a <b>' + un(A.Tf, 1, '°C') + '</b>, por encima del límite de diseño de 90 °C: baje la presión o pare antes.' };
      return { alerta: false, html: 'Quedan ' + un(A.kgR, 0, 'kg') + ' con <b>' + num(100 * w[1], 1) + NB + '%</b> de linalol y ' + num(100 * w[2], 1) + NB + '% de citral; la carga traía 4 y 2' + NB + '%.' };
    },
    prediccion: {
      base: { aN: 6, aR: 2, aP: 15, adp: 0.24384, af: 1, akg: 50 }, llevar: { aN: 6, aR: 2, aP: 15, adp: 0.24384, af: 1, akg: 35 },
      pregunta: function (rb) { return 'Al parar en 50 kg se pierde ' + perd(rb.a.perd) + ' % del linalol. Si se destilan 15 kg más, hasta dejar 35 kg, ¿cuánto se pierde?'; },
      opciones: ['Más del doble', 'Más, sin llegar al doble', 'Casi lo mismo'],
      instruccion: 'Baje el residuo a 35 kg y mire el linalol perdido y la temperatura.',
      cumple: function (st) { return Math.abs(st.akg - 35) < 0.5 && Math.abs(st.aR - 2) < 0.05 && st.aN === 6 && Math.abs(st.aP - 15) < 0.5 && Math.abs(st.adp - 0.24384) < 0.006 && st.af === 1; },
      correcta: function (rn, rb) { var q = rn.a.perd / rb.a.perd; return q > 2 ? 0 : q >= 1.1 ? 1 : 2; },
      explica: function (rn, rb) { return 'Se pierde ' + perd(rn.a.perd) + ' %, ' + num(rn.a.perd / rb.a.perd, 1) + ' veces lo de antes, por destilar otro 3 % de la carga. Al final del lote queda poco limoneno en el calderín y el linalol empieza a subir por la columna. El residuo también se calienta, de ' + un(rb.a.Tf, 1, '°C') + ' a ' + un(rn.a.Tf, 1, '°C') + '.'; }
    },
    figuras: [CALDERIN, VIGILA],
    calculo: function (r) {
      return { intro: 'El lote del aceite se calcula como el del alambique, con una columna entre el líquido y el destilado: en cada instante se resuelve la columna y se descuenta del calderín lo que salió.', pasos: pasosAceite(r).concat([pasoTiempoAceite(r)]),
        libro: [L35('sec-ve-lote', 'Sección 35.5, El lote del aceite'), L35('exm-ve-lote', 'Ejemplo 35.4, el lote a reflujo constante'), L35('fig-ve-lote', 'Figura 35.7, el lote del aceite'), L35('exm-ve-presion', 'Ejemplo 35.1, la presión máxima del fondo')] };
    }
  };

  /* ================= 9. La política de reflujo del aceite ================= */
  var N_AC = [4, 5, 6, 7, 8];
  // una curva suave por los puntos, porque la malla de reflujos es gruesa: cúbica por tramos, sin pasarse de los puntos
  // (Fritsch y Butland), que aguanta puntos muy juntos
  function suave(P) {
    P = P.filter(function (q, i) { return !i || q[0] - P[i - 1][0] > 1e-6; });
    if (P.length < 2) return '';
    var n = P.length, h = [], d = [], t = [], i, s;
    for (i = 0; i < n - 1; i++) { h.push(P[i + 1][0] - P[i][0]); d.push((P[i + 1][1] - P[i][1]) / h[i]); }
    for (i = 0; i < n; i++) t.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / d[i - 1] + (h[i] + 2 * h[i - 1]) / d[i]));
    s = 'M' + r1(P[0][0]) + ' ' + r1(P[0][1]);
    for (i = 0; i < n - 1; i++) s += 'C' + [P[i][0] + h[i] / 3, P[i][1] + t[i] * h[i] / 3, P[i + 1][0] - h[i] / 3, P[i + 1][1] - t[i + 1] * h[i] / 3, P[i + 1][0], P[i + 1][1]].map(r1).join(' ');
    return s;
  }
  // los puntos (N, R) que faltan por calcular se hacen de a uno por cuadro, para que los controles no esperen
  var CUENTA = { clave: '', faltan: [], ok: {}, mas: {}, v: 0 };
  function clA(s) { return [s.aP, s.adp, s.af, s.akg].join('|'); }
  function preparar(s) {
    var c = clA(s); if (CUENTA.clave === c) return; CUENTA.clave = c; CUENTA.ok = {}; CUENTA.mas = {}; CUENTA.faltan = [];
    [s.aN].concat(N_AC.filter(function (n) { return n !== s.aN; })).forEach(function (n) { CUENTA.ok[n] = []; M.R_AC.forEach(function (R, i) { CUENTA.faltan.push([n, i]); }); });
  }
  function avanzar(s, ms) {
    var t0 = performance.now(), n = 0, q;
    while (n === 0 || performance.now() - t0 < ms) {
      if (CUENTA.faltan.length) { q = CUENTA.faltan.shift(); if (!CUENTA.ok[q[0]]) CUENTA.ok[q[0]] = []; CUENTA.ok[q[0]][q[1]] = M.perdida(s, q[0], M.R_AC[q[1]]); }
      else if (!afinar(s)) break;
      n++; CUENTA.v++;
    }
  }
  function curvaN(n) { return (CUENTA.ok[n] || []).map(function (v, i) { return [M.R_AC[i], v]; }).filter(function (q) { return q && q[1] != null; }); }
  // el reflujo con que la curva de N etapas corta la pérdida lim, interpolado en logaritmos entre los puntos calculados
  function reflujoDe(n, lim) {
    var P = curvaN(n); if (P.length < M.R_AC.length) return null;
    P = P.concat(CUENTA.mas[n] || []).sort(function (p, q) { return p[0] - q[0]; });
    if (P[0][1] <= lim) return P[0][0];
    for (var i = 1; i < P.length; i++) if (P[i][1] <= lim) { var f = Math.log(lim / P[i - 1][1]) / Math.log(P[i][1] / P[i - 1][1]); return Math.exp(Math.log(P[i - 1][0]) + f * Math.log(P[i][0] / P[i - 1][0])); }
    return Infinity;
  }
  // con la malla completa, el corte de cada columna se afina con el lote calculado justo ahí
  function afinar(s) {
    return N_AC.some(function (n) {
      var R = reflujoDe(n, s.lim / 100), L = CUENTA.mas[n] || (CUENTA.mas[n] = []);
      if (!R || !isFinite(R) || M.R_AC.some(function (z) { return Math.abs(z / R - 1) < 1e-9; }) || L.some(function (q) { return Math.abs(q[0] / R - 1) < 0.002; })) return false;
      L.push([R, M.perdida(s, n, R)]); return true;
    });
  }
  function hAc(s, R) { return (R + 1) * (M.KG0 - s.akg) / s.aV; }
  var tCuenta = 0;   // la figura que esté a la vista hace la cuenta, y si están las dos, solo una por cuadro
  function progresivo(o) {
    var g = grafica(o), p0 = g.poner;
    g.poner = function (r, modo, X) { preparar(r.s); if (reducido() || modo === 'entrar') avanzar(r.s, reducido() ? 5000 : 12); this.n = CUENTA.v; p0.call(this, r, modo, X); };
    g.cuadro = function (dt, r) { if (performance.now() - tCuenta > 14) { avanzar(r.s, 9); tCuenta = performance.now(); } if (this.n !== CUENTA.v) { this.n = CUENTA.v; this.g0.innerHTML = o.dib.call(this, r); } };
    return g;
  }
  var PERDIDA_G = progresivo({
    titulo: 'Pérdida de linalol', ancha: true, vista: [420, 400],
    alt: 'La pérdida de linalol en escala logarítmica contra la razón de reflujo, con una curva por número de etapas. Todas bajan con el reflujo, cada vez menos, y cada etapa más baja la curva entera. Una línea horizontal marca la pérdida que se acepta y un punto, el lote escogido. Debajo del reflujo va la duración del lote.',
    dib: function (r) {
      var s = r.s, act = 100 * r.a.perd, h = '', m = M.marcos.perdida(act), yb = 100, ya = Math.pow(10, m.e[0]), yt = []; for (var k = m.e[0]; k <= 2; k++) yt.push(Math.pow(10, k));
      var a = this.ax = ejes({ x0: 52, x1: 388, y0: 36, y1: 322, xa: 0.5, xb: 8, ya: ya, yb: yb, logX: true, logY: true, xt: [0.5, 1, 2, 4, 8], yt: yt, xl: '', fx: function (q) { return num(q, q < 1 ? 1 : 0); }, fy: function (q) { return num(q, q >= 1 ? 0 : Math.round(-Math.log10(q))); } });
      h += TX(12, 20, 'pérdida, % del linalol de la carga', 'f-t');
      h += RC(52, a.Y(100), 336, a.Y(s.lim) - a.Y(100), { fill: '#483C37' }) + a.svg;
      [0.5, 1, 2, 4, 8].forEach(function (R) { h += TX(a.X(R), 357, num(hAc(s, R), hAc(s, R) < 9.95 ? 1 : 0) + ' h', 'f-ts', 'middle'); });
      h += TX(388, 384, 'razón de reflujo, ' + sb('R', 'D') + ', y duración del lote', 'f-t', 'end');
      h += LN(52, a.Y(s.lim), 388, a.Y(s.lim), { stroke: C.tinta, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }) + TX(382, 54, 'más de lo que se acepta, ' + num(s.lim, 1) + ' %', 'f-ts', 'end');
      var g = '', et = [];
      N_AC.concat(N_AC.indexOf(s.aN) < 0 ? [s.aN] : []).sort().forEach(function (n) {
        var P = curvaN(n), sel = n === s.aN, lista = P.length === M.R_AC.length; if (P.length < 2) return;
        // la curva escogida pasa por el lote del recuadro, que sale de los mismos pasos
        if (sel && s.aR < P[P.length - 1][0] && !P.some(function (q) { return Math.abs(q[0] / s.aR - 1) < 1e-6; })) P = P.concat([[s.aR, r.a.perd]]).sort(function (p, q) { return p[0] - q[0]; });
        g += PA(suave(P.map(function (q) { return [a.X(q[0]), a.Y(Math.max(1e-4, 100 * q[1]))]; })), { stroke: sel ? S1 : C.guia, 'stroke-width': sel ? 3 : 1.6 });
        et.push({ n: n, y: a.Y(Math.max(ya, 100 * P[P.length - 1][1])) + 5, sel: sel, fin: lista });
      });
      h += recorte(a, g);
      et.filter(function (q) { return q.fin; }).forEach(function (q) { h += TX(393, Math.min(q.y, 326), String(q.n), q.sel ? 'f-v' : 'f-ts', null, q.sel ? { style: 'fill:' + S1 } : null); });
      if (et.length) h += TX(400, 24, 'N', 'f-t', 'middle');
      var x = a.X(entre(s.aR, 0.5, 8)), y = a.Y(act);
      h += punto(x, y) + (x > 320 ? TX(x - 11, y + 20, perd(r.a.perd) + ' %', 'f-v f-halo', 'end') : TX(x + 11, y - 8, perd(r.a.perd) + ' %', 'f-v f-halo'));
      return h;
    }
  });
  var ESCOGER = progresivo({
    titulo: 'El reflujo de cada columna', vista: [380, 400],
    alt: 'Arriba, por cada número de etapas, una barra con la duración del lote que cumple la pérdida aceptada, con el reflujo que hace falta. Con más etapas el reflujo y las horas bajan. Abajo, tres barras con la pérdida del lote escogido si la volatilidad relativa fuera la de Raoult, 20 % menor o 40 % menor, contra la pérdida aceptada.',
    dib: function (r) {
      var s = r.s, h = TX(12, 20, 'horas para no perder más del ' + num(s.lim, 1) + ' %', 'f-t'), F = N_AC.map(function (n) { var R = reflujoDe(n, s.lim / 100); return { n: n, R: R, h: R && isFinite(R) ? hAc(s, R) : null }; });
      var m = Math.max.apply(null, F.map(function (q) { return q.h || 0; }).concat([hAc(s, 2)]));
      F.forEach(function (q, i) {
        var y = 34 + 32 * i, sel = q.n === s.aN;
        h += TX(12, y + 17, q.n + ' etapas', sel ? 'f-v' : 'f-ts');
        if (q.R === null) { h += TX(92, y + 17, '…', 'f-ts'); return; }
        if (!q.h) { h += TX(92, y + 17, 'no alcanza con reflujo 8', 'f-ts'); return; }
        var w = q.h / m * 122; h += RC(92, y, w, 24, { fill: sel ? S1 : C.aguaM, stroke: sel ? C.tinta : 'none', 'stroke-width': 1.2 }) + TX(99 + w, y + 17, num(q.h, 1) + ' h con ' + sb('R', 'D') + (q.R <= 0.5 ? ' ≤ 0,5' : ' = ' + num(q.R, 2)), sel ? 'f-v' : 'f-ts');
      });
      h += TX(12, 226, 'pérdida del lote escogido según la', 'f-t') + TX(12, 244, 'volatilidad relativa, %', 'f-t');
      var V = [1, 0.8, 0.6].map(function (f) { return 100 * M.perdida(s.af === f ? s : Object.assign({}, s, { af: f }), s.aN, s.aR); }), hi = Math.max(V[2], s.lim) * 1.02, X = function (v) { return 120 + v / hi * 176; };
      var B = '', Z = '';
      ['Raoult', '20 % menor', '40 % menor'].forEach(function (t, i) { var y = 260 + 34 * i, mal = V[i] > s.lim, sel = Math.abs(s.af - [1, 0.8, 0.6][i]) < 1e-9; B += TX(12, y + 17, t, sel ? 'f-v' : 'f-ts') + RC(120, y, Math.max(1.5, X(V[i]) - 120), 24, { fill: mal ? '#8C4F36' : C.aguaM, stroke: sel ? C.tinta : 'none', 'stroke-width': 1.2 }); var xt = X(V[i]) + 7, xl = X(s.lim); if (xt < xl + 5 && xt + 42 > xl) xt = xl + 8; Z += TX(xt, y + 17, num(V[i], V[i] < 0.1 ? 3 : V[i] < 10 ? 2 : 1), 'f-v f-halo'); });
      h += B + LN(X(s.lim), 254, X(s.lim), 356, { stroke: C.tinta, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }) + Z + TX(entre(X(s.lim), 60, 320), 376, 'se acepta ' + num(s.lim, 1) + ' %', 'f-ts', 'middle');
      return h;
    }
  });
  var POLITICA_AC = {
    id: 'politica-aceite', titulo: 'La política de reflujo del aceite', corto: 'Decisión',
    pregunta: '¿Con cuántas etapas y con qué reflujo se cuida el linalol sin alargar el lote?',
    controles: ['aR', 'aN', 'aP', 'lim'], mas: ['af', 'akg', 'adp', 'aV'], datos: ['aR', 'aN', 'aP', 'lim', 'af', 'akg'],
    kpis: function (r) {
      var A = r.a, s = r.s; return [
        { etiqueta: 'Linalol perdido', valor: perd(A.perd), unidad: '%', nota: 'se acepta ' + num(s.lim, 1) + ' %', alerta: 100 * A.perd > s.lim },
        { etiqueta: 'Duración', valor: num(A.h, 1), unidad: 'h', nota: 'destila ' + un(A.D, 0, 'kg/h') },
        { etiqueta: 'Calor del lote', valor: num(A.MJ, 0), unidad: 'MJ', nota: num(s.aR, 1) + ' de cada ' + num(s.aR + 1, 1) + ' kg de vapor son reflujo' }];
    },
    veredicto: function (r) {
      var A = r.a, s = r.s, sube = s.aP > 5 ? 'baje la presión' : 'pare antes o gaste menos presión en el empaque';
      if (100 * A.perd > s.lim && A.Tf > LIM_T) return { alerta: true, html: 'Se pierde <b>' + perd(A.perd) + NB + '%</b> del linalol, más de lo que se acepta, y el residuo termina a <b>' + un(A.Tf, 1, '°C') + '</b>, por encima del límite de 90 °C: ' + sube + '.' };
      if (A.Tf > LIM_T) return { alerta: true, html: 'Se pierde ' + perd(A.perd) + NB + '% del linalol, pero el residuo termina a <b>' + un(A.Tf, 1, '°C') + '</b>, por encima del límite de 90 °C: ' + sube + '.' };
      if (100 * A.perd > s.lim) return { alerta: true, html: 'Se pierde <b>' + perd(A.perd) + NB + '%</b> del linalol, más de lo que se acepta: suba el reflujo o agregue una etapa.' };
      return { alerta: false, html: 'Se pierde <b>' + perd(A.perd) + NB + '%</b> del linalol en ' + un(A.h, 1, 'h') + ', con ' + un((s.aN - 1) * M.HETP, 2, 'm') + ' de empaque para ' + (s.aN - 1) + ' etapas sobre el calderín.' };
    },
    prediccion: {
      base: { aN: 6, aR: 2, akg: 50, adp: 0.24384, af: 1, aP: 15 }, llevar: { aN: 6, aR: 2, akg: 50, adp: 0.24384, af: 1, aP: 50 },
      pregunta: function (rb) { return 'Con la cima a 15 mbar, seis etapas y reflujo 2 se pierde ' + perd(rb.a.perd) + ' % del linalol. Si la bomba de vacío solo llega a 50 mbar, con la misma columna y el mismo reflujo, ¿cuánto se pierde?'; },
      opciones: ['Lo mismo', 'Hasta el doble', 'Más del doble'],
      instruccion: 'Suba la presión de la cima a 50 mbar y mire el linalol perdido.',
      cumple: function (st) { return st.aN === 6 && Math.abs(st.aR - 2) < 0.05 && Math.abs(st.akg - 50) < 0.5 && st.af === 1 && Math.abs(st.adp - 0.24384) < 0.006 && Math.abs(st.aP - 50) < 0.5; },
      correcta: function (rn, rb) { var q = rn.a.perd / rb.a.perd; return q < 1.1 ? 0 : q <= 2 ? 1 : 2; },
      explica: function (rn, rb) { return 'Se pierde ' + perd(rn.a.perd) + ' %, ' + num(rn.a.perd / rb.a.perd, 1) + ' veces lo de antes. Con más presión la columna trabaja más caliente, y ahí las presiones de vapor del limoneno y del linalol se parecen más. El residuo, además, termina a ' + un(rn.a.Tf, 1, '°C') + ', por encima del límite de diseño de 90 °C.'; }
    },
    figuras: [PERDIDA_G, ESCOGER],
    calculo: function (r) {
      var s = r.s, P = [], ot = M.aceite(Object.assign({}, s, { aN: s.aN < 8 ? s.aN + 1 : s.aN - 1 })), R2 = M.aceite(Object.assign({}, s, { aR: Math.min(8, 2 * s.aR) })), rq = M.reflujoPara(s, s.lim / 100, s.aN);
      P.push({ titulo: 'La etapa o el reflujo', texto: 'Las dos maneras de cuidar el linalol se comparan con el mismo lote: cambiar una etapa, que cuesta empaque y un poco de presión, o doblar el reflujo, que cuesta vapor y horas.',
        num: 'N = ' + ot.N + ',\\ R_D = ' + kn(s.aR, 1) + ':\\quad ' + kn(100 * ot.perd, 3) + '\\ \\%\\ \\text{en}\\ ' + kn(hAc(s, s.aR), 1) + '\\ \\mathrm{h} \\\\ N = ' + s.aN + ',\\ R_D = ' + kn(Math.min(8, 2 * s.aR), 1) + ':\\quad ' + kn(100 * R2.perd, 3) + '\\ \\%\\ \\text{en}\\ ' + kn(hAc(s, Math.min(8, 2 * s.aR)), 1) + '\\ \\mathrm{h}', libro: L35('tbl-ve-lote', 'Libro, tabla 35.4') });
      P.push({ titulo: 'El reflujo que hace falta', texto: 'Con las etapas fijas se tantea el menor reflujo que no pierde más de lo que se acepta.', num: isFinite(rq) ? 'R_D ' + (rq <= 0.3 ? '\\le ' : '= ') + kn(rq, 2) + ' \\qquad t = ' + kn(hAc(s, rq), 1) + '\\ \\mathrm{h}' : '\\text{ningún reflujo hasta 30 alcanza}', fuente: 'Este tanteo es del explorador, con el mismo modelo del lote.', libro: L35('sec-ve-lote', 'Libro, sección 35.5') });
      P.push({ titulo: 'La altura del empaque', texto: 'Las etapas sobre el calderín las pone el empaque. Su altura se calcula con la altura equivalente a una etapa medida con decalina, 0,2032 m, porque para los terpenos no hay medidas.', ec: 'Z = (N-1)\\,\\mathrm{HETP}', num: 'Z = ' + (s.aN - 1) + '\\times ' + kn(M.HETP, 4) + ' = ' + kn((s.aN - 1) * M.HETP, 2) + '\\ \\mathrm{m}', libro: L35('eq-ve-altura', 'Libro, ecuación 35.4') });
      P.push({ titulo: 'El margen por el equilibrio', texto: 'La ley de Raoult trata igual a un hidrocarburo y a un alcohol. Las medidas que cita el libro, con mucho limoneno, dan una volatilidad relativa hasta 30 % menor, y con ella la pérdida sube. El explorador divide la presión de vapor del linalol por 0,8 o por 0,6 para ver cuánto aguanta la columna.',
        num: [1, 0.8, 0.6].map(function (f) { return '\\alpha\\times ' + kn(f, 1) + ':\\quad ' + kn(100 * M.perdida(Object.assign({}, s, { af: f }), s.aN, s.aR), 2) + '\\ \\%'; }).join(' \\\\ '), libro: L35('tbl-ve-sensibilidad', 'Libro, tabla 35.9') });
      return { intro: 'La decisión es de dos números, las etapas y el reflujo. El lote se calcula como en la escena 8, y la cuenta se repite con cada pareja para comparar lo que se pierde con lo que se tarda.', pasos: P,
        libro: [L35('tbl-ve-lote', 'Tabla 35.4, la pérdida con cada columna y cada reflujo'), L35('tbl-ve-sensibilidad', 'Tabla 35.9, la volatilidad relativa y el margen'), L35('fig-ve-politica', 'Figura 35.15, el reflujo a composición constante'), L35('sec-ve-diametro', 'Sección 35.4, El empaque y el diámetro')] };
    }
  };

  /* ================= El explorador ================= */
  // el recorte de cada figura en el viewBox: [x, y, ancho, alto]
  var ST_VISTA = [10, 62, 645, 545], COL_VISTA = [18, 30, 330, 440];
  XL.explorador({
    id: 'lotes',
    nombre: 'Explorador de destilación por lotes',
    capitulo: '31',
    curso: 'POU · 2027-10',
    limpiar: ['pou-lotes:'],
    modelo: { caso: M.CASO, calcular: M.calcular, ajustar: ajustar },
    libro: { pie: 'El modelo es el de los capítulos 31 y 35 del libro.', enlaces: [['destilacion-por-lotes.html', 'Abrir el 31'], ['vacio-azeotropos-y-destilacion-especial.html', 'Abrir el 35']] },
    textos: { configuraciones: 'Las cinco primeras tarjetas son del alambique; las tres siguientes, de la columna, y las dos últimas, del aceite. Al cargar una, las otras dos partes conservan lo que usted tenía. Los resultados salen del mismo modelo.' },
    controles: CONTROLES,
    configuraciones: CONFIGURACIONES,
    alCambiar: function (r, st) { sitioAntes = st.sitio; },
    partes: [
      { id: 'alambique', titulo: 'El alambique', caso: 'caso', claves: CL1, escenas: [LOTE_ESC, RAYLEIGH, CALOR_ESC, CORTES_ESC] },
      { id: 'columna', titulo: 'La columna', caso: 'col4', claves: CL2, escenas: [ESCALONES, POLITICAS, COSTO] },
      { id: 'aceite', titulo: 'El aceite al vacío', caso: 'aceite', claves: CL3, escenas: [ACEITE, POLITICA_AC] }
    ]
  });
})();
export default def;
