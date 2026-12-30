const salida = {};
/* El modelo de la bomba, el mismo del explorador anterior y del capítulo 11 del libro: una bomba radial de una etapa
   construida con la ecuación de Euler (con el deslizamiento de Wiesner) y sus pérdidas, la curva del sistema, el NPSH,
   la corrección por viscosidad de ANSI/HI 9.6.7, la regulación y el diagnóstico. Las funciones van tal cual, sin
   tocar la página; la prueba de los números carga este bloque solo. */
/* ---------- propiedades de los fluidos ---------- */
function antoineKPa(A, B, C, T) { return Math.pow(10, A - B / (C + T)) * 0.133322; }
/* El agua del libro: IAPWS-95, como la tabla 11.19 del capítulo 11 (líquido saturado; la viscosidad, de IAPWS 2008),
   cada grado de 0 a 100 °C: [T (°C), pᵥ (kPa), ρ (kg/m³), μ (mPa·s)]. Sale del archivo de tablas que el libro escribe con
   iapws 1.5.4 (herramientas/explorador-condensador/tablas.json). Esa tabla de saturación empieza en 5 °C: de 0 a 4 °C,
   pᵥ es la de la ecuación de saturación de IAPWS-IF97 y ρ y μ las del líquido a 300 kPa de la misma tabla (0,15 kg/m³
   más que saturado). Se interpola ln pᵥ, ρ y ln μ con la temperatura. */
