/* El modelo de «Equilibrio y flash»: capítulos 29 (Equilibrio de fases) y 30 (Destilación flash) del libro, con sus ecuaciones y
   sus constantes. No toca la página; lo prueba herramientas/explorador-flash/prueba.cjs del libro.
   Presión de vapor (kPa, °C): Antoine del etanol, partida en 85 °C, y del limoneno; DIPPR del benceno y del tolueno; Clará del
   linalol y, si se escoge, del limoneno; el agua es la de IAPWS-95, en la tabla de tablas.py. Etanol con agua: Wilson, Van Laar
   o Margules con los parámetros de la tabla 29.9. Calor: el agua de IAPWS-95 y el etanol del capítulo 3. V-103: las K y las
   corrientes de la planta de benceno. Lo que el libro no trae va marcado aquí con «simulador». */
const M = {}, K0 = 273.15, MMHG = 0.1333224, R_CAL = 1.987204, { exp, log, log10, pow, sqrt, PI, min, max, abs, ceil } = Math;
const entre = (x, a, b) => max(a, min(b, x));
M.P_BOG = 73.7; M.P_MAR = 101.325; M.MM = { agua: 18.015, etanol: 46.069, limoneno: 136.24, linalol: 154.25, benceno: 78.11, tolueno: 92.14, H2: 2.016, CH4: 16.043 };

/* ── El agua saturada: IAPWS-95 cada 5 °C, desde 5 °C (tablas.py) ── */
const AG = {
  P: [0.872575114, 1.22819893, 1.70579292, 2.33931818, 3.16992934, 4.24697084, 5.62901611, 7.38493807, 9.59499884, 12.3519458, 15.7621015, 19.9464343, 25.0415981, 31.20093, 38.5953958, 47.414474, 57.8669717, 70.1817658, 84.6084663, 101.417997, 120.903092, 143.378713, 169.182379, 198.67442, 232.238152, 270.279977, 313.22942, 361.539099, 415.68464, 476.164538, 543.499979, 618.234621, 700.934351, 792.187007, 892.602104, 1002.81054, 1123.46429, 1255.23616, 1398.81948, 1554.9279, 1724.29518, 1907.67499, 2105.84088, 2319.58617, 2549.72401, 2797.0875],
  CP: [4.20547, 4.195539, 4.188801, 4.184361, 4.1816, 4.180084, 4.179505, 4.179646, 4.18036, 4.181548, 4.18315, 4.185134, 4.18749, 4.19022, 4.19334, 4.196871, 4.20084, 4.205275, 4.210209, 4.215674, 4.221702, 4.228329, 4.235587, 4.243511, 4.252136, 4.261498, 4.271633, 4.282581, 4.294382, 4.30708, 4.32072, 4.335353, 4.351033, 4.367818, 4.385773, 4.404968, 4.425481, 4.447399, 4.470817, 4.495843, 4.522594, 4.551205, 4.581827, 4.614628, 4.649801, 4.687565],
  HFG: [2489.042, 2477.1871, 2465.3517, 2453.5193, 2441.6762, 2429.8112, 2417.9146, 2405.9773, 2393.9909, 2381.9471, 2369.8378, 2357.6545, 2345.3886, 2333.0312, 2320.5728, 2308.0035, 2295.3131, 2282.4906, 2269.5248, 2256.4037, 2243.1151, 2229.6462, 2215.9837, 2202.1141, 2188.0234, 2173.6975, 2159.1217, 2144.2813, 2129.1612, 2113.746, 2098.0202, 2081.9679, 2065.5727, 2048.8181, 2031.6868, 2014.1611, 1996.2227, 1977.8525, 1959.0305, 1939.7357, 1919.9462, 1899.6385, 1878.788, 1857.3684, 1835.3515, 1812.7071],
  RHO: [999.9172, 999.6546, 999.0561, 998.1618, 997.0034, 995.6062, 993.991, 992.1751, 990.1728, 987.9962, 985.6557, 983.1602, 980.5173, 977.7337, 974.815, 971.7662, 968.5918, 965.2953, 961.8802, 958.3491, 954.7043, 950.948, 947.0817, 943.1066, 939.0238, 934.834, 930.5375, 926.1344, 921.6246, 917.0077, 912.283, 907.4495, 902.506, 897.451, 892.2826, 886.999, 881.5975, 876.0757, 870.4303, 864.6581, 858.7553, 852.7176, 846.5406, 840.219, 833.7473, 827.1192]
};
const LP = AG.P.map(log);
// interpolación con el polinomio de cuatro puntos vecinos
function tab(V, T) { const u = (T - 5) / 5, n = V.length, i = entre(Math.floor(u) - 1, 0, n - 4), t = u - i, a = V[i], b = V[i + 1], c = V[i + 2], d = V[i + 3]; return -a * (t - 1) * (t - 2) * (t - 3) / 6 + b * t * (t - 2) * (t - 3) / 2 - c * t * (t - 1) * (t - 3) / 2 + d * t * (t - 1) * (t - 2) / 6; }
const pvAgua = T => exp(tab(LP, T));
M.cpW = T => tab(AG.CP, T) * M.MM.agua;                          // J/(mol·K)
M.lamW = T => tab(AG.HFG, T) * M.MM.agua / 1000;                 // kJ/mol
M.rhoW = T => tab(AG.RHO, T);

