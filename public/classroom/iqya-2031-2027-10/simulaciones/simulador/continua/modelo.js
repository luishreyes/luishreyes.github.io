/* El modelo de la destilación continua: el del capítulo 33 del libro (herramientas/continua.py), con sus mismas ecuaciones y
   sus datos. No toca la página: herramientas/explorador-continua/prueba.cjs, en el repositorio del libro, lo carga en Node y
   lo compara con los números del capítulo. Son tres columnas: la de etanol y agua (la del licor), la de mosto y la de benceno
   y tolueno. El equilibrio del etanol con agua es una tabla de 900 puntos con Wilson, la Antoine del etanol partida en 85 °C y
   el agua de IAPWS-95; el del benceno, una volatilidad relativa constante. Todas las composiciones son fracciones molares del
   más volátil, las temperaturas van en °C, los flujos en kmol/h y los calores en kW. N cuenta el rehervidor (y, en la de
   mosto, también el condensador parcial). */
const M = {};

/* ── Constantes ── */
const M_E = 46.069, M_W = 18.015, MMHG = .1333224, R_CAL = 1.987204, W = { dl12: 325.0757, dl21: 953.2792, V1: 58.68, V2: 18.07 };
const LAM_E_TB = 845 * M_E / 1000, TC_E = 514, TB_E = 78.31, CP_E = 2.44 * M_E / 1000;      // kJ/mol, K, °C, kJ/(mol·K)
const SAT_T0 = 60, SAT = [19.94643, 20.41257, 20.88794, 21.3727, 21.867, 22.37098, 22.8848, 23.40862, 23.94259, 24.48686, 25.0416, 25.60696, 26.18312, 26.77023, 27.36846,
  27.97798, 28.59896, 29.23157, 29.87599, 30.53238, 31.20093, 31.88182, 32.57522, 33.28133, 34.00031, 34.73237, 35.47769, 36.23646, 37.00887, 37.79512,
  38.5954, 39.40991, 40.23884, 41.08241, 41.94082, 42.81427, 43.70297, 44.60712, 45.52695, 46.46266, 47.41447, 48.3826, 49.36727, 50.3687, 51.3871,
  52.42272, 53.47577, 54.54649, 55.63511, 56.74186, 57.86697, 59.01069, 60.17326, 61.35492, 62.55591, 63.77647, 65.01687, 66.27734, 67.55814, 68.85953,
  70.18177, 71.5251, 72.88979, 74.27612, 75.68433, 77.1147, 78.5675, 80.043, 81.54148, 83.06321, 84.60847, 86.17753, 87.7707, 89.38823, 91.03044,
  92.6976, 94.39, 96.10795, 97.85173, 99.62165, 101.418, 103.24108, 105.09121, 106.96869, 108.87383, 110.80694, 112.76833, 114.75832, 116.77723,
  118.82538, 120.90309];                                                        // kPa, de 60 a 105 °C cada 0,5
const CAL_T0 = 10, LAM_W = [44.62652, 44.41331, 44.20015, 43.9868, 43.77305, 43.55873, 43.34368, 43.12775, 42.91078, 42.69263, 42.47315, 42.25218, 42.02956, 41.80512, 41.57868, 41.35007, 41.11907, 40.88549, 40.64911],
  CP_W = [.0755826, .0754613, .0753813, .0753315, .0753042, .0752938, .0752963, .0753092, .0753306, .0753594, .0753952, .0754376, .0754868, .075543, .0756066, .0756781, .075758, .0758469, .0759454];   // de 10 a 100 °C cada 5
const MU_T0 = 60, MU_W = [.466016, .452269, .439188, .42673, .414856, .40353, .392718, .382391, .372518, .363075, .354036, .345379, .337083, .329127, .321494, .314167, .307129, .300364, .293861, .287604, .281582],   // cP, de 60 a 100 °C cada 2
  MU_E = [[325, .66949], [340, .52487], [355, .41788], [370, .33704]];                                                                         // K, cP
const P = { bog: 73.7, mar: 101.325 };
const FIJO = { P, M_E, M_W, hfg200: 2201.5265556, Ts200: 120.2100916, hfg250: 2181.1445555, Ts250: 127.4114067, cpAgua: 4.18108, Te: 22, Ts: 32, factor: 1.3,
  esp: .6096, arriba: 1.2192, abajo: 3.048, diam: .8, Tmosto: 92, Tvinaza: 103, hVapor: 2716.4895, hVinaza: 431.8269, recMosto: .999,
  nB: 128.3, nT: 42.5, qB: 1.1133, alfaB: 2.085, lamDb: 28.7346047, lamBb: 30.9245186, cpb: .1374937714, Tcima: 112.7626336, Tfondo: 150.2322677, Tr: 40.2 };