var AGUA = [[0,0.6112,999.98,1.7605],[1,0.6571,1000.0,1.7306],[2,0.706,1000.04,1.6731],[3,0.7581,1000.07,1.6187],[4,0.8135,1000.07,1.567],[5,0.8726,999.92,1.5183],[6,0.9354,999.89,1.4716],[7,1.0021,999.86,1.4272],[8,1.073,999.8,1.3848],[9,1.1483,999.74,1.3445],[10,1.2282,999.65,1.306],[11,1.313,999.56,1.2692],[12,1.4028,999.45,1.2341],[13,1.4981,999.33,1.2005],[14,1.599,999.2,1.1684],[15,1.7058,999.06,1.1376],[16,1.8188,998.9,1.1081],[17,1.9384,998.73,1.0798],[18,2.0647,998.55,1.0527],[19,2.1983,998.36,1.0267],[20,2.3393,998.16,1.0016],[21,2.4882,997.95,0.9776],[22,2.6453,997.73,0.9544],[23,2.8111,997.5,0.9321],[24,2.9858,997.25,0.9107],[25,3.1699,997.0,0.89],[26,3.3639,996.74,0.8701],[27,3.5681,996.47,0.8509],[28,3.783,996.19,0.8324],[29,4.0092,995.9,0.8145],[30,4.247,995.61,0.7972],[31,4.4969,995.3,0.7805],[32,4.7596,994.99,0.7644],[33,5.0354,994.66,0.7488],[34,5.3251,994.33,0.7337],[35,5.629,993.99,0.7191],[36,5.9479,993.64,0.705],[37,6.2823,993.29,0.6913],[38,6.6328,992.92,0.678],[39,7.0002,992.55,0.6652],[40,7.3849,992.17,0.6527],[41,7.7878,991.79,0.6406],[42,8.2096,991.4,0.6289],[43,8.6508,991.0,0.6175],[44,9.1124,990.59,0.6065],[45,9.595,990.17,0.5958],[46,10.0994,989.75,0.5853],[47,10.6265,989.32,0.5752],[48,11.177,988.89,0.5654],[49,11.7519,988.45,0.5558],[50,12.352,988.0,0.5465],[51,12.9781,987.54,0.5374],[52,13.6312,987.08,0.5286],[53,14.3123,986.61,0.5201],[54,15.0222,986.14,0.5117],[55,15.7621,985.66,0.5036],[56,16.5329,985.17,0.4957],[57,17.3356,984.68,0.488],[58,18.1714,984.18,0.4805],[59,19.0413,983.67,0.4732],[60,19.9464,983.16,0.466],[61,20.8879,982.64,0.4591],[62,21.867,982.12,0.4523],[63,22.8848,981.59,0.4456],[64,23.9426,981.06,0.4392],[65,25.0416,980.52,0.4329],[66,26.1831,979.97,0.4267],[67,27.3685,979.42,0.4207],[68,28.599,978.86,0.4149],[69,29.876,978.3,0.4091],[70,31.2009,977.73,0.4035],[71,32.5752,977.16,0.3981],[72,34.0003,976.58,0.3927],[73,35.4777,976.0,0.3875],[74,37.0089,975.41,0.3824],[75,38.5954,974.82,0.3774],[76,40.2388,974.22,0.3725],[77,41.9408,973.61,0.3677],[78,43.703,973.0,0.3631],[79,45.5269,972.39,0.3585],[80,47.4145,971.77,0.354],[81,49.3673,971.14,0.3497],[82,51.3871,970.51,0.3454],[83,53.4758,969.88,0.3412],[84,55.6351,969.24,0.3371],[85,57.867,968.59,0.3331],[86,60.1733,967.94,0.3291],[87,62.5559,967.29,0.3253],[88,65.0169,966.63,0.3215],[89,67.5581,965.96,0.3178],[90,70.1818,965.29,0.3142],[91,72.8898,964.62,0.3106],[92,75.6843,963.94,0.3071],[93,78.5675,963.26,0.3037],[94,81.5415,962.57,0.3004],[95,84.6085,961.88,0.2971],[96,87.7707,961.18,0.2939],[97,91.0304,960.48,0.2907],[98,94.39,959.77,0.2876],[99,97.8517,959.06,0.2846],[100,101.418,958.35,0.2816]];
function aguaEn(T, k) {
  var x = Math.max(0, Math.min(100, T)), i = Math.min(99, Math.floor(x)), f = x - i, a = AGUA[i][k], b = AGUA[i + 1][k];
  return k === 2 ? a + (b - a) * f : Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * f);
}
function waterRho(T) { return aguaEn(T, 2); }          // kg/m³
function waterMu(T) { return aguaEn(T, 3) / 1000; }    // Pa·s
function waterPv(T) { return aguaEn(T, 1); }           // kPa
var GLY_T = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
var GLY_MU = [3900, 1410, 612, 284, 142, 81.3, 50.6, 31.9, 21.3, 14.8]; // mPa·s, Segur y Oberstar (1951)
function glyMu(T) {
  if (T <= GLY_T[0]) return GLY_MU[0] / 1000;
  for (var i = 1; i < GLY_T.length; i++) if (T <= GLY_T[i]) {
    var t = (T - GLY_T[i - 1]) / (GLY_T[i] - GLY_T[i - 1]);
    return Math.exp(Math.log(GLY_MU[i - 1]) + t * (Math.log(GLY_MU[i]) - Math.log(GLY_MU[i - 1]))) / 1000;
  }
  return GLY_MU[GLY_MU.length - 1] / 1000;
}
// ISO VG 32: ν = 32 cSt a 40 °C y 5,4 cSt a 100 °C (IV ≈ 100), interpolado con Walther (ASTM D341)
function oilNu(T) { var lg = 9.5304 - 3.7464 * Math.log10(T + 273.15); return Math.pow(10, Math.pow(10, lg)) - 0.7; } // cSt
var FLUIDS = [
  { id: 'agua', name: 'Agua', color: '#3F86D1', T: [1, 100], src: 'ρ y pᵥ: IAPWS-95, como la tabla 11.19 del libro · μ: IAPWS 2008',
    props: function (T) { return { rho: waterRho(T), mu: waterMu(T), Pv: waterPv(T) }; },
    note: 'Agua de servicios y de proceso. La viscosidad cae a la tercera parte entre 20 y 80 °C; la presión de vapor sube de 2,3 a 47 kPa.' },
  { id: 'etanol', name: 'Etanol', color: '#8DB9E4', T: [0, 70], src: 'ρ lineal · μ: Andrade · Pv: Antoine',
    props: function (T) { return { rho: 806.4 - 0.85 * T, mu: Math.exp(-5.702 + 1725 / (T + 273.15)) / 1000, Pv: antoineKPa(8.20417, 1642.89, 230.3, T) }; },
    note: 'Solvente de extracción y de limpieza, común en plantas de alimentos y de aromas. Muy volátil: a 40 °C su presión de vapor ya es 18 kPa, así que la succión se vuelve el punto crítico.' },
  { id: 'glicerina', name: 'Glicerina', color: '#D9B54E', T: [10, 100], src: 'μ: Segur y Oberstar (1951)',
    props: function (T) { return { rho: 1261 - 0.62 * (T - 20), mu: glyMu(T), Pv: 0.0001 }; },
    note: 'Líquido newtoniano muy viscoso: a 20 °C es 1400 veces más viscoso que el agua. Útil para ver el flujo laminar y su perfil parabólico.' },
  { id: 'aceite', name: 'Aceite ISO VG 32', color: '#BF8F2A', T: [0, 100], src: 'ν: Walther (ASTM D341), 32 cSt a 40 °C',
    props: function (T) { var rho = 870 - 0.63 * T; return { rho: rho, mu: oilNu(T) * rho / 1e6, Pv: 0.0001 }; },
    note: 'Aceite mineral ligero (grado ISO VG 32, típico de lubricación e hidráulica). Cae en flujo laminar o de transición en casi toda la escala de diseño.' },
  { id: 'extracto', name: 'Extracto acuoso caliente', color: '#D0913A', T: [20, 90], custom: 'mu', project: true, src: 'ρ y Pv del agua; μ a medir',
    props: function (T, s) { return { rho: waterRho(T) + 8, mu: s.pMu / 1000, Pv: waterPv(T) }; },
    note: 'Un extracto acuoso caliente de una planta de alimentos, con cerca de 1 % de sólidos. Su densidad y su presión de vapor son las del agua a la misma temperatura; la viscosidad depende de los sólidos disueltos y en suspensión, y puede ser pseudoplástica: el valor que se usa aquí es un dato de referencia que se mide en el laboratorio.' },
  { id: 'custom', name: 'Personalizado', color: '#6F9BC4', T: null, custom: 'all', src: 'propiedades del usuario',
    props: function (T, s) { return { rho: s.cRho, mu: Math.pow(10, s.cMuExp), Pv: s.cPv }; },
    note: 'Defina densidad, viscosidad y presión de vapor a la temperatura de proceso.' }
];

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
   Explorador de bombas centrífugas · modelo (SI interno: m³/s, m, W)
   Bomba radial de una etapa construida con la ecuación de Euler (con
   deslizamiento de Wiesner) y pérdidas: fricción, choque a la entrada,
   fugas, fricción de disco, mecánicas y recirculación a carga parcial.
   Las leyes de afinidad salen solas del modelo; el recorte del impulsor
   las cumple solo de forma aproximada, como en una bomba real.
   ==================================================================== */