/* ── Las demás presiones de vapor ── */
const ant = (a, b, c) => T => pow(10, a - b / (T + c)) * MMHG, dippr = k => T => { const t = T + K0; return exp(k[0] + k[1] / t + k[2] * log(t) + k[3] * pow(t, k[4])) / 1000; }, clara = (a, b, c) => T => { const t = T + K0; return exp(a + b / t + c / (t * t)); };
M.ANT = { etanolBaja: [8.1122, 1592.864, 226.184], etanolAlta: [7.5867, 1281.59, 193.768], limoneno: [7.49358, 1936.23, 244.4] };
M.DIPPR = { benceno: [83.107, -6486.2, -9.2194, 6.9844e-6, 2], tolueno: [76.945, -6729.8, -8.179, 5.3017e-6, 2] };
M.CLARA = { limoneno: [13.84, -3260, -4.02e5], linalol: [12.68, -1940, -8.77e5] };
const eB = ant(...M.ANT.etanolBaja), eA = ant(...M.ANT.etanolAlta), limA = ant(...M.ANT.limoneno), limC = clara(...M.CLARA.limoneno);
M.pv = { agua: pvAgua, etanol: T => T <= 85 ? eB(T) : eA(T), benceno: dippr(M.DIPPR.benceno), tolueno: dippr(M.DIPPR.tolueno), limoneno: limA, limonenoCl: limC, linalol: clara(...M.CLARA.linalol) };

/* ── Los coeficientes de actividad del etanol (1) y el agua (2) ── */
M.WIL = { d12: 325.0757, d21: 953.2792, V1: 58.68, V2: 18.07 }; M.VL = [1.6798, 0.9227]; M.MG = [1.6022, 0.7947];
M.lambdas = T => { const w = M.WIL, r = R_CAL * (T + K0); return [w.V2 / w.V1 * exp(-w.d12 / r), w.V1 / w.V2 * exp(-w.d21 / r)]; };
function gama(x, T, mod) {
  const x2 = 1 - x; if (mod === 'raoult') return [1, 1];
  if (mod === 'vanlaar') { const [A, B] = M.VL, d = A * x + B * x2; return [exp(A * (B * x2 / d) ** 2), exp(B * (A * x / d) ** 2)]; }
  if (mod === 'margules') { const [A, B] = M.MG; return [exp(x2 * x2 * (A + 2 * (B - A) * x)), exp(x * x * (B + 2 * (A - B) * x2))]; }
  const [a12, a21] = M.lambdas(T), a = x + a12 * x2, b = x2 + a21 * x, t = a12 / a - a21 / b; return [exp(x2 * t) / a, exp(-x * t) / b];
}
M.gama = gama;