M.FIJO = FIJO;

/* ── Lo numérico ── */
const entre = (x, a, b) => x < a ? a : x > b ? b : x; M.entre = entre;
function interp(xs, ys, v) {
  let lo = 0, hi = xs.length - 1; if (v <= xs[0]) return ys[0]; if (v >= xs[hi]) return ys[hi];
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (xs[m] <= v) lo = m; else hi = m; }
  return ys[lo] + (ys[hi] - ys[lo]) * (v - xs[lo]) / (xs[hi] - xs[lo]);
}
function biseccion(f, a, b, n = 60) { const s = f(a) < 0; for (let i = 0; i < n; i++) { const c = (a + b) / 2; if ((f(c) < 0) === s) a = c; else b = c; } return (a + b) / 2; }
const enTabla = (t, T0, dT, T) => { const k = (T - T0) / dT, i = entre(Math.floor(k), 0, t.length - 2); return t[i] + (t[i + 1] - t[i]) * (k - i); };

/* ── Propiedades ── */
const LSAT = SAT.map(Math.log), pvW = T => Math.exp(enTabla(LSAT, SAT_T0, .5, T));
const pvE = T => (T <= 85 ? 10 ** (8.1122 - 1592.864 / (T + 226.184)) : 10 ** (7.5867 - 1281.59 / (T + 193.768))) * MMHG;
function gamma(x, T) {
  const K = T + 273.15, a = W.V2 / W.V1 * Math.exp(-W.dl12 / (R_CAL * K)), b = W.V1 / W.V2 * Math.exp(-W.dl21 / (R_CAL * K)), z = 1 - x, u = x + a * z, v = z + b * x, t = a / u - b / v;
  return [Math.exp(-Math.log(u) + z * t), Math.exp(-Math.log(v) - x * t)];
}
const lamE = T => LAM_E_TB * ((TC_E - (T + 273.15)) / (TC_E - (TB_E + 273.15))) ** .38, lamW = T => enTabla(LAM_W, CAL_T0, 5, entre(T, 10, 100)), cpW = T => enTabla(CP_W, CAL_T0, 5, entre(T, 10, 100));
const lam = (y, T) => y * lamE(T) + (1 - y) * lamW(T), cp = (x, T) => x * CP_E + (1 - x) * cpW(T);      // kJ/mol; kJ/(mol·K)
const muW = T => enTabla(MU_W, MU_T0, 2, T), muE = T => { const K = T + 273.15; let i = 1; while (i < 3 && MU_E[i][0] < K) i++; const [a, b] = [MU_E[i - 1], MU_E[i]], f = (K - a[0]) / (b[0] - a[0]); return Math.exp(Math.log(a[1]) + (Math.log(b[1]) - Math.log(a[1])) * f); };
Object.assign(M, { lamE, lamW, lam, cp, cpW, muW, muE });
M.masa = x => x * M_E / (x * M_E + (1 - x) * M_W);                          // fracción másica de etanol
M.peso = x => x * M_E + (1 - x) * M_W;                                      // kg/kmol

/* ── El equilibrio ── */
function burbuja(x, p) { const f = T => { const g = gamma(x, T); return x * g[0] * pvE(T) + (1 - x) * g[1] * pvW(T) - p; }, T = biseccion(f, 60, 105, 48); return { T, y: x * gamma(x, T)[0] * pvE(T) / p }; }
M.burbuja = burbuja;
const TAB = {};
M.tabla = lugar => {                                                        // 900 puntos, más juntos cerca de 0 y del azeótropo
  if (TAB[lugar]) return TAB[lugar];
  const p = P[lugar], xmax = biseccion(x => burbuja(x, p).y - x, .5, .995, 50), n = 900, xs = [], ys = [], Ts = [];
  for (let i = 0; i < n; i++) { const x = i ? xmax * (1 - Math.cos(Math.PI * i / (n - 1))) / 2 : 1e-7, b = burbuja(x, p); xs.push(x); ys.push(i === n - 1 ? xmax : b.y); Ts.push(b.T); }
  return TAB[lugar] = { p, xmax, xs, ys, Ts, y: x => interp(xs, ys, x), x: y => interp(ys, xs, y), T: x => interp(xs, Ts, x), Trocio: y => interp(xs, Ts, interp(ys, xs, y)) };
};
const ALF = {};
M.tablaAlfa = a => {
  if (ALF[a]) return ALF[a]; const xs = [], ys = [], f = x => a * x / (1 + (a - 1) * x); for (let i = 0; i < 900; i++) { const x = (1 - Math.cos(Math.PI * i / 899)) / 2; xs.push(x); ys.push(f(x)); }
  return ALF[a] = { a, xmax: 1, xs, ys, y: f, x: y => y / (a - (a - 1) * y), T: () => null, Trocio: () => null };
};
M.alfa = (tab, x) => { const y = tab.y(x); return y / x / ((1 - y) / (1 - x)); };

