/* Las animaciones por pasos de la presentación «Vacío y azeótropos» de 2027-10: la presión de la columna de abajo hacia
   arriba con cada interno, el lote del aceite de la carga al corte y las dos columnas a dos presiones con su reciclo. Las dos
   primeras son copia de libro/figuras/vacio-azeotropos/actividades.js, y el modelo, de lo que usan de modelo.js, del capítulo
   35 del libro, sin los retos: no se editan aquí, y cuando cambian en el libro se vuelven a copiar. Solo cambian aquí
   el halo de los rótulos de presion, la frase del paso 3 de lote y los espacios que no se parten. La tercera, oscilacion, se
   escribió para esta presentación con el mismo modelo. Corren con el motor de /classroom/estilo-libro/actividades/.
   Un color hace un solo trabajo: la cima y la primera columna, en azul; el fondo y la segunda, en naranja; el reciclo, en oliva. */
/* Las presiones de vapor del limoneno, el linalol y el citral, el punto de burbuja, el perfil de presión, el lote con el
   método corto y el reciclo. N cuenta el calderín. */
(function () {
  'use strict';
  var M = window.ESPECIAL_M = {};
  var R_J = 8.314462;
  var COMP = M.COMP = ['limoneno', 'linalol', 'citral'];
  var MM = M.MM = { limoneno: 136.24, linalol: 154.25, citral: 152.24, 'alfa-pineno': 136.24 };      // kg/kmol
  var W_CARGA = M.W_CARGA = { limoneno: 0.94, linalol: 0.04, citral: 0.02 };
  var P_TOPE = M.P_TOPE = 1.5;                               // kPa
  var M_CARGA = M.M_CARGA = 500, M_RESIDUO = M.M_RESIDUO = 50;
  var HETP = M.HETP = 0.2032;
  var DP_DISENO = M.DP_DISENO = 120 * HETP / 1000;           // kPa por etapa: 0,024384
  var PSI = 6.894757;
  var DP_KISTER = M.DP_KISTER = { platos: 0.15 * PSI, aleatorio: 0.04 * PSI, estructurado: 0.02 * PSI };   // kPa por etapa

  function clara(a, b, c) { return function (T) { var K = T + 273.15; return Math.exp(a + b / K + c / (K * K)); }; }
  var PV = M.PV = {
    limoneno: clara(13.84, -3.26e3, -4.02e5), linalol: clara(12.68, -1.94e3, -8.77e5), citral: clara(17.51, -6.32e3, -0.6e5),
    'alfa-pineno': clara(13.27, -2.78e3, -3.99e5)
  };

  // La raíz de f en [a, b] por bisección (f debe cambiar de signo).
  function raiz(f, a, b, tol) {
    var fa = f(a), fb = f(b);
    if (fa === 0) return a;
    if (fb === 0) return b;
    if (fa * fb > 0) return NaN;
    tol = tol || 1e-11;
    for (var i = 0; i < 200 && (b - a) > tol; i++) {
      var c = 0.5 * (a + b), fc = f(c);
      if (fc === 0) return c;
      if (fa * fc < 0) { b = c; fb = fc; } else { a = c; fa = fc; }
    }
    return 0.5 * (a + b);
  }
  M.raiz = raiz;

  var xDeW = M.xDeW = function (w) {
    var s = 0, x = {}, c;
    for (c in w) s += w[c] / MM[c];
    for (c in w) x[c] = w[c] / MM[c] / s;
    return x;
  };
  var wDeX = M.wDeX = function (x) {
    var s = 0, w = {}, c;
    for (c in x) s += x[c] * MM[c];
    for (c in x) w[c] = x[c] * MM[c] / s;
    return w;
  };
  var X_RES = M.X_RES = xDeW({ limoneno: 0.40, linalol: 0.40, citral: 0.20 });
  var X_CARGA = M.X_CARGA = xDeW(W_CARGA);
  var burbuja = M.burbuja = function (x, p, comps) {
    var cs = comps || Object.keys(x);
    return raiz(function (T) { var s = 0; for (var i = 0; i < cs.length; i++) s += x[cs[i]] * PV[cs[i]](T); return s - p; }, 5, 250);
  };
  // La presión de burbuja (kPa) a T
  var presionBurbuja = M.presionBurbuja = function (x, T) { var s = 0; for (var c in x) s += x[c] * PV[c](T); return s; };
  var alfas = M.alfas = function (T, comps) {
    var cs = comps || COMP, o = {}, ref = PV.citral(T);
    cs.forEach(function (c) { o[c] = PV[c](T) / ref; });
    return o;
  };
  // Calor de vaporización de Clará (eq-ve-latente), J/mol
  var dhVap = M.dhVap = function (c, T) {
    var p = { limoneno: [-3.26e3, -4.02e5], linalol: [-1.94e3, -8.77e5], citral: [-6.32e3, -0.6e5] }[c];
    return -R_J * (p[0] + 2 * p[1] / (T + 273.15));
  };

  /* ── La presión a lo largo de la columna (eq-ve-perfil) ── */
  var pCalderin = M.pCalderin = function (N, dp, pTop) {
    dp = dp == null ? DP_DISENO : dp; pTop = pTop == null ? P_TOPE : pTop;
    return pTop + (N - 1) * dp;
  };
  M.perfil = function (N, dp, pTop, xF) {
    dp = dp == null ? DP_DISENO : dp; pTop = pTop == null ? P_TOPE : pTop; xF = xF || X_RES;
    var pf = pTop + (N - 1) * dp;
    return { N: N, n_columna: N - 1, dp_etapa_kPa: dp, p_top: pTop, p_fondo: pf, T_fondo: burbuja(xF, pf), T_top: burbuja({ limoneno: 1 }, pTop, ['limoneno']) };
  };
  var eduljee = function (X) { return 0.75 * (1 - Math.pow(X, 0.5668)); };
  var molokanov = M.molokanov = function (X) { return 1 - Math.exp((1 + 54.4 * X) / (11 + 117.2 * X) * (X - 1) / Math.sqrt(X)); };
  var nminUnderwood = M.nminUnderwood = function (xW, alfa, N, R, forma) {
    var cs = Object.keys(xW), a1 = alfa[cs[0]], Y = forma === 'eduljee' ? eduljee : molokanov;
    var Rmin = function (Nm) { var S = 0; cs.forEach(function (c) { S += xW[c] * Math.pow(alfa[c], Nm); }); return (Math.pow(a1, Nm) - a1) / ((a1 - 1) * S); };
    var f = function (Nm) { var X = (R - Rmin(Nm)) / (R + 1); return (N - Nm) / (N + 1) - Y(Math.max(X, 1e-12)); };
    var Nm = raiz(f, 1e-6, N - 1e-9, 1e-12);
    return [Nm, Rmin(Nm)];
  };
  var fenskeXD = M.fenskeXD = function (xW, alfa, Nm) {
    var cs = Object.keys(xW), S = 0, o = {};
    cs.forEach(function (c) { S += xW[c] * Math.pow(alfa[c], Nm); });
    cs.forEach(function (c) { o[c] = xW[c] * Math.pow(alfa[c], Nm) / S; });
    return o;
  };
  var instante = M.instante = function (xW, R, N, pTop, dp, forma) {
    pTop = pTop == null ? P_TOPE : pTop; dp = dp == null ? DP_DISENO : dp;
    var cs = Object.keys(xW);
    var Tt = burbuja({ limoneno: 1 }, pTop, ['limoneno']), Tc = burbuja(xW, pTop + (N - 1) * dp, cs);
    var at = alfas(Tt, cs), ac = alfas(Tc, cs), alfa = {};
    cs.forEach(function (c) { alfa[c] = Math.sqrt(at[c] * ac[c]); });
    var nr = nminUnderwood(xW, alfa, N, R, forma);
    return { xD: fenskeXD(xW, alfa, nr[0]), Nmin: nr[0], Rmin: nr[1], alfa: alfa, T_calderin: Tc, T_cima: Tt, alfa_cima: at, alfa_calderin: ac };
  };
  // Runge-Kutta de cuarto orden de dn_i/dm = −x_D,i/M_D (n en kmol, m en kg de destilado)
  var lote = M.lote = function (R, N, o) {
    o = o || {};
    var pasos = o.pasos || 40, kg = o.kg == null ? M_CARGA - M_RESIDUO : o.kg, w0 = o.w0 || W_CARGA, pTop = o.pTop == null ? P_TOPE : o.pTop;
    var dp = o.dp == null ? DP_DISENO : o.dp, cs = Object.keys(w0);
    var n0 = cs.map(function (c) { return w0[c] * M_CARGA / MM[c]; });
    var xdFun = function (x) {
      var r = R;
      if (o.xDobj != null) {
        var g = function (Rr) { return instante(x, Rr, N, pTop, dp).xD.limoneno - o.xDobj; };
        r = raiz(g, 0.02, 80, 1e-6);
        if (isNaN(r)) r = g(0.02) > 0 ? 0.02 : 80;
      }
      return [instante(x, r, N, pTop, dp).xD, r];
    };
    var rhs = function (nn) {
      var s = 0, i; nn = nn.map(function (v) { return Math.max(v, 1e-14); });
      nn.forEach(function (v) { s += v; });
      var x = {}; cs.forEach(function (c, k) { x[c] = nn[k] / s; });
      var q = xdFun(x), md = 0; cs.forEach(function (c) { md += q[0][c] * MM[c]; });
      return [cs.map(function (c) { return -q[0][c] / md; }), q[0], q[1]];
    };
    var suma = function (a, b, f) { return a.map(function (v, i) { return v + f * b[i]; }); };
    var nn = n0.slice(), m = 0, h = kg / pasos, traza = [];
    for (var j = 0; j < pasos; j++) {
      var a1 = rhs(nn), a2 = rhs(suma(nn, a1[0], h / 2)), a3 = rhs(suma(nn, a2[0], h / 2)), a4 = rhs(suma(nn, a3[0], h));
      var s0 = 0; nn.forEach(function (v) { s0 += v; });
      var xw = {}; cs.forEach(function (c, k) { xw[c] = nn[k] / s0; });
      traza.push({ m_dest: m, xW: xw, xD: a1[1], R: a1[2] });
      nn = nn.map(function (v, i) { return Math.max(v + h / 6 * (a1[0][i] + 2 * a2[0][i] + 2 * a3[0][i] + a4[0][i]), 1e-14); });
      m += h;
    }
    var mCar = {}, mRes = {}, mDes = {}, totRes = 0, totDes = 0;
    cs.forEach(function (c, i) { mCar[c] = n0[i] * MM[c]; mRes[c] = nn[i] * MM[c]; mDes[c] = mCar[c] - mRes[c]; totRes += mRes[c]; totDes += mDes[c]; });
    var perdida = {}, wRes = {}, wDes = {}, sN = 0;
    cs.forEach(function (c) { if (c !== 'limoneno') perdida[c] = 100 * mDes[c] / mCar[c]; wRes[c] = mRes[c] / totRes; wDes[c] = mDes[c] / totDes; });
    nn.forEach(function (v) { sN += v; });
    var xRes = {}; cs.forEach(function (c, i) { xRes[c] = nn[i] / sN; });
    return { R: R, N: N, m_res_kg: totRes, perdida_pct: perdida, w_destilado: wDes, w_residuo: wRes, pureza_limoneno: wDes.limoneno, traza: traza, kg_dest: mDes, kg_res: mRes,
      x_residuo: xRes, T_residuo: burbuja(xRes, pTop + (N - 1) * dp), recuperacion_limoneno_pct: 100 * mDes.limoneno / mCar.limoneno };
  };
  M.tiempoEnergia = function (R, horas) {
    horas = horas || 8;
    var T = burbuja({ limoneno: 1 }, P_TOPE, ['limoneno']), D = (M_CARGA - M_RESIDUO) / horas, V = D * (R + 1);
    var lam = dhVap('limoneno', T) / (MM.limoneno / 1000);
    return { D_kgh: D, V_kgh: V, lambda_kJkg: lam / 1000, Q_kW: V * lam / 3.6e6, horas: horas, T: T };
  };

  /* ── El cambio de presión (eq-ve-reciclo) ── */
  M.reciclo = function (x1, x2, B2) {
    var D2 = B2 * x1 / (x2 - x1);
    return { D2: D2, D1: B2 + D2 };
  };
}());