var G = 9.81, RHO_W = 998;
// carcasa de referencia 2×3-8 (impulsor máximo de 8 pulgadas); las otras son semejantes
var REF = { D2max: 0.203, b2: 0.00931, beta2: 27, z: 6, D1: 0.080, dh: 0.025, kf: 56100, A: 19.6, Qsf: 0.01528, QL: 0.03, Cdf: 0.0025, Pm: 250, Rrec: 0.0095, tau: 0.92, Nref: 3500 };
var SIGMA = 1 - Math.sqrt(Math.sin(REF.beta2 * Math.PI / 180)) / Math.pow(REF.z, 0.7); // Wiesner
var CASINGS = [
  { id: 's', name: '1½×2-6', lam: 0.75, nozS: 52.5, nozD: 40.9, note: 'Carcasa pequeña: succión de 2″, descarga de 1½″, impulsor de hasta 6″.' },
  { id: 'm', name: '2×3-8', lam: 1.0, nozS: 77.9, nozD: 52.5, note: 'Carcasa mediana: succión de 3″, descarga de 2″, impulsor de hasta 8″.' },
  { id: 'l', name: '3×4-10', lam: 1.25, nozS: 102.3, nozD: 77.9, note: 'Carcasa grande: succión de 4″, descarga de 3″, impulsor de hasta 10″.' }
];
var IEC_MOTORS = [0.18, 0.25, 0.37, 0.55, 0.75, 1.1, 1.5, 2.2, 3, 4, 5.5, 7.5, 11, 15, 18.5, 22, 30, 37, 45, 55, 75, 90, 110, 132, 160, 200, 250, 315];
/* El motor, con las reglas del capítulo 11 del libro (sección 11.16.1 y tabla 11.20):
   - Su eficiencia crece con el tamaño: la de la tabla 11.20 (Geankoplis), interpolada en línea recta con la potencia,
     que a 3 kW da el 83 % del ejemplo 11.2.
   - Su potencia nominal vale hasta 1000 m y 40 °C; más arriba se reduce. El libro interpola la tabla 3:7 de Atlas Copco
     (2019, p. 71) para Bogotá: 95 % con aire de menos de 30 °C y 89 % entre 30 y 40 °C. Aquí van esas dos columnas
     entre 1000 y 4000 m, sin pasar del 100 %, y el factor se redondea al punto entero, como lo da el libro.
   - Se escoge el tamaño IEC cuya potencia en el sitio cubre la mayor potencia al eje de la curva publicada, con la
     densidad del líquido. El factor de servicio, 1,15, queda de reserva y no entra en la selección. */
var ETA_MOTOR = [[0.5, 0.77], [2, 0.82], [5, 0.85], [20, 0.88], [50, 0.90], [100, 0.91], [500, 0.93]];
function etaMotor(kW) {
  var t = ETA_MOTOR; if (kW <= t[0][0]) return t[0][1];
  for (var i = 1; i < t.length; i++) if (kW <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (kW - t[i - 1][0]) / (t[i][0] - t[i - 1][0]);
  return t[t.length - 1][1];
}
var ALT_MOTOR = { alt: [1000, 1500, 2000, 2500, 3000, 3500, 4000], frio: [100, 100, 100, 96, 92, 88, 82], tibio: [100, 97, 94, 90, 86, 82, 77] };
function factorAltitud(alt, aire) {
  var A = ALT_MOTOR.alt, c = ALT_MOTOR[aire === 'frio' ? 'frio' : 'tibio'], f = 100;
  if (alt > A[0]) { for (var i = 1; i < A.length; i++) if (alt <= A[i] || i === A.length - 1) { f = c[i - 1] + (c[i] - c[i - 1]) * (alt - A[i - 1]) / (A[i] - A[i - 1]); break; } }
  return Math.round(Math.min(100, f)) / 100;
}
function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return list[0]; }
function patmKPa(alt) { return 101.325 * Math.pow(1 - 2.25577e-5 * alt, 5.25588); }
function gShock(t) { return (Math.sqrt(t * t + 0.04) - 0.2) / (Math.sqrt(1.04) - 0.2); }
function bisect(fn, lo, hi, it) { var flo = fn(lo); for (var i = 0; i < (it || 70); i++) { var m = 0.5 * (lo + hi), fm = fn(m); if ((fm > 0) === (flo > 0)) { lo = m; flo = fm; } else hi = m; } return 0.5 * (lo + hi); }