/* ── McCabe y Thiele ── */
// las dos rectas, ṅ_V y = ṅ_L x + c: [ṅ_L, ṅ_V, c] de la rectificación y del agotamiento, y su corte
function rectas(c, R) {
  const L = R * c.D, V = (R + 1) * c.D, a = [L, V, c.D * c.xD], b = [L + c.q * c.F, V - (1 - c.q) * c.F, c.D * c.xD - c.F * c.zF], m = a[0] / a[1] - b[0] / b[1];
  return { a, b, xc: b[1] > 0 && Math.abs(m) > 1e-14 ? (b[2] / b[1] - a[2] / a[1]) / m : NaN };
}
const op = (s, x) => (s[0] * x + s[2]) / s[1];
M.enRecta = (r, x) => op(x >= r.xc ? r.a : r.b, x);
// el menor R_D con el que ninguna recta pasa de la curva: como la tabla es lineal por tramos, basta mirar sus puntos y el corte
function Rminimo(c) {
  const { xs, ys } = c.tab, n = xs.length, cabe = R => {
    const r = rectas(c, R), x0 = c.xB; if (!(r.b[1] > 0) || !isFinite(r.xc)) return false;
    if (r.xc > x0 && r.xc < c.xD && op(r.a, r.xc) > c.tab.y(r.xc)) return false;
    for (let i = 0; i < n; i++) { const x = xs[i]; if (x <= x0) continue; if (x >= c.xD) break; if (op(x >= r.xc ? r.a : r.b, x) > ys[i]) return false; }
    return true;
  };
  let lo = 1e-4, hi = 60; if (!cabe(hi)) return NaN; if (cabe(lo)) return lo; for (let i = 0; i < 46; i++) { const m = (lo + hi) / 2; if (cabe(m)) hi = m; else lo = m; } return hi;
}
// donde la recta q corta la curva, y el reflujo mínimo si el pellizco fuera ese (eq-dc-rmin)
function interseccion(c) {
  const { tab, zF, q, xD } = c, x = Math.abs(q - 1) < 1e-9 ? zF : q <= 0 ? tab.x(zF) : biseccion(u => tab.y(u) - (q * u - zF) / (q - 1), q > 1 ? zF : 1e-9, q > 1 ? Math.min(1, zF + (1 - zF) * (q - 1) / q) : zF, 60), y = tab.y(x), m = (xD - y) / (xD - x);
  return { x, y, R: m / (1 - m) };
}
// la recta más empinada desde (x_D, x_D) hasta la curva, a la derecha del corte: el pellizco tangente
function tangente(c, x0) { const { xs, ys } = c.tab; let m = -Infinity, k = -1; for (let i = 0; i < xs.length; i++) { if (xs[i] <= x0) continue; if (xs[i] >= c.xD - 1e-6) break; const p = (c.xD - ys[i]) / (c.xD - xs[i]); if (p > m) { m = p; k = i; } } return k < 0 ? { x: NaN, y: NaN, R: NaN } : { x: xs[k], y: ys[k], R: m / (1 - m) }; }
// los escalones desde la cima. kf, si llega, obliga a cambiar de recta en esa etapa; sin él se cambia donde más rinde, al cruzar el corte
function escalones(c, R, kf, maxe = 400) {
  const r = rectas(c, R), xs = [], ys = [], pts = [[c.xD, c.xD]], { tab, xD, xB } = c; let y = xD, abajo = false, alim = null, mal = !(r.b[1] > 0);
  for (let j = 1; j <= maxe && !mal; j++) {
    const x = tab.x(y); xs.push(x); ys.push(y); pts.push([x, y]);
    if (!abajo && (kf ? j >= kf : x < r.xc)) { abajo = true; alim = j; }
    if (x <= xB + 1e-12) { const xp = j > 1 ? xs[j - 2] : xD, frac = xp > x ? (xp - xB) / (xp - x) : 1; if (alim === null) alim = j; return { N: j - 1 + frac, Nent: j, frac, alim, xs, ys, pts, r }; }
    const y2 = op(abajo ? r.b : r.a, x); if (y2 >= y - 1e-12 && j > 1) break; if (!(y2 > 0)) break;
    pts.push([x, y2]); y = y2;
  }
  return { N: Infinity, Nent: null, frac: null, alim, xs, ys, pts, r };
}
// a reflujo total, sobre la diagonal
function Ntotal(tab, xD, xB) { let y = xD, xp = xD; for (let j = 1; j < 400; j++) { const x = tab.x(y); if (x <= xB) return j - 1 + (xp - xB) / (xp - x); if (x >= y - 1e-12) break; xp = x; y = x; } return Infinity; }
const fenske = (xD, xB, a) => Math.log(xD / (1 - xD) * (1 - xB) / xB) / Math.log(a);

