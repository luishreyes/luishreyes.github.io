import Modelo from './modelo.js';
let def;
const XL = Object.create(window.XL); XL.explorador = d => { def = d; };
/* El explorador: el armazón (/classroom/explorador-libro.js) pone la página; aquí van los controles, las
   configuraciones y las nueve escenas de la bomba del capítulo 11, con sus figuras: la instalación en isométrico,
   la bomba por dentro en un lienzo y las gráficas en SVG con la paleta de las figuras del libro. */
(function () {
  'use strict';
  var M = Modelo;
  var D = XL.dib, C = D.C, el = D.el, entre = D.entre;
  var num = XL.num, un = XL.un, pct = XL.pct, kn = XL.kn, kc = XL.kc, NB = XL.NB, reducido = XL.reducido;
  var REF = M.REF, G = M.G, SIGMA = M.SIGMA;
  // la paleta de las gráficas del libro: azul, oliva, naranja, tinta y gris
  var S1 = '#8CC0FF', S2 = '#D6E08A', S3 = '#FF9A6B', S4 = C.tinta, S5 = C.guia;

  /* ================= Unidades: una preferencia de vista, que no se guarda ================= */
  // las unidades son una preferencia de vista del armazón (la barra de arriba): m³/h y m, o gpm y pie
  function esUS() { return !!(XL.preferencia && XL.preferencia('u') === 'us'); }
  function uQ(Qs) { return esUS() ? Qs * 15850.32 : Qs * 3600; }
  function lQ() { return esUS() ? 'gpm' : 'm³/h'; }
  function uH(m) { return esUS() ? m * 3.28084 : m; }
  function lH() { return esUS() ? 'pie' : 'm'; }
  function uP(kW) { return esUS() ? kW / 0.7457 : kW; }
  function lP() { return esUS() ? 'hp' : 'kW'; }
  function fq(Qs) { var v = uQ(Qs); return num(v, Math.abs(v) < 10 ? 2 : Math.abs(v) < 100 ? 1 : 0); }
  function fh(m) { var v = uH(m); return num(v, Math.abs(v) < 10 ? 2 : 1); }
  function fp(kW) { var v = uP(kW); return num(v, Math.abs(v) < 10 ? 2 : 1); }
  function Qu(Qs) { return fq(Qs) + NB + lQ(); }
  function Hu(m) { return fh(m) + NB + lH(); }
  function Pu(kW) { return fp(kW) + NB + lP(); }
  function kPa(v) { return un(v, Math.abs(v) < 10 ? 1 : 0, 'kPa'); }
  // los tamaños de motor: 0,75, 3,0, 5,5, 18,5, 22 kW
  function decMotor(v) { return v < 1 ? 2 : v < 10 || Math.round(v) !== v ? 1 : 0; }
  function kW(v) { return un(v, decMotor(v), 'kW'); }
  function kW2(v) { return un(v, v < 10 ? 2 : 1, 'kW'); }   // potencias que no son tamaños de motor
  function conSigno(x, t) { return (x > 0 ? '+' : '') + t; }
  function casNom(c) { return c.name.replace(/-/g, '‑'); }
  function flu(st) { return M.byId(M.FLUIDS, st.fluid); }
  function casDe(st) { return M.byId(M.CASINGS, st.casing); }
  function dMax(st) { return Math.round(REF.D2max * casDe(st).lam * 1000); }
  function dMin(st) { return Math.round(0.75 * REF.D2max * casDe(st).lam * 1000); }
  function nsetDe(r) { return r.arr === 'paralelo' ? 2 : 1; }
  function serDe(r) { return r.arr === 'serie' ? 2 : 1; }
  function nomFluido(st) {
    var f = flu(st);
    if (f.custom === 'all') return 'el líquido «otro»';
    var n = { agua: 'agua', etanol: 'etanol', glicerina: 'glicerina', aceite: 'aceite ISO VG 32', extracto: 'extracto acuoso' }[f.id] || f.name;
    return n + (f.T ? ' a ' + un(entre(st.T, f.T[0], f.T[1]), 0, '°C') : '');
  }

  /* ================= Los controles: cada uno cambia solo su clave ================= */
  function fz(v) { return (v > 0 ? '+' : '') + Hu(v); }
  var CONTROLES = {
    casing: { etiqueta: 'Carcasa', tipo: 'opciones', opciones: M.CASINGS.map(function (c) { return { valor: c.id, texto: casNom(c) }; }), nota: 'impulsor de hasta 6, 8 o 10 in' },
    N0: { etiqueta: 'Velocidad del motor', tipo: 'opciones', opciones: [{ valor: 1750, texto: '1750 r/min' }, { valor: 3500, texto: '3500 r/min' }], nota: 'cuatro o dos polos, red de 60 Hz' },
    D: { etiqueta: 'Diámetro del impulsor', min: dMin, max: dMax, paso: 1, decimales: 0, unidad: 'mm', nota: 'se recorta hasta el 75 %' },
    vfd: { etiqueta: 'Velocidad con variador', min: 40, max: 110, paso: 1, nota: 'de la nominal del motor',
      formato: function (v) { return num(v, 0) + NB + '% · ' + un(60 * v / 100, 1, 'Hz'); } },
    arr: { etiqueta: 'Arreglo', tipo: 'opciones', opciones: [{ valor: 'una', texto: 'Una' }, { valor: 'paralelo', texto: 'Paralelo' }, { valor: 'serie', texto: 'Serie' }], nota: 'dos bombas iguales' },
    fluid: { etiqueta: 'Líquido', tipo: 'opciones', opciones: [{ valor: 'agua', texto: 'Agua' }, { valor: 'etanol', texto: 'Etanol' }, { valor: 'aceite', texto: 'Aceite' }, { valor: 'extracto', texto: 'Extracto' }, { valor: 'custom', texto: 'Otro' }],
      nota: 'aceite ISO VG 32; extracto acuoso caliente' },
    T: { etiqueta: 'Temperatura de bombeo', min: function (st) { var f = flu(st); return f.T ? f.T[0] : 0; }, max: function (st) { var f = flu(st); return f.T ? f.T[1] : 100; },
      paso: 1, decimales: 0, unidad: '°C' },
    pMu: { etiqueta: 'Viscosidad del extracto', min: 1, max: 60, paso: 0.5, decimales: 1, unidad: 'mPa·s', nota: 'de referencia: mídala' },
    cRho: { etiqueta: 'Densidad del líquido «otro»', min: 500, max: 1800, paso: 5, decimales: 0, unidad: 'kg/m³' },
    cMuExp: { etiqueta: 'Viscosidad del líquido «otro»', min: -4, max: 0, paso: 0.05, nota: 'en escala logarítmica', formato: function (v) { return M.fmtMu(Math.pow(10, v)).replace(' ', NB); } },
    cPv: { etiqueta: 'Presión de vapor del líquido «otro»', min: 0, max: 90, paso: 0.5, decimales: 1, unidad: 'kPa' },
    lQd: { etiqueta: 'Caudal de diseño de la línea', min: 0, max: 2.4, paso: 0.005, nota: 'las pérdidas se dan a este caudal',
      formato: function (v) { return Qu(Math.pow(10, v) / 3600); } },
    zs: { etiqueta: 'Nivel del tanque de succión', min: -7, max: 10, paso: 0.1, formato: fz, nota: 'sobre el eje; negativo, por debajo' },
    zd: { etiqueta: 'Nivel del destino', min: -5, max: 120, paso: 0.5, formato: fz, nota: 'sobre el eje de la bomba' },
    P1: { etiqueta: 'Presión del tanque de succión', min: -60, max: 300, paso: 5, decimales: 0, unidad: 'kPa', nota: 'manométrica; 0 es abierto' },
    P2: { etiqueta: 'Presión del destino', min: -60, max: 800, paso: 5, decimales: 0, unidad: 'kPa', nota: 'manométrica' },
    hfs: { etiqueta: 'Pérdidas en la succión', min: 0, max: 6, paso: 0.05, formato: Hu, nota: 'al caudal de diseño' },
    hfd: { etiqueta: 'Pérdidas en la descarga', min: 0, max: 80, paso: 0.5, formato: Hu, nota: 'al caudal de diseño' },
    hv: { etiqueta: 'Cabeza que disipa la válvula', min: 0, max: 60, paso: 0.5, formato: Hu, nota: 'al caudal de diseño' },
    alt: { etiqueta: 'Altitud del sitio', min: 0, max: 3500, paso: 50, decimales: 0, unidad: 'm', nota: 'Bogotá, 2600 m' },
    imotor: { etiqueta: 'Motor instalado', min: 0, max: M.IEC_MOTORS.length - 1, paso: 1, decimales: 0, formato: function (i) { return kW(M.IEC_MOTORS[Math.round(i)]); }, nota: 'potencia de placa, serie IEC' },
    aire: { etiqueta: 'Aire alrededor del motor', tipo: 'opciones', opciones: [{ valor: 'frio', texto: 'Bajo 30 °C' }, { valor: 'tibio', texto: 'Entre 30 y 40 °C' }], nota: 'sobre 1000 m el motor da menos' },
    FS: { etiqueta: 'Factor de servicio del motor', min: 1, max: 1.3, paso: 0.05, decimales: 2, nota: 'de reserva: no escoge el motor' }
  };

  // Lo físicamente necesario de la misma magnitud: la temperatura dentro del rango de datos del líquido nuevo y,
  // con otra carcasa, el impulsor escalado con ella y dentro de su rango, como en el explorador anterior.
  var casAntes = M.CASO.casing;
  function ajustar(st, k) {
    if (k === 'fluid') { var f = flu(st); if (f.T) st.T = entre(st.T, f.T[0], f.T[1]); }
    if (k === 'casing') {
      var a = M.byId(M.CASINGS, casAntes), b = casDe(st);
      if (a.id !== b.id) st.D = entre(Math.round(st.D * b.lam / a.lam), dMin(st), dMax(st));
      casAntes = st.casing;
    }
  }

  /* ================= El diagnóstico del modelo y la lista de chequeo ================= */
  function gravedad(r) { return r.warn.some(function (w) { return w.sev === 'c'; }) ? 'c' : r.warn.some(function (w) { return w.sev === 'w'; }) ? 'w' : 'ok'; }
  function chequeo(r) {
    var s = r.s, pf = r.pf, op = r.op, L = [];
    function it(sev, txt, val, nota) { L.push({ sev: sev, txt: txt, val: val, nota: nota || '' }); }
    if (!op) {
      var h0 = M.setHead(pf, r.sys, r.arr, 1e-7, false);
      if (h0 > r.sys.Hst) it('c', 'El NPSH disponible a caudal casi nulo alcanza el que pide la bomba', Hu(r.sys.npsha(0)), 'La cavitación es tan fuerte que la bomba no levanta la cabeza estática: suba el tanque de succión o enfríe el líquido.');
      else it('c', 'La curva de la bomba corta la de la línea', 'no', 'A caudal cero la bomba da ' + Hu(h0) + ' y la línea pide ' + Hu(r.sys.Hst) + ': suba la velocidad, use un impulsor mayor o dos bombas en serie.');
      it(r.motorMin ? 'ok' : 'c', 'Hay un motor estándar para la curva', r.motorMin ? kW(r.motorMin) : 'no');
      return L;
    }
    it('ok', 'La bomba corta la línea', Qu(op.Q));
    it(r.x >= 0.7 && r.x <= 1.1 ? 'ok' : 'w', 'Punto entre el 70 y el 110 % del BEP', pct(r.x),
      r.x < 0.7 ? 'A la izquierda del BEP: recirculación, empuje radial y calentamiento.' : r.x > 1.1 ? 'A la derecha: el NPSH3 sube y la bomba se acerca al final de su curva.' : '');
    if (r.x < 0.45) it('w', 'Caudal sobre el 45 % del BEP', pct(r.x), 'Por debajo aparece recirculación en la entrada y en la salida del impulsor.');
    it(!r.beyond ? 'ok' : 'c', 'Dentro de la curva publicada', pct(op.q1 / pf.qEnd) + ' del final',
      r.beyond ? 'Más allá hay ruido, vibración y riesgo de cavitación: agregue resistencia en la descarga o escoja una bomba mayor.' : '');
    it(r.npsha >= r.npshReq ? 'ok' : (r.npsha >= r.npsh3 ? 'w' : 'c'), 'NPSHₐ sobre la regla del margen, ' + Hu(r.npshReq), Hu(r.npsha),
      r.npsha < r.npsh3 ? 'Cavita: la cabeza cae ' + pct(r.drop) + '. Suba el tanque, acorte la succión, enfríe el líquido o baje la velocidad.' : r.npsha < r.npshReq ? 'El libro pide el mayor entre 1,25 NPSH3 y NPSH3 + 0,6 m.' : '');
    if (r.npsha >= r.npsh3 && r.npsha < r.npshB) it('i', 'Puede haber burbujas: NPSHₐ bajo 4 NPSH3, ' + Hu(r.npshB), Hu(r.npsha), 'En un diseño normal, dice el libro, las primeras aparecen entre 4 y 6 veces el NPSH3; la regla del margen las acepta.');
    if (r.npsha >= r.npsh3 && r.uOjo > r.uOjoMax) it('i', 'El ojo gira a más de ' + r.uOjoMax + ' m/s', un(r.uOjo, 1, 'm/s'), 'La regla del margen vale por debajo' + (r.uOjoMax > 10 ? ', con hidrocarburos' : '') + '; aquí el libro pide un margen mayor.');
    if (r.sola) it(r.sola.q1 / pf.qB <= 1.2 ? 'ok' : 'w', 'Si una se apaga, la otra no pasa del 120 % del BEP', pct(r.sola.q1 / pf.qB), r.sola.q1 / pf.qB > 1.2 ? 'Sola se corre a la derecha de su curva y puede cavitar.' : '');
    it(!r.motorMin || !r.motorPunto ? 'c' : r.motorOk ? 'ok' : 'w', 'Motor instalado que cubre la potencia máxima de la curva, ' + kW2(r.PmaxCurve), kW(r.motor),
      !r.motorMin ? 'No hay motor de la tabla IEC que dé ' + kW2(r.PmaxCurve) + ' a esta altitud.' :
      'A ' + un(s.alt, 0, 'm') + ' da el ' + pct(r.fAlt) + ': ' + kW2(r.motorSitio) + '. La regla pide por lo menos el de ' + kW(r.motorMin) + (r.motorOk ? '; el factor de servicio queda de reserva.' : r.motorPunto ? ': si el punto se corre, se sobrecarga.' : ': ya se sobrecarga en el punto.'));
    it(r.D < 0.96 * r.Dmax ? 'ok' : 'w', 'Impulsor con margen para crecer', pct(r.D / r.Dmax) + ' del máximo', r.D < 0.96 * r.Dmax ? '' : 'Está en el máximo de la carcasa: no queda margen si sube la demanda.');
    if (r.D < 0.8 * r.Dmax - 1e-9 && r.nq < 40) it('w', 'Recorte que no baja del 80 % del diámetro', pct(r.D / r.Dmax), 'Con n<sub>q</sub> bajo 40 el libro no recomienda recortar más: la entrada queda grande y la bomba recircula.');
    it(!r.hi.on ? 'ok' : (r.hi.valid ? 'w' : 'c'), 'Sin corregir por viscosidad', 'B = ' + num(r.hi.B, 2),
      r.hi.on ? (r.hi.valid ? 'La carta ya va corregida con ANSI/HI 9.6.7.' : 'B pasa de 40: conviene una bomba de desplazamiento positivo.') : '');
    if (s.vfd > 100) it('w', 'Velocidad no mayor que la nominal', num(s.vfd, 0) + NB + '%', 'Revise con el fabricante la velocidad máxima de la bomba y el motor.');
    return L;
  }
  // las filas «i» informan y no cuentan como aviso
  function peor(r) { var L = chequeo(r); return L.some(function (q) { return q.sev === 'c'; }) ? 'c' : L.some(function (q) { return q.sev === 'w'; }) ? 'w' : 'ok'; }

  /* ================= Las configuraciones ================= */
  function fuera(r) { return !r.op || r.npsha < r.npsh3 || r.beyond || r.x < 0.7 || r.x > 1.1 || !r.motorMin || !r.motorOk; }
  function resultado(r) {
    var t = { ok: 'selección sana', w: 'con avisos', c: 'no viable' }[gravedad(r)];
    if (!r.op) return 'Sin punto de operación: ' + t + '.';
    return 'Pasa ' + Qu(r.op.Q) + ' a ' + Hu(r.op.H) + ', al ' + pct(r.x) + ' del BEP, con ' + Pu(r.Pshaft) + ' al freno y ' +
      (r.margin >= 0 ? Hu(r.margin) + ' de margen de NPSH' : 'un NPSH disponible ' + Hu(-r.margin) + ' menor que el NPSH3') + ': ' + t + '.';
  }
  function iec(kw) { return M.IEC_MOTORS.indexOf(kw); }
  var CONFIGURACIONES = [
    { id: 'agua', ceja: 'Tabla 11.1 del libro', titulo: 'Línea de agua de servicios', cambios: {}, conserva: [], alerta: fuera, resultado: resultado,
      fija: 'La 2×3‑8 a 1750 r/min con el impulsor de 190 mm y un motor de 3,0 kW, en una línea de agua a 25 °C diseñada para 25 m³/h hacia un tanque 10 m más arriba.' },
    { id: 'extracto', ceja: 'Ejemplo del explorador · datos supuestos', titulo: 'Extracto caliente al filtro prensa', conserva: [], alerta: fuera, resultado: resultado,
      cambios: { casing: 's', N0: 3500, D: 117, fluid: 'extracto', T: 85, lQd: Math.log10(15), zs: 1.5, zd: 3.5, P2: 150, hfs: 0.35, hfd: 6, imotor: iec(3) },
      fija: 'Un extracto acuoso a 85 °C va al filtro prensa, que trabaja a 150 kPa, con la 1½×2‑6 a 3500 r/min, el impulsor recortado a 117 mm y un motor de 3,0 kW. Su viscosidad, 4 mPa·s, es de referencia: cámbiela por la que mida.' },
    { id: 'sobre', ceja: 'Sección 11.13 del libro', titulo: 'Bomba sobredimensionada', alerta: fuera, resultado: resultado,
      cambios: { casing: 'l', D: 254, lQd: Math.log10(20), zs: 2, zd: 34, hfs: 0.3, hfd: 2, imotor: iec(11) },
      fija: 'La carcasa grande 3×4‑10 con su impulsor máximo y un motor de 11 kW, en una línea de 20 m³/h hacia un tanque 32 m más arriba, con el líquido que usted tenga escogido.' },
    { id: 'cavita', ceja: 'Figura 11.8 del libro', titulo: 'Succión negativa con agua caliente', conserva: [], alerta: fuera, resultado: resultado,
      cambios: { N0: 3500, D: 195, T: 60, lQd: Math.log10(48), zs: -3, zd: 55, hfs: 1.0, hfd: 12, imotor: iec(18.5) },
      fija: 'El tanque 3 m por debajo del eje, agua a 60 °C en Bogotá y la bomba a 3500 r/min con el impulsor de 195 mm y un motor de 18,5 kW, en una línea de 48 m³/h.' },
    { id: 'viscoso', ceja: 'Ejemplo 11.14 del libro', titulo: 'Bombeo de aceite viscoso', conserva: [], alerta: fuera, resultado: resultado,
      cambios: { fluid: 'aceite', T: 20, D: 203, lQd: Math.log10(20), zs: 2, zd: 14, hfs: 0.5, hfd: 3, imotor: iec(3) },
      fija: 'Aceite ISO VG 32 a 20 °C, de 86 cSt, con el impulsor de 203 mm y el motor de 3,0 kW en una línea de 20 m³/h; la carta va corregida con ANSI/HI 9.6.7.' },
    { id: 'paralelo', ceja: 'Sección 11.16.11 del libro', titulo: 'Dos bombas en paralelo', alerta: fuera, resultado: resultado,
      cambios: { D: 203, arr: 'paralelo', lQd: Math.log10(45), zs: 2, zd: 12, hfs: 0.4, hfd: 8, imotor: iec(3) },
      fija: 'Dos 2×3‑8 iguales con el impulsor de 203 mm y un motor de 3,0 kW cada una comparten la succión y la descarga en una línea de 45 m³/h, con el líquido que usted tenga escogido.' }
  ];

  /* ================= Dibujo en SVG, como texto ================= */
  var esc = XL.esc;
  function r1(x) { return Math.round(x * 10) / 10; }
  function atr(o) { var s = ''; for (var k in o) if (o[k] != null && o[k] !== '') s += ' ' + k + '="' + o[k] + '"'; return s; }
  function E(tag, a, inner) { return '<' + tag + atr(a) + (inner == null ? '/>' : '>' + inner + '</' + tag + '>'); }
  function TX(x, y, s, cls, anc, extra) { return E('text', Object.assign({ x: r1(x), y: r1(y), class: cls || 'f-ts', 'text-anchor': anc }, extra || {}), s); }
  function LN(x1, y1, x2, y2, a) { return E('line', Object.assign({ x1: r1(x1), y1: r1(y1), x2: r1(x2), y2: r1(y2) }, a || {})); }
  function PA(d, a, clip) { return E('path', Object.assign({ d: d, fill: 'none', 'clip-path': clip ? 'url(#' + clip + ')' : null }, a || {})); }
  function poly(pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1]); }).join(''); }
  function samp(fn, a, b, n) { var o = []; for (var i = 0; i <= n; i++) { var q = a + (b - a) * i / n; o.push([q, fn(q)]); } return o; }
  function niceStep(range, n) { var raw = range / (n || 5), p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return (m < 1.5 ? 1 : (m < 3 ? 2 : (m < 7 ? 5 : 10))) * p; }
  function punto(x, y, r) { return E('circle', { cx: r1(x), cy: r1(y), r: r || 7, fill: C.amarillo, stroke: C.tinta, 'stroke-width': 1.6 }); }
  function rombo(x, y, fill) { return E('path', { d: 'M' + r1(x) + ' ' + r1(y - 7) + 'l7 7l-7 7l-7 -7z', fill: fill || C.blanco, stroke: C.tinta, 'stroke-width': 1.6 }); }
  function cuadro(x, y, col) { return E('rect', { x: r1(x - 5), y: r1(y - 5), width: 10, height: 10, fill: C.blanco, stroke: col || S1, 'stroke-width': 2 }); }
  // muestra de una línea para una leyenda: [color, grosor, guiones, texto]
  function leyenda(x, y, items, paso) {
    var h = '', xx = x;
    items.forEach(function (it) {
      if (it[3] === 'punto') h += punto(xx + 12, y - 5, 6);
      else h += LN(xx, y - 5, xx + 24, y - 5, { stroke: it[0], 'stroke-width': it[1], 'stroke-dasharray': it[2] || null });
      h += TX(xx + 30, y, it[4] || it[3], 'f-ts');
      xx += paso || 128;
    });
    return h;
  }
  // ejes con rejilla: o = { x0, x1, y0, y1, xmax, ymin, ymax, xs, ys, nx, ny, clip, sinX }
  function ejes(o) {
    var X = function (v) { return o.x0 + v / o.xmax * (o.x1 - o.x0); };
    var Y = function (v) { return o.y1 - (v - o.ymin) / (o.ymax - o.ymin) * (o.y1 - o.y0); };
    var xs = o.xs || 1, ys = o.ys || 1, dx = niceStep(o.xmax * xs, o.nx || 5), dy = niceStep((o.ymax - o.ymin) * ys, o.ny || 5), h = '';
    for (var v = 0; v <= o.xmax * xs + 1e-9; v += dx) { var xx = X(v / xs); h += LN(xx, o.y0, xx, o.y1, { class: 'f-rej' }); if (!o.sinX) h += TX(xx, o.y1 + 18, num(v, dx < 1 ? 1 : 0), 'f-ts', 'middle'); }
    for (v = Math.ceil(o.ymin * ys / dy - 1e-9) * dy; v <= o.ymax * ys + 1e-9; v += dy) { var yy = Y(v / ys); h += LN(o.x0, yy, o.x1, yy, { class: 'f-rej' }); h += TX(o.x0 - 7, yy + 5, num(v, dy < 1 ? (dy < 0.1 ? 2 : 1) : 0), 'f-ts', 'end'); }
    h += PA('M' + o.x0 + ' ' + o.y0 + 'V' + o.y1 + 'H' + o.x1, { class: 'f-eje' });
    if (o.clip) h += E('clipPath', { id: o.clip }, E('rect', { x: o.x0, y: o.y0 - 2, width: o.x1 - o.x0, height: o.y1 - o.y0 + 2 }));
    return { svg: h, X: X, Y: Y };
  }
  function xsQ() { return esUS() ? 15850.32 : 3600; }
  function ysH() { return esUS() ? 3.28084 : 1; }
  function ysP() { return esUS() ? 1 / 0.7457 : 1; }
  // un punto de la pantalla en las unidades del viewBox de un SVG
  function enSvg(svg, e) { var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; var m = svg.getScreenCTM(); return m ? p.matrixTransform(m.inverse()) : { x: 0, y: 0 }; }
  // la lectura con el cursor (o el dedo) sobre una gráfica: fn(x en el viewBox) devuelve el SVG del cursor o '' fuera
  function cursor(fig, svg) {
    svg.addEventListener('pointermove', function (e) { if (fig.leer && fig.gCur) fig.gCur.innerHTML = fig.leer(enSvg(svg, e).x) || ''; });
    svg.addEventListener('pointerleave', function () { if (fig.gCur) fig.gCur.innerHTML = fig.pista || ''; });
  }

  /* ================= Mandos en la cabecera de una figura ================= */
  function mandos(X, html, alClic) {
    var cab = X.figura.ranura.el.querySelector('.xl-fig-cab');
    var viejo = cab.querySelector('.bc-mandos'); if (viejo) viejo.remove();
    var box = document.createElement('div'); box.className = 'bc-mandos'; box.innerHTML = html;
    cab.insertBefore(box, cab.querySelector('.xl-repetir'));
    box.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b) alClic(b, box); });
    return box;
  }


  /* ================= La instalación en isométrico ================= */
  /* Lo que la figura necesita del modelo: velocidades, presiones, cavitación, lecturas de los manómetros y nivel.
     Es el stateOf del explorador anterior, sin cambios. */
  var PB_GEO_R2 = 10.15; // el impulsor máximo del dibujo (cm), el de geo.mjs
  function gaugeMax(p) { var opts = [100, 160, 250, 400, 600, 1000, 1600, 2500]; for (var i = 0; i < opts.length; i++) if (opts[i] >= 1.25 * p) return opts[i]; return 4000; }
  function estadoFig(r) {
    var s = r.s, op = r.op, Patm = r.Patm, rg = r.rg, sub = s.zs >= 0 ? 'inundada' : 'elevacion';
    var o = { sub: sub, N: r.N, r2: PB_GEO_R2 * r.D / r.Dmax, open: 1 / Math.sqrt(1 + Math.max(0, s.hv) / 1.5) };
    if (op && r.press) {
      var p = r.press.pts.map(function (q) { return q.p; }), t = r.tri;
      o.press = p; o.pv = r.press.pv; o.cm1 = r.press.vs; o.cm2 = t.cm2; o.c2u = t.cu2; o.uThroat = r.press.vd; o.Qrel = r.x;
      o.cav = r.npsha >= r.npshi ? 0 : (r.npsha >= r.npsh3 ? (r.npshi - r.npsha) / Math.max(1e-6, r.npshi - r.npsh3) : 1 + Math.min(1, 3 * (r.npsh3 - r.npsha) / Math.max(1e-6, r.npsh3)));
      o.kps = p[0] * rg / 1000 - Patm; o.kpd = p[5] * rg / 1000 - Patm;
    } else {
      // sin punto de operación: la bomba gira con la descarga cerrada por la cabeza estática; no hay caudal
      o.press = [1, 1, 1, 1, 1, 1]; o.pv = 0; o.cm1 = 0; o.cm2 = 0; o.c2u = 0; o.uThroat = 0; o.Qrel = 0; o.cav = 0;
      o.kps = (s.P1 + rg * s.zs / 1000); o.kpd = o.kps;
    }
    o.sMax = gaugeMax(Math.max(150, o.kps)); o.dMax = gaugeMax(Math.max(160, o.kpd)); o.tMax = gaugeMax(Math.max(150, s.P1));
    o.ps = (o.kps + 100) / (o.sMax + 100); o.pd = Math.max(0, o.kpd) / o.dMax; o.p1 = (s.P1 + 100) / (o.tMax + 100);
    o.level = sub === 'inundada' ? 0.12 + 0.82 * Math.min(1, s.zs / 10) : 0.9 - 0.8 * Math.min(1, -s.zs / 7);
    return o;
  }
  function rotulosIso(r, o, fig, modo) {
    var Dd = fig.D, s = r.s, op = r.op, e = Dd.ends, angosto = window.innerWidth < 1100;
    var bomba = casNom(r.cas) + ' · ' + num(r.D * 1000, 0) + NB + 'mm · ' + num(r.N, 0) + NB + 'r/min';
    // el motor no lleva rótulo: su tamaño va en los números de arriba de la escena
    var lista = [
      { p: e.tank, lado: 'i', l: ['tanque de succión', 'z<sub>s</sub> = ' + fz(s.zs) + ' · ' + (s.P1 === 0 ? 'abierto' : 'P<sub>1</sub> = ' + kPa(s.P1))] },
      { p: e.ps, lado: 'i', l: ['succión', kPa(o.kps) + ' manométrica'] },
      { p: e.pd, lado: 'd', l: ['descarga', kPa(o.kpd) + ' manométrica'] },
      { p: e.gv, lado: 'd', l: ['válvula de regulación', s.hv > 0 ? 'disipa ' + Hu(s.hv) + ' a Q<sub>d</sub>' : 'abierta'] },
      { p: e.dest, lado: 'i', l: ['al destino', 'z<sub>d</sub> = ' + fz(s.zd) + (s.P2 ? ' · P<sub>2</sub> = ' + kPa(s.P2) : '')] },
      { p: e.pump, lado: 'd', l: [bomba, op ? Qu(op.q1) + ' a ' + Hu(op.h1) : 'sin caudal'] }
    ];
    // en la pantalla angosta, solo lo que lee el estado: el tanque y los dos manómetros
    if (angosto) lista = lista.slice(0, 3).map(function (q, i) { return { p: q.p, lado: i === 0 ? 'd' : q.lado, l: [q.l[1]] }; });
    return lista.map(function (q) { var p = fig.f.C.pr(q.p[0], q.p[1], q.p[2]); return { x: p[0], y: p[1], lado: q.lado, lineas: q.l }; });
  }
  // el recorte del viewBox de cada variante: [x, y, ancho, alto]; el dibujo ocupa el centro y la derecha queda para
  // el rótulo del tanque. El acercamiento vuelve a este recorte con «todo».
  var RECORTE = { inundada: [64, 128, 616, 340], elevacion: [76, 66, 604, 404] };
  // en el celular van solo tres rótulos cortos: el recorte se ciñe al equipo para que se vea más grande
  var RECORTE_CEL = { inundada: [118, 150, 424, 312], elevacion: [138, 84, 390, 380] };
  function recorte(v) { return (window.innerWidth < 1100 || window.innerHeight < 600 ? RECORTE_CEL : RECORTE)[v]; }
  function figIso(modo, mas) {
    return Object.assign({
      titulo: 'La instalación', tipo: 'iso', ancha: true,
      alt: 'Instalación de bombeo en isométrico: el tanque de succión con su nivel, la línea de succión con su válvula y la reducción excéntrica, la bomba centrífuga con la mitad de arriba de la tapa de succión quitada para ver el impulsor que gira, la caja de rodamientos, el acople y el motor sobre su base, y la descarga con su manómetro, la retención y la válvula de regulación. El líquido lleva el color de su presión; cuando falta NPSH aparecen burbujas en los álabes. Con el tanque por debajo del eje, la bomba sube a un pedestal.',
      variante: function (r) { return r.s.zs >= 0 ? 'inundada' : 'elevacion'; },
      svg: function (v) { return 'fig/bomba/bomba-' + v + '.svg'; },
      vista: function (v) { return recorte(v).slice(2); },
      origen: function (v) { return recorte(v).slice(0, 2); },
      // la pausa y las velocidades de la animación, en la cabecera (el armazón multiplica el tiempo)
      pausa: true, velocidades: [0.5, 1, 3],
      montar: function (slot, X) {
        this.D = PB_FIGS[X.variante]; this.f = new FPump(slot, this.D);
        X.leyenda('<span>presión: baja</span>' + XL.gradiente(['rgb(43,76,126)', 'rgb(89,128,166)', 'rgb(143,184,201)', 'rgb(232,195,90)', 'rgb(217,130,43)']) +
          '<span>alta</span><em>' + XL.muestra('#FF8A6B') + 'bajo la de vapor</em>', 'abajo');
      },
      poner: function (r, modo, X) {
        var o = this.o = estadoFig(r);
        o.dt = 0; o.snap = modo !== 'cambio' || reducido();
        this.f.update(o);
        X.rotulos(rotulosIso(r, o, this, this.modoRot));
      },
      cuadro: function (dt, r, X) {
        if (!this.o || !this.f) return;
        var corre = !X.pausada() && !reducido();
        this.o.dt = corre ? dt : 0; this.o.snap = !corre;
        this.f.update(this.o);
      },
      desmontar: function () { this.f = null; this.o = null; }
    }, { modoRot: modo }, mas || {});
  }

  /* ================= La bomba por dentro, en un lienzo ================= */
  /* La escena del explorador anterior (PumpScene): impulsor y voluta de frente en cámara lenta, partículas con la
     cinemática del modelo, color de la presión estática, burbujas y colapsos. Ahora la mueve el reloj del armazón y
     toma los colores del libro. */
  var COLV = { '--ink': C.tinta, '--paper': C.blanco, '--muted-ink': C.sec, '--hl': S1, '--redline': C.alerta, '--grid': C.rej };
  function cssVar(n) {
    if (COLV[n]) return COLV[n];
    if (n === '--font-body' || n === '--font-mono') return getComputedStyle(document.documentElement).getPropertyValue('--sans').trim() || 'sans-serif';
    return '';
  }
  function clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }
  var PAL = [[43, 76, 126], [89, 128, 166], [143, 184, 201], [232, 195, 90], [217, 130, 43]];
  function palAt(t) { t = clamp(t, 0, 1) * (PAL.length - 1); var i = Math.min(PAL.length - 2, Math.floor(t)), f = t - i, a = PAL[i], b = PAL[i + 1]; return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * f) + ',' + Math.round(a[1] + (b[1] - a[1]) * f) + ',' + Math.round(a[2] + (b[2] - a[2]) * f) + ')'; }
  var SLOW = 150; // cámara lenta: el tiempo en pantalla corre 150 veces más despacio

  function PumpScene(cv) { this.cv = cv; this.ctx = cv.getContext('2d'); this.running = true; this.speed = 1; this.rot = 0; this.t = 0; this.parts = []; this.bub = []; this.flash = []; this.spawnAcc = 0; this.R = null; }
  PumpScene.prototype.resize = function () {
    var r = this.cv.getBoundingClientRect(); if (!r.width) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    this.W = r.width; this.H = r.height; this.cv.width = Math.round(r.width * dpr); this.cv.height = Math.round(r.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0); if (this.R) this.layout();
  };
  PumpScene.prototype.configure = function (R) { var first = !this.R; this.R = R; if (!this.W) this.resize(); this.layout(); if (first) this.prime(); };
  PumpScene.prototype.reset = function () { this.parts = []; this.bub = []; this.flash = []; this.prime(); };
  PumpScene.prototype.layout = function () {
    var R = this.R, W = this.W, H = this.H; if (!W || !R) return;
    var pw = R.pw, mob = W < 380;   // el lienzo del armazón mide 400 a 450 px en el computador
    var r2m = R.Dmax / 2, rOutMax = r2m * (1.10 + 0.62);
    var avail = Math.min((mob ? W * 0.36 : W * 0.42), (H - 100) / 2.0);   // abajo queda la escala de colores
    var k = avail / rOutMax; // px por metro
    var L = { mob: mob, k: k, cx: mob ? W * 0.45 : W * 0.42, cy: (H - 40) * 0.53 };
    L.r1 = pw.D1 / 2 * k; L.rh = pw.dh / 2 * k; L.r2 = R.D / 2 * k; L.r2m = r2m * k; L.r3 = r2m * 1.10 * k; L.dv = r2m * 0.62 * k;
    L.th = 0; // lengüeta a las 3
    // álabe: ángulo de 0 en r1 a θoff(r2), con β variando de β1B a β2B (medido desde la tangente)
    var b1 = (pw.beta1B || 18) * Math.PI / 180, b2 = REF.beta2 * Math.PI / 180, n = 30, off = [0], rr = [pw.D1 / 2], r1m = pw.D1 / 2, r2mm = R.D / 2;
    for (var i = 1; i <= n; i++) { var ra = r1m + (r2mm - r1m) * (i - 1) / n, rb = r1m + (r2mm - r1m) * i / n, rm = 0.5 * (ra + rb), bt = b1 + (b2 - b1) * (rm - r1m) / (r2mm - r1m); off.push(off[i - 1] - (rb - ra) / (rm * Math.tan(bt))); rr.push(rb); }
    L.boff = off; L.brr = rr; L.z = REF.z;
    this.Lo = L;
    this.col = { ink: cssVar('--ink') || '#D2D1CF', paper: cssVar('--paper') || '#fff', muted: cssVar('--muted-ink') || '#C7C3BF', hl: cssVar('--hl') || '#90B9E1', red: cssVar('--redline') || '#FF8A6B', grid: cssVar('--grid') };
  };
  PumpScene.prototype.bladeOff = function (rm) { var L = this.Lo, rr = L.brr, off = L.boff; if (rm <= rr[0]) return 0; for (var i = 1; i < rr.length; i++) if (rm <= rr[i]) { var t = (rm - rr[i - 1]) / (rr[i] - rr[i - 1]); return off[i - 1] + (off[i] - off[i - 1]) * t; } return off[off.length - 1]; };
  PumpScene.prototype.rOut = function (phi) { var L = this.Lo; return L.r3 + L.dv * clamp(phi / (2 * Math.PI), 0, 1); };
  // presión estática (m, absoluta) en cada zona: para el color
  PumpScene.prototype.pAt = function (zone, f) {
    var R = this.R; if (!R.press) return 0; var p = R.press.pts;
    if (zone === 'eye') return p[1].p;
    if (zone === 'imp') { var dip = Math.max(0, 1 - f / 0.18); return p[1].p + (p[3].p - p[1].p) * Math.pow(f, 1.3) - (p[1].p - p[2].p) * dip * dip; }
    if (zone === 'vol') return p[3].p + (p[4].p - p[3].p) * f;
    return p[4].p + (p[5].p - p[4].p) * f;
  };
  PumpScene.prototype.pColor = function (pv) { var R = this.R, p = R.press.pts, lo = Math.min(p[2].p, R.press.pv), hi = p[5].p; if (pv < R.press.pv) return this.col.red; return palAt((pv - lo) / Math.max(1e-6, hi - lo)); };
  PumpScene.prototype.prime = function () { for (var i = 0; i < 260; i++) this.step(0.03, true); };
  PumpScene.prototype.spawn = function () {
    var L = this.Lo, a = Math.random() * 2 * Math.PI, r = L.rh + (L.r1 - L.rh) * Math.sqrt(Math.random());
    this.parts.push({ z: 'eye', r: r, th: a, f: Math.random() * 0.7 + 0.15, life: 0 });
  };
  PumpScene.prototype.step = function (dt, silent) {
    var R = this.R, L = this.Lo; if (!R || !L || !R.op) return;
    var pw = R.pw, k = L.k, h = dt * this.speed / SLOW, w = pw.w, q = R.op.q1 / R.hi.CQ, tri = R.tri;
    this.rot += w * h; this.t += dt;
    // caudal de partículas proporcional al caudal real
    this.spawnAcc += dt * this.speed * clamp(70 * q / pw.qB, 8, 130);
    while (this.spawnAcc > 1) { this.spawnAcc -= 1; if (this.parts.length < 900) this.spawn(); }
    var b1 = pw.b2 * 1.7, b2 = pw.b2, r1m = pw.D1 / 2, r2m = R.D / 2, rec = clamp((0.6 - R.x) / 0.6, 0, 1);
    for (var i = this.parts.length - 1; i >= 0; i--) {
      var p = this.parts[i]; p.life += h;
      if (p.z === 'eye') { var rmE = p.r / k, cr = q / (2 * Math.PI * Math.max(rmE, 0.004) * b1); p.r += cr * k * h * 0.6; if (p.r >= L.r1) { p.z = 'imp'; p.ch = Math.floor((((p.th - this.rot) % (2 * Math.PI)) + 4 * Math.PI) % (2 * Math.PI) / (2 * Math.PI / L.z)); } continue; }
      if (p.z === 'imp') {
        var rm = p.r / k, fr = clamp((rm - r1m) / (r2m - r1m), 0, 1), bb = b1 + (b2 - b1) * fr, cm = q / (2 * Math.PI * rm * bb * REF.tau);
        p.r += cm * k * h; if (rec > 0 && fr < 0.25) p.f += (Math.random() - 0.5) * rec * 0.08;
        p.f = clamp(p.f + (Math.random() - 0.5) * 0.01, 0.08, 0.92);
        p.th = this.rot + p.ch * 2 * Math.PI / L.z + this.bladeOff(rm) + p.f * 2 * Math.PI / L.z;
        if (p.r >= L.r2) { p.z = 'vol'; p.rv = L.r2; p.ph = ((p.th - L.th) % (2 * Math.PI) + 4 * Math.PI) % (2 * Math.PI); p.trav = 0; }
        continue;
      }
      if (p.z === 'vol') {
        var ro = this.rOut(p.ph), rmid = (L.r2 + 0.35 * (ro - L.r2)) + p.f * 0.55 * (ro - L.r2);
        p.rv += (rmid - p.rv) * Math.min(1, 6 * h * w / 20);
        var cu = tri.cu2 * L.r2 / Math.max(p.rv, L.r2), dph = cu / (p.rv / k) * h;
        p.ph += dph; p.trav += dph;
        if (p.ph >= 2 * Math.PI) { p.z = 'noz'; p.y = 0; p.xr = p.rv; }
        continue;
      }
      if (p.z === 'noz') { var vdz = (R.press.vd || 3); p.y += vdz * k * h * 1.4 + 0.6; if (p.y > L.cy + 10) this.parts.splice(i, 1); }
    }
    // burbujas: nacen en el lado de succión del álabe cerca del borde de ataque
    var pr = R.press, sev = pr ? (pr.pv - pr.pts[2].p) : -1;
    if (sev > 0 && !silent) {
      var rate = clamp(sev / Math.max(0.3, R.npshi) * 200, 14, 260) * dt * this.speed;
      for (var j = 0; j < rate; j++) if (this.bub.length < 360) { var ch = Math.floor(Math.random() * L.z), rr0 = L.r1 * (1.02 + Math.random() * 0.16); this.bub.push({ ch: ch, r: rr0, s: 0, max: 2.6 + Math.random() * 3.4 * clamp(sev, 0.4, 3) / 1.2, age: 0 }); }
    }
    var pv = pr ? pr.pv : 0;
    for (var m = this.bub.length - 1; m >= 0; m--) {
      var b = this.bub[m], rm2 = b.r / k, fr2 = clamp((rm2 - r1m) / (r2m - r1m), 0, 1), cm2 = q / (2 * Math.PI * rm2 * (b1 + (b2 - b1) * fr2) * REF.tau);
      b.r += cm2 * k * h; b.age += dt;
      var pl = this.pAt('imp', fr2);
      if (pl < pv + 0.6 * sev) b.s = Math.min(b.max, b.s + dt * 14); else { b.s -= dt * 22; if (b.s <= 0) { var th = this.rot + b.ch * 2 * Math.PI / L.z + this.bladeOff(rm2) - 0.05; this.flash.push({ x: L.cx + b.r * Math.cos(th), y: L.cy - b.r * Math.sin(th), a: 1 }); this.bub.splice(m, 1); continue; } }
      if (b.r > L.r2) this.bub.splice(m, 1);
    }
    for (var f = this.flash.length - 1; f >= 0; f--) { this.flash[f].a -= dt * 4; if (this.flash[f].a <= 0) this.flash.splice(f, 1); }
  };
  PumpScene.prototype.draw = function () {
    var R = this.R, L = this.Lo, c = this.ctx; if (!R || !L) return;
    var W = this.W, H = this.H, col = this.col, cx = L.cx, cy = L.cy, i;
    c.clearRect(0, 0, W, H); c.fillStyle = col.paper; c.fillRect(0, 0, W, H);
    c.strokeStyle = col.grid; c.lineWidth = 1;
    for (var gx = 0; gx < W; gx += 24) { c.beginPath(); c.moveTo(gx + 0.5, 0); c.lineTo(gx + 0.5, H); c.stroke(); }
    for (var gy = 0; gy < H; gy += 24) { c.beginPath(); c.moveTo(0, gy + 0.5); c.lineTo(W, gy + 0.5); c.stroke(); }
    var font = cssVar('--font-body') || 'sans-serif', mono = cssVar('--font-mono') || 'monospace';
    if (!R.op) { c.fillStyle = col.red; c.font = '700 15px ' + font; c.textAlign = 'center'; c.fillText('Sin punto de operación: la bomba no mueve el líquido', W / 2, H / 2); return; }
    var X = function (r, th) { return cx + r * Math.cos(th); }, Y = function (r, th) { return cy - r * Math.sin(th); };
    // voluta: anillo coloreado por presión
    var NS = 72;
    for (i = 0; i < NS; i++) {
      var p0 = i / NS * 2 * Math.PI, p1 = (i + 1) / NS * 2 * Math.PI, a0 = L.th + p0, a1 = L.th + p1;
      c.beginPath(); c.moveTo(X(L.r2m * 1.02, a0), Y(L.r2m * 1.02, a0)); c.lineTo(X(this.rOut(p0), a0), Y(this.rOut(p0), a0)); c.lineTo(X(this.rOut(p1), a1), Y(this.rOut(p1), a1)); c.lineTo(X(L.r2m * 1.02, a1), Y(L.r2m * 1.02, a1)); c.closePath();
      c.fillStyle = this.pColor(this.pAt('vol', (i + 0.5) / NS)); c.globalAlpha = 0.32; c.fill(); c.globalAlpha = 1;
    }
    // boquilla de descarga (vertical, a la derecha)
    var xa = cx + L.r3, xb = cx + this.rOut(2 * Math.PI), ytop = 18;
    var gr = c.createLinearGradient(0, cy, 0, ytop); gr.addColorStop(0, this.pColor(this.pAt('noz', 0))); gr.addColorStop(1, this.pColor(this.pAt('noz', 1)));
    c.fillStyle = gr; c.globalAlpha = 0.32; c.fillRect(xa, ytop, xb - xa, cy - ytop); c.globalAlpha = 1;
    // carcasa
    c.strokeStyle = col.ink; c.lineWidth = 3; c.beginPath();
    for (i = 0; i <= NS; i++) { var ph = i / NS * 2 * Math.PI, rr = this.rOut(ph), aa = L.th + ph; if (i) c.lineTo(X(rr, aa), Y(rr, aa)); else c.moveTo(X(rr, aa), Y(rr, aa)); }
    c.lineTo(xb, ytop); c.moveTo(xa, ytop); c.lineTo(xa, cy - 2); c.stroke();
    // lengüeta
    c.beginPath(); c.moveTo(xa, cy - 2); c.quadraticCurveTo(xa - 4, cy + 6, X(L.r3, L.th - 0.12), Y(L.r3, L.th - 0.12)); c.stroke();
    c.fillStyle = col.ink; c.fillRect(xa - 6, ytop - 6, xb - xa + 12, 6);
    // disco del impulsor coloreado por presión radial
    var rg = c.createRadialGradient(cx, cy, L.r1, cx, cy, L.r2);
    for (i = 0; i <= 6; i++) rg.addColorStop(i / 6, this.pColor(this.pAt('imp', i / 6)));
    c.fillStyle = rg; c.globalAlpha = 0.42; c.beginPath(); c.arc(cx, cy, L.r2, 0, 6.2832); c.arc(cx, cy, L.r1, 0, 6.2832, true); c.fill(); c.globalAlpha = 1;
    // ojo
    c.fillStyle = this.pColor(this.pAt('eye')); c.globalAlpha = 0.35; c.beginPath(); c.arc(cx, cy, L.r1, 0, 6.2832); c.fill(); c.globalAlpha = 1;
    c.strokeStyle = col.muted; c.lineWidth = 1; c.setLineDash([3, 3]); c.beginPath(); c.arc(cx, cy, L.r1, 0, 6.2832); c.stroke(); c.setLineDash([]);
    c.strokeStyle = col.ink; c.lineWidth = 1.5; c.beginPath(); c.arc(cx, cy, L.r2, 0, 6.2832); c.stroke();
    // partículas
    for (i = 0; i < this.parts.length; i++) {
      var p = this.parts[i], x, y, pc;
      if (p.z === 'eye') { x = X(p.r, p.th); y = Y(p.r, p.th); pc = this.pColor(this.pAt('eye')); }
      else if (p.z === 'imp') { x = X(p.r, p.th); y = Y(p.r, p.th); pc = this.pColor(this.pAt('imp', clamp((p.r - L.r1) / (L.r2 - L.r1), 0, 1))); }
      else if (p.z === 'vol') { var a2 = L.th + p.ph; x = X(p.rv, a2); y = Y(p.rv, a2); pc = this.pColor(this.pAt('vol', p.ph / (2 * Math.PI))); }
      else { x = xa + (p.xr - L.r3) / (this.rOut(2 * Math.PI) - L.r3) * (xb - xa); x = clamp(x, xa + 2, xb - 2); y = cy - p.y; pc = this.pColor(this.pAt('noz', clamp(p.y / (cy - ytop), 0, 1))); }
      c.fillStyle = pc; c.beginPath(); c.arc(x, y, 2.1, 0, 6.2832); c.fill();
    }
    // álabes
    var z = L.z, nPts = 16;
    c.strokeStyle = col.ink; c.lineWidth = Math.max(2.4, L.r2 * 0.035); c.lineCap = 'round';
    for (var b = 0; b < z; b++) {
      c.beginPath();
      for (i = 0; i <= nPts; i++) { var rm = (R.pw.D1 / 2) + (R.D / 2 - R.pw.D1 / 2) * i / nPts, th = this.rot + b * 2 * Math.PI / z + this.bladeOff(rm), rp = rm * L.k; if (i) c.lineTo(X(rp, th), Y(rp, th)); else c.moveTo(X(rp, th), Y(rp, th)); }
      c.stroke();
    }
    c.fillStyle = col.ink; c.beginPath(); c.arc(cx, cy, L.rh, 0, 6.2832); c.fill();
    c.fillStyle = col.paper; c.beginPath(); c.arc(cx, cy, L.rh * 0.4, 0, 6.2832); c.fill();
    // recirculación a carga parcial
    var rec = clamp((0.7 - R.x) / 0.5, 0, 1);
    if (rec > 0) {
      c.strokeStyle = col.red; c.lineWidth = 1.6; c.globalAlpha = 0.35 + 0.5 * rec;
      for (i = 0; i < 4; i++) { var ang = i * Math.PI / 2 + this.t * 0.7, rx = X(L.r1 * 1.05, ang), ry = Y(L.r1 * 1.05, ang), rs = 6 + 8 * rec; c.beginPath(); c.arc(rx, ry, rs, this.t * 5 + i, this.t * 5 + i + 4.4); c.stroke(); }
      for (i = 0; i < 3; i++) { var ang2 = L.th + 0.6 + i * 0.9 - this.t * 0.4, rx2 = X(L.r2 * 1.04, ang2), ry2 = Y(L.r2 * 1.04, ang2); c.beginPath(); c.arc(rx2, ry2, 5 + 6 * rec, -this.t * 5 + i, -this.t * 5 + i + 4.2); c.stroke(); }
      c.globalAlpha = 1;
    }
    // burbujas y colapsos
    c.lineWidth = 1;
    for (i = 0; i < this.bub.length; i++) { var bu = this.bub[i]; if (bu.s <= 0.1) continue; var thb = this.rot + bu.ch * 2 * Math.PI / z + this.bladeOff(bu.r / L.k) - 0.06; c.fillStyle = 'rgba(255,255,255,0.95)'; c.strokeStyle = col.red; c.lineWidth = 1.4; c.beginPath(); c.arc(X(bu.r, thb), Y(bu.r, thb), bu.s * Math.max(1, L.r2 / 95), 0, 6.2832); c.fill(); c.stroke(); }
    for (i = 0; i < this.flash.length; i++) { var fl = this.flash[i]; c.strokeStyle = col.red; c.globalAlpha = fl.a; c.lineWidth = 1.4; c.beginPath(); for (var sgm = 0; sgm < 6; sgm++) { var aa2 = sgm * Math.PI / 3; c.moveTo(fl.x + Math.cos(aa2) * 2, fl.y + Math.sin(aa2) * 2); c.lineTo(fl.x + Math.cos(aa2) * (4 + 5 * (1 - fl.a)), fl.y + Math.sin(aa2) * (4 + 5 * (1 - fl.a))); } c.stroke(); c.globalAlpha = 1; }
    // el triángulo de salida va en su propia figura, a escala, al lado de esta
    // rótulos
    c.font = '600 13px ' + font; c.fillStyle = col.muted; c.textAlign = 'center';
    if (!L.mob) {
      c.fillText('ojo · entrada axial', cx, cy + L.r1 + 14);
      c.textAlign = 'left'; c.fillText('lengüeta', xa + 8, cy + 16);
      c.fillText('descarga', xb + 8, ytop + 18);
      var lv = L.th + Math.PI * 0.68, rl = this.rOut(Math.PI * 0.68) + 12;   /* arriba a la izquierda, dentro del lienzo */ c.textAlign = 'right'; c.fillText('voluta', X(rl, lv), Y(rl, lv));
    }
    c.textAlign = 'left'; c.font = '600 13px ' + mono; c.fillStyle = col.ink;
    c.fillText(num(R.N, 0) + ' r/min · cámara lenta ×1/' + SLOW, 12, 22);
    // escala de color
    if (!L.mob) {
      var lx = W - 196, ly = H - 36, lw = 150;
      for (i = 0; i < lw; i++) { c.fillStyle = palAt(i / lw); c.fillRect(lx + i, ly, 1, 9); }
      c.font = '600 13px ' + font; c.fillStyle = col.muted; c.textAlign = 'left'; c.fillText('presión: baja', lx, ly - 5); c.textAlign = 'right'; c.fillText('alta', lx + lw, ly - 5);
      c.fillStyle = col.red; c.fillRect(lx, ly + 13, 9, 9); c.fillStyle = col.muted; c.textAlign = 'left'; c.fillText('bajo la presión de vapor', lx + 14, ly + 21);
    }
  };
  function figLienzo(titulo) { return {
    titulo: titulo, tipo: 'canvas', ancha: true, proporcion: [1, 1],
    // la escena lleva su propia velocidad (PumpScene.speed): el armazón no multiplica el tiempo
    pausa: true, velocidades: [{ valor: 0.25, texto: '¼×' }, { valor: 1, texto: '1×' }, { valor: 3, texto: '3×' }],
    repetirTexto: 'Reiniciar', repetir: function () { if (this.sc) this.sc.reset(); },
    alt: 'El impulsor y la voluta de frente, en cámara lenta: el líquido entra por el ojo, los álabes lo llevan a la periferia y la voluta lo junta hacia la descarga. El color de cada partícula es su presión estática; donde baja de la presión de vapor nacen burbujas en el borde de ataque de los álabes, que colapsan unos milímetros adelante. A caudal bajo, remolinos de recirculación.',
    montar: function (cv, X) {
      var sc = this.sc = new PumpScene(cv);
      sc.resize = function () { };          // el armazón mide el lienzo
      sc.ctx = X.ctx; sc.W = X.ancho; sc.H = X.alto;
    },
    redimensionar: function (w, h) { var sc = this.sc; if (!sc) return; sc.W = w; sc.H = h; if (sc.R) sc.layout(); },
    poner: function (r, modo, X) { var sc = this.sc; sc.W = X.ancho; sc.H = X.alto; sc.configure(r); X.limpiar(); sc.draw(); },
    cuadro: function (dt, r, X) {
      var sc = this.sc; if (!sc || !sc.R) return;
      if (!reducido() && !X.pausada()) { sc.speed = X.velocidad(); sc.step(dt); }
      X.limpiar(); sc.draw();
    },
    desmontar: function () { this.sc = null; }
  }; }

  /* ================= La cabeza que pide la línea (escena 1) ================= */
  function dibCabeza(r) {
    var s = r.s, sys = r.sys, op = r.op, Qd = sys.Qd, h = '';
    var Q = op ? op.Q : 0, segs = [['estática', sys.Hst, C.zona], ['succión', s.hfs * Math.pow(Q / Qd, 2), C.aguaM], ['descarga', s.hfd * Math.pow(Q / Qd, 2), C.aguaO], ['válvula', s.hv * Math.pow(Q / Qd, 2), '#794D21']];
    var tot = segs.reduce(function (a, q) { return a + q[1]; }, 0), H0 = M.setHead(r.pf, sys, r.arr, 1e-7, false);
    var top = Math.max(tot, sys.Hst, op ? op.H : H0, 1) * 1.12, bot = Math.min(0, sys.Hst) * 1.12;
    var Y0 = 54, Y1 = 330, Y = function (v) { return Y1 - (v - bot) / (top - bot) * (Y1 - Y0); }, x0 = 22, x1 = 64;
    h += TX(10, 24, 'cabeza, ' + lH(), 'f-t');
    h += LN(x0 - 8, Y(0), 196, Y(0), { class: 'f-eje' });
    var acc = 0, etiq = [];
    segs.forEach(function (q, i) {
      if (i > 0 && q[1] < 1e-6) return;
      var a = acc, b2 = acc + q[1]; acc = b2;
      h += E('rect', { x: x0, y: r1(Math.min(Y(a), Y(b2))), width: x1 - x0, height: r1(Math.max(1, Math.abs(Y(b2) - Y(a)))), fill: i === 0 && q[1] < 0 ? C.fuera : q[2], stroke: C.tinta, 'stroke-width': 0.8 });
      etiq.push({ y: (Y(a) + Y(b2)) / 2, t: q[0], v: q[1] });
    });
    // las etiquetas a la derecha de la barra, de arriba hacia abajo, debajo del rótulo de la bomba y sin encimarse
    etiq.sort(function (a, b) { return a.y - b.y; });
    var techo = Y(Math.max(acc, sys.Hst)) + 20;
    for (var i = 0; i < etiq.length; i++) etiq[i].y = Math.max(etiq[i].y, i ? etiq[i - 1].y + 36 : techo);
    etiq.forEach(function (q) { h += TX(x1 + 12, q.y - 2, q.t, 'f-ts') + TX(x1 + 12, q.y + 15, conSigno(q.v, Hu(q.v)), 'f-v'); });
    if (op) {
      h += LN(x0 - 10, Y(op.H), x1 + 4, Y(op.H), { stroke: C.tinta, 'stroke-width': 2 }) + E('path', { d: 'M' + (x0 - 10) + ' ' + r1(Y(op.H) - 6) + 'l8 6l-8 6z', fill: C.amarillo, stroke: C.tinta, 'stroke-width': 1.2 });
      h += TX(10, Y(op.H) - 12, 'la bomba da ' + Hu(op.H), 'f-v f-halo');
      h += TX(10, 362, 'a ' + Qu(op.Q) + ', lo que', 'f-ts') + TX(10, 380, 'pide la línea', 'f-ts');
    } else {
      h += LN(x0 - 10, Y(H0), x1 + 4, Y(H0), { stroke: C.alerta, 'stroke-width': 2 }) + TX(10, Y(H0) - 10, 'la bomba da ' + Hu(H0), 'f-v f-alerta f-halo');
      h += TX(10, 362, 'a caudal cero: no', 'f-ts f-alerta') + TX(10, 380, 'vence la estática', 'f-ts f-alerta');
    }
    return h;
  }
  var CABEZA = {
    titulo: 'La cabeza', tipo: 'svg', vista: [200, 400], peso: 1, altoCel: 400,
    alt: 'Una barra con la cabeza que pide la línea en el punto de operación, partida en la cabeza estática y las pérdidas de la succión, de la descarga y de la válvula; arriba, la marca de la cabeza que da la bomba, que es la misma.',
    montar: function (g) { this.g = el('g', {}, g); },
    poner: function (r) { this.g.innerHTML = dibCabeza(r); }
  };

  /* ================= Los triángulos de velocidad (escena 2) ================= */
  function flecha(x0, y0, x1, y1, col, w, guion) {
    var a = Math.atan2(y1 - y0, x1 - x0), L = 9, h = LN(x0, y0, x1 - Math.cos(a) * 4, y1 - Math.sin(a) * 4, { stroke: col, 'stroke-width': w || 2.2, 'stroke-dasharray': guion || null });
    if (!guion) h += E('path', { d: 'M' + r1(x1) + ' ' + r1(y1) + 'L' + r1(x1 - L * Math.cos(a - 0.42)) + ' ' + r1(y1 - L * Math.sin(a - 0.42)) + 'L' + r1(x1 - L * Math.cos(a + 0.42)) + ' ' + r1(y1 - L * Math.sin(a + 0.42)) + 'Z', fill: col });
    return h;
  }
  function dibTri(r) {
    if (!r.op) return TX(200, 200, 'Sin punto de operación: no hay flujo.', 'f-v f-alerta', 'middle');
    var t = r.tri, h = '';
    // la entrada: u₁ a lo largo, c₁ radial (sin giro a la entrada), w₁ = c₁ − u₁; a escala
    var bx = 112, by = 176, k1 = Math.min(176 / Math.max(t.u1, 1e-6), 104 / Math.max(t.c1, 1e-6));
    var xu = bx + t.u1 * k1, yc = by - t.c1 * k1;
    h += TX(14, 26, 'A la entrada, en el ojo (m/s)', 'f-t');
    h += flecha(bx, by, xu, by, C.sec, 2.2) + TX((bx + xu) / 2, by + 21, 'u₁ = ' + num(t.u1, 2), 'f-v', 'middle');
    h += flecha(bx, by, bx, yc, S4, 2.6) + TX(bx - 9, yc + 10, 'c₁ = ' + num(t.c1, 2), 'f-v', 'end');
    h += flecha(xu, by, bx, yc, S1, 2.2) + TX((bx + xu) / 2 + 6, (by + yc) / 2 - 12, 'w₁ = ' + num(t.w1, 2), 'f-v f-azul f-halo');
    var a1 = t.beta1B * Math.PI / 180, lb = 96;
    h += LN(xu, by, xu - lb * Math.cos(a1), by - lb * Math.sin(a1), { stroke: C.guia, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' });
    var malInc = Math.abs(t.inc) > 3;
    h += TX(388, 58, 'β₁ = ' + num(t.beta1, 1) + '°', 'f-ts', 'end');
    h += TX(388, 78, 'álabe a ' + num(t.beta1B, 1) + '° (de trazos)', 'f-ts', 'end');
    h += TX(388, 98, 'incidencia ' + conSigno(t.inc, num(t.inc, 1)) + '°' + (malInc ? (t.inc > 0 ? ', carga parcial' : ', sobrecarga') : ''), malInc ? 'f-ts f-alerta' : 'f-ts', 'end');
    // la salida: u₂ hacia la izquierda, c₂ con el deslizamiento, la ideal de trazos y w₂; c₂ₘ dibujada tres veces
    var cx = 382, cy = 326, k2 = 300 / Math.max(t.u2, 1e-6), fm = Math.min(3, 96 / Math.max(t.cm2 * k2, 1e-6)), cmv = t.cm2 * k2 * fm;
    var xc = cx - t.cu2 * k2, xi = cx - t.cu2inf * k2, xw = cx - t.u2 * k2;
    h += TX(14, 220, 'A la salida, en la punta del álabe (m/s)', 'f-t');
    h += flecha(cx, cy, xw, cy, C.sec, 2.2) + TX((cx + xw) / 2, cy + 21, 'u₂ = ' + num(t.u2, 2), 'f-v', 'middle');
    h += flecha(cx, cy, xi, cy - cmv, C.guia, 1.4, '5 4');
    h += flecha(cx, cy, xc, cy - cmv, S4, 2.8) + TX(cx - (cx - xc) * 0.5 - 4, cy - cmv * 0.5 + 20, 'c₂ = ' + num(t.c2, 2), 'f-v f-halo', 'end');
    h += flecha(xw, cy, xc, cy - cmv, S1, 2.2) + TX(xw + (xc - xw) * 0.45 - 8, cy - cmv * 0.45 - 4, 'w₂ = ' + num(t.w2, 2), 'f-v f-azul f-halo', 'end');
    h += TX(14, 372, 'c₂ᵤ = ' + num(t.cu2, 2) + '; sin deslizamiento, ' + num(t.cu2inf, 2), 'f-ts');
    h += TX(14, 392, 'γ = ' + num(t.slip, 3) + ', de Wiesner; cₘ₂ dibujada ' + (fm > 2.95 ? 'tres veces' : num(fm, 1) + ' veces'), 'f-ts');
    return h;
  }
  var TRI = {
    titulo: 'Los triángulos de velocidad', tipo: 'svg', vista: [400, 400],
    alt: 'Los triángulos de velocidad a la entrada y a la salida del impulsor, a escala: la velocidad del álabe u, la relativa w y la absoluta c. A la entrada, el ángulo del flujo frente al del álabe; a la salida, la velocidad absoluta con el deslizamiento y, de trazos, la que tendría sin él.',
    montar: function (g) { this.g = el('g', {}, g); },
    poner: function (r) { this.g.innerHTML = dibTri(r); }
  };

  /* ================= La carta (escena 3): cabeza y eficiencia, NPSH y potencia ================= */
  var ISLAS = true;
  function familia(r) {
    var Ds = []; for (var i = 0; i < 5; i++) Ds.push(r.Dmin + (r.Dmax - r.Dmin) * i / 4);
    return Ds.map(function (Dd) { var pw = M.pumpW(r.N, Dd, r.cas); return { D: Dd, pf: M.pumpF(pw, r.P, M.hiCorr(pw, r.P.nu * 1e6)) }; });
  }
  // la escala de las dos figuras de la carta: la misma de caudal, como en el catálogo
  function escalaCarta(r) {
    var fam = familia(r), big = fam[fam.length - 1].pf, n = nsetDe(r), sr = serDe(r), sys = r.sys;
    var Qmax = Math.max(big.qEnd * 1.12 * n, r.op ? r.op.Q * 1.12 : 0, sys.Qd * 1.25);
    var Hmax = Math.max(big.H(0) * sr * 1.12, sys.H(Qmax * 0.6), 5);
    Hmax = Math.min(Hmax, Math.max(big.H(0) * (sr === 2 ? 2.3 : 1.25), sys.Hst * 1.3 + 5));
    return { fam: fam, big: big, Qmax: Qmax, Hmax: Hmax, n: n, sr: sr };
  }
  function dibCartaH(r, e, fig) {
    var s = r.s, pf = r.pf, sys = r.sys, n = e.n, sr = e.sr;
    var X0 = 56, X1 = 340, Y0 = 44, Y1 = 300;
    var a = ejes({ x0: X0, x1: X1, y0: Y0, y1: Y1, xmax: e.Qmax, ymin: 0, ymax: e.Hmax, xs: xsQ(), ys: ysH(), clip: 'cl-carta' });
    var X = a.X, Y = a.Y, h = '';
    // la cabeza estática de la línea, como franja: no depende del caudal
    if (sys.Hst > 0) { var yb = Y(Math.min(sys.Hst, e.Hmax)); h += E('rect', { x: X0, y: r1(yb), width: X1 - X0, height: r1(Y1 - yb), fill: C.zona }); }
    h += a.svg;
    if (sys.Hst > 0 && Y1 - yb > 24) h += TX(X0 + 8, Y1 - 8, 'cabeza estática, ' + Hu(sys.Hst), 'f-ts f-halo');
    var Hs = function (f, Q) { return sr * f.H(Q / n); };
    if (ISLAS) {
      var dens = []; for (var j = 0; j <= 8; j++) { var Dd = r.Dmin + (r.Dmax - r.Dmin) * j / 8, pw2 = M.pumpW(r.N, Dd, r.cas); dens.push(M.pumpF(pw2, r.P, M.hiCorr(pw2, r.P.nu * 1e6))); }
      var emax = Math.max.apply(null, dens.map(function (q) { return q.eB; })) * 100;
      var lv = [30, 40, 50, 55, 60, 64, 67, 70, 72, 74, 76, 78].filter(function (L) { return L < emax - 0.4; }).slice(-4);
      lv.forEach(function (L, il) {
        var ok = dens.filter(function (q) { return q.eB * 100 > L + 0.2; }); if (ok.length < 1) return;
        var lado = function (q, izq) { if (!izq && q.eta(q.qEnd) * 100 > L) return q.qEnd; return M.bisect(function (Q) { return q.eta(Q) * 100 - L; }, izq ? 1e-6 : q.qB, izq ? q.qB : q.qEnd, 40); };
        var pl = [], i2;
        for (i2 = ok.length - 1; i2 >= 0; i2--) { var ql = lado(ok[i2], true); pl.push([X(ql * n), Y(ok[i2].H(ql) * sr)]); }
        var bot = ok[0], qa = lado(bot, true), qb = lado(bot, false); for (i2 = 1; i2 < 10; i2++) { var qq = qa + (qb - qa) * i2 / 10; pl.push([X(qq * n), Y(bot.H(qq) * sr)]); }
        for (i2 = 0; i2 < ok.length; i2++) { var qr = lado(ok[i2], false); pl.push([X(qr * n), Y(ok[i2].H(qr) * sr)]); }
        var top = ok[ok.length - 1], ta = lado(top, false), tb = lado(top, true); for (i2 = 1; i2 < 10; i2++) { var q3 = ta + (tb - ta) * i2 / 10; pl.push([X(q3 * n), Y(top.H(q3) * sr)]); }
        h += E('path', { d: poly(pl) + 'Z', 'clip-path': 'url(#cl-carta)', fill: S2, 'fill-opacity': (0.04 + 0.025 * il).toFixed(3), stroke: S2, 'stroke-width': 1, 'stroke-dasharray': '3 3' });
        var pe = pl[ok.length - 1];   // la esquina de abajo a la izquierda de cada isla, donde no se enciman
        h += TX(pe[0] - 5, pe[1] + 15, L + NB + '%', 'f-ts f-halo', 'end', { style: 'fill:' + S2 });
      });
    }
    e.fam.forEach(function (f, i) {
      var pts = samp(function (Q) { return Hs(f.pf, Q); }, 0, f.pf.qEnd * n, 50).map(function (p) { return [X(p[0]), Y(p[1])]; });
      h += PA(poly(pts), { stroke: S5, 'stroke-width': 1.2 }, 'cl-carta');
      var u = pts[pts.length - 1];
      if (u[1] > Y0 && u[1] < Y1) h += E('circle', { cx: r1(u[0]), cy: r1(u[1]), r: 2.5, fill: S5 }) + TX(u[0] + 5, u[1] + 5, num(f.D * 1000, 0) + (i === e.fam.length - 1 ? NB + 'mm' : ''), 'f-ts');
    });
    h += PA(poly(samp(function (Q) { return Hs(pf, Q); }, 0.7 * pf.qB * n, 1.1 * pf.qB * n, 20).map(function (p) { return [X(p[0]), Y(p[1])]; })), { stroke: C.amarillo, 'stroke-width': 11, 'stroke-linecap': 'round', opacity: 0.65 }, 'cl-carta');
    h += PA(poly(samp(function (Q) { return Hs(pf, Q); }, 0, pf.qEnd * n, 70).map(function (p) { return [X(p[0]), Y(p[1])]; })), { stroke: S4, 'stroke-width': 2.8 }, 'cl-carta');
    var bq = pf.qB * n, bh = Hs(pf, bq);
    h += rombo(X(bq), Y(bh)) + TX(X(bq) + 9, Y(bh) - 9, 'BEP', 'f-ts f-halo');
    h += PA(poly(samp(function (Q) { return sys.H(Q); }, 0, e.Qmax, 60).map(function (p) { return [X(p[0]), Y(p[1])]; })), { stroke: S1, 'stroke-width': 2.4 }, 'cl-carta');
    var ysx = Y(sys.H(e.Qmax));
    h += TX(X1 - 4, ysx < Y0 + 20 ? Y0 + 34 : ysx - 8, 'línea', 'f-ts f-azul f-halo', 'end');
    if (sys.H(sys.Qd) < e.Hmax) h += cuadro(X(sys.Qd), Y(sys.H(sys.Qd)));
    if (r.op) {
      var op = r.op, xo = X(op.Q), yo = Y(op.H);
      h += PA(poly(samp(function (Q) { return op.H * Math.pow(Q / op.Q, 2); }, 0, e.Qmax, 40).map(function (p) { return [X(p[0]), Y(p[1])]; })), { stroke: S4, 'stroke-width': 1.1, 'stroke-dasharray': '2 4', opacity: 0.7 }, 'cl-carta');
      h += punto(xo, yo, 7.5);
    }
    h += TX(X0 - 4, 26, 'cabeza, ' + lH() + (r.hi.on ? ' (corregida por viscosidad)' : ''), 'f-t');
    h += TX(392, Y1 + 38, 'caudal, ' + lQ(), 'f-t', 'end');
    fig.ch = { X0: X0, X1: X1, Y0: Y0, Y1: Y1, Qmax: e.Qmax, Y: Y, r: r, n: n, sr: sr };
    return h;
  }
  function leerCarta(fig, x) {
    var c = fig.ch; if (!c || x < c.X0 || x > c.X1) return fig.pista;
    var Q = (x - c.X0) / (c.X1 - c.X0) * c.Qmax, r = c.r, q1 = Q / c.n, H = c.sr * r.pf.H(q1);
    var h = LN(x, c.Y0, x, c.Y1, { stroke: S4, 'stroke-width': 0.9, opacity: 0.5 });
    if (q1 <= r.pf.qEnd * 1.0001) h += E('circle', { cx: r1(x), cy: r1(c.Y(H)), r: 4, fill: S4 });
    h += TX(14, 362, 'A ' + Qu(Q) + ': bomba ' + Hu(H) + ', línea ' + Hu(r.sys.H(Q)), 'f-v');
    h += TX(14, 382, 'η ' + pct(r.pf.eta(q1), 1) + ' · NPSH3 ' + Hu(r.pf.npsh3(q1)) + ' · ' + Pu(c.n * r.pf.P(q1) / 1000) + ' al freno', 'f-ts');
    return h;
  }
  function dibCartaNP(r, e) {
    var s = r.s, pf = r.pf, sys = r.sys, n = e.n, X0 = 56, X1 = 340, h = '';
    // el NPSH
    var npMax = Math.min(Math.max(pf.npsh3(pf.qEnd) * 1.4, sys.npsha(0) * 1.12, 2), 40);
    var an = ejes({ x0: X0, x1: X1, y0: 42, y1: 160, xmax: e.Qmax, ymin: 0, ymax: npMax, xs: xsQ(), ys: ysH(), ny: 3, clip: 'cl-np', sinX: true });
    h += an.svg;
    h += PA(poly(samp(function (Q) { return sys.npsha(Q); }, 0, e.Qmax, 40).map(function (p) { return [an.X(p[0]), an.Y(p[1])]; })), { stroke: S4, 'stroke-width': 2.2 }, 'cl-np');
    h += PA(poly(samp(function (Q) { return pf.npsh3(Q / n); }, 0, pf.qEnd * n, 40).map(function (p) { return [an.X(p[0]), an.Y(p[1])]; })), { stroke: S1, 'stroke-width': 2.4 }, 'cl-np');
    var yA = an.Y(Math.min(npMax, sys.npsha(e.Qmax * 0.92)));
    h += TX(X1 - 4, Math.max(56, yA - 7), 'NPSHₐ', 'f-ts f-halo', 'end');
    var y3 = an.Y(Math.min(npMax, pf.npsh3(pf.qEnd)));
    h += TX(an.X(pf.qEnd * n) + 6, Math.min(156, y3 + 4), 'NPSH3', 'f-ts f-azul f-halo');
    h += TX(X0 - 4, 26, 'NPSH, ' + lH(), 'f-t');
    // la potencia al freno
    var pmx = Math.max(e.big.P(e.big.qEnd) / 1000 * n, r.motorSitio * n, r.op ? r.Pshaft : 0) * 1.18;
    var ap = ejes({ x0: X0, x1: X1, y0: 218, y1: 330, xmax: e.Qmax, ymin: 0, ymax: pmx, xs: xsQ(), ys: ysP(), ny: 3, clip: 'cl-pot' });
    h += ap.svg;
    e.fam.forEach(function (f) { h += PA(poly(samp(function (Q) { return n * f.pf.P(Q / n) / 1000; }, 0, f.pf.qEnd * n, 30).map(function (p) { return [ap.X(p[0]), ap.Y(p[1])]; })), { stroke: S5, 'stroke-width': 1 }, 'cl-pot'); });
    h += PA(poly(samp(function (Q) { return n * pf.P(Q / n) / 1000; }, 0, pf.qEnd * n, 40).map(function (p) { return [ap.X(p[0]), ap.Y(p[1])]; })), { stroke: S4, 'stroke-width': 2.4 }, 'cl-pot');
    if (r.motor) {
      var ym = ap.Y(r.motorSitio * n);
      h += LN(X0, ym, X1, ym, { stroke: S3, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' });
      h += TX(X0 + 6, ym - 6, 'motor instalado de ' + kW(r.motor) + (n > 1 ? ' por bomba' : '') + ': da ' + kW2(r.motorSitio) + ' aquí', 'f-ts f-halo', null, { style: 'fill:' + S3 });
    }
    h += TX(X0 - 4, 202, 'potencia al freno, ' + lP(), 'f-t');
    h += TX(392, 368, 'caudal, ' + lQ(), 'f-t', 'end');
    if (r.op) {
      var xo = an.X(r.op.Q);
      h += LN(xo, 42, xo, 330, { stroke: C.guia, 'stroke-width': 1, 'stroke-dasharray': '3 3' });
      h += E('circle', { cx: r1(xo), cy: r1(an.Y(Math.min(npMax, r.npsha))), r: 4.5, fill: S4 }) + E('circle', { cx: r1(xo), cy: r1(an.Y(r.npsh3)), r: 4.5, fill: S1 });
      h += punto(xo, ap.Y(r.Pshaft), 5.5);
    }
    return h;
  }
  // la carta cambia con suavidad cuando se mueve el impulsor o la velocidad, como en el explorador anterior
  var CT = { vis: null, tw: false, H: null, NP: null };
  function pintarCarta(rr) {
    var e = escalaCarta(rr);
    if (CT.H && CT.H.g) CT.H.g.innerHTML = dibCartaH(rr, e, CT.H);
    if (CT.NP && CT.NP.g) CT.NP.g.innerHTML = dibCartaNP(rr, e);
  }
  function rVis(r) { return M.calcular(Object.assign({}, r.s, { D: CT.vis.D, vfd: CT.vis.vfd })); }
  var CARTA_H = {
    titulo: 'La carta', tipo: 'svg', vista: [400, 400], ancha: true,
    alt: 'La carta de la bomba, como la de un catálogo: una curva de cabeza contra caudal por cada diámetro de impulsor, las islas de eficiencia, el punto de máxima eficiencia del impulsor escogido con la franja entre el 70 y el 110 % de su caudal, la curva de la línea y el punto de operación, con la parábola de afinidad punteada. Pase el cursor para leerla en cualquier caudal.',
    montar: function (g, X) {
      var fig = this; CT.H = this;
      this.g = el('g', {}, g); this.gCur = el('g', {}, g);
      this.pista = '';
      this.leer = function (x) { return leerCarta(fig, x); };
      cursor(this, X.svg);
      mandos(X, '<button type="button" class="bc-uno" data-isl aria-pressed="' + ISLAS + '">Islas</button>', function (b) {
        ISLAS = !ISLAS; b.setAttribute('aria-pressed', String(ISLAS)); pintarCarta(X.R());
      });
    },
    poner: function (r, modo) {
      var tD = r.D * 1000, tv = r.s.vfd, igual = CT.vis && CT.vis.cas === r.s.casing && CT.vis.N0 === r.s.N0;
      if (modo === 'cambio' && igual && !reducido() && (Math.abs(CT.vis.D - tD) > 0.15 || Math.abs(CT.vis.vfd - tv) > 0.08)) { CT.tw = true; pintarCarta(rVis(r)); }
      else { CT.vis = { D: tD, vfd: tv, cas: r.s.casing, N0: r.s.N0 }; CT.tw = false; pintarCarta(r); }
      // sin el cursor encima, la lectura es la del punto de operación
      this.pista = r.op ? TX(14, 362, 'El punto: ' + Qu(r.op.Q) + ' a ' + Hu(r.op.H) + ', η ' + pct(r.eta, 1), 'f-v') + TX(14, 382, 'Pase el cursor o el dedo por la carta para leerla.', 'f-ts')
        : TX(14, 362, 'Sin punto de operación.', 'f-v f-alerta') + TX(14, 382, 'Pase el cursor o el dedo por la carta para leerla.', 'f-ts');
      this.gCur.innerHTML = this.pista;
    },
    cuadro: function (dt, r) {
      if (!CT.tw) return;
      var kf = 1 - Math.exp(-dt / 0.08), fin = true, tD = r.D * 1000, tv = r.s.vfd;
      var dD = tD - CT.vis.D, dv = tv - CT.vis.vfd;
      if (Math.abs(dD) > 0.15) { CT.vis.D += dD * kf; fin = false; } else CT.vis.D = tD;
      if (Math.abs(dv) > 0.08) { CT.vis.vfd += dv * kf; fin = false; } else CT.vis.vfd = tv;
      if (fin) { CT.tw = false; pintarCarta(r); } else pintarCarta(rVis(r));
    }
  };
  var CARTA_NP = {
    titulo: 'NPSH y potencia', tipo: 'svg', vista: [400, 400],
    alt: 'Debajo de la carta, sobre el mismo eje de caudal: el NPSH disponible de la instalación contra el NPSH3 de la bomba, y la potencia al freno de cada impulsor con lo que da el motor instalado a la altitud del sitio.',
    montar: function (g) { CT.NP = this; this.g = el('g', {}, g); },
    poner: function (r) { if (!CT.tw && !CT.H) pintarCarta(r); }
  };

  /* ================= La regulación (escena 4) ================= */
  var COL_REG = { thr: S3, vfd: S2, trim: S4 };
  function dibTres(r) {
    var reg = r.regul, g = reg.at, s = r.s, sys = r.sys, Qd = sys.Qd, n = nsetDe(r), sr = serDe(r);
    var mk = function (N, Dd) { var pw = M.pumpW(N, Dd, r.cas); return M.pumpF(pw, r.P, M.hiCorr(pw, r.P.nu * 1e6)); };
    var base = mk(s.N0, r.D), Qmax = Math.max(base.qEnd * n * 1.1, Qd * 1.4);
    var sH = function (f, Q) { return sr * f.H(Q / n); };
    var Hmax = Math.max(sH(base, 0) * 1.15, sys.H(Qd) * 1.3);
    var X0 = 56, X1 = 384, Y0 = 44, Y1 = 290;
    var a = ejes({ x0: X0, x1: X1, y0: Y0, y1: Y1, xmax: Qmax, ymin: 0, ymax: Hmax, xs: xsQ(), ys: ysH(), clip: 'cl-tres' });
    var X = a.X, Y = a.Y, h = a.svg, linea = function (fn, q0, q1, at) { return PA(poly(samp(fn, q0, q1, 50).map(function (p) { return [X(p[0]), Y(p[1])]; })), at, 'cl-tres'); };
    h += linea(function (Q) { return sys.H(Q); }, 0, Qmax, { stroke: S1, 'stroke-width': 2.4 });
    h += linea(function (Q) { return sH(base, Q); }, 0, base.qEnd * n, { stroke: S4, 'stroke-width': 2.4 });
    if (g.thr) { var Kx = (sH(base, Qd) - sys.H(Qd)) / (Qd * Qd); h += linea(function (Q) { return sys.H(Q) + Kx * Q * Q; }, 0, Qmax, { stroke: COL_REG.thr, 'stroke-width': 1.8, 'stroke-dasharray': '7 4' }); }
    if (g.vfd) { var fv = mk(s.N0 * g.vfd.n, r.D); h += linea(function (Q) { return sH(fv, Q); }, 0, fv.qEnd * n, { stroke: COL_REG.vfd, 'stroke-width': 2.2, 'stroke-dasharray': '7 4' }); }
    if (g.trim) { var ft = mk(s.N0, g.trim.D); h += linea(function (Q) { return sH(ft, Q); }, 0, ft.qEnd * n, { stroke: COL_REG.trim, 'stroke-width': 2, 'stroke-dasharray': '2 3' }); }
    h += LN(X(Qd), Y0, X(Qd), Y1, { stroke: C.guia, 'stroke-width': 1, 'stroke-dasharray': '3 3' });
    h += TX(X(Qd) + 6, Y0 + 16, 'caudal de diseño', 'f-ts f-halo');
    if (g.thr) h += E('circle', { cx: r1(X(Qd)), cy: r1(Y(sH(base, Qd))), r: 5, fill: COL_REG.thr });
    h += punto(X(Qd), Y(sys.H(Qd)), 6.5);
    h += TX(X0 - 4, 26, 'cabeza, ' + lH(), 'f-t');
    h += TX(X1, Y1 + 38, 'caudal, ' + lQ(), 'f-t', 'end');
    h += leyenda(X0 - 4, 362, [[S4, 2.4, null, 'bomba'], [S1, 2.4, null, 'línea'], [COL_REG.thr, 1.8, '7 4', 'válvula']], 116);
    h += leyenda(X0 - 4, 386, [[COL_REG.vfd, 2.2, '7 4', g.vfd ? 'variador, ' + pct(g.vfd.n) : 'variador'], [COL_REG.trim, 2, '2 3', g.trim ? 'recorte, ' + num(g.trim.D * 1000, 0) + NB + 'mm' : 'recorte']], 160);
    return h;
  }
  var TRES = {
    titulo: 'Las tres maneras', tipo: 'svg', vista: [400, 400], ancha: true,
    alt: 'Las tres maneras de entregar el caudal de diseño: la válvula empina la curva de la línea hasta que cruza la de la bomba en ese caudal; el variador y el recorte bajan la curva de la bomba hasta que cruza la de la línea original.',
    montar: function (g) { this.g = el('g', {}, g); },
    poner: function (r) { this.g.innerHTML = dibTres(r); }
  };
  function dibPotReg(r, fig) {
    var pts = r.regul.pts, Qd = r.sys.Qd, pmx = 0;
    pts.forEach(function (p) { ['thr', 'vfd', 'trim'].forEach(function (k) { if (p[k]) pmx = Math.max(pmx, p[k].P); }); });
    var X0 = 60, X1 = 384, Y0 = 44, Y1 = 290, Qm = pts[pts.length - 1].Q * 1.02;
    var a = ejes({ x0: X0, x1: X1, y0: Y0, y1: Y1, xmax: Qm, ymin: 0, ymax: (pmx * 1.15) || 1, xs: xsQ(), ys: ysP(), clip: 'cl-preg' });
    var h = a.svg, tramo = function (k, at) { var q = pts.filter(function (p) { return p[k]; }).map(function (p) { return [a.X(p.Q), a.Y(p[k].P)]; }); return q.length > 1 ? PA(poly(q), at, 'cl-preg') : ''; };
    h += tramo('thr', { stroke: COL_REG.thr, 'stroke-width': 2.6 }) + tramo('trim', { stroke: COL_REG.trim, 'stroke-width': 2.4, 'stroke-dasharray': '2 3' }) + tramo('vfd', { stroke: COL_REG.vfd, 'stroke-width': 2.6 });
    h += LN(a.X(Qd), Y0, a.X(Qd), Y1, { stroke: C.guia, 'stroke-width': 1, 'stroke-dasharray': '3 3' });
    h += TX(X0 - 4, 26, 'potencia al freno, ' + lP(), 'f-t');
    h += TX(X1, Y1 + 38, 'caudal de diseño, ' + lQ(), 'f-t', 'end');
    fig.pr = { a: a, pts: pts, X0: X0, X1: X1, Y0: Y0, Y1: Y1, Qm: Qm };
    return h;
  }
  function lecturaReg(p) {
    var f = function (x) { return x ? fp(x.P) : 'no alcanza'; };
    return leyenda(56, 362, [[COL_REG.thr, 2.6, null, 'válvula ' + f(p.thr)], [COL_REG.vfd, 2.6, null, 'variador ' + f(p.vfd)]], 172) +
      leyenda(56, 386, [[COL_REG.trim, 2.4, '2 3', 'recorte ' + f(p.trim)]], 172) + TX(392, 386, 'a ' + Qu(p.Q) + ', en ' + lP(), 'f-ts', 'end');
  }
  var POTREG = {
    titulo: 'La potencia según el caudal', tipo: 'svg', vista: [400, 400],
    alt: 'La potencia al freno que pide cada manera según el caudal de diseño: con la válvula la bomba paga casi lo mismo pida lo que pida; el variador y el recorte cuestan casi igual y bajan mucho más con el caudal. Pase el cursor para leer cada caudal.',
    montar: function (g, X) {
      var fig = this; this.g = el('g', {}, g); this.gCur = el('g', {}, g);
      this.leer = function (x) {
        var c = fig.pr; if (!c || x < c.X0 || x > c.X1) return fig.pista;
        var Q = (x - c.X0) / (c.X1 - c.X0) * c.Qm, best = c.pts[0];
        c.pts.forEach(function (q) { if (Math.abs(q.Q - Q) < Math.abs(best.Q - Q)) best = q; });
        return LN(c.a.X(best.Q), c.Y0, c.a.X(best.Q), c.Y1, { stroke: S4, 'stroke-width': 0.9, opacity: 0.5 }) + lecturaReg(best);
      };
      cursor(this, X.svg);
    },
    poner: function (r) { this.g.innerHTML = dibPotReg(r, this); this.pista = lecturaReg(r.regul.at); this.gCur.innerHTML = this.pista; }
  };

  /* ================= Serie y paralelo (escena 5) ================= */
  var COL_ARR = { una: S4, paralelo: S2, serie: S3 }, NOM_ARR = { una: 'una bomba', paralelo: 'dos en paralelo', serie: 'dos en serie' };
  function dibArreglos(r) {
    var pf = r.pf, sys = r.sys, Qmax = Math.max(pf.qEnd * 2.1, sys.Qd * 1.3), Hmax = Math.max(pf.H(0) * 2.15, sys.H(Qmax * 0.5));
    Hmax = Math.min(Hmax, Math.max(pf.H(0) * 2.3, sys.Hst + 5));
    var X0 = 56, X1 = 384, Y0 = 44, Y1 = 290;
    var a = ejes({ x0: X0, x1: X1, y0: Y0, y1: Y1, xmax: Qmax, ymin: 0, ymax: Hmax, xs: xsQ(), ys: ysH(), clip: 'cl-arr' });
    var X = a.X, Y = a.Y, h = a.svg, ln = function (fn, q0, q1, at) { return PA(poly(samp(fn, q0, q1, 60).map(function (p) { return [X(p[0]), Y(p[1])]; })), at, 'cl-arr'); };
    var qz = Math.min(pf.qZero, pf.qEnd * 1.6);
    h += ln(function (Q) { return sys.H(Q); }, 0, Qmax, { stroke: S1, 'stroke-width': 2.6 });
    h += ln(function (Q) { return pf.H(Q); }, 0, pf.qEnd, { stroke: COL_ARR.una, 'stroke-width': 2.4 }) + ln(function (Q) { return pf.H(Q); }, pf.qEnd, qz, { stroke: COL_ARR.una, 'stroke-width': 1.3, 'stroke-dasharray': '4 4' });
    h += ln(function (Q) { return pf.H(Q / 2); }, 0, pf.qEnd * 2, { stroke: COL_ARR.paralelo, 'stroke-width': 2.4 }) + ln(function (Q) { return pf.H(Q / 2); }, pf.qEnd * 2, qz * 2, { stroke: COL_ARR.paralelo, 'stroke-width': 1.3, 'stroke-dasharray': '4 4' });
    h += ln(function (Q) { return 2 * pf.H(Q); }, 0, pf.qEnd, { stroke: COL_ARR.serie, 'stroke-width': 2.4 }) + ln(function (Q) { return 2 * pf.H(Q); }, pf.qEnd, qz, { stroke: COL_ARR.serie, 'stroke-width': 1.3, 'stroke-dasharray': '4 4' });
    r.arrs.forEach(function (q) {
      if (!q.op || q.op.H > Hmax) return;
      var x = X(q.op.Q), y = Y(q.op.H), sel = q.a === r.arr;
      h += sel ? punto(x, y, 7.5) : E('circle', { cx: r1(x), cy: r1(y), r: 5.5, fill: COL_ARR[q.a], stroke: C.blanco, 'stroke-width': 2 });
      var dy = { una: 24, paralelo: 24, serie: -12 }[q.a], izq = q.a === 'una';
      h += TX(izq ? x - 10 : x + 10, y + dy, { una: 'una', paralelo: 'paralelo', serie: 'serie' }[q.a], 'f-v f-halo', izq ? 'end' : 'start', { style: 'fill:' + COL_ARR[q.a] });
    });
    h += TX(X0 - 4, 26, 'cabeza, ' + lH(), 'f-t');
    h += TX(X1, Y1 + 38, 'caudal, ' + lQ(), 'f-t', 'end');
    h += leyenda(X0 - 4, 362, [[COL_ARR.una, 2.4, null, 'una bomba'], [COL_ARR.paralelo, 2.4, null, 'dos en paralelo']], 160);
    h += leyenda(X0 - 4, 386, [[COL_ARR.serie, 2.4, null, 'dos en serie'], [S1, 2.6, null, 'línea']], 160);
    return h;
  }
  var ARREGLOS = {
    titulo: 'Las curvas combinadas', tipo: 'svg', vista: [400, 400], ancha: true,
    alt: 'La curva de una bomba, la de dos iguales en paralelo (caudales sumados a la misma cabeza) y la de dos en serie (cabezas sumadas al mismo caudal), con la curva de la línea y el punto de operación de cada arreglo. De trazos, más allá del final de cada curva.',
    montar: function (g) { this.g = el('g', {}, g); },
    poner: function (r) { this.g.innerHTML = dibArreglos(r); }
  };
  function tablaArreglos(r) {
    var pf = r.pf, sys = r.sys, cols = r.arrs.map(function (q) {
      if (!q.op) return { a: q.a, no: true };
      var q1 = q.op.q1, n = q.a === 'una' ? 1 : 2, x = q1 / pf.qB;
      var n3 = pf.npsh3(q1), na = sys.npsha(q.op.Q);
      return { a: q.a, Q: q.op.Q, H: q.op.H, q1: q1, h1: q.op.h1, x: x, e: pf.eta(q1), P: n * pf.P(q1) / 1000, m: na - n3, malN: na < M.margenNPSH(n3), mal: x < 0.7 || x > 1.1 || q1 > pf.qEnd };
    });
    var fila = function (t, f) { return '<tr><th scope="row">' + t + '</th>' + cols.map(function (c) { return '<td' + (c.a === r.arr ? ' class="sel"' : '') + '>' + (c.no ? 'sin cruce' : f(c)) + '</td>'; }).join('') + '</tr>'; };
    return '<table class="bc-tabla"><thead><tr><th scope="col"></th>' + cols.map(function (c) { return '<th scope="col"' + (c.a === r.arr ? ' class="sel"' : '') + '>' + { una: 'Una', paralelo: 'Paralelo', serie: 'Serie' }[c.a] + '</th>'; }).join('') + '</tr></thead><tbody>' +
      fila('Caudal, ' + lQ(), function (c) { return fq(c.Q); }) +
      fila('Cabeza, ' + lH(), function (c) { return fh(c.H); }) +
      fila('Por bomba, ' + lQ(), function (c) { return fq(c.q1) + '<small>a ' + Hu(c.h1) + '</small>'; }) +
      fila('Del BEP', function (c) { return '<span' + (c.mal ? ' class="mal"' : '') + '>' + pct(c.x) + '</span>'; }) +
      fila('Eficiencia', function (c) { return pct(c.e, 1); }) +
      fila('Potencia, ' + lP(), function (c) { return fp(c.P); }) +
      fila('Margen de NPSH', function (c) { return '<span' + (c.malN ? ' class="mal"' : '') + '>' + fh(c.m) + '</span>'; }) +
      '</tbody></table><p class="bc-nota">En rojo, lo que sale de la ventana entre el 70 y el 110 % del BEP o no cumple la regla del margen de NPSH del libro. La columna resaltada es el arreglo que usted escogió.</p>';
  }
  var COMPARACION = {
    titulo: 'La comparación', tipo: 'html',
    alt: 'Tabla con el caudal, la cabeza, el caudal por bomba, la posición frente al punto de máxima eficiencia, la eficiencia, la potencia y el margen de NPSH de una bomba, de dos en paralelo y de dos en serie en la misma línea.',
    montar: function (d) { this.d = document.createElement('div'); this.d.className = 'bc-html'; d.appendChild(this.d); },
    poner: function (r) { this.d.innerHTML = tablaArreglos(r); }
  };

  /* ================= El NPSH disponible (escena 6) ================= */
  function terminosNpsh(r) {
    var rg = r.rg, Qo = r.op ? r.op.Q : r.sys.Qd;
    return [['Presión atmosférica', r.Patm * 1000 / rg], ['Presión del tanque', r.s.P1 * 1000 / rg], ['Nivel del tanque', r.s.zs], ['Pérdidas de succión', -r.sys.kS * Qo * Qo], ['Presión de vapor', -r.P.Pv * 1000 / rg]];
  }
  function dibCascada(r) {
    var terms = terminosNpsh(r), cum = 0, ext = [0], h = '';
    terms.forEach(function (t) { cum += t[1]; ext.push(cum); });
    var req = r.op ? r.npshReq : 0;
    var vmax = Math.max(Math.max.apply(null, ext), req) * 1.08, vmin = Math.min(0, Math.min.apply(null, ext));
    var BX0 = 168, BX1 = 362, row = 40, y0 = 46;
    var BX = function (v) { return BX0 + (v - vmin) / (vmax - vmin) * (BX1 - BX0); };
    h += TX(BX0, 26, 'metros de líquido', 'f-t');
    cum = 0;
    terms.forEach(function (t, i) {
      var a = cum, b = cum + t[1], y = y0 + i * row; cum = b;
      h += TX(BX0 - 10, y + 21, t[0], 'f-ts', 'end');
      h += E('rect', { x: r1(Math.min(BX(a), BX(b))), y: y + 6, width: r1(Math.max(1.5, Math.abs(BX(b) - BX(a)))), height: 22, fill: t[1] >= 0 ? C.aguaM : C.fuera, stroke: C.tinta, 'stroke-width': 0.8 });
      if (i < terms.length - 1) h += LN(BX(b), y + 28, BX(b), y + row + 6, { stroke: C.guia, 'stroke-width': 1, 'stroke-dasharray': '2 2' });
      h += TX(Math.max(BX(a), BX(b)) + 6, y + 22, conSigno(t[1], fh(t[1])), 'f-v');
    });
    var yN = y0 + terms.length * row + 6;
    h += TX(BX0 - 10, yN + 21, 'NPSH disponible', 'f-v', 'end');
    h += E('rect', { x: r1(BX(Math.min(0, cum))), y: yN + 6, width: r1(Math.abs(BX(cum) - BX(0))), height: 22, fill: C.tinta });
    h += TX(BX(Math.max(cum, 0)) + 6, yN + 22, Hu(cum), 'f-v');
    if (r.op) {
      var yR = yN + row;
      h += TX(BX0 - 10, yR + 21, 'NPSH3 de la bomba', 'f-ts f-azul', 'end');
      h += E('rect', { x: r1(BX(0)), y: yR + 6, width: r1(BX(r.npsh3) - BX(0)), height: 22, fill: S1 });
      var xq = BX(req), mal = cum < req, xv = BX(r.npsh3) + 6;
      if (xv > xq - 56 && xv < xq + 6) xv = xq + 7;
      h += TX(xv, yR + 22, Hu(r.npsh3), 'f-v f-azul');
      h += LN(xq, yN, xq, yR + 34, { stroke: mal ? C.alerta : S3, 'stroke-width': 1.6, 'stroke-dasharray': '5 3' });
      h += TX(xq, yR + 50, 'con el margen del libro, ' + Hu(req), mal ? 'f-ts f-alerta' : 'f-ts', xq > 300 ? 'end' : 'middle', mal ? null : { style: 'fill:' + S3 });
    }
    h += LN(BX(0), y0, BX(0), yN + row + 30, { stroke: C.tinta, 'stroke-width': 1 });
    h += TX(14, 386, 'La presión de vapor se resta: es la que haría hervir el líquido.', 'f-ts');
    return h;
  }
  var CASCADA = {
    titulo: 'Los términos', tipo: 'svg', vista: [400, 400], ancha: true,
    alt: 'Barras que suman los términos del NPSH disponible: la presión atmosférica del sitio, la presión del tanque, el nivel del tanque sobre el eje, menos las pérdidas de la succión y la presión de vapor; abajo, el NPSH disponible contra el NPSH3 de la bomba y la línea de lo que pide la regla del margen del libro.',
    montar: function (g) { this.g = el('g', {}, g); },
    poner: function (r) { this.g.innerHTML = dibCascada(r); }
  };
  // la temperatura más alta con la que el NPSH disponible cumple la regla del margen, y la de ebullición en el tanque
  function barridoT(r) {
    var fl = r.fl, s = r.s; if (!fl.T || !r.op) return null;
    var Qo = r.op.Q, out = [], tmax = null;
    for (var T = fl.T[0]; T <= fl.T[1] + 1e-9; T += 1) {
      var pp = fl.props(T, s), na = (r.Patm + s.P1 - pp.Pv) * 1000 / (pp.rho * G) + s.zs - r.sys.kS * Qo * Qo;
      out.push([T, na]); if (na >= r.npshReq) tmax = T;
    }
    var teb = null, p0 = r.Patm + s.P1;
    if (fl.props(fl.T[1], s).Pv > p0 && fl.props(fl.T[0], s).Pv < p0) teb = M.bisect(function (T) { return fl.props(T, s).Pv - p0; }, fl.T[0], fl.T[1], 50);
    return { pts: out, tmax: tmax, teb: teb };
  }
  function dibContraT(r) {
    var b = barridoT(r);
    if (!b) return TX(200, 190, r.op ? 'El líquido «otro» no tiene curva de temperatura:' : 'Sin punto de operación.', 'f-v', 'middle') + (r.op ? TX(200, 214, 'sus propiedades son las que usted da.', 'f-v', 'middle') : '');
    var fl = r.fl, X0 = 56, X1 = 384, Y0 = 44, Y1 = 290;
    var lo = Math.min(Math.min.apply(null, b.pts.map(function (p) { return p[1]; })), 0) - 0.5, hi = Math.max(b.pts[0][1], r.npshReq) * 1.1;
    var a = ejes({ x0: X0, x1: X1, y0: Y0, y1: Y1, xmax: fl.T[1], ymin: lo, ymax: hi, ys: ysH(), clip: 'cl-temp' });
    var h = a.svg, X = a.X, Y = a.Y, req = r.npshReq;
    h += PA(poly(b.pts.map(function (p) { return [X(p[0]), Y(p[1])]; })), { stroke: S4, 'stroke-width': 2.6 }, 'cl-temp');
    h += LN(X0, Y(req), X1, Y(req), { stroke: S3, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }) + TX(X1 - 4, Y(req) - 6, 'regla del margen', 'f-ts f-halo', 'end', { style: 'fill:' + S3 });
    h += LN(X0, Y(r.npsh3), X1, Y(r.npsh3), { stroke: S1, 'stroke-width': 1.5 }) + TX(X1 - 4, Y(r.npsh3) + 17, 'NPSH3', 'f-ts f-azul f-halo', 'end');
    if (b.tmax != null && b.tmax < fl.T[1]) h += LN(X(b.tmax), Y0, X(b.tmax), Y1, { stroke: C.alerta, 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }) + TX(X(b.tmax) - 6, Y0 + 16, 'T máx ≈ ' + un(b.tmax, 0, '°C'), 'f-v f-alerta f-halo', 'end');
    h += punto(X(r.T), Y(r.npsha), 6.5) + TX(X(r.T) + (X(r.T) > 260 ? -10 : 10), Y(r.npsha) - 12, 'a ' + un(r.T, 0, '°C'), 'f-v f-halo', X(r.T) > 260 ? 'end' : 'start');
    h += TX(X0 - 4, 26, 'NPSH disponible, ' + lH(), 'f-t');
    h += TX(X1, Y1 + 38, 'temperatura de bombeo, °C', 'f-t', 'end');
    var nota = b.tmax == null ? 'Con esta succión ninguna temperatura cumple el margen.' : (b.tmax >= fl.T[1] ? 'En todo el rango de datos se cumple la regla del margen.' : 'Más caliente, la presión de vapor se come el margen.');
    h += TX(14, 368, nota, 'f-ts');
    if (b.teb) h += TX(14, 388, 'Con ' + kPa(r.Patm + r.s.P1) + ' sobre el líquido, hierve a ' + un(b.teb, 1, '°C') + '.', 'f-ts');
    return h;
  }
  var CONTRAT = {
    titulo: 'La temperatura', tipo: 'svg', vista: [400, 400],
    alt: 'El NPSH disponible contra la temperatura de bombeo, con el NPSH3 de la bomba y lo que pide la regla del margen del libro: hasta unos 60 °C cambia poco y cerca de la ebullición se desploma. La línea roja marca la temperatura máxima con el margen.',
    montar: function (g) { this.g = el('g', {}, g); },
    poner: function (r) { this.g.innerHTML = dibContraT(r); }
  };

  /* ================= La cavitación (escena 7) ================= */
  function cruceCav(r) {
    // el caudal donde el NPSH disponible iguala al NPSH3: más allá, la bomba cavita
    var n = nsetDe(r), f = function (Q) { return r.sys.npsha(Q) - r.pf.npsh3(Q / n); }, top = 1.3 * r.pf.qEnd * n;
    if (f(1e-7) <= 0) return { Q: 0 };
    if (f(top) > 0) return { Q: top, mas: true };
    return { Q: M.bisect(f, 1e-7, top, 60) };
  }
  function dibNpshQ(r, fig) {
    var pf = r.pf, sys = r.sys, n = nsetDe(r), s = r.s;
    var Qmax = Math.max(pf.qEnd * n * 1.1, sys.Qd * 1.2), top = Math.max(sys.npsha(0), pf.npsh3(pf.qEnd) * 1.3) * 1.1, bot = Math.min(0, sys.npsha(Qmax)) - 0.5;
    var X0 = 56, X1 = 384, Y0 = 44, Y1 = 290;
    var a = ejes({ x0: X0, x1: X1, y0: Y0, y1: Y1, xmax: Qmax, ymin: bot, ymax: top, xs: xsQ(), ys: ysH(), clip: 'cl-npq' });
    var X = a.X, Y = a.Y, h = '';
    var A = samp(function (Q) { return sys.npsha(Q); }, 0, Qmax, 60), N3 = samp(function (Q) { return pf.npsh3(Q / n); }, 0, Qmax, 60), malos = [];
    A.forEach(function (p, i) { if (p[1] < N3[i][1]) malos.push(i); });
    if (malos.length) {
      var a0 = malos[0], a1 = malos[malos.length - 1], pl = [], i;
      for (i = a0; i <= a1; i++) pl.push([X(N3[i][0]), Y(N3[i][1])]);
      for (i = a1; i >= a0; i--) pl.push([X(A[i][0]), Y(A[i][1])]);
      h += E('path', { d: poly(pl) + 'Z', 'clip-path': 'url(#cl-npq)', fill: C.fuera });
    }
    h += a.svg;
    if (malos.length) h += TX(X(A[Math.round((malos[0] + malos[malos.length - 1]) / 2)][0]), Y0 + 18, 'cavitación', 'f-v f-alerta f-halo', 'middle');
    // la franja donde el libro pone las primeras burbujas, entre 4 y 6 NPSH3; la línea de trazos, la del dibujo (1,3 NPSH3)
    h += E('path', { d: poly(N3.map(function (p) { return [X(p[0]), Y(4 * p[1])]; }).concat(N3.slice().reverse().map(function (p) { return [X(p[0]), Y(6 * p[1])]; }))) + 'Z', 'clip-path': 'url(#cl-npq)', fill: C.borde });
    h += PA(poly(N3.map(function (p) { return [X(p[0]), Y(p[1] * 1.3)]; })), { stroke: S1, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' }, 'cl-npq');
    h += PA(poly(N3.map(function (p) { return [X(p[0]), Y(M.margenNPSH(p[1]))]; })), { stroke: S3, 'stroke-width': 1.5, 'stroke-dasharray': '1.5 3' }, 'cl-npq');
    h += PA(poly(N3.map(function (p) { return [X(p[0]), Y(p[1])]; })), { stroke: S1, 'stroke-width': 2.6 }, 'cl-npq');
    h += PA(poly(A.map(function (p) { return [X(p[0]), Y(p[1])]; })), { stroke: S4, 'stroke-width': 2.6 }, 'cl-npq');
    if (r.op) {
      var xo = X(r.op.Q);
      h += LN(xo, Y0, xo, Y1, { stroke: C.guia, 'stroke-width': 1, 'stroke-dasharray': '3 3' });
      h += E('circle', { cx: r1(xo), cy: r1(Y(r.npsha)), r: 5, fill: S4 }) + E('circle', { cx: r1(xo), cy: r1(Y(r.npsh3)), r: 5, fill: S1 });
      var der = xo < X0 + (X1 - X0) * 0.6;
      h += TX(der ? xo + 9 : xo - 9, Math.max(Y0 + 34, Y(r.npsha) - 10), 'margen ' + Hu(r.margin), r.npsha < r.npshReq ? 'f-v f-alerta f-halo' : 'f-v f-halo', der ? 'start' : 'end');
    }
    h += TX(X0 - 4, 26, 'NPSH, ' + lH(), 'f-t');
    h += TX(X1, Y1 + 38, 'caudal, ' + lQ(), 'f-t', 'end');
    fig.nq = { X0: X0, X1: X1, Y0: Y0, Y1: Y1, Qmax: Qmax, r: r, n: n };
    return h;
  }
  function pistaNpshQ() {
    return leyenda(52, 362, [[S4, 2.6, null, 'NPSHₐ'], [S1, 2.6, null, 'NPSH3'], [S3, 1.5, '1.5 3', 'regla del margen']], 104) +
      leyenda(52, 386, [[C.borde, 9, null, 'entre 4 y 6 NPSH3'], [S1, 1.4, '5 4', 'dibujo, 1,3 NPSH3']], 160);
  }
  var NPSHQ = {
    etiqueta: 'Contra el caudal', tipo: 'svg', vista: [400, 400],
    alt: 'El NPSH disponible baja con el caudal y el NPSH3 de la bomba sube; donde el primero queda por debajo, la bomba cavita. También lo que pide la regla del margen del libro, la franja entre 4 y 6 veces el NPSH3 donde el libro pone las primeras burbujas y, de trazos, el inicio de las burbujas en el dibujo. Pase el cursor para leer cada caudal.',
    montar: function (g, X) {
      var fig = this; this.g = el('g', {}, g); this.gCur = el('g', {}, g);
      this.leer = function (x) {
        var c = fig.nq; if (!c || x < c.X0 || x > c.X1) return fig.pista;
        var Q = (x - c.X0) / (c.X1 - c.X0) * c.Qmax, A = c.r.sys.npsha(Q), N3 = c.r.pf.npsh3(Q / c.n);
        return LN(x, c.Y0, x, c.Y1, { stroke: S4, 'stroke-width': 0.9, opacity: 0.5 }) +
          TX(52, 362, 'A ' + Qu(Q) + ': NPSHₐ ' + Hu(A) + ', NPSH3 ' + Hu(N3), 'f-v') + TX(52, 386, 'margen ' + Hu(A - N3), A < N3 ? 'f-v f-alerta' : 'f-ts');
      };
      cursor(this, X.svg);
    },
    poner: function (r) { this.g.innerHTML = dibNpshQ(r, this); this.pista = pistaNpshQ(); this.gCur.innerHTML = this.pista; }
  };
  function dibPresion(r) {
    if (!r.op) return TX(200, 200, 'Sin punto de operación.', 'f-v f-alerta', 'middle');
    var pr = r.press, pts = pr.pts, X0 = 60, X1 = 376, Y0 = 44, Y1 = 290;
    var lo = Math.min(0, pr.pv - 1, Math.min.apply(null, pts.map(function (p) { return p.p; })) - 1), hi = Math.max.apply(null, pts.map(function (p) { return p.p; })) * 1.1;
    var a = ejes({ x0: X0, x1: X1, y0: Y0, y1: Y1, xmax: 4, ymin: lo, ymax: hi, ys: ysH(), nx: 4, sinX: true });
    var X = a.X, Y = a.Y, h = E('rect', { x: X0, y: r1(Y(pr.pv)), width: X1 - X0, height: r1(Math.max(0, Y1 - Y(pr.pv))), fill: C.fuera }) + a.svg;
    h += LN(X0, Y(pr.pv), X1, Y(pr.pv), { stroke: C.alerta, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' });
    h += TX(X1 - 4, Y(pr.pv) - 7, 'presión de vapor', 'f-ts f-alerta f-halo', 'end');
    var sm = [];
    for (var i = 0; i < pts.length - 1; i++) { var p = pts[i], q = pts[i + 1]; for (var k = 0; k < 12; k++) { var tt = k / 12, ee = 0.5 - 0.5 * Math.cos(Math.PI * tt); sm.push([X(p.x + (q.x - p.x) * tt), Y(p.p + (q.p - p.p) * ee)]); } }
    sm.push([X(4), Y(pts[pts.length - 1].p)]);
    h += PA(poly(sm), { stroke: S1, 'stroke-width': 2.6 });
    var nom = ['succión', 'ojo', 'borde de ataque', 'salida del impulsor', 'voluta', 'descarga'], fila = [0, 1, 0, 1, 0, 1], anc = ['start', 'middle', 'middle', 'middle', 'middle', 'end'];
    pts.forEach(function (p, j) {
      var bajo = p.p < pr.pv;
      h += E('circle', { cx: r1(X(p.x)), cy: r1(Y(p.p)), r: 5, fill: bajo ? C.alerta : C.blanco, stroke: bajo ? C.alerta : S1, 'stroke-width': 2 });
      h += TX(X(p.x) + (j === 0 ? -6 : j === 5 ? 6 : 0), Y1 + 20 + fila[j] * 18, nom[j], 'f-ts', anc[j]);
      h += TX(X(p.x) + (j === 0 ? 8 : j === 5 ? -8 : 0), Y(p.p) - 11, fh(p.p), 'f-v f-halo', j === 0 ? 'start' : j === 5 ? 'end' : 'middle');
    });
    var ytot = Y(pts[0].p + pr.vs * pr.vs / (2 * G));
    h += LN(X0 + 26, Y(pr.pv), X0 + 26, ytot, { stroke: S4, 'stroke-width': 1.6 }) + TX(X0 + 32, (Y(pr.pv) + ytot) / 2 + 5, 'NPSHₐ', 'f-v f-halo');
    var mn = pts[2].p - pr.pv;
    h += TX(X0 - 4, 26, 'presión absoluta, ' + lH() + ' de líquido', 'f-t');
    h += TX(14, 372, mn < 0 ? 'El mínimo queda ' + Hu(-mn) + ' bajo la presión de vapor:' : 'El mínimo, en el borde de ataque, queda ' + Hu(mn), mn < 0 ? 'f-v f-alerta' : 'f-ts');
    h += TX(14, 390, mn < 0 ? 'ahí nacen las burbujas, que colapsan adelante.' : 'sobre la presión de vapor: sin burbujas.', mn < 0 ? 'f-ts f-alerta' : 'f-ts');
    return h;
  }
  var PRESION = {
    etiqueta: 'Por dentro', tipo: 'svg', vista: [400, 400],
    alt: 'La presión absoluta a lo largo de la bomba, entre la brida de succión y la de descarga: el ojo, el borde de ataque del álabe, donde está el mínimo, la salida del impulsor y la voluta, contra la presión de vapor.',
    montar: function (g) { this.g = el('g', {}, g); },
    poner: function (r) { this.g.innerHTML = dibPresion(r); }
  };

  /* ================= Los líquidos viscosos (escena 8) ================= */
  function dibVisc(r) {
    var pf = r.pf, pw = r.pw, hi = r.hi, sys = r.sys, X0 = 56, X1 = 384, h = '';
    var qmax = Math.max(pw.qEnd || pw.qB * 1.3, pf.qEnd) * 1.1, n = nsetDe(r);
    var Hmax = Math.max(pw.H(0), sys.H(qmax * n * 0.6) / serDe(r)) * 1.15;
    var aH = ejes({ x0: X0, x1: X1, y0: 42, y1: 190, xmax: qmax, ymin: 0, ymax: Hmax, xs: xsQ(), ys: ysH(), ny: 4, clip: 'cl-vh', sinX: true });
    h += aH.svg;
    h += PA(poly(samp(function (Q) { return pw.H(Q); }, 0, pw.qB * 1.3, 50).map(function (p) { return [aH.X(p[0]), aH.Y(p[1])]; })), { stroke: S5, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, 'cl-vh');
    h += PA(poly(samp(function (Q) { return pf.H(Q); }, 0, pf.qEnd, 50).map(function (p) { return [aH.X(p[0]), aH.Y(p[1])]; })), { stroke: S4, 'stroke-width': 2.6 }, 'cl-vh');
    h += PA(poly(samp(function (Q) { return sys.H(Q * n) / serDe(r); }, 0, qmax, 50).map(function (p) { return [aH.X(p[0]), aH.Y(p[1])]; })), { stroke: S1, 'stroke-width': 2.2 }, 'cl-vh');
    h += rombo(aH.X(pw.qB), aH.Y(pw.hB), C.metalC) + rombo(aH.X(pf.qB), aH.Y(pf.hB));
    if (r.op) h += punto(aH.X(r.op.q1), aH.Y(r.op.h1), 6.5);
    h += TX(X0 - 4, 26, 'cabeza, ' + lH() + (n > 1 || serDe(r) > 1 ? ', por bomba' : ''), 'f-t');
    var emax = Math.max(pw.eB, 0.05) * 1.15;
    var aE = ejes({ x0: X0, x1: X1, y0: 232, y1: 326, xmax: qmax, ymin: 0, ymax: emax * 100, xs: xsQ(), ny: 3, clip: 'cl-ve' });
    h += aE.svg;
    h += PA(poly(samp(function (Q) { return 100 * pw.eta(Q); }, 0, pw.qB * 1.3, 50).map(function (p) { return [aE.X(p[0]), aE.Y(p[1])]; })), { stroke: S5, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, 'cl-ve');
    h += PA(poly(samp(function (Q) { return 100 * pf.eta(Q); }, 0, pf.qEnd, 50).map(function (p) { return [aE.X(p[0]), aE.Y(p[1])]; })), { stroke: S4, 'stroke-width': 2.6 }, 'cl-ve');
    if (r.op) h += punto(aE.X(r.op.q1), aE.Y(100 * r.eta), 5.5);
    h += TX(X0 - 4, 216, 'eficiencia, %', 'f-t');
    h += TX(X1, 362, 'caudal por bomba, ' + lQ(), 'f-t', 'end');
    h += leyenda(52, 388, [[S5, 2, '6 4', 'con agua'], [S4, 2.6, null, hi.on ? 'corregida' : 'con el líquido']], 130) + LN(312, 383, 336, 383, { stroke: S1, 'stroke-width': 2.2 }) + TX(342, 388, 'línea', 'f-ts');
    return h;
  }
  var VISC = {
    titulo: 'La curva con el líquido', tipo: 'svg', vista: [400, 400], ancha: true,
    alt: 'Arriba, la cabeza contra el caudal del impulsor con agua, de trazos, y con el líquido escogido, corregida con ANSI/HI 9.6.7, con sus dos puntos de máxima eficiencia y la curva de la línea; abajo, las dos eficiencias. Con un líquido viscoso la curva baja y la eficiencia cae mucho más.',
    montar: function (g) { this.g = el('g', {}, g); },
    poner: function (r) { this.g.innerHTML = dibVisc(r); }
  };
  function dibCorr(r) {
    var hi = r.hi, pw = r.pw, pf = r.pf, P = r.P, h = '';
    // el parámetro B en escala logarítmica, con lo que dice la norma en cada tramo
    var x0 = 24, x1 = 380, la = Math.log10(0.1), lb = Math.log10(100), XB = function (b) { return x0 + (Math.log10(entre(b, 0.1, 100)) - la) / (lb - la) * (x1 - x0); };
    h += TX(x0, 26, 'parámetro B, en escala logarítmica', 'f-t');
    h += E('rect', { x: x0, y: 48, width: r1(XB(1) - x0), height: 26, fill: C.zona });
    h += E('rect', { x: r1(XB(1)), y: 48, width: r1(XB(40) - XB(1)), height: 26, fill: C.agua });
    h += E('rect', { x: r1(XB(40)), y: 48, width: r1(x1 - XB(40)), height: 26, fill: C.fuera });
    h += TX((x0 + XB(1)) / 2, 66, 'no corrige', 'f-ts', 'middle') + TX((XB(1) + XB(40)) / 2, 66, 'corrige', 'f-ts', 'middle') + TX((XB(40) + x1) / 2, 66, 'fuera', 'f-ts f-alerta', 'middle');
    [0.1, 1, 10, 40, 100].forEach(function (b) { h += LN(XB(b), 74, XB(b), 80, { stroke: C.tinta, 'stroke-width': 1 }) + TX(XB(b), 96, num(b, b < 1 ? 1 : 0), 'f-ts', 'middle'); });
    var xb = XB(hi.B);
    h += E('path', { d: 'M' + r1(xb) + ' 46l-7 -12h14z', fill: C.tinta });
    h += TX(entre(xb, x0 + 40, x1 - 40), 120, 'B = ' + num(hi.B, 2), !hi.valid ? 'f-v f-alerta' : 'f-v', 'middle');
    // los tres factores, como barras entre 0 y 1
    h += TX(x0, 156, 'factores de corrección', 'f-t');
    var fx0 = 182, fx1 = 326, FX = function (v) { return fx0 + entre(v, 0, 1) * (fx1 - fx0); };
    [['caudal, C_Q', hi.CQ], ['cabeza en el BEP, C_H', hi.CHb], ['eficiencia, C_η', hi.Ce]].forEach(function (f, i) {
      var y = 174 + i * 32, et = f[0].replace('C_Q', 'C<tspan baseline-shift="sub" font-size="75%">Q</tspan>').replace('C_H', 'C<tspan baseline-shift="sub" font-size="75%">H</tspan>').replace('C_η', 'C<tspan baseline-shift="sub" font-size="75%">η</tspan>');
      h += TX(fx0 - 10, y + 16, et, 'f-ts', 'end');
      h += E('rect', { x: fx0, y: y + 3, width: fx1 - fx0, height: 18, fill: C.blanco, stroke: C.borde, 'stroke-width': 1 });
      h += E('rect', { x: fx0, y: y + 3, width: r1(FX(f[1]) - fx0), height: 18, fill: f[1] < 0.7 ? C.fuera : C.aguaM, stroke: C.tinta, 'stroke-width': 0.8 });
      h += TX(fx1 + 6, y + 17, num(f[1], 3), 'f-v');
    });
    // el punto de máxima eficiencia con agua y con el líquido
    h += TX(x0, 292, 'el punto de máxima eficiencia', 'f-t');
    h += TX(x0, 316, 'con agua: ' + Qu(pw.qB) + ' · ' + Hu(pw.hB) + ' · ' + pct(pw.eB, 1), 'f-ts');
    h += TX(x0, 338, (hi.on ? 'corregido: ' : 'con el líquido: ') + Qu(pf.qB) + ' · ' + Hu(pf.hB) + ' · ' + pct(pf.eB, 1), 'f-v');
    h += TX(x0, 372, 'ν = ' + un(P.nu * 1e6, P.nu < 1e-5 ? 2 : 1, 'cSt') + ' · ρ = ' + un(P.rho, 0, 'kg/m³') + ' · p<tspan baseline-shift="sub" font-size="75%">v</tspan> = ' + un(P.Pv, P.Pv < 1 ? 3 : 1, 'kPa'), 'f-ts');
    h += TX(x0, 392, 'a ' + num(pw.N, 0) + NB + 'r/min, con el impulsor de ' + num(r.D * 1000, 0) + NB + 'mm', 'f-ts');
    return h;
  }
  var CORR = {
    titulo: 'La corrección', tipo: 'svg', vista: [400, 400],
    alt: 'El parámetro B de ANSI/HI 9.6.7 sobre su escala: por debajo de 1 no se corrige y por encima de 40 la norma ya no aplica. Debajo, los factores de caudal, de cabeza y de eficiencia, y el punto de máxima eficiencia con agua y con el líquido.',
    montar: function (g) { this.g = el('g', {}, g); },
    poner: function (r) { this.g.innerHTML = dibCorr(r); }
  };

  /* ================= La selección (escena 9) ================= */
  var ICO_SEV = { ok: 'ok', w: 'alerta', c: 'x', i: 'info' };
  var CHEQUEO = {
    titulo: 'La lista de chequeo', tipo: 'html', ancha: true,
    alt: 'La lista de lo que se revisa antes de escoger una bomba, con el valor de la selección en pantalla y si cumple: el punto de operación, la ventana de eficiencia, el final de la curva, el margen de NPSH, el motor, el impulsor, la viscosidad y la velocidad.',
    montar: function (d) { this.d = document.createElement('div'); this.d.className = 'bc-html'; d.appendChild(this.d); },
    poner: function (r) {
      this.d.innerHTML = '<ul class="bc-lista">' + chequeo(r).map(function (q) {
        return '<li class="' + q.sev + '"><span class="ic">' + XL.ico(ICO_SEV[q.sev]) + '</span><span>' + q.txt + (q.nota ? '<small>' + q.nota + '</small>' : '') + '</span><span class="v">' + q.val + '</span></li>';
      }).join('') + '</ul>';
    }
  };
  // las franjas de la velocidad específica, en n_q, como la tabla 11.5 del libro (que en realidad se traslapan)
  var NQ_LO = 5, NQ_HI = 400;
  function posNq(v) { return 100 * (Math.log10(entre(v, NQ_LO, NQ_HI)) - Math.log10(NQ_LO)) / (Math.log10(NQ_HI) - Math.log10(NQ_LO)); }
  var MOTOR = {
    titulo: 'El motor y la velocidad específica', tipo: 'html',
    alt: 'La potencia al freno en el punto y la máxima de la curva, el motor mínimo que pide la regla, el motor instalado, lo que da a la altitud del sitio, su factor de servicio de reserva y su eficiencia; debajo, la velocidad específica de la bomba sobre una escala que va de los impulsores radiales angostos a los axiales.',
    montar: function (d) { this.d = document.createElement('div'); this.d.className = 'bc-html'; d.appendChild(this.d); },
    poner: function (r) {
      var s = r.s, op = r.op, nP = r.nP || 1;
      var filas = [
        ['Potencia al freno en el punto' + (nP > 1 ? ', por bomba' : ''), op ? Pu(r.Pshaft1) : 'sin dato'],
        ['La máxima de la curva publicada', Pu(r.PmaxCurve)],
        ['El mínimo que pide la regla', r.motorMin ? kW(r.motorMin) : 'no hay en la tabla'],
        ['Motor instalado', kW(r.motor) + ' (' + un(r.motor / 0.7457, 1, 'hp') + ')'],
        ['Lo que da a ' + un(s.alt, 0, 'm') + ', ' + pct(r.fAlt), '<span' + (r.motorOk ? '' : ' class="mal"') + '>' + kW2(r.motorSitio) + '</span>'],
        ['Con el factor de servicio, ' + num(s.FS, 2), kW2(r.reserva) + ', de reserva'],
        ['Eficiencia del motor (tabla 11.20)', pct(r.etaM, 1)]
      ];   // la potencia eléctrica y la energía van en los números de arriba de la escena
      var z = [[NQ_LO, 30, 'radial angosto'], [30, 100, 'radial'], [100, 160, 'semi&shy;axial'], [160, NQ_HI, 'axial']];
      this.d.innerHTML = '<p class="bc-t">El motor</p><dl class="bc-spec">' + filas.map(function (f) { return '<dt>' + f[0] + '</dt><dd>' + f[1] + '</dd>'; }).join('') + '</dl>' +
        '<p class="bc-t">La velocidad específica</p><div class="bc-ns">' + z.map(function (q) { return '<div style="flex:0 0 ' + (posNq(q[1]) - posNq(q[0])).toFixed(2) + '%">' + q[2] + '</div>'; }).join('') +
        '<span class="mk" style="left:' + posNq(r.nq).toFixed(2) + '%">n<sub>q</sub> = ' + num(r.nq, 1) + '</span></div>' +
        '<div class="bc-escala"><span>5</span><span style="left:' + posNq(30).toFixed(1) + '%">30</span><span style="left:' + posNq(100).toFixed(1) + '%">100</span><span style="left:' + posNq(160).toFixed(1) + '%">160</span><span style="left:100%">400</span></div>' +
        '<p class="bc-nota">En el BEP, con r/min, m³/s y m; en las unidades de Estados Unidos, N<sub>s</sub> = ' + num(r.NsUS, 0) + '. Un valor bajo es un impulsor radial y angosto: mucha cabeza y poco caudal por etapa.</p>';
    }
  };

  /* ================= Las escenas ================= */
  var L = function (ruta, txt) { return ['bombas.html#' + ruta, txt]; };
  // el paso «El motor» de la capa: el mínimo de la regla del libro y el motor instalado (escenas 3 y 9)
  function pasoMotor(r, conPunto) {
    var s = r.s, fa = r.fAlt, dm = function (v) { return kn(v, v < 1 ? 2 : 1); };
    var nm = (conPunto && r.op ? 'P_{eje} = ' + kn(r.Pshaft1, 3) + '\\ \\mathrm{kW}\\ \\text{en el punto},\\quad ' : '') + 'P_{eje,\\text{máx}} = ' + kn(r.PmaxCurve, 3) + '\\ \\mathrm{kW},\\quad f_{alt} = ' + kn(fa, 2) + '\\ \\text{a}\\ ' + kn(s.alt, 0) + '\\ \\mathrm{m} \\\\ ' +
      (r.motorMin ? '\\text{mínimo: } ' + kn(fa, 2) + '\\times ' + dm(r.motorMin) + ' = ' + kn(fa * r.motorMin, 2) + '\\ \\mathrm{kW} \\ge ' + kn(r.PmaxCurve, 3) + '\\ \\mathrm{kW}' : '\\text{ningún motor de la tabla alcanza}') + ' \\\\ ' +
      '\\text{instalado: } ' + kn(fa, 2) + '\\times ' + dm(r.motor) + ' = ' + kn(r.motorSitio, 2) + '\\ \\mathrm{kW}\\ ' + (r.motorOk ? '\\ge' : '<') + '\\ ' + kn(r.PmaxCurve, 3) + '\\ \\mathrm{kW}';
    return { titulo: 'El motor',
      texto: 'El motor tiene que cubrir la mayor potencia al freno que la bomba pueda pedir en su curva publicada, con la densidad real, y no solo la del punto de operación, porque el punto puede correrse. Arriba de 1000 m el aire enfría menos y el motor da solo una parte de su potencia de placa. Con esa regla sale el motor más pequeño de la serie IEC que sirve; el instalado, que es un dato del sistema, puede ser ese o uno mayor, y el explorador revisa que cumpla. El factor de servicio no entra en la cuenta: queda de reserva para las sobrecargas ocasionales.',
      ec: 'f_{alt}\\,P_{mot} \\ge P_{eje,\\text{máx}}',
      num: nm,
      res: !r.motorMin ? 'Ningún motor de la tabla alcanza: hace falta otra bomba u otra velocidad.' :
        r.motorOk ? (r.motor > r.motorMin ? 'El instalado, de ' + kW(r.motor) + ', cumple con holgura: la regla aceptaba desde el de ' + kW(r.motorMin) + '.' : 'El instalado es el mínimo que pide la regla.') + ' Su factor de servicio de ' + num(s.FS, 2) + ' queda de reserva: hasta ' + kW2(r.reserva) + ' en sobrecargas ocasionales.' :
        'El instalado, de ' + kW(r.motor) + ', se queda corto' + (r.motorPunto ? ' si el punto se corre' : ' ya en el punto') + ': hace falta por lo menos el de ' + kW(r.motorMin) + '.',
      fuente: 'La regla y la reducción por altitud son las del libro: la potencia de placa vale hasta 1000 m y 40 °C, y a 2600 m el libro toma el 95 % con aire de menos de 30 °C y el 89 % entre 30 y 40 °C, de la tabla de un fabricante que el explorador interpola para las demás altitudes. El caso del libro lleva un motor de 3,0 kW, que da 2,67 kW en Bogotá; la regla aceptaba desde el de 2,2 kW.',
      libro: L('sec-bombas-motor', 'Libro, sección 11.16.1, El motor') };
  }
  function kp(x, d) { return x < 0 ? '(' + kn(x, d) + ')' : kn(x, d); }   // un número negativo, entre paréntesis
  function sinOp(r) { return { alerta: true, html: 'Sin punto de operación: a caudal cero la bomba da <b>' + Hu(M.setHead(r.pf, r.sys, r.arr, 1e-7, false)) + '</b> y la línea pide ' + Hu(r.sys.Hst) + ' de cabeza estática.' }; }

  /* ---------- 1. La instalación ---------- */
  var INSTALACION = {
    id: 'instalacion', titulo: 'La instalación', corto: 'Instalación',
    pregunta: '¿Qué caudal pasa la bomba por su línea, y con qué cabeza?',
    controles: ['zs', 'zd', 'hv'], mas: ['P1', 'P2', 'hfs', 'hfd', 'lQd', 'alt'], datos: ['zs', 'zd', 'hv', 'hfd'],
    kpis: function (r) {
      var op = r.op;
      return [
        { etiqueta: 'Caudal', valor: op ? fq(op.Q) : '0', unidad: lQ(), nota: 'la línea se diseñó para ' + Qu(r.sys.Qd), alerta: !op },
        { etiqueta: 'Cabeza', valor: op ? fh(op.H) : 'sin dato', unidad: lH(), nota: op ? kPa(op.H * r.rg / 1000) + ' entre las bridas' : 'sin punto de operación' },
        { etiqueta: 'Potencia al freno', valor: op ? fp(r.Pshaft) : 'sin dato', unidad: lP(), nota: 'motor de ' + (r.nP > 1 ? '2 × ' : '') + kW(r.motor) + (r.motorOk ? '' : ', corto'), alerta: !r.motorOk }
      ];
    },
    veredicto: function (r) {
      if (!r.op) return sinOp(r);
      if (r.npsha < r.npsh3) return { alerta: true, html: 'La bomba cavita: le faltan ' + Hu(r.npsh3 - r.npsha) + ' de NPSH, su cabeza cae ' + pct(r.drop) + ' y pasa solo <b>' + Qu(r.op.Q) + '</b>.' };
      var dq = r.op.Q - r.sys.Qd;
      return { alerta: false, html: 'La bomba pasa <b>' + Qu(r.op.Q) + '</b> a ' + Hu(r.op.H) + ', donde su curva corta la de la línea: ' +
        (Math.abs(dq) < 0.02 * r.sys.Qd ? 'justo lo que pide el diseño.' : Qu(Math.abs(dq)) + (dq > 0 ? ' más' : ' menos') + ' de lo que pide el diseño.') };
    },
    prediccion: {
      base: { zs: 2 }, llevar: { zs: -3 },
      pregunta: function (rb) { return rb.op ? 'Con el tanque 2 m sobre el eje pasan ' + Qu(rb.op.Q) + '. Si el tanque queda 3 m por debajo del eje, ¿cuánto pasa?' : 'Con el tanque 2 m sobre el eje la bomba no mueve nada. Si el tanque queda 3 m por debajo del eje, ¿qué pasa?'; },
      opciones: ['Casi lo mismo', 'Entre 10 y 40 % menos', 'Mucho menos, o nada'],
      instruccion: 'Lleve el nivel del tanque de succión a −3 m y mire el caudal y la figura.',
      cumple: function (st) { return Math.abs(st.zs + 3) < 1e-6; },
      correcta: function (rn, rb) { if (!rb.op) return rn.op ? 0 : 2; var q = rn.op ? rn.op.Q / rb.op.Q : 0; return q >= 0.9 ? 0 : q >= 0.6 ? 1 : 2; },
      explica: function (rn, rb) {
        if (!rb.op || !rn.op) return 'Con el tanque bajo el eje la línea pide subir el líquido desde más abajo: la cabeza estática sube a ' + Hu(rn.sys.Hst) + ' y la bomba ' + (rn.op ? 'pasa ' + Qu(rn.op.Q) + '.' : 'no alcanza a moverlo.');
        return 'El nivel del tanque entra en la cabeza estática: con el tanque bajo el eje la línea pide ' + Hu(rn.sys.Hst) + ', y no ' + Hu(rb.sys.Hst) + ', así que el cruce de las dos curvas se corre a ' + Qu(rn.op.Q) + ', ' + pct(1 - rn.op.Q / rb.op.Q) + ' menos. La figura pasa a la succión con elevación: la bomba sube a su pedestal.';
      }
    },
    figuras: [figIso('', { peso: 3 }), CABEZA],
    calculo: function (r) {
      var s = r.s, sys = r.sys, op = r.op, rho = r.P.rho, Qd = sys.Qd, Hd = s.hfs + s.hfd + s.hv, pasos = [];
      pasos.push({ titulo: 'La cabeza que pide la línea',
        texto: 'La línea pide una parte fija, la cabeza estática: subir el líquido desde el nivel del tanque hasta el del destino y vencer la diferencia de presiones. La otra parte, la dinámica, son las pérdidas en los tubos, en los accesorios y en la válvula, que crecen con el cuadrado del caudal. El explorador las toma al caudal de diseño de la línea.',
        ec: 'H_{sis} = (z_2 - z_1) + \\frac{p_2 - p_1}{\\rho g} + H_{din,r}\\left(\\frac{Q}{Q_r}\\right)^2',
        num: 'H_{est} = (' + kp(s.zd, 1) + ' - ' + kp(s.zs, 1) + ') + \\frac{(' + kp(s.P2, 0) + ' - ' + kp(s.P1, 0) + ')\\times 1000}{' + kn(rho, 1) + '\\times 9{,}81} = ' + kn(sys.Hst, 2) + '\\ \\mathrm{m} \\\\ H_{din,r} = ' + kn(s.hfs, 2) + ' + ' + kn(s.hfd, 2) + ' + ' + kn(s.hv, 2) + ' = ' + kn(Hd, 2) + '\\ \\mathrm{m}\\ \\text{a}\\ ' + kn(Qd * 3600, 1) + '\\ \\mathrm{m^3/h}',
        fuente: 'La línea del caso: el tanque abierto 2,0 m sobre el eje, el destino abierto 12,0 m sobre el eje y 0,5 m de pérdidas en la succión y 5,0 en la descarga a 25 m³/h (tabla 11.1).',
        libro: L('eq-sistema', 'Libro, ecuación 11.11') });
      if (op) {
        var nb = r.arr === 'una' ? '' : (r.arr === 'paralelo' ? ' Con dos bombas en paralelo, cada una pasa la mitad del caudal a la misma cabeza.' : ' Con dos bombas en serie, cada una da la mitad de la cabeza al mismo caudal.');
        pasos.push({ titulo: 'El punto de operación',
          texto: 'La bomba solo puede trabajar sobre su curva, y la línea sobre la suya: en estado estacionario el punto de operación es el cruce. La curva de la bomba sale del modelo del caso, la ecuación de Euler con sus pérdidas.' + nb,
          ec: 'H_{bomba}(Q) = H_{sis}(Q)',
          num: 'Q = ' + kn(op.Q * 3600, 2) + '\\ \\mathrm{m^3/h} \\\\ H_{sis} = ' + kn(sys.Hst, 2) + ' + ' + kn(Hd, 2) + '\\left(\\frac{' + kn(op.Q * 3600, 2) + '}{' + kn(Qd * 3600, 1) + '}\\right)^2 = ' + kn(op.H, 2) + '\\ \\mathrm{m}',
          res: 'La bomba trabaja al ' + pct(r.x) + ' de su caudal de máxima eficiencia, con ' + pct(r.eta, 1) + ' de eficiencia' + (r.drop > 0.005 ? ', y la cavitación le quita el ' + pct(r.drop) + ' de la cabeza.' : '.'),
          libro: L('exm-punto', 'Libro, ejemplo 11.4') });
        var vs = r.press.vs, vd = r.press.vd, rg = r.rg, ps = r.press.pts[0].p * rg / 1000 - r.Patm, pd = r.press.pts[5].p * rg / 1000 - r.Patm;
        var Hb = (pd - ps) * 1000 / (rho * G) + (vd * vd - vs * vs) / (2 * G);
        pasos.push({ titulo: 'La cabeza entre las bridas',
          texto: 'Con dos manómetros se lee la cabeza que da la bomba. Hacen falta también las velocidades en las bridas, que no son iguales porque la de succión es más grande, y la altura de cada manómetro. Los del explorador están sobre las bridas, a la altura del eje.',
          ec: 'H = \\frac{p_d - p_s}{\\rho g} + (z_d - z_s) + \\frac{v_d^2 - v_s^2}{2g}',
          num: 'p_s = ' + kn(ps, 1) + '\\ \\mathrm{kPa},\\quad p_d = ' + kn(pd, 1) + '\\ \\mathrm{kPa} \\\\ v_s = \\frac{' + kn(op.q1 * 3600, 2) + '/3600}{\\pi\\,(' + kn(r.cas.nozS / 1000, 4) + ')^2/4} = ' + kn(vs, 2) + '\\ \\mathrm{m/s},\\quad v_d = ' + kn(vd, 2) + '\\ \\mathrm{m/s} \\\\ H = \\frac{(' + kn(pd, 1) + ' - ' + kn(ps, 1) + ')\\times 1000}{' + kn(rho, 1) + '\\times 9{,}81} + 0 + \\frac{' + kn(vd, 2) + '^2 - ' + kn(vs, 2) + '^2}{2\\times 9{,}81} = ' + kn(Hb, 2) + '\\ \\mathrm{m}',
          fuente: 'Las bridas de la ' + casNom(r.cas) + ' miden ' + num(r.cas.nozS, 1) + ' mm en la succión y ' + num(r.cas.nozD, 1) + ' en la descarga. En el ejemplo 11.1 el manómetro de la descarga está 0,30 m más arriba, y por eso marca 2,9 kPa menos.',
          libro: L('exm-manometros', 'Libro, ejemplo 11.1') });
        var h1 = r.pf.H(op.q1), Ph = r.rg * op.q1 * h1 / 1000;
        pasos.push({ titulo: 'Las tres potencias',
          texto: 'El líquido recibe la potencia hidráulica. El motor le entrega al eje más que eso, porque la bomba pierde una parte, y de la red se toma todavía más, porque el motor también pierde.' + (r.nP > 1 ? ' Las cuentas van por bomba; la potencia al freno de las dos es el doble.' : ''),
          ec: 'P_h = \\rho g Q H \\qquad P_{eje} = \\frac{P_h}{\\eta} \\qquad P_e = \\frac{P_{eje}}{\\eta_{mot}}',
          num: 'P_h = ' + kn(rho, 1) + '\\times 9{,}81 \\times \\frac{' + kn(op.q1 * 3600, 2) + '}{3600} \\times ' + kn(h1, 2) + ' = ' + kn(Ph, 3) + '\\ \\mathrm{kW} \\\\ P_{eje} = \\frac{' + kn(Ph, 3) + '}{' + kn(r.eta, 3) + '} = ' + kn(r.Pshaft1, 3) + '\\ \\mathrm{kW} \\\\ P_e = \\frac{' + kn(r.Pshaft, 3) + '}{' + kn(r.etaM, 3) + '} = ' + kn(r.Pelec, 3) + '\\ \\mathrm{kW}',
          fuente: 'La eficiencia del motor sale de la tabla 11.20 del libro, interpolada en la potencia de placa del motor instalado: ' + pct(r.etaM, 1) + ' para el de ' + kW(r.motor) + '. Con el de 3,0 kW del caso da 83 %, la del ejemplo 11.2.',
          libro: L('exm-potencia', 'Libro, ejemplo 11.2') });
      }
      return { intro: 'La bomba toma el líquido del tanque de succión y lo sube al destino. El cálculo busca el caudal en el que la bomba da justo la cabeza que pide la línea, y lo que eso cuesta en potencia.',
        pasos: pasos,
        libro: [L('sec-bombas-curva-sistema', 'Sección 11.6, La curva del sistema y el punto de operación'), L('exm-punto', 'Ejemplo 11.4, el punto de operación del caso'), L('exm-manometros', 'Ejemplo 11.1, la cabeza a partir de dos manómetros'), L('exm-potencia', 'Ejemplo 11.2, la potencia de la bomba del caso'), L('sec-bombas-dentro', 'Sección 11.3, La centrífuga por dentro')] };
    }
  };

  /* ---------- 2. El impulsor ---------- */
  var IMPULSOR = {
    id: 'impulsor', titulo: 'El impulsor', corto: 'Impulsor',
    pregunta: '¿De dónde sale la cabeza que el impulsor le da al líquido?',
    controles: ['N0', 'D', 'vfd'], mas: ['casing', 'lQd'], datos: ['N0', 'D', 'vfd'],
    kpis: function (r) {
      var t = r.tri, op = r.op, Hr = op ? r.pw.H(op.q1 / r.hi.CQ) : NaN;
      return [
        { etiqueta: 'Velocidad de la punta', valor: op ? num(t.u2, 2) : num(r.pw.u2, 2), unidad: 'm/s', nota: 'u₂ con ' + num(r.D * 1000, 0) + NB + 'mm y ' + num(r.N, 0) + NB + 'r/min' },
        { etiqueta: 'Cabeza de Euler', valor: op ? fh(t.Hth) : 'sin dato', unidad: lH(), nota: op ? 'sin deslizamiento, ' + Hu(t.u2 * t.cu2inf / G) : 'sin punto de operación' },
        { etiqueta: 'Cabeza de la bomba', valor: op ? fh(Hr) : 'sin dato', unidad: lH(), nota: op ? 'eficiencia hidráulica de ' + pct(t.etah, 1) : '' }
      ];
    },
    veredicto: function (r) {
      if (!r.op) return sinOp(r);
      var t = r.tri, Hr = r.pw.H(r.op.q1 / r.hi.CQ);
      if (r.npsha < r.npsh3) return { alerta: true, html: 'Las burbujas tapan parte de los canales: con <b>' + Hu(r.npsha) + '</b> de NPSH disponible la cabeza cae ' + pct(r.drop) + '.' };
      if (r.npsha < r.npshReq) return { alerta: true, html: 'El NPSH disponible, <b>' + Hu(r.npsha) + '</b>, no llega a lo que pide la regla del margen, ' + Hu(r.npshReq) + ': en el borde de ataque de los álabes nacen y revientan burbujas.' };
      if (r.x < 0.7) return { alerta: true, html: 'Al <b>' + pct(r.x) + '</b> del caudal del BEP el líquido recircula en la entrada y en la salida del impulsor.' };
      return { alerta: false, html: 'La punta del álabe corre a <b>' + un(t.u2, 1, 'm/s') + '</b>: Euler da ' + Hu(t.Hth) + ' y la bomba entrega ' + Hu(Hr) + '.' };
    },
    prediccion: {
      base: { N0: 1750 }, llevar: { N0: 3500 },
      pregunta: function (rb) { return rb.op ? 'A 1750 r/min la cabeza de Euler es ' + Hu(rb.tri.Hth) + '. Con un motor de dos polos, a 3500 r/min, ¿cuánto da Euler en el nuevo punto de operación?' : 'A 1750 r/min la bomba no vence la línea. A 3500 r/min, ¿cuánto da Euler?'; },
      opciones: ['Cerca del doble', 'Cerca del cuádruple', 'Lo mismo: el impulsor no cambió'],
      instruccion: 'Escoja 3500 r/min y mire la cabeza de Euler.',
      cumple: function (st) { return st.N0 === 3500; },
      correcta: function (rn, rb) { if (!rn.op || !rb.op) return 1; var q = rn.tri.Hth / rb.tri.Hth; return q > 3 ? 1 : q < 1.2 ? 2 : 0; },
      explica: function (rn, rb) {
        if (!rn.op || !rb.op) return 'La cabeza crece con el cuadrado de la velocidad de la punta del álabe.';
        return 'La cabeza de Euler va con u₂², y u₂ se duplica: ' + un(rn.tri.u2, 1, 'm/s') + '. Por eso Euler da ' + Hu(rn.tri.Hth) + ', ' + num(rn.tri.Hth / rb.tri.Hth, 1) + ' veces más. No llega a cuatro porque el punto de operación se corre a ' + Qu(rn.op.Q) + ' y el término del caudal resta más.';
      }
    },
    figuras: [figLienzo('La bomba por dentro'), TRI],
    calculo: function (r) {
      if (!r.op) return { intro: 'Sin punto de operación no hay flujo por el impulsor.', pasos: [{ titulo: 'Sin flujo', texto: 'La bomba no vence la cabeza estática de la línea. Cambie la velocidad, el impulsor o la línea.' }], libro: [L('sec-bombas-euler', 'Sección 11.4, La cabeza que da un impulsor')] };
      var t = r.tri, pw = r.pw, qw = r.op.q1 / r.hi.CQ, Hr = pw.H(qw), HthI = t.u2 * t.cu2inf / G, cot = 1 / Math.tan(REF.beta2 * Math.PI / 180);
      return {
        intro: 'El impulsor le cambia al líquido su momento angular. El cálculo arma los triángulos de velocidad a la salida, con la ecuación de Euler da la cabeza que el impulsor le entrega al líquido y compara esa cabeza con la que la bomba da de verdad.',
        pasos: [
          { titulo: 'Las velocidades a la salida',
            texto: 'La punta del álabe corre a u₂ = ωr₂. La componente radial de la velocidad del líquido es el caudal dividido por el área de salida, con el ancho del canal y la fracción que dejan libre los álabes.' + (r.hi.on ? ' Con un líquido viscoso, el caudal que entra en estas cuentas es el equivalente con agua, Q/C<sub>Q</sub>.' : ''),
            ec: 'u_2 = \\frac{\\pi D_2 N}{60} \\qquad c_{2m} = \\frac{Q}{\\pi D_2\\, b_2\\, f_B}',
            num: 'u_2 = \\frac{\\pi \\times ' + kn(r.D, 3) + '\\times ' + kn(r.N, 0) + '}{60} = ' + kn(t.u2, 2) + '\\ \\mathrm{m/s} \\\\ c_{2m} = \\frac{' + kn(qw * 3600, 2) + '/3600}{\\pi \\times ' + kn(r.D, 3) + '\\times ' + kn(pw.b2, 5) + '\\times 0{,}92} = ' + kn(t.cm2, 2) + '\\ \\mathrm{m/s}',
            fuente: 'El impulsor del caso: 6 álabes que salen a 27°, una salida de 9,31 mm de ancho en la 2×3‑8 y 92 % del área libre.',
            libro: L('exm-euler', 'Libro, ejemplo 11.3') },
          { titulo: 'Sin deslizamiento',
            texto: 'Si el líquido saliera siguiendo el álabe, su componente tangencial sería la del álabe menos lo que el ángulo de salida le resta, y la cabeza de Euler, sin giro a la entrada, una recta que baja con el caudal.',
            ec: 'c_{2u,\\infty} = u_2 - c_{2m}\\cot\\beta_{2B} \\qquad H_{th,\\infty} = \\frac{u_2\\,c_{2u,\\infty}}{g}',
            num: 'c_{2u,\\infty} = ' + kn(t.u2, 2) + ' - ' + kn(t.cm2, 3) + '\\times ' + kn(cot, 3) + ' = ' + kn(t.cu2inf, 2) + '\\ \\mathrm{m/s} \\\\ H_{th,\\infty} = \\frac{' + kn(t.u2, 2) + '\\times ' + kn(t.cu2inf, 2) + '}{9{,}81} = ' + kn(HthI, 2) + '\\ \\mathrm{m}',
            libro: L('eq-euler-ideal', 'Libro, ecuación 11.9') },
          { titulo: 'El deslizamiento',
            texto: 'El líquido no sigue el álabe: sale con menos giro. La correlación de Wiesner estima el factor de deslizamiento con el ángulo del álabe y el número de álabes.',
            ec: '\\gamma = 1 - \\frac{\\sqrt{\\sin\\beta_{2B}}}{n_b^{0{,}7}} \\qquad c_{2u} = \\gamma\\,u_2 - c_{2m}\\cot\\beta_{2B}',
            num: '\\gamma = 1 - \\frac{\\sqrt{\\sin 27^\\circ}}{6^{0{,}7}} = ' + kn(SIGMA, 3) + ' \\\\ c_{2u} = ' + kn(SIGMA, 3) + '\\times ' + kn(t.u2, 2) + ' - ' + kn(t.cm2, 3) + '\\times ' + kn(cot, 3) + ' = ' + kn(t.cu2, 2) + '\\ \\mathrm{m/s}',
            fuente: 'El modelo usa la correlación en su forma original, sin el factor f₁, y da el valor del ejemplo 11.3. La sección 11.16.5 del libro dice cuánto cambia la cabeza con f₁.',
            libro: L('eq-wiesner', 'Libro, ecuación 11.22') },
          { titulo: 'La cabeza de Euler y la real',
            texto: 'Sin giro a la entrada, la cabeza teórica depende solo de lo que pasa a la salida. A ella todavía le faltan las pérdidas hidráulicas, la fricción en los canales y el choque a la entrada, y lo que queda es la curva de la bomba.',
            ec: 'H_{th} = \\frac{u_2\\,c_{2u} - u_1\\,c_{1u}}{g} = \\frac{u_2\\,c_{2u}}{g} \\qquad \\eta_h = \\frac{H}{H_{th}}',
            num: 'H_{th} = \\frac{' + kn(t.u2, 2) + '\\times ' + kn(t.cu2, 2) + '}{9{,}81} = ' + kn(t.Hth, 2) + '\\ \\mathrm{m} \\\\ \\eta_h = \\frac{' + kn(Hr, 2) + '}{' + kn(t.Hth, 2) + '} = ' + kn(t.etah, 3),
            res: 'El deslizamiento le quita ' + Hu(HthI - t.Hth) + ' a la cabeza ideal y las pérdidas, otros ' + Hu(t.Hth - Hr) + '.',
            libro: L('eq-euler', 'Libro, ecuación 11.8') },
          { titulo: 'La entrada',
            texto: 'A la entrada el líquido llega sin girar, así que su velocidad absoluta es radial. Si su ángulo no es el del álabe, el líquido choca con él: a caudal bajo la incidencia es positiva y a caudal alto, negativa.',
            ec: 'u_1 = \\omega\\,r_1 \\qquad c_1 = \\frac{Q}{A_1} \\qquad \\beta_1 = \\arctan\\frac{c_1}{u_1}',
            num: 'u_1 = ' + kn(t.u1, 2) + '\\ \\mathrm{m/s},\\quad c_1 = ' + kn(t.c1, 2) + '\\ \\mathrm{m/s} \\\\ \\beta_1 = \\arctan\\frac{' + kn(t.c1, 2) + '}{' + kn(t.u1, 2) + '} = ' + kn(t.beta1, 1) + '^\\circ \\qquad \\beta_{1B} = ' + kn(t.beta1B, 1) + '^\\circ',
            fuente: 'La entrada es del explorador: un ojo de ' + num(pw.D1 * 1000, 0) + ' mm con un cubo de ' + num(pw.dh * 1000, 0) + ' mm, el radio medio en 0,45 veces el diámetro del ojo y el álabe con el ángulo del flujo en el caudal sin choque del modelo.',
            libro: L('fig-triangulos', 'Libro, figura 11.4') }
        ],
        libro: [L('sec-bombas-euler', 'Sección 11.4, La cabeza que da un impulsor'), L('exm-euler', 'Ejemplo 11.3, la cabeza de la bomba del caso, desde el impulsor'), L('fig-triangulos', 'Figura 11.4, los triángulos de velocidad'), L('fig-por-dentro', 'La bomba por dentro, en el libro')]
      };
    }
  };

  /* ---------- 3. La carta ---------- */
  var CARTA = {
    id: 'carta', titulo: 'La carta', corto: 'Carta',
    pregunta: '¿Qué dice la carta del fabricante de esta bomba?',
    controles: ['D', 'casing', 'N0'], mas: ['imotor', 'vfd', 'alt', 'aire', 'arr'], datos: ['D', 'N0', 'imotor'],
    kpis: function (r) {
      var pf = r.pf, H0 = pf.H(1e-9), P0 = pf.P(1e-9) / 1000;
      return [
        { etiqueta: 'Máxima eficiencia (BEP)', valor: fq(pf.qB), unidad: lQ(), nota: Hu(pf.hB) + ' · η ' + pct(pf.eB, 1) },
        { etiqueta: 'Caudal cero', valor: fh(H0), unidad: lH(), nota: num(H0 / pf.hB, 2) + ' veces la del BEP; ' + Pu(P0) },
        { etiqueta: 'Fin de la curva', valor: fq(pf.qEnd), unidad: lQ(), nota: '130 % del BEP; ' + Pu(r.PmaxCurve) + ' al freno' }
      ];
    },
    veredicto: function (r) {
      if (!r.op) return sinOp(r);
      if (r.beyond) return { alerta: true, html: 'El punto de operación cae más allá del final de la curva publicada, al <b>' + pct(r.x) + '</b> del BEP: ruido, vibración y riesgo de cavitación.' };
      if (r.x < 0.7 || r.x > 1.1) return { alerta: true, html: 'El punto de operación cae al <b>' + pct(r.x) + '</b> del BEP, fuera de la ventana entre 70 y 110 %, con ' + pct(r.eta, 1) + ' de eficiencia.' };
      return { alerta: false, html: 'El punto de operación cae al <b>' + pct(r.x) + '</b> del BEP, dentro de la ventana entre 70 y 110 %, con ' + pct(r.eta, 1) + ' de eficiencia.' };
    },
    prediccion: {
      base: { D: 190 }, llevar: { D: 178 },
      pregunta: function (rb) { return 'Con el impulsor de 190 mm la bomba pasa ' + (rb.op ? Qu(rb.op.Q) : 'nada') + ' por una línea diseñada para ' + Qu(rb.sys.Qd) + '. Con el de 178 mm, ¿le alcanza?'; },
      opciones: ['Sí, con holgura', 'Apenas: la válvula no tendría qué quitar', 'No, se queda corta'],
      instruccion: 'Lleve el diámetro del impulsor a 178 mm y mire el caudal en la carta.',
      cumple: function (st) { return Math.abs(st.D - 178) < 0.5; },
      correcta: function (rn) { var q = rn.op ? rn.op.Q : 0, Qd = rn.sys.Qd; return q >= 1.05 * Qd ? 0 : q >= Qd ? 1 : 2; },
      explica: function (rn) {
        var q = rn.op ? rn.op.Q : 0;
        return 'Con el impulsor de ' + num(rn.D * 1000, 0) + ' mm la curva baja y corta la de la línea en ' + (rn.op ? Qu(q) : 'ningún caudal') + (q >= rn.sys.Qd ? ', así que todavía alcanza.' : ', menos de lo que pide el diseño: entre dos impulsores del catálogo se toma el que da más cabeza, y el exceso se quita con la válvula.');
      }
    },
    figuras: [CARTA_H, CARTA_NP],
    calculo: function (r) {
      var pf = r.pf, s = r.s, H0 = pf.H(1e-9), P0 = pf.P(1e-9) / 1000, PB = pf.P(pf.qB) / 1000, pasos = [];
      pasos.push({ titulo: 'Las curvas del impulsor',
        texto: 'El fabricante ensaya la bomba con agua fría y a velocidad constante, y la carta junta para cada diámetro de impulsor la cabeza, la eficiencia, el NPSH3 y la potencia al freno contra el caudal. El explorador las saca de su modelo: la ecuación de Euler con el deslizamiento, menos la fricción, el choque a la entrada, las fugas, la fricción de disco, las pérdidas mecánicas y la recirculación.',
        res: 'La carta muestra cinco impulsores entre ' + num(r.Dmin * 1000, 0) + ' y ' + num(r.Dmax * 1000, 0) + ' mm, a ' + num(r.N, 0) + ' r/min' + (r.hi.on ? ', corregidos para el líquido con ANSI/HI 9.6.7.' : '.'),
        libro: L('fig-carta', 'Libro, figura 11.5') });
      pasos.push({ titulo: 'Los cuatro números',
        texto: 'Cuatro números resumen la curva de un impulsor: el punto de máxima eficiencia, para el que se diseña; la cabeza a caudal cero, que fija la presión máxima en la descarga; la potencia a caudal cero, que se vuelve calor si la descarga queda cerrada; y el final de la curva publicada.',
        ec: 'H_0 = H(Q \\to 0) \\qquad Q_{fin} = 1{,}3\\,Q_{BEP}',
        num: 'Q_{BEP} = ' + kn(pf.qB * 3600, 2) + '\\ \\mathrm{m^3/h},\\quad H_{BEP} = ' + kn(pf.hB, 2) + '\\ \\mathrm{m},\\quad \\eta = ' + kn(100 * pf.eB, 1) + '\\ \\% \\\\ H_0 = ' + kn(H0, 2) + '\\ \\mathrm{m} = ' + kn(H0 / pf.hB, 2) + '\\,H_{BEP} \\\\ P_0 = ' + kn(P0, 3) + '\\ \\mathrm{kW} = ' + kn(P0 / PB, 2) + '\\,P_{BEP} \\\\ Q_{fin} = 1{,}3 \\times ' + kn(pf.qB * 3600, 2) + ' = ' + kn(pf.qEnd * 3600, 1) + '\\ \\mathrm{m^3/h}',
        fuente: 'La carta de la bomba del caso en el libro termina al 130 % de su BEP; más allá, el fabricante no garantiza nada.',
        libro: L('sec-bombas-curvas', 'Libro, sección 11.5') });
      if (r.op) pasos.push({ titulo: 'La ventana de operación',
        texto: 'Una centrífuga funciona bien cerca de su punto de máxima eficiencia y mal lejos de él, a cualquier lado. Se escoge para que el punto de operación caiga entre el 70 y el 110 % del caudal del BEP.',
        ec: '0{,}7\\,Q_{BEP} \\le Q \\le 1{,}1\\,Q_{BEP}',
        num: kn(0.7 * pf.qB * 3600, 1) + ' \\le Q \\le ' + kn(1.1 * pf.qB * 3600, 1) + '\\ \\mathrm{m^3/h} \\\\ \\frac{Q}{Q_{BEP}} = \\frac{' + kn(r.op.q1 * 3600, 2) + '}{' + kn(pf.qB * 3600, 2) + '} = ' + kn(r.x, 3),
        libro: L('tbl-ventana', 'Libro, tabla 11.8') });
      pasos.push(pasoMotor(r, false));
      if (r.op) pasos.push({ titulo: 'La parábola de afinidad',
        texto: 'Los puntos semejantes de todas las velocidades quedan sobre una parábola que pasa por el origen: es la punteada de la carta. Por ella se mueve el punto de la bomba si cambia la velocidad, con el caudal proporcional a N y la cabeza a N².',
        ec: '\\frac{Q_2}{Q_1}=\\frac{N_2}{N_1},\\qquad \\frac{H_2}{H_1}=\\left(\\frac{N_2}{N_1}\\right)^{2},\\qquad \\frac{P_2}{P_1}=\\left(\\frac{N_2}{N_1}\\right)^{3}',
        num: 'H = ' + kn(r.op.H, 2) + '\\left(\\frac{Q}{' + kn(r.op.Q * 3600, 2) + '}\\right)^2',
        res: 'Con cabeza estática, el punto de operación no sigue esta parábola: al bajar la velocidad se corre a la izquierda del BEP.',
        libro: L('eq-afinidad', 'Libro, ecuación 11.12') });
      return { intro: 'La carta es lo que el fabricante sabe de su bomba. El cálculo lee en ella los números que se buscan en cualquier catálogo, ubica el punto de operación frente al punto de máxima eficiencia y revisa el motor.', pasos: pasos,
        libro: [L('sec-bombas-curvas', 'Sección 11.5, La curva de la bomba'), L('fig-carta', 'Figura 11.5, la carta de la bomba del caso'), L('tbl-ventana', 'Tabla 11.8, ventanas de operación'), L('tbl-punto', 'Tabla 11.3, la bomba y el sistema del caso')] };
    }
  };

  /* ---------- 4. La regulación ---------- */
  function ahorro(x, base) { return x && base && base.P ? 1 - x.P / base.P : 0; }
  var REGULACION = {
    id: 'regulacion', titulo: 'La regulación', corto: 'Regulación',
    pregunta: '¿Cuánta potencia pide cada manera de entregar el caudal de diseño?',
    controles: ['lQd', 'hfd', 'zd'], mas: ['D', 'N0', 'zs', 'hfs', 'P2'], datos: ['lQd', 'hfd', 'zd'],
    kpis: function (r) {
      var g = r.regul.at, sv = function (x) { var a = ahorro(x, g.thr); return a > 0.005 ? 'ahorra ' + pct(a) : 'lo mismo que la válvula'; };
      return [
        { etiqueta: 'Con la válvula', valor: g.thr ? fp(g.thr.P) : 'no alcanza', unidad: g.thr ? lP() : '', nota: g.thr ? 'disipa ' + Hu(g.thr.dH) : 'la bomba no da el caudal', alerta: !g.thr },
        { etiqueta: 'Con el variador', valor: g.vfd ? fp(g.vfd.P) : 'no alcanza', unidad: g.vfd ? lP() : '', nota: g.vfd ? pct(g.vfd.n) + ' de la velocidad; ' + sv(g.vfd) : 'fuera del rango del variador' },
        { etiqueta: 'Con el recorte', valor: g.trim ? fp(g.trim.P) : 'no alcanza', unidad: g.trim ? lP() : '', nota: g.trim ? num(g.trim.D * 1000, 1) + NB + 'mm; ' + sv(g.trim) : (g.trimMin ? 'sobra aun con el mínimo' : 'ni con el impulsor máximo') }
      ];
    },
    veredicto: function (r) {
      var g = r.regul.at, Qd = r.sys.Qd;
      if (!g.thr) return { alerta: true, html: 'A plena velocidad la bomba no alcanza a entregar ' + Qu(Qd) + ': no hay qué estrangular.' };
      var sv = ahorro(g.vfd, g.thr), st = ahorro(g.trim, g.thr);
      return { alerta: false, html: 'Para entregar ' + Qu(Qd) + ' la válvula pide ' + Pu(g.thr.P) + ' y disipa ' + Hu(g.thr.dH) + '; el variador ahorra <b>' + pct(sv) + '</b>' + (g.trim ? ' y el recorte, ' + pct(st) : '') + '.' };
    },
    prediccion: {
      base: { zs: 2, zd: 12 }, llevar: { zs: 2, zd: 2 },
      pregunta: function (rb) { var g = rb.regul.at; return 'Con ' + Hu(rb.sys.Hst) + ' de cabeza estática, el variador ahorra ' + (g.thr && g.vfd ? pct(ahorro(g.vfd, g.thr)) : 'poco') + ' frente a la válvula. Si el destino queda a la altura del tanque de succión, sin cabeza estática, ¿el variador ahorra más o menos?'; },
      opciones: ['Más', 'Menos', 'Lo mismo'],
      instruccion: 'Lleve el nivel del destino a 2 m, el del tanque de succión, y compare los tres números.',
      cumple: function (st) { return Math.abs(st.zd - 2) < 1e-6 && Math.abs(st.zs - 2) < 1e-6; },
      correcta: function (rn, rb) { var a = ahorro(rn.regul.at.vfd, rn.regul.at.thr), b = ahorro(rb.regul.at.vfd, rb.regul.at.thr); return a > b + 0.05 ? 0 : a < b - 0.05 ? 1 : 2; },
      explica: function (rn, rb) {
        var a = ahorro(rn.regul.at.vfd, rn.regul.at.thr), b = ahorro(rb.regul.at.vfd, rb.regul.at.thr);
        return 'Sin cabeza estática el variador ahorra ' + pct(a) + ', y no ' + pct(b) + '. La bomba que sobraba para una línea de pura fricción obliga a la válvula a disipar ' + Hu(rn.regul.at.thr ? rn.regul.at.thr.dH : 0) + ', y el variador baja la curva sin disipar nada. Con cabeza estática esa cabeza hay que darla a cualquier velocidad, y el variador ahorra poco.';
      }
    },
    figuras: [TRES, POTREG],
    calculo: function (r) {
      var reg = r.regul, g = reg.at, s = r.s, sys = r.sys, Qd = sys.Qd, pasos = [], n = r.arr === 'una' ? 1 : 2;
      if (g.thr) pasos.push({ titulo: 'Con la válvula',
        texto: 'La bomba sigue en su curva, a toda velocidad, y la válvula de la descarga disipa la cabeza que sobra en el caudal de diseño. Se estrangula siempre en la descarga: en la succión bajaría el NPSH disponible.',
        ec: '\\Delta H_v = H_{bomba}(Q_d) - H_{sis}(Q_d)',
        num: '\\Delta H_v = ' + kn(sys.H(Qd) + g.thr.dH, 2) + ' - ' + kn(sys.H(Qd), 2) + ' = ' + kn(g.thr.dH, 2) + '\\ \\mathrm{m} \\\\ P_{eje} = ' + kn(g.thr.P, 3) + '\\ \\mathrm{kW},\\quad \\eta = ' + kn(100 * g.thr.eta, 1) + '\\ \\%',
        libro: L('tbl-regulacion', 'Libro, tabla 11.10') });
      if (g.vfd) pasos.push({ titulo: 'Con el variador',
        texto: 'El variador baja la velocidad hasta que la curva de la bomba cruza la de la línea original en el caudal de diseño. El explorador busca esa velocidad con su modelo, que calcula cada pérdida a la velocidad nueva; las leyes de afinidad solo darían una primera cifra.',
        ec: '\\frac{Q_2}{Q_1}=\\frac{N_2}{N_1},\\qquad \\frac{H_2}{H_1}=\\left(\\frac{N_2}{N_1}\\right)^{2},\\qquad \\frac{P_2}{P_1}=\\left(\\frac{N_2}{N_1}\\right)^{3}',
        num: 'N = ' + kn(g.vfd.n, 3) + '\\times ' + kn(s.N0, 0) + ' = ' + kn(g.vfd.n * s.N0, 0) + '\\ \\mathrm{r/min} \\\\ P_{eje} = ' + kn(g.vfd.P, 3) + '\\ \\mathrm{kW},\\quad \\eta = ' + kn(100 * g.vfd.eta, 1) + '\\ \\%',
        fuente: 'El ejemplo 11.5 del libro halla la velocidad del caso con las leyes de afinidad, y llega a lo mismo que el modelo: 1670 r/min y 1,46 kW.',
        libro: L('eq-afinidad', 'Libro, ecuación 11.12') });
      if (g.trim) {
        // la regla de las rectas por el origen, con m = 2, para comparar con el diámetro que da el modelo
        var mk = function (Dd) { var pw = M.pumpW(s.N0, Dd, r.cas); return M.pumpF(pw, r.P, M.hiCorr(pw, r.P.nu * 1e6)); };
        var b0 = mk(r.D), sr = r.arr === 'serie' ? 2 : 1, Hq = sys.H(Qd), q1d = Qd / (r.arr === 'paralelo' ? 2 : 1), Hp = Hq / sr;
        var qh = M.bisect(function (q) { return b0.H(q) - Hp / q1d * q; }, q1d * 0.5, b0.qZero, 60), Hh = b0.H(qh), Dr = r.D * Math.sqrt(Hp / Hh);
        pasos.push({ titulo: 'Con el recorte',
          texto: 'Recortar el impulsor baja la curva para siempre. El explorador busca con su modelo el diámetro cuya curva pasa por el punto pedido. La regla de las rectas por el origen llega casi al mismo diámetro: el punto pedido es homólogo del que está sobre la misma recta en la curva actual.',
          ec: 'D\' = D\\left(\\frac{H\'}{H}\\right)^{1/m}',
          num: 'H = \\frac{' + kn(Hp, 2) + '}{' + kn(q1d * 3600, 1) + '}\\,Q \\;\\Rightarrow\\; Q = ' + kn(qh * 3600, 2) + '\\ \\mathrm{m^3/h},\\ H = ' + kn(Hh, 2) + '\\ \\mathrm{m} \\\\ D\' = ' + kn(r.D * 1000, 0) + '\\sqrt{\\frac{' + kn(Hp, 2) + '}{' + kn(Hh, 2) + '}} = ' + kn(Dr * 1000, 1) + '\\ \\mathrm{mm} \\\\ \\text{el modelo: } ' + kn(g.trim.D * 1000, 1) + '\\ \\mathrm{mm},\\quad P_{eje} = ' + kn(g.trim.P, 3) + '\\ \\mathrm{kW}',
          fuente: 'Con m = 2, el exponente de los recortes de 6 % o más; el ejemplo 11.12 hace la misma cuenta para el caso y llega a 183 mm.',
          libro: L('exm-recorte', 'Libro, ejemplo 11.12') });
      }
      if (g.thr) {
        var E8 = function (x) { return x ? x.P * 8000 : NaN; };
        pasos.push({ titulo: 'La energía de un año',
          texto: 'En la vida de una bomba la energía pesa mucho más que la compra. Con 8000 horas al año, la diferencia entre la válvula y las otras dos maneras se vuelve kilovatios hora.',
          ec: 'E = P_{eje}\\,t',
          num: 'E_{v\\acute{a}lvula} = ' + kn(g.thr.P, 3) + '\\times 8000 = ' + kn(E8(g.thr), 0) + '\\ \\mathrm{kWh} \\\\ ' + (g.vfd ? 'E_{variador} = ' + kn(E8(g.vfd), 0) + '\\ \\mathrm{kWh}' : '') + (g.trim ? (g.vfd ? '\\qquad ' : '') + 'E_{recorte} = ' + kn(E8(g.trim), 0) + '\\ \\mathrm{kWh}' : ''),
          res: 'Es energía al eje; la de la red divide además por la eficiencia del motor' + (g.vfd ? ', y un variador pierde entre 3 y 5 % más.' : '.'),
          libro: L('sec-bombas-costo-regular', 'Libro, sección 11.16.10, El costo de regular') });
      }
      var p0 = reg.pts[0];
      pasos.push({ titulo: 'La potencia según el caudal',
        texto: 'La gráfica de la derecha repite las tres cuentas para caudales de diseño entre el 40 y el 120 % del de la línea, sobre la misma línea. Con la válvula la potencia cae poco, porque la bomba sigue en su curva; con el variador cae mucho más, aunque no con el cubo del caudal, porque la cabeza estática hay que darla a cualquier velocidad.',
        res: 'A ' + Qu(p0.Q) + ': válvula ' + (p0.thr ? Pu(p0.thr.P) : 'no alcanza') + ', variador ' + (p0.vfd ? Pu(p0.vfd.P) : 'no alcanza') + ', recorte ' + (p0.trim ? Pu(p0.trim.P) : 'no alcanza') + '.',
        libro: L('fig-regulacion', 'Libro, figura 11.12') });
      return { intro: 'La bomba del caso pasa más de lo que pide la línea. El cálculo compara tres maneras de llevarla al caudal de diseño: disipar la cabeza que sobra en la válvula, bajar la velocidad o recortar el impulsor.' + (n > 1 ? ' Con dos bombas, las potencias son de las dos.' : ''),
        pasos: pasos,
        libro: [L('sec-bombas-regulacion', 'Sección 11.7, La regulación del caudal'), L('exm-velocidad', 'Ejemplo 11.5, la velocidad para 25 m³/h'), L('exm-recorte', 'Ejemplo 11.12, recorte del impulsor del caso para 25 m³/h'), L('tbl-regulacion', 'Tabla 11.10, lo que cuesta cada manera')] };
    }
  };

  /* ---------- 5. Serie y paralelo ---------- */
  var ARREGLO = {
    id: 'arreglos', titulo: 'Serie y paralelo', corto: 'Arreglos',
    pregunta: '¿Cuánto caudal gana una segunda bomba igual, en serie o en paralelo?',
    controles: ['arr', 'hfd', 'zd'], mas: ['D', 'lQd', 'zs', 'hfs', 'N0'], datos: ['arr', 'hfd', 'zd'],
    kpis: function (r) {
      var pf = r.pf;
      return r.arrs.map(function (q) {
        var x = q.op ? q.op.q1 / pf.qB : NaN, mal = q.op && (x < 0.7 || x > 1.1 || q.op.q1 > pf.qEnd);
        return { etiqueta: { una: 'Una bomba', paralelo: 'Dos en paralelo', serie: 'Dos en serie' }[q.a], valor: q.op ? fq(q.op.Q) : 'sin cruce', unidad: q.op ? lQ() : '',
          nota: q.op ? (q.a === 'una' ? 'al ' : 'cada una al ') + pct(x) + ' del BEP' : '', alerta: mal || !q.op };
      });
    },
    veredicto: function (r) {
      var A = {}; r.arrs.forEach(function (q) { A[q.a] = q.op; });
      if (!A[r.arr]) return sinOp(r);
      if (r.arr === 'una') return { alerta: false, html: 'Con una bomba pasan <b>' + Qu(A.una.Q) + '</b>; en paralelo pasarían ' + (A.paralelo ? Qu(A.paralelo.Q) : 'nada más') + ' y en serie ' + (A.serie ? Qu(A.serie.Q) : 'nada más') + '.' };
      var x = A[r.arr].q1 / r.pf.qB, g = A.una ? A[r.arr].Q / A.una.Q - 1 : 0, mal = x < 0.7 || x > 1.1;
      return { alerta: mal, html: 'Con dos en ' + r.arr + ' pasan <b>' + Qu(A[r.arr].Q) + '</b>, ' + pct(g) + ' más que con una, y cada bomba queda al ' + pct(x) + ' de su BEP' + (mal ? ', fuera de su ventana.' : '.') };
    },
    prediccion: {
      base: { arr: 'una' }, llevar: { arr: 'paralelo' },
      pregunta: function (rb) { return 'Con una bomba pasan ' + (rb.op ? Qu(rb.op.Q) : 'nada') + '. Con dos iguales en paralelo, ¿cuánto pasa?'; },
      opciones: ['El doble', 'Entre 10 y 50 % más', 'Lo mismo'],
      instruccion: 'Escoja el arreglo en paralelo y mire el caudal.',
      cumple: function (st) { return st.arr === 'paralelo'; },
      correcta: function (rn, rb) { if (!rb.op) return rn.op ? 1 : 2; var q = rn.op ? rn.op.Q / rb.op.Q : 0; return q > 1.8 ? 0 : q < 1.05 ? 2 : 1; },
      explica: function (rn, rb) {
        if (!rb.op || !rn.op) return 'En paralelo los caudales se suman a la misma cabeza, pero la línea pide más cabeza cuando pasa más líquido.';
        return 'Pasan ' + Qu(rn.op.Q) + ', ' + pct(rn.op.Q / rb.op.Q - 1) + ' más. En paralelo los caudales se suman a la misma cabeza, pero la línea pide más cabeza cuando pasa más líquido, así que cada bomba se corre a la izquierda de su curva: queda al ' + pct(rn.op.q1 / rn.pf.qB) + ' de su BEP.';
      }
    },
    figuras: [ARREGLOS, COMPARACION],
    calculo: function (r) {
      var pf = r.pf, A = {}; r.arrs.forEach(function (q) { A[q.a] = q.op; });
      var pasos = [];
      if (A.paralelo) pasos.push({ titulo: 'Dos en paralelo',
        texto: 'Dos bombas en paralelo comparten la succión y la descarga: trabajan contra la misma cabeza y sus caudales se suman. La curva combinada se arma sumando caudales a cabeza constante.',
        ec: 'H_{par}(Q) = H\\!\\left(\\frac{Q}{2}\\right) = H_{sis}(Q)',
        num: 'Q = ' + kn(A.paralelo.Q * 3600, 2) + '\\ \\mathrm{m^3/h},\\quad H = ' + kn(A.paralelo.H, 2) + '\\ \\mathrm{m} \\\\ Q_{bomba} = ' + kn(A.paralelo.q1 * 3600, 2) + '\\ \\mathrm{m^3/h} = ' + kn(100 * A.paralelo.q1 / pf.qB, 0) + '\\ \\%\\ \\text{del BEP}',
        libro: L('exm-arreglos', 'Libro, ejemplo 11.6') });
      if (A.serie) pasos.push({ titulo: 'Dos en serie',
        texto: 'Dos bombas en serie pasan el mismo caudal y sus cabezas se suman. La curva combinada se arma sumando cabezas a caudal constante.',
        ec: 'H_{ser}(Q) = 2\\,H(Q) = H_{sis}(Q)',
        num: 'Q = ' + kn(A.serie.Q * 3600, 2) + '\\ \\mathrm{m^3/h},\\quad H = ' + kn(A.serie.H, 2) + '\\ \\mathrm{m} \\\\ H_{bomba} = ' + kn(A.serie.h1, 2) + '\\ \\mathrm{m},\\quad Q = ' + kn(100 * A.serie.q1 / pf.qB, 0) + '\\ \\%\\ \\text{del BEP}',
        libro: L('exm-arreglos', 'Libro, ejemplo 11.6') });
      if (A.una) pasos.push({ titulo: 'La ganancia de cada arreglo',
        texto: 'Ningún arreglo da el doble, porque la línea pide más cabeza con más caudal. En una línea de mucha cabeza estática gana el paralelo; en una dominada por la fricción, la serie.',
        num: '\\frac{Q_{par}}{Q_1} = ' + (A.paralelo ? kn(A.paralelo.Q / A.una.Q, 3) : '\\text{sin cruce}') + ' \\qquad \\frac{Q_{ser}}{Q_1} = ' + (A.serie ? kn(A.serie.Q / A.una.Q, 3) : '\\text{sin cruce}'),
        res: 'La línea tiene ' + Hu(r.sys.Hst) + ' de cabeza estática y ' + Hu(r.sys.H(r.sys.Qd) - r.sys.Hst) + ' de dinámica a su caudal de diseño.',
        libro: L('sec-bombas-arreglos', 'Libro, sección 11.8') });
      if (A.una) pasos.push({ titulo: 'La bomba que queda sola',
        texto: 'Si se apaga una de dos bombas en paralelo, la otra queda sola en la línea y se corre a la derecha de su curva, donde puede cavitar. El caudal máximo de un arreglo en paralelo se revisa siempre con una sola bomba; el libro pide que no pase de unos 120 % de su BEP.',
        num: 'Q_1 = ' + kn(A.una.Q * 3600, 2) + '\\ \\mathrm{m^3/h} = ' + kn(100 * A.una.q1 / pf.qB, 0) + '\\ \\%\\ \\text{del BEP}',
        res: A.una.q1 / pf.qB > 1.2 ? 'Pasa del 120 %: el arreglo no cumple.' : 'No pasa del 120 %.',
        libro: L('sec-bombas-limites-arreglos', 'Libro, sección 11.16.11, Los límites de la serie y del paralelo') });
      if (!pasos.length) pasos.push({ titulo: 'Sin cruce', texto: 'Ningún arreglo vence la línea con esta bomba.' });
      return { intro: 'Una segunda bomba igual puede ir al lado de la primera o detrás de ella. El cálculo arma la curva de cada arreglo, la cruza con la de la línea y mira dónde queda cada bomba en su curva.', pasos: pasos,
        libro: [L('sec-bombas-arreglos', 'Sección 11.8, Bombas en serie y en paralelo'), L('exm-arreglos', 'Ejemplo 11.6, una bomba, dos en paralelo y dos en serie'), L('fig-serie-paralelo', 'Figura 11.13, los arreglos en el sistema del caso')] };
    }
  };

  /* ---------- 6. El NPSH disponible ---------- */
  function fuentePv(r) {
    var f = r.fl;
    if (f.id === 'agua' || f.id === 'extracto') return 'La presión de vapor y la densidad del agua' + (f.id === 'extracto' ? ', las mismas del extracto,' : '') + ' salen de IAPWS‑95, como en la tabla 11.19 del libro: el explorador lleva una tabla grado por grado, calculada con el mismo paquete que usa el libro, e interpola entre sus filas.';
    if (f.id === 'etanol') return 'El libro no trae el etanol: su presión de vapor sale de la ecuación de Antoine, con las constantes del explorador.';
    if (f.custom === 'all') return 'La presión de vapor y la densidad son las que usted dio para el líquido «otro».';
    return 'La presión de vapor de este líquido es despreciable a estas temperaturas.';
  }
  var NPSH = {
    id: 'npsh', titulo: 'El NPSH disponible', corto: 'NPSH',
    pregunta: '¿Cuánta energía le queda al líquido en la succión por encima de la que lo haría hervir?',
    controles: ['zs', 'T', 'alt'], mas: ['P1', 'hfs', 'fluid'], datos: ['zs', 'T', 'alt', 'hfs'],
    kpis: function (r) {
      var op = r.op;
      return [
        { etiqueta: 'NPSH disponible', valor: op ? fh(r.npsha) : 'sin dato', unidad: lH(), nota: op ? 'a ' + Qu(op.Q) : 'sin punto de operación' },
        { etiqueta: 'NPSH3 de la bomba', valor: op ? fh(r.npsh3) : 'sin dato', unidad: lH(), nota: op ? 'la cabeza cae 3 % con este NPSH' : '' },
        { etiqueta: 'Margen', valor: op ? conSigno(r.margin, fh(r.margin)) : 'sin dato', unidad: lH(), nota: op ? 'el libro pide ' + Hu(r.npshReq - r.npsh3) : '', alerta: op && r.npsha < r.npshReq }
      ];
    },
    veredicto: function (r) {
      if (!r.op) return sinOp(r);
      if (r.npsha < r.npsh3) return { alerta: true, html: 'El NPSH disponible, <b>' + Hu(r.npsha) + '</b>, no alcanza el que pide la bomba, ' + Hu(r.npsh3) + ': cavita y su cabeza cae ' + pct(r.drop) + '.' };
      if (r.npsha < r.npshReq) return { alerta: true, html: 'Sobran apenas <b>' + Hu(r.margin) + '</b> sobre el NPSH3; la regla del margen pide ' + Hu(r.npshReq - r.npsh3) + ', el mayor entre 1,25 NPSH3 y NPSH3 + 0,6 m.' };
      return { alerta: false, html: 'El NPSH disponible, <b>' + Hu(r.npsha) + '</b>, le sobra a la bomba, que pide ' + Hu(r.npsh3) + ': el margen es de ' + Hu(r.margin) + '.' };
    },
    prediccion: {
      base: { T: 25 }, llevar: { T: 80 },
      pregunta: function (rb) { return rb.op ? 'A 25 °C el NPSH disponible es ' + Hu(rb.npsha) + '. Si el líquido llega a 80 °C, ¿cuánto queda?' : 'Si el líquido llega a 80 °C, ¿qué le pasa al NPSH disponible?'; },
      opciones: ['Casi lo mismo', 'Cerca de la mitad', 'Menos de la cuarta parte'],
      instruccion: 'Lleve la temperatura de bombeo a 80 °C y mire el número de la izquierda.',
      cumple: function (st) { return Math.abs(st.T - 80) < 1e-6; },
      correcta: function (rn, rb) { if (!rn.op || !rb.op) return 2; var q = rn.npsha / rb.npsha; return q > 0.9 ? 0 : q < 0.25 ? 2 : 1; },
      explica: function (rn, rb) {
        if (!rn.op || !rb.op) return 'Al calentar, la presión de vapor sube y le quita NPSH disponible a la succión.';
        return 'Quedan ' + Hu(rn.npsha) + ', ' + pct(rn.npsha / rb.npsha) + ' de lo que había. La presión de vapor del ' + (rn.fl.id === 'agua' ? 'agua' : 'líquido') + ' sube a ' + kPa(rn.P.Pv) + ' y la resta crece; la presión atmosférica y el nivel no cambian. Cerca de la ebullición cada grado cuesta mucho más.';
      }
    },
    figuras: [CASCADA, CONTRAT],
    calculo: function (r) {
      var s = r.s, rho = r.P.rho, pasos = [], Qo = r.op ? r.op.Q : r.sys.Qd, hfsQ = r.sys.kS * Qo * Qo;
      pasos.push({ titulo: 'La presión atmosférica',
        texto: 'Sobre un tanque abierto actúa la presión atmosférica, que baja con la altitud. El explorador la toma de la atmósfera estándar.',
        ec: 'p_{atm} = 101{,}325\\,\\left(1 - 2{,}25577\\times10^{-5}\\,z\\right)^{5{,}25588}',
        num: 'p_{atm} = 101{,}325\\,\\left(1 - 2{,}25577\\times10^{-5}\\times ' + kn(s.alt, 0) + '\\right)^{5{,}25588} = ' + kn(r.Patm, 2) + '\\ \\mathrm{kPa}',
        fuente: 'Con z en metros sobre el nivel del mar. Varía unos ±3 % con el clima.',
        libro: L('tbl-patm', 'Libro, tabla 11.21') });
      pasos.push({ titulo: 'La presión de vapor',
        texto: 'El líquido hierve cuando su presión baja a la de vapor, que sube con la temperatura. Es lo que el NPSH resta.',
        ec: r.fl.id === 'agua' || r.fl.id === 'extracto' ? '\\log_{10} p_v = 8{,}07131 - \\frac{1730{,}63}{233{,}426 + T}\\quad (p_v\\ \\text{en mmHg},\\ T\\ \\text{en}\\ ^\\circ\\mathrm{C})' : null,
        num: 'p_v = ' + kn(r.P.Pv, r.P.Pv < 1 ? 4 : 2) + '\\ \\mathrm{kPa}\\ \\text{a}\\ ' + kn(r.T, 0) + '\\ ^\\circ\\mathrm{C},\\quad \\rho = ' + kn(rho, 1) + '\\ \\mathrm{kg/m^3}',
        fuente: fuentePv(r),
        libro: L('tbl-pvapor', 'Libro, tabla 11.19') });
      pasos.push({ titulo: 'El NPSH disponible',
        texto: 'Desde la superficie del tanque hasta la brida de succión, el balance de energía da la energía absoluta que le queda al líquido por encima de la que lo haría hervir. Es una propiedad de la instalación, no de la bomba.',
        ec: '\\mathrm{NPSH_a} = \\frac{p_0 - p_v}{\\rho g} + z_0 - h_{f,s}',
        num: '\\mathrm{NPSH_a} = \\frac{(' + kn(r.Patm, 2) + ' + ' + kp(s.P1, 0) + ' - ' + kn(r.P.Pv, 2) + ')\\times 1000}{' + kn(rho, 1) + '\\times 9{,}81} + ' + kp(s.zs, 2) + ' - ' + kn(hfsQ, 2) + ' = ' + kn(r.op ? r.npsha : r.sys.npsha(Qo), 2) + '\\ \\mathrm{m}',
        fuente: 'Las pérdidas de la succión van con el cuadrado del caudal: ' + Hu(s.hfs) + ' al caudal de diseño y ' + Hu(hfsQ) + ' al de operación.',
        libro: L('eq-npsha', 'Libro, ecuación 11.16') });
      if (r.op) pasos.push({ titulo: 'El margen',
        texto: 'El NPSH disponible tiene que superar al NPSH3 de la bomba con un margen, porque en el NPSH3 la bomba ya cavita. El libro pide el mayor entre 1,25 NPSH3 y NPSH3 + 0,6 m: la parte fija manda en las bombas que piden poco y la proporcional en las que piden mucho.',
        ec: '\\mathrm{NPSH_a} \\ge \\max(1{,}25\\,\\mathrm{NPSH_3};\\ \\mathrm{NPSH_3} + 0{,}6\\ \\mathrm{m})',
        num: '\\max(1{,}25\\times ' + kn(r.npsh3, 2) + ';\\ ' + kn(r.npsh3, 2) + ' + 0{,}6) = \\max(' + kn(1.25 * r.npsh3, 2) + ';\\ ' + kn(r.npsh3 + 0.6, 2) + ') = ' + kn(r.npshReq, 2) + '\\ \\mathrm{m} \\\\ \\mathrm{NPSH_a} = ' + kn(r.npsha, 2) + '\\ \\mathrm{m}\\ ' + (r.npsha >= r.npshReq ? '\\ge' : '<') + '\\ ' + kn(r.npshReq, 2) + '\\ \\mathrm{m}',
        res: r.npsha >= r.npshReq ? 'Cumple, con ' + Hu(r.npsha - r.npshReq) + ' de sobra.' : 'No cumple: faltan ' + Hu(r.npshReq - r.npsha) + '.',
        fuente: 'La tabla 11.11 del libro trae otros márgenes, como el de Perry, más exigentes; el explorador revisa la regla del libro.',
        libro: L('eq-margen', 'Libro, ecuación 11.17') });
      var b = barridoT(r);
      if (b) pasos.push({ titulo: 'La temperatura máxima',
        texto: 'Con la misma succión y el mismo caudal, el explorador repite la cuenta grado por grado y busca la temperatura más alta con la que se cumple la regla del margen.',
        res: b.tmax == null ? 'Con esta succión ninguna temperatura cumple el margen.' : b.tmax >= r.fl.T[1] ? 'Se cumple en todo el rango de datos del líquido.' : 'La temperatura máxima de bombeo es de unos ' + un(b.tmax, 0, '°C') + (b.teb ? '; el líquido hierve en el tanque a ' + un(b.teb, 1, '°C') + '.' : '.'),
        libro: L('fig-npsh-temperatura', 'Libro, figura 11.9') });
      return { intro: 'El NPSH disponible mide cuánta energía tiene el líquido en la succión por encima de la que lo haría hervir. El cálculo la arma término por término y la compara con lo que pide la bomba.', pasos: pasos,
        libro: [L('sec-bombas-npsh', 'Sección 11.9, Cavitación y NPSH'), L('exm-npsha', 'Ejemplo 11.7, el NPSH disponible del caso, y con agua caliente'), L('fig-npsh-temperatura', 'Figura 11.9, el NPSH disponible según la temperatura del agua'), L('tbl-margenes', 'Tabla 11.11, márgenes de NPSH')] };
    }
  };

  /* ---------- 7. La cavitación ---------- */
  var CAVITACION = {
    id: 'cavitacion', titulo: 'La cavitación', corto: 'Cavitación',
    pregunta: '¿En qué caudal empieza a cavitar la bomba, y qué le pasa cuando cavita?',
    controles: ['T', 'zs', 'N0'], mas: ['vfd', 'lQd', 'hfs', 'alt', 'P1'], datos: ['T', 'zs', 'N0'],
    kpis: function (r) {
      var op = r.op, c = cruceCav(r);
      return [
        { etiqueta: 'Margen de NPSH', valor: op ? conSigno(r.margin, fh(r.margin)) : 'sin dato', unidad: lH(), nota: op ? 'NPSHₐ ' + Hu(r.npsha) + ' · NPSH3 ' + Hu(r.npsh3) : '', alerta: op && r.npsha < r.npshReq },
        { etiqueta: 'Cabeza perdida', valor: op ? num(100 * r.drop, r.drop < 0.1 ? 1 : 0) : 'sin dato', unidad: '%', nota: 'por la cavitación', alerta: op && r.npsha < r.npsh3 },
        { etiqueta: 'Cavita desde', valor: c.mas ? 'sin cruce' : (c.Q === 0 ? '0' : fq(c.Q)), unidad: c.mas ? '' : lQ(), nota: c.mas ? 'hasta ' + Qu(c.Q) + ', el 130 % del final' : 'donde se cruzan las dos curvas', alerta: op && c.Q < op.Q }
      ];
    },
    veredicto: function (r) {
      if (!r.op) return sinOp(r);
      var c = cruceCav(r);
      if (r.npsha < r.npsh3) return { alerta: true, html: 'La bomba cavita: le faltan <b>' + Hu(r.npsh3 - r.npsha) + '</b> de NPSH, pierde el ' + pct(r.drop) + ' de su cabeza y se queda en ' + Qu(r.op.Q) + '.' };
      if (r.npsha < r.npshReq) return { alerta: true, html: 'No cavita todavía, pero el NPSH disponible, <b>' + Hu(r.npsha) + '</b>, no llega a lo que pide la regla del margen, ' + Hu(r.npshReq) + ': nacen burbujas en los álabes y los erosionan.' };
      return { alerta: false, html: 'Con <b>' + Hu(r.margin) + '</b> de margen la bomba no cavita en su punto de operación' + (c.mas ? ' ni al final de su curva.' : '; cavitaría por encima de ' + Qu(c.Q) + '.') };
    },
    prediccion: {
      base: { N0: 1750 }, llevar: { N0: 3500 },
      pregunta: function (rb) { return rb.op ? 'A 1750 r/min la bomba pide ' + Hu(rb.npsh3) + ' de NPSH. A 3500 r/min, ¿cuánto pide?' : 'A 3500 r/min, ¿cuánto NPSH pide la bomba?'; },
      opciones: ['Lo mismo', 'Cerca del doble', 'Cuatro veces o más'],
      instruccion: 'Escoja 3500 r/min y mire el NPSH3 en el número de la izquierda.',
      cumple: function (st) { return st.N0 === 3500; },
      correcta: function (rn, rb) { if (!rn.op || !rb.op) return 2; var q = rn.npsh3 / rb.npsh3; return q < 1.3 ? 0 : q < 3 ? 1 : 2; },
      explica: function (rn, rb) {
        if (!rn.op || !rb.op) return 'El NPSH3 va más o menos con el cuadrado de la velocidad.';
        return 'Pide ' + Hu(rn.npsh3) + ', ' + num(rn.npsh3 / rb.npsh3, 1) + ' veces más. El NPSH3 va más o menos con el cuadrado de la velocidad, y además el punto de operación se corre a ' + Qu(rn.op.Q) + ', donde el ojo recibe más caudal. ' + (rn.npsha < rn.npshReq ? 'El margen queda corto: ' + Hu(rn.margin) + ', y la regla del libro pide ' + Hu(rn.npshReq - rn.npsh3) + '.' : 'Aquí todavía cumple la regla del margen: sobran ' + Hu(rn.margin) + '.');
      }
    },
    figuras: [figLienzo('Las burbujas'), { titulo: 'La succión', alt: 'El NPSH de la bomba contra el caudal y la presión dentro de la bomba.', vistas: [NPSHQ, PRESION] }],
    calculo: function (r) {
      var pf = r.pf, s = r.s, pasos = [];
      if (r.op) {
        var pw = r.pw, qw = r.op.q1 / r.hi.CQ, c1 = qw / pw.A1, w1 = c1 * c1 + pw.u1 * pw.u1, x = qw / pw.Qsf, f = 1 + 0.3 * Math.pow(Math.max(0, 0.6 - x) / 0.6, 2);
        pasos.push({ titulo: 'El NPSH que pide la bomba',
          texto: 'El fabricante mide el NPSH3: el NPSH con el que la cabeza cae 3 %. El explorador lo estima con la velocidad en el ojo y la relativa en el borde de ataque, y lo sube un poco a caudal muy bajo.',
          ec: '\\mathrm{NPSH_3} = \\frac{1{,}1\\,c_1^2 + 0{,}22\\,w_1^2}{2g}\\left[1 + 0{,}3\\left(\\frac{0{,}6 - Q/Q_{sf}}{0{,}6}\\right)^2\\right]',
          num: 'c_1 = ' + kn(c1, 2) + '\\ \\mathrm{m/s},\\quad w_1^2 = c_1^2 + u_1^2 = ' + kn(w1, 1) + '\\ \\mathrm{m^2/s^2} \\\\ \\mathrm{NPSH_3} = \\frac{1{,}1\\times ' + kn(c1 * c1, 3) + ' + 0{,}22\\times ' + kn(w1, 1) + '}{2\\times 9{,}81}\\times ' + kn(f, 3) + ' = ' + kn(r.npsh3, 3) + '\\ \\mathrm{m}',
          fuente: 'Es la forma de Gülich con coeficientes del explorador; el corchete solo cuenta por debajo del 60 % del caudal sin choque del impulsor, Q<sub>sf</sub>. La curva del modelo es más plana que la de una bomba real, que cavita algo antes.',
          libro: L('sec-bombas-npsh', 'Libro, sección 11.9') });
        pasos.push({ titulo: 'El inicio de las burbujas',
          texto: 'En el NPSH3 la bomba ya cavita, tanto que pierde cabeza. Las burbujas aparecen mucho antes: según el libro, en un diseño normal las primeras se ven con un NPSH entre 4 y 6 veces el NPSH3. Para dibujarlas, en la figura y en el lienzo de la bomba por dentro, el explorador las hace nacer más tarde, por debajo de 1,3 veces el NPSH3, para que se vean solo cerca de la cavitación que cuesta cabeza.',
          ec: '\\mathrm{NPSH}_i \\approx (4\\ \\text{a}\\ 6)\\,\\mathrm{NPSH_3}\\ \\text{(libro)} \\qquad \\mathrm{NPSH}_i = 1{,}3\\,\\mathrm{NPSH_3}\\ \\text{(dibujo del explorador)}',
          num: '4\\times ' + kn(r.npsh3, 3) + ' = ' + kn(r.npshB, 2) + '\\ \\mathrm{m}\\ ' + (r.npsha >= r.npshB ? '\\le' : '>') + '\\ \\mathrm{NPSH_a} = ' + kn(r.npsha, 2) + '\\ \\mathrm{m} \\\\ 1{,}3\\times ' + kn(r.npsh3, 3) + ' = ' + kn(r.npshi, 2) + '\\ \\mathrm{m}\\ ' + (r.npsha >= r.npshi ? '\\le' : '>') + '\\ \\mathrm{NPSH_a}',
          res: r.npsha >= r.npshB ? 'Ni el libro espera burbujas aquí.' : r.npsha >= r.npshi ? 'Puede haber algunas burbujas, que la regla del margen acepta; el dibujo no las muestra.' : 'Hay burbujas, y el dibujo las muestra.',
          fuente: 'El intervalo de 4 a 6 es del libro; el factor de 1,3 es solo la regla de dibujo del explorador.',
          libro: L('sec-bombas-npsh', 'Libro, sección 11.9') });
        var rr = r.npsha / r.npsh3;
        pasos.push({ titulo: 'La cabeza que se pierde',
          texto: 'Por debajo del NPSH3 la cabeza se desploma. El explorador usa la definición del ensayo, 3 % en el NPSH3, y una curva que crece rápido por debajo y se apaga por encima.',
          ec: '\\frac{\\Delta H}{H} = \\begin{cases} 0{,}03\\,e^{-7(r-1)} & r \\ge 1 \\\\ 0{,}03 + 0{,}97\\,(1-r)^{0{,}8} & r < 1 \\end{cases} \\qquad r = \\frac{\\mathrm{NPSH_a}}{\\mathrm{NPSH_3}}',
          num: 'r = \\frac{' + kn(r.npsha, 2) + '}{' + kn(r.npsh3, 3) + '} = ' + kn(rr, 2) + ' \\;\\Rightarrow\\; \\frac{\\Delta H}{H} = ' + kn(100 * r.drop, 2) + '\\ \\%',
          fuente: 'El 3 % en r = 1 es la definición del NPSH3 (ANSI/HI 14.6); lo demás es una interpolación del explorador.',
          libro: L('sec-bombas-npsh', 'Libro, sección 11.9') });
        var pts = r.press.pts, pmin = pts[2].p;
        pasos.push({ titulo: 'La presión más baja',
          texto: 'El líquido se acelera en el ojo y rodea el borde de ataque de los álabes: ahí la presión llega a su mínimo de toda la instalación. Si baja de la presión de vapor, el líquido hierve, y las burbujas colapsan unos milímetros adelante, donde la presión sube.',
          ec: 'p_{\\text{mín}} = p_v + \\left(\\mathrm{NPSH_a} - 1{,}3\\,\\mathrm{NPSH_3}\\right)',
          num: 'p_{\\text{mín}} = ' + kn(r.press.pv, 3) + ' + (' + kn(r.npsha, 2) + ' - ' + kn(r.npshi, 2) + ') = ' + kn(pmin, 2) + '\\ \\mathrm{m}',
          res: pmin < r.press.pv ? 'Queda ' + Hu(r.press.pv - pmin) + ' bajo la presión de vapor: nacen burbujas.' : 'Queda ' + Hu(pmin - r.press.pv) + ' sobre la presión de vapor.',
          fuente: 'Las presiones dentro de la bomba son del explorador, en metros de líquido absolutos; nunca baja más que 5 cm bajo la del ojo.',
          libro: L('fig-presion', 'Libro, figura 11.7') });
      }
      var c = cruceCav(r);
      pasos.push({ titulo: 'El caudal en que empieza a cavitar',
        texto: 'El NPSH disponible baja con el caudal, porque crecen las pérdidas de la succión, y el NPSH3 sube. Donde se cruzan está el caudal máximo antes de cavitar.',
        ec: '\\mathrm{NPSH_a}(Q) = \\mathrm{NPSH_3}(Q)',
        num: c.Q === 0 ? '\\text{cavita en todo caudal}' : 'Q = ' + kn(c.Q * 3600, 1) + '\\ \\mathrm{m^3/h}' + (c.mas ? '\\ \\text{o más}' : ''),
        libro: L('fig-npsh-caudal', 'Libro, figura 11.8') });
      return { intro: 'La cavitación empieza donde la presión más baja de la bomba llega a la de vapor. El cálculo estima el NPSH que pide la bomba, cuándo nacen las burbujas, cuánta cabeza se pierde y en qué caudal empieza.', pasos: pasos,
        libro: [L('sec-bombas-npsh', 'Sección 11.9, Cavitación y NPSH'), L('fig-presion', 'Figura 11.7, la presión dentro de la bomba'), L('fig-npsh-caudal', 'Figura 11.8, el NPSH contra el caudal'), L('tbl-margenes', 'Tabla 11.11, márgenes de NPSH')] };
    }
  };

  /* ---------- 8. Los líquidos viscosos ---------- */
  var VISCOSO = {
    id: 'viscoso', titulo: 'Los líquidos viscosos', corto: 'Viscosos',
    pregunta: '¿Cuánto caudal, cabeza y eficiencia pierde la bomba con un líquido viscoso?',
    controles: ['fluid', 'T'], mas: ['pMu', 'cRho', 'cMuExp', 'cPv', 'D', 'N0'], datos: ['fluid', 'T'],
    info: function (r) { return 'Con el extracto cuenta su viscosidad; con «Otro», su densidad, viscosidad y presión de vapor. Las cuatro están en «Más ajustes».'; },
    kpis: function (r) {
      var hi = r.hi;
      return [
        { etiqueta: 'Parámetro B', valor: num(hi.B, 2), unidad: '', nota: !hi.on ? 'no se corrige, B ≤ 1' : hi.valid ? 'ANSI/HI 9.6.7 corrige' : 'fuera de la norma, B ≥ 40', alerta: hi.on && !hi.valid },
        { etiqueta: 'Eficiencia máxima', valor: num(100 * r.pf.eB, 1), unidad: '%', nota: 'con agua, ' + pct(r.pw.eB, 1) },
        { etiqueta: 'Potencia al freno', valor: r.op ? fp(r.Pshaft) : 'sin dato', unidad: lP(), nota: 'ν = ' + un(r.P.nu * 1e6, r.P.nu < 1e-5 ? 2 : 1, 'cSt') + ' · ρ = ' + un(r.P.rho, 0, 'kg/m³') }
      ];
    },
    veredicto: function (r) {
      var hi = r.hi, nom = nomFluido(r.s);
      if (!hi.on) return { alerta: false, html: 'Con ' + nom + ' (' + un(r.P.nu * 1e6, r.P.nu < 1e-5 ? 2 : 1, 'cSt') + '), B = ' + num(hi.B, 2) + ': la curva de agua del fabricante vale sin corregir.' };
      if (!hi.valid) return { alerta: true, html: 'Con ' + nom + ', B = <b>' + num(hi.B, 1) + '</b> pasa de 40: la norma no aplica y conviene una bomba de desplazamiento positivo.' };
      return { alerta: false, html: 'Con ' + nom + ', B = <b>' + num(hi.B, 2) + '</b>: el caudal del BEP baja al ' + pct(hi.CQ) + ' del de agua y la eficiencia al ' + pct(hi.Ce) + '.' };
    },
    prediccion: {
      base: { fluid: 'agua', T: 20 }, llevar: { fluid: 'aceite', T: 20 },
      pregunta: function (rb) { return 'Con agua, la eficiencia máxima del impulsor de ' + num(rb.D * 1000, 0) + ' mm es de ' + pct(rb.pf.eB, 1) + '. Con aceite ISO VG 32 a 20 °C, unas cien veces más viscoso, ¿cuánta eficiencia pierde?'; },
      opciones: ['Menos del 15 %', 'Entre 15 y 50 %', 'Más de la mitad'],
      instruccion: 'Escoja el aceite, deje la temperatura en 20 °C y mire el número del centro.',
      cumple: function (st) { return st.fluid === 'aceite' && Math.abs(st.T - 20) < 1e-6; },
      correcta: function (rn, rb) { var p = 1 - rn.pf.eB / rb.pf.eB; return p < 0.15 ? 0 : p > 0.5 ? 2 : 1; },
      explica: function (rn, rb) {
        return 'Baja a ' + pct(rn.pf.eB, 1) + ': pierde el ' + pct(1 - rn.pf.eB / rb.pf.eB) + '. Con ' + un(rn.P.nu * 1e6, 0, 'cSt') + ', B = ' + num(rn.hi.B, 2) + ', y la norma multiplica la eficiencia por ' + num(rn.hi.Ce, 3) + ' y el caudal y la cabeza del BEP por ' + num(rn.hi.CQ, 3) + '. La fricción de disco entre el impulsor y la carcasa crece con la viscosidad y se vuelve la pérdida que manda.';
      }
    },
    figuras: [VISC, CORR],
    calculo: function (r) {
      var hi = r.hi, pw = r.pw, pf = r.pf, P = r.P, nu = P.nu * 1e6, Qh = pw.qB * 3600, pasos = [];
      pasos.push({ titulo: 'La viscosidad del líquido',
        texto: 'La norma pide la viscosidad cinemática, la dinámica dividida por la densidad, en centistokes.',
        ec: '\\nu = \\frac{\\mu}{\\rho}',
        num: '\\nu = \\frac{' + kn(P.mu * 1000, P.mu < 0.01 ? 3 : 1) + '\\times10^{-3}}{' + kn(P.rho, 1) + '} = ' + kn(nu, nu < 10 ? 2 : 1) + '\\ \\mathrm{cSt}',
        fuente: { agua: 'El agua, con la viscosidad de IAPWS 2008, del mismo paquete que usa el libro.', etanol: 'El etanol, que el libro no trae, con la viscosidad de Andrade del explorador.', aceite: 'El aceite ISO VG 32: 32 cSt a 40 °C, llevado a otras temperaturas con la ecuación de Walther (ASTM D341).', extracto: 'El extracto, con la viscosidad de referencia que usted fija: mídala en el laboratorio.', custom: 'El líquido «otro», con la viscosidad que usted dio.' }[r.fl.id] || '',
        libro: L('exm-viscoso', 'Libro, ejemplo 11.14') });
      pasos.push({ titulo: 'El parámetro B',
        texto: 'El método parte del punto de máxima eficiencia de la bomba con agua y calcula un parámetro B, en las unidades de la norma. Si B no pasa de 1, no se corrige nada.',
        ec: 'B = 16{,}5\\,\\frac{\\nu^{0{,}5}\\,H_{BEP}^{0{,}0625}}{Q_{BEP}^{0{,}375}\\,N^{0{,}25}}',
        num: 'B = 16{,}5\\,\\frac{' + kn(nu, 2) + '^{0{,}5}\\times ' + kn(pw.hB, 2) + '^{0{,}0625}}{' + kn(Qh, 2) + '^{0{,}375}\\times ' + kn(pw.N, 0) + '^{0{,}25}} = ' + kn(hi.B, 3),
        fuente: 'Con ν en cSt, H en m, Q en m³/h y N en r/min; es la versión de 2004 de ANSI/HI 9.6.7, la misma de ISO/TR 17766.',
        libro: L('eq-hi-viscosidad', 'Libro, ecuación 11.28') });
      if (hi.on) {
        var Bc = Math.min(hi.B, 40), lg = Math.log10(Bc);
        pasos.push({ titulo: 'Los factores de corrección',
          texto: 'Con B salen los factores del caudal y de la eficiencia; el de la cabeza depende del caudal y en el punto de máxima eficiencia es igual al del caudal.' + (hi.B > 40 ? ' Con B mayor que 40 los factores se calculan con 40 y son muy inciertos.' : ''),
          ec: 'C_Q = 2{,}71^{-0{,}165\\,(\\log B)^{3{,}15}} \\qquad C_\\eta = B^{-0{,}0547\\,B^{0{,}69}} \\qquad C_H = 1 - (1 - C_Q)\\left(\\frac{Q_w}{Q_{BEP}}\\right)^{0{,}75}',
          num: 'C_Q = 2{,}71^{-0{,}165\\times ' + kn(lg, 3) + '^{3{,}15}} = ' + kn(hi.CQ, 3) + ' \\\\ C_\\eta = ' + kn(Bc, 2) + '^{-0{,}0547\\times ' + kn(Bc, 2) + '^{0{,}69}} = ' + kn(hi.Ce, 3),
          libro: L('eq-hi-viscosidad', 'Libro, ecuación 11.28') });
        pasos.push({ titulo: 'El punto de máxima eficiencia con el líquido',
          texto: 'Cada punto de la curva de agua se traslada: el caudal se multiplica por C<sub>Q</sub>, la cabeza por C<sub>H</sub> y la eficiencia por C<sub>η</sub>. La potencia sale de la ecuación de la potencia al eje con la densidad del líquido.',
          ec: 'Q = C_Q\\,Q_w \\qquad H = C_H\\,H_w \\qquad \\eta = C_\\eta\\,\\eta_w \\qquad P_{eje} = \\frac{\\rho g Q_w H_w C_Q^2}{\\eta_w C_\\eta}',
          num: 'Q_{BEP} = ' + kn(hi.CQ, 3) + '\\times ' + kn(Qh, 2) + ' = ' + kn(pf.qB * 3600, 2) + '\\ \\mathrm{m^3/h},\\quad H_{BEP} = ' + kn(pf.hB, 2) + '\\ \\mathrm{m} \\\\ \\eta_{BEP} = ' + kn(hi.Ce, 3) + '\\times ' + kn(100 * pw.eB, 1) + ' = ' + kn(100 * pf.eB, 1) + '\\ \\% \\\\ P_{eje} = ' + kn(pf.P(pf.qB) / 1000, 3) + '\\ \\mathrm{kW}\\ \\text{(con agua, ' + kn(pw.P(pw.qB) / 1000, 3) + ')}',
          res: 'La bomba mueve ' + pct(1 - hi.CQ) + ' menos caudal con ' + pct(1 - hi.CHb) + ' menos cabeza, y pide ' + (pf.P(pf.qB) > pw.P(pw.qB) ? pct(pf.P(pf.qB) / pw.P(pw.qB) - 1) + ' más' : pct(1 - pf.P(pf.qB) / pw.P(pw.qB)) + ' menos') + ' de potencia.',
          libro: L('exm-viscoso', 'Libro, ejemplo 11.14') });
      }
      return { intro: 'Con un líquido viscoso la bomba pierde caudal, cabeza y sobre todo eficiencia. El cálculo corrige la curva de agua con el método de la norma ANSI/HI 9.6.7.', pasos: pasos,
        libro: [L('sec-bombas-otros-liquidos', 'Sección 11.10, Líquidos que no son agua'), L('exm-viscoso', 'Ejemplo 11.14, la bomba del caso con aceite'), L('fig-viscoso', 'Figura 11.10, la bomba con agua y con aceite')] };
    }
  };

  /* ---------- 9. La selección ---------- */
  var SELECCION = {
    id: 'seleccion', titulo: 'La selección', corto: 'Selección',
    pregunta: '¿Sirve esta bomba para el servicio, y con qué motor?',
    controles: ['imotor', 'aire', 'FS'], mas: ['alt', 'casing', 'D', 'N0', 'T'], datos: ['imotor', 'aire', 'alt'],
    kpis: function (r) {
      return [
        { etiqueta: 'Motor instalado', valor: num(r.motor, decMotor(r.motor)), unidad: 'kW', nota: r.motorMin ? 'da ' + kW2(r.motorSitio) + ' aquí · la regla pide ' + kW(r.motorMin) : 'ninguno de la tabla alcanza', alerta: !r.motorMin || !r.motorOk },
        { etiqueta: 'Potencia eléctrica', valor: r.op ? fp(r.Pelec) : 'sin dato', unidad: lP(), nota: 'la que se toma de la red' },
        { etiqueta: 'Energía al año', valor: r.op ? num(r.Pelec * 8000, 0) : 'sin dato', unidad: 'kWh', nota: 'en 8000 h' }
      ];
    },
    veredicto: function (r) {
      var L2 = chequeo(r), malos = L2.filter(function (q) { return q.sev === 'w' || q.sev === 'c'; }), c = L2.filter(function (q) { return q.sev === 'c'; });
      if (c.length) return { alerta: true, html: 'Así no sirve: no se cumple <b>«' + c[0].txt + '»</b>' + (c.length > 1 ? ' ni ' + (c.length - 1) + ' punto' + (c.length > 2 ? 's' : '') + ' más de la lista.' : '.') };
      if (malos.length) return { alerta: false, html: 'Sirve, con <b>' + malos.length + ' aviso' + (malos.length > 1 ? 's' : '') + '</b> en la lista' + (malos.length > 1 ? '; el primero' : '') + ': «' + malos[0].txt + '».' };
      return { alerta: false, html: 'El punto cae en la ventana, sobra NPSH y el motor de ' + kW(r.motor) + ' no se sobrecarga en toda la curva: es una <b>selección sana</b>.' };
    },
    prediccion: {
      base: { T: 25 }, llevar: { T: 90 },
      pregunta: function (rb) { return 'Con agua a 25 °C la lista está toda en orden. Si el agua llega a 90 °C, ¿sigue siendo una selección sana?'; },
      opciones: ['Sí, sigue sana', 'Queda con avisos', 'Deja de servir'],
      instruccion: 'Lleve la temperatura de bombeo a 90 °C en «Más ajustes» y revise la lista.',
      cumple: function (st) { return Math.abs(st.T - 90) < 1e-6; },
      correcta: function (rn) { return { ok: 0, w: 1, c: 2 }[peor(rn)]; },
      explica: function (rn) {
        if (!rn.op) return 'A 90 °C la bomba ya no tiene punto de operación sano.';
        var perry = Math.max(rn.npsh3 + 1.5, 1.35 * rn.npsh3);
        return 'El NPSH disponible baja a ' + Hu(rn.npsha) + ' contra ' + Hu(rn.npsh3) + ' de NPSH3: ' + (rn.npsha >= rn.npshReq ? 'todavía cumple la regla del margen del libro, ' + Hu(rn.npshReq) : 'ya no cumple la regla del margen del libro, ' + Hu(rn.npshReq)) + (rn.npsha < perry ? ', pero no el margen de Perry, que pediría ' + Hu(perry) : '') + ', y queda bajo las ' + Hu(rn.npshB) + ' (4 NPSH3) desde las que el libro espera las primeras burbujas. Los 2 m de succión inundada salvan la instalación, y cerca de la ebullición cada grado cuenta.';
      }
    },
    figuras: [CHEQUEO, MOTOR],
    calculo: function (r) {
      var s = r.s, nP = r.nP || 1, pw = r.pw, pasos = [];
      pasos.push(pasoMotor(r, true));
      if (r.op) pasos.push({ titulo: 'La potencia eléctrica y la energía',
        texto: 'De la red se toma la potencia al freno dividida por la eficiencia del motor. En 8000 horas al año se vuelve la cifra que domina lo que cuesta la bomba en su vida.',
        ec: 'P_e = \\frac{P_{eje}}{\\eta_{mot}} \\qquad E = P_e\\,t',
        num: 'P_e = \\frac{' + kn(r.Pshaft, 3) + '}{' + kn(r.etaM, 3) + '} = ' + kn(r.Pelec, 3) + '\\ \\mathrm{kW} \\qquad E = ' + kn(r.Pelec, 3) + '\\times 8000 = ' + kn(r.Pelec * 8000, 0) + '\\ \\mathrm{kWh}',
        fuente: 'La eficiencia es la de la tabla 11.20 del libro, interpolada en la potencia de placa del motor instalado: ' + pct(r.etaM, 1) + ' para el de ' + kW(r.motor) + '. Uno de eficiencia premium haría entre 3 y 8 % mejor.',
        libro: L('eq-potencia-electrica', 'Libro, ecuación 11.6') });
      pasos.push({ titulo: 'La velocidad específica',
        texto: 'La velocidad específica no cambia entre impulsores semejantes y dice qué forma tiene el impulsor. Se evalúa en el punto de máxima eficiencia, con agua.',
        ec: 'n_q = \\frac{N\\sqrt{Q}}{H^{3/4}}',
        num: 'n_q = \\frac{' + kn(r.N, 0) + '\\sqrt{' + kn(pw.qB * 3600, 2) + '/3600}}{' + kn(pw.hB, 2) + '^{0{,}75}} = ' + kn(r.nq, 1) + ' \\qquad N_s = ' + kn(r.NsUS, 0),
        res: r.nq < 30 ? 'Es una radial de impulsor angosto, en la zona donde la eficiencia cae rápido.' : 'Es una radial.',
        fuente: 'N<sub>s</sub>, en gpm, pies y r/min, es la forma que se usa en Estados Unidos: unas 51,6 veces n<sub>q</sub>.',
        libro: L('eq-nq', 'Libro, ecuación 11.13') });
      pasos.push({ titulo: 'El modelo de la bomba',
        texto: 'Todo lo anterior sale de una bomba radial de una etapa construida con la ecuación de Euler y el deslizamiento de Wiesner, 6 álabes a 27°, con pérdidas por fricción, por choque a la entrada, por fugas en los anillos, por fricción de disco, mecánicas y por recirculación a caudal bajo. Está calibrada para portarse como una bomba de catálogo: eficiencia máxima entre 70 y 76 %, cabeza a caudal cero entre 1,1 y 1,2 veces la del punto de máxima eficiencia y potencia a caudal cero cerca del 45 % de la de ese punto. Las tres carcasas son semejantes. Es un modelo para aprender: un diseño de verdad se hace con las curvas del fabricante.',
        libro: L('sec-bombas-seleccion', 'Libro, sección 11.13') });
      return { intro: 'La selección junta todo lo de las otras escenas: el punto en su ventana, el NPSH con margen, la viscosidad, el motor que no se sobrecarga y la energía que se paga. El cálculo revisa el motor instalado contra la regla y resume lo que se revisa.', pasos: pasos,
        libro: [L('sec-bombas-seleccion', 'Sección 11.13, La selección de una bomba'), L('exm-seleccion', 'Ejemplo 11.10, la revisión del caso'), L('tbl-reglas', 'Tabla 11.20, reglas prácticas'), L('tbl-tipos', 'Tabla 11.5, tipos de bomba según n<sub>q</sub>')] };
    }
  };

  /* ================= El explorador ================= */
  XL.explorador({
    id: 'bombas',
    nombre: 'Explorador de bombas centrífugas',
    capitulo: '11',
    curso: 'POU · 2027-10',
    limpiar: ['pou-bombas:'],
    modelo: { caso: M.CASO, calcular: M.calcular, ajustar: ajustar },
    libro: { capitulo: 'bombas.html', pie: 'El modelo es el del capítulo 11 del libro.' },
    textos: { configuraciones: 'Al cargar una, el sistema vuelve al caso del libro con los cambios de la tarjeta. Las que no fijan el líquido conservan el que usted tiene escogido. Los resultados de cada tarjeta salen del mismo modelo.' },
    // las tarjetas que no fijan el líquido lo conservan, con su temperatura y sus propiedades
    conserva: ['fluid', 'T', 'pMu', 'cRho', 'cMuExp', 'cPv'],
    preferencias: [{ clave: 'u', etiqueta: 'Unidades', opciones: [{ valor: 'si', texto: 'm³/h · m' }, { valor: 'us', texto: 'gpm · pie' }] }],
    controles: CONTROLES,
    configuraciones: CONFIGURACIONES,
    alCambiar: function (r, st) { casAntes = st.casing; },
    partes: [
      { titulo: 'La bomba y su línea', escenas: [INSTALACION, IMPULSOR, CARTA] },
      { titulo: 'Regulación y arreglos', escenas: [REGULACION, ARREGLO] },
      { titulo: 'La succión', escenas: [NPSH, CAVITACION] },
      { titulo: 'El servicio', escenas: [VISCOSO, SELECCION] }
    ]
  });
})();
export default def;