/* ---------- bomba con agua ---------- */
function pumpW(N, D, cas) {
  var lam = cas.lam, w = N * Math.PI / 30, n = N / REF.Nref, Qsf = REF.Qsf * n * lam * lam * lam;
  var b2 = REF.b2 * lam, A2 = Math.PI * D * b2 * REF.tau, u2 = w * D / 2, tb2 = Math.tan(REF.beta2 * Math.PI / 180);
  var D1 = REF.D1 * lam, dh = REF.dh * lam, A1 = Math.PI / 4 * (D1 * D1 - dh * dh), r1 = 0.45 * D1, u1 = w * r1;
  var kf = REF.kf / Math.pow(lam, 4), Ash = REF.A * n * n * lam * lam, cdisk = RHO_W * Math.pow(w, 3) * Math.pow(D / 2, 5);
  function Hth(Q) { return (SIGMA * u2 * u2 - u2 * (Q / A2) / tb2) / G; }
  function H(Q) { return Hth(Q) - kf * Q * Q - Ash * gShock((Qsf - Q) / Qsf); }
  function P(Q) { var ht = Hth(Q), QL = REF.QL * Qsf * Math.sqrt(Math.max(ht, 0.1) / (93 * n * n * lam * lam)); return RHO_W * G * (Q + QL) * ht + REF.Cdf * cdisk + REF.Pm * Math.pow(n, 1.5) * lam * lam * lam + REF.Rrec * cdisk * Math.pow(Math.max(0, 1 - Q / Qsf), 1.5); }
  function eta(Q) { return Q > 0 ? Math.max(0, RHO_W * G * Q * H(Q) / P(Q)) : 0; }
  function npsh3(Q) { var c1 = Q / A1, w1s = c1 * c1 + u1 * u1, x = Q / Qsf; return (1.1 * c1 * c1 + 0.22 * w1s) / (2 * G) * (1 + 0.3 * Math.pow(Math.max(0, 0.6 - x) / 0.6, 2)); }
  // BEP por sección dorada
  var a = 0.2 * Qsf, b = 1.6 * Qsf, gr = 0.618034;
  for (var i = 0; i < 60; i++) { var c = b - gr * (b - a), d = a + gr * (b - a); if (eta(c) > eta(d)) b = d; else a = c; }
  var qB = 0.5 * (a + b);
  var qZ = bisect(function (q) { return H(q); }, Qsf * 0.5, Qsf * 3);
  return { N: N, D: D, cas: cas, lam: lam, w: w, n: n, Qsf: Qsf, u2: u2, u1: u1, A1: A1, A2: A2, tb2: tb2, r1: r1, r2: D / 2, D1: D1, dh: dh, b2: b2,
    Hth: Hth, H: H, P: P, eta: eta, npsh3: npsh3, qB: qB, hB: H(qB), eB: eta(qB), qZero: qZ, beta1B: Math.atan((Qsf / A1) / u1) * 180 / Math.PI };
}
/* ---------- corrección por viscosidad: ANSI/HI 9.6.7 ---------- */
function hiCorr(pw, nuCst) {
  // forma SI de la norma: Q en m³/h, H en m, ν en cSt, N en rpm (la de EE. UU., con GPM y pie, lleva 26,6)
  var Qh = pw.qB * 3600, Hm = pw.hB;
  var B = 16.5 * Math.sqrt(Math.max(nuCst, 0.01)) * Math.pow(Hm, 0.0625) / (Math.pow(Qh, 0.375) * Math.pow(pw.N, 0.25));
  if (B <= 1) return { B: B, CQ: 1, CHb: 1, Ce: 1, on: false, valid: true, CH: function () { return 1; } };
  var Bc = Math.min(B, 40), CQ = Math.pow(2.71, -0.165 * Math.pow(Math.log10(Bc), 3.15)), Ce = Math.pow(Bc, -0.0547 * Math.pow(Bc, 0.69));
  return { B: B, CQ: CQ, CHb: CQ, Ce: Ce, on: true, valid: B < 40, CH: function (Qw) { return 1 - (1 - CQ) * Math.pow(Math.max(Qw, 0) / pw.qB, 0.75); } };
}
/* ---------- bomba con el fluido del proceso ---------- */
function pumpF(pw, P, hi) {
  var rr = P.rho / RHO_W;
  return { pw: pw, hi: hi,
    H: function (Q) { var qw = Q / hi.CQ; return hi.CH(qw) * pw.H(qw); },
    eta: function (Q) { return hi.Ce * pw.eta(Q / hi.CQ); },
    P: function (Q) { var qw = Q / hi.CQ; return rr * hi.CQ * hi.CH(qw) / hi.Ce * pw.P(qw); },
    npsh3: function (Q) { return pw.npsh3(Q / hi.CQ); },
    qB: pw.qB * hi.CQ, hB: pw.hB * hi.CHb, eB: pw.eB * hi.Ce, qEnd: 1.3 * pw.qB * hi.CQ, qZero: pw.qZero * hi.CQ };
}
// caída de cabeza por cavitación: 3 % cuando NPSHa = NPSH3 (definición del ensayo)
function cavDrop(ratio) { if (!(ratio > 0)) return 1; if (ratio >= 1) return 0.03 * Math.exp(-(ratio - 1) * 7); return Math.min(1, 0.03 + 0.97 * Math.pow(1 - ratio, 0.8)); }

/* ---------- sistema ---------- */
function setupSystem(s, P, Patm) {
  var rg = P.rho * G, Qd = Math.pow(10, s.lQd) / 3600;
  var Hst = (s.zd - s.zs) + (s.P2 - s.P1) * 1000 / rg;
  var kS = s.hfs / (Qd * Qd), kD = (s.hfd + s.hv) / (Qd * Qd);
  return { Qd: Qd, Hst: Hst, kS: kS, kD: kD, rg: rg,
    H: function (Q) { return Hst + (kS + kD) * Q * Q; },
    npsha: function (Q) { return (Patm + s.P1 - P.Pv) * 1000 / rg + s.zs - kS * Q * Q; } };
}
function perPump(arr, Q) { return arr === 'paralelo' ? Q / 2 : Q; }
function setHead(pf, sys, arr, Q, cav) {
  var q1 = perPump(arr, Q), h1 = pf.H(q1);
  var dr = cav ? cavDrop(sys.npsha(Q) / pf.npsh3(q1)) : 0;
  if (arr === 'serie') return h1 * (1 - dr) + h1;
  return h1 * (1 - dr);
}
function solveOp(pf, sys, arr) {
  var f = function (Q) { return setHead(pf, sys, arr, Q, true) - sys.H(Q); };
  if (f(1e-7) <= 0) return null;
  var hi = (arr === 'paralelo' ? 2 : 1) * pf.qZero * 1.02;
  if (f(hi) > 0) hi *= 2;
  var Q = bisect(f, 1e-7, hi);
  return { Q: Q, H: sys.H(Q), q1: perPump(arr, Q), h1: arr === 'serie' ? sys.H(Q) / 2 : sys.H(Q) };
}
// el tamaño IEC más pequeño que, con el factor de la altitud, da por lo menos Pmax
/* la regla del margen de NPSH del libro (sección 11.9, ecuación 11.17, el mínimo de Gülich): el NPSH disponible tiene que ser por lo
   menos el mayor entre 1,25 NPSH3 y NPSH3 + 0,6 m; vale con el ojo del impulsor bajo 10 m/s (20 con hidrocarburos) */