/* Una columna: { tab, F, zF, xD, xB, q, f o R, da }. ok dice si hay columna; por, qué lo impide. */
function columna(o) {
  const c = { ...o }, { tab, F, zF, xD, xB } = c; c.D = F * (zF - xB) / (xD - xB); c.B = F - c.D; c.rec = c.D * xD / (F * zF);
  if (!tab.a && xD > tab.xmax - 5e-4) return Object.assign(c, { ok: false, por: 'azeotropo' });
  if (!(zF > xB + 1e-9) || !(zF < xD - 1e-9)) return Object.assign(c, { ok: false, por: 'orden' });
  c.int = interseccion(c); c.Rmin = Rminimo(c);
  if (c.Rmin < 2e-4) return Object.assign(c, { ok: false, por: 'pobre', Rmin: 0, yF: c.int.y });   // el vapor de la alimentación ya sale más rico que el destilado: sobra la rectificación
  c.tan = tangente(c, Math.max(c.int.x, zF * .5)); c.donde = Math.abs(c.int.R - c.Rmin) / c.Rmin < 2e-4 ? 'alimentacion' : 'tangente'; c.piz = c.donde === 'tangente' ? c.tan : c.int;
  c.R = c.R != null ? c.R : c.f * c.Rmin; c.f = c.R / c.Rmin; c.r = rectas(c, c.R); c.L = c.r.a[0]; c.V = c.r.a[1]; c.Lp = c.r.b[0]; c.Vp = c.r.b[1];
  c.op = escalones(c, c.R); c.esc = c.op; if (c.op.Nent && c.da) { const k = Math.max(1, c.op.alim + c.da); c.esc = escalones(c, c.R, k); c.kf = k; }
  c.Nmin = Ntotal(tab, xD, xB); c.ok = !!c.esc.Nent; c.por = c.ok ? null : !(c.Vp > 0) ? 'seca' : c.R <= c.Rmin * (1 + 1e-9) || !c.op.Nent ? 'reflujo' : 'alimento';
  return c;
}
Object.assign(M, { rectas, Rminimo, interseccion, tangente, escalones, Ntotal, fenske, columna });

