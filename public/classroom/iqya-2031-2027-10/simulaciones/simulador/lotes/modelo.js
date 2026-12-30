const salida = {};
/* El modelo del Explorador de destilación por lotes: el del capítulo 31 del libro (herramientas/lotes.py) y el del lote
   del aceite del capítulo 35 (herramientas/especial.py), con sus mismas ecuaciones. No toca la página: con vm y un
   window vacío se carga en Node, y herramientas/explorador-lotes/prueba.cjs lo compara con los números de los capítulos.
   Etanol con agua: Wilson, la Antoine del etanol partida en 85 °C y el agua de IAPWS-95 (tablas de tablas.py), en una
   tabla de 900 puntos de y y T contra x; la integral de Rayleigh con trapecios finos; el grado en volumen con la tabla
   de densidades del Perry. N cuenta el calderín. Las cantidades van en mol, kJ, h y °C. */
salida.Modelo = (function () {
  'use strict';
  var M = {};

  /* ── Constantes ── */
  var M_E = 46.069, M_W = 18.015, MMHG = 0.1333224, R_CAL = 1.987204;
  var P_SITIO = { bog: 73.7, mar: 101.325 };                       // kPa
  var LAM_E_TB = 845.0 * M_E / 1000, TC_E = 514.0, TB_E = 78.31, CP_E = 2.44 * M_E / 1000;   // kJ/mol, K, °C, kJ/(mol·K)
  var SAT_T0 = 60, SAT = [19.94643, 20.41257, 20.88794, 21.3727, 21.867, 22.37098, 22.8848, 23.40862, 23.94259, 24.48686, 25.0416, 25.60696, 26.18312, 26.77023, 27.36846, 
    27.97798, 28.59896, 29.23157, 29.87599, 30.53238, 31.20093, 31.88182, 32.57522, 33.28133, 34.00031, 34.73237, 35.47769, 36.23646, 37.00887, 37.79512, 
    38.5954, 39.40991, 40.23884, 41.08241, 41.94082, 42.81427, 43.70297, 44.60712, 45.52695, 46.46266, 47.41447, 48.3826, 49.36727, 50.3687, 51.3871, 
    52.42272, 53.47577, 54.54649, 55.63511, 56.74186, 57.86697, 59.01069, 60.17326, 61.35492, 62.55591, 63.77647, 65.01687, 66.27734, 67.55814, 68.85953, 
    70.18177, 71.5251, 72.88979, 74.27612, 75.68433, 77.1147, 78.5675, 80.043, 81.54148, 83.06321, 84.60847, 86.17753, 87.7707, 89.38823, 91.03044, 
    92.6976, 94.39, 96.10795, 97.85173, 99.62165, 101.418, 103.24108, 105.09121, 106.96869, 108.87383, 110.80694, 112.76833, 114.75832, 116.77723, 
    118.82538, 120.90309];
  var CAL_T0 = 10, LAM_W = [44.62653, 44.60519, 44.58387, 44.56254, 44.54122, 44.51989, 44.49858, 44.47726, 44.45594, 44.43463, 44.41331, 44.392, 44.37068, 44.34937, 44.32805, 
    44.30674, 44.28542, 44.26411, 44.24279, 44.22147, 44.20015, 44.17883, 44.1575, 44.13617, 44.11484, 44.09351, 44.07217, 44.05083, 44.02949, 44.00815, 
    43.9868, 43.96544, 43.94408, 43.92272, 43.90136, 43.87998, 43.85861, 43.83723, 43.81584, 43.79445, 43.77305, 43.75165, 43.73024, 43.70882, 43.6874, 
    43.66597, 43.64454, 43.6231, 43.60165, 43.58019, 43.55873, 43.53726, 43.51579, 43.4943, 43.47281, 43.45131, 43.4298, 43.40828, 43.38676, 43.36522, 
    43.34368, 43.32213, 43.30057, 43.279, 43.25742, 43.23583, 43.21424, 43.19263, 43.17101, 43.14938, 43.12775, 43.1061, 43.08444, 43.06277, 43.04109, 
    43.0194, 42.9977, 42.97599, 42.95426, 42.93252, 42.91078, 42.88902, 42.86725, 42.84546, 42.82367, 42.80186, 42.78004, 42.75821, 42.73636, 42.7145, 
    42.69263, 42.67074, 42.64884, 42.62693, 42.605, 42.58306, 42.56111, 42.53914, 42.51716, 42.49516, 42.47315, 42.45112, 42.42908, 42.40702, 42.38495, 
    42.36286, 42.34075, 42.31863, 42.2965, 42.27434, 42.25218, 42.22999, 42.20779, 42.18557, 42.16334, 42.14108, 42.11881, 42.09653, 42.07422, 42.0519, 
    42.02956, 42.0072, 41.98482, 41.96243, 41.94001, 41.91758, 41.89512, 41.87265, 41.85016, 41.82765, 41.80512, 41.78257, 41.76, 41.73741, 41.7148, 
    41.69216, 41.66951, 41.64684, 41.62414, 41.60142, 41.57868, 41.55592, 41.53314, 41.51034, 41.48751, 41.46466, 41.44179, 41.41889, 41.39597, 41.37303, 
    41.35007, 41.32708, 41.30406, 41.28102, 41.25796, 41.23488, 41.21177, 41.18863, 41.16547, 41.14228, 41.11907, 41.09583, 41.07257, 41.04928, 41.02596, 
    41.00261, 40.97924, 40.95585, 40.93242, 40.90897, 40.88549, 40.86198, 40.83845, 40.81488, 40.79129, 40.76766, 40.74401, 40.72033, 40.69662, 40.67288, 
    40.64911, 40.62531, 40.60148];
  var CP_W = [.0755826, .0755682, .0755544, .075541, .0755282, .0755159, .0755041, .0754927, .0754818, .0754713, .0754613, .0754516, .0754424, .0754335, .075425, 
    .0754169, .0754091, .0754017, .0753945, .0753877, .0753812, .0753751, .0753692, .0753636, .0753582, .0753532, .0753483, .0753438, .0753395, .0753354, 
    .0753315, .0753279, .0753245, .0753213, .0753183, .0753155, .0753128, .0753104, .0753082, .0753061, .0753042, .0753025, .0753009, .0752995, .0752983, 
    .0752972, .0752962, .0752954, .0752947, .0752942, .0752938, .0752935, .0752933, .0752933, .0752934, .0752936, .0752939, .0752944, .0752949, .0752956, 
    .0752963, .0752972, .0752981, .0752992, .0753004, .0753016, .0753029, .0753044, .0753059, .0753075, .0753092, .075311, .0753128, .0753148, .0753168, 
    .0753189, .0753211, .0753233, .0753257, .0753281, .0753306, .0753332, .0753358, .0753385, .0753413, .0753441, .075347, .07535, .0753531, .0753562, 
    .0753594, .0753627, .0753661, .0753695, .0753729, .0753765, .0753801, .0753838, .0753875, .0753913, .0753952, .0753991, .0754031, .0754072, .0754114, 
    .0754156, .0754198, .0754242, .0754286, .0754331, .0754376, .0754422, .0754469, .0754517, .0754565, .0754614, .0754663, .0754713, .0754764, .0754816, 
    .0754868, .0754921, .0754975, .0755029, .0755084, .075514, .0755197, .0755254, .0755312, .0755371, .075543, .0755491, .0755551, .0755613, .0755676, 
    .0755739, .0755803, .0755867, .0755933, .0755999, .0756066, .0756134, .0756203, .0756272, .0756343, .0756414, .0756485, .0756558, .0756632, .0756706, 
    .0756781, .0756857, .0756934, .0757012, .075709, .075717, .075725, .0757331, .0757413, .0757497, .075758, .0757665, .0757751, .0757837, .0757925, 
    .0758013, .0758102, .0758193, .0758284, .0758376, .0758469, .0758563, .0758658, .0758754, .0758851, .0758949, .0759048, .0759148, .0759249, .0759351, 
    .0759454, .0759558, .0759662];
  // PE8 tabla 2-112: densidad del etanol con agua a 20 °C (g/cm³), de 0 a 100 % en masa de uno en uno
  var RHO20 = [.99823, .99636, .99453, .99275, .99103, .98938, .9878, .98627, .98478, .98331, .98187, .98047, .9791, .97775, .97643, .97514, .97387, .97259, .97129, 
    .96997, .96864, .96729, .96592, .96453, .96312, .96168, .9602, .95867, .9571, .95548, .95382, .95212, .95038, .9486, .94679, .94494, .94306, .94114, 
    .93919, .9372, .93518, .93314, .93107, .92897, .92685, .92472, .92257, .92041, .91823, .91604, .91384, .9116, .90936, .90711, .90485, .90258, .90031, 
    .89803, .89574, .89344, .89113, .88882, .8865, .88417, .88183, .87948, .87713, .87477, .87241, .87004, .86766, .86527, .86287, .86047, .85806, .85564, 
    .85322, .85079, .84835, .8459, .84344, .84096, .83848, .83599, .83348, .83095, .8284, .82583, .82323, .82062, .81797, .81529, .81257, .80983, .80705, 
    .80424, .80138, .79846, .79547, .79243, .78934];
  M.M_E = M_E; M.M_W = M_W; M.RHO_E20 = RHO20[100]; M.P_SITIO = P_SITIO; M.CP_E = CP_E;

  /* ── Lo numérico ── */
  function entre(x, a, b) { return x < a ? a : x > b ? b : x; }
  // Brent; fa y fb opcionales. Si no cambia de signo devuelve NaN
  function raiz(f, a, b, tol) {
    var fa = f(a), fb = f(b), c, fc, d, e, p, q, r, s, m, t;
    if (fa === 0) return a;
    if (fb === 0) return b;
    if ((fa > 0) === (fb > 0)) return NaN;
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
  M.raiz = raiz;
  // interpolación lineal de ys contra xs creciente
  function interp(xs, ys, v) {
    var lo = 0, hi = xs.length - 1;
    if (v <= xs[0]) return ys[0];
    if (v >= xs[hi]) return ys[hi];
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (xs[m] <= v) lo = m; else hi = m; }
    return ys[lo] + (ys[hi] - ys[lo]) * (v - xs[lo]) / (xs[hi] - xs[lo]);
  }
  M.interp = interp;
  function tablaT(tab, T0, T) { var k = (T - T0) / 0.5, i = entre(Math.floor(k), 0, tab.length - 2); return tab[i] + (tab[i + 1] - tab[i]) * (k - i); }

  /* ── El equilibrio del etanol con agua ── */
  var LSAT = SAT.map(Math.log);
  function pvW(T) { return Math.exp(tablaT(LSAT, SAT_T0, T)); }
  function pvE(T) { return (T <= 85 ? Math.pow(10, 8.11220 - 1592.864 / (T + 226.184)) : Math.pow(10, 7.58670 - 1281.590 / (T + 193.768))) * MMHG; }
  function gamma(x, T) {
    var Tk = T + 273.15, l12 = 18.07 / 58.68 * Math.exp(-325.0757 / (R_CAL * Tk)), l21 = 58.68 / 18.07 * Math.exp(-953.2792 / (R_CAL * Tk));
    var x2 = 1 - x, a = x + l12 * x2, b = x2 + l21 * x, t = l12 / a - l21 / b;
    return [Math.exp(-Math.log(a) + x2 * t), Math.exp(-Math.log(b) - x * t)];
  }
  M.gamma = gamma; M.pvE = pvE; M.pvW = pvW;
  // la burbuja de un líquido de fracción x a p (kPa): T y el vapor y. Bisección corta y secante: la suma de presiones crece con T
  function burbuja(x, p, T) {
    var f = function (t) { var g = gamma(x, t); return x * g[0] * pvE(t) + (1 - x) * g[1] * pvW(t) - p; };
    if (T == null) T = raiz(f, 62, 104.9, 1e-3);
    for (var i = 0; i < 30; i++) { var f0 = f(T), dT = -f0 / ((f(T + 1e-4) - f0) / 1e-4); T += dT; if (Math.abs(dT) < 1e-10) break; }
    return { T: T, y: x * gamma(x, T)[0] * pvE(T) / p };
  }
  M.burbuja = burbuja;

  // y(x) y T(x) tabulados entre 0 y el azeótropo, con más puntos cerca de los extremos, como la Tabla de lotes.py
  var NT = 900;
  function Tabla(p) {
    this.p = p;
    this.xmax = raiz(function (x) { return burbuja(x, p).y - x; }, 0.7, 0.9999, 1e-10);
    var xs = [], ys = [], Ts = [], T = null;
    for (var i = 0; i < NT; i++) {
      var x = this.xmax * (1 - Math.cos(Math.PI * i / (NT - 1))) / 2;
      if (i === 0) x = 1e-7;
      var b = burbuja(x, p, T); T = b.T;
      xs.push(x); ys.push(b.y); Ts.push(b.T);
    }
    this.xs = xs; this.ys = ys; this.Ts = Ts;
    this.Tagua = raiz(function (t) { return pvW(t) - p; }, 61, 104, 1e-10);
  }
  Tabla.prototype.ind = function (x) {
    var i = entre(Math.floor(Math.acos(entre(1 - 2 * x / this.xmax, -1, 1)) / Math.PI * (NT - 1)), 0, NT - 2);
    while (i > 0 && this.xs[i] > x) i--;
    while (i < NT - 2 && this.xs[i + 1] <= x) i++;
    return i;
  };
  Tabla.prototype.y = function (x) { if (x <= this.xs[0]) return this.ys[0]; if (x >= this.xmax) return this.ys[NT - 1]; var i = this.ind(x), xs = this.xs, ys = this.ys; return ys[i] + (ys[i + 1] - ys[i]) * (x - xs[i]) / (xs[i + 1] - xs[i]); };
  Tabla.prototype.T = function (x) { if (x <= this.xs[0]) return this.Ts[0]; if (x >= this.xmax) return this.Ts[NT - 1]; var i = this.ind(x), xs = this.xs, Ts = this.Ts; return Ts[i] + (Ts[i + 1] - Ts[i]) * (x - xs[i]) / (xs[i + 1] - xs[i]); };
  Tabla.prototype.x = function (y) { return interp(this.ys, this.xs, y); };
  // la composición del líquido que hierve a T, entre 0 y el azeótropo (T baja mientras x sube)
  Tabla.prototype.xDeT = function (T) { var s = this; if (T >= this.Ts[0]) return this.xs[0]; return raiz(function (x) { return s.T(x) - T; }, this.xs[0], this.xmax, 1e-12); };
  // la temperatura de rocío del vapor y: la del líquido en equilibrio con él
  Tabla.prototype.rocio = function (y) { return this.T(this.x(y)); };
  var TABLAS = {};
  function tabla(sitio) { return TABLAS[sitio] || (TABLAS[sitio] = new Tabla(P_SITIO[sitio])); }
  M.tabla = tabla;

  /* ── El grado alcohólico en volumen (ecuación 31.1) y las cantidades ── */
  function rho20(w) { var k = entre(w * 100, 0, 100), i = Math.min(99, Math.floor(k)); return RHO20[i] + (RHO20[i + 1] - RHO20[i]) * (k - i); }
  function x2w(x) { return x * M_E / (x * M_E + (1 - x) * M_W); }
  function w2x(w) { return w / M_E / (w / M_E + (1 - w) / M_W); }
  function vol(x) { var w = x2w(x); return 100 * w * rho20(w) / M.RHO_E20; }
  function xDeVol(v) { return raiz(function (x) { return vol(x) - v; }, 0, 1, 1e-13); }
  function litros(n, x) { return n * (x * M_E + (1 - x) * M_W) / 1000 / rho20(x2w(x)); }
  function masaMolar(x) { return x * M_E + (1 - x) * M_W; }
  M.rho20 = rho20; M.x2w = x2w; M.w2x = w2x; M.vol = vol; M.xDeVol = xDeVol; M.litros = litros; M.masaMolar = masaMolar;
  function lamE(T) { return LAM_E_TB * Math.pow((TC_E - (T + 273.15)) / (TC_E - (TB_E + 273.15)), 0.38); }
  function lamW(T) { return tablaT(LAM_W, CAL_T0, T); }
  function cpW(T) { return tablaT(CP_W, CAL_T0, T); }
  function lam(y, T) { return y * lamE(T) + (1 - y) * lamW(T); }
  function cp(x, T) { return x * CP_E + (1 - x) * cpW(T); }
  M.lamE = lamE; M.lamW = lamW; M.cpW = cpW; M.lam = lam; M.cp = cp;
  function carga(L, v) {
    var x0 = xDeVol(v), w0 = x2w(x0), masa = L * rho20(w0), n0 = masa * 1000 / masaMolar(x0);
    return { L: L, vol: v, x0: x0, w0: w0, rho: rho20(w0), masa: masa, n0: n0, etanol: n0 * x0 };
  }
  M.carga = carga;

  /* ── Una memoria corta por clave: los barridos no se repiten si nada de lo suyo cambió ── */
  function memoria(tope) {
    var m = new Map();
    return function (k, f) {
      if (m.has(k)) { var v = m.get(k); m.delete(k); m.set(k, v); return v; }
      var w = f(); m.set(k, w); if (m.size > tope) m.delete(m.keys().next().value); return w;
    };
  }

  /* ── 1. El alambique: la destilación diferencial (ecuaciones 31.3 a 31.7) ── */
  var NC = 1200;
  // de x0 a xf con trapecios finos: x_W, Ψ, y, x̄_D, T y el calor acumulado desde que hierve (kJ)
  function curva(tb, x0, xf, n0, npts) {
    var n = npts || NC, c = { x: [], r: [], psi: [], y: [], xb: [], T: [], Q: [] }, I = 0, Q = 0;
    for (var i = 0; i < n; i++) {
      var x = x0 + (xf - x0) * i / (n - 1), y = tb.y(x), T = tb.T(x), r;
      if (i) {
        var xa = c.x[i - 1], ya = c.y[i - 1], Ta = c.T[i - 1];
        I += (xa - x) * (1 / (ya - xa) + 1 / (y - x)) / 2;
        r = Math.exp(-I);
        var ym = (ya + y) / 2, Tm = (Ta + T) / 2, xm = (xa + x) / 2;
        Q += lam(ym, Tm) * n0 * (c.r[i - 1] - r) + n0 * (c.r[i - 1] + r) / 2 * cp(xm, Tm) * (T - Ta);
      } else r = 1;
      c.x.push(x); c.y.push(y); c.T.push(T); c.r.push(r); c.psi.push(1 - r); c.Q.push(Q);
      c.xb.push(i ? (x0 - r * x) / (1 - r) : y);
    }
    c.I = I;
    return c;
  }
  M.curva = curva;
  // la x_W con que se ha destilado la fracción psi
  function xDePsi(tb, x0, psi) { var c = curva(tb, x0, x0 * 1e-3, 1, 4000); return interp(c.psi, c.x, psi); }
  M.xDePsi = xDePsi;
  function trapecios(tb, x0, xf, k) {
    var F = [], I = 0;
    for (var i = 0; i <= k; i++) {
      var x = x0 + (xf - x0) * i / k, y = tb.y(x), f = 1 / (y - x), a = i ? (F[i - 1].x - x) * (F[i - 1].f + f) / 2 : 0;
      I += a; F.push({ x: x, y: y, f: f, area: a, I: I });
    }
    return { k: k, filas: F, I: I, psi: 1 - Math.exp(-I) };
  }
  M.trapecios = trapecios;
  // N flashes iguales que juntos vaporizan psi: el vapor de cada uno se retira
  function flashes(tb, x0, psi, N) {
    var f = 1 - Math.pow(1 - psi, 1 / N), x = x0, n = 1, et = 0, P = [];
    for (var k = 0; k < N; k++) {
      var xl = raiz(function (q) { return f * tb.y(q) + (1 - f) * q - x; }, 1e-9, x, 1e-13), y = tb.y(xl);
      P.push({ xa: x, x: xl, y: y, T: tb.T(xl) });
      et += n * f * y; n *= 1 - f; x = xl;
    }
    return { N: N, f: f, x: x, xb: et / psi, pasos: P };
  }
  M.flashes = flashes;

  var memOlla = memoria(40), memFlash = memoria(20);
  function olla(s) {
    return memOlla([s.L, s.vol, s.sitio, s.Tc, s.Q, s.Tfin].join('|'), function () {
      var tb = tabla(s.sitio), c = carga(s.L, s.vol), b0 = burbuja(c.x0, tb.p), o = { tb: tb, c: c, T0: b0.T, y0: b0.y, p: tb.p, Tagua: tb.Tagua };
      o.Tfin = entre(s.Tfin, b0.T + 0.05, tb.Tagua - 0.01);
      o.xf = tb.xDeT(o.Tfin);
      var cu = o.cu = curva(tb, c.x0, o.xf, c.n0), n = cu.x.length - 1;
      o.lam0 = lam(b0.y, b0.T); o.nV0 = 3600 * s.Q / o.lam0;
      o.TmPre = (s.Tc + b0.T) / 2; o.cpPre = cp(c.x0, o.TmPre); o.Qpre = c.n0 * o.cpPre * (b0.T - s.Tc); o.tpre = o.Qpre / s.Q / 3600;
      o.psi = cu.psi[n]; o.xb = cu.xb[n]; o.I = cu.I; o.Qdest = cu.Q[n]; o.tdest = o.Qdest / s.Q / 3600;
      o.t = o.tpre + o.tdest; o.Qtot = o.Qpre + o.Qdest;
      o.nD = c.n0 * o.psi; o.LD = litros(o.nD, o.xb); o.volD = vol(o.xb); o.queda = (1 - o.psi) * o.xf / c.x0; o.yf = cu.y[n];
      // el calor de la destilación, partido en el vapor que sale y lo que calienta el calderín
      var sens = 0, xm;
      for (var i = 1; i <= n; i++) { xm = (cu.x[i] + cu.x[i - 1]) / 2; sens += c.n0 * (cu.r[i] + cu.r[i - 1]) / 2 * cp(xm, (cu.T[i] + cu.T[i - 1]) / 2) * (cu.T[i] - cu.T[i - 1]); }
      o.Qsens = sens; o.Qlat = o.Qdest - sens;
      return o;
    });
  }
  // el instante en que se ha destilado la fracción psi
  function enPsi(o, psi, Q) {
    var c = o.cu; psi = entre(psi, 0, o.psi);
    var g = function (k) { return interp(c.psi, c[k], psi); }, x = g('x'), y = g('y'), xb = psi > 0 ? (o.c.x0 - (1 - psi) * x) / psi : o.y0;
    var q = { psi: psi, x: x, y: y, T: g('T'), xb: xb, Qd: g('Q'), nD: o.c.n0 * psi, nW: o.c.n0 * (1 - psi) };
    q.t = o.tpre + q.Qd / Q / 3600; q.LD = litros(q.nD, xb); q.LW = litros(q.nW, x); q.rec = psi * xb / o.c.x0;
    return q;
  }
  M.olla = olla; M.enPsi = enPsi;
  // Ψ en que el destilado instantáneo baja a v % vol (entre 0 y el fin del lote)
  function psiDeVol(o, v) {
    var c = o.cu, n = c.x.length - 1;
    if (vol(c.y[0]) <= v) return 0;
    if (vol(c.y[n]) >= v) return o.psi;
    var lo = 0, hi = n;
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (vol(c.y[m]) > v) lo = m; else hi = m; }
    var va = vol(c.y[lo]), vb = vol(c.y[hi]);
    return c.psi[lo] + (c.psi[hi] - c.psi[lo]) * (va - v) / (va - vb);
  }
  M.psiDeVol = psiDeVol;
  function corte(o, s, a, b, k) {
    var A = enPsi(o, a, s.Q), B = enPsi(o, b, s.Q), dn = o.c.n0 * (b - a), et = o.c.n0 * (b * B.xb - (a > 0 ? a * A.xb : 0)), x = dn > 1e-9 ? et / dn : B.y;
    return { k: k, a: a, b: b, n: dn, x: x, vol: vol(x), L: dn > 1e-9 ? litros(dn, x) : 0, et: et / o.c.etanol, ta: A.t, tb: B.t, Ta: A.T, Tb: B.T };
  }
  function cortes(o, s) {
    var pc = Math.min(s.cab / 100, o.psi), ph = entre(psiDeVol(o, s.fc), pc, o.psi);
    return { cab: corte(o, s, 0, pc, 'cab'), cor: corte(o, s, pc, ph, 'cor'), col: corte(o, s, ph, o.psi, 'col'), queda: o.queda, pc: pc, ph: ph, xh: enPsi(o, ph, s.Q).x };
  }
  M.cortes = cortes; M.corte = corte;

  /* ── 2. El calderín con columna (ecuaciones 31.8 a 31.13) ── */
  // la composición del calderín que dejan N etapas con reflujo R y destilado xD
  function pasos(tb, xD, R, N) { var y = xD, x = xD; for (var k = 0; k < N; k++) { x = tb.x(y); y = (R * x + xD) / (R + 1); } return x; }
  M.pasos = pasos;
  function escalera(tb, xD, R, N) {
    var P = [[xD, xD]], y = xD, X = [], x;
    for (var k = 0; k < N; k++) { x = tb.x(y); X.push(x); P.push([x, y]); y = (R * x + xD) / (R + 1); if (k < N - 1) P.push([x, y]); }
    return { pts: P, x: X, xW: x };
  }
  M.escalera = escalera;
  function xDde(tb, xW, R, N, tope) {
    var hi = tope || tb.xmax - 1e-7, f = function (q) { return pasos(tb, q, R, N) - xW; };
    if (f(hi) < 0) return hi;
    return raiz(f, xW + 1e-9, hi, 1e-11);
  }
  function Rde(tb, xW, xD, N, desde) {
    var f = function (q) { return pasos(tb, xD, q, N) - xW; }, lo = desde || 1e-4, hi = Math.max(1, 1.3 * lo);
    if (f(lo) <= 0) return desde ? Rde(tb, xW, xD, N) : lo;
    while (f(hi) > 0) { lo = hi; hi *= 1.6; if (hi > 1e4) return Infinity; }
    return raiz(f, lo, hi, 1e-10);
  }
  M.xDde = xDde; M.Rde = Rde;
  // el reflujo mínimo del instante: la recta de operación que toca la curva de equilibrio (ecuación 31.9)
  function Rmin(tb, xW, xD) {
    var m = -1, xt = xW;
    for (var i = 0; i < 600; i++) { var x = xW + (0.999 * xD - xW) * i / 599, y = tb.y(x); if (y < xD) { var r = (xD - y) / (y - x); if (r > m) { m = r; xt = x; } } }
    return { R: Math.max(0, m), x: xt };
  }
  M.Rmin = Rmin;
  // el lote a reflujo constante. fin: {xW} o {xb}; devuelve x_W, n_W/n0, x_D y x̄_D. Las x_W bajan en proporción, así que
  // quedan juntas al comienzo y cerca de cero, donde el integrando crece. Si el calderín se agota sin que el promedio haya bajado a xb, lo que sigue
  // saliendo es agua, y el balance cierra el lote en xb
  function reflujoCte(tb, x0, R, N, fin, npts) {
    var n = npts || 250, lo = fin.xW || 1e-5, xa = x0, da = xDde(tb, x0, R, N), ln = 0, C = [{ x: x0, r: 1, xD: da, xb: da }], i, k;
    // un tramo hasta b; en el que cruza el grado pedido, si no es el último de los finos, no avanza y devuelve true
    var tramo = function (b, fino) {
      var db = xDde(tb, b, R, N, Math.min(tb.xmax - 1e-7, da + 1e-9)), l = ln - (xa - b) * (1 / (da - xa) + 1 / (db - b)) / 2, r = Math.exp(l), xb = (x0 - r * b) / (1 - r);
      if (fin.xb && xb < fin.xb) {
        if (!fino) return true;
        var p = C[C.length - 1], s = (p.xb - fin.xb) / (p.xb - xb), xf = p.x + s * (b - p.x);
        C.push({ x: xf, r: 1 - (x0 - xf) / (fin.xb - xf), xD: p.xD + s * (db - p.xD), xb: fin.xb });
        return true;
      }
      C.push({ x: b, r: r, xD: db, xb: xb });
      xa = b; da = db; ln = l;
      return false;
    };
    for (i = 1; i < n; i++) {
      var u = i / (n - 1), b = x0 * Math.pow(lo / x0, u * (1 + 2 * u) / 3);
      if (tramo(b)) { var c = xa; for (k = 1; k <= 12 && !tramo(c + (b - c) * k / 12, true); k++); break; }   // el último tramo, partido en doce
    }
    if (fin.xb && C[C.length - 1].xb > fin.xb) C.push({ x: xa, r: 1 - (x0 - xa) / (fin.xb - xa), xD: da, xb: fin.xb });
    return C;
  }
  M.reflujoCte = reflujoCte;
  // el lote a composición constante (Bogart): x_W, R, n_D y t·ṅ_V hasta el calderín en que las N etapas piden justo Rmax
  function compCte(tb, x0, n0, xD, N, Rmax, npts) {
    var n = npts || 400, C = [], I = 0, pg = 0, Ra = 0, xf = Math.max(pasos(tb, xD, Rmax, N), 1e-7);
    if (!(xf < x0)) return C;
    for (var i = 0; i < n; i++) {
      var x = x0 * Math.pow(xf / x0, i / (n - 1)), R = i < n - 1 ? Rde(tb, x, xD, N, Ra || 0) : Rmax;
      var g = (R + 1) / Math.pow(xD - x, 2);
      if (i) I += (C[i - 1].x - x) * (pg + g) / 2;
      C.push({ x: x, R: R, nD: n0 * (x0 - x) / (xD - x), tV: n0 * (xD - x0) * I });
      pg = g; Ra = R;
    }
    return C;
  }
  M.compCte = compCte;
  // el calor del lote con columna (kJ): total, el del reflujo y el latente del producto
  function calorReflujo(tb, n0, X, D, R) {
    var Q = 0, QR = 0, QP = 0;
    for (var i = 1; i < X.length; i++) {
      var ya = tb.y(X[i - 1]), yb = tb.y(X[i]), Ta = tb.T(X[i - 1]), Tb = tb.T(X[i]), dn = D[i] - D[i - 1], Tm = (Ta + Tb) / 2, l = lam((ya + yb) / 2, Tm), Rm = (R[i] + R[i - 1]) / 2;
      Q += l * (Rm + 1) * dn + (n0 - (D[i] + D[i - 1]) / 2) * cp((X[i] + X[i - 1]) / 2, Tm) * (Tb - Ta);
      QR += l * Rm * dn; QP += l * dn;
    }
    return { Q: Q, QR: QR, QP: QP };
  }
  M.calorReflujo = calorReflujo;
  var memCol = memoria(60);
  // un lote con columna hasta que el destilado acumulado baja al grado del producto, a R constante
  function loteR(b, R, N, npts) {
    var tb = b.tb, x0 = b.c.x0, n0 = b.c.n0, xd0 = xDde(tb, x0, R, N);
    if (!(xd0 > b.xDo)) return { R: R, N: N, cumple: false, xD0: xd0, nD: 0, rec: 0, t: 0, Q: 0, QR: 0, QP: 0, L: 0 };
    var C = reflujoCte(tb, x0, R, N, { xb: b.xDo }, npts), f = C[C.length - 1], nD = n0 * (1 - f.r);
    var q = calorReflujo(tb, n0, C.map(function (p) { return p.x; }), C.map(function (p) { return n0 * (1 - p.r); }), C.map(function () { return R; }));
    return { R: R, N: N, cumple: true, C: C, xD0: xd0, xDf: f.xD, xWf: f.x, nD: nD, rec: nD * b.xDo / b.c.etanol, t: (R + 1) * nD / b.V, Q: q.Q, QR: q.QR, QP: q.QP, L: litros(nD, b.xDo) };
  }
  M.loteR = loteR;
  function baseCol(s) {
    return memCol(['b', s.cL, s.cvol, s.cQ, s.xDo, s.cTc].join('|'), function () {
      var tb = tabla('bog'), c = carga(s.cL, s.cvol), b0 = burbuja(c.x0, tb.p), l0 = lam(b0.y, b0.T);
      var Qpre = c.n0 * cp(c.x0, (s.cTc + b0.T) / 2) * (b0.T - s.cTc);
      return { tb: tb, c: c, T0: b0.T, y0: b0.y, lam0: l0, V: 3600 * s.cQ / l0, xDo: xDeVol(s.xDo), Qpre: Qpre, tpre: Qpre / s.cQ / 3600 };
    });
  }
  M.baseCol = baseCol;
  function loteComp(b, N, Rmax) {
    var n0 = b.c.n0, C = compCte(b.tb, b.c.x0, n0, b.xDo, N, Rmax);
    if (C.length < 2) return { cumple: false, R0: C.length ? C[0].R : Rde(b.tb, b.c.x0, b.xDo, N), nD: 0, rec: 0, t: 0, Q: 0, QR: 0, QP: 0, L: 0, C: C };
    var f = C[C.length - 1], q = calorReflujo(b.tb, n0, C.map(function (p) { return p.x; }), C.map(function (p) { return p.nD; }), C.map(function (p) { return p.R; }));
    return { cumple: true, C: C, R0: C[0].R, Rf: f.R, xWf: f.x, nD: f.nD, rec: f.nD * b.xDo / b.c.etanol, t: f.tV / b.V, Q: q.Q, QR: q.QR, QP: q.QP, L: litros(f.nD, b.xDo) };
  }
  M.loteComp = loteComp;
  function clCol(s) { return [s.cL, s.cvol, s.cQ, s.xDo].join('|'); }
  function politicas(s) {
    return memCol(['p', clCol(s), s.N, s.R, s.Rmax].join('|'), function () {
      var b = baseCol(s), o = { b: b, cte: loteR(b, s.R, s.N), comp: loteComp(b, s.N, s.Rmax), eq: null };
      if (o.comp.cumple) {
        var g = function (R) { return loteR(b, R, s.N, 250).nD - o.comp.nD; }, Rq = NaN;
        for (var hi = 60; hi < 4000 && !Rq; hi *= 4) if (g(hi) > 0) Rq = raiz(g, o.comp.R0, hi, 1e-4);
        if (Rq) o.eq = loteR(b, Rq, s.N);
      }
      return o;
    });
  }
  M.politicas = politicas;
  var R_BAR = [];
  (function () { for (var i = 0; i <= 26; i++) R_BAR.push(Math.exp(Math.log(0.8) + (Math.log(20) - Math.log(0.8)) * i / 26)); })();
  M.R_BAR = R_BAR;
  // lo que da el lote a reflujo constante con cada R, para N etapas. La recuperación no depende del tamaño de la carga ni
  // de la potencia: se guarda por mol de carga y con ṅ_V = 1, y así esos dos controles no repiten el barrido
  function barridoR(s, N) {
    var b = baseCol(s), k = b.c.n0 / b.V, m = memCol(['r', s.cvol, s.xDo, N].join('|'), function () {
      var u = Object.assign({}, b, { V: 1, c: Object.assign({}, b.c, { n0: 1, etanol: b.c.x0 }) });
      return R_BAR.map(function (R) { return loteR(u, R, N, 120); });
    });
    return m.map(function (q) { return { R: q.R, N: N, cumple: q.cumple, rec: q.rec, t: q.t * k, Q: q.Q * b.c.n0, L: q.L * b.c.n0 }; });
  }
  M.barridoR = barridoR;
  // el instante en que el calderín va en x_W
  function instante(s) {
    return memCol(['i', clCol(s), s.N, s.pol, s.pol === 'comp' ? s.Rmax : s.R, s.xw].join('|'), function () {
      var b = baseCol(s), tb = b.tb, x0 = b.c.x0, xw = Math.min(s.xw, x0), o = { b: b, xw: xw, T: tb.T(xw), y: tb.y(xw) };
      o.Rm = Rmin(tb, xw, b.xDo);
      if (s.pol === 'comp') { o.xD = b.xDo; o.R = Rde(tb, xw, b.xDo, s.N); o.posible = isFinite(o.R); if (!o.posible) o.R = 1e4; }
      else { o.R = s.R; o.xD = xDde(tb, xw, s.R, s.N); o.posible = true; }
      o.esc = escalera(tb, o.xD, o.R, s.N);
      o.xDtot = xDde(tb, xw, 1e6, s.N);
      // lo que se ha destilado hasta aquí
      if (xw < x0 - 1e-9) {
        if (s.pol === 'comp') { o.psi = (x0 - xw) / (b.xDo - xw); o.xb = b.xDo; }
        else { var C = reflujoCte(tb, x0, s.R, s.N, { xW: xw }, 80), f = C[C.length - 1]; o.psi = 1 - f.r; o.xb = f.xb; }
      } else { o.psi = 0; o.xb = o.xD; }
      o.Ttop = tb.rocio(o.xD); o.nD = b.c.n0 * o.psi; o.rec = o.nD * o.xb / b.c.etanol;
      return o;
    });
  }
  M.instante = instante;

  /* ── 3. El lote del aceite al vacío (capítulo 35) ── */
  // limoneno, linalol y citral; presiones de vapor de Clará y coautores (tabla 35.2), ln p = a + b/T + c/T² (kPa, K)
  var AMM = [136.24, 154.25, 152.24], AW0 = [0.94, 0.04, 0.02], AA = [13.84, 12.68, 17.51], AB = [-3.26e3, -1.94e3, -6.32e3], AC = [-4.02e5, -8.77e5, -0.6e5];
  var ARHO = [[1077.4, -0.793], [1113.8, -0.860], [1123.9, -0.803]], RJ = 8.314462, KG0 = 500;
  M.AMM = AMM; M.AW0 = AW0; M.KG0 = KG0; M.HETP = 0.2032;
  // f divide la presión de vapor del linalol: con f < 1, su volatilidad se acerca a la del limoneno
  function lnpv(i, T, f) { var K = T + 273.15, l = AA[i] + AB[i] / K + AC[i] / (K * K); return i === 1 && f !== 1 ? l - Math.log(f) : l; }
  function apv(i, T, f) { return Math.exp(lnpv(i, T, f == null ? 1 : f)); }
  M.apv = apv;
  function aBurb(x, p, f) { return raiz(function (T) { return Math.log(x[0] * apv(0, T, f) + x[1] * apv(1, T, f) + x[2] * apv(2, T, f)) - Math.log(p); }, 5, 250, 1e-10); }
  M.aBurb = aBurb;
  function xDeW3(w) { var s = 0, i, x = []; for (i = 0; i < 3; i++) s += w[i] / AMM[i]; for (i = 0; i < 3; i++) x.push(w[i] / AMM[i] / s); return x; }
  function wDeX3(x) { var s = 0, i, w = []; for (i = 0; i < 3; i++) s += x[i] * AMM[i]; for (i = 0; i < 3; i++) w.push(x[i] * AMM[i] / s); return w; }
  M.xDeW3 = xDeW3; M.wDeX3 = wDeX3;
  function aLatente(T) { var K = T + 273.15; return -RJ * (AB[0] + 2 * AC[0] / K) / AMM[0]; }   // kJ/kg del limoneno (ecuación 35.13)
  M.aLatente = aLatente;
  function aRho(x, T) { var w = wDeX3(x), s = 0; for (var i = 0; i < 3; i++) s += w[i] / (ARHO[i][0] + ARHO[i][1] * (T + 273.15)); return 1 / s; }
  M.aRho = aRho;
  // la etapa en equilibrio con el vapor y a p: la T con que Σ y_i·p/p_v,i = 1 (Newton en el logaritmo) y el líquido
  var ex = [0, 0, 0];
  function aEtapa(y, p, T, f) {
    var L = Math.log(p);
    for (var k = 0; k < 40; k++) {
      var K = T + 273.15, s = 0, d = 0;
      for (var i = 0; i < 3; i++) { var q = y[i] * Math.exp(L - lnpv(i, T, f)); s += q; d += q * (AB[i] + 2 * AC[i] / K) / (K * K); }
      var dT = -Math.log(s) / (d / s); T += dT;
      if (Math.abs(dT) < 1e-10) break;
    }
    var tot = 0, j;
    for (j = 0; j < 3; j++) { ex[j] = y[j] * Math.exp(L - lnpv(j, T, f)); tot += ex[j]; }
    for (j = 0; j < 3; j++) ex[j] /= tot;
    return T;
  }
  // x_D con que, a reflujo R, la etapa N (el calderín) queda en xW: Newton en ln(x_D,i/x_D,limoneno) de las dos impurezas
  function axD(xW, R, N, P, mem) {
    var z = mem.z, T = mem.T, obj1 = Math.log(xW[1] / xW[0]), obj2 = Math.log(xW[2] / xW[0]), y = [0, 0, 0], xd = [0, 0, 0];
    if (!z) { z = [obj1 - (N * 0.75) * 1.3, obj2 - (N * 0.75) * 2]; }
    var res = function (a, b) {
      var e1 = Math.exp(a), e2 = Math.exp(b), t = 1 + e1 + e2, j, c; xd[0] = 1 / t; xd[1] = e1 / t; xd[2] = e2 / t;
      y[0] = xd[0]; y[1] = xd[1]; y[2] = xd[2];
      for (j = 0; j < N; j++) { T[j] = aEtapa(y, P.top + j * P.dp, T[j] || 65, P.f); for (c = 0; c < 3; c++) y[c] = (R * ex[c] + xd[c]) / (R + 1); }
      return [Math.log(ex[1] / ex[0]) - obj1, Math.log(ex[2] / ex[0]) - obj2];
    };
    var r = res(z[0], z[1]);
    for (var i = 0; i < 80 && Math.max(Math.abs(r[0]), Math.abs(r[1])) > 1e-8; i++) {
      var h = 1e-5, ra = res(z[0] + h, z[1]), rb = res(z[0], z[1] + h), a = (ra[0] - r[0]) / h, b = (rb[0] - r[0]) / h, c = (ra[1] - r[1]) / h, d = (rb[1] - r[1]) / h, det = a * d - b * c;
      var p0 = (d * r[0] - b * r[1]) / det, p1 = (a * r[1] - c * r[0]) / det, t = Math.min(1, 2 / Math.max(Math.abs(p0), Math.abs(p1), 1e-30));
      z = [z[0] - t * p0, z[1] - t * p1]; r = res(z[0], z[1]);
    }
    mem.z = z;
    res(z[0], z[1]);
    return [xd[0], xd[1], xd[2]];
  }
  M.axD = axD;
  // el lote a reflujo constante, etapa por etapa (ecuaciones 35.5 y 35.6): Runge-Kutta de cuarto orden en los kg destilados
  function aLote(R, N, o) {
    o = o || {};
    var P = { top: o.top == null ? 1.5 : o.top, dp: o.dp == null ? 0.024384 : o.dp, f: o.f == null ? 1 : o.f }, kg = o.kg == null ? 450 : o.kg, ps = o.pasos || 40;
    var n0 = AW0.map(function (w, i) { return w * KG0 / AMM[i]; }), n = n0.slice(), mem = { T: [] }, h = kg / ps, S = [], m = 0, i, j, kL = AW0[0] * KG0, q = o.geo ? Math.pow((kL - kg) / kL, 1 / ps) : 0;
    var f = function (nn) {
      var s = 0, i, x = [0, 0, 0]; for (i = 0; i < 3; i++) s += Math.max(nn[i], 1e-14); for (i = 0; i < 3; i++) x[i] = Math.max(nn[i], 1e-14) / s;
      var d = axD(x, R, N, P, mem), md = 0; for (i = 0; i < 3; i++) md += d[i] * AMM[i];
      return { d: d.map(function (v) { return -v / md; }), xD: d, x: x };
    };
    var mas = function (a, b, k) { return [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]]; };
    for (j = 0; j < ps; j++) {
      if (q) h = (kL - m) * (1 - q);   // pasos en proporción al limoneno que queda: finos al final, donde la pérdida crece
      var k1 = f(n), k2 = f(mas(n, k1.d, h / 2)), k3 = f(mas(n, k2.d, h / 2)), k4 = f(mas(n, k3.d, h));
      S.push({ m: m, x: k1.x, xD: k1.xD, n: n });
      n = n.map(function (v, i) { return Math.max(v + h / 6 * (k1.d[i] + 2 * k2.d[i] + 2 * k3.d[i] + k4.d[i]), 1e-14); });
      m += h;
    }
    var s = n[0] + n[1] + n[2], xf = n.map(function (v) { return v / s; });
    S.push({ m: m, x: xf, xD: axD(xf, R, N, P, mem), n: n });
    var kr = n.map(function (v, i) { return v * AMM[i]; }), kd = n0.map(function (v, i) { return v * AMM[i] - kr[i]; }), tr = kr[0] + kr[1] + kr[2];
    return { R: R, N: N, S: S, P: P, kr: kr, kd: kd, kgR: tr, wR: kr.map(function (v) { return v / tr; }), xR: xf, perd: kd[1] / (AW0[1] * KG0), perdC: kd[2] / (AW0[2] * KG0),
      recL: kd[0] / (AW0[0] * KG0), pCal: P.top + (N - 1) * P.dp };
  }
  M.aLote = aLote;
  var memAc = memoria(400);
  function clAc(s) { return [s.aP, s.adp, s.af, s.akg].join('|'); }
  // cuarenta pasos en proporción al limoneno que queda, para el recuadro, la curva y las barras: los tres dan el mismo número
  function opAc(s) { return { top: s.aP / 10, dp: s.adp / 10, f: s.af, kg: KG0 - s.akg, pasos: 40, geo: true }; }
  function aceite(s) {
    return memAc(['l', clAc(s), s.aN, s.aR].join('|'), function () {
      var o = aLote(s.aR, s.aN, opAc(s)), P = o.P;
      o.S.forEach(function (q) { q.T = aBurb(q.x, o.pCal, P.f); q.w = wDeX3(q.x); });
      o.Ttop = aBurb([1, 0, 0], P.top, 1); o.lam = aLatente(o.Ttop); o.T0 = o.S[0].T; o.Tf = o.S[o.S.length - 1].T;
      return o;
    });
  }
  M.aceite = aceite;
  // la pérdida de linalol con cada reflujo, para N etapas; cada punto se guarda aparte para poder calcularlos de a pocos
  var R_AC = [0.5, 0.7, 1, 1.4, 2, 2.8, 4, 5.6, 8];
  M.R_AC = R_AC;
  function perdida(s, N, R) { return memAc(['q', clAc(s), N, R].join('|'), function () { return aLote(R, N, opAc(s)).perd; }); }
  M.perdida = perdida;
  // el menor reflujo con que no se pierde más de lim (fracción) con N etapas
  function reflujoPara(s, lim, N) {
    return memAc(['x', clAc(s), N, lim].join('|'), function () {
      var g = function (lr) { return Math.log(aLote(Math.exp(lr), N, opAc(s)).perd / lim); };
      if (g(Math.log(30)) > 0) return NaN;
      if (g(Math.log(0.3)) < 0) return 0.3;
      return Math.exp(raiz(g, Math.log(0.3), Math.log(30), 1e-4));
    });
  }
  M.reflujoPara = reflujoPara;

  /* ── 4. Lo que dibujan las gráficas de la columna y del aceite: las series y los marcos de los ejes ── */
  function paso(rango, n) { var raw = rango / (n || 5), p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p; }
  function arriba(v, n) { var p = paso(v, n); return Math.ceil(v / p - 1e-9) * p; }
  M.paso = paso; M.arriba = arriba;
  // un lote contra el tiempo: { t, R, v (% vol de lo que gotea), x (calderín), rec }
  M.serieCte = function (q, b) { var n0 = b.c.n0, x0 = b.c.x0; return q.C.map(function (p) { return { t: (q.R + 1) * n0 * (1 - p.r) / b.V, R: q.R, v: vol(p.xD), x: p.x, rec: (x0 - p.r * p.x) / x0 }; }); };
  M.serieComp = function (q, b) { var v = vol(b.xDo); return q.C.map(function (p) { return { t: p.tV / b.V, R: p.R, v: v, x: p.x, rec: p.nD * b.xDo / b.c.etanol }; }); };
  // el calor por litro de etanol recogido, con el precalentamiento: MJ entre los litros de etanol puro
  M.litrosE = function (rec, c) { return c.L * c.vol / 100 * rec; };
  M.mjPorL = function (q, b) { return (q.Q + b.Qpre) / 1000 / M.litrosE(q.rec, b.c); };
  M.marcos = {
    // los lotes en el tiempo: S es la lista de series
    politicas: function (S, xDo) {
      var tm = 0.1, rm = 1, vmin = xDo;
      S.forEach(function (Z) { Z.forEach(function (z) { tm = Math.max(tm, z.t); rm = Math.max(rm, z.R); vmin = Math.min(vmin, z.v); }); });
      return { t: [0, tm * 1.03], R: [0, arriba(rm, 4)], v: [Math.floor(Math.min(vmin, 75) / 10) * 10, 100] };
    },
    // lo recogido contra el tiempo: hasta donde la curva ya va acostada, o hasta el lote escogido si cae más allá
    rinde: function (B, act) {
      var u = B[B.length - 1], tm = Math.max(u.cumple ? u.t : 1, act.cumple ? act.t * 1.05 : 0) * 0.72;
      if (act.cumple && act.t > tm) tm = act.t * 1.06;
      return { t: [0, tm], rec: [0, 100] };
    },
    // el calor por litro: hasta 2,4 veces el mínimo, o hasta el lote escogido
    cuesta: function (min, act) { return { R: [0, 20], q: [0, arriba(Math.max(2.4 * min, act ? 1.12 * act : 0), 5)] }; },
    // la temperatura del calderín y el linalol del destilado, este en potencias de diez
    vigila: function (S, lim) {
      var n = S.length - 1, L = S.map(function (z) { return 1e6 * wDeX3(z.xD)[1]; }), la = Math.floor(Math.log10(Math.min.apply(null, L))), lb = Math.ceil(Math.log10(Math.max.apply(null, L)));
      return { T: [Math.min(50, Math.floor((S[0].T - 3) / 10) * 10), Math.max(lim + 4, S[n].T + 3)], L: L, e: [la, Math.max(lb, la + 1)] };
    },
    // la pérdida de linalol en potencias de diez, en %
    perdida: function (act) { return { R: [0.5, 8], e: [Math.min(-2, Math.floor(Math.log10(act))), 2] }; }
  };

  /* ── El caso y el cálculo de cada estado ── */
  M.CASO = {
    // el alambique
    L: 10, vol: 10, sitio: 'bog', Tc: 16, Q: 1.015, Tfin: 90, av: 100, cab: 1, fc: 30, met: 'trap', nt: 6, nf: 5, psiF: 0.2,
    // la columna
    cL: 10, cvol: 10, cQ: 1.015, cTc: 16, N: 5, R: 4, pol: 'cte', xDo: 90, Rmax: 20, xw: 0.016,
    // el aceite
    aN: 6, aR: 2, akg: 50, aP: 15, adp: 0.24384, af: 1, aV: 225, lim: 1
  };
  function perezoso(o, k, f) { Object.defineProperty(o, k, { enumerable: true, configurable: true, get: function () { var v = f(); Object.defineProperty(o, k, { value: v, enumerable: true }); return v; } }); }
  M.calcular = function (st) {
    var s = Object.assign({}, st), r = { s: s };
    perezoso(r, 'o', function () { return olla(s); });
    perezoso(r, 'q', function () { return enPsi(r.o, s.av / 100 * r.o.psi, s.Q); });
    perezoso(r, 'cor', function () { return cortes(r.o, s); });
    perezoso(r, 'tr', function () { return trapecios(r.o.tb, r.o.c.x0, r.o.xf, s.nt); });
    perezoso(r, 'fl', function () { return memFlash(['f', s.vol, s.sitio, s.psiF, s.nf].join('|'), function () { return flashes(r.o.tb, r.o.c.x0, s.psiF, s.nf); }); });
    perezoso(r, 'ray', function () { return memFlash(['y', s.vol, s.sitio, s.psiF].join('|'), function () { var x = xDePsi(r.o.tb, r.o.c.x0, s.psiF); return { x: x, xb: (r.o.c.x0 - (1 - s.psiF) * x) / s.psiF }; }); });
    perezoso(r, 'b', function () { return baseCol(s); });
    perezoso(r, 'i', function () { return instante(s); });
    perezoso(r, 'pol', function () { return politicas(s); });
    perezoso(r, 'a', function () {
      var a = aceite(s), h = (s.aR + 1) * (KG0 - s.akg) / s.aV;
      return Object.assign({}, a, { h: h, kW: s.aV * a.lam / 3600, MJ: s.aV * a.lam * h / 1000, D: s.aV / (s.aR + 1) });
    });
    return r;
  };
  M.caso = M.CASO;
  return M;
})();
export default salida.Modelo;