/* ── Una raíz entre a y b (Brent) ── */
function raiz(f, a, b, tol = 1e-10) {
  let fa = f(a), fb = f(b); if (fa === 0) return a; if (fb === 0) return b; if (fa * fb > 0) return NaN;
  let c = a, fc = fa, d = b - a, e = d;
  for (let i = 0; i < 90; i++) {
    if (fb * fc > 0) { c = a; fc = fa; d = e = b - a; } if (abs(fc) < abs(fb)) { a = b; b = c; c = a; fa = fb; fb = fc; fc = fa; }
    const t = 2e-16 * abs(b) + tol / 2, m = (c - b) / 2; if (abs(m) <= t || fb === 0) return b;
    if (abs(e) >= t && abs(fa) > abs(fb)) { let p, q; const s = fb / fa; if (a === c) { p = 2 * m * s; q = 1 - s; } else { const u = fa / fc, r = fb / fc; p = s * (2 * m * u * (u - r) - (b - a) * (r - 1)); q = (u - 1) * (r - 1) * (s - 1); } if (p > 0) q = -q; else p = -p; if (2 * p < min(3 * m * q - abs(t * q), abs(e * q))) { e = d; d = p / q; } else { d = m; e = m; } } else { d = m; e = m; }
    a = b; fa = fb; b += abs(d) > t ? d : m > 0 ? t : -t; fb = f(b);
  }
  return b;
}
M.raiz = raiz;
// guarda lo que ya calculó, para no repetir curvas mientras se mueve un control que no las cambia
const memo = f => { const m = new Map(); return (...a) => { const k = a.join('|'); if (m.has(k)) return m.get(k); const v = f(...a); if (m.size > 60) m.delete(m.keys().next().value); m.set(k, v); return v; }; };
M.hierve = memo((c, p) => raiz(T => log(M.pv[c](T) / p), 5, 229));