/* ── La columna de etanol ── */
// la alimentación: q, y el calor que la lleva de la temperatura del licor a su condición
function alimentacion(st, tab) {
  const z = st.zF, F = st.F, Tb = tab.T(z), Td = tab.Trocio(z), T0 = Math.min(st.TF, Tb), lamF = lam(z, Tb), cpm = T => cp(z, (T0 + T) / 2), a = { Tb, Td, T0, lamF };
  if (st.al === 'frio') return Object.assign(a, { q: 1 + cpm(Tb) * (Tb - T0) / lamF, T: T0, Q: 0, cp: cpm(Tb), psi: 0, x: z, y: null });
  if (st.al === 'sat') return Object.assign(a, { q: 1, T: Tb, Q: F / 3.6 * cpm(Tb) * (Tb - T0), cp: cpm(Tb), psi: 0, x: z, y: tab.y(z) });
  const psi = st.al === 'vap' ? 1 : st.psi, x = biseccion(u => psi * tab.y(u) + (1 - psi) * u - z, 1e-7, z, 55), T = tab.T(x), y = tab.y(x);
  return Object.assign(a, { q: 1 - psi, T, x, y, psi, cp: cpm(T), lamV: lam(y, T), Q: F / 3.6 * (cpm(T) * (T - T0) + psi * lam(y, T)) });
}
M.alimentacion = alimentacion;
function calores(c) {
  const t = c.tab, K = c.K = { Tr: t.Trocio(c.xD), TB: t.T(c.xB), TD: t.T(c.xD), yB: t.y(c.xB) }; K.lamD = lam(c.xD, K.Tr); K.lamB = lam(K.yB, K.TB); K.Qc = c.V * K.lamD / 3.6; K.Qr = c.Vp * K.lamB / 3.6;
  K.pre = c.a.Q; K.total = K.Qr + K.pre; K.ms = K.Qr / FIJO.hfg200 * 3600; K.agua = K.Qc / (FIJO.cpAgua * (FIJO.Ts - FIJO.Te)) * 3600; return c;
}
// etapas y calor del rehervidor contra R_D/R_D,mín
const FS = [1.01, 1.015, 1.02, 1.03, 1.04, 1.05, 1.07, 1.1, 1.13, 1.15, 1.2, 1.25, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 2, 2.2, 2.4, 2.6, 2.8, 3];
M.puntoReflujo = (c, f) => { const R = f * c.Rmin, e = escalones(c, R), Vp = e.r.b[1]; return { f, R, N: e.N, Nent: e.Nent, alim: e.alim, V: e.r.a[1], Vp, Qr: Vp * c.K.lamB / 3.6, Qc: e.r.a[1] * c.K.lamD / 3.6, ms: Vp * c.K.lamB / FIJO.hfg200 * 1000 }; };
M.curvaReflujo = c => c.curva || (c.curva = c.Rmin > 0 ? FS.map(f => M.puntoReflujo(c, f)) : []);
// los platos reales, con O'Connell a la temperatura media de la columna, y la altura
function platos(c, st) {
  const t = c.tab, K = c.K, Tm = (K.TD + K.TB) / 2, x = biseccion(u => t.T(u) - Tm, 1e-6, Math.min(c.xD, t.xmax * .99), 55), y = t.y(x), a = M.alfa(t, x), e = muE(Tm), w = muW(Tm), m = (c.zF * e + (1 - c.zF) * w), mu = m * st.kmu;
  const Eo = 50.3 * (a * mu) ** -.226, E = st.ef === 'man' ? st.Eo : Math.floor(Eo + 1e-9), Np = c.ok ? c.esc.Nent - 1 : null, o = { Tm, x, y, alfa: a, muE: e, muW: w, muM: m, mu, Eo, E, Np };
  if (Np) { o.n = Math.ceil(Np / (E / 100) - 1e-9); o.al = Math.min(o.n, Math.ceil(Math.min(Np, c.esc.alim) / (E / 100) - 1e-9)); o.H = FIJO.arriba + st.esp * (o.n - 1) + FIJO.abajo; o.gasto = st.esp * (o.n - 1); }
  const rho = t.p * M.peso(c.xD) / (8.314462 * (K.Tr + 273.15)); o.v = c.V * M.peso(c.xD) / rho / 3600 / (Math.PI / 4 * FIJO.diam ** 2); return o;
}
function etanol(st) {
  const tab = M.tabla(st.p), a = alimentacion(st, tab), c = columna({ tab, F: st.F, zF: st.zF, xD: st.xD, xB: st.xB, q: a.q, f: st.f, da: st.da, a });
  c.a = a; c.kg = { F: c.F * M.peso(c.zF), D: c.D * M.peso(c.xD), B: c.B * M.peso(c.xB) }; c.wD = M.masa(c.xD); c.sis = 'et'; if (c.Rmin > 0) { calores(c); c.pl = platos(c, st); } return c;
}

