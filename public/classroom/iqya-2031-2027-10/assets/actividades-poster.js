/* Las animaciones por pasos y los botones de la presentación «Comunicación visual y póster» de 2027-10: la figura que se
   limpia hasta quedar como va en el póster, el póster de 90 × 120 cm que se arma por bloques, los «Después» que se
   destapan y la prueba de los cinco segundos. La temperatura del calderín sale del modelo del capítulo 35 del libro, y los
   bloques del póster van dibujados en centímetros. Corren con el motor de /classroom/estilo-libro/actividades/. */
(function () {
  'use strict';
  var D = ZB.dib, K = D.col, s = ZB.s, ver = D.ver, TR = ZB.tramo;
  var AZ = K.azul, OL = K.oliva, RO = K.alerta, GR = K.guia;
  var T = {"platos": [71.7, 82.68, 90.29, 96.2, 101.07, 105.23, 108.88, 112.14, 115.08, 117.78, 120.26, 122.57, 124.73, 126.76, 128.68, 130.5], "aleatorio": [71.7, 75.15, 78.16, 80.84, 83.26, 85.47, 87.5, 89.39, 91.16, 92.81, 94.37, 95.84, 97.24, 98.58, 99.85, 101.07], "estructurado": [71.7, 73.49, 75.15, 76.7, 78.16, 79.54, 80.84, 82.08, 83.26, 84.39, 85.47, 86.51, 87.5, 88.47, 89.39, 90.29]};                                  // temperatura del calderín con 1 a 16 etapas, °C
  var POSTER = {"P": {"pliego": "<rect x=\"0\" y=\"0\" width=\"90\" height=\"120\" fill=\"#FFFFFF\" stroke=\"#19222F\" stroke-width=\"0.35\"/>", "titulo": "<text x=\"4\" y=\"8.2\" text-anchor=\"start\" style=\"font-size:3.5px;font-weight:700;fill:#19222F\">Aceite de cítricos rico en oxigenados</text><text x=\"4\" y=\"12.2\" text-anchor=\"start\" style=\"font-size:3.5px;font-weight:700;fill:#19222F\">50 kg por día</text><rect x=\"4\" y=\"14.6\" width=\"46\" height=\"0.7\" fill=\"#C3CBD3\" stroke=\"none\" stroke-width=\"1.6\"/>", "problema": "<text x=\"4\" y=\"21.2\" text-anchor=\"start\" style=\"font-size:1.7px;font-weight:700;fill:#19222F\">El problema</text><rect x=\"4\" y=\"22.9\" width=\"82\" height=\"0.62\" fill=\"#C3CBD3\" stroke=\"none\" stroke-width=\"1.6\"/><rect x=\"4\" y=\"24.3\" width=\"82\" height=\"0.62\" fill=\"#C3CBD3\" stroke=\"none\" stroke-width=\"1.6\"/><rect x=\"4\" y=\"25.7\" width=\"51\" height=\"0.62\" fill=\"#C3CBD3\" stroke=\"none\" stroke-width=\"1.6\"/>", "proceso": "<text x=\"4\" y=\"31.6\" text-anchor=\"start\" style=\"font-size:1.7px;font-weight:700;fill:#19222F\">El proceso</text><path d=\"M6 41.6L17.65 41.6\" fill=\"none\" stroke=\"#19222F\" stroke-width=\"0.42\"/><path d=\"M19.00 41.60L17.65 40.98L17.65 42.22Z\" fill=\"#19222F\"/><rect x=\"19\" y=\"39\" width=\"12\" height=\"5.2\" fill=\"#FFFFFF\" stroke=\"#19222F\" stroke-width=\"0.32\"/><path d=\"M31 41.6L39.65 41.6\" fill=\"none\" stroke=\"#19222F\" stroke-width=\"0.42\"/><path d=\"M41.00 41.60L39.65 40.98L39.65 42.22Z\" fill=\"#19222F\"/><rect x=\"41\" y=\"39\" width=\"12\" height=\"5.2\" fill=\"#FFFFFF\" stroke=\"#19222F\" stroke-width=\"0.32\"/><path d=\"M53 41.6L61.65 41.6\" fill=\"none\" stroke=\"#19222F\" stroke-width=\"0.42\"/><path d=\"M63.00 41.60L61.65 40.98L61.65 42.22Z\" fill=\"#19222F\"/><rect x=\"63\" y=\"39\" width=\"14\" height=\"5.2\" fill=\"#FFFFFF\" stroke=\"#19222F\" stroke-width=\"0.32\"/><path d=\"M70 44.2L70 48.25\" fill=\"none\" stroke=\"#19222F\" stroke-width=\"0.42\"/><path d=\"M70.00 49.60L70.62 48.25L69.38 48.25Z\" fill=\"#19222F\"/><rect x=\"63\" y=\"49.6\" width=\"14\" height=\"5.2\" fill=\"#FFFFFF\" stroke=\"#19222F\" stroke-width=\"0.32\"/><path d=\"M63 52.2L54.35 52.2\" fill=\"none\" stroke=\"#19222F\" stroke-width=\"0.42\"/><path d=\"M53.00 52.20L54.35 52.82L54.35 51.58Z\" fill=\"#19222F\"/><rect x=\"39\" y=\"49.6\" width=\"14\" height=\"5.2\" fill=\"#FFFFFF\" stroke=\"#19222F\" stroke-width=\"0.32\"/><path d=\"M47 35L47 37.65\" fill=\"none\" stroke=\"#8A96A3\" stroke-width=\"0.3\"/><path d=\"M47.00 39.00L47.62 37.65L46.38 37.65Z\" fill=\"#8A96A3\"/><path d=\"M47 44.2L47 46.25\" fill=\"none\" stroke=\"#8A96A3\" stroke-width=\"0.3\"/><path d=\"M47.00 47.60L47.62 46.25L46.38 46.25Z\" fill=\"#8A96A3\"/><path d=\"M70 39L70 36.35\" fill=\"none\" stroke=\"#8A96A3\" stroke-width=\"0.3\"/><path d=\"M70.00 35.00L69.38 36.35L70.62 36.35Z\" fill=\"#8A96A3\"/><path d=\"M39 51L25.35 51\" fill=\"none\" stroke=\"#8A96A3\" stroke-width=\"0.42\"/><path d=\"M24.00 51.00L25.35 51.62L25.35 50.38Z\" fill=\"#8A96A3\"/><path d=\"M39 53.8L25.35 53.8\" fill=\"none\" stroke=\"#2E5E9E\" stroke-width=\"0.62\"/><path d=\"M24.00 53.80L25.35 54.42L25.35 53.18Z\" fill=\"#2E5E9E\"/><rect x=\"20.8\" y=\"41.2\" width=\"8.4\" height=\"0.8\" fill=\"#C3CBD3\" stroke=\"none\" stroke-width=\"1.6\"/><rect x=\"42.8\" y=\"41.2\" width=\"8.4\" height=\"0.8\" fill=\"#C3CBD3\" stroke=\"none\" stroke-width=\"1.6\"/><rect x=\"65\" y=\"41.2\" width=\"10\" height=\"0.8\" fill=\"#C3CBD3\" stroke=\"none\" stroke-width=\"1.6\"/><rect x=\"65\" y=\"51.8\" width=\"10\" height=\"0.8\" fill=\"#C3CBD3\" stroke=\"none\" stroke-width=\"1.6\"/><rect x=\"41\" y=\"51.8\" width=\"10\" height=\"0.8\" fill=\"#C3CBD3\" stroke=\"none\" stroke-width=\"1.6\"/><rect x=\"6\" y=\"39\" width=\"9\" height=\"0.8\" fill=\"#C3CBD3\" stroke=\"none\" stroke-width=\"1.6\"/><rect x=\"48.6\" y=\"36.4\" width=\"7\" height=\"0.8\" fill=\"#C3CBD3\" stroke=\"none\" stroke-width=\"1.6\"/><rect x=\"71.6\" y=\"36.4\" width=\"9\" height=\"0.8\" fill=\"#C3CBD3\" stroke=\"none\" stroke-width=\"1.6\"/><rect x=\"14.5\" y=\"50.6\" width=\"7.5\" height=\"0.8\" fill=\"#C3CBD3\" stroke=\"none\" stroke-width=\"1.6\"/><rect x=\"11.5\" y=\"53.3\" width=\"10.5\" height=\"0.95\" fill=\"#2E5E9E\" stroke=\"none\" stroke-width=\"1.6\"/><rect x=\"4\" y=\"58.2\" width=\"82\" height=\"0.52\" fill=\"#DFE4E9\" stroke=\"none\" stroke-width=\"1.6\"/><rect x=\"4\" y=\"59.4\" width=\"44\" height=\"0.52\" fill=\"#DFE4E9\" stroke=\"none\" stroke-width=\"1.6\"/>", "lote": "<text x=\"4\" y=\"65.4\" text-anchor=\"start\" style=\"font-size:1.7px;font-weight:700;fill:#19222F\">El tiempo del lote</text><path d=\"M8 68L8 86.6\" fill=\"none\" stroke=\"#AEB8C2\" stroke-width=\"0.22\"/><path d=\"M8 86.6L42 86.6\" fill=\"none\" stroke=\"#AEB8C2\" stroke-width=\"0.22\"/><path d=\"M8.0 86.6L13.7 86.6L13.9 86.2L14.8 85.0L15.7 83.8L16.5 82.7L17.4 81.8L18.2 80.8L19.1 80.0L19.9 79.2L20.8 78.4L21.6 77.7L22.4 77.1L23.3 76.5L24.1 75.9L25.0 75.4L25.9 74.9L26.7 74.4L27.6 74.0L28.4 73.6L29.2 73.2L30.1 72.8L30.9 72.5L31.8 72.2L32.6 71.9L33.5 71.7L34.4 71.4L35.2 71.2L36.0 71.0L36.9 70.8L37.8 70.6L38.6 70.4L39.5 70.3L40.3 70.1L41.1 70.0L42.0 69.8\" fill=\"none\" stroke=\"#2E5E9E\" stroke-width=\"0.7\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M26.5158 74.4914L26.5158 86.6\" fill=\"none\" stroke=\"#8A96A3\" stroke-width=\"0.24\" stroke-dasharray=\".8 .6\"/><circle cx=\"26.5\" cy=\"74.5\" r=\"1.05\" fill=\"#FFF500\" stroke=\"#19222F\" stroke-width=\"0.3\"/><text x=\"28.1158\" y=\"77.4914\" text-anchor=\"start\" style=\"font-size:1.25px;font-weight:700;fill:#19222F\">131 min, 65 %</text><rect x=\"4\" y=\"90.2\" width=\"39.5\" height=\"0.52\" fill=\"#DFE4E9\" stroke=\"none\" stroke-width=\"1.6\"/><rect x=\"4\" y=\"91.4\" width=\"39.5\" height=\"0.52\" fill=\"#DFE4E9\" stroke=\"none\" stroke-width=\"1.6\"/><rect x=\"4\" y=\"92.6\" width=\"22\" height=\"0.52\" fill=\"#DFE4E9\" stroke=\"none\" stroke-width=\"1.6\"/>", "interno": "<text x=\"46.5\" y=\"65.4\" text-anchor=\"start\" style=\"font-size:1.7px;font-weight:700;fill:#19222F\">El interno de la columna</text><path d=\"M50.5 68L50.5 86.6\" fill=\"none\" stroke=\"#AEB8C2\" stroke-width=\"0.22\"/><path d=\"M50.5 86.6L82 86.6\" fill=\"none\" stroke=\"#AEB8C2\" stroke-width=\"0.22\"/><path d=\"M50.5 79.625L82 79.625\" fill=\"none\" stroke=\"#19222F\" stroke-width=\"0.24\" stroke-dasharray=\".9 .6\"/><path d=\"M50.5 83.9L52.6 81.3L54.7 79.6L56.8 78.2L58.9 77.1L61.0 76.1L63.1 75.2L65.2 74.5L67.3 73.8L69.4 73.2L71.5 72.6L73.6 72.1L75.7 71.6L77.8 71.1L79.9 70.6L82.0 70.2\" fill=\"none\" stroke=\"#8A96A3\" stroke-width=\"0.7\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50.5 83.9L52.6 83.5L54.7 83.1L56.8 82.7L58.9 82.4L61.0 82.1L63.1 81.8L65.2 81.5L67.3 81.2L69.4 80.9L71.5 80.7L73.6 80.4L75.7 80.2L77.8 80.0L79.9 79.8L82.0 79.6\" fill=\"none\" stroke=\"#2E5E9E\" stroke-width=\"0.7\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"69.4\" cy=\"73.2\" r=\"0.95\" fill=\"#8A96A3\" stroke=\"#FFFFFF\" stroke-width=\"0.25\"/><circle cx=\"69.4\" cy=\"80.9\" r=\"0.95\" fill=\"#2E5E9E\" stroke=\"#FFFFFF\" stroke-width=\"0.25\"/><text x=\"68\" y=\"72.1661\" text-anchor=\"end\" style=\"font-size:1.25px;font-weight:700;fill:#525C64\">platos, 118 °C</text><text x=\"69.4\" y=\"83.9293\" text-anchor=\"middle\" style=\"font-size:1.25px;font-weight:700;fill:#2E5E9E\">empaque, 84 °C</text><rect x=\"46.5\" y=\"90.2\" width=\"39.5\" height=\"0.52\" fill=\"#DFE4E9\" stroke=\"none\" stroke-width=\"1.6\"/><rect x=\"46.5\" y=\"91.4\" width=\"39.5\" height=\"0.52\" fill=\"#DFE4E9\" stroke=\"none\" stroke-width=\"1.6\"/><rect x=\"46.5\" y=\"92.6\" width=\"22\" height=\"0.52\" fill=\"#DFE4E9\" stroke=\"none\" stroke-width=\"1.6\"/>", "balance": "<text x=\"4\" y=\"97.6\" text-anchor=\"start\" style=\"font-size:1.7px;font-weight:700;fill:#19222F\">El balance y el costo</text><text x=\"4\" y=\"101.6\" text-anchor=\"start\" style=\"font-size:2.6px;font-weight:700;fill:#19222F\">91 t</text><text x=\"4\" y=\"103.4\" text-anchor=\"start\" style=\"font-size:1.05px;font-weight:400;fill:#525C64\">cáscara</text><text x=\"17.5\" y=\"101.6\" text-anchor=\"start\" style=\"font-size:2.6px;font-weight:700;fill:#19222F\">38 t</text><text x=\"17.5\" y=\"103.4\" text-anchor=\"start\" style=\"font-size:1.05px;font-weight:400;fill:#525C64\">vapor</text><text x=\"31\" y=\"101.6\" text-anchor=\"start\" style=\"font-size:2.6px;font-weight:700;fill:#2E5E9E\">50 kg</text><text x=\"31\" y=\"103.4\" text-anchor=\"start\" style=\"font-size:1.05px;font-weight:400;fill:#525C64\">concentrado</text><rect x=\"4\" y=\"105.2\" width=\"39.5\" height=\"0.62\" fill=\"#C3CBD3\" stroke=\"none\" stroke-width=\"1.6\"/><rect x=\"4\" y=\"106.6\" width=\"30\" height=\"0.62\" fill=\"#C3CBD3\" stroke=\"none\" stroke-width=\"1.6\"/>", "limites": "<text x=\"46.5\" y=\"97.6\" text-anchor=\"start\" style=\"font-size:1.7px;font-weight:700;fill:#19222F\">Los límites del diseño</text><rect x=\"46.5\" y=\"99.3\" width=\"39.5\" height=\"0.62\" fill=\"#C3CBD3\" stroke=\"none\" stroke-width=\"1.6\"/><rect x=\"46.5\" y=\"100.85\" width=\"39.5\" height=\"0.62\" fill=\"#C3CBD3\" stroke=\"none\" stroke-width=\"1.6\"/><rect x=\"46.5\" y=\"102.4\" width=\"39.5\" height=\"0.62\" fill=\"#C3CBD3\" stroke=\"none\" stroke-width=\"1.6\"/><rect x=\"46.5\" y=\"103.95\" width=\"39.5\" height=\"0.62\" fill=\"#C3CBD3\" stroke=\"none\" stroke-width=\"1.6\"/><rect x=\"46.5\" y=\"105.5\" width=\"24\" height=\"0.62\" fill=\"#C3CBD3\" stroke=\"none\" stroke-width=\"1.6\"/>", "pie": "<path d=\"M4 109.6L86 109.6\" fill=\"none\" stroke=\"#AEB8C2\" stroke-width=\"0.2\"/><rect x=\"4\" y=\"111\" width=\"70\" height=\"0.5\" fill=\"#DFE4E9\" stroke=\"none\" stroke-width=\"1.6\"/><rect x=\"4\" y=\"112.2\" width=\"64\" height=\"0.5\" fill=\"#DFE4E9\" stroke=\"none\" stroke-width=\"1.6\"/><rect x=\"4\" y=\"114.4\" width=\"78\" height=\"0.5\" fill=\"#DFE4E9\" stroke=\"none\" stroke-width=\"1.6\"/>"}, "CAJA": {"titulo": [2.4, 3.4, 85.2, 13.4], "problema": [2.4, 18.2, 85.2, 9.4], "proceso": [2.4, 28.8, 85.2, 32.4], "lote": [2.4, 62.6, 42.2, 32], "interno": [45.2, 62.6, 42.4, 32], "balance": [2.4, 94.9, 42.2, 13.4], "limites": [45.2, 94.9, 42.4, 13.4], "pie": [2.4, 108.8, 85.2, 7.6]}};
  function grupo(p, op) { var g = s('g', {}, p); ver(g, op == null ? 1 : op); return g; }
  function mezcla(a, b, t) {
    var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), o = '#';
    [16, 8, 0].forEach(function (k) { var v = Math.round(((x >> k) & 255) + (((y >> k) & 255) - ((x >> k) & 255)) * t); o += ('0' + v.toString(16)).slice(-2); });
    return o;
  }
  function renglones(p, x, y, ls, o) { ls.forEach(function (q, i) { D.t(p, x, y + i * (o.sep || 20), q, o); }); }

  /* ---------- 1. De la hoja de cálculo al póster ---------- */
  var GX = 74, GY = 44, GW = 440, GH = 316;
  // Lo que cambia entre un paso y otro. ymin: donde empieza el eje; l: tamaño de la letra; c: paso de los colores de serie al azul y el gris
  var E = [
    { marco: 1, rejV: 1, rejH: 1, marcas: 1, ley: 1, nom: 0, alea: 1, c: 0, ymin: 0, lim: 0, l: 0, pie: 0 },
    { marco: 0, rejV: 1, rejH: 1, marcas: 1, ley: 1, nom: 0, alea: 1, c: 0, ymin: 0, lim: 0, l: 0, pie: 0 },
    { marco: 0, rejV: 0, rejH: 0.4, marcas: 0, ley: 1, nom: 0, alea: 1, c: 0, ymin: 0, lim: 0, l: 0, pie: 0 },
    { marco: 0, rejV: 0, rejH: 0.4, marcas: 0, ley: 0, nom: 1, alea: 1, c: 0, ymin: 0, lim: 0, l: 0, pie: 0 },
    { marco: 0, rejV: 0, rejH: 0.4, marcas: 0, ley: 0, nom: 1, alea: 0, c: 1, ymin: 0, lim: 0, l: 0, pie: 0 },
    { marco: 0, rejV: 0, rejH: 0, marcas: 0, ley: 0, nom: 1, alea: 0, c: 1, ymin: 60, lim: 1, l: 0, pie: 0 },
    { marco: 0, rejV: 0, rejH: 0, marcas: 0, ley: 0, nom: 1, alea: 0, c: 1, ymin: 60, lim: 1, l: 1, pie: 1 }
  ];
  function pinta(S, i, t) {
    var a = E[Math.max(0, i - 1)], b = E[i], u = TR(t, 0.05, 0.9), e = {};
    Object.keys(b).forEach(function (k) { e[k] = ZB.lerp(a[k], b[k], i ? u : 1); });
    var X = function (n) { return GX + (n - 1) / 15 * GW; }, Y = function (v) { return GY + GH - (v - e.ymin) / (140 - e.ymin) * GH; };
    ver(S.marco, e.marco); ver(S.rejV, e.rejV); ver(S.ley, e.ley); ver(S.tit, e.marco);
    S.ys.forEach(function (q) {
      var y = Y(q.v), dentro = y <= GY + GH + 0.5, grande = q.v % 30 === 0;
      q.li.setAttribute('d', 'M' + GX + ' ' + y + 'H' + (GX + GW)); ver(q.li, dentro && q.v > e.ymin + 0.5 ? e.rejH : 0);
      q.tx.setAttribute('y', y + 5 + 2.5 * e.l); q.tx.setAttribute('font-size', 13 + 10 * e.l);
      ver(q.tx, dentro ? (q.fin ? e.lim : 1 - e.lim) : 0);
    });
    S.xs.forEach(function (q) { q.tx.setAttribute('font-size', 13 + 10 * e.l); q.tx.setAttribute('y', GY + GH + 20 + 8 * e.l); ver(q.tx, q.fin ? 1 : 1 - e.lim); });
    ver(S.ejY1, 1 - e.lim); ver(S.ejY2, e.lim); ver(S.ejX1, 1 - e.lim); ver(S.ejX2, e.lim);
    S.ejY2.firstChild.setAttribute('font-size', 14 + 8 * e.l); S.ejX2.firstChild.setAttribute('font-size', 14 + 8 * e.l); S.ejX2.firstChild.setAttribute('y', GY + GH + 42 + 16 * e.l);
    S.ser.forEach(function (q) {
      var c = q.fin ? mezcla(q.c, q.fin, e.c) : q.c, op = q.k === 'aleatorio' ? e.alea : 1;
      q.cam.setAttribute('d', 'M' + T[q.k].map(function (v, j) { return X(j + 1).toFixed(1) + ' ' + Y(v).toFixed(1); }).join('L'));
      q.cam.setAttribute('stroke', c); q.cam.setAttribute('stroke-width', 2.2 + 3.4 * (q.k === 'aleatorio' ? 0 : e.c)); ver(q.cam, op);
      q.ma.forEach(function (m, j) { m.setAttribute('transform', 'translate(' + X(j + 1).toFixed(1) + ' ' + Y(T[q.k][j]).toFixed(1) + ')'); });
      ver(q.gm, e.marcas * op);
      q.nom.setAttribute('y', Y(T[q.k][15]) + 5); q.nom.setAttribute('fill', q.k === 'platos' ? mezcla(q.c, K.tinta2, e.c) : c);
      q.nom.setAttribute('font-size', 15 + 5 * e.l); ver(q.nom, e.nom * op);
      if (q.pt) {
        q.pt.setAttribute('cx', X(10)); q.pt.setAttribute('cy', Y(T[q.k][9])); q.pt.setAttribute('fill', c); ver(q.pt, e.lim);
        q.num.setAttribute('x', X(10) + (q.k === 'platos' ? -10 : 6)); q.num.setAttribute('y', Y(T[q.k][9]) + (q.k === 'platos' ? -12 : 24 + 8 * e.l)); q.num.setAttribute('font-size', 16 + 9 * e.l); ver(q.num, e.lim);
      }
    });
    S.lim.setAttribute('d', 'M' + GX + ' ' + Y(90) + 'H' + (GX + GW)); ver(S.lim, e.lim);
    S.limT.setAttribute('y', Y(90) - 8); S.limT.setAttribute('font-size', 14 + 8 * e.l); ver(S.limT, e.lim);
    ver(S.pie, e.pie);
  }
  ZB.animacion('limpieza', {
    vista: [0, 0, 680, 480],
    alt: 'La temperatura del calderín frente al número de etapas, primero como sale de una hoja de cálculo, con marco, fondo gris, rejilla, leyenda y tres colores, y al final como va en el póster: la curva de platos en gris y la de empaque estructurado en azul, con su nombre al lado, el límite de 90 °C y los dos valores con diez etapas, 118 y 84 °C.',
    montar: function (svg) {
      var S = { ys: [], xs: [], ser: [] };
      s('rect', { x: 0, y: 0, width: 680, height: 480, fill: K.blanco }, svg);
      S.marco = grupo(svg);
      s('rect', { x: 6, y: 6, width: 668, height: 416, fill: K.blanco, stroke: K.tinta, 'stroke-width': 2 }, S.marco);
      s('rect', { x: GX, y: GY, width: GW, height: GH, fill: '#DDE2E7', stroke: K.tinta, 'stroke-width': 1.6 }, S.marco);
      S.tit = grupo(svg); D.t(S.tit, GX + GW / 2, 31, 'T vs. N', { tam: 18, peso: 700, ancla: 'middle' });
      S.rejV = grupo(svg);
      for (var n = 1; n <= 16; n++) s('path', { d: 'M' + (GX + (n - 1) / 15 * GW) + ' ' + GY + 'v' + GH, stroke: K.guia, 'stroke-width': 1 }, S.rejV);
      [0, 20, 40, 60, 80, 100, 120, 140].forEach(function (v) { S.ys.push({ v: v, li: s('path', { fill: 'none', stroke: K.guia, 'stroke-width': 1 }, svg), tx: D.t(svg, GX - 9, 0, String(v), { ancla: 'end', color: K.tinta2 }) }); });
      [60, 90, 120].forEach(function (v) { S.ys.push({ v: v, fin: 1, li: s('path', {}, svg), tx: D.t(svg, GX - 9, 0, String(v), { ancla: 'end', color: K.tinta2 }) }); });
      for (n = 1; n <= 16; n++) S.xs.push({ fin: n === 1 || n === 10 || n === 16, tx: D.t(svg, GX + (n - 1) / 15 * GW, 0, String(n), { ancla: 'middle', color: K.tinta2 }) });
      s('path', { d: 'M' + GX + ' ' + GY + 'V' + (GY + GH) + 'H' + (GX + GW), fill: 'none', stroke: K.eje, 'stroke-width': 1.8 }, svg);
      function girado(txt) { var g = s('g', { transform: 'translate(24 ' + (GY + GH / 2) + ') rotate(-90)' }, svg); D.t(g, 0, 0, txt, { tam: 14, ancla: 'middle', color: K.tinta2 }); return g; }
      S.ejY1 = girado('T'); S.ejY2 = girado('calderín (°C)');
      S.ejX1 = grupo(svg); D.t(S.ejX1, GX + GW / 2, GY + GH + 42, 'N', { tam: 14, ancla: 'middle', color: K.tinta2 });
      S.ejX2 = grupo(svg); D.t(S.ejX2, GX + GW / 2, GY + GH + 42, 'etapas, contando el calderín', { tam: 14, ancla: 'middle', color: K.tinta2 });
      S.lim = s('path', { fill: 'none', stroke: K.tinta, 'stroke-width': 1.8, 'stroke-dasharray': '7 5' }, svg);
      [['platos', RO, GR, 'platos', 'Serie1'], ['aleatorio', OL, null, 'empaque aleatorio', 'Serie2'], ['estructurado', AZ, AZ, 'empaque', 'Serie3']].forEach(function (q, i) {
        var o = { k: q[0], c: q[1], fin: q[2] };
        o.cam = s('path', { fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg);
        o.gm = grupo(svg); o.ma = T[q[0]].map(function () { return i === 0 ? s('rect', { x: -4, y: -4, width: 8, height: 8, fill: q[1] }, o.gm) : i === 1 ? s('path', { d: 'M0 -5.5L5 4H-5Z', fill: q[1] }, o.gm) : s('circle', { r: 4.4, fill: q[1] }, o.gm); });
        o.nom = D.t(svg, GX + GW + 10, 0, q[3], { peso: 700 });
        if (q[2]) { o.pt = s('circle', { r: 8, stroke: K.blanco, 'stroke-width': 2.4 }, svg); o.num = D.t(svg, 0, 0, i ? '84' : '118', { peso: 700, ancla: i ? 'start' : 'end', color: i ? AZ : K.tinta2, halo: K.blanco }); }
        S.ser.push(o);
      });
      S.limT = D.t(svg, GX + GW * 0.40, 0, 'límite, 90', { ancla: 'middle' });
      S.ley = grupo(svg); s('rect', { x: GX + GW + 14, y: 150, width: 112, height: 88, fill: K.blanco, stroke: K.tinta, 'stroke-width': 1.4 }, S.ley);
      [['Serie1', RO], ['Serie2', OL], ['Serie3', AZ]].forEach(function (q, i) { s('path', { d: 'M' + (GX + GW + 24) + ' ' + (173 + i * 24) + 'h26', stroke: q[1], 'stroke-width': 2.4 }, S.ley); D.t(S.ley, GX + GW + 58, 178 + i * 24, q[0], { tam: 14 }); });
      S.pie = grupo(svg);
      renglones(S.pie, 14, 453, ['Con diez etapas y la cima a 15 mbar, el fondo hierve a 118 °C con platos y a 84 °C con empaque', 'estructurado. El aceite no debe pasar de 90 °C.'], { tam: 15.5, sep: 20 });
      pinta(S, 0, 1);
      return S;
    },
    pasos: [
      { texto: 'La figura como sale de una hoja de cálculo. Es la temperatura a la que hierve el residuo en el calderín, según las etapas de la columna, con tres internos. Casi nada de eso se sabe al mirarla.', dur: 1, ir: function (S) { pinta(S, 0, 1); } },
      { texto: 'Se quitan el marco, el fondo gris y el título, que repetía las letras de los ejes. La figura dice lo mismo que antes, así que no se devuelven.', dur: 1.8, ir: function (S, t) { pinta(S, 1, t); } },
      { texto: 'Salen también la rejilla vertical y los cuadros, triángulos y círculos de cada etapa: son cálculos de un modelo y van con línea. La rejilla horizontal queda, más clara.', dur: 1.8, ir: function (S, t) { pinta(S, 2, t); } },
      { texto: 'En lugar de «Serie1», «Serie2» y «Serie3», cada curva lleva su nombre al final. Ya no hay que ir a la leyenda y volver.', dur: 1.8, ir: function (S, t) { pinta(S, 3, t); } },
      { texto: 'El empaque aleatorio se compara en el documento y sale del póster. El interno que se escogió va en azul, con una línea gruesa, y los platos, en gris.', dur: 2, ir: function (S, t) { pinta(S, 4, t); } },
      { texto: 'Con el espacio que quedó se agrega lo que decide: el límite de 90 °C y la temperatura con diez etapas. Los ejes ya tienen magnitud y unidad, y el vertical va de 60 a 140 °C, que en una gráfica de líneas se puede.', dur: 2.4, ir: function (S, t) { pinta(S, 5, t); } },
      { texto: 'La letra crece hasta los 24 puntos del póster, el eje se queda con tres números, y el pie dice con qué condiciones se calculó y qué significan los dos valores.', dur: 2, ir: function (S, t) { pinta(S, 6, t); } }
    ]
  });

  /* ---------- 2. El póster por bloques ---------- */
  var ORD = ['titulo', 'problema', 'proceso', 'lote', 'interno', 'balance', 'limites', 'pie'];
  function arma(S, hasta, act, t) {                     // hasta: bloques ya puestos; act: los que entran en este paso
    var u = TR(t, 0, 0.6);
    ORD.forEach(function (k, i) { var a = act.indexOf(k) >= 0; ver(S.b[k], a ? u : i < hasta ? 1 : 0); ver(S.luz[k], a ? u : 0); });
    S.fi.forEach(function (g, i) { ver(g, i === S.paso ? TR(t, 0.1, 0.7) : 0); });
  }
  var FICHA = [
    ['El pliego', ['90 × 120 cm, vertical', 'márgenes de 4 cm', 'dos columnas de 40 cm']],
    ['Título', ['85 puntos o más', 'el producto y la capacidad', 'debajo, nombres y curso']],
    ['El problema', ['título de bloque: 48 puntos', 'texto: 28 puntos', 'dos frases']],
    ['El proceso', ['un cuarto del pliego', 'rótulos: 24 puntos', 'la figura principal']],
    ['Una decisión', ['figura, número y pie', 'pie: 24 puntos', 'el tiempo del lote']],
    ['Otra decisión', ['el interno de la columna', 'el mismo azul para', 'lo que se escogió']],
    ['El balance y el costo', ['pocos números, grandes', 'todos con la misma base:', 'aquí, un día']],
    ['Los límites', ['qué falta por medir', 'referencias', 'declaración de uso de IA']],
    ['El póster completo', ['unas 400 palabras', 'un color y grises', 'espacio en blanco']]
  ];
  ZB.animacion('poster', {
    vista: [0, 0, 660, 484],
    alt: 'Un póster vertical de 90 por 120 cm, dibujado a escala, que se arma por bloques: el título con el producto y la capacidad, el problema, el diagrama de flujo a todo el ancho, dos decisiones de diseño con su figura, el balance y el costo, los límites, y al final las referencias y la declaración de uso de inteligencia artificial. El texto corrido se muestra como renglones grises.',
    montar: function (svg) {
      var S = { b: {}, luz: {}, fi: [], paso: 0 };
      s('rect', { x: 0, y: 0, width: 660, height: 484, fill: K.papel }, svg);
      var g = s('g', { transform: 'translate(34 30) scale(3.72)' }, svg);
      g.innerHTML = POSTER.P.pliego;
      ORD.forEach(function (k) { var c = POSTER.CAJA[k]; S.luz[k] = grupo(g, 0); s('rect', { x: c[0], y: c[1], width: c[2], height: c[3], fill: K.amarillo, opacity: 0.32 }, S.luz[k]); });
      ORD.forEach(function (k) { S.b[k] = s('g', {}, g); S.b[k].innerHTML = POSTER.P[k]; });
      S.cota = grupo(svg);
      s('path', { d: 'M34 18H369M34 13V23M369 13V23M20 30V476M15 30H25M15 476H25', fill: 'none', stroke: K.tinta2, 'stroke-width': 1.2 }, S.cota);
      D.t(S.cota, 201, 14, '90 cm', { tam: 13, ancla: 'middle', color: K.tinta2, halo: K.papel });
      var v = s('g', { transform: 'translate(16 253) rotate(-90)' }, S.cota); D.t(v, 0, 0, '120 cm', { tam: 13, ancla: 'middle', color: K.tinta2, halo: K.papel });
      FICHA.forEach(function (f, i) {
        var h = grupo(svg, 0);
        s('rect', { x: 396, y: 150, width: 6, height: 128, fill: K.amarillo }, h);
        D.t(h, 416, 176, f[0], { tam: 21, peso: 700 });
        renglones(h, 416, 208, f[1], { tam: 16.5, sep: 25, color: K.tinta2 });
        S.fi.push(h);
      });
      return S;
    },
    pasos: [
      { texto: 'El pliego va vertical, de 90 por 120 cm. Este ejemplo lleva dos columnas: a 28 puntos, cada renglón tiene unas 90 letras; a todo el ancho tendría casi 200, y es fácil perderse al pasar al siguiente.', dur: 1.6, ir: function (S, t) { S.paso = 0; arma(S, 0, [], t); } },
      { texto: 'El título dice el producto y la capacidad, que es lo que alguien busca desde el pasillo. Debajo van los nombres y el curso.', dur: 1.6, ir: function (S, t) { S.paso = 1; arma(S, 0, ['titulo'], t); } },
      { texto: 'El problema va en dos frases: qué se hace hoy con la cáscara y qué propone la planta. Con ellas, quien no conoce el proyecto entiende lo que sigue.', dur: 1.6, ir: function (S, t) { S.paso = 2; arma(S, 1, ['problema'], t); } },
      { texto: 'El diagrama de flujo simplificado ocupa todo el ancho. Muestra el camino del aceite y ubica las decisiones que se explican debajo.', dur: 1.6, ir: function (S, t) { S.paso = 3; arma(S, 2, ['proceso'], t); } },
      { texto: 'La primera decisión del ejemplo es el tiempo del lote de arrastre. El bloque lleva el nombre del tema, su figura con el número marcado y un pie con lo que ese número significa.', dur: 1.6, ir: function (S, t) { S.paso = 4; arma(S, 3, ['lote'], t); } },
      { texto: 'La segunda es el interno de la columna, con la figura de la diapositiva anterior. Su equipo escoge las dos o tres decisiones que más cambiaron la planta.', dur: 1.6, ir: function (S, t) { S.paso = 5; arma(S, 4, ['interno'], t); } },
      { texto: 'El balance global cabe en pocos números: qué entra, qué sale y cuánto aceite rectificado queda. Al lado van el costo y el indicador con el que se decidió, el margen anual o el tiempo de recuperación.', dur: 1.6, ir: function (S, t) { S.paso = 6; arma(S, 5, ['balance'], t); } },
      { texto: 'Los límites dicen qué falta por medir y hasta dónde sirven los números. En el borde de abajo van las referencias que se citan y, en una línea, la declaración de uso de IA.', dur: 1.6, ir: function (S, t) { S.paso = 7; arma(S, 6, ['limites', 'pie'], t); } },
      { texto: 'El póster completo tiene unas 400 palabras, sin contar rótulos ni referencias. A 28 puntos ocupan cerca de una octava parte del pliego, y lo demás es para las figuras y el espacio en blanco.', dur: 1.6, ir: function (S, t) { S.paso = 8; arma(S, 8, [], t); } }
    ]
  });

  /* ---------- 3. Los botones: el «Después» que se destapa y la prueba de los cinco segundos ---------- */
  function listo(f) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', f); else f(); }
  listo(function () {
    // La barra espaciadora pulsa el botón y no pasa de diapositiva
    document.addEventListener('keydown', function (e) { if (e.key === ' ' && e.target.closest && e.target.closest('[data-destapa],[data-cinco]')) e.stopPropagation(); }, true);
    document.querySelectorAll('[data-destapa]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); var c = b.closest('[data-tapado]'); c.removeAttribute('data-tapado'); });
    });
    document.querySelectorAll('.cinco').forEach(function (c) {
      var reloj = 0;
      function estado(q) { c.setAttribute('data-estado', q); }
      c.querySelectorAll('[data-cinco]').forEach(function (b) {
        b.addEventListener('click', function (e) {
          e.stopPropagation(); clearTimeout(reloj);
          if (b.getAttribute('data-cinco') === 'ver') { estado('viendo'); reloj = setTimeout(function () { estado('preguntas'); }, 5000); } else estado('respuestas');
        });
      });
    });
  });
}());
