const salida = {};
/* El modelo de molienda y tamizado, con las ecuaciones, las correcciones y los datos del capítulo 7 del libro
   (herramientas/molienda-carbonato.py, que escribe el caso de la planta del carbonato). Todo el cálculo vive en
   compute(s), una función pura que no toca la página. Unidades: tamaños en µm, capacidad en t/h (tonelada métrica),
   energía en kWh/t, potencia en kW.
   · Energía: la ley de Bond (ecuación 7.3) con el índice de su tabla, por tonelada corta, pasado a tonelada métrica;
     en el molino de bolas, las correcciones de la tabla 7.1 (en seco, diámetro, alimentación gruesa, finura por
     debajo de 70 µm y razón de reducción menor que 3). Las demás máquinas van con Bond sin corregir, como el
     ejemplo 7.1 lleva la trituradora y el molino de martillos.
   · Molino de bolas: la velocidad crítica de diseño, 42,3/√D (ecuación 7.4), la potencia por tonelada corta de bolas
     (7.6), las toneladas de bolas y el largo (7.7) y la bola de reposición (7.8), como el ejemplo 7.2.
   · Trituradora de mandíbulas: la abertura del lado abierto que deja el producto (ecuación 7.16).
   · Calor: toda la energía en el eje se vuelve calor y se queda en el producto, como en la sección 7.7; la calcita
     con la capacidad calorífica de la tabla de datos 7.3, a 55 °C.
   · Producto: Rosin-Rammler (capítulo 5, ecuación 5.3) anclada en el P80; los tamices, las series ASTM E11 e ISO 3310
     y la Tyler (capítulo 6).
   Del explorador, sin fuente en el libro: el consumo de corte de la cáscara húmeda, los índices de la cáscara seca, el
   calor específico de los materiales que no son la calcita y el del agua que los acompaña, la eficiencia de la
   transmisión (0,95), los intervalos de las máquinas que la tabla 7.2 no da, el n de Rosin-Rammler de cada máquina y
   los nombres de los regímenes del molino. calcular(s) es compute(s) con el estado de entrada guardado en r.s. */