/* ── La columna de mosto ── */
function mosto(st) {
  const tab = M.tabla('mar'), mt = 1000 * st.mF, mE = mt * st.mw / 100, nE = mE / M_E, F = nE + (mt - mE) / M_W, zF = nE / F, ED = FIJO.recMosto * nE, xD = st.mx, D = ED / xD, B = F - D, nEB = nE - ED, Tb = tab.T(zF), TF = Math.min(FIJO.Tmosto, Tb);
  const q = 1 + cp(zF, (TF + Tb) / 2) * (Tb - TF) / lam(zF, Tb), c = columna({ tab, F, zF, xD, xB: nEB / B, q, f: st.mf }), vivo = st.fondo === 'vivo', Bv = c.L + q * F, S = c.Vp;
  const res = v => { const xB = v ? nEB / Bv : nEB / B, k = { ...c, xB }; return { xB, esc: xB > 0 ? escalones(k, c.R) : c.op }; };
  c.reh = res(false); c.vi = res(true); const e = vivo ? c.vi : c.reh; c.esc = e.esc; c.op = e.esc; c.xBr = c.xB; c.ok = !!e.esc.Nent; if (c.ok) c.por = null; else c.por = c.por || 'reflujo';
  const TrD = tab.Trocio(xD), lamD = lam(xD, TrD), HD = cp(xD, (TrD + TF) / 2) * (TrD - TF) + lam(xD, TrD), HB = cpW((TF + FIJO.Tvinaza) / 2) * (FIJO.Tvinaza - TF), Qc = c.L * lamD / 3.6, sale = D * HD / 3.6 + B * HB / 3.6;
  const Qr = Math.round(sale + Qc), dh = FIJO.hVapor - FIJO.hVinaza, mD = D * M.peso(xD);                      // el calor del fondo se redondea al kW, como en el ejemplo
  c.K = { Tr: TrD, TB: FIJO.Tvinaza, Teq: tab.T(c.xB), lamD, HD, HB, Qc, flemas: D * HD / 3.6, sensible: B * HB / 3.6, Qr, dh, lamB: lam(tab.y(c.xB), tab.T(c.xB)) };
  c.K.QrM = c.Vp * c.K.lamB / 3.6; const una = v => { const ms = Qr / (v ? dh : FIJO.hfg250) * 3600, vin = mt - mD + (v ? ms : 0), x = v ? c.vi : c.reh; return { ms, vinaza: vin, N: x.esc.N, Nent: x.esc.Nent, xB: x.xB, wB: 100 * M.masa(x.xB) }; };
  c.a = { Tb, T: TF, T0: TF, q, psi: 0 }; c.reh.o = una(false); c.vi.o = una(true); c.o = vivo ? c.vi.o : c.reh.o; c.otra = vivo ? c.reh.o : c.vi.o; c.vivo = vivo; c.S = S; c.Bv = Bv; c.kg = { F: mt, D: mD, B: mt - mD }; c.nE = nE; c.nEB = nEB; c.yF = tab.y(zF); c.wD = M.masa(xD); c.sis = 'mo'; c.xBe = e.xB;
  return c;
}

/* ── La columna de benceno y tolueno ── */
function benceno(st) {
  const r = st.brec / 100, { nB, nT } = FIJO, F = nB + nT, D = r * nB + (1 - r) * nT, xD = r * nB / D, B = F - D, xB = (1 - r) * nB / B, tab = M.tablaAlfa(st.balf), c = columna({ tab, F, zF: nB / F, xD, xB, q: FIJO.qB, R: st.bR });
  c.a = { T: 100, q: FIJO.qB, psi: 0 }; c.fen = fenske(xD, xB, st.balf); c.sis = 'bt'; const Tr = Math.min(st.bTr, FIJO.Tcima), k = 1 + FIJO.cpb * (FIJO.Tcima - Tr) / FIJO.lamDb; c.Lint = c.L * k; c.mas = c.Lint - c.L;
  c.K = { Tr: FIJO.Tcima, TD: FIJO.Tcima, TB: FIJO.Tfondo, lamD: FIJO.lamDb, lamB: FIJO.lamBb, Qc: c.V * FIJO.lamDb / 3.6, Qr0: c.Vp * FIJO.lamBb / 3.6, Qr: (c.Vp + c.mas) * FIJO.lamBb / 3.6, k, TL: Tr }; return c;
}

M.CASO = { F: 100, zF: .2, xD: .8, xB: .02, p: 'bog', al: 'sat', TF: 35, psi: .2, f: 1.3, da: 0, ef: 'oc', Eo: 40, kmu: 1, esp: .6096,
  fondo: 'reh', mf: 1.3, mw: 8, mx: .4, mF: 60, bR: 1.55, brec: 99.5, balf: 2.085, bTr: 40.2 };
// cada columna se calcula cuando alguien la pide
M.calcular = st => { const s = { ...M.CASO, ...st }, G = {}, R = { s }; [['et', etanol], ['mo', mosto], ['bt', benceno]].forEach(([k, f]) => Object.defineProperty(R, k, { enumerable: true, get: () => G[k] || (G[k] = f(s)) })); return R; };
export default M;
