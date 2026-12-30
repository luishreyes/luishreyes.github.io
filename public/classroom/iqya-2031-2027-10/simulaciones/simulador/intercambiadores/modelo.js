const salida = {};
/* El modelo del Simulador de intercambiadores, el mismo del explorador anterior, sin cambiar una ecuación.
   · Tubos y coraza, placas, doble tubo y aeroenfriador: el balance, la diferencia media logarítmica con F y ε-NTU del
     capítulo 22 del libro; las salidas las da el equipo instalado (compute itera ε-NTU) y lo que pide el proceso va
     aparte, en R.spec. Las correlaciones de cada lado dicen de dónde salen; las que el libro no trae, son del simulador.
   · El condensador del arrastre: E-201 y E-202 del capítulo 23, traducido de herramientas/condensacion.py del libro.
   Este bloque no toca la página: la prueba de los números lo carga solo. */
salida.Modelo = (function () {
/* ---------- propiedades de los fluidos (SI; T en °C) ---------- */
function antoineKPa(A, B, C, T) { return Math.pow(10, A - B / (C + T)) * 0.133322; }
function waterRho(T) { return 1000 * (1 - (T + 288.9414) / (508929.2 * (T + 68.12963)) * Math.pow(T - 3.9863, 2)); } // Thiesen (PTB)
function waterMu(T) { return 2.414e-5 * Math.pow(10, 247.8 / (T + 273.15 - 140)); } // Vogel, Pa·s
function waterCp(T) { T = Math.min(Math.max(T, 0), 150); return 1000 * (4.2174 - 3.720e-3 * T + 1.412e-4 * T * T - 2.654e-6 * T * T * T + 2.093e-8 * T * T * T * T); } // ajuste a IAPWS-95, 0 a 100 °C
function waterK(T) { return 0.5706 + 0.00178 * T - 6.6e-6 * T * T; }
function waterPv(T) { return antoineKPa(8.07131, 1730.63, 233.426, T); }
function waterTsat(Pbar) { // inversa de Antoine (99 a 374 °C, constantes de alta temperatura)
  var P = Pbar * 750.062; return 1810.94 / (8.14019 - Math.log10(P)) - 244.485;
}
var GLY_T = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 120, 140, 160];
var GLY_MU = [3900, 1410, 612, 284, 142, 81.3, 50.6, 31.9, 21.3, 14.8, 7.9, 4.6, 2.9]; // mPa·s, Segur y Oberstar (1951); 120 a 160 °C extrapolados
function glyMu(T) {
  if (T <= GLY_T[0]) return GLY_MU[0] / 1000;
  for (var i = 1; i < GLY_T.length; i++) if (T <= GLY_T[i]) {
    var t = (T - GLY_T[i - 1]) / (GLY_T[i] - GLY_T[i - 1]);
    return Math.exp(Math.log(GLY_MU[i - 1]) + t * (Math.log(GLY_MU[i]) - Math.log(GLY_MU[i - 1]))) / 1000;
  }
  return GLY_MU[GLY_MU.length - 1] / 1000;
}
function oilNu(T) { var lg = 9.5304 - 3.7464 * Math.log10(T + 273.15); return Math.pow(10, Math.pow(10, lg)) - 0.7; } // ISO VG 32, Walther (ASTM D341), cSt
/* Cada fluido: props(T, s) → { rho, mu, cp, k }; rf: ensuciamiento típico (m²K/W) */
var FLUIDS = [
  { id: 'agua', short: 'agua de torre', name: 'Agua de enfriamiento', color: '#3F86D1', T: [2, 150], rf: 0.0003, rfNote: 'agua de torre tratada 1,76×10⁻⁴, y 3,52×10⁻⁴ sobre 51,7 °C (TEMA, capítulo 22)', src: 'ρ: Thiesen · μ: Vogel · cₚ, k: IAPWS',
    props: function (T) { return { rho: waterRho(T), mu: waterMu(T), cp: waterCp(T), k: waterK(T) }; },
    note: 'Agua de la torre de enfriamiento. Por encima de 45 a 50 °C de retorno precipita sales y ensucia: por eso las plantas limitan la temperatura de retorno.' },
  { id: 'aguap', short: 'agua de proceso', name: 'Agua de proceso', color: '#5B9BD5', T: [2, 150], rf: 0.0002, rfNote: 'agua tratada', src: 'ρ: Thiesen · μ: Vogel · cₚ, k: IAPWS',
    props: function (T) { return { rho: waterRho(T), mu: waterMu(T), cp: waterCp(T), k: waterK(T) }; },
    note: 'Agua limpia o tratada (condensado, agua desmineralizada). Ensucia menos que la de torre.' },
  { id: 'glicerina', short: 'glicerina', name: 'Glicerina', color: '#D9B54E', T: [10, 160], rf: 0.0002, rfNote: 'orgánico limpio', src: 'μ: Segur y Oberstar · cₚ lineal en T',
    props: function (T) { return { rho: 1261 - 0.62 * (T - 20), mu: glyMu(T), cp: 2320 + 5.2 * T, k: 0.284 + 0.00002 * T }; },
    note: 'Muy viscosa en frío y mucho menos en caliente: a 140 °C su viscosidad es 300 veces menor que a 20 °C. Su cₚ sube cerca de 0,5 % por cada grado.' },
  { id: 'aceite', short: 'aceite', name: 'Aceite ligero ISO VG 32', color: '#BF8F2A', T: [0, 160], rf: 0.0004, rfNote: 'hidrocarburos líquidos 0,0002 a 0,0009', src: 'ν: Walther (ASTM D341)',
    props: function (T) { var rho = 870 - 0.63 * T; return { rho: rho, mu: oilNu(T) * rho / 1e6, cp: 1880 + 3.7 * T, k: 0.134 - 0.00007 * T }; },
    note: 'Aceite mineral ligero. Su caída de presión admisible es mayor que la del agua: de 50 a 70 kPa entre 1 y 10 mPa·s (capítulo 22).' },
  { id: 'etanol', short: 'etanol', name: 'Etanol', color: '#8DB9E4', T: [0, 75], rf: 0.0002, rfNote: 'solvente limpio', src: 'μ: Andrade · ρ, cₚ, k lineales',
    props: function (T) { return { rho: 806.4 - 0.85 * T, mu: Math.exp(-5.702 + 1725 / (T + 273.15)) / 1000, cp: 2300 + 7 * T, k: 0.172 - 0.00025 * T }; },
    note: 'Hierve a 78 °C a presión atmosférica.' },
  { id: 'aire', short: 'aire', name: 'Aire del ambiente', color: '#9DB4C8', airOnly: true, T: [-10, 200], rf: 0.0001, rfNote: 'aire 0,0001 a 0,0002 sobre las aletas', src: 'gas ideal · μ: Sutherland',
    props: function (T) { return airProps(T); },
    note: 'El aire que mueven los ventiladores del aeroenfriador. Su h es bajo (100 a 200 veces menor que el del vapor que condensa, McCabe): por eso los tubos llevan aletas.' },
  { id: 'vapor', short: 'vapor', name: 'Vapor saturado (condensa)', color: '#C8452B', hotOnly: true, steam: true, rf: 0.0001, rfNote: 'vapor libre de aceite 0,88×10⁻⁴ (TEMA, capítulo 22)', src: 'Tsat: Antoine · λ = 2501 − 2,361·T kJ/kg',
    props: function (T) { return { rho: 0.6, mu: 1.3e-5, cp: 2000, k: 0.025 }; },
    note: 'Vapor que condensa en la coraza a temperatura constante (la de saturación a su presión): su capacidad calorífica efectiva es infinita, Cr = 0 y F = 1 en cualquier arreglo.' }
];
/* las reglas de diseño del capítulo 22 del libro: un líquido de proceso por los tubos de 1 a 2 m/s y el agua de 1,5 a 2,5 m/s;
   la caída admisible, 35 kPa por debajo de 1 mPa·s y de 50 a 70 kPa entre 1 y 10 mPa·s (el libro no da más arriba) */
function vBook(f) { return f && /^agua/.test(f.id) ? [1.5, 2.5] : [1.0, 2.0]; }
function dpBook(P) { return P && P.mu < 1e-3 ? 35000 : 70000; }
function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return list[0]; }
/* ---------- formato ---------- */
function fmtN(n, d) {
  if (n === null || n === undefined || !isFinite(n)) return '—';
  d = d === undefined ? 1 : d;
  var neg = n < 0 && Math.abs(n) >= 0.5 * Math.pow(10, -d), s = Math.abs(n).toFixed(d), p = s.split('.'), int = p[0];
  if (int.length > 4) int = int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (neg ? '−' : '') + int + (p[1] ? ',' + p[1] : '');
}
var SUP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
function sup(n) { return String(n).split('').map(function (c) { return SUP[c] || c; }).join(''); }
function fmtSci(x, d) { if (!(x > 0)) return fmtN(x, d); var e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e); if (m >= 9.995) { m /= 10; e++; } return fmtN(m, d == null ? 2 : d) + '×10' + sup(e); }
function fmtRe(Re) { if (!(Re > 0)) return '0'; if (Re < 1e4) return fmtN(Re, Re < 100 ? 1 : 0); return fmtSci(Re, 2); }
function fmtF(f) { return f >= 1 ? fmtN(f, 2) : (f >= 0.1 ? fmtN(f, 3) : fmtN(f, 4)); }
function fmtMu(mu) { return mu >= 0.1 ? fmtN(mu, 2) + ' Pa·s' : fmtN(mu * 1000, mu < 0.01 ? 3 : 1) + ' mPa·s'; }
function fmtQ(Qs) { var h = Qs * 3600; return fmtN(h, h < 10 ? 2 : (h < 100 ? 1 : 0)); }
function fmtKW(k) { return k < 10 ? fmtN(k, 2) : fmtN(k, 1); }
/* ====================================================================
   Simulador de intercambiadores · modelo (SI interno)
   · Balance y diseño por MLDT con F (Bowman-Mueller-Nagle; N corazas con
     el P* por coraza) y verificación por ε-NTU, como en el capítulo 22 del libro.
   · Coeficientes de película (cada uno dice en la interfaz de dónde sale): tubos, Sieder-Tate en laminar y
     Gnielinski en turbulento; coraza, Kern (0,36·Re^0,55) o Donohue
     (McCabe, ec. 15.6). Caídas de presión: Sinnott en tubos y Kern
     (f de Kakaç-Liu) en coraza.
   · Geometría: el haz se arma tubo por tubo sobre la malla del arreglo
     dentro del diámetro del haz, con los carriles de los pasos; así el
     conteo de tubos y el dibujo del corte son el mismo cálculo.
   ==================================================================== */
var IN = 0.0254, FT = 0.3048;
var TUBES = [
  { id: '34-14', name: '¾″ · BWG 14', d: 0.75 * IN, t: 0.083 * IN },
  { id: '34-16', name: '¾″ · BWG 16', d: 0.75 * IN, t: 0.065 * IN },
  { id: '34-18', name: '¾″ · BWG 18', d: 0.75 * IN, t: 0.049 * IN },
  { id: '1-12', name: '1″ · BWG 12', d: 1 * IN, t: 0.109 * IN },
  { id: '1-14', name: '1″ · BWG 14', d: 1 * IN, t: 0.083 * IN },
  { id: '1-16', name: '1″ · BWG 16', d: 1 * IN, t: 0.065 * IN }
];
// diámetros internos de coraza (McCabe): tubería hasta 23¼″ y lámina rolada de 2 en 2 pulgadas
var SHELL_IN = [8, 10, 12, 13.25, 15.25, 17.25, 19.25, 21.25, 23.25, 25, 27, 29, 31, 33, 35, 37, 39];
var LEN_FT = [8, 12, 16, 20]; // longitudes estándar (McCabe)
var MATS = [
  { id: 'cs', name: 'Acero al carbono', k: 51, fm: 1.0, acid: false },
  { id: 'ss', name: 'Acero inoxidable 316', k: 16, fm: 1.6, acid: true },
  { id: 'adm', name: 'Admiralty (latón)', k: 111, fm: 1.25, acid: false },
  { id: 'cuni', name: 'Cu-Ni 90/10', k: 45, fm: 1.75, acid: false },
  { id: 'ti', name: 'Titanio', k: 21, fm: 3.6, acid: true }
];
/* arreglo de tubos y coraza ('1-n', '2-n', '3-n') y número de corazas en serie */
function isST(a) { return /^\d-n$/.test(a); }
function shellsOf(a) { return isST(a) ? +a.charAt(0) : 1; }
var NCOR = ['', 'una coraza', 'dos corazas', 'tres corazas'];
var HEADS = [
  { id: 'BEM', name: 'BEM', long: 'Cabezales tipo bonete y placas fijas', clr: function (Ds) { return 0.010 + 0.010 * Ds; } },
  { id: 'BEU', name: 'BEU', long: 'Haz de tubos en U', clr: function (Ds) { return 0.010 + 0.010 * Ds; } },
  { id: 'AES', name: 'AES', long: 'Cabezal flotante con anillo dividido', clr: function (Ds) { return 0.045 + 0.025 * Ds; } }
];
var LAYOUTS = [
  { id: 'tri', name: 'Triangular 30°', short: '30°' },
  { id: 'sq', name: 'Cuadrado 90°', short: '90°' },
  { id: 'rsq', name: 'Cuadrado girado 45°', short: '45°' }
];
function ramp(x, a, b) { return x <= a ? 0 : (x >= b ? 1 : (x - a) / (b - a)); }

/* paso de tubos: 1,25·dₒ en triangular; en cuadrado, carril de limpieza mínimo de ¼″ (TEMA, McCabe) */
function tubePitch(layout, d) { return layout === 'tri' ? 1.25 * d : Math.max(1.25 * d, d + 0.25 * IN); }

/* haz de tubos: centros dentro del diámetro del haz Db, quitando una fila en cada partición de pasos */
function tubeLayout(Db, d, pt, layout, Np, head) {
  var R = Db / 2 - d / 2, pts = [], i, j, x, y;
  if (layout === 'tri') {
    var dy = pt * Math.sqrt(3) / 2, nr = Math.ceil(R / dy) + 1;
    for (j = -nr; j <= nr; j++) { y = j * dy; var off = (Math.abs(j) % 2) * pt / 2, nc = Math.ceil(R / pt) + 2; for (i = -nc; i <= nc; i++) { x = i * pt + off; if (x * x + y * y <= R * R) pts.push([x, y]); } }
  } else if (layout === 'sq') {
    var n = Math.ceil(R / pt) + 1;
    for (j = -n; j <= n; j++) for (i = -n; i <= n; i++) { x = (i + 0.5) * pt; y = (j + 0.5) * pt; if (x * x + y * y <= R * R) pts.push([x, y]); }
  } else {
    var h = pt / Math.SQRT2, m = Math.ceil(R / h) + 1;
    for (j = -m; j <= m; j++) for (i = -m; i <= m; i++) { if ((i + j) % 2 !== 0) continue; x = i * h; y = j * h + h / 2; if (x * x + y * y <= R * R) pts.push([x, y]); }
  }
  // particiones horizontales para Np pasos (arreglo «en cinta»): cada partición se lleva una fila
  // completa de tubos (el carril para la placa) y las filas se reparten para igualar los tubos por paso
  pts.sort(function (a, b) { return a[1] - b[1] || a[0] - b[0]; });
  var ys = [], rows = [], k, r, q;
  pts.forEach(function (p) { if (!ys.length || p[1] - ys[ys.length - 1] > 1e-7) { ys.push(p[1]); rows.push([]); } rows[rows.length - 1].push(p); });
  var nr = rows.length, cum = [0]; for (r = 0; r < nr; r++) cum.push(cum[r] + rows[r].length);
  var tot = cum[nr], lanes = [], drop = {}, tight = nr < 2 * Np - 1, cnt = function (i0, i1) { return cum[i1 + 1] - cum[i0]; };
  if (Np > 1 && !tight) {
    // programación dinámica: filas que se retiran (una por partición) para que los pasos queden parejos
    var m = tot / Np * (nr - Np + 1) / nr, f = [], par = [], kk, rr, pp;
    for (kk = 0; kk < Np; kk++) { f.push(new Array(nr).fill(Infinity)); par.push(new Array(nr).fill(-1)); }
    for (rr = 1; rr < nr; rr++) f[1][rr] = Math.pow(cnt(0, rr - 1) - m, 2);
    for (kk = 2; kk < Np; kk++) for (rr = 1; rr < nr; rr++) for (pp = 1; pp <= rr - 2; pp++) { if (f[kk - 1][pp] === Infinity) continue; var cc = f[kk - 1][pp] + Math.pow(cnt(pp + 1, rr - 1) - m, 2); if (cc < f[kk][rr]) { f[kk][rr] = cc; par[kk][rr] = pp; } }
    var bestR = -1, bestC = Infinity;
    for (rr = 1; rr <= nr - 2; rr++) { if (f[Np - 1][rr] === Infinity) continue; var cf = f[Np - 1][rr] + Math.pow(cnt(rr + 1, nr - 1) - m, 2); if (cf < bestC) { bestC = cf; bestR = rr; } }
    var sel = []; for (kk = Np - 1, rr = bestR; kk >= 1; kk--) { sel.unshift(rr); rr = par[kk][rr]; }
    sel.forEach(function (ri) { drop[ri] = true; lanes.push(ys[ri]); });
  } else if (Np > 1) {
    // no caben: las particiones van entre filas, sin carril
    var prev = 0;
    for (k = 1; k < Np; k++) { var target = tot * k / Np, best = -1, bd = Infinity; for (r = prev + 1; r <= nr - (Np - k); r++) { var dv = Math.abs(cum[r] - target); if (dv < bd) { bd = dv; best = r; } } lanes.push(best > 0 && best < nr ? (ys[best - 1] + ys[best]) / 2 : 0); prev = best; }
  }
  var out = [];
  rows.forEach(function (row, ri) { if (drop[ri]) return; row.forEach(function (p) { var bnd = 0; for (q = 0; q < lanes.length; q++) if (p[1] > lanes[q] + 1e-9) bnd = q + 1; out.push([p[0], p[1], bnd]); }); });
  var pc = []; for (k = 0; k < Np; k++) pc.push(0); out.forEach(function (p) { pc[p[2]]++; });
  return { pts: out, lanes: lanes, R: R, tight: tight, rows: nr, perPass: pc };
}
/* número de Nusselt y factor de fricción en tubos */
function tubeNu(Re, Pr, dL, visc) {
  var lam = Math.max(3.66, 1.86 * Math.cbrt(Re * Pr * dL)) * Math.pow(visc, 0.14);
  if (Re < 2300) return { Nu: lam, f: 64 / Math.max(Re, 1), reg: 'laminar' };
  var gn = function (R) { var f = Math.pow(0.790 * Math.log(R) - 1.64, -2); return { Nu: (f / 8) * (R - 1000) * Pr / (1 + 12.7 * Math.sqrt(f / 8) * (Math.pow(Pr, 2 / 3) - 1)) * Math.pow(visc, 0.11), f: f }; };
  if (Re < 4000) { var t = (Re - 2300) / 1700, g4 = gn(4000), lamf = 64 / 2300; return { Nu: lam * (1 - t) + g4.Nu * t, f: lamf * (1 - t) + g4.f * t, reg: 'transición' }; }
  var g = gn(Re); return { Nu: g.Nu, f: g.f, reg: 'turbulento' };
}
/* F para N corazas y 2N, 4N... pasos de tubos (P*, como en el Taller 5); P y R con el fluido de la coraza
   (son simétricos: F(P, R) = F(PR, 1/R)) */
function Fshells(P, R, N) {
  if (!(P > 0) || !(R >= 0)) return { F: 1, Ps: P, ok: true };
  var Ps;
  if (N === 1) Ps = P;
  else if (Math.abs(R - 1) < 1e-6) Ps = P / (N - (N - 1) * P);
  else { var X = Math.pow((1 - P * R) / (1 - P), 1 / N); if (!isFinite(X)) return { F: NaN, Ps: NaN, ok: false }; Ps = (1 - X) / (R - X); }
  if (!(Ps > 0 && Ps < 1)) return { F: NaN, Ps: Ps, ok: false };
  var F;
  if (Math.abs(R - 1) < 1e-6) { var s2 = Math.SQRT2, den = Math.log((2 - Ps * (2 - s2)) / (2 - Ps * (2 + s2))); F = den > 0 ? (s2 * Ps / (1 - Ps)) / den : NaN; }
  else { var S = Math.sqrt(R * R + 1), a = Math.log((1 - Ps) / (1 - Ps * R)), arg = (2 / Ps - 1 - R + S) / (2 / Ps - 1 - R - S); F = arg > 0 ? (S / (R - 1)) * a / Math.log(arg) : NaN; }
  return { F: F, Ps: Ps, ok: isFinite(F) && F > 0 && F <= 1.0001 };
}
/* efectividad: contracorriente, paralelo, N corazas con 2N pasos (ε₁ con S = √(1 + Cr²)) */
function epsOf(arr, Ns, NTU, Cr) {
  if (Cr < 1e-9) return 1 - Math.exp(-NTU);
  if (arr === 'contra') return Math.abs(Cr - 1) < 1e-9 ? NTU / (1 + NTU) : (1 - Math.exp(-NTU * (1 - Cr))) / (1 - Cr * Math.exp(-NTU * (1 - Cr)));
  if (arr === 'paralelo') return (1 - Math.exp(-NTU * (1 + Cr))) / (1 + Cr);
  var n1 = NTU / Ns, S = Math.sqrt(1 + Cr * Cr), e = Math.exp(-S * n1), e1 = 2 / (1 + Cr + S * (1 + e) / (1 - e));
  if (Ns === 1) return e1;
  if (Math.abs(Cr - 1) < 1e-9) return Ns * e1 / (1 + (Ns - 1) * e1);
  var z = Math.pow((1 - e1 * Cr) / (1 - e1), Ns);
  return isFinite(z) ? (z - 1) / (z - Cr) : 1;
}
function lmtdOf(d1, d2) { if (d1 <= 0 || d2 <= 0) return NaN; return Math.abs(d1 - d2) < 1e-6 ? d1 : (d1 - d2) / Math.log(d1 / d2); }

/* El cálculo con las dos salidas que se le den: el balance, la ΔTml, F y el área que harían falta para llegar a ellas
   (diseño), y lo que hace el equipo instalado con ε-NTU (evaluación). compute() lo usa de dos maneras: con la salida que
   devuelve el propio equipo, que es la operación, y con la que pide el proceso, que es el diseño contra el que se compara. */
function designFor(s) {
  var eq = s.eq || 'st';
  // en el aeroenfriador el frío es siempre el aire del ambiente y no tiene límite de retorno: se deriva aquí, sin tocar el estado
  if (eq === 'ac') s = Object.assign({}, s, { cold: 'aire', TcoMax: Math.max(s.TcoMax, s.Thi), cpCold: 1.006 });
  var hf = byId(FLUIDS, s.hot), cf = byId(FLUIDS, s.cold), steam = !!hf.steam;
  // lo que impone el vapor que condensa se deriva aquí y no se guarda en el estado: va por la coraza, fija la salida
  // del frío y con F = 1 basta una coraza; si el caliente vuelve a ser un líquido, reaparece lo que el estudiante tenía
  var arr = eq === 'pl' ? 'contra' : (eq === 'dp' ? s.dpArr : (eq === 'ac' ? 'cruzado' : (steam && shellsOf(s.arr) > 1 ? '1-n' : s.arr)));
  var Ns = shellsOf(arr), Np = isST(arr) ? s.Np : 1;
  var hotShell = steam ? true : s.hotShell;
  var Thi = steam ? waterTsat(s.pSteam) : s.Thi, Tci = s.Tci;
  // ---- balance de energía con los dos caudales que fija el usuario
  var pc = function (fl, T) { return fl.props(T, s); };
  var target = steam ? 'cold' : s.target;
  var Tho, Tco, Q, mh = s.mh, mc = s.mc, Ch, Cc, cph, cpc, lam = steam ? (2501 - 2.361 * Thi) * 1000 : 0, iter;
  if (target === 'hot') { Tho = s.Tho; Tco = Tci + 10; }
  else { Tco = s.Tco; Tho = steam ? Thi : Thi - 10; }
  for (iter = 0; iter < 30; iter++) { // propiedades a la temperatura media de cada corriente
    cph = steam ? Infinity : (s.constProps ? s.cpHot * 1000 : pc(hf, 0.5 * (Thi + Tho)).cp);
    cpc = s.constProps ? s.cpCold * 1000 : pc(cf, 0.5 * (Tci + Tco)).cp;
    Cc = mc * cpc;
    if (target === 'hot') { Ch = mh * cph; Q = Ch * (Thi - Tho); Tco = Tci + Q / Cc; }
    else { Q = Cc * (Tco - Tci); if (steam) { mh = Q / lam; Ch = Infinity; Tho = Thi; } else { Ch = mh * cph; Tho = Thi - Q / Ch; } }
  }
  var bal = { Q: Q, Tho: Tho, Tco: Tco, mh: mh, cph: cph, cpc: cpc, lam: lam };
  // límite de servicio del frío y capacidad máxima del frío dentro de ese límite
  bal.limit = target === 'hot' ? s.TcoMax : null;
  bal.Qcmax = target === 'hot' ? Cc * Math.max(0, s.TcoMax - Tci) : null;
  bal.closes = target !== 'hot' || Tco <= s.TcoMax + 1e-9;
  bal.mcNeed = target === 'hot' ? Q / (cpc * Math.max(1e-6, s.TcoMax - Tci)) : null;
  bal.physical = Tco < Thi && Tho > Tci && Q > 0 && (arr !== 'paralelo' || Tho > Tco);
  // ---- temperaturas terminales y LMTD
  var d1, d2, LMTD, Pp, Rr, Fr = { F: 1, ok: true, Ps: null };
  if (arr === 'paralelo') { d1 = Thi - Tci; d2 = Tho - Tco; }
  else { d1 = Thi - Tco; d2 = Tho - Tci; }
  LMTD = lmtdOf(d1, d2);
  // P y R con la convención de las diapositivas: T mayúscula = coraza, t = tubos
  var Ts1 = hotShell ? Thi : Tci, Ts2 = hotShell ? Tho : Tco, tt1 = hotShell ? Tci : Thi, tt2 = hotShell ? Tco : Tho;
  Pp = (tt2 - tt1) / (Ts1 - tt1); Rr = (Ts1 - Ts2) / (tt2 - tt1);
  if (steam) { Fr = { F: 1, ok: true, Ps: null }; }
  else if (isST(arr)) Fr = Fshells(Pp, Rr, Ns);
  var cross = arr !== 'paralelo' && Tco > Tho; // cruce de temperaturas
  if (eq !== 'st') return computeEq(eq, s, { hf: hf, cf: cf, steam: steam, arr: arr, Thi: Thi, Tci: Tci, target: target, bal: bal, mh: mh, d1: d1, d2: d2, LMTD: LMTD, Pp: Pp, Rr: Rr, cross: cross });
  // ---- geometría
  var tb = byId(TUBES, s.tube), d = tb.d, di = d - 2 * tb.t, layout = s.layout, pt = tubePitch(layout, d), head = byId(HEADS, s.head);
  var Ds = SHELL_IN[s.shellIdx] * IN, L = LEN_FT[s.lenIdx] * FT, Db = Ds - head.clr(Ds);
  var lay = tubeLayout(Db, d, pt, layout, Np, head.id), Nt = lay.pts.length;
  var B = Math.max(0.05, s.baff * Ds), Nb = Math.max(1, Math.floor(L / B) - 1);
  var Ageo = Ns * Nt * Math.PI * d * L, Aav = s.Amode === 'dato' ? s.Adato : Ageo;
  var mat = byId(MATS, s.mat);
  // ---- lado tubos y lado coraza
  var tubeF = hotShell ? cf : hf, shellF = hotShell ? hf : cf, mt = hotShell ? mc : mh, ms = hotShell ? mh : mc;
  var Ttm = hotShell ? 0.5 * (Tci + Tco) : 0.5 * (Thi + Tho), Tsm = hotShell ? 0.5 * (Thi + Tho) : 0.5 * (Tci + Tco);
  var hi, ho, Tw = 0.5 * (Ttm + Tsm), tube = {}, shell = {}, k;
  for (k = 0; k < 4; k++) {
    var pt_ = pc(tubeF, Ttm), muwT = pc(tubeF, Tw).mu, At = (Nt / Np) * Math.PI * di * di / 4, ut = mt / (pt_.rho * At);
    var Ret = pt_.rho * ut * di / pt_.mu, Prt = pt_.cp * pt_.mu / pt_.k, tn = tubeNu(Ret, Prt, di / L, pt_.mu / muwT);
    hi = tn.Nu * pt_.k / di;
    tube = { P: pt_, u: ut, Re: Ret, Pr: Prt, Nu: tn.Nu, f: tn.f, reg: tn.reg, h: hi, A: At, muw: muwT };
    if (steam) { ho = s.hCond; shell = { steam: true, h: ho, u: null, Re: null }; }
    else {
      var ps = pc(shellF, Tsm), muwS = pc(shellF, Tw).mu, As = Ds * B * (pt - d) / pt, Gs = ms / As, us = Gs / ps.rho;
      var de = layout === 'tri' ? 1.10 / d * (pt * pt - 0.917 * d * d) : 1.27 / d * (pt * pt - 0.785 * d * d);
      var Res = Gs * de / ps.mu, Prs = ps.cp * ps.mu / ps.k, vc = Math.pow(ps.mu / muwS, 0.14);
      var hoK = 0.36 * ps.k / de * Math.pow(Res, 0.55) * Math.cbrt(Prs) * vc;
      var fb = 0.1955, Sb = fb * Math.PI * Ds * Ds / 4 - fb * Nt * Math.PI * d * d / 4, Sc = B * Ds * (1 - d / pt), Ge = Math.sqrt((ms / Sb) * (ms / Sc));
      var hoD = 0.2 * ps.k / d * Math.pow(d * Ge / ps.mu, 0.6) * Math.pow(Prs, 0.33) * vc;
      ho = s.shellCorr === 'donohue' ? hoD : hoK;
      shell = { P: ps, u: us, G: Gs, As: As, de: de, Re: Res, Pr: Prs, h: ho, hK: hoK, hD: hoD, Ge: Ge, muw: muwS };
    }
    // temperatura de pared: la resistencia de cada película pesa sobre su lado
    var Ti_ = Ttm, To_ = Tsm, ri = d / (di * hi), ro = 1 / ho; Tw = To_ + (Ti_ - To_) * ro / (ro + ri);
  }
  var Rw = d * Math.log(d / di) / (2 * mat.k);
  var Rfo = hotShell ? s.rfHot : s.rfCold, Rfi = hotShell ? s.rfCold : s.rfHot;
  if (steam) Rfo = s.rfHot;
  var Uc, Ud, res;
  if (s.Umode === 'dato') { Uc = s.Uclean; Ud = 1 / (1 / Uc + s.Rd); res = { o: null, i: null, w: null, f: s.Rd, c: 1 / Uc }; }
  else {
    Uc = 1 / (1 / ho + Rw + d / (di * hi)); Ud = 1 / (1 / Uc + Rfo + (d / di) * Rfi);
    res = { o: 1 / ho, w: Rw, i: d / (di * hi), fo: Rfo, fi: (d / di) * Rfi };
  }
  // ---- diseño: área requerida
  var Areq = (bal.physical && isFinite(LMTD) && Fr.ok) ? Q / (Ud * Fr.F * LMTD) : NaN, AreqC = (bal.physical && isFinite(LMTD) && Fr.ok) ? Q / (Uc * Fr.F * LMTD) : NaN;
  // ---- evaluación (rating) con el área disponible: ε-NTU
  var Chr = steam ? Infinity : mh * cph, Ccr = Cc, Cmin = Math.min(Chr, Ccr), Cmax = Math.max(Chr, Ccr), Cr = isFinite(Cmax) ? Cmin / Cmax : 0;
  var NTU = Ud * Aav / Cmin, eps = epsOf(isST(arr) ? 'E' : arr, Ns, NTU, Cr), Qr = eps * Cmin * (Thi - Tci);
  var rate = { NTU: NTU, Cr: Cr, eps: eps, Q: Qr, Cmin: Cmin, Cmax: Cmax, minSide: Chr <= Ccr ? 'caliente' : 'frío',
    Tho: steam ? Thi : Thi - Qr / Chr, Tco: Tci + Qr / Ccr };
  // con el área requerida (verificación del Taller: ε-NTU debe devolver las mismas temperaturas)
  var NTUreq = isFinite(Areq) ? Ud * Areq / Cmin : NaN, epsReq = isFinite(NTUreq) ? epsOf(isST(arr) ? 'E' : arr, Ns, NTUreq, Cr) : NaN;
  // ---- caídas de presión
  var dPt = Ns * Np * (tube.f * L / di * Math.pow(tube.P.mu / tube.muw, tube.Re < 2300 ? -0.25 : -0.14) + 2.5) * tube.P.rho * tube.u * tube.u / 2;
  var dPs = null;
  if (!steam) { var fs = Math.exp(0.576 - 0.19 * Math.log(Math.max(shell.Re, 50))); dPs = Ns * fs * shell.G * shell.G * (Nb + 1) * Ds / (2 * shell.P.rho * shell.de * Math.pow(shell.P.mu / shell.muw, 0.14)); shell.fs = fs; }
  // ---- velocidades de diseño del capítulo 22 del libro
  var vt = vBook(hotShell ? cf : hf);
  var geo = { d: d, di: di, pt: pt, Ds: Ds, Db: Db, L: L, B: B, Nb: Nb, Nt: Nt, Np: Np, Ns: Ns, lay: lay, head: head, tb: tb, layout: layout, LDs: L / Ds, Ageo: Ageo };
  var epsFn = function (NTU, Cr) { return epsOf(isST(arr) ? 'E' : arr, Ns, NTU, Cr); };
  var R = { s: s, eq: 'st', lab: { a: 'tubos', b: 'coraza', A: 'Tubos', B: 'Coraza', sa: 'tubos', sb: 'coraza' }, epsFn: epsFn, vs: steam ? null : [0.3, 1.0], dpLimT: dpBook(tube.P), dpLimS: steam ? null : dpBook(shell.P), hf: hf, cf: cf, steam: steam, arr: arr, Ns: Ns, Np: Np, hotShell: hotShell, Thi: Thi, Tci: Tci, target: target, bal: bal,
    d1: d1, d2: d2, LMTD: LMTD, P: Pp, R: Rr, Fr: Fr, F: Fr.F, cross: cross, geo: geo, mat: mat, tube: tube, shell: shell, tubeF: tubeF, shellF: shellF,
    Tw: Tw, Uc: Uc, Ud: Ud, res: res, Ugeo: 1 / (1 / ho + Rw + d / (di * hi)), Rw: Rw, Areq: Areq, AreqC: AreqC, Aav: Aav, over: isFinite(Areq) ? Aav / Areq - 1 : NaN,
    rate: rate, NTUreq: NTUreq, epsReq: epsReq, dPt: dPt, dPs: dPs, vt: vt, Ch: Chr, Cc: Ccr };
  return R;
}
/* La operación. Con las entradas, los caudales y el equipo instalado, las salidas son una consecuencia: las da ε-NTU con
   el área y el U del equipo. Las propiedades y los coeficientes se toman a la temperatura media de cada corriente, que
   depende de esas salidas, así que se itera hasta que la salida con la que se evalúan es la misma que devuelve el equipo.
   El balance cierra siempre: el calor que cede el caliente es el que recibe el frío.
   Lo que pide el proceso (la salida objetivo y el límite de retorno del frío) no entra en la operación: con él se
   calcula aparte el diseño (R.spec), que dice qué área haría falta y si el objetivo es posible con estos caudales. */