salida.Modelo = (function () {
  'use strict';
var CORTA = 0.90718474; // t por tonelada corta
/* la capacidad calorífica de la calcita, kJ/(kg·K), con T en K (Perry, tabla 2-151; la tabla 7.3 del libro trae sus valores a 25 y a 55 °C) */
function cpCalcita(T) { return (19.68 + 0.01189 * T - 307600 / (T * T)) * 4.184 / 100.09; }
/* Wi en kWh por tonelada métrica, del índice de la tabla de Bond por tonelada corta (WiC; tabla 7.4 del libro):
   caliza 11,61, carbón 11,37 y arcilla 7,10. El maíz y el azúcar no tienen índice de Bond: el libro da 40 000 a
   80 000 J/kg para los alimentos duros (Fellows), y el explorador toma el extremo bajo. Sg es la gravedad específica
   del material, que pide la bola de reposición (la de la tabla 7.4 donde la hay). */
var MATERIALS = [
  { id: 'cascarah', name: 'Cáscara cítrica húmeda', noBond: true, Wi: null, WiC: null, Sg: null, WiSrc: 'no tiene · se corta, no se fractura', mohs: 'no aplica', cp: 1.40, cpSrc: 'del explorador', hum: 300, tmax: null, fib: true, sol: false, higro: false, abr: false, atex: false, color: '#f2a33a', note: 'Materia prima de la planta de aceite esencial: sale de la juguera con 70 a 90 % de humedad, como los desechos de fruta, y se desgarra en trozos que miden entre 5 y 10 mm, sin secarla, porque el aceite es volátil. No tiene índice de Bond: su energía se estima por consumo específico.' },
  { id: 'caliza', name: 'Caliza', WiC: 11.61, Wi: 11.61 / CORTA, Sg: 2.69, WiSrc: 'Bond (1961): 11,61 kWh/t corta, 119 ensayos', mohs: '3', cp: cpCalcita(328.15), cpSrc: 'la calcita a 55 °C, como en el libro', hum: 2, tmax: null, fib: false, sol: false, higro: false, abr: false, atex: false, color: '#b9b1a3', note: 'Mineral de dureza media y poco abrasivo: su índice de abrasión es 0,0256, contra 0,1831 del cuarzo. Es el uso más común de los molinos de impacto en roca. No tiene límite térmico del producto.' },
  { id: 'carbon', name: 'Carbón bituminoso', WiC: 11.37, Wi: 11.37 / CORTA, Sg: 1.63, WiSrc: 'Bond (1961): 11,37 kWh/t corta, 10 ensayos', mohs: '2 a 2,5', cp: 1.30, cpSrc: 'del explorador', hum: 8, tmax: null, fib: false, sol: false, higro: false, abr: false, atex: true, color: '#2d2c2b', note: 'Friable, fácil de moler · el polvo fino seco forma atmósferas explosivas (ATEX).' },
  { id: 'maiz', name: 'Maíz (grano)', Wi: 40000 / 3600, WiC: 40000 / 3600 * CORTA, Sg: 1.3, WiSrc: 'alimento duro: 40 000 a 80 000 J/kg según Fellows, en el libro; el explorador toma el extremo bajo', mohs: 'no aplica', cp: 1.80, cpSrc: 'del explorador', hum: 14, tmax: 60, fib: true, sol: false, higro: false, abr: false, atex: false, color: '#e3b23c', note: 'Orgánico fibroso y elástico · por encima de unos 60 °C el almidón se gelatiniza y se daña.' },
  { id: 'azucar', name: 'Azúcar cristal', Wi: 40000 / 3600, WiC: 40000 / 3600 * CORTA, Sg: 1.59, WiSrc: 'alimento duro: 40 000 a 80 000 J/kg según Fellows, en el libro; el explorador toma el extremo bajo', mohs: 'no aplica', cp: 1.24, cpSrc: 'del explorador', hum: 0.5, tmax: 50, fib: false, sol: true, higro: true, abr: false, atex: false, color: '#f2efe8', note: 'Higroscópico y termosensible: se apelmaza y carameliza · soluble en agua.' },
  { id: 'arcilla', name: 'Arcilla húmeda', WiC: 7.10, Wi: 7.10 / CORTA, Sg: 2.23, WiSrc: 'Bond (1961): 7,10 kWh/t corta, 9 ensayos', mohs: '1 a 2', cp: 1.10, cpSrc: 'del explorador', hum: 20, tmax: null, fib: false, sol: false, higro: false, abr: false, atex: false, color: '#9c6b4a', note: 'Blanda pero plástica y pegajosa · en seco ciega y atasca la mayoría de los equipos.' },
  { id: 'cascara', name: 'Cáscara cítrica seca', Wi: 14.0, WiC: 14.0 * CORTA, Sg: 1.4, WiSrc: 'sin índice publicado · use el de su ensayo o una fuente citada', mohs: 'no aplica', cp: 1.40, cpSrc: 'el que usted fije', hum: 10, tmax: 60, fib: true, sol: false, higro: true, abr: false, atex: false, custom: true, color: '#e88a2d', note: 'Cáscara ya secada, fibrosa y algo higroscópica; se degrada con el calor. Bond describe mal los fibrosos: Wi, cp y límite son editables. No es la de la planta de aceite esencial, que se desgarra húmeda.' }
];
/* Los intervalos de cada máquina (tabla 7.2 del libro): la boca fmax y el producto pmin a pmax, en mm, y la razón de
   reducción máxima rrMax. Donde la tabla no da un valor, el del explorador: la trituradora de mandíbulas baja a 12 mm
   con una razón de hasta 6, la de cada etapa de trituración en el texto del libro (la tabla da productos entre 10
   y 25 cm para la primaria, y el caso del libro la lleva a 40 mm); la boca del molino de martillos, el producto más
   fino del molino de discos y la boca y la razón del molino de cuchillas y del de discos. Las capacidades capMin a
   capMax (t/h; la trituradora baja a 1 t/h porque la planta del libro la usa con 5 t/h), la
   humedad máxima en seco humMax (%) y el n de Rosin-Rammler son del explorador. eMed es la energía que el libro da
   como medida para la máquina, kWh/t, cuando Bond la estima mal. */
var MILLS = [
  { id: 'mand', name: 'Trituradora de mandíbulas', short: 'Mandíbulas', mech: 'Compresión', fmax: 1500, pmin: 12, pmax: 300, rrMax: 6, capMin: 1, capMax: 800, humMax: 12, wet: false, n: 1.5, note: 'Trituración primaria de material grueso y duro; no produce finos. La abertura del lado abierto fija el producto.' },
  { id: 'rod', name: 'Trituradora de rodillos', short: 'Rodillos', mech: 'Compresión', fmax: 75, pmin: 1, pmax: 12, rrMax: 4, capMin: 5, capMax: 300, humMax: 20, wet: false, n: 2.2, note: 'Rodillos lisos: trituración secundaria con producto uniforme y pocos finos; tolera material algo húmedo o pegajoso.' },
  { id: 'mart', rrExpl: true, name: 'Molino de martillos', short: 'Martillos', mech: 'Impacto', fmax: 80, pmin: 0.075, pmax: 25, rrMax: 40, capMin: 0.5, capMax: 80, humMax: 12, wet: false, n: 0.9, eMed: [4, 17], note: 'Versátil, gran razón de reducción y distribución amplia. En roca se limita a la caliza y a las piedras más blandas: con más de 5 % de cuarzo los martillos se gastan demasiado.' },
  { id: 'bolas', name: 'Molino de bolas', short: 'Bolas', mech: 'Impacto y frotación', fmax: 15, pmin: 0.015, pmax: 2, rrMax: 200, capMin: 1, capMax: 200, humMax: 4, wet: true, n: 1.1, note: 'Molienda fina, seca o húmeda, con razones de reducción entre 20 y 200; en seco exige alimentación casi seca.' },
  { id: 'cuch', rrExpl: true, name: 'Molino de cuchillas', short: 'Cuchillas', mech: 'Corte', fmax: 120, pmin: 2, pmax: 10, rrMax: 15, capMin: 0.3, capMax: 20, humMax: 400, wet: false, n: 1.8, note: 'Corta en vez de fracturar: es el equipo de los materiales blandos, húmedos y fibrosos, como la cáscara fresca. La criba fija el tamaño de salida, entre 2 y 10 mm, y la energía se estima por consumo específico.' },
  { id: 'disc', rrExpl: true, name: 'Molino de discos', short: 'Discos', mech: 'Frotación y cizalla', fmax: 12, pmin: 0.02, pmax: 0.074, rrMax: 600, capMin: 0.2, capMax: 15, humMax: 10, wet: true, n: 1.2, eMed: [8, 80], note: 'Molienda fina de blandos y fibrosos, casi todo por la malla 200, de 74 µm; gran generación de calor por fricción. La razón máxima de 600 : 1 es del explorador: la tabla 7.2 no la da.' }
];
/* Series de tamices. ASTM E11 (= ISO 3310-1, la de la lectura del curso) y
   Tyler (razón √2, aberturas propias). */
var SIEVE_SERIES = {
  astm: { name: 'ASTM E11 / ISO 3310', list: [
    ['125 mm', 125000], ['90 mm', 90000], ['63 mm', 63000], ['45 mm', 45000], ['31,5 mm', 31500], ['26,5 mm', 26500], ['19 mm', 19000], ['13,2 mm', 13200], ['9,5 mm', 9500],
    ['6,7 mm', 6700], ['N.º 4', 4750], ['N.º 6', 3350], ['N.º 8', 2360], ['N.º 12', 1700], ['N.º 16', 1180], ['N.º 20', 850], ['N.º 30', 600], ['N.º 40', 425],
    ['N.º 50', 300], ['N.º 70', 212], ['N.º 100', 150], ['N.º 140', 106], ['N.º 200', 75], ['N.º 270', 53], ['N.º 400', 38]] },
  tyler: { name: 'Tyler (√2)', list: [
    ['4,24″', 106700], ['2,97″', 75400], ['2,10″', 53300], ['1,48″', 37700], ['1,05″', 26670], ['0,742″', 18850], ['0,525″', 13330], ['0,371″', 9423],
    ['3 mesh', 6680], ['4 mesh', 4699], ['6 mesh', 3327], ['8 mesh', 2362], ['10 mesh', 1651], ['14 mesh', 1168], ['20 mesh', 833], ['28 mesh', 589], ['35 mesh', 417],
    ['48 mesh', 295], ['65 mesh', 208], ['100 mesh', 147], ['150 mesh', 104], ['200 mesh', 74], ['270 mesh', 53], ['400 mesh', 37]] }
};
var IEC_MOTORS = [0.37, 0.55, 0.75, 1.1, 1.5, 2.2, 3, 4, 5.5, 7.5, 11, 15, 18.5, 22, 30, 37, 45, 55, 75, 90, 110, 132, 160, 200, 250, 315, 355, 400, 450, 500, 560, 630, 710, 800, 900, 1000, 1120, 1250, 1400, 1600, 1800, 2000, 2240, 2500, 2800, 3150, 3550, 4000, 4500, 5000, 5600, 6300, 7100, 8000, 9000, 10000, 11200, 12500, 14000, 16000, 18000, 20000];

function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return list[0]; }

function compute(s) {
  var mat0 = byId(MATERIALS, s.mat), mill = byId(MILLS, s.mill);
  var mat = Object.assign({}, mat0);
  if (mat.custom) { mat.Wi = s.cWi; mat.WiC = s.cWi * CORTA; mat.cp = s.cCp; mat.tmax = s.cTmax; }
  var Tamb = s.Tamb, F80 = Math.pow(10, s.lF), P80t = Math.pow(10, s.lP), cap = Math.pow(10, s.lC), wet = s.modo === 'hum';
  var pminUm = mill.pmin * 1000, pmaxUm = mill.pmax * 1000;
  var P80 = Math.min(Math.max(P80t, pminUm), pmaxUm);
  P80 = Math.min(P80, F80 / 1.2);
  var clamped = Math.abs(P80 - P80t) / P80t > 0.001;
  var rr = F80 / P80;

  /* Energía: la ley de Bond (ecuación 7.3) con el índice por tonelada métrica. El índice corresponde a un molino de
     bolas de rebose de 8 pies que muele en húmedo y en circuito cerrado; para el molino de bolas de la planta, las
     correcciones de la tabla 7.1, cuando están aplicadas (s.rowland): en seco × 1,30, el diámetro (8/D)^0,2 con D en
     pies dentro del revestimiento, la alimentación más gruesa que F0 = 4000·√(13/WiC) µm (con el índice por tonelada
     corta), la finura por debajo de 70 µm y la razón de reducción menor que 3. El circuito es cerrado, como el del
     caso del libro: la corrección de circuito abierto no entra. */
  var noBond = !!mat.noBond;
  var Ebond = noBond ? 0 : Math.max(0, 10 * mat.Wi * (1 / Math.sqrt(P80) - 1 / Math.sqrt(F80)));
  var ef = { EF1: 1, EF3: 1, EF4: 1, EF5: 1, EF6: 1 };
  if (!noBond && s.rowland && mill.id === 'bolas') {
    if (!wet) ef.EF1 = 1.3;
    ef.Dft = s.D / 0.3048;
    ef.EF3 = Math.pow(8 / ef.Dft, 0.2);
    var F0 = 4000 * Math.sqrt(13 / mat.WiC);
    if (F80 > F0 && rr > 1.01) ef.EF4 = (rr + (mat.WiC - 7) * (F80 - F0) / F0) / rr;
    if (P80 < 70) ef.EF5 = (P80 + 10.3) / (1.145 * P80);
    if (rr < 3 && rr > 1.35) ef.EF6 = (20 * (rr - 1.35) + 2.6) / (20 * (rr - 1.35));
    ef.F0 = F0;
  }
  var EF = ef.EF1 * ef.EF3 * ef.EF4 * ef.EF5 * ef.EF6;
  /* La cáscara húmeda no tiene Wi: su energía es el consumo específico de corte,
     dado por tonelada de cáscara tal como llega, y se pasa a sólido seco con su agua. */
  var w0 = wet ? (100 / s.sol - 1) : s.hum / 100;
  var E = noBond ? s.cEsp * (1 + w0) : Ebond * EF;   // kWh/t de sólido seco
  var Eeq = E;  // la energía del equipo: el ejemplo 7.1 lleva la trituradora y el molino de martillos con Bond sin corregir
  /* La potencia de Bond es la del eje del motor (sección 7.3). La eficiencia de la transmisión, 0,95, es un supuesto
     del explorador: deja el margen con que se escoge el motor de la serie IEC. */
  var Peje = Eeq * cap, eta = 0.95, Pmot = Peje / eta;
  var motor = null; for (var i = 0; i < IEC_MOTORS.length; i++) if (IEC_MOTORS[i] >= Pmot) { motor = IEC_MOTORS[i]; break; }
  /* Calor (sección 7.7): casi toda la energía se vuelve calor; la superficie nueva guarda del orden de una milésima
     (Bond) y el libro la desprecia. Si todo se queda en el producto, ΔT = 3,6·E/cp, con 1 kWh/t = 3,6 kJ/kg. El agua
     que acompaña al sólido, la humedad en seco o la de la pulpa en húmedo, se calienta con él (del explorador). */
  var Qsurf = 0.001 * Peje, Q = Peje, Ploss = Pmot - Peje;
  var w = wet ? (100 / s.sol - 1) : s.hum / 100;  // kg agua / kg sólido seco
  var cpmix = mat.cp + w * 4.18;                  // kJ/(kg sólido·K)
  var dT = Eeq > 0 ? Eeq * 3.6 / cpmix : 0;
  var Tout = Tamb + dT, mcp = cap / 3.6 * cpmix, agua = cap * w;
  /* Trituradora de mandíbulas: la abertura del lado abierto que deja ese producto (ecuación 7.16, Oss en pulgadas) */
  var oss = (!noBond && mill.id === 'mand') ? P80 / (25400 * (0.04 * mat.WiC + 0.40)) : null;

  /* Leyes de Kick y Rittinger calibradas en el punto de operación. */
  var CK = Ebond > 0 ? Ebond / Math.log(F80 / P80) : 0;
  var CR = Ebond > 0 ? Ebond / (1 / P80 - 1 / F80) : 0;

  /* Molino de bolas (sección 7.5 y ejemplo 7.2): la velocidad crítica de diseño Nc = 42,3/√D r/min con D en metros
     (ecuación 7.4); la potencia por tonelada corta de bolas Kwb (ecuación 7.6, D en pies), × 1,08 en seco con descarga
     por parrilla (el explorador supone parrilla en seco y rebose en húmedo); las toneladas cortas de bolas que pide la
     potencia en el eje y el largo del molino con mb = J·D²·L/8,4 (ecuación 7.7), y la bola de reposición
     (ecuación 7.8), con KB = 335 en seco y 350 en húmedo. Los nombres de los regímenes son del explorador. */
  var ball = null;
  if (mill.id === 'bolas') {
    var D = s.D, Dft = D / 0.3048, Jf = s.J / 100, cs = s.phi / 100, Nc = 42.3 / Math.sqrt(D), N = cs * Nc;
    var reg = s.phi >= 100 ? 'Centrifugado' : s.phi >= 85 ? 'Catarata intensa' : s.phi >= 65 ? 'Catarata' : s.phi >= 45 ? 'Cascada' : 'Deslizamiento';
    var kwb0 = 2.8 * Math.pow(Dft, 0.4) * (3.2 - 3 * Jf) * cs * (1 - 0.1 / Math.pow(2, 9 - 10 * cs)), kwb = kwb0 * (wet ? 1 : 1.08);
    var mb = kwb > 0 ? Peje / kwb : NaN, Lft = mb * 8.4 / (Jf * Dft * Dft), KB = wet ? 350 : 335;
    var bola = (!noBond && mat.Sg) ? 25.4 * Math.sqrt(F80 / KB) * Math.pow(mat.Sg * mat.WiC / (100 * cs * Math.sqrt(Dft)), 1 / 3) : null;
    ball = { D: D, Dft: Dft, Nc: Nc, N: N, phi: s.phi, J: s.J, reg: reg, kwb0: kwb0, kwb: kwb, mbC: mb, mb: mb * CORTA, L: Lft * 0.3048, LD: Lft * 0.3048 / D, KB: KB, bola: bola };
  }

  /* Rosin-Rammler: F(x) = 1 − exp[−(x/x′)ⁿ], anclada en P₈₀. */
  var n = mill.n, x63 = P80 / Math.pow(Math.log(5), 1 / n);
  var Fpass = function (a) { return 1 - Math.exp(-Math.pow(a / x63, n)); };
  var series = SIEVE_SERIES[s.series] || SIEVE_SERIES.astm, all = series.list;
  var pass = all.map(function (t) { return Fpass(t[1]) * 100; });
  var i0 = -1; for (var a = 0; a < pass.length; a++) if (pass[a] < 99.5) { i0 = a; break; }
  if (i0 < 0) i0 = all.length - 1; i0 = Math.max(0, i0 - 1);
  var i1 = i0; while (i1 < all.length - 1 && pass[i1] > 2) i1++;
  var idx = []; for (var ii = i0; ii <= i1; ii++) idx.push(ii);
  while (idx.length > 9) idx = idx.filter(function (_, j) { return j % 2 === 0 || j === idx.length - 1; });
  var prev = 100, rows = [];
  idx.forEach(function (k, j) {
    var p = pass[k];
    rows.push({ m: all[k][0], a: all[k][1], ret: prev - p, retAc: 100 - p, pas: p, hi: j === 0 ? Math.min(all[k][1] * 2.2, 900000) : all[idx[j - 1]][1] });
    prev = p;
  });
  var fondo = prev, sub38 = Fpass(38) * 100;
  var P50 = x63 * Math.pow(Math.log(2), 1 / n);

  /* Advertencias: los límites de cada máquina y lo que el material no tolera (tabla 7.6 del libro), con los textos
     del explorador. */
  var warns = [], crit = false;
  var W = function (t, c) { warns.push({ t: t, c: !!c }); if (c) crit = true; };
  if (F80 > mill.fmax * 1000) W('La alimentación F₈₀ = ' + fmtSize(F80) + ' supera la boca de entrada del equipo (' + mill.fmax + ' mm): el material no entra. Se requiere trituración previa.', true);
  if (P80t >= F80 / 1.2) W('El tamaño objetivo debe ser claramente menor que la alimentación: se calcula con P₈₀ = F₈₀/1,2.');
  else if (P80t < pminUm) W('Producto fuera de especificación: este equipo no baja de ' + fmtSize(pminUm) + ' y el objetivo era ' + fmtSize(P80t) + '. El cálculo usa el mínimo alcanzable.', true);
  else if (P80t > pmaxUm) W('El objetivo ' + fmtSize(P80t) + ' es más grueso que el intervalo del equipo (máx. ' + fmtSize(pmaxUm) + '): habrá sobremolienda; considere un equipo de trituración.');
  if (rr > mill.rrMax) W('Relación de reducción ' + fmtN(rr, 0) + ':1, mayor que la máxima típica del equipo (' + mill.rrMax + ':1): divida la reducción en varias etapas en serie.');
  if (!wet && s.hum > mill.humMax && !noBond) W('Atasco: con humedad de ' + fmtN(s.hum, 1) + ' % (máx. ' + mill.humMax + ' % en seco) el material se apelmaza, ciega las superficies de molienda y bloquea el equipo.', true);
  if (wet && !mill.wet) W('Este equipo no admite operación húmeda: la pulpa no puede procesarse en un equipo de ' + mill.short.toLowerCase() + '.', true);
  if (wet && mat.sol) W('El azúcar es soluble: en molienda húmeda el producto se disuelve en el agua. Proceso inviable.', true);
  if (wet && mat.id === 'cascara') W('La cáscara seca se muele en seco: en pulpa vuelve a hidratarse y se pierde lo que costó secarla.');
  if (noBond && mill.id !== 'cuch') W('La cáscara húmeda no se fractura, se corta: con 70 a 90 % de humedad, como los desechos de fruta, se aplasta, tapona la criba y bloquea este equipo. Use el molino de cuchillas.', true);
  if (noBond && wet) W('No hace falta moler en pulpa: la cáscara ya trae 70 a 90 % de agua, como los desechos de fruta, y se desgarra tal como llega.');
  if (mill.id === 'cuch' && !mat.fib && !noBond) W('Material frágil: las cuchillas se desafilan y se astillan contra él. El molino de cuchillas es para materiales blandos y fibrosos.', true);
  if (!wet && mat.higro && s.hum > 1.5 && mat.id === 'azucar') W('Material higroscópico: con w > 1,5 % los cristales se apelmazan durante la molienda y el manejo posterior.');
  if (mat.tmax && Tout > mat.tmax) W('Daño térmico: la temperatura de salida (' + fmtN(Tout, 0) + ' °C) supera el límite del material (' + mat.tmax + ' °C). ' + (mat.id === 'maiz' ? 'Gelatinización y daño del almidón. Considere molienda criogénica o aire de barrido.' : mat.id === 'cascara' ? 'Degradación térmica de la cáscara. Considere aire de barrido, menor relación de reducción por etapa o enfriamiento.' : 'Caramelización y apelmazado del producto. Considere aire de barrido o enfriamiento.'), true);
  if (mat.fib && (mill.id === 'bolas' || mill.id === 'mand')) W('Material fibroso-elástico: la fractura por ' + mill.mech.toLowerCase() + ' es poco eficaz; prefiera impacto (martillos) o atrición (discos).');
  if (mat.atex && !wet && P80 < 200) W('Polvo de carbón < 200 µm en seco: atmósfera explosiva (ATEX). Requiere inertización y venteos de explosión.');
  if (mat.abr && (mill.id === 'mart' || mill.id === 'disc')) W('Material abrasivo en equipo de ' + (mill.id === 'mart' ? 'impacto: desgaste acelerado de martillos y criba' : 'fricción: desgaste acelerado de los discos') + '. Alto costo de mantenimiento.');
  if (cap > mill.capMax) W('Capacidad de ' + fmtN(cap, 0) + ' t/h por encima del intervalo típico (' + fmtN(mill.capMin, mill.capMin < 1 ? 1 : 0) + ' a ' + fmtN(mill.capMax, 0) + ' t/h): use varias unidades en paralelo o un equipo mayor.');
  else if (cap < mill.capMin) W('Capacidad de ' + fmtN(cap, 1) + ' t/h por debajo del intervalo típico (' + fmtN(mill.capMin, mill.capMin < 1 ? 1 : 0) + ' a ' + fmtN(mill.capMax, 0) + ' t/h): el equipo queda sobredimensionado.');
  if (mill.id === 'bolas' && s.rowland && !noBond && rr <= 1.35) W('Razón de reducción de ' + fmtN(rr, 2) + ':1 en un molino de bolas: la corrección de Bond para razones bajas solo vale por encima de 1,35, y un molino de bolas no se usa para tan poca reducción.', true);
  if (ball && ball.phi >= 100) W('Molino de bolas a ' + fmtN(ball.phi, 0) + ' % de la velocidad crítica: la carga centrifuga pegada a la pared y no hay molienda.', true);
  else if (ball && ball.phi > 85) W('A ' + fmtN(ball.phi, 0) + ' % de la velocidad crítica las bolas golpean el revestimiento: desgaste alto. Los molinos de bolas giran entre 65 y 80 %.');
  else if (ball && ball.phi < 55) W('A ' + fmtN(ball.phi, 0) + ' % de la velocidad crítica la carga apenas se levanta: molienda lenta por atrición. Los molinos de bolas giran entre 65 y 80 %.');
  if (mat.custom) W('Cáscara cítrica: no hay índice de Bond publicado. El Wi de ' + fmtN(mat.Wi, 1) + ' kWh/t es el que usted fijó; reemplácelo por el de su ensayo o una fuente citada.');

  var status = crit ? 'inviable' : warns.length ? 'advertencias' : 'viable';
  return {
    mat: mat, mill: mill, F80: F80, P80t: P80t, P80: P80, clamped: clamped, rr: rr, cap: cap, wet: wet, Tamb: Tamb,
    Ebond: Ebond, ef: ef, EF: EF, E: E, Eeq: Eeq, Peje: Peje, Pmot: Pmot, eta: eta, motor: motor, Q: Q, Qsurf: Qsurf, Ploss: Ploss, oss: oss,
    noBond: noBond, cEsp: s.cEsp, w: w, cpmix: cpmix, dT: dT, Tout: Tout, mcp: mcp, agua: agua, CK: CK, CR: CR, ball: ball,
    n: n, x63: x63, P50: P50, Fpass: Fpass, rows: rows, fondo: fondo, sub38: sub38, series: series,
    warns: warns, crit: crit, status: status, pminUm: pminUm, pmaxUm: pmaxUm
  };
}

function fmtN(n, d) {
  if (n === null || n === undefined || !isFinite(n)) return '—';
  d = d === undefined ? 1 : d;
  var neg = n < 0, s = Math.abs(n).toFixed(d), p = s.split('.'), int = p[0];
  if (int.length > 4) int = int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (neg ? '−' : '') + int + (p[1] ? ',' + p[1] : '');
}
function fmtSize(um) {
  if (um < 1000) return (um < 10 ? fmtN(um, 1) : fmtN(um, 0)) + ' µm';
  var mm = um / 1000;
  return (mm < 10 ? fmtN(mm, 2) : mm < 100 ? fmtN(mm, 1) : fmtN(mm, 0)) + ' mm';
}

  // el caso del curso: la cáscara cítrica húmeda de la planta de aceite esencial en el molino de cuchillas
  var CASO = { mat: 'cascarah', mill: 'cuch', lF: 4.70, lP: 3.90, lC: 0.30, modo: 'seca', hum: 300, cEsp: 12, sol: 65, Tamb: 25, rowland: true, D: 3.0, phi: 75, J: 35, series: 'astm', cWi: 14.0, cCp: 1.40, cTmax: 60 };
  function calcular(s) { var r = compute(s); r.s = Object.assign({}, s); return r; }
  // al escoger otro material, la humedad pasa a la típica de ese material, como en el explorador anterior
  function ajustar(s, clave) { if (clave === 'mat') s.hum = byId(MATERIALS, s.mat).hum; }
  return { CORTA: CORTA, cpCalcita: cpCalcita, MATERIALS: MATERIALS, MILLS: MILLS, SIEVE_SERIES: SIEVE_SERIES, IEC_MOTORS: IEC_MOTORS, byId: byId,
    compute: compute, calcular: calcular, ajustar: ajustar, fmtN: fmtN, fmtSize: fmtSize, CASO: CASO };
})();
export default salida.Modelo;