/* ── Una pareja: burbuja, rocío y flash ── */
const PAR = { EA: ['etanol', 'agua'], BT: ['benceno', 'tolueno'], LL: ['limoneno', 'linalol'], LC: ['limonenoCl', 'linalol'] }; M.PAR = PAR;
const g2 = (m, x, T, mod) => m === 'EA' ? gama(x, T, mod) : [1, 1];
M.pBurb = (m, x, T, mod = 'wilson') => { const [a, b] = PAR[m], g = g2(m, x, T, mod); return x * g[0] * M.pv[a](T) + (1 - x) * g[1] * M.pv[b](T); };
// T de burbuja y composición del vapor de un líquido x a la presión p
M.burbuja = (m, x, p, mod = 'wilson') => {
  const [a, b] = PAR[m], Ta = M.hierve(a, p), Tb = M.hierve(b, p), T = raiz(t => log(M.pBurb(m, x, t, mod) / p), min(Ta, Tb) - 12, max(Ta, Tb) + .5), g = g2(m, x, T, mod), pa = M.pv[a](T), pb = M.pv[b](T), K1 = g[0] * pa / p, K2 = g[1] * pb / p;
  return { x, T, y: entre(x * K1, 0, 1), g1: g[0], g2: g[1], pv1: pa, pv2: pb, K1, K2, alfa: K1 / K2 };
};
// el líquido que deja una fracción psi en el vapor: z = (1 − psi) x + psi y
M.flashPsi = (m, z, p, psi, mod = 'wilson') => { const x = psi <= 0 ? z : raiz(u => (1 - psi) * u + psi * M.burbuja(m, u, p, mod).y - z, 0, 1, 1e-12); return { ...M.burbuja(m, x, p, mod), psi }; };
M.flashT = (m, z, p, T, mod = 'wilson') => {
  const b = M.burbuja(m, z, p, mod), d = M.flashPsi(m, z, p, 1, mod), c = { Tb: b.T, yb: b.y, Td: d.T, xd: d.x };
  if (T <= b.T) return { ...b, ...c, fase: 'L', psi: 0, T, x: z, y: b.y }; if (T >= d.T) return { ...d, ...c, fase: 'V', psi: 1, T, x: d.x, y: z };
  const x = raiz(u => log(M.pBurb(m, u, T, mod) / p), min(d.x, z), max(d.x, z), 1e-12), q = M.burbuja(m, x, p, mod); return { ...q, ...c, fase: 'D', T, psi: entre((z - q.x) / (q.y - q.x), 0, 1) };
};
// la curva completa a una presión, con puntos más juntos en los extremos
M.curva = memo((m, p, mod) => { const L = [], n = 72; for (let i = 0; i <= n; i++) { const x = (1 - Math.cos(PI * i / n)) / 2, q = M.burbuja(m, x, p, mod); L.push([x, q.T, x === 0 ? 0 : x === 1 ? 1 : q.y, q.g1, q.g2, q.alfa]); } return L; });
M.azeotropo = memo((p, mod) => { const h = x => log(M.burbuja('EA', x, p, mod).alfa); if (h(.2) <= 0 || h(.99999) >= 0) return null; const x = raiz(h, .2, .99999, 1e-11); return { x, T: M.burbuja('EA', x, p, mod).T }; });
// lo medido a 101,325 kPa que compara el capítulo 29: x, y del etanol y T
M.MEDIDO = [[.019, .17, 95.5], [.0721, .3891, 89], [.0966, .4375, 86.7], [.1238, .4704, 85.3], [.1661, .5089, 84.1], [.2337, .5445, 82.7], [.2608, .558, 82.3], [.3273, .5826, 81.5], [.3965, .6122, 80.7], [.5079, .6564, 79.8], [.5198, .6599, 79.7], [.5732, .6841, 79.3], [.6763, .7385, 78.74], [.7472, .7815, 78.41], [.8943, .8943, 78.15]];
M.AZ_MED = [.8943, 78.15];

/* ── Dos líquidos que no se mezclan: cada uno pone su presión ── */
M.inmiscibles = memo((p, ec) => { const T = raiz(t => log((pvAgua(t) + M.pv[ec](t)) / p), 5, 130), pa = pvAgua(T), po = M.pv[ec](T), rel = po * M.MM.limoneno / (pa * M.MM.agua); return { T, pa, po, y: po / p, rel, w: rel / (1 + rel) }; });
M.rocioInm = (y, p, ec) => { const h = M.inmiscibles(p, ec); return y <= h.y ? M.hierve('agua', (1 - y) * p) : M.hierve(ec, y * p); };