// un tamaño de motor con sus decimales: 0,18, 3,0, 18,5, 11
function fmtMot(m) { return fmtN(m, m < 1 ? 2 : m < 10 || Math.round(m) !== m ? 1 : 0); }
function margenNPSH(n3) { return Math.max(1.25 * n3, n3 + 0.6); }
function motorPick(Pmax, fAlt) { for (var i = 0; i < IEC_MOTORS.length; i++) if (IEC_MOTORS[i] * fAlt >= Pmax - 1e-9) return IEC_MOTORS[i]; return null; }

/* ---------- triángulos de velocidad y presiones internas ---------- */
function triangles(pw, Qw, H) {
  var c1 = Qw / pw.A1, u1 = pw.u1, w1 = Math.sqrt(c1 * c1 + u1 * u1), b1 = Math.atan2(c1, u1) * 180 / Math.PI;
  var cm2 = Qw / pw.A2, u2 = pw.u2, cu2 = SIGMA * u2 - cm2 / pw.tb2, cu2inf = u2 - cm2 / pw.tb2, wu2 = u2 - cu2;
  var w2 = Math.sqrt(cm2 * cm2 + wu2 * wu2), c2 = Math.sqrt(cm2 * cm2 + cu2 * cu2), Hth = u2 * cu2 / G;
  return { c1: c1, u1: u1, w1: w1, beta1: b1, beta1B: pw.beta1B, inc: pw.beta1B - b1, cm2: cm2, u2: u2, cu2: cu2, cu2inf: cu2inf, wu2: wu2, w2: w2, c2: c2,
    beta2: Math.atan2(cm2, wu2) * 180 / Math.PI, beta2B: REF.beta2, alpha2: Math.atan2(cm2, cu2) * 180 / Math.PI, Hth: Hth, etah: H / Hth, slip: SIGMA };
}
function innerPressures(pw, tri, H, npsha, npsh3, P, cas, q1) {
  var rg = P.rho * G, pv = P.Pv * 1000 / rg;
  var As = Math.PI / 4 * Math.pow(cas.nozS / 1000, 2), Ad = Math.PI / 4 * Math.pow(cas.nozD / 1000, 2);
  var vs = q1 / As, vd = q1 / Ad, vhs = vs * vs / (2 * G), vhd = vd * vd / (2 * G);
  var p0 = npsha + pv - vhs;
  var p1 = p0 + vhs - (1.05 * tri.c1 * tri.c1) / (2 * G);
  var npshi = 1.3 * npsh3, pmin = Math.min(pv + (npsha - npshi), p1 - 0.05);
  var dimp = (tri.u2 * tri.u2 - tri.u1 * tri.u1 + tri.w1 * tri.w1 - tri.w2 * tri.w2) / (2 * G) - 0.5 * (tri.Hth - H);
  var p2 = p1 + dimp, p4 = p0 + H + vhs - vhd, p3 = p2 + 0.7 * (p4 - p2);
  return { pv: pv, vs: vs, vd: vd, npshi: npshi, pts: [
    { k: 'Brida de succión', x: 0, p: p0 }, { k: 'Ojo del impulsor', x: 1, p: p1 }, { k: 'Borde de ataque del álabe', x: 1.3, p: pmin },
    { k: 'Salida del impulsor', x: 2.2, p: p2 }, { k: 'Voluta', x: 3.1, p: p3 }, { k: 'Brida de descarga', x: 4, p: p4 }] };
}