function compute(s) {
  var hf = byId(FLUIDS, s.hot), cf = byId(FLUIDS, s.eq === 'ac' ? 'aire' : s.cold), steam = !!hf.steam, key = steam ? 'Tco' : 'Tho', side = steam ? 'cold' : 'hot';
  var Thi = steam ? waterTsat(s.pSteam) : s.Thi, R = null, k, o;
  // punto de partida: la mitad del calor máximo con las propiedades de las entradas, así las dos salidas arrancan entre
  // las dos entradas aunque un caudal sea mucho mayor que el otro
  var Ch0 = steam ? Infinity : s.mh * (s.constProps ? s.cpHot * 1000 : hf.props(Thi, s).cp);
  var Cc0 = s.mc * (s.constProps ? (s.eq === 'ac' ? 1006 : s.cpCold * 1000) : cf.props(s.Tci, s).cp), Q0 = 0.5 * Math.min(Ch0, Cc0) * (Thi - s.Tci);
  var x = steam ? s.Tci + Q0 / Cc0 : Thi - Q0 / Ch0;
  // iteración directa; si oscila (fluidos muy viscosos, donde h cambia mucho con la temperatura) se amortigua el paso
  var w = 1, dprev = null;
  for (k = 0; k < 80; k++) {
    o = { target: side }; o[key] = x;
    R = designFor(Object.assign({}, s, o));
    var d = R.rate[key] - x;
    if (!isFinite(d) || Math.abs(d) < 1e-7) break;
    if (dprev !== null && d * dprev < 0) w = Math.max(0.05, w * 0.5);
    x += w * d; dprev = d;
  }
  o = { target: side }; o[key] = x; R = designFor(Object.assign({}, s, o));
  var b = R.bal;
  b.closes = true; b.limit = null; b.Qcmax = null; b.mcNeed = null;
  b.physical = R.Thi > R.Tci + 1e-9 && b.Q > 0;
  // lo que pide el proceso: el diseño con la salida objetivo y el límite de retorno del frío
  var sp = designFor(s), sb = sp.bal, tg = sp.target, AC = R.eq === 'ac';
  var goal = tg === 'hot' ? s.Tho : s.Tco;
  R.spec = { target: tg, goal: goal, Q: sb.Q, Tho: sb.Tho, Tco: sb.Tco, mh: sb.mh, cph: sb.cph, cpc: sb.cpc, lam: sb.lam,
    limit: AC ? null : sb.limit, Qcmax: AC ? null : sb.Qcmax, mcNeed: AC ? null : sb.mcNeed, limitOk: AC || sb.closes, physical: sb.physical,
    d1: sp.d1, d2: sp.d2, LMTD: sp.LMTD, P: sp.P, R: sp.R, Fr: sp.Fr, F: sp.F, NH: sp.NH, Ud: sp.Ud, Uc: sp.Uc, Areq: sp.Areq, AreqC: sp.AreqC,
    NTUreq: sp.NTUreq, epsReq: sp.epsReq, Ch: sp.Ch, Cc: sp.Cc, Cmin: sp.rate.Cmin, Cr: sp.rate.Cr, cross: sp.cross };
  var sc = R.spec;
  // ¿llega el equipo? y ¿el frío vuelve dentro de su límite?
  sc.met = tg === 'hot' ? b.Tho <= goal + 0.05 : b.Tco >= goal - 0.05;
  sc.coldOk = AC || tg !== 'hot' || b.Tco <= s.TcoMax + 0.05;
  sc.ok = sc.physical && sc.limitOk && sc.Fr.ok && isFinite(sc.Areq);
  R.target = tg;
  R.Areq = sc.Areq; R.AreqC = sc.AreqC; R.NTUreq = sc.NTUreq; R.epsReq = sc.epsReq;
  R.over = sc.ok ? R.Aav / sc.Areq - 1 : NaN;
  R.warn = diagnose(R);
  return R;
}
/* costo (estimación clase 5, ±40 %): correlación de Towler y Sinnott para tubos y coraza con haz en U,
   C = 28 000 + 54·S^1,2 US$ (base 2010, S en m² por coraza, válida de 10 a 1000 m²), llevada a 2026 con ×1,6
   y multiplicada por el factor del material de los tubos. Bombeo: P = V̇·ΔP/η con η = 0,70; capital anualizado
   con el factor de recuperación de capital al 12 %. Nada de esto está en el libro. */
function econ(R, s) {
  var Ns = R.Ns, Au = R.Aav / Ns, fm = R.mat.fm, buy, range, note, outRange;
  if (R.eq === 'pl') { // placas y bastidor (Towler y Sinnott): 1 600 + 210·S^0,95, de 1 a 500 m², placas de inoxidable
    fm = Math.max(1, R.mat.fm / 1.6); buy = (1600 + 210 * Math.pow(Math.max(Au, 1), 0.95)) * 1.6 * fm; range = '1 a 500 m²'; outRange = Au < 1 || Au > 500;
    note = 'Compra: correlación de Towler y Sinnott para placas y bastidor (C = 1 600 + 210·S⁰·⁹⁵ US$, base 2010, placas de inoxidable) llevada a 2026 con ×1,6; el titanio multiplica por ' + fmtN(3.6 / 1.6, 2) + '.';
  } else if (R.eq === 'dp') { // doble tubo (Towler y Sinnott): 1 900 + 2 500·S, de 1 a 80 m²
    buy = (1900 + 2500 * Math.max(Au, 1)) * 1.6 * fm; range = '1 a 80 m²'; outRange = Au < 1 || Au > 80;
    note = 'Compra: correlación de Towler y Sinnott para doble tubo (C = 1 900 + 2 500·S US$, base 2010) llevada a 2026 con ×1,6 y multiplicada por el factor del material: crece casi lineal con el área, por eso solo conviene en equipos pequeños.';
  } else if (R.eq === 'ac') { // aeroenfriador: sin correlación en el libro; estimación por área desnuda (supuesto del simulador)
    var Ab = R.geo.Abare; buy = (30000 + 1500 * Math.pow(Math.max(Ab, 10), 0.9)) * fm; range = 'supuesto'; outRange = false; Au = R.Aav;
    note = 'Compra: estimación propia del simulador sobre el área de tubo desnudo (C ≈ 30 000 + 1 500·S_desnuda⁰·⁹ US$ de 2026), porque ni el libro ni Towler y Sinnott traen una correlación para aeroenfriadores. Tómela como orden de magnitud. El ventilador consume V̇·ΔP/η con η = 0,60.';
  } else {
    buy = Ns * (28000 + 54 * Math.pow(Math.max(Au, 5), 1.2)) * 1.6 * fm; range = '10 a 1000 m²'; outRange = Au < 10 || Au > 1000;
    note = 'Compra: correlación de Towler y Sinnott para tubos y coraza (C = 28 000 + 54·S¹·² US$ por coraza, base 2010) llevada a 2026 con ×1,6 y multiplicada por el factor del material.';
  }
  var i = 0.12, n = s.life, crf = i * Math.pow(1 + i, n) / (Math.pow(1 + i, n) - 1), capY = buy * crf;
  var mt = R.hotShell ? R.s.mc : R.bal.mh, ms = R.hotShell ? R.bal.mh : R.s.mc;
  var Wt = !R.tube.P || R.dPt == null ? 0 : mt / R.tube.P.rho * R.dPt / 0.7, Ws = R.steam && R.eq !== 'ac' || !R.shell.P ? 0 : ms / R.shell.P.rho * R.dPs / (R.eq === 'ac' ? 0.6 : 0.7);
  var pumpY = (Wt + Ws) / 1000 * s.hours * s.cEnergy;
  return { buy: buy, capY: capY, crf: crf, Wt: Wt, Ws: Ws, pumpY: pumpY, totY: capY + pumpY, Au: Au, outRange: outRange, range: range, note: note, fm: fm };
}
/* la caída de presión contra su límite del capítulo 22 (R.dpLimT, R.dpLimS): pasa el límite, advertencia; pasa
   el límite sobre 0,7, crítico, como en los avisos */
function dpEstado(P, lim) { return P <= lim ? 'ok' : (P <= lim / 0.7 ? 'w' : 'c'); }
function dpRegla(lim, nota) { return '≤ ' + fmtN(lim / 1000, 0) + ' kPa (' + (nota || 'capítulo 22') + ')'; }
/* tablero de criterios: estado ok / w / c / na de cada regla de diseño */
function criteria(R) {
  var s = R.s, b = R.bal, g = R.geo, geomOn = !(s.Umode === 'dato' && s.Amode === 'dato'), out = [];
  var band = function (v, ok0, ok1, w0, w1) { return v >= ok0 && v <= ok1 ? 'ok' : (v >= w0 && v <= w1 ? 'w' : 'c'); };
  var add = function (name, val, rule, st) { out.push({ n: name, v: val, r: rule, st: st }); };
  var sc = R.spec, hotT = R.target === 'hot', opT = hotT ? b.Tho : b.Tco;
  add('Objetivo del proceso', (hotT ? 'el caliente sale a ' : 'el frío sale a ') + fmtN(opT, 1) + ' °C', (hotT ? '≤ ' : '≥ ') + fmtN(sc.goal, 1) + ' °C', b.physical && sc.met ? 'ok' : 'c');
  if (hotT && sc.limit != null) add('Retorno del frío', fmtN(b.Tco, 1) + ' °C', '≤ ' + fmtN(sc.limit, 1) + ' °C (red de servicios)', sc.coldOk ? 'ok' : (sc.limitOk ? 'w' : 'c'));
  if ((isST(R.arr) || R.eq === 'pl' || R.eq === 'ac') && !R.steam) add('Factor F', R.Fr.ok ? fmtN(R.F, 3) : 'imposible', R.eq === 'pl' ? 'McCabe: ≈ 0,9 a 0,95' : '≥ 0,80, nunca bajo 0,75 (capítulo 22)', !R.Fr.ok ? 'c' : band(R.F, 0.8, 1.01, 0.75, 1.01));
  else add('Factor F', '1', R.steam ? 'un lado a T constante' : (R.arr === 'paralelo' ? 'paralelo: ΔTml propia' : 'contracorriente pura'), 'ok');
  add('Sobrediseño', isFinite(R.over) ? (R.over >= 0 ? '+' : '') + fmtN(100 * R.over, 0) + ' %' : 'objetivo imposible', '10 a 20 % sobre lo que pide el objetivo', !isFinite(R.over) || R.over < -0.005 ? 'c' : (R.over >= 0.0999 && R.over <= 0.2001 ? 'ok' : 'w'));
  if (R.eq !== 'st') { criteriaEq(R, add, band, geomOn); return out; }
  var vt = R.vt;
  add('Velocidad en tubos', fmtN(R.tube.u, 2) + ' m/s', fmtN(vt[0], 1) + ' a ' + fmtN(vt[1], 1) + ' m/s', geomOn ? band(R.tube.u, vt[0], vt[1], 0.6 * vt[0], 1.4 * vt[1]) : 'na');
  add('Reynolds en tubos', fmtN(R.tube.Re, 0), '≥ 10⁴ turbulento', geomOn ? (R.tube.Re >= 1e4 ? 'ok' : (R.tube.Re >= 2300 ? 'w' : 'c')) : 'na');
  if (!R.steam) add('Velocidad en coraza', fmtN(R.shell.u, 2) + ' m/s', '0,3 a 1,0 m/s', geomOn ? band(R.shell.u, 0.3, 1.0, 0.15, 1.5) : 'na');
  add('ΔP en tubos', fmtN(R.dPt / 1000, 1) + ' kPa', dpRegla(R.dpLimT), geomOn ? dpEstado(R.dPt, R.dpLimT) : 'na');
  if (!R.steam) add('ΔP en coraza', fmtN(R.dPs / 1000, 1) + ' kPa', dpRegla(R.dpLimS), geomOn ? dpEstado(R.dPs, R.dpLimS) : 'na');
  add('Esbeltez L/Ds', fmtN(g.LDs, 1), '5 a 10', geomOn ? band(g.LDs, 5, 10, 4, 12) : 'na');
  return out;
}
/* ensuciamiento con el tiempo (asintótico, Kern-Seaton): R_f(t) = R_f,diseño·(1 − e^(−t/τ))/(1 − e^(−t_c/τ)) */
function foulingRun(R, months, tau, tmax, n) {
  var s = R.s, out = [], Uc = R.Uc, Rd = s.Umode === 'dato' ? s.Rd : (R.res.fo + R.res.fi), norm = 1 - Math.exp(-months / tau);
  tmax = tmax || months * 1.5; n = n || 60;
  for (var i = 0; i <= n; i++) {
    var t = tmax * i / n, rf = Rd * (1 - Math.exp(-t / tau)) / Math.max(norm, 1e-6), U = 1 / (1 / Uc + rf);
    var NTU = U * R.Aav / R.rate.Cmin, e = R.epsFn(NTU, R.rate.Cr), Q = e * R.rate.Cmin * (R.Thi - R.Tci);
    out.push({ t: t, U: U, rf: rf, Q: Q, Tho: R.steam ? R.Thi : R.Thi - Q / R.Ch, Tco: R.Tci + Q / R.Cc });
  }
  return out;
}
function diagnose(R) {
  var w = [], s = R.s, b = R.bal, g = R.geo;
  function add(sev, t) { w.push({ sev: sev, t: t }); }
  var sc = R.spec, hotT = R.target === 'hot', who = hotT ? 'el caliente' : 'el frío', opT = hotT ? b.Tho : b.Tco, cold = R.cf.name.toLowerCase();
  if (!b.physical) add('c', 'El caliente entra a ' + fmtN(R.Thi, 1) + ' °C y el frío a ' + fmtN(R.Tci, 1) + ' °C: sin una diferencia a favor del caliente no hay intercambio posible.');
  // lo que pide el proceso: primero si es posible, después si este equipo llega
  if (b.physical && !sc.physical) add('c', 'Lo que pide el proceso viola la segunda ley: ' + (hotT ? 'para que el caliente salga a ' + fmtN(sc.goal, 1) + ' °C, el frío tendría que salir a ' + fmtN(sc.Tco, 1) + ' °C' : 'para que el frío salga a ' + fmtN(sc.goal, 1) + ' °C, el caliente tendría que salir a ' + fmtN(sc.Tho, 1) + ' °C') + ', y el frío no puede salir más caliente que la entrada del caliente ni el caliente más frío que la entrada del frío' + (R.arr === 'paralelo' ? '; en paralelo, además, el frío nunca supera la salida del caliente' : '') + '. Ningún equipo lo logra: cambie el objetivo o los caudales.');
  else if (b.physical && !sc.limitOk) {
    add('c', 'Lo que pide el proceso no es posible con estos caudales: para que el caliente salga a ' + fmtN(sc.goal, 1) + ' °C tiene que ceder ' + fmtKW(sc.Q / 1000) + ' kW, y con ' + fmtN(s.mc, 2) + ' kg/s el frío tendría que volver a ' + fmtN(sc.Tco, 1) + ' °C. Dentro de su límite de ' + fmtN(sc.limit, 0) + ' °C solo absorbe ' + fmtKW(sc.Qcmax / 1000) + ' kW (' + fmtN(100 * sc.Qcmax / sc.Q, 0) + ' % de la carga). Ninguna área lo arregla: hace falta al menos ' + fmtN(sc.mcNeed, 2) + ' kg/s de ' + cold + ', u otra decisión (escena «Lo que pide el proceso»).');
  }
  else if (b.physical && R.eq === 'st' && isST(R.arr) && !R.steam && !sc.Fr.ok) add('c', 'Con ' + NCOR[R.Ns] + ' lo que pide el proceso es imposible (el logaritmo de F se vuelve negativo): ninguna área de este arreglo lleva ' + who + ' a ' + fmtN(sc.goal, 1) + ' °C. ' + (R.Ns < 3 ? 'Pase a ' + NCOR[R.Ns + 1] + ' en serie o a contracorriente pura.' : 'Hacen falta más corazas o contracorriente pura.'));
  if (b.physical && !sc.met) add('c', 'No llega al objetivo: con ' + fmtN(R.Aav, 1) + ' m² ' + who + ' sale a ' + fmtN(opT, 1) + ' °C y el proceso pide ' + (hotT ? 'a lo sumo ' : 'al menos ') + fmtN(sc.goal, 1) + ' °C' + (hotT && !sc.coldOk ? ', y el ' + cold + ' vuelve a ' + fmtN(b.Tco, 1) + ' °C, sobre su límite de ' + fmtN(sc.limit, 0) + ' °C' : '') + '.' + (isFinite(R.over) ? ' El objetivo pide ' + fmtN(R.Areq, 1) + ' m² con este U.' : ''));
  if (b.physical && hotT && sc.limitOk && !sc.coldOk) add('w', 'Con este equipo el ' + cold + ' vuelve a ' + fmtN(b.Tco, 1) + ' °C, sobre su límite de ' + fmtN(sc.limit, 0) + ' °C: el equipo transfiere más de lo que pide el objetivo (el caliente sale a ' + fmtN(b.Tho, 1) + ' °C) y ese calor de más lo lleva el frío. En la planta se regula: más caudal de frío o un bypass del caliente.');
  // F del equipo en operación (siempre existe: sale de ε-NTU); si lo que no tiene solución es el objetivo, ya se dijo arriba
  if (b.physical && R.eq === 'st' && isST(R.arr) && !R.steam && R.Fr.ok) {
    if (R.F < 0.75) add('c', 'F = ' + fmtN(R.F, 3) + ' está por debajo de 0,75: el diseño queda en la zona empinada de la curva, donde un pequeño error en las temperaturas cambia mucho el área. El capítulo 22 nunca acepta un F por debajo de 0,75: agregue una coraza.');
    else if (R.F < 0.8) add('w', 'F = ' + fmtN(R.F, 3) + ': sobre el mínimo absoluto de 0,75, pero el capítulo 22 mantiene un diseño en 0,80 o más.');
  }
  if (R.cross && R.arr === '1-n' && R.Fr.ok) add('w', 'Hay cruce de temperaturas (el frío sale más caliente que el caliente): una sola coraza 1-2 lo tolera mal; dos corazas se acercan a la contracorriente.');
  if (R.arr === 'paralelo' && b.physical && R.rate.NTU > 2) add('w', 'En paralelo la efectividad tiene techo 1/(1 + Cr) = ' + fmtN(1 / (1 + R.rate.Cr), 3) + ': más área ya casi no sirve. En contracorriente el mismo equipo llegaría a ε = ' + fmtN(epsOf('contra', 1, R.rate.NTU, R.rate.Cr), 3) + '.');
  var closes = b.physical;
  if (isFinite(R.over) && b.physical && sc.met) {
    if (Math.abs(R.over) <= 0.005) add('ok', 'El área instalada es la que pide el objetivo (' + fmtN(R.Areq, 1) + ' m²): ' + who + ' sale justo a ' + fmtN(opT, 1) + ' °C, sin margen para ensuciamiento ni errores en las propiedades.');
    else if (R.over < 0.1) add('w', 'Sobrediseño de solo ' + fmtN(100 * R.over, 0) + ' % sobre lo que pide el objetivo: poco margen para errores en propiedades o ensuciamiento mayor (se busca 10 a 20 %).');
    else if (R.over > 0.5) add('w', 'Sobrediseño de ' + fmtN(100 * R.over, 0) + ' %: el equipo es mucho más grande de lo que pide el objetivo (' + who + ' sale a ' + fmtN(opT, 1) + ' °C contra ' + fmtN(sc.goal, 1) + ' °C). Con menos área cumpliría igual.');
  }
  var geomOn = !(s.Umode === 'dato' && s.Amode === 'dato');
  if (!geomOn) add('ok', 'U y A son datos del enunciado: la geometría de los controles solo da forma al dibujo y no entra en el cálculo, así que no se revisan sus velocidades ni sus caídas de presión.');
  if (R.eq !== 'st') { diagnoseEq(R, add, geomOn, closes); return finishDiag(R, w, add, closes, geomOn); }
  if (s.Umode === 'dato' && isFinite(R.Ugeo) && (R.Ugeo < 0.5 * s.Uclean || R.Ugeo > 2 * s.Uclean)) add(geomOn ? 'w' : 'ok', 'Con la geometría de los controles, las correlaciones darían un U limpio de ' + fmtN(R.Ugeo, 0) + ' W/m²K, contra ' + fmtN(s.Uclean, 0) + ' del dato. ' + (R.Ugeo < s.Uclean ? 'Para llegar al dato harían falta velocidades mayores: menos tubos por paso, más pasos o bafles más cerrados.' : 'El dato es conservador para este haz.'));
  if (geomOn) {
    var ut = R.tube.u, vt = R.vt;
    if (ut < vt[0] * 0.999) add('w', 'Velocidad en tubos de ' + fmtN(ut, 2) + ' m/s, bajo el rango de ' + fmtN(vt[0], 1) + ' a ' + fmtN(vt[1], 1) + ' m/s del capítulo 22: h bajo y más ensuciamiento. Aumente los pasos o reduzca la coraza.');
    else if (ut > vt[1] * 1.001) add('w', 'Velocidad en tubos de ' + fmtN(ut, 2) + ' m/s, sobre el rango de ' + fmtN(vt[0], 1) + ' a ' + fmtN(vt[1], 1) + ' m/s: la caída de presión crece con v² y hay erosión.');

  if (R.tube.Re < 2300) add('w', 'Flujo laminar en tubos (Re = ' + fmtN(R.tube.Re, 0) + '): h muy bajo. Un fluido viscoso suele ir mejor por la coraza, donde el flujo cruzado sí es turbulento (McCabe).');
  if (R.dPt > R.dpLimT) add(R.dPt > R.dpLimT / 0.7 ? 'c' : 'w', 'Caída de presión en tubos de ' + fmtN(R.dPt / 1000, 0) + ' kPa, sobre los ' + fmtN(R.dpLimT / 1000, 0) + ' kPa que admite el capítulo 22 para este líquido (35 kPa por debajo de 1 mPa·s; 50 a 70 kPa entre 1 y 10 mPa·s).');
  if (R.dPs && R.dPs > R.dpLimS) add(R.dPs > R.dpLimS / 0.7 ? 'c' : 'w', 'Caída de presión en la coraza de ' + fmtN(R.dPs / 1000, 0) + ' kPa, sobre los ' + fmtN(R.dpLimS / 1000, 0) + ' kPa del capítulo 22 para este líquido. Abra el espaciado de bafles.');
  if (R.shell.Re && R.shell.Re < 2000) add('w', 'Reynolds de coraza de ' + fmtN(R.shell.Re, 0) + ': por debajo de 2000 ' + (s.shellCorr === 'kern' ? 'la correlación de Kern sale de su rango de validez (2000 a 10⁶). Compare con Donohue, que da ' + fmtN(R.shell.hD, 0) + ' contra ' + fmtN(R.shell.hK, 0) + ' W/m²K de Kern.' : 'el flujo cruzado deja de ser turbulento y cualquier correlación de coraza es menos confiable (Kern daría ' + fmtN(R.shell.hK, 0) + ' W/m²K).'));
  if (g.lay.tight) add('w', 'Con ' + R.Np + ' pasos por coraza no caben las particiones: el haz tiene solo ' + g.lay.rows + ' filas de tubos y cada placa divisoria necesita una fila libre. Use menos pasos o una coraza mayor.');
  else if (R.Np > 1) { var pmn = Math.min.apply(null, g.lay.perPass), pmx = Math.max.apply(null, g.lay.perPass); if (pmn < 0.6 * g.Nt / R.Np) add('w', 'Los pasos quedan desparejos (' + pmn + ' a ' + pmx + ' tubos por paso): con particiones en cinta, las filas cortas de los bordes no alcanzan. La velocidad cambia de un paso a otro; use menos pasos o una coraza mayor.'); }
  if (g.LDs < 4 || g.LDs > 12) add('w', 'Relación L/Ds = ' + fmtN(g.LDs, 1) + ': lo habitual es 5 a 10. ' + (g.LDs < 4 ? 'Equipo corto y ancho, caro por área.' : 'Equipo muy esbelto: vibración y soportes.'));
  }
  return finishDiag(R, w, add, closes, geomOn);
}
/* lo que vale para todos los equipos: propiedades fuera de rango, recuperadores, agua de torre, lado del caliente, corrosión */
function finishDiag(R, w, add, closes, geomOn) {
  var s = R.s, b = R.bal;
  // cada fluido trae el intervalo de temperatura de sus datos (FLUIDS[].T): fuera de él las propiedades se extrapolan
  [[R.hf, 'caliente', R.steam ? null : [R.Thi, b.Tho]], [R.cf, 'frío', [R.Tci, b.Tco]]].forEach(function (q) {
    var f = q[0], ts = q[2]; if (!f.T || !ts) return;
    if (!(b.physical && closes)) ts = [ts[0]]; // sin intercambio posible solo se revisa la entrada
    var hi = Math.max.apply(null, ts), lo = Math.min.apply(null, ts), up = hi > f.T[1] + 0.05;
    if (!up && !(lo < f.T[0] - 0.05)) return;
    add('w', 'El fluido ' + q[1] + ' (' + f.short + ') ' + (up ? 'llega a ' + fmtN(hi, 1) : 'baja a ' + fmtN(lo, 1)) + ' °C, fuera del intervalo de sus datos de propiedades (' + f.T[0] + ' a ' + f.T[1] + ' °C): ahí se extrapolan y el resultado es menos confiable.' + (f.id === 'etanol' && up && hi > 78 ? ' A presión atmosférica el etanol hierve a 78 °C.' : (f.id === 'pectina' && up ? ' A presión atmosférica el extracto, que es casi agua, hierve cerca de 100 °C.' : '')));
  });
  if (s.hot === s.cold) add('ok', 'Caliente y frío son el mismo fluido (' + R.hf.short + '): es un recuperador de calor, como cuando el producto caliente precalienta la alimentación. El cálculo es el mismo.');
  if (closes && R.cf.id === 'agua' && R.bal.Tco > 50) add('w', 'El agua de enfriamiento vuelve a ' + fmtN(R.bal.Tco, 1) + ' °C: sobre 45 a 50 °C precipitan las sales y la torre se ensucia.');
  if (R.eq === 'st' && !R.hotShell && R.hf.id !== 'vapor' && R.Thi > 150) add('ok', 'El caliente va por los tubos: McCabe lo recomienda por seguridad y ahorro de energía (la coraza queda a menor temperatura).');
  if (R.eq === 'st' && R.hotShell && !R.steam && R.Thi > 120) {
    var viscous = R.shell.P && R.tube.P && R.shell.P.mu > 3 * R.tube.P.mu;
    if (viscous) add('ok', 'El caliente (' + fmtN(R.Thi, 0) + ' °C) va por la coraza. McCabe pone los muy calientes por los tubos, pero también los muy viscosos por la coraza: con ' + R.hf.short + ' (' + fmtN(R.shell.P.mu * 1000, 1) + ' mPa·s contra ' + fmtN(R.tube.P.mu * 1000, 2) + ' mPa·s ' + (/agua/i.test(R.tubeF.name) ? 'del agua' : 'en los tubos') + ') manda la viscosidad' + '.');
    else add('w', 'El fluido caliente (' + fmtN(R.Thi, 0) + ' °C) va por la coraza: McCabe sugiere los muy calientes por los tubos, por seguridad y para no perder calor por la coraza.');
  }
  if ((R.hf.id === 'pectina' || R.cf.id === 'pectina') && (R.mat.id === 'cs' || R.mat.id === 'adm')) add('c', 'El extracto es ácido (pH 1,5 a 2,5): ' + R.mat.name.toLowerCase() + ' se corroe. Use acero inoxidable 316 o titanio.');
  if (!w.some(function (x) { return x.sev !== 'ok'; })) w.unshift({ sev: 'ok', t: 'El equipo cumple: llega al objetivo' + (isFinite(R.over) && R.over > 0.005 ? ' con margen' : '') + ', F está en zona segura' + (geomOn ? ' y las velocidades y caídas de presión están en rango.' : '.') });
  return w;
}
/* ====================================================================
   Los otros equipos: placas con empaques, doble tubo y aeroenfriador.
   designFor() hace el balance y la ΔTml de todos; aquí van la geometría,
   los coeficientes, F, la efectividad y las caídas de presión de cada uno.
   · Placas (McCabe, cap. 15): Nu = 0,37·Re^0,67·Pr^0,33 con Dₑ = 2·b
     (h sobre el área nominal de la placa), f = 2,5·Re^−0,3 en Fanning,
     F según el número de unidades N_H (≈ 0,95 con N_H = 3; ≈ 0,9 con 5,3).
   · Doble tubo: tubo interior y ánulo con las correlaciones de tubos
     (Gnielinski o Sieder-Tate), el ánulo con Dₑ = D₂ − D₁ (McCabe).
   · Aeroenfriador: tubos aleteados en flujo cruzado con el aire; la
     eficiencia de aleta es la de McCabe (ec. 15.18, aleta recta con largo
     corregido); el h del aire (Briggs y Young) y su caída de presión
     (Robinson y Briggs) son del simulador.
   ==================================================================== */
// placas: ancho, largo efectivo entre puertos, separación y espesor
var PL_W = [0.3, 0.5, 0.75, 1.0], PL_L = [0.6, 1.0, 1.5, 1.8, 2.5, 3.6], PL_B = [2, 3, 4, 5], PL_T = [0.5, 0.6, 0.7, 0.8];
/* F de un intercambiador de placas en contracorriente (McCabe): baja con N_H por los canales de los extremos, que
   intercambian por un solo lado, y por el zigzag. McCabe da dos valores: ≈ 0,95 con N_H = 3 y ≈ 0,9 con N_H = 5,33
   (ejemplo 15.5); entre ellos y hacia los lados el simulador interpola en línea recta. */
function Fplate(NH) { if (!(NH > 0)) return 1; var F = NH <= 3 ? 1 - NH / 60 : 0.95 - 0.05 * (NH - 3) / 2.333; return Math.max(0.75, F); }
// el F que cumple N_H = NTU·F (para la evaluación con un área dada)
function FplateAt(NTU) { var F = 1; for (var i = 0; i < 40; i++) F = Fplate(NTU * F); return F; }
// doble tubo (tubería IPS cédula 40): diámetro interno del tubo exterior, externo e interno del tubo interior (m)
var DP_SIZES = [
  { id: '2x114', name: '2″ × 1¼″', D2: 0.05250, d: 0.04216, di: 0.03505 },
  { id: '25x114', name: '2½″ × 1¼″', D2: 0.06271, d: 0.04216, di: 0.03505 },
  { id: '3x2', name: '3″ × 2″', D2: 0.07793, d: 0.06033, di: 0.05250 },
  { id: '4x3', name: '4″ × 3″', D2: 0.10226, d: 0.08890, di: 0.07793 }
];
var DP_LEN = [12, 15, 20]; // largo de cada rama de la horquilla, pies (Kern)
// aeroenfriador: tubo de 1″ BWG 14 con aletas circulares de aluminio
var AC_TUBE = { d: 0.0254, di: 0.02118, pt: 0.0603, kf: 205 };
var AC_FIN = [{ id: 'f8', fpi: 8 }, { id: 'f10', fpi: 10 }, { id: 'f11', fpi: 11 }], AC_FH = [0.0127, 0.0159], AC_LEN = [6.1, 7.9, 9.1];

/* efectividad en flujo cruzado con ambos fluidos sin mezclar (aproximación de Incropera) y en contra-cruce con N pasos
   de tubos: cada paso es un flujo cruzado y los pasos se combinan como corazas en serie */
function epsCross(NTU, Cr) { if (Cr < 1e-9) return 1 - Math.exp(-NTU); return 1 - Math.exp((1 / Cr) * Math.pow(NTU, 0.22) * (Math.exp(-Cr * Math.pow(NTU, 0.78)) - 1)); }
function epsCrossN(NTU, Cr, N) {
  var e1 = epsCross(NTU / N, Cr); if (N === 1) return e1;
  if (Cr < 1e-9) return 1 - Math.exp(-NTU);
  if (Math.abs(Cr - 1) < 1e-9) return N * e1 / (1 + (N - 1) * e1);
  var z = Math.pow((1 - e1 * Cr) / (1 - e1), N); return isFinite(z) ? (z - 1) / (z - Cr) : 1;
}
function epsCounter(NTU, Cr) { if (Cr < 1e-9) return 1 - Math.exp(-NTU); if (Math.abs(Cr - 1) < 1e-9) return NTU / (1 + NTU); var e = Math.exp(-NTU * (1 - Cr)); return (1 - e) / (1 - Cr * e); }
/* F de un arreglo cualquiera a partir de su ε(NTU): el NTU de contracorriente que da la misma ε dividido por el NTU del
   arreglo. Sirve para el flujo cruzado del aeroenfriador. */
function Fgen(eps, Cr, epsFn) {
  if (!(eps > 0 && eps < 1)) return { F: NaN, ok: false };
  var ncf = Math.abs(Cr - 1) < 1e-9 ? eps / (1 - eps) : (Cr < 1e-9 ? -Math.log(1 - eps) : Math.log((1 - eps * Cr) / (1 - eps)) / (1 - Cr));
  var lo = 0, hi = 60; if (epsFn(hi, Cr) < eps) return { F: NaN, ok: false };
  for (var i = 0; i < 80; i++) { var m = (lo + hi) / 2; if (epsFn(m, Cr) < eps) lo = m; else hi = m; }
  var n = (lo + hi) / 2, F = ncf / n; return { F: F, ok: isFinite(F) && F > 0 && F <= 1.0001 };
}
function airProps(T) { var Tk = T + 273.15; return { rho: 101325 / (287.05 * Tk), mu: 1.458e-6 * Math.pow(Tk, 1.5) / (Tk + 110.4), cp: 1003.5 + 0.0002 * T * T, k: 0.02414 + 7.6e-5 * T }; }