(function () {
  'use strict';
  var s = ZB.s, D = ZB.dib, K = D.col, n = ZB.num, TR = ZB.tramo, L = ZB.lerp;
  var M = window.ESPECIAL_M;
  if (!M) return;
  var AZ = K.serie[0], OL = K.serie[1], NA = K.serie[2], REF = K.ref, AMA = K.amarillo;

  /* === utilidades === */
  function m(x, d) { return n(x, d).replace(',', '{,}').replace(/[ \u202f]/g, '\\,'); }   // un número dentro de $…$
  function grupo(padre, op) { return s('g', { opacity: op == null ? 0 : op }, padre); }
  function ver(el, t) { D.ver(el, t); }
  function txt(padre, x, y, str, o) { o = o || {}; return D.t(padre, x, y, str, { tam: o.tam || 13, peso: o.peso, ancla: o.ancla, color: o.color || K.tinta2, halo: o.halo }); }
  function dTrazo(pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(''); }
  function clip(svg, id, x, y, w, h) { var d = s('defs', {}, svg), c = s('clipPath', { id: id }, d); return s('rect', { x: x, y: y, width: w, height: h }, c); }
  function linea(padre, x1, y1, x2, y2, o) {
    o = o || {};
    return s('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: o.color || K.tinta, 'stroke-width': o.ancho || 1.6, 'stroke-dasharray': o.guion || 'none', 'stroke-linecap': 'round' }, padre);
  }
  function rect(padre, x, y, w, h, fill, borde) { return s('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), fill: fill, stroke: borde || 'none', 'stroke-width': borde ? 1.4 : 0 }, padre); }
  function ancho(el, w) { el.setAttribute('width', Math.max(0, w).toFixed(1)); }
  function pct(x, d) { return n(100 * x, d) + ' %'; }

  /* ═══════════ Animación 1: la presión de la columna ═══════════ */
  var TOPE = M.P_TOPE, P90 = M.presionBurbuja(M.X_RES, 90);
  var INTS = [
    { clave: 'platos', nom: 'Platos', dp: M.DP_KISTER.platos },
    { clave: 'aleatorio', nom: 'Empaque aleatorio', dp: M.DP_KISTER.aleatorio },
    { clave: 'estructurado', nom: 'Empaque estructurado', dp: M.DP_KISTER.estructurado },
    { clave: 'diseno', nom: 'Caída de diseño', dp: M.DP_DISENO }
  ];
  INTS.forEach(function (i) { var r = M.perfil(10, i.dp, TOPE); i.p = r.p_fondo; i.T = r.T_fondo; });
  var TX_PRE = [
    'El residuo del lote, con 40 % de limoneno, 40 % de linalol y 20 % de citral en masa, es lo más caliente de la columna. La curva es su temperatura de burbuja a cada presión, con las presiones de vapor medidas.',
    'El límite del producto: el líquido del fondo no pasa de 90 °C. En la curva, 90 °C pide una presión de ' + n(P90, 3) + ' kPa: es lo más alto que puede estar el calderín.',
    'Con platos, la caída usual es de ' + n(INTS[0].dp, 3) + ' kPa por etapa. Con diez etapas, nueve de columna, el fondo queda en ' + n(INTS[0].p, 2) + ' kPa y el residuo hierve a ' + n(INTS[0].T, 1) + ' °C: no cabe.',
    'Con empaque aleatorio, ' + n(INTS[1].dp, 3) + ' kPa por etapa, el fondo queda en ' + n(INTS[1].p, 3) + ' kPa y ' + n(INTS[1].T, 1) + ' °C, ' + n(INTS[1].T - 90, 1) + ' K por encima del límite. Con empaque estructurado, ' + n(INTS[2].dp, 3) + ' kPa por etapa, queda en ' + n(INTS[2].p, 3) + ' kPa y ' + n(INTS[2].T, 1) + ' °C, y cabe.',
    'Con la caída de diseño de la columna, ' + n(INTS[3].dp, 4) + ' kPa por etapa, el fondo queda en ' + n(INTS[3].p, 3) + ' kPa y ' + n(INTS[3].T, 1) + ' °C, con la cima a ' + n(10 * TOPE, 0) + ' mbar. Es la presión de la columna del capítulo.'
  ];
  ZB.animacion('presion', {
    vista: [0, 0, 680, 470],
    alt: 'Dos gráficas con la misma escala de presión, de 0 a 12 kilopascales. Arriba, la temperatura de burbuja del residuo del lote frente a la presión, una curva creciente, con una línea en 90 grados Celsius que cruza la curva a 3,5 kilopascales. Abajo, cuatro barras horizontales que parten de la presión de la cima, 1,5 kilopascales, y llegan a la presión del fondo con cada interno: 10,8 con platos, 4,0 con empaque aleatorio, 2,7 con estructurado y 1,7 con la caída de diseño. Una línea vertical a 3,5 kilopascales marca el límite.',
    montar: function (svg) {
      var S = {};
      var e = S.e = D.ejes(svg, { x: 70, y: 28, w: 570, h: 170, xmin: 0, xmax: 12, ymin: 40, ymax: 130, xt: [0, 2, 4, 6, 8, 10, 12], yt: [40, 60, 80, 100, 120], dx: 0, dy: 0, xr: 'presión, kPa', yr: 'T de burbuja del residuo, °C' });
      var pts = []; for (var p = 0.3; p <= 12.001; p += 0.1) pts.push([p, M.burbuja(M.X_RES, p)]);
      S.curva = D.trazo(svg, D.camino(pts, e.X, e.Y), { color: NA, ancho: 3 });
      S.l90 = grupo(svg, 0);
      linea(S.l90, e.X(0), e.Y(90), e.X(P90), e.Y(90), { color: REF, ancho: 1.4, guion: '5 4' });
      txt(S.l90, e.X(0) + 6, e.Y(90) - 7, '90 °C', { tam: 13, color: K.tinta, peso: 700, halo: K.papel });
      D.punto(S.l90, e.X(P90), e.Y(90), { r: 6.5 });
      var BY = 282, BH = 20, DY = 42, X = function (v) { return 70 + v / 12 * 570; };
      S.lim = grupo(svg, 0);
      linea(S.lim, X(P90), e.Y(90) + 4, X(P90), BY + 3 * DY + BH + 14, { color: REF, ancho: 1.6, guion: '5 4' });
      txt(S.lim, X(P90) + 8, BY + 3 * DY + BH + 12, 'límite, ' + n(P90, 3) + ' kPa', { tam: 12, color: K.tinta2 });
      linea(svg, X(TOPE), BY - 14, X(TOPE), BY + 3 * DY + BH + 4, { color: K.tinta2, ancho: 1.2 });
      txt(svg, X(TOPE) - 6, BY - 24, 'cima, ' + n(TOPE, 1) + ' kPa', { tam: 12, ancla: 'end', color: K.tinta2 });
      S.b = INTS.map(function (it, i) {
        var y = BY + i * DY, g = grupo(svg, 1);
        txt(g, 70, y - 5, it.nom, { tam: 12, color: K.tinta2, peso: 600, halo: K.papel });
        var r = rect(g, X(TOPE), y, 0.01, BH, NA);
        var lab = it.p > 8 ? txt(g, X(it.p) - 8, y + 15, n(it.p, 2) + ' kPa · ' + n(it.T, 1) + ' °C', { tam: 12, color: K.blanco, peso: 700, ancla: 'end' }) : txt(g, X(it.p) + 8, y + 15, n(it.p, it.p < 3 ? 3 : 2) + ' kPa · ' + n(it.T, 1) + ' °C', { tam: 12, color: K.tinta, peso: 700, halo: K.papel });
        var pt = D.punto(svg, e.X(it.p), e.Y(it.T), { r: 6 }); pt.setAttribute('opacity', 0);
        ver(lab, 0); ver(r, 0);
        return { g: g, r: r, lab: lab, pt: pt, x1: X(it.p) - X(TOPE) };
      });
      return S;
    },
    pasos: TX_PRE.map(function (tx, k) {
      return {
        texto: tx, dur: k === 0 ? 2.4 : 1.8,
        ir: function (S, t) {
          S.curva.dibujar(k === 0 ? TR(t, 0, 1) : 1);
          ver(S.l90, k < 1 ? 0 : k === 1 ? TR(t, 0, 0.6) : 1);
          ver(S.lim, k < 1 ? 0 : k === 1 ? TR(t, 0.4, 1) : 1);
          S.b.forEach(function (o, i) {
            var cuando = i === 0 ? 2 : i === 3 ? 4 : 3;
            var u = k < cuando ? 0 : k === cuando ? TR(t, 0, 0.8) : 1;
            if (i === 2 && k === 3) u = TR(t, 0.3, 1);
            ancho(o.r, o.x1 * u); ver(o.r, u > 0 ? 1 : 0); ver(o.lab, u > 0.7 ? (u - 0.7) / 0.3 : 0); ver(o.pt, u > 0.7 ? 1 : 0);
          });
          S.b[0].r.setAttribute('fill', NA); S.b[1].r.setAttribute('fill', NA);
        }
      };
    })
  });

  /* ═══════════ Animación 2: el lote del aceite ═══════════ */
  var N6 = 6, R2 = 2, KG = 450;
  var LOTE = M.lote(R2, N6, { pasos: 30 });
  var TRZ = LOTE.traza.concat([{ m_dest: KG, xW: LOTE.x_residuo, xD: M.instante(LOTE.x_residuo, R2, N6).xD }]);
  function estado(kg) {
    var xw = kg === 0 ? M.X_CARGA : M.lote(R2, N6, { pasos: Math.max(3, Math.round(kg / 15)), kg: kg }).x_residuo;
    var ins = M.instante(xw, R2, N6);
    return { kg: kg, xw: xw, xd: ins.xD, ins: ins, T: M.burbuja(xw, M.pCalderin(N6)) };
  }
  var E0 = estado(0), E1 = estado(225), E2 = estado(442.5);
  var TE = M.tiempoEnergia(R2, 8);
  var PLB = LOTE.perdida_pct.linalol, LINK = PLB / 100 * 0.04 * M.M_CARGA;
  var CQ = ['limoneno', 'linalol', 'citral'], COLQ = { limoneno: AZ, linalol: NA, citral: OL };
  function ew(x) { return n(x, 1) + ''; }
  var TX_LOTE = [
    'La carga: ' + n(M.M_CARGA, 0) + ' kg de aceite con ' + pct(M.W_CARGA.limoneno, 0) + ' de limoneno, ' + pct(M.W_CARGA.linalol, 0) + ' de linalol y ' + pct(M.W_CARGA.citral, 0) + ' de citral en masa; en fracción molar, ' + n(E0.xw.limoneno, 5) + ', ' + n(E0.xw.linalol, 5) + ' y ' + n(E0.xw.citral, 5) + '. El calderín está a ' + n(M.pCalderin(N6), 3) + ' kPa y ' + n(E0.T, 2) + ' °C. La columna tiene ' + N6 + ' etapas con el calderín y $R_D = ' + R2 + '$; se destilan ' + KG + ' kg y quedan ' + n(M.M_RESIDUO, 0) + ' kg. A la izquierda, la composición del calderín; a la derecha, el linalol del destilado.',
    'El primer instante: con la columna de ' + N6 + ' etapas, el método corto da $N_{\\text{mín}}$ = ' + n(E0.ins.Nmin, 3) + ' y $R_{D,\\text{mín}}$ = ' + n(E0.ins.Rmin, 4) + ', y el destilado sale con ' + n(E0.xd.linalol * 1e5, 1) + ' × 10⁻⁵ de linalol en fracción molar. Con $R_D = ' + R2 + '$ la columna trabaja muy por encima del mínimo.',
    'A la mitad del lote, con ' + n(E1.kg, 0) + ' kg destilados, el calderín tiene ' + n(E1.xw.limoneno, 3) + ' de limoneno y el destilado lleva ' + n(E1.xd.linalol * 1e5, 1) + ' × 10⁻⁵ de linalol. Es el doble que al comienzo, y sigue siendo muy poco.',
    'Cerca del final, con ' + n(E2.kg, 1) + ' kg destilados, el calderín tiene ' + n(E2.xw.limoneno, 3) + ' de limoneno, ' + n(E2.xw.linalol, 3) + ' de linalol y ' + n(E2.xw.citral, 3) + ' de citral, y el linalol del destilado sube a ' + n(E2.xd.linalol * 1e4, 1) + ' × 10⁻⁴. El linalol empieza a salir cuando el limoneno del calderín se acaba.',
    'El corte, a los ' + KG + ' kg destilados: quedan ' + n(LOTE.m_res_kg, 1) + ' kg de residuo con ' + n(100 * LOTE.w_residuo.limoneno, 1) + ' % de limoneno, ' + n(100 * LOTE.w_residuo.linalol, 1) + ' % de linalol y ' + n(100 * LOTE.w_residuo.citral, 1) + ' % de citral en masa, que hierve a ' + n(LOTE.T_residuo, 1) + ' °C en el calderín, lejos de los 90 °C.',
    'El balance: del linalol de la carga, ' + n(0.04 * M.M_CARGA, 1) + ' kg, se perdieron ' + n(LINK, 3) + ' kg en el destilado, el ' + n(PLB, 2) + ' %, y el destilado tiene ' + n(100 * LOTE.pureza_limoneno, 3) + ' % de limoneno en masa. Con 225 kg/h de vapor, que es lo que la columna maneja, el lote dura $(R_D + 1) \\times ' + KG + '/225$ = ' + n((R2 + 1) * KG / 225, 1) + ' h; con ' + n(TE.V_kgh, 2) + ' kg/h, ' + n(TE.horas, 0) + ' h.'
  ];
  var MST = [0, 0, E1.kg, E2.kg, KG, KG];
  ZB.animacion('lote', {
    vista: [0, 0, 700, 345],
    alt: 'Dos gráficas contra el destilado acumulado, de 0 a 450 kilogramos. A la izquierda, la fracción molar de limoneno, linalol y citral en el calderín: el limoneno baja de 0,95 a 0,40 y el linalol y el citral suben. A la derecha, la fracción molar de linalol en el destilado, en escala logarítmica, de 10 a la menos 5 a 10 a la menos 2: sube de 3 por 10 a la menos 5 a más de 10 a la menos 3 en el último tramo. Una línea vertical marca el destilado acumulado de cada paso.',
    montar: function (svg) {
      var S = {};
      var e = S.e = D.ejes(svg, { x: 60, y: 36, w: 270, h: 250, xmin: 0, xmax: KG, ymin: 0, ymax: 1, xt: [0, 150, 300, 450], yt: [0, 0.25, 0.5, 0.75, 1], dx: 0, dy: 2, xr: 'destilado, kg', yr: 'x en el calderín' });
      var LY = function (v) { return 36 + 250 - (Math.log10(Math.max(v, 1e-6)) + 5) / 3 * 250; };
      var X2 = function (kg) { return 400 + kg / KG * 270; };
      // ejes de la derecha, en escala logarítmica
      [-5, -4, -3, -2].forEach(function (p) { linea(svg, 400, LY(Math.pow(10, p)), 670, LY(Math.pow(10, p)), { color: K.rejilla, ancho: 1 }); txt(svg, 394, LY(Math.pow(10, p)) + 4, '10^{' + p + '}', { tam: 12, ancla: 'end' }); });
      [0, 150, 300, 450].forEach(function (v) { linea(svg, X2(v), 36, X2(v), 286, { color: K.rejilla, ancho: 1 }); txt(svg, X2(v), 302, n(v, 0), { tam: 12, ancla: 'middle' }); });
      s('path', { d: 'M400 36V286H670', fill: 'none', stroke: K.tinta2, 'stroke-width': 1.2 }, svg);
      txt(svg, 670, 320, 'destilado, kg', { tam: 13, peso: 600, ancla: 'end', color: K.tinta }); txt(svg, 398, 26, 'x del linalol en el destilado', { tam: 13, peso: 600, ancla: 'start', color: K.tinta });
      var c1 = clip(svg, 'lo-c1', 60, 36, 270, 250), c2 = clip(svg, 'lo-c2', 400, 36, 270, 250);
      S.c1 = c1; S.c2 = c2;
      var g1 = s('g', { 'clip-path': 'url(#lo-c1)' }, svg), g2 = s('g', { 'clip-path': 'url(#lo-c2)' }, svg);
      CQ.forEach(function (c) { s('path', { d: dTrazo(TRZ.map(function (q) { return [e.X(q.m_dest), e.Y(q.xW[c])]; })), fill: 'none', stroke: COLQ[c], 'stroke-width': 2.8, 'stroke-linejoin': 'round' }, g1); });
      s('path', { d: dTrazo(TRZ.map(function (q) { return [X2(q.m_dest), LY(q.xD.linalol)]; })), fill: 'none', stroke: NA, 'stroke-width': 2.8, 'stroke-linejoin': 'round' }, g2);
      CQ.forEach(function (c, i) {
        s('rect', { x: e.X(18), y: e.Y(0.76) + i * 22 - 11, width: 14, height: 4, fill: COLQ[c] }, svg);
        txt(svg, e.X(18) + 22, e.Y(0.76) + i * 22 - 5, c, { tam: 13, color: K.tinta, peso: 600 });
      });
      S.cur = grupo(svg, 1);
      S.l1 = linea(S.cur, 60, 36, 60, 286, { color: K.tinta, ancho: 1.4, guion: '4 4' });
      S.l2 = linea(S.cur, 400, 36, 400, 286, { color: K.tinta, ancho: 1.4, guion: '4 4' });
      S.pts = CQ.map(function (c) { return D.punto(S.cur, 60, e.Y(0), { r: 5.2, color: COLQ[c] }); });
      S.pd = D.punto(S.cur, 400, LY(1e-5), { r: 5.5 });
      S.fn = function (kg) {
        // el estado en un destilado dado, interpolando la traza
        var i = 0; while (i < TRZ.length - 2 && TRZ[i + 1].m_dest <= kg) i++;
        var a = TRZ[i], b = TRZ[i + 1], u = (kg - a.m_dest) / (b.m_dest - a.m_dest);
        var o = { xW: {}, ld: Math.exp(L(Math.log(a.xD.linalol), Math.log(b.xD.linalol), u)) };
        CQ.forEach(function (c) { o.xW[c] = L(a.xW[c], b.xW[c], u); });
        return o;
      };
      S.e1 = e; S.X2 = X2; S.LY = LY;
      return S;
    },
    pasos: TX_LOTE.map(function (tx, k) {
      return {
        texto: tx, dur: k === 0 || k === 1 ? 1.2 : 2.2,
        ir: function (S, t) {
          var kg = k === 0 || k === 1 ? 0 : L(MST[k - 1], MST[k], t), st = S.fn(Math.min(kg, KG - 0.001));
          if (kg >= KG - 0.001) { st = { xW: LOTE.x_residuo, ld: LOTE.w_destilado.linalol * 0 + TRZ[TRZ.length - 1].xD.linalol }; }
          S.c1.setAttribute('width', (kg / KG * 270).toFixed(1)); S.c2.setAttribute('width', (kg / KG * 270).toFixed(1));
          var x1 = S.e1.X(kg), x2 = S.X2(kg);
          [S.l1].forEach(function (l) { l.setAttribute('x1', x1); l.setAttribute('x2', x1); }); S.l2.setAttribute('x1', x2); S.l2.setAttribute('x2', x2);
          S.pts.forEach(function (p, i) { p.setAttribute('cx', x1.toFixed(1)); p.setAttribute('cy', S.e1.Y(st.xW[CQ[i]]).toFixed(1)); });
          S.pd.setAttribute('cx', x2.toFixed(1)); S.pd.setAttribute('cy', S.LY(st.ld).toFixed(1));
        }
      };
    })
  });

  /* ═══════════ Animación: dos columnas a dos presiones y su reciclo ═══════════ */
  var Z1 = 0.19, Z2 = 0.33, Z3 = 0.25, ZF = 0.50, BF = 50;      // fracciones de agua de los dos azeótropos y de la alimentación, y THF que se entrega, kmol/h
  var RA = M.reciclo(Z1, Z2, BF), RB = M.reciclo(Z1, Z3, BF);
  function flu(q) { return n(q, 1) + ' kmol/h'; }
  var TX_OSC = [
    'La recta es la fracción molar de agua, con THF puro a la izquierda y agua pura a la derecha. El azeótropo tiene ' + n(100 * Z1, 0) + ' % de agua a 1 bar y ' + n(100 * Z2, 0) + ' % a 10 bar. A una sola presión, una columna llega hasta el suyo y no lo pasa.',
    'La primera columna trabaja a 1 bar. Lo que recibe tiene más agua que su azeótropo, así que saca agua por el fondo y el azeótropo de ' + n(100 * Z1, 0) + ' % por la cima.',
    'Ese destilado pasa a la segunda columna, a 10 bar. Allá el azeótropo está en ' + n(100 * Z2, 0) + ' %, y el mismo líquido queda del otro lado: por el fondo sale THF y por la cima, el azeótropo de 10 bar.',
    'El destilado de la segunda todavía lleva THF y vuelve a la primera. Es el reciclo, y con él se cierra el recorrido.',
    'Con 100 kmol/h de mezcla equimolar salen ' + n(BF, 0) + ' de agua y ' + n(BF, 0) + ' de THF. El balance de la segunda columna pide un reciclo de ' + flu(RA.D2) + ', y ella recibe ' + n(RA.D1, 1) + '.',
    'Si el azeótropo de 10 bar tuviera ' + n(100 * Z3, 0) + ' % de agua, y no ' + n(100 * Z2, 0) + ', el reciclo subiría a ' + n(RB.D2, 1) + ' kmol/h y la segunda columna recibiría ' + n(RB.D1, 1) + '. Los productos serían los mismos. En la ecuación del reciclo se divide por la distancia entre los dos azeótropos, y aquí se acortó.'
  ];
  ZB.animacion('oscilacion', {
    vista: [0, 0, 680, 432],
    alt: 'Arriba, dos rectas horizontales con la fracción de agua, de THF puro a agua pura: una a 10 bar, con su azeótropo en 0,33, y otra a 1 bar, con el suyo en 0,19. La mezcla entra a la recta de 1 bar en 0,50 y la primera columna la reparte entre agua pura y el azeótropo de 0,19. Ese destilado sube a la recta de 10 bar, donde la segunda columna lo reparte entre THF puro y el azeótropo de 0,33, que baja otra vez a la primera. Abajo, tres barras con los flujos: 50 kilomoles por hora de THF, 67,9 de reciclo y 117,9 de alimentación de la segunda columna. Al final, el azeótropo de 10 bar se corre a 0,25 y las dos últimas barras crecen a 158,3 y 208,3.',
    montar: function (svg) {
      var S = {}, X = S.X = function (x) { return 120 + x * 520; }, Y2 = 92, Y1 = 216;
      [[Y2, '10 bar', 'segunda'], [Y1, '1 bar', 'primera']].forEach(function (r) {
        linea(svg, X(0), r[0], X(1), r[0], { color: REF, ancho: 2 });
        txt(svg, 14, r[0] - 2, r[1], { tam: 14, color: K.tinta, peso: 700 });
        txt(svg, 14, r[0] + 15, r[2], { tam: 13 });
      });
      txt(svg, X(0), 24, 'THF puro', { tam: 13, color: K.tinta, peso: 600 }); txt(svg, X(1), 24, 'agua pura', { tam: 13, color: K.tinta, peso: 600, ancla: 'end' });
      [0, 1].forEach(function (v) { linea(svg, X(v), 34, X(v), Y1 + 10, { color: K.rejilla, ancho: 1.2 }); });
      // la primera columna
      S.g1 = grupo(svg, 0);
      S.s1 = linea(S.g1, X(Z1), Y1, X(1), Y1, { color: AZ, ancho: 6 });
      S.b1 = grupo(svg, 0);
      D.punto(S.b1, X(1), Y1, { r: 7, color: AZ }); txt(S.b1, X(1), Y1 - 16, 'fondo: agua', { tam: 13, color: K.tinta, peso: 600, ancla: 'end' });
      txt(S.b1, X(Z1) - 12, Y1 + 28, 'destilado', { tam: 13, color: K.tinta, peso: 600, ancla: 'middle' });
      // la mezcla
      S.f = grupo(svg, 0);
      s('path', { d: 'M' + X(ZF) + ' ' + (Y1 + 40) + 'V' + (Y1 + 12), fill: 'none', stroke: K.tinta, 'stroke-width': 1.8 }, S.f);
      s('path', { d: 'M' + (X(ZF) - 5) + ' ' + (Y1 + 17) + 'L' + X(ZF) + ' ' + (Y1 + 6) + 'L' + (X(ZF) + 5) + ' ' + (Y1 + 17) + 'Z', fill: K.tinta }, S.f);
      txt(S.f, X(ZF) + 12, Y1 + 38, 'mezcla, ' + n(ZF, 2), { tam: 13, color: K.tinta, peso: 600 });
      // el destilado sube y la segunda columna lo reparte
      S.up = D.trazo(svg, 'M' + X(Z1) + ' ' + (Y1 - 9) + 'V' + (Y2 + 13), { color: AZ, ancho: 2.6 });
      S.upf = s('path', { d: 'M' + (X(Z1) - 6) + ' ' + (Y2 + 19) + 'L' + X(Z1) + ' ' + (Y2 + 7) + 'L' + (X(Z1) + 6) + ' ' + (Y2 + 19) + 'Z', fill: AZ, opacity: 0 }, svg);
      S.g2 = grupo(svg, 0);
      S.s2 = linea(S.g2, X(0), Y2, X(Z2), Y2, { color: NA, ancho: 6 });
      S.b2 = grupo(svg, 0);
      D.punto(S.b2, X(0), Y2, { r: 7, color: NA }); txt(S.b2, X(0) + 10, Y2 - 16, 'fondo: THF', { tam: 13, color: K.tinta, peso: 600 });
      // el reciclo baja
      S.dn = grupo(svg, 0);
      S.dl = s('path', { fill: 'none', stroke: OL, 'stroke-width': 2.6 }, S.dn); S.df = s('path', { fill: OL }, S.dn);
      S.dt = txt(S.dn, X(Z2) + 10, (Y1 + Y2) / 2 + 5, 'reciclo', { tam: 13, color: OL, peso: 700 });
      // los azeótropos, encima
      S.a1 = D.punto(svg, X(Z1), Y1, { r: 6.5 }); S.t1 = txt(svg, X(Z1) - 12, Y1 - 12, n(Z1, 2), { tam: 14, color: K.tinta, peso: 700, ancla: 'end' });
      S.a2 = D.punto(svg, X(Z2), Y2, { r: 6.5 }); S.t2 = txt(svg, X(Z2) + 10, Y2 - 12, n(Z2, 2), { tam: 14, color: K.tinta, peso: 700 });
      S.az = [txt(svg, X(Z2) + 52, Y2 - 12, 'azeótropo de 10 bar', { tam: 13 }), txt(svg, X(Z1) + 14, Y1 + 24, 'azeótropo de 1 bar', { tam: 13 })];
      // los flujos
      var BX = 236, W = 330; S.bar = function (q) { return q / 220 * W; };
      S.gb = grupo(svg, 0);
      txt(S.gb, 14, 290, 'Flujos, kmol/h', { tam: 13, color: K.tinta, peso: 700 });
      S.b = [['THF que se entrega', NA, 'B'], ['Reciclo a la primera', OL, 'D2'], ['Entra a la segunda', AZ, 'D1']].map(function (d, i) {
        var y = 304 + i * 40; txt(S.gb, BX - 12, y + 19, d[0], { tam: 13, color: K.tinta, ancla: 'end' });
        return { r: rect(S.gb, BX, y, 0.01, 27, d[1]), t: txt(S.gb, BX, y + 19, '', { tam: 14, color: K.tinta, peso: 700 }), q: d[2] };
      });
      S.BX = BX; S.Y1 = Y1; S.Y2 = Y2;
      S.pon = function (z, u) {      // el azeótropo de 10 bar en z, y las barras crecidas hasta u
        var x = X(z), q = M.reciclo(Z1, z, BF), v = { B: BF, D2: q.D2, D1: q.D1 };
        S.s2.setAttribute('x2', x.toFixed(1)); S.a2.setAttribute('cx', x.toFixed(1)); S.t2.setAttribute('x', (x + 10).toFixed(1)); S.t2.textContent = n(z, 2); S.dt.setAttribute('x', (x + 10).toFixed(1));
        S.dl.setAttribute('d', 'M' + x.toFixed(1) + ' ' + (Y2 + 9) + 'V' + (Y1 - 14)); S.df.setAttribute('d', 'M' + (x - 6).toFixed(1) + ' ' + (Y1 - 20) + 'L' + x.toFixed(1) + ' ' + (Y1 - 7) + 'L' + (x + 6).toFixed(1) + ' ' + (Y1 - 20) + 'Z');
        S.b.forEach(function (b) { var w = S.bar(v[b.q]) * u; ancho(b.r, w); b.t.setAttribute('x', (BX + w + 9).toFixed(1)); b.t.textContent = b.q === 'B' ? n(v.B, 0) : n(v[b.q], 1); });
      };
      return S;
    },
    pasos: TX_OSC.map(function (tx, k) {
      return {
        texto: tx, dur: k === 0 ? 0.6 : k === 5 ? 2.6 : 1.8,
        ir: function (S, t) {
          var en = function (p, a, b) { return k < p ? 0 : k === p ? TR(t, a, b) : 1; };
          ver(S.f, en(1, 0, 0.25)); ver(S.g1, k < 1 ? 0 : 1); ver(S.b1, en(1, 0.75, 1));
          var u1 = en(1, 0.2, 0.75); S.s1.setAttribute('x1', L(S.X(ZF), S.X(Z1), u1).toFixed(1)); S.s1.setAttribute('x2', L(S.X(ZF), S.X(1), u1).toFixed(1)); if (u1 === 0) ver(S.g1, 0);
          S.up.dibujar(en(2, 0, 0.35)); ver(S.upf, en(2, 0.33, 0.4));
          var u2 = en(2, 0.4, 0.8); ver(S.g2, u2 > 0 ? 1 : 0); ver(S.b2, en(2, 0.8, 1));
          ver(S.dn, en(3, 0, 0.8)); ver(S.gb, en(4, 0, 0.3));
          S.az.forEach(function (o) { ver(o, k === 0 ? 1 : k === 1 ? 1 - TR(t, 0, 0.2) : 0); });
          S.pon(k < 5 ? Z2 : 1 / L(1 / (Z2 - Z1), 1 / (Z3 - Z1), TR(t, 0, 0.9)) + Z1, en(4, 0.2, 0.9));
          S.s2.setAttribute('x1', L(S.X(Z1), S.X(0), u2).toFixed(1)); if (u2 < 1) S.s2.setAttribute('x2', L(S.X(Z1), S.X(Z2), u2).toFixed(1));
        }
      };
    })
  });
}());