/* ── El calor del licor ── */
M.CP_E = 2.44 * M.MM.etanol; M.lamE = T => 845 * M.MM.etanol / 1000 * pow((514 - T - K0) / (514 - 78.31 - K0), .38);
M.cpMez = (z, T) => z * M.CP_E + (1 - z) * M.cpW(T); M.lamMez = (y, T) => y * M.lamE(T) + (1 - y) * M.lamW(T);
M.calor = (z, Tal, q, F) => { const cp = M.cpMez(z, (Tal + q.T) / 2), lam = M.lamMez(q.y, q.T), n = F / 3.6, sen = n * cp * (q.T - Tal) / 1000, lat = n * q.psi * lam; return { cp, lam, lamE: M.lamE(q.T), lamW: M.lamW(q.T), cpW: M.cpW((Tal + q.T) / 2), sen, lat, Q: sen + lat }; };
/* El flash por válvula: el calor sensible que suelta el líquido al enfriarse es el que vaporiza */
M.TFde = (z, p, psi) => { const q = M.flashPsi('EA', z, p, psi), lam = M.lamMez(q.y, q.T); let TF = q.T + psi * lam * 1000 / M.cpMez(z, q.T + 15); for (let i = 0; i < 20; i++) TF = q.T + psi * lam * 1000 / M.cpMez(z, (q.T + TF) / 2); return { ...q, lam, TF, cp: M.cpMez(z, (q.T + TF) / 2) }; };
M.valvula = (z, p, TF) => {
  const b = M.burbuja('EA', z, p), pb = M.pBurb('EA', z, TF); if (TF <= b.T) return { ...b, x: z, psi: 0, T: TF, TF, pb, Tb: b.T, cp: M.cpMez(z, TF), lam: M.lamMez(b.y, b.T), fase: 'L' };
  const bal = s => { const q = M.flashPsi('EA', z, p, s); return M.cpMez(z, (q.T + TF) / 2) * (TF - q.T) - s * M.lamMez(q.y, q.T) * 1000; }, psi = raiz(bal, 0, .6, 1e-10), q = M.flashPsi('EA', z, p, psi);
  return { ...q, TF, pb, Tb: b.T, cp: M.cpMez(z, (q.T + TF) / 2), lam: M.lamMez(q.y, q.T), fase: 'D' };
};
M.curvaValvula = memo((z, p) => { const L = []; for (let i = 0; i <= 28; i++) { const q = M.TFde(z, p, i / 100); L.push([q.TF, q.psi, M.pBurb('EA', z, min(q.TF, 228)), q.T]); } return L; });
M.curvaFlash = memo((z, p) => { const L = []; for (let i = 0; i <= 40; i++) { const q = M.flashPsi('EA', z, p, i / 40); L.push([i / 40, q.T, q.x, q.y]); } return L; });
// simulador: el tambor del dibujo, de 0,8 m de diámetro, con el vapor como gas ideal y las densidades del agua y del etanol
M.D_LICOR = .8;
M.tamborLicor = (q, p, V) => { const mm = q.y * M.MM.etanol + (1 - q.y) * M.MM.agua, rG = p * mm / (8.314462 * (q.T + K0)), we = q.x * M.MM.etanol / (q.x * M.MM.etanol + (1 - q.x) * M.MM.agua), rL = 1 / (we / 735 + (1 - we) / M.rhoW(q.T)), v = V / 3.6 * mm / 1000 / rG / (PI * M.D_LICOR ** 2 / 4), vm = M.souders(.07, rL, rG); return { rG, rL, v, vm }; };