/* un lado de las placas: velocidad por canal, Re, Nu y ΔP con la correlación de McCabe */
function plateSide(P, m, nch, b, w, Lflow) {
  var De = 2 * b, u = m / (P.rho * nch * b * w), Re = P.rho * u * De / P.mu, Pr = P.cp * P.mu / P.k;
  var Nu = 0.37 * Math.pow(Re, 0.67) * Math.pow(Pr, 0.33), f = 2.5 * Math.pow(Re, -0.3);
  return { P: P, u: u, Re: Re, Pr: Pr, Nu: Nu, h: Nu * P.k / De, f: f, dP: 2 * f * P.rho * u * u * Lflow / De, n: nch, De: De, reg: Re >= 400 ? 'turbulento (canales corrugados)' : (Re >= 100 ? 'transición (canales corrugados)' : 'laminar') };
}

/* designFor() de los equipos que no son de tubos y coraza. C trae el balance, la ΔTml y lo que ya se sabe. */
function computeEq(eq, s, C) {
  var hf = C.hf, cf = C.cf, steam = C.steam, bal = C.bal, mh = C.mh, mc = s.mc, pc = function (fl, T) { return fl.props(T, s); };
  var Thi = C.Thi, Tci = C.Tci, Tho = bal.Tho, Tco = bal.Tco, Q = bal.Q, mat = byId(MATS, s.mat);
  var Thm = 0.5 * (Thi + Tho), Tcm = 0.5 * (Tci + Tco), geo, tube, shell, Uc, Ud, res, Rw, Ugeo, dPt, dPs, vt, vs, Aav, Fr, epsFn, lab, hotShell, Tw = 0.5 * (Thm + Tcm), NH = null;
  var Rfh = s.rfHot, Rfc = s.rfCold;
  if (eq === 'pl') {
    // ---- placas: el caliente por los canales impares (lado b), el frío por los pares (lado a)
    var w = PL_W[s.plW], Lp = PL_L[s.plL], b = PL_B[s.plB] / 1000, tp = PL_T[s.plT] / 1000, Npl = s.plN, nSec = s.plSec, Nch = Npl - 1;
    var nh = Math.ceil(Nch / 2), nc = Math.floor(Nch / 2), Lflow = Lp * nSec;
    tube = plateSide(pc(cf, Tcm), mc, nc, b, w, Lflow); tube.A = nc * b * w;
    if (steam) { shell = { steam: true, h: s.hCond, u: null, Re: null, n: nh, dP: 0 }; }
    else { shell = plateSide(pc(hf, Thm), mh, nh, b, w, Lflow); shell.A = nh * b * w; }
    Rw = tp / mat.k; Ugeo = 1 / (1 / shell.h + Rw + 1 / tube.h);
    if (s.Umode === 'dato') { Uc = s.Uclean; Ud = 1 / (1 / Uc + s.Rd); res = { o: null, i: null, w: null, f: s.Rd, c: 1 / Uc }; }
    else { Uc = Ugeo; Ud = 1 / (1 / Uc + Rfh + Rfc); res = { o: 1 / shell.h, w: Rw, i: 1 / tube.h, fo: Rfh, fi: Rfc }; }
    var Ageo = nSec * (Npl - 2) * w * Lp; Aav = s.Amode === 'dato' ? s.Adato : Ageo;
    // N_H del fluido que más cambia de temperatura, con la ΔTml de contracorriente
    NH = Math.max(Thi - Tho, Tco - Tci) / C.LMTD; var F = Fplate(NH);
    Fr = { F: F, ok: isFinite(F), Ps: null, NH: NH };
    epsFn = function (NTU, Cr) { return epsCounter(NTU * FplateAt(NTU), Cr); };
    dPt = tube.dP; dPs = steam ? null : shell.dP; vt = [0.2, 1.0]; vs = [0.2, 1.0];
    Tw = Thm - (Thm - Tcm) * (1 / shell.h) / (1 / shell.h + 1 / tube.h);
    geo = { w: w, Lp: Lp, b: b, tp: tp, Npl: Npl, nSec: nSec, Nch: Nch, nh: nh, nc: nc, De: 2 * b, Ageo: Ageo, L: Lflow, H: Lp + 0.45 + 0.2 * w, Ns: 1, Np: 1 };
    lab = { a: 'canales del frío', b: 'canales del caliente', A: 'Canales del frío', B: 'Canales del caliente', sa: 'frío', sb: 'caliente' };
    hotShell = true;
  } else if (eq === 'dp') {
    // ---- doble tubo: horquillas en serie; el lado «coraza» es el ánulo
    var sz = byId(DP_SIZES, s.dpSize), Lleg = DP_LEN[s.dpLen] * FT, nhp = s.dpN, Ltot = 2 * Lleg * nhp;
    hotShell = steam ? true : s.hotShell;
    var inF = hotShell ? cf : hf, anF = hotShell ? hf : cf, min_ = hotShell ? mc : mh, man = hotShell ? mh : mc;
    var Tim = hotShell ? Tcm : Thm, Tam = hotShell ? Thm : Tcm, D2 = sz.D2, d = sz.d, di = sz.di, De = D2 - d, Aan = Math.PI / 4 * (D2 * D2 - d * d);
    for (var it = 0; it < 4; it++) {
      var Pi = pc(inF, Tim), ui = min_ / (Pi.rho * Math.PI * di * di / 4), Rei = Pi.rho * ui * di / Pi.mu, Pri = Pi.cp * Pi.mu / Pi.k, tn = tubeNu(Rei, Pri, di / Lleg, Pi.mu / pc(inF, Tw).mu);
      tube = { P: Pi, u: ui, Re: Rei, Pr: Pri, Nu: tn.Nu, f: tn.f, reg: tn.reg, h: tn.Nu * Pi.k / di, A: Math.PI * di * di / 4, muw: pc(inF, Tw).mu };
      if (steam) shell = { steam: true, h: s.hCond, u: null, Re: null };
      else {
        var Pa = pc(anF, Tam), ua = man / (Pa.rho * Aan), Rea = Pa.rho * ua * De / Pa.mu, Pra = Pa.cp * Pa.mu / Pa.k, ta = tubeNu(Rea, Pra, De / Lleg, Pa.mu / pc(anF, Tw).mu);
        shell = { P: Pa, u: ua, Re: Rea, Pr: Pra, Nu: ta.Nu, f: ta.f, reg: ta.reg, h: ta.Nu * Pa.k / De, A: Aan, De: De, muw: pc(anF, Tw).mu };
      }
      var ri = d / (di * tube.h), ro = 1 / shell.h; Tw = Tam + (Tim - Tam) * ro / (ro + ri);
    }
    Rw = d * Math.log(d / di) / (2 * mat.k); Ugeo = 1 / (1 / shell.h + Rw + d / (di * tube.h));
    var Rfo = hotShell ? Rfh : Rfc, Rfi = hotShell ? Rfc : Rfh;
    if (s.Umode === 'dato') { Uc = s.Uclean; Ud = 1 / (1 / Uc + s.Rd); res = { o: null, i: null, w: null, f: s.Rd, c: 1 / Uc }; }
    else { Uc = Ugeo; Ud = 1 / (1 / Uc + Rfo + (d / di) * Rfi); res = { o: 1 / shell.h, w: Rw, i: d / (di * tube.h), fo: Rfo, fi: (d / di) * Rfi }; }
    var AgeoD = nhp * 2 * Math.PI * d * Lleg; Aav = s.Amode === 'dato' ? s.Adato : AgeoD;
    Fr = { F: 1, ok: true, Ps: null };
    var arrD = C.arr; epsFn = function (NTU, Cr) { return epsOf(arrD, 1, NTU, Cr); };
    // ΔP: Fanning en el largo total más una cabeza y media de velocidad por curva de retorno en el tubo y una en el ánulo
    dPt = (tube.f * Ltot / di * Math.pow(tube.P.mu / tube.muw, tube.Re < 2300 ? -0.25 : -0.14) + 1.5 * nhp) * tube.P.rho * tube.u * tube.u / 2;
    dPs = steam ? null : (shell.f * Ltot / De + 1.0 * nhp) * shell.P.rho * shell.u * shell.u / 2;
    vt = vBook(hotShell ? cf : hf); vs = steam ? null : vBook(hotShell ? hf : cf);
    geo = { size: sz, D2: D2, d: d, di: di, De: De, Lleg: Lleg, nhp: nhp, Ltot: Ltot, Ageo: AgeoD, L: Ltot, Ns: 1, Np: 1 };
    lab = { a: 'tubo interior', b: 'ánulo', A: 'Tubo interior', B: 'Ánulo', sa: 'tubo', sb: 'ánulo' };
  } else {
    // ---- aeroenfriador: el proceso (caliente) por los tubos aleteados, el aire (frío) en flujo cruzado
    hotShell = false;
    var T = AC_TUBE, fin = byId(AC_FIN, s.acFin), lf = AC_FH[s.acFh], tf = 0.0004, sfin = 0.0254 / fin.fpi, Df = T.d + 2 * lf;
    var nRows = s.acRows, nPer = s.acTpr, Nt = nRows * nPer, Lt = AC_LEN[s.acLen], Npass = Math.min(s.acPass, nRows);
    // áreas por metro de tubo: aletas (dos caras más la punta), tubo descubierto entre aletas, interior
    var nfm = 1 / sfin, aFin = nfm * (2 * Math.PI / 4 * (Df * Df - T.d * T.d) + Math.PI * Df * tf), aBare = Math.PI * T.d * (1 - nfm * tf), aO = aFin + aBare, aI = Math.PI * T.di;
    // aire: velocidad de frente sobre el haz y velocidad máxima en el área libre de una fila
    var Pair = airProps(Tcm), W = nPer * T.pt, Aface = W * Lt, vface = mc / (Pair.rho * Aface);
    var Afree = Aface * (1 - (T.d + 2 * lf * tf / sfin) / T.pt), Gmax = mc / Afree, Rea2 = Gmax * T.d / Pair.mu, Pra2 = Pair.cp * Pair.mu / Pair.k;
    var gap = sfin - tf, hAir = 0.134 * Pair.k / T.d * Math.pow(Rea2, 0.681) * Math.cbrt(Pra2) * Math.pow(gap / lf, 0.2) * Math.pow(gap / tf, 0.1134);
    // eficiencia de aleta (McCabe, ec. 15.18) con el largo corregido por la punta
    var Lc = lf + tf / 2, mF = Math.sqrt(2 * hAir / (T.kf * tf)), etaF = Math.tanh(mF * Lc) / (mF * Lc), etaO = 1 - aFin / aO * (1 - etaF);
    // ΔP del aire por el haz (Robinson y Briggs): Δp = Eu·N·G²/ρ, con Eu por fila; en el triángulo equilátero el paso
    // diagonal es igual al transversal. Da unos 20 Pa por fila a 3 m/s de frente, el orden de las tablas del GPSA.
    var pd = T.pt, fRB = 18.93 * Math.pow(Rea2, -0.316) * Math.pow(T.pt / T.d, -0.927) * Math.pow(T.pt / pd, 0.515), dPair = fRB * nRows * Gmax * Gmax / Pair.rho;
    shell = { P: Pair, u: vface, uMax: Gmax / Pair.rho, Re: Rea2, Pr: Pra2, h: hAir, etaF: etaF, etaO: etaO, Aface: Aface, dP: dPair, gap: gap };
    for (var it2 = 0; it2 < 4; it2++) {
      var Pt = pc(hf, Thm), At = (Nt / Npass) * Math.PI * T.di * T.di / 4, ut = mh / (Pt.rho * At), Ret = Pt.rho * ut * T.di / Pt.mu, Prt = Pt.cp * Pt.mu / Pt.k, tnA = tubeNu(Ret, Prt, T.di / Lt, Pt.mu / pc(hf, Tw).mu);
      tube = steam ? { steam: true, h: s.hCond, u: null, Re: null, A: At } : { P: Pt, u: ut, Re: Ret, Pr: Prt, Nu: tnA.Nu, f: tnA.f, reg: tnA.reg, h: tnA.Nu * Pt.k / T.di, A: At, muw: pc(hf, Tw).mu };
      var rI = aO / (aI * tube.h), rO = 1 / (etaO * hAir); Tw = Tcm + (Thm - Tcm) * rO / (rO + rI);
    }
    // 1/Uₒ (sobre el área aleteada) = 1/(ηₒhₒ) + Rf,o/ηₒ + pared + (Aₒ/Aᵢ)(Rf,i + 1/hᵢ)  (diapositivas I, con ηₒ de McCabe)
    Rw = aO * Math.log(T.d / T.di) / (2 * Math.PI * mat.k);
    Ugeo = 1 / (1 / (etaO * hAir) + Rw + aO / (aI * tube.h));
    if (s.Umode === 'dato') { Uc = s.Uclean; Ud = 1 / (1 / Uc + s.Rd); res = { o: null, i: null, w: null, f: s.Rd, c: 1 / Uc }; }
    else { Uc = Ugeo; Ud = 1 / (1 / Uc + Rfc / etaO + (aO / aI) * Rfh); res = { o: 1 / (etaO * hAir), w: Rw, i: aO / (aI * tube.h), fo: Rfc / etaO, fi: (aO / aI) * Rfh }; }
    var AgeoA = Nt * Lt * aO; Aav = s.Amode === 'dato' ? s.Adato : AgeoA;
    var Np_ = Npass; epsFn = function (NTU, Cr) { return epsCrossN(NTU, Cr, Np_); };
    dPt = steam ? null : Npass * (tube.f * Lt / T.di * Math.pow(tube.P.mu / tube.muw, tube.Re < 2300 ? -0.25 : -0.14) + 2.5) * tube.P.rho * tube.u * tube.u / 2;
    dPs = dPair; vt = vBook(hf); vs = [3, 6];
    geo = { tube: T, fin: fin, lf: lf, tf: tf, sfin: sfin, Df: Df, nRows: nRows, nPer: nPer, Nt: Nt, Lt: Lt, Np: Npass, W: W, aO: aO, aI: aI, aFin: aFin, ratio: aO / (Math.PI * T.d), Abare: Nt * Lt * Math.PI * T.d, Ageo: AgeoA, L: Lt, Ns: 1, fans: Math.max(1, Math.round(Lt / 3.2)) };
    lab = { a: 'tubos', b: 'aire', A: 'Tubos', B: 'Aire', sa: 'tubos', sb: 'aire' };
    // F del flujo cruzado: el de contracorriente equivalente
    var CminA = Math.min(steam ? Infinity : mh * bal.cph, mc * bal.cpc), CmaxA = Math.max(steam ? Infinity : mh * bal.cph, mc * bal.cpc), CrA = isFinite(CmaxA) ? CminA / CmaxA : 0;
    Fr = steam ? { F: 1, ok: true, Ps: null } : Fgen(Q / (CminA * (Thi - Tci)), CrA, epsFn);
    Fr.Ps = null;
  }
  var Fv = Fr.F, LMTD = C.LMTD;
  var Areq = (bal.physical && isFinite(LMTD) && Fr.ok) ? Q / (Ud * Fv * LMTD) : NaN, AreqC = (bal.physical && isFinite(LMTD) && Fr.ok) ? Q / (Uc * Fv * LMTD) : NaN;
  var Chr = steam ? Infinity : mh * bal.cph, Ccr = mc * bal.cpc, Cmin = Math.min(Chr, Ccr), Cmax = Math.max(Chr, Ccr), Cr = isFinite(Cmax) ? Cmin / Cmax : 0;
  var NTU = Ud * Aav / Cmin, eps = epsFn(NTU, Cr), Qr = eps * Cmin * (Thi - Tci);
  var rate = { NTU: NTU, Cr: Cr, eps: eps, Q: Qr, Cmin: Cmin, Cmax: Cmax, minSide: Chr <= Ccr ? 'caliente' : 'frío', Tho: steam ? Thi : Thi - Qr / Chr, Tco: Tci + Qr / Ccr };
  var NTUreq = isFinite(Areq) ? Ud * Areq / Cmin : NaN, epsReq = isFinite(NTUreq) ? epsFn(NTUreq, Cr) : NaN;
  var tubeF = hotShell ? cf : hf, shellF = hotShell ? hf : cf;
  var R = { s: s, eq: eq, lab: lab, epsFn: epsFn, hf: hf, cf: cf, steam: steam, arr: C.arr, Ns: 1, Np: 1, hotShell: hotShell, Thi: Thi, Tci: Tci, target: C.target, bal: bal,
    d1: C.d1, d2: C.d2, LMTD: LMTD, P: C.Pp, R: C.Rr, Fr: Fr, F: Fv, NH: NH, cross: C.cross, geo: geo, mat: mat, tube: tube, shell: shell, tubeF: tubeF, shellF: shellF,
    Tw: Tw, Uc: Uc, Ud: Ud, res: res, Ugeo: Ugeo, Rw: Rw, Areq: Areq, AreqC: AreqC, Aav: Aav, over: isFinite(Areq) ? Aav / Areq - 1 : NaN,
    rate: rate, NTUreq: NTUreq, epsReq: epsReq, dPt: dPt, dPs: dPs, vt: vt, vs: vs, Ch: Chr, Cc: Ccr,
    // la caída admisible del capítulo 22: en placas, cerca de 30 kPa por unidad de transferencia de cada lado
    dpLimT: eq === 'pl' ? 3e4 * Math.max(1, (Tco - Tci) / LMTD) : dpBook(tube.P), dpLimS: steam || eq === 'ac' ? null : (eq === 'pl' ? 3e4 * Math.max(1, (Thi - Tho) / LMTD) : dpBook(shell.P)) };
  return R;
}

/* diagnóstico propio de cada equipo (lo común lo agrega finishDiag) */
function diagnoseEq(R, add, geomOn, closes) {
  var s = R.s, g = R.geo, t = R.tube, sh = R.shell, L = R.lab, b = R.bal;
  var vel = function (side, u, rg, name, fix) {
    if (u == null || !rg) return;
    if (u < rg[0] * 0.999) add('w', 'Velocidad de ' + fmtN(u, 2) + ' m/s en ' + name + ', bajo el rango de ' + fmtN(rg[0], 1) + ' a ' + fmtN(rg[1], 1) + ' m/s: h bajo y más ensuciamiento. ' + fix[0]);
    else if (u > rg[1] * 1.001) add('w', 'Velocidad de ' + fmtN(u, 2) + ' m/s en ' + name + ', sobre el rango de ' + fmtN(rg[0], 1) + ' a ' + fmtN(rg[1], 1) + ' m/s: la caída de presión crece con v². ' + fix[1]);
  };
  var dp = function (P, lim, name, fix) { if (P != null && lim && P > lim) add(P > lim / 0.7 ? 'c' : 'w', 'Caída de presión de ' + fmtN(P / 1000, 0) + ' kPa en ' + name + ', sobre los ' + fmtN(lim / 1000, 0) + ' kPa que admite el capítulo 22' + (R.eq === 'pl' ? ' (cerca de 30 kPa por unidad de transferencia). ' : ' para este líquido. ') + fix); };
  if (R.eq === 'pl') {
    if (geomOn) {
      vel('a', t.u, R.vt, 'los canales del frío', ['Quite placas: menos canales, más velocidad.', 'Agregue placas.']);
      if (!R.steam) vel('b', sh.u, R.vs, 'los canales del caliente', ['Quite placas.', 'Agregue placas.']);
      [[t, 'del frío'], [sh, 'del caliente']].forEach(function (q) { if (q[0].Re != null && q[0].Re < 100) add('w', 'Reynolds de ' + fmtN(q[0].Re, 0) + ' en los canales ' + q[1] + ': las corrugaciones dan flujo turbulento desde 100 a 400 (McCabe); más abajo la correlación de McCabe sale de su terreno.'); });
      dp(R.dPt, R.dpLimT, 'los canales del frío', 'Agregue placas o parta en secciones en paralelo.'); if (!R.steam) dp(R.dPs, R.dpLimS, 'los canales del caliente', 'Agregue placas.');
      if (g.H > 4) add('c', 'La placa mide unos ' + fmtN(g.H, 1) + ' m con sus puertos: McCabe pone el máximo de una placa estándar en unos 4 m. Use placas más cortas con secciones en serie (como en el ejemplo 15.5).');
    }
    var Tmax = Math.max(R.Thi, b.Tco);
    if (Tmax > 260) add('c', 'A ' + fmtN(Tmax, 0) + ' °C no aguantan ni las juntas especiales, que llegan a unos 260 °C. Use tubos y coraza.');
    else if (Tmax > 150) add('w', 'A ' + fmtN(Tmax, 0) + ' °C las juntas de caucho no aguantan: llegan a unos 150 °C (capítulo 22), y por encima hacen falta juntas especiales.');
    if (R.steam && s.pSteam - 1.013 > 15) add('w', 'Vapor a ' + fmtN(s.pSteam, 1) + ' bar en placas: sobre los 15 barg de un intercambiador de placas, que llega a 25 barg solo en casos especiales (capítulo 22).');
    var muMax = Math.max(t.P ? t.P.mu : 0, sh.P ? sh.P.mu : 0);
    if (muMax > 5) add('w', 'Un fluido de ' + fmtN(muMax, 1) + ' Pa·s: el capítulo 22 deja las placas para líquidos por debajo de unos 5 Pa·s; para lo muy viscoso, una superficie raspada.');
    if (R.NH > 5) add('ok', 'Nₕ = ' + fmtN(R.NH, 2) + ': con tantas unidades de transferencia pesan los canales de los extremos, que intercambian por un solo lado, y F baja a ' + fmtN(R.F, 3) + ' (McCabe: ≈ 0,9 con 5,3).');
    if (R.rate.Cr < 0.5 && !R.steam) add('ok', 'Los caudales están muy desbalanceados (Cr = ' + fmtN(R.rate.Cr, 2) + '): McCabe hace dos o más pasos para la corriente menor y entonces F queda entre 0,7 y 0,9. El simulador modela un solo paso por lado.');
    if (s.Umode !== 'dato' && s.rfHot === 0 && s.rfCold === 0) add('ok', 'Sin factores de ensuciamiento: en placas, con su esfuerzo cortante alto, McCabe prefiere agregar 10 % al área calculada. Por eso el sobrediseño debe quedar sobre 10 %.');
    if (R.mat.id === 'cs' || R.mat.id === 'adm') add('w', 'Las placas se fabrican en acero inoxidable o titanio (McCabe); ' + R.mat.name.toLowerCase() + ' no se usa en placas delgadas corrugadas.');
  } else if (R.eq === 'dp') {
    if (geomOn) {
      vel('a', t.u, R.vt, 'el tubo interior', ['Pase a un tubo interior más delgado.', 'Pase a un tamaño mayor.']);
      if (!R.steam) vel('b', sh.u, R.vs, 'el ánulo', ['Pase a un tubo exterior más ajustado.', 'Pase a un tubo exterior más ancho.']);
      if (t.Re < 2300) add('w', 'Flujo laminar en el tubo interior (Re = ' + fmtN(t.Re, 0) + '): h muy bajo.');
      if (sh.Re != null && sh.Re < 2300) add('w', 'Flujo laminar en el ánulo (Re = ' + fmtN(sh.Re, 0) + '): h muy bajo; ponga ahí el fluido de mayor caudal.');
      dp(R.dPt, R.dpLimT, 'el tubo interior', 'Use menos horquillas o un tubo más grande.'); if (!R.steam) dp(R.dPs, R.dpLimS, 'el ánulo', 'Use un tubo exterior más ancho.');
    }
    if (R.Aav > 150) add('w', 'Con ' + fmtN(R.Aav, 0) + ' m² el doble tubo pasa de las áreas pequeñas, de 7 a 150 m², para las que lo escoge el capítulo 22; un área grande es de tubos y coraza.');
    if (g.nhp > 24) add('w', g.nhp + ' horquillas en serie: un banco tan largo ocupa mucho espacio y suma caída de presión en cada curva.');
  } else {
    if (geomOn) {
      if (sh.u < 3 * 0.999 || sh.u > 6 * 1.001) add('w', 'Velocidad de frente del aire de ' + fmtN(sh.u, 2) + ' m/s: McCabe da 3 a 6 m/s. ' + (sh.u < 3 ? 'Con menos aire el h del aire es muy bajo; suba el caudal de los ventiladores o haga el haz más angosto.' : 'Con más, el ventilador gasta mucho; haga el haz más ancho.'));
      if (!R.steam) { vel('a', t.u, R.vt, 'los tubos', ['Agregue pasos.', 'Quite pasos o agregue tubos por fila.']); if (t.Re < 2300) add('w', 'Flujo laminar en los tubos (Re = ' + fmtN(t.Re, 0) + '): h bajo; agregue pasos.'); dp(R.dPt, R.dpLimT, 'los tubos', 'Quite pasos.'); }
      if (R.dPs > 250) add('w', 'El aire pierde ' + fmtN(R.dPs, 0) + ' Pa en el haz: sobre unos 250 Pa el ventilador axial pierde rendimiento. Menos filas o menos velocidad.');
    }
    var app = (R.target === 'hot' ? b.Tho : R.Thi) - R.Tci;
    if (b.physical && app < 20) add('w', 'El proceso sale a ' + fmtN(app, 1) + ' °C sobre la temperatura del aire: McCabe dice que un aeroenfriador enfría hasta unos 20 °C sobre el bulbo seco; más cerca el área crece mucho. Termine con agua de torre.');
    if (R.Tci > 32) add('ok', 'Con el aire a ' + fmtN(R.Tci, 0) + ' °C el equipo se diseña para el día más caluroso: en esos días es cuando menos enfría.');
    add('ok', 'Las aletas multiplican por ' + fmtN(g.ratio, 1) + ' el área del tubo desnudo (McCabe: 7 a 20 veces) con una eficiencia de aleta de ' + fmtN(100 * sh.etaF, 0) + ' %: compensan el h bajo del aire.');
  }
}
function criteriaEq(R, add, band, geomOn) {
  var t = R.tube, sh = R.shell, g = R.geo;
  if (R.eq === 'pl') {
    add('Velocidad en los canales', fmtN(t.u, 2) + (R.steam ? '' : ' y ' + fmtN(sh.u, 2)) + ' m/s', '0,2 a 1,0 m/s (McCabe)', geomOn ? (R.steam ? band(t.u, 0.2, 1, 0.1, 1.4) : (band(t.u, 0.2, 1, 0.1, 1.4) === 'ok' && band(sh.u, 0.2, 1, 0.1, 1.4) === 'ok' ? 'ok' : 'w')) : 'na');
    add('Reynolds en los canales', fmtN(Math.min(t.Re, R.steam ? Infinity : sh.Re), 0), '≥ 400 turbulento', geomOn ? (Math.min(t.Re, R.steam ? Infinity : sh.Re) >= 400 ? 'ok' : (Math.min(t.Re, R.steam ? Infinity : sh.Re) >= 100 ? 'w' : 'c')) : 'na');
    add('ΔP en los canales del frío', fmtN(R.dPt / 1000, 1) + ' kPa', dpRegla(R.dpLimT, '30 kPa por unidad de transferencia'), geomOn ? dpEstado(R.dPt, R.dpLimT) : 'na');
    if (!R.steam) add('ΔP en los canales del caliente', fmtN(R.dPs / 1000, 1) + ' kPa', dpRegla(R.dpLimS, '30 kPa por unidad de transferencia'), geomOn ? dpEstado(R.dPs, R.dpLimS) : 'na');
    add('Alto de la placa', fmtN(g.H, 2) + ' m', '≤ 4 m con los puertos', g.H <= 4 ? 'ok' : 'c');
    add('Temperatura máxima', fmtN(Math.max(R.Thi, R.bal.Tco), 0) + ' °C', '≤ 180 °C (empaques)', Math.max(R.Thi, R.bal.Tco) <= 150 ? 'ok' : (Math.max(R.Thi, R.bal.Tco) <= 180 ? 'w' : 'c'));
  } else if (R.eq === 'dp') {
    add('Velocidad en el tubo', fmtN(t.u, 2) + ' m/s', fmtN(R.vt[0], 1) + ' a ' + fmtN(R.vt[1], 1) + ' m/s', geomOn ? band(t.u, R.vt[0], R.vt[1], 0.6 * R.vt[0], 1.4 * R.vt[1]) : 'na');
    if (!R.steam) add('Velocidad en el ánulo', fmtN(sh.u, 2) + ' m/s', fmtN(R.vs[0], 1) + ' a ' + fmtN(R.vs[1], 1) + ' m/s', geomOn ? band(sh.u, R.vs[0], R.vs[1], 0.6 * R.vs[0], 1.4 * R.vs[1]) : 'na');
    add('Reynolds en el tubo', fmtN(t.Re, 0), '≥ 10⁴ turbulento', geomOn ? (t.Re >= 1e4 ? 'ok' : (t.Re >= 2300 ? 'w' : 'c')) : 'na');
    add('ΔP en el tubo', fmtN(R.dPt / 1000, 1) + ' kPa', dpRegla(R.dpLimT), geomOn ? dpEstado(R.dPt, R.dpLimT) : 'na');
    if (!R.steam) add('ΔP en el ánulo', fmtN(R.dPs / 1000, 1) + ' kPa', dpRegla(R.dpLimS), geomOn ? dpEstado(R.dPs, R.dpLimS) : 'na');
    add('Horquillas', String(g.nhp), 'cargas pequeñas', R.Aav <= 40 ? 'ok' : 'w');
  } else {
    add('Velocidad de frente del aire', fmtN(sh.u, 2) + ' m/s', '3 a 6 m/s (McCabe)', geomOn ? band(sh.u, 3, 6, 2, 7.5) : 'na');
    if (!R.steam) add('Velocidad en tubos', fmtN(t.u, 2) + ' m/s', fmtN(R.vt[0], 1) + ' a ' + fmtN(R.vt[1], 1) + ' m/s', geomOn ? band(t.u, R.vt[0], R.vt[1], 0.6 * R.vt[0], 1.4 * R.vt[1]) : 'na');
    var app = (R.target === 'hot' ? R.bal.Tho : R.Thi) - R.Tci;
    add('Acercamiento al aire', fmtN(app, 1) + ' °C', '≥ 20 °C (McCabe)', app >= 20 ? 'ok' : (app >= 12 ? 'w' : 'c'));
    add('ΔP del aire', fmtN(R.dPs, 0) + ' Pa', '≤ 250 Pa', geomOn ? (R.dPs <= 250 ? 'ok' : (R.dPs <= 350 ? 'w' : 'c')) : 'na');
    if (!R.steam) add('ΔP en tubos', fmtN(R.dPt / 1000, 1) + ' kPa', dpRegla(R.dpLimT), geomOn ? dpEstado(R.dPt, R.dpLimT) : 'na');
    add('Área aleteada / desnuda', '×' + fmtN(g.ratio, 1), '7 a 20 (McCabe)', g.ratio >= 7 && g.ratio <= 20 ? 'ok' : 'w');
  }
}
/* ====================================================================
   Perfil de temperaturas a lo largo del intercambiador
   Modelo de Nagle (el mismo del que salen F y la efectividad): la coraza
   está bien mezclada en cada sección transversal, U y las capacidades
   caloríficas son constantes y cada paso de tubos recorre el largo L.
   Se discretiza en n secciones y se resuelve por barridos sucesivos
   (Gauss-Seidel) hasta que el balance cierra.
   cfg: 'contra' | 'paralelo' | '1-2' | '1-4' (o 'n' pasos pares con 1 coraza)
   Entradas: Ch, Cc (W/K), UA (W/K), Thi, Tci; el fluido caliente va por la
   coraza o por los tubos según hotShell.
   Salida: { x: [0..1], shell: [T], tubes: [[T] por paso], Tho, Tco, Q, eps }
   ==================================================================== */
function hxProfile(o) {
  var n = o.n || 60, P = o.passes || 1, UA = o.UA, cfg = o.cfg, i, k;
  var hotShell = o.hotShell !== false;
  var Cs = hotShell ? o.Ch : o.Cc, Ct = hotShell ? o.Cc : o.Ch;
  var Tsi = hotShell ? o.Thi : o.Tci, Tti = hotShell ? o.Tci : o.Thi;
  if (cfg === 'contra' || cfg === 'paralelo') P = 1;
  // tubos: el paso k recorre x en sentido + si k es par, − si es impar; la coraza va en +x.
  // En contracorriente 1-1 el único paso de tubos va en −x.
  // flip: el primer paso entra por el extremo donde sale la coraza (la coraza B de una serie, con su canal adelante)
  var dir = function (kk) { if (cfg === 'contra') return -1; if (cfg === 'paralelo') return 1; return (kk % 2 === 0) !== !!o.flip ? 1 : -1; };
  var dx = 1 / n, ua = UA / P * dx, m = P + 1, N = (n + 1) * m;
  // Sistema lineal (trapecio en cada tramo) resuelto de forma directa: las ecuaciones de un tramo
  // solo enlazan sus dos nodos, así que la matriz es de banda y la eliminación es exacta y rápida
  // para cualquier NTU (el barrido iterativo se volvía lento con NTU altos).
  // almacenamiento en banda: la fila r guarda las columnas r − KL … r + KU + KL (espacio para el pivoteo)
  var KL = 2 * m + 2, KU = 2 * m + 2, UB = KU + KL, Wd = KL + UB + 1;
  var A = new Float64Array(N * Wd), rhs = new Float64Array(N), row = 0;
  var id = function (node, j) { return node * m + j; };
  var at = function (r, c) { return r * Wd + (c - r + KL); };
  var put = function (c, v) { A[at(row, c)] += v; };
  // nodo 0: entrada de la coraza y comienzo de los pasos que avanzan en +x
  put(id(0, 0), 1); rhs[row] = Tsi; row++;
  for (k = 0; k < P; k++) if (dir(k) > 0) { put(id(0, k + 1), 1); if (k === 0) rhs[row] = Tti; else put(id(0, k), -1); row++; }
  // tramos
  for (i = 0; i < n; i++) {
    for (k = 0; k < P; k++) { // Ct·d·(t₁ − t₀) = ua·(Ts,medio − t,medio)
      var d = dir(k), j = k + 1;
      put(id(i + 1, j), Ct * d + 0.5 * ua); put(id(i, j), -Ct * d + 0.5 * ua); put(id(i, 0), -0.5 * ua); put(id(i + 1, 0), -0.5 * ua); row++;
    }
    // Cs·(Ts₁ − Ts₀) = Σ ua·(t,medio − Ts,medio)
    put(id(i + 1, 0), Cs + 0.5 * P * ua); put(id(i, 0), -Cs + 0.5 * P * ua);
    for (k = 0; k < P; k++) { put(id(i, k + 1), -0.5 * ua); put(id(i + 1, k + 1), -0.5 * ua); }
    row++;
  }
  // nodo n: comienzo de los pasos que avanzan en −x
  for (k = 0; k < P; k++) if (dir(k) < 0) { put(id(n, k + 1), 1); if (k === 0) rhs[row] = Tti; else put(id(n, k), -1); row++; }
  // eliminación gaussiana con pivoteo parcial restringida a la banda
  var r, c, q;
  for (c = 0; c < N; c++) {
    var pr = c, pv = Math.abs(A[at(c, c)]), rmax = Math.min(N - 1, c + KL);
    for (r = c + 1; r <= rmax; r++) { var av = Math.abs(A[at(r, c)]); if (av > pv) { pv = av; pr = r; } }
    var cmax = Math.min(N - 1, c + UB);
    if (pr !== c) { for (q = c; q <= cmax; q++) { var i1 = at(c, q), i2 = at(pr, q), tmp = A[i1]; A[i1] = A[i2]; A[i2] = tmp; } var tr = rhs[c]; rhs[c] = rhs[pr]; rhs[pr] = tr; }
    var piv = A[at(c, c)]; if (piv === 0) continue;
    for (r = c + 1; r <= rmax; r++) { var f = A[at(r, c)] / piv; if (f === 0) continue; var br = at(r, c) - c, bc = at(c, c) - c; for (q = c; q <= cmax; q++) A[br + q] -= f * A[bc + q]; rhs[r] -= f * rhs[c]; }
  }
  var X = new Float64Array(N);
  for (c = N - 1; c >= 0; c--) { var sum = rhs[c], cm = Math.min(N - 1, c + UB), bb = at(c, c) - c; for (q = c + 1; q <= cm; q++) sum -= A[bb + q] * X[q]; X[c] = A[bb + c] ? sum / A[bb + c] : 0; }
  var sh = [], tub = [];
  for (k = 0; k < P; k++) tub.push([]);
  for (i = 0; i <= n; i++) { sh.push(X[id(i, 0)]); for (k = 0; k < P; k++) tub[k].push(X[id(i, k + 1)]); }
  var Tso = sh[n], last = tub[P - 1], Tto = dir(P - 1) > 0 ? last[n] : last[0];
  var Q = Cs * (Tsi - Tso), Cmin = Math.min(Cs, Ct), Qmax = Cmin * Math.abs(Tsi - Tti);
  var x = []; for (i = 0; i <= n; i++) x.push(i * dx);
  return { x: x, shell: sh, tubes: tub, dirs: tub.map(function (t, kk) { return dir(kk); }),
    Tho: hotShell ? Tso : Tto, Tco: hotShell ? Tto : Tso, Q: Math.abs(Q), eps: Qmax > 0 ? Math.abs(Q) / Qmax : 0 };
}
/* F de un intercambiador 1-2N (Bowman, Mueller y Nagle): R = (Thi−Tho)/(Tco−Tci), P = (Tco−Tci)/(Thi−Tci) */
function Ffactor12(R, P) {
  if (P <= 0) return 1;
  if (Math.abs(R - 1) < 1e-6) { var s2 = Math.SQRT2, num1 = s2 * P / (1 - P), den1 = Math.log((2 - P * (2 - s2)) / (2 - P * (2 + s2))); return den1 > 0 ? num1 / den1 : NaN; }
  var S = Math.sqrt(R * R + 1), a = Math.log((1 - P) / (1 - R * P)), num = S * a / (R - 1);
  var arg = (2 - P * (R + 1 - S)) / (2 - P * (R + 1 + S));
  if (!(arg > 0)) return NaN;
  return num / Math.log(arg);
}
/* efectividad de un 1-2N (una coraza, Cr = Cmin/Cmax) */
function eps12(NTU, Cr) { var S = Math.sqrt(1 + Cr * Cr), e = Math.exp(-NTU * S); return 2 / (1 + Cr + S * (1 + e) / (1 - e)); }
function epsCounter(NTU, Cr) { if (Math.abs(Cr - 1) < 1e-9) return NTU / (1 + NTU); var e = Math.exp(-NTU * (1 - Cr)); return (1 - e) / (1 - Cr * e); }
function epsParallel(NTU, Cr) { return (1 - Math.exp(-NTU * (1 + Cr))) / (1 + Cr); }

