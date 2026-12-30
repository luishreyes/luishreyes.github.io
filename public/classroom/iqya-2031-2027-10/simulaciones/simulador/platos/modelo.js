const salida = {};
/* El modelo del explorador: los capítulos 36 (platos), 37 (empaque) y 35 (vacío) del libro, con las mismas ecuaciones de
   platos.py, empaque.py y especial.py. No toca la página: se puede cargar con node y vm (herramientas/explorador-platos/).
   Los platos: Fair con el área de orificios, Eduljee, Francis, la caída en tres partes, el bajante, el arrastre de la carta
   y los 43 platos de la columna de etanol, cada uno a la presión que le deja lo que cae en los de arriba.
   El empaque: Robbins, Kister y Gill, el mojado, el HETP con sus correcciones y la columna iterada etapa por etapa.
   El vacío: las presiones de vapor de Clará, la caída por etapa y los dos internos de la columna del aceite.
   Caudales en kg/s, kmol/h o kg/h; presiones en kPa; alturas de líquido en mm; T en °C. */
salida.Modelo = (function () {
  'use strict';
  var M = {};
  var ME = 46.069, MW = 18.015, R_GAS = 8.314462618, MMHG = 0.1333224, R_CAL = 1.987204;
  var SAT_T0 = 30, SAT = [4.2469708, 4.3703981, 4.4969308, 4.6266341, 4.759574, 4.8958175, 5.035433, 5.1784897, 5.3250579, 5.4752092, 5.6290161, 5.7865524, 5.9478929,
    6.1131137, 6.2822919, 6.4555059, 6.6328352, 6.8143605, 7.0001638, 7.1903282, 7.3849381, 7.584079, 7.7878379, 7.9963029, 8.2095633, 8.4277098,
    8.6508345, 8.8790304, 9.1123923, 9.3510161, 9.5949988, 9.8444393, 10.099437, 10.360094, 10.626513, 10.898797, 11.177053, 11.461386, 11.751906,
    12.048722, 12.351946, 12.661689, 12.978067, 13.301194, 13.631188, 13.968168, 14.312253, 14.663564, 15.022227, 15.388364, 15.762101, 16.143568,
    16.532893, 16.930207, 17.335643, 17.749334, 18.171417, 18.602029, 19.041308, 19.489396, 19.946434, 20.412567, 20.88794, 21.372701, 21.866997,
    22.370981, 22.884804, 23.408621, 23.942587, 24.486859, 25.041598, 25.606964, 26.18312, 26.77023, 27.368461, 27.977981, 28.598961, 29.231571,
    29.875985, 30.532379, 31.20093, 31.881817, 32.575221, 33.281325, 34.000313, 34.732373, 35.477691, 36.23646, 37.00887, 37.795117, 38.595396, 39.409905,
    40.238844, 41.082415, 41.940822, 42.81427, 43.702968, 44.607124, 45.526951, 46.462663, 47.414474, 48.382603, 49.367269, 50.368695, 51.387103,
    52.422719, 53.475772, 54.54649, 55.635107, 56.741855, 57.866972, 59.010694, 60.173262, 61.354918, 62.555907, 63.776474, 65.016869, 66.277342,
    67.558145, 68.859534, 70.181766, 71.525099, 72.889794, 74.276116, 75.684329, 77.114701, 78.567502, 80.043004, 81.541481, 83.063209, 84.608466,
    86.177534, 87.770695, 89.388235, 91.030439, 92.697598, 94.390004, 96.107949, 97.851731, 99.621646, 101.418, 103.24108, 105.09121, 106.96869,
    108.87383, 110.80694, 112.76833, 114.75832, 116.77723, 118.82538, 120.90309, 123.01069, 125.1485, 127.31686, 129.51608, 131.74652, 134.00851,
    136.30238, 138.62847, 140.98714, 143.37871, 145.80355, 148.262, 150.75442, 153.28115, 155.84256, 158.439, 161.07084, 163.73844, 166.44216, 169.18238,
    171.95946, 174.77378, 177.62572, 180.51564, 183.44394, 186.41098, 189.41717, 192.46287, 195.5485, 198.67442, 201.84104, 205.04876, 208.29797,
    211.58907, 214.92247, 218.29856, 221.71777, 225.1805, 228.68715, 232.23815, 235.83391, 239.47486, 243.1614, 246.89398, 250.673, 254.4989, 258.37212,
    262.29308, 266.26222, 270.27998, 274.34679, 278.4631, 282.62936, 286.84601, 291.1135, 295.43228, 299.8028, 304.22553, 308.70091, 313.22942, 317.81151,
    322.44765, 327.1383, 331.88394, 336.68504, 341.54207, 346.45551, 351.42584, 356.45355, 361.5391, 366.68299, 371.88572, 377.14776, 382.46961,
    387.85177, 393.29473, 398.79899, 404.36506, 409.99344, 415.68464, 421.43916, 427.25752, 433.14022, 439.0878, 445.10075, 451.17961, 457.32489,
    463.53712, 469.81682, 476.16454, 482.58079, 489.06611, 495.62103, 502.24611, 508.94186, 515.70884, 522.5476, 529.45867, 536.44262, 543.49998,
    550.63131, 557.83718, 565.11814, 572.47474, 579.90755, 587.41714, 595.00407, 602.66891, 610.41224, 618.23462];
  var RHO_W = [995.60618, 993.99104, 992.17512, 990.17279, 987.99621, 985.65573, 983.16022, 980.51732, 977.73366, 974.81496, 971.76622, 968.59176, 965.29533,
    961.88017, 958.34905, 954.70434, 950.948, 947.08167, 943.10662, 939.02383, 934.83399, 930.53748, 926.13441, 921.62464, 917.00774, 912.28301,
    907.44951, 902.50599];
  var SIG_W = [71.194151, 70.402134, 69.596312, 68.776848, 67.943906, 67.097654, 66.238263, 65.365907, 64.480765, 63.58302, 62.672855, 61.750462, 60.816033,
    59.869768, 58.911869, 57.942543, 56.962004, 55.970468, 54.96816, 53.955307, 52.932146, 51.898917, 50.855869, 49.803255, 48.74134, 47.670392,
    46.590691, 45.502523];
  var MU_W = [0.79722379, 0.71911946, 0.65271695, 0.59575377, 0.54649836, 0.50360543, 0.4660155, 0.43288395, 0.40352993, 0.37739915, 0.35403616, 0.33306369,
    0.31416683, 0.29708089, 0.28158201, 0.26747972, 0.25461112, 0.24283614, 0.23203381, 0.2220992, 0.2129409, 0.20447899, 0.19664333, 0.18937215,
    0.18261087, 0.17631112, 0.1704299, 0.16492886];
  // PE8 tabla 2-112: densidad del etanol con agua a 20 °C (g/cm³), de 0 a 100 % en masa de uno en uno
  var RHO20 = [0.99823, 0.99636, 0.99453, 0.99275, 0.99103, 0.98938, 0.9878, 0.98627, 0.98478, 0.98331, 0.98187, 0.98047, 0.9791, 0.97775, 0.97643, 0.97514, 0.97387,
    0.97259, 0.97129, 0.96997, 0.96864, 0.96729, 0.96592, 0.96453, 0.96312, 0.96168, 0.9602, 0.95867, 0.9571, 0.95548, 0.95382, 0.95212, 0.95038, 0.9486,
    0.94679, 0.94494, 0.94306, 0.94114, 0.93919, 0.9372, 0.93518, 0.93314, 0.93107, 0.92897, 0.92685, 0.92472, 0.92257, 0.92041, 0.91823, 0.91604,
    0.91384, 0.9116, 0.90936, 0.90711, 0.90485, 0.90258, 0.90031, 0.89803, 0.89574, 0.89344, 0.89113, 0.88882, 0.8865, 0.88417, 0.88183, 0.87948, 0.87713,
    0.87477, 0.87241, 0.87004, 0.86766, 0.86527, 0.86287, 0.86047, 0.85806, 0.85564, 0.85322, 0.85079, 0.84835, 0.8459, 0.84344, 0.84096, 0.83848,
    0.83599, 0.83348, 0.83095, 0.8284, 0.82583, 0.82323, 0.82062, 0.81797, 0.81529, 0.81257, 0.80983, 0.80705, 0.80424, 0.80138, 0.79846, 0.79547,
    0.79243, 0.78934];
  // las etapas de equilibrio de la columna de etanol con R_D = 1,1246 (capítulo 33)
  var XS = [0.772027111, 0.74829169, 0.72712918, 0.707426128, 0.688343064, 0.669156156, 0.649144525, 0.627483617, 0.603114081, 0.574545563, 0.539532991,
    0.49455245, 0.434167948, 0.351871276, 0.250384523, 0.16175671, 0.0685349017, 0.0141924842];
  /* ── Lo numérico ── */
  function entre(x, a, b) { return x < a ? a : x > b ? b : x; }
  // bisección; NaN si no cambia de signo
  function bis(f, a, b, n) {
    var fa = f(a), fb = f(b);
    if (!(fa * fb <= 0)) return NaN;
    for (var i = 0; i < (n || 60); i++) { var c = 0.5 * (a + b), fc = f(c); if ((fc < 0) === (fa < 0)) { a = c; fa = fc; } else b = c; }
    return 0.5 * (a + b);
  }
  // Brent, para lo que se repite mucho; NaN si no cambia de signo
  function raiz(f, a, b, tol) {
    var fa = f(a), fb = f(b), c, fc, d, e, p, q, r, s, m, t;
    if (fa === 0) return a;
    if (fb === 0) return b;
    if (!((fa > 0) !== (fb > 0))) return NaN;
    c = a; fc = fa; d = e = b - a; tol = tol || 1e-12;
    for (var i = 0; i < 200; i++) {
      if ((fb > 0) === (fc > 0)) { c = a; fc = fa; d = e = b - a; }
      if (Math.abs(fc) < Math.abs(fb)) { a = b; b = c; c = a; fa = fb; fb = fc; fc = fa; }
      t = 2.3e-16 * Math.abs(b) + 0.5 * tol; m = 0.5 * (c - b);
      if (Math.abs(m) <= t || fb === 0) return b;
      if (Math.abs(e) >= t && Math.abs(fa) > Math.abs(fb)) {
        s = fb / fa;
        if (a === c) { p = 2 * m * s; q = 1 - s; }
        else { q = fa / fc; r = fb / fc; p = s * (2 * m * q * (q - r) - (b - a) * (r - 1)); q = (q - 1) * (r - 1) * (s - 1); }
        if (p > 0) q = -q; else p = -p;
        if (2 * p < Math.min(3 * m * q - Math.abs(t * q), Math.abs(e * q))) { e = d; d = p / q; } else { d = m; e = m; }
      } else { d = m; e = m; }
      a = b; fa = fb;
      b += Math.abs(d) > t ? d : (m > 0 ? t : -t);
      fb = f(b);
    }
    return b;
  }
  function interp(xs, ys, v) {
    var lo = 0, hi = xs.length - 1;
    if (v <= xs[0]) return ys[0];
    if (v >= xs[hi]) return ys[hi];
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (xs[m] <= v) lo = m; else hi = m; }
    return ys[lo] + (ys[hi] - ys[lo]) * (v - xs[lo]) / (xs[hi] - xs[lo]);
  }
  // una tabla cada 5 °C desde 30, con la cúbica de sus cuatro vecinos
  function tab5(t, T) {
    var k = entre((T - 30) / 5, 0, t.length - 1), i = entre(Math.floor(k) - 1, 0, t.length - 4), u = k - i, s = 0;
    for (var a = 0; a < 4; a++) { var w = t[i + a]; for (var b = 0; b < 4; b++) if (b !== a) w *= (u - b) / (a - b); s += w; }
    return s;
  }
  M.bis = bis; M.raiz = raiz; M.interp = interp; M.entre = entre;
  // memoria de las últimas cuentas, para que un control no repita lo que ya se hizo
  function memoria(n) {
    var m = new Map();
    return function (k, f) { if (m.has(k)) return m.get(k); var v = f(); m.set(k, v); if (m.size > n) m.delete(m.keys().next().value); return v; };
  }

  /* ── El etanol con agua ── */
  var LSAT = SAT.map(Math.log), DME = [17.911, 17.642, 17.376, 17.106, 16.828, 16.537, 16.231, 15.905, 15.557, 15.181], TE = [250, 265, 280, 295, 310, 325, 340, 355, 370, 385];
  // el agua saturada entre dos puntos de la tabla: ln p es casi una recta contra 1/T
  function pvW(T) { var i = entre(Math.floor((T - SAT_T0) / 0.5), 0, LSAT.length - 2), a = SAT_T0 + 0.5 * i + 273.15; return Math.exp(LSAT[i] + (LSAT[i + 1] - LSAT[i]) * (T + 273.15 - a) * (a + 0.5) / (0.5 * (T + 273.15))); }
  function pvE(T) { return (T <= 85 ? Math.pow(10, 8.11220 - 1592.864 / (T + 226.184)) : Math.pow(10, 7.58670 - 1281.590 / (T + 193.768))) * MMHG; }
  function gamma(x, T) {
    var Tk = T + 273.15, l12 = 18.07 / 58.68 * Math.exp(-325.0757 / (R_CAL * Tk)), l21 = 58.68 / 18.07 * Math.exp(-953.2792 / (R_CAL * Tk));
    var x2 = 1 - x, a = x + l12 * x2, b = x2 + l21 * x, t = l12 / a - l21 / b;
    return [Math.exp(-Math.log(a) + x2 * t), Math.exp(-Math.log(b) - x * t)];
  }
  // la burbuja de un líquido de fracción x a p (kPa). La tabla del agua llega a 160 °C
  function burbuja(x, p) {
    p = entre(p, 8, 590);
    var f = function (t) { var g = gamma(x, t); return Math.log((x * g[0] * pvE(t) + (1 - x) * g[1] * pvW(t)) / p); };
    var T = raiz(f, 31, 159.5, 1e-9);
    return { T: T, y: x * gamma(x, T)[0] * pvE(T) / p };
  }
  function xEq(y, p) { return raiz(function (x) { return burbuja(x, p).y - y; }, 1e-6, 0.999, 1e-11); }
  function mEq(x, p) { var h = 1e-4, a = Math.min(x + h, 0.999), b = Math.max(x - h, 1e-6); return (burbuja(a, p).y - burbuja(b, p).y) / (a - b); }
  function rhoE(T) { return interp(TE, DME, T + 273.15) * ME; }
  function rhoL(x, T) {
    var Mm = x * ME + (1 - x) * MW, w = x * ME / Mm, k = entre(w * 100, 0, 100), i = Math.min(Math.floor(k), 99), r20 = (RHO20[i] + (RHO20[i + 1] - RHO20[i]) * (k - i)) * 1000;
    var VE = Mm / r20 - x * ME / 789.34 - (1 - x) * MW / 998.23;
    return Mm / (x * ME / rhoE(T) + (1 - x) * MW / tab5(RHO_W, T) + VE);
  }
  // Tamura con q = 2 para el etanol
  function sigma(x, T) {
    var TK = T + 273.15, sW = tab5(SIG_W, T), sE = -0.08185714286 * TK + 46.25856429, VW = MW / tab5(RHO_W, T) * 1000, VE = ME / rhoE(T) * 1000;
    var pW = (1 - x) * VW / ((1 - x) * VW + x * VE), B = Math.log10(pW * pW / (1 - pW));
    var Wt = 0.441 * (2 / TK) * (sE * Math.pow(VE, 2 / 3) / 2 - sW * Math.pow(VW, 2 / 3)), r = Math.pow(10, B + Wt);
    var q = (-r + Math.sqrt(r * r + 4 * r)) / 2;
    return Math.pow(q * Math.pow(sW, 0.25) + (1 - q) * Math.pow(sE, 0.25), 4);
  }
  var TMU = [325, 340, 355, 370], LMU = [669.49, 524.87, 417.88, 337.04].map(Math.log);
  function mu(x, T) { return x * Math.exp(interp(TMU, LMU, T + 273.15)) / 1000 + (1 - x) * tab5(MU_W, T); }     // mPa·s, promedio molar
  function rhoV(y, T, p) { return p * (y * ME + (1 - y) * MW) / (R_GAS * (T + 273.15)); }
  M.burbuja = burbuja; M.rhoL = rhoL; M.sigma = sigma; M.mu = mu; M.rhoV = rhoV;

  /* ── La columna de etanol del capítulo 33 ── */
  var F0 = 100, ZF = 0.20, XD = 0.80, XB = 0.02, D0 = F0 * (ZF - XB) / (XD - XB), B0 = F0 - D0, R_MIN = 0.86505955, R0 = 1.124577417, P_CIMA = 73.7, N43 = 43, ALIM = 40;
  var LR = R0 * D0, VR = LR + D0, LS = LR + F0, VS = VR, TV = 120.2;       // TV: el vapor saturado de 200 kPa que calienta
  M.COL = { F: F0, zF: ZF, xD: XD, xB: XB, D: D0, B: B0, Rmin: R_MIN, R0: R0, p: P_CIMA, N: N43, alim: ALIM, LR: LR, VR: VR, LS: LS, TV: TV };
  function op(x) { return x >= ZF ? (LR * x + D0 * XD) / VR : (LS * x - B0 * XB) / VS; }
  // y_B del vapor del rehervidor y x_N del líquido que le baja, por balance
  function fondoReh(p) { var b = burbuja(XB, p); return { y: b.y, xN: (VS * b.y + B0 * XB) / LS, T: b.T }; }

  /* ── El plato perforado (capítulo 36) ── */
  function geometria(o) {
    var D = o.D, Ac = Math.PI * D * D / 4, fr = o.bj, th = bis(function (a) { return (a - Math.sin(a)) / (2 * Math.PI) - fr; }, 1e-6, Math.PI, 60);
    var lw = D * Math.sin(th / 2), Ad = fr * Ac, Aa = Ac - 2 * Ad, Ah = o.ah * Aa, Ab = 0.05 * (D - 0.05) * (Math.PI - th), Acal = 0.1 * (lw + 0.05), Ap = Aa - Ab - Acal;
    var lp = Ap > 0 ? o.dh * Math.sqrt(0.9069 / (Ah / Ap)) : 0;
    return { D: D, Ac: Ac, Ad: Ad, An: Ac - Ad, Aa: Aa, Ah: Ah, Ap: Ap, lw: lw, ZL: D * Math.cos(th / 2), th: th, dh: o.dh, t: 3, hw: o.hw, hap: o.hw - 10, lt: o.lt, ah: o.ah, bj: fr, paso: lp / o.dh, nh: Ah / (Math.PI * o.dh * o.dh / 4e6) };
  }
  function FA(ah) { return Math.min(1, Math.max(0.8, 5 * ah + 0.5)); }
  function Kfair(FLV, lt) { return 0.0105 + 8.127e-4 * Math.pow(lt, 0.755) * Math.exp(-1.463 * Math.pow(FLV, 0.842)); }
  function K2(h) { return 34.00334 - 19.14372 * Math.pow(h, -0.40310); }
  function C0(dh, t) { var r = dh / t; return 0.85032 - 0.04231 * r + 0.0017954 * r * r; }
  // un plato con sus flujos y propiedades (d), su geometría (g) y los factores del vapor y del líquido
  function hidraulica(d, g, fv, fl) {
    var V = d.V * fv, L = d.L * fl, rG = d.rG, rL = d.rL, FLV = L / V * Math.sqrt(rG / rL), K0 = Kfair(FLV, g.lt), Fa = FA(g.ah), K = K0 * Fa;
    var vnf = K * Math.pow(d.sig / 20, 0.2) * Math.sqrt((rL - rG) / rG), QV = V / rG, vn = QV / g.An, vh = QV / g.Ah, how = 750 * Math.pow(L / (rL * g.lw), 2 / 3);
    var k2 = K2(g.hw + how), vmin = (k2 - 0.90 * (25.4 - g.dh)) / Math.sqrt(rG), co = C0(g.dh, g.t), hd = 51 * Math.pow(vh / co, 2) * rG / rL, hr = 12500 / rL, ht = hd + g.hw + how + hr;
    var Am = Math.min(g.Ad, g.hap / 1000 * g.lw), hdc = 166 * Math.pow(L / (rL * Am), 2), hb = g.hw + how + ht + hdc, lim = 0.5 * (g.lt + g.hw);
    return { V: V, L: L, rG: rG, rL: rL, sig: d.sig, FLV: FLV, K0: K0, FA: Fa, K: K, vnf: vnf, QV: QV, vn: vn, vh: vh, inund: vn / vnf, how: how, K2: k2, vmin: vmin, sost: vh / vmin, C0: co,
      hd: hd, hr: hr, ht: ht, dP: 9.81e-3 * ht * rL, Am: Am, hdc: hdc, hb: hb, hbLim: lim, colma: hb / lim, tr: g.Ad * hb / 1000 * rL / L, QLm: L / rL * 3600 / g.lw,
      cap: vn * Math.sqrt(rG / (rL - rG)) * Math.pow(20 / d.sig, 0.2) / Fa };
  }
  // el arrastre ψ de la carta 11.29 del Coulson
  var PSF = [0.0191, 0.0291, 0.067, 0.14, 0.22], LPSF = PSF.map(Math.log), PSP = [30, 35, 40, 45, 50, 60, 70, 80, 90], LPS = [
    [0.0032, 0.0063, 0.0108, 0.0181, 0.0279, 0.0472, 0.0792, 0.1334, 0.2082], [0.0029, 0.0053, 0.0085, 0.0135, 0.0200, 0.0337, 0.0540, 0.0924, 0.1492],
    [0.0022, 0.0036, 0.0052, 0.0072, 0.0101, 0.0162, 0.0256, 0.0401, 0.0626], [0.0016, 0.0023, 0.0032, 0.0040, 0.0052, 0.0078, 0.0122, 0.0182, 0.0269],
    [0.0013, 0.0018, 0.0023, 0.0027, 0.0034, 0.0047, 0.0070, 0.0100, 0.0142]].map(function (f) { return f.map(Math.log); });
  function psi(FLV, frac) {
    var pct = entre(100 * frac, 30, 90), ys = LPS.map(function (f) { return interp(PSP, f, pct); }), lf = Math.log(FLV), n = 5;
    if (lf <= LPSF[0]) return Math.exp(ys[0] + (ys[1] - ys[0]) / (LPSF[1] - LPSF[0]) * (lf - LPSF[0]));
    if (lf >= LPSF[n - 1]) return Math.exp(ys[n - 1] + (ys[n - 1] - ys[n - 2]) / (LPSF[n - 1] - LPSF[n - 2]) * (lf - LPSF[n - 1]));
    return Math.exp(interp(LPSF, ys, lf));
  }
  M.geometria = geometria; M.Kfair = Kfair; M.FA = FA; M.hidraulica = hidraulica; M.psi = psi; M.K2 = K2;

  // los platos que se pueden mirar: tres de la columna de etanol (ejemplos 36.1 a 36.5) y el del fondo de la columna de mosto (36.11)
  var PLATO = M.PLATO = {
    cima: { n: 1, nom: 'la cima', V: 0.55100371, L: 0.28599913, rG: 1.0441171, rL: 773.92441204, sig: 19.06300141, T: 70.32, p: 73.7, x: 0.77202711, sec: 'r' },
    p39: { n: 39, nom: 'el plato 39', V: 0.43985139, L: 0.18050396, rG: 1.11714781, rL: 872.85213078, sig: 24.23424238, T: 82.71, p: 102.34, x: 0.25038452, sec: 'r' },
    fondo: { n: 43, nom: 'el fondo', V: 0.31388568, L: 0.71081046, rG: 0.80894496, rL: 927.16058221, sig: 33.2122598, T: 89.04, p: 105.70, x: 0.08204336, sec: 's' },
    mosto: { n: 0, nom: 'el fondo de la columna de mosto', V: 8786.35171925 / 3600, L: 61175.42872982 / 3600, rG: 0.64975273, rL: 956.1757208, sig: 58.3316309, T: 103.0, p: 112.8, sec: 's' }
  };
  function geo(s, sec) { return geometria({ D: s.D, bj: s.bj / 100, ah: (sec === 's' ? s.ahS : s.ahR) / 100, dh: s.dh, hw: s.hw, lt: s.lt }); }
  // la carga (vapor y líquido a la vez, sobre la de pantalla) a la que se llega a cada límite
  var LIM = {
    lloriqueo: function (h) { return h.sost - 1; }, arrastre: function (h) { return psi(h.FLV, h.inund) - 0.1; }, inundacion: function (h) { return h.inund - 1; }, bajante: function (h) { return h.colma - 1; }
  };
  function cargaDe(d, g, k, f) { var r = bis(function (u) { return LIM[k](hidraulica(d, g, u, u * f)); }, 0.02, 30, 60); return r; }
  function limites(d, g, liq) {
    var o = {}; Object.keys(LIM).forEach(function (k) { o[k] = cargaDe(d, g, k, liq); });
    o.diseno = function (fr) { return bis(function (u) { return hidraulica(d, g, u, u * liq).inund - fr; }, 0.02, 30, 60); };
    // el techo: el que se alcanza primero al subir la carga
    o.techo = ['arrastre', 'inundacion', 'bajante'].filter(function (k) { return o[k] > 0; }).sort(function (a, b) { return o[a] - o[b]; })[0];
    return o;
  }
  function D80(d, s, sec, f, fr) {     // el diámetro que deja el plato a la fracción fr de la inundación
    var h = hidraulica(d, geo(s, sec), f, f * s.liq); return Math.sqrt(4 * h.QV / (fr * h.vnf * (1 - s.bj / 100)) / Math.PI);
  }
  M.limites = limites; M.geo = geo; M.D80 = D80;

  // las fronteras de la ventana: el vapor de cada límite para un líquido L (kg/s)
  var VENT = { lloriqueo: LIM.lloriqueo, arrastre: LIM.arrastre, inundacion: LIM.inundacion, bajante: LIM.bajante };
  function vaporEn(d, g, L, cond) { return bis(function (V) { return cond(hidraulica(d, g, V / d.V, L / d.L)); }, 0.004 * d.V, 40 * d.V, 48); }
  function ventana(d, g, fr, Lmax) {
    var o = { L: [], lloriqueo: [], arrastre: [], inundacion: [], diseno: [], bajante: [] }, n = 34;
    for (var i = 0; i <= n; i++) {
      var L = Lmax * Math.max(0.004, i / n); o.L.push(L);
      Object.keys(VENT).forEach(function (k) { o[k].push(k === 'bajante' && VENT[k](hidraulica(d, g, 0.004, L / d.L)) > 0 ? 0 : vaporEn(d, g, L, VENT[k])); });      // 0: el líquido solo ya colma el bajante
      o.diseno.push(vaporEn(d, g, L, function (h) { return h.inund - fr; }));
    }
    o.L6 = Math.pow(6 / 750, 1.5) * d.rL * g.lw;     // el líquido que deja 6 mm de cresta
    return o;
  }
  M.ventana = ventana;

  /* Los 43 platos de arriba abajo (perfil de platos.py). Los flujos llevan la carga f. x_N depende de la presión del rehervidor: se itera */
  function xPlato(j, xN) {
    if (j <= 39) { var s = 14 * (j - 1) / 38, i = Math.min(Math.floor(s), 13); return XS[i] + (XS[i + 1] - XS[i]) * (s - i); }
    return XS[15] + (xN - XS[15]) * (j - 40) / 3;
  }
  function perfil(s, f) {
    var gr = geo(s, 'r'), gs = geo(s, 's'), xN = 0.0822, filas, p, k, j;
    for (k = 0; k < 8; k++) {
      p = P_CIMA; filas = [];
      for (j = 1; j <= N43; j++) {
        var rec = j < ALIM, x = xPlato(j, xN), y = j === 1 ? XD : op(x), T = burbuja(x, p).T, Lm = rec ? LR : LS, MV = y * ME + (1 - y) * MW, ML = x * ME + (1 - x) * MW;
        var d = { V: VR * MV / 3600, L: Lm * ML / 3600, rG: rhoV(y, T, p), rL: rhoL(x, T), sig: sigma(x, T) }, h = hidraulica(d, rec ? gr : gs, f, f);
        h.j = j; h.x = x; h.y = y; h.T = T; h.p = p; h.sec = rec ? 'r' : 's'; h.d = d; filas.push(h); p += h.dP / 1000;
        if (p > 500) return { filas: filas, corta: true };
      }
      var n = fondoReh(p).xN; if (Math.abs(n - xN) < 1e-7) break; xN = n;
    }
    var b = burbuja(XB, p), o = { filas: filas, pB: p, TB: b.T, dP: p - P_CIMA, xN: xN };
    o.max = filas.reduce(function (a, q) { return q.inund > a.inund ? q : a; }); o.min = filas.reduce(function (a, q) { return q.sost < a.sost ? q : a; }); o.col = filas.reduce(function (a, q) { return q.colma > a.colma ? q : a; });
    return o;
  }
  M.perfil = perfil; M.T_SIN = burbuja(XB, P_CIMA).T;

  /* ── De etapas a platos reales (Murphree) ── */
  // y(x) a 73,7 kPa en 900 puntos hasta el azeótropo, la misma malla de lotes.py
  var TAB = null;
  function tabla() {
    if (TAB) return TAB;
    var az = raiz(function (x) { return burbuja(x, P_CIMA).y - x; }, 0.7, 0.9999, 1e-10), xs = [], ys = [];
    for (var i = 0; i < 900; i++) { var x = i === 0 ? 1e-7 : az * (1 - Math.cos(Math.PI * i / 899)) / 2; xs.push(x); ys.push(i === 899 ? az : burbuja(x, P_CIMA).y); }
    return (TAB = { xs: xs, ys: ys, az: az, y: function (v) { return interp(xs, ys, v); }, x: function (v) { return interp(ys, xs, v); } });
  }
  M.tabla = tabla;
  function rectas(R) { var L = R * D0, V = L + D0; return [[L, V, D0 * XD], [L + F0, V, -B0 * XB]]; }
  function yop(R) { var q = rectas(R); return function (x) { var u = x >= ZF ? q[0] : q[1]; return (u[0] * x + u[2]) / u[1]; }; }
  M.yop = yop;
  function escalones(R, E, tope) {
    var T = tabla(), o = yop(R), y = XD, k = 0, al = null, pasos = [];
    while (k < (tope || 150)) {
      if (T.x(y) <= XB + 1e-12) return { N: k, alim: al, pasos: pasos, yB: y };
      var x = raiz(function (u) { return y - o(u) - E * (T.y(u) - o(u)); }, 1e-7, XD, 1e-12);
      if (isNaN(x)) return null;
      if (al == null && x < ZF) al = k + 1;
      k++; var yn = o(x);
      if (yn >= y - 1e-12) return null;
      pasos.push({ x: x, y: y, yn: yn }); y = yn;
    }
    return null;
  }
  M.escalones = escalones;
  var R43 = {};
  // el reflujo con que bastan los 43 platos con esta eficiencia
  function reflujo43(E) {
    var k = E.toFixed(3); if (k in R43) return R43[k];
    var ok = function (R) { var e = escalones(R, E, 60); return !!e && e.N <= 43; }, a = R_MIN * 1.001, b = 4;
    if (!ok(b)) return (R43[k] = NaN);
    for (var i = 0; i < 16; i++) { var c = (a + b) / 2; if (ok(c)) b = c; else a = c; } return (R43[k] = b);
  }
  M.reflujo43 = reflujo43;
  // las etapas de equilibrio con la fracción de la última; el calderín es una
  function ideales(R) {
    var T = tabla(), o = yop(R), y = XD, prev = XD;
    for (var k = 1; k < 200; k++) { var x = T.x(y); if (x <= XB) return k - 1 + (prev - XB) / (prev - x); prev = x; y = o(x); }
    return NaN;
  }
  M.ideales = ideales;

  /* ── El empaque (capítulo 37) ── */
  var FT = 3.28084, PA_FT = 817.2;
  var EMP = M.EMP = {                    // área (m²/m³), F_p y F_pd (m⁻¹), tamaño (mm); la gasa solo va en la columna del aceite
    'Flexipac 1Y': { a: 420, Fp: 98, Fpd: 105, est: true, moj: 0.25 }, 'Flexipac 2Y': { a: 220, Fp: 49, Fpd: 36, est: true, moj: 0.25 }, 'Sulzer BX': { a: 492, Fp: 69, Fpd: 52.5, est: true, gasa: true, moj: 0.12 },
    'Pall 25 mm': { a: 205, Fp: 183, Fpd: 174, d: 25 }, 'Pall 50 mm': { a: 105, Fp: 89, Fpd: 79, d: 50 }, 'IMTP 25 mm': { a: 207, Fp: 134, Fpd: 141, d: 25 }, 'IMTP 50 mm': { a: 98, Fp: 59, Fpd: 56, d: 50 }
  };
  M.EMPS = ['Flexipac 1Y', 'Flexipac 2Y', 'Pall 25 mm', 'Pall 50 mm', 'IMTP 25 mm', 'IMTP 50 mm'];
  // Robbins: G y L en kg/(s·m²), mu en mPa·s, Fpd en m⁻¹; devuelve la caída en Pa/m con sus dos partes
  function robbins(G, L, rG, rL, muc, Fpdm) {
    var Fpd = Fpdm / FT, Fs = G * 737.3379 / 3600 / Math.sqrt(rG * 0.062428), Gf = 986 * Fs * Math.sqrt(Fpd / 20), b = L * 737.3379 * 62.4 / (rL * 0.062428), Lf;
    if (Fpd > 200) Lf = b * Math.sqrt(Fpd / 20) * Math.pow(muc, 0.2); else if (Fpd < 15) Lf = b * Math.sqrt(20 / Fpd) * Math.pow(muc, 0.1); else Lf = b * Math.sqrt(Fpd / 20) * Math.pow(muc, 0.1);
    var Y = 7.4e-8 * Gf * Gf * Math.pow(10, 2.7e-5 * Lf), q = 0.4 * Math.pow(Lf / 20000, 0.1) * Math.pow(Y, 4);
    return { Fs: G / Math.sqrt(rG), Gf: Gf, Lf: Lf, Y: Y, seca: 7.4e-8 * Gf * Gf * PA_FT, dPY: Y * PA_FT, dPq: q * PA_FT, dP: (Y + q) * PA_FT };
  }
  function dpInund(emp) { return 0.115 * Math.pow(EMP[emp].Fp / FT, 0.7) * PA_FT; }
  // un punto d (mV, mL en kg/s; rG, rL; mu en mPa·s) en una columna de diámetro Dc con el empaque emp
  function lecho(d, Dc, emp, fv, fl) {
    var A = Math.PI / 4 * Dc * Dc, G = d.mV * fv / A, L = d.mL * fl / A, r = robbins(G, L, d.rG, d.rL, d.mu, EMP[emp].Fpd), fl0 = dpInund(emp);
    r.A = A; r.G = G; r.L = L; r.fl = fl0; r.QL = d.mL * fl / d.rL * 3600; r.carga = r.QL / A; r.FLV = L / G * Math.sqrt(d.rG / d.rL); r.uV = G / d.rG;
    return r;
  }
  // los dos flujos crecen s veces hasta la caída de la inundación; la fracción es 1/s
  function fraccion(d, Dc, emp, fv, fl) {
    var A = Math.PI / 4 * Dc * Dc, G = d.mV * fv / A, L = d.mL * fl / A, fl0 = dpInund(emp);
    return Math.exp(-raiz(function (u) { var s = Math.exp(u), q = robbins(G * s, L * s, d.rG, d.rL, d.mu, EMP[emp].Fpd).dP; return Math.log(Math.min(q, 1e30) / fl0); }, -9, 14, 1e-11));
  }
  var MOJ = { oxidado: 0.7, tratado: 1.0, brillante: 3.0 };
  function mojado(emp, mat) { var e = EMP[emp]; return e.est ? e.moj : MOJ[mat] * Math.sqrt(200 / e.a); }
  M.robbins = robbins; M.dpInund = dpInund; M.lecho = lecho; M.fraccion = fraccion; M.mojado = mojado;
  function red05(D) { return Math.round(Math.ceil(D / 0.05 - 1e-9) * 5) / 100; }
  M.red05 = red05;
  // los diámetros que piden los dos techos (la inundación y la caída) y los que dejan los dos pisos (la caída mínima y el mojado)
  var PISO = 82;                          // Pa/m, 0,1 in de agua por pie
  function diametros(d, emp, fm, dpm, fv, fl, mat) {
    var Di = bis(function (D) { return fraccion(d, D, emp, fv, fl) - fm; }, 0.05, 6, 50), dp = function (o) { return bis(function (D) { return lecho(d, D, emp, fv, fl).dP - o; }, 0.05, 8, 50); };
    var Dc = dp(dpm), Dp = dp(PISO), QL = d.mL * fl / d.rL * 3600, Dm = Math.sqrt(4 * QL / mojado(emp, mat) / Math.PI);
    return { inund: Di, caida: Dc, min: Math.max(Di, Dc), manda: Dc > Di ? 'caida' : 'inund', piso: Dp, mojado: Dm, max: Math.min(Dp, Dm), arriba: Dm < Dp ? 'mojado' : 'piso' };
  }
  // de los puntos de una columna, el que pide más diámetro y el que admite menos
  function entero(Q) {
    var a = Q.reduce(function (u, v) { return v[1].min > u[1].min ? v : u; }), b = Q.reduce(function (u, v) { return v[1].max < u[1].max ? v : u; });
    return { min: a[1].min, manda: a[1].manda, pmin: a[0], max: b[1].max, arriba: b[1].arriba, pmax: b[0], inund: Math.max.apply(null, Q.map(function (q) { return q[1].inund; })), caida: Math.max.apply(null, Q.map(function (q) { return q[1].caida; })) };
  }
  M.PISO = PISO; M.diametros = diametros; M.entero = entero;
  function hetp0(emp, Dc) {
    var e = EMP[emp]; if (e.est) return 100 / e.a + 0.10;
    var h = Math.max(18 * e.d / 1000, 93 / e.a); return Dc < 0.67 ? Math.max(h, Dc) : h;
  }
  function corrLam(l) { return 1 + 0.278 * Math.pow(Math.abs(Math.log(l)), 3); }
  M.hetp0 = hetp0; M.corrLam = corrLam;
  function lechos(Z, N, Dc) {
    var zm = Math.min(6, 10 * Dc), nz = Math.ceil(Z / zm - 1e-9), ne = Math.ceil(N / 10 - 1e-9), n = Math.max(nz, ne, 1);
    return { n: n, Z: Z / n, N: N / n, zm: zm, manda: nz >= ne ? 'altura' : 'etapas' };
  }
  // la cabeza del distribuidor de orificios (mm) y cuántos orificios caben con pm puntos por m²
  function distrib(Q, A, dor, pm) { var n = Math.max(4, Math.ceil(pm * A - 1e-9)), h = Math.pow(Q / (3.96e-4 * 0.707 * n * dor * dor), 2); return { n: n, d: dor, h: h, fmin: Math.sqrt(25 / h) }; }
  M.lechos = lechos; M.distrib = distrib;

  var DPI = 0.10, DPS = 0.02;             // kPa que cobran un distribuidor y el soporte del último lecho
  function punto(x, y, p, rec) {
    var T = burbuja(x, p).T, MV = y * ME + (1 - y) * MW, ML = x * ME + (1 - x) * MW;
    return { x: x, y: y, T: T, p: p, mV: VR * MV / 3600, mL: (rec ? LR : LS) * ML / 3600, rG: rhoV(y, T, p), rL: rhoL(x, T), mu: mu(x, T), sig: sigma(x, T) };
  }
  function yRect(x) { return (LR * x + D0 * XD) / VR; }
  function yAgot(x) { return (LS * x - B0 * XB) / VS; }
  function puntos(pp) {
    var f = fondoReh(pp.fondo);
    return { cima: punto(XD, XD, pp.cima, true), rect: punto(ZF, yRect(ZF), pp.rect, true), agot: punto(ZF, yAgot(ZF), pp.agot, false), fondo: punto(f.xN, f.y, pp.fondo, false) };
  }
  // los escalones con el equilibrio a la presión de cada etapa; la última es el rehervidor y las de empaque son N − 1
  function etapas(pf) {
    var y = XD, et = [], k, p, x, rec;
    for (k = 0; k < 40; k++) {
      p = pf(k); x = xEq(y, p); rec = x >= ZF;
      et.push({ n: k + 1, x: x, y: y, p: p, lam: mEq(x, p) * VR / (rec ? LR : LS), rec: rec });
      if (x <= XB) break;
      y = rec ? yRect(x) : yAgot(x);
    }
    var u = et[et.length - 1], q = et[et.length - 2], N = et.length - 1 + (q.x - XB) / (q.x - u.x);
    et.pop(); et.forEach(function (e, i) { e.peso = entre(N - 1 - i, 0, 1); });
    return { N: N, et: et.filter(function (e) { return e.peso > 0; }) };
  }
  function alturaDe(E, emp, Dc, fs, mar) {
    var h0 = hetp0(emp, Dc), Z = [0, 0], N = [0, 0];
    E.et.forEach(function (e) { e.h0 = h0; e.cl = corrLam(e.lam); e.fs = e.rec ? 1 : fs; e.H = h0 * e.cl * e.fs; var i = e.rec ? 0 : 1; Z[i] += e.H * e.peso; N[i] += e.peso; });
    return { Zr: Z[0] * (1 + mar), Za: Z[1] * (1 + mar), Nr: N[0], Na: N[1], h0: h0 };
  }
  function prom(a, b) { return Math.pow(0.5 * Math.sqrt(a) + 0.5 * Math.sqrt(b), 2); }
  /* La columna empacada completa: la presión de cada etapa depende de los lechos de arriba, y las etapas y las alturas, de la
     presión. Se itera hasta 10⁻⁷ kPa, como en empaque.py */
  function columna(emp, Dc, f, mar, fs) {
    var pp = { cima: P_CIMA, rect: 74.5, agot: 74.5, fondo: 75.5 }, p1 = P_CIMA + DPI, pB = 75.7, E = etapas(function () { return P_CIMA; }), P, C, a, lr, la, dr, da, it, alta = false;
    var pasa = function () {
      P = puntos(pp); C = {}; ['cima', 'rect', 'agot', 'fondo'].forEach(function (k) { C[k] = lecho(P[k], Dc, emp, f, f); });
      a = alturaDe(E, emp, Dc, fs, mar); lr = lechos(a.Zr, a.Nr, Dc); la = lechos(a.Za, a.Na, Dc); dr = prom(C.cima.dP, C.rect.dP); da = prom(C.agot.dP, C.fondo.dP);
    };
    for (it = 0; it < 40; it++) {
      pasa();
      var pr = p1 + dr * a.Zr / 1000 + (lr.n - 1) * DPI, pa = pr + DPI, pf = pa + da * a.Za / 1000 + (la.n - 1) * DPI, pn = pf + DPS, zr = 0, za = 0, pk = [];
      if (!(pn < 400)) { alta = true; break; }
      E.et.forEach(function (e) {
        var h = e.H * e.peso * (1 + mar);
        if (e.rec) { pk.push(p1 + (pr - p1) * (zr + h / 2) / a.Zr); zr += h; } else { pk.push(pa + (pf - pa) * (za + h / 2) / a.Za); za += h; }
      });
      pp = { cima: P_CIMA, rect: pr, agot: pa, fondo: pf };
      E = etapas(function (k) { return k < pk.length ? pk[k] : pf; });
      var c = Math.abs(pn - pB); pB = pn;
      if (c < 1e-7 && it > 1) break;
    }
    pasa();
    var fr = {}; ['cima', 'rect', 'agot', 'fondo'].forEach(function (k) { fr[k] = fraccion(P[k], Dc, emp, f, f); });
    var peor = ['cima', 'rect', 'agot', 'fondo'].sort(function (x, y) { return fr[y] - fr[x]; })[0], TB = alta ? NaN : burbuja(XB, pB).T, inter = 0.40 + (lr.n - 1) * 0.62 + (la.n - 1) * 0.62 + 0.62 + 0.30;
    return { emp: emp, D: Dc, P: P, C: C, fr: fr, peor: peor, E: E, Zr: a.Zr, Za: a.Za, Z: a.Zr + a.Za, Nr: a.Nr, Na: a.Na, N: a.Nr + a.Na, h0: a.h0, lr: lr, la: la, dr: dr, da: da, pB: pB, TB: TB,
      dLechos: (dr * a.Zr + da * a.Za) / 1000, dInter: (lr.n + la.n) * DPI + DPS, inter: inter, H: 1.2192 + inter + a.Zr + a.Za + 3.048, alta: alta || pB > 300 || fr[peor] >= 1 };      // con el lecho inundado la cuenta de la presión deja de valer
  }
  M.columna = columna; M.puntos = puntos; M.etapas = etapas; M.prom = prom;
  // los cuatro puntos con las presiones del capítulo: los que se miran en las escenas del lecho y del diámetro
  var PT = M.PT = puntos({ cima: P_CIMA, rect: 75.370787, agot: 75.470787, fondo: 75.787212 });
  M.NOMPT = { cima: 'la cima', rect: 'el pie de la rectificación', agot: 'la parte alta del agotamiento', fondo: 'el fondo' };

  /* ── La columna del aceite al vacío (capítulo 35) ── */
  var CL = { lim: [13.84, -3260, -4.02e5, 136.24], lin: [12.68, -1940, -8.77e5, 154.25], cit: [17.51, -6320, -0.60e5, 152.24] };
  function pvC(k, T) { var c = CL[k], K = T + 273.15; return Math.exp(c[0] + c[1] / K + c[2] / K / K); }
  function molar(w) { var s = 0, o = {}; Object.keys(w).forEach(function (k) { s += w[k] / CL[k][3]; }); Object.keys(w).forEach(function (k) { o[k] = w[k] / CL[k][3] / s; }); return o; }
  var LIQ = M.LIQ = { residuo: molar({ lim: 0.40, lin: 0.40, cit: 0.20 }), carga: molar({ lim: 0.94, lin: 0.04, cit: 0.02 }), limoneno: { lim: 1 } };
  function pBurb(q, T) { var x = LIQ[q], s = 0; Object.keys(x).forEach(function (k) { s += x[k] * pvC(k, T); }); return s; }
  function tBurb(q, p) { return raiz(function (T) { return Math.log(pBurb(q, T) / p); }, 0, 320, 1e-9); }
  var CAIDA = M.CAIDA = { platos: 1.03421355, aleatorio: 0.27579028, estructurado: 0.13789514 };      // kPa por etapa, tabla 35.3
  M.pvC = pvC; M.pBurb = pBurb; M.tBurb = tBurb;
  function dpEtapa(s, i) { return i === 'diseno' ? s.dpo * s.hb / 1000 : CAIDA[i]; }
  M.dpEtapa = dpEtapa;
  function vapor(p, Vk, R) {              // el vapor de la columna, casi limoneno, a la presión p
    var T = tBurb('limoneno', p), K = T + 273.15;
    return { T: T, mV: Vk / 3600, mL: Vk / 3600 * R / (R + 1), rG: p * 136.24 / (8.314 * K), rL: 1077.4 - 0.793 * K, mu: 0.017 * Math.exp(1173 / K) };
  }
  M.vapor = vapor;
  var LTV = M.LTV = 450;                  // mm entre platos: en columnas de menos de 1,5 m se prefieren de 380 a 450
  /* Los platos de la columna del aceite, uno por uno hacia abajo: el diámetro sale de la cima al 80 % de la inundación de Fair,
     con el factor de la tensión superficial en 1, y cada plato trabaja a la presión que le deja el de arriba */
  function platosAceite(s) {
    var n = Math.ceil((s.Ne - 1) / (s.eo / 100) - 1e-9), d = vapor(s.pc, s.Vk, s.Ra), bj = 0.12, g1 = { D: 1, bj: bj, ah: s.aha / 100, dh: 5, hw: s.hwa, lt: LTV };
    var hd = function (v, D) { g1.D = D; return hidraulica({ V: v.mV, L: v.mL, rG: v.rG, rL: v.rL, sig: 20 }, geometria(g1), 1, 1); };
    var h = hd(d, 1), Dh = Math.sqrt(4 * h.QV / (0.8 * h.vnf * (1 - bj)) / Math.PI), D = Math.max(0.3, red05(Dh)), p = s.pc, filas = [], fmin = 0;
    var gD = null;
    for (var j = 1; j <= n; j++) {
      var v = vapor(p, s.Vk, s.Ra), q = hd(v, D); if (!gD) gD = geometria(g1);
      if (j === 1 || j === n) fmin = Math.max(fmin, bis(function (u) { return hidraulica({ V: v.mV, L: v.mL, rG: v.rG, rL: v.rL, sig: 20 }, gD, u, u).sost - 1; }, 0.005, 20, 50));
      q.j = j; q.p = p; filas.push(q); p += q.dP / 1000;
    }
    return { n: n, D: D, Dh: Dh, FLV: h.FLV, vnf: h.vnf, K: h.K, filas: filas, pW: p, T: tBurb(s.res, p), dP: p - s.pc, de: s.Ne > 1 ? (p - s.pc) / (s.Ne - 1) : 0, Z: (n - 1) * LTV / 1000, fmin: fmin, inund: filas[0].inund, colma: filas.reduce(function (a, q) { return Math.max(a, q.colma); }, 0), g: gD };
  }
  function empaqueAceite(s) {
    var emp = s.emb, d = vapor(s.pc, s.Vk, s.Ra), Dc = bis(function (D) { return lecho(d, D, emp, 1, 1).dP - s.dpo; }, 0.03, 12, 60), Di = bis(function (D) { return fraccion(d, D, emp, 1, 1) - 0.70; }, 0.03, 12, 50);
    var Dm = Math.max(Dc, Di), D = Math.max(0.1, red05(Dm)), l = lecho(d, D, emp, 1, 1), f = fraccion(d, D, emp, 1, 1), H = emp === 'Sulzer BX' ? s.hb : hetp0(emp, D), Z = (s.Ne - 1) * H, p = s.pc + l.dP * Z / 1000;
    var ds = distrib(l.QL, l.A, 3, 100), fp = bis(function (u) { return lecho(d, D, emp, u, u).dP - PISO; }, 0.01, 5, 50);
    return { emp: emp, D: D, Dc: Dc, Di: Di, manda: Dc >= Di ? 'caida' : 'inund', l: l, f: f, H: H, Z: Z, pW: p, dP: p - s.pc, de: l.dP * H / 1000, T: tBurb(s.res, p), carga: l.carga, moj: mojado(emp, 'tratado'), ds: ds, fpiso: fp, d: d, lech: lechos(Math.max(Z, 0.01), Math.max(s.Ne - 1, 0.1), D) };
  }
  M.platosAceite = platosAceite; M.empaqueAceite = empaqueAceite;

  /* ── El caso y lo que se calcula con un estado ── */
  M.CASO = {
    pl: 'cima', carga: 100, liq: 1, D: 0.80, lt: 609.6, hw: 50, dh: 5, ahR: 8, ahS: 6, bj: 12, fr: 80, emv: 70, rr: 1.3,
    emp: 'Flexipac 2Y', De: 0.50, ce: 100, lie: 1, pt: 'cima', fm: 70, dpm: 200, mat: 'tratado', mar: 12, kh: 100, fs: 1.5,
    pc: 1.5, Ne: 10, tmax: 90, res: 'residuo', intr: 'diseno', dpo: 120, hb: 0.2032, Vk: 225, Ra: 3, eo: 65, hwa: 40, aha: 10, emb: 'Sulzer BX'
  };
  function perezoso(o, k, f) { Object.defineProperty(o, k, { configurable: true, enumerable: true, get: function () { var v = f(); Object.defineProperty(o, k, { value: v, enumerable: true }); return v; } }); }
  var mem = memoria(160), memG = memoria(12);
  function clave(s, ks) { return ks.map(function (k) { return s[k]; }).join('|'); }
  var K_PL = ['D', 'lt', 'hw', 'dh', 'ahR', 'ahS', 'bj'];
  M.calcular = function (s) {
    var r = { s: s }, d = PLATO[s.pl], f = s.carga / 100;
    perezoso(r, 'd', function () { return d; });
    perezoso(r, 'g', function () { return geo(s, d.sec); });
    perezoso(r, 'h', function () { var h = hidraulica(d, r.g, f, f * s.liq); h.psi = psi(h.FLV, h.inund); return h; });
    perezoso(r, 'lim', function () { return mem('L' + clave(s, K_PL.concat('pl', 'liq')), function () { return limites(d, r.g, s.liq); }); });
    perezoso(r, 'D8', function () { return D80(d, s, d.sec, f, s.fr / 100); });
    // el techo de la ventana y el piso de L con holgura
    perezoso(r, 'vent', function () {
      return mem('V' + clave(s, K_PL.concat('pl', 'fr')) + '|' + r.Lmax.toFixed(4), function () { return ventana(d, r.g, s.fr / 100, r.Lmax); });
    });
    perezoso(r, 'Lmax', function () { return Math.max(d.L * s.liq * Math.min(3.4, 1.12 * (r.lim[r.lim.techo] || 2)), 1.15 * d.L * f * s.liq); });
    perezoso(r, 'curD', function () {           // la inundación y la carga del lloriqueo contra el diámetro
      return mem('D' + clave(s, K_PL.concat('pl', 'liq', 'carga')), function () {
        var o = []; for (var i = 0; i <= 28; i++) { var D = 0.4 + 0.05 * i, q = geo(Object.assign({}, s, { D: D }), d.sec), h = hidraulica(d, q, f, f * s.liq); o.push([D, 100 * h.inund, 100 * cargaDe(d, q, 'lloriqueo', s.liq) / f]); }
        return o;
      });
    });
    perezoso(r, 'perf', function () { return mem('P' + clave(s, K_PL.concat('carga')), function () { return perfil(s, f); }); });
    perezoso(r, 'esc', function () { var R = s.rr * R_MIN, E = s.emv / 100, e = mem('E' + R + '|' + E, function () { return escalones(R, E, 200); }); return { R: R, E: E, p: e, Nid: mem('I' + R, function () { return ideales(R); }), vap: ((R + 1) / (R0 + 1) - 1) * 100 }; });
    perezoso(r, 'curE', function () {
      return mem('C' + s.rr, function () { var o = []; for (var e = 35; e <= 100; e += 5) { var q = escalones(s.rr * R_MIN, e / 100, 200); o.push([e, q ? q.N : NaN]); } return o; });
    });
    // el empaque
    var fe = s.ce / 100;
    perezoso(r, 'pt', function () { return PT[s.pt]; });
    perezoso(r, 'le', function () { return lecho(r.pt, s.De, s.emp, fe, fe * s.lie); });
    perezoso(r, 'fe', function () { return fraccion(r.pt, s.De, s.emp, fe, fe * s.lie); });
    perezoso(r, 'dia', function () { var o = {}; ['cima', 'rect', 'agot', 'fondo'].forEach(function (k) { o[k] = mem('d' + k + clave(s, ['emp', 'fm', 'dpm', 'ce', 'mat']), function () { return diametros(PT[k], s.emp, s.fm / 100, s.dpm, fe, fe, s.mat); }); }); return o; });
    // lo mismo para los seis empaques: el mínimo y el máximo de la columna, con sus cuatro puntos
    perezoso(r, 'dias', function () {
      var o = {}; M.EMPS.forEach(function (e) {
        o[e] = mem('d4' + [e, s.fm, s.dpm, s.ce, s.mat].join('|'), function () { return entero(['cima', 'rect', 'agot', 'fondo'].map(function (k) { return [k, diametros(PT[k], e, s.fm / 100, s.dpm, fe, fe, s.mat)]; })); });
      }); return o;
    });
    perezoso(r, 'col', function () { return memG('K' + clave(s, ['emp', 'De', 'ce', 'mar', 'fs']), function () { return columna(s.emp, s.De, fe, s.mar / 100, s.fs); }); });
    // el aceite
    perezoso(r, 'fon', function () {
      var pm = pBurb(s.res, s.tmax), de = dpEtapa(s, s.intr), p = s.pc + (s.Ne - 1) * de, o = { pm: pm, de: de, p: p, T: tBurb(s.res, p), Tsin: tBurb(s.res, s.pc), nm: {} };
      ['platos', 'aleatorio', 'estructurado', 'diseno'].forEach(function (i) { var q = dpEtapa(s, i); o.nm[i] = pm < s.pc ? 0 : 1 + (pm - s.pc) / q; });
      o.Nm = o.nm[s.intr]; return o;
    });
    perezoso(r, 'pa', function () { return mem('A' + clave(s, ['pc', 'Ne', 'Vk', 'Ra', 'eo', 'hwa', 'aha', 'res']), function () { return platosAceite(s); }); });
    perezoso(r, 'ea', function () { return mem('B' + clave(s, ['pc', 'Ne', 'Vk', 'Ra', 'emb', 'dpo', 'hb', 'res']), function () { return empaqueAceite(s); }); });
    return r;
  };
  return M;
})();
export default salida.Modelo;