/* ── Rachford-Rice ── */
M.COMP = ['H2', 'CH4', 'C6H6', 'C7H8'];
M.V103 = { F: 177.421771, z: [.0077, .027193, .725408, .239699], K: [666.214837, 116.123174, .095531, .031223], p: 2.8, T: 40, rG: 1.921882, rL: 869.775651, Mm: [2.016, 16.043, 78.11, 92.14] };
M.frr = (z, K, s) => z.reduce((t, c, i) => t + c * (1 - K[i]) / (1 + s * (K[i] - 1)), 0);
M.dfrr = (z, K, s) => z.reduce((t, c, i) => t + c * (K[i] - 1) ** 2 / (1 + s * (K[i] - 1)) ** 2, 0);
// Newton; un paso que sale del intervalo se cambia por el punto medio entre Ψ y el extremo que cruzó
M.newton = (z, K, s0) => { const lo = 1 / (1 - max(...K)), hi = 1 / (1 - min(...K)), L = []; let s = s0; for (let i = 0; i < 60; i++) { const f = M.frr(z, K, s), d = M.dfrr(z, K, s), c = s - f / d, n = c > lo && c < hi ? c : (s + (c <= lo ? lo : hi)) / 2; L.push({ s, f, d, crudo: c, n, cor: n !== c }); if (abs(n - s) < 1e-9) break; s = n; } return { lo, hi, L }; };
// la alimentación con otra cantidad de gases disueltos, en la misma proporción entre ellos y entre los líquidos
M.zDe = g => { const z = M.V103.z, a = z[0] + z[1], b = z[2] + z[3]; return [g * z[0] / a, g * z[1] / a, (1 - g) * z[2] / b, (1 - g) * z[3] / b]; };
M.rachford = (g, p, s0) => {
  const z = M.zDe(g), K = M.V103.K.map(k => k * M.V103.p / p), f0 = M.frr(z, K, 0), f1 = M.frr(z, K, 1), zK = z.reduce((t, c, i) => t + c * K[i], 0), zk = z.reduce((t, c, i) => t + c / K[i], 0), dos = f0 < 0 && f1 > 0, psi = dos ? raiz(s => M.frr(z, K, s), 0, 1, 1e-14) : f0 >= 0 ? 0 : 1;
  const x = z.map((c, i) => c / (1 + psi * (K[i] - 1))), y = x.map((c, i) => c * K[i]), sy = y.reduce((a, b) => a + b, 0), rec = z.map((c, i) => psi * K[i] / (1 + psi * (K[i] - 1))), V = M.V103.F * psi, L = M.V103.F - V, mm = (v, s) => v.reduce((t, c, i) => t + c * M.V103.Mm[i], 0) / s;
  const MG = mm(y, sy), ML = mm(x, x.reduce((a, b) => a + b, 0)); return { g, p, z, K, f0, f1, zK, zk, dos, psi, x, y: y.map(c => c / sy), rec, V, L, MG, ML, mG: V * MG, mL: L * ML, nw: dos ? M.newton(z, K, s0) : null };
};
M.curvaRec = memo(g => { const L = []; for (let i = 0; i <= 50; i++) { const p = 1.1 * pow(8 / 1.1, i / 50), q = M.rachford(g, p, 0); L.push([p, ...q.rec, q.psi]); } return L; });

/* ── El tamaño del tambor ── */
M.souders = (K, rL, rG) => K * sqrt((rL - rG) / rG); const arr = x => ceil(+(x / .1).toFixed(6)) * .1; M.arr = arr;
M.vertical = (QL, t, D) => { const zL = QL * 60 * t / (PI * D * D / 4), a = max(D / 2, .6), b = max(D, 1), L = zL + a + b + .4; return { zL, a, b, c: .4, L, LD: L / D, Vt: L * PI * D * D / 4 }; };
M.horizontal = (QL, QG, vs, t, D) => { const VL = QL * 60 * t, Lc = 8 * VL / (PI * D * D), L = max(.1, arr(Lc)), va = QG / (PI * D * D / 8); return { VL, Lc, L, LD: L / D, va, zV: D / 2, tc: D / 2 / vs, tg: va > 0 ? L / va : Infinity, tr: L * PI * D * D / 8 / QL / 60, Vt: L * PI * D * D / 4 }; };
const AROMA = { rG: .130754, rL: 983.130411, mG: 357.142857, mL: 9642.857143, K: .061, p: 20 }; M.AROMA = AROMA;
M.servicio = (serv, rr) => {
  if (serv === 'aroma') return { rG: AROMA.rG, rL: AROMA.rL, QG: AROMA.mG / AROMA.rG / 3600, QL: AROMA.mL / AROMA.rL / 3600, K: AROMA.K, mG: AROMA.mG, mL: AROMA.mL };
  // simulador: con otra presión u otra alimentación, la densidad del gas sigue a la presión y a la masa molar, con la Z de la planta
  const v = M.V103, c = v.c = v.c || M.rachford(v.z[0] + v.z[1], v.p, 0), rG = v.rG * rr.p / v.p * rr.MG / c.MG; return { rG, rL: v.rL, QG: rr.mG / rG / 3600, QL: rr.mL / v.rL / 3600, K: .07, mG: rr.mG, mL: rr.mL };
};
M.tambor = (st, rr) => {
  const s = M.servicio(st.serv, rr), v7 = M.souders(s.K, s.rL, s.rG), vs = .15 * v7, vm = st.pos === 'h' || !st.malla ? vs : v7, D = st.D, VL = s.QL * 60 * st.tr, Dm = u => sqrt(4 * s.QG / (PI * u)), ho = M.horizontal(s.QL, s.QG, vs, st.tr, D), ve = M.vertical(s.QL, st.tr, D);
  // vertical: el diámetro con que el gas llega a su velocidad máxima; horizontal: el diámetro en que la gota ya no alcanza a caer hasta el líquido
  const Dmin = st.pos === 'h' ? 0 : Dm(vm), Dmax = s.QG > 0 ? 2 * vs * VL / s.QG : Infinity;
  const Dr = st.pos === 'h' ? arr(pow(8 * VL / (PI * 3), 1 / 3)) : st.serv === 'aroma' ? arr(Dmin) : M.optimo(s.QL, st.tr, Dmin), q = st.pos === 'h' ? ho : ve, v = s.QG / (PI * D * D / 4);
  return { ...s, serv: st.serv, pos: st.pos, malla: st.malla, tr: st.tr, D, v7, vs, vm, VL, Dmin, Dmax, Dr, ho, ve, L: q.L, LD: q.LD, Vt: q.Vt, v, uso: st.pos === 'h' ? (isFinite(ho.tg) ? ho.tc / ho.tg : 0) : v / vm };
};
// el diámetro, por décimos y no menor que el mínimo, que deja L/D más cerca de 3
M.optimo = (QL, t, Dmin) => { let D = 0, m = 1e9; for (let i = max(1, Math.round(arr(Dmin) * 10)); i <= 30; i++) { const e = abs(M.vertical(QL, t, i / 10).LD - 3); if (e < m - 1e-12) { m = e; D = i / 10; } } return D; };