/* perfiles de todas las corazas en serie: la coraza va de A a B (a C); los tubos de la última a la
   primera, en contracorriente global. El conjunto es lineal en las temperaturas de los tubos entre
   corazas, así que se resuelve exacto con una evaluación por incógnita más una base. */
function profileAll(R) {
  var steam = R.steam, Ns = R.Ns, P = R.Np, UA = R.Ud * R.Aav;
  var cfg = R.arr === 'contra' ? 'contra' : (R.arr === 'paralelo' ? 'paralelo' : '1-n');
  // placas y aeroenfriador: su F se lleva al UA de una contracorriente equivalente (mismas salidas); el doble tubo, tal cual
  if (R.eq && R.eq !== 'st') { cfg = R.arr === 'paralelo' ? 'paralelo' : 'contra'; P = 1; UA *= R.eq === 'dp' ? 1 : (R.F || 1); }
  var Ch = steam ? 1e12 : R.Ch, Cc = R.Cc, hs = R.hotShell;
  // las corazas van apiladas con los canales del mismo lado: en la B (la segunda) el primer paso de tubos entra por
  // el extremo donde sale su coraza. Las temperaturas de salida no cambian (F de un 1-2N no depende de eso); el perfil sí.
  var run = function (Ts, Tt, ua, flip) { return hxProfile({ Ch: Ch, Cc: Cc, UA: ua, Thi: hs ? Ts : Tt, Tci: hs ? Tt : Ts, cfg: cfg, passes: P, hotShell: hs, flip: !!flip, n: Ns === 3 ? 40 : (Ns === 2 ? 50 : 60) }); };
  var sOut = function (p) { return hs ? p.Tho : p.Tco; }, tOut = function (p) { return hs ? p.Tco : p.Tho; };
  var Tsi = hs ? R.Thi : R.Tci, Tti = hs ? R.Tci : R.Thi;
  if (Ns === 1) { var p = run(Tsi, Tti, UA); return { units: [p], shellOut: sOut(p), tubeOut: tOut(p), mids: [] }; }
  var ua = UA / Ns, m = Ns - 1, i, j, k;
  var chain = function (x) { var us = [], Ts = Tsi; for (var q = 0; q < Ns; q++) { var u = run(Ts, q < m ? x[q] : Tti, ua, q % 2 === 1); us.push(u); Ts = sOut(u); } return us; };
  var G = function (x) { var us = chain(x), y = []; for (var q = 0; q < m; q++) y.push(tOut(us[q + 1])); return y; };
  var x0 = []; for (i = 0; i < m; i++) x0.push(Tti);
  var g0 = G(x0), d = (Tsi - Tti) || 1, J = [];
  for (i = 0; i < m; i++) J.push(new Array(m).fill(0));
  for (j = 0; j < m; j++) { var xj = x0.slice(); xj[j] += d; var gj = G(xj); for (i = 0; i < m; i++) J[i][j] = (gj[i] - g0[i]) / d; }
  // x = g0 + J(x − x0)  →  (I − J)x = g0 − J·x0
  var A = [], rhs = [];
  for (i = 0; i < m; i++) { A.push([]); var r = g0[i]; for (j = 0; j < m; j++) { A[i].push((i === j ? 1 : 0) - J[i][j]); r -= J[i][j] * x0[j]; } rhs.push(r); }
  for (k = 0; k < m; k++) { for (i = k + 1; i < m; i++) { var f = A[i][k] / A[k][k]; for (j = k; j < m; j++) A[i][j] -= f * A[k][j]; rhs[i] -= f * rhs[k]; } }
  var x = new Array(m); for (i = m - 1; i >= 0; i--) { var sm = rhs[i]; for (j = i + 1; j < m; j++) sm -= A[i][j] * x[j]; x[i] = sm / A[i][i]; }
  var units = chain(x), mids = [];
  for (k = 0; k < m; k++) mids.push({ shell: sOut(units[k]), tube: x[k] });
  return { units: units, shellOut: sOut(units[Ns - 1]), tubeOut: tOut(units[0]), mids: mids, mid: mids[0] };
}

function clone(o) { return JSON.parse(JSON.stringify(o)); }
var L10 = Math.log10;

var TALLER = { hot: 'glicerina', cold: 'agua', lmh: L10(5.5), Thi: 140, Tho: 85, lmc: L10(13), Tci: 28, TcoMax: 42, Tco: 40, target: 'hot', pSteam: 2, hCond: 8000, pMu: 2,
  arr: '2-n', Np: 2, hotShell: true, head: 'BEM', tube: '34-16', layout: 'rsq', shellIdx: 2, lenIdx: 0, baff: 0.4, mat: 'cs', Amode: 'geom', Adato: 30,
  Umode: 'dato', Uclean: 480, Rd: 0.0004, rfHot: 0.0002, rfCold: 0.0003, shellCorr: 'kern', constProps: true, cpHot: 2.45, cpCold: 4.18, months: 12, tau: 4, cEnergy: 0.12, hours: 8000, life: 10, nSer: 2, grid: true,
  eq: 'st', plW: 3, plL: 3, plB: 1, plT: 2, plN: 101, plSec: 1, dpSize: '3x2', dpLen: 2, dpN: 6, dpArr: 'contra', acFin: 'f10', acFh: 1, acRows: 4, acTpr: 40, acLen: 2, acPass: 2 };
var BASE = clone(TALLER);
/* cₚ de tabla (a 25 °C) de un fluido, al paso del control: es el que se carga al cambiar de fluido, porque es el que
   suele dar un enunciado (el 2,45 de la glicerina y el 4,18 del agua del ejemplo son esos). El vapor no tiene cₚ. */
function cp25(id) { var f = byId(FLUIDS, id); return f.steam ? null : Math.round(f.props(25, { pMu: 2 }).cp / 5) * 5 / 1000; }
/* Configuraciones: cada una es un intercambiador completo (corrientes, arreglo, geometría y cálculo de U).
   Se cargan desde la lista de casos. Su `src` dice de dónde sale: un ejemplo de un libro o «Ejemplo del simulador» si los números son ilustrativos (y la nota lo dice).
   Fijan sus fluidos; conservan la vista y los supuestos de campaña y costos que el estudiante haya puesto. */
var CONFIGS = [
  { id: 'taller', name: 'Glicerina rediseñada: 13 kg/s de agua', src: 'Ejemplo del simulador', s: { Amode: 'dato', Adato: 24.41 },
    desc: 'Un enfriador de glicerina rediseñado con 13 kg/s de agua. La glicerina entra a 140 °C por la coraza de un 2-4 (dos corazas en serie) y el agua de torre a 28 °C por los tubos; el proceso pide la glicerina a 85 °C o menos y la red de servicios no recibe el agua a más de 42 °C. El área para eso es de 24,41 m², y con ella el equipo deja la glicerina en 85,0 °C y el agua en 41,6 °C. U limpio, Rd y los cₚ son datos del ejemplo.',
    note: '13 kg/s es una de las alternativas que cumplen: el mínimo para no pasar de 42 °C es 12,66 kg/s. El área instalada es la que pide el objetivo; la geometría del dibujo (dos corazas de 12″ con 85 tubos de ¾″ en cuadro girado y 8 pies, 24,8 m²) es del simulador. Pase el área a «La de la geometría»: con esos 24,8 m² la glicerina sale a 84,4 °C y el agua a 41,8 °C.' },
  { id: 'taller0', name: 'La glicerina tal como llega', src: 'Ejemplo del simulador', s: { lmc: L10(3.8), Amode: 'dato', Adato: 24.41 },
    desc: 'El mismo enfriador de glicerina con la especificación del cliente, 3,8 kg/s de agua, en el mismo equipo de 24,41 m². El balance cierra, como siempre: el equipo deja la glicerina en 91,8 °C y devuelve el agua a 68,9 °C. Lo que no es posible es lo que pide el proceso: para llegar a 85 °C el agua tendría que volver a casi 75 °C, muy por encima de su límite de 42 °C, y ningún área lo arregla. La escena «Lo que pide el proceso» cuantifica las alternativas.',
    note: 'Respecto al rediseño solo cambia el caudal de agua: muestra qué pasaría si el equipo del rediseño operara con el agua de la especificación.' },
  { id: 'diap1', name: 'El área de un 2-4 que enfría aceite', src: 'Ejemplo del simulador', aIsResult: true, s: { hot: 'aceite', lmh: L10(3), cpHot: 2.5, Thi: 90, Tho: 40, cold: 'agua', lmc: L10(2), cpCold: 4.186, Tci: 20, TcoMax: 70, hotShell: false, Uclean: 350, Rd: 0, Amode: 'dato', Adato: 61.4, tube: '34-16', layout: 'tri', shellIdx: 3, lenIdx: 1, baff: 0.3 },
    desc: 'Un ejemplo de diseño: enfriar 3 kg/s de aceite de 90 a 40 °C con 2 kg/s de agua que entra a 20 °C, en dos corazas con cuatro pasos por tubos y un U de diseño de 350 W/m²K. Lo que se busca es el área: Q = 375 kW, el agua sale a 64,8 °C, ΔTml = 22,5 °C y F = 0,776, cerca del mínimo de 0,75, y salen 61,4 m².',
    note: 'El área es el resultado del diseño; el simulador instala esos mismos 61,4 m² y calcula con ε-NTU lo que hace el equipo: el aceite sale a 40 °C y el agua a 64,8 °C, las temperaturas del diseño. El límite de 70 °C para la salida del agua es un supuesto del ejemplo. Los cₚ son constantes, 2,5 y 4,186 kJ/kg·K.' },
  { id: 'diap2', eq: 'dp', name: 'Flujo paralelo: la efectividad tiene techo', src: 'Ejemplo del simulador', s: { eq: 'dp', dpArr: 'paralelo', dpSize: '4x3', dpLen: 2, dpN: 9, hot: 'aceite', lmh: L10(1.2), cpHot: 2.1, Thi: 110, Tho: 51, cold: 'aguap', lmc: L10(1), cpCold: 4.2, Tci: 15, TcoMax: 90, Uclean: 500, Rd: 0, Amode: 'dato', Adato: 30, hotShell: false, tube: '34-16', layout: 'tri', shellIdx: 4, lenIdx: 0, baff: 0.3 },
    desc: 'Un ejemplo de ε-NTU: un equipo en flujo paralelo de 30 m² con U = 500 W/m²K, 1,2 kg/s de aceite (cₚ 2,1) que entra a 110 °C y 1 kg/s de agua (cₚ 4,2) que entra a 15 °C. ε = 0,625, el techo 1/(1 + Cr): las dos salidas quedan en 50,6 °C con Q = 149,6 kW y más área ya no sirve.',
    note: 'El ejemplo da el equipo y busca las salidas, que es justo lo que calcula el simulador: ε = 0,62495. El objetivo de 51 °C para el aceite y el límite de 90 °C para el agua son supuestos del ejemplo: con ese objetivo bastarían unos 16 m², y los otros 14 m² solo bajan el aceite de 51 a 50,6 °C, porque el paralelo tiene techo. Pase a contracorriente: el mismo equipo enfría más el aceite (escena «La diferencia media y la efectividad»). Como un 1-1 en paralelo es un doble tubo, el simulador lo dibuja con nueve horquillas de 4″ × 3″, que dan unos 30 m².' },
  { id: 'vapor', name: 'Calentar con vapor que condensa', src: 'Ejemplo del simulador', s: { hot: 'vapor', pSteam: 2, cold: 'aguap', lmc: L10(5), Tci: 25, Tco: 85, target: 'cold', arr: '1-n', Np: 4, hotShell: true, tube: '34-16', layout: 'sq', shellIdx: 3, lenIdx: 1, baff: 0.4, mat: 'ss', Umode: 'geom', constProps: false, rfHot: 0.0001, rfCold: 0.0002 },
    desc: 'Vapor saturado a 2 bar condensa en la coraza y calienta 5 kg/s de agua de proceso que entra a 25 °C y debe salir a 85 °C o más, en un 1-4 de acero inoxidable. El vapor no cambia de temperatura: Cr = 0, F = 1 en cualquier arreglo y su caudal sale del balance.',
    note: 'Los números son propios del simulador: la presión del vapor, el caudal y las temperaturas del agua y el equipo son ilustrativos; la regla de Cr = 0 es la del capítulo 22. Mientras el caliente sea vapor, el lado de la coraza y lo que se exige quedan bloqueados, y las corazas en serie no hacen falta.' },
  { id: 'aceite', name: 'U calculado por geometría: enfriador de aceite', src: 'Ejemplo del simulador', s: { hot: 'aceite', lmh: L10(5), Thi: 150, Tho: 80, cold: 'agua', lmc: L10(14), Tci: 25, TcoMax: 40, hotShell: true, arr: '1-n', Np: 4, tube: '1-14', layout: 'sq', shellIdx: 7, lenIdx: 1, baff: 0.2, head: 'AES', Umode: 'geom', constProps: false, cpHot: cp25('aceite'), rfHot: 0.0002, rfCold: 0.0003 },
    desc: 'Se enfrían 5 kg/s de aceite ligero que entra a 150 °C y debe salir a 80 °C o menos, con 14 kg/s de agua de torre que entra a 25 °C, en un 1-4 de cabezal flotante (AES) con el aceite por la coraza. Aquí U no es un dato: sale de las dos películas, la pared y el ensuciamiento.',
    note: 'Los números son propios del simulador: caudales, temperaturas y equipo son ilustrativos, escogidos para que el Reynolds de coraza, de unos 3300, quede dentro del rango de Kern. En «Las resistencias y la caída de presión» se ve qué resistencia manda; compare ahí Kern con Donohue.' },
  { id: 'mc155', eq: 'pl', name: 'Agua helada con agua del lago', src: 'McCabe · ejemplo 15.5', s: { eq: 'pl', hot: 'aguap', cold: 'agua', lmh: L10(252.4), lmc: L10(252.4), Thi: 15.56, Tho: 6.67, Tci: 5, TcoMax: 14, Tco: 13.9, target: 'hot', constProps: false, cpHot: cp25('aguap'), cpCold: cp25('agua'), Umode: 'geom', Amode: 'geom', rfHot: 0, rfCold: 0, mat: 'ss', plW: 3, plL: 3, plB: 1, plT: 2, plN: 337, plSec: 2 },
    desc: 'El proyecto de enfriamiento con agua del lago de la Universidad de Cornell. Cada unidad enfría hasta 4 000 gal/min (252 kg/s) de agua de 60 a 44 °F (15,6 a 6,7 °C) con un caudal igual de agua del lago Cayuga que entra a 41 °F (5 °C). Placas de inoxidable de 1 m de ancho y 0,7 mm, separadas 3 mm, a 0,5 m/s: U ≈ 5 200 W/m²K, Nₕ = 5,33, F ≈ 0,9 y 3,6 m de placa, que McCabe parte en dos secciones de 1,8 m en serie para no pasar de unos 4 m de alto. Δp ≈ 0,74 bar.',
    note: 'McCabe cuenta 147 canales por lado (295 placas por sección), pero 0,252 m³/s a 1,5×10⁻³ m³/s por canal son 168 canales: el simulador usa 337 placas por sección, que es lo que da 0,5 m/s. Sin ensuciamiento, como el libro: el equipo queda justo, y el mismo McCabe sugiere agregar 10 % de área en placas. El inoxidable del simulador tiene k = 16 W/m·K (McCabe: 16,3), y las propiedades se toman a la temperatura media de cada corriente: U sale 1 % más alto que los 5 170 del libro.' },
  { id: 'dpcc', eq: 'dp', name: 'Doble tubo con U de la geometría', src: 'Ejemplo del simulador', s: { eq: 'dp', dpArr: 'contra', hot: 'etanol', lmh: L10(0.8), Thi: 70, Tho: 35, cold: 'agua', lmc: L10(1.7), Tci: 25, TcoMax: 40, target: 'hot', hotShell: false, constProps: false, cpHot: cp25('etanol'), cpCold: cp25('agua'), Umode: 'geom', Amode: 'geom', rfHot: 0.0002, rfCold: 0.0003, mat: 'ss', dpSize: '25x114', dpLen: 2, dpN: 5 },
    desc: 'Se enfría 0,8 kg/s de etanol que entra a 70 °C hasta 35 °C o menos, con 1,7 kg/s de agua de torre en un banco de cinco horquillas de 2½″ × 1¼″ en contracorriente: un área pequeña, como las que el capítulo 22 deja para el doble tubo. El etanol va por dentro y el agua por el ánulo.',
    note: 'Los números son propios del simulador. Pruebe el paralelo y compare las dos curvas en «El equipo por dentro»; o pase el etanol al ánulo y mire en «Las resistencias y la caída de presión» cómo cambia qué resistencia manda.' },
  { id: 'aero', eq: 'ac', name: 'Aeroenfriador de agua de proceso', src: 'Ejemplo del simulador', s: { eq: 'ac', hot: 'aguap', lmh: L10(8), Thi: 80, Tho: 55, lmc: L10(48), Tci: 30, target: 'hot', constProps: false, cpHot: cp25('aguap'), Umode: 'geom', Amode: 'geom', rfHot: 0.0002, rfCold: 0.0001, mat: 'cs', acFin: 'f10', acFh: 0, acRows: 4, acTpr: 22, acLen: 1, acPass: 4 },
    desc: 'Se enfrían 8 kg/s de agua de proceso que entra a 80 °C hasta 55 °C o menos, con 48 kg/s de aire a 30 °C, en un haz de cuatro filas de 22 tubos de 1″ con aletas de aluminio de ½″, cuatro pasos y 26 pies de largo, con los ventiladores abajo. Sin agua de torre: a cambio de mucha área.',
    note: 'Los números son propios del simulador. El aire entra a 30 °C, una temperatura de diseño de día caluroso; el proceso no puede bajar mucho de 50 °C (McCabe: unos 20 °C sobre el aire). El coeficiente del aire y su caída de presión vienen de correlaciones que el libro no trae.' }
];
function mstate(s) { return Object.assign({}, s, { mh: Math.pow(10, s.lmh), mc: Math.pow(10, s.lmc) }); }
function trimN(x, d) { var t = fmtN(x, d); return t.indexOf(',') >= 0 ? t.replace(/0+$/, '').replace(/,$/, '') : t; }
function lc1(s) { return s.charAt(0).toLowerCase() + s.slice(1); }

/* Tablas del agua de IAPWS-95 (iapws 1.5.4, el paquete del libro): líquido a 300 kPa de 0,5 a 120 °C, saturación de 5 a 115 °C
   y vapor sobrecalentado de 30 a 110 kPa. */