/* ---------- cálculo completo ---------- */
function compute(s, lite) {
  var fl = byId(FLUIDS, s.fluid), T = fl.T ? Math.max(fl.T[0], Math.min(fl.T[1], s.T)) : s.T;
  var P = fl.props(T, s); P.nu = P.mu / P.rho;
  var cas = byId(CASINGS, s.casing), Dmax = REF.D2max * cas.lam, Dmin = 0.75 * Dmax, D = Math.max(Dmin, Math.min(Dmax, s.D / 1000));
  var N = s.N0 * s.vfd / 100, Patm = patmKPa(s.alt);
  var pw = pumpW(N, D, cas), hi = hiCorr(pw, P.nu * 1e6), pf = pumpF(pw, P, hi);
  var sys = setupSystem(s, P, Patm), arr = s.arr;
  var op = solveOp(pf, sys, arr);
  var R = { s: s, fl: fl, T: T, P: P, cas: cas, D: D, Dmin: Dmin, Dmax: Dmax, N: N, Patm: Patm, pw: pw, hi: hi, pf: pf, sys: sys, arr: arr, op: op, rg: P.rho * G };
  if (op) {
    var q1 = op.q1, h1 = pf.H(q1), qw = q1 / hi.CQ;
    R.eta = pf.eta(q1); R.x = q1 / pf.qB; R.Pshaft1 = pf.P(q1) / 1000; R.nP = arr === 'una' ? 1 : 2; R.Pshaft = R.Pshaft1 * R.nP;
    R.Phyd = R.rg * op.Q * op.H / 1000;
    R.npsha = sys.npsha(op.Q); R.npsh3 = pf.npsh3(q1); R.npshi = 1.3 * R.npsh3; R.margin = R.npsha - R.npsh3;
    // la regla del margen del libro (sección 11.9, ecuación 11.17, Gülich): el mayor entre 1,25 NPSH3 y NPSH3 + 0,6 m
    R.npshReq = margenNPSH(R.npsh3);
    R.uOjo = pw.w * pw.D1 / 2; R.uOjoMax = fl.id === 'aceite' ? 20 : 10;
    // las primeras burbujas, según el libro, con un NPSH entre 4 y 6 veces el NPSH3; el dibujo (las presiones de
    // innerPressures, el lienzo y la isométrica) las hace nacer bajo 1,3 NPSH3 (R.npshi), una regla del explorador
    R.npshB = 4 * R.npsh3;
    R.drop = cavDrop(R.npsha / R.npsh3);
    R.tri = triangles(pw, qw, pw.H(qw));
    R.press = innerPressures(pw, R.tri, h1 * (1 - R.drop), R.npsha, R.npsh3, P, cas, q1);
    R.beyond = q1 > pf.qEnd;
  }
  // motor: potencia máxima en la curva publicada (no sobrecargable) con factor de servicio
  var pmax = 0; for (var i = 0; i <= 60; i++) pmax = Math.max(pmax, pf.P(pf.qEnd * i / 60) / 1000);
  R.fAlt = factorAltitud(s.alt, s.aire);
  // el mínimo que pide la regla del libro (sección 11.16.1): el menor motor IEC que, reducido por la altitud, cubre la
  // potencia máxima de la curva. El motor instalado es un dato del sistema (s.imotor, su lugar en la serie IEC; el caso
  // lleva el de 3,0 kW, como el libro): la potencia eléctrica y la eficiencia del motor salen de él. Sin dato, el mínimo.
  R.PmaxCurve = pmax; R.motorMin = motorPick(pmax, R.fAlt);
  var im = s.imotor == null ? (R.motorMin ? IEC_MOTORS.indexOf(R.motorMin) : IEC_MOTORS.length - 1) : Math.max(0, Math.min(IEC_MOTORS.length - 1, Math.round(s.imotor)));
  R.motor = IEC_MOTORS[im];
  R.motorSitio = R.motor * R.fAlt; R.reserva = R.motorSitio * s.FS; R.motorOk = R.motorSitio >= pmax - 1e-9;
  R.motorPunto = op ? R.motorSitio >= R.Pshaft1 - 1e-9 : true;
  R.etaM = etaMotor(R.motor); R.Pelec = op ? R.Pshaft / R.etaM : 0;
  // con dos bombas en paralelo, la que queda sola si la otra se apaga (secciones 11.8 y 11.16.11)
  R.sola = arr === 'paralelo' ? solveOp(pf, sys, 'una') : null;
  // velocidad específica en el BEP (agua)
  R.nq = N * Math.sqrt(pw.qB) / Math.pow(pw.hB, 0.75); R.NsUS = N * Math.sqrt(pw.qB * 15850.32) / Math.pow(pw.hB * 3.28084, 0.75);
  R.regul = lite ? null : regulation(s, P, cas, sys, Patm, arr);
  R.arrs = lite ? null : ['una', 'paralelo', 'serie'].map(function (a) { return { a: a, op: solveOp(pf, sys, a) }; });
  R.warn = diagnose(R);
  return R;
}
/* tres maneras de entregar el caudal requerido Q_d: válvula, variador, recorte */
function regulation(s, P, cas, sys, Patm, arr) {
  var Dmax = REF.D2max * cas.lam, Dmin = 0.75 * Dmax, D = Math.max(Dmin, Math.min(Dmax, s.D / 1000));
  var mk = function (N, Dd) { var pw = pumpW(N, Dd, cas); return pumpF(pw, P, hiCorr(pw, P.nu * 1e6)); };
  var base = mk(s.N0, D);
  function at(Q) {
    var q1 = perPump(arr, Q), Hs = sys.H(Q), n = arr === 'una' ? 1 : 2, out = { Q: Q, Hs: Hs };
    var Hp = setHead(base, sys, arr, Q, false);
    out.thr = Hp >= Hs ? { P: n * base.P(q1) / 1000, dH: Hp - Hs, eta: base.eta(q1) } : null;
    // variador: velocidad que pone la curva de la bomba sobre el sistema
    var f = function (r) { return setHead(mk(s.N0 * r, D), sys, arr, Q, false) - Hs; };
    if (f(1.1) > 0 && f(0.2) < 0) { var r = bisect(f, 0.2, 1.1, 40), pv = mk(s.N0 * r, D); out.vfd = { P: n * pv.P(q1) / 1000, n: r, eta: pv.eta(q1) }; }
    // recorte del impulsor a plena velocidad
    var g = function (Dd) { return setHead(mk(s.N0, Dd), sys, arr, Q, false) - Hs; };
    if (g(Dmax) > 0 && g(Dmin) < 0) { var Dd = bisect(g, Dmin, Dmax, 40), pt = mk(s.N0, Dd); out.trim = { P: n * pt.P(q1) / 1000, D: Dd, eta: pt.eta(q1) }; }
    else if (g(Dmin) >= 0) out.trimMin = true;
    return out;
  }
  var Qd = sys.Qd, pts = [];
  for (var i = 0; i <= 24; i++) pts.push(at(Qd * (0.4 + 0.8 * i / 24)));
  return { at: at(Qd), pts: pts };
}