/* ── El caso del curso: el flash del licor de la pectina (ejemplo 30.1) ── */
M.CASO = {
  z: 20, p: 73.7, fija: 'psi', psi: 20, Td: 77, F: 100, Tal: 35, TF: 95, pl: 300,
  mez: 'BT', zA: 50, TA: 95, pA: 101.325, mod: 'wilson', xA: 89.4, TI: 100, wA: 30, eq: 'limoneno', par: 'LL', lp: log10(1.5), xV: 50,
  g: 3.4893, pB: 2.8, s0: 0, paso: 8, serv: 'v103', pos: 'h', malla: true, tr: 10, D: 1.4
};
// el intervalo de temperaturas del diagrama de una pareja a su presión
M.rangoT = st => { const [a, b] = PAR[st.mez], u = M.hierve(a, st.pA), v = M.hierve(b, st.pA), z = st.mez === 'EA' ? 4 : 5; return [Math.floor(min(u, v) - z), ceil(max(u, v) + z)]; };
// al cambiar lo que se fija en el tambor, el otro valor queda en el del mismo estado; la temperatura del diagrama queda en su intervalo
M.ajustar = (st, k) => {
  if (k === 'mez' || k === 'pA') { const [a, b] = M.rangoT(st); st.TA = entre(st.TA, a, b); }
  if (k === 'fija') { if (st.fija === 'T') st.Td = Math.round(10 * M.flashPsi('EA', st.z / 100, st.p, st.psi / 100).T) / 10; else st.psi = Math.round(1000 * M.flashT('EA', st.z / 100, st.p, st.Td).psi) / 10; }
};
M.calcular = st => {
  const R = { s: { ...st } };
  { // el tambor del licor
    const z = st.z / 100, p = st.p, b = M.burbuja('EA', z, p), d = M.flashPsi('EA', z, p, 1), q = st.fija === 'T' ? M.flashT('EA', z, p, st.Td) : { ...M.flashPsi('EA', z, p, st.psi / 100), fase: 'D' }, F = st.F, V = F * q.psi, L = F - V;
    const mm = x => x * M.MM.etanol + (1 - x) * M.MM.agua, l = R.l = { ...q, z, p, Tb: b.T, yb: b.y, Td: d.T, xd: d.x, F, V, L, rec: q.psi * q.y / z, mV: V * mm(q.y), mL: L * mm(q.x), wV: q.y * M.MM.etanol / mm(q.y), wL: q.x * M.MM.etanol / mm(q.x), wF: z * M.MM.etanol / mm(z), curva: M.curva('EA', p, 'wilson'), az: M.azeotropo(p, 'wilson') };
    l.t = M.tamborLicor(l, p, V); R.c = M.calor(z, st.Tal, l, F); R.c.Tal = st.Tal; R.c.F = F; R.c.por = V > 0 ? R.c.Q / (V * l.y) * 3.6 : NaN;
    const v = R.v = M.valvula(z, p, st.TF); v.z = z; v.p = p; v.pl = st.pl; v.antes = st.pl < v.pb; v.V = F * v.psi; v.L = F - v.V; v.rec = v.psi * v.y / z; v.pide = M.TFde(z, p, .2); v.pide.pb = M.pBurb('EA', z, min(228, v.pide.TF)); v.t = M.tamborLicor(v, p, v.V);
  }
  { // el equilibrio
    const z = st.zA / 100, p = st.pA, m = st.mez, mod = st.mod, d = R.d = M.flashT(m, z, p, st.TA, mod); Object.assign(d, { m, mod, z, p, curva: M.curva(m, p, mod), T1: M.hierve(PAR[m][0], p), T2: M.hierve(PAR[m][1], p), rec: d.psi * d.y / z });
    if (m === 'EA' && mod !== 'wilson') d.wil = M.curva(m, p, 'wilson'); if (m === 'EA' && mod === 'wilson') { d.rao = M.curva(m, p, 'raoult'); d.TbR = M.burbuja(m, z, p, 'raoult').T; }
    const a = R.a = M.burbuja('EA', st.xA / 100, p, mod); Object.assign(a, { p, mod, az: M.azeotropo(p, mod), curva: M.curva('EA', p, mod), T1: M.hierve('etanol', p), T2: M.hierve('agua', p), mar: abs(p - M.P_MAR) < .4 });
    const h = R.i = { ...M.inmiscibles(p, st.eq), p, ec: st.eq, Ta: M.hierve('agua', p), To: M.hierve(st.eq, p) }; h.hierve = st.TI >= h.T; h.Tr = min(st.TI, h.T); h.pw = pvAgua(h.Tr); h.pl = M.pv[st.eq](h.Tr); h.w0 = st.wA / 100;
    const pv = pow(10, st.lp), c = st.eq === 'limoneno' ? 'LL' : 'LC', q = R.o = { ...M.burbuja(c, st.xV / 100, pv), p: pv, par: st.par, c }; q.Tl = M.hierve(st.eq, pv); q.Tn = M.hierve('linalol', pv); q.al = T => M.pv[st.eq](T) / M.pv.linalol(T); q.a1 = q.al(q.Tl); q.a2 = q.al(q.Tn); q.m1 = q.al(M.hierve(st.eq, M.P_MAR)); q.m2 = q.al(M.hierve('linalol', M.P_MAR)); q.TnM = M.hierve('linalol', M.P_MAR); q.xm = q.x / (q.x + (1 - q.x)); q.e = M.burbuja('EA', st.xV / 100, p); q.ec = M.curva('EA', p, 'wilson'); q.eaz = M.azeotropo(p, 'wilson');
  }
  R.r = M.rachford(st.g / 100, st.pB, st.s0); R.r.paso = st.paso; R.r.np = R.r.nw ? R.r.nw.L.length : 0; R.t = M.tambor(st, R.r);
  return R;
};
export default M;