var CD_TABLAS = {"liq":[[0.5,999.975,4216.78,1760.544,5570.73],[0.5,999.975,4216.78,1760.544,5570.73],[1.0,1000.002,4215.16,1730.614,5583.32],[1.5,1000.025,4213.6,1701.49,5595.77],[2.0,1000.043,4212.1,1673.143,5608.08],[2.5,1000.056,4210.65,1645.545,5620.27],[3.0,1000.066,4209.26,1618.668,5632.33],[3.5,1000.072,4207.92,1592.488,5644.26],[4.0,1000.073,4206.63,1566.981,5656.07],[4.5,1000.071,4205.38,1542.121,5667.76],[5.0,1000.064,4204.18,1517.888,5679.33],[5.5,1000.054,4203.03,1494.26,5690.79],[6.0,1000.04,4201.92,1471.217,5702.13],[6.5,1000.022,4200.85,1448.738,5713.36],[7.0,1000.001,4199.82,1426.806,5724.49],[7.5,999.976,4198.83,1405.401,5735.51],[8.0,999.947,4197.88,1384.508,5746.42],[8.5,999.915,4196.96,1364.108,5757.23],[9.0,999.879,4196.07,1344.187,5767.94],[9.5,999.84,4195.22,1324.729,5778.56],[10.0,999.797,4194.41,1305.72,5789.07],[10.5,999.752,4193.62,1287.145,5799.49],[11.0,999.702,4192.86,1268.991,5809.82],[11.5,999.65,4192.13,1251.246,5820.05],[12.0,999.594,4191.43,1233.895,5830.2],[12.5,999.536,4190.76,1216.928,5840.25],[13.0,999.474,4190.12,1200.333,5850.22],[13.5,999.409,4189.5,1184.1,5860.1],[14.0,999.341,4188.9,1168.216,5869.9],[14.5,999.269,4188.33,1152.672,5879.61],[15.0,999.195,4187.78,1137.458,5889.24],[15.5,999.118,4187.26,1122.565,5898.79],[16.0,999.038,4186.75,1107.983,5908.26],[16.5,998.956,4186.27,1093.704,5917.66],[17.0,998.87,4185.81,1079.718,5926.97],[17.5,998.782,4185.37,1066.018,5936.21],[18.0,998.69,4184.94,1052.596,5945.37],[18.5,998.596,4184.54,1039.444,5954.46],[19.0,998.5,4184.15,1026.554,5963.48],[19.5,998.4,4183.78,1013.92,5972.42],[20.0,998.298,4183.43,1001.535,5981.29],[20.5,998.193,4183.09,989.392,5990.1],[21.0,998.086,4182.78,977.484,5998.83],[21.5,997.976,4182.47,965.805,6007.49],[22.0,997.864,4182.18,954.35,6016.09],[22.5,997.749,4181.91,943.112,6024.62],[23.0,997.632,4181.65,932.086,6033.08],[23.5,997.512,4181.4,921.267,6041.48],[24.0,997.389,4181.17,910.648,6049.81],[24.5,997.264,4180.95,900.226,6058.08],[25.0,997.137,4180.74,889.995,6066.29],[25.5,997.008,4180.54,879.95,6074.43],[26.0,996.876,4180.36,870.087,6082.51],[26.5,996.741,4180.19,860.401,6090.53],[27.0,996.605,4180.03,850.889,6098.49],[27.5,996.466,4179.88,841.545,6106.39],[28.0,996.325,4179.74,832.365,6114.24],[28.5,996.181,4179.61,823.347,6122.02],[29.0,996.036,4179.49,814.485,6129.74],[29.5,995.888,4179.38,805.777,6137.41],[30.0,995.738,4179.28,797.218,6145.02],[30.5,995.586,4179.19,788.805,6152.57],[31.0,995.431,4179.11,780.535,6160.07],[31.5,995.275,4179.03,772.405,6167.51],[32.0,995.116,4178.97,764.41,6174.89],[32.5,994.956,4178.91,756.549,6182.22],[33.0,994.793,4178.86,748.818,6189.5],[33.5,994.628,4178.82,741.214,6196.72],[34.0,994.461,4178.79,733.735,6203.89],[34.5,994.292,4178.76,726.377,6211.01],[35.0,994.121,4178.75,719.138,6218.07],[35.5,993.948,4178.74,712.016,6225.09],[36.0,993.773,4178.73,705.007,6232.05],[36.5,993.596,4178.73,698.11,6238.96],[37.0,993.417,4178.74,691.322,6245.81],[37.5,993.236,4178.76,684.64,6252.62],[38.0,993.054,4178.78,678.063,6259.38],[38.5,992.869,4178.81,671.587,6266.09],[39.0,992.682,4178.84,665.212,6272.74],[39.5,992.494,4178.88,658.935,6279.35],[40.0,992.304,4178.93,652.754,6285.91],[40.5,992.111,4178.98,646.666,6292.42],[41.0,991.917,4179.03,640.671,6298.89],[41.5,991.721,4179.09,634.765,6305.3],[42.0,991.524,4179.16,628.948,6311.67],[42.5,991.324,4179.23,623.218,6317.99],[43.0,991.123,4179.31,617.572,6324.26],[43.5,990.92,4179.39,612.009,6330.48],[44.0,990.715,4179.48,606.528,6336.66],[44.5,990.508,4179.57,601.126,6342.79],[45.0,990.3,4179.67,595.803,6348.88],[45.5,990.09,4179.77,590.556,6354.92],[46.0,989.878,4179.88,585.385,6360.91],[46.5,989.664,4179.99,580.288,6366.86],[47.0,989.449,4180.1,575.262,6372.77],[47.5,989.232,4180.22,570.308,6378.62],[48.0,989.013,4180.35,565.424,6384.44],[48.5,988.793,4180.47,560.608,6390.21],[49.0,988.571,4180.61,555.858,6395.93],[49.5,988.347,4180.74,551.175,6401.61],[50.0,988.122,4180.88,546.556,6407.25],[50.5,987.895,4181.03,542.001,6412.84],[51.0,987.666,4181.18,537.508,6418.39],[51.5,987.436,4181.33,533.075,6423.9],[52.0,987.204,4181.49,528.703,6429.36],[52.5,986.971,4181.65,524.39,6434.78],[53.0,986.736,4181.81,520.134,6440.16],[53.5,986.499,4181.98,515.935,6445.49],[54.0,986.261,4182.15,511.792,6450.79],[54.5,986.021,4182.33,507.704,6456.04],[55.0,985.78,4182.51,503.669,6461.24],[55.5,985.537,4182.69,499.687,6466.41],[56.0,985.293,4182.88,495.758,6471.53],[56.5,985.047,4183.07,491.879,6476.62],[57.0,984.799,4183.27,488.05,6481.66],[57.5,984.55,4183.46,484.271,6486.66],[58.0,984.3,4183.67,480.539,6491.62],[58.5,984.048,4183.87,476.856,6496.53],[59.0,983.794,4184.08,473.219,6501.41],[59.5,983.539,4184.3,469.628,6506.25],[60.0,983.283,4184.51,466.083,6511.04],[60.5,983.025,4184.73,462.582,6515.8],[61.0,982.765,4184.96,459.124,6520.51],[61.5,982.505,4185.19,455.71,6525.19],[62.0,982.242,4185.42,452.338,6529.82],[62.5,981.978,4185.65,449.007,6534.42],[63.0,981.713,4185.89,445.717,6538.97],[63.5,981.447,4186.13,442.467,6543.49],[64.0,981.178,4186.38,439.257,6547.96],[64.5,980.909,4186.63,436.086,6552.4],[65.0,980.638,4186.89,432.953,6556.79],[65.5,980.366,4187.14,429.858,6561.15],[66.0,980.092,4187.4,426.8,6565.47],[66.5,979.817,4187.67,423.778,6569.75],[67.0,979.54,4187.94,420.792,6573.99],[67.5,979.262,4188.21,417.842,6578.2],[68.0,978.983,4188.49,414.926,6582.36],[68.5,978.703,4188.77,412.044,6586.49],[69.0,978.42,4189.05,409.197,6590.57],[69.5,978.137,4189.34,406.382,6594.62],[70.0,977.852,4189.63,403.6,6598.63],[70.5,977.566,4189.93,400.85,6602.61],[71.0,977.279,4190.23,398.132,6606.54],[71.5,976.99,4190.53,395.445,6610.44],[72.0,976.7,4190.84,392.788,6614.3],[72.5,976.408,4191.15,390.162,6618.12],[73.0,976.116,4191.47,387.566,6621.91],[73.5,975.821,4191.79,384.998,6625.65],[74.0,975.526,4192.11,382.46,6629.36],[74.5,975.229,4192.44,379.95,6633.04],[75.0,974.931,4192.77,377.469,6636.67],[75.5,974.632,4193.11,375.014,6640.27],[76.0,974.331,4193.45,372.587,6643.83],[76.5,974.029,4193.79,370.187,6647.36],[77.0,973.726,4194.14,367.813,6650.85],[77.5,973.421,4194.49,365.466,6654.3],[78.0,973.116,4194.85,363.144,6657.71],[78.5,972.808,4195.21,360.847,6661.09],[79.0,972.5,4195.57,358.575,6664.44],[79.5,972.19,4195.94,356.327,6667.74],[80.0,971.879,4196.32,354.104,6671.01],[80.5,971.567,4196.7,351.905,6674.25],[81.0,971.254,4197.08,349.729,6677.45],[81.5,970.939,4197.47,347.576,6680.61],[82.0,970.623,4197.86,345.446,6683.74],[82.5,970.306,4198.26,343.339,6686.83],[83.0,969.988,4198.66,341.254,6689.89],[83.5,969.668,4199.06,339.191,6692.91],[84.0,969.347,4199.47,337.149,6695.89],[84.5,969.025,4199.89,335.129,6698.84],[85.0,968.701,4200.31,333.129,6701.76],[85.5,968.377,4200.73,331.151,6704.63],[86.0,968.051,4201.16,329.192,6707.48],[86.5,967.724,4201.59,327.254,6710.29],[87.0,967.396,4202.03,325.336,6713.06],[87.5,967.066,4202.47,323.437,6715.8],[88.0,966.735,4202.92,321.558,6718.51],[88.5,966.403,4203.37,319.698,6721.18],[89.0,966.07,4203.83,317.857,6723.82],[89.5,965.736,4204.29,316.034,6726.42],[90.0,965.401,4204.76,314.229,6728.98],[90.5,965.064,4205.24,312.443,6731.52],[91.0,964.726,4205.71,310.674,6734.02],[91.5,964.387,4206.2,308.923,6736.48],[92.0,964.047,4206.68,307.189,6738.91],[92.5,963.705,4207.18,305.473,6741.31],[93.0,963.362,4207.68,303.773,6743.67],[93.5,963.019,4208.18,302.09,6746.0],[94.0,962.674,4208.69,300.424,6748.29],[94.5,962.327,4209.2,298.774,6750.56],[95.0,961.98,4209.72,297.139,6752.78],[95.5,961.631,4210.25,295.521,6754.98],[96.0,961.282,4210.78,293.918,6757.14],[96.5,960.931,4211.31,292.331,6759.27],[97.0,960.579,4211.85,290.759,6761.36],[97.5,960.226,4212.4,289.202,6763.42],[98.0,959.871,4212.95,287.66,6765.45],[98.5,959.516,4213.51,286.132,6767.45],[99.0,959.159,4214.07,284.619,6769.41],[99.5,958.801,4214.64,283.12,6771.34],[100.0,958.442,4215.22,281.636,6773.23],[100.5,958.082,4215.8,280.165,6775.1],[101.0,957.721,4216.38,278.708,6776.93],[101.5,957.359,4216.97,277.265,6778.73],[102.0,956.995,4217.57,275.835,6780.49],[102.5,956.63,4218.17,274.418,6782.23],[103.0,956.264,4218.78,273.015,6783.93],[103.5,955.897,4219.4,271.624,6785.6],[104.0,955.529,4220.02,270.246,6787.24],[104.5,955.16,4220.65,268.881,6788.84],[105.0,954.79,4221.28,267.528,6790.41],[105.5,954.418,4221.92,266.188,6791.95],[106.0,954.046,4222.56,264.859,6793.46],[106.5,953.672,4223.22,263.543,6794.94],[107.0,953.297,4223.87,262.238,6796.39],[107.5,952.921,4224.54,260.946,6797.8],[108.0,952.544,4225.21,259.665,6799.18],[108.5,952.165,4225.88,258.395,6800.53],[109.0,951.786,4226.57,257.137,6801.85],[109.5,951.405,4227.26,255.889,6803.14],[110.0,951.024,4227.95,254.653,6804.39],[110.5,950.641,4228.65,253.428,6805.62],[111.0,950.257,4229.36,252.213,6806.81],[111.5,949.872,4230.07,251.01,6807.97],[112.0,949.486,4230.8,249.816,6809.11],[112.5,949.099,4231.52,248.633,6810.21],[113.0,948.711,4232.26,247.461,6811.27],[113.5,948.321,4233.0,246.298,6812.31],[114.0,947.931,4233.75,245.146,6813.32],[114.5,947.539,4234.5,244.004,6814.3],[115.0,947.146,4235.26,242.871,6815.24],[115.5,946.752,4236.03,241.748,6816.16],[116.0,946.357,4236.8,240.635,6817.05],[116.5,945.961,4237.59,239.531,6817.9],[117.0,945.564,4238.37,238.436,6818.72],[117.5,945.166,4239.17,237.351,6819.52],[118.0,944.766,4239.97,236.275,6820.28],[118.5,944.366,4240.78,235.208,6821.02],[119.0,943.964,4241.6,234.15,6821.72],[119.5,943.561,4242.42,233.101,6822.39],[120.0,943.157,4243.25,232.061,6823.04]],"sat":[[5.0,0.87258,999.917,0.006802,21.02,2510.0619,1518.317,5677.23,4205.47,9090.23,1708.33,1889.41],[5.25,0.88791,999.913,0.006916,22.0713,2510.5197,1506.419,5682.98,4204.88,9097.56,1709.96,1889.67],[5.5,0.90348,999.907,0.007031,23.1224,2510.9775,1494.67,5688.71,4204.3,9104.9,1711.59,1889.93],[5.75,0.9193,999.901,0.007147,24.1734,2511.4352,1483.067,5694.4,4203.73,9112.24,1713.23,1890.19],[6.0,0.93536,999.894,0.007266,25.2243,2511.8928,1471.608,5700.07,4203.17,9119.6,1714.86,1890.45],[6.25,0.95166,999.886,0.007386,26.2751,2512.3504,1460.291,5705.7,4202.62,9126.97,1716.5,1890.71],[6.5,0.96822,999.877,0.007508,27.3257,2512.8079,1449.112,5711.31,4202.09,9134.34,1718.14,1890.97],[6.75,0.98502,999.866,0.007631,28.3761,2513.2654,1438.07,5716.9,4201.56,9141.72,1719.78,1891.24],[7.0,1.00209,999.856,0.007757,29.4265,2513.7229,1427.163,5722.45,4201.04,9149.11,1721.42,1891.5],[7.25,1.01942,999.844,0.007884,30.4767,2514.1803,1416.388,5727.98,4200.53,9156.51,1723.06,1891.76],[7.5,1.03701,999.831,0.008013,31.5268,2514.6376,1405.742,5733.49,4200.03,9163.92,1724.7,1892.03],[7.75,1.05487,999.817,0.008144,32.5767,2515.0949,1395.225,5738.96,4199.55,9171.33,1726.35,1892.29],[8.0,1.073,999.803,0.008276,33.6266,2515.5522,1384.833,5744.42,4199.07,9178.76,1728.0,1892.56],[8.25,1.0914,999.787,0.008411,34.6763,2516.0094,1374.566,5749.84,4198.59,9186.19,1729.64,1892.82],[8.5,1.11008,999.771,0.008547,35.7259,2516.4665,1364.419,5755.24,4198.13,9193.63,1731.29,1893.09],[8.75,1.12904,999.754,0.008686,36.7754,2516.9236,1354.393,5760.62,4197.68,9201.07,1732.94,1893.36],[9.0,1.14829,999.735,0.008826,37.8248,2517.3807,1344.484,5765.97,4197.23,9208.53,1734.6,1893.62],[9.25,1.16782,999.717,0.008968,38.8741,2517.8377,1334.691,5771.29,4196.8,9216.0,1736.25,1893.89],[9.5,1.18765,999.697,0.009112,39.9232,2518.2946,1325.013,5776.59,4196.37,9223.47,1737.91,1894.16],[9.75,1.20778,999.676,0.009259,40.9723,2518.7515,1315.446,5781.87,4195.95,9230.95,1739.56,1894.43],[10.0,1.2282,999.655,0.009407,42.0213,2519.2083,1305.99,5787.12,4195.54,9238.44,1741.22,1894.7],[10.25,1.24893,999.632,0.009557,43.0701,2519.6651,1296.643,5792.35,4195.14,9245.93,1742.88,1894.97],[10.5,1.26996,999.609,0.00971,44.1189,2520.1218,1287.403,5797.55,4194.74,9253.44,1744.54,1895.24],[10.75,1.29131,999.585,0.009865,45.1675,2520.5785,1278.268,5802.73,4194.35,9260.95,1746.2,1895.51],[11.0,1.31297,999.56,0.010021,46.2161,2521.0351,1269.237,5807.89,4193.97,9268.47,1747.87,1895.78],[11.25,1.33495,999.535,0.01018,47.2645,2521.4917,1260.308,5813.03,4193.6,9275.99,1749.53,1896.06],[11.5,1.35725,999.508,0.010341,48.3129,2521.9482,1251.479,5818.14,4193.23,9283.53,1751.2,1896.33],[11.75,1.37989,999.481,0.010505,49.3612,2522.4046,1242.75,5823.23,4192.87,9291.07,1752.87,1896.6],[12.0,1.40285,999.453,0.01067,50.4094,2522.861,1234.118,5828.29,4192.52,9298.62,1754.53,1896.88],[12.25,1.42615,999.424,0.010838,51.4575,2523.3174,1225.582,5833.34,4192.17,9306.18,1756.21,1897.15],[12.5,1.44978,999.395,0.011008,52.5055,2523.7736,1217.14,5838.36,4191.84,9313.75,1757.88,1897.42],[12.75,1.47377,999.364,0.011181,53.5535,2524.2299,1208.792,5843.36,4191.5,9321.32,1759.55,1897.7],[13.0,1.4981,999.333,0.011355,54.6013,2524.686,1200.535,5848.34,4191.18,9328.9,1761.23,1897.98],[13.25,1.52278,999.301,0.011532,55.6491,2525.1421,1192.369,5853.29,4190.86,9336.49,1762.9,1898.25],[13.5,1.54782,999.268,0.011712,56.6968,2525.5982,1184.291,5858.23,4190.55,9344.08,1764.58,1898.53],[13.75,1.57322,999.235,0.011894,57.7444,2526.0542,1176.301,5863.14,4190.24,9351.69,1766.26,1898.8],[14.0,1.59898,999.201,0.012078,58.792,2526.5101,1168.398,5868.04,4189.94,9359.3,1767.94,1899.08],[14.25,1.62512,999.166,0.012265,59.8395,2526.966,1160.58,5872.91,4189.65,9366.91,1769.62,1899.36],[14.5,1.65163,999.13,0.012455,60.8869,2527.4218,1152.845,5877.76,4189.36,9374.54,1771.31,1899.64],[14.75,1.67852,999.093,0.012647,61.9342,2527.8775,1145.193,5882.59,4189.08,9382.17,1772.99,1899.92],[15.0,1.70579,999.056,0.012841,62.9815,2528.3332,1137.622,5887.4,4188.8,9389.81,1774.68,1900.2],[15.25,1.73345,999.018,0.013038,64.0286,2528.7888,1130.132,5892.19,4188.53,9397.46,1776.36,1900.48],[15.5,1.76151,998.979,0.013238,65.0758,2529.2444,1122.721,5896.96,4188.27,9405.11,1778.05,1900.76],[15.75,1.78996,998.94,0.01344,66.1228,2529.6999,1115.387,5901.71,4188.01,9412.77,1779.74,1901.04],[16.0,1.81882,998.9,0.013645,67.1698,2530.1553,1108.131,5906.44,4187.75,9420.44,1781.44,1901.32],[16.25,1.84808,998.859,0.013853,68.2168,2530.6107,1100.95,5911.15,4187.5,9428.11,1783.13,1901.6],[16.5,1.87775,998.817,0.014063,69.2636,2531.066,1093.843,5915.84,4187.26,9435.79,1784.83,1901.89],[16.75,1.90784,998.775,0.014277,70.3105,2531.5212,1086.81,5920.52,4187.02,9443.48,1786.52,1902.17],[17.0,1.93836,998.732,0.014493,71.3572,2531.9764,1079.85,5925.17,4186.79,9451.18,1788.22,1902.45],[17.25,1.9693,998.688,0.014711,72.4039,2532.4315,1072.961,5929.8,4186.56,9458.88,1789.92,1902.74],[17.5,2.00067,998.644,0.014933,73.4505,2532.8866,1066.143,5934.41,4186.34,9466.59,1791.62,1903.02],[17.75,2.03248,998.599,0.015158,74.4971,2533.3416,1059.394,5939.01,4186.12,9474.31,1793.32,1903.31],[18.0,2.06473,998.553,0.015385,75.5437,2533.7965,1052.713,5943.59,4185.91,9482.03,1795.03,1903.59],[18.25,2.09744,998.506,0.015616,76.5901,2534.2513,1046.101,5948.14,4185.7,9489.76,1796.73,1903.88],[18.5,2.13059,998.459,0.015849,77.6366,2534.7061,1039.554,5952.68,4185.49,9497.5,1798.44,1904.17],[18.75,2.1642,998.411,0.016085,78.683,2535.1609,1033.074,5957.21,4185.29,9505.24,1800.15,1904.45],[19.0,2.19827,998.363,0.016325,79.7293,2535.6155,1026.658,5961.71,4185.1,9512.99,1801.86,1904.74],[19.25,2.23282,998.313,0.016568,80.7756,2536.0701,1020.307,5966.19,4184.91,9520.75,1803.57,1905.03],[19.5,2.26784,998.264,0.016813,81.8218,2536.5246,1014.018,5970.66,4184.72,9528.51,1805.28,1905.32],[19.75,2.30333,998.213,0.017062,82.868,2536.979,1007.792,5975.11,4184.54,9536.28,1806.99,1905.61],[20.0,2.33932,998.162,0.017314,83.9141,2537.4334,1001.627,5979.54,4184.36,9544.06,1808.71,1905.9],[20.25,2.37579,998.11,0.017569,84.9602,2537.8877,995.522,5983.95,4184.19,9551.84,1810.43,1906.19],[20.5,2.41276,998.057,0.017828,86.0063,2538.3419,989.477,5988.35,4184.02,9559.63,1812.14,1906.48],[20.75,2.45024,998.004,0.018089,87.0523,2538.7961,983.492,5992.73,4183.85,9567.43,1813.86,1906.77],[21.0,2.48822,997.95,0.018354,88.0983,2539.2502,977.564,5997.09,4183.69,9575.23,1815.59,1907.07],[21.25,2.52671,997.896,0.018623,89.1442,2539.7042,971.694,6001.43,4183.53,9583.04,1817.31,1907.36],[21.5,2.56573,997.841,0.018895,90.1901,2540.1581,965.88,6005.76,4183.38,9590.86,1819.03,1907.65],[21.75,2.60527,997.785,0.01917,91.236,2540.612,960.122,6010.07,4183.23,9598.68,1820.76,1907.95],[22.0,2.64534,997.729,0.019448,92.2818,2541.0658,954.419,6014.36,4183.08,9606.51,1822.49,1908.24],[22.25,2.68595,997.672,0.019731,93.3276,2541.5195,948.771,6018.64,4182.94,9614.34,1824.21,1908.54],[22.5,2.72711,997.614,0.020016,94.3734,2541.9732,943.176,6022.9,4182.8,9622.18,1825.94,1908.83],[22.75,2.76881,997.556,0.020305,95.4191,2542.4267,937.635,6027.14,4182.67,9630.03,1827.68,1909.13],[23.0,2.81107,997.497,0.020598,96.4648,2542.8802,932.145,6031.37,4182.53,9637.88,1829.41,1909.42],[23.25,2.85389,997.437,0.020895,97.5104,2543.3336,926.708,6035.58,4182.41,9645.74,1831.14,1909.72],[23.5,2.89729,997.377,0.021195,98.5561,2543.787,921.321,6039.78,4182.28,9653.61,1832.88,1910.02],[23.75,2.94125,997.316,0.021499,99.6017,2544.2403,915.985,6043.95,4182.16,9661.48,1834.62,1910.32],[24.0,2.9858,997.255,0.021806,100.6472,2544.6934,910.698,6048.12,4182.04,9669.35,1836.36,1910.62],[24.25,3.03093,997.193,0.022118,101.6928,2545.1465,905.461,6052.26,4181.93,9677.24,1838.1,1910.92],[24.5,3.07666,997.13,0.022433,102.7383,2545.5996,900.272,6056.39,4181.81,9685.13,1839.84,1911.22],[24.75,3.12299,997.067,0.022752,103.7838,2546.0525,895.13,6060.51,4181.71,9693.02,1841.58,1911.52],[25.0,3.16993,997.003,0.023075,104.8292,2546.5054,890.036,6064.6,4181.6,9700.92,1843.33,1911.82],[25.25,3.21748,996.939,0.023402,105.8747,2546.9582,884.989,6068.69,4181.5,9708.83,1845.08,1912.13],[25.5,3.26565,996.874,0.023733,106.9201,2547.4109,879.987,6072.75,4181.4,9716.74,1846.82,1912.43],[25.75,3.31445,996.808,0.024067,107.9654,2547.8635,875.031,6076.8,4181.3,9724.66,1848.57,1912.73],[26.0,3.36389,996.742,0.024406,109.0108,2548.3161,870.12,6080.84,4181.21,9732.59,1850.33,1913.04],[26.25,3.41396,996.676,0.024749,110.0561,2548.7685,865.254,6084.86,4181.12,9740.52,1852.08,1913.34],[26.5,3.46469,996.608,0.025097,111.1015,2549.2209,860.431,6088.87,4181.03,9748.46,1853.83,1913.65],[26.75,3.51607,996.54,0.025448,112.1467,2549.6732,855.651,6092.86,4180.95,9756.4,1855.59,1913.96],[27.0,3.56811,996.472,0.025804,113.192,2550.1254,850.914,6096.83,4180.86,9764.35,1857.35,1914.26],[27.25,3.62082,996.403,0.026163,114.2373,2550.5775,846.22,6100.79,4180.78,9772.3,1859.11,1914.57],[27.5,3.67421,996.333,0.026528,115.2825,2551.0296,841.567,6104.74,4180.71,9780.26,1860.87,1914.88],[27.75,3.72829,996.263,0.026896,116.3277,2551.4815,836.955,6108.67,4180.63,9788.22,1862.63,1915.19],[28.0,3.78305,996.192,0.027269,117.3729,2551.9334,832.384,6112.59,4180.56,9796.2,1864.39,1915.5],[28.25,3.83852,996.121,0.027646,118.4181,2552.3852,827.853,6116.49,4180.49,9804.17,1866.16,1915.81],[28.5,3.89469,996.049,0.028028,119.4633,2552.8369,823.362,6120.37,4180.43,9812.15,1867.92,1916.12],[28.75,3.95157,995.977,0.028414,120.5084,2553.2885,818.91,6124.24,4180.36,9820.14,1869.69,1916.44],[29.0,4.00918,995.904,0.028805,121.5536,2553.74,814.497,6128.1,4180.3,9828.13,1871.46,1916.75],[29.25,4.06751,995.83,0.029201,122.5987,2554.1915,810.122,6131.94,4180.24,9836.13,1873.23,1917.06],[29.5,4.12659,995.756,0.029601,123.6438,2554.6428,805.786,6135.77,4180.19,9844.14,1875.01,1917.38],[29.75,4.1864,995.681,0.030006,124.6889,2555.094,801.486,6139.59,4180.14,9852.14,1876.78,1917.69],[30.0,4.24697,995.606,0.030415,125.734,2555.5452,797.224,6143.39,4180.08,9860.16,1878.56,1918.01],[30.25,4.3083,995.53,0.03083,126.779,2555.9963,792.998,6147.17,4180.03,9868.18,1880.34,1918.33],[30.5,4.3704,995.454,0.031249,127.8241,2556.4472,788.808,6150.94,4179.99,9876.2,1882.12,1918.65],[30.75,4.43327,995.377,0.031673,128.8692,2556.8981,784.654,6154.7,4179.94,9884.23,1883.9,1918.96],[31.0,4.49693,995.3,0.032102,129.9142,2557.3489,780.535,6158.44,4179.9,9892.27,1885.68,1919.28],[31.25,4.56138,995.222,0.032536,130.9592,2557.7996,776.452,6162.17,4179.86,9900.31,1887.46,1919.6],[31.5,4.62663,995.144,0.032975,132.0042,2558.2502,772.402,6165.89,4179.82,9908.36,1889.25,1919.93],[31.75,4.6927,995.065,0.033419,133.0493,2558.7007,768.387,6169.59,4179.79,9916.41,1891.04,1920.25],[32.0,4.75957,994.985,0.033868,134.0943,2559.1511,764.405,6173.28,4179.75,9924.46,1892.82,1920.57],[32.25,4.82728,994.905,0.034322,135.1392,2559.6015,760.457,6176.95,4179.72,9932.53,1894.62,1920.9],[32.5,4.89582,994.825,0.034782,136.1842,2560.0517,756.542,6180.62,4179.69,9940.59,1896.41,1921.22],[32.75,4.9652,994.744,0.035247,137.2292,2560.5018,752.659,6184.26,4179.66,9948.66,1898.2,1921.55],[33.0,5.03543,994.662,0.035717,138.2742,2560.9518,748.808,6187.9,4179.64,9956.74,1900.0,1921.87],[33.25,5.10653,994.58,0.036192,139.3192,2561.4018,744.989,6191.52,4179.62,9964.82,1901.79,1922.2],[33.5,5.17849,994.497,0.036673,140.3641,2561.8516,741.202,6195.12,4179.59,9972.91,1903.59,1922.53],[33.75,5.25133,994.414,0.037159,141.4091,2562.3013,737.446,6198.72,4179.57,9981.0,1905.39,1922.86],[34.0,5.32506,994.331,0.037651,142.4541,2562.7509,733.72,6202.3,4179.56,9989.1,1907.19,1923.19],[34.25,5.39968,994.246,0.038148,143.499,2563.2005,730.025,6205.86,4179.54,9997.2,1909.0,1923.52],[34.5,5.47521,994.162,0.038651,144.544,2563.6499,726.36,6209.42,4179.53,10005.31,1910.8,1923.85],[34.75,5.55165,994.077,0.03916,145.5889,2564.0992,722.725,6212.96,4179.52,10013.42,1912.61,1924.18],[35.0,5.62902,993.991,0.039674,146.6339,2564.5484,719.119,6216.49,4179.5,10021.54,1914.42,1924.52],[35.25,5.70731,993.905,0.040194,147.6788,2564.9976,715.543,6220.0,4179.5,10029.66,1916.23,1924.85],[35.5,5.78655,993.818,0.04072,148.7237,2565.4466,711.995,6223.5,4179.49,10037.78,1918.04,1925.19],[35.75,5.86674,993.731,0.041252,149.7687,2565.8955,708.476,6226.99,4179.48,10045.91,1919.85,1925.53],[36.0,5.94789,993.643,0.04179,150.8136,2566.3443,704.984,6230.47,4179.48,10054.05,1921.67,1925.86],[36.25,6.03001,993.555,0.042333,151.8586,2566.793,701.521,6233.93,4179.48,10062.19,1923.48,1926.2],[36.5,6.11311,993.467,0.042883,152.9035,2567.2416,698.085,6237.38,4179.48,10070.33,1925.3,1926.54],[36.75,6.1972,993.378,0.043439,153.9485,2567.6901,694.677,6240.82,4179.48,10078.48,1927.12,1926.89],[37.0,6.28229,993.288,0.044001,154.9934,2568.1384,691.295,6244.24,4179.48,10086.64,1928.94,1927.23],[37.25,6.36839,993.198,0.044569,156.0384,2568.5867,687.94,6247.65,4179.49,10094.8,1930.77,1927.57],[37.5,6.45551,993.107,0.045143,157.0833,2569.0349,684.611,6251.05,4179.5,10102.96,1932.59,1927.92],[37.75,6.54365,993.016,0.045724,158.1283,2569.4829,681.309,6254.44,4179.5,10111.13,1934.42,1928.26],[38.0,6.63284,992.925,0.046311,159.1732,2569.9309,678.032,6257.81,4179.51,10119.3,1936.25,1928.61],[38.25,6.72307,992.833,0.046904,160.2182,2570.3787,674.781,6261.17,4179.53,10127.48,1938.08,1928.96],[38.5,6.81436,992.74,0.047504,161.2631,2570.8264,671.555,6264.52,4179.54,10135.66,1939.91,1929.3],[38.75,6.90672,992.647,0.04811,162.3081,2571.274,668.355,6267.86,4179.55,10143.85,1941.74,1929.65],[39.0,7.00016,992.554,0.048723,163.3531,2571.7215,665.179,6271.18,4179.57,10152.04,1943.58,1930.01],[39.25,7.0947,992.46,0.049343,164.3981,2572.1689,662.027,6274.5,4179.59,10160.23,1945.41,1930.36],[39.5,7.19033,992.365,0.049969,165.4431,2572.6161,658.9,6277.8,4179.6,10168.43,1947.25,1930.71],[39.75,7.28707,992.27,0.050602,166.488,2573.0633,655.797,6281.08,4179.62,10176.63,1949.09,1931.07],[40.0,7.38494,992.175,0.051242,167.533,2573.5103,652.717,6284.36,4179.65,10184.84,1950.93,1931.42],[40.25,7.48394,992.079,0.051889,168.578,2573.9572,649.661,6287.62,4179.67,10193.06,1952.78,1931.78],[40.5,7.58408,991.983,0.052543,169.623,2574.404,646.628,6290.87,4179.69,10201.27,1954.62,1932.14],[40.75,7.68538,991.886,0.053203,170.6681,2574.8507,643.618,6294.11,4179.72,10209.49,1956.47,1932.5],[41.0,7.78784,991.789,0.053871,171.7131,2575.2973,640.631,6297.34,4179.75,10217.72,1958.32,1932.86],[41.25,7.89148,991.692,0.054546,172.7581,2575.7437,637.667,6300.55,4179.78,10225.95,1960.17,1933.22],[41.5,7.9963,991.593,0.055228,173.8032,2576.1901,634.724,6303.75,4179.81,10234.18,1962.02,1933.58],[41.75,8.10233,991.495,0.055917,174.8482,2576.6363,631.804,6306.95,4179.84,10242.42,1963.88,1933.95],[42.0,8.20956,991.396,0.056614,175.8933,2577.0823,628.906,6310.12,4179.87,10250.66,1965.73,1934.31],[42.25,8.31802,991.296,0.057318,176.9383,2577.5283,626.029,6313.29,4179.9,10258.91,1967.59,1934.68],[42.5,8.42771,991.196,0.058029,177.9834,2577.9741,623.174,6316.45,4179.94,10267.16,1969.45,1935.05],[42.75,8.53864,991.096,0.058748,179.0285,2578.4199,620.34,6319.59,4179.98,10275.41,1971.31,1935.42],[43.0,8.65083,990.995,0.059474,180.0736,2578.8655,617.527,6322.72,4180.01,10283.67,1973.17,1935.79],[43.25,8.76429,990.894,0.060208,181.1187,2579.3109,614.735,6325.84,4180.05,10291.93,1975.04,1936.16],[43.5,8.87903,990.792,0.06095,182.1638,2579.7563,611.963,6328.95,4180.09,10300.2,1976.91,1936.53],[43.75,8.99506,990.69,0.061699,183.209,2580.2015,609.212,6332.04,4180.13,10308.47,1978.77,1936.91],[44.0,9.11239,990.588,0.062457,184.2541,2580.6466,606.481,6335.13,4180.18,10316.74,1980.64,1937.28],[44.25,9.23104,990.485,0.063222,185.2992,2581.0915,603.77,6338.2,4180.22,10325.02,1982.52,1937.66],[44.5,9.35102,990.381,0.063995,186.3444,2581.5364,601.078,6341.26,4180.27,10333.3,1984.39,1938.04],[44.75,9.47233,990.277,0.064776,187.3896,2581.9811,598.406,6344.31,4180.31,10341.59,1986.27,1938.42],[45.0,9.595,990.173,0.065565,188.4348,2582.4257,595.754,6347.35,4180.36,10349.88,1988.14,1938.8],[45.25,9.71903,990.068,0.066362,189.48,2582.8701,593.12,6350.38,4180.41,10358.17,1990.02,1939.19],[45.5,9.84444,989.963,0.067168,190.5252,2583.3144,590.506,6353.39,4180.46,10366.47,1991.9,1939.57],[45.75,9.97124,989.857,0.067981,191.5704,2583.7586,587.911,6356.4,4180.51,10374.77,1993.79,1939.96],[46.0,10.09944,989.751,0.068803,192.6157,2584.2027,585.334,6359.39,4180.56,10383.08,1995.67,1940.34],[46.25,10.22905,989.645,0.069634,193.6609,2584.6466,582.776,6362.37,4180.62,10391.39,1997.56,1940.73],[46.5,10.36009,989.538,0.070473,194.7062,2585.0904,580.235,6365.34,4180.67,10399.7,1999.45,1941.12],[46.75,10.49258,989.43,0.07132,195.7515,2585.534,577.713,6368.3,4180.73,10408.02,2001.34,1941.52],[47.0,10.62651,989.322,0.072176,196.7968,2585.9775,575.209,6371.25,4180.78,10416.34,2003.23,1941.91],[47.25,10.76192,989.214,0.073041,197.8421,2586.4209,572.723,6374.18,4180.84,10424.66,2005.12,1942.3],[47.5,10.8988,989.106,0.073914,198.8875,2586.8642,570.254,6377.11,4180.9,10432.99,2007.02,1942.7],[47.75,11.03717,988.997,0.074797,199.9328,2587.3073,567.803,6380.02,4180.96,10441.32,2008.91,1943.1],[48.0,11.17705,988.887,0.075688,200.9782,2587.7502,565.369,6382.92,4181.02,10449.65,2010.81,1943.5],[48.25,11.31845,988.777,0.076588,202.0236,2588.1931,562.952,6385.82,4181.08,10457.99,2012.72,1943.9],[48.5,11.46139,988.667,0.077497,203.069,2588.6357,560.552,6388.7,4181.15,10466.33,2014.62,1944.3],[48.75,11.60587,988.556,0.078416,204.1144,2589.0783,558.169,6391.57,4181.21,10474.68,2016.52,1944.71],[49.0,11.75191,988.445,0.079343,205.1598,2589.5207,555.802,6394.42,4181.28,10483.03,2018.43,1945.11],[49.25,11.89952,988.333,0.08028,206.2053,2589.963,553.452,6397.27,4181.34,10491.38,2020.34,1945.52],[49.5,12.04872,988.221,0.081226,207.2508,2590.4051,551.118,6400.11,4181.41,10499.74,2022.25,1945.93],[49.75,12.19953,988.109,0.082182,208.2963,2590.8471,548.8,6402.93,4181.48,10508.1,2024.16,1946.34],[50.0,12.35195,987.996,0.083147,209.3418,2591.2889,546.498,6405.75,4181.55,10516.46,2026.08,1946.75],[50.25,12.506,987.883,0.084121,210.3873,2591.7306,544.212,6408.55,4181.62,10524.82,2028.0,1947.17],[50.5,12.66169,987.769,0.085106,211.4328,2592.1721,541.942,6411.34,4181.69,10533.19,2029.91,1947.58],[50.75,12.81904,987.655,0.086099,212.4784,2592.6135,539.688,6414.12,4181.76,10541.57,2031.83,1948.0],[51.0,12.97807,987.541,0.087103,213.524,2593.0548,537.448,6416.89,4181.84,10549.94,2033.76,1948.42],[51.25,13.13878,987.426,0.088117,214.5696,2593.4959,535.224,6419.65,4181.91,10558.32,2035.68,1948.84],[51.5,13.30119,987.311,0.08914,215.6152,2593.9368,533.015,6422.4,4181.99,10566.7,2037.61,1949.26],[51.75,13.46533,987.195,0.090174,216.6609,2594.3776,530.822,6425.14,4182.06,10575.09,2039.54,1949.69],[52.0,13.63119,987.079,0.091217,217.7065,2594.8183,528.643,6427.87,4182.14,10583.48,2041.47,1950.11],[52.25,13.7988,986.963,0.092271,218.7522,2595.2588,526.478,6430.58,4182.22,10591.87,2043.4,1950.54],[52.5,13.96817,986.846,0.093335,219.7979,2595.6991,524.329,6433.29,4182.3,10600.27,2045.33,1950.97],[52.75,14.13931,986.729,0.094409,220.8437,2596.1393,522.193,6435.98,4182.38,10608.67,2047.27,1951.4],[53.0,14.31225,986.611,0.095494,221.8894,2596.5794,520.072,6438.67,4182.46,10617.07,2049.21,1951.84],[53.25,14.487,986.493,0.096589,222.9352,2597.0192,517.966,6441.34,4182.54,10625.47,2051.15,1952.27],[53.5,14.66356,986.375,0.097695,223.981,2597.459,515.873,6444.0,4182.63,10633.88,2053.09,1952.71],[53.75,14.84197,986.256,0.098811,225.0268,2597.8985,513.794,6446.66,4182.71,10642.29,2055.03,1953.15],[54.0,15.02223,986.136,0.099938,226.0727,2598.338,511.729,6449.3,4182.8,10650.71,2056.98,1953.59],[54.25,15.20435,986.017,0.101076,227.1185,2598.7772,509.678,6451.93,4182.88,10659.13,2058.93,1954.03],[54.5,15.38836,985.897,0.102225,228.1644,2599.2163,507.64,6454.55,4182.97,10667.55,2060.88,1954.48],[54.75,15.57427,985.777,0.103385,229.2103,2599.6553,505.616,6457.16,4183.06,10675.97,2062.83,1954.92],[55.0,15.7621,985.656,0.104556,230.2563,2600.0941,503.605,6459.76,4183.15,10684.4,2064.78,1955.37],[55.25,15.95186,985.535,0.105738,231.3022,2600.5327,501.608,6462.35,4183.24,10692.83,2066.74,1955.82],[55.5,16.14357,985.413,0.106931,232.3482,2600.9711,499.623,6464.93,4183.33,10701.26,2068.7,1956.27],[55.75,16.33724,985.291,0.108135,233.3942,2601.4094,497.652,6467.5,4183.42,10709.7,2070.66,1956.73],[56.0,16.53289,985.169,0.109351,234.4402,2601.8476,495.693,6470.05,4183.52,10718.13,2072.62,1957.18],[56.25,16.73054,985.046,0.110579,235.4863,2602.2856,493.747,6472.6,4183.61,10726.58,2074.59,1957.64],[56.5,16.93021,984.923,0.111818,236.5324,2602.7234,491.814,6475.14,4183.71,10735.02,2076.55,1958.1],[56.75,17.1319,984.8,0.113068,237.5785,2603.161,489.893,6477.66,4183.8,10743.47,2078.52,1958.56],[57.0,17.33564,984.676,0.11433,238.6246,2603.5985,487.985,6480.18,4183.9,10751.92,2080.49,1959.03],[57.25,17.54145,984.551,0.115605,239.6708,2604.0358,486.089,6482.69,4184.0,10760.37,2082.47,1959.49],[57.5,17.74933,984.427,0.116891,240.717,2604.4729,484.205,6485.18,4184.1,10768.83,2084.44,1959.96],[57.75,17.95932,984.302,0.118189,241.7632,2604.9099,482.333,6487.67,4184.19,10777.28,2086.42,1960.43],[58.0,18.17142,984.177,0.119499,242.8094,2605.3467,480.473,6490.14,4184.3,10785.75,2088.4,1960.9],[58.25,18.38565,984.051,0.120821,243.8557,2605.7833,478.625,6492.61,4184.4,10794.21,2090.38,1961.37],[58.5,18.60203,983.925,0.122156,244.902,2606.2198,476.789,6495.06,4184.5,10802.68,2092.36,1961.85],[58.75,18.82058,983.798,0.123502,245.9483,2606.6561,474.965,6497.51,4184.6,10811.15,2094.35,1962.33],[59.0,19.04131,983.671,0.124862,246.9947,2607.0922,473.152,6499.94,4184.71,10819.62,2096.34,1962.81],[59.25,19.26424,983.544,0.126234,248.041,2607.5281,471.351,6502.37,4184.81,10828.09,2098.33,1963.29],[59.5,19.4894,983.417,0.127618,249.0875,2607.9639,469.561,6504.78,4184.92,10836.57,2100.32,1963.78],[59.75,19.71679,983.289,0.129015,250.1339,2608.3995,467.783,6507.18,4185.03,10845.05,2102.31,1964.26],[60.0,19.94643,983.16,0.130425,251.1804,2608.8349,466.016,6509.58,4185.13,10853.53,2104.31,1964.75],[60.25,20.17835,983.032,0.131848,252.2268,2609.2701,464.259,6511.96,4185.24,10862.02,2106.31,1965.24],[60.5,20.41257,982.902,0.133284,253.2734,2609.7052,462.514,6514.33,4185.35,10870.5,2108.31,1965.74],[60.75,20.64909,982.773,0.134733,254.3199,2610.14,460.78,6516.7,4185.46,10878.99,2110.31,1966.23],[61.0,20.88794,982.643,0.136195,255.3665,2610.5747,459.056,6519.05,4185.58,10887.49,2112.32,1966.73],[61.25,21.12914,982.513,0.13767,256.4131,2611.0092,457.344,6521.39,4185.69,10895.98,2114.32,1967.23],[61.5,21.3727,982.383,0.139159,257.4597,2611.4436,455.642,6523.73,4185.8,10904.48,2116.33,1967.73],[61.75,21.61865,982.252,0.140661,258.5064,2611.8777,453.95,6526.05,4185.92,10912.98,2118.34,1968.24],[62.0,21.867,982.12,0.142177,259.5531,2612.3117,452.269,6528.36,4186.03,10921.48,2120.36,1968.74],[62.25,22.11777,981.989,0.143706,260.5998,2612.7455,450.599,6530.67,4186.15,10929.99,2122.37,1969.25],[62.5,22.37098,981.857,0.14525,261.6466,2613.1791,448.938,6532.96,4186.27,10938.5,2124.39,1969.76],[62.75,22.62665,981.724,0.146807,262.6934,2613.6125,447.288,6535.24,4186.38,10947.01,2126.41,1970.27],[63.0,22.8848,981.592,0.148378,263.7402,2614.0457,445.648,6537.52,4186.5,10955.52,2128.44,1970.79],[63.25,23.14545,981.459,0.149962,264.7871,2614.4787,444.018,6539.78,4186.62,10964.03,2130.46,1971.31],[63.5,23.40862,981.325,0.151562,265.834,2614.9116,442.399,6542.03,4186.74,10972.55,2132.49,1971.83],[63.75,23.67433,981.191,0.153175,266.8809,2615.3442,440.789,6544.28,4186.87,10981.07,2134.52,1972.35],[64.0,23.94259,981.057,0.154803,267.9279,2615.7767,439.188,6546.51,4186.99,10989.59,2136.55,1972.88],[64.25,24.21342,980.923,0.156445,268.9748,2616.209,437.598,6548.74,4187.11,10998.11,2138.59,1973.4],[64.5,24.48686,980.788,0.158101,270.0219,2616.6411,436.017,6550.95,4187.24,11006.64,2140.62,1973.93],[64.75,24.76291,980.653,0.159772,271.0689,2617.073,434.446,6553.16,4187.36,11015.17,2142.66,1974.47],[65.0,25.0416,980.517,0.161458,272.116,2617.5047,432.884,6555.35,4187.49,11023.7,2144.7,1975.0],[65.25,25.32294,980.381,0.163159,273.1631,2617.9362,431.332,6557.54,4187.62,11032.23,2146.75,1975.54],[65.5,25.60696,980.245,0.164875,274.2103,2618.3675,429.789,6559.71,4187.75,11040.77,2148.79,1976.08],[65.75,25.89368,980.109,0.166606,275.2575,2618.7986,428.255,6561.88,4187.88,11049.3,2150.84,1976.62],[66.0,26.18312,979.972,0.168352,276.3047,2619.2295,426.73,6564.03,4188.01,11057.84,2152.89,1977.16],[66.25,26.4753,979.834,0.170113,277.352,2619.6602,425.215,6566.18,4188.14,11066.38,2154.94,1977.71],[66.5,26.77023,979.697,0.171889,278.3993,2620.0907,423.708,6568.31,4188.27,11074.93,2157.0,1978.26],[66.75,27.06795,979.559,0.173681,279.4466,2620.521,422.211,6570.44,4188.4,11083.47,2159.06,1978.81],[67.0,27.36846,979.42,0.175489,280.4939,2620.9511,420.723,6572.56,4188.54,11092.02,2161.11,1979.36],[67.25,27.6718,979.282,0.177312,281.5413,2621.381,419.243,6574.66,4188.67,11100.57,2163.18,1979.92],[67.5,27.97798,979.143,0.179151,282.5888,2621.8107,417.772,6576.76,4188.81,11109.12,2165.24,1980.48],[67.75,28.28703,979.003,0.181006,283.6363,2622.2402,416.31,6578.85,4188.94,11117.68,2167.31,1981.04],[68.0,28.59896,978.864,0.182876,284.6838,2622.6695,414.856,6580.93,4189.08,11126.23,2169.38,1981.61],[68.25,28.9138,978.724,0.184763,285.7313,2623.0986,413.411,6583.0,4189.22,11134.79,2171.45,1982.17],[68.5,29.23157,978.583,0.186666,286.7789,2623.5275,411.975,6585.06,4189.36,11143.35,2173.52,1982.74],[68.75,29.55229,978.442,0.188586,287.8265,2623.9562,410.546,6587.11,4189.5,11151.91,2175.6,1983.32],[69.0,29.87599,978.301,0.190521,288.8742,2624.3846,409.127,6589.15,4189.64,11160.47,2177.68,1983.89],[69.25,30.20267,978.16,0.192474,289.9219,2624.8129,407.715,6591.18,4189.79,11169.04,2179.76,1984.47],[69.5,30.53238,978.018,0.194443,290.9696,2625.2409,406.312,6593.2,4189.93,11177.61,2181.85,1985.05],[69.75,30.86512,977.876,0.196428,292.0174,2625.6688,404.917,6595.21,4190.07,11186.18,2183.93,1985.63],[70.0,31.20093,977.734,0.198431,293.0652,2626.0964,403.53,6597.21,4190.22,11194.75,2186.02,1986.22],[70.25,31.53982,977.591,0.20045,294.113,2626.5238,402.151,6599.2,4190.37,11203.32,2188.11,1986.8],[70.5,31.88182,977.448,0.202487,295.1609,2626.951,400.78,6601.19,4190.51,11211.9,2190.21,1987.4],[70.75,32.22694,977.304,0.20454,296.2089,2627.378,399.417,6603.16,4190.66,11220.47,2192.3,1987.99],[71.0,32.57522,977.161,0.206611,297.2568,2627.8047,398.062,6605.12,4190.81,11229.05,2194.4,1988.58],[71.25,32.92667,977.016,0.2087,298.3048,2628.2313,396.714,6607.08,4190.96,11237.63,2196.5,1989.18],[71.5,33.28132,976.872,0.210806,299.3529,2628.6576,395.375,6609.02,4191.11,11246.21,2198.61,1989.79],[71.75,33.6392,976.727,0.212929,300.401,2629.0837,394.043,6610.96,4191.27,11254.8,2200.71,1990.39],[72.0,34.00031,976.582,0.215071,301.4491,2629.5096,392.718,6612.89,4191.42,11263.38,2202.82,1991.0],[72.25,34.3647,976.437,0.21723,302.4973,2629.9353,391.401,6614.8,4191.58,11271.97,2204.93,1991.61],[72.5,34.73237,976.291,0.219407,303.5455,2630.3607,390.092,6616.71,4191.73,11280.56,2207.05,1992.22],[72.75,35.10336,976.145,0.221602,304.5937,2630.7859,388.79,6618.61,4191.89,11289.15,2209.16,1992.84],[73.0,35.47769,975.998,0.223815,305.642,2631.2109,387.496,6620.5,4192.04,11297.74,2211.28,1993.45],[73.25,35.85538,975.852,0.226047,306.6904,2631.6357,386.209,6622.38,4192.2,11306.34,2213.4,1994.08],[73.5,36.23646,975.704,0.228297,307.7388,2632.0602,384.929,6624.25,4192.36,11314.93,2215.53,1994.7],[73.75,36.62095,975.557,0.230566,308.7872,2632.4846,383.656,6626.11,4192.52,11323.53,2217.65,1995.33],[74.0,37.00887,975.409,0.232854,309.8356,2632.9087,382.391,6627.96,4192.68,11332.13,2219.78,1995.96],[74.25,37.40025,975.261,0.23516,310.8841,2633.3325,381.132,6629.81,4192.85,11340.73,2221.91,1996.59],[74.5,37.79512,975.113,0.237485,311.9327,2633.7561,379.881,6631.64,4193.01,11349.33,2224.05,1997.23],[74.75,38.19349,974.964,0.239829,312.9813,2634.1796,378.637,6633.46,4193.17,11357.93,2226.19,1997.86],[75.0,38.5954,974.815,0.242193,314.0299,2634.6027,377.399,6635.28,4193.34,11366.54,2228.33,1998.51],[75.25,39.00086,974.666,0.244575,315.0786,2635.0257,376.169,6637.08,4193.51,11375.14,2230.47,1999.15],[75.5,39.4099,974.516,0.246977,316.1273,2635.4484,374.945,6638.88,4193.67,11383.75,2232.61,1999.8],[75.75,39.82256,974.366,0.249399,317.1761,2635.8708,373.728,6640.67,4193.84,11392.36,2234.76,2000.45],[76.0,40.23884,974.215,0.25184,318.2249,2636.2931,372.518,6642.44,4194.01,11400.97,2236.91,2001.1],[76.25,40.65879,974.065,0.254301,319.2738,2636.7151,371.315,6644.21,4194.18,11409.58,2239.06,2001.76],[76.5,41.08241,973.914,0.256782,320.3227,2637.1368,370.118,6645.97,4194.36,11418.2,2241.22,2002.42],[76.75,41.50975,973.762,0.259283,321.3717,2637.5583,368.928,6647.72,4194.53,11426.81,2243.38,2003.08],[77.0,41.94082,973.611,0.261804,322.4207,2637.9796,367.745,6649.46,4194.7,11435.43,2245.54,2003.75],[77.25,42.37565,973.459,0.264345,323.4697,2638.4006,366.567,6651.2,4194.88,11444.05,2247.7,2004.42],[77.5,42.81427,973.307,0.266907,324.5188,2638.8214,365.397,6652.92,4195.05,11452.67,2249.87,2005.09],[77.75,43.2567,973.154,0.269489,325.5679,2639.242,364.233,6654.63,4195.23,11461.29,2252.04,2005.76],[78.0,43.70297,973.001,0.272092,326.6171,2639.6623,363.075,6656.34,4195.41,11469.91,2254.21,2006.44],[78.25,44.1531,972.848,0.274715,327.6664,2640.0824,361.923,6658.03,4195.59,11478.53,2256.38,2007.12],[78.5,44.60712,972.694,0.27736,328.7156,2640.5022,360.778,6659.72,4195.77,11487.16,2258.56,2007.81],[78.75,45.06507,972.54,0.280025,329.765,2640.9218,359.639,6661.4,4195.95,11495.78,2260.74,2008.49],[79.0,45.52695,972.386,0.282712,330.8143,2641.3411,358.506,6663.07,4196.13,11504.41,2262.92,2009.18],[79.25,45.99281,972.232,0.28542,331.8638,2641.7602,357.38,6664.73,4196.31,11513.04,2265.11,2009.88],[79.5,46.46266,972.077,0.288149,332.9133,2642.179,356.259,6666.38,4196.5,11521.67,2267.3,2010.58],[79.75,46.93654,971.922,0.2909,333.9628,2642.5976,355.145,6668.02,4196.68,11530.3,2269.49,2011.28],[80.0,47.41447,971.766,0.293672,335.0124,2643.0159,354.036,6669.65,4196.87,11538.93,2271.68,2011.98],[80.25,47.89649,971.61,0.296466,336.062,2643.434,352.934,6671.28,4197.06,11547.56,2273.88,2012.69],[80.5,48.3826,971.454,0.299283,337.1117,2643.8518,351.837,6672.89,4197.25,11556.2,2276.08,2013.4],[80.75,48.87286,971.298,0.302121,338.1614,2644.2693,350.746,6674.5,4197.44,11564.83,2278.28,2014.11],[81.0,49.36727,971.141,0.304981,339.2112,2644.6866,349.661,6676.09,4197.63,11573.47,2280.48,2014.83],[81.25,49.86587,970.984,0.307864,340.261,2645.1037,348.582,6677.68,4197.82,11582.11,2282.69,2015.54],[81.5,50.36869,970.827,0.310769,341.3109,2645.5205,347.509,6679.26,4198.01,11590.75,2284.9,2016.27],[81.75,50.87576,970.669,0.313697,342.3608,2645.937,346.441,6680.83,4198.21,11599.39,2287.12,2016.99],[82.0,51.3871,970.511,0.316648,343.4108,2646.3533,345.379,6682.39,4198.4,11608.03,2289.33,2017.72],[82.25,51.90275,970.353,0.319621,344.4608,2646.7693,344.323,6683.94,4198.6,11616.67,2291.55,2018.46],[82.5,52.42272,970.194,0.322618,345.5109,2647.185,343.272,6685.49,4198.8,11625.31,2293.77,2019.19],[82.75,52.94705,970.036,0.325637,346.561,2647.6005,342.227,6687.02,4199.0,11633.96,2296.0,2019.93],[83.0,53.47577,969.876,0.32868,347.6112,2648.0157,341.187,6688.55,4199.2,11642.6,2298.23,2020.68],[83.25,54.00891,969.717,0.331746,348.6615,2648.4307,340.153,6690.06,4199.4,11651.25,2300.46,2021.42],[83.5,54.54649,969.557,0.334836,349.7118,2648.8453,339.124,6691.57,4199.6,11659.9,2302.69,2022.17],[83.75,55.08855,969.397,0.33795,350.7621,2649.2598,338.101,6693.07,4199.81,11668.54,2304.93,2022.93],[84.0,55.63511,969.237,0.341087,351.8125,2649.6739,337.083,6694.56,4200.01,11677.19,2307.17,2023.68],[84.25,56.1862,969.076,0.344248,352.863,2650.0878,336.07,6696.04,4200.22,11685.84,2309.41,2024.44],[84.5,56.74186,968.915,0.347434,353.9135,2650.5014,335.063,6697.52,4200.42,11694.5,2311.66,2025.21],[84.75,57.3021,968.753,0.350643,354.9641,2650.9147,334.061,6698.98,4200.63,11703.15,2313.9,2025.98],[85.0,57.86697,968.592,0.353877,356.0147,2651.3278,333.064,6700.43,4200.84,11711.8,2316.16,2026.75],[85.25,58.43649,968.43,0.357136,357.0654,2651.7406,332.072,6701.88,4201.05,11720.45,2318.41,2027.52],[85.5,59.01069,968.268,0.360419,358.1161,2652.1531,331.085,6703.32,4201.26,11729.11,2320.67,2028.3],[85.75,59.58961,968.105,0.363727,359.1669,2652.5653,330.104,6704.75,4201.47,11737.77,2322.93,2029.08],[86.0,60.17326,967.942,0.36706,360.2178,2652.9773,329.127,6706.17,4201.69,11746.42,2325.19,2029.87],[86.25,60.76169,967.779,0.370418,361.2687,2653.389,328.156,6707.58,4201.9,11755.08,2327.46,2030.66],[86.5,61.35492,967.615,0.373801,362.3197,2653.8004,327.19,6708.98,4202.12,11763.74,2329.73,2031.45],[86.75,61.95298,967.452,0.37721,363.3707,2654.2115,326.228,6710.38,4202.34,11772.4,2332.0,2032.24],[87.0,62.55591,967.288,0.380644,364.4218,2654.6223,325.272,6711.76,4202.56,11781.06,2334.28,2033.04],[87.25,63.16373,967.123,0.384104,365.4729,2655.0329,324.32,6713.14,4202.78,11789.72,2336.55,2033.85],[87.5,63.77647,966.959,0.387589,366.5241,2655.4432,323.373,6714.51,4203.0,11798.38,2338.84,2034.65],[87.75,64.39418,966.794,0.391101,367.5754,2655.8531,322.432,6715.87,4203.22,11807.04,2341.12,2035.46],[88.0,65.01687,966.628,0.394639,368.6267,2656.2628,321.494,6717.22,4203.44,11815.7,2343.41,2036.28],[88.25,65.64458,966.463,0.398202,369.6781,2656.6723,320.562,6718.56,4203.67,11824.37,2345.7,2037.1],[88.5,66.27734,966.297,0.401793,370.7295,2657.0814,319.635,6719.89,4203.89,11833.03,2347.99,2037.92],[88.75,66.91519,966.131,0.40541,371.781,2657.4902,318.712,6721.22,4204.12,11841.7,2350.29,2038.74],[89.0,67.55815,965.964,0.409053,372.8325,2657.8988,317.793,6722.53,4204.35,11850.36,2352.59,2039.57],[89.25,68.20625,965.797,0.412724,373.8842,2658.307,316.88,6723.84,4204.58,11859.03,2354.89,2040.41],[89.5,68.85953,965.63,0.416421,374.9358,2658.715,315.971,6725.14,4204.81,11867.7,2357.2,2041.24],[89.75,69.51803,965.463,0.420146,375.9876,2659.1226,315.067,6726.43,4205.04,11876.36,2359.51,2042.09],[90.0,70.18177,965.295,0.423898,377.0394,2659.53,314.167,6727.71,4205.28,11885.03,2361.82,2042.93],[90.25,70.85078,965.127,0.427677,378.0913,2659.9371,313.272,6728.99,4205.51,11893.7,2364.14,2043.78],[90.5,71.5251,964.959,0.431484,379.1432,2660.3439,312.381,6730.25,4205.75,11902.37,2366.46,2044.63],[90.75,72.20476,964.791,0.435319,380.1952,2660.7503,311.494,6731.51,4205.98,11911.04,2368.78,2045.49],[91.0,72.88979,964.622,0.439182,381.2472,2661.1565,310.612,6732.76,4206.22,11919.71,2371.1,2046.35],[91.25,73.58024,964.453,0.443073,382.2993,2661.5624,309.735,6734.0,4206.46,11928.38,2373.43,2047.21],[91.5,74.27612,964.283,0.446992,383.3515,2661.968,308.862,6735.23,4206.7,11937.06,2375.76,2048.08],[91.75,74.97747,964.113,0.450939,384.4038,2662.3733,307.993,6736.45,4206.94,11945.73,2378.1,2048.95],[92.0,75.68433,963.943,0.454915,385.4561,2662.7782,307.129,6737.66,4207.19,11954.4,2380.44,2049.83],[92.25,76.39673,963.773,0.458919,386.5085,2663.1829,306.268,6738.87,4207.43,11963.08,2382.78,2050.71],[92.5,77.1147,963.602,0.462953,387.5609,2663.5873,305.412,6740.07,4207.68,11971.75,2385.12,2051.59],[92.75,77.83828,963.431,0.467015,388.6134,2663.9913,304.561,6741.26,4207.92,11980.42,2387.47,2052.48],[93.0,78.5675,963.26,0.471107,389.666,2664.3951,303.713,6742.44,4208.17,11989.1,2389.82,2053.37],[93.25,79.3024,963.089,0.475228,390.7186,2664.7985,302.87,6743.61,4208.42,11997.78,2392.18,2054.27],[93.5,80.043,962.917,0.479378,391.7713,2665.2016,302.031,6744.77,4208.67,12006.45,2394.54,2055.17],[93.75,80.78935,962.745,0.483558,392.8241,2665.6044,301.195,6745.93,4208.93,12015.13,2396.9,2056.07],[94.0,81.54148,962.573,0.487768,393.8769,2666.0069,300.364,6747.07,4209.18,12023.81,2399.26,2056.98],[94.25,82.29942,962.4,0.492008,394.9298,2666.4091,299.538,6748.21,4209.44,12032.48,2401.63,2057.89],[94.5,83.06321,962.227,0.496278,395.9828,2666.811,298.715,6749.34,4209.69,12041.16,2404.0,2058.81],[94.75,83.83288,962.054,0.500578,397.0359,2667.2125,297.896,6750.46,4209.95,12049.84,2406.37,2059.73],[95.0,84.60847,961.88,0.504909,398.089,2667.6138,297.081,6751.58,4210.21,12058.52,2408.75,2060.65],[95.25,85.39001,961.706,0.50927,399.1421,2668.0147,296.27,6752.68,4210.47,12067.2,2411.13,2061.58],[95.5,86.17753,961.532,0.513662,400.1954,2668.4153,295.463,6753.78,4210.73,12075.88,2413.52,2062.51],[95.75,86.97109,961.358,0.518085,401.2487,2668.8155,294.66,6754.87,4210.99,12084.56,2415.91,2063.45],[96.0,87.7707,961.183,0.522539,402.3021,2669.2155,293.861,6755.95,4211.26,12093.24,2418.3,2064.39],[96.25,88.5764,961.008,0.527024,403.3556,2669.6151,293.065,6757.02,4211.52,12101.92,2420.69,2065.34],[96.5,89.38823,960.833,0.531541,404.4091,2670.0144,292.274,6758.08,4211.79,12110.6,2423.09,2066.29],[96.75,90.20624,960.657,0.536089,405.4627,2670.4134,291.486,6759.14,4212.06,12119.28,2425.49,2067.24],[97.0,91.03044,960.481,0.540669,406.5164,2670.812,290.702,6760.18,4212.33,12127.96,2427.9,2068.2],[97.25,91.86088,960.305,0.545282,407.5701,2671.2104,289.922,6761.22,4212.6,12136.64,2430.3,2069.16],[97.5,92.6976,960.129,0.549926,408.6239,2671.6084,289.146,6762.25,4212.87,12145.32,2432.72,2070.13],[97.75,93.54063,959.952,0.554602,409.6778,2672.006,288.373,6763.27,4213.15,12154.0,2435.13,2071.1],[98.0,94.39,959.775,0.559311,410.7318,2672.4033,287.604,6764.29,4213.42,12162.69,2437.55,2072.08],[98.25,95.24577,959.598,0.564052,411.7858,2672.8003,286.839,6765.29,4213.7,12171.37,2439.97,2073.06],[98.5,96.10795,959.42,0.568827,412.8399,2673.197,286.077,6766.29,4213.98,12180.05,2442.4,2074.04],[98.75,96.97659,959.243,0.573634,413.8941,2673.5933,285.319,6767.28,4214.26,12188.73,2444.83,2075.03],[99.0,97.85173,959.064,0.578474,414.9484,2673.9893,284.564,6768.26,4214.54,12197.42,2447.26,2076.02],[99.25,98.7334,958.886,0.583348,416.0027,2674.385,283.813,6769.24,4214.82,12206.1,2449.7,2077.02],[99.5,99.62165,958.707,0.588255,417.0571,2674.7803,283.066,6770.2,4215.1,12214.78,2452.14,2078.02],[99.75,100.5165,958.528,0.593195,418.1116,2675.1753,282.322,6771.16,4215.39,12223.47,2454.58,2079.03],[100.0,101.418,958.349,0.59817,419.1662,2675.5699,281.582,6772.11,4215.67,12232.15,2457.03,2080.04],[100.25,102.32618,958.169,0.603178,420.2208,2675.9642,280.845,6773.05,4215.96,12240.84,2459.48,2081.06],[100.5,103.24108,957.99,0.608221,421.2755,2676.3581,280.112,6773.98,4216.25,12249.52,2461.93,2082.08],[100.75,104.16275,957.81,0.613298,422.3303,2676.7517,279.382,6774.9,4216.54,12258.2,2464.39,2083.1],[101.0,105.09121,957.629,0.618409,423.3852,2677.145,278.655,6775.82,4216.83,12266.89,2466.85,2084.13],[101.25,106.02652,957.448,0.623555,424.4401,2677.5379,277.932,6776.73,4217.13,12275.57,2469.31,2085.16],[101.5,106.96869,957.267,0.628736,425.4951,2677.9304,277.213,6777.63,4217.42,12284.26,2471.78,2086.2],[101.75,107.91779,957.086,0.633952,426.5502,2678.3226,276.496,6778.52,4217.72,12292.94,2474.25,2087.25],[102.0,108.87383,956.905,0.639204,427.6054,2678.7145,275.783,6779.4,4218.02,12301.63,2476.73,2088.29],[102.25,109.83687,956.723,0.64449,428.6607,2679.106,275.073,6780.28,4218.31,12310.31,2479.21,2089.35],[102.5,110.80694,956.541,0.649812,429.716,2679.4972,274.367,6781.14,4218.62,12319.0,2481.69,2090.4],[102.75,111.78408,956.358,0.65517,430.7714,2679.888,273.664,6782.0,4218.92,12327.68,2484.18,2091.46],[103.0,112.76833,956.176,0.660564,431.8269,2680.2784,272.964,6782.85,4219.22,12336.37,2486.67,2092.53],[103.25,113.75973,955.993,0.665994,432.8825,2680.6685,272.267,6783.7,4219.53,12345.05,2489.16,2093.6],[103.5,114.75832,955.81,0.67146,433.9382,2681.0582,271.574,6784.53,4219.83,12353.74,2491.66,2094.68],[103.75,115.76414,955.626,0.676963,434.9939,2681.4476,270.884,6785.36,4220.14,12362.42,2494.16,2095.76],[104.0,116.77723,955.442,0.682503,436.0498,2681.8366,270.197,6786.18,4220.45,12371.11,2496.66,2096.84],[104.25,117.79763,955.258,0.688079,437.1057,2682.2252,269.513,6786.99,4220.76,12379.79,2499.17,2097.93],[104.5,118.82538,955.074,0.693692,438.1617,2682.6135,268.832,6787.8,4221.07,12388.48,2501.69,2099.03],[104.75,119.86052,954.889,0.699342,439.2177,2683.0014,268.154,6788.59,4221.39,12397.16,2504.2,2100.13],[105.0,120.90309,954.704,0.70503,440.2739,2683.389,267.48,6789.38,4221.7,12405.85,2506.72,2101.23],[105.25,121.95313,954.519,0.710756,441.3301,2683.7762,266.808,6790.16,4222.02,12414.53,2509.24,2102.34],[105.5,123.01069,954.334,0.716519,442.3864,2684.163,266.14,6790.93,4222.34,12423.22,2511.77,2103.46],[105.75,124.0758,954.148,0.72232,443.4429,2684.5494,265.474,6791.69,4222.66,12431.9,2514.3,2104.57],[106.0,125.1485,953.962,0.728159,444.4994,2684.9355,264.812,6792.45,4222.98,12440.59,2516.84,2105.7],[106.25,126.22884,953.776,0.734037,445.5559,2685.3212,264.153,6793.2,4223.3,12449.27,2519.38,2106.83],[106.5,127.31685,953.589,0.739953,446.6126,2685.7065,263.496,6793.94,4223.63,12457.95,2521.92,2107.96],[106.75,128.41259,953.402,0.745908,447.6694,2686.0915,262.843,6794.67,4223.95,12466.64,2524.47,2109.1],[107.0,129.51608,953.215,0.751902,448.7262,2686.4761,262.193,6795.39,4224.28,12475.32,2527.02,2110.24],[107.25,130.62738,953.028,0.757935,449.7831,2686.8603,261.545,6796.11,4224.61,12484.01,2529.57,2111.39],[107.5,131.74652,952.84,0.764007,450.8401,2687.2441,260.9,6796.82,4224.94,12492.69,2532.13,2112.55],[107.75,132.87355,952.652,0.770118,451.8972,2687.6276,260.259,6797.52,4225.27,12501.37,2534.69,2113.7],[108.0,134.00851,952.464,0.776269,452.9544,2688.0106,259.62,6798.21,4225.6,12510.06,2537.26,2114.87],[108.25,135.15144,952.275,0.78246,454.0117,2688.3933,258.984,6798.9,4225.94,12518.74,2539.83,2116.04],[108.5,136.30238,952.087,0.788691,455.0691,2688.7756,258.351,6799.57,4226.28,12527.42,2542.4,2117.21],[108.75,137.46138,951.897,0.794963,456.1265,2689.1576,257.721,6800.24,4226.61,12536.11,2544.98,2118.39],[109.0,138.62847,951.708,0.801274,457.1841,2689.5391,257.093,6800.9,4226.95,12544.79,2547.56,2119.57],[109.25,139.80371,951.519,0.807627,458.2417,2689.9202,256.469,6801.56,4227.3,12553.47,2550.14,2120.76],[109.5,140.98714,951.329,0.81402,459.2995,2690.301,255.847,6802.2,4227.64,12562.15,2552.73,2121.96],[109.75,142.17879,951.138,0.820454,460.3573,2690.6814,255.227,6802.84,4227.98,12570.84,2555.32,2123.16],[110.0,143.37871,950.948,0.82693,461.4152,2691.0613,254.611,6803.47,4228.33,12579.52,2557.92,2124.36],[110.25,144.58695,950.757,0.833446,462.4732,2691.4409,253.997,6804.1,4228.68,12588.2,2560.52,2125.57],[110.5,145.80355,950.566,0.840005,463.5313,2691.8201,253.387,6804.71,4229.03,12596.88,2563.13,2126.78],[110.75,147.02855,950.375,0.846605,464.5895,2692.1989,252.778,6805.32,4229.38,12605.56,2565.74,2128.0],[111.0,148.262,950.183,0.853247,465.6478,2692.5773,252.173,6805.92,4229.73,12614.24,2568.35,2129.23],[111.25,149.50394,949.992,0.859932,466.7061,2692.9553,251.57,6806.51,4230.08,12622.92,2570.97,2130.46],[111.5,150.75442,949.8,0.866658,467.7646,2693.333,250.97,6807.09,4230.44,12631.6,2573.59,2131.7],[111.75,152.01347,949.607,0.873428,468.8232,2693.7102,250.372,6807.67,4230.8,12640.28,2576.21,2132.94],[112.0,153.28115,949.415,0.88024,469.8818,2694.087,249.777,6808.24,4231.15,12648.96,2578.84,2134.18],[112.25,154.5575,949.222,0.887095,470.9406,2694.4634,249.185,6808.8,4231.51,12657.64,2581.47,2135.44],[112.5,155.84256,949.028,0.893994,471.9994,2694.8394,248.595,6809.35,4231.88,12666.32,2584.11,2136.69],[112.75,157.13638,948.835,0.900936,473.0584,2695.215,248.008,6809.9,4232.24,12675.0,2586.75,2137.95],[113.0,158.439,948.641,0.907921,474.1174,2695.5902,247.423,6810.43,4232.61,12683.68,2589.4,2139.22],[113.25,159.75047,948.447,0.91495,475.1766,2695.965,246.841,6810.97,4232.97,12692.36,2592.05,2140.5],[113.5,161.07084,948.253,0.922024,476.2358,2696.3394,246.261,6811.49,4233.34,12701.04,2594.7,2141.77],[113.75,162.40014,948.058,0.929141,477.2952,2696.7133,245.684,6812.0,4233.71,12709.71,2597.36,2143.06],[114.0,163.73844,947.864,0.936303,478.3546,2697.0869,245.11,6812.51,4234.08,12718.39,2600.02,2144.35],[114.25,165.08576,947.669,0.94351,479.4141,2697.46,244.538,6813.01,4234.46,12727.07,2602.69,2145.64],[114.5,166.44216,947.473,0.950761,480.4738,2697.8328,243.968,6813.5,4234.83,12735.74,2605.36,2146.94],[114.75,167.80769,947.278,0.958058,481.5335,2698.2051,243.401,6813.99,4235.21,12744.42,2608.03,2148.25],[115.0,169.18238,947.082,0.9654,482.5933,2698.577,242.836,6814.46,4235.59,12753.09,2610.71,2149.56]],"sup":{"T0":60,"dT":2,"p":[30,40,50,60,70,80,90,100,110],"h":{"30":[null,null,null,null,null,2626.342,2630.297,2634.242,2638.178,2642.105,2646.025,2649.939,2653.848,2657.751,2661.65,2665.544,2669.435,2673.323,2677.208,2681.089,2684.969,2688.846,2692.72,2696.594,2700.465,2704.335,2708.204,2712.071,2715.938,2719.803,2723.669,2727.533,2731.397,2735.261,2739.124,2742.987,2746.851,2750.714,2754.578,2758.441,2762.306,2766.17,2770.035,2773.901,2777.767,2781.634,2785.502,2789.371,2793.24,2797.11,2800.982,2804.854,2808.728,2812.603,2816.478,2820.356],"40":[null,null,null,null,null,null,null,null,2636.338,2640.331,2644.313,2648.284,2652.245,2656.199,2660.145,2664.085,2668.018,2671.946,2675.87,2679.789,2683.703,2687.614,2691.522,2695.426,2699.327,2703.226,2707.123,2711.017,2714.909,2718.799,2722.688,2726.576,2730.462,2734.347,2738.231,2742.114,2745.996,2749.878,2753.76,2757.641,2761.522,2765.402,2769.283,2773.164,2777.045,2780.926,2784.808,2788.69,2792.572,2796.455,2800.339,2804.223,2808.108,2811.994,2815.881,2819.769],"50":[null,null,null,null,null,null,null,null,null,null,null,2646.591,2650.611,2654.619,2658.615,2662.602,2666.581,2670.551,2674.515,2678.472,2682.423,2686.369,2690.31,2694.247,2698.179,2702.107,2706.032,2709.953,2713.871,2717.787,2721.7,2725.611,2729.519,2733.426,2737.331,2741.234,2745.136,2749.037,2752.936,2756.835,2760.733,2764.63,2768.527,2772.423,2776.319,2780.215,2784.11,2788.006,2791.901,2795.797,2799.693,2803.589,2807.486,2811.383,2815.281,2819.179],"60":[null,null,null,null,null,null,null,null,null,null,null,null,null,2653.006,2657.057,2661.095,2665.121,2669.136,2673.142,2677.139,2681.128,2685.11,2689.085,2693.055,2697.018,2700.977,2704.93,2708.88,2712.825,2716.766,2720.704,2724.638,2728.57,2732.498,2736.425,2740.349,2744.27,2748.19,2752.108,2756.025,2759.94,2763.854,2767.766,2771.678,2775.589,2779.5,2783.409,2787.318,2791.227,2795.136,2799.044,2802.953,2806.861,2810.77,2814.679,2818.588],"70":[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,2659.558,2663.635,2667.698,2671.749,2675.788,2679.816,2683.836,2687.847,2691.85,2695.846,2699.836,2703.819,2707.797,2711.769,2715.737,2719.699,2723.658,2727.613,2731.564,2735.512,2739.457,2743.399,2747.338,2751.275,2755.209,2759.142,2763.073,2767.002,2770.929,2774.856,2778.781,2782.705,2786.628,2790.55,2794.472,2798.393,2802.314,2806.234,2810.154,2814.074,2817.994],"80":[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,2666.235,2670.333,2674.416,2678.487,2682.546,2686.594,2690.632,2694.662,2698.683,2702.697,2706.704,2710.704,2714.698,2718.687,2722.67,2726.649,2730.623,2734.593,2738.559,2742.521,2746.48,2750.436,2754.389,2758.339,2762.287,2766.233,2770.177,2774.118,2778.058,2781.997,2785.934,2789.87,2793.805,2797.739,2801.672,2805.604,2809.536,2813.467,2817.398],"90":[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,2673.023,2677.138,2681.238,2685.325,2689.4,2693.464,2697.519,2701.564,2705.601,2709.63,2713.651,2717.666,2721.675,2725.678,2729.675,2733.667,2737.655,2741.638,2745.617,2749.592,2753.564,2757.532,2761.497,2765.46,2769.42,2773.377,2777.332,2781.285,2785.237,2789.187,2793.135,2797.081,2801.027,2804.972,2808.915,2812.858,2816.8],"100":[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,2675.766,2679.911,2684.039,2688.153,2692.253,2696.342,2700.419,2704.487,2708.545,2712.595,2716.637,2720.671,2724.699,2728.72,2732.735,2736.745,2740.749,2744.748,2748.743,2752.734,2756.72,2760.703,2764.682,2768.659,2772.632,2776.603,2780.571,2784.536,2788.5,2792.462,2796.421,2800.38,2804.336,2808.292,2812.246,2816.2],"110":[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,2682.734,2686.888,2691.027,2695.151,2699.262,2703.362,2707.451,2711.529,2715.599,2719.66,2723.712,2727.758,2731.796,2735.828,2739.854,2743.874,2747.888,2751.898,2755.903,2759.904,2763.901,2767.894,2771.883,2775.869,2779.852,2783.833,2787.81,2791.785,2795.759,2799.73,2803.699,2807.666,2811.632,2815.597]}},"hg5":2748.109};
/* ---------- el condensador del arrastre (capítulo 23 del libro) ----------
   El modelo de E-201 y E-202 del capítulo 23, traducido de herramientas/condensacion.py del libro (y de lo que ese
   archivo toma de herramientas/intercambiadores.py y calor.py) sin cambiar las ecuaciones: el camino del vapor del
   arrastre con el agua de IAPWS-95 y el limoneno (Antoine del capítulo 12, Clausius y Clapeyron, Růžička y Domalski,
   Benson), las dos zonas con su diferencia media logarítmica, la película de gravedad (Incropera 10.41 a 10.45) y
   Boyko y Kruzhilin dentro de los tubos, la película que sigue bajando (Bays y McAdams), Bell-Delaware y Kern en la
   coraza, Silver, Bell y Ghaly, E-202 por ε-NTU con Gnielinski en el tubo y en el ánulo, y Dalton en el venteo.
   El agua sale de tablas de IAPWS-95 hechas con el mismo paquete del libro (iapws 1.5.4). */