/* ---------- diagnóstico, con las reglas del capítulo 11 del libro ---------- */
function diagnose(R) {
  var w = [], s = R.s, pf = R.pf;
  function add(sev, t) { w.push({ sev: sev, t: t }); }
  if (!R.op && setHead(pf, R.sys, R.arr, 1e-7, false) > R.sys.Hst) { add('c', 'La cavitación es tan fuerte que la bomba no levanta la cabeza estática: a caudal casi nulo el NPSH disponible (' + fmtN(R.sys.npsha(0), 2) + ' m) no alcanza el NPSH3 (' + fmtN(pf.npsh3(1e-6), 2) + ' m). Suba el tanque de succión o enfríe el líquido (sección 11.9 del libro).'); return w; }
  if (!R.op) { add('c', 'No hay punto de operación: a caudal cero la bomba da ' + fmtN(setHead(pf, R.sys, R.arr, 1e-7, false), 1) + ' m y la línea pide ' + fmtN(R.sys.Hst, 1) + ' m de cabeza estática. Suba la velocidad, ponga un impulsor mayor o dos bombas en serie (secciones 11.6 y 11.8 del libro).'); return w; }
  if (R.hi.on && !R.hi.valid) add('c', 'Con B = ' + fmtN(R.hi.B, 1) + ', mayor que 40, el método de ANSI/HI 9.6.7 deja de servir: conviene una bomba de desplazamiento positivo (sección 11.16.16 del libro, La corrección por viscosidad).');
  if (R.npsha < R.npsh3) add('c', 'Cavita: el NPSH disponible (' + fmtN(R.npsha, 2) + ' m) no llega al NPSH3 (' + fmtN(R.npsh3, 2) + ' m), la cabeza cae ' + fmtN(100 * R.drop, 0) + ' % y el metal de los álabes se pica. Suba el tanque, acorte la succión, enfríe el líquido o baje la velocidad (sección 11.9 del libro).');
  else if (R.npsha < R.npshReq) add('w', 'Falta margen de NPSH: el libro pide por lo menos el mayor entre 1,25 NPSH3 y NPSH3 + 0,6 m, ' + fmtN(R.npshReq, 2) + ' m, y la succión da ' + fmtN(R.npsha, 2) + ' m (sección 11.9, ecuación 11.17).');
  else if (R.npsha < R.npshB) add('ok', 'Cumple la regla del margen, pero con menos de 4 veces el NPSH3 (' + fmtN(R.npshB, 2) + ' m) ya puede haber burbujas en los álabes: en un diseño normal, dice el libro, las primeras aparecen entre 4 y 6 veces el NPSH3 (sección 11.9).');
  if (R.npsha >= R.npsh3 && R.uOjo > R.uOjoMax) add('ok', 'El ojo del impulsor gira a ' + fmtN(R.uOjo, 1) + ' m/s, más de los ' + R.uOjoMax + ' m/s hasta los que vale la regla del margen' + (R.uOjoMax > 10 ? ' con hidrocarburos' : '') + ': el libro pide un margen mayor (sección 11.16.12, Los márgenes de NPSH).');
  if (R.beyond) add('c', 'El punto cae más allá del final de la curva publicada, al ' + fmtN(100 * R.x, 0) + ' % del BEP: ruido, vibración y riesgo de cavitación. Agregue resistencia en la descarga o escoja una bomba mayor (sección 11.5 del libro).');
  else if (R.x < 0.7 || R.x > 1.1) add('w', 'La bomba trabaja al ' + fmtN(100 * R.x, 0) + ' % del caudal de su BEP, fuera de la ventana entre el 70 y el 110 % de la tabla 11.8 del libro' + (R.x < 0.7 ? ': recirculación, empuje radial y calentamiento.' : ': el NPSH3 sube y la bomba se acerca al final de su curva.'));
  if (R.x < 0.45) add('w', 'Caudal muy bajo: con menos del 45 % del BEP hay recirculación en la entrada y en la salida del impulsor, que el libro ubica por debajo de entre el 40 y el 75 % (sección 11.16.7, Las ventanas de operación).');
  if (R.sola && R.sola.q1 / pf.qB > 1.2) add('w', 'Si una de las dos bombas se apaga, la otra queda sola al ' + fmtN(100 * R.sola.q1 / pf.qB, 0) + ' % de su BEP, más del 120 % que acepta el libro: puede cavitar (sección 11.16.11, Los límites de la serie y del paralelo).');
  if (R.hi.on && R.hi.valid) add(R.hi.Ce < 0.97 ? 'w' : 'ok', 'Líquido viscoso (ν = ' + fmtN(R.P.nu * 1e6, 1) + ' cSt, B = ' + fmtN(R.hi.B, 2) + '): con ANSI/HI 9.6.7 el caudal se multiplica por ' + fmtN(R.hi.CQ, 3) + ', la cabeza en el BEP por ' + fmtN(R.hi.CHb, 3) + ' y la eficiencia por ' + fmtN(R.hi.Ce, 3) + (R.hi.Ce < 0.7 ? '; con un factor de eficiencia bajo 0,7 vale la pena cotizar una de desplazamiento positivo' : '') + ' (sección 11.10 del libro).');
  if (s.vfd > 100) add('w', 'La bomba gira más rápido que la velocidad nominal del motor (' + fmtN(s.vfd, 0) + ' %): revise con el fabricante la velocidad máxima de la bomba y la potencia del motor.');
  if (R.motorMin === null) add('c', 'No hay motor de la tabla IEC que dé ' + fmtN(R.PmaxCurve, 1) + ' kW a ' + fmtN(s.alt, 0) + ' m de altitud.');
  else if (!R.motorPunto) add('c', 'El motor instalado, de ' + fmtMot(R.motor) + ' kW, da ' + fmtN(R.motorSitio, 2) + ' kW a ' + fmtN(s.alt, 0) + ' m y la bomba pide ' + fmtN(R.Pshaft1, 2) + ' kW en el punto: se sobrecarga. La regla del libro pide por lo menos el de ' + fmtMot(R.motorMin) + ' kW (sección 11.16.1, El motor).');
  else if (!R.motorOk) add('w', 'El motor instalado, de ' + fmtMot(R.motor) + ' kW, cubre el punto pero no la potencia máxima de la curva: da ' + fmtN(R.motorSitio, 2) + ' kW a ' + fmtN(s.alt, 0) + ' m y la curva llega a ' + fmtN(R.PmaxCurve, 2) + ' kW. Si el punto se corre, se sobrecarga; la regla del libro pide por lo menos el de ' + fmtMot(R.motorMin) + ' kW (sección 11.16.1, El motor).');
  if (R.D < 0.8 * R.Dmax - 1e-9 && R.nq < 40) add('w', 'El impulsor está recortado al ' + fmtN(100 * R.D / R.Dmax, 0) + ' % del máximo; con n_q bajo 40 el libro no recomienda bajar del 80 a 85 % (sección 11.16.9, El recorte del impulsor): la entrada queda grande para el caudal y la bomba recircula.');
  if (Math.abs(R.D - R.Dmax) < 1e-4 && !R.beyond) add('ok', 'El impulsor está en el diámetro máximo de la carcasa: no queda margen para crecer si sube la demanda.');
  if (!w.some(function (x) { return x.sev !== 'ok'; })) add('ok', 'Selección sana: el punto cae en la ventana del BEP, el NPSH cumple la regla del margen del libro y el motor instalado cubre la potencia máxima de la curva a esta altitud, con el factor de servicio de reserva (sección 11.13).');
  return w;
}

