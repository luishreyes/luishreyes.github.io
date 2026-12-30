const salida = {};
/* El modelo de la winterización: el del libro de operaciones unitarias (herramientas/filtros.py, sección 5, y el
   ejemplo 18.5 del capítulo 18). Los números por defecto son los del caso: 166 kg de aceite cada 8 h, enfriado a
   5 °C, 8 h de reposo y un filtro de placas de celulosa que pasa el lote en 2 h.
   El aceite es d-limoneno (Clará y coautores, 2009); el agua, IAPWS-95 a la presión de Bogotá (la tabla entre 0 y 40 °C
   que escribe filtros.py); el agua disuelta, el modelo de Li y Tamura en cinco puntos, interpolado en ln w contra 1/T;
   las placas, las hojas Seitz K y Seitz ZD de Pall. El agua libre (500 mg/kg) y lo que retiene la placa (100 g/m²)
   son ilustrativos en el libro. Este bloque no toca la página: la prueba de los números lo carga solo. */
salida.Modelo = (function () {
  'use strict';
  var G = 9.80665, BAR = 1e5, PLACA = 0.4 * 0.4;
  // [T °C, ρ kg/m³, μ Pa·s] del agua líquida a 73,7 kPa
  var AGUA = [[0,999.8290,1.791818e-03],[1,999.8879,1.731078e-03],[2,999.9291,1.673567e-03],[3,999.9534,1.619056e-03],[4,999.9612,1.567335e-03],[5,999.9531,1.518212e-03],[6,999.9294,1.471513e-03],[7,999.8908,1.427076e-03],[8,999.8377,1.384754e-03],[9,999.7703,1.344412e-03],[10,999.6893,1.305925e-03],[11,999.5948,1.269177e-03],[12,999.4873,1.234064e-03],[13,999.3670,1.200486e-03],[14,999.2344,1.168354e-03],[15,999.0897,1.137583e-03],[16,998.9332,1.108095e-03],[17,998.7652,1.079818e-03],[18,998.5859,1.052685e-03],[19,998.3956,1.026633e-03],[20,998.1945,1.001605e-03],[21,997.9829,9.775446e-04],[22,997.7609,9.544026e-04],[23,997.5289,9.321313e-04],[24,997.2869,9.106864e-04],[25,997.0352,8.900263e-04],[26,996.7739,8.701124e-04],[27,996.5034,8.509082e-04],[28,996.2236,8.323796e-04],[29,995.9348,8.144943e-04],[30,995.6371,7.972224e-04],[31,995.3308,7.805353e-04],[32,995.0159,7.644064e-04],[33,994.6925,7.488104e-04],[34,994.3609,7.337237e-04],[35,994.0211,7.191238e-04],[36,993.6733,7.049896e-04],[37,993.3176,6.913011e-04],[38,992.9541,6.780393e-04],[39,992.5829,6.651863e-04],[40,992.2042,6.527253e-04]];
  var DISUELTA = [[5, 517], [10, 566], [20, 673], [25, 731], [35, 856]];   // mg de agua por kg de limoneno saturado
  var PALL = { 'K 900': 1700, 'K 250': 510, 'K 100': 146, 'EKS': 29 };     // L/(m²·min) de agua a 20 °C y 1 bar
  var ZD = { fino: 525, pulido: 850 };                                     // L/(m²·h), flujo recomendado
  var MU_W20 = AGUA[20][2];
  var CASO = {
    T: 5, Tllega: 20, kgh: 20.76244550342911, loteH: 8,                    // el enfriado y el lote
    reposo: 8, libre: 500, da: 2, db: 16.392631578041878, hd: 1,            // el reposo (db: la gota que deja el florentino)
    placas: 6, grado: 'K 250', cap: 100, tf: 2, dpAdm: 0.1                  // el filtro
  };
  // la torta, la segunda parte: el ensayo de Ruth (ejemplo 18.1), la ley de compresibilidad, la prensa del lodo
  // (ejemplos 18.2 y 18.3) y el tambor (ejemplo 18.4)
  var CASO_TORTA = {
    ensayo: 4, primero: false, muR: 'iapws',                                // el ensayo a 49,1 psi, sin su primer punto
    dpH: 338.5, cH: 23.5, tela: 1, mano: false,                             // el ensayo de hoja con la ley
    ntu: 25, acond: true, pT: 6, bC: 25, qB: 1, sL: 0.35, nC: 25, tM: 1,   // la prensa del lodo
    susp: 'carbonato', vel: Math.log10(0.2), phi: 0.30, vac: 20 * 3.38639, desc: 6   // el tambor: 5 min por vuelta, 20 inHg
  };
  for (var kt in CASO_TORTA) CASO[kt] = CASO_TORTA[kt];

  function agua(tc) {
    var i = Math.max(0, Math.min(AGUA.length - 2, Math.floor(tc))), a = AGUA[i], b = AGUA[i + 1], t = tc - a[0];
    return { rho: a[1] + (b[1] - a[1]) * t, mu: Math.exp(Math.log(a[2]) + (Math.log(b[2]) - Math.log(a[2])) * t) };
  }
  function limoneno(tc) { var T = tc + 273.15; return { rho: 1077.4 - 0.793 * T, mu: 0.017e-3 * Math.exp(1173 / T) }; }
  function tramo(tc) {
    var xs = DISUELTA.map(function (p) { return 1 / (p[0] + 273.15); }), x = 1 / (tc + 273.15);
    var n = xs.filter(function (xx) { return xx > x; }).length;
    var i = Math.max(0, Math.min(xs.length - 2, n - 1)), f = (x - xs[i]) / (xs[i + 1] - xs[i]);
    return { i: i, f: f, T1: DISUELTA[i][0], T2: DISUELTA[i + 1][0], w1: DISUELTA[i][1], w2: DISUELTA[i + 1][1],
      w: Math.exp(Math.log(DISUELTA[i][1]) + f * (Math.log(DISUELTA[i + 1][1]) - Math.log(DISUELTA[i][1]))) };
  }
  function disuelta(tc) { return tramo(tc).w; }
  // Fracción del agua libre (repartida pareja en ln d entre da y db) que llega al fondo: cada tamaño cae en la
  // fracción min[1, (d/dc)²]; con dc infinito (sin reposo) no cae nada.
  function eta(da, db, dc) {
    if (!(db > da)) return 0;
    if (!isFinite(dc)) return 0;
    var L = Math.log(db / da), c = Math.min(db, dc);
    var parte = c > da ? (c * c - da * da) / (2 * dc * dc) : 0;
    var entera = db > dc ? Math.log(db / Math.max(dc, da)) : 0;
    return (parte + entera) / L;
  }

  /* ================= La torta: herramientas/filtros.py, secciones 1 a 3 ================= */
  // 1. Los ensayos de Ruth (McCabe, tabla 29.1, en el ejemplo 18.1 del libro): carbonato de calcio en agua a 25 °C,
  // 440 cm² de tela y 23,5 g de sólido por litro de filtrado, a cinco presiones. El primer punto de cada ensayo queda
  // fuera del ajuste, como en filtros.py. La viscosidad es la del agua a 25 °C (IAPWS); McCabe usa 0,886 mPa·s.
  var PSI = 6894.757;
  var RUTH = {
    A: 440e-4, c: 23.5, mu: 0.000890022489077689, muMcCabe: 0.886e-3,
    psi: [6.7, 16.2, 28.2, 36.3, 49.1],
    t: [                                                                   // s, para V = 0,5; 1,0; … L
      [17.3, 41.3, 72.0, 108.3, 152.1, 201.7],
      [6.8, 19.0, 34.6, 53.4, 76.0, 102.0, 131.2, 163.0],
      [6.3, 14.0, 24.2, 37.0, 51.7, 69.0, 88.8, 110.0, 134.0, 160.0],
      [5.0, 11.5, 19.8, 30.1, 42.5, 56.8, 73.0, 91.2, 111.0, 133.0, 156.8, 182.5],
      [4.4, 9.5, 16.3, 24.6, 34.7, 46.1, 59.0, 73.6, 89.4, 107.3]
    ]
  };
  // la prensa de 20 marcos de 0,873 m² con que el ejemplo 18.1 escala la recta (Geankoplis, ej. 24.2-2), en 270 s
  var ESCALA = { marcos: 20, area: 0.873, t: 270 };
  function recta(xs, ys) {
    var n = xs.length, mx = 0, my = 0, sxx = 0, sxy = 0, ss = 0, se = 0, i;
    for (i = 0; i < n; i++) { mx += xs[i] / n; my += ys[i] / n; }
    for (i = 0; i < n; i++) { sxx += (xs[i] - mx) * (xs[i] - mx); sxy += (xs[i] - mx) * (ys[i] - my); }
    var m = sxy / sxx, b = my - m * mx;
    for (i = 0; i < n; i++) { ss += (ys[i] - my) * (ys[i] - my); se += Math.pow(ys[i] - (m * xs[i] + b), 2); }
    return { m: m, b: b, r2: ss ? 1 - se / ss : 1 };
  }
  // un ensayo: la recta de t/V contra V (s/m⁶ y s/m³), y de ahí α (ec. fil-ruth) y R_m
  function ensayo(i, primero, mu) {
    var dp = RUTH.psi[i] * PSI, ts = RUTH.t[i], V = [], tv = [];
    ts.forEach(function (t, k) { V.push(0.5e-3 * (k + 1)); tv.push(t / V[k]); });
    var desde = primero ? 0 : 1, f = recta(V.slice(desde), tv.slice(desde));
    return { i: i, psi: RUTH.psi[i], dp: dp, V: V, t: ts, tV: tv, desde: desde, m: f.m, b: f.b, r2: f.r2, mu: mu,
      alfa: 2 * dp * RUTH.A * RUTH.A * f.m / (mu * RUTH.c), Rm: dp * RUTH.A * f.b / mu };
  }
  // la ley de compresibilidad ajustada a los cinco ensayos (ec. fil-alfa): ln α contra ln Δp, con Δp en pascales;
  // y la R_m de la tela, una recta contra Δp. Se ajustan una vez, con los criterios de filtros.py.
  var LEY = (function () {
    var cs = RUTH.psi.map(function (_, i) { return ensayo(i, false, RUTH.mu); });
    var f = recta(cs.map(function (c) { return Math.log(c.dp); }), cs.map(function (c) { return Math.log(c.alfa); }));
    var g = recta(cs.map(function (c) { return c.dp; }), cs.map(function (c) { return c.Rm; }));
    return { corridas: cs, s: f.m, alfa0: Math.exp(f.b), r2: f.r2, alfaRef: Math.exp(f.b) * Math.pow(BAR, f.m), Rm: { m: g.m, b: g.b } };
  })();
  function azar(semilla) { var a = semilla >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function gauss(rnd) { return Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd()); }
  function ruthCaso(s) {
    var e = ensayo(s.ensayo, s.primero, s.muR === 'mccabe' ? RUTH.muMcCabe : RUTH.mu), n = e.V.length;
    var Vf = e.V[n - 1], Kp = 2 * e.m;
    e.Vf = Vf; e.tf = e.t[n - 1]; e.torta = Kp * Vf / (Kp * Vf + e.b);
    // el escalado del ejemplo 18.1: K_p entre (A₂/A)² y B entre A₂/A
    var k = ESCALA.marcos * ESCALA.area / RUTH.A, a2 = e.m / (k * k), b2 = e.b / k;
    e.escala = { k: k, a: a2, b: b2, V: (-b2 + Math.sqrt(b2 * b2 + 4 * a2 * ESCALA.t)) / (2 * a2) };
    return e;
  }
  // el ensayo de hoja con la ley (el recuadro «Pruebe» de la sección 18.3): la torta con α(Δp) de los cinco ensayos, la
  // tela con su R_m(Δp) por las veces de una tela usada; los puntos cada 0,5 L hasta 6 L, con 0,3 s de error al
  // cronometrar a mano (siempre el mismo, para que el mismo estado dé los mismos números)
  function hoja(s) {
    var A = RUTH.A, MU = RUTH.mu, dp = s.dpH * 1000, alfa = LEY.alfa0 * Math.pow(dp, LEY.s), rm = (LEY.Rm.m * dp + LEY.Rm.b) * s.tela, c = s.cH;
    var Kp = MU * alfa * c / (A * A * dp), B = MU * rm / (A * dp), rnd = azar(17), pts = [];
    for (var k = 1; k <= 12; k++) { var V = k * 0.5e-3, t = Kp / 2 * V * V + B * V; if (s.mano) t += 0.3 * gauss(rnd); pts.push([V * 1000, t, t / V / 1000]); }
    var fit = recta(pts.slice(1).map(function (p) { return p[0]; }), pts.slice(1).map(function (p) { return p[2]; }));
    var V6 = 6e-3, t6 = Kp / 2 * V6 * V6 + B * V6;
    return { dp: dp, alfa: alfa, rm: rm, c: c, Kp: Kp, B: B, pts: pts, fit: fit, t6: t6, tela6: B / (Kp * V6 + B),
      pend: Kp / 2 * 1e-6, ord: B * 1e-3,                                  // s/L² y s/L, sin el error del cronómetro
      alfaFit: 2 * A * A * dp * fit.m * 1e6 / (MU * c), rmFit: A * dp * fit.b * 1000 / MU,
      // los 6 L a otra presión, con la misma tela; con alfaFija, una torta que no se aprieta
      tEn: function (dpk, cc, alfaFija) {
        var d = dpk * 1000, al = alfaFija || LEY.alfa0 * Math.pow(d, LEY.s), r_ = (LEY.Rm.m * d + LEY.Rm.b) * s.tela;
        return MU * al * cc / (A * A * d) / 2 * V6 * V6 + MU * r_ / (A * d) * V6;
      } };
  }

  // 2. El lodo de alumbre y la prensa (ejemplos 18.2 y 18.3). El lodo sale del espesador del capítulo 17 a 15 g/L;
  // su resistencia (5 × 10¹³ m/kg sin acondicionar, diez veces menos con polímero, medidas a 0,5 bar) y la densidad
  // del sólido seco son ilustrativas en el libro; s = 0,35, la de los hidróxidos (Wakeman y Tarleton). El agua, a 15 °C.
  var LODO = { c: 15, rhoS: 2000, x: 0.30, alfaSin: 5e13, alfaCon: 5e12, pRef: 0.5 * BAR, Rm: 1e11, lado: 0.40, T: 15,
    dosis: 30, sstNtu: 1.3, pol: 1, Q: 25, giroMin: 0.1 };
  var TORTA_LODO = (function () {
    var w = agua(LODO.T), rhoT = 1 / (LODO.x / LODO.rhoS + (1 - LODO.x) / w.rho), seco = LODO.x * rhoT;
    var cF = LODO.c / (1 - LODO.c / LODO.rhoS), c = cF / (1 - (1 / LODO.x - 1) * cF / w.rho);   // ec. fil-c
    return { rho: w.rho, mu: w.mu, rhoT: rhoT, seco: seco, eps: 1 - seco / LODO.rhoS, cF: cF, c: c };
  })();
  function alfaLodo(dp, acond, s) { return (acond ? LODO.alfaCon : LODO.alfaSin) * Math.pow(dp / LODO.pRef, s); }
  function kgDia(ntu) { return (0.26 * LODO.dosis + LODO.sstNtu * ntu + LODO.pol) * LODO.Q * 24 / 1000; }   // ec. sed-lodo
  // el llenado de las cámaras: la bomba da su caudal hasta la presión de trabajo y después la presión se queda ahí
  // (filtros.py, llenado: 600 pasos de filtrado, cada uno resuelto por sustitución)
  function llenado(A, b, dpMax, qb, acond, s) {
    var T = TORTA_LODO, mu = T.mu, c = T.c, Wf = T.seco * b / 2, Vf = Wf * A / c, q = qb / 3600, n = 600, dV = Vf / n;
    var t = 0, tc = null, pts = [[0, 0, 0, qb]], k, p, qq;
    for (k = 0; k < n; k++) {
      var Vm = (k + 0.5) * dV;
      p = 1e4;
      for (var it = 0; it < 60; it++) p = mu * q * (alfaLodo(p, acond, s) * c * Vm / A + LODO.Rm) / A;
      if (p <= dpMax) qq = q;
      else { p = dpMax; qq = A * dpMax / (mu * (alfaLodo(dpMax, acond, s) * c * Vm / A + LODO.Rm)); if (tc === null) tc = t; }
      t += dV / qq;
      pts.push([t / 3600, (k + 1) * dV, p / BAR, qq * 3600]);
    }
    return { t: t / 3600, tc: (tc === null ? t : tc) / 3600, V: Vf, W: Wf, pts: pts, qFin: qq * 3600, pFin: p / BAR };
  }
  function prensa(s) {
    var T = TORTA_LODO, b = s.bC / 1000, dp = s.pT * BAR, A = s.nC * 2 * LODO.lado * LODO.lado;
    var kgCam = LODO.lado * LODO.lado * b * T.seco, kgCiclo = s.nC * kgCam, kgD = kgDia(s.ntu);
    var F = llenado(A, b, dp, s.qB, s.acond, s.sL);
    var ciclo = F.t + s.tM, porDia = Math.floor(24 / ciclo + 1e-9), pide = kgD / kgCiclo;
    var alfa = alfaLodo(dp, s.acond, s.sL), alfa0 = (s.acond ? LODO.alfaCon : LODO.alfaSin) / Math.pow(LODO.pRef, s.sL);
    // la primera fase con la ec. fil-caudal, como la escribe el ejemplo 18.3
    var vf = s.qB / 3600 / A, dpm = T.mu * vf * LODO.Rm, Kr = T.mu * vf * vf * T.c * alfa0, t1 = Math.pow(dp - dpm, 1 - s.sL) / Kr;
    // la segunda fase con la ec. fil-desde, desde el V₁ que dejó la bomba
    var V1 = s.qB / 3600 * t1, Kp2 = T.mu * alfa * T.c / (2 * A * A * dp), Bp = T.mu * LODO.Rm / (A * dp);
    var t2 = t1 + Kp2 * (F.V * F.V - V1 * V1) + Bp * (F.V - V1);
    // el ciclo óptimo por metro cuadrado de tela (ec. fil-optimo), con el tiempo muerto
    var B1 = T.mu * alfa * T.c / (2 * dp), B2 = T.mu * LODO.Rm / dp, tp = s.tM * 3600, v = Math.sqrt(tp / B1);
    var tfo = B1 * v * v + B2 * v, Wo = v * T.c;
    return { T: T, A: A, b: b, dp: dp, kgCam: kgCam, kgCiclo: kgCiclo, kgD: kgD, F: F, ciclo: ciclo, porDia: porDia, pide: pide,
      alfa: alfa, alfa0: alfa0, Vcam: LODO.lado * LODO.lado * b, Ltorta: kgD / T.seco * 1000,
      fase1: { vf: vf, dpm: dpm, Kr: Kr, t1: t1, V1: V1 }, fase2: { Kp2: Kp2, B: Bp, t: t2, tela: Bp * (F.V - V1) },
      optimo: { B1: B1, B2: B2, tp: tp, ts: tfo, tf: tfo / 3600, W: Wo, torta: Wo / T.seco * 1e3, camara: 2 * Wo / T.seco * 1e3, prod: Wo / ((tfo + tp) / 3600) },
      // a presión constante desde el principio, con la tela (filtros.py, prensa_presion_constante)
      tPc: function (pbar, acond, ss) {
        var d = pbar * BAR, a = alfaLodo(d, acond, ss), vv = T.seco * b / 2 / T.c;
        return (T.mu * a * T.c * vv * vv / (2 * d) + T.mu * LODO.Rm * vv / d) / 3600;
      } };
  }

  // 3. El tambor (ejemplo 18.4): el ejemplo 29.2 de McCabe con el carbonato, y el mismo tambor con el lodo del caso.
  // La tela se desprecia, como en el libro. El carbonato: 14,7 lb por pie cúbico de agua, 50 % de humedad en la
  // torta, 10 gal/min de suspensión, el agua a 20 °C con los números de McCabe (998,2 kg/m³ y 1,002 mPa·s), su α₀
  // pasado a pascales (el recuadro de la sección 18.3) y s = 0,26. La densidad de la torta seca del carbonato, que el
  // libro no da, sale de la misma cuenta del ejemplo 18.3 con la humedad de McCabe.
  var LB = 0.45359237, FT3 = Math.pow(0.3048, 3);
  var CACO3 = { cF: 14.7 * LB / FT3, rhoW: 998.2, mu: 1.002e-3, mw: 2, rhoS: 168.8 * LB / FT3, q: 10 * 3.785411784e-3 / 60,
    alfa0: 2.90e10 * (0.3048 / LB) / Math.pow(PSI / 144, 0.26), s: 0.26 };
  CACO3.c = CACO3.cF / (1 - (CACO3.mw - 1) * CACO3.cF / CACO3.rhoW);                      // ec. fil-c
  CACO3.ms = CACO3.q / (1 + CACO3.cF / CACO3.rhoS) * CACO3.cF;                             // kg/s de sólido
  CACO3.seco = (1 / CACO3.mw) / ((1 / CACO3.mw) / CACO3.rhoS + (1 - 1 / CACO3.mw) / CACO3.rhoW);
  var PATM = 73.7;                                                                          // kPa, Bogotá
  function tambor(s) {
    var dp = s.vac * 1000, phi = s.phi, rpm = Math.pow(10, s.vel), N = rpm / 60, lodo = s.susp === 'lodo';
    var c, alfa, mu, ms, seco;
    if (lodo) { c = TORTA_LODO.c; alfa = alfaLodo(dp, s.acond, s.sL); mu = TORTA_LODO.mu; ms = kgDia(s.ntu) / 86400; seco = TORTA_LODO.seco; }
    else { c = CACO3.c; alfa = CACO3.alfa0 * Math.pow(dp, CACO3.s); mu = CACO3.mu; ms = CACO3.ms; seco = CACO3.seco; }
    var flux = Math.sqrt(2 * c * dp * phi * N / (alfa * mu));                               // ec. fil-tambor
    var W = flux / N, L = W / seco, Lmin = s.desc / 1000, Wmin = seco * Lmin;
    var Nmin = 2 * c * dp * phi / (alfa * mu * Wmin * Wmin);                                 // ec. fil-vuelta
    return { lodo: lodo, dp: dp, phi: phi, rpm: rpm, N: N, c: c, alfa: alfa, mu: mu, ms: ms, seco: seco, flux: flux, A: ms / flux,
      W: W, L: L, Lmin: Lmin, Wmin: Wmin, Nmin: Nmin, rpmMin: Nmin * 60, tcMin: 1 / Nmin, sube: L >= Lmin - 1e-12,
      // espesor de la torta (m) en la fracción de vuelta fr desde que la tela entra en la suspensión
      espesor: function (fr) { var ts = Math.min(fr, phi) / N; return Math.sqrt(2 * c * dp * ts / (alfa * mu)) / seco; },
      // la torta por vuelta a otra velocidad (para la gráfica), con esta suspensión o con la otra
      LEn: function (rpmX, otra) {
        var lo = otra ? !lodo : lodo, cc = lo ? TORTA_LODO.c : CACO3.c, aa = lo ? alfaLodo(dp, s.acond, s.sL) : CACO3.alfa0 * Math.pow(dp, CACO3.s);
        var mm = lo ? TORTA_LODO.mu : CACO3.mu, ss = lo ? TORTA_LODO.seco : CACO3.seco, NN = rpmX / 60;
        return Math.sqrt(2 * cc * dp * phi * NN / (aa * mm)) / NN / ss;
      } };
  }

  function calcular(s) {
    var o = limoneno(s.T), w = agua(s.T), drho = w.rho - o.rho;
    var kg = s.kgh * s.loteH, V = kg / o.rho;                               // kg y m³ del lote
    var D = Math.pow(4 * V / (Math.PI * s.hd), 1 / 3), H = s.hd * D;
    var tr = s.reposo * 3600, da = s.da * 1e-6, db = s.db * 1e-6;
    function dcEn(h) { return h > 0 ? Math.sqrt(18 * o.mu * H / (G * drho * h * 3600)) : Infinity; }
    var dc = dcEn(s.reposo), et = eta(da, db, dc);
    var wLl = disuelta(s.Tllega), wT = disuelta(s.T);
    var sale = Math.max(0, wLl - wT), queda = Math.min(wT, wLl);
    var purga = s.libre * et, libreFiltro = s.libre - purga;
    var mgkg = libreFiltro + sale, g = mgkg * kg / 1000;
    var Q = V / (s.tf * 3600);
    var Rm = BAR / (MU_W20 * PALL[s.grado] / 60000);
    var A1 = o.mu * Rm * Q / (s.dpAdm * BAR);
    var A2 = [Q * 3.6e6 / ZD.pulido, Q * 3.6e6 / ZD.fino];
    var A3 = g / s.cap;
    var crit = [['caida', A1], ['flujo', A2[1]], ['agua', A3]].sort(function (a, b) { return b[1] - a[1]; });
    var Amax = crit[0][1];
    var A = s.placas * PLACA;
    return {
      s: s, o: o, w: w, drho: drho, kg: kg, V: V, D: D, H: H, tr: tr, da: da, db: db, dc: dc, eta: et,
      wLl: wLl, wT: wT, sale: sale, queda: queda, fracQueda: queda / wLl, gSale: sale * kg / 1000,
      muLl: limoneno(s.Tllega).mu,
      libre: s.libre, purga: purga, libreFiltro: libreFiltro, gPurga: purga * kg / 1000,
      mgkg: mgkg, g: g, Q: Q, Rm: Rm, A1: A1, A2: A2, A3: A3, Amax: Amax, decide: crit[0][0],
      nAgua: Math.ceil(A3 / PLACA - 1e-9), nReq: Math.ceil(Amax / PLACA - 1e-9),
      A: A, carga: g / (s.cap * A), dp: o.mu * Rm * Q / A / BAR,
      residuo: [0.0008 * kg, 0.014 * kg],
      v: function (d) { return G * drho * d * d / (18 * o.mu); },
      re: function (d) { return o.rho * (G * drho * d * d / (18 * o.mu)) * d / o.mu; },
      dcEn: dcEn,
      etaEn: function (h) { return eta(da, db, dcEn(h)); }
    };
  }
  // el resultado de todo el explorador: el de la winterización, tal cual, y la torta en cuatro partes
  function todo(s) {
    var r = calcular(s);
    r.ru = ruthCaso(s); r.ho = hoja(s); r.pr = prensa(s); r.ta = tambor(s);
    return r;
  }
  return { G: G, BAR: BAR, PLACA: PLACA, AGUA: AGUA, DISUELTA: DISUELTA, PALL: PALL, ZD: ZD, MU_W20: MU_W20, CASO: CASO,
    agua: agua, limoneno: limoneno, tramo: tramo, disuelta: disuelta, eta: eta, invierno: calcular, calcular: todo,
    PSI: PSI, RUTH: RUTH, ESCALA: ESCALA, LEY: LEY, LODO: LODO, TORTA_LODO: TORTA_LODO, CACO3: CACO3, PATM: PATM,
    recta: recta, ensayo: ensayo, ruthCaso: ruthCaso, hoja: hoja, alfaLodo: alfaLodo, kgDia: kgDia, llenado: llenado,
    prensa: prensa, tambor: tambor };
})();
export default salida.Modelo;
