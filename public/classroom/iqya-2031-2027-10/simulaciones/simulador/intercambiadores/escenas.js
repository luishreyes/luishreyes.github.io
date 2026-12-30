import Modelo from './modelo.js';
let def;
const XL = Object.create(window.XL); XL.explorador = d => { def = d; };
/* El simulador: el armazón (/classroom/explorador-libro.js) pone la página; aquí van los controles, las
   configuraciones y las escenas de los cinco equipos, cada una con sus figuras y los pasos del cálculo. */
(function () {
  'use strict';
var M = Modelo;
var D = XL.dib, C = D.C, el = D.el, tx = D.texto, set = D.attrs, entre = D.entre, mezcla = D.mezcla;
var num = XL.num, un = XL.un, pct = XL.pct, kn = XL.kn, kc = function (x, d) { return x ? XL.kc(x, d) : '0'; }, NB = XL.NB, esc = XL.esc, ico = XL.ico;
var fN = M.fmtN, trimN = M.trimN, L10 = M.L10;
// los colores de las figuras: el caliente en el naranja del libro, el frío en azul, el aceite en ocre; el rojo de alerta
// queda solo para lo que pasa de un límite
var CAL = '#FF9A6B', CAL_M = '#E9A57E', CAL_C = '#634634', FRI = C.azul, FRI_M = C.aguaM, ACE = C.aceiteO, SERV = '#6F93C2';
// el color del texto que va encima de una barra: tinta oscura sobre los claros y blanca sobre los oscuros
function sobre(c) { var m = /^#(..)(..)(..)$/.exec(c), l = m ? .3 * parseInt(m[1], 16) + .59 * parseInt(m[2], 16) + .11 * parseInt(m[3], 16) : 200; return l > 118 ? '#101B27' : '#fff'; }
var NOMBRE_EQ = { cd: 'El condensador del arrastre', st: 'Tubos y coraza', pl: 'Placas', dp: 'Doble tubo', ac: 'Aeroenfriador' };

/* ================= Formato ================= */
function T1(x) { return isFinite(x) ? un(x, 1, '°C') : 'sin dato'; }
function T2(x) { return isFinite(x) ? un(x, 2, '°C') : 'sin dato'; }
function kWd(Wt) { var k = Wt / 1000; return num(k, k < 10 ? 2 : (k < 1000 ? 1 : 0)); }          // de W a kW, como fkW
function kWu(Wt) { return kWd(Wt) + NB + 'kW'; }
function m2(A) { return isFinite(A) ? un(A, A < 10 ? 2 : 1, 'm²') : 'sin dato'; }
function caudal(v) { var m = Math.pow(10, v); return num(m, m < 10 ? 2 : (m < 100 ? 1 : 0)); }    // de log10 a kg/s
function rf(r) { return r === 0 ? '0' : num(r * 1e4, 1) + NB + '× 10⁻⁴'; }
function usd(x) { return 'US$' + NB + (x >= 1e6 ? num(x / 1e6, 2) + NB + 'millones' : num(Math.round(x / 10) * 10, 0)); }
function kPa(pa) { return pa < 1000 ? un(pa, 0, 'Pa') : un(pa / 1000, 1, 'kPa'); }
function signo(f) { return (f >= 0 ? '+' : '') + num(100 * f, 0) + NB + '%'; }
function texto(t) { return String(t); }

/* ================= Dibujo de gráficas en SVG ================= */
var nClip = 0;
function paso(rango, n) { var raw = rango / (n || 5), p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return (m < 1.5 ? 1 : (m < 3 ? 2 : (m < 7 ? 5 : 10))) * p; }
function decs(st) { return st >= 1 ? 0 : (st >= 0.1 ? 1 : (st >= 0.01 ? 2 : 3)); }
function vaciar(g) { while (g.firstChild) g.removeChild(g.firstChild); }
// ejes con su rejilla: el título del eje vertical va arriba, a la izquierda, como en las gráficas del libro
function ejes(g, o) {
  var X = function (v) { return o.x0 + (v - o.xmin) / (o.xmax - o.xmin) * (o.x1 - o.x0); };
  var Y = function (v) { return o.y1 - (v - o.ymin) / (o.ymax - o.ymin) * (o.y1 - o.y0); };
  var dx = o.dx || paso(o.xmax - o.xmin, o.nx || 5), dy = o.dy || paso(o.ymax - o.ymin, o.ny || 5), v;
  var fx = o.fx || function (v) { return num(v, decs(dx)); }, fy = o.fy || function (v) { return num(v, decs(dy)); };
  for (v = Math.ceil(o.xmin / dx - 1e-9) * dx; v <= o.xmax + 1e-9 * dx; v += dx) {
    el('line', { x1: X(v), x2: X(v), y1: o.y0, y2: o.y1, class: 'f-rej' }, g);
    tx(g, X(v), o.y1 + 18, fx(v), 'f-ts', 'middle');
  }
  for (v = Math.ceil(o.ymin / dy - 1e-9) * dy; v <= o.ymax + 1e-9 * dy; v += dy) {
    el('line', { x1: o.x0, x2: o.x1, y1: Y(v), y2: Y(v), class: 'f-rej' }, g);
    tx(g, o.x0 - 6, Y(v) + 5, fy(v), 'f-ts', 'end');
  }
  el('path', { d: 'M' + o.x0 + ' ' + o.y0 + 'V' + o.y1 + 'H' + o.x1, class: 'f-eje' }, g);
  if (o.yt) tx(g, o.x0, o.y0 - 12, o.yt, 'f-t');
  if (o.xt) tx(g, o.x1, o.y1 + 38, o.xt, 'f-t', 'end');
  var id = 'clipX' + (++nClip);
  el('rect', { x: o.x0, y: o.y0, width: o.x1 - o.x0, height: o.y1 - o.y0 }, el('clipPath', { id: id }, el('defs', {}, g)));
  return { X: X, Y: Y, clip: 'url(#' + id + ')', o: o };
}
// el ancho del dibujo de una curva a lo ancho: 800, y 440 donde el espacio es angosto («Planta y gráfica» y el celular)
// el nombre de una resistencia dentro de una frase: «la película del frío», «el ensuciamiento de afuera», «el aire»
function conArticulo(t) { t = t.replace(/,? (×|x\/k|1\/\().*$/, ''); return (/^(Película|Pared|Placa)/.test(t) ? 'la ' : 'el ') + t.charAt(0).toLowerCase() + t.slice(1); }
function anchoDe(g) {
  var q = g.getBoundingClientRect().width || 800, W = q < 620 ? 440 : 800;
  if (g._W !== W) { g._W = W; g.setAttribute('viewBox', '0 0 ' + W + ' 366'); g.style.setProperty('--ar', W + ' / 366'); } return W;
}
function camino(pts) { var d = '', n = 0; pts.forEach(function (p) { if (isFinite(p[0]) && isFinite(p[1])) { d += (n++ ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); } }); return d || 'M0 0'; }
function linea(g, pts, color, w, extra) { var at = { d: camino(pts), fill: 'none', stroke: color, 'stroke-width': w || 2.2, 'stroke-linejoin': 'round' }; for (var k in extra || {}) at[k] = extra[k]; return el('path', at, g); }
function punto(g, x, y, caso) { return el('circle', { cx: x, cy: y, r: caso ? 7 : 5.5, fill: caso ? C.amarillo : C.blanco, stroke: C.tinta, 'stroke-width': 1.8 }, g); }
function rotulo(g, x, y, t, cls, anc) { return tx(g, x, y, t, (cls || 'f-v') + ' f-halo', anc); }
// un rótulo junto a un punto que pasa al otro lado si se saldría de la figura (ancho estimado de la letra)
function rotuloPunto(g, x, y, t, cls, xmax, dx, xmin) {
  var w = String(t).length * (/f-v/.test(cls || 'f-v') ? 8.6 : 7.6), d = dx == null ? 10 : dx, lo = xmin == null ? 56 : xmin;
  if (x + d + w <= xmax) return rotulo(g, x + d, y, t, cls, 'start');
  if (x - d - w >= lo) return rotulo(g, x - d, y, t, cls, 'end');
  return rotulo(g, entre(x, lo + w / 2, xmax - w / 2), y, t, cls, 'middle');
}
function aviso(g, w, h, lineas) {   // cuando la figura no tiene qué mostrar
  lineas.forEach(function (l, i) { tx(g, w / 2, h / 2 - (lineas.length - 1) * 11 + i * 22, l, i ? 'f-ts' : 'f-v', 'middle'); });
}
function mensaje(g, w, h, t) {      // un texto largo partido en renglones de unos 46 caracteres
  var ls = [], cur = '';
  String(t).split(' ').forEach(function (p) { if ((cur + ' ' + p).trim().length > 46) { ls.push(cur.trim()); cur = p; } else cur += ' ' + p; });
  if (cur.trim()) ls.push(cur.trim());
  aviso(g, w, h, ls.slice(0, 9));
}
// una fila de una regla: la banda recomendada, el valor y si pasa del límite
function regla(g, y, x0, x1, q) {
  // q: { nombre, v, lo, hi, max, u, d, sub }; lo = 0 si solo hay máximo; hi = Infinity si solo hay mínimo
  var mx = Math.max(q.max, q.v * 1.1), X = function (v) { return x0 + (x1 - x0) * Math.min(Math.max(v, 0), mx) / mx; };
  var dentro = q.v >= q.lo - 1e-9 && q.v <= q.hi + 1e-9, bajo = q.v < q.lo && q.soloMax;
  tx(g, x0, y, q.nombre, 'f-v');
  if (q.sub) tx(g, x1, y, q.sub, 'f-ts', 'end');
  el('rect', { x: x0, y: y + 10, width: x1 - x0, height: 16, fill: C.zona }, g);
  el('rect', { x: X(q.lo), y: y + 10, width: Math.max(2, X(Math.min(q.hi, mx)) - X(q.lo)), height: 16, fill: C.borde }, g);
  var ok = dentro || bajo, xv = X(q.v);
  el('line', { x1: xv, x2: xv, y1: y + 5, y2: y + 31, stroke: ok ? C.tinta : C.alerta, 'stroke-width': 3.5 }, g);
  var izq = xv > x1 - 90;
  tx(g, izq ? xv - 7 : xv + 7, y + 46, un(q.v, q.d == null ? 2 : q.d, q.u), 'f-v' + (ok ? '' : ' f-alerta'), izq ? 'end' : 'start');
  return ok;
}

/* ================= Controles ================= */
// Cada control cambia solo su clave. ver(estado) dice si se muestra (el que no aplica se esconde, como antes);
// columnas pone los botones de a varios en una rejilla cuando no caben en una fila.
var CTRL = {};
function vapor(e, q) { return e[q + '_hot'] === 'vapor'; }
function exige(e, q) { return vapor(e, q) ? 'cold' : e[q + '_target']; }
function ctlCd() {
  return {
    cdMw: { etiqueta: 'Vapor que llega del extractor', min: 400, max: 2400, paso: 10, decimales: 0, unidad: 'kg/h' },
    cdOil: { etiqueta: 'Aceite en el vapor', min: 2, max: 30, paso: 0.5, decimales: 1, unidad: 'g/kg', nota: 'tomado como limoneno' },
    cdSitio: { etiqueta: 'Sitio de la planta', tipo: 'opciones', opciones: [{ valor: 'bog', texto: 'Bogotá, 73,7 kPa' }, { valor: 'mar', texto: 'Nivel del mar' }] },
    cdTcw: { etiqueta: 'Llegada del agua de torre', min: 15, max: 32, paso: 0.5, decimales: 1, unidad: '°C' },
    cdQcw: { etiqueta: 'Caudal del agua de torre', min: 20, max: 200, paso: 0.1, decimales: 1, unidad: 'm³/h' },
    cdNt: { etiqueta: 'Tubos de ¾ in, BWG 16', min: 40, max: 600, paso: 1, decimales: 0, unidad: 'tubos' },
    cdLft: { etiqueta: 'Largo de los tubos', tipo: 'opciones', opciones: M.LFT.map(function (f) { return { valor: f, texto: f + NB + 'ft' }; }) },
    cdSub: { etiqueta: 'El subenfriamiento', tipo: 'opciones', opciones: [{ valor: 'pelicula', texto: 'Película que baja' }, { valor: 'charco', texto: 'Charco, cota baja' }] },
    cdE202: { etiqueta: 'Subenfriador E-202', tipo: 'opciones', opciones: [{ valor: true, texto: 'En servicio' }, { valor: false, texto: 'Fuera de servicio' }] },
    cdPar: { etiqueta: 'Tubos de E-202, cédula 40', tipo: 'opciones', opciones: M.PAR_TXT.map(function (t, i) { return { valor: i, texto: t }; }), nota: 'interior × exterior', ver: function (e) { return !!e.cdE202; } },
    cdNh: { etiqueta: 'Horquillas de dos ramas de 6 m', tipo: 'contador', min: 1, max: 14, menos: 'Una horquilla menos', mas: 'Una horquilla más', salida: function (v) { return un(12 * v, 0, 'm de tubo'); }, ver: function (e) { return !!e.cdE202; } },
    cdQsw: { etiqueta: 'Agua de servicios: caudal', min: 0.3, max: 6, paso: 0.01, decimales: 2, unidad: 'm³/h', ver: function (e) { return !!e.cdE202; } },
    cdTsw: { etiqueta: 'Agua de servicios: llegada', min: 2, max: 24, paso: 0.5, decimales: 1, unidad: '°C', nota: 'la helada llega a 2 °C', ver: function (e) { return !!e.cdE202; } },
    cdTsal: { etiqueta: 'Salida que pide el proceso a E-201', min: 24, max: 60, paso: 0.5, decimales: 1, unidad: '°C', nota: 'no entra en la operación' },
    cdRise: { etiqueta: 'Lo que sube el agua de torre en el diseño', min: 3, max: 15, paso: 0.5, decimales: 1, unidad: 'K', nota: 'el libro diseña con 10 K' },
    cdTflor: { etiqueta: 'Llegada que pide el florentino', min: 10, max: 40, paso: 0.5, decimales: 1, unidad: '°C' },
    cdAprox: { etiqueta: 'Acercamiento en el diseño de E-202', min: 2, max: 10, paso: 0.5, decimales: 1, unidad: 'K', nota: 'el libro usa 5 K' }
  };
}
function ctlGen(q) {
  var ST = q === 'st', PL = q === 'pl', DP = q === 'dp', AC = q === 'ac', o = {};
  var f = function (k, c) { o[q + '_' + k] = c; };
  var CORTO = { agua: 'Agua de torre', aguap: 'Agua de proceso', glicerina: 'Glicerina', aceite: 'Aceite ligero', etanol: 'Etanol', vapor: 'Vapor' };
  var sinVapor = function (e) { return !vapor(e, q); };
  f('hot', { etiqueta: AC ? 'Fluido del proceso' : 'Fluido caliente', tipo: 'opciones', columnas: 2, nota: 'el vapor condensa a temperatura constante',
    opciones: M.FLUIDS.filter(function (x) { return !x.airOnly; }).map(function (x) { return { valor: x.id, texto: CORTO[x.id] }; }) });
  if (!AC) f('cold', { etiqueta: 'Fluido frío', tipo: 'opciones', columnas: 2, opciones: M.FLUIDS.filter(function (x) { return !x.hotOnly && !x.airOnly; }).map(function (x) { return { valor: x.id, texto: CORTO[x.id] }; }) });
  f('lmh', { etiqueta: AC ? 'Caudal del proceso' : 'Caudal del caliente', min: -1.3, max: 2.5, paso: 0.005, formato: function (v) { return caudal(v) + NB + 'kg/s'; }, ver: sinVapor });
  f('Thi', { etiqueta: AC ? 'Entrada del proceso' : 'Entrada del caliente', min: 5, max: 200, paso: 0.5, decimales: 1, unidad: '°C', ver: sinVapor });
  f('pSteam', { etiqueta: 'Presión del vapor', min: 1.2, max: 10, paso: 0.05, decimales: 2, unidad: 'bar abs', ver: function (e) { return vapor(e, q); } });
  f('lmc', { etiqueta: AC ? 'Caudal de aire' : 'Caudal del frío', min: -1.3, max: 2.5, paso: 0.005, formato: function (v) { return caudal(v) + NB + 'kg/s'; }, nota: AC ? 'lo dan los ventiladores' : '' });
  f('Tci', { etiqueta: AC ? 'Temperatura del aire' : 'Entrada del frío', min: -5, max: 150, paso: 0.5, decimales: 1, unidad: '°C', nota: AC ? 'la de bulbo seco' : '' });
  f('target', { etiqueta: 'Lo que se exige', tipo: 'opciones', opciones: [{ valor: 'hot', texto: AC ? 'Enfriar el proceso' : 'Enfriar el caliente' }, { valor: 'cold', texto: 'Calentar el frío' }], ver: sinVapor });
  f('Tho', { etiqueta: AC ? 'Salida pedida al proceso' : 'Salida pedida al caliente', min: 2, max: 190, paso: 0.1, decimales: 1, unidad: '°C', nota: 'a esta o por debajo', ver: function (e) { return exige(e, q) === 'hot'; } });
  f('Tco', { etiqueta: 'Salida pedida al frío', min: 10, max: 190, paso: 0.5, decimales: 1, unidad: '°C', nota: 'a esta o por encima', ver: function (e) { return exige(e, q) === 'cold'; } });
  if (!AC) f('TcoMax', { etiqueta: 'Retorno máximo del frío', min: 5, max: 160, paso: 0.5, decimales: 1, unidad: '°C', nota: 'lo fija la red de servicios', ver: function (e) { return exige(e, q) === 'hot'; } });
  if (ST || DP) f('hotShell', { etiqueta: 'El caliente va por', tipo: 'opciones', ver: sinVapor,
    opciones: [{ valor: true, texto: ST ? 'La coraza' : 'El ánulo' }, { valor: false, texto: ST ? 'Los tubos' : 'El tubo interior' }] });
  if (ST) {
    f('arr', { etiqueta: 'Corazas en serie', tipo: 'opciones', opciones: [{ valor: '1-n', texto: '1' }, { valor: '2-n', texto: '2' }, { valor: '3-n', texto: '3' }], nota: 'con vapor basta una', ver: sinVapor });
    f('Np', { etiqueta: 'Pasos por tubos en cada coraza', tipo: 'opciones', opciones: [2, 4, 6, 8] });
    f('head', { etiqueta: 'Tipo TEMA', tipo: 'opciones', opciones: ['BEM', 'BEU', 'AES'] });
    f('tube', { etiqueta: 'Tubos', tipo: 'opciones', columnas: 2, opciones: M.TUBES.map(function (t) { return { valor: t.id, texto: t.name }; }) });
    f('layout', { etiqueta: 'Arreglo de los tubos', tipo: 'opciones', opciones: [{ valor: 'tri', texto: 'Triangular' }, { valor: 'sq', texto: 'Cuadrado' }, { valor: 'rsq', texto: 'Girado 45°' }] });
    f('shellIdx', { etiqueta: 'Diámetro de la coraza', min: 0, max: 16, paso: 1, formato: function (i) { return trimN(M.SHELL_IN[i], 2) + '″, ' + num(M.SHELL_IN[i] * 25.4, 0) + NB + 'mm'; } });
    f('lenIdx', { etiqueta: 'Largo de los tubos', tipo: 'opciones', opciones: M.LEN_FT.map(function (x, i) { return { valor: i, texto: x + NB + 'ft' }; }) });
    f('baff', { etiqueta: 'Espaciado de los bafles', min: 0.2, max: 1, paso: 0.01, formato: function (v) { return num(v, 2) + NB + 'Dₛ'; }, nota: 'entre Dₛ/5 y Dₛ' });
    f('shellCorr', { etiqueta: 'Correlación de la coraza', tipo: 'opciones', opciones: [{ valor: 'kern', texto: 'Kern' }, { valor: 'donohue', texto: 'Donohue' }], ver: function (e) { return e[q + '_Umode'] !== 'dato' && !vapor(e, q); } });
  }
  if (PL) {
    f('plSec', { etiqueta: 'Secciones en serie', tipo: 'opciones', opciones: [1, 2, 3], nota: 'un paso por lado' });
    f('plN', { etiqueta: 'Placas por sección', min: 5, max: 601, paso: 2, decimales: 0, unidad: 'placas' });
    f('plW', { etiqueta: 'Ancho de la placa', tipo: 'opciones', columnas: 2, opciones: M.PL_W.map(function (x, i) { return { valor: i, texto: un(x, x < 1 ? (x === 0.75 ? 2 : 1) : 1, 'm') }; }) });
    f('plL', { etiqueta: 'Largo entre puertos', tipo: 'opciones', columnas: 3, opciones: M.PL_L.map(function (x, i) { return { valor: i, texto: un(x, 1, 'm') }; }) });
    f('plB', { etiqueta: 'Separación entre placas', tipo: 'opciones', columnas: 2, opciones: M.PL_B.map(function (x, i) { return { valor: i, texto: x + NB + 'mm' }; }), nota: 'Dₑ = 2b' });
    f('plT', { etiqueta: 'Espesor de la placa', tipo: 'opciones', columnas: 2, opciones: M.PL_T.map(function (x, i) { return { valor: i, texto: un(x, 1, 'mm') }; }) });
  }
  if (DP) {
    f('dpArr', { etiqueta: 'Sentido de los flujos', tipo: 'opciones', opciones: [{ valor: 'contra', texto: 'Contracorriente' }, { valor: 'paralelo', texto: 'Paralelo' }] });
    f('dpN', { etiqueta: 'Horquillas en serie', min: 1, max: 40, paso: 1, decimales: 0, unidad: 'horquillas' });
    f('dpSize', { etiqueta: 'Tubos, exterior × interior', tipo: 'opciones', columnas: 2, opciones: M.DP_SIZES.map(function (t) { return { valor: t.id, texto: t.name }; }), nota: 'cédula 40' });
    f('dpLen', { etiqueta: 'Largo de cada rama', tipo: 'opciones', opciones: M.DP_LEN.map(function (x, i) { return { valor: i, texto: x + NB + 'ft' }; }) });
  }
  if (AC) {
    f('acPass', { etiqueta: 'Pasos por tubos', tipo: 'opciones', opciones: [1, 2, 3, 4] });
    f('acTpr', { etiqueta: 'Tubos por fila', min: 10, max: 90, paso: 1, decimales: 0, unidad: 'tubos' });
    f('acRows', { etiqueta: 'Filas de tubos', tipo: 'opciones', opciones: [3, 4, 5, 6] });
    f('acLen', { etiqueta: 'Largo de los tubos', tipo: 'opciones', opciones: M.AC_LEN.map(function (x, i) { return { valor: i, texto: [20, 26, 30][i] + NB + 'ft' }; }) });
    f('acFin', { etiqueta: 'Aletas por pulgada', tipo: 'opciones', opciones: M.AC_FIN.map(function (x) { return { valor: x.id, texto: String(x.fpi) }; }), nota: 'de aluminio' });
    f('acFh', { etiqueta: 'Alto de las aletas', tipo: 'opciones', opciones: [{ valor: 0, texto: '½″' }, { valor: 1, texto: '⅝″' }] });
  }
  f('mat', { etiqueta: PL ? 'Material de las placas' : 'Material de los tubos', tipo: 'opciones', columnas: 3, nota: 'k: 51, 16, 111, 45 y 21 W/(m·K)',
    opciones: [{ valor: 'cs', texto: 'Carbono' }, { valor: 'ss', texto: 'Inox 316' }, { valor: 'adm', texto: 'Admiralty' }, { valor: 'cuni', texto: 'Cu-Ni' }, { valor: 'ti', texto: 'Titanio' }] });
  f('Amode', { etiqueta: 'Área de transferencia', tipo: 'opciones', opciones: [{ valor: 'geom', texto: 'La de la geometría' }, { valor: 'dato', texto: 'Dato' }] });
  f('Adato', { etiqueta: 'Área dada', min: 1, max: 1500, paso: 0.5, decimales: 1, unidad: 'm²', ver: function (e) { return e[q + '_Amode'] === 'dato'; } });
  f('Umode', { etiqueta: 'Coeficiente global', tipo: 'opciones', opciones: [{ valor: 'geom', texto: 'De la geometría' }, { valor: 'dato', texto: 'Dato' }] });
  f('Uclean', { etiqueta: 'U limpio', min: 5, max: 7000, paso: 5, decimales: 0, unidad: 'W/(m²·K)', ver: function (e) { return e[q + '_Umode'] === 'dato'; } });
  f('Rd', { etiqueta: 'Ensuciamiento total Rd', min: 0, max: 0.002, paso: 0.00002, formato: function (v) { return rf(v) + NB + 'm²·K/W'; }, ver: function (e) { return e[q + '_Umode'] === 'dato'; } });
  f('rfHot', { etiqueta: AC ? 'Ensuciamiento del proceso' : 'Ensuciamiento del caliente', min: 0, max: 0.0018, paso: 0.00002, formato: function (v) { return rf(v) + NB + 'm²·K/W'; }, ver: function (e) { return e[q + '_Umode'] !== 'dato'; } });
  f('rfCold', { etiqueta: AC ? 'Ensuciamiento del aire' : 'Ensuciamiento del frío', min: 0, max: 0.0018, paso: 0.00002, formato: function (v) { return rf(v) + NB + 'm²·K/W'; }, ver: function (e) { return e[q + '_Umode'] !== 'dato'; } });
  f('hCond', { etiqueta: 'h de condensación', min: 3000, max: 15000, paso: 100, decimales: 0, unidad: 'W/(m²·K)', ver: function (e) { return e[q + '_Umode'] !== 'dato' && vapor(e, q); } });
  f('constProps', { etiqueta: 'Propiedades', tipo: 'opciones', opciones: [{ valor: false, texto: 'A la T media' }, { valor: true, texto: 'cₚ constantes' }] });
  f('cpHot', { etiqueta: AC ? 'cₚ del proceso' : 'cₚ del caliente', min: 1.5, max: 4.4, paso: 0.005, decimales: 3, unidad: 'kJ/(kg·K)', ver: function (e) { return e[q + '_constProps'] && !vapor(e, q); } });
  if (!AC) f('cpCold', { etiqueta: 'cₚ del frío', min: 1.5, max: 4.4, paso: 0.005, decimales: 3, unidad: 'kJ/(kg·K)', nota: 'al cambiar de fluido, el de tabla', ver: function (e) { return !!e[q + '_constProps']; } });
  return o;
}
function ctlComunes() {
  return {
    months: { etiqueta: 'Meses entre limpiezas', min: 1, max: 24, paso: 1, decimales: 0, unidad: 'meses', nota: 'común a los cuatro equipos' },
    tau: { etiqueta: 'Constante de tiempo τ', min: 0.5, max: 24, paso: 0.5, decimales: 1, unidad: 'meses', nota: 'del ensuciamiento' },
    cEnergy: { etiqueta: 'Costo de la energía eléctrica', min: 0.02, max: 0.5, paso: 0.01, formato: function (v) { return 'US$' + NB + num(v, 2) + '/kWh'; } },
    hours: { etiqueta: 'Horas de operación al año', min: 1000, max: 8760, paso: 10, decimales: 0, unidad: 'h' },
    life: { etiqueta: 'Vida útil del equipo', min: 3, max: 25, paso: 1, decimales: 0, unidad: 'años' }
  };
}
Object.assign(CTRL, ctlCd(), ctlGen('st'), ctlGen('pl'), ctlGen('dp'), ctlGen('ac'), ctlComunes());

/* ================= El diagnóstico (una vista en HTML) ================= */
function diagnostico(div, crit, warn, sinGeom) {
  var marca = { ok: ico('ok'), w: ico('alerta'), c: ico('alerta'), na: ico('info') };
  var h = '<p class="dg-t">Las reglas de diseño</p><ul class="dg-c">' + crit.map(function (c) {
    var st = c.st || 'ok';
    return '<li class="' + st + '"><span class="i" aria-hidden="true">' + marca[st] + '</span><span class="n">' + esc(c.n) + '<small>' + esc(st === 'na' && sinGeom ? 'no aplica: U y A son datos' : c.r) + '</small></span><span class="v">' + esc(c.v) + '</span></li>';
  }).join('') + '</ul><p class="dg-t">Lo que dice el modelo</p><ul class="dg-n">' + warn.map(function (w) {
    return '<li class="' + (w.sev === 'c' ? 'c' : (w.sev === 'ok' ? 'ok' : 'w')) + '"><span class="i" aria-hidden="true">' + (w.sev === 'ok' ? ico('ok') : ico('alerta')) + '</span><span>' + esc(texto(w.t)) + '</span></li>';
  }).join('') + '</ul>';
  if (div._h !== h) { div.innerHTML = h; div._h = h; }
}
// una ficha de dos columnas
function ficha(filas) { return '<dl class="tb-f">' + filas.map(function (f) { return '<dt>' + f[0] + '</dt><dd>' + f[1] + '</dd>'; }).join('') + '</dl>'; }
function pintar(div, h) { if (div._h !== h) { div.innerHTML = h; div._h = h; } }

/* ================= El condensador del arrastre (capítulo 23) ================= */
var CDM = M.CDM;
function okCd(R) { return R.fisico && !R.incompleta; }
function sitio(R) { return R.p.P > 90 ? 'a nivel del mar, 101,3 kPa' : 'en Bogotá, 73,7 kPa'; }
var LIBRO_CD = 'condensacion-y-ebullicion.html', LIBRO_HX = 'intercambiadores-de-calor.html', LIBRO_HT = 'calor-en-equipos.html';
function noCondensa(R) {
  if (!R.fisico) return 'El agua de torre llega a ' + T1(R.p.Tcw) + ', sobre la meseta de ' + T2(R.T3) + ': así no hay condensación posible.';
  return 'E-201 no alcanza a condensar: el vapor llega al fondo a ' + T2(R.Tv_sale) + ' y el aceite se va por el venteo con ' + un(R.vapor_venteo, 0, 'kg/h') + ' de vapor.';
}
// el perfil a lo largo de E-201, como cdProfile del explorador anterior
function perfilE201(R) {
  var c = R.op.c, z = R.op.z, m = R.m_cw, cp = R.op.cp, Tret = R.T_ret, n = 40, i;
  var tw = function (Q) { return Tret - Q * 1e3 / (m * cp); };
  var cond = [], sub = [];
  for (i = 0; i <= n; i++) { var T = c.T_rocio - (c.T_rocio - c.T3) * Math.pow(i / n, 2); if (i === n) T = c.T3 + 1e-6; cond.push([T, CDM.Qhasta(T, c)]); }
  var Qa = c.zonas.agua_sola, Qm = c.zonas.meseta;
  for (i = 1; i <= 6; i++) cond.push([c.T3, Qa + Qm * i / 6]);
  for (i = 0; i <= n; i++) { var T2_ = c.T3 - (c.T3 - R.T_sal) * i / n; sub.push([T2_, i === 0 ? Qa + Qm : CDM.camino(T2_, R.p.P, R.p.mw, R.p.mL).Q]); }
  function acum(pts, U, Lz, x0) {
    var a = [0], k;
    for (k = 1; k < pts.length; k++) { var dQ = (pts[k][1] - pts[k - 1][1]) * 1e3, Tm = 0.5 * (pts[k][0] + pts[k - 1][0]), tc = tw(0.5 * (pts[k][1] + pts[k - 1][1])); a.push(a[k - 1] + (dQ > 0 && Tm > tc ? dQ / (U * (Tm - tc)) : 0)); }
    var tot = a[a.length - 1] || 1;
    return pts.map(function (q, k) { return { x: x0 + Lz * a[k] / tot, Tv: q[0], Tw: tw(q[1]) }; });
  }
  return acum(cond, z.Uc, z.Lc, 0).concat(acum(sub, z.Us, z.Ls, z.Lc).slice(1));
}
function animar(S, dt, r, X) { if (X.reducido() || !S.flujos) return; S.fase = ((S.fase || 0) + dt * 18) % 130; S.flujos.forEach(function (f) { f.e.style.strokeDashoffset = (-S.fase * f.v).toFixed(1); }); }

/* ---------- 1. El tren de condensación ---------- */
var CD_TREN = (function () {
  var S = {};
  function dibujar(g, r) {
    vaciar(g); S.flujos = [];
    var R = r.cd, p = R.p, ok = okCd(R), i;
    var x0 = 158, x1 = 238, xm = 198, yT = 62, yB = 266, H = yB - yT;
    var fz = ok ? R.op.z.Lc / R.L_inst : 1, yZ = yT + H * fz;
    var flujo = function (d, color, w, v, op) { var e = el('path', { d: d, fill: 'none', stroke: color, 'stroke-width': w, 'stroke-dasharray': '7 6', opacity: op || 1 }, g); S.flujos.push({ e: e, v: v }); return e; };
    // el vapor que llega
    flujo('M' + xm + ' 4V40', CAL, 3, 1);
    el('path', { d: 'M' + (xm - 6) + ' 34L' + xm + ' 45L' + (xm + 6) + ' 34Z', fill: CAL }, g);
    tx(g, x0 - 10, 15, 'vapor del extractor', 'f-v', 'end');
    tx(g, x0 - 10, 32, un(p.mw, 0, 'kg/h') + ' de agua', 'f-ts', 'end');
    tx(g, x0 - 10, 49, un(p.mL, 1, 'kg/h') + ' de aceite', 'f-ts', 'end');
    el('path', { d: 'M' + (x0 - 6) + ' 10H' + (xm - 6), fill: 'none', stroke: C.guia, 'stroke-width': 1 }, g);
    // la cámara de arriba, la coraza y las zonas
    el('path', { d: 'M' + x0 + ' ' + yT + 'V56Q' + x0 + ' 46 ' + (x0 + 10) + ' 46H' + (x1 - 10) + 'Q' + x1 + ' 46 ' + x1 + ' 56V' + yT, fill: C.blanco, class: 'f-pared' }, g);
    el('rect', { x: x0, y: yT, width: x1 - x0, height: yZ - yT, fill: CAL_C }, g);
    if (ok) el('rect', { x: x0, y: yZ, width: x1 - x0, height: yB - yZ, fill: mezcla('#24384B', CAL_C, 0.38) }, g);
    var Nb = R.g ? Math.min(R.g.Nb, 9) : 5;
    for (i = 1; i <= Nb; i++) { var yb = yT + H * i / (Nb + 1), izq = i % 2 === 1; el('line', { x1: izq ? x0 : x0 + 20, x2: izq ? x1 - 20 : x1, y1: yb, y2: yb, stroke: C.metalO, 'stroke-width': 2 }, g); }
    for (i = 0; i < 5; i++) {
      var xt = x0 + 12 + i * 14;
      el('line', { x1: xt - 3.5, x2: xt - 3.5, y1: yT, y2: yB, stroke: C.tinta, 'stroke-width': 0.8 }, g);
      el('line', { x1: xt + 3.5, x2: xt + 3.5, y1: yT, y2: yB, stroke: C.tinta, 'stroke-width': 0.8 }, g);
      flujo('M' + xt + ' ' + (yT + 4) + 'V' + (yZ - 4), CAL, 1.8, 1, 0.85);
      if (ok) flujo('M' + (xt - 2) + ' ' + yZ + 'V' + (yB - 2) + 'M' + (xt + 2) + ' ' + yZ + 'V' + (yB - 2), CAL, 1.3, 0.4, 0.6);
    }
    // el agua de torre: entra abajo, zigzaguea entre los deflectores y sale arriba, en contracorriente
    var zz = 'M' + (x1 + 30) + ' ' + (yB - 15) + 'H' + (x1 - 8);
    for (i = Nb; i >= 0; i--) { var yy = yT + H * (i + 0.5) / (Nb + 1); zz += 'L' + ((Nb - i) % 2 === 0 ? x0 + 8 : x1 - 8) + ' ' + yy.toFixed(1); }
    zz += 'L' + (x1 + 30) + ' ' + (yT + 15);
    flujo(zz, FRI, 1.8, 0.7, 0.8);
    el('rect', { x: x0, y: yT, width: x1 - x0, height: H, fill: 'none', stroke: C.tinta, 'stroke-width': 2.2 }, g);
    el('rect', { x: x1, y: yB - 22, width: 22, height: 14, fill: C.blanco, stroke: C.tinta, 'stroke-width': 1.4 }, g);
    el('rect', { x: x1, y: yT + 8, width: 22, height: 14, fill: C.blanco, stroke: C.tinta, 'stroke-width': 1.4 }, g);
    tx(g, x1 + 34, yT + 12, 'agua de torre', 'f-v');
    tx(g, x1 + 34, yT + 29, isFinite(R.T_ret) ? 'sale a ' + T1(R.T_ret) : 'sale', 'f-ts' + (R.T_ret > 45 ? ' f-alerta' : ''));
    tx(g, x1 + 34, yB - 32, 'agua de torre', 'f-v');
    tx(g, x1 + 34, yB - 15, 'entra a ' + T1(p.Tcw), 'f-ts');
    tx(g, x1 + 34, yB + 2, un(p.Qcw, 1, 'm³/h'), 'f-ts');
    // la frontera de las zonas y sus rótulos
    var bloque = function (x, y, anc, l1, l2, l3) { tx(g, x, y, l1, 'f-v', anc); tx(g, x, y + 17, l2, 'f-ts', anc); if (l3) tx(g, x, y + 34, l3, 'f-ts', anc); };
    if (ok) {
      var z = R.op.z;
      el('line', { x1: x0 - 8, x2: x1 + 8, y1: yZ, y2: yZ, stroke: C.tinta, 'stroke-width': 1.3, 'stroke-dasharray': '5 3' }, g);
      bloque(x1 + 34, entre(yZ - 4, yT + 62, yB - 92), 'start', 'meseta, ' + T2(R.T3), 'condensa el aceite', '');
      var ya = entre((yT + yZ) / 2 - 14, yT + 6, yB - 120), ys = Math.max(ya + 62, entre((yZ + yB) / 2 - 14, yT + 6, yB - 44));
      bloque(x0 - 12, ya, 'end', 'condensación', T2(R.T_rocio) + ' → ' + T2(R.T3), un(z.Lc, 2, 'm') + ', U ' + num(z.Uc, 0));
      bloque(x0 - 12, ys, 'end', 'subenfriamiento', T2(R.T3) + ' → ' + T1(R.T_sal), un(z.Ls, 2, 'm') + ', U ' + num(z.Us, 0));
    } else if (R.fisico) bloque(x0 - 12, (yT + yB) / 2 - 14, 'end', 'todo condensación', 'el vapor llega', 'al fondo a ' + T2(R.Tv_sale));
    // la cámara de abajo, el venteo y el condensado
    el('path', { d: 'M' + x0 + ' ' + yB + 'V' + (yB + 22) + 'Q' + x0 + ' ' + (yB + 32) + ' ' + (x0 + 10) + ' ' + (yB + 32) + 'H' + (x1 - 10) + 'Q' + x1 + ' ' + (yB + 32) + ' ' + x1 + ' ' + (yB + 22) + 'V' + yB, fill: C.blanco, class: 'f-pared' }, g);
    el('rect', { x: x0 + 3, y: yB + 20, width: x1 - x0 - 6, height: 10, fill: CAL_C }, g);
    flujo('M' + x0 + ' ' + (yB + 12) + 'H' + (x0 - 26), C.metalO, 2, 0.5);
    var dv = R.dalton || { agua: 0, limoneno: 0 };
    tx(g, x0 - 32, yB + 10, R.incompleta ? 'venteo: sale vapor' : 'venteo', 'f-v' + (R.incompleta ? ' f-alerta' : ''), 'end');
    if (R.fisico) tx(g, x0 - 32, yB + 27, R.incompleta ? un(R.vapor_venteo, 0, 'kg/h') : un(1000 * dv.limoneno, 0, 'g') + ' de aceite', 'f-ts', 'end');
    if (ok) tx(g, x0 - 32, yB + 44, 'por kg de aire', 'f-ts', 'end');
    flujo('M' + xm + ' ' + (yB + 32) + 'V' + (yB + 56) + 'H250', CAL, 2.2, 0.8);
    var on = !!R.e202, yE = yB + 44;
    el('rect', { x: 250, y: yE, width: 56, height: 24, fill: C.blanco, stroke: C.tinta, 'stroke-width': 1.4, 'stroke-dasharray': on ? 'none' : '4 3' }, g);
    for (i = 0; i < 3; i++) el('path', { d: 'M256 ' + (yE + 5 + i * 5) + 'H296a2.4 2.4 0 0 1 0 4.8H256', fill: 'none', stroke: on ? CAL : C.guia, 'stroke-width': 1 }, g);
    tx(g, 278, yE - 8, 'E-202', 'f-v', 'middle');
    tx(g, 278, yE + 42, on ? 'sale a ' + T1(R.T_flor) : (ok || !p.e202.on ? 'fuera de servicio' : 'sin condensado'), 'f-ts', 'middle');
    flujo('M306 ' + (yE + 12) + 'H332', CAL, 2.2, 0.8);
    el('rect', { x: 332, y: yE - 8, width: 74, height: 40, fill: C.agua, stroke: C.tinta, 'stroke-width': 1.4 }, g);
    el('rect', { x: 333, y: yE - 7, width: 72, height: 9, fill: C.aceiteM }, g);
    tx(g, 369, yE - 16, 'florentino', 'f-v', 'middle');
    if (ok) tx(g, 369, yE + 50, 'cabeza ' + pct(R.cabeza, 2), 'f-ts' + (R.cabeza >= 0.007 ? ' f-alerta' : ''), 'middle');
    if (R.L_inst) { tx(g, 16, yB + 74, 'tubos de ' + p.Lft + NB + 'ft, ' + un(R.L_inst, 2, 'm'), 'f-ts'); if (R.L_req) tx(g, 16, yB + 91, 'el diseño pide ' + un(R.L_req, 2, 'm'), 'f-ts'); }
  }
  var corte = {
    etiqueta: 'Corte', tipo: 'svg', vista: [420, 372],
    alt: 'Corte esquemático de E-201: el vapor baja por los tubos, el agua de torre sube por la coraza entre los deflectores, la frontera entre la zona de condensación y la de subenfriamiento, la cámara de abajo con el venteo, E-202 y el florentino.',
    montar: function (g) { S.g = g; },
    poner: function (r) { dibujar(S.g, r); },
    cuadro: function (dt, r, X) { animar(S, dt, r, X); }
  };
  var iso = {
    etiqueta: 'Isométrico', tipo: 'html',
    alt: 'El tren de condensación de la planta de aceite esencial en isométrico: E-201 vertical con la coraza en corte, el subenfriador E-202 en horquillas y el florentino, con una persona de 1,75 m de referencia.',
    montar: function (div) {
      div.innerHTML = '<figure class="cd-img"><a href="fig/condensador/tren-condensacion.webp" target="_blank" rel="noopener" title="Abrir la figura completa en otra pestaña"><img src="fig/condensador/tren-condensacion.webp" width="1400" height="1470" alt="El tren de condensación de la planta de aceite esencial en isométrico: el condensador vertical E-201 con la coraza en corte, el subenfriador de doble tubo E-202 con sus horquillas, el florentino y una persona de 1,75 m de referencia"></a><figcaption>El tren de la planta de aceite esencial como lo dibuja el capítulo 23: E‑201 de pie, con la coraza cortada para ver los tubos y los deflectores; E‑202 en horquillas con sus ramas de 6 m partidas, y el florentino. Toque la figura para abrirla completa y leer sus rótulos.</figcaption></figure>';
    }
  };
  var S2 = {};
  var perfil = {
    etiqueta: 'Temperaturas', tipo: 'svg', vista: [380, 366],
    alt: 'Temperatura del vapor y del condensado y del agua de torre a lo largo de los tubos de E-201, con la frontera entre la zona de condensación y la de subenfriamiento.',
    montar: function (g) { S2.g = g; },
    poner: function (r) {
      var g = S2.g, R = r.cd, p = R.p; vaciar(g);
      if (!okCd(R)) { mensaje(g, 380, 366, noCondensa(R)); return; }
      var pr = perfilE201(R), lo = Math.floor((Math.min(p.Tcw, R.T_sal) - 3) / 5) * 5, hi = Math.ceil((R.T_rocio + 4) / 5) * 5;
      var a = ejes(g, { x0: 50, x1: 364, y0: 40, y1: 318, xmin: 0, xmax: R.L_inst, ymin: lo, ymax: hi, xt: 'distancia desde la placa de arriba, m', yt: 'temperatura, °C' });
      var xz = a.X(R.op.z.Lc);
      el('rect', { x: 50, y: 40, width: xz - 50, height: 278, fill: CAL_C, opacity: 0.5 }, g);
      el('line', { x1: xz, x2: xz, y1: 40, y2: 318, stroke: C.tinta, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, g);
      linea(g, pr.map(function (q) { return [a.X(q.x), a.Y(q.Tv)]; }), CAL, 2.8, { 'clip-path': a.clip });
      linea(g, pr.map(function (q) { return [a.X(q.x), a.Y(q.Tw)]; }), FRI, 2.8, { 'clip-path': a.clip });
      rotulo(g, (50 + xz) / 2, 56, 'condensación', 'f-ts', 'middle');
      rotulo(g, (xz + 364) / 2 > 300 ? 358 : (xz + 364) / 2, 56, 'subenfriamiento', 'f-ts', (xz + 364) / 2 > 300 ? 'end' : 'middle');
      rotulo(g, 56, a.Y(R.T_rocio) + 22, 'vapor ' + T1(R.T_rocio), 'f-v');
      rotulo(g, 358, a.Y(R.T_sal) - 8, 'sale a ' + T1(R.T_sal), 'f-v', 'end');
      rotulo(g, 56, a.Y(R.T_ret) + 20, 'agua ' + T1(R.T_ret), 'f-v f-azul');
      rotulo(g, 358, a.Y(p.Tcw) + 20, 'entra a ' + T1(p.Tcw), 'f-v f-azul', 'end');
    }
  };
  var diag = {
    etiqueta: 'Diagnóstico', tipo: 'html', alt: 'Las reglas de diseño de E-201 y E-202 con su estado, y las notas del modelo.',
    montar: function (div) { S2.d = div; }, poner: function (r) { diagnostico(S2.d, r.cd.crit, r.cd.warn); }
  };
  return {
    id: 'tren', titulo: 'El tren de condensación', corto: 'Tren', _eq: 'cd',
    pregunta: '¿A qué temperatura deja E-201 el condensado con el agua de torre que lleva?',
    controles: ['cdQcw', 'cdTcw', 'cdLft'], mas: ['cdMw', 'cdOil', 'cdSitio', 'cdNt'], datos: ['cdQcw', 'cdTcw', 'cdLft', 'cdNt'],
    info: function (r) {
      var R = r.cd; if (!R.fisico) return 'El agua de torre llega por encima de la meseta.';
      return 'El agua de torre lleva ' + un(R.m_cw || 0, 1, 'kg/s') + (R.dis_agua ? '; el diseño del libro pide ' + un(R.dis_agua.m3_h, 1, 'm³/h') + ' para subirla ' + trimN(R.p.Tret - R.p.Tcw, 1) + NB + 'K' : '') + '. Los ' + R.Nt + ' tubos de ' + R.p.Lft + NB + 'ft tienen ' + m2(R.A_inst) + '.';
    },
    kpis: function (r) {
      var R = r.cd, p = R.p, ok = okCd(R);
      return [
        { etiqueta: 'Calor de E-201', valor: R.Q ? num(R.Q, 0) : 'sin dato', unidad: 'kW', nota: ok ? (R.e202 ? 'E-202 retira ' + un(R.e202.Q / 1000, 1, 'kW') + ' más' : 'E-202 fuera de servicio') : (R.incompleta ? 'condensa ' + pct(R.frac_agua) + ' del agua' : 'no condensa') },
        { etiqueta: 'Sale de E-201', valor: ok ? num(R.T_sal, 1) : 'sin dato', unidad: '°C', nota: 'se pide ' + trimN(p.Tsal, 1) + ' °C o menos', alerta: !ok || R.T_sal > p.Tsal + 0.05 },
        { etiqueta: 'Retorno del agua', valor: isFinite(R.T_ret) ? num(R.T_ret, 1) : 'sin dato', unidad: '°C', nota: 'de torre; límite de 45 °C', alerta: R.T_ret > 45 }
      ];
    },
    veredicto: function (r) {
      var R = r.cd, p = R.p;
      if (!okCd(R)) return { alerta: true, html: noCondensa(R) };
      if (R.T_ret > 45) return { alerta: true, html: 'El agua de torre vuelve a <b>' + T1(R.T_ret) + '</b>, sobre los 45 °C donde se incrusta: hace falta más caudal.' };
      if (R.T_sal > p.Tsal + 0.05) return { alerta: true, html: 'El condensado sale a <b>' + T1(R.T_sal) + '</b>, sobre los ' + T1(p.Tsal) + ' que pide el proceso' + (R.L_req ? ': el diseño pide ' + un(R.L_req, 2, 'm') + ' de tubo y hay ' + un(R.L_inst, 2, 'm') + '.' : '.') };
      var sobra = R.A_req ? R.A_inst / R.A_req - 1 : NaN;
      return { alerta: false, html: 'E-201 deja el condensado a <b>' + T1(R.T_sal) + '</b>, ' + un(p.Tsal - R.T_sal, 1, 'K') + ' bajo lo que pide el proceso' + (isFinite(sobra) && sobra > 0.02 ? ': tiene ' + pct(sobra) + ' más área de la que pide el diseño.' : '.') };
    },
    prediccion: {
      base: { cdLft: 8 }, llevar: { cdLft: 6 },
      pregunta: function (rb) { return 'Con tubos de 8 ft el condensado sale de E-201 a ' + T1(rb.cd.T_sal) + '. Si los tubos se acortan a 6 ft, ¿qué pasa con esa temperatura?'; },
      opciones: ['Sube varios grados', 'Baja', 'Casi no cambia'],
      instruccion: 'Escoja 6 ft en el largo de los tubos y mire el número del centro.',
      cumple: function (e) { return e.cdLft === 6; },
      correcta: function (rn, rb) { if (!okCd(rn.cd) || !okCd(rb.cd)) return 0; var d = rn.cd.T_sal - rb.cd.T_sal; return d > 1 ? 0 : (d < -1 ? 1 : 2); },
      explica: function (rn, rb) {
        var a = rb.cd, b = rn.cd; if (!okCd(a) || !okCd(b)) return 'Con estos datos E-201 no condensa todo en uno de los dos largos.';
        return 'Con 6 ft el condensado sale a ' + T1(b.T_sal) + '. La zona de condensación casi no cambia (' + un(a.op.z.Lc, 2, 'm') + ' y ' + un(b.op.z.Lc, 2, 'm') + '): lo que se acorta es el subenfriamiento, que pasa de ' + un(a.op.z.Ls, 2, 'm') + ' a ' + un(b.op.z.Ls, 2, 'm') + '.';
      }
    },
    figuras: [{ titulo: 'E-201 en corte', ancha: true, alt: 'E-201 en corte y el tren de condensación.', vistas: [corte, iso] },
      { titulo: 'E‑201', alt: 'Temperaturas a lo largo de E-201 y el diagnóstico.', vistas: [perfil, diag] }],
    calculo: function (r) {
      var R = r.cd, p = R.p, ok = okCd(R), z = ok ? R.op.z : null;
      var pasos = [
        { titulo: 'Cómo se lee el corte',
          texto: 'El vapor del extractor baja por los ' + R.Nt + ' tubos y el agua de torre sube por la coraza entre los deflectores, en contracorriente. Arriba condensa el agua sola, desde su rocío hasta la meseta, donde condensan juntos el agua y el aceite; abajo el condensado sigue bajando por la pared y se enfría. El gas que no condensa baja con el vapor a la cámara de abajo, que tiene el venteo, y el condensado baja por gravedad a E-202 y al florentino. El largo de cada zona sale del equipo: es el que llena el área de los tubos con el agua que lleva.',
          libro: [LIBRO_CD + '#sec-co-arrastre', 'Libro, sección 23.6'] },
        { titulo: 'El área instalada',
          texto: 'Los tubos de ¾ in, BWG 16, tienen 19,05 mm por fuera. El área es la de todos los tubos con el largo de catálogo que se escogió.',
          ec: 'A = N_t\\,\\pi\\,d_o\\,L',
          num: 'A = ' + R.Nt + ' \\times \\pi \\times 0{,}01905 \\times ' + kn(R.L_inst || 0, 3) + ' = ' + kn(R.A_inst || 0, 2) + '\\ \\mathrm{m^2}',
          libro: [LIBRO_CD + '#exm-co-e201', 'Libro, ejemplo 23.3'] }
      ];
      if (ok) pasos.push(
        { titulo: 'La salida que da el equipo',
          texto: 'El libro diseña: con la salida que se pide, busca el área. Aquí el equipo ya está: el simulador busca la temperatura de salida del condensado con la que las dos zonas llenan justo el área instalada, cada una con su diferencia media logarítmica y su U.',
          ec: 'A_c + A_s = \\frac{\\dot Q_c}{U_c\\,\\Delta T_{lm,c}} + \\frac{\\dot Q_s}{U_s\\,\\Delta T_{lm,s}} = A',
          num: '\\frac{' + kn(z.Q_cond * 1000, 0) + '}{' + kn(z.Uc, 0) + ' \\times ' + kn(z.dT_cond, 2) + '} + \\frac{' + kn(z.Q_sub * 1000, 0) + '}{' + kn(z.Us, 0) + ' \\times ' + kn(z.dT_sub, 2) + '} = ' + kn(z.Ac, 2) + ' + ' + kn(z.As, 2) + ' = ' + kn(z.A, 2) + '\\ \\mathrm{m^2}',
          res: 'Con esa área el condensado sale a ' + T1(R.T_sal) + '.' + (R.tope ? ' Sale casi a la temperatura del agua de torre: el condensador tiene área de sobra.' : ''),
          fuente: 'La operación del equipo instalado es del simulador; las dos zonas y sus correlaciones son las del libro.', libro: [LIBRO_HX + '#eq-hx-mldt', 'Libro, ecuación 22.1'] },
        { titulo: 'El agua de torre',
          texto: 'Toda la carga de E-201 la lleva el agua de torre; con su caudal, el balance da la temperatura a la que vuelve.',
          ec: 'T_{ret} = T_{cw} + \\frac{\\dot Q}{\\dot m_{cw}\\,c_p}',
          num: 'T_{ret} = ' + kn(p.Tcw, 1) + ' + \\frac{' + kn(R.Q * 1000, 0) + '}{' + kn(R.m_cw, 2) + ' \\times ' + kn(R.op.cp, 0) + '} = ' + kn(R.T_ret, 1) + '\\ \\mathrm{^\\circ C}',
          res: 'El capítulo 22 nunca devuelve el agua de torre por encima de 45 °C, donde precipitan las sales.',
          fuente: 'El agua sale de las tablas de IAPWS-95 hechas con el mismo paquete del libro.', libro: [LIBRO_HX + '#sec-hx-idea', 'Libro, sección 22.1'] });
      else pasos.push({ titulo: 'Cuando no condensa todo', texto: noCondensa(R) + ' Cuando el área no alcanza ni para condensar, el simulador trata E-201 como una sola zona con el U de la condensación; ese cálculo es del simulador.', libro: [LIBRO_CD + '#sec-co-arrastre', 'Libro, sección 23.6'] });
      return { intro: 'E-201 es un condensador vertical de tubos y coraza: el vapor del arrastre condensa adentro de los tubos y el agua de torre corre por la coraza. El cálculo responde a qué temperatura sale el condensado con el equipo que hay.',
        pasos: pasos, libro: [[LIBRO_CD + '#sec-co-arrastre', 'Sección 23.6, El condensador del arrastre de vapor'], [LIBRO_CD + '#exm-co-e201', 'Ejemplo 23.3, E-201 y E-202']] };
    }
  };
})();

/* ---------- 2. El camino del vapor ---------- */
var CD_VAPOR = (function () {
  var S = {};
  var curva = {
    titulo: 'La curva de condensación', ancha: true, tipo: 'svg', vista: [420, 366],
    alt: 'Temperatura del vapor contra el calor retirado desde el rocío: el tramo en que condensa el agua sola, la meseta donde condensan juntos el agua y el aceite y el subenfriamiento, con las rectas del agua de torre y del agua de servicios.',
    montar: function (g) { S.g = g; },
    poner: function (r) {
      var g = S.g, R = r.cd, c = R.c0, p = R.p, ok = okCd(R); vaciar(g);
      var cur = ok ? R.curva : CDM.curva(c, Math.min(c.T3 - 5, Math.max(p.Tcw + 1, 20)));
      var Qmax = cur[cur.length - 1].Q, Tlo = ok ? Math.min(R.T_flor, p.Tcw, R.e202 ? p.e202.Tsw : 99) - 2 : p.Tcw - 2;
      var a = ejes(g, { x0: 52, x1: 404, y0: 40, y1: 318, xmin: 0, xmax: Math.ceil(Qmax / 100) * 100, ymin: Math.floor(Tlo / 10) * 10, ymax: Math.ceil((R.T_rocio + 3) / 10) * 10, xt: 'calor retirado desde el rocío, kW', yt: 'temperatura, °C' });
      var Qa = c.zonas.agua_sola, Qm = Qa + c.zonas.meseta;
      el('rect', { x: a.X(0), y: 40, width: a.X(Qa) - a.X(0), height: 278, fill: CAL_C, opacity: 0.55 }, g);
      el('rect', { x: a.X(Qa), y: 40, width: Math.max(2, a.X(Qm) - a.X(Qa)), height: 278, fill: C.aceite }, g);
      linea(g, cur.map(function (q) { return [a.X(q.Q), a.Y(q.T)]; }), CAL, 2.8, { 'clip-path': a.clip });
      if (ok) {
        linea(g, [[a.X(0), a.Y(R.T_ret)], [a.X(R.Q), a.Y(p.Tcw)]], FRI, 2.4, { 'clip-path': a.clip });
        el('line', { x1: a.X(R.Q), x2: a.X(R.Q), y1: 40, y2: 318, stroke: C.guia, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, g);
        rotulo(g, a.X(R.Q) - 6, 300, 'sale de E-201', 'f-ts', 'end');
        if (R.e202) linea(g, [[a.X(R.Q), a.Y(R.e202.T_agua_sale)], [a.X(R.Q + R.e202.Q / 1000), a.Y(p.e202.Tsw)]], SERV, 2.4, { 'clip-path': a.clip, 'stroke-dasharray': '6 3' });
        rotulo(g, a.X(R.Q * 0.55), a.Y(R.T_ret + (p.Tcw - R.T_ret) * 0.55) + 22, 'agua de torre', 'f-v f-azul', 'middle');
      }
      rotulo(g, Math.max(58, a.X(Qa * 0.5) - 40), a.Y(R.T_rocio) - 10, 'el agua condensa sola', 'f-v');
      rotulo(g, a.X(Qa) - 8, a.Y(R.T3) + 26, 'meseta, ' + T2(R.T3), 'f-v', 'end');
    }
  };
  var tramos = {
    titulo: 'La carga de cada tramo', tipo: 'svg', vista: [380, 366],
    alt: 'Barras con el calor de cada tramo del camino del vapor: el agua que condensa sola, la meseta, el subenfriamiento en E-201 y el subenfriamiento en E-202, con su parte del total.',
    montar: function (g) { S.g2 = g; },
    poner: function (r) {
      var g = S.g2, R = r.cd, c = R.c0, ok = okCd(R); vaciar(g);
      var bars = [['El agua sola', c.zonas.agua_sola, CAL], ['La meseta', c.zonas.meseta, ACE]];
      if (ok) bars.push(['Subenfriamiento en E-201', R.Q - c.zonas.agua_sola - c.zonas.meseta, CAL_M]);
      if (ok && R.e202) bars.push(['Subenfriamiento en E-202', R.e202.Q / 1000, SERV]);
      var tot = bars.reduce(function (s, b) { return s + b[1]; }, 0), X0 = 20, X1 = 360, x = X0;
      tx(g, X0, 26, 'del vapor que llega al florentino: ' + un(tot, 0, 'kW'), 'f-t');
      bars.forEach(function (b) { var w = (X1 - X0) * b[1] / tot; el('rect', { x: x, y: 40, width: Math.max(w, 1), height: 34, fill: b[2] }, g); x += w; });
      bars.forEach(function (b, k) {
        var y = 106 + k * 46;
        el('rect', { x: X0, y: y - 12, width: 14, height: 14, fill: b[2] }, g);
        tx(g, X0 + 22, y, b[0], 'f-v');
        tx(g, X0 + 22, y + 19, un(b[1], b[1] < 100 ? 1 : 0, 'kW') + ', ' + pct(b[1] / tot, b[1] / tot < 0.1 ? 1 : 0) + ' del total', 'f-ts');
      });
      var y0 = 106 + bars.length * 46 + 6;
      tx(g, X0, y0, 'Rocío del agua: ' + T2(R.T_rocio) + '; el agua pura, ' + T2(c.T_rocio_sin), 'f-ts');
      tx(g, X0, y0 + 20, 'Aceite en el vapor de equilibrio: ' + num(c.ratio_eq / (R.p.mL / R.p.mw), 0) + ' veces el de la planta', 'f-ts');
      tx(g, X0, y0 + 40, 'Sobrecalentamiento: ' + pct(c.desob_frac, 1) + ' de la carga latente', 'f-ts');
    }
  };
  return {
    id: 'vapor', titulo: 'El camino del vapor', corto: 'Vapor', _eq: 'cd',
    pregunta: '¿Dónde condensa el agua y dónde condensa el aceite?',
    controles: ['cdOil', 'cdSitio', 'cdMw'], mas: ['cdTcw'], datos: ['cdOil', 'cdSitio', 'cdMw'],
    kpis: function (r) {
      var R = r.cd, c = R.c0;
      return [
        { etiqueta: 'Rocío del agua', valor: num(R.T_rocio, 2), unidad: '°C', nota: 'el agua pura, ' + T2(c.T_rocio_sin) },
        { etiqueta: 'Meseta', valor: num(R.T3, 2), unidad: '°C', nota: 'agua y aceite juntos, ' + (R.p.P > 90 ? 'a nivel del mar' : 'en Bogotá') },
        { etiqueta: 'Agua sola', valor: num(100 * c.frac_sola, 1), unidad: '%', nota: 'condensa antes de la meseta, ' + un(c.agua_sola_kg_h, 0, 'kg/h') }
      ];
    },
    veredicto: function (r) {
      var R = r.cd, c = R.c0;
      return { alerta: !R.fisico, html: R.fisico ? 'El agua condensa sola en <b>' + un(R.T_rocio - R.T3, 2, 'K') + '</b>, entre su rocío y la meseta; el aceite espera la meseta para condensar, con el último ' + pct(1 - c.frac_sola, 1) + ' del agua.' : noCondensa(R) };
    },
    prediccion: {
      base: { cdSitio: 'bog' }, llevar: { cdSitio: 'mar' },
      pregunta: function (rb) { return 'En Bogotá la meseta está a ' + T2(rb.cd.T3) + '. Si la planta estuviera a nivel del mar, ¿qué pasa con la meseta?'; },
      opciones: ['Sube', 'Baja', 'No cambia'],
      instruccion: 'Escoja «Nivel del mar» en el sitio de la planta y mire el número del centro.',
      cumple: function (e) { return e.cdSitio === 'mar'; },
      correcta: function (rn, rb) { var d = rn.cd.T3 - rb.cd.T3; return d > 0.05 ? 0 : (d < -0.05 ? 1 : 2); },
      explica: function (rn, rb) { return 'A nivel del mar la meseta sube a ' + T2(rn.cd.T3) + ': las presiones de vapor del agua y del limoneno tienen que sumar 101,3 kPa en lugar de 73,7, y eso pide más temperatura. El vapor, más denso, entra a los mismos tubos más despacio (' + un(rn.cd.v_entrada, 1, 'm/s') + ' contra ' + un(rb.cd.v_entrada, 1, 'm/s') + ').'; }
    },
    figuras: [curva, tramos],
    calculo: function (r) {
      var R = r.cd, c = R.c0, p = R.p;
      return {
        intro: 'El vapor del arrastre lleva agua y un poco de aceite, que no se mezclan como líquidos. El cálculo sigue al vapor mientras se enfría: dónde empieza a condensar el agua, dónde condensa el aceite y cuánto calor sale en cada tramo.',
        pasos: [
          { titulo: 'El rocío del agua',
            texto: 'El agua empieza a condensar donde su presión de vapor iguala su presión parcial en el vapor, que es la presión del sitio por la fracción de agua.',
            ec: 'p_{agua} = (1 - y_L)\\,P \\qquad p_{v,agua}(T_{rocío}) = p_{agua}',
            num: 'p_{agua} = (1 - ' + kn(c.yL, 5) + ') \\times ' + kn(p.P, 1) + ' = ' + kn((1 - c.yL) * p.P, 2) + '\\ \\mathrm{kPa} \\\\ T_{rocío} = ' + kn(R.T_rocio, 2) + '\\ \\mathrm{^\\circ C}',
            fuente: 'La presión de vapor del agua sale de las tablas de IAPWS-95.', libro: [LIBRO_CD + '#exm-co-camino', 'Libro, ejemplo 23.2'] },
          { titulo: 'La meseta',
            texto: 'Con los dos líquidos presentes, cada uno pone su presión de vapor; condensan juntos a la temperatura en que las dos suman la presión del sitio.',
            ec: 'p_{v,agua}(T) + p_{v,aceite}(T) = P',
            num: kn(c.pw3, 2) + ' + ' + kn(c.pL3, 2) + ' = ' + kn(p.P, 1) + '\\ \\mathrm{kPa} \\qquad T = ' + kn(R.T3, 2) + '\\ \\mathrm{^\\circ C}',
            fuente: 'La presión de vapor del limoneno sale de la ecuación de Antoine del capítulo 12: log₁₀ p = 7,49358 − 1936,23/(T + 244,4), con p en mmHg y T en °C.', libro: [LIBRO_CD + '#sec-co-arrastre', 'Libro, sección 23.6'] },
          { titulo: 'El calor de cada tramo',
            texto: 'El calor del tramo del agua sola es el latente del agua que condensa y el calor sensible del vapor que se enfría; en la meseta condensan el resto del agua y todo el aceite, con el latente del limoneno de Clausius y Clapeyron.',
            ec: '\\dot Q = \\dot Q_{agua\\,sola} + \\dot Q_{meseta} + \\dot Q_{sub}',
            num: '\\dot Q_{agua\\,sola} = ' + kn(c.zonas.agua_sola, 1) + '\\ \\mathrm{kW} \\qquad \\dot Q_{meseta} = ' + kn(c.zonas.meseta, 1) + '\\ \\mathrm{kW}',
            res: 'Condensan solos ' + un(c.agua_sola_kg_h, 0, 'kg/h') + ' de agua; en la meseta, ' + un(c.agua_meseta_kg_h, 1, 'kg/h') + ' de agua y ' + un(p.mL, 1, 'kg/h') + ' de aceite. El latente del limoneno vale ' + un(c.dhv3 / 1000, 0, 'kJ/kg') + '.',
            fuente: 'La curva es la del equilibrio, como condensación integral: el líquido se queda con el vapor del que salió.', libro: [LIBRO_CD + '#exm-co-camino', 'Libro, ejemplo 23.2'] },
          { titulo: 'El sobrecalentamiento',
            texto: 'El vapor de 5 bara estrangulado llega con algo de sobrecalentamiento. Es poco frente al latente y va con la zona de condensación, la regla que sigue el capítulo 23.',
            num: '\\dot Q_{desob} = ' + kn(c.desob, 1) + '\\ \\mathrm{kW} = ' + kn(100 * c.desob_frac, 1) + '\\ \\%\\ \\text{del latente}',
            libro: [LIBRO_CD + '#exm-co-camino', 'Libro, ejemplo 23.2'] }
        ],
        libro: [[LIBRO_CD + '#exm-co-camino', 'Ejemplo 23.2, la condensación del agua y la del aceite'], [LIBRO_CD + '#sec-co-arrastre', 'Sección 23.6, El condensador del arrastre de vapor']]
      };
    }
  };
})();

/* ---------- 3. Las dos zonas ---------- */
var CD_ZONAS = (function () {
  var S = {};
  var zonas = {
    titulo: 'Las zonas sobre la curva', ancha: true, tipo: 'svg', vista: [420, 366],
    alt: 'La curva de condensación dentro de E-201 con la recta del agua de torre, partida en la zona de condensación y la de subenfriamiento, con las diferencias de temperatura de sus extremos y la media logarítmica de cada una.',
    montar: function (g) { S.g = g; },
    poner: function (r) {
      var g = S.g, R = r.cd, p = R.p; vaciar(g);
      if (!okCd(R)) { mensaje(g, 420, 366, noCondensa(R)); return; }
      var z = R.op.z, cur = R.curva.filter(function (q) { return q.Q <= R.Q + 1e-6; });
      var a = ejes(g, { x0: 52, x1: 404, y0: 40, y1: 318, xmin: 0, xmax: Math.ceil(R.Q / 100) * 100, ymin: Math.floor((p.Tcw - 2) / 10) * 10, ymax: Math.ceil((R.T_rocio + 3) / 10) * 10, xt: 'calor retirado en E-201, kW', yt: 'temperatura, °C' });
      var xq = a.X(z.Q_cond);
      el('rect', { x: a.X(0), y: 40, width: xq - a.X(0), height: 278, fill: CAL_C, opacity: 0.45 }, g);
      el('line', { x1: xq, x2: xq, y1: 40, y2: 318, stroke: C.tinta, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, g);
      linea(g, cur.map(function (q) { return [a.X(q.Q), a.Y(q.T)]; }).concat([[a.X(R.Q), a.Y(R.T_sal)]]), CAL, 2.8, { 'clip-path': a.clip });
      linea(g, [[a.X(0), a.Y(R.T_ret)], [a.X(R.Q), a.Y(p.Tcw)]], FRI, 2.4, { 'clip-path': a.clip });
      var flecha = function (x, y1, y2, t, izq) { el('line', { x1: x, x2: x, y1: a.Y(y1), y2: a.Y(y2), stroke: C.tinta, 'stroke-width': 1.4 }, g); rotulo(g, izq ? x - 6 : x + 6, (a.Y(y1) + a.Y(y2)) / 2 + 5, t, 'f-v', izq ? 'end' : 'start'); };
      flecha(a.X(0) + 10, R.T_rocio, R.T_ret, un(z.dTc1, 1, 'K'));
      flecha(xq - 10, R.T3, z.Tw1, un(z.dTc2, 1, 'K'), true);
      flecha(a.X(R.Q) - 10, R.T_sal, p.Tcw, un(z.dTs2, 1, 'K'), true);
      rotulo(g, (a.X(0) + xq) / 2, a.Y(R.T_rocio) + 32, 'condensación, ΔTml ' + un(z.dT_cond, 1, 'K'), 'f-ts', 'middle');
      rotulo(g, 400, 62, 'subenfriamiento, ΔTml ' + un(z.dT_sub, 1, 'K'), 'f-ts', 'end');
    }
  };
  var tabla = {
    titulo: 'Zona por zona', tipo: 'html',
    alt: 'Tabla con el calor, las temperaturas, las diferencias de los extremos, la media logarítmica, el U, el área y el largo de cada zona de E-201, y el diseño del capítulo 23 con los mismos tubos.',
    montar: function (div) { S.d = div; },
    poner: function (r) {
      var R = r.cd, p = R.p;
      if (!okCd(R)) { pintar(S.d, '<p class="tb-nota">' + esc(noCondensa(R)) + '</p>'); return; }
      var z = R.op.z, bal = R.Q / (z.Q_cond / z.dT_cond + z.Q_sub / z.dT_sub), una = CDM.lmtd(R.T_rocio - R.T_ret, R.T_sal - p.Tcw);
      var fila = function (n, a, b, c) { return '<tr><th scope="row">' + n + '</th><td>' + a + '</td><td>' + b + '</td><td>' + c + '</td></tr>'; };
      var h = '<table class="tb"><thead><tr><th></th><th>Condensación</th><th>Subenfriamiento</th><th>E‑201</th></tr></thead><tbody>' +
        fila('Q̇, kW', num(z.Q_cond, 0), num(z.Q_sub, 1), num(R.Q, 0)) +
        fila('ΔT de los extremos, K', num(z.dTc1, 1) + ' y ' + num(z.dTc2, 1), num(z.dTs1, 1) + ' y ' + num(z.dTs2, 1), '') +
        fila('ΔTml, K', num(z.dT_cond, 2), num(z.dT_sub, 2), num(bal, 2)) +
        fila('U, W/(m²·K)', num(z.Uc, 0), num(z.Us, 0), num(R.U_medio, 0)) +
        fila('Área, m²', num(z.Ac, 2), num(z.As, 2), num(z.A, 2)) +
        fila('Largo de tubo, m', num(z.Lc, 2), num(z.Ls, 2), num(z.L, 2)) + '</tbody></table>';
      h += '<p class="tb-nota">Una sola ΔTml, de punta a punta, daría ' + un(una, 1, 'K') + ' y pediría ' + m2(R.Q * 1e3 / (R.U_medio * una)) + '. La capa de limoneno (Silver, Bell y Ghaly) suma ' + pct(R.sbg.aumento, 1) + ' de área en el tramo del agua sola.</p>';
      if (R.dis) {
        var d = R.dis, over = R.A_inst / d.A - 1;
        h += '<p class="tb-t">El diseño del capítulo 23 con estos tubos</p>' + ficha([
          ['Agua de torre', un(R.dis_agua.m3_h, 1, 'm³/h') + ', de ' + T1(p.Tcw) + ' a ' + T1(p.Tret)],
          ['U de las zonas', num(d.Uc, 0) + ' y ' + un(d.Us, 0, 'W/(m²·K)')],
          ['Área', m2(d.Ac) + ' + ' + m2(d.As) + ' = ' + m2(d.A)],
          ['Largo', un(d.L, 2, 'm') + (R.L_pref ? ', ' + num(R.L_pref / 0.3048, 0) + NB + 'ft de catálogo' : ', más de 24 ft')],
          ['El equipo instalado', m2(R.A_inst) + ', ' + signo(over) + ' de área']]);
      } else h += '<p class="tb-nota">Con la salida que se pide y lo que sube el agua, las temperaturas se cruzan en una de las zonas: el diseño no es posible. Suba la salida pedida a E-201 o baje lo que sube el agua.</p>';
      pintar(S.d, h);
    }
  };
  return {
    id: 'zonas', titulo: 'Las dos zonas', corto: 'Zonas', _eq: 'cd',
    pregunta: '¿Cuánto tubo ocupa cada zona y cuánto pide el diseño del libro?',
    controles: ['cdNt', 'cdLft', 'cdSub'], mas: ['cdTsal', 'cdRise', 'cdQcw'], datos: ['cdNt', 'cdLft', 'cdTsal', 'cdRise'],
    info: function (r) { var R = r.cd; return 'El vapor entra a ' + un(R.v_entrada, 1, 'm/s') + '; a 30 m/s serían ' + R.Nt30 + ' tubos.' + (R.g ? ' Coraza de ' + un(R.g.Ds * 1000, 0, 'mm') + '.' : ''); },
    kpis: function (r) {
      var R = r.cd, ok = okCd(R);
      return [
        { etiqueta: 'Zona de arriba', valor: ok ? num(R.op.z.Lc, 2) : 'sin dato', unidad: 'm', nota: ok ? 'condensación, U = ' + un(R.op.z.Uc, 0, 'W/(m²·K)') : 'condensación' },
        { etiqueta: 'Zona de abajo', valor: ok ? num(R.op.z.Ls, 2) : 'sin dato', unidad: 'm', nota: ok ? 'subenfriamiento, U = ' + un(R.op.z.Us, 0, 'W/(m²·K)') : 'subenfriamiento' },
        { etiqueta: 'Largo del diseño', valor: R.L_req ? num(R.L_req, 2) : 'sin dato', unidad: 'm', nota: R.L_inst ? 'hay ' + un(R.L_inst, 2, 'm') : '', alerta: !!R.L_req && R.L_inst < R.L_req - 1e-6 }
      ];
    },
    veredicto: function (r) {
      var R = r.cd;
      if (!okCd(R)) return { alerta: true, html: noCondensa(R) };
      if (!R.dis) return { alerta: true, html: 'Con lo que pide el proceso las temperaturas se cruzan: el diseño del libro no es posible con estos tubos.' };
      var over = R.A_inst / R.dis.A - 1;
      return { alerta: over < -0.005, html: over >= -0.005 ? 'El diseño pide <b>' + m2(R.dis.A) + '</b> y hay ' + m2(R.A_inst) + ': el área de más alarga el subenfriamiento, no la condensación.' : 'El diseño pide <b>' + m2(R.dis.A) + '</b> y solo hay ' + m2(R.A_inst) + ': el condensado sale más caliente de lo que se pide.' };
    },
    prediccion: {
      base: { cdSub: 'pelicula' }, llevar: { cdSub: 'charco' },
      pregunta: function (rb) { return 'Con la película que baja, el condensado sale a ' + (okCd(rb.cd) ? T1(rb.cd.T_sal) : 'sin dato') + '. Si el subenfriamiento se calcula con el charco, 200 W/(m²·K), ¿qué pasa con la salida?'; },
      opciones: ['Sube', 'Baja', 'No cambia'],
      instruccion: 'Escoja «Charco, cota baja» en el subenfriamiento y mire el número de la izquierda y el veredicto.',
      cumple: function (e) { return e.cdSub === 'charco'; },
      correcta: function (rn, rb) { if (!okCd(rn.cd) || !okCd(rb.cd)) return 0; var d = rn.cd.T_sal - rb.cd.T_sal; return d > 0.1 ? 0 : (d < -0.1 ? 1 : 2); },
      explica: function (rn, rb) { var a = rb.cd, b = rn.cd; if (!okCd(a) || !okCd(b)) return 'Con estos datos E-201 no condensa todo.'; return 'Con el charco el condensado sale a ' + T1(b.T_sal) + ': el U del subenfriamiento baja de ' + num(a.op.z.Us, 0) + ' a ' + un(b.op.z.Us, 0, 'W/(m²·K)') + ' y la misma área enfría menos. Por eso E-201 deja sus tubos abiertos, sin nivel, y el condensado sigue bajando como película.'; }
    },
    figuras: [zonas, tabla],
    calculo: function (r) {
      var R = r.cd, p = R.p, ok = okCd(R);
      if (!ok) return { intro: 'Las dos zonas solo existen si E-201 condensa todo.', pasos: [{ titulo: 'Sin zonas', texto: noCondensa(R), libro: [LIBRO_CD + '#exm-co-e201', 'Libro, ejemplo 23.3'] }], libro: [[LIBRO_CD + '#exm-co-e201', 'Ejemplo 23.3, E-201 y E-202']] };
      var z = R.op.z, una = CDM.lmtd(R.T_rocio - R.T_ret, R.T_sal - p.Tcw), bal = R.Q / (z.Q_cond / z.dT_cond + z.Q_sub / z.dT_sub), sb = R.sbg;
      var pasos = [
        { titulo: 'La diferencia media de cada zona',
          texto: 'Casi toda la carga sale a pocos kelvin del rocío y el resto baja muchos grados en el subenfriamiento. Una sola media logarítmica de punta a punta no sirve: cada zona lleva la suya, con las temperaturas de sus extremos.',
          ec: '\\Delta T_{lm} = \\frac{\\Delta T_1 - \\Delta T_2}{\\ln(\\Delta T_1/\\Delta T_2)}',
          num: '\\Delta T_{lm,c} = \\frac{' + kn(z.dTc1, 2) + ' - ' + kn(z.dTc2, 2) + '}{\\ln(' + kn(z.dTc1, 2) + '/' + kn(z.dTc2, 2) + ')} = ' + kn(z.dT_cond, 2) + '\\ \\mathrm{K} \\\\ \\Delta T_{lm,s} = \\frac{' + kn(z.dTs1, 2) + ' - ' + kn(z.dTs2, 2) + '}{\\ln(' + kn(z.dTs1, 2) + '/' + kn(z.dTs2, 2) + ')} = ' + kn(z.dT_sub, 2) + '\\ \\mathrm{K}',
          libro: [LIBRO_HX + '#eq-hx-mldt', 'Libro, ecuación 22.1'] },
        { titulo: 'El área de las dos zonas',
          texto: 'Cada zona tiene su U, y el área de E-201 es la suma. El largo de cada zona es el que da su área con los tubos que hay.',
          ec: 'A = \\frac{\\dot Q_c}{U_c\\,\\Delta T_{lm,c}} + \\frac{\\dot Q_s}{U_s\\,\\Delta T_{lm,s}} \\qquad L_z = \\frac{A_z}{N_t\\,\\pi\\,d_o}',
          num: 'A = \\frac{' + kn(z.Q_cond * 1000, 0) + '}{' + kn(z.Uc, 0) + ' \\times ' + kn(z.dT_cond, 2) + '} + \\frac{' + kn(z.Q_sub * 1000, 0) + '}{' + kn(z.Us, 0) + ' \\times ' + kn(z.dT_sub, 2) + '} = ' + kn(z.A, 2) + '\\ \\mathrm{m^2} \\\\ L_c = ' + kn(z.Lc, 2) + '\\ \\mathrm{m} \\qquad L_s = ' + kn(z.Ls, 2) + '\\ \\mathrm{m}',
          res: 'Una sola media de punta a punta daría ' + un(una, 1, 'K') + ' contra los ' + un(bal, 1, 'K') + ' balanceados de las zonas: pediría ' + num(bal / una, 1) + ' veces el área.',
          libro: [LIBRO_CD + '#exm-co-e201', 'Libro, ejemplo 23.3'] },
        { titulo: 'La capa de limoneno',
          texto: 'El limoneno que se queda en el vapor mientras condensa el agua pone su propia resistencia frente a la película. Silver, Bell y Ghaly la suman con el calor sensible del vapor y su pendiente en la curva de condensación.',
          ec: '\\frac{1}{h_{ef}} = \\frac{1}{h} + \\frac{x\\,c_{p,v}}{h_v}\\,\\frac{dT}{d\\hat H_t}',
          num: '\\frac{A_{SBG}}{A} - 1 = ' + kn(100 * sb.aumento, 1) + '\\ \\% \\qquad h_{ef,\\,\\text{mín}} = ' + kn(sb.hcg_min, 0) + '\\ \\mathrm{W/(m^2\\,K)}',
          libro: [LIBRO_CD + '#eq-co-sbg', 'Libro, ecuación 23.13'] }
      ];
      if (R.dis) pasos.push({ titulo: 'El diseño del libro con estos tubos',
        texto: 'El ejemplo 23.3 va al revés: con la salida que pide el proceso y el agua que sube ' + trimN(p.Tret - p.Tcw, 1) + ' K, busca el caudal de agua, el área de cada zona y el largo. Las salidas de las demás escenas no salen de aquí: son las del equipo instalado.',
        ec: '\\dot m_{cw} = \\frac{\\dot Q}{c_p\\,(T_{ret} - T_{cw})}',
        num: '\\dot m_{cw} = \\frac{' + kn(R.c0.Q * 1000, 0) + '}{' + kn(R.dis_agua.cp, 0) + ' \\times ' + kn(p.Tret - p.Tcw, 1) + '} = ' + kn(R.dis_agua.kg_s, 2) + '\\ \\mathrm{kg/s} = ' + kn(R.dis_agua.m3_h, 1) + '\\ \\mathrm{m^3/h} \\\\ A = ' + kn(R.dis.A, 2) + '\\ \\mathrm{m^2} \\qquad L = ' + kn(R.dis.L, 2) + '\\ \\mathrm{m}',
        libro: [LIBRO_CD + '#exm-co-e201', 'Libro, ejemplo 23.3'] });
      return { intro: 'E-201 se parte en dos zonas en serie: arriba condensa el vapor y abajo se enfría el condensado. Cada una tiene su diferencia media y su U, y el área de los tubos alcanza para las dos.', pasos: pasos,
        libro: [[LIBRO_CD + '#exm-co-e201', 'Ejemplo 23.3, E-201 y E-202'], [LIBRO_HX + '#eq-hx-mldt', 'Ecuación 22.1, la diferencia media logarítmica'], [LIBRO_CD + '#eq-co-sbg', 'Ecuación 23.13, Silver, Bell y Ghaly']] };
    }
  };
})();

/* ---------- 4. El subenfriador E-202 ---------- */
var CD_E202 = (function () {
  var S = {};
  var eps = {
    titulo: 'La efectividad de E‑202', ancha: true, tipo: 'svg', vista: [420, 366],
    alt: 'Efectividad contra el número de unidades de transferencia en contracorriente, con las curvas de Cr igual a 0, 0,5 y 1 y el punto de E-202.',
    montar: function (g) { S.g = g; },
    poner: function (r) {
      var g = S.g, R = r.cd, e = R.e202, p = R.p; vaciar(g);
      if (!e) { aviso(g, 420, 366, p.e202.on ? ['E-202 no enfría', 'el agua de servicios llega más caliente que el condensado'] : (okCd(R) ? ['E-202 está fuera de servicio', 'el condensado va directo al florentino'] : ['Sin condensado que enfriar', 'E-201 no condensa todo'])); return; }
      var xmax = Math.max(4, Math.ceil(e.NTU * 1.3)), a = ejes(g, { x0: 52, x1: 404, y0: 40, y1: 318, xmin: 0, xmax: xmax, ymin: 0, ymax: 1, xt: 'NTU = UA/Cmín', yt: 'efectividad ε', dy: 0.2 });
      var cc = function (n, cr) { var ex = Math.exp(-n * (1 - cr)); return Math.abs(cr - 1) < 1e-9 ? n / (1 + n) : (1 - ex) / (1 - cr * ex); };
      [0, 0.5, 1].forEach(function (cr) {
        var pts = []; for (var k = 0; k <= 80; k++) { var n = xmax * k / 80; pts.push([a.X(n), a.Y(cc(n, cr))]); }
        linea(g, pts, C.eje, 1.4); rotulo(g, pts[64][0] + 4, pts[64][1] + 18, 'Cr ' + num(cr, 1), 'f-ts');
      });
      var pts = []; for (var k = 0; k <= 80; k++) { var n = xmax * k / 80; pts.push([a.X(n), a.Y(cc(n, e.Cr))]); }
      linea(g, pts, FRI, 2.8);
      punto(g, a.X(e.NTU), a.Y(e.eps), true);
      rotulo(g, a.X(e.NTU) + 10, a.Y(e.eps) + 24, 'NTU ' + num(e.NTU, 2) + ', ε ' + num(e.eps, 3), 'f-v');
    }
  };
  var tabla = {
    titulo: 'Los pares de tubos', tipo: 'html',
    alt: 'Ficha de E-202 instalado y tabla con tres pares de tubos: U, área, horquillas, caída del condensado, Reynolds del ánulo y si cumplen.',
    montar: function (div) { S.d = div; },
    poner: function (r) {
      var R = r.cd, p = R.p, e = R.e202, h = '';
      if (e) h += '<p class="tb-t">E-202 instalado</p>' + ficha([
        ['Equipo', M.PAR_TXT[p.e202.par] + ', ' + p.e202.nh + ' horquillas, ' + un(e.A, 2, 'm²')],
        ['U', un(e.U, 0, 'W/(m²·K)')],
        ['Condensado', 'h ' + num(e.h_tubo, 0) + ', Re ' + num(e.Re_tubo, 0) + ', ' + un(e.v_tubo, 2, 'm/s')],
        ['Ánulo', 'h ' + num(e.h_anulo, 0) + ', Re ' + num(e.Re_anulo, 0) + ', ' + e.reg_anulo],
        ['C del condensado y del agua', num(e.Cc, 0) + ' y ' + un(e.Cw, 0, 'W/K')],
        ['El condensado', T1(R.T_sal) + ' → ' + T1(e.T_sale) + ', ' + un(e.Q / 1000, 1, 'kW')],
        ['El agua de servicios', T1(p.e202.Tsw) + ' → ' + T1(e.T_agua_sale)],
        ['Caídas', 'condensado ' + kPa(e.dp_tubo) + ', ánulo ' + kPa(e.dp_anulo)]]);
      var ds = R.e202_dis;
      if (ds) {
        var best = null; ds.forEach(function (d, i) { if (d.cumple && (best == null || d.nh < ds[best].nh)) best = i; });
        h += '<p class="tb-t">El diseño con cada par, de ' + T1(p.Tsal) + ' a ' + T1(p.e202.Tflor) + '</p><table class="tb"><thead><tr><th>Par, in</th><th>U</th><th>Horq.</th><th>Caída</th><th>Re ánulo</th></tr></thead><tbody>' +
          ds.map(function (d, i) { return '<tr' + (i === best ? ' class="esc"' : '') + '><th scope="row">' + M.PAR_TXT[i].replace(' in', '') + '</th><td>' + num(d.U, 0) + '</td><td>' + d.nh + '</td><td' + (d.dp_tubo > 6894.76 ? ' class="al"' : '') + '>' + kPa(d.dp_tubo) + '</td><td>' + num(d.Re_anulo, 0) + '</td></tr>'; }).join('') + '</tbody></table>' +
          '<p class="tb-nota">' + (best != null ? 'De los que no pierden más de 1 psi y llevan el ánulo turbulento, el de menos horquillas es el de ' + M.PAR_TXT[best] + '. ' : 'Ningún par cumple las dos reglas. ') + 'El agua de servicios que pide el diseño: ' + un(ds[0].m3_h, 2, 'm³/h') + '.</p>';
      } else if (!p.e202.on) h += '<p class="tb-nota">E-202 está fuera de servicio. Los tres pares y el agua de servicios que pide su diseño aparecen al ponerlo en servicio.</p>';
      else h += '<p class="tb-nota">Con lo que pide el proceso el diseño de E-202 no es posible: la salida de E-201 menos el acercamiento tiene que quedar sobre el agua de servicios, y el florentino entre las dos.</p>';
      pintar(S.d, h);
    }
  };
  return {
    id: 'e202', titulo: 'El subenfriador E‑202', corto: 'E‑202', _eq: 'cd',
    pregunta: '¿A qué temperatura llega el condensado al florentino?',
    controles: ['cdE202', 'cdPar', 'cdNh', 'cdQsw'], mas: ['cdTsw', 'cdTflor', 'cdAprox'], datos: ['cdPar', 'cdNh', 'cdQsw', 'cdTsw'],
    info: function (r) { var R = r.cd, ds = R.e202_dis; return R.p.e202.on ? (R.e202 ? 'Área de E-202: ' + m2(R.e202.A) + '.' : '') + (ds ? ' Su diseño pide ' + ds[R.p.e202.par].nh + ' horquillas con este par.' : '') : 'E-202 está fuera de servicio.'; },
    kpis: function (r) {
      var R = r.cd, e = R.e202, p = R.p, ok = okCd(R);
      return [
        { etiqueta: 'Llega al florentino', valor: ok ? num(R.T_flor, 1) : 'sin dato', unidad: '°C', nota: 'se pide ' + trimN(p.e202.Tflor, 1) + ' °C o menos', alerta: !ok || R.T_flor > p.e202.Tflor + 0.05 },
        { etiqueta: 'Efectividad', valor: e ? num(e.eps, 3) : (p.e202.on ? 'sin dato' : '—'), nota: e ? 'ε, con NTU ' + num(e.NTU, 2) + ' y Cr ' + num(e.Cr, 2) : (p.e202.on ? '' : 'E‑202 fuera de servicio') },
        { etiqueta: 'Caída del condensado', valor: e ? num(e.dp_tubo / 1000, 2) : (p.e202.on ? 'sin dato' : '—'), unidad: e ? 'kPa' : '', nota: e ? 'baja por gravedad: 1 psi como máximo' : (p.e202.on ? '' : 'E‑202 fuera de servicio'), alerta: !!e && e.dp_tubo > 6894.76 }
      ];
    },
    veredicto: function (r) {
      var R = r.cd, e = R.e202, p = R.p;
      if (!okCd(R)) return { alerta: true, html: noCondensa(R) };
      if (!p.e202.on) return { alerta: R.T_flor > p.e202.Tflor + 0.05, html: 'Sin E-202 el condensado llega al florentino a <b>' + T1(R.T_flor) + '</b>, con ' + pct(R.cabeza, 2) + ' de limoneno en el espacio de cabeza.' };
      if (!e) return { alerta: true, html: 'El agua de servicios llega más caliente que el condensado: E-202 no lo enfría.' };
      if (e.dp_tubo > 6894.76) return { alerta: true, html: 'El condensado pierde <b>' + kPa(e.dp_tubo) + '</b> en E-202, más de 1 psi: bajando por gravedad no pasa.' };
      if (R.T_flor > p.e202.Tflor + 0.05) return { alerta: true, html: 'El condensado llega al florentino a <b>' + T1(R.T_flor) + '</b>, sobre los ' + T1(p.e202.Tflor) + ' que pide el florentino.' };
      return { alerta: false, html: 'E-202 lleva el condensado de ' + T1(R.T_sal) + ' a <b>' + T1(R.T_flor) + '</b> con ' + un(e.dp_tubo / 1000, 2, 'kPa') + ' de caída, menos de 1 psi.' };
    },
    prediccion: {
      base: { cdE202: true, cdTsw: 15 }, llevar: { cdE202: true, cdTsw: 2 },
      pregunta: function (rb) { return 'Con agua de servicios a 15 °C el condensado llega al florentino a ' + (okCd(rb.cd) ? T1(rb.cd.T_flor) : 'sin dato') + '. Si el agua llega a 2 °C, 13 K más fría, ¿cuánto baja el condensado?'; },
      opciones: ['Casi los mismos 13 K', 'Baja, pero bastante menos de 13 K', 'Nada'],
      instruccion: 'Con E-202 en servicio, lleve la llegada del agua de servicios a 2 °C en «Más ajustes» y mire el número de la izquierda.',
      cumple: function (e) { return e.cdE202 === true && Math.abs(e.cdTsw - 2) < 0.01; },
      correcta: function (rn, rb) { if (!okCd(rn.cd) || !okCd(rb.cd)) return 2; var d = rb.cd.T_flor - rn.cd.T_flor; return d > 0.8 * 13 ? 0 : (d > 0.3 ? 1 : 2); },
      explica: function (rn, rb) {
        if (!rn.cd.e202) return 'Con E-202 fuera de servicio, el agua de servicios no cambia nada.';
        var d = rb.cd.T_flor - rn.cd.T_flor; return 'El condensado llega a ' + T1(rn.cd.T_flor) + ', ' + un(d, 1, 'K') + ' menos. La efectividad de E-202 es ' + num(rn.cd.e202.eps, 2) + ': el condensado, que es el de menor C, recorre esa fracción de la distancia hasta la temperatura del agua, y esa distancia creció 13 K.';
      }
    },
    figuras: [eps, tabla],
    calculo: function (r) {
      var R = r.cd, e = R.e202, p = R.p, pasos = [];
      if (e) pasos.push(
        { titulo: 'La efectividad en contracorriente',
          texto: 'En E-202 el condensado corre por el tubo interior y el agua de servicios por el ánulo, en contracorriente verdadera. Con el U y el área del equipo, la efectividad da las dos salidas sin suponerlas.',
          ec: '\\varepsilon = \\frac{1 - e^{-\\mathrm{NTU}(1 - C_r)}}{1 - C_r\\,e^{-\\mathrm{NTU}(1 - C_r)}} \\qquad \\mathrm{NTU} = \\frac{UA}{C_{mín}}',
          num: '\\mathrm{NTU} = \\frac{' + kn(e.U, 0) + ' \\times ' + kn(e.A, 2) + '}{' + kn(Math.min(e.Cc, e.Cw), 0) + '} = ' + kn(e.NTU, 3) + ' \\qquad C_r = ' + kn(e.Cr, 3) + ' \\\\ \\varepsilon = ' + kn(e.eps, 3) + ' \\qquad T_{sale} = ' + kn(e.T_sale, 1) + '\\ \\mathrm{^\\circ C}',
          libro: [LIBRO_HX + '#eq-hx-eps-cc', 'Libro, ecuación 22.8'] },
        { titulo: 'Los dos coeficientes de película',
          texto: 'El tubo interior y el ánulo usan la correlación de Gnielinski en turbulento y la de Hausen en laminar; el ánulo, con su diámetro equivalente.',
          ec: '\\mathrm{Nu} = \\frac{(f/8)(\\mathrm{Re} - 1000)\\,\\mathrm{Pr}}{1 + 12{,}7\\sqrt{f/8}\\,(\\mathrm{Pr}^{2/3} - 1)}',
          num: 'h_{tubo} = ' + kn(e.h_tubo, 0) + ' \\qquad h_{ánulo} = ' + kn(e.h_anulo, 0) + '\\ \\mathrm{W/(m^2\\,K)} \\qquad U = ' + kn(e.U, 0) + '\\ \\mathrm{W/(m^2\\,K)}',
          libro: [LIBRO_HT + '#eq-ht-gnielinski', 'Libro, ecuación 21.7'] });
      pasos.push({ titulo: 'Las dos reglas de E-202',
        texto: 'El condensado baja por gravedad al florentino, sin bomba, así que no puede perder más de 1 psi, 6,9 kPa, en los tubos; y el ánulo se diseña turbulento, con Re de 4000 o más. Entre los pares que cumplen, se escoge el de menos horquillas. El límite de 1 psi es el más bajo que da la sección 23.5 para un condensado que baja por gravedad; el de Reynolds y los tres pares son del simulador, y el ejemplo 23.3 lleva el de 1½ × 2½ in.',
        num: e ? '\\Delta p_{condensado} = ' + kn(e.dp_tubo, 0) + '\\ \\mathrm{Pa} \\qquad \\mathrm{Re}_{ánulo} = ' + kn(e.Re_anulo, 0) : '',
        libro: [LIBRO_CD + '#exm-co-e201', 'Libro, ejemplo 23.3'] });
      if (R.e202_dis) pasos.push({ titulo: 'El agua de servicios del diseño',
        texto: 'El diseño del libro va de objetivo a objetivo: el condensado entra con la salida que se pide a E-201 y sale con la que pide el florentino, y el agua de servicios sale ' + trimN(p.e202.aprox, 1) + ' K bajo el condensado que entra.',
        num: '\\dot V_{servicios} = ' + kn(R.e202_dis[0].m3_h, 2) + '\\ \\mathrm{m^3/h}',
        libro: [LIBRO_CD + '#exm-co-e201', 'Libro, ejemplo 23.3'] });
      return { intro: 'E-202 es un doble tubo en horquillas que termina de enfriar el condensado antes del florentino. Se resuelve como un equipo instalado: con su U y su área, la efectividad da a qué temperatura llega el condensado.', pasos: pasos,
        libro: [[LIBRO_CD + '#exm-co-e201', 'Ejemplo 23.3, E-201 y E-202'], [LIBRO_HX + '#eq-hx-eps-cc', 'Ecuación 22.8, la efectividad en contracorriente'], [LIBRO_HT + '#eq-ht-gnielinski', 'Ecuación 21.7, Gnielinski']] };
    }
  };
})();

/* ---------- 5. Coeficientes y caídas de presión ---------- */
var CD_COEF = (function () {
  var S = {};
  var NOM = { coraza: 'el agua de la coraza', ens_agua: 'el ensuciamiento del agua de torre', pared: 'la pared', ens_vapor: 'el ensuciamiento del vapor', pelicula: 'la película que condensa', pelicula_sub: 'la película del condensado que baja' };
  function mayor(rs, keys) { var tot = 0, k0 = keys[0]; keys.forEach(function (k) { tot += rs[k]; if (rs[k] > rs[k0]) k0 = k; }); return [NOM[k0], rs[k0] / tot]; }
  function pila(g, y, titulo, partes) {
    var tot = partes.reduce(function (s, q) { return s + q[1]; }, 0), X0 = 20, X1 = 400, x = X0;
    tx(g, X0, y, titulo, 'f-v'); tx(g, X1, y, 'U = ' + un(1 / tot, 0, 'W/(m²·K)'), 'f-v', 'end');
    partes.forEach(function (q) {
      var w = (X1 - X0) * q[1] / tot; el('rect', { x: x, y: y + 9, width: Math.max(w, 0.5), height: 24, fill: q[2] }, g);
      if (w > 38) tx(g, x + w / 2, y + 26, num(100 * q[1] / tot, 0) + NB + '%', 'f-tag', 'middle').style.fill = sobre(q[2]);
      x += w;
    });
    partes.forEach(function (q, k) {
      var yy = y + 52 + k * 19;
      el('rect', { x: X0, y: yy - 11, width: 12, height: 12, fill: q[2] }, g);
      tx(g, X0 + 20, yy, q[0], 'f-ts'); tx(g, X1, yy, num(q[1] * 1e4, 2) + ' × 10⁻⁴', 'f-ts', 'end');
    });
  }
  var res = {
    titulo: 'Las resistencias en serie', ancha: true, tipo: 'svg', vista: [420, 366],
    alt: 'Dos barras con las resistencias en serie de E-201, una por zona: la película del agua en la coraza, los dos ensuciamientos, la pared y la película del lado del vapor, con su parte de 1/U y el U de cada zona.',
    montar: function (g) { S.g = g; },
    poner: function (r) {
      var g = S.g, R = r.cd; vaciar(g);
      if (!okCd(R)) { mensaje(g, 420, 366, noCondensa(R)); return; }
      var rs = R.op.z.res, base = [['Película del agua en la coraza', rs.coraza, FRI], ['Ensuciamiento del agua de torre', rs.ens_agua, C.aguaO, C.tinta], ['Pared de AISI 316', rs.pared, C.metalO], ['Ensuciamiento del vapor', rs.ens_vapor, CAL_M, C.tinta]];
      pila(g, 24, 'Zona de condensación', base.concat([['Película que condensa', rs.pelicula, CAL]]));
      pila(g, 222, 'Zona de subenfriamiento', base.concat([['Película del condensado que baja', rs.pelicula_sub, mezcla(CAL, C.tinta, 0.35)]]));
    }
  };
  var lim = {
    titulo: 'Los límites del diseño', tipo: 'svg', vista: [380, 366],
    alt: 'Las velocidades y las caídas de presión de E-201 y E-202 contra los límites del diseño: el vapor a la entrada, el agua en la coraza, la caída del vapor, la caída del condensado en E-202 y el Reynolds del ánulo.',
    montar: function (g) { S.g2 = g; },
    poner: function (r) {
      var g = S.g2, R = r.cd; vaciar(g);
      if (!okCd(R)) { mensaje(g, 380, 366, noCondensa(R)); return; }
      var filas = [
        { nombre: 'Vapor a la entrada', v: R.v_entrada, lo: 10, hi: 30, max: 50, u: 'm/s', d: 1, sub: '10 a 30 m/s' },
        { nombre: 'Agua en la coraza', v: R.bell.v, lo: 0, hi: 1, max: 1.6, u: 'm/s', d: 2, sub: 'hasta 1 m/s', soloMax: true },
        { nombre: 'Caída del vapor', v: R.dp_vapor / 1000, lo: 0, hi: 6.895, max: 14, u: 'kPa', d: 1, sub: 'hasta 1 psi', soloMax: true }];
      if (R.e202) filas.push({ nombre: 'Condensado en E-202', v: R.e202.dp_tubo / 1000, lo: 0, hi: 6.895, max: 14, u: 'kPa', d: 1, sub: 'hasta 1 psi', soloMax: true },
        { nombre: 'Reynolds del ánulo', v: R.e202.Re_anulo, lo: 4000, hi: Infinity, max: 12000, u: '', d: 0, sub: '4000 o más' });
      filas.forEach(function (q, i) { regla(g, 24 + i * 68, 20, 360, q); });
    }
  };
  return {
    id: 'coeficientes', titulo: 'Coeficientes y caídas de presión', corto: 'U y Δp', _eq: 'cd',
    pregunta: '¿Qué resistencia manda en cada zona y cuánta presión pierde el vapor?',
    controles: ['cdNt', 'cdMw', 'cdQcw'], mas: ['cdLft', 'cdSub', 'cdTcw'], datos: ['cdNt', 'cdMw', 'cdQcw'],
    info: function (r) { var R = r.cd; return okCd(R) ? 'La coraza: ' + un(R.g.Ds * 1000, 0, 'mm') + ', ' + R.g.Nb + ' deflectores cada ' + un(R.g.Lbc * 1000, 0, 'mm') + '. La pierna de condensado que vence la caída del vapor: ' + un(R.pierna_mm, 0, 'mm') + '.' : ''; },
    kpis: function (r) {
      var R = r.cd, ok = okCd(R);
      return [
        { etiqueta: 'U al condensar', valor: ok ? num(R.op.z.Uc, 0) : 'sin dato', unidad: 'W/(m²·K)', nota: ok ? 'película de ' + num(R.op.z.hc, 0) : '' },
        { etiqueta: 'U al subenfriar', valor: ok ? num(R.op.z.Us, 0) : 'sin dato', unidad: 'W/(m²·K)', nota: ok ? 'película de ' + num(R.op.z.hs, 0) : '' },
        { etiqueta: 'Caída del vapor', valor: ok ? num(R.dp_vapor / 1000, 2) : 'sin dato', unidad: 'kPa', nota: ok ? 'a ' + un(R.v_entrada, 1, 'm/s') : '', alerta: ok && R.dp_vapor > 6894.76 }
      ];
    },
    veredicto: function (r) {
      var R = r.cd; if (!okCd(R)) return { alerta: true, html: noCondensa(R) };
      var rs = R.op.z.res, ms = mayor(rs, ['coraza', 'ens_agua', 'pared', 'ens_vapor', 'pelicula_sub']);
      if (R.v_entrada > 30.05) return { alerta: true, html: 'El vapor entra a <b>' + un(R.v_entrada, 1, 'm/s') + '</b>, sobre los 30 m/s con que diseña el capítulo 23: a 30 m/s serían ' + R.Nt30 + ' tubos.' };
      if (R.dp_vapor > 6894.76) return { alerta: true, html: 'El vapor pierde <b>' + kPa(R.dp_vapor) + '</b>, más de 1 psi: la pierna hasta el florentino tendría que ser de ' + un(R.pierna_mm / 1000, 2, 'm') + '.' };
      return { alerta: false, html: 'En el subenfriamiento manda <b>' + ms[0] + '</b>, con ' + pct(ms[1]) + ' de 1/U; el vapor pierde ' + kPa(R.dp_vapor) + '.' };
    },
    prediccion: {
      base: { cdNt: 174 }, llevar: { cdNt: 261 },
      pregunta: function (rb) { return 'Con 174 tubos el vapor entra a ' + un(rb.cd.v_entrada, 1, 'm/s') + ' y pierde ' + (okCd(rb.cd) ? kPa(rb.cd.dp_vapor) : 'sin dato') + '. Con 261 tubos, la mitad más, ¿qué pasa con la caída del vapor?'; },
      opciones: ['Baja a menos de la mitad', 'Baja a dos tercios, en proporción a los tubos', 'No cambia'],
      instruccion: 'Lleve los tubos a 261 y mire el número de la derecha.',
      cumple: function (e) { return e.cdNt === 261; },
      correcta: function (rn, rb) { if (!okCd(rn.cd) || !okCd(rb.cd)) return 2; var q = rn.cd.dp_vapor / rb.cd.dp_vapor; return q < 0.5 ? 0 : (q < 0.8 ? 1 : 2); },
      explica: function (rn, rb) { if (!okCd(rn.cd) || !okCd(rb.cd)) return 'Con estos datos E-201 no condensa todo.'; return 'Baja a ' + kPa(rn.cd.dp_vapor) + ', ' + pct(rn.cd.dp_vapor / rb.cd.dp_vapor) + ' de la de antes. La velocidad baja en proporción a los tubos, a dos tercios, pero la caída va con su cuadrado; la zona de condensación también cambia de largo (' + un(rb.cd.op.z.Lc, 2, 'm') + ' y ' + un(rn.cd.op.z.Lc, 2, 'm') + ').'; }
    },
    figuras: [res, lim],
    calculo: function (r) {
      var R = r.cd, p = R.p;
      if (!okCd(R)) return { intro: 'Los coeficientes de las zonas solo existen si E-201 condensa todo.', pasos: [{ titulo: 'Sin zonas', texto: noCondensa(R), libro: [LIBRO_CD + '#sec-co-arrastre', 'Libro, sección 23.6'] }], libro: [[LIBRO_CD + '#sec-co-arrastre', 'Sección 23.6']] };
      var z = R.op.z, gr = z.grav, b = R.bell, k = R.kern, g = R.g;
      var ecGr = gr.regimen === 'laminar ondulado' ? '\\overline{\\mathrm{Nu}} = \\frac{(0{,}68P + 0{,}89)^{0{,}82}}{P}' : (gr.regimen === 'turbulento' ? '\\overline{\\mathrm{Nu}} = \\frac{[(0{,}024P - 53)\\,\\mathrm{Pr}_l^{1/2} + 89]^{4/3}}{P}' : '\\bar h = 0{,}943\\left[\\frac{\\rho_l g(\\rho_l - \\rho_v)k_l^3 h\'_{fg}}{\\mu_l(T_s - T_w)L}\\right]^{1/4}');
      return {
        intro: 'El U de cada zona sale de las resistencias en serie entre el vapor y el agua de torre. La película que condensa es la del agua, el líquido principal; la coraza se calcula con Bell-Delaware.',
        pasos: [
          { titulo: 'La película de gravedad', texto: 'Con el largo de la zona de condensación, la película que baja por la pared del tubo va en régimen ' + gr.regimen + '.',
            ec: ecGr, num: (gr.P ? 'P = ' + kn(gr.P, 0) + ' \\qquad ' : '') + 'h = ' + kn(gr.h, 0) + '\\ \\mathrm{W/(m^2\\,K)} \\qquad \\mathrm{Re} = ' + kn(gr.Re, 0),
            fuente: 'La que usa el capítulo 23, tomada de Incropera.', libro: [LIBRO_CD + (gr.regimen === 'laminar ondulado' ? '#eq-co-ondulada' : '#eq-co-nusselt'), gr.regimen === 'laminar ondulado' ? 'Libro, ecuación 23.2' : 'Libro, ecuación 23.1'] },
          { titulo: 'Boyko y Kruzhilin', texto: 'Dentro de los tubos el vapor arrastra la película y el coeficiente sube. La película se toma como el mayor de los dos.',
            ec: 'h = h_i\'\\,\\frac{J_1^{1/2} + J_2^{1/2}}{2} \\qquad J = 1 + x\\,\\frac{\\rho_l - \\rho_v}{\\rho_v} \\qquad h_i\' = 0{,}021\\,\\frac{k_l}{d_i}\\,\\mathrm{Re}^{0{,}8}\\,\\mathrm{Pr}^{0{,}43}',
            num: 'h = ' + kn(z.boyko.h, 0) + '\\ \\mathrm{W/(m^2\\,K)} \\qquad h_c = \\max(' + kn(gr.h, 0) + ', ' + kn(z.boyko.h, 0) + ') = ' + kn(z.hc, 0),
            libro: [LIBRO_CD + '#eq-co-boyko', 'Libro, ecuación 23.5'] },
          { titulo: 'El condensado que baja', texto: p.sub === 'charco' ? 'El caso usa el charco, 200 W/(m²·K), la cota baja de un condensado quieto que llenara la parte de abajo de los tubos.' : 'Abajo el condensado sigue bajando por la pared como película y se enfría; la correlación de Bays y McAdams da su coeficiente.',
            ec: 'h = 0{,}50\\left(\\frac{k_l^2\\,\\rho_l^{4/3}\\,c_{p,l}\\,g^{2/3}}{L\\,\\mu_l^{1/3}}\\right)^{1/3}\\left(\\frac{\\mu_l}{\\mu_w}\\right)^{1/4}\\left(\\frac{4\\Gamma}{\\mu_l}\\right)^{1/9}',
            num: 'h_s = ' + kn(z.hs, 0) + '\\ \\mathrm{W/(m^2\\,K)}', libro: [LIBRO_CD + '#eq-co-descendente', 'Libro, ecuación 23.7'] },
          { titulo: 'La coraza', texto: 'El agua de torre corre por la coraza entre los deflectores. Bell-Delaware corrige el flujo ideal por las fugas, el desvío y la ventana; Kern se calcula para comparar.',
            ec: 'h_o = h_{id}\\,J_c J_l J_b J_s J_r',
            num: 'h_{Bell} = ' + kn(b.h, 0) + '\\ \\mathrm{W/(m^2\\,K)} \\qquad J = ' + kn(b.J, 3) + ' \\qquad h_{Kern} = ' + kn(k.h, 0) + ' \\\\ v = ' + kn(b.v, 2) + '\\ \\mathrm{m/s} \\qquad \\Delta p = ' + kn(b.dp / 1000, 1) + '\\ \\mathrm{kPa}',
            res: 'Coraza de ' + un(g.Ds * 1000, 0, 'mm') + ' con ' + g.Nb + ' deflectores de corte del 25 %.', libro: [LIBRO_HX + '#eq-hx-bell', 'Libro, ecuación 22.12'] },
          { titulo: 'El coeficiente global', texto: 'Las cinco resistencias van referidas al área de afuera de los tubos.',
            ec: '\\frac{1}{U_o} = \\frac{1}{h_o} + R_{f,o} + \\frac{d_o\\ln(d_o/d_i)}{2k_w} + \\frac{d_o}{d_i}\\,R_{f,i} + \\frac{d_o}{d_i\\,h_i}',
            num: 'U_c = ' + kn(z.Uc, 0) + ' \\qquad U_s = ' + kn(z.Us, 0) + '\\ \\mathrm{W/(m^2\\,K)}', libro: [LIBRO_HT + '#eq-ht-uo', 'Libro, ecuación 21.17'] },
          { titulo: 'La caída de presión del vapor', texto: 'El vapor pierde la mitad de lo que perdería a su velocidad de entrada a lo largo de la zona de condensación, como hace Kern, más media cabeza de velocidad por las cámaras. El condensado baja por gravedad al florentino, sin bomba: una bomba partiría el aceite en gotas finas.',
            ec: '\\Delta p = \\frac{1}{2}\\,f\\,\\frac{L_c}{d_i}\\,\\frac{\\rho v^2}{2} + \\frac{1}{2}\\,\\frac{\\rho v^2}{2}',
            num: 'v = ' + kn(R.v_entrada, 1) + '\\ \\mathrm{m/s} \\qquad \\Delta p = ' + kn(R.dp_vapor, 0) + '\\ \\mathrm{Pa} \\qquad h_{pierna} = ' + kn(R.pierna_mm, 0) + '\\ \\mathrm{mm}',
            libro: [LIBRO_CD + '#sec-co-arrastre', 'Libro, sección 23.6'] }
        ],
        libro: [[LIBRO_CD + '#sec-co-pelicula', 'Sección 23.2, Condensación en película'], [LIBRO_CD + '#sec-co-bancos', 'Sección 23.3, Bancos de tubos y condensación dentro de tubos'], [LIBRO_HX + '#eq-hx-bell', 'Ecuación 22.12, Bell-Delaware']]
      };
    }
  };
})();

/* ---------- 6. El venteo y el espacio de cabeza ---------- */
var CD_VENTEO = (function () {
  var S = {};
  var dalton = {
    titulo: 'Lo que se lleva el aire', ancha: true, tipo: 'svg', vista: [420, 366],
    alt: 'Agua y aceite que se lleva cada kilogramo de aire del venteo contra la temperatura, con los puntos de la cámara de abajo de E-201 y del florentino.',
    montar: function (g) { S.g = g; },
    poner: function (r) {
      var g = S.g, R = r.cd, p = R.p; vaciar(g);
      if (!okCd(R)) { mensaje(g, 420, 366, noCondensa(R)); return; }
      var Tm = Math.max(40, Math.ceil((Math.max(R.T_sal, R.T_flor) + 5) / 10) * 10), pts = [], k, mx = 0;
      for (k = 0; k <= 60; k++) { var T = 5 + (Tm - 5) * k / 60, d = CDM.dalton(T, p.P); pts.push([T, d.agua, d.limoneno]); mx = Math.max(mx, d.agua, d.limoneno); }
      var ymax = Math.ceil(mx * 1000 / 50) * 50;
      var a = ejes(g, { x0: 56, x1: 404, y0: 40, y1: 318, xmin: 5, xmax: Tm, ymin: 0, ymax: ymax, xt: 'temperatura del venteo, °C', yt: 'g por kg de aire' });
      linea(g, pts.map(function (q) { return [a.X(q[0]), a.Y(1000 * q[1])]; }), FRI, 2.8, { 'clip-path': a.clip });
      linea(g, pts.map(function (q) { return [a.X(q[0]), a.Y(1000 * q[2])]; }), ACE, 2.8, { 'clip-path': a.clip });
      [[R.T_sal, R.dalton, 'E-201'], [R.T_flor, R.dalton_flor, 'florentino']].forEach(function (q, i) {
        if (i === 1 && Math.abs(R.T_flor - R.T_sal) < 0.05) return;
        el('line', { x1: a.X(q[0]), x2: a.X(q[0]), y1: 40, y2: 318, stroke: C.guia, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, g);
        punto(g, a.X(q[0]), a.Y(1000 * q[1].limoneno), true); punto(g, a.X(q[0]), a.Y(1000 * q[1].agua), false);
        rotulo(g, a.X(q[0]) + 6, 58 + 18 * i, q[2], 'f-ts');
      });
      var last = pts[pts.length - 1];
      rotulo(g, a.X(last[0]) - 4, a.Y(1000 * last[1]) + 20, 'agua', 'f-v f-azul', 'end');
      rotulo(g, a.X(last[0]) - 4, a.Y(1000 * last[2]) - 10, 'aceite', 'f-v', 'end');
    }
  };
  var cabeza = {
    titulo: 'El espacio de cabeza', tipo: 'svg', vista: [380, 366],
    alt: 'El florentino con su espacio de cabeza y una barra con el limoneno en el gas contra su límite inferior de inflamabilidad, 0,7 %.',
    montar: function (g) { S.g2 = g; },
    poner: function (r) {
      var g = S.g2, R = r.cd; vaciar(g);
      if (!okCd(R)) { mensaje(g, 380, 366, noCondensa(R)); return; }
      var d2 = R.dalton_flor, c = R.cabeza;
      // el florentino
      el('rect', { x: 80, y: 22, width: 220, height: 132, fill: C.blanco, stroke: C.tinta, 'stroke-width': 2 }, g);
      el('rect', { x: 81, y: 23, width: 218, height: 40, fill: C.zona }, g);
      el('rect', { x: 81, y: 63, width: 218, height: 22, fill: C.aceiteM }, g);
      el('rect', { x: 81, y: 85, width: 218, height: 68, fill: C.agua }, g);
      tx(g, 190, 48, 'gas: ' + pct(c, 2) + ' de limoneno', 'f-ts', 'middle');
      tx(g, 190, 79, 'aceite', 'f-ts', 'middle').style.fill = sobre(C.aceiteM);
      tx(g, 190, 124, 'agua, ' + T1(R.T_flor), 'f-ts', 'middle');
      // la barra contra el límite
      var X0 = 30, X1 = 350, mx = 1.0, X = function (v) { return X0 + (X1 - X0) * Math.min(v, mx) / mx; };
      tx(g, X0, 176, 'limoneno en el espacio de cabeza', 'f-v');
      el('rect', { x: X0, y: 206, width: X1 - X0, height: 20, fill: C.zona }, g);
      el('rect', { x: X(0.5), y: 206, width: X(0.7) - X(0.5), height: 20, fill: C.borde }, g);
      tx(g, X(0.6), 221, 'cerca', 'f-ts', 'middle');
      el('line', { x1: X(0.7), x2: X(0.7), y1: 200, y2: 232, stroke: C.alerta, 'stroke-width': 2 }, g);
      tx(g, X(0.7), 195, '0,7 %, inflamable', 'f-ts f-alerta', 'middle');
      var xv = X(100 * c);
      el('line', { x1: xv, x2: xv, y1: 200, y2: 232, stroke: c >= 0.007 ? C.alerta : C.tinta, 'stroke-width': 4 }, g);
      tx(g, entre(xv, X0 + 30, X1 - 30), 252, pct(c, 2), 'f-v' + (c >= 0.007 ? ' f-alerta' : ''), 'middle');
      tx(g, X0, 288, 'En el florentino, a ' + T1(R.T_flor) + ':', 'f-ts');
      tx(g, X0, 306, un(1000 * d2.agua, 0, 'g') + ' de agua y ' + un(1000 * d2.limoneno, 1, 'g') + ' de aceite', 'f-ts');
      tx(g, X0, 324, 'por kilogramo de aire que sale', 'f-ts');
      tx(g, X0, 350, 'presiones: agua ' + un(d2.p_agua, 2, 'kPa') + ', limoneno ' + un(d2.p_lim, 3, 'kPa'), 'f-ts');
    }
  };
  return {
    id: 'venteo', titulo: 'El venteo y el espacio de cabeza', corto: 'Venteo', _eq: 'cd',
    pregunta: '¿Cuánto aceite se lleva el aire del venteo, y qué tan cerca está el gas del límite inflamable?',
    controles: ['cdE202', 'cdTsw', 'cdLft'], mas: ['cdTflor', 'cdSitio', 'cdQsw'], datos: ['cdE202', 'cdTsw', 'cdLft'],
    kpis: function (r) {
      var R = r.cd, ok = okCd(R);
      return [
        { etiqueta: 'Aceite en el venteo', valor: ok && R.dalton ? num(1000 * R.dalton.limoneno, 1) : 'sin dato', unidad: 'g/kg', nota: 'por kg de aire, en E-201 a ' + (isFinite(R.T_sal) ? T1(R.T_sal) : 'sin dato') },
        { etiqueta: 'En el florentino', valor: ok && R.dalton_flor ? num(1000 * R.dalton_flor.limoneno, 1) : 'sin dato', unidad: 'g/kg', nota: 'de aceite por kg de aire, a ' + (isFinite(R.T_flor) ? T1(R.T_flor) : 'sin dato') },
        { etiqueta: 'Limoneno en la cabeza', valor: ok ? num(100 * R.cabeza, 2) : 'sin dato', unidad: '%', nota: 'inflamable desde 0,7 %', alerta: ok && R.cabeza >= 0.007 }
      ];
    },
    veredicto: function (r) {
      var R = r.cd; if (!okCd(R)) return { alerta: true, html: noCondensa(R) };
      if (R.cabeza >= 0.007) return { alerta: true, html: 'El limoneno en el espacio de cabeza llega a <b>' + pct(R.cabeza, 2) + '</b>, sobre su límite inferior de inflamabilidad, 0,7 %.' };
      if (R.cabeza >= 0.005) return { alerta: false, html: 'El limoneno en el espacio de cabeza llega a <b>' + pct(R.cabeza, 2) + '</b>, cerca de su límite inferior de inflamabilidad, 0,7 %.' };
      return { alerta: false, html: 'Con el condensado a ' + T1(R.T_flor) + ' el gas del florentino tiene <b>' + pct(R.cabeza, 2) + '</b> de limoneno, lejos del 0,7 % inflamable.' };
    },
    prediccion: {
      base: { cdE202: true }, llevar: { cdE202: false },
      pregunta: function (rb) { return 'Con E-202 en servicio el gas del florentino tiene ' + (okCd(rb.cd) ? pct(rb.cd.cabeza, 2) : 'sin dato') + ' de limoneno. Si E-202 sale de servicio, ¿qué pasa?'; },
      opciones: ['Sube', 'Baja', 'No cambia'],
      instruccion: 'Escoja «Fuera de servicio» en el subenfriador y mire el número de la derecha.',
      cumple: function (e) { return e.cdE202 === false; },
      correcta: function (rn, rb) { if (!okCd(rn.cd) || !okCd(rb.cd)) return 2; var d = rn.cd.cabeza - rb.cd.cabeza; return d > 1e-5 ? 0 : (d < -1e-5 ? 1 : 2); },
      explica: function (rn, rb) { if (!okCd(rn.cd) || !okCd(rb.cd)) return 'Con estos datos E-201 no condensa todo.'; return 'Sin E-202 el condensado llega a ' + T1(rn.cd.T_flor) + ' y el limoneno del gas sube a ' + pct(rn.cd.cabeza, 2) + ': la presión de vapor del limoneno crece con la temperatura, y el espacio de cabeza es esa presión sobre la del sitio.'; }
    },
    figuras: [dalton, cabeza],
    calculo: function (r) {
      var R = r.cd, p = R.p;
      if (!okCd(R)) return { intro: 'El venteo se calcula con el condensado ya formado.', pasos: [{ titulo: 'Sin condensado', texto: noCondensa(R), libro: [LIBRO_CD + '#sec-co-incondensables', 'Libro, sección 23.4'] }], libro: [[LIBRO_CD + '#sec-co-incondensables', 'Sección 23.4']] };
      var d1 = R.dalton, d2 = R.dalton_flor;
      return {
        intro: 'El aire que entra con cada carga del extractor no condensa: baja con el vapor a la cámara de abajo de E-201, que tiene el venteo, y llega al florentino. Cada kilogramo de aire que sale se lleva el agua y el aceite que caben en él a esa temperatura.',
        pasos: [
          { titulo: 'La ley de Dalton', texto: 'Con el agua y el aceite líquidos, cada uno pone en el gas su presión de vapor; el aire es lo que falta para la presión del sitio. La razón de las presiones parciales, por la de las masas molares, da lo que se lleva cada kilogramo de aire.',
            ec: '\\frac{m_v}{m_a} = \\frac{p_v}{P - \\sum p_v}\\,\\frac{M_v}{M_a}',
            num: '\\text{E-201, } ' + kn(R.T_sal, 1) + '\\ \\mathrm{^\\circ C}:\\ ' + kn(1000 * d1.agua, 0) + '\\ \\mathrm{g\\ de\\ agua} \\qquad ' + kn(1000 * d1.limoneno, 1) + '\\ \\mathrm{g\\ de\\ aceite} \\\\ \\text{florentino, } ' + kn(R.T_flor, 1) + '\\ \\mathrm{^\\circ C}:\\ ' + kn(1000 * d2.agua, 0) + '\\ \\mathrm{g} \\qquad ' + kn(1000 * d2.limoneno, 1) + '\\ \\mathrm{g}',
            libro: [LIBRO_CD + '#sec-co-incondensables', 'Libro, sección 23.4'] },
          { titulo: 'El espacio de cabeza', texto: 'En el gas sobre el florentino, la fracción de limoneno es su presión de vapor sobre la presión del sitio. Se compara con su límite inferior de inflamabilidad, 0,7 %.',
            ec: 'y_L = \\frac{p_{v,L}(T_{flor})}{P}',
            num: 'y_L = \\frac{' + kn(d2.p_lim, 3) + '}{' + kn(p.P, 1) + '} = ' + kn(100 * R.cabeza, 2) + '\\ \\%',
            res: 'Mientras más frío llegue el condensado, menos aceite se pierde y más lejos queda el gas del límite.', libro: [LIBRO_CD + '#sec-co-arrastre', 'Libro, sección 23.6'] }
        ],
        libro: [[LIBRO_CD + '#sec-co-incondensables', 'Sección 23.4, Gases incondensables'], [LIBRO_CD + '#sec-co-arrastre', 'Sección 23.6, El condensador del arrastre de vapor']]
      };
    }
  };
})();
var ESCENAS_CD = [CD_TREN, CD_VAPOR, CD_ZONAS, CD_E202, CD_COEF, CD_VENTEO];

/* ================= Los otros cuatro equipos (capítulo 22) ================= */
// Las mismas seis escenas para tubos y coraza, placas, doble tubo y aeroenfriador: cada una lee el equipo de su parte.
function clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }
function perfil(R) { return R._prof || (R._prof = M.profileAll(R)); }
function sinIntercambio(R) { return texto(R.warn[0] ? R.warn[0].t : 'Sin una diferencia a favor del caliente no hay intercambio posible.'); }
function arreglo(R) {
  var g = R.geo;
  if (R.eq === 'pl') return g.Npl + ' placas' + (g.nSec > 1 ? ' en ' + g.nSec + ' secciones en serie' : '') + ', en contracorriente';
  if (R.eq === 'dp') return g.nhp + (g.nhp === 1 ? ' horquilla' : ' horquillas') + ', en ' + (R.arr === 'paralelo' ? 'paralelo' : 'contracorriente');
  if (R.eq === 'ac') return 'flujo cruzado, ' + g.Np + (g.Np === 1 ? ' paso' : ' pasos');
  return R.Ns + '-' + (R.Ns * R.Np) + ', ' + M.NCOR[R.Ns];
}
var FUENTE = 'ff-dax-pro, "Archivo Variable", system-ui, sans-serif';
var TCOLS = [[47, 109, 181], [111, 168, 220], [233, 227, 211], [236, 154, 96], [200, 69, 43]];
function tcolRGB(t) { if (!isFinite(t)) t = 0.5; t = clamp(t, 0, 1) * (TCOLS.length - 1); var i = Math.min(TCOLS.length - 2, Math.floor(t)), f = t - i, a = TCOLS[i], b = TCOLS[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }
function rgbS(c, al) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (al == null ? 1 : al) + ')'; }

/* El corte transversal: el haz real tubo por tubo, la cara de una placa, el ánulo del doble tubo o el haz aleteado del
   aeroenfriador, coloreados por temperatura. Es el dibujo de drawSection del explorador anterior, en el lienzo del armazón. */
function seccion(c, W, H, R, prof) {
  var ink = C.tinta, muted = C.sec, paper = C.blanco, f13 = '400 14px ' + FUENTE, f13b = '600 15px ' + FUENTE;
  c.fillStyle = paper; c.fillRect(0, 0, W, H);
  var g = R.geo, Tlo = Math.min(R.Tci, R.Thi), Thi = Math.max(R.Thi, R.Tci), u0 = prof.units[0];
  var tc = function (T, a) { return rgbS(tcolRGB((T - Tlo) / Math.max(1e-6, Thi - Tlo)), a); };
  var mean = function (a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s / a.length; };
  var lineas = function (x, y, ls) { ls.forEach(function (t, i) { c.font = i ? f13 : f13b; c.fillStyle = i ? muted : ink; c.fillText(t, x, y + i * 19); }); };
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  if (R.eq === 'st') {
    var cx = W / 2, cy = 48 + (H - 96) / 2, sc = Math.min(W * 0.86, H - 110) / g.Ds, Rs = g.Ds / 2 * sc;
    var passT = u0.tubes.map(mean), sm = mean(u0.shell);
    c.fillStyle = tc(sm, 0.25); c.beginPath(); c.arc(cx, cy, Rs, 0, 6.2832); c.fill();
    c.strokeStyle = muted; c.setLineDash([5, 4]); c.lineWidth = 1.2; var yc = cy - Rs + 0.25 * 2 * Rs, xw = Math.sqrt(Math.max(0, Rs * Rs - (yc - cy) * (yc - cy)));
    c.beginPath(); c.moveTo(cx - xw, yc); c.lineTo(cx + xw, yc); c.stroke(); c.setLineDash([]);
    c.setLineDash([2, 3]); c.beginPath(); c.arc(cx, cy, g.Db / 2 * sc, 0, 6.2832); c.stroke(); c.setLineDash([]);
    var rt = Math.max(0.8, g.d / 2 * sc), pts = g.lay.pts;
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i], k = Math.min(p[2], passT.length - 1);
      c.fillStyle = tc(passT[k]); c.beginPath(); c.arc(cx + p[0] * sc, cy - p[1] * sc, rt, 0, 6.2832); c.fill();
      if (rt > 2.5) { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 0.6; c.stroke(); }
    }
    c.strokeStyle = ink; c.lineWidth = 1.6;
    g.lay.lanes.forEach(function (y) { var yy = cy - y * sc, xx = Math.sqrt(Math.max(0, Rs * Rs - (yy - cy) * (yy - cy))); c.beginPath(); c.moveTo(cx - xx, yy); c.lineTo(cx + xx, yy); c.stroke(); });
    c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, Rs, 0, 6.2832); c.stroke();
    lineas(12, 22, [num(g.Nt, 0) + ' tubos, ' + R.Np + (R.Np === 1 ? ' paso' : ' pasos'), 'Dₛ ' + un(g.Ds * 1000, 0, 'mm') + ', D_b ' + un(g.Db * 1000, 0, 'mm')]);
    c.font = f13; c.fillStyle = muted; c.strokeStyle = muted; c.lineWidth = 1.2;
    c.setLineDash([5, 4]); c.beginPath(); c.moveTo(12, H - 34); c.lineTo(34, H - 34); c.stroke();
    c.setLineDash([2, 3]); c.beginPath(); c.moveTo(12, H - 14); c.lineTo(34, H - 14); c.stroke(); c.setLineDash([]);
    c.fillText('corte del bafle: ventana del 25 %', 40, H - 29); c.fillText('límite del haz de tubos', 40, H - 9);
    return;
  }
  if (R.eq === 'pl') {
    var Hp = g.Lp + 0.45 + 0.2 * g.w, scp = Math.min((W * 0.42) / g.w, (H - 40) / Hp), pw = g.w * scp, ph = Hp * scp, x0 = 20, y0 = (H - ph) / 2, rp = Math.min(pw * 0.12, 0.09 * scp + 6);
    c.fillStyle = 'rgba(160,166,172,.18)'; c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); if (c.roundRect) c.roundRect(x0, y0, pw, ph, 10); else c.rect(x0, y0, pw, ph); c.fill(); c.stroke();
    var ya = y0 + ph * (0.225 + 0.1 * g.w / Hp), yb = y0 + ph - ph * (0.225 + 0.1 * g.w / Hp), xa = x0 + pw * 0.08, xb = x0 + pw * 0.92;
    var hot = R.hotShell ? u0.shell : u0.tubes[0], gr = c.createLinearGradient(0, ya, 0, yb);
    for (var j = 0; j <= 10; j++) { var f = j / 10, idx = Math.round((1 - f) * (hot.length - 1)); gr.addColorStop(f, tc(hot[idx], 0.55)); }
    c.fillStyle = gr; c.fillRect(xa, ya, xb - xa, yb - ya);
    c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 1; c.beginPath(); var st = Math.max(6, (xb - xa) / 14), mid = (xa + xb) / 2;
    for (var yy = ya - (xb - xa); yy < yb; yy += st) { c.moveTo(xa, yy + (mid - xa) * 0.7); c.lineTo(mid, yy); c.lineTo(xb, yy + (xb - mid) * 0.7); }
    c.save(); c.beginPath(); c.rect(xa, ya, xb - xa, yb - ya); c.clip(); c.stroke(); c.restore();
    c.strokeStyle = '#D1D1D1'; c.lineWidth = 2.4; c.strokeRect(xa - 4, ya - 4, xb - xa + 8, yb - ya + 8);
    [[x0 + pw * 0.2, y0 + ph * 0.1, true], [x0 + pw * 0.8, y0 + ph * 0.1, false], [x0 + pw * 0.2, y0 + ph * 0.9, true], [x0 + pw * 0.8, y0 + ph * 0.9, false]].forEach(function (q) {
      c.beginPath(); c.arc(q[0], q[1], rp, 0, 6.2832); c.fillStyle = q[2] ? tc(q[1] < y0 + ph / 2 ? R.Thi : R.bal.Tho, 0.85) : paper; c.fill(); c.lineWidth = q[2] ? 2.4 : 1.4; c.strokeStyle = q[2] ? '#D1D1D1' : muted; c.stroke();
    });
    lineas(x0 + pw + 18, 30, ['una placa de ' + num(g.w, 2) + ' × ' + un(Hp, 2, 'm'), 'intercambia en ' + un(g.Lp, 2, 'm'), 'b = ' + un(g.b * 1000, 0, 'mm') + ', Dₑ = 2b = ' + un(g.De * 1000, 0, 'mm'), g.nh + ' canales del caliente', g.nc + ' canales del frío', '', 'los puertos de empaque grueso,', 'a la izquierda, llevan el caliente;', 'los de la derecha llevan el frío', 'a la placa vecina']);
    return;
  }
  if (R.eq === 'dp') {
    var cxd = W * 0.3, cyd = H / 2, sc2 = (Math.min(W * 0.5, H) - 50) / (g.D2 + 0.012), Ro = (g.D2 / 2 + 0.0055) * sc2, R2 = g.D2 / 2 * sc2, R1 = g.d / 2 * sc2, Ri = g.di / 2 * sc2;
    var Tan = mean(u0.shell), Tin = mean(u0.tubes[0]);
    c.beginPath(); c.arc(cxd, cyd, Ro, 0, 6.2832); c.fillStyle = '#575C62'; c.fill(); c.lineWidth = 2; c.strokeStyle = ink; c.stroke();
    c.beginPath(); c.arc(cxd, cyd, R2, 0, 6.2832); c.fillStyle = paper; c.fill(); c.fillStyle = tc(Tan, 0.55); c.fill(); c.stroke();
    c.beginPath(); c.arc(cxd, cyd, R1, 0, 6.2832); c.fillStyle = '#575C62'; c.fill(); c.stroke();
    c.beginPath(); c.arc(cxd, cyd, Ri, 0, 6.2832); c.fillStyle = paper; c.fill(); c.fillStyle = tc(Tin, 0.7); c.fill(); c.lineWidth = 1.5; c.stroke();
    lineas(cxd + Ro + 22, cyd - 70, [g.size.name + ', cédula 40', 'tubo exterior: ' + un(g.D2 * 1000, 1, 'mm') + ' por dentro', 'tubo interior: ' + num(g.d * 1000, 1) + ' y ' + un(g.di * 1000, 1, 'mm'), 'ánulo: Dₑ = D₂ − D₁ = ' + un(g.De * 1000, 1, 'mm'), 'ánulo: ' + (R.hotShell ? R.hf.short : R.cf.short) + ', ' + T1(Tan), 'tubo: ' + (R.hotShell ? R.cf.short : R.hf.short) + ', ' + T1(Tin)]);
    return;
  }
  var nr = g.nRows, ncol = Math.min(9, g.nPer), pt = g.tube.pt, sc3 = Math.min((W - 60) / ((ncol + 0.5) * pt), (H - 110) / (nr * pt * 0.866 + pt)), x00 = (W - (ncol + 0.5) * pt * sc3) / 2 + pt * sc3 / 2, yb3 = H - 50;
  var passOf = function (row) { return Math.min(g.Np - 1, Math.floor((nr - 1 - row) * g.Np / nr)); };
  for (var row = 0; row < nr; row++) {
    var yrow = yb3 - (row + 0.5) * pt * 0.866 * sc3, off = row % 2 ? pt * sc3 / 2 : 0, kk = passOf(row), tt = u0.tubes[0], Tp = mean(tt.slice(Math.floor(kk * tt.length / g.Np), Math.floor((kk + 1) * tt.length / g.Np) + 1));
    for (var col = 0; col < ncol; col++) {
      var xx = x00 + col * pt * sc3 + off;
      c.beginPath(); c.arc(xx, yrow, g.Df / 2 * sc3, 0, 6.2832); c.fillStyle = 'rgba(190,196,202,.35)'; c.fill(); c.strokeStyle = muted; c.lineWidth = 0.8; c.setLineDash([2, 2]); c.stroke(); c.setLineDash([]);
      c.beginPath(); c.arc(xx, yrow, g.tube.d / 2 * sc3, 0, 6.2832); c.fillStyle = tc(Tp, 0.95); c.fill(); c.strokeStyle = ink; c.lineWidth = 1.2; c.stroke();
    }
  }
  c.strokeStyle = FRI; c.lineWidth = 1.8;
  for (var ax = 0; ax < 5; ax++) { var xa2 = x00 + (ax + 0.3) * (ncol - 1) * pt * sc3 / 4.6; c.beginPath(); c.moveTo(xa2, H - 8); c.lineTo(xa2, H - 32); c.moveTo(xa2 - 4, H - 27); c.lineTo(xa2, H - 33); c.lineTo(xa2 + 4, H - 27); c.stroke(); }
  lineas(12, 22, [g.Nt + ' tubos en ' + nr + ' filas, ' + g.Np + (g.Np === 1 ? ' paso' : ' pasos'), 'tubo de 1″, aletas de ' + un(g.Df * 1000, 0, 'mm') + ', el aire sube a ' + un(R.shell.u, 2, 'm/s')]);
}

/* ================= Las seis escenas de un equipo ================= */
function escenasGen(q) {
  var ST = q === 'st', PL = q === 'pl', DP = q === 'dp', AC = q === 'ac', K = function (k) { return q + '_' + k; };
  var NOMBRE = { st: 'el intercambiador de tubos y coraza', pl: 'el intercambiador de placas', dp: 'el doble tubo', ac: 'el aeroenfriador' }[q];
  var caliente = AC ? 'el proceso' : 'el caliente', frio = AC ? 'el aire' : 'el frío';
  function quien(R) { return R.target === 'hot' ? caliente : frio; }
  function E(r) { return r[q]; }
  var LIB = LIBRO_HX;

  /* ---------- la isométrica de cada equipo ---------- */
  var BASE = '/classroom/iqya-2031-2026-20/simulaciones/fig/intercambiador/';
  var KI = {
    st: { svg: function (v) { return BASE + 'tc-' + v + '.svg'; }, data: function (v) { return HX_FIGS[v]; }, hacer: function (s, D) { return new FTube(s, D); }, variante: function (R) { return R.s.head + '-' + R.Ns; } },
    pl: { svg: function () { return BASE + 'placas.svg'; }, data: function () { return PL_FIG; }, hacer: function (s, D) { return new FPlate(s, D); }, variante: function () { return 'placas'; } },
    dp: { svg: function () { return BASE + 'doble.svg'; }, data: function () { return DP_FIG; }, hacer: function (s, D) { return new FDouble(s, D); }, variante: function () { return 'doble'; } },
    ac: { svg: function (v) { return BASE + 'aero-' + v + '.svg'; }, data: function (v) { return AC_FIGS[v]; }, hacer: function (s, D) { return new FAir(s, D); }, variante: function (R) { return R.geo.Np % 2 ? 'impar' : 'par'; } }
  }[q];
  // lo que el código en vivo de cada figura necesita, como HxFig.frame del explorador anterior
  function estadoFig(R) {
    var pr = perfil(R), g = R.geo, Tlo = Math.min(R.Tci, R.Thi), Thi = Math.max(R.Thi, R.Tci), u = pr.units[0];
    if (AC) return { prof: { shell: u.shell, tubes: u.tubes }, Np: g.Np, Tlo: Tlo, Thi: Thi, tTube: R.tube.u ? clamp(g.Lt / Math.max(R.tube.u, 1e-3), 0.8, 14) : 4, vFace: R.shell.u };
    if (DP) return { prof: { shell: u.shell, tubes: u.tubes }, Tlo: Tlo, Thi: Thi, steam: R.steam, contra: R.arr !== 'paralelo', tLegIn: clamp(g.Lleg / Math.max(R.tube.u, 1e-3), 0.8, 14), tLegAn: clamp(g.Lleg / Math.max((R.shell && R.shell.u) || 0.5, 1e-3), 0.8, 14) };
    if (PL) { var vmin = Math.min(R.tube.u || 1, R.shell.u || R.tube.u || 1); return { prof: { shell: u.shell, tubes: u.tubes }, hotShell: R.hotShell, Tlo: Tlo, Thi: Thi, steam: R.steam, tPass: clamp(g.Lp / Math.max(vmin, 1e-3), 0.8, 14) }; }
    return { Np: R.Np, prof: pr, Tlo: Tlo, Thi: Thi, steam: R.steam, tPass: clamp(g.L / Math.max(R.tube.u, 1e-3), 0.8, 14), tComp: clamp((0.75 * g.Ds + g.B) / Math.max((R.shell && R.shell.u) || 0.3, 1e-3), 0.25, 8) };
  }
  // los rótulos de entrada y salida junto a sus boquillas, como HxFig.tags (los puntos son de los datos del splice)
  function rotulosFig(R, f, D) {
    var pr = perfil(R), tF = R.tubeF, sF = R.shellF, fT = function (T) { return T1(T); };
    var sIn = R.hotShell ? R.Thi : R.Tci, tIn = R.hotShell ? R.Tci : R.Thi, sOut = pr.shellOut, tOut = pr.tubeOut, par = R.arr === 'paralelo';
    var vap = function (t) { return R.steam ? 'vapor, ' + num(R.s.pSteam, 1) + ' bar' : t; };
    var l = AC ? [
      { p: D.ends.pIn, a: 'r', t: [vap('proceso, ' + tF.short), 'entra a ' + fT(tIn)], T: tIn },
      { p: D.ends.pOut, a: D.odd ? 'l' : 'b', t: [R.steam ? 'condensado' : 'proceso', (R.steam ? '' : 'sale a ') + fT(tOut)], T: tOut },
      { p: D.ends.aIn, a: 'l', t: ['aire', 'entra a ' + fT(sIn)], T: sIn },
      { p: D.ends.aOut, a: 'l', t: ['aire', 'sale a ' + fT(sOut) + ', media'], T: sOut }
    ] : DP ? [
      { p: D.ends.inIn, a: 'r', t: ['tubo interior, ' + tF.short, 'entra a ' + fT(tIn)], T: tIn },
      { p: D.ends.inOut, a: 'r', t: ['tubo interior', 'sale a ' + fT(tOut)], T: tOut },
      { p: D.ends[par ? 'anBot' : 'anTop'], a: par ? 'l' : 'r', t: [vap('ánulo, ' + sF.short), 'entra a ' + fT(sIn)], T: sIn },
      { p: D.ends[par ? 'anTop' : 'anBot'], a: par ? 'r' : 'b', t: [R.steam ? 'condensado' : 'ánulo', (R.steam ? '' : 'sale a ') + fT(sOut)], T: sOut }
    ] : PL ? [
      { p: D.noz.hIn, a: 'r', t: [vap('caliente, ' + R.hf.short), 'entra a ' + fT(R.Thi)], T: R.Thi },
      { p: D.noz.hOut, a: 'r', t: [R.steam ? 'condensado' : 'caliente', (R.steam ? '' : 'sale a ') + fT(pr.units[0].shell[pr.units[0].shell.length - 1])], T: R.bal.Tho },
      { p: D.noz.cIn, a: 'b', t: ['frío, ' + R.cf.short, 'entra a ' + fT(R.Tci)], T: R.Tci },
      { p: D.noz.cOut, a: 'b', t: ['frío', 'sale a ' + fT(pr.units[0].tubes[0][0])], T: R.bal.Tco }
    ] : [
      { p: D.ends.sIn, a: 'l', t: [vap('coraza, ' + sF.short), 'entra a ' + fT(sIn)], T: sIn },
      { p: D.ends.tOut, a: 'r', t: ['tubos', 'sale a ' + fT(tOut)], T: tOut },
      { p: D.ends.sOut, a: 'l', t: [R.steam ? 'condensado' : 'coraza', (R.steam ? '' : 'sale a ') + fT(sOut)], T: sOut },
      { p: D.ends.tIn, a: 'r', t: ['tubos, ' + tF.short, 'entra a ' + fT(tIn)], T: tIn }
    ];
    if (ST) (D.links || []).forEach(function (lk, i) { var md = pr.mids && pr.mids[i]; if (!md) return; l.push({ p: lk.s, a: 'l', t: ['coraza ' + 'ABC'.charAt(i) + ' → ' + 'ABC'.charAt(i + 1), fT(md.shell)], T: md.shell }); l.push({ p: lk.t, a: 'r', t: ['tubos', fT(md.tube)], T: md.tube }); });
    var angosta = window.innerWidth < 700;
    return l.filter(function (x) { return x.p; }).map(function (x) {
      var s = f.C.pr(x.p[0], x.p[1], x.p[2]);
      return { x: s[0], y: s[1], lado: x.a === 'r' ? 'd' : (x.a === 'b' ? 'b' : 'i'), lineas: angosta ? [fT(x.T)] : x.t.filter(Boolean) };
    });
  }
  var ISO = {
    etiqueta: 'Equipo', tipo: 'iso',
    alt: {
      st: 'Intercambiador de tubos y coraza en isométrico, abierto por el plano de su eje: el haz de tubos coloreado por temperatura, los bafles, las placas de tubos, las particiones del cabezal y las boquillas, con una persona de referencia.',
      pl: 'Intercambiador de placas en isométrico, abierto por el plano de su eje: los canales del caliente y del frío entre placas, coloreados por temperatura, el bastidor y los puertos.',
      dp: 'Banco de horquillas de doble tubo en isométrico, cada rama abierta: el tubo interior y el ánulo coloreados por temperatura, los cabezales de retorno y las curvas.',
      ac: 'Aeroenfriador en isométrico: el haz de tubos aleteados coloreado por temperatura, los cabezales, la cámara con los ventiladores y el aire que sube.'
    }[q],
    variante: function (r) { return KI.variante(r[q]); },
    svg: function (v) { return KI.svg(v); },
    vista: function (v) { var Dd = KI.data(v); return [Dd.W, Dd.H]; },
    montar: function (slot, X) { this.D = KI.data(X.variante); this.f = KI.hacer(slot, this.D); },
    poner: function (r, modo, X) {
      var R = r[q];
      if (!R.bal.physical) { this.o = null; X.rotulos([]); X.leyenda(''); return; }
      this.o = estadoFig(R); this.o.dt = 0; this.o.snap = true; this.f.update(this.o);
      X.rotulos(rotulosFig(R, this.f, this.D));
      var Tlo = Math.min(R.Tci, R.Thi), Thi = Math.max(R.Thi, R.Tci);
      // la leyenda del color de la temperatura, la del armazón
      X.leyenda('<span>' + num(Tlo, 0) + NB + '°C</span>' + XL.gradiente(['rgb(47, 109, 181)', 'rgb(111, 168, 220)', 'rgb(233, 227, 211)', 'rgb(236, 154, 96)', 'rgb(200, 69, 43)']) +
        '<span>' + num(Thi, 0) + NB + '°C</span><em>temperatura local</em>');
    },
    cuadro: function (dt, r, X) { if (!this.o) return; this.o.dt = X.reducido() ? 0 : dt; this.o.snap = X.reducido(); this.f.update(this.o); },
    desmontar: function () { this.f = null; this.o = null; }
  };

  /* ---------- el perfil de temperatura ---------- */
  var SP = {};
  var PERFIL = {
    etiqueta: 'Temperaturas', tipo: 'svg', vista: [800, 366],
    alt: 'Temperatura de las dos corrientes a lo largo del equipo, con las entradas y las salidas de cada una.',
    montar: function (g) { SP.g = g; },
    poner: function (r) {
      var g = SP.g, R = E(r), W = anchoDe(g), an = W < 800, y0 = an ? 82 : 40; vaciar(g);
      if (!R.bal.physical) { mensaje(g, W, 366, sinIntercambio(R)); return; }
      var pr = perfil(R), Ns = R.Ns, all = [];
      pr.units.forEach(function (u) { all = all.concat(u.shell); u.tubes.forEach(function (t) { all = all.concat(t); }); });
      var tmin = Math.min.apply(null, all), tmax = Math.max.apply(null, all), pad = (tmax - tmin) * 0.1 + 1;
      var xt = PL ? 'posición a lo largo de la placa, x/L' : (DP ? 'posición a lo largo de las horquillas, x/L' : (AC ? 'avance del proceso por los tubos, x/L' : (Ns > 1 ? 'posición a lo largo de las corazas ' + (Ns === 3 ? 'A, B y C' : 'A y B') + ', x/L' : 'posición a lo largo de la coraza, x/L')));
      var a = ejes(g, { x0: an ? 46 : 60, x1: W - 20, y0: y0, y1: 318, xmin: 0, xmax: Ns, ymin: tmin - pad, ymax: tmax + pad, nx: Ns * (an ? 2 : 4), xt: xt, yt: 'temperatura, °C' });
      for (var kb = 1; kb < Ns; kb++) el('line', { x1: a.X(kb), x2: a.X(kb), y1: y0, y2: 318, stroke: C.tinta, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, g);
      var sh = R.hotShell, cS = sh ? CAL : FRI, cT = sh ? FRI : CAL;
      pr.units.forEach(function (u, ui) {
        var xs = function (i) { return a.X(ui + i / (u.shell.length - 1)); };
        linea(g, u.shell.map(function (T, i) { return [xs(i), a.Y(T)]; }), cS, 3, { 'clip-path': a.clip });
        u.tubes.forEach(function (t, k) { linea(g, t.map(function (T, i) { return [xs(i), a.Y(T)]; }), cT, 2, { 'clip-path': a.clip, 'stroke-dasharray': k % 2 ? '7 4' : 'none', opacity: 0.55 + 0.45 * (k + 1) / u.tubes.length }); });
      });
      var n = pr.units[0].shell.length - 1, Np = R.Np, uA = pr.units[0], uB = pr.units[Ns - 1];
      var marca = function (ui, i, T, arriba, cls) { var x = a.X(ui + i / n), y = a.Y(T), der = x > W / 2 + 20; punto(g, x, y, false); rotulo(g, x + (der ? -9 : 9), y + (arriba ? -10 : 22), T1(T), cls, der ? 'end' : 'start'); };
      marca(0, 0, uA.shell[0], sh, sh ? 'f-v' : 'f-v f-azul'); marca(Ns - 1, n, uB.shell[n], sh, sh ? 'f-v' : 'f-v f-azul');
      var i0 = uB.dirs[0] > 0 ? 0 : n, i1 = uA.dirs[Np - 1] > 0 ? n : 0;
      marca(Ns - 1, i0, uB.tubes[0][i0], !sh, sh ? 'f-v f-azul' : 'f-v'); marca(0, i1, uA.tubes[Np - 1][i1], !sh, sh ? 'f-v f-azul' : 'f-v');
      var lab = R.lab;
      var l1 = lab.sb + ': ' + (sh ? R.hf : R.cf).short + ' (línea gruesa)', l2 = lab.sa + ': ' + (sh ? R.cf : R.hf).short + (ST ? ', un trazo por paso' : '');
      if (an) { tx(g, W - 20, 16, l1, 'f-ts', 'end'); tx(g, W - 20, 34, l2, 'f-ts', 'end'); } else tx(g, W - 20, 24, l1 + ' · ' + l2, 'f-ts', 'end');
    }
  };
  var CORTE = {
    etiqueta: 'Corte', tipo: 'canvas', proporcion: [4, 3],
    alt: PL ? 'La cara de una placa con sus corrugaciones, la zona de intercambio coloreada por temperatura y los cuatro puertos.' : (DP ? 'El corte de una horquilla: el tubo exterior, el ánulo y el tubo interior, cada fluido con su temperatura media.' : (AC ? 'El corte del haz aleteado, perpendicular a los tubos, con las filas coloreadas por la temperatura de su paso y el aire que sube.' : 'El corte transversal del haz: los tubos uno por uno coloreados por la temperatura de su paso, las particiones de pasos, la ventana del bafle y la coraza.')),
    poner: function (r, modo, X) { var R = E(r); X.limpiar(); if (!R.bal.physical) return; seccion(X.ctx, X.ancho, X.alto, R, perfil(R)); }
  };
  var DIAG = {
    etiqueta: 'Diagnóstico', tipo: 'html', alt: 'Las reglas de diseño del equipo con su estado y las notas del modelo.',
    montar: function (div) { SP.d = div; },
    poner: function (r) { var R = E(r); diagnostico(SP.d, M.criteria(R), R.warn, R.s.Umode === 'dato' && R.s.Amode === 'dato'); }
  };
  function leer(R) {   // cómo leer la isométrica, del explorador anterior
    var g = R.geo;
    if (PL) return 'El paquete va abierto por el plano de su eje: entre placa y placa se alternan los canales del caliente y del frío, cada uno con el color de su temperatura local, del perfil de contracorriente con el F de McCabe. ' + (R.steam ? 'El vapor condensa en sus canales y gotea; ' : 'El caliente entra arriba y baja; ') + 'el frío entra abajo y sube. Los puntos tardan lo que tarda el líquido en recorrer la placa, ' + un(g.Lp / Math.max(Math.min(R.tube.u || 1, R.shell.u || R.tube.u || 1), 1e-3), 1, 's') + '. La figura es un equipo tipo: dibuja 15 placas con la separación exagerada; el de este caso tiene ' + g.Npl + ' placas de ' + num(g.w, 2) + ' × ' + un(g.Lp, 2, 'm') + (g.nSec > 1 ? ' en ' + g.nSec + ' secciones en serie' : '') + ', a ' + un(g.b * 1000, 0, 'mm') + ' entre sí.';
    if (AC) { var tT = R.tube.u ? g.Lt / Math.max(R.tube.u, 1e-3) : null; return 'Al haz le falta el bastidor del lado del lector y a la cámara su panel de adelante: el aire entra por debajo de los anillos, los ventiladores lo empujan a la cámara y sube a través de las filas de tubos aleteados. ' + (R.steam ? 'El vapor entra por la fila de arriba en el cabezal de adelante y condensa adentro de los tubos' : 'El proceso entra por la fila de arriba en el cabezal de adelante y baja en ' + (g.Np === 1 ? 'un solo paso' : g.Np + ' pasos, en contra-cruce') + '; cada fila lleva el color de su temperatura local') + '. ' + (tT != null ? 'Los trazos blancos tardan en recorrer un tubo lo que tarda el líquido, ' + un(tT, 1, 's') + '. ' : '') + 'El aire sale en promedio a la temperatura del balance, y las aspas giran más rápido con más aire, aunque más despacio que las reales. La figura es un equipo tipo, con 4 filas de 16 tubos cortos y 2 ventiladores; el de este caso tiene ' + g.nRows + ' filas de ' + g.nPer + ' tubos de ' + un(g.Lt, 1, 'm') + ' y ' + g.fans + (g.fans === 1 ? ' ventilador' : ' ventiladores') + '.'; }
    if (DP) { var tLi = g.Lleg / Math.max(R.tube.u, 1e-3), tLa = R.shell && R.shell.u ? g.Lleg / Math.max(R.shell.u, 1e-3) : null; return 'Cada rama va abierta por el plano de su eje: adentro se ve el tubo interior entero, pintado con la temperatura local de su fluido, y alrededor el ánulo con la del suyo, del perfil en ' + (R.arr === 'paralelo' ? 'paralelo' : 'contracorriente') + '. Atrás, el cabezal de retorno de cada horquilla une los dos ánulos y lleva adentro la curva del tubo interior; adelante, el tubo interior sale por el prensaestopas y pasa a la horquilla siguiente por una curva por fuera. ' + (R.steam ? 'El vapor condensa en el ánulo y el condensado baja por la pared. ' : '') + 'Los trazos blancos tardan lo que tarda el líquido en recorrer una rama, ' + un(tLi, 1, 's') + (tLa != null ? '; los puntos del ánulo, ' + un(tLa, 1, 's') : '') + '. La figura es un equipo tipo, con tres horquillas de ramas cortas y el ánulo exagerado; el de este caso tiene ' + g.nhp + (g.nhp === 1 ? ' horquilla' : ' horquillas') + ' de ' + g.size.name + ' con ramas de ' + un(g.Lleg, 2, 'm') + '.'; }
    return 'Cada coraza va abierta por el plano de su eje. Cada tubo lleva el color de su temperatura local, del mismo modelo del que salen F y ε, con la coraza bien mezclada en cada sección y U constante; las placas del cabezal reparten los ' + R.Np + ' pasos' + (g.head.id === 'BEU' ? ' y las curvas en U hacen las vueltas de atrás' : (g.head.id === 'AES' ? ' y el cabezal flotante, adentro de la tapa de la coraza, hace las vueltas de atrás' : '')) + '. Los trazos blancos de los tubos tardan lo que tarda el líquido en recorrer un paso, ' + un(g.L / Math.max(R.tube.u, 1e-3), 1, 's') + '; los puntos de la coraza, lo que tarda el flujo cruzado entre dos bafles. La figura es una coraza tipo, con 6 bafles y las cuatro columnas de tubos más cercanas al corte; la real mide ' + un(g.Ds * 1000, 0, 'mm') + ' por ' + un(g.L, 2, 'm') + ', con ' + g.Nb + ' bafles y ' + g.Nt + ' tubos.';
  }

  /* ---------- 1. El equipo por dentro ---------- */
  var DENTRO = {
    id: q + '-dentro', titulo: 'El equipo por dentro', corto: 'Dentro', _eq: q,
    pregunta: '¿A qué temperatura salen las dos corrientes de este equipo?',
    controles: [K('lmc'), K('lmh'), K('pSteam'), K('Tci'), K('Thi')], mas: [K('hot')].concat(AC ? [] : [K('cold')]).concat(ST || DP ? [K('hotShell')] : []), datos: [K('lmh'), K('lmc'), K('Thi'), K('Tci'), K('pSteam')],
    info: function (r) {
      var R = E(r), b = R.bal;
      var t = AC ? 'Por los tubos: ' + (R.steam ? 'vapor' : R.hf.short) + '.' : R.lab.sb.charAt(0).toUpperCase() + R.lab.sb.slice(1) + ': ' + (R.steam ? 'vapor' : R.shellF.short) + '; ' + R.lab.sa + ': ' + R.tubeF.short + '.';
      if (R.steam) t += ' El vapor condensa a ' + T1(R.Thi) + ', con λ = ' + un(b.lam / 1000, 0, 'kJ/kg') + ': condensan ' + un(b.mh * 3600, 0, 'kg/h') + '.';
      if (AC) t += ' El frío es el aire del ambiente: su caudal lo dan los ventiladores.';
      return t;
    },
    kpis: function (r) {
      var R = E(r), b = R.bal, sc = R.spec, hot = R.target === 'hot', ok = b.physical;
      return [
        { etiqueta: 'Calor transferido', valor: ok ? kWd(b.Q) : 'sin dato', unidad: 'kW', nota: R.steam ? 'condensan ' + un(b.mh * 3600, 0, 'kg/h') + ' de vapor' : 'el que cede el caliente lo recibe el frío' },
        { etiqueta: AC ? 'Salida del proceso' : 'Salida del caliente', valor: ok ? num(b.Tho, 1) : 'sin dato', unidad: '°C', nota: R.steam ? 'condensado saturado' : (hot ? 'se pide ' + trimN(sc.goal, 1) + ' °C o menos' : 'entra a ' + T1(R.Thi)), alerta: !ok || (hot && !sc.met) },
        { etiqueta: AC ? 'Salida del aire' : 'Salida del frío', valor: ok ? num(b.Tco, 1) : 'sin dato', unidad: '°C', nota: !hot ? 'se pide ' + trimN(sc.goal, 1) + ' °C o más' : (sc.limit != null ? 'límite de ' + trimN(sc.limit, 1) + ' °C' : 'entra a ' + T1(R.Tci)), alerta: !ok || !sc.coldOk || (!hot && !sc.met) }
      ];
    },
    veredicto: function (r) {
      var R = E(r), b = R.bal, sc = R.spec, hot = R.target === 'hot';
      if (!b.physical) return { alerta: true, html: sinIntercambio(R) };
      var sale = hot ? b.Tho : b.Tco;
      if (!sc.met) return { alerta: true, html: 'Con ' + m2(R.Aav) + ', ' + quien(R) + ' sale a <b>' + T1(sale) + '</b> y el proceso pide ' + (hot ? 'a lo sumo ' : 'al menos ') + T1(sc.goal) + (isFinite(R.over) ? ': haría falta ' + m2(R.Areq) + '.' : ': con estos caudales no es posible.') };
      if (!sc.coldOk) return { alerta: true, html: 'El frío vuelve a <b>' + T1(b.Tco) + '</b>, sobre su límite de ' + T1(sc.limit) + ': el equipo transfiere más de lo que pide el objetivo.' };
      return { alerta: false, html: 'El equipo deja ' + quien(R) + ' en <b>' + T1(sale) + '</b> con ' + kWu(b.Q) + ': las salidas no se fijan, las da el equipo con sus caudales.' };
    },
    prediccion: {
      base: (function () { var o = {}; o[K('lmc')] = M.CASO[K('lmc')]; return o; })(),
      llevar: (function () { var o = {}; o[K('lmc')] = M.CASO[K('lmc')] - L10(2); return o; })(),
      pregunta: function (rb) { return 'Con ' + caudal(M.CASO[K('lmc')]) + ' kg/s de ' + (AC ? 'aire' : 'frío') + ' el equipo transfiere ' + kWu(E(rb).bal.Q) + '. Si ese caudal baja a la mitad, ¿qué pasa con el calor?'; },
      opciones: ['Baja a la mitad', 'Baja, pero bastante menos que a la mitad', 'No cambia'],
      instruccion: 'Lleve el caudal ' + (AC ? 'de aire' : 'del frío') + ' a ' + caudal(M.CASO[K('lmc')] - L10(2)) + ' kg/s y mire el número de la izquierda.',
      cumple: function (e) { return Math.abs(e[K('lmc')] - (M.CASO[K('lmc')] - L10(2))) < 0.003; },
      correcta: function (rn, rb) { var x = E(rn).bal.Q / E(rb).bal.Q; return x < 0.55 ? 0 : (x > 0.98 ? 2 : 1); },
      explica: function (rn, rb) { var a = E(rb), b = E(rn); return 'El calor pasa de ' + kWu(a.bal.Q) + ' a ' + kWu(b.bal.Q) + ', ' + pct(b.bal.Q / a.bal.Q) + ' de lo de antes. Con menos caudal ' + frio + ' sale más caliente (' + T1(a.bal.Tco) + ' y ' + T1(b.bal.Tco) + '), la diferencia de temperatura se achica y la efectividad sube de ' + num(a.rate.eps, 3) + ' a ' + num(b.rate.eps, 3) + ': por eso el calor no baja en proporción.'; }
    },
    figuras: [{ titulo: { st: 'El intercambiador por dentro', pl: 'Las placas por dentro', dp: 'Las horquillas por dentro', ac: 'El aeroenfriador por dentro' }[q], ancha: true, alt: 'El equipo por dentro: la isométrica, las temperaturas, el corte y el diagnóstico.', vistas: [ISO, PERFIL, CORTE, DIAG] }],
    calculo: function (r) {
      var R = E(r), b = R.bal, rt = R.rate;
      if (!b.physical) return { intro: 'Sin una diferencia de temperatura a favor del caliente no hay nada que calcular.', pasos: [{ titulo: 'Sin intercambio', texto: sinIntercambio(R), libro: [LIB + '#sec-hx-idea', 'Libro, sección 22.1'] }], libro: [[LIB + '#sec-hx-idea', 'Sección 22.1']] };
      var Ch = R.steam ? Infinity : R.Ch;
      return {
        intro: 'Con las entradas, los caudales y el equipo instalado, las salidas son una consecuencia: las da la efectividad con el área y el U del equipo. El balance cierra siempre; lo que pide el proceso se compara aparte, en la escena siguiente.',
        pasos: [
          { titulo: 'Cómo se lee la figura', texto: leer(R) + ' Se acerca con pellizco, ctrl + rueda o los botones + −, y la vista «Temperaturas» trae el perfil a lo largo del equipo.' },
          { titulo: 'La efectividad del equipo instalado',
            texto: 'El calor máximo es el que cabría si la corriente de menor capacidad calorífica cambiara toda la diferencia de entradas. La efectividad del arreglo, con el NTU del equipo, dice qué fracción pasa.',
            ec: '\\dot Q = \\varepsilon\\,C_{mín}\\,(T_{h,in} - T_{c,in}) \\qquad \\mathrm{NTU} = \\frac{UA}{C_{mín}}',
            num: '\\mathrm{NTU} = \\frac{' + kn(R.Ud, 0) + ' \\times ' + kn(R.Aav, 2) + '}{' + kn(rt.Cmin, 0) + '} = ' + kn(rt.NTU, 3) + ' \\qquad \\varepsilon = ' + kn(rt.eps, 3) + ' \\\\ \\dot Q = ' + kn(rt.eps, 3) + ' \\times ' + kn(rt.Cmin, 0) + ' \\times (' + kn(R.Thi, 1) + ' - ' + kn(R.Tci, 1) + ') = ' + kn(b.Q / 1000, 1) + '\\ \\mathrm{kW}',
            res: 'Las propiedades dependen de las salidas, así que el simulador repite el cálculo hasta que la salida con la que evalúa es la misma que devuelve el equipo.',
            libro: [LIB + '#eq-hx-eps', 'Libro, ecuación 22.7'] },
          { titulo: 'El balance', texto: 'El calor que cede el caliente es el que recibe el frío, y de él salen las dos salidas.' + (R.steam ? ' El vapor condensa a temperatura constante: su capacidad calorífica es infinita y su caudal sale del balance con el latente.' : ''),
            ec: R.steam ? '\\dot Q = \\dot m_c\\,\\lambda = \\dot m_f\\,c_{p,f}\\,(T_{f,s} - T_{f,e})' : '\\dot Q = \\dot m_c\\,c_{p,c}\\,(T_{c,e} - T_{c,s}) = \\dot m_f\\,c_{p,f}\\,(T_{f,s} - T_{f,e})',
            num: (R.steam ? '\\dot m_c = \\frac{' + kn(b.Q, 0) + '}{' + kn(b.lam, 0) + '} = ' + kn(b.mh, 3) + '\\ \\mathrm{kg/s}' : 'T_{c,s} = ' + kn(R.Thi, 1) + ' - \\frac{' + kn(b.Q, 0) + '}{' + kn(Ch, 0) + '} = ' + kn(b.Tho, 2) + '\\ \\mathrm{^\\circ C}') + ' \\\\ T_{f,s} = ' + kn(R.Tci, 1) + ' + \\frac{' + kn(b.Q, 0) + '}{' + kn(R.Cc, 0) + '} = ' + kn(b.Tco, 2) + '\\ \\mathrm{^\\circ C}',
            libro: [LIB + '#sec-hx-idea', 'Libro, sección 22.1'] },
          { titulo: 'Las propiedades', texto: R.s.constProps ? 'Este caso usa cₚ constantes, como suele dar un enunciado: ' + (R.steam ? '' : num(R.s.cpHot, 3) + ' y ') + un(R.s.cpCold, 3, 'kJ/(kg·K)') + '.' : 'Las propiedades de cada corriente se toman a su temperatura media: el agua con las ecuaciones de Thiesen, Vogel y un ajuste a IAPWS, la glicerina con los datos de Segur y Oberstar, el aceite con la ecuación de Walther, el etanol con la de Andrade y el aire como gas ideal.',
            num: 'c_{p,c} = ' + (R.steam ? '\\infty' : kn(b.cph, 0)) + ' \\qquad c_{p,f} = ' + kn(b.cpc, 0) + '\\ \\mathrm{J/(kg\\,K)}', libro: [LIB + '#sec-hx-idea', 'Libro, sección 22.1'] }
        ],
        libro: [[LIB + '#sec-hx-idea', 'Sección 22.1, El calor que pasa de una corriente a otra'], [LIB + '#sec-hx-ntu', 'Sección 22.4, La efectividad y el número de unidades de transferencia'], [LIB + '#sec-hx-instalado', 'Sección 22.11.13, La prueba en planta']]
      };
    }
  };

  /* ---------- 2. El balance y lo que pide el proceso ---------- */
  var SB = {};
  var BAL = {
    titulo: 'El balance', ancha: true, tipo: 'svg', vista: [420, 366],
    alt: 'Barras con el calor que cede el caliente y el que recibe el frío en el equipo, que son iguales, y abajo el calor que pide el objetivo del proceso contra el que cabe en el frío dentro de su límite de retorno.',
    montar: function (g) { SB.g = g; },
    poner: function (r) {
      var g = SB.g, R = E(r), b = R.bal, sc = R.spec, hot = sc.target === 'hot', lim = hot && sc.limit != null; vaciar(g);
      if (!b.physical) { mensaje(g, 420, 366, sinIntercambio(R)); return; }
      var Qcap = lim ? sc.Qcmax : 0, mx = Math.max(b.Q, sc.Q, Qcap) * 1.12, X0 = 20, X1 = 330, X = function (v) { return X0 + (X1 - X0) * Math.max(0, v) / mx; };
      var barra = function (y, l1, l2, v, col, op) { tx(g, X0, y, l1, 'f-v'); tx(g, X0, y + 17, l2, 'f-ts'); el('rect', { x: X0, y: y + 25, width: Math.max(1, X(v) - X0), height: 22, fill: col, opacity: op }, g); tx(g, X(v) + 6, y + 41, kWu(v), 'f-v'); };
      tx(g, X0, 20, 'en el equipo', 'f-t');
      barra(36, AC ? 'Cede el proceso' : 'Cede el caliente', R.steam ? 'vapor que condensa' : T1(R.Thi) + ' → ' + T1(b.Tho), b.Q, CAL, 1);
      barra(96, AC ? 'Recibe el aire' : 'Recibe el frío', T1(R.Tci) + ' → ' + T1(b.Tco), b.Q, FRI, 1);
      el('line', { x1: X0, x2: 400, y1: 160, y2: 160, stroke: C.borde, 'stroke-width': 1.5 }, g);
      tx(g, X0, 182, 'lo que pide el proceso', 'f-t');
      barra(198, 'Pide el objetivo', (hot ? quien(R) + ' a ' : 'el frío a ') + T1(sc.goal), sc.Q, hot ? CAL_M : FRI_M, 1);
      if (lim) {
        barra(258, 'Cabe en el frío', 'sin pasar de ' + T1(sc.limit), Qcap, FRI_M, 1);
        if (!sc.limitOk) { el('rect', { x: X(Qcap), y: 283, width: Math.max(1, X(sc.Q) - X(Qcap)), height: 22, fill: 'none', stroke: C.alerta, 'stroke-width': 2, 'stroke-dasharray': '5 3' }, g); tx(g, X0, 334, 'faltan ' + kWu(sc.Q - Qcap) + ': con este caudal de frío', 'f-v f-alerta'); tx(g, X0, 353, 'el objetivo no es posible', 'f-v f-alerta'); }
        else tx(g, X0, 334, 'sobran ' + kWu(Qcap - sc.Q) + ' de capacidad en el frío', 'f-ts');
      } else tx(g, X0, 290, sc.physical ? (b.Q >= sc.Q - 1 ? 'el equipo da lo que pide el objetivo' : 'al equipo le faltan ' + kWu(sc.Q - b.Q)) : 'el objetivo viola la segunda ley', 'f-v' + (sc.physical && b.Q >= sc.Q - 1 ? '' : ' f-alerta'));
    }
  };
  var ALT = {
    titulo: 'Viabilidad y alternativas', tipo: 'html',
    alt: 'Ficha con el calor que pide el objetivo, lo que cabe en el frío, el caudal mínimo y, cuando el objetivo no es posible, las alternativas cuantificadas.',
    montar: function (div) { SB.d = div; },
    poner: function (r) {
      var R = E(r), b = R.bal, sc = R.spec, s = M.mstate(M.estadoDe(r.s, q)), hot = sc.target === 'hot', lim = hot && sc.limit != null;
      if (!b.physical) { pintar(SB.d, '<p class="tb-nota">' + esc(sinIntercambio(R)) + '</p>'); return; }
      var filas = [['Calor que pide el objetivo', kWu(sc.Q)]];
      if (lim) filas = filas.concat([['Lo más que cabe en el frío', kWu(sc.Qcmax)], ['Déficit', sc.limitOk ? 'ninguno' : kWu(sc.Q - sc.Qcmax) + ', ' + pct((sc.Q - sc.Qcmax) / sc.Q, 1)], ['El frío, si absorbe toda la carga', T1(sc.Tco)], ['Caudal mínimo del frío', un(sc.mcNeed, 2, 'kg/s')]]);
      else filas = filas.concat([[hot ? 'Salida del frío que pide' : 'Salida del caliente que pide', T1(hot ? sc.Tco : sc.Tho)], R.steam ? ['Vapor que pide', un(sc.mh * 3600, 0, 'kg/h')] : [AC ? 'Caudal del proceso' : 'Caudal del caliente', un(s.mh, 2, 'kg/s')]]);
      filas.push(['¿Es posible?', sc.physical && sc.limitOk ? 'sí' : (sc.physical ? 'no: el frío pasa de su límite' : 'no: viola la segunda ley')]);
      filas.push(['Con este equipo', kWu(b.Q) + ', ' + pct(b.Q / sc.Q) + ' de lo que pide']);
      var h = ficha(filas);
      if (lim && sc.physical && !sc.limitOk) {
        var con = function (x) { return M.compute(M.mstate(Object.assign({}, s, x))); };
        var r1 = con({ lmc: L10(sc.mcNeed * 1.0001) }), r2 = con({ TcoMax: sc.Tco + 0.01 }), Tho3 = R.Thi - sc.Qcmax / sc.Ch, r3 = con({ Tho: Tho3 }), mh4 = sc.Qcmax / (sc.cph * (R.Thi - s.Tho)), r4 = con({ lmh: L10(Math.max(mh4, 1e-3)) });
        var alts = [
          ['Subir el caudal del frío', 'de ' + num(s.mc, 2) + ' a ' + un(sc.mcNeed, 2, 'kg/s'), 'F ' + num(r1.spec.F, 3) + ', A ' + m2(r1.Areq), 'cumple la carga y el límite, con más bombeo y más agua de la red', 'sí'],
          ['Relajar el límite de retorno', 'el frío saldría a ' + T1(sc.Tco), r2.spec.Fr.ok ? 'F ' + num(r2.spec.F, 3) + ', A ' + m2(r2.Areq) : 'F imposible', 'no cambia los caudales, pero el límite lo fija la red de servicios', 'solo con permiso'],
          ['Aceptar menos enfriamiento', 'el caliente saldría a ' + T1(Tho3), 'A ' + m2(r3.Areq), 'sin tocar los servicios, pero no cumple el objetivo', 'no'],
          ['Bajar el caudal del caliente', 'de ' + num(s.mh, 2) + ' a ' + un(mh4, 2, 'kg/s'), 'A ' + m2(r4.Areq), 'cumple las temperaturas y recorta la producción', 'no'],
          ['Dejar todo como está', 'nada', 'el caliente sale a ' + T1(b.Tho) + ' y el frío vuelve a ' + T1(b.Tco), 'sin inversión, y no cumple ni el objetivo ni el límite', 'no']];
        h += '<p class="tb-t">Las alternativas, con el mismo U y el mismo arreglo</p><ul class="tb-alt">' + alts.map(function (a) { return '<li><b>' + a[0] + '</b><span>' + a[1] + '; ' + a[2] + '.</span><span>' + a[3].charAt(0).toUpperCase() + a[3].slice(1) + '. ¿Viable? ' + a[4] + '.</span></li>'; }).join('') + '</ul>';
      } else h += '<p class="tb-nota">' + (!lim ? 'Cuando lo que se exige es calentar el frío, o cuando el frío es el aire del ambiente, no hay un límite de retorno que revisar.' : (!sc.physical ? 'El objetivo viola la segunda ley: cambie la salida pedida o los caudales.' : 'El objetivo es posible: el frío tiene ' + pct(s.mc / sc.mcNeed - 1, 1) + ' de caudal sobre el mínimo. Las alternativas aparecen cuando no lo es, como en «La glicerina tal como llega», en los casos.')) + '</p>';
      pintar(SB.d, h);
    }
  };
  var BALANCE = {
    id: q + '-balance', titulo: 'Lo que pide el proceso', corto: 'Objetivo', _eq: q,
    pregunta: '¿Alcanza el frío para lo que pide el proceso con estos caudales?',
    controles: [K('target'), K('Tho'), K('Tco')].concat(AC ? [] : [K('TcoMax')]), mas: [K('lmc'), K('lmh')], datos: [K('Tho'), K('Tco')].concat(AC ? [] : [K('TcoMax')]).concat([K('lmc')]),
    info: function (r) { var R = E(r), sc = R.spec; return 'Lo que pide el proceso no entra en la operación: las salidas las da el equipo. Con esto se revisa si cumple y qué área pediría.' + (sc.target === 'hot' && sc.mcNeed != null && isFinite(sc.mcNeed) ? ' El objetivo, sin pasar de ' + T1(sc.limit) + ', pide al menos ' + un(sc.mcNeed, 2, 'kg/s') + ' de frío.' : ''); },
    kpis: function (r) {
      var R = E(r), b = R.bal, sc = R.spec, s = M.mstate(M.estadoDe(r.s, q)), lim = sc.target === 'hot' && sc.limit != null;
      var k = [{ etiqueta: 'Pide el objetivo', valor: b.physical ? kWd(sc.Q) : 'sin dato', unidad: 'kW', nota: b.physical ? 'el equipo da ' + pct(b.Q / sc.Q) : '' }];
      if (lim) k.push({ etiqueta: 'Cabe en el frío', valor: kWd(sc.Qcmax), unidad: 'kW', nota: 'sin pasar de ' + T1(sc.limit), alerta: !sc.limitOk },
        { etiqueta: 'Caudal mínimo', valor: num(sc.mcNeed, 2), unidad: 'kg/s', nota: 'del frío; hay ' + un(s.mc, 2, 'kg/s'), alerta: s.mc < sc.mcNeed });
      else k.push({ etiqueta: 'Salida que pide', valor: num(sc.target === 'hot' ? sc.Tco : sc.Tho, 1), unidad: '°C', nota: (sc.target === 'hot' ? (AC ? 'del aire' : 'del frío') : 'del caliente') + (sc.physical ? '; es posible' : '; viola la segunda ley'), alerta: !sc.physical },
        { etiqueta: 'Área que pediría', valor: isFinite(R.Areq) ? num(R.Areq, R.Areq < 10 ? 2 : 1) : 'sin dato', unidad: 'm²', nota: 'hay ' + m2(R.Aav), alerta: !sc.met });
      return k;
    },
    veredicto: function (r) {
      var R = E(r), sc = R.spec, b = R.bal, s = M.mstate(M.estadoDe(r.s, q));
      if (!b.physical) return { alerta: true, html: sinIntercambio(R) };
      if (!sc.physical) return { alerta: true, html: 'Lo que pide el proceso viola la segunda ley: <b>ningún equipo</b> lo logra con estas entradas.' };
      if (!sc.limitOk) return { alerta: true, html: 'Para el objetivo el frío tendría que volver a <b>' + T1(sc.Tco) + '</b>, sobre su límite: ninguna área lo arregla, hace falta al menos ' + un(sc.mcNeed, 2, 'kg/s') + '.' };
      return { alerta: false, html: 'El objetivo es posible' + (sc.mcNeed ? ': el frío tiene <b>' + pct(s.mc / sc.mcNeed - 1, 1) + '</b> de caudal sobre el mínimo.' : ' con estos caudales.') };
    },
    prediccion: {
      base: (function () { var o = {}; o[K('Tho')] = M.CASO[K('Tho')]; return o; })(),
      llevar: (function () { var o = {}; o[K('Tho')] = M.CASO[K('Tho')] + 3; return o; })(),
      pregunta: function (rb) { var R = E(rb); return 'El proceso pide ' + caliente + ' a ' + T1(M.CASO[K('Tho')]) + ' o menos, y el equipo lo deja en ' + T1(R.bal.Tho) + '. Si el proceso acepta ' + T1(M.CASO[K('Tho')] + 3) + ', ¿qué pasa con las salidas del equipo?'; },
      opciones: ['Las dos cambian', 'No cambian', 'Solo cambia la del frío'],
      instruccion: 'Lleve la salida pedida a ' + T1(M.CASO[K('Tho')] + 3) + ' y mire las dos barras de arriba en la figura.',
      cumple: function (e) { return Math.abs(e[K('Tho')] - (M.CASO[K('Tho')] + 3)) < 0.051; },
      correcta: function (rn, rb) { var a = E(rb).bal, b = E(rn).bal, dh = Math.abs(a.Tho - b.Tho), dc = Math.abs(a.Tco - b.Tco); return dh < 1e-6 && dc < 1e-6 ? 1 : (dh < 1e-6 ? 2 : 0); },
      explica: function (rn, rb) { var a = E(rb), b = E(rn); return 'Las salidas siguen en ' + T1(b.bal.Tho) + ' y ' + T1(b.bal.Tco) + ': el objetivo no entra en la operación. Lo que cambia es el área que pediría, de ' + m2(a.Areq) + ' a ' + m2(b.Areq) + ', y con ella el sobrediseño' + (isFinite(a.over) && isFinite(b.over) ? ', de ' + signo(a.over) + ' a ' + signo(b.over) : '') + '.'; }
    },
    figuras: [BAL, ALT],
    calculo: function (r) {
      var R = E(r), sc = R.spec, s = M.mstate(M.estadoDe(r.s, q)), hot = sc.target === 'hot', lim = hot && sc.limit != null;
      var pasos = [
        { titulo: 'El calor que pide el objetivo',
          texto: hot ? 'Para que ' + caliente + ' salga a la temperatura pedida, tiene que ceder este calor, con su cₚ a la temperatura media.' : 'Para que el frío salga a la temperatura pedida, tiene que recibir este calor.',
          ec: hot ? '\\dot Q_{obj} = C_c\\,(T_{c,e} - T_{obj})' : '\\dot Q_{obj} = C_f\\,(T_{obj} - T_{f,e})',
          num: hot ? '\\dot Q_{obj} = ' + kn(sc.Ch, 0) + ' \\times (' + kn(R.Thi, 1) + ' - ' + kn(sc.goal, 1) + ') = ' + kn(sc.Q / 1000, 1) + '\\ \\mathrm{kW}' : '\\dot Q_{obj} = ' + kn(sc.Cc, 0) + ' \\times (' + kn(sc.goal, 1) + ' - ' + kn(R.Tci, 1) + ') = ' + kn(sc.Q / 1000, 1) + '\\ \\mathrm{kW}',
          libro: [LIB + '#sec-hx-idea', 'Libro, sección 22.1'] }];
      if (lim) pasos.push({ titulo: 'Lo que cabe en el frío',
        texto: 'La red de servicios no recibe el frío por encima de su límite. Dentro de él, el frío absorbe a lo sumo este calor; si el objetivo pide más, ninguna área lo arregla.',
        ec: '\\dot Q_{máx} = C_f\\,(T_{lím} - T_{f,e}) \\qquad \\dot m_{f,mín} = \\frac{\\dot Q_{obj}}{c_{p,f}\\,(T_{lím} - T_{f,e})}',
        num: '\\dot Q_{máx} = ' + kn(sc.Cc, 0) + ' \\times (' + kn(sc.limit, 1) + ' - ' + kn(R.Tci, 1) + ') = ' + kn(sc.Qcmax / 1000, 1) + '\\ \\mathrm{kW} \\\\ \\dot m_{f,mín} = \\frac{' + kn(sc.Q, 0) + '}{' + kn(sc.cpc, 0) + ' \\times ' + kn(sc.limit - R.Tci, 1) + '} = ' + kn(sc.mcNeed, 2) + '\\ \\mathrm{kg/s}',
        res: sc.limitOk ? 'El objetivo es posible: hay ' + un(s.mc, 2, 'kg/s') + '.' : 'El objetivo no es posible: el frío tendría que volver a ' + T1(sc.Tco) + '.', libro: [LIB + '#sec-hx-eleccion', 'Libro, sección 22.2'] });
      pasos.push({ titulo: 'La operación no cambia', texto: 'El objetivo no entra en el cálculo de las salidas: con él se calcula aparte el diseño, que dice qué área haría falta para llegar a él y si es posible con estos caudales. Si el equipo instalado tiene esa área, las dos cosas coinciden.',
        num: 'A_{obj} = ' + (isFinite(R.Areq) ? kn(R.Areq, 2) + '\\ \\mathrm{m^2}' : '\\text{no existe}') + ' \\qquad A = ' + kn(R.Aav, 2) + '\\ \\mathrm{m^2}', libro: [LIB + '#sec-hx-instalado', 'Libro, sección 22.11.13'] });
      return { intro: 'Antes de cualquier área, el balance dice si lo que pide el proceso es posible: el calor que pide el objetivo tiene que caber en el frío dentro de su límite de retorno.', pasos: pasos,
        libro: [[LIB + '#sec-hx-idea', 'Sección 22.1, El calor que pasa de una corriente a otra'], [LIB + '#sec-hx-instalado', 'Sección 22.11.13, La prueba en planta']] };
    }
  };

  /* ---------- 3. La diferencia media, F y la efectividad ---------- */
  var SF = {};
  var FIG_F = {
    titulo: DP ? 'Contracorriente y paralelo' : 'El factor F', ancha: true, tipo: 'svg', vista: [420, 366],
    alt: ST ? 'Curvas del factor F contra P para varios R con una coraza y con varias corazas en serie, la curva del equipo y los puntos de la operación y del objetivo; bajo 0,75 la zona que no se acepta.' : (PL ? 'El factor F de las placas contra Nₕ, interpolado entre los dos valores de McCabe, con los puntos de la operación y del objetivo.' : (AC ? 'El factor F del flujo cruzado contra el NTU para varios Cr, con los puntos de la operación y del objetivo.' : 'Temperaturas a lo largo del mismo equipo en contracorriente y en paralelo.')),
    montar: function (g) { SF.g = g; },
    poner: function (r) {
      var g = SF.g, R = E(r), sc = R.spec; vaciar(g);
      if (!R.bal.physical) { mensaje(g, 420, 366, sinIntercambio(R)); return; }
      var a, k, i;
      if (ST) {
        a = ejes(g, { x0: 52, x1: 404, y0: 40, y1: 318, xmin: 0, xmax: 1, ymin: 0.5, ymax: 1, xt: 'P, de los tubos', yt: 'F', dx: 0.2, dy: 0.1 });
        el('rect', { x: 52, y: a.Y(0.75), width: 352, height: a.Y(0.5) - a.Y(0.75), fill: C.fuera, opacity: 0.6 }, g);
        rotulo(g, 60, a.Y(0.53), 'F < 0,75: no se acepta', 'f-ts f-alerta');
        var Nalt = Math.max(2, R.Ns);
        [1, Nalt].forEach(function (N) {
          [0.2, 0.4, 0.6, 0.8, 1, 1.5, 2, 3, 4].forEach(function (Rv) {
            var pts = []; for (i = 1; i <= 160; i++) { var P = i / 161, f = M.Fshells(P, Rv, N); if (f.ok && f.F >= 0.5) pts.push([a.X(P), a.Y(f.F)]); else if (pts.length) break; }
            linea(g, pts, N === R.Ns ? C.guia : C.borde, N === R.Ns ? 1.3 : 1.1, { 'clip-path': a.clip, 'stroke-dasharray': N > 1 ? '5 3' : 'none' });
            if (N === Math.max(1, R.Ns) && [0.4, 1, 2, 4].indexOf(Rv) >= 0 && pts.length) { var lp = pts[pts.length - 1]; rotulo(g, lp[0] + 3, Math.min(lp[1] + 16, 314), 'R ' + num(Rv, 1), 'f-ts'); }
          });
        });
        if (!R.steam) {
          var cp = []; for (i = 1; i <= 200; i++) { var P2 = i / 201, f2 = M.Fshells(P2, R.R, R.Ns); if (f2.ok && f2.F >= 0.5) cp.push([a.X(P2), a.Y(f2.F)]); else if (cp.length) break; }
          linea(g, cp, C.tinta, 2.6, { 'clip-path': a.clip });
          if (sc.Fr.ok && Math.abs(sc.P - R.P) > 0.012) { punto(g, a.X(sc.P), a.Y(sc.F), false); rotulo(g, a.X(sc.P) + 9, a.Y(sc.F) + 22, 'objetivo, F ' + num(sc.F, 3), 'f-ts'); }
          if (R.Fr.ok) { punto(g, a.X(R.P), a.Y(R.F), true); var izq = R.P > 0.55; rotulo(g, a.X(R.P) + (izq ? -10 : 10), a.Y(R.F) + (R.F > 0.94 ? 24 : -12), 'operación, F ' + num(R.F, 3), 'f-v', izq ? 'end' : 'start'); }
          if (!sc.Fr.ok) rotulo(g, 228, 74, 'con ' + M.NCOR[R.Ns] + ' el objetivo no tiene solución', 'f-v f-alerta', 'middle');
          tx(g, 404, 24, 'continua: 1 coraza · trazos: ' + Nalt + ' corazas', 'f-ts', 'end');
        } else rotulo(g, 228, 90, 'con un lado a temperatura constante, F = 1', 'f-v', 'middle');
        return;
      }
      if (PL) {
        a = ejes(g, { x0: 52, x1: 404, y0: 40, y1: 318, xmin: 0, xmax: 10, ymin: 0.7, ymax: 1, xt: 'Nₕ = ΔT de la corriente / ΔTml', yt: 'F', dy: 0.05 });
        var pts = []; for (i = 0; i <= 200; i++) { var nh = 10 * i / 200; pts.push([a.X(nh), a.Y(M.Fplate(nh))]); }
        linea(g, pts, C.tinta, 2.6);
        [[3, 0.95, 'Nₕ = 3: 0,95, de McCabe'], [5.333, 0.9, 'Nₕ = 5,33: 0,9, del ejemplo 15.5']].forEach(function (p, j) {
          el('circle', { cx: a.X(p[0]), cy: a.Y(p[1]), r: 5, fill: C.blanco, stroke: C.guia, 'stroke-width': 1.6 }, g);
          el('circle', { cx: 66, cy: a.Y(0.74 - 0.025 * j) - 5, r: 5, fill: C.blanco, stroke: C.guia, 'stroke-width': 1.6 }, g);
          tx(g, 78, a.Y(0.74 - 0.025 * j), p[2], 'f-ts');
        });
        if (isFinite(sc.NH) && Math.abs(sc.NH - R.NH) > 0.08) { punto(g, a.X(Math.min(10, sc.NH)), a.Y(sc.F), false); rotuloPunto(g, a.X(Math.min(10, sc.NH)), a.Y(sc.F) + 22, 'objetivo, F ' + num(sc.F, 3), 'f-ts', 404); }
        if (isFinite(R.NH)) { punto(g, a.X(Math.min(10, R.NH)), a.Y(R.F), true); rotuloPunto(g, a.X(Math.min(10, R.NH)), a.Y(R.F) + 26, 'operación, F ' + num(R.F, 3), 'f-v', 404); }
        return;
      }
      if (AC) {
        a = ejes(g, { x0: 52, x1: 404, y0: 40, y1: 318, xmin: 0, xmax: 4, ymin: 0.5, ymax: 1, xt: 'NTU = UA/Cmín', yt: 'F', dy: 0.1 });
        el('rect', { x: 52, y: a.Y(0.75), width: 352, height: a.Y(0.5) - a.Y(0.75), fill: C.fuera, opacity: 0.6 }, g);
        [0.25, 0.5, 0.75, 1].forEach(function (Cr) {
          var p2 = []; for (i = 1; i <= 120; i++) { var n = 4 * i / 120, f = M.Fgen(R.epsFn(n, Cr), Cr, R.epsFn); if (f.ok) p2.push([a.X(n), a.Y(Math.min(1, f.F))]); }
          linea(g, p2, C.borde, 1.3);
        });
        var pe = []; for (i = 1; i <= 120; i++) { var ne = 4 * i / 120, fe = M.Fgen(R.epsFn(ne, R.rate.Cr), R.rate.Cr, R.epsFn); if (fe.ok) pe.push([a.X(ne), a.Y(Math.min(1, fe.F))]); }
        linea(g, pe, C.tinta, 2.4);
        tx(g, 60, 304, 'grises: Cr = 0,25, 0,5, 0,75 y 1; en tinta, Cr = ' + num(R.rate.Cr, 2), 'f-ts');
        if (sc.Fr.ok && isFinite(R.NTUreq) && Math.abs(R.NTUreq - R.rate.NTU) > 0.04) { punto(g, a.X(Math.min(4, R.NTUreq)), a.Y(sc.F), false); rotulo(g, a.X(Math.min(4, R.NTUreq)) + 9, a.Y(sc.F) + 22, 'objetivo, F ' + num(sc.F, 3), 'f-ts'); }
        if (R.Fr.ok) { punto(g, a.X(Math.min(4, R.rate.NTU)), a.Y(R.F), true); rotulo(g, a.X(Math.min(4, R.rate.NTU)) + 10, a.Y(R.F) - 12, 'operación, F ' + num(R.F, 3), 'f-v'); }
        tx(g, 404, 24, R.geo.Np + (R.geo.Np === 1 ? ' paso' : ' pasos en contra-cruce'), 'f-ts', 'end');
        return;
      }
      // las entradas van como caliente y frío; hxProfile reparte cada una a su lado con hotShell (como profileAll)
      var UA = R.Ud * R.Aav, ph = function (cfg) { return M.hxProfile({ Ch: R.steam ? 1e12 : R.Ch, Cc: R.Cc, UA: UA, Thi: R.Thi, Tci: R.Tci, cfg: cfg, passes: 1, hotShell: R.hotShell, n: 60 }); };
      var pc = ph('contra'), pp = ph('paralelo'), all = pc.shell.concat(pc.tubes[0], pp.shell, pp.tubes[0]), lo = Math.min.apply(null, all), hi = Math.max.apply(null, all), pad = (hi - lo) * 0.08 + 1;
      a = ejes(g, { x0: 52, x1: 404, y0: 40, y1: 318, xmin: 0, xmax: 1, ymin: lo - pad, ymax: hi + pad, xt: 'x/L en las horquillas', yt: 'temperatura, °C', dx: 0.2 });
      var ln = function (arr, col, dash, w) { linea(g, arr.map(function (T, j) { return [a.X(j / (arr.length - 1)), a.Y(T)]; }), col, w, { 'clip-path': a.clip, 'stroke-dasharray': dash }); };
      var hs = R.hotShell;
      ln(hs ? pp.shell : pp.tubes[0], CAL, '6 4', 1.8); ln(hs ? pp.tubes[0] : pp.shell, FRI, '6 4', 1.8); ln(hs ? pc.shell : pc.tubes[0], CAL, 'none', 2.8); ln(hs ? pc.tubes[0] : pc.shell, FRI, 'none', 2.8);
      tx(g, 404, 13, 'continua: contracorriente, ' + kWu(pc.Q), 'f-ts', 'end');
      tx(g, 404, 31, 'trazos: paralelo, ' + kWu(pp.Q), 'f-ts', 'end');
    }
  };
  var FIG_E = {
    titulo: 'La efectividad', tipo: 'svg', vista: [380, 366],
    alt: 'Efectividad contra NTU del arreglo del equipo para varios Cr, con el punto del equipo instalado y el del área que pide el objetivo.',
    montar: function (g) { SF.g2 = g; },
    poner: function (r) {
      var g = SF.g2, R = E(r), rt = R.rate; vaciar(g);
      if (!R.bal.physical) { mensaje(g, 380, 366, sinIntercambio(R)); return; }
      var nmax = Math.max(2, Math.ceil(Math.max(rt.NTU, isFinite(R.NTUreq) ? R.NTUreq : 0) * 1.6));
      var a = ejes(g, { x0: 48, x1: 364, y0: 40, y1: 318, xmin: 0, xmax: nmax, ymin: 0, ymax: 1, xt: 'NTU = UA/Cmín', yt: 'ε', dy: 0.2 });
      [0, 0.25, 0.5, 0.75, 1].forEach(function (Cr) { var pts = []; for (var i = 0; i <= 120; i++) { var n = nmax * i / 120; pts.push([a.X(n), a.Y(R.epsFn(n, Cr))]); } linea(g, pts, C.borde, 1.3, { 'clip-path': a.clip }); });
      var cp = []; for (var i = 0; i <= 160; i++) { var n2 = nmax * i / 160; cp.push([a.X(n2), a.Y(R.epsFn(n2, rt.Cr))]); }
      linea(g, cp, FRI, 2.8, { 'clip-path': a.clip });
      if (isFinite(R.NTUreq)) { punto(g, a.X(R.NTUreq), a.Y(R.epsReq), false); rotuloPunto(g, a.X(R.NTUreq), a.Y(R.epsReq) + 24, 'con el área del objetivo', 'f-ts', 376); }
      punto(g, a.X(rt.NTU), a.Y(rt.eps), true);
      rotuloPunto(g, a.X(rt.NTU), a.Y(rt.eps) - 12, 'este equipo, ε ' + num(rt.eps, 3), 'f-v', 376);
      tx(g, 364, 24, 'Cr = ' + num(rt.Cr, 3), 'f-ts', 'end');
    }
  };
  var PRED_F = {
    st: { k: 'arr', b: '2-n', n: '3-n', q: function (rb) { return 'Con dos corazas en serie F vale ' + num(E(rb).F, 3) + '. Con tres corazas, ¿qué pasa con F?'; }, op: ['Sube', 'Baja', 'No cambia'], ins: 'Escoja 3 corazas en serie y mire el número de la izquierda.',
      ok: function (rn, rb) { var d = E(rn).F - E(rb).F; return d > 1e-4 ? 0 : (d < -1e-4 ? 1 : 2); },
      ex: function (rn, rb) { return 'F sube a ' + num(E(rn).F, 3) + ': con más corazas en serie el arreglo se acerca a la contracorriente pura, donde F = 1, y cada coraza trabaja con un P más pequeño.'; } },
    pl: { k: 'plN', b: 337, n: 169, q: function (rb) { return 'Con 337 placas por sección la efectividad es ' + num(E(rb).rate.eps, 3) + '. Con 169 placas, la mitad, ¿qué pasa con la efectividad?'; }, op: ['Baja a la mitad', 'Baja, pero bastante menos que a la mitad', 'No cambia'], ins: 'Lleve las placas a 169 y mire la efectividad en la figura de la derecha.',
      ok: function (rn, rb) { var x = E(rn).rate.eps / E(rb).rate.eps; return x < 0.55 ? 0 : (x > 0.98 ? 2 : 1); },
      ex: function (rn, rb) { var a = E(rb), b = E(rn); return 'Baja de ' + num(a.rate.eps, 3) + ' a ' + num(b.rate.eps, 3) + '. Con la mitad de las placas el área baja a la mitad, pero el caudal por canal se duplica y U sube de ' + num(a.Ud, 0) + ' a ' + un(b.Ud, 0, 'W/(m²·K)') + '; además, la efectividad crece cada vez más despacio con el NTU.'; } },
    dp: { k: 'dpArr', b: 'paralelo', n: 'contra', q: function (rb) { return 'En paralelo las nueve horquillas transfieren ' + kWu(E(rb).bal.Q) + '. En contracorriente, con las mismas horquillas, ¿cuánto transfieren?'; }, op: ['Más', 'Menos', 'Lo mismo'], ins: 'Escoja «Contracorriente» en el sentido de los flujos y mire la figura de la izquierda.',
      ok: function (rn, rb) { var d = E(rn).bal.Q - E(rb).bal.Q; return d > 1 ? 0 : (d < -1 ? 1 : 2); },
      ex: function (rn, rb) { var a = E(rb), b = E(rn); return 'Transfieren ' + kWu(b.bal.Q) + ' contra ' + kWu(a.bal.Q) + '. En paralelo la efectividad tiene techo, 1/(1 + Cr) = ' + num(1 / (1 + a.rate.Cr), 3) + ', y las dos salidas se juntan; en contracorriente la diferencia de temperatura es pareja a lo largo del equipo y ε llega a ' + num(b.rate.eps, 3) + '.'; } },
    ac: { k: 'acPass', b: 4, n: 1, q: function (rb) { return 'Con cuatro pasos F vale ' + num(E(rb).F, 3) + '. Con un solo paso por los tubos, ¿qué pasa con F?'; }, op: ['Sube', 'Baja', 'No cambia'], ins: 'Escoja 1 en los pasos por tubos y mire el número de la izquierda.',
      ok: function (rn, rb) { var d = E(rn).F - E(rb).F; return d > 1e-4 ? 0 : (d < -1e-4 ? 1 : 2); },
      ex: function (rn, rb) { return 'F baja a ' + num(E(rn).F, 3) + ': con un solo paso el aire cruza el haz una vez, en flujo cruzado puro; con más pasos en contra-cruce el equipo se acerca a la contracorriente.'; } }
  }[q];
  var MLDT = {
    id: q + '-mldt', titulo: 'La diferencia media y la efectividad', corto: 'F y ε', _eq: q,
    pregunta: '¿Qué área pide el objetivo, y cuánto calor da el área instalada?',
    controles: ST ? [K('arr'), K('Np'), K('Amode'), K('Adato')] : (PL ? [K('plSec'), K('plN'), K('Amode'), K('Adato')] : (DP ? [K('dpArr'), K('dpN'), K('Amode'), K('Adato')] : [K('acPass'), K('acTpr'), K('Amode'), K('Adato')])),
    mas: (ST ? [K('lenIdx')] : (PL ? [K('plL')] : (DP ? [K('dpLen')] : [K('acLen')]))).concat([K('Umode'), K('Uclean'), K('Rd'), K('constProps'), K('cpHot')]).concat(AC ? [] : [K('cpCold')]),
    datos: ST ? [K('arr'), K('Np'), K('Adato')] : (PL ? [K('plSec'), K('plN'), K('Adato')] : (DP ? [K('dpArr'), K('dpN'), K('Adato')] : [K('acPass'), K('acTpr'), K('Adato')])),
    info: function (r) {
      var R = E(r), g = R.geo;
      if (ST) return g.Nt + ' tubos por coraza; ' + m2(g.Ageo) + ' de área de la geometría' + (R.Ns > 1 ? ' en las ' + R.Ns + ' corazas' : '') + '; L/Dₛ ' + num(g.LDs, 1) + '.';
      if (PL) return g.nh + ' canales del caliente y ' + g.nc + ' del frío; ' + m2(g.Ageo) + ' de área' + (g.nSec > 1 ? ' en las ' + g.nSec + ' secciones' : '') + '. La placa mide unos ' + un(g.H, 2, 'm') + ' con sus puertos.';
      if (DP) return m2(g.Ageo / g.nhp) + ' por horquilla; ' + m2(g.Ageo) + ' en total; ' + un(g.Ltot, 1, 'm') + ' de tubo.';
      return g.Nt + ' tubos de 1″; haz de ' + num(g.W, 2) + ' × ' + un(g.Lt, 1, 'm') + '; ' + g.fans + (g.fans === 1 ? ' ventilador' : ' ventiladores') + '.';
    },
    kpis: function (r) {
      var R = E(r), sc = R.spec, ok = R.bal.physical, Fone = R.steam || DP;
      return [
        { etiqueta: 'Factor F', valor: !ok ? 'sin dato' : (Fone ? '1' : (R.Fr.ok ? num(R.F, 3) : 'imposible')), nota: Fone ? (R.steam ? 'un lado a T constante' : 'un paso por lado') : 'de la operación', alerta: ok && !Fone && (!R.Fr.ok || R.F < 0.75) },
        { etiqueta: 'Efectividad', valor: ok ? num(R.rate.eps, 3) : 'sin dato', nota: ok ? 'ε, con NTU ' + num(R.rate.NTU, 2) : '' },
        { etiqueta: 'Área del objetivo', valor: isFinite(R.Areq) ? num(R.Areq, R.Areq < 10 ? 2 : 1) : 'no existe', unidad: isFinite(R.Areq) ? 'm²' : '', nota: 'hay ' + m2(R.Aav) + (isFinite(R.over) ? ', ' + signo(R.over) : ''), alerta: !sc.met || !isFinite(R.over) }
      ];
    },
    veredicto: function (r) {
      var R = E(r), sc = R.spec;
      if (!R.bal.physical) return { alerta: true, html: sinIntercambio(R) };
      if (ST && !R.steam && R.Fr.ok && R.F < 0.75) return { alerta: true, html: 'F = <b>' + num(R.F, 3) + '</b>, bajo 0,75: el diseño queda en la zona empinada de la curva. Agregue una coraza.' };
      if (!isFinite(R.Areq)) return { alerta: true, html: 'Con estos caudales el objetivo <b>no tiene área</b> que lo cumpla; el equipo da ε = ' + num(R.rate.eps, 3) + '.' };
      return { alerta: R.over < -0.005, html: 'El objetivo pide <b>' + m2(R.Areq) + '</b>; con ' + m2(R.Aav) + ' el equipo da ε = ' + num(R.rate.eps, 3) + '.' };
    },
    prediccion: {
      base: (function () { var o = {}; o[K(PRED_F.k)] = PRED_F.b; return o; })(), llevar: (function () { var o = {}; o[K(PRED_F.k)] = PRED_F.n; return o; })(),
      pregunta: PRED_F.q, opciones: PRED_F.op, instruccion: PRED_F.ins,
      cumple: function (e) { return e[K(PRED_F.k)] === PRED_F.n; }, correcta: PRED_F.ok, explica: PRED_F.ex
    },
    figuras: [FIG_F, FIG_E],
    calculo: function (r) {
      var R = E(r), sc = R.spec, rt = R.rate;
      if (!R.bal.physical) return { intro: 'Sin intercambio no hay diferencia media.', pasos: [{ titulo: 'Sin intercambio', texto: sinIntercambio(R), libro: [LIB + '#sec-hx-mldt', 'Libro, sección 22.3'] }], libro: [[LIB + '#sec-hx-mldt', 'Sección 22.3']] };
      var Pr = (sc.Tco - R.Tci) / (R.Thi - R.Tci), Rr = (R.Thi - sc.Tho) / (sc.Tco - R.Tci);
      var pasos = [
        { titulo: 'La diferencia media logarítmica', texto: 'Con las salidas que pide el proceso, la diferencia media se calcula siempre como si el equipo fuera de contracorriente' + (R.arr === 'paralelo' ? '; en paralelo, con sus propios extremos' : '') + '. La media aritmética la sobrestima.',
          ec: '\\Delta T_{lm} = \\frac{\\Delta T_1 - \\Delta T_2}{\\ln(\\Delta T_1/\\Delta T_2)}',
          num: '\\Delta T_{lm} = \\frac{' + kn(sc.d1, 2) + ' - ' + kn(sc.d2, 2) + '}{\\ln(' + kn(sc.d1, 2) + '/' + kn(sc.d2, 2) + ')} = ' + kn(sc.LMTD, 2) + '\\ \\mathrm{K} \\qquad \\text{aritmética: } ' + kn((sc.d1 + sc.d2) / 2, 2),
          libro: [LIB + '#eq-hx-mldt', 'Libro, ecuación 22.1'] }];
      if (ST && !R.steam) pasos.push(
        { titulo: 'P, R y el factor F', texto: 'F corrige la diferencia media por el arreglo real de pasos. Con N corazas en serie, la fórmula de una coraza se evalúa con el P de cada coraza. Las dos convenciones de P y R, la de tubos y coraza y la de caliente y frío, dan el mismo F.',
          ec: 'P = \\frac{t_2 - t_1}{T_1 - t_1} \\qquad R = \\frac{T_1 - T_2}{t_2 - t_1} \\qquad F = \\frac{\\frac{\\sqrt{R^2+1}}{R-1}\\ln\\frac{1-P}{1-PR}}{\\ln\\frac{2 - P(R + 1 - \\sqrt{R^2+1})}{2 - P(R + 1 + \\sqrt{R^2+1})}}',
          num: 'P = ' + kn(sc.P, 3) + ' \\qquad R = ' + kn(sc.R, 3) + (sc.Fr.Ps ? ' \\qquad P_1 = ' + kn(sc.Fr.Ps, 4) : '') + ' \\qquad F = ' + (sc.Fr.ok ? kn(sc.F, 4) : '\\text{imposible}') + ' \\\\ P_{cal,fr} = ' + kn(Pr, 3) + ' \\qquad R_{cal,fr} = ' + kn(Rr, 3),
          res: 'El capítulo 22 mantiene F en 0,80 o más y nunca acepta menos de 0,75.' + (R.Ns < 3 && sc.Fr.ok && sc.F < 0.9 && M.Fshells(sc.P, sc.R, R.Ns + 1).ok ? ' Con ' + M.NCOR[R.Ns + 1] + ' F subiría a ' + num(M.Fshells(sc.P, sc.R, R.Ns + 1).F, 3) + '.' : ''),
          libro: [LIB + (R.Ns > 1 ? '#eq-hx-p1' : '#eq-hx-f12'), R.Ns > 1 ? 'Libro, ecuación 22.5' : 'Libro, ecuación 22.4'] });
      else if (PL) pasos.push({ titulo: 'El F de las placas', texto: 'F baja con Nₕ porque los canales de los extremos intercambian por un solo lado y el zigzag se aparta del modelo ideal. McCabe da 0,95 con Nₕ = 3 y 0,9 en su ejemplo 15.5, con 5,33; entre los dos valores, la recta es del simulador.',
        ec: 'N_H = \\frac{\\Delta T_{corriente}}{\\Delta T_{lm}}', num: 'N_H = ' + kn(sc.NH, 2) + ' \\qquad F = ' + kn(sc.F, 3), fuente: 'McCabe, capítulo 15; el libro no da el F de las placas.', libro: [LIB + '#sec-hx-placas', 'Libro, sección 22.8'] });
      else if (AC && !R.steam) pasos.push({ titulo: 'El F del flujo cruzado', texto: 'El aire cruza el haz y el proceso lo recorre por pasos. F sale de comparar la efectividad del flujo cruzado con la de una contracorriente del mismo NTU; la aproximación del flujo cruzado con los dos fluidos sin mezclar es de Incropera, y los pasos se combinan en contra-cruce como corazas en serie.',
        ec: '\\varepsilon = 1 - \\exp\\left[\\frac{\\mathrm{NTU}^{0{,}22}}{C_r}\\left(e^{-C_r\\,\\mathrm{NTU}^{0{,}78}} - 1\\right)\\right]', num: 'F = ' + (sc.Fr.ok ? kn(sc.F, 3) : '\\text{imposible}'), fuente: 'La aproximación es del simulador; el libro da la serie exacta del flujo cruzado.', libro: [LIB + '#eq-hx-eps-cruzado', 'Libro, ecuación 22.19'] });
      else pasos.push({ titulo: 'Sin F que corregir', texto: R.steam ? 'Con un lado que condensa a temperatura constante, F = 1 en cualquier arreglo.' : 'En un doble tubo cada fluido hace un solo paso: no hay F que corregir. En paralelo se usa la diferencia media con sus propios extremos.', num: 'F = 1', libro: [LIB + '#eq-hx-f', 'Libro, ecuación 22.2'] });
      pasos.push(
        { titulo: 'El área que pide el objetivo', texto: 'Con el U de diseño, sucio, la ecuación de diseño da el área para llegar al objetivo. La diferencia con el área limpia es lo que compra el ensuciamiento.',
          ec: 'A = \\frac{\\dot Q}{U\\,F\\,\\Delta T_{lm}}',
          num: isFinite(sc.Areq) ? 'A = \\frac{' + kn(sc.Q, 0) + '}{' + kn(sc.Ud, 1) + ' \\times ' + kn(sc.F, 3) + ' \\times ' + kn(sc.LMTD, 2) + '} = ' + kn(sc.Areq, 2) + '\\ \\mathrm{m^2} \\qquad A_{limpia} = ' + kn(sc.AreqC, 2) : '\\text{el objetivo no tiene área}',
          res: 'El equipo tiene ' + m2(R.Aav) + (isFinite(R.over) ? ', ' + signo(R.over) + ' sobre lo que pide el objetivo.' : '.'), libro: [LIB + '#eq-hx-f', 'Libro, ecuación 22.2'] },
        { titulo: 'La efectividad con el área instalada', texto: 'Con el área instalada, el NTU y la efectividad del arreglo dan la operación sin suponer las salidas. Con el área del objetivo devuelven exactamente la salida objetivo: la diferencia media y la efectividad son el mismo modelo, solo cambia qué se despeja.' + (R.arr === 'paralelo' ? ' En paralelo ε nunca pasa de 1/(1 + Cr) = ' + num(1 / (1 + rt.Cr), 3) + '.' : ''),
          ec: ST ? '\\varepsilon_1 = 2\\left\\{1 + C_r + \\sqrt{1 + C_r^2}\\,\\frac{1 + e^{-\\mathrm{NTU}_1\\sqrt{1+C_r^2}}}{1 - e^{-\\mathrm{NTU}_1\\sqrt{1+C_r^2}}}\\right\\}^{-1}' : (AC ? '\\mathrm{NTU} = \\frac{UA}{C_{mín}} \\qquad C_r = \\frac{C_{mín}}{C_{máx}}' : '\\varepsilon_{cf} = \\frac{1 - e^{-\\mathrm{NTU}(1 - C_r)}}{1 - C_r\\,e^{-\\mathrm{NTU}(1 - C_r)}} \\qquad \\varepsilon_{pf} = \\frac{1 - e^{-\\mathrm{NTU}(1 + C_r)}}{1 + C_r}'),
          num: '\\mathrm{NTU} = ' + kn(rt.NTU, 3) + ' \\qquad C_r = ' + kn(rt.Cr, 3) + ' \\qquad \\varepsilon = ' + kn(rt.eps, 3) + (isFinite(R.NTUreq) ? ' \\\\ \\text{con el área del objetivo: } \\mathrm{NTU} = ' + kn(R.NTUreq, 3) + ',\\ \\varepsilon = ' + kn(R.epsReq, 3) : ''),
          fuente: PL ? 'En placas el simulador aplica el F de McCabe al NTU de la contracorriente.' : '', libro: [LIB + (ST ? '#eq-hx-eps-coraza' : (AC ? '#eq-hx-eps' : '#eq-hx-eps-cc')), ST ? 'Libro, ecuación 22.9' : (AC ? 'Libro, ecuación 22.7' : 'Libro, ecuación 22.8')] });
      return { intro: 'Dos maneras de mirar la misma ecuación: con la salida que pide el proceso, la diferencia media y F dan el área que hace falta; con el área que hay, la efectividad da la salida que resulta.', pasos: pasos,
        libro: [[LIB + '#sec-hx-mldt', 'Sección 22.3, La diferencia media de temperatura y el factor F'], [LIB + '#sec-hx-ntu', 'Sección 22.4, La efectividad y el número de unidades de transferencia']] };
    }
  };

  /* ---------- 4. Las resistencias y la caída de presión ---------- */
  var SC = {};
  function partesU(R) {
    var t = R.tube, sh = R.shell, g = R.geo, res = R.res, s = R.s;
    if (PL) return [['Película del caliente', 1 / sh.h, CAL], ['Ensuciamiento del caliente', s.rfHot, CAL_M, C.tinta], ['Placa x/k', R.Rw, C.metalO], ['Ensuciamiento del frío', s.rfCold, C.aguaO, C.tinta], ['Película del frío', 1 / t.h, FRI]];
    if (DP) return [['Película del ánulo', 1 / sh.h, R.hotShell ? CAL : FRI], ['Ensuciamiento del ánulo', res.fo || 0, R.hotShell ? CAL_M : C.aguaO, C.tinta], ['Pared', R.Rw, C.metalO], ['Ensuciamiento de adentro × dₒ/dᵢ', res.fi || 0, R.hotShell ? C.aguaO : CAL_M, C.tinta], ['Película del tubo × dₒ/dᵢ', g.d / (g.di * t.h), R.hotShell ? FRI : CAL]];
    if (AC) return [['Aire, 1/(ηₒhₒ)', 1 / (sh.etaO * sh.h), FRI], ['Ensuciamiento del aire', res.fo || 0, C.aguaO, C.tinta], ['Pared', R.Rw, C.metalO], ['Ensuciamiento del proceso × Aₒ/Aᵢ', res.fi || 0, CAL_M, C.tinta], ['Proceso × Aₒ/Aᵢ', g.aO / (g.aI * t.h), CAL]];
    var hs = R.hotShell || R.steam;
    return [['Película de la coraza', 1 / sh.h, hs ? CAL : FRI], ['Ensuciamiento de afuera', hs ? s.rfHot : s.rfCold, hs ? CAL_M : C.aguaO, C.tinta], ['Pared', R.Rw, C.metalO], ['Ensuciamiento de adentro × dₒ/dᵢ', (hs ? s.rfCold : s.rfHot) * g.d / g.di, hs ? C.aguaO : CAL_M, C.tinta], ['Película de los tubos × dₒ/dᵢ', g.d / (g.di * t.h), hs ? FRI : CAL]];
  }
  function pilaU(g, y, titulo, partes, alto) {
    var tot = partes.reduce(function (s, p) { return s + p[1]; }, 0), X0 = 20, X1 = 400, x = X0;
    tx(g, X0, y, titulo, 'f-v'); tx(g, X1, y, 'U = ' + un(1 / tot, 0, 'W/(m²·K)'), 'f-v', 'end');
    partes.forEach(function (p) { var w = (X1 - X0) * p[1] / tot; el('rect', { x: x, y: y + 9, width: Math.max(w, 0.5), height: 24, fill: p[2] }, g); if (w > 38) tx(g, x + w / 2, y + 26, num(100 * p[1] / tot, 0) + NB + '%', 'f-tag', 'middle').style.fill = sobre(p[2]); x += w; });
    if (alto === false) return;
    partes.forEach(function (p, k) { var yy = y + 52 + k * 19; el('rect', { x: X0, y: yy - 11, width: 12, height: 12, fill: p[2] }, g); tx(g, X0 + 20, yy, p[0], 'f-ts'); tx(g, X1, yy, num(p[1] * 1e4, 2) + ' × 10⁻⁴', 'f-ts', 'end'); });
  }
  var FIG_R = {
    titulo: 'Las resistencias en serie', ancha: true, tipo: 'svg', vista: [420, 366],
    alt: 'Barra con las resistencias en serie de 1/U: las dos películas, los dos ensuciamientos y la pared, cada una con su parte del total; con U como dato, la barra del dato y la de la geometría como referencia.',
    montar: function (g) { SC.g = g; },
    poner: function (r) {
      var g = SC.g, R = E(r); vaciar(g);
      if (!R.bal.physical) { mensaje(g, 420, 366, sinIntercambio(R)); return; }
      var partes = partesU(R);
      if (R.s.Umode === 'dato') {
        pilaU(g, 24, 'El dato del enunciado', [['1/U limpio', 1 / R.Uc, C.metalM, C.tinta], ['Ensuciamiento total Rd', R.s.Rd, CAL_M, C.tinta]]);
        tx(g, 20, 150, 'Lo que daría la geometría, como referencia', 'f-t');
        pilaU(g, 176, 'Las correlaciones', partes);
      } else pilaU(g, 24, 'Por m² de ' + (PL ? 'placa' : (AC ? 'área aleteada' : 'área de afuera')), partes);
    }
  };
  function reglas(R) {
    var t = R.tube, sh = R.shell, f = [], lab = R.lab;
    if (t.u != null) f.push({ nombre: PL ? 'Velocidad del frío' : 'Velocidad en ' + (DP ? 'el tubo' : lab.a), v: t.u, lo: R.vt[0], hi: R.vt[1], max: PL ? 1.4 : 3, u: 'm/s', d: 2, sub: num(R.vt[0], 1) + ' a ' + num(R.vt[1], 1) + ' m/s' });
    if (sh.u != null) f.push({ nombre: AC ? 'Aire de frente' : (PL ? 'Velocidad del caliente' : (DP ? 'Velocidad en el ánulo' : 'Velocidad en la coraza')), v: sh.u, lo: (ST ? [0.3, 1] : R.vs)[0], hi: (ST ? [0.3, 1] : R.vs)[1], max: PL ? 1.4 : (AC ? 8 : (ST ? 1.5 : 3)), u: 'm/s', d: 2, sub: num((ST ? 0.3 : R.vs[0]), 1) + ' a ' + num((ST ? 1 : R.vs[1]), 1) + ' m/s' });
    if (R.dPt != null) f.push({ nombre: 'Caída ' + (PL ? 'del frío' : 'en ' + lab.a), v: R.dPt / 1000, lo: 0, hi: R.dpLimT / 1000, max: Math.max(120, 1.6 * R.dPt / 1000), u: 'kPa', d: 1, sub: 'hasta ' + un(R.dpLimT / 1000, 0, 'kPa'), soloMax: true });
    if (R.dPs != null && !AC) f.push({ nombre: 'Caída ' + (PL ? 'del caliente' : 'en ' + lab.b), v: R.dPs / 1000, lo: 0, hi: R.dpLimS / 1000, max: Math.max(120, 1.6 * R.dPs / 1000), u: 'kPa', d: 1, sub: 'hasta ' + un(R.dpLimS / 1000, 0, 'kPa'), soloMax: true });
    if (AC) f.push({ nombre: 'Caída del aire', v: R.dPs, lo: 50, hi: 250, max: 400, u: 'Pa', d: 0, sub: '50 a 250 Pa', soloMax: true });
    return f;
  }
  var FIG_V = {
    titulo: 'Velocidades y caídas', tipo: 'svg', vista: [380, 366],
    alt: 'Las velocidades y las caídas de presión de cada lado contra lo que recomienda el libro, con el valor del equipo marcado en cada banda.',
    montar: function (g) { SC.g2 = g; },
    poner: function (r) {
      var g = SC.g2, R = E(r); vaciar(g);
      if (!R.bal.physical) { mensaje(g, 380, 366, sinIntercambio(R)); return; }
      reglas(R).forEach(function (q2, i) { regla(g, 24 + i * 68, 20, 360, q2); });
    }
  };
  var PRED_C = {
    st: { k: 'baff', b: 0.4, n: 0.2, q: function (rb) { return 'Con los bafles a 0,40 Dₛ la coraza pierde ' + kPa(E(rb).dPs) + '. Si el espaciado baja a la mitad, ¿qué pasa con esa caída?'; }, op: ['Se duplica', 'Crece mucho más del doble', 'Baja'], ins: 'Lleve el espaciado de los bafles a 0,20 Dₛ y mire la figura de la derecha.',
      ok: function (rn, rb) { var x = E(rn).dPs / E(rb).dPs; return x < 1 ? 2 : (x <= 2.6 ? 0 : 1); },
      ex: function (rn, rb) { var a = E(rb), b = E(rn); return 'La caída pasa de ' + kPa(a.dPs) + ' a ' + kPa(b.dPs) + ', ' + num(b.dPs / a.dPs, 1) + ' veces. Con la mitad del espaciado la velocidad se duplica y la caída crece con su cuadrado; también se duplican los cruces entre bafles. El h de la coraza sube de ' + num(a.shell.h, 0) + ' a ' + un(b.shell.h, 0, 'W/(m²·K)') + '.'; } },
    pl: { k: 'plB', b: 1, n: 0, q: function (rb) { return 'Con 3 mm entre placas U vale ' + un(E(rb).Ud, 0, 'W/(m²·K)') + '. Con 2 mm, ¿qué pasa con U?'; }, op: ['Sube', 'Baja', 'No cambia'], ins: 'Escoja 2 mm en la separación entre placas y mire el número de la izquierda.',
      ok: function (rn, rb) { var d = E(rn).Ud - E(rb).Ud; return d > 1 ? 0 : (d < -1 ? 1 : 2); },
      ex: function (rn, rb) { var a = E(rb), b = E(rn); return 'U sube a ' + un(b.Ud, 0, 'W/(m²·K)') + ': con canales más angostos el agua corre más rápido (' + un(a.tube.u, 2, 'm/s') + ' y ' + un(b.tube.u, 2, 'm/s') + ') y las películas mejoran; la caída de presión del frío pasa de ' + kPa(a.dPt) + ' a ' + kPa(b.dPt) + '.'; } },
    dp: { k: 'dpSize', b: '4x3', n: '3x2', q: function (rb) { return 'Con tubos de 4″ × 3″ el tubo interior pierde ' + kPa(E(rb).dPt) + '. Con 3″ × 2″, ¿qué pasa con esa caída?'; }, op: ['Sube', 'Baja', 'No cambia'], ins: 'Escoja 3″ × 2″ en los tubos y mire la figura de la derecha.',
      ok: function (rn, rb) { var d = E(rn).dPt - E(rb).dPt; return d > 1 ? 0 : (d < -1 ? 1 : 2); },
      ex: function (rn, rb) { var a = E(rb), b = E(rn); return 'Sube a ' + kPa(b.dPt) + ': el tubo interior es más angosto y el mismo caudal corre a ' + un(b.tube.u, 2, 'm/s') + ' en lugar de ' + un(a.tube.u, 2, 'm/s') + '.'; } },
    ac: { k: 'acRows', b: 4, n: 6, q: function (rb) { return 'Con cuatro filas el aire pierde ' + un(E(rb).dPs, 0, 'Pa') + ' en el haz. Con seis filas, ¿cuánto pierde?'; }, op: ['La mitad más, en proporción a las filas', 'Más del doble', 'Menos'], ins: 'Escoja 6 filas de tubos y mire la figura de la derecha.',
      ok: function (rn, rb) { var x = E(rn).dPs / E(rb).dPs; return x < 1 ? 2 : (x > 1.9 ? 1 : 0); },
      ex: function (rn, rb) { var a = E(rb), b = E(rn); return 'Pierde ' + un(b.dPs, 0, 'Pa') + ', ' + num(b.dPs / a.dPs, 2) + ' veces más: el aire cruza el haz con la misma velocidad de frente y cada fila suma su caída. A cambio, el área aleteada crece y el proceso sale más frío.'; } }
  }[q];
  var COEF = {
    id: q + '-coef', titulo: 'Las resistencias y la caída de presión', corto: 'U y Δp', _eq: q,
    pregunta: '¿Qué resistencia manda en 1/U, y cuánta presión cuesta?',
    controles: ST ? [K('baff'), K('shellIdx'), K('tube'), K('layout')] : (PL ? [K('plB'), K('plW'), K('plL'), K('plT')] : (DP ? [K('dpSize'), K('dpLen'), K('hotShell')] : [K('acFin'), K('acFh'), K('acRows'), K('acLen')])),
    mas: (ST ? [K('head'), K('hotShell'), K('Np')] : (PL ? [K('plN')] : (DP ? [K('dpN')] : [K('acTpr'), K('acPass')]))).concat([K('Umode'), K('rfHot'), K('rfCold')]).concat(ST ? [K('shellCorr')] : []).concat([K('hCond'), K('mat')]),
    datos: ST ? [K('baff'), K('shellIdx'), K('tube')] : (PL ? [K('plB'), K('plW'), K('plL')] : (DP ? [K('dpSize'), K('dpLen')] : [K('acFin'), K('acRows'), K('acLen')])),
    info: function (r) {
      var R = E(r), g = R.geo;
      if (ST) return 'Paso pₜ = ' + un(g.pt * 1000, 2, 'mm') + ' (' + num(g.pt / g.d, 2) + ' dₒ)' + (R.s.layout !== 'tri' ? ', con carril de limpieza de ¼″' : '') + '; B = ' + un(g.B * 1000, 0, 'mm') + ', ' + g.Nb + ' bafles; holgura coraza y haz de ' + un((g.Ds - g.Db) * 1000, 0, 'mm') + ' (' + g.head.long.toLowerCase() + ').';
      if (PL) return 'Dₑ = 2b = ' + un(g.De * 1000, 1, 'mm') + '; la pared de ' + un(g.tp * 1000, 1, 'mm') + ' de ' + R.mat.name.toLowerCase() + ' da k/x = ' + un(1 / R.Rw, 0, 'W/(m²·K)') + '.';
      if (DP) return 'Ánulo de ' + un(g.De * 1000, 1, 'mm') + ' (Dₑ = D₂ − D₁); tubo interior de ' + un(g.di * 1000, 1, 'mm') + ' por dentro.';
      return 'Aletas de ' + un(g.Df * 1000, 0, 'mm') + ' de diámetro; área aleteada ' + num(g.ratio, 1) + ' veces la del tubo desnudo; eficiencia de aleta de ' + pct(R.shell.etaF) + '.';
    },
    kpis: function (r) {
      var R = E(r), ok = R.bal.physical, rr = ok ? reglas(R) : [], peor = null;
      rr.forEach(function (q2) { if (q2.u !== 'm/s') { var x = q2.v / q2.hi; if (!peor || x > peor.x) peor = { q: q2, x: x }; } });
      var v0 = rr[0];
      return [
        { etiqueta: 'U de diseño', valor: ok ? num(R.Ud, 0) : 'sin dato', unidad: 'W/(m²·K)', nota: 'limpio ' + num(R.Uc, 0) + (R.s.Umode === 'dato' ? ', dato' : ', calculado') },
        { etiqueta: v0 ? v0.nombre : 'Velocidad', valor: v0 ? num(v0.v, 2) : 'sin dato', unidad: 'm/s', nota: v0 ? v0.sub : '', alerta: !!v0 && (v0.v < v0.lo - 1e-9 || v0.v > v0.hi + 1e-9) },
        { etiqueta: peor ? peor.q.nombre : 'Caída de presión', valor: peor ? num(peor.q.v, peor.q.d) : 'sin dato', unidad: peor ? peor.q.u : '', nota: peor ? peor.q.sub : '', alerta: !!peor && peor.x > 1 + 1e-9 }
      ];
    },
    veredicto: function (r) {
      var R = E(r); if (!R.bal.physical) return { alerta: true, html: sinIntercambio(R) };
      var p = partesU(R), tot = 0, mx = p[0]; p.forEach(function (x) { tot += x[1]; if (x[1] > mx[1]) mx = x; });
      var mal = reglas(R).filter(function (q2) { return q2.v > q2.hi + 1e-9 && q2.u !== 'm/s'; })[0];
      if (mal) return { alerta: true, html: mal.nombre + ': <b>' + un(mal.v, mal.d, mal.u) + '</b>, sobre ' + mal.sub.replace('hasta ', '') + ' que admite el libro.' };
      return { alerta: false, html: (R.s.Umode === 'dato' ? 'U es un dato; en la geometría ' : 'En 1/U ') + 'manda <b>' + conArticulo(mx[0]) + '</b>, con ' + pct(mx[1] / tot) + ' del total.' };
    },
    figuras: [FIG_R, FIG_V],
    calculo: function (r) { return calculoCoef(E(r)); }
  };
  // la predicción de U y Δp: con vapor en la coraza (el vapor siempre condensa allí) la caída de la coraza no se
  // calcula, así que la pregunta pasa a los pasos por tubos, donde va el agua
  var PRED_C_VAP = { k: 'Np', b: 4, n: 8,
    q: function (rb) { return 'El vapor condensa en la coraza y casi no pierde presión; la caída que cuesta es la del agua en los tubos: con cuatro pasos, ' + kPa(E(rb).dPt) + '. Con ocho pasos, ¿qué pasa con esa caída?'; },
    op: ['Se duplica', 'Crece mucho más del doble', 'Baja'], ins: 'Escoja 8 pasos por tubos en «Más ajustes» y mire la caída en los tubos.',
    ok: function (rn, rb) { var x = E(rn).dPt / E(rb).dPt; return x < 1 ? 2 : (x <= 2.6 ? 0 : 1); },
    ex: function (rn, rb) { var a = E(rb), b = E(rn); return 'La caída en los tubos pasa de ' + kPa(a.dPt) + ' a ' + kPa(b.dPt) + ', ' + num(b.dPt / a.dPt, 1) + ' veces. Con el doble de pasos el agua corre al doble de velocidad por un camino dos veces más largo: la fricción crece casi con el cuadrado de la velocidad y en proporción al largo, y las vueltas en los cabezales también se duplican. A cambio, U pasa de ' + un(a.Ud, 0, 'W/(m²·K)') + ' a ' + un(b.Ud, 0, 'W/(m²·K)') + '.'; } };
  function predDe(P) {
    var o = {}, l = {}; o[K(P.k)] = P.b; l[K(P.k)] = P.n;
    return { base: o, llevar: l, pregunta: P.q, opciones: P.op, instruccion: P.ins, correcta: P.ok, explica: P.ex,
      cumple: function (e) { return typeof P.n === 'number' ? Math.abs(e[K(P.k)] - P.n) < 1e-6 : e[K(P.k)] === P.n; } };
  }
  var PRED_C_N = predDe(PRED_C), PRED_C_V = ST ? predDe(PRED_C_VAP) : null;
  // con vapor en la coraza la pregunta es otra: el armazón acepta una predicción que depende del estado
  COEF.prediccion = function (e) { return PRED_C_V && e[K('hot')] === 'vapor' ? PRED_C_V : PRED_C_N; };
  function calculoCoef(R) {
    if (!R.bal.physical) return { intro: 'Sin intercambio no hay coeficientes que calcular.', pasos: [{ titulo: 'Sin intercambio', texto: sinIntercambio(R), libro: [LIB + '#sec-hx-lados', 'Libro, sección 22.6'] }], libro: [[LIB + '#sec-hx-lados', 'Sección 22.6']] };
    var t = R.tube, sh = R.shell, g = R.geo, p = partesU(R), tot = p.reduce(function (s, x) { return s + x[1]; }, 0), pasos = [];
    pasos.push({ titulo: 'El coeficiente global', texto: PL ? 'En las placas las dos películas y la pared están sobre la misma área.' : (AC ? 'Con aletas, el área de afuera es ' + num(g.ratio, 1) + ' veces la del tubo desnudo y la de adentro casi no cambia; la eficiencia ponderada de McCabe pesa el aire.' : 'Las cinco resistencias van en serie y se refieren al área de afuera; las de adentro se multiplican por dₒ/dᵢ.') + (R.s.Umode === 'dato' ? ' Este caso usa U como dato: 1/U sucio = 1/U limpio + Rd, y la geometría queda como referencia.' : ''),
      ec: PL ? '\\frac{1}{U} = \\frac{1}{h_c} + \\frac{x}{k} + \\frac{1}{h_f} + R_{f,c} + R_{f,f}' : (AC ? '\\frac{1}{U_o} = \\frac{1}{\\eta_o h_o} + R_{pared} + \\frac{A_o}{A_i\\,h_i} \\qquad \\eta_o = 1 - \\frac{A_F}{A_o}(1 - \\eta_F)' : '\\frac{1}{U_o} = \\frac{1}{h_o} + R_{f,o} + \\frac{d_o\\ln(d_o/d_i)}{2k_w} + \\frac{d_o}{d_i}\\,R_{f,i} + \\frac{d_o}{d_i\\,h_i}'),
      num: '\\frac{1}{U} = ' + p.map(function (x) { return kn(x[1] * 1e4, 2); }).join(' + ') + ' = ' + kn(tot * 1e4, 2) + '\\times10^{-4} \\qquad U = ' + kn(1 / tot, 0) + '\\ \\mathrm{W/(m^2\\,K)}' + (R.s.Umode === 'dato' ? ' \\\\ U_{dato} = \\frac{1}{1/' + kn(R.Uc, 0) + ' + ' + kc(R.s.Rd, 2) + '} = ' + kn(R.Ud, 0) : ''),
      fuente: AC ? 'La eficiencia de aleta es la de McCabe (ec. 15.18).' : '', libro: [LIBRO_HT + '#eq-ht-uo', 'Libro, ecuación 21.17'] });
    if (!t.steam) pasos.push({ titulo: PL ? 'Los canales del frío' : 'El lado de ' + (DP ? 'el tubo interior' : 'los tubos'),
      texto: PL ? 'Cada lado de las placas usa la correlación de McCabe con Dₑ = 2b; las corrugaciones dan flujo turbulento desde Re de 100 a 400.' : 'En turbulento, la correlación de Gnielinski; en laminar, el simulador usa Sieder y Tate, y el libro, la de Hausen.',
      ec: PL ? '\\mathrm{Nu} = \\frac{h\\,D_e}{k} = 0{,}37\\,\\mathrm{Re}^{0{,}67}\\,\\mathrm{Pr}^{0{,}33} \\qquad f = 2{,}5\\,\\mathrm{Re}^{-0{,}3}' : '\\mathrm{Nu} = \\frac{(f/8)(\\mathrm{Re} - 1000)\\,\\mathrm{Pr}}{1 + 12{,}7\\sqrt{f/8}\\,(\\mathrm{Pr}^{2/3} - 1)} \\qquad f = (0{,}790\\ln\\mathrm{Re} - 1{,}64)^{-2}',
      num: 'v = ' + kn(t.u, 2) + '\\ \\mathrm{m/s} \\qquad \\mathrm{Re} = ' + kn(t.Re, 0) + ' \\qquad \\mathrm{Pr} = ' + kn(t.Pr, 2) + ' \\\\ \\mathrm{Nu} = ' + kn(t.Nu, 1) + ' \\qquad h = ' + kn(t.h, 0) + '\\ \\mathrm{W/(m^2\\,K)}',
      fuente: PL ? 'McCabe, ec. 15.15; el libro usa la de Kumar.' : (t.Re < 2300 ? 'Sieder y Tate es del simulador en laminar.' : ''), libro: PL ? [LIB + '#sec-hx-placas', 'Libro, sección 22.8'] : [LIBRO_HT + '#eq-ht-gnielinski', 'Libro, ecuación 21.7'] });
    if (sh.steam) pasos.push({ titulo: 'El vapor que condensa', texto: 'Del lado del vapor el simulador usa el h de condensación que se da como dato.', num: 'h = ' + kn(sh.h, 0) + '\\ \\mathrm{W/(m^2\\,K)}', libro: [LIBRO_CD + '#sec-co-pelicula', 'Libro, sección 23.2'] });
    else if (ST) pasos.push({ titulo: 'El lado de la coraza', texto: 'Kern usa el área de flujo cruzado entre bafles y un diámetro equivalente; Donohue, la media de las masas velocidad en la ventana y en el flujo cruzado, y no está en el libro. El capítulo 22 diseña la coraza con Bell-Delaware, que aquí no se usa.',
      ec: '\\frac{h_o D_e}{k} = 0{,}36\\,\\mathrm{Re}_s^{0{,}55}\\,\\mathrm{Pr}^{1/3}\\left(\\frac{\\mu}{\\mu_w}\\right)^{0{,}14} \\qquad A_s = \\frac{D_s\\,(p_t - d_o)\\,B}{p_t}',
      num: 'A_s = ' + kn(sh.As * 1e4, 1) + '\\ \\mathrm{cm^2} \\qquad D_e = ' + kn(sh.de * 1000, 2) + '\\ \\mathrm{mm} \\qquad \\mathrm{Re}_s = ' + kn(sh.Re, 0) + ' \\\\ h_{Kern} = ' + kn(sh.hK, 0) + ' \\qquad h_{Donohue} = ' + kn(sh.hD, 0) + '\\ \\mathrm{W/(m^2\\,K)}',
      res: 'Se usa ' + (R.s.shellCorr === 'kern' ? 'Kern' : 'Donohue') + '. La pared queda a ' + T1(R.Tw) + '.', libro: [LIB + '#eq-hx-kern', 'Libro, ecuación 22.11'] });
    else if (PL) pasos.push({ titulo: 'Los canales del caliente', texto: 'La misma correlación de McCabe del otro lado.', num: 'v = ' + kn(sh.u, 2) + '\\ \\mathrm{m/s} \\qquad \\mathrm{Re} = ' + kn(sh.Re, 0) + ' \\qquad h = ' + kn(sh.h, 0) + '\\ \\mathrm{W/(m^2\\,K)}', fuente: 'McCabe, ec. 15.15.', libro: [LIB + '#sec-hx-placas', 'Libro, sección 22.8'] });
    else if (DP) pasos.push({ titulo: 'El ánulo', texto: 'El ánulo se trata como un tubo con su diámetro equivalente, Dₑ = D₂ − D₁, con las mismas correlaciones.', ec: 'D_e = D_2 - D_1', num: 'D_e = ' + kn(g.De * 1000, 1) + '\\ \\mathrm{mm} \\qquad \\mathrm{Re} = ' + kn(sh.Re, 0) + ' \\qquad h = ' + kn(sh.h, 0) + '\\ \\mathrm{W/(m^2\\,K)}', fuente: 'El diámetro equivalente del ánulo es el de McCabe.', libro: [LIB + '#sec-hx-otros', 'Libro, sección 22.11.10'] });
    else pasos.push({ titulo: 'El aire sobre las aletas', texto: 'El coeficiente del aire sale de la correlación de Briggs y Young con la velocidad máxima entre tubos; el libro trae otras dos para el aire. La eficiencia de aleta es la de una aleta recta con el largo corregido por la punta.',
      ec: '\\mathrm{Nu} = 0{,}134\\,\\mathrm{Re}^{0{,}681}\\,\\mathrm{Pr}^{1/3}\\left(\\frac{s}{l}\\right)^{0{,}2}\\left(\\frac{s}{t}\\right)^{0{,}1134} \\qquad \\eta_F = \\frac{\\tanh(a_F x_F)}{a_F x_F}',
      num: 'v_{frente} = ' + kn(sh.u, 2) + '\\ \\mathrm{m/s} \\qquad \\mathrm{Re} = ' + kn(sh.Re, 0) + ' \\qquad h = ' + kn(sh.h, 0) + '\\ \\mathrm{W/(m^2\\,K)} \\\\ \\eta_F = ' + kn(100 * sh.etaF, 1) + '\\ \\% \\qquad \\eta_o = ' + kn(100 * sh.etaO, 1) + '\\ \\%',
      fuente: 'Briggs y Young es del simulador.', libro: [LIB + '#eq-hx-aire', 'Libro, ecuación 22.24'] });
    pasos.push({ titulo: 'Las caídas de presión', texto: ST ? 'En los tubos, la de Sinnott con 2,5 cabezas de velocidad por paso para los cabezales, donde el libro usa 4; en la coraza, la de Kern con el f de Kakaç y Liu.' : (PL ? 'Con el f de Fanning de McCabe en el largo de la placa. La caída global es mayor: se suman los puertos y las tuberías.' : (DP ? 'Fanning en el largo total, más una cabeza y media de velocidad por curva de retorno en el tubo y una en el ánulo, un supuesto del simulador.' : 'En los tubos, la de Sinnott; en el aire, Robinson y Briggs, Δp = Eu·N·G²/ρ con Eu por fila, que es del simulador.')),
      ec: ST ? '\\Delta p_t = N_s N_p\\left[f\\,\\frac{L}{d_i}\\left(\\frac{\\mu}{\\mu_w}\\right)^{-0{,}14} + 2{,}5\\right]\\frac{\\rho v^2}{2} \\qquad \\Delta p_s = \\frac{f_s\\,G_s^2\\,(N_b + 1)\\,D_s}{2\\rho\\,D_e\\,(\\mu/\\mu_w)^{0{,}14}}' : (PL ? '\\frac{\\Delta p}{L} = \\frac{2 f \\rho v^2}{D_e}' : '\\Delta p = \\left[f\\,\\frac{L}{d} + K\\right]\\frac{\\rho v^2}{2}'),
      num: '\\Delta p_{' + (PL ? 'frío' : 'tubo') + '} = ' + (R.dPt != null ? kn(R.dPt / 1000, 1) + '\\ \\mathrm{kPa}' : '\\text{no aplica}') + ' \\qquad \\Delta p_{' + (PL ? 'caliente' : (AC ? 'aire' : (DP ? 'ánulo' : 'coraza'))) + '} = ' + (R.dPs != null ? (AC ? kn(R.dPs, 0) + '\\ \\mathrm{Pa}' : kn(R.dPs / 1000, 1) + '\\ \\mathrm{kPa}') : '\\text{no aplica}'),
      res: 'El libro admite 35 kPa por debajo de 1 mPa·s y entre 50 y 70 kPa entre 1 y 10 mPa·s' + (PL ? '; en placas, cerca de 30 kPa por unidad de transferencia de cada lado.' : '.') + ' Una caída menor no es un problema: es presión que sobra.',
      libro: ST ? [LIB + '#eq-hx-dpt', 'Libro, ecuación 22.10'] : (PL ? [LIB + '#eq-hx-placas-dp', 'Libro, ecuación 22.17'] : [LIB + '#sec-hx-lados', 'Libro, sección 22.6']) });
    return { intro: '1/U es una suma de resistencias en serie. La más grande manda: subir la velocidad del lado que más resiste es lo que más mejora U, a costa de la caída de presión, que crece con el cuadrado de la velocidad.', pasos: pasos,
      libro: [[LIB + '#sec-hx-lados', 'Sección 22.6, Los tubos, la coraza y la caída de presión'], [LIBRO_HT + '#sec-ht-global', 'Sección 21.8, El coeficiente global y el ensuciamiento']] };
  }

  /* ---------- 5. El ensuciamiento ---------- */
  function campana(R, s) {
    var hot = R.target === 'hot', key = hot ? 'Tho' : 'Tco', tgt = hot ? s.Tho : s.Tco, nC = 3, tmax = nC * s.months;
    var libre = M.foulingRun(R, s.months, s.tau, tmax, 150), camp = M.foulingRun(R, s.months, s.tau, s.months, 60);
    var malo = hot ? function (T) { return T > tgt; } : function (T) { return T < tgt; }, falla = null;
    for (var i = 0; i < libre.length; i++) if (malo(libre[i][key] + (hot ? -0.05 : 0.05))) { falla = libre[i].t; break; }
    var fin = camp[camp.length - 1];
    return { hot: hot, key: key, tgt: tgt, nC: nC, tmax: tmax, libre: libre, camp: camp, falla: falla, fin: fin, cumple: !malo(fin[key] + (hot ? -0.05 : 0.05)) };
  }
  var SE = {};
  var FIG_EN = {
    titulo: 'La salida a lo largo de las campañas', ancha: true, tipo: 'svg', vista: [800, 366],
    alt: 'La salida del proceso contra los meses de operación: tres campañas en diente de sierra con la limpieza al final de cada una, la línea del objetivo y, punteada, la salida si nunca se limpia.',
    montar: function (g) { SE.g = g; },
    poner: function (r) {
      var g = SE.g, R = E(r), s = M.estadoDe(r.s, q), W = anchoDe(g), x0 = W < 800 ? 46 : 60, x1 = W - 20; vaciar(g);
      if (!R.bal.physical) { mensaje(g, W, 366, sinIntercambio(R)); return; }
      var c = campana(R, s), vals = c.libre.map(function (p) { return p[c.key]; }).concat([c.tgt]), lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), pad = (hi - lo) * 0.15 + 0.5;
      var a = ejes(g, { x0: x0, x1: x1, y0: 40, y1: 318, xmin: 0, xmax: c.tmax, ymin: lo - pad, ymax: hi + pad, xt: 'meses de operación', yt: c.hot ? 'salida ' + (AC ? 'del proceso' : 'del caliente') + ', °C' : 'salida del frío, °C' });
      var yt = a.Y(c.tgt);
      el('rect', { x: x0, y: c.hot ? 40 : yt, width: x1 - x0, height: Math.max(0, c.hot ? yt - 40 : 318 - yt), fill: C.fuera, opacity: 0.45, 'clip-path': a.clip }, g);
      el('line', { x1: x0, x2: x1, y1: yt, y2: yt, stroke: C.tinta, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }, g);
      rotulo(g, x0 + 6, yt + (c.hot ? 22 : -10), 'objetivo, ' + T1(c.tgt), 'f-v');
      for (var k = 1; k <= c.nC; k++) { var xk = a.X(k * s.months); el('line', { x1: xk, x2: xk, y1: 40, y2: 318, stroke: C.guia, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }, g); rotulo(g, xk - 6, c.hot ? 308 : 58, 'limpieza', 'f-ts', 'end'); }
      linea(g, c.libre.map(function (p) { return [a.X(p.t), a.Y(p[c.key])]; }), C.guia, 1.8, { 'clip-path': a.clip, 'stroke-dasharray': '6 4' });
      for (k = 0; k < c.nC; k++) linea(g, c.camp.map(function (p) { return [a.X(p.t + k * s.months), a.Y(p[c.key])]; }), c.hot ? CAL : FRI, 2.8, { 'clip-path': a.clip });
      var fl = c.libre[c.libre.length - 1]; rotulo(g, a.X(fl.t) - 6, a.Y(fl[c.key]) + (c.hot ? -12 : 22), 'si nunca se limpia', 'f-ts', 'end');
    }
  };
  var ENSUC = {
    id: q + '-ensuciamiento', titulo: 'El ensuciamiento', corto: 'Rd', _eq: q,
    pregunta: '¿Cuántos meses cumple el equipo antes de tener que limpiarlo?',
    controles: ['months', 'tau', K('rfHot'), K('rfCold'), K('Rd')], mas: [K('Umode'), K('Uclean')], datos: ['months', 'tau', K('rfHot'), K('rfCold'), K('Rd')],
    kpis: function (r) {
      var R = E(r); if (!R.bal.physical) return [{ etiqueta: 'U antes de limpiar', valor: 'sin dato' }, { etiqueta: 'Salida al final', valor: 'sin dato' }, { etiqueta: 'Sin limpiar, cumple', valor: 'sin dato' }];
      var s = M.estadoDe(r.s, q), c = campana(R, s);
      return [
        { etiqueta: 'U antes de limpiar', valor: num(c.fin.U, 0), unidad: 'W/(m²·K)', nota: 'limpio, ' + num(c.camp[0].U, 0) },
        { etiqueta: 'Salida al final', valor: num(c.fin[c.key], 1), unidad: '°C', nota: 'antes de limpiar; recién limpio, ' + T1(c.camp[0][c.key]), alerta: !c.cumple },
        { etiqueta: 'Sin limpiar, cumple', valor: c.falla === null ? 'más de ' + num(c.tmax, 0) : num(c.falla, 1), unidad: 'meses', nota: 'con τ = ' + un(s.tau, 1, 'meses') }
      ];
    },
    veredicto: function (r) {
      var R = E(r); if (!R.bal.physical) return { alerta: true, html: sinIntercambio(R) };
      var s = M.estadoDe(r.s, q), c = campana(R, s);
      if (!c.cumple) return { alerta: true, html: 'Antes de limpiar la salida llega a <b>' + T1(c.fin[c.key]) + '</b>, peor que el objetivo: limpie antes o agregue área.' };
      return { alerta: false, html: 'Recién limpio el equipo sale a ' + T1(c.camp[0][c.key]) + ' y antes de limpiar a <b>' + T1(c.fin[c.key]) + '</b>: el ensuciamiento de diseño es la reserva para el final de la campaña.' };
    },
    figuras: [FIG_EN],
    calculo: function (r) {
      var R = E(r); if (!R.bal.physical) return { intro: 'Sin intercambio no hay campaña.', pasos: [{ titulo: 'Sin intercambio', texto: sinIntercambio(R), libro: [LIB + '#sec-hx-ensuciamiento', 'Libro, sección 22.7'] }], libro: [[LIB + '#sec-hx-ensuciamiento', 'Sección 22.7']] };
      var s = M.estadoDe(r.s, q), c = campana(R, s), Rd = s.Umode === 'dato' ? s.Rd : (R.res.fo + R.res.fi), norm = 1 - Math.exp(-s.months / s.tau);
      return {
        intro: 'El equipo arranca limpio y se ensucia: la resistencia crece hasta acercarse a un valor asintótico. El Rd de diseño es la reserva para el final de la campaña; mientras el área alcance, el equipo cumple.',
        pasos: [
          { titulo: 'El ensuciamiento en el tiempo', texto: 'El libro escribe el ensuciamiento asintótico de Kern y Seaton. El simulador lo escala para que el ensuciamiento de diseño se alcance justo en el mes de la limpieza.',
            ec: 'R_f(t) = R_{f,d}\\,\\frac{1 - e^{-t/\\tau}}{1 - e^{-t_c/\\tau}}',
            num: 'R_{f,d} = ' + kc(Rd, 2) + '\\ \\mathrm{m^2\\,K/W} \\qquad t_c = ' + kn(s.months, 0) + '\\ \\text{meses} \\qquad \\tau = ' + kn(s.tau, 1) + ' \\\\ 1 - e^{-t_c/\\tau} = ' + kn(norm, 3),
            fuente: 'La escala con el mes de la limpieza es del simulador.', libro: [LIB + '#eq-hx-ensuciamiento', 'Libro, ecuación 22.14'] },
          { titulo: 'El U y la salida en cada mes', texto: 'Con el ensuciamiento de cada mes, el U limpio se ensucia y la efectividad da la salida del equipo, con el área que tiene.',
            ec: 'U(t) = \\frac{1}{1/U_{limpio} + R_f(t)}',
            num: 'U(0) = ' + kn(c.camp[0].U, 0) + ' \\qquad U(t_c) = ' + kn(c.fin.U, 0) + '\\ \\mathrm{W/(m^2\\,K)} \\\\ T(0) = ' + kn(c.camp[0][c.key], 1) + ' \\qquad T(t_c) = ' + kn(c.fin[c.key], 1) + '\\ \\mathrm{^\\circ C}',
            res: c.falla === null ? 'Sin limpiar, el equipo cumple más de ' + num(c.tmax, 0) + ' meses.' : 'Sin limpiar, deja de cumplir a los ' + num(c.falla, 1) + ' meses.', libro: [LIB + '#sec-hx-ensuciamiento', 'Libro, sección 22.7'] },
          { titulo: 'El margen', texto: 'Recién limpio el equipo enfría de más: es el sobrediseño más la reserva del ensuciamiento. Si no se regula el caudal del servicio, la salida del proceso varía a lo largo de cada campaña; por eso se controla con una válvula o un bypass.',
            ec: '\\mathrm{OS} = 100\\,U_{limpio}\\,R_{f,t}', num: '\\mathrm{OS} = 100 \\times ' + kn(R.Uc, 0) + ' \\times ' + kc(Rd, 2) + ' = ' + kn(100 * R.Uc * Rd, 1) + '\\ \\%',
            libro: [LIB + '#eq-hx-margen', 'Libro, ecuación 22.13'] }
        ],
        libro: [[LIB + '#sec-hx-ensuciamiento', 'Sección 22.7, El ensuciamiento, su margen y la limpieza'], [LIB + '#eq-hx-ensuciamiento', 'Ecuación 22.14, el ensuciamiento en el tiempo']]
      };
    }
  };

  /* ---------- 6. El costo ---------- */
  var SK = {};
  var FIG_C = {
    titulo: 'El costo por año', ancha: true, tipo: 'svg', vista: [420, 366],
    alt: 'Barra del costo total por año partido en el capital anualizado y el bombeo, con la compra, el factor de recuperación y la potencia de bombeo.',
    montar: function (g) { SK.g = g; },
    poner: function (r) {
      var g = SK.g, R = E(r), s = M.estadoDe(r.s, q); vaciar(g);
      if (!R.bal.physical) { mensaje(g, 420, 366, sinIntercambio(R)); return; }
      var e = M.econ(R, s), tot = e.totY, X0 = 20, X1 = 400, X = function (v) { return X0 + (X1 - X0) * v / Math.max(tot, 1); };
      tx(g, X0, 26, 'por año, ' + usd(tot), 'f-v');
      el('rect', { x: X0, y: 40, width: X(e.capY) - X0, height: 34, fill: C.metalO }, g);
      el('rect', { x: X(e.capY), y: 40, width: X(tot) - X(e.capY), height: 34, fill: CAL }, g);
      [['Capital anualizado', e.capY, C.metalO], [AC ? 'Bombeo y ventiladores' : 'Bombeo', e.pumpY, CAL]].forEach(function (p, i) {
        var y = 110 + i * 46; el('rect', { x: X0, y: y - 12, width: 14, height: 14, fill: p[2] }, g);
        tx(g, X0 + 22, y, p[0], 'f-v'); tx(g, X0 + 22, y + 19, usd(p[1]) + ', ' + pct(p[1] / Math.max(tot, 1)), 'f-ts');
      });
      var y0 = 222;
      tx(g, X0, y0, 'Compra: ' + usd(e.buy) + (e.outRange ? ', fuera del rango de la correlación' : ''), 'f-ts');
      tx(g, X0, y0 + 20, 'Factor de recuperación: ' + num(e.crf, 3) + ' (12 %, ' + s.life + ' años)', 'f-ts');
      tx(g, X0, y0 + 40, 'Bombeo: ' + un((e.Wt + e.Ws) / 1000, 2, 'kW') + (AC ? '' : ' con η = 0,70'), 'f-ts');
      tx(g, X0, y0 + 60, (R.eq === 'st' ? 'Área por coraza: ' : 'Área: ') + m2(e.Au) + ', factor del material ' + num(e.fm, 2), 'f-ts');
      tx(g, X0, y0 + 80, 'Energía al año: ' + un((e.Wt + e.Ws) / 1000 * s.hours, 0, 'kWh'), 'f-ts');
      tx(g, X0, y0 + 110, 'Estimación de clase 5, ±40 %. No incluye instalación,', 'f-ts');
      tx(g, X0, y0 + 128, 'tuberías ni el agua de enfriamiento o el vapor.', 'f-ts');
    }
  };
  var FIG_M = {
    titulo: 'Los materiales', tipo: 'html',
    alt: 'Lista de los materiales de los tubos o de las placas con el U de diseño, el área que pide el objetivo, el sobrediseño, la compra, el total por año y si sirven.',
    montar: function (div) { SK.d = div; },
    poner: function (r) {
      var R = E(r), s = M.estadoDe(r.s, q), ms = M.mstate(s);
      if (!R.bal.physical) { pintar(SK.d, '<p class="tb-nota">' + esc(sinIntercambio(R)) + '</p>'); return; }
      var res = M.MATS.filter(function (m) { return !PL || m.id === 'ss' || m.id === 'ti'; }).map(function (m) { var x = M.compute(Object.assign({}, ms, { mat: m.id })); return { m: m, x: x, e: M.econ(x, Object.assign({}, s, { mat: m.id })) }; });
      var mejor = res.filter(function (o) { return isFinite(o.x.over) && o.x.spec.met; }).sort(function (a, b) { return a.e.totY - b.e.totY; })[0];
      var h = '<ul class="tb-mat">' + res.map(function (o) {
        var ov = o.x.over, sirve = !isFinite(ov) ? 'objetivo imposible' : (!o.x.spec.met ? 'no llega' : 'sirve');
        return '<li' + (o.m.id === R.mat.id ? ' class="cur"' : '') + '><b>' + o.m.name + (mejor && mejor.m.id === o.m.id ? ', el más barato' : '') + '</b><span>k = ' + o.m.k + ', U ' + un(o.x.Ud, 0, 'W/(m²·K)') + ', el objetivo pide ' + m2(o.x.Areq) + (isFinite(ov) ? ' (' + signo(ov) + ')' : '') + '</span><span>compra ' + usd(o.e.buy) + ', total ' + usd(o.e.totY) + ' al año: <em' + (sirve === 'sirve' ? '' : ' class="al"') + '>' + sirve + '</em></span></li>';
      }).join('') + '</ul>';
      h += '<p class="tb-nota">' + (R.s.Umode === 'dato' ? 'Con U como dato el material no cambia U ni el área: solo el precio. ' : (PL ? 'En placas la pared pesa algo más en 1/U, pero las placas se hacen en acero inoxidable o titanio: el acero al carbono y el latón no se estampan en láminas de menos de 1 mm. ' : 'La pared casi nunca manda en 1/U: cambiar de material mueve poco el área y mucho el precio. ')) + (PL ? 'El titanio se usa con agua de mar y medios con cloruros.' : 'Admiralty y Cu-Ni se usan con agua de mar o de torre agresiva; el titanio, con medios muy corrosivos.') + '</p>';
      pintar(SK.d, h);
    }
  };
  var MAT_B = M.CASO[K('mat')], MAT_N = MAT_B === 'ss' ? 'ti' : 'ss';
  var nomMat = function (id) { return M.byId(M.MATS, id).name.toLowerCase().replace('acero inoxidable 316', 'acero inoxidable 316'); };
  var COSTO = {
    id: q + '-costo', titulo: 'El costo', corto: 'Costo', _eq: q,
    pregunta: '¿Cuánto cuesta al año el equipo, entre la compra y el bombeo?',
    controles: [K('mat'), 'life', 'hours', 'cEnergy'], mas: [], datos: [K('mat'), 'life', 'hours', 'cEnergy'],
    kpis: function (r) {
      var R = E(r); if (!R.bal.physical) return [{ etiqueta: 'Compra', valor: 'sin dato' }, { etiqueta: 'Total por año', valor: 'sin dato' }, { etiqueta: 'Bombeo', valor: 'sin dato' }];
      var s = M.estadoDe(r.s, q), e = M.econ(R, s);
      return [
        { etiqueta: 'Compra', valor: usd(e.buy), nota: R.mat.name.toLowerCase() },
        { etiqueta: 'Total por año', valor: usd(e.totY), nota: 'capital al 12 % y bombeo' },
        { etiqueta: 'Bombeo', valor: num((e.Wt + e.Ws) / 1000, 2), unidad: 'kW', nota: un(s.hours, 0, 'h') + ' al año' }
      ];
    },
    veredicto: function (r) {
      var R = E(r); if (!R.bal.physical) return { alerta: true, html: sinIntercambio(R) };
      var s = M.estadoDe(r.s, q), e = M.econ(R, s);
      return { alerta: false, html: 'El área se paga una vez y el bombeo cada año: el capital es <b>' + pct(e.capY / e.totY) + '</b> del total de ' + usd(e.totY) + ' al año.' };
    },
    prediccion: {
      base: (function () { var o = {}; o[K('mat')] = MAT_B; return o; })(), llevar: (function () { var o = {}; o[K('mat')] = MAT_N; return o; })(),
      pregunta: function (rb) { var e = M.econ(E(rb), M.estadoDe(rb.s, q)); return 'Con ' + (PL ? 'placas' : 'tubos') + ' de ' + nomMat(MAT_B) + ' el equipo cuesta ' + usd(e.totY) + ' al año. Con ' + nomMat(MAT_N) + ', ¿qué pasa con ese total?'; },
      opciones: ['Sube más de 30 %', 'Sube menos de 30 %', 'Baja'],
      instruccion: 'Escoja ' + nomMat(MAT_N) + ' en el material y mire el número del centro.',
      cumple: function (e) { return e[K('mat')] === MAT_N; },
      correcta: function (rn, rb) { var x = M.econ(E(rn), M.estadoDe(rn.s, q)).totY / M.econ(E(rb), M.estadoDe(rb.s, q)).totY; return x > 1.3 ? 0 : (x > 1 ? 1 : 2); },
      explica: function (rn, rb) { var a = M.econ(E(rb), M.estadoDe(rb.s, q)), b = M.econ(E(rn), M.estadoDe(rn.s, q)); return 'El total pasa de ' + usd(a.totY) + ' a ' + usd(b.totY) + ' al año, ' + signo(b.totY / a.totY - 1) + '. El factor del material multiplica la compra por ' + num(b.fm / a.fm, 2) + '; el bombeo casi no cambia, porque la pared pesa poco en 1/U.'; }
    },
    figuras: [FIG_C, FIG_M],
    calculo: function (r) {
      var R = E(r); if (!R.bal.physical) return { intro: 'Sin intercambio no hay costo que estimar.', pasos: [{ titulo: 'Sin intercambio', texto: sinIntercambio(R), libro: [LIB + '#sec-hx-eleccion', 'Libro, sección 22.2'] }], libro: [[LIB + '#sec-hx-eleccion', 'Sección 22.2']] };
      var s = M.estadoDe(r.s, q), e = M.econ(R, s), mt = R.hotShell ? R.s.mc : R.bal.mh;
      return {
        intro: 'El área instalada se paga una vez; el bombeo, todos los años. Las correlaciones de costo no están en el libro: sirven para comparar alternativas, no para cotizar.',
        pasos: [
          { titulo: 'La compra', texto: e.note.replace(/^Compra: /, '').replace(/^./, function (c) { return c.toUpperCase(); }),
            num: 'C = ' + kn(e.buy, 0) + '\\ \\mathrm{US\\$} \\qquad f_m = ' + kn(e.fm, 2) + ' \\qquad S = ' + kn(e.Au, 1) + '\\ \\mathrm{m^2}', fuente: 'Towler y Sinnott, fuera del libro; la estimación del aeroenfriador es propia del simulador.', libro: [LIB + '#sec-hx-eleccion', 'Libro, sección 22.2'] },
          { titulo: 'El bombeo', texto: 'La potencia de bombeo de cada lado es el caudal volumétrico por su caída de presión, sobre la eficiencia de la bomba' + (AC ? ', o del ventilador, 0,60' : ', 0,70') + '.',
            ec: 'P = \\frac{\\dot V\\,\\Delta p}{\\eta}', fuente: 'La potencia hidráulica es el caudal por la caída de presión, como en el capítulo 11.', libro: ['bombas.html#eq-potencia-eje', 'Libro, ecuación 11.5'], num: 'P = ' + kn(e.Wt / 1000, 3) + ' + ' + kn(e.Ws / 1000, 3) + ' = ' + kn((e.Wt + e.Ws) / 1000, 3) + '\\ \\mathrm{kW} \\qquad ' + kn((e.Wt + e.Ws) / 1000 * s.hours * s.cEnergy, 0) + '\\ \\text{US\\$ al año}' },
          { titulo: 'El capital anualizado', texto: 'La compra se reparte en la vida útil con el factor de recuperación de capital al 12 %.',
            ec: '\\mathrm{FRC} = \\frac{i\\,(1 + i)^n}{(1 + i)^n - 1}', fuente: 'El factor de recuperación de capital y la tasa del 12 % son del simulador.', libro: [LIB + '#sec-hx-eleccion', 'Libro, sección 22.2'], num: '\\mathrm{FRC} = ' + kn(e.crf, 4) + ' \\qquad C\\,\\mathrm{FRC} = ' + kn(e.capY, 0) + '\\ \\text{US\\$ al año} \\\\ \\text{total} = ' + kn(e.totY, 0) + '\\ \\text{US\\$ al año}' }
        ],
        libro: [[LIB + '#sec-hx-eleccion', 'Sección 22.2, La elección del intercambiador']]
      };
    }
  };
  return [DENTRO, BALANCE, MLDT, COEF, ENSUC, COSTO];
}

/* ================= Las configuraciones ================= */
// Los resultados de cada tarjeta, con los mismos textos del explorador anterior (cfgResult)
function fT(T) { return isFinite(T) ? fN(T, 1) + ' °C' : '—'; }
function fA(A) { return isFinite(A) ? fN(A, A < 10 ? 2 : 1) + ' m²' : '—'; }
function fkW(W) { var k = W / 1000; return k < 10 ? fN(k, 2) : (k < 1000 ? fN(k, 1) : fN(k, 0)); }
function resGen(R, c) {
  var b = R.bal, sc = R.spec, sev = R.warn.some(function (w) { return w.sev === 'c'; }) ? 'no cumple' : (R.warn.some(function (w) { return w.sev === 'w'; }) ? 'con advertencias' : 'diseño sano');
  if (!b.physical) return 'Sin una diferencia a favor del caliente no hay intercambio posible.';
  var outs = 'Q = ' + fkW(b.Q) + ' kW · el caliente sale a ' + fT(b.Tho) + ' y el frío a ' + fT(b.Tco) + (R.steam ? ' · vapor ' + fN(b.mh * 3600, 0) + ' kg/h' : '');
  if (!sc.physical || !sc.limitOk || !sc.Fr.ok) return outs + ' · el objetivo no es posible' + (sc.physical && !sc.limitOk ? ': el frío tendría que volver a ' + fT(sc.Tco) : '') + '.';
  return outs + ' · F = ' + (R.Fr.ok ? fN(R.F, 3) : 'imposible') + ' · U = ' + fN(R.Ud, 0) + ' W/m²K · A ' + (R.s.Amode === 'dato' && !(c && c.aIsResult) ? 'dada ' : 'instalada ') + fA(R.Aav) +
    ' (el objetivo pide ' + fA(R.Areq) + (isFinite(R.over) ? ', ' + (R.over >= 0 ? '+' : '') + fN(100 * R.over, 0) + ' %' : '') + ') · ' + (sc.met ? sev : 'no llega al objetivo') + '.';
}
function alertaGen(R) { var sc = R.spec; return !R.bal.physical || !sc.physical || !sc.limitOk || !sc.Fr.ok || !sc.met || R.warn.some(function (w) { return w.sev === 'c'; }); }
function resCd(r) {
  if (!r.fisico) return 'El agua de torre llega por encima de la meseta: no condensa.';
  if (r.incompleta) return 'E-201 no condensa todo: el aceite se va por el venteo.';
  var st = M.cdStatus(r)[1].toLowerCase();
  return 'Q̇ = ' + fN(r.Q, r.Q < 100 ? 1 : 0) + ' kW en E-201 · el condensado sale a ' + fT(r.T_sal) + ' y llega al florentino a ' + fT(r.T_flor) + ' · el agua de torre vuelve a ' + fT(r.T_ret) +
    ' · v = ' + fN(r.v_entrada, 1) + ' m/s · A = ' + fA(r.A_inst) + (r.A_req ? ' (el diseño pide ' + fA(r.A_req) + ')' : '') + ' · ' + st + '.';
}
function alertaCd(r) { var s = M.cdStatus(r)[0]; return s === 'inv'; }
var TEXTOS_CFG = {
  e201: ['Capítulo 23, ejemplo 23.3', 'E-201 y E-202 del capítulo 23', '1600 kg/h de vapor con 20,8 kg/h de aceite llegan del extractor en Bogotá. E-201 tiene 174 tubos de ¾ in de 8 ft con agua de torre a 22 °C, y E-202, cinco horquillas de 1½ × 2½ in con agua de servicios a 15 °C. El libro pide 18,90 m² y 1,81 m de tubo para dejar el condensado a 32 °C.'],
  'e201-6': ['Capítulo 23, el largo de catálogo', 'E-201 de 6 ft', 'Los mismos tubos con el largo de catálogo más corto que cabe sobre los 1,81 m que pide el diseño: 6 ft, 1,83 m.'],
  'e201-20': ['El tren del capítulo 23, con más tubos', 'El vapor a 20 m/s', 'A 20 m/s el diseño pediría 261 tubos de 1,19 m, más y más cortos, con casi la misma área. Aquí van 261 tubos de 4 ft, un largo que escoge el simulador.'],
  charco: ['Capítulo 23, el subenfriamiento', 'El charco', 'El mismo equipo de 8 ft con el subenfriamiento del charco, 200 W/(m²·K), que es la cota baja.'],
  sin202: ['Capítulo 23, la salida (c)', 'Sin subenfriador', 'E-201 de 6 ft y E-202 fuera de servicio: el condensado llega al florentino con la temperatura que trae de E-201.'],
  helada: ['Capítulo 23, agua helada', 'E-202 con agua helada', 'E-201 de 6 ft y E-202 con agua helada a 2 °C y 1,92 m³/h, el caudal que calcula el libro para el agua helada.'],
  mar: ['Capítulo 23, la altitud', 'La planta a nivel del mar', 'El mismo tren a 101,3 kPa. El agua de torre sigue en 22 °C para comparar solo la presión, aunque a nivel del mar el bulbo húmedo suele ser más alto.'],
  media: ['Ejemplo del simulador', 'La mitad del agua de torre', 'El equipo del libro con la mitad del agua de torre, 48,6 m³/h.'],
  grande: ['Ejemplo del simulador', 'Vapor de 2400 kg/h', 'La batería manda 50 % más vapor, con los mismos 13 g/kg de aceite, al mismo E-201 y con 50 % más agua de torre.'],
  taller: ['Tubos y coraza, ejemplo del simulador', 'Glicerina rediseñada: 13 kg/s de agua', 'Glicerina a 140 °C por la coraza de un 2-4 y 13 kg/s de agua de torre a 28 °C por los tubos, en 24,41 m². Se pide la glicerina a 85 °C o menos, con el agua de vuelta a 42 °C como máximo.'],
  taller0: ['Tubos y coraza, ejemplo del simulador', 'La glicerina tal como llega', 'El mismo enfriador con los 3,8 kg/s de agua de la especificación del cliente.'],
  diap1: ['Tubos y coraza, ejemplo del simulador', 'El área de un 2-4 que enfría aceite', '3 kg/s de aceite a 90 °C y 2 kg/s de agua a 20 °C en dos corazas con cuatro pasos por tubos, U = 350 W/(m²·K) y los 61,4 m² que pide el diseño.'],
  vapor: ['Tubos y coraza, ejemplo del simulador', 'Agua calentada con vapor', 'Vapor saturado a 2 bar condensa en la coraza de un 1-4 de inoxidable y calienta 5 kg/s de agua de proceso que entra a 25 °C. Se pide el agua a 85 °C o más.'],
  aceite: ['Tubos y coraza, ejemplo del simulador', 'Enfriador de aceite con U de la geometría', '5 kg/s de aceite ligero a 150 °C por la coraza de un AES 1-4 y 14 kg/s de agua de torre a 25 °C. U sale de las dos películas, la pared y el ensuciamiento.'],
  mc155: ['Placas, McCabe, ejemplo 15.5', 'Agua helada con agua del lago', '252 kg/s de agua que entra a 15,6 °C se enfrían con un caudal igual de agua del lago Cayuga a 5 °C, en dos secciones de 337 placas de inoxidable de 1 m de ancho.'],
  diap2: ['Doble tubo, ejemplo del simulador', 'Flujo paralelo de 30 m²', '1,2 kg/s de aceite a 110 °C y 1 kg/s de agua a 15 °C en flujo paralelo, con U = 500 W/(m²·K) en nueve horquillas de 4″ × 3″ que dan unos 30 m².'],
  dpcc: ['Doble tubo, ejemplo del simulador', 'Doble tubo con U de la geometría', '0,8 kg/s de etanol a 70 °C se enfrían con 1,7 kg/s de agua de torre en cinco horquillas de 2½″ × 1¼″, en contracorriente.'],
  aero: ['Aeroenfriador, ejemplo del simulador', 'Aeroenfriador de agua de proceso', '8 kg/s de agua de proceso a 80 °C se enfrían con 48 kg/s de aire a 30 °C en cuatro filas de 22 tubos aleteados de 26 ft, con cuatro pasos.']
};
var CONFIGS = [{
  id: 'caso', ceja: 'Capítulos 22 y 23 del libro', titulo: 'El caso de cada equipo', cambios: {},
  fija: 'Cada equipo en su caso: E-201 y E-202 del capítulo 23, la glicerina rediseñada, el agua del lago, el flujo paralelo y el aeroenfriador.',
  resultado: function (r) { return 'E-201 deja el condensado a ' + fT(r.cd.T_sal) + '; la glicerina sale a ' + fT(r.st.bal.Tho) + '; las placas dejan el agua a ' + fT(r.pl.bal.Tho) + '; el doble tubo, el aceite a ' + fT(r.dp.bal.Tho) + '; el aeroenfriador, el agua a ' + fT(r.ac.bal.Tho) + '.'; }
}].concat(M.TARJETAS.map(function (c) {
  var q = M.equipoDe(c), t = TEXTOS_CFG[c.id];
  return { id: c.id, _eq: q, parte: q, ceja: t[0], titulo: t[1], fija: t[2], cambios: M.cambiosDe(c.id),
    resultado: function (r) { return q === 'cd' ? resCd(r.cd) : resGen(r[q], c); },
    alerta: function (r) { return q === 'cd' ? alertaCd(r.cd) : alertaGen(r[q]); } };
}));

/* ================= El explorador ================= */
// cada parte es un equipo, con su caso (la tarjeta de su equipo en EQ_HOME) y sus claves: la barra muestra el caso de la
// parte en pantalla, «con cambios» mira solo sus claves y «Volver al caso» solo las devuelve
function clavesGen(q) { return function (k) { return k.indexOf(q + '_') === 0 || M.COMUNES.indexOf(k) >= 0; }; }
var PARTES = [{ id: 'cd', titulo: 'El condensador del arrastre', escenas: ESCENAS_CD, caso: M.EQ_HOME.cd, claves: M.CD_KEYS }].concat(M.EQUIPOS.map(function (q) {
  return { id: q, titulo: NOMBRE_EQ[q], escenas: escenasGen(q), caso: M.EQ_HOME[q], claves: clavesGen(q) };
}));
XL.explorador({
  id: 'intercambiadores',
  nombre: 'Simulador de intercambiadores',
  capitulo: '22',
  curso: 'POU · 2027-10',
  limpiar: ['pou-intercambiadores:'],
  modelo: { caso: M.CASO, calcular: M.calcular, ajustar: M.ajustar },
  libro: { pie: 'El modelo es el de los capítulos 22 y 23 del libro.', enlaces: [[LIBRO_HX, 'Capítulo 22'], [LIBRO_CD, 'Capítulo 23']] },
  controles: CTRL,
  configuraciones: CONFIGS,
  textos: { configuraciones: 'Cada tarjeta es un equipo completo y dice de dónde sale: el capítulo 23, McCabe o un ejemplo del simulador. Al cargarla, todo vuelve al caso con los cambios de la tarjeta, y el simulador abre en la parte de su equipo.' },
  partes: PARTES
});
})();
export default def;