/* El caso del explorador, el mismo del capítulo 11 del libro (tabla 11.1): la línea de agua de servicios en Bogotá con
   la 2×3‑8 a 1750 r/min y su impulsor de 190 mm. El aire alrededor del motor, entre 30 y 40 °C, es el que el libro usa
   para revisar el motor en Bogotá (89 %). El margen de NPSH ya no es un dato: es la regla del libro. El motor instalado sí lo es (imotor, su lugar en la serie IEC):
   el caso lleva el de 3,0 kW, como el libro. Las tres claves de
   vista del explorador anterior (units, isl, grid) se quedan en BASE para la herramienta del libro que lee este archivo
   (herramientas/carta-bombas.mjs). */
var BASE = { casing: 'm', N0: 1750, vfd: 100, D: 190, arr: 'una', fluid: 'agua', T: 25, pMu: 4, cRho: 1000, cMuExp: -3, cPv: 2.3, lQd: Math.log10(25), zs: 2, zd: 12, P1: 0, P2: 0, hfs: 0.5, hfd: 5, hv: 0, alt: 2600, aire: 'tibio', FS: 1.15, imotor: IEC_MOTORS.indexOf(3), units: 'si', isl: true, grid: true };

/* Lo que lee el armazón. calcular() es compute() sin cambios; solo deja la regulación (las tres maneras de entregar
   el caudal de diseño, un segundo largo de cuentas) para cuando alguien la pide, con el mismo resultado, y la guarda
   por sistema para no rehacerla. Los arreglos sí van de una vez: son tres cruces. */
salida.Modelo = (function () {
  'use strict';
  var CASO = {};
  Object.keys(BASE).forEach(function (k) { if (k !== 'units' && k !== 'isl' && k !== 'grid') CASO[k] = BASE[k]; });
  var guardadas = {}, nGuardadas = 0;
  function regulacion(s, R) {
    var y = R.sys, k = [s.N0, s.D, s.casing, R.P.rho, R.P.nu, y.Qd, y.Hst, y.kS, y.kD, R.arr].join('|');
    if (!(k in guardadas)) {
      if (nGuardadas > 40) { guardadas = {}; nGuardadas = 0; }
      guardadas[k] = regulation(s, R.P, R.cas, R.sys, R.Patm, R.arr); nGuardadas++;
    }
    return guardadas[k];
  }
  function calcular(s) {
    var R = compute(s, true), reg;
    R.arrs = ['una', 'paralelo', 'serie'].map(function (a) { return { a: a, op: solveOp(R.pf, R.sys, a) }; });
    Object.defineProperty(R, 'regul', { configurable: true, enumerable: true,
      get: function () { if (reg === undefined) reg = regulacion(s, R); return reg; },
      set: function (v) { reg = v; } });
    return R;
  }
  return {
    BASE: BASE, CASO: CASO, calcular: calcular, compute: compute, regulation: regulation, diagnose: diagnose,
    FLUIDS: FLUIDS, CASINGS: CASINGS, REF: REF, G: G, RHO_W: RHO_W, SIGMA: SIGMA, IEC_MOTORS: IEC_MOTORS,
    byId: byId, bisect: bisect, pumpW: pumpW, pumpF: pumpF, hiCorr: hiCorr, solveOp: solveOp, setHead: setHead,
    cavDrop: cavDrop, patmKPa: patmKPa, margenNPSH: margenNPSH, motorPick: motorPick, etaMotor: etaMotor, factorAltitud: factorAltitud, ETA_MOTOR: ETA_MOTOR,
    ALT_MOTOR: ALT_MOTOR, AGUA: AGUA, waterPv: waterPv, waterRho: waterRho, waterMu: waterMu, fmtMu: fmtMu
  };
})();
export default salida.Modelo;