var CDM = (function () {
  'use strict';
  var TB = CD_TABLAS;
  var G = 9.80665, R_GAS = 8.314462618, MMHG = 0.1333224, TK = 273.15, M_W = 18.015, M_L = 136.24, M_AIRE = 28.97;
  var IN = 0.0254, FT = 0.3048, R_TEMA = 0.17611, LN = Math.log, PI = Math.PI;
  var DO = 0.75 * IN, DI = 0.620 * IN, PT = 15 / 16 * IN, LTB = 0.0008, EPS_INOX = 0.002e-3;
  var RF_TORRE = 0.001 * R_TEMA, RF_VAPOR = 0.0005 * R_TEMA, RF_CONDENSADO = 0.0005 * R_TEMA, RF_CIUDAD = 0.001 * R_TEMA;
  var H_CHARCO = 200, V_CORAZA_MAX = 1.0, P_CALDERA = 500, DP_GRAVEDAD = 6894.76, RE_TURB = 4000, L_HORQ = 6.0;
  var LARGOS = [6, 8, 12, 16, 20, 24].map(function (x) { return x * FT; });
  var CEDULA40 = { '1': [33.40e-3, 26.64e-3], '1½': [48.26e-3, 40.89e-3], '2': [60.33e-3, 52.50e-3], '2½': [73.03e-3, 62.71e-3], '3': [88.90e-3, 77.93e-3] };
  var PARES = [['1', '2'], ['1½', '2½'], ['2', '3']];

  /* ---- el agua ---- */
  var LIQ = TB.liq.slice(1);                     // 0,5 a 120 °C cada 0,5 K, a 300 kPa (líquido)
  function lerp(a, b, t) { return a + (b - a) * t; }
  function agua(T) {
    var x = Math.min(Math.max(T, 0.5), 119.99) / 0.5 - 1, i = Math.min(LIQ.length - 2, Math.floor(x)), t = x - i, a = LIQ[i], b = LIQ[i + 1];
    var rho = lerp(a[1], b[1], t), cp = lerp(a[2], b[2], t), mu = lerp(a[3], b[3], t) * 1e-6, k = lerp(a[4], b[4], t) * 1e-4;
    return { T: T, rho: rho, cp: cp, mu: mu, k: k, Pr: cp * mu / k };
  }
  var SAT = TB.sat;                              // 5 a 115 °C cada 0,25 K
  function filaSat(T) { var x = (Math.min(Math.max(T, 5), 114.99) - 5) / 0.25, i = Math.min(SAT.length - 2, Math.floor(x)); return [SAT[i], SAT[i + 1], x - i]; }
  function sat(T) {
    var f = filaSat(T), a = f[0], b = f[1], t = f[2];
    var p = Math.exp(lerp(LN(a[1]), LN(b[1]), t));
    var o = { T: T, p: p, rho_l: lerp(a[2], b[2], t), rho_v: Math.exp(lerp(LN(a[3]), LN(b[3]), t)), h_l: lerp(a[4], b[4], t) * 1e3, h_v: lerp(a[5], b[5], t) * 1e3,
      mu_l: lerp(a[6], b[6], t) * 1e-6, k_l: lerp(a[7], b[7], t) * 1e-4, cp_l: lerp(a[8], b[8], t), mu_v: lerp(a[9], b[9], t) * 1e-9, k_v: lerp(a[10], b[10], t) * 1e-5, cp_v: lerp(a[11], b[11], t) };
    o.hfg = o.h_v - o.h_l; o.Pr_l = o.cp_l * o.mu_l / o.k_l; return o;
  }
  function psat(T) { return sat(T).p; }
  function biseccion(f, a, b, n) { var fa = f(a); for (var i = 0; i < (n || 200); i++) { var m = 0.5 * (a + b), fm = f(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; } return 0.5 * (a + b); }
  function tsat(p) {                            // la inversa exacta de psat: búsqueda en la tabla y ln p lineal
    var lo = 0, hi = SAT.length - 1, lp = LN(p);
    if (p <= SAT[0][1]) return 5; if (p >= SAT[hi][1]) return 115;
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (SAT[m][1] > p) hi = m; else lo = m; }
    return SAT[lo][0] + 0.25 * (lp - LN(SAT[lo][1])) / (LN(SAT[hi][1]) - LN(SAT[lo][1]));
  }
  function liqSat(T) { var s = sat(T); return { rho: s.rho_l, mu: s.mu_l, k: s.k_l, cp: s.cp_l, Pr: s.Pr_l }; }
  function hvSup(T, p) {                         // vapor de agua a T y p (kPa): saturado si está en la saturación o bajo ella
    var Ts = tsat(p);
    if (T <= Ts + 1e-3) return sat(T).h_v;
    var S = TB.sup, ps = S.p, j = 0;
    while (j < ps.length - 2 && ps[j + 1] < p) j++;
    function hj(k) {
      var pk = ps[k], row = S.h[String(pk)], Tsk = tsat(pk), x = (T - S.T0) / S.dT, i = Math.floor(x), t = x - i;
      if (i >= 0 && i + 1 < row.length && row[i] != null && row[i + 1] != null) return lerp(row[i], row[i + 1], t) * 1e3;
      var s = sat(Tsk); return s.h_v + (T - Tsk) * s.cp_v;
    }
    var t = (p - ps[j]) / (ps[j + 1] - ps[j]);
    return lerp(hj(j), hj(j + 1), Math.min(Math.max(t, 0), 1));
  }

  /* ---- el limoneno ---- */
  function pvLim(T) { return Math.pow(10, 7.49358 - 1936.23 / (T + 244.4)) * MMHG; }
  function dhvLim(T) { return R_GAS * Math.LN10 * 1936.23 * Math.pow(T + TK, 2) / Math.pow(T + 244.4, 2) / (M_L / 1000); }
  var RD = [[2, 3.8452, -0.33997, 0.19489], [2, 2.0268, -0.20137, 0.11624], [1, 2.7972, -0.054967, 0.10679], [1, -0.87558, 0.82109, 0.18415],
    [2, 1.9570, -0.31938, 0.11911], [1, 4.0749, -1.0735, 0.21413], [1, 4.1763, -0.47392, 0.099928], [1, -1.2086, -1.5041, 0.42863]];
  var RD_A = 0, RD_B = 0, RD_D = 0;
  RD.forEach(function (g) { RD_A += g[0] * g[1]; RD_B += g[0] * g[2]; RD_D += g[0] * g[3]; });
  function hLimLiq(T1, T2) { var t1 = (T1 + TK) / 100, t2 = (T2 + TK) / 100; return R_GAS * 100 * (RD_A * (t2 - t1) + RD_B * (t2 * t2 - t1 * t1) / 2 + RD_D * (t2 * t2 * t2 - t1 * t1 * t1) / 3) / (M_L / 1000); }
  var BEN_T = [298.15, 400.0, 500.0];
  var BEN = [[2, [25.91, 32.82, 39.35]], [2, [21.43, 28.71, 34.83]], [1, [23.02, 29.09, 34.53]], [1, [17.41, 24.74, 30.72]],
    [2, [17.16, 19.3, 20.89]], [1, [17.41, 21.05, 24.32]], [1, [21.35, 26.62, 31.44]], [1, [-17.92, -12.72, -8.29]]];
  var BEN_Y = [0, 1, 2].map(function (i) { return BEN.reduce(function (s, g) { return s + g[0] * g[1][i]; }, 0); });
  function cpLimGas(T) {
    var x = T + TK, tot = 0;
    for (var i = 0; i < 3; i++) { var li = 1; for (var j = 0; j < 3; j++) if (j !== i) li *= (x - BEN_T[j]) / (BEN_T[i] - BEN_T[j]); tot += BEN_Y[i] * li; }
    return tot / (M_L / 1000);
  }
  function hLimGas(T1, T2) {
    var n = 20, h = (T2 - T1) / n, s = cpLimGas(T1) + cpLimGas(T2);
    for (var i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * cpLimGas(T1 + i * h);
    return s * h / 3;
  }

  /* ---- el camino del vapor ---- */
  function meseta(P) { var T = biseccion(function (T) { return psat(T) + pvLim(T) - P; }, 60, 101, 70); return { T: T, ratio: pvLim(T) * M_L / (psat(T) * M_W) }; }
  var memoBase = {}, memoCam = {};
  function base(P, mw, mL) {                     // lo que no depende de la salida: el rocío, la meseta, el sobrecalentamiento
    var key = [P, mw, mL].join('|');
    if (memoBase[key]) return memoBase[key];
    var nw = mw / M_W, nL = mL / M_L, yL = nL / (nw + nL), T_rocio = tsat((1 - yL) * P);
    var ms = meseta(P), T3 = ms.T, pL3 = pvLim(T3), pw3 = psat(T3), y3 = pL3 / P, V3 = nL / y3, nw3 = V3 - nL, dhv3 = dhvLim(T3);
    var b = { P: P, mw: mw, mL: mL, nw: nw, nL: nL, yL: yL, T_rocio: T_rocio, T_rocio_sin: tsat(P), T3: T3, pL3: pL3, pw3: pw3, y3: y3, ratio_eq: ms.ratio,
      agua_sola_kg_h: (nw - nw3) * M_W, agua_meseta_kg_h: nw3 * M_W, frac_sola: (nw - nw3) * M_W / mw, dhv3: dhv3 };
    b.H = function (T) {
      var Hw, HL;
      if (T >= T_rocio) { Hw = mw * hvSup(T, (1 - yL) * P); HL = mL * (dhv3 + hLimGas(T3, T)); }
      else if (T > T3) { var pw = psat(T), nwv = nL * pw / (P - pw), s = sat(T); Hw = nwv * M_W * s.h_v + (mw - nwv * M_W) * s.h_l; HL = mL * (dhv3 + hLimGas(T3, T)); }
      else { Hw = mw * sat(T).h_l; HL = mL * hLimLiq(T3, T); }
      return Hw + HL;
    };
    b.Hr = b.H(T_rocio); b.H3s = b.H(T3 + 1e-6); b.H3i = mw * sat(T3).h_l;
    var kW = 1 / 3.6e6, hg5 = TB.hg5 * 1e3, pwp = (1 - yL) * P;
    b.T_estr = biseccion(function (T) { return hvSup(T, pwp) - hg5; }, T_rocio + 0.01, 170, 60);
    b.desob = (mw * (hg5 - hvSup(T_rocio, pwp)) + mL * hLimGas(T_rocio, b.T_estr)) * kW;
    b.agua_sola = (b.Hr - b.H3s) * kW; b.meseta = (b.H3s - b.H3i) * kW; b.desob_frac = b.desob / b.agua_sola;
    memoBase[key] = b; return b;
  }
  function camino(T_sal, P, mw, mL) {
    var key = [T_sal.toFixed(6), P, mw, mL].join('|');
    if (memoCam[key]) return memoCam[key];
    var b = base(P, mw, mL), r = Object.create(b), kW = 1 / 3.6e6;
    r.T_sal = T_sal;
    r.zonas = { agua_sola: b.agua_sola, meseta: b.meseta, subenfriamiento: (b.H3i - b.H(T_sal)) * kW };
    r.Q = r.zonas.agua_sola + r.zonas.meseta + r.zonas.subenfriamiento;
    r.Q_lat_aceite = mL * b.dhv3 * kW;
    var n = 0; for (var k in memoCam) n++; if (n > 4000) memoCam = {};
    memoCam[key] = r; return r;
  }
  function Qhasta(T, c) {                        // kW retirados del rocío a T (del rocío a la meseta)
    if (T >= c.T_rocio) return 0;
    if (T <= c.T3) return camino(T, c.P, c.mw, c.mL).Q;
    return (c.Hr - c.H(T)) / 3.6e6;
  }
  function fraccion(T, c) { if (T >= c.T_rocio) return 0; var pw = psat(T); return 1 - c.nL * pw / (c.P - pw) * M_W / c.mw; }
  function vaporRestante(T, c) {
    var mw, cpw;
    if (T >= c.T_rocio) { mw = c.mw / 3600; cpw = sat(c.T_rocio).cp_v; }
    else { var pw = psat(T); mw = c.nL * pw / (c.P - pw) * M_W / 3600; cpw = sat(T).cp_v; }
    var mL = c.mL / 3600;
    return { m: mw + mL, m_agua: mw, cp: (mw * cpw + mL * cpLimGas(T)) / (mw + mL) };
  }
  function curva(c, T_flor) {
    var f = [], n = 16, i;
    for (i = 0; i < n; i++) { var T = c.T_rocio - (c.T_rocio - c.T3) * Math.sqrt(i / n); f.push({ T: T, Q: Qhasta(T, c), frac: fraccion(T, c), tramo: 'agua' }); }
    f.push({ T: c.T3, Q: c.zonas.agua_sola, frac: c.frac_sola, tramo: 'meseta' });
    f.push({ T: c.T3, Q: c.zonas.agua_sola + c.zonas.meseta, frac: 1, tramo: 'meseta' });
    for (i = 1; i <= 12; i++) { var T2 = c.T3 - (c.T3 - T_flor) * i / 12; f.push({ T: T2, Q: camino(T2, c.P, c.mw, c.mL).Q, frac: 1, tramo: 'sub' }); }
    return f;
  }
  function lmtd(a, b) { if (Math.abs(a - b) < 1e-9) return a; return (a - b) / LN(a / b); }

  /* ---- las películas ---- */
  function hVertical(Ts, Tw, L) {
    var l = liqSat(0.5 * (Ts + Tw)), s = sat(Ts), dT = Ts - Tw, hp = s.hfg * (1 + 0.68 * l.cp * dT / s.hfg);
    var nu = l.mu / l.rho, lc = Math.pow(nu * nu / G, 1 / 3), P = l.k * L * dT / (l.mu * hp * lc), h, Nu, reg;
    if (P <= 15.8) { h = 0.943 * Math.pow(l.rho * G * (l.rho - s.rho_v) * Math.pow(l.k, 3) * hp / (l.mu * dT * L), 0.25); reg = 'laminar sin ondas'; Nu = h * lc / l.k; }
    else if (P <= 2530) { Nu = Math.pow(0.68 * P + 0.89, 0.82) / P; h = Nu * l.k / lc; reg = 'laminar ondulado'; }
    else { Nu = Math.pow((0.024 * P - 53) * Math.sqrt(l.Pr) + 89, 4 / 3) / P; h = Nu * l.k / lc; reg = 'turbulento'; }
    return { h: h, P: P, Nu: Nu, Re: 4 * P * Nu, regimen: reg, hp: hp };
  }
  function hBoyko(W, di, Nt, liq, rho_v) {
    var A = PI * di * di / 4, u = W / Nt / (liq.rho * A), Re = liq.rho * u * di / liq.mu;
    var hi1 = 0.021 * liq.k / di * Math.pow(Re, 0.8) * Math.pow(liq.Pr, 0.43), J1 = 1 + (liq.rho - rho_v) / rho_v;
    return { h: hi1 * (Math.sqrt(J1) + 1) / 2, hi1: hi1, Re: Re, u: u };
  }
  function hDescendente(W, Nt, di, Tb, Tw, L) {
    var w = agua(Tb), muw = agua(Tw).mu, Gam = W / (Nt * PI * di), Re = 4 * Gam / w.mu, h;
    if (Re > 2100) h = 0.01 * Math.pow(Math.pow(w.k, 3) * w.rho * w.rho * G / (w.mu * w.mu), 1 / 3) * Math.pow(w.Pr, 1 / 3) * Math.pow(Re, 1 / 3);
    else h = 0.50 * Math.pow(w.k * w.k * Math.pow(w.rho, 4 / 3) * w.cp * Math.pow(G, 2 / 3) / (L * Math.pow(w.mu, 1 / 3)), 1 / 3) * Math.pow(w.mu / muw, 0.25) * Math.pow(Re, 1 / 9);
    return { h: h, Re: Re, Gamma: Gam };
  }

  /* ---- la geometría y la coraza ---- */
  function filaCentral(Nt) { var Db = DO * Math.pow(Nt / 0.319, 1 / 2.142), Nc = Db / (1.25 * DO); return { Db: Db, Nc: Nc, Nr: 2 / 3 * Nc }; }
  function holguraFija(Db) { return (10 + 10 * (Db - 0.2)) / 1000; }
  function lsbTema(Ds) { return Ds <= 0.432 ? 0.0032 : 0.0048; }
  function numDeflectores(L, Lbc) { var Nb = Math.max(1, Math.floor(L / Lbc - 1)); return [Nb, L / (Nb + 1)]; }
  function geometria(Nt, L, fB) {
    var fc = filaCentral(Nt), Db = fc.Db, Ds = Db + holguraFija(Db), nd = numDeflectores(L, fB * Ds);
    return { Ds: Ds, Nt: Nt, Dotl: Db, d: DO, Ltp: PT, arreglo: 30, Bc: 25, Lbc: nd[1], Nb: nd[0], Nss: 0, Ltb: LTB, Lsb: lsbTema(Ds), fB: fB, Db: Db, L: L, fc: fc };
  }
  var TAB30 = [[1e4, 0.321, -0.388, 0.372, -0.123], [1e3, 0.321, -0.388, 0.486, -0.152], [1e2, 0.593, -0.477, 4.570, -0.476], [10, 1.360, -0.657, 45.100, -0.973], [0, 1.400, -0.667, 48.000, -1.000]];
  function taborek(Re, PTd) {
    var r = TAB30.filter(function (x) { return Re >= x[0]; })[0], a = 1.450 / (1 + 0.14 * Math.pow(Re, 0.519)), b = 7.00 / (1 + 0.14 * Math.pow(Re, 0.500));
    return [r[1] * Math.pow(1.33 / PTd, a) * Math.pow(Re, r[2]), r[3] * Math.pow(1.33 / PTd, b) * Math.pow(Re, r[4])];
  }
  function bell(m, pr, muw, g) {
    var Ds = g.Ds, Dotl = g.Dotl, d = g.d, Ltp = g.Ltp, Bc = g.Bc, Lbc = g.Lbc, Nt = g.Nt, Nb = g.Nb;
    var Lbb = Ds - Dotl, Dctl = Dotl - d, Lpp = 0.866 * Ltp, ef = 1.0, c = 1 - 2 * Bc / 100;
    var thds = 2 * Math.acos(c), thctl = 2 * Math.acos(Ds / Dctl * c);
    var Sm = Lbc * (Lbb + Dctl / (ef * Ltp) * (Ltp - d));
    var Swg = PI / 4 * Ds * Ds * (thds - Math.sin(thds)) / (2 * PI), Fw = (thctl - Math.sin(thctl)) / (2 * PI), Fc = 1 - 2 * Fw;
    var Ntw = Nt * Fw, Swt = Ntw * PI * d * d / 4, Sw = Swg - Swt, Dw = 4 * Sw / (PI * d * Ntw + PI * Ds * thds / (2 * PI));
    var Ntcc = Ds / Lpp * c, Ntcw = 0.8 / Lpp * (Ds * Bc / 100 - (Ds - Dctl) / 2);
    var Sb = Lbc * (Ds - Dotl), Fsbp = Sb / Sm, Lsb = g.Lsb, Ssb = PI * Ds * (Lsb / 2) * (2 * PI - thds) / (2 * PI);
    var Stb = PI / 4 * (Math.pow(d + g.Ltb, 2) - d * d) * Nt * (1 - Fw);
    var Gs = m / Sm, Re = d * Gs / pr.mu, phi = Math.pow(pr.mu / muw, 0.14), jf = taborek(Re, Ltp / d), ji = jf[0], fi = jf[1];
    var hid = ji * pr.cp * Gs * phi * Math.pow(pr.Pr, -2 / 3), lam = Re <= 100;
    var Jc = 0.55 + 0.72 * Fc, rs = Ssb / (Ssb + Stb), rlm = (Ssb + Stb) / Sm;
    var Jl = 0.44 * (1 - rs) + (1 - 0.44 * (1 - rs)) * Math.exp(-2.2 * rlm), x = -0.15 * (1 + rs) + 0.8, Rl = Math.exp(-1.33 * (1 + rs) * Math.pow(rlm, x));
    var Cbh = lam ? 1.25 : 1.35, Cbp = lam ? 4.5 : 3.7, Jb = Math.exp(-Cbh * Fsbp), Rb = Math.exp(-Cbp * Fsbp);
    var Nc = (Ntcc + Ntcw) * (Nb + 1), Jr = 1;
    if (Re <= 100) Jr = Re < 20 ? Math.max(0.4, 1.51 / Math.pow(Nc, 0.18)) : Math.max(0.4, 1.51 / Math.pow(Nc, 0.18) + (20 - Re) / 80 * (1.51 / Math.pow(Nc, 0.18) - 1));
    var Js = 1, nR = lam ? 1 : 0.2, Rs = 2;                     // los extremos con el mismo espaciado: Li = Lo = 1
    if (lam) Js = 1;
    var hs = hid * Jc * Jl * Jb * Js * Jr;
    var dpbi = 2 * fi * Ntcc * Gs * Gs / pr.rho / phi, Gw = m / Math.sqrt(Sm * Sw);
    var dpw1 = lam ? 26 * Gw * pr.mu / pr.rho * (Ntcw / (Ltp - d) + Lbc / (Dw * Dw)) + 2 * Gw * Gw / pr.rho : (2 + 0.6 * Ntcw) * Gw * Gw / (2 * pr.rho);
    var dpc = (Nb - 1) * dpbi * Rb * Rl, dpw = Nb * dpw1 * Rl, dpe = dpbi * (1 + Ntcw / Ntcc) * Rb * Rs;
    return { Sm: Sm, Gs: Gs, v: Gs / pr.rho, Re: Re, ji: ji, fi: fi, hid: hid, Jc: Jc, Jl: Jl, Jb: Jb, Jr: Jr, Js: Js, J: Jc * Jl * Jb * Js * Jr, h: hs,
      dp: dpc + dpw + dpe, dpc: dpc, dpw: dpw, dpe: dpe, Ntcc: Ntcc, Ntcw: Ntcw, Fc: Fc, Nb: Nb };
  }
  function kern(m, Ds, B, PTo, d, pr, muw, ncr) {
    var C = PTo - d, As = Ds * C * B / PTo, Gs = m / As, De = 4 * (0.43 * PTo * PTo - PI * d * d / 8) / (PI * d / 2), Re = De * Gs / pr.mu, phi = Math.pow(pr.mu / muw, 0.14);
    var Nu = 0.36 * Math.pow(Re, 0.55) * Math.pow(pr.Pr, 1 / 3) * phi, f = Math.exp(0.576 - 0.19 * LN(Re));
    return { As: As, Gs: Gs, v: Gs / pr.rho, De: De, Re: Re, Nu: Nu, h: Nu * pr.k / De, f: f, dp: f * Gs * Gs * ncr * Ds / (2 * pr.rho * De * phi) };
  }
  function corazaAgua(m, g, Tm, Tw) { var w = agua(Tm), muw = agua(Tw).mu; return { bell: bell(m, w, muw, g), kern: kern(m, g.Ds, g.Lbc, g.Ltp, g.d, w, muw, g.Nb + 1), w: w }; }
  function geometriaCoraza(Nt, L, m, Tm) {
    var g;
    for (var fB = 0.3; fB <= 1.0001; fB += 0.1) { g = geometria(Nt, L, Math.round(fB * 10) / 10); if (corazaAgua(m, g, Tm, Tm + 5).bell.v <= V_CORAZA_MAX) break; }
    return g;
  }
  function k316(T) { return 13.4 + (15.2 - 13.4) * ((T + TK) - 300) / 100; }
  function colebrook(Re, rr) { if (Re < 2100) return 64 / Re; var f = 0.02; for (var i = 0; i < 60; i++) f = Math.pow(-2 * Math.log10(rr / 3.7 + 2.51 / (Re * Math.sqrt(f))), -2); return f; }
  function petukhov(Re) { return Math.pow(0.790 * LN(Re) - 1.64, -2); }
  function gnielinski(Re, Pr) { var f = petukhov(Re); return (f / 8) * (Re - 1000) * Pr / (1 + 12.7 * Math.sqrt(f / 8) * (Math.pow(Pr, 2 / 3) - 1)); }
  function hausen(Gz) { return 3.66 + 0.0668 * Gz / (1 + 0.04 * Math.pow(Gz, 2 / 3)); }
  function nuTubo(Re, Pr, DL) { var lam = hausen(Re * Pr * DL); if (Re < 2100) return [lam, 'laminar']; var tur = gnielinski(Re, Pr); return Re < 4000 ? [Math.min(lam, tur), 'transición'] : [tur, 'turbulento']; }
  function ladoTubos(m, nt, di, L, pr) {
    var A = nt * PI * di * di / 4, v = m / (pr.rho * A), Re = pr.rho * v * di / pr.mu, n = nuTubo(Re, pr.Pr, di / L), f = colebrook(Re, EPS_INOX / di);
    return { v: v, Re: Re, Nu: n[0], h: n[0] * pr.k / di, regimen: n[1], f: f, cabeza: pr.rho * v * v / 2 };
  }
  function vaporEntrada(c) {
    var n = (c.nw + c.nL) / 3600 * 1000, V = n * R_GAS * (c.T_rocio + TK) / (c.P * 1000), m = (c.mw + c.mL) / 3600;
    return { V: V, m: m, rho: m / V, rho_agua: sat(c.T_rocio_sin).rho_v };
  }

  /* ---- E-201 por zonas, con un largo útil dado (el del diseño o el instalado) ---- */
  function zonas(p, c, m_cw, cp_cw, T_ret, Nt, gfijo, hsub) {
    var Q_cond = c.zonas.agua_sola + c.zonas.meseta, Q_sub = c.zonas.subenfriamiento;
    var Tw1 = p.Tcw + Q_sub * 1e3 / (m_cw * cp_cw);
    var dTc1 = c.T_rocio - T_ret, dTc2 = c.T3 - Tw1, dTs1 = c.T3 - Tw1, dTs2 = c.T_sal - p.Tcw;
    if (!(dTc1 > 0 && dTc2 > 0 && dTs1 > 0 && dTs2 > 0)) return { ok: false, Tw1: Tw1, dTc1: dTc1, dTc2: dTc2, dTs2: dTs2 };
    var dT_cond = lmtd(dTc1, dTc2), dT_sub = lmtd(dTs1, dTs2);
    var W = (c.mw + c.mL) / 3600, Tm_cw = 0.5 * (p.Tcw + T_ret), Ts_cond = 0.5 * (c.T_rocio + c.T3), rho_v = sat(c.T_rocio_sin).rho_v;
    var Aprev = 0, L = gfijo ? gfijo.L : 3.0, Lc = 0.4 * L, Ls = 0.6 * L, Usp = 300, hc = 6000, Twc = 0.5 * (Ts_cond + Tm_cw), g, ho, rw, Uc, Us, hs, grav, bk, pd, Ac, As, sh;
    for (var it = 0; it < 40; it++) {
      g = gfijo || geometriaCoraza(Nt, L, m_cw, Tm_cw);
      var kw = k316(0.5 * (Ts_cond + Tm_cw)); rw = DO * LN(DO / DI) / (2 * kw);
      sh = corazaAgua(m_cw, g, Tm_cw, 0.5 * (Twc + Tm_cw)); ho = sh.bell.h;
      var Lcg = Math.max(0.2, Lc);
      Uc = 1 / (1 / ho + RF_TORRE + rw + RF_VAPOR * DO / DI + DO / (DI * hc));
      var qi = Uc * dT_cond * DO / DI;
      grav = hVertical(Ts_cond, Ts_cond - qi / hc, Lcg);
      bk = hBoyko(W, DI, Nt, liqSat(0.5 * (Ts_cond + Ts_cond - qi / hc)), rho_v);
      hc = 0.5 * (hc + Math.max(grav.h, bk.h)); Twc = Ts_cond - qi / hc;
      Uc = 1 / (1 / ho + RF_TORRE + rw + RF_VAPOR * DO / DI + DO / (DI * hc));
      if (hsub == null) {
        var Tbs = 0.5 * (c.T3 + c.T_sal), Tcs = 0.5 * (p.Tcw + Tw1), Tws = Tcs + (Tbs - Tcs) * (1 / ho + RF_TORRE) * Usp;
        pd = hDescendente(W, Nt, DI, Tbs, Tws, Math.max(Ls, 0.12)); hs = pd.h;
      } else hs = hsub;
      Us = 1 / (1 / ho + RF_TORRE + rw + RF_VAPOR * DO / DI + DO / (DI * hs)); Usp = Us;
      Ac = Q_cond * 1e3 / (Uc * dT_cond); As = Q_sub * 1e3 / (Us * dT_sub);
      var apm = Nt * PI * DO; Lc = Ac / apm; Ls = As / apm;
      if (!gfijo) L = Lc + Ls;
      var Anew = Ac + As; if (it > 3 && Math.abs(Anew - Aprev) < 1e-10 * Anew) break; Aprev = Anew;
    }
    return { ok: true, Q_cond: Q_cond, Q_sub: Q_sub, Tw1: Tw1, dT_cond: dT_cond, dT_sub: dT_sub, dTc1: dTc1, dTc2: dTc2, dTs1: dTs1, dTs2: dTs2,
      g: g, ho: ho, coraza: sh, rw: rw, hc: hc, grav: grav, boyko: bk, hs: hs, pd: pd, Twc: Twc, Uc: Uc, Us: Us, Ac: Ac, As: As, A: Ac + As, Lc: Lc, Ls: Ls, L: Lc + Ls,
      res: { coraza: 1 / ho, ens_agua: RF_TORRE, pared: rw, ens_vapor: RF_VAPOR * DO / DI, pelicula: DO / (DI * hc), pelicula_sub: DO / (DI * hs) } };
  }
  function caudalAgua(QkW, Te, Ts) { var w = agua(0.5 * (Te + Ts)), m = QkW * 1e3 / (w.cp * (Ts - Te)); return { kg_s: m, m3_h: m / agua(Te).rho * 3600, cp: w.cp }; }
  function sbg(c, Nt, hc, ho, rw, m_cw, cp_cw, T_ret) {
    var Tr = c.T_rocio, T3 = c.T3, A1 = PI * DI * DI / 4, mt = (c.mw + c.mL) / 3600, n = 40, Ts = [], Qs = [], Asb = 0, Ac = 0, Zmax = 0, hmin = 1e9, i;
    for (i = 0; i <= n; i++) { Ts.push(Tr - (Tr - T3) * Math.pow(i / n, 2)); Qs.push(Qhasta(Ts[i], c)); }
    for (i = 0; i < n; i++) {
      var Tm = 0.5 * (Ts[i] + Ts[i + 1]), dQ = (Qs[i + 1] - Qs[i]) * 1e3; if (dQ <= 0) continue;
      var vr = vaporRestante(Tm, c), x = vr.m / mt, dTdH = (Ts[i] - Ts[i + 1]) / (dQ / mt), Z = x * vr.cp * dTdH, s = sat(Tm);
      var u = vr.m / Nt / (s.rho_v * A1), Re = s.rho_v * u * DI / s.mu_v, Pr = s.cp_v * s.mu_v / s.k_v, Nu = Re > 3000 ? gnielinski(Re, Pr) : 3.66, hg = Nu * s.k_v / DI;
      var hcg = 1 / (1 / hc + Z / hg), tc = T_ret - (Qs[i] + 0.5 * (Qs[i + 1] - Qs[i])) * 1e3 / (m_cw * cp_cw);
      var U = 1 / (1 / ho + RF_TORRE + rw + RF_VAPOR * DO / DI + DO / (DI * hcg)), Uc = 1 / (1 / ho + RF_TORRE + rw + RF_VAPOR * DO / DI + DO / (DI * hc));
      Asb += dQ / (U * (Tm - tc)); Ac += dQ / (Uc * (Tm - tc)); Zmax = Math.max(Zmax, Z); hmin = Math.min(hmin, hcg);
    }
    return { A_sbg: Asb, A_sin: Ac, aumento: Asb / Ac - 1, Zmax: Zmax, hcg_min: hmin };
  }

  /* ---- E-202 en contracorriente, para un par de tubos y un número de horquillas ---- */
  function e202Equipo(par, nh, m_c, Te, m_w, Tsw) {   // lo que hace el equipo instalado: ε-NTU con U de la geometría
    var di = CEDULA40[par[0]][1], dO = CEDULA40[par[0]][0], D2 = CEDULA40[par[1]][1], L = 2 * nh * L_HORQ, Ts = Te - 3, Tws = Tsw + 3, r, U, t, ho, Re_an, v_an, reg, w, pc, eps, NTU, Cmin, Cr, Cc, Cw;
    for (var it = 0; it < 30; it++) {
      pc = agua(0.5 * (Te + Ts)); w = agua(0.5 * (Tsw + Tws));
      t = ladoTubos(m_c, 1, di, L, pc);
      var Dh = D2 - dO, Aan = PI / 4 * (D2 * D2 - dO * dO); v_an = m_w / (w.rho * Aan); Re_an = w.rho * v_an * Dh / w.mu;
      var nu = nuTubo(Re_an, w.Pr, Dh / L); ho = nu[0] * w.k / Dh; reg = nu[1];
      var kw = k316(0.5 * (0.5 * (Te + Ts) + 0.5 * (Tsw + Tws)));
      r = { anulo: 1 / ho, ens_agua: RF_CIUDAD, pared: dO * LN(dO / di) / (2 * kw), ens_condensado: RF_CONDENSADO * dO / di, tubo: dO / (di * t.h) };
      U = 1 / (r.anulo + r.ens_agua + r.pared + r.ens_condensado + r.tubo);
      Cc = m_c * pc.cp; Cw = m_w * w.cp; Cmin = Math.min(Cc, Cw); Cr = Cmin / Math.max(Cc, Cw);
      NTU = U * PI * dO * L / Cmin;
      var e = Math.exp(-NTU * (1 - Cr)); eps = Math.abs(Cr - 1) < 1e-9 ? NTU / (1 + NTU) : (1 - e) / (1 - Cr * e);
      var Q = eps * Cmin * (Te - Tsw); Ts = Te - Q / Cc; Tws = Tsw + Q / Cw;
    }
    var Dh2 = D2 - dO, fan = colebrook(Re_an, EPS_INOX / Dh2);
    return { par: par, nh: nh, L: L, A: PI * dO * L, U: U, res: r, h_tubo: t.h, Re_tubo: t.Re, v_tubo: t.v, h_anulo: ho, Re_anulo: Re_an, v_anulo: v_an, reg_anulo: reg,
      Cc: Cc, Cw: Cw, Cr: Cr, NTU: NTU, eps: eps, Q: eps * Cmin * (Te - Tsw), T_sale: Ts, T_agua_sale: Tws,
      dp_tubo: t.f * L / di * pc.rho * t.v * t.v / 2, dp_anulo: fan * L / Dh2 * w.rho * v_an * v_an / 2 };
  }
  function e202Diseno(par, c, Te, Tflor, Tsw, aprox) {  // el diseño del libro: el agua sale aprox K bajo el condensado que entra
    var Q = (camino(Tflor, c.P, c.mw, c.mL).Q - camino(Te, c.P, c.mw, c.mL).Q) * 1e3, Cc = Q / (Te - Tflor), Tsws = Te - aprox;
    var w = agua(0.5 * (Tsw + Tsws)), m_w = Q / (w.cp * (Tsws - Tsw)), Cw = m_w * w.cp, Cmin = Math.min(Cc, Cw), Cmax = Math.max(Cc, Cw), eps = Q / (Cmin * (Te - Tsw)), Cr = Cmin / Cmax;
    var NTU = Math.abs(Cr - 1) < 1e-9 ? eps / (1 - eps) : LN((eps - 1) / (eps * Cr - 1)) / (Cr - 1);
    var m_c = (c.mw + c.mL) / 3600, pc = agua(0.5 * (Te + Tflor)), di = CEDULA40[par[0]][1], dO = CEDULA40[par[0]][0], D2 = CEDULA40[par[1]][1], L = 2 * L_HORQ, t, Uo, Re_an, v_an, r;
    for (var it = 0; it < 4; it++) {
      t = ladoTubos(m_c, 1, di, L, pc);
      var Dh = D2 - dO, Aan = PI / 4 * (D2 * D2 - dO * dO); v_an = m_w / (w.rho * Aan); Re_an = w.rho * v_an * Dh / w.mu;
      var ho = nuTubo(Re_an, w.Pr, Dh / L)[0] * w.k / Dh, kw = k316(0.5 * (0.5 * (Te + Tflor) + 0.5 * (Tsw + Tsws)));
      r = { anulo: 1 / ho, ens_agua: RF_CIUDAD, pared: dO * LN(dO / di) / (2 * kw), ens_condensado: RF_CONDENSADO * dO / di, tubo: dO / (di * t.h) };
      Uo = 1 / (r.anulo + r.ens_agua + r.pared + r.ens_condensado + r.tubo);
      L = NTU * Cmin / Uo / (PI * dO);
    }
    var ramas = Math.ceil(L / L_HORQ), nh = Math.ceil(ramas / 2), Li = 2 * nh * L_HORQ;
    var dp_t = t.f * Li / di * pc.rho * t.v * t.v / 2;
    return { par: par, Q: Q, m_w: m_w, m3_h: m_w / agua(Tsw).rho * 3600, Tsws: Tsws, eps: eps, NTU: NTU, Cr: Cr, U: Uo, A: NTU * Cmin / Uo, L: L, nh: nh, A_inst: Li * PI * dO,
      dp_tubo: dp_t, Re_anulo: Re_an, cumple: dp_t <= DP_GRAVEDAD && Re_an >= RE_TURB };
  }

  /* ---- el caso completo ----
     p: P (kPa), mw y mL (kg/h), Tcw (°C) y Qcw (m³/h) del agua de torre, Nt y Lft (pies) de E-201, sub ('pelicula' o 'charco'),
        Tsal y Tret: lo que pide el proceso (no entran en la operación), e202: on, par (índice), nh, Qsw (m³/h), Tsw, Tflor, aprox */
  function calcular(p) {
    var R = { p: p, ok: true, err: [] };
    var c0 = camino(p.Tsal, p.P, p.mw, p.mL), ve = vaporEntrada(c0), A1 = PI * DI * DI / 4, Nt = p.Nt;
    R.c0 = c0; R.ve = ve; R.Nt = Nt; R.v_entrada = ve.V / (Nt * A1); R.T3 = c0.T3; R.T_rocio = c0.T_rocio;
    R.Nt30 = Math.ceil(ve.V / (30 * A1));
    var hsub = p.sub === 'charco' ? H_CHARCO : null;
    R.fisico = p.Tcw < c0.T3 - 0.5;
    if (!R.fisico) return R;
    // 1 · el diseño del libro con estos tubos: el condensado a Tsal y el agua a Tret; el área y el largo por zonas
    if (p.Tret > p.Tcw + 0.5 && p.Tsal > p.Tcw + 0.2 && p.Tsal < c0.T3 - 0.05 && p.Tret < c0.T_rocio - 0.5) {
      var ag = caudalAgua(c0.Q, p.Tcw, p.Tret), d = zonas({ Tcw: p.Tcw }, c0, ag.kg_s, ag.cp, p.Tret, Nt, null, hsub);
      if (d.ok) {
        R.dis = d; R.dis_agua = ag; R.L_req = d.L; R.L_pref = LARGOS.filter(function (x) { return x >= d.L - 1e-9; })[0] || null;
        R.A_req = d.A; R.dis_sbg = sbg(c0, Nt, d.hc, d.ho, d.rw, ag.kg_s, ag.cp, p.Tret);
        R.dT_bal = c0.Q / (d.Q_cond / d.dT_cond + d.Q_sub / d.dT_sub);
      } else R.dis_err = 'cruce';
    } else R.dis_err = 'objetivo';
    // 2 · lo que hace el equipo instalado: con el agua dada, a qué temperatura sale el condensado
    var Linst = p.Lft * FT, m_cw = p.Qcw / 3600 * agua(p.Tcw).rho;
    var gi = geometriaCoraza(Nt, Linst, m_cw, p.Tcw + 5), Ainst = Nt * PI * DO * Linst;
    R.L_inst = Linst; R.A_inst = Ainst; R.g = gi; R.m_cw = m_cw;
    function evalua(Tsal) {
      var c = camino(Tsal, p.P, p.mw, p.mL), cp = agua(p.Tcw + 5).cp, Tret = p.Tcw + c.Q * 1e3 / (m_cw * cp);
      for (var k = 0; k < 3; k++) { cp = agua(0.5 * (p.Tcw + Tret)).cp; Tret = p.Tcw + c.Q * 1e3 / (m_cw * cp); }
      var gg = geometria(Nt, Linst, gi.fB);
      return { c: c, z: zonas({ Tcw: p.Tcw }, c, m_cw, cp, Tret, Nt, gg, hsub), Tret: Tret, cp: cp };
    }
    var lo = p.Tcw + 0.05, hi = c0.T3 - 0.02, eHi = evalua(hi);
    if (!eHi.z.ok || eHi.z.A > Ainst) {
      // no alcanza ni para condensar: el vapor sale de la zona de condensación sin terminar, y el aceite, que condensa en la
      // meseta, con el último 2 % del agua, se va por el venteo. Una sola zona con el U de la condensación
      R.ok = false; R.incompleta = true;
      var Uc = eHi.z.ok ? eHi.z.Uc : 1200, cpw = agua(p.Tcw + 5).cp;
      var areaHasta = function (T) {
        var Q = Qhasta(T, c0), Tr = p.Tcw + Q * 1e3 / (m_cw * cpw), a = c0.T_rocio - Tr, b = T - p.Tcw;
        if (a <= 0 || b <= 0) return { A: Infinity, Q: Q, Tret: Tr };
        return { A: Q * 1e3 / (Uc * lmtd(a, b)), Q: Q, Tret: Tr };
      };
      var tl = c0.T3 + 1e-4, th = c0.T_rocio - 1e-4;
      if (areaHasta(tl).A <= Ainst) { R.Tv_sale = tl; }
      else { for (var j = 0; j < 50; j++) { var tm = 0.5 * (tl + th); if (areaHasta(tm).A > Ainst) tl = tm; else th = tm; } R.Tv_sale = th; }
      var ah = areaHasta(R.Tv_sale);
      R.Q = ah.Q; R.T_ret = ah.Tret; R.frac_agua = fraccion(R.Tv_sale, c0); R.T_sal = R.Tv_sale; R.Uc_inc = Uc;
      R.vapor_venteo = (1 - R.frac_agua) * p.mw; R.T_flor = R.T_sal;
    } else {
      var eLo = evalua(lo);
      if (eLo.z.ok && eLo.z.A <= Ainst) { R.op = eLo; R.T_sal = lo; R.tope = true; }
      else {
        for (var it = 0; it < 26; it++) { var mid = 0.5 * (lo + hi), e = evalua(mid); if (e.z.ok && e.z.A <= Ainst) hi = mid; else lo = mid; }
        R.T_sal = hi; R.op = evalua(hi);
      }
      var z = R.op.z, cab = ve.rho * R.v_entrada * R.v_entrada / 2, Ts_cond = 0.5 * (c0.T_rocio + c0.T3), vv = sat(Ts_cond);
      R.Re_vapor = ve.rho * R.v_entrada * DI / vv.mu_v;
      R.dp_vapor = 0.5 * colebrook(R.Re_vapor, EPS_INOX / DI) * z.Lc / DI * cab + 0.5 * cab;
      R.pierna_mm = R.dp_vapor / (liqSat(Math.max(R.T_sal, 6)).rho * G) * 1000;
      R.sbg = sbg(R.op.c, Nt, z.hc, z.ho, z.rw, m_cw, R.op.cp, R.op.Tret);
      R.U_medio = (z.Uc * z.Ac + z.Us * z.As) / (z.Ac + z.As);
      R.T_ret = R.op.Tret; R.Q = R.op.c.Q; R.Tw1 = z.Tw1;
      R.kern = z.coraza.kern; R.bell = z.coraza.bell;
      // 3 · E-202
      if (p.e202.on) {
        var par = PARES[p.e202.par], m_c = (p.mw + p.mL) / 3600, m_w = p.e202.Qsw / 3600 * agua(p.e202.Tsw).rho;
        if (R.T_sal > p.e202.Tsw + 0.05) {
          R.e202 = e202Equipo(par, p.e202.nh, m_c, R.T_sal, m_w, p.e202.Tsw);
          R.e202.Q = (camino(R.e202.T_sale, p.P, p.mw, p.mL).Q - R.Q) * 1e3;
          R.T_flor = R.e202.T_sale;
        } else R.T_flor = R.T_sal;
        // el diseño del libro va de objetivo a objetivo: de la salida que se pide a E-201 a la que pide el florentino
        if (p.Tsal - p.e202.aprox > p.e202.Tsw + 0.2 && p.Tsal > p.e202.Tflor + 0.2 && p.e202.Tflor > p.e202.Tsw + 0.2)
          R.e202_dis = PARES.map(function (pp) { return e202Diseno(pp, c0, p.Tsal, p.e202.Tflor, p.e202.Tsw, p.e202.aprox); });
      } else R.T_flor = R.T_sal;
      R.curva = curva(c0, Math.min(R.T_flor, p.Tsal, p.e202.Tflor) - 0.3);
    }
    R.dalton = dalton(R.T_sal, p.P); R.dalton_flor = dalton(R.T_flor, p.P);
    R.cabeza = pvLim(R.T_flor) / p.P;
    return R;
  }
  function dalton(T, P) { var pw = psat(T), pL = pvLim(T), pa = P - pw - pL; return { T: T, p_agua: pw, p_lim: pL, p_aire: pa, agua: pw / pa * M_W / M_AIRE, limoneno: pL / pa * M_L / M_AIRE }; }

  return { calcular: calcular, camino: camino, curva: curva, dalton: dalton, agua: agua, sat: sat, psat: psat, tsat: tsat, pvLim: pvLim, Qhasta: Qhasta, lmtd: lmtd,
    e202Diseno: e202Diseno, e202Equipo: e202Equipo, PARES: PARES, CEDULA40: CEDULA40, LARGOS: LARGOS,
    K: { DO: DO, DI: DI, PT: PT, FT: FT, RF_TORRE: RF_TORRE, RF_VAPOR: RF_VAPOR, RF_CIUDAD: RF_CIUDAD, RF_CONDENSADO: RF_CONDENSADO, H_CHARCO: H_CHARCO, V_CORAZA_MAX: V_CORAZA_MAX, DP_GRAVEDAD: DP_GRAVEDAD, L_HORQ: L_HORQ, M_L: M_L, M_W: M_W } };
})();

/* ====================================================================
   Lo que es modelo del equipo «cd» en el explorador anterior: el caso, las tarjetas, los parámetros, el cálculo,
   los criterios y los avisos.
   ==================================================================== */
  var CD_DEF = { cdSitio: 'bog', cdMw: 1600, cdOil: 13, cdTcw: 22, cdQcw: 97.2, cdNt: 174, cdLft: 8, cdSub: 'pelicula',
    cdE202: true, cdPar: 1, cdNh: 5, cdQsw: 1.61, cdTsw: 15, cdTsal: 32, cdRise: 10, cdTflor: 20, cdAprox: 5 };
  Object.assign(BASE, CD_DEF);
  var BH_BOG = 15.56, OILC = '#B8860B', SERVC = '#5B8FC7';
  var LFT = [4, 6, 8, 12, 16];
  var PAR_TXT = ['1 × 2 in', '1½ × 2½ in', '2 × 3 in'];
  var CDC = [
    { id: 'e201', eq: 'cd', name: 'E-201 y E-202 del capítulo 23', src: 'Capítulo 23 · ejemplo «E-201 y E-202»', s: { eq: 'cd' },
      desc: 'El tren de condensación de la planta de aceite esencial en Bogotá: 1600 kg/h de vapor con 20,8 kg/h de aceite, tomado como limoneno, llegan del extractor a 73,7 kPa. E-201 es una BEM vertical de 174 tubos de ¾ in con el vapor bajando por los tubos a 30 m/s y el agua de torre, de 22 °C, por la coraza; E-202, un doble tubo de 1½ × 2½ in con cinco horquillas y agua de servicios a 15 °C. El libro pide 18,90 m² y 1,81 m de tubo para dejar el condensado a 32 °C, y 97,2 m³/h de agua de torre que sube 10 K; el equipo se instala de 8 ft.',
      note: 'El diseño (escena «Las dos zonas») reproduce el del libro. Lo que hace el equipo instalado lo calcula el simulador: con 8 ft el condensador tiene 34 % más área de la que pide el diseño, y esa área de más subenfría el condensado por debajo de los 32 °C.' },
    { id: 'e201-6', eq: 'cd', name: 'E-201 de 6 ft, el largo justo', src: 'Capítulo 23 · el largo estándar más cercano', s: { eq: 'cd', cdLft: 6 },
      desc: 'Los mismos tubos con el largo estándar más corto que cabe sobre los 1,81 m que pide el diseño: 6 ft, 1,83 m. El condensado sale de E-201 casi a los 32 °C del libro y el agua vuelve a 32 °C, y E-202 lo lleva al florentino cerca de 20 °C.',
      note: 'El libro instala 8 ft. Compare los dos casos en «Las dos zonas»: el área de más no cambia la zona de condensación, solo alarga la de subenfriamiento.' },
    { id: 'e201-20', eq: 'cd', name: 'El vapor a 20 m/s', src: 'El tren del capítulo 23 · 261 tubos', s: { eq: 'cd', cdNt: 261, cdLft: 4 },
      desc: 'A 20 m/s E-201 llevaría 261 tubos de 1,19 m, frente a 174 tubos de 1,81 m a 30 m/s, con casi la misma área. Aquí van 261 tubos de 4 ft, 1,22 m.',
      note: 'El capítulo 23 dice que con menos velocidad salen más tubos, y más cortos, con casi la misma área; los 261 tubos y su largo los calcula el simulador. La caída de presión del vapor baja a menos de la mitad (escena «Coeficientes y caídas de presión»): la velocidad entra al cuadrado.' },
    { id: 'charco', eq: 'cd', name: 'El charco como cota baja', src: 'Capítulo 23 · subenfriamiento', s: { eq: 'cd', cdSub: 'charco' },
      desc: 'El mismo equipo de 8 ft con el subenfriamiento del charco: 200 W/(m²·K), el coeficiente de un condensado quieto que llenara la parte de abajo de los tubos. Es la cota baja: con ese coeficiente, el subenfriamiento solo pediría 23,8 m² en el diseño, más que todo el condensador.',
      note: 'E-201 deja sus tubos abiertos, sin nivel, porque un nivel atraparía el aire en el extremo frío; por eso el caso usa la película que sigue bajando (Bays y McAdams).' },
    { id: 'sin202', eq: 'cd', name: 'Sin subenfriador', src: 'Capítulo 23 · salida (c)', s: { eq: 'cd', cdLft: 6, cdE202: false },
      desc: 'La salida (c) del libro: sin E-202, el condensado llega al florentino a la temperatura con que sale de E-201, cerca de 32 °C, y el limoneno en el espacio de cabeza del florentino sube a 0,55 %, cerca de su límite inferior de inflamabilidad de 0,7 %.',
      note: 'Con 6 ft para que E-201 deje el condensado cerca de los 32 °C del libro. El venteo y la winterización cuentan desde 20 °C (capítulos 17 y 18).' },
    { id: 'helada', eq: 'cd', name: 'E-202 con agua helada', src: 'Capítulo 23 · salida (a) con agua helada', s: { eq: 'cd', cdLft: 6, cdTsw: 2, cdQsw: 1.92 },
      desc: 'El mismo E-202 con agua helada que llega a 2 °C, a 1,92 m³/h, el caudal que el libro calcula para el agua helada de 2 a 12 °C. El condensado llega al florentino mucho más frío y el limoneno en el espacio de cabeza baja.',
      note: 'El caudal es el del libro; las horquillas y el resultado son del simulador. Con el mismo E-202, el condensado baja mucho más de los 20 °C que pide el florentino.' },
    { id: 'mar', eq: 'cd', name: 'La planta a nivel del mar', src: 'Capítulo 23 · altitud', s: { eq: 'cd', cdSitio: 'mar' },
      desc: 'El mismo tren a 101,3 kPa. La meseta sube a 97,39 °C y el vapor, más denso, entra a los mismos tubos más despacio. En Bogotá el vapor es 26 % más liviano y corre 35 % más rápido.',
      note: 'El agua de torre se deja en 22 °C para comparar solo la presión; a nivel del mar el bulbo húmedo de diseño suele ser más alto.' },
    { id: 'media', eq: 'cd', name: 'La mitad del agua de torre', src: 'Ejemplo del simulador', s: { eq: 'cd', cdQcw: 48.6 },
      desc: 'El equipo del libro con la mitad del agua de torre, 48,6 m³/h. El condensador sigue condensando todo: el agua vuelve más caliente, cerca de los 45 °C donde se incrusta, y la diferencia de temperatura baja.',
      note: 'Los números son del simulador. El capítulo 22 nunca devuelve el agua de torre por encima de 45 °C.' },
    { id: 'grande', eq: 'cd', name: 'Más vapor con el mismo equipo', src: 'Ejemplo del simulador', s: { eq: 'cd', cdMw: 2400, cdQcw: 145.8 },
      desc: 'La batería manda 2400 kg/h de vapor, 50 % más, con los 13 g/kg de aceite, al mismo E-201 y con 50 % más de agua de torre. El vapor entra a 45 m/s, la caída de presión casi se triplica y el condensado sale más caliente.',
      note: 'Los números son del simulador. El capítulo 23 diseña a 30 m/s o menos.' }
  ];
  function cdParams(s) {
    return { P: s.cdSitio === 'mar' ? 101.325 : 73.7, mw: s.cdMw, mL: s.cdMw * s.cdOil / 1000, Tcw: s.cdTcw, Qcw: s.cdQcw, Nt: s.cdNt, Lft: s.cdLft,
      sub: s.cdSub, Tsal: s.cdTsal, Tret: s.cdTcw + s.cdRise,
      e202: { on: !!s.cdE202, par: s.cdPar, nh: s.cdNh, Qsw: s.cdQsw, Tsw: s.cdTsw, Tflor: s.cdTflor, aprox: s.cdAprox } };
  }
  function cdCompute(s) {
    var p = cdParams(s), R = CDM.calcular(p);
    R.eq = 'cd'; R.s = s; R.bal = { physical: R.fisico };
    R.crit = cdCriteria(R); R.warn = cdWarnings(R);
    return R;
  }
  /* ---------- formato ---------- */
  function T1(T) { return isFinite(T) ? fmtN(T, 1) + ' °C' : '—'; }
  function T2(T) { return isFinite(T) ? fmtN(T, 2) + ' °C' : '—'; }
  function kW1(q) { return fmtN(q, q < 100 ? 1 : 0) + ' kW'; }
  function m1(x) { return fmtN(x, 2) + ' m'; }
  function A2(x) { return fmtN(x, x < 10 ? 2 : 1) + ' m²'; }
  function W0(x) { return fmtN(x, 0) + ' W/(m²·K)'; }
  function pct(x, d) { return fmtN(100 * x, d == null ? 0 : d) + ' %'; }
  function kPa(pa) { return pa < 1000 ? fmtN(pa, 0) + ' Pa' : fmtN(pa / 1000, 1) + ' kPa'; }
  function sitio(R) { return R.p.P > 90 ? 'a nivel del mar, 101,3 kPa' : 'en Bogotá, 73,7 kPa'; }

  /* ---------- criterios y avisos ---------- */
  function cdCriteria(R) {
    var p = R.p, out = [];
    if (!R.fisico) return [{ n: 'Agua de torre', v: T1(p.Tcw), r: 'bajo la meseta, ' + T2(R.T3), st: 'c' }];
    out.push({ n: 'Condensa todo', v: R.incompleta ? 'no' : 'sí', r: R.incompleta ? 'el aceite sale por el venteo' : 'agua y aceite en E-201', st: R.incompleta ? 'c' : 'ok' });
    if (R.incompleta) return out;
    out.push({ n: 'Sale de E-201', v: T1(R.T_sal), r: 'objetivo ≤ ' + T1(p.Tsal), st: R.T_sal <= p.Tsal + 0.05 ? 'ok' : 'c' });
    out.push({ n: 'Retorno del agua de torre', v: T1(R.T_ret), r: '≤ 45 °C: incrustaciones', st: R.T_ret <= 45 ? 'ok' : 'c' });
    out.push({ n: 'Vapor a la entrada', v: fmtN(R.v_entrada, 1) + ' m/s', r: '10 a 30 m/s', st: R.v_entrada <= 30.05 && R.v_entrada >= 10 ? 'ok' : 'w' });
    out.push({ n: 'Agua en la coraza', v: fmtN(R.bell.v, 2) + ' m/s', r: '≤ 1 m/s', st: R.bell.v <= 1.0005 ? 'ok' : 'w' });
    out.push({ n: 'Caída del vapor', v: kPa(R.dp_vapor), r: '≤ 6,9 kPa: drena por gravedad', st: R.dp_vapor <= 6894.76 ? 'ok' : 'w' });
    out.push({ n: 'Llega al florentino', v: T1(R.T_flor), r: 'objetivo ≤ ' + T1(p.e202.Tflor), st: R.T_flor <= p.e202.Tflor + 0.05 ? 'ok' : 'w' });
    out.push({ n: 'Limoneno en el espacio de cabeza', v: pct(R.cabeza, 2), r: '< 0,7 %: inflamabilidad', st: R.cabeza < 0.005 ? 'ok' : (R.cabeza < 0.007 ? 'w' : 'c') });
    if (R.e202) {
      out.push({ n: 'E-202 por gravedad', v: kPa(R.e202.dp_tubo), r: '≤ 1 psi, 6,9 kPa', st: R.e202.dp_tubo <= 6894.76 ? 'ok' : 'c' });
      out.push({ n: 'Ánulo de E-202', v: 'Re ' + fmtN(R.e202.Re_anulo, 0), r: '≥ 4000: turbulento', st: R.e202.Re_anulo >= 4000 ? 'ok' : 'w' });
    }
    return out;
  }
  function cdWarnings(R) {
    var p = R.p, w = [], add = function (sev, t) { w.push({ sev: sev, t: t }); };
    if (!R.fisico) { add('c', 'El agua de torre llega a ' + T1(p.Tcw) + ', por encima de los ' + T2(R.T3) + ' de la meseta: con ella no condensan juntos el agua y el aceite, y el condensador no hace su trabajo. Baje la temperatura del agua.'); return w; }
    if (R.incompleta) {
      add('c', 'Con ' + A2(R.A_inst) + ', E-201 no alcanza a condensar el vapor: los tubos se acaban cuando el vapor va en ' + T2(R.Tv_sale) + ', con ' + pct(R.frac_agua) + ' del agua condensada, y el aceite, que condensa en la meseta con el último 2 % del agua, se va todo por el venteo con ' + fmtN(R.vapor_venteo, 0) + ' kg/h de vapor. Alargue los tubos, agregue tubos o suba el caudal del agua de torre.');
      return w;
    }
    if (R.T_sal > p.Tsal + 0.05) add('c', 'El condensado sale de E-201 a ' + T1(R.T_sal) + ' y el proceso pide ' + T1(p.Tsal) + ' o menos.' + (R.L_req ? ' Con estos ' + R.Nt + ' tubos y el agua que sube ' + trimN(R.p.Tret - R.p.Tcw, 1) + ' K, el diseño pide ' + m1(R.L_req) + ' de tubo, y el equipo tiene ' + m1(R.L_inst) + '.' : ''));
    if (R.tope) add('w', 'El condensado sale casi a la temperatura del agua de torre: el condensador tiene área de sobra para este servicio.');
    if (R.T_ret > 45) add('c', 'El agua de torre vuelve a ' + T1(R.T_ret) + ', por encima de los 45 °C donde se incrusta (capítulo 22). Suba su caudal.');
    if (R.v_entrada > 30.05) add('w', 'El vapor entra a ' + fmtN(R.v_entrada, 1) + ' m/s, sobre los 30 m/s con que diseña el capítulo 23: los vapores a presión atmosférica corren por los tubos de 10 a 30 m/s. A 30 m/s serían ' + R.Nt30 + ' tubos.');
    if (R.v_entrada < 10) add('w', 'El vapor entra a ' + fmtN(R.v_entrada, 1) + ' m/s, por debajo de los 10 m/s del capítulo 23: más tubos y más cortos para casi la misma área, en una coraza más ancha.');
    if (R.bell.v > 1.0005) add('w', 'El agua corre por la coraza a ' + fmtN(R.bell.v, 2) + ' m/s aun con los deflectores separados un diámetro de la coraza: el caso la deja en 1 m/s o menos. Baje el caudal o use una coraza más ancha.');
    if (R.dp_vapor > 6894.76) add('w', 'El vapor pierde ' + kPa(R.dp_vapor) + ' en los tubos, más de 1 psi: la pierna hasta el florentino tendría que ser de ' + fmtN(R.pierna_mm / 1000, 2) + ' m de condensado.');
    if (R.T_flor > p.e202.Tflor + 0.05) add('w', 'El condensado llega al florentino a ' + T1(R.T_flor) + ' y el caso lo pide a ' + T1(p.e202.Tflor) + ' o menos: el venteo y la winterización cuentan desde esa temperatura (capítulos 17 y 18).');
    if (R.cabeza >= 0.007) add('c', 'El limoneno en el espacio de cabeza del florentino llega a ' + pct(R.cabeza, 2) + ', por encima de su límite inferior de inflamabilidad, 0,7 %.');
    else if (R.cabeza >= 0.005) add('w', 'El limoneno en el espacio de cabeza del florentino llega a ' + pct(R.cabeza, 2) + ', cerca de su límite inferior de inflamabilidad, 0,7 %.');
    if (R.e202 && R.e202.dp_tubo > 6894.76) add('c', 'El condensado pierde ' + kPa(R.e202.dp_tubo) + ' en E-202, más de 1 psi: baja por gravedad al florentino y con esa caída no pasa. Escoja el par de tubos con menos horquillas que no pase de 1 psi.');
    if (R.e202 && R.e202.Re_anulo < 4000) add('w', 'El agua de servicios corre por el ánulo de E-202 con Re = ' + fmtN(R.e202.Re_anulo, 0) + ', en la transición, donde las correlaciones son inciertas: para diseñar se pide 4000 o más.');
    if (R.p.e202.on && !R.e202) add('w', 'El agua de servicios llega más caliente que el condensado: E-202 no lo enfría.');
    if (R.p.P < 90 && p.Tcw < BH_BOG + 2.8) add('w', 'Una torre no lleva su agua a menos de unos 2,8 K del bulbo húmedo de diseño, 15,6 °C en Bogotá (capítulo 22): ' + T1(p.Tcw) + ' no es agua de torre.');
    if (p.sub === 'charco') add('ok', 'El subenfriamiento va con el charco, 200 W/(m²·K): es la cota baja. Los tubos de E-201 van abiertos, sin nivel, y el condensado sigue bajando por la pared como película.');
    if (!w.some(function (x) { return x.sev === 'c' || x.sev === 'w'; })) add('ok', 'Diseño sano: E-201 condensa todo y deja el condensado a ' + T1(R.T_sal) + ', el agua de torre vuelve a ' + T1(R.T_ret) + ' y el condensado llega al florentino a ' + T1(R.T_flor) + '.');
    return w;
  }
  function cdStatus(R) {
    if (!R.fisico) return ['inv', 'No condensa'];
    if (R.incompleta) return ['inv', 'No condensa todo'];
    var c = R.warn.some(function (w) { return w.sev === 'c'; }), wv = R.warn.some(function (w) { return w.sev === 'w'; });
    if (R.T_sal > R.p.Tsal + 0.05) return ['inv', 'No llega al objetivo'];
    return c ? ['inv', 'No cumple'] : (wv ? ['adv', 'Con advertencias'] : ['', 'Diseño sano']);
  }


/* ====================================================================
   El estado del simulador con el armazón: un solo objeto plano con los cinco equipos a la vez. El condensador usa
   sus claves de siempre (cdMw, cdNt…); cada uno de los otros cuatro lleva las suyas con su prefijo (st_, pl_, dp_,
   ac_), así que cada equipo guarda lo que el estudiante le cambió mientras la página está abierta, como el eqMem de
   antes. La campaña de limpieza y los costos (months, tau, cEnergy, hours, life) son comunes a los cuatro, como antes.
   El caso de cada equipo es su configuración de siempre (EQ_HOME). calcular() calcula solo el equipo que se pide.
   ==================================================================== */
var EQUIPOS = ['st', 'pl', 'dp', 'ac'];
var EQ_HOME = { st: 'taller', pl: 'mc155', dp: 'diap2', ac: 'aero', cd: 'e201' };
var COMUNES = ['months', 'tau', 'cEnergy', 'hours', 'life'];
var CD_KEYS = Object.keys(CD_DEF);
var GEN_KEYS = Object.keys(TALLER).filter(function (k) { return COMUNES.indexOf(k) < 0 && ['eq', 'grid', 'nSer'].indexOf(k) < 0; });
var TARJETAS = CDC.concat(CONFIGS);
function tarjeta(id) { for (var i = 0; i < TARJETAS.length; i++) if (TARJETAS[i].id === id) return TARJETAS[i]; return null; }
function equipoDe(c) { return c.eq || 'st'; }
// el estado de una tarjeta, como cfgState() del explorador anterior (sin lo que se conservaba de la vista)
function cfgBase(id) { return Object.assign(clone(BASE), clone(tarjeta(id).s)); }
function prefijar(q, s) { var o = {}; GEN_KEYS.forEach(function (k) { o[q + '_' + k] = s[k]; }); return o; }
var CASO = {};
EQUIPOS.forEach(function (q) { Object.assign(CASO, prefijar(q, cfgBase(EQ_HOME[q]))); });
CD_KEYS.forEach(function (k) { CASO[k] = cfgBase('e201')[k]; });
COMUNES.forEach(function (k) { CASO[k] = BASE[k]; });
// los cambios de cada tarjeta sobre el caso: todo su equipo (las demás claves quedan en el caso)
function cambiosDe(id) {
  var c = tarjeta(id), q = equipoDe(c), s = cfgBase(id), o = {};
  if (q === 'cd') { CD_KEYS.forEach(function (k) { if (s[k] !== CASO[k]) o[k] = s[k]; }); return o; }
  var p = prefijar(q, s);
  for (var k in p) if (p[k] !== CASO[k]) o[k] = p[k];
  return o;
}
// el estado de un equipo con las claves de siempre, el que reciben compute() y las funciones del explorador anterior
function estadoDe(e, q) {
  var s = {};
  GEN_KEYS.forEach(function (k) { s[k] = e[q + '_' + k]; });
  COMUNES.forEach(function (k) { s[k] = e[k]; });
  s.eq = q; s.grid = true; s.nSer = BASE.nSer;
  return s;
}
function calcular(e) {
  var r = { s: e }, memo = {};
  EQUIPOS.forEach(function (q) {
    Object.defineProperty(r, q, { enumerable: true, get: function () { return memo[q] || (memo[q] = compute(mstate(estadoDe(e, q)))); } });
  });
  Object.defineProperty(r, 'cd', { enumerable: true, get: function () { return memo.cd || (memo.cd = cdCompute(e)); } });
  return r;
}
// al escoger otro fluido se carga su cₚ de tabla, como hacían los botones del explorador anterior
function ajustar(e, k) {
  var m = /^(st|pl|dp|ac)_(hot|cold)$/.exec(k);
  if (!m) return;
  var f = byId(FLUIDS, e[k]);
  if (m[2] === 'hot' && !f.steam) e[m[1] + '_cpHot'] = cp25(f.id);
  if (m[2] === 'cold') e[m[1] + '_cpCold'] = cp25(f.id);
}

return {
  CASO: CASO, calcular: calcular, ajustar: ajustar, estadoDe: estadoDe, cambiosDe: cambiosDe, tarjeta: tarjeta, equipoDe: equipoDe,
  EQUIPOS: EQUIPOS, EQ_HOME: EQ_HOME, COMUNES: COMUNES, CD_KEYS: CD_KEYS, GEN_KEYS: GEN_KEYS, TARJETAS: TARJETAS, CONFIGS: CONFIGS, CDC: CDC,
  BASE: BASE, TALLER: TALLER, cfgBase: cfgBase, prefijar: prefijar, mstate: mstate, compute: compute, designFor: designFor, cdCompute: cdCompute, cdParams: cdParams,
  cdStatus: cdStatus, cdCriteria: cdCriteria, cdWarnings: cdWarnings, CDM: CDM, CD_DEF: CD_DEF, PAR_TXT: PAR_TXT, LFT: LFT, BH_BOG: BH_BOG,
  econ: econ, criteria: criteria, foulingRun: foulingRun, profileAll: profileAll, hxProfile: hxProfile,
  Fshells: Fshells, Fplate: Fplate, FplateAt: FplateAt, Fgen: Fgen, epsOf: epsOf, epsCounter: epsCounter, epsCross: epsCross, epsCrossN: epsCrossN, lmtdOf: lmtdOf,
  FLUIDS: FLUIDS, MATS: MATS, TUBES: TUBES, SHELL_IN: SHELL_IN, LEN_FT: LEN_FT, HEADS: HEADS, LAYOUTS: LAYOUTS, NCOR: NCOR,
  DP_SIZES: DP_SIZES, DP_LEN: DP_LEN, PL_W: PL_W, PL_L: PL_L, PL_B: PL_B, PL_T: PL_T, AC_FIN: AC_FIN, AC_FH: AC_FH, AC_LEN: AC_LEN, AC_TUBE: AC_TUBE,
  isST: isST, shellsOf: shellsOf, byId: byId, cp25: cp25, waterTsat: waterTsat, airProps: airProps, fmtN: fmtN, trimN: trimN, L10: L10
};
})();
export default salida.Modelo;
