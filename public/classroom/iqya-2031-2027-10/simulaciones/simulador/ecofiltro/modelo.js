const salida = {};
/* El modelo del Simulador del ecofiltro, el mismo de la versión de 2026-20: el biopercolador E-101 con el modelo de la
   tesis de maestría de Jesús Rafael Acevedo Mastrogiacomo (Diks y Ottengraf, Monod integrada en la biopelícula), la
   hidráulica del V-101 y la planta en el tiempo de la actividad de clase. No toca la página. */
salida.Modelo = (function () {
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
function fmtPpm(p) { return p >= 100 ? fmtN(p, 0) : (p >= 10 ? fmtN(p, 1) : fmtN(p, 2)); }
function fmtPct(x) { var p = x * 100; return p >= 99.95 && p < 100 ? fmtN(p, 2) : fmtN(p, 1); }
function fmtG(gh) { return gh >= 100 ? fmtN(gh, 0) : fmtN(gh, 1); }
function nbU(t) { return t.replace(/(\d) (?=(%|°C|ppm|m³\/s|m³\/h|m³|m²|m\/s|m|Hz|kW|Pa|kPa|L\/min|L\/h|mg\/L|g\/L|g\/h|g\/min|kg\/d|cfm|s|h|min)(?![\p{L}\d]))/gu, '$1 '); }
function clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }
function lerp(a, b, t) { return a + (b - a) * t; }

/* ---------- constantes ---------- */
var RG = 8.314, TK = 298.15, PATM = 82600, MW = 34.08, MWSO4 = 96.06, CFM = 4.719474e-4;
function ppm2C(ppm) { return ppm * 1e-6 * PATM / (RG * TK); }
function C2ppm(C) { return C * RG * TK / PATM * 1e6; }
var GAS = { rho: PATM * 0.02897 / (RG * TK), mu: 1.845e-5, D: 2.023e-5 };   /* D del H₂S en aire a 25 °C y 82,6 kPa */
var LIQ = { rho: 997.04, mu: 8.9e-4, D: 1.980e-9 };
/* empaque de referencia: Mellapak 250Y, con la porosidad del capítulo 37 */
var PACK = { ap: 250, S: 0.017, theta: 45, eps: 0.98 };
var HENRY = 1 / 0.42477;       /* C_L/C_G en equilibrio a 25 °C, el inverso de la tabla 39 del ecofiltro */
var KIN = { kS: 2.4e-3, kM: 2.0e-5 };
/* ventilador: ΔP = c N² − b Q² (ajuste a los datos del fabricante, R² = 0,908); lecho: α Q + β Q² (Ergun, L = 6 m, A = 7,3 m²) */
var FAN = { c: 3125, b: 61, alpha: 101, beta: 153, fnom: 60, eta: 0.65 };
var REF = { L: 6, A: 7.3 };
var CRIT = 20;                 /* criterio interno a la salida del ecofiltro, ppm */

/* ---------- transferencia de masa ---------- */
/* Los coeficientes de la sección 39.9.9 del libro. Lado gas: el canal laminar entre dos láminas, Sh = 3,66 con el
   diámetro hidráulico 4ε/a_p (ec. 39.34). Lado líquido: una película de Nusselt que baja por la lámina inclinada y
   penetración con el tiempo en que recorre un lado de la corrugación, S/v_s (ec. 39.35). */
function transfer(m) {
  var uG = m.QG / m.A, uL = m.QL / m.A, sn = Math.sin(PACK.theta * Math.PI / 180);
  var Gam = LIQ.rho * uL / PACK.ap;
  var delta = uL > 0 ? Math.cbrt(3 * LIQ.mu * Gam / (LIQ.rho * LIQ.rho * 9.81 * sn)) : 0;
  var hL = PACK.ap * delta, vs = LIQ.rho * 9.81 * sn * delta * delta / (2 * LIQ.mu), tc = vs > 0 ? PACK.S / vs : Infinity;
  var dh = 4 * PACK.eps / PACK.ap, uGe = uG / (PACK.eps * (1 - hL) * sn), ReG = GAS.rho * uGe * dh / GAS.mu;
  var kG = 3.66 * GAS.D / dh;
  var kL = vs > 0 ? 2 * Math.sqrt(LIQ.D / (Math.PI * tc)) : 0;
  var KL = kL > 0 ? 1 / (1 / kL + HENRY / kG) : 0;
  var aw = PACK.ap * m.wet;
  return { KLa: KL * aw, KL: KL, kL: kL, kG: kG, aw: aw, hL: hL, delta: delta, Gam: Gam, vs: vs, tc: tc, dh: dh, uGe: uGe, ReG: ReG, uG: uG, uL: uL,
    fLiq: kL > 0 ? (1 / kL) / (1 / kL + HENRY / kG) : 1 };
}
function phiM(C, kM) { return Math.max(C - kM * Math.log1p(C / kM), 0); }
function rateR(C, m) { return m.act * KIN.kS * Math.sqrt(phiM(Math.max(C, 0), KIN.kM)); }

/* ---------- perfiles estacionarios ----------
   h = 0 abajo, donde entra el gas; h = L arriba, donde entra el riego.
   Gas:     (Q_G/A) dC_G/dh = −K_L a_w (H C_G − C_L)
   Líquido: −(Q_L/A) dC_L/dh = K_L a_w (H C_G − C_L) − k_S √(C_L − k_M ln(1 + C_L/k_M))
   Se resuelve por celdas, con barridos alternos del gas (hacia arriba) y del líquido (hacia abajo). El líquido que
   entra arriba es la mezcla del fondo, que devuelve la PS-101, con el agua de reposición. */
function profiles(m, N) {
  N = N || 120;
  var k = transfer(m), KLa = k.KLa, H = HENRY, dh = m.L / N;
  var aG = m.QG / (m.A * dh), aL = m.QL / (m.A * dh);
  var CG = new Float64Array(N), CL = new Float64Array(N), CLtop = 0, i, it;
  if (KLa <= 0 || m.QL <= 0 || m.QG <= 0) { for (i = 0; i < N; i++) CG[i] = m.Cin; return finish(m, k, CG, CL, 0, N); }
  for (it = 0; it < 600; it++) {
    var prev = m.Cin;
    for (i = 0; i < N; i++) { CG[i] = (aG * prev + KLa * CL[i]) / (aG + KLa * H); prev = CG[i]; }
    var up = CLtop, maxd = 0;
    for (i = N - 1; i >= 0; i--) {
      var c = CL[i];
      for (var n = 0; n < 50; n++) {
        var f = aL * (c - up) - KLa * (H * CG[i] - c) + rateR(c, m);
        var e = 1e-10 + 1e-6 * c;
        var df = aL + KLa + (rateR(c + e, m) - rateR(c, m)) / e;
        var cn = Math.max(c - f / df, 0);
        if (Math.abs(cn - c) < 1e-16 + 1e-12 * c) { c = cn; break; }
        c = cn;
      }
      maxd = Math.max(maxd, Math.abs(c - CL[i]));
      CL[i] = c; up = c;
    }
    var top = m.Qrec > 0 ? m.Qrec * CL[0] / (m.Qrec + m.Qmu) : 0, d2 = Math.abs(top - CLtop);
    CLtop = top;
    if (it > 3 && maxd < 1e-14 && d2 < 1e-14) break;
  }
  return finish(m, k, CG, CL, CLtop, N);
}
function finish(m, k, CG, CL, CLtop, N) {
  var Cout = CG[N - 1], rx = new Float64Array(N), tr = new Float64Array(N), rxTot = 0, zs = 0, zn = 0;
  for (var i = 0; i < N; i++) {
    rx[i] = rateR(CL[i], m);
    tr[i] = k.KLa * (HENRY * CG[i] - CL[i]);
    rxTot += rx[i] * m.A * m.L / N;
    if (CG[i] > 0) { zs += CL[i] / (HENRY * CG[i]); zn++; }
  }
  return { CG: CG, CL: CL, rx: rx, tr: tr, N: N, Cout: Cout, eff: m.Cin > 0 ? 1 - Cout / m.Cin : 0, J: m.QG * (m.Cin - Cout),
    rxTot: rxTot, CLtop: CLtop, CLbot: CL[0], k: k, sat: zn ? zs / zn : 0 };
}
/* techo de la transferencia: la remoción si la biopelícula consumiera al instante todo lo que se disuelve */
function ceiling(m) { var k = transfer(m); return 1 - Math.exp(-k.KLa * HENRY * m.L / (m.QG / m.A)); }

/* ---------- hidráulica del gas ---------- */
function bedCoef(L, A) { return { alpha: FAN.alpha * (L / REF.L) * (REF.A / A), beta: FAN.beta * (L / REF.L) * Math.pow(REF.A / A, 2) }; }
function fanQ(f, Kd, bc) { var N = f / FAN.fnom, a = FAN.b + bc.beta + Kd; return (-bc.alpha + Math.sqrt(bc.alpha * bc.alpha + 4 * a * FAN.c * N * N)) / (2 * a); }
function fanFor(Q, Kd, bc) { return FAN.fnom * Math.sqrt(((FAN.b + bc.beta + Kd) * Q * Q + bc.alpha * Q) / FAN.c); }
function fanDP(f, Q) { return FAN.c * Math.pow(f / FAN.fnom, 2) - FAN.b * Q * Q; }

/* ---------- química del lazo ---------- */
function pHof(ST, Na) {
  var Ka2 = Math.pow(10, -1.99), Kw = 1e-14, lo = -1, hi = 14;
  for (var i = 0; i < 90; i++) {
    var p = (lo + hi) / 2, Hh = Math.pow(10, -p), f = Hh + Na - ST * (Hh + 2 * Ka2) / (Hh + Ka2) - Kw / Hh;
    if (f > 0) lo = p; else hi = p;
  }
  return (lo + hi) / 2;
}
/* todo lo que se oxida a sulfato sale con la purga, que es igual al agua de reposición */
function sulfur(s, m, P) {
  var J = P.J, toSO4 = J * s.fso4 / 100, toS0 = J - toSO4, Qp = m.Qmu * 1000;
  var ST = Qp > 0 ? toSO4 / Qp : Infinity, alk = s.alk / 1000, naoh = 0;
  if (isFinite(ST)) {
    /* NaOH (mol por litro de purga) para llevar la purga al pH objetivo; se gasta solo si la neutralización está encendida */
    var Ka2 = Math.pow(10, -1.99), Hh = Math.pow(10, -s.pHset), Kw = 1e-14;
    naoh = Math.max(ST * (Hh + 2 * Ka2) / (Hh + Ka2) + Kw / Hh - Hh - alk, 0);
  }
  return { J: J, toSO4: toSO4, toS0: toS0, ST: ST, so4: ST * MWSO4 * 1000, pH: isFinite(ST) ? pHof(ST, alk + (s.neut ? naoh : 0)) : NaN,
    naoh: naoh * Qp * 40 * 86400 / 1000, s0: toS0 * 32.06 * 86400 / 1000, dis: P.CLbot * m.Qmu, Qp: Qp };
}

/* ---------- el caso completo ---------- */
function modelOf(s) {
  var A = s.A, L = s.L, Kd = Math.pow(10, s.lkd), bc = bedCoef(L, A), QG, f;
  if (s.fanMode === 'q') { QG = s.qset; f = fanFor(QG, Kd, bc); } else { f = s.f; QG = fanQ(f, Kd, bc); }
  var Qrec = s.qrec / 60000, Qmu = s.qmu / 3.6e6;
  return { A: A, L: L, QG: QG, f: f, Kd: Kd, bc: bc, Qrec: Qrec, Qmu: Qmu, QL: Qrec + Qmu, wet: s.wet / 100, act: s.act, Cin: ppm2C(s.cin) };
}
function compute(s, N) {
  var m = modelOf(s), P = profiles(m, N);
  var dPbed = m.bc.alpha * m.QG + m.bc.beta * m.QG * m.QG, dPduct = m.Kd * m.QG * m.QG, dPfan = fanDP(m.f, m.QG);
  var r = { s: s, m: m, P: P, k: P.k, Q: m.QG, cin: s.cin, cout: C2ppm(P.Cout), eff: P.eff, Jgh: P.J * MW * 3600,
    ceil: ceiling(m), dPbed: dPbed, dPduct: dPduct, dPfan: dPfan, f: m.f, N: m.f / FAN.fnom,
    power: m.QG * dPfan / FAN.eta / 1000, ebrt: m.A * m.L / m.QG, irr: m.QL / m.A * 3600 };
  r.S = sulfur(s, m, P);
  r.warn = diagnose(r);
  return r;
}

/* ---------- diagnóstico ---------- */
function diagnose(r) {
  var s = r.s, m = r.m, w = [];
  if (m.QL <= 0) w.push({ sev: 'c', t: 'Sin riego no hay película de líquido: el H₂S no tiene dónde disolverse y la biopelícula se seca. El ecofiltro deja de remover.' });
  else if (s.qrec <= 0 && s.qmu < 100) w.push({ sev: 'w', t: 'El riego es apenas un hilo de agua (' + fmtN(s.qmu, 0) + ' L/h): la película es tan delgada que el lado líquido casi no transfiere.' });
  if (s.act <= 0.02 && m.QL > 0) w.push({ sev: 'c', t: 'Sin bacterias que oxiden azufre el líquido de recirculación se satura de H₂S y deja de absorber: la remoción cae a ' + fmtPct(r.eff) + ' %.' });
  if (s.fanMode === 'q' && r.f > FAN.fnom + 0.01) w.push({ sev: 'c', t: 'El V-101 no da ' + fmtN(r.Q, 2) + ' m³/s contra este sistema ni a 60 Hz: haría falta ' + fmtN(r.f, 0) + ' Hz.' });
  if (r.cout > CRIT) w.push({ sev: 'w', t: 'Salen ' + fmtPpm(r.cout) + ' ppm, por encima del criterio interno de ' + CRIT + ' ppm a la salida del ecofiltro. El carbón activado tendría que quitar el resto.' });
  if (r.eff > 0.05 && r.eff > 0.9 * r.ceil) w.push({ sev: 'w', t: 'La remoción (' + fmtPct(r.eff) + ' %) está pegada al techo de la transferencia (' + fmtPct(r.ceil) + ' %): mejorar la biología ya casi no sirve; hace falta más contacto o más riego.' });
  if (s.wet < 60 && m.QL > 0) w.push({ sev: 'w', t: 'El aspersor moja solo el ' + fmtN(s.wet, 0) + ' % del empaque: el resto no transfiere y la biopelícula se seca.' });
  if (s.fanMode === 'f' && (r.N < 0.4 || r.N > 0.8)) w.push({ sev: 'w', t: 'El variador está a ' + fmtN(r.f, 1) + ' Hz (N = ' + fmtN(r.N, 2) + '), fuera del rango observado en la planta, entre 0,4 y 0,8 de la velocidad nominal.' });
  if (!isFinite(r.S.ST) && r.S.toSO4 > 0) w.push({ sev: 'c', t: 'Sin agua de reposición no hay purga: el sulfato se acumula en el lazo sin límite y el pH no llega a un estado estacionario.' });
  else if (isFinite(r.S.pH) && r.S.pH < 2 && r.S.toSO4 > 0) w.push({ sev: 'w', t: 'El pH de la purga quedaría en ' + fmtN(r.S.pH, 1) + ', por debajo de 2, el límite para el que se especificó el equipo. Neutralice en el TK-103 o aumente la reposición.' });
  if (r.ebrt < 10) w.push({ sev: 'w', t: 'El gas pasa solo ' + fmtN(r.ebrt, 1) + ' s en el lecho vacío: muy poco tiempo para un biopercolador.' });
  if (!w.length || w.every(function (x) { return x.sev === 'ok'; })) w.push({ sev: 'ok', t: 'Salen ' + fmtPpm(r.cout) + ' ppm: cumple el criterio interno de ' + CRIT + ' ppm sin depender del carbón activado.' });
  return w;
}

/* ---------- barridos para las gráficas ---------- */
/* valor de s[key] en [lo, hi] con el que la salida llega a target ppm.
   Devuelve { v } si hay cruce, { all: true } si todo el rango cumple y { none: true } si ninguno cumple. */
function solveFor(s, key, target, lo, hi, logScale, N) {
  var t = Object.assign({}, s), g = function (v) { t[key] = v; return C2ppm(profiles(modelOf(t), N || 60).Cout) - target; };
  var flo = g(lo), fhi = g(hi);
  if (flo <= 0 && fhi <= 0) return { all: true };
  if (flo > 0 && fhi > 0) return { none: true, best: Math.min(flo, fhi) + target };
  for (var i = 0; i < 36; i++) { var mid = logScale ? Math.sqrt(lo * hi) : (lo + hi) / 2, fm = g(mid); if ((fm > 0) === (flo > 0)) { lo = mid; flo = fm; } else hi = mid; }
  return { v: (lo + hi) / 2 };
}

/* ---------- utilidades y el caso del curso (de la interfaz de 2026-20) ---------- */
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function byId(arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return arr[0]; }
/* El sistema del curso: el ecofiltro con el caudal de la calibración de la tesis y la carga del balance de operación. */
var BASE = { cin: 450, fanMode: 'f', f: 45, qset: 1.2, lkd: Math.log10(900), L: 6, A: 7.3, qrec: 170.7, qmu: 240, wet: 100, alk: 0, neut: false, pHset: 6.5,
  act: 1, fso4: 100, labSO4: null, labPH: null, mol: true, prof: true, grid: true, view: 'eq' };
/* ---------- actividad de clase: la planta en el tiempo ----------
   El modelo de Jesús Rafael Acevedo Mastrogiacomo con el ecofiltro de este simulador. El gas se desprende del agua
   en el tanque de aquietamiento TA-101 a razón constante; lo que varía es cuánto H₂S trae. El V-101 lo extrae por el
   D-101, lo empuja por el ecofiltro E-101, el D-102 y el tanque de adsorción, y lo bota por la chimenea. Si extrae
   menos gas del que se desprende, el tanque sube de presión y el gas sale por las rendijas sin tratar; si extrae
   más, entra aire de afuera. Los ventiladores del biofiltro B-101 mueven un lazo interno fijo que vuelve al tanque.
   El gas es incompresible: las presiones del tren se apartan menos del 2 % de la atmosférica. */
var PLANT = {
  VT: 7000,                    /* m³ de gas en el tanque de aquietamiento */
  mdot: 1.0,                   /* kg/s de gas que se desprende del agua */
  lam: 1e-3,                   /* m³/(s·Pa): rendijas, compuertas y juntas del tanque */
  QE: 2.04,                    /* m³/s del lazo del biofiltro, con sus ventiladores fijos */
  kF: 2.8e-3 * 400 * 1 / 2,    /* k_F A_F L_F / 2 del biofiltro B-101, mol^½·m^-½/s… en la forma de la tesis */
  K: { clean: 900, dirty: 1800 },
  split: [0.4, 0.1, 0.5],      /* reparto supuesto de K: succión (ducto del tanque y D-101), ducto al E-101, D-102 con el tanque de adsorción y la chimenea */
  tauA: 60,                    /* s: los analizadores de H₂S */
  fmin: 20, fmax: 60,
  pSP: -50                     /* Pa: la succión que pide el límite de presión del tanque */
};
var QGEN = RG * TK / 0.02897 * PLANT.mdot;   /* P·Q del gas que se desprende, Pa·m³/s */

/* hidráulica cuasiestacionaria: el caudal del V-101 y la presión del tanque para una frecuencia y un K */
function plantHyd(f, K, Q0) {
  var bc = bedCoef(REF.L, REF.A), a = FAN.b + bc.beta + K, D = FAN.c * Math.pow(f / FAN.fnom, 2), lam = PLANT.lam;
  var PT = function (Q) { return (lam * PATM - Q + Math.sqrt(Math.pow(Q - lam * PATM, 2) + 4 * lam * QGEN)) / (2 * lam); };
  var phi = function (Q) { return a * Q * Q + bc.alpha * Q - (PT(Q) - PATM + D); };
  var lo = 0, hi = 4, Q = Q0 > 0 ? Q0 : 1;
  for (var i = 0; i < 60; i++) {
    var e = 1e-6, g = phi(Q), dg = (phi(Q + e) - g) / e, Qn = Q - g / dg;
    if (g > 0) hi = Math.min(hi, Q); else lo = Math.max(lo, Q);
    if (!(Qn > lo && Qn < hi)) Qn = (lo + hi) / 2;
    if (Math.abs(Qn - Q) < 1e-10) { Q = Qn; break; }
    Q = Qn;
  }
  var P = PT(Q), dP = P - PATM, dPfan = FAN.c * Math.pow(f / FAN.fnom, 2) - FAN.b * Q * Q;
  var bed = bc.alpha * Q + bc.beta * Q * Q, s = PLANT.split;
  return { f: f, Q: Q, PT: P, dP: dP, leak: lam * Math.max(0, dP), infil: lam * Math.max(0, -dP), gen: QGEN / P,
    dPfan: dPfan, bed: bed, K: K, kW: Q * dPfan / FAN.eta / 1000,
    nodes: [dP, dP - s[0] * K * Q * Q, dP - s[0] * K * Q * Q + dPfan, dP - (s[0] + s[1]) * K * Q * Q + dPfan, dP - (s[0] + s[1]) * K * Q * Q + dPfan - bed, 0] };
}

/* el ecofiltro, cuasiestacionario: remoción en una tabla de caudal y concentración de entrada, con el lecho, el riego
   y la biopelícula de la operación de referencia */
/* la tabla que da etaTable(), precalculada con la misma función (tarda unos 4 s en el navegador) */
var ETA = {"qs":[0.1,0.15,0.2,0.25,0.3,0.35,0.4,0.45,0.5,0.55,0.6,0.65,0.7,0.75,0.8,0.85,0.9,0.95,1,1.05,1.1,1.15,1.2,1.25,1.3,1.35,1.4,1.45,1.5,1.55,1.6,1.65,1.7,1.75,1.8,1.85,1.9,1.95,2,2.05,2.1,2.15,2.2,2.25,2.3],"cs":[1,1.2589254,1.5848932,1.9952623,2.5118864,3.1622777,3.9810717,5.0118723,6.3095734,7.9432823,10,12.589254,15.848932,19.952623,25.118864,31.622777,39.810717,50.118723,63.095734,79.432823,100,125.89254,158.48932,199.52623,251.18864,316.22777,398.10717,501.18723,630.95734,794.32823,1000,1258.9254,1584.8932,1995.2623,2511.8864,3162.2777,3981.0717],"t":[[0.99993,0.99993,0.999929,0.999928,0.999926,0.999924,0.999922,0.999919,0.999916,0.999911,0.999905,0.999897,0.999887,0.999875,0.999859,0.999839,0.999813,0.99978,0.999738,0.999684,0.999612,0.999516,0.999383,0.999196,0.998931,0.998555,0.998028,0.99731,0.996366,0.995169,0.993711,0.991998,0.990049,0.987892,0.985558,0.983082,0.980493],[0.999874,0.999874,0.999873,0.999872,0.999871,0.999869,0.999867,0.999865,0.999861,0.999857,0.999852,0.999845,0.999837,0.999826,0.999812,0.999794,0.999772,0.999744,0.999707,0.99966,0.999598,0.999514,0.999399,0.999239,0.999014,0.998698,0.998264,0.997682,0.996929,0.995987,0.994845,0.9935,0.991941,0.990139,0.98802,0.985404,0.981885],[0.99927,0.999269,0.999268,0.999267,0.999265,0.999263,0.999261,0.999257,0.999253,0.999248,0.999241,0.999232,0.999221,0.999206,0.999188,0.999164,0.999134,0.999095,0.999046,0.998982,0.998899,0.998788,0.998639,0.998436,0.998157,0.997775,0.997256,0.996559,0.995638,0.994436,0.992869,0.990801,0.987994,0.984017,0.978126,0.969141,0.955528],[0.997212,0.99721,0.997208,0.997205,0.997201,0.997197,0.997191,0.997184,0.997175,0.997163,0.997148,0.997129,0.997105,0.997073,0.997033,0.996981,0.996915,0.99683,0.996721,0.996579,0.996396,0.996157,0.995841,0.995422,0.994861,0.994105,0.993084,0.991701,0.98982,0.987241,0.983652,0.978571,0.971263,0.960709,0.945695,0.925104,0.898294],[0.992898,0.992894,0.99289,0.992883,0.992876,0.992866,0.992853,0.992838,0.992818,0.992792,0.992759,0.992717,0.992664,0.992595,0.992506,0.992392,0.992246,0.992058,0.991816,0.991504,0.991101,0.990577,0.989893,0.988995,0.987805,0.98622,0.98409,0.981209,0.977277,0.971866,0.96437,0.953985,0.93975,0.920713,0.896189,0.865977,0.830436],[0.985972,0.985965,0.985956,0.985944,0.98593,0.985911,0.985888,0.985858,0.98582,0.985772,0.98571,0.985631,0.98553,0.985399,0.985232,0.985017,0.984741,0.984386,0.983928,0.983339,0.982579,0.981596,0.980318,0.97865,0.976458,0.97356,0.969703,0.964541,0.957603,0.948271,0.935793,0.919351,0.898217,0.871946,0.840518,0.804367,0.764285],[0.976485,0.976473,0.976458,0.976439,0.976415,0.976385,0.976346,0.976297,0.976235,0.976156,0.976054,0.975925,0.975758,0.975545,0.97527,0.974917,0.974463,0.973879,0.973129,0.972163,0.97092,0.969316,0.967241,0.964547,0.961034,0.956435,0.950392,0.942443,0.932009,0.91842,0.900984,0.879114,0.852477,0.821102,0.785401,0.746097,0.704104],[0.964737,0.96472,0.964697,0.96467,0.964634,0.964589,0.964532,0.96446,0.964368,0.964251,0.964101,0.963909,0.963663,0.963347,0.962941,0.962419,0.961748,0.960886,0.959779,0.958357,0.95653,0.954181,0.951156,0.947253,0.942207,0.935675,0.927224,0.916331,0.902403,0.88484,0.863139,0.837006,0.806457,0.771838,0.733782,0.693109,0.65072],[0.951135,0.951111,0.95108,0.951042,0.950994,0.950932,0.950855,0.950756,0.95063,0.950469,0.950264,0.950002,0.949665,0.949233,0.948678,0.947965,0.947049,0.945872,0.944363,0.942429,0.93995,0.936775,0.932707,0.927495,0.920821,0.912288,0.901428,0.887716,0.87062,0.849681,0.824613,0.795386,0.76226,0.725766,0.686629,0.645676,0.603744],[0.936097,0.936066,0.936027,0.935978,0.935915,0.935836,0.935736,0.935608,0.935446,0.935239,0.934975,0.934636,0.934202,0.933645,0.93293,0.932011,0.930831,0.929318,0.92738,0.924901,0.921734,0.917695,0.912548,0.906004,0.897706,0.887234,0.87412,0.857884,0.838095,0.814455,0.786878,0.755531,0.720836,0.683416,0.64402,0.603437,0.562429],[0.920011,0.919973,0.919925,0.919864,0.919787,0.91969,0.919566,0.919409,0.919209,0.918953,0.918627,0.91821,0.917674,0.916988,0.916106,0.914974,0.913523,0.911663,0.909285,0.906251,0.902388,0.897481,0.891267,0.883426,0.873584,0.861319,0.846194,0.827798,0.80582,0.780113,0.75075,0.718042,0.682504,0.644799,0.605662,0.565831,0.52599],[0.903212,0.903166,0.903109,0.903037,0.902945,0.902829,0.902681,0.902494,0.902256,0.901952,0.901563,0.901066,0.900429,0.899611,0.898563,0.897217,0.895492,0.893286,0.890471,0.886887,0.88234,0.876591,0.869354,0.860295,0.849033,0.835167,0.818307,0.798127,0.774428,0.747195,0.716626,0.683123,0.647256,0.609694,0.57114,0.532276,0.493716],[0.885974,0.885922,0.885856,0.885772,0.885666,0.885531,0.88536,0.885143,0.884867,0.884515,0.884065,0.883489,0.882751,0.881805,0.880592,0.879036,0.877043,0.874499,0.871257,0.867142,0.861939,0.855393,0.847202,0.837025,0.824493,0.809235,0.790918,0.769301,0.74429,0.715976,0.684648,0.650769,0.61493,0.577792,0.540018,0.502234,0.464991],[0.868523,0.868464,0.868389,0.868294,0.868174,0.868021,0.867828,0.867582,0.867269,0.86687,0.866361,0.865708,0.864873,0.863802,0.862428,0.860669,0.858419,0.855549,0.8519,0.847281,0.841462,0.834174,0.825109,0.813929,0.800283,0.783839,0.764325,0.74158,0.715601,0.686561,0.654814,0.620862,0.585301,0.548768,0.511888,0.475233,0.439299],[0.851035,0.850969,0.850886,0.85078,0.850646,0.850477,0.850261,0.849988,0.84964,0.849196,0.848629,0.847904,0.846975,0.845784,0.844258,0.842305,0.839809,0.836631,0.832599,0.827508,0.821119,0.813152,0.8033,0.791234,0.776627,0.75919,0.738712,0.715104,0.688436,0.65895,0.627044,0.593238,0.558123,0.52231,0.486383,0.450866,0.416207],[0.833647,0.833574,0.833483,0.833367,0.83322,0.833035,0.832799,0.832499,0.832118,0.831631,0.83101,0.830215,0.829197,0.827893,0.826223,0.824087,0.82136,0.817894,0.813505,0.807979,0.801066,0.792487,0.781935,0.769097,0.753673,0.735419,0.714179,0.68993,0.662803,0.633088,0.601215,0.567712,0.533158,0.498132,0.463182,0.428789,0.395357],[0.816462,0.816384,0.816285,0.81616,0.816001,0.8158,0.815545,0.81522,0.814808,0.814281,0.813609,0.812748,0.811647,0.810237,0.808431,0.806124,0.803182,0.799448,0.79473,0.788805,0.78142,0.772293,0.761126,0.747622,0.731514,0.712597,0.69077,0.666064,0.638661,0.608887,0.577192,0.544102,0.510181,0.47598,0.442007,0.408708,0.376449],[0.799561,0.799477,0.79937,0.799236,0.799066,0.798851,0.798578,0.79823,0.797788,0.797224,0.796504,0.795583,0.794404,0.792894,0.790963,0.788496,0.785356,0.781375,0.776356,0.770069,0.76226,0.752648,0.740945,0.726875,0.7102,0.690757,0.668491,0.64348,0.615946,0.586243,0.554832,0.522233,0.48899,0.455627,0.422619,0.390375,0.35923],[0.782999,0.782909,0.782797,0.782654,0.782474,0.782245,0.781955,0.781586,0.781117,0.780518,0.779753,0.778775,0.777524,0.775923,0.773875,0.771262,0.767939,0.763733,0.75844,0.751828,0.74364,0.733602,0.721437,0.70689,0.689753,0.669901,0.647321,0.622129,0.59458,0.565048,0.533998,0.501942,0.469403,0.436877,0.40481,0.373579,0.343489],[0.766817,0.766723,0.766604,0.766454,0.766264,0.766023,0.765717,0.765329,0.764834,0.764203,0.763397,0.762367,0.761049,0.759363,0.757208,0.754461,0.750971,0.74656,0.74102,0.734117,0.725594,0.715185,0.702626,0.687682,0.670175,0.650015,0.627223,0.601952,0.57448,0.545195,0.514562,0.483082,0.451257,0.419558,0.388402,0.358139,0.329049],[0.751044,0.750945,0.750821,0.750664,0.750465,0.750212,0.749892,0.749485,0.748967,0.748307,0.747463,0.746385,0.745006,0.743242,0.740989,0.738119,0.734477,0.729881,0.724119,0.716957,0.708141,0.697411,0.684519,0.669249,0.651452,0.631069,0.608153,0.582884,0.555561,0.526581,0.496403,0.465519,0.434408,0.403519,0.373242,0.343902,0.315757],[0.735696,0.735593,0.735464,0.7353,0.735093,0.73483,0.734497,0.734073,0.733534,0.732846,0.731968,0.730846,0.729411,0.727576,0.725234,0.722252,0.718473,0.71371,0.70775,0.700359,0.691287,0.680283,0.667111,0.651579,0.633561,0.613027,0.590059,0.564859,0.537742,0.509108,0.479413,0.449133,0.41873,0.388629,0.359197,0.330736,0.303484],[0.720783,0.720676,0.720542,0.720373,0.720158,0.719886,0.719541,0.719102,0.718543,0.71783,0.716921,0.715758,0.714272,0.712373,0.709949,0.706867,0.702964,0.698051,0.691916,0.684324,0.675031,0.663793,0.650391,0.634651,0.616473,0.595849,0.572889,0.547812,0.520943,0.492686,0.46349,0.433817,0.404111,0.374773,0.346151,0.318526,0.292118],[0.706308,0.706198,0.70606,0.705885,0.705664,0.705383,0.705027,0.704574,0.703997,0.703262,0.702324,0.701125,0.699592,0.697634,0.695137,0.691964,0.68795,0.682905,0.676614,0.668847,0.659363,0.647929,0.634341,0.618442,0.600153,0.579493,0.556589,0.531677,0.50509,0.477233,0.448545,0.419476,0.39045,0.36185,0.334003,0.307174,0.281564],[0.69227,0.692158,0.692015,0.691836,0.691608,0.691319,0.690953,0.690488,0.689895,0.689139,0.688175,0.686943,0.685368,0.683357,0.680794,0.67754,0.673426,0.668263,0.661837,0.653917,0.644271,0.632675,0.618938,0.602922,0.584568,0.563915,0.541107,0.516394,0.490115,0.462672,0.434496,0.406023,0.37766,0.349772,0.322667,0.296594,0.27174],[0.678665,0.678549,0.678404,0.67822,0.677986,0.677691,0.677315,0.676838,0.676231,0.675457,0.674469,0.673207,0.671594,0.669536,0.666914,0.663586,0.659385,0.654118,0.647572,0.639522,0.62974,0.618011,0.604159,0.588063,0.569681,0.549071,0.526393,0.501906,0.475954,0.448934,0.421269,0.393382,0.365662,0.338459,0.312064,0.28671,0.262572],[0.665484,0.665366,0.665217,0.665029,0.664791,0.664489,0.664106,0.663618,0.662998,0.662207,0.661198,0.659909,0.658262,0.656161,0.653486,0.650093,0.645814,0.640456,0.633807,0.625646,0.61575,0.603916,0.589979,0.573834,0.555457,0.534921,0.512399,0.48816,0.462547,0.435955,0.408798,0.381483,0.354388,0.327844,0.302127,0.277457,0.253997],[0.652719,0.652599,0.652447,0.652255,0.652013,0.651705,0.651314,0.650817,0.650185,0.64938,0.648351,0.647038,0.645361,0.643222,0.640499,0.637049,0.632701,0.627264,0.620527,0.612272,0.602283,0.590368,0.576372,0.560206,0.541861,0.521424,0.499081,0.475105,0.449841,0.423678,0.397022,0.370267,0.343776,0.317864,0.292796,0.268777,0.245961],[0.640358,0.640236,0.640082,0.639887,0.63964,0.639327,0.63893,0.638425,0.637782,0.636963,0.635918,0.634583,0.632879,0.630706,0.627941,0.624441,0.620033,0.614527,0.607715,0.599381,0.589319,0.577342,0.563311,0.547148,0.528858,0.508543,0.486395,0.462694,0.437785,0.412051,0.385888,0.359677,0.333769,0.308466,0.284018,0.26062,0.238414],[0.62839,0.628266,0.62811,0.627912,0.627662,0.627344,0.626941,0.626429,0.625777,0.624946,0.623885,0.622531,0.620803,0.6186,0.615799,0.612254,0.607794,0.602229,0.595354,0.586957,0.576837,0.564818,0.550771,0.534631,0.516417,0.49624,0.474302,0.450885,0.426333,0.401025,0.375345,0.349664,0.32432,0.299601,0.275746,0.252939,0.231314],[0.616803,0.616678,0.616519,0.616319,0.616065,0.615744,0.615335,0.614817,0.614156,0.613314,0.612241,0.61087,0.60912,0.60689,0.604057,0.600473,0.595969,0.590354,0.583427,0.574979,0.564817,0.552772,0.538727,0.522629,0.504507,0.484483,0.462764,0.439638,0.415445,0.390556,0.365349,0.340184,0.315383,0.291225,0.267937,0.245694,0.224622],[0.605584,0.605457,0.605297,0.605094,0.604838,0.604513,0.6041,0.603575,0.602907,0.602056,0.600971,0.599585,0.597816,0.595564,0.592703,0.589086,0.584543,0.578887,0.571916,0.56343,0.553238,0.541183,0.527155,0.511113,0.493098,0.473238,0.451749,0.428916,0.40508,0.380606,0.355861,0.331195,0.306918,0.2833,0.260555,0.23885,0.218304],[0.59472,0.594592,0.59443,0.594225,0.593966,0.593638,0.593221,0.592692,0.592017,0.591158,0.590062,0.588663,0.586879,0.584606,0.581721,0.578075,0.573501,0.56781,0.560806,0.552291,0.542082,0.530029,0.516032,0.500059,0.482162,0.462476,0.441222,0.418686,0.395205,0.371138,0.346844,0.322661,0.298891,0.27579,0.253565,0.232375,0.21233],[0.584198,0.584069,0.583906,0.5837,0.583438,0.583107,0.582687,0.582153,0.581473,0.580607,0.579502,0.578091,0.576293,0.574003,0.571097,0.567428,0.562827,0.557109,0.550079,0.541545,0.531329,0.519289,0.505334,0.489443,0.471674,0.45217,0.431155,0.408916,0.385786,0.362119,0.338264,0.314549,0.291267,0.268664,0.246938,0.22624,0.206673],[0.574006,0.573876,0.573712,0.573504,0.573241,0.572908,0.572484,0.571946,0.571262,0.570389,0.569276,0.567856,0.566046,0.563741,0.560818,0.557129,0.552507,0.546767,0.53972,0.531174,0.520961,0.508944,0.495042,0.479241,0.461608,0.442292,0.421519,0.399577,0.376794,0.353518,0.33009,0.30683,0.284019,0.261894,0.240646,0.220418,0.201308],[0.564131,0.564001,0.563835,0.563626,0.563362,0.563026,0.562601,0.562059,0.561371,0.560493,0.559373,0.557945,0.556124,0.553808,0.55087,0.547165,0.542526,0.536771,0.529711,0.521163,0.51096,0.498976,0.485135,0.469433,0.451943,0.432819,0.412289,0.390642,0.368201,0.345308,0.322296,0.299476,0.277119,0.255454,0.234665,0.214887,0.196214],[0.554562,0.554431,0.554265,0.554055,0.553789,0.553451,0.553023,0.55248,0.551787,0.550905,0.54978,0.548345,0.546516,0.544189,0.54124,0.537522,0.53287,0.527105,0.520039,0.511494,0.50131,0.489366,0.475594,0.459997,0.442655,0.423727,0.403442,0.382087,0.359983,0.337464,0.314857,0.292461,0.270542,0.249321,0.228972,0.209625,0.191369],[0.545286,0.545154,0.544988,0.544777,0.54451,0.544171,0.543741,0.543195,0.5425,0.541614,0.540484,0.539044,0.537208,0.534873,0.531915,0.528187,0.523527,0.517755,0.510689,0.502153,0.491994,0.480097,0.466401,0.450915,0.433725,0.414995,0.394954,0.373889,0.352116,0.329962,0.307747,0.285764,0.264268,0.243473,0.223547,0.204613,0.186758],[0.536293,0.53616,0.535993,0.535781,0.535513,0.535173,0.534742,0.534194,0.533497,0.532608,0.531475,0.530029,0.528188,0.525847,0.522882,0.519148,0.514482,0.508708,0.501647,0.493126,0.482998,0.471153,0.457538,0.442168,0.425135,0.406603,0.386806,0.366027,0.344578,0.322781,0.300948,0.279364,0.258276,0.237891,0.218371,0.199835,0.182363],[0.52757,0.527437,0.527269,0.527057,0.526788,0.526448,0.526015,0.525466,0.524766,0.523875,0.522739,0.521291,0.519445,0.5171,0.51413,0.510392,0.505724,0.499952,0.492899,0.484398,0.474305,0.462518,0.448989,0.43374,0.416865,0.398533,0.378978,0.358481,0.33735,0.315901,0.294439,0.273241,0.252547,0.232558,0.213429,0.195274,0.178169],[0.519107,0.518974,0.518806,0.518594,0.518325,0.517983,0.51755,0.516999,0.516299,0.515406,0.514268,0.512817,0.510968,0.50862,0.505647,0.501907,0.49724,0.491473,0.484433,0.475956,0.465904,0.454179,0.44074,0.425613,0.408899,0.390767,0.371453,0.351233,0.330413,0.309304,0.288202,0.267378,0.247065,0.227457,0.208704,0.190915,0.174163],[0.510895,0.510762,0.510594,0.510381,0.510111,0.50977,0.509336,0.508784,0.508083,0.507189,0.506049,0.504597,0.502747,0.500396,0.497423,0.493683,0.489019,0.48326,0.476237,0.467788,0.45778,0.446121,0.432776,0.417775,0.401222,0.38329,0.364213,0.344266,0.323752,0.302973,0.28222,0.261759,0.241814,0.222574,0.204183,0.186746,0.170333],[0.502924,0.50279,0.502622,0.502409,0.502139,0.501797,0.501363,0.500811,0.500109,0.499214,0.498074,0.49662,0.49477,0.492419,0.489446,0.485709,0.481051,0.475303,0.468298,0.459881,0.449921,0.438332,0.425082,0.410209,0.393818,0.376085,0.357243,0.337565,0.317349,0.296892,0.27648,0.256369,0.236781,0.217895,0.199853,0.182755,0.166667],[0.495183,0.49505,0.494881,0.494668,0.494398,0.494056,0.493622,0.49307,0.492367,0.491473,0.490332,0.488879,0.487028,0.484678,0.481707,0.477974,0.473324,0.46759,0.460607,0.452224,0.442315,0.430798,0.417648,0.402903,0.386675,0.36914,0.350529,0.331115,0.31119,0.291048,0.270966,0.251195,0.231951,0.213408,0.195702,0.17893,0.163155],[0.487664,0.487531,0.487363,0.487149,0.48688,0.486538,0.486103,0.485551,0.484849,0.483955,0.482815,0.481362,0.479512,0.477164,0.474197,0.47047,0.465829,0.46011,0.453152,0.444806,0.434951,0.423509,0.410459,0.395845,0.379779,0.36244,0.344058,0.324903,0.305263,0.285426,0.265665,0.246224,0.227313,0.209101,0.191719,0.175261,0.159788]]};
function etaTable() {
  var qs = [], cs = [], t = [], i, j;
  for (i = 0; i <= 44; i++) qs.push(0.1 + i * 0.05);
  for (j = 0; j <= 36; j++) cs.push(Math.pow(10, 0 + j * 0.1));     /* 1 a 3981 ppm */
  for (i = 0; i < qs.length; i++) {
    var row = [];
    for (j = 0; j < cs.length; j++) {
      var s = Object.assign({}, BASE, { fanMode: 'q', qset: qs[i], cin: cs[j] }), P = profiles(modelOf(s), 60);
      row.push(P.eff);
    }
    t.push(row);
  }
  ETA = { qs: qs, cs: cs, t: t };
}
function etaOf(Q, ppm) {
  if (!ETA) etaTable();
  var x = clamp((Q - 0.1) / 0.05, 0, 43.9999), y = clamp(Math.log10(Math.max(ppm, 1)) / 0.1, 0, 35.9999);
  var i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, T = ETA.t;
  return (1 - u) * ((1 - v) * T[i][j] + v * T[i][j + 1]) + u * ((1 - v) * T[i + 1][j] + v * T[i + 1][j + 1]);
}

/* la carga: lo que traería el tanque a la extracción de referencia (45 Hz, ductos limpios), en ppm, hora por hora */
var SCEN = [
  { id: 'semana', name: 'Una semana típica', days: 7, dot: 'var(--accent)',
    desc: 'Casi siempre entre 40 y 150 ppm, más en la tarde que en la madrugada, con dos episodios: uno de unos 400 ppm y otro de unos 250.' },
  { id: 'seca', name: 'Temporada seca', days: 7, dot: 'var(--warn)',
    desc: 'Como en los meses secos de 2023, con el embalse bajo: la carga de fondo se duplica y un episodio llega a unos 700 ppm.' },
  { id: 'escalon', name: 'Un escalón de carga', days: 1, dot: 'var(--ink)',
    desc: 'Seis horas a 60 ppm y de golpe 200 ppm: sirve para ver cómo responde el ventilador a un cambio limpio.' }
];
function rng(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function bump(h, t0, rise, fall, amp) { if (h < t0) return 0; var x = h - t0; return amp * (1 - Math.exp(-x / rise)) * Math.exp(-Math.max(0, x - 2 * rise) / fall); }
function scenSeries(id) {
  var sc = byId(SCEN, id), H = sc.days * 24, out = [], h;
  if (id === 'escalon') { for (h = 0; h <= H; h++) out.push(h < 6 ? 60 : 200); return out; }
  var R = rng(id === 'seca' ? 2023 : 1541), base = id === 'seca' ? 190 : 74, walk = 0;
  var eps = id === 'seca' ? [[50, 2.0, 7, 640], [130, 1.5, 6, 280]] : [[38, 1.5, 5, 330], [104, 1.0, 4, 190]];
  for (h = 0; h <= H; h++) {
    walk = 0.93 * walk + 0.07 * (R() * 2 - 1) * 2.2;
    var day = 1 + 0.38 * Math.sin(2 * Math.PI * (h - 9) / 24);
    var ep = 0; eps.forEach(function (e) { ep += bump(h, e[0], e[1], e[2], e[3]); });
    out.push(base * Math.exp(walk * 0.35) * day + ep);
  }
  return out;
}
function scenAt(ser, tH) { var i = Math.floor(tH), u = tH - i; if (i >= ser.length - 1) return ser[ser.length - 1]; return ser[i] + (ser[i + 1] - ser[i]) * u; }

/* el estado de la planta y un paso de dt segundos */
function plantNew(o) {
  var p = { t: 0, f: o.f || 45, K: o.K || PLANT.K.clean, mode: o.mode || 'man', sp: o.sp || 20, lim: o.lim !== false, scen: o.scen || 'semana' };
  p.ser = scenSeries(p.scen); p.days = byId(SCEN, p.scen).days;
  var h0 = plantHyd(45, PLANT.K.clean); p.Qref = h0.Q;
  var h = plantHyd(p.f, p.K); p.h = h;
  /* arranca en el estado estacionario de la primera hora */
  p.n = function (tH) { return ppm2C(scenAt(p.ser, tH)) * (PLANT.QE + p.Qref); };
  var C = ppm2C(p.ser[0]);
  for (var i = 0; i < 200; i++) { var CF = Math.pow(Math.max(0, Math.sqrt(C) - PLANT.kF / PLANT.QE), 2); C = (p.n(0) + PLANT.QE * CF) / (PLANT.QE + h.Q + h.leak); }
  p.CT = C; p.yIn = C2ppm(C); p.cout = C2ppm(C) * (1 - etaOf(h.Q, C2ppm(C))); p.yOut = p.cout;
  p.IH = p.f; p.IP = p.f; p.cmd = 'man';
  p.acc = { gen: 0, bf: 0, btf: 0, carbon: 0, leak: 0, kWh: 0, hOver: 0, hLeak: 0 };
  p.log = []; p.logEvery = 300; p.nextLog = 0;
  return p;
}
var CTL = { KcH: 1, TiH: 300, KcP: 0.02, TiP: 120 };
function plantStep(p, dt) {
  var tH = p.t / 3600;
  /* el control */
  if (p.mode === 'auto') {
    var eH = p.sp - p.yOut, eP = p.h.dP - PLANT.pSP;
    p.IH += CTL.KcH / CTL.TiH * eH * dt; p.IP += CTL.KcP / CTL.TiP * eP * dt;
    var uH = p.IH + CTL.KcH * eH, uP = p.IP + CTL.KcP * eP;
    var u = p.lim ? Math.max(uH, uP) : uH, sel = (p.lim && uP > uH) ? 'P' : 'H';
    var uc = clamp(u, PLANT.fmin, PLANT.fmax);
    /* los que no mandan, o el que manda si se saturó, siguen a la salida: sin arranques bruscos al cambiar de lazo */
    if (sel !== 'H' || uc !== u) p.IH = uc - CTL.KcH * eH;
    if (sel !== 'P' || uc !== u) p.IP = uc - CTL.KcP * eP;
    p.f = uc; p.cmd = uc !== u ? (u > uc ? 'max' : 'min') : sel;
  }
  var h = plantHyd(p.f, p.K, p.h.Q); p.h = h;
  /* el tanque */
  var CT = p.CT, n = p.n(tH);
  var CF = Math.pow(Math.max(0, Math.sqrt(CT) - PLANT.kF / PLANT.QE), 2);
  var dC = (n + PLANT.QE * CF - (PLANT.QE + h.Q + h.leak) * CT) / PLANT.VT;
  var tau = PLANT.VT / (PLANT.QE + h.Q + h.leak);
  CT = Math.max(0, CT + dC * tau * (1 - Math.exp(-dt / tau)));
  p.CT = CT;
  var cin = C2ppm(CT), eta = etaOf(h.Q, cin), cout = cin * (1 - eta);
  p.cin = cin; p.cout = cout; p.eta = eta;
  var a = 1 - Math.exp(-dt / PLANT.tauA); p.yIn += (cin - p.yIn) * a; p.yOut += (cout - p.yOut) * a;
  /* lo que va saliendo, en gramos y kWh */
  var g = MW * dt;
  p.acc.gen += n * g; p.acc.bf += PLANT.QE * (CT - CF) * g; p.acc.btf += h.Q * CT * eta * g; p.acc.carbon += h.Q * CT * (1 - eta) * g;
  p.acc.leak += h.leak * CT * g; p.acc.kWh += h.kW * dt / 3600;
  if (cout > CRIT) p.acc.hOver += dt / 3600; if (h.leak > 1e-6) p.acc.hLeak += dt / 3600;
  p.leakGh = h.leak * CT * MW * 3600; p.Jgh = h.Q * CT * eta * MW * 3600; p.carbonGh = h.Q * CT * (1 - eta) * MW * 3600;
  p.t += dt;
  if (p.t >= p.nextLog) { p.log.push([p.t / 3600, cin, cout, p.f, h.dP, p.leakGh, h.kW, p.cmd, scenAt(p.ser, tH), eta * 100]); p.nextLog += p.logEvery; }
}

/* la frecuencia por debajo de la cual el tanque sube por encima de la atmosférica (de la interfaz de 2026-20) */
var FLOOR = {};
function floorF(K) {
  if (FLOOR[K]) return FLOOR[K];
  var lo = 5, hi = 90;
  for (var i = 0; i < 40; i++) { var m = (lo + hi) / 2; if (plantHyd(m, K).dP > 0) lo = m; else hi = m; }
  return (FLOOR[K] = (lo + hi) / 2);
}
/* la curva del sistema vista desde el V-101, con el gas que suelta el agua y las rendijas (de la interfaz de 2026-20) */
function aSysDp(Q, K) {
  var bc = bedCoef(REF.L, REF.A), lam = PLANT.lam;
  var PT = (lam * PATM - Q + Math.sqrt(Math.pow(Q - lam * PATM, 2) + 4 * lam * QGEN)) / (2 * lam);
  return (bc.beta + K) * Q * Q + bc.alpha * Q - (PT - PATM);
}
/* el techo de la transferencia con el lecho de referencia y un caudal (de la interfaz de 2026-20) */
function aCeil(Q) { return ceiling(modelOf(Object.assign({}, BASE, { fanMode: 'q', qset: Q }))); }
/* la retención de líquido del lecho de referencia y el caudal de riego, para el tiempo del líquido (de la interfaz de 2026-20) */
var A_LIQ = null;
function aLiq() { if (!A_LIQ) { var m = modelOf(Object.assign({}, BASE)); A_LIQ = { hL: profiles(m, 30).k.hL, QL: m.QL }; } return A_LIQ; }

/* ---------- lo que agrega esta versión: el estado de la página y el resultado de cada cálculo ----------
   El estado de la página lleva las claves del simulador completo (las de BASE), las de la actividad (las que en
   2026-20 guardaba ACTS) y las de vista. calcular() pasa las primeras al modelo de siempre (compute) y le suma lo
   cuasiestacionario de la actividad: la hidráulica con la frecuencia y los ductos escogidos, el piso de la succión,
   la remoción de 200 ppm y el techo de la transferencia con ese caudal. La corrida en el tiempo (plantNew y
   plantStep) la lleva la página. */
var ACT = { modo: 'man', af: 45, sp: 20, lim: true, carga: 'semana', ductos: 'clean' };
var CASO = { cin: BASE.cin, fanMode: BASE.fanMode, f: BASE.f, qset: BASE.qset, lkd: BASE.lkd, L: BASE.L, A: BASE.A, qrec: BASE.qrec,
  qmu: BASE.qmu, wet: BASE.wet, alk: BASE.alk, neut: BASE.neut, pHset: BASE.pHset, act: BASE.act, fso4: BASE.fso4,
  lab: 'no', lso4: Math.log10(0.5), labPH: 2.5, mol: BASE.mol, prof: BASE.prof, grid: BASE.grid,
  modo: ACT.modo, af: ACT.af, sp: ACT.sp, lim: ACT.lim, carga: ACT.carga, ductos: ACT.ductos };
var CLAVES_MODELO = ['cin', 'fanMode', 'f', 'qset', 'lkd', 'L', 'A', 'qrec', 'qmu', 'wet', 'alk', 'neut', 'pHset', 'act', 'fso4'];
/* el estado que espera el modelo de 2026-20: lo que midió el laboratorio, o null */
function estadoModelo(e) {
  var s = {};
  CLAVES_MODELO.forEach(function (k) { s[k] = e[k]; });
  s.labSO4 = e.lab === 'so4' || e.lab === 'los' ? Math.pow(10, e.lso4) : null;
  s.labPH = e.lab === 'ph' || e.lab === 'los' ? e.labPH : null;
  s.mol = e.mol; s.prof = e.prof; s.grid = e.grid;
  return s;
}
var MEMO = {}, NMEMO = 0;
function calcular(e) {
  var s = estadoModelo(e), k = JSON.stringify(CLAVES_MODELO.map(function (x) { return s[x]; }));
  if (!MEMO[k]) { if (NMEMO > 200) { MEMO = {}; NMEMO = 0; } MEMO[k] = compute(s); NMEMO++; }
  var r = Object.assign({}, MEMO[k]);
  r.s = s; r.e = e;
  var K = PLANT.K[e.ductos], hyd = plantHyd(e.af, K);
  r.act = { K: K, hyd: hyd, piso: floorF(K), eta200: etaOf(hyd.Q, 200), techo: aCeil(hyd.Q) };
  return r;
}

return {
  CASO: CASO, ACT: ACT, BASE: BASE, CLAVES_MODELO: CLAVES_MODELO, calcular: calcular, estadoModelo: estadoModelo,
  // las constantes y las funciones del modelo de 2026-20, para la página y para las pruebas
  RG: RG, TK: TK, PATM: PATM, MW: MW, MWSO4: MWSO4, CFM: CFM, GAS: GAS, LIQ: LIQ, PACK: PACK, HENRY: HENRY, KIN: KIN, FAN: FAN,
  REF: REF, CRIT: CRIT, PLANT: PLANT, QGEN: QGEN, SCEN: SCEN, CTL: CTL,
  ppm2C: ppm2C, C2ppm: C2ppm, transfer: transfer, phiM: phiM, rateR: rateR, profiles: profiles, ceiling: ceiling,
  bedCoef: bedCoef, fanQ: fanQ, fanFor: fanFor, fanDP: fanDP, pHof: pHof, sulfur: sulfur, modelOf: modelOf, compute: compute,
  diagnose: diagnose, solveFor: solveFor, plantHyd: plantHyd, etaTable: etaTable, etaOf: etaOf, rng: rng, bump: bump,
  scenSeries: scenSeries, scenAt: scenAt, plantNew: plantNew, plantStep: plantStep, floorF: floorF, aSysDp: aSysDp,
  aCeil: aCeil, aLiq: aLiq, byId: byId,
  tablaEta: function () { return ETA; }
};

})();
export default salida.Modelo;
