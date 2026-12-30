/* Las animaciones por pasos de la presentación «Platos y empaques» de 2027-10: el plato en operación, las cinco salidas de su
   ventana, las alturas de su caída de presión, los regímenes de un lecho empacado y el diámetro en la carta generalizada. Son
   copia de libro/figuras/columnas-de-platos/actividades.js y de libro/figuras/columnas-empacadas/actividades.js, de los capítulos
   36 y 37 del libro, con lo que usan de sus modelos y sus datos, sin los retos. No se editan aquí; cuando cambian en el libro se
   vuelven a copiar, con dos cambios: la columna se llama «de etanol» y las flechas del vapor van en naranja, como en las demás
   figuras de la presentación. Corren con el motor de /classroom/estilo-libro/actividades/. */
/* Capítulo 36: los datos de la cima de la columna de etanol y el modelo (copia recortada de libro/figuras/columnas-de-platos/modelo.js). */
window.DATOS_PL = {"caso":{"F":100,"z":0.2,"x_D":0.8,"x_B":0.02,"D":23.07692308,"B":76.92307692,"R":1.12457742,"R_min":0.86505955,"L":25.95178655,"V":49.02870962,"Lp":125.95178655,"Vp":49.02870962,"N_etapas":17.89313107,"platos":43,"plato_alim":40,"TS_mm":609.6,"p_cima":73.7,"D_columna":0.8,"bajante_pct":12,"d_h":5,"t_lamina":3,"h_w":50,"h_ap":40,"A_h_Aa":{"rectificacion":0.08,"agotamiento":0.06},"E_diseno":0.7,"E_o_oconnell":40.1668003,"alfa_Tm":7.16698498,"mu_molar":0.37754411,"T_cima":70.25453917,"T_fondo_sin_caida":86.35333788},"plato":{"rectificacion":{"ZL":0.51593937,"n_orificios":1556.48,"dh":5},"K2":{"A":34.00334,"B":19.14372,"C":0.4031},"C0":{"a":0.85032,"b":-0.04231,"c":0.0017954},"fair":{"a":0.0105,"b":0.0008127,"c":0.755,"d":-1.463,"e":0.842},"psi":{"F_LV":[0.0191,0.0291,0.067,0.14,0.22],"pct":[30,35,40,45,50,60,70,80,90],"tabla":[[0.0032,0.0063,0.0108,0.0181,0.0279,0.0472,0.0792,0.1334,0.2082],[0.0029,0.0053,0.0085,0.0135,0.02,0.0337,0.054,0.0924,0.1492],[0.0022,0.0036,0.0052,0.0072,0.0101,0.0162,0.0256,0.0401,0.0626],[0.0016,0.0023,0.0032,0.004,0.0052,0.0078,0.0122,0.0182,0.0269],[0.0013,0.0018,0.0023,0.0027,0.0034,0.0047,0.007,0.01,0.0142]]}},"hidraulica":{"cima":{"how":5.36154226,"hb":160.2226215,"uh":17.26759591,"tr":26.15223247,"hd":33.31018586,"hr":16.15144813,"ht":104.82317625,"dP_Pa":795.83835961,"C0":0.78479056,"inund_fair":0.45454822},"fondo":{}},"perfil":{"platos":[{"V_kgs":0.55100371,"L_kgs":0.28599913,"rG":1.0441171,"rL":773.92441204,"sigma":19.06300141,"FLV":0.01906494,"C_fair":0.09740002,"uf_fair":2.62465861,"C_kh":0.11089712,"uf_kh":3.01718385,"hct":8.98529403,"QL_m3hm":2.17593143,"QV":0.52772214,"un":1.1930339,"ua":1.38140767,"uh":17.26759591,"inund_fair":0.45454822,"inund_kh":0.39541306,"how":5.36154226,"K2":30.20722714,"uhmin":11.59423532,"uh_uhmin":1.48932598,"C0":0.78479056,"hd":33.31018586,"hr":16.15144813,"ht":104.82317625,"dP_Pa":795.83835961,"Aap":0.02445589,"Am":0.02445589,"hdc":0.03790299,"hb":160.2226215,"hb_lim":329.8,"hb_frac":0.48581753,"tr":26.15223247,"Fv":1.41155065,"vdc":0.00612654,"carga_vertedero":2.17593143,"j":1,"x":0.77202711,"y":0.8,"T":70.32145649,"p":73.7,"seccion":"rectificación","MV":40.4582,"ML":39.67344858,"nombre":"cima"}]}};
(function () {
  'use strict';
  var F = window.DATOS_PL;
  if (!F) return;
  var M = window.PLATOS_M = {};
  var CASO = F.caso, PL = F.plato, PERF = F.perfil.platos;
  var N_PLATOS = CASO.platos, N_ALIM = CASO.plato_alim, TS0 = CASO.TS_mm, Z0 = CASO.z, XB0 = CASO.x_B, XD0 = CASO.x_D, F0 = CASO.F;
  M.N_PLATOS = N_PLATOS; M.N_ALIM = N_ALIM; M.TS0 = TS0; M.Z0 = Z0; M.XD0 = XD0; M.XB0 = XB0;
  M.AH_R = CASO.A_h_Aa.rectificacion; M.AH_S = CASO.A_h_Aa.agotamiento;

  function biseccion(f, a, b, n) {
    var fa = f(a), fb = f(b);
    if (!(fa * fb <= 0)) return NaN;
    for (var i = 0; i < (n || 80); i++) { var c = 0.5 * (a + b), fc = f(c); if ((fc < 0) === (fa < 0)) { a = c; fa = fc; } else { b = c; fb = fc; } }
    return 0.5 * (a + b);
  }
  M.biseccion = biseccion;

  /* ── La geometría del plato ── */
  M.segmento = function (D, frac) {
    var R = D / 2, Ac = Math.PI * R * R;
    var th = biseccion(function (a) { return R * R / 2 * (a - Math.sin(a)) - frac * Ac; }, 1e-6, Math.PI, 100);
    return { lw: 2 * R * Math.sin(th / 2), th: th, dist: R * Math.cos(th / 2) };
  };
  M.geometria = function (o) {
    o = o || {};
    var D = o.D == null ? CASO.D_columna : o.D, Ad_frac = o.Ad_frac == null ? 0.12 : o.Ad_frac, Ah_Aa = o.Ah_Aa == null ? M.AH_R : o.Ah_Aa;
    var dh = o.dh == null ? CASO.d_h : o.dh, t = o.t == null ? CASO.t_lamina : o.t, hw = o.hw == null ? CASO.h_w : o.hw, TS = o.TS == null ? TS0 : o.TS;
    var borde = 0.05, calma = 0.05;
    var Ac = Math.PI * D * D / 4, Ad = Ad_frac * Ac, sg = M.segmento(D, Ad_frac), Aa = Ac - 2 * Ad, Ah = Ah_Aa * Aa;
    var Ab = borde * (D - borde) * Math.PI * (Math.PI - sg.th) / Math.PI, Acal = 2 * calma * (sg.lw + calma), Ap = Aa - Ab - Acal;
    var nh = Ah / (Math.PI * Math.pow(dh / 1000, 2) / 4), lp = dh * Math.sqrt(0.9069 / (Ah / Ap));
    return { D: D, Ac: Ac, Ad: Ad, An: Ac - Ad, Aa: Aa, Ah: Ah, lw: sg.lw, lw_D: sg.lw / D, theta: sg.th * 180 / Math.PI, ZL: 2 * sg.dist, dh: dh, t: t, hw: hw,
      hap: hw - (o.hap_menos == null ? 10 : o.hap_menos), TS: TS, Ah_Aa: Ah_Aa, A_borde: Ab, A_calma: Acal, Ap: Ap, Ah_Ap: Ah / Ap, n_orificios: nh, paso: lp, paso_dh: lp / dh, Ad_frac: Ad_frac };
  };

  /* ── Inundación, goteo, caída ── */
  var FA = M.F_A = function (a) { return Math.min(1, Math.max(0.8, 5 * a + 0.5)); };
  var FR = F.plato.fair, K2P = F.plato.K2, C0P = F.plato.C0;
  M.fair = function (FLV, TS, sigma, rL, rG, Ah_Aa) {
    var C = FR.a + FR.b * Math.pow(TS, FR.c) * Math.exp(FR.d * Math.pow(FLV, FR.e)); C *= FA(Ah_Aa);
    return [C, C * Math.pow(sigma / 20, 0.2) * Math.sqrt((rL - rG) / rG)];
  };
  M.kisterHaas = function (dh, sigma, rL, rG, TS, QL, Af) {
    var hw_ = 0.497 * Math.pow(Af, -0.791) * Math.pow(dh, 0.833) / (1 + 0.013 * Math.pow(QL, -0.59) * Math.pow(Af, -1.79));
    var nn = 0.00091 * dh / Af, hct = hw_ * Math.pow(996 / rL, 0.5 * (1 - nn));
    var C = 0.0277 * Math.pow(dh * dh * sigma / rL, 0.125) * Math.pow(rG / rL, 0.1) * Math.pow(TS / hct, 0.5);
    return [C, C * Math.sqrt((rL - rG) / rG), hct];
  };
  M.K2 = function (h) { return K2P.A - K2P.B * Math.pow(h, -K2P.C); };
  M.eduljee = function (k2, dh, rG) { return (k2 - 0.90 * (25.4 - dh)) / Math.sqrt(rG); };
  M.C0 = function (dh, t) { var r = dh / t; return C0P.a + C0P.b * r + C0P.c * r * r; };
  M.francis = function (L, rL, lw) { return 750 * Math.pow(L / (rL * lw), 2 / 3); };
  M.hidraulica = function (V, L, rG, rL, sigma, g, f, residual) {
    f = f == null ? 1 : f; V *= f; L *= f;
    var FLV = (L / V) * Math.sqrt(rG / rL), fa = M.fair(FLV, g.TS, sigma, rL, rG, g.Ah_Aa), QL = L / rL * 3600 / g.lw;
    var kh = M.kisterHaas(g.dh, sigma, rL, rG, g.TS, QL, g.Ah_Aa), QV = V / rG, un = QV / g.An, ua = QV / g.Aa, uh = QV / g.Ah;
    var how = M.francis(L, rL, g.lw), k2 = M.K2(g.hw + how), uhmin = M.eduljee(k2, g.dh, rG), co = M.C0(g.dh, g.t);
    var hd = 51 * Math.pow(uh / co, 2) * rG / rL, hr = residual === false ? 0 : 12.5e3 / rL, ht = hd + g.hw + how + hr, dP = 9.81e-3 * ht * rL;
    var Aap = g.hap / 1000 * g.lw, Am = Math.min(g.Ad, Aap), hdc = 166 * Math.pow(L / (rL * Am), 2);
    var hb = (g.hw + how) + ht + hdc, lim = 0.5 * (g.TS + g.hw), tr = g.Ad * (hb / 1000) * rL / L;
    return { V_kgs: V, L_kgs: L, rG: rG, rL: rL, sigma: sigma, FLV: FLV, C_fair: fa[0], uf_fair: fa[1], C_kh: kh[0], uf_kh: kh[1], hct: kh[2], QL_m3hm: QL, QV: QV, un: un, ua: ua, uh: uh,
      inund_fair: un / fa[1], inund_kh: un / kh[1], how: how, K2: k2, uhmin: uhmin, uh_uhmin: uh / uhmin, C0: co, hd: hd, hr: hr, ht: ht, dP_Pa: dP, Aap: Aap, Am: Am, hdc: hdc, hb: hb,
      hb_lim: lim, hb_frac: hb / lim, tr: tr, Fv: ua * Math.sqrt(rG), vdc: L / rL / g.Ad, carga_vertedero: QL };
  };
  // El plato j (1 a 43) del perfil, con la geometría g (la del caso si no se da) y la fracción f del caudal de diseño
  M.geoCaso = function (j) { return M.geometria({ Ah_Aa: j < N_ALIM ? M.AH_R : M.AH_S }); };
  M.plato = function (j, g, f, residual) {
    var d = PERF[j - 1];
    return M.hidraulica(d.V_kgs, d.L_kgs, d.rG, d.rL, d.sigma, g || M.geoCaso(j), f, residual);
  };
  M.base = function (j) { return PERF[j - 1]; };
  // La fracción del caudal a la que v_h = v_h,mín en el plato j (V y L a la vez)
  M.rango = function (j, g) {
    var d = PERF[j - 1];
    return biseccion(function (u) { var r = M.hidraulica(d.V_kgs, d.L_kgs, d.rG, d.rL, d.sigma, g, u); return r.uh - r.uhmin; }, 0.15, 1.5, 60);
  };
  // El diámetro (m) que deja el plato j al 80 % de la inundación de Fair, con An = 0,88 A_c
  M.D80 = function (j, g, f) {
    var r = M.plato(j, g, f);
    return Math.sqrt(4 * r.QV / (0.80 * r.uf_fair * (1 - g.Ad_frac)) / Math.PI);
  };

  /* ── El arrastre ψ de la carta 11.29 (log ψ contra el porcentaje y log-log contra F_LV) ── */
  var PS = F.plato.psi;
  function interpLin(x, xs, ys) {
    if (x <= xs[0]) return ys[0]; if (x >= xs[xs.length - 1]) return ys[ys.length - 1];
    var i = 0; while (xs[i + 1] < x) i++;
    return ys[i] + (ys[i + 1] - ys[i]) * (x - xs[i]) / (xs[i + 1] - xs[i]);
  }
  M.psi = function (FLV, frac) {
    var pct = Math.min(Math.max(frac * 100, 30), 90);
    var ys = PS.tabla.map(function (fila) { return Math.log(Math.exp(interpLin(pct, PS.pct, fila.map(Math.log)))); });
    var xs = PS.F_LV.map(Math.log), lf = Math.log(FLV), n = xs.length, s;
    if (lf <= xs[0]) { s = (ys[1] - ys[0]) / (xs[1] - xs[0]); return Math.exp(ys[0] + s * (lf - xs[0])); }
    if (lf >= xs[n - 1]) { s = (ys[n - 1] - ys[n - 2]) / (xs[n - 1] - xs[n - 2]); return Math.exp(ys[n - 1] + s * (lf - xs[n - 1])); }
    return Math.exp(interpLin(lf, xs, ys));
  };

  /* ── La ventana de operación en el plano (L, V) ── */
  // V (kg/s) que da la condición g(V, L) = 0 con L dado, por bisección en [0,005; 12]; NaN si no hay raíz
  M.ventanaV = function (j, g, L, cond) {
    var d = PERF[j - 1];
    return biseccion(function (V) { return cond(M.hidraulica(V, L, d.rG, d.rL, d.sigma, g, 1)); }, 0.005, 12, 60);
  };
  M.condiciones = {
    fair: function (frac) { return function (r) { return r.inund_fair - frac; }; },
    psi: function (v) { return function (r) { return M.psi(r.FLV, r.inund_fair) - v; }; },
    lloriqueo: function (r) { return r.uh - r.uhmin; },
    bajante: function (r) { return r.hb_frac - 1; }
  };
})();

(function () {
  'use strict';
  var s = ZB.s, D = ZB.dib, K = D.col, n = ZB.num, TR = ZB.tramo, L = ZB.lerp;
  var F = window.DATOS_PL, M = window.PLATOS_M;
  if (!F || !M) return;
  var AZ = K.serie[0], OL = K.serie[1], NA = K.serie[2], REF = K.ref, AMA = K.amarillo;

  /* === utilidades === */
  function m(x, d) { return n(x, d).replace(',', '{,}').replace(/[ \u202f]/g, '\\,'); }   // un número dentro de $…$
  function grupo(padre, op) { return s('g', { opacity: op == null ? 0 : op }, padre); }
  function ver(el, t) { D.ver(el, t); }
  function txt(padre, x, y, str, o) { o = o || {}; return D.t(padre, x, y, str, { tam: o.tam || 13, peso: o.peso, ancla: o.ancla, color: o.color || K.tinta2, halo: o.halo }); }
  function linea(padre, x1, y1, x2, y2, o) {
    o = o || {};
    return s('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: o.color || K.tinta, 'stroke-width': o.ancho || 1.6, 'stroke-dasharray': o.guion || 'none', 'stroke-linecap': 'round' }, padre);
  }
  function rect(padre, x, y, w, h, fill, borde) { return s('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), fill: fill, stroke: borde || 'none', 'stroke-width': borde ? 1.4 : 0 }, padre); }
  function pct(x, d) { return n(100 * x, d) + ' %'; }
  function dTrazo(pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(''); }
  function clip(svg, id, x, y, w, h) { var d = s('defs', {}, svg), c = s('clipPath', { id: id }, d); return s('rect', { x: x, y: y, width: w, height: h }, c); }
  // una dimensión: línea con topes y un rótulo
  function cota(padre, x1, y1, x2, y2, rot, o) {
    o = o || {};
    var g = s('g', {}, padre), vert = Math.abs(x1 - x2) < Math.abs(y1 - y2);
    linea(g, x1, y1, x2, y2, { color: o.color || K.tinta2, ancho: 1.4 });
    if (vert) { linea(g, x1 - 4, y1, x1 + 4, y1, { color: o.color || K.tinta2, ancho: 1.4 }); linea(g, x2 - 4, y2, x2 + 4, y2, { color: o.color || K.tinta2, ancho: 1.4 }); }
    else { linea(g, x1, y1 - 4, x1, y1 + 4, { color: o.color || K.tinta2, ancho: 1.4 }); linea(g, x2, y2 - 4, x2, y2 + 4, { color: o.color || K.tinta2, ancho: 1.4 }); }
    if (rot) txt(g, o.rx != null ? o.rx : (x1 + x2) / 2, o.ry != null ? o.ry : (y1 + y2) / 2 + 4, rot, { tam: 12, ancla: o.ancla || 'middle', color: o.colorTxt || K.tinta, peso: 600, halo: K.papel });
    return g;
  }
  function pseudoAleatorio(i) { var v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }

  var HC = F.hidraulica.cima, GR = F.plato.rectificacion, HF = F.hidraulica.fondo;

  /* ═══════════ Animación 1: el plato en operación ═══════════ */
  var Y1 = 50, Y2 = 250, Y3 = 450, KPX = 200 / F.caso.TS_mm;                  // px por mm en vertical: 200 px entre platos
  var XWL = 30, XWR = 690, XA = 150, XW = 570, XO0 = 190, XO1 = 530;
  var HW = F.caso.h_w * KPX, HAP = F.caso.h_ap * KPX, NIV = (F.caso.h_w + HC.how) * KPX, HB = HC.hb * KPX;
  var TX_PL = [
    'Un plato con los caudales de la cima de la columna de etanol. El líquido baja por el bajante y sale por la luz de ' + n(F.caso.h_ap, 0) + ' mm bajo el delantal; el líquido del plato tapa esa luz, y el vapor no sube por ahí.',
    'El líquido cruza el plato, ' + n(GR.ZL, 2) + ' m del bajante que llega al vertedero, sobre la zona de calma de entrada y el área perforada.',
    'El vapor sube por los ' + n(GR.n_orificios, 0) + ' orificios de ' + n(GR.dh, 0) + ' mm a ' + n(HC.uh, 1) + ' m/s y forma la espuma con el líquido.',
    'En la zona de calma de salida el vapor se separa, y el líquido pasa sobre el vertedero de ' + n(F.caso.h_w, 0) + ' mm con una cresta de ' + n(HC.how, 1) + ' mm.',
    'El líquido cae al bajante con espuma; en ' + n(HC.tr, 0) + ' s de residencia el vapor que trae se separa y sube, y el líquido claro baja al plato de abajo.'
  ];
  ZB.animacion('plato', {
    vista: [0, 0, 700, 490],
    alt: 'Corte de un plato perforado de un paso por el plano del líquido, con los caudales de la cima de la columna de etanol. A la izquierda, el bajante que llega del plato de arriba, con su delantal que deja una luz de 40 milímetros sobre el plato. En el centro, el plato con su zona de calma de entrada, el área perforada con orificios por los que sube el vapor y la zona de calma de salida. A la derecha, el vertedero de 50 milímetros y el bajante que lleva el líquido al plato de abajo. El líquido, con espuma sobre el plato, tapa la luz bajo el delantal.',
    montar: function (svg) {
      var S = {};
      function deck(x0, x1, y, holes) {
        rect(svg, x0, y, x1 - x0, 6, K.metalM, K.tinta);
        if (holes) for (var i = 0; i < 14; i++) rect(svg, XO0 + 5 + i * 25, y - 1, 6, 8, K.blanco);
      }
      // el líquido de los platos de contexto (arriba y abajo)
      rect(svg, XA, Y1 - NIV, XW + 120 - XA, NIV, K.aguaM).setAttribute('opacity', 0.5);
      rect(svg, XA, Y3 - NIV, XWR - XA, NIV, K.aguaM).setAttribute('opacity', 0.5);
      // paredes y platos
      linea(svg, XWL, 10, XWL, 480, { color: K.tinta, ancho: 3 }); linea(svg, XWR, 10, XWR, 480, { color: K.tinta, ancho: 3 });
      deck(XA, XWR, Y1, true); deck(XWL, XW, Y2, true); deck(XA, XWR, Y3, true);
      // el delantal del bajante que llega (cuelga del vertedero del plato de arriba) y el vertedero y el delantal que sigue
      rect(svg, XA - 3, Y1 - HW, 6, Y2 - HAP - (Y1 - HW), K.metalM, K.tinta);
      rect(svg, XW - 3, Y2 - HW, 6, Y3 - HAP - (Y2 - HW), K.metalM, K.tinta);
      // el líquido del plato, con su nivel
      S.liq = rect(svg, XA + 3, Y2 - NIV, XW - XA - 3, NIV, K.aguaM); S.liq.setAttribute('opacity', 0);
      S.liqSello = rect(svg, XWL + 2, Y2 - NIV, XA - XWL - 2, NIV, K.aguaM); S.liqSello.setAttribute('opacity', 0);
      // el bajante que llega, lleno hasta h_b
      S.dc1 = rect(svg, XWL + 2, Y2 - HB, XA - XWL - 5, HB, K.agua, K.aguaO); S.dc1.setAttribute('opacity', 0);
      // los rótulos fijos de las piezas
      txt(svg, XA - 6, Y1 - HW - 8, 'delantal del bajante', { tam: 12, ancla: 'end', color: K.tinta2 });
      txt(svg, XW + 8, Y2 - HW - 10, 'vertedero', { tam: 12, color: K.tinta2 });
      txt(svg, XWL + 8, Y2 + 24, 'área de sello', { tam: 12, color: K.tinta2 });
      // paso 1: el sello y el flujo por la luz
      S.p1 = grupo(svg, 0);
      cota(S.p1, XA + 14, Y2 - HAP, XA + 14, Y2, '', {});
      D.flecha(S.p1, XA - 40, Y1 + 80, XA - 40, Y2 - 70, { color: AZ, ancho: 2.4 });
      var pt = 'M' + (XA - 40) + ' ' + (Y2 - 56) + ' C ' + (XA - 40) + ' ' + (Y2 - 20) + ' ' + (XA - 10) + ' ' + (Y2 - 8) + ' ' + (XA + 50) + ' ' + (Y2 - 8);
      s('path', { d: pt, fill: 'none', stroke: AZ, 'stroke-width': 2.4, 'stroke-linecap': 'round' }, S.p1);
      D.flecha(S.p1, XA + 30, Y2 - 8, XA + 60, Y2 - 8, { color: AZ, ancho: 2.4 });
      txt(S.p1, XWL + 10, Y1 + 34, 'líquido en el', { tam: 12, color: K.tinta }); txt(S.p1, XWL + 10, Y1 + 50, 'bajante, h_b =', { tam: 12, color: K.tinta }); txt(S.p1, XWL + 10, Y1 + 66, n(HC.hb, 0) + ' mm', { tam: 12, color: K.tinta });
      txt(S.p1, XA + 10, Y2 + 44, 'la luz, de ' + n(F.caso.h_ap, 0) + ' mm, queda tapada por el líquido del plato: es el sello', { tam: 12, color: K.tinta });
      linea(S.p1, XA + 6, Y2 + 30, XA + 12, Y2 - 5, { color: REF, ancho: 1.2 });
      // paso 2: el recorrido
      S.p2 = grupo(svg, 0);
      D.flecha(S.p2, XA + 40, Y2 - NIV - 18, XW - 40, Y2 - NIV - 18, { color: AZ, ancho: 2.4 });
      cota(S.p2, XA, Y2 + 62, XW, Y2 + 62, 'Z_L = ' + n(GR.ZL, 2) + ' m, del bajante al vertedero', { ry: Y2 + 82 });
      [[XA, XO0, 'calma'], [XO0, XO1, 'área perforada'], [XO1, XW, 'calma']].forEach(function (a, i) {
        rect(S.p2, a[0] + 1, Y2 + 12, a[1] - a[0] - 2, 8, i === 1 ? AZ : K.rejilla).setAttribute('opacity', 0.9);
        txt(S.p2, (a[0] + a[1]) / 2, Y2 + 40, a[2], { tam: 12, ancla: 'middle', color: K.tinta2 });
      });
      // paso 3: el vapor y la espuma
      S.p3 = grupo(svg, 1);
      S.bub = [];
      for (var i = 0; i < 14; i++) for (var j = 0; j < 3; j++) {
        var c = s('circle', { cx: XO0 + 8 + i * 25 + (pseudoAleatorio(i * 3 + j) - 0.5) * 6, cy: Y2 + 40, r: 2.4 + pseudoAleatorio(i + j * 7) * 1.4, fill: K.blanco, stroke: AZ, 'stroke-width': 1.3, opacity: 0 }, S.p3);
        S.bub.push({ el: c, x: parseFloat(c.getAttribute('cx')), y1: Y2 - 4 - j * 9, y0: Y2 + 42 + j * 9, f: j });
      }
      S.foam = grupo(svg, 0);
      for (var q = 0; q < 90; q++) {
        var fx = XO0 + 4 + pseudoAleatorio(q) * (XO1 - XO0 - 8), fy = Y2 - NIV - pseudoAleatorio(q + 50) * 26 + 2;
        s('circle', { cx: fx.toFixed(1), cy: fy.toFixed(1), r: (2 + pseudoAleatorio(q + 9) * 3).toFixed(1), fill: K.blanco, stroke: K.aguaO, 'stroke-width': 1 }, S.foam);
      }
      S.t3 = grupo(svg, 0);
      D.flecha(S.t3, (XO0 + XO1) / 2, Y2 + 120, (XO0 + XO1) / 2, Y2 + 58, { color: NA, ancho: 2.4 });
      txt(S.t3, (XO0 + XO1) / 2 + 12, Y2 + 112, n(GR.n_orificios, 0) + ' orificios de ' + n(GR.dh, 0) + ' mm, ' + n(HC.uh, 1) + ' m/s', { tam: 12, color: K.tinta });
      // paso 4: la zona de calma de salida y la cresta
      S.p4 = grupo(svg, 0);
      cota(S.p4, XW + 14, Y2 - HW, XW + 14, Y2, 'h_w = ' + n(F.caso.h_w, 0) + ' mm', { rx: XW + 22, ry: Y2 - HW / 2 + 4, ancla: 'start' });
      var gcr = s('g', {}, S.p4);
      rect(gcr, XW - 40, Y2 - NIV - 4, 44, 4, K.agua, K.aguaO);
      cota(gcr, XW - 20, Y2 - HW, XW - 20, Y2 - NIV - 2, '', {});
      txt(gcr, XW - 18, Y2 - NIV - 22, 'cresta ' + n(HC.how, 1) + ' mm', { tam: 12, color: K.tinta, peso: 600, halo: K.papel });
      txt(S.p4, XO1 + 12, Y2 - NIV - 52, 'el vapor se separa', { tam: 12, ancla: 'end', color: K.tinta2 });
      D.flecha(S.p4, XO1 + 20, Y2 - NIV - 34, XO1 + 20, Y2 - NIV - 78, { color: NA, ancho: 2 });
      // paso 5: el bajante que sale
      S.dc2 = rect(svg, XW + 3, Y3 - HB * 1.25, XWR - XW - 5, HB * 1.25 - 0, K.agua, K.aguaO); S.dc2.setAttribute('opacity', 0);
      S.p5 = grupo(svg, 0);
      D.flecha(S.p5, XW + 30, Y2 - HW - 3, XW + 30, Y2 + 70, { color: AZ, ancho: 2.4 });
      D.flecha(S.p5, XW + 30, Y3 - 100, XW + 30, Y3 - 20, { color: AZ, ancho: 2.4 });
      S.esp = [];
      for (var r = 0; r < 26; r++) {
        var ex = XW + 12 + pseudoAleatorio(r + 3) * (XWR - XW - 24), ey = Y2 + 20 + pseudoAleatorio(r + 80) * 130;
        S.esp.push(s('circle', { cx: ex.toFixed(1), cy: ey.toFixed(1), r: (2 + pseudoAleatorio(r) * 2.4).toFixed(1), fill: K.blanco, stroke: AZ, 'stroke-width': 1.2, opacity: 0 }, S.p5));
      }
      txt(S.p5, XW - 14, Y2 + 96, 'espuma', { tam: 12, ancla: 'end', color: K.tinta2 });
      txt(S.p5, XW - 14, Y3 - 70, 'líquido claro', { tam: 12, ancla: 'end', color: K.tinta2 });
      txt(S.p5, XW - 14, Y2 + 56, 'residencia ' + n(HC.tr, 0) + ' s', { tam: 12, ancla: 'end', color: K.tinta, peso: 600, halo: K.papel });
      return S;
    },
    pasos: TX_PL.map(function (tx, k) {
      return {
        texto: tx, dur: 2.2,
        ir: function (S, t) {
          // el líquido del plato y el bajante que llega, desde el paso 1
          ver(S.liq, k === 0 ? TR(t, 0, 0.7) : 1); ver(S.liqSello, k === 0 ? TR(t, 0, 0.7) : 1); ver(S.dc1, k === 0 ? TR(t, 0, 0.7) : 1);
          ver(S.p1, k === 0 ? TR(t, 0.5, 1) : k === 1 ? 1 - TR(t, 0, 0.5) : 0);
          ver(S.p2, k === 1 ? TR(t, 0, 0.5) : k === 2 ? 1 - TR(t, 0, 0.5) : 0);
          ver(S.foam, k < 2 ? 0 : k === 2 ? TR(t, 0.4, 1) : 1);
          ver(S.t3, k === 2 ? TR(t, 0.6, 1) : k === 3 ? 1 - TR(t, 0, 0.5) : 0);
          S.bub.forEach(function (b) {
            var u = k < 2 ? 0 : k === 2 ? TR(t, 0.15 * b.f, 0.6 + 0.15 * b.f) : 1;
            b.el.setAttribute('cy', L(b.y0, b.y1, u).toFixed(1)); ver(b.el, k < 2 ? 0 : k === 2 ? (u > 0 && u < 1 ? 1 : u) : (k === 3 ? 0.9 : 0.5));
          });
          ver(S.p4, k === 3 ? TR(t, 0, 0.6) : k === 4 ? 1 - TR(t, 0, 0.4) : 0);
          ver(S.dc2, k < 4 ? 0 : TR(t, 0, 0.6)); ver(S.p5, k < 4 ? 0 : TR(t, 0.3, 1));
          S.esp.forEach(function (e, i) { var y0 = parseFloat(e.getAttribute('cy')); ver(e, k < 4 ? 0 : TR(t, 0.4, 1) * (y0 < Y3 - 150 ? 1 : 0.6)); });
        }
      };
    })
  });

  /* ═══════════ Animación 2: las cinco salidas de la ventana de operación ═══════════ */
  var DC = M.base(1), GC = M.geoCaso(1), CND = M.condiciones;
  var V0 = DC.V_kgs, L0 = DC.L_kgs;
  function curvaV(cond, Lmin, Lmax, N) {
    var pts = [], k, Lk, V;
    for (k = 0; k <= N; k++) {
      Lk = Lmin * Math.pow(Lmax / Lmin, k / N); V = M.ventanaV(1, GC, Lk, cond);
      if (isFinite(V)) pts.push([Lk, V]);
    }
    return pts;
  }
  var VP = M.ventanaV(1, GC, L0, CND.psi(0.1)), VF80 = M.ventanaV(1, GC, L0, CND.fair(0.8)), VF100 = M.ventanaV(1, GC, L0, CND.fair(1));
  var VLL = M.ventanaV(1, GC, L0, CND.lloriqueo);
  var LBAJ = M.biseccion(function (Lx) { return M.hidraulica(V0, Lx, DC.rG, DC.rL, DC.sigma, GC, 1).hb_frac - 1; }, 0.05, 40, 80);
  var LINU = M.biseccion(function (Lx) { return M.hidraulica(V0, Lx, DC.rG, DC.rL, DC.sigma, GC, 1).inund_fair - 1; }, 0.05, 40, 80);
  var INU_BAJ = M.hidraulica(V0, LBAJ, DC.rG, DC.rL, DC.sigma, GC, 1).inund_fair;
  var CRESTA = DC.rL * GC.lw * Math.pow(6 / 750, 1.5);
  var rPsi = M.hidraulica(VP, L0, DC.rG, DC.rL, DC.sigma, GC, 1), rLL = M.hidraulica(VLL, L0, DC.rG, DC.rL, DC.sigma, GC, 1);
  var TX_LIM = [
    'El punto de diseño: ' + n(L0, 3) + ' kg/s de líquido y ' + n(V0, 3) + ' kg/s de vapor, al ' + pct(HC.inund_fair, 0) + ' de la inundación.',
    'Más vapor con el mismo líquido: con ' + n(VP / V0, 2) + ' veces el vapor, ' + n(VP, 3) + ' kg/s, el arrastre llega a $\\psi$ = 0,1 y el plato está al ' + pct(rPsi.inund_fair, 0) + ' de la inundación.',
    'Más vapor todavía: con ' + n(VF80 / V0, 2) + ' veces, ' + n(VF80, 3) + ' kg/s, el plato llega al 80 % de la inundación, y con ' + n(VF100 / V0, 2) + ' veces, ' + n(VF100, 2) + ' kg/s, a la inundación.',
    'Más líquido con el vapor de diseño: el bajante solo se colma con ' + n(LBAJ / L0, 0) + ' veces el líquido, ' + n(LBAJ, 1) + ' kg/s, cuando el plato ya pasó la inundación por arrastre (' + pct(INU_BAJ, 0) + '). En la cima, el bajante no es el que limita.',
    'Menos vapor con el líquido de diseño: con ' + n(VLL / V0, 2) + ' veces el vapor, ' + n(VLL, 3) + ' kg/s, la velocidad en los orificios baja a ' + n(rLL.uh, 1) + ' m/s y el plato empieza a lloriquear.',
    'Menos vapor todavía: el líquido cae por todos los orificios y el plato se vacía; es la descarga. No hace falta calcularla, porque el diseño se queda por encima del lloriqueo.'
  ];
  var C_FAIR100 = curvaV(CND.fair(1), 0.05, 20, 60), C_FAIR80 = curvaV(CND.fair(0.8), 0.05, 20, 60), C_BAJ = curvaV(CND.bajante, 0.05, 20, 40), C_LLO = curvaV(CND.lloriqueo, 0.05, 20, 60);
  var C_PSI = curvaV(CND.psi(0.1), 0.05, 20, 60).filter(function (p) { return M.hidraulica(p[1], p[0], DC.rG, DC.rL, DC.sigma, GC, 1).inund_fair < 0.9; });
  ZB.animacion('limites', {
    vista: [0, 0, 700, 450],
    alt: 'Gráfica del caudal de vapor frente al de líquido, en kilogramos por segundo, con escala logarítmica en los dos ejes, para el plato de la cima. Cinco fronteras: la inundación de Fair al 100 y al 80 por ciento, arriba; el arrastre con psi igual a 0,1; el colmado del bajante, una línea casi vertical a la derecha, y el lloriqueo, casi horizontal, abajo. Una línea vertical marca la cresta mínima de 6 milímetros. El punto de diseño, 0,286 y 0,551, queda en medio de la ventana. Cada paso lo mueve en una dirección hasta la frontera que encuentra: vapor arriba, líquido a la derecha, vapor abajo.',
    montar: function (svg) {
      var S = {}, X0 = 76, Y0 = 26, W = 590, H = 330;
      var lx = Math.log10, gx = function (v) { return X0 + (lx(v) - lx(0.05)) / (lx(20) - lx(0.05)) * W; }, gy = function (v) { return Y0 + H - (lx(v) - lx(0.1)) / (lx(3) - lx(0.1)) * H; };
      S.gx = gx; S.gy = gy;
      [0.1, 1, 10].forEach(function (v) { linea(svg, gx(v), Y0, gx(v), Y0 + H, { color: K.rejilla, ancho: 1 }); txt(svg, gx(v), Y0 + H + 18, n(v, v < 1 ? 1 : 0), { tam: 12, ancla: 'middle' }); });
      [0.1, 0.3, 1, 3].forEach(function (v) { linea(svg, X0, gy(v), X0 + W, gy(v), { color: K.rejilla, ancho: 1 }); txt(svg, X0 - 8, gy(v) + 4, n(v, v < 1 ? 1 : 0), { tam: 12, ancla: 'end' }); });
      s('path', { d: 'M' + X0 + ' ' + Y0 + 'V' + (Y0 + H) + 'H' + (X0 + W), fill: 'none', stroke: K.tinta2, 'stroke-width': 1.2 }, svg);
      txt(svg, X0 + W, Y0 + H + 38, 'ṁ_L, kg/s', { tam: 13, peso: 600, ancla: 'end', color: K.tinta }); txt(svg, X0 - 2, Y0 - 8, 'ṁ_V, kg/s', { tam: 13, peso: 600, color: K.tinta });
      clip(svg, 'pl-lim', X0, Y0, W, H);
      var g = s('g', { 'clip-path': 'url(#pl-lim)' }, svg);
      function cur(c, color, ancho, guion) { return s('path', { d: dTrazo(c.map(function (p) { return [gx(p[0]), gy(p[1])]; })), fill: 'none', stroke: color, 'stroke-width': ancho, 'stroke-dasharray': guion || 'none', 'stroke-linejoin': 'round' }, g); }
      cur(C_FAIR100, AZ, 2.8); cur(C_FAIR80, AZ, 2.2, '7 4'); cur(C_PSI, K.tinta, 2, '2 4'); cur(C_BAJ, OL, 2.8); cur(C_LLO, NA, 2.8);
      linea(g, gx(CRESTA), Y0, gx(CRESTA), Y0 + H, { color: REF, ancho: 1.4, guion: '5 4' });
      linea(g, gx(0.05), gy(V0 / L0 * 0.05), gx(20), gy(V0 / L0 * 20), { color: REF, ancho: 1.2, guion: '1 4' });
      txt(svg, gx(CRESTA) + 5, Y0 + H - 8, 'h_{ow} = 6 mm', { tam: 12, color: K.tinta2 });
      // la leyenda
      [['Inundación, 100 %', AZ, ''], ['Inundación, 80 %', AZ, '7 4'], ['Arrastre, ψ = 0,1', K.tinta, '2 4'], ['Colmado del bajante', OL, ''], ['Lloriqueo', NA, '']].forEach(function (a, i) {
        linea(svg, X0 + 8, Y0 + H + 56 + (i % 3) * 0, X0 + 8, Y0 + H + 56, { color: a[1] });
        var lxp = X0 + (i % 3) * 205, lyp = Y0 + H + 62 + Math.floor(i / 3) * 18;
        linea(svg, lxp, lyp - 4, lxp + 28, lyp - 4, { color: a[1], ancho: 2.6, guion: a[2] }); txt(svg, lxp + 34, lyp, a[0], { tam: 12, color: K.tinta });
      });
      // el recorrido y el punto
      S.rec = grupo(svg, 1);
      S.ray = s('line', { x1: gx(L0), y1: gy(V0), x2: gx(L0), y2: gy(V0), stroke: K.tinta, 'stroke-width': 2, 'stroke-linecap': 'round' }, S.rec);
      S.marcas = grupo(svg, 1);
      S.mk = [];
      S.pt = D.punto(svg, gx(L0), gy(V0), { r: 7 });
      S.lab = grupo(svg, 1);
      txt(S.lab, gx(L0) + 10, gy(V0) - 10, 'diseño', { tam: 12, color: K.tinta, peso: 700, halo: K.papel });
      S.nota = txt(svg, X0 + W - 6, Y0 + 20, '', { tam: 12, ancla: 'end', color: K.tinta, peso: 600, halo: K.papel });
      S.reg = grupo(svg, 0);
      var rg = [[gx(0.05), gy(VLL * 0.97)], [gx(20), gy(VLL * 0.97)], [gx(20), gy(0.1)], [gx(0.05), gy(0.1)]];
      s('path', { d: dTrazo(rg) + 'Z', fill: NA, 'fill-opacity': 0.12 }, S.reg);
      txt(S.reg, gx(1.2), gy(0.135), 'el plato se vacía: la descarga', { tam: 12, color: K.tinta, peso: 600, ancla: 'middle' });
      return S;
    },
    pasos: (function () {
      // cada paso mueve el punto desde el diseño a un destino: [L, V], y deja una marca allí
      var destinos = [
        { a: [L0, V0], b: [L0, V0], nota: 'diseño: ' + pct(HC.inund_fair, 0) + ' de la inundación' },
        { a: [L0, V0], b: [L0, VP], nota: 'ψ = 0,1 · ' + pct(rPsi.inund_fair, 0) + ' de la inundación', marca: [L0, VP, AZ] },
        { a: [L0, VP], b: [L0, VF100], nota: '80 % y 100 % de la inundación', marca: [L0, VF80, AZ], marca2: [L0, VF100, AZ] },
        { a: [L0, V0], b: [LBAJ, V0], nota: 'bajante colmado con ' + n(LBAJ, 1) + ' kg/s · inundación ' + pct(INU_BAJ, 0), marca: [LINU, V0, AZ], marca2: [LBAJ, V0, OL] },
        { a: [L0, V0], b: [L0, VLL], nota: 'lloriqueo a ' + n(rLL.uh, 1) + ' m/s', marca: [L0, VLL, NA] },
        { a: [L0, VLL], b: [L0, 0.1], nota: 'descarga', region: true }
      ];
      return TX_LIM.map(function (tx, k) {
        var d = destinos[k];
        return {
          texto: tx, dur: k === 0 ? 1.2 : 2.2,
          ir: function (S, t) {
            var x2 = L(d.a[0], d.b[0], t), y2 = L(d.a[1], d.b[1], t), x1 = k === 5 ? L0 : L0, y1 = k === 2 ? V0 : V0;
            if (k === 5) y1 = VLL;
            if (k === 1) y1 = V0;
            S.ray.setAttribute('x1', S.gx(L0)); S.ray.setAttribute('y1', S.gy(k === 5 ? VLL : V0)); S.ray.setAttribute('x2', S.gx(x2)); S.ray.setAttribute('y2', S.gy(y2));
            ver(S.ray, k === 0 ? 0 : 1);
            S.pt.setAttribute('cx', S.gx(x2)); S.pt.setAttribute('cy', S.gy(y2));
            S.nota.textContent = d.nota; ver(S.nota, TR(t, 0.3, 1));
            while (S.marcas.firstChild) S.marcas.removeChild(S.marcas.firstChild);
            // las marcas de los pasos ya terminados que valen en este paso
            var lista = [];
            if (k === 1) lista.push(destinos[1].marca);
            if (k === 2) { lista.push(destinos[1].marca); lista.push(destinos[2].marca); lista.push(destinos[2].marca2); }
            if (k === 3) { lista.push(destinos[3].marca); lista.push(destinos[3].marca2); }
            if (k === 4 || k === 5) lista.push(destinos[4].marca);
            lista.forEach(function (mk, i) {
              var vis = (k === 1 || (k === 2 && i === 0) || (k >= 4 && i === 0 && k === 5)) ? 1 : (k === 2 && i > 0) ? TR(t, i === 1 ? 0.2 : 0.8, i === 1 ? 0.5 : 1) : (k === 3 ? TR(t, i === 0 ? 0.5 : 0.85, i === 0 ? 0.8 : 1) : TR(t, 0.85, 1));
              var c = s('circle', { cx: S.gx(mk[0]), cy: S.gy(mk[1]), r: 5, fill: K.blanco, stroke: mk[2], 'stroke-width': 2.2, opacity: vis }, S.marcas);
            });
            ver(S.reg, k === 5 ? TR(t, 0.3, 1) : 0);
          }
        };
      });
    })()
  });
  /* ═══════════ Animación 3: las alturas de un plato ═══════════ */
  var HDN = HC.hd, HLQ = F.caso.h_w + HC.how, HRS = HC.hr, HTOT = HC.ht, PKPA = HC.dP_Pa / 1000;
  var TX_CA = [
    'El manómetro diferencial entre los espacios de vapor de abajo y de arriba del plato marca ' + n(HTOT, 1) + ' mm del líquido del plato, ' + n(PKPA, 3) + ' kPa.',
    'La caída seca: el vapor pasa por los orificios a ' + n(HC.uh, 2) + ' m/s con $C_0$ = ' + n(HC.C0, 3) + ', y pierde ' + n(HDN, 1) + ' mm.',
    'El líquido: el vertedero de ' + n(F.caso.h_w, 0) + ' mm y la cresta de ' + n(HC.how, 1) + ' mm, ' + n(HLQ, 1) + ' mm.',
    'La caída residual, $12\\,500/\\rho_L$ = ' + n(HRS, 1) + ' mm. La suma son los ' + n(HTOT, 1) + ' mm del manómetro.'
  ];
  ZB.animacion('caida', {
    vista: [0, 0, 700, 400],
    alt: 'A la izquierda, un tramo de la columna con tres platos y, entre ellos, dos tomas de presión, una en el espacio de vapor de abajo y otra en el de arriba del plato del medio, conectadas a un manómetro diferencial en U. A la derecha, una barra vertical que se llena por partes con la altura de líquido del plato en milímetros: la caída seca de 33,3, el líquido sobre el plato de 55,4 y la caída residual de 16,2, hasta los 104,8 milímetros que marca el manómetro.',
    montar: function (svg) {
      var S = {}, YP = [70, 190, 310], xa = 40, xb = 300, XM = 360;
      linea(svg, xa, 20, xa, 380, { color: K.tinta, ancho: 3 }); linea(svg, xb, 20, xb, 380, { color: K.tinta, ancho: 3 });
      YP.forEach(function (y, i) {
        rect(svg, xa, y, xb - xa, 6, K.metalM, K.tinta);
        for (var q = 0; q < 8; q++) rect(svg, xa + 40 + q * 26, y - 1, 6, 8, K.blanco);
        rect(svg, xa, y - 18, xb - xa, 18, K.aguaM).setAttribute('opacity', i === 1 ? 1 : 0.5);
        if (i === 1) { for (var v = 0; v < 8; v++) D.flecha(svg, xa + 43 + v * 26, y + 48, xa + 43 + v * 26, y + 14, { color: NA, ancho: 1.6, punta: 6 }); }
      });
      txt(svg, xa + 8, YP[1] - 26, 'plato', { tam: 12, color: K.tinta2 });
      // las tomas y el manómetro en U
      var ya = YP[1] - 60, yb = YP[1] + 60;
      S.tomas = grupo(svg, 1);
      linea(S.tomas, xb, ya, XM + 74, ya, { color: K.tinta, ancho: 2 }); linea(S.tomas, xb, yb, XM + 24, yb, { color: K.tinta, ancho: 2 });
      txt(S.tomas, xb - 6, ya - 8, 'arriba', { tam: 12, ancla: 'end', color: K.tinta2 }); txt(S.tomas, xb - 6, yb + 18, 'abajo', { tam: 12, ancla: 'end', color: K.tinta2 });
      var yz = 350, y0 = 306;                                    // la U: la toma de abajo entra a la rama izquierda y la de arriba, a la derecha
      S.U = grupo(svg, 1);
      S.lq1 = rect(S.U, XM + 21, y0, 6, yz - y0, K.aguaO); S.lq2 = rect(S.U, XM + 71, y0, 6, yz - y0, K.aguaO); rect(S.U, XM + 21, yz - 3, 56, 6, K.aguaO);
      [[XM + 21, yb - 1], [XM + 27, yb - 1]].forEach(function (p) { linea(S.U, p[0], p[1], p[0], p[0] < XM + 24 ? yz + 3 : yz - 3, { color: K.tinta, ancho: 1.6 }); });
      [[XM + 71, ya - 1], [XM + 77, ya - 1]].forEach(function (p) { linea(S.U, p[0], p[1], p[0], p[0] > XM + 74 ? yz + 3 : yz - 3, { color: K.tinta, ancho: 1.6 }); });
      linea(S.U, XM + 27, yz - 3, XM + 71, yz - 3, { color: K.tinta, ancho: 1.6 }); linea(S.U, XM + 21, yz + 3, XM + 77, yz + 3, { color: K.tinta, ancho: 1.6 });
      S.dh = grupo(svg, 0);
      linea(S.dh, XM + 30, y0 + 24, XM + 96, y0 + 24, { color: REF, ancho: 1.2, guion: '4 3' }); linea(S.dh, XM + 80, y0 - 24, XM + 96, y0 - 24, { color: REF, ancho: 1.2, guion: '4 3' });
      cota(S.dh, XM + 90, y0 - 24, XM + 90, y0 + 24, 'Δh', { rx: XM + 98, ancla: 'start' });
      txt(S.dh, XM + 8, 374, 'Δh = ' + n(HTOT, 1) + ' mm', { tam: 13, color: K.tinta, peso: 700 }); txt(S.dh, XM + 8, 392, n(PKPA, 3) + ' kPa', { tam: 13, color: K.tinta });
      // la barra de la derecha
      var BX = 540, BW = 70, BY = 380, esc = 2.6;                // px por mm
      S.bx = BX; S.by = BY; S.esc = esc;
      linea(svg, BX - 6, BY, BX + BW + 6, BY, { color: K.tinta2, ancho: 1.2 });
      [0, 20, 40, 60, 80, 100].forEach(function (v) { linea(svg, BX - 6, BY - v * esc, BX, BY - v * esc, { color: K.eje, ancho: 1 }); txt(svg, BX - 10, BY - v * esc + 4, n(v, 0), { tam: 12, ancla: 'end' }); });
      txt(svg, BX - 10, BY - 128 * esc, 'altura de líquido, mm', { tam: 12, color: K.tinta, peso: 600, ancla: 'start' });
      S.tot = rect(svg, BX, BY - HTOT * esc, BW, HTOT * esc, 'none', REF); S.tot.setAttribute('stroke-dasharray', '5 4'); S.tot.setAttribute('opacity', 0);
      S.partes = [[HDN, AZ, 'seca ' + n(HDN, 1), 0], [HLQ, OL, 'líquido ' + n(HLQ, 1), HDN], [HRS, REF, 'residual ' + n(HRS, 1), HDN + HLQ]].map(function (p) {
        var r = rect(svg, BX, BY, BW, 0.01, p[1], K.blanco), tx = txt(svg, BX + BW + 8, BY - (p[3] + p[0] / 2) * esc + 4, p[2], { tam: 12, color: K.tinta, peso: 600 });
        r.setAttribute('opacity', 0); tx.setAttribute('opacity', 0);
        return { r: r, tx: tx, h: p[0], y0: p[3] };
      });
      S.lsum = txt(svg, BX + BW / 2, BY - HTOT * esc - 12, 'h_t = ' + n(HTOT, 1) + ' mm', { tam: 13, ancla: 'middle', color: K.tinta, peso: 700, halo: K.papel }); S.lsum.setAttribute('opacity', 0);
      S.yz = yz; S.y0 = y0;
      return S;
    },
    pasos: TX_CA.map(function (tx, k) {
      return {
        texto: tx, dur: 1.8,
        ir: function (S, t) {
          var u = k === 0 ? TR(t, 0, 1) : 1;
          // el líquido de la U baja en la rama de la toma de abajo, que tiene más presión, y sube en la otra: la diferencia es Δh
          S.lq1.setAttribute('y', S.y0 + 24 * u); S.lq1.setAttribute('height', S.yz - S.y0 - 24 * u);
          S.lq2.setAttribute('y', S.y0 - 24 * u); S.lq2.setAttribute('height', S.yz - S.y0 + 24 * u);
          ver(S.dh, k === 0 ? TR(t, 0.5, 1) : 1);
          ver(S.tot, k === 0 ? TR(t, 0.3, 1) : 1); ver(S.lsum, k === 0 ? TR(t, 0.5, 1) : k === 3 ? 0.35 + 0.65 * TR(t, 0.5, 1) : 0.35);
          S.partes.forEach(function (p, i) {
            var f = k < i + 1 ? 0 : k === i + 1 ? TR(t, 0, 1) : 1;
            p.r.setAttribute('y', S.by - (p.y0 + p.h * f) * S.esc); p.r.setAttribute('height', Math.max(0.01, p.h * f * S.esc));
            ver(p.r, f > 0 ? 1 : 0); ver(p.tx, f > 0.6 ? (f - 0.6) / 0.4 : 0);
          });
          S.lsum.setAttribute('opacity', k === 3 ? Math.max(0.35, TR(t, 0.5, 1)) : (k === 0 ? TR(t, 0.5, 1) * 0.35 : 0.35));
        }
      };
    })
  });
})();

/* Capítulo 37: los datos de la cima de la columna de etanol y el modelo (copia recortada de libro/figuras/columnas-empacadas/modelo.js). */
window.DATOS_EM = {"caso":{"empaques":{"Flexipac 2Y":{"Fp":49,"Fpd":36}},"puntos":{"cima":{"x":0.8,"y":0.8,"T":70.25453866,"p":73.7,"lado":"rect","rG":1.044320562,"rL":770.0584617,"sig":18.93204288,"muL":0.0004791486251,"muV":0.00001035367801,"DV":0.2821234903,"DL":0.00007290204067,"mV":0.5510037055,"mL":0.2916562696,"MV":40.4582,"ML":40.4582,"QL_m3h":1.363484232,"QV_m3s":0.5276193208}}}};
(function () {
  'use strict';
  var DM = window.DATOS_EM;
  if (!DM) return;
  var M = window.EMPAQUE_M = {};
  var C = DM.caso, EMP = C.empaques, PTS = C.puntos;
  M.EMP = EMP; M.PTS = PTS;
  var FT = M.FT = 3.28084, PA_FT = M.PA_FT = 817.2;
  M.FLEX = 'Flexipac 2Y';

  function biseccion(f, a, b, n) {
    var fa = f(a), fb = f(b);
    if (!(fa * fb <= 0)) return NaN;
    for (var i = 0; i < (n || 100); i++) { var c = 0.5 * (a + b), fc = f(c); if ((fc < 0) === (fa < 0)) { a = c; fa = fc; } else { b = c; fb = fc; } }
    return 0.5 * (a + b);
  }
  M.biseccion = biseccion;

  /* ── Robbins, Kister y Gill y la fracción de la inundación ── */
  // G y L en kg/(s·m²), ρ en kg/m³, μ en Pa·s, F_pd en m⁻¹. Devuelve F_s, G_f, L_f, la rama y la caída seca, del líquido y total en Pa/m.
  M.dpRobbins = function (G, L, rhoG, rhoL, mu, Fpd_m) {
    var Fpd = Fpd_m / FT, Gl = G * 737.3379, Ll = L * 737.3379, rG = rhoG * 0.062428, rL = rhoL * 0.062428;
    var Fs = Gl / 3600 / Math.sqrt(rG), cP = mu * 1000, Gf = 986 * Fs * Math.sqrt(Fpd / 20), rama, Lf;
    if (Fpd > 200) { rama = '14-151a'; Lf = Ll * (62.4 / rL) * Math.sqrt(Fpd / 20) * Math.pow(cP, 0.2); }
    else if (Fpd < 15) { rama = '14-151b'; Lf = Ll * (62.4 / rL) * Math.sqrt(20 / Fpd) * Math.pow(cP, 0.1); }
    else { rama = 'normal'; Lf = Ll * (62.4 / rL) * Math.sqrt(Fpd / 20) * Math.pow(cP, 0.1); }
    var dPd = 7.4e-8 * Gf * Gf * Math.pow(10, 2.7e-5 * Lf), dPL = 0.4 * Math.pow(Lf / 20000, 0.1) * Math.pow(dPd, 4);
    return { G: G, L: L, Fs: Fs, Fs_SI: G / Math.sqrt(rhoG), Fpd_ft: Fpd, Gf: Gf, Lf: Lf, rama: rama, dP_seca: dPd, dP_liq: dPL, dP_in: dPd + dPL, dP: (dPd + dPL) * PA_FT,
      dP_seca_Pa: dPd * PA_FT, dP_liq_Pa: dPL * PA_FT };
  };
  M.dpInundacion = function (Fp_m, k) { return (k == null ? 0.115 : k) * Math.pow(Fp_m / FT, 0.7) * PA_FT; };
  // un punto con los caudales multiplicados por c (la carga frente a la de diseño)
  M.escalar = function (pt, c) { var o = {}; for (var k in pt) o[k] = pt[k]; o.mV = pt.mV * c; o.mL = pt.mL * c; return o; };
  M.flujos = function (pt, D, f) { var A = Math.PI / 4 * D * D; return { G: pt.mV * (f == null ? 1 : f) / A, L: pt.mL * (f == null ? 1 : f) / A, A: A }; };
  M.caida = function (pt, D, emp, f) {
    var q = M.flujos(pt, D, f), r = M.dpRobbins(q.G, q.L, pt.rG, pt.rL, pt.muL, EMP[emp].Fpd);
    r.A = q.A; r.uL_m3m2h = q.L / pt.rL * 3600; r.uV = q.G / pt.rG;
    return r;
  };
  // P8 p. 14-62: los dos flujos se multiplican por s hasta que Robbins da la caída de la inundación; la fracción es 1/s
  M.fraccion = function (pt, D, emp, k) {
    var q = M.flujos(pt, D), e = EMP[emp], fl = M.dpInundacion(e.Fp, k);
    var s = biseccion(function (s) { return M.dpRobbins(q.G * s, q.L * s, pt.rG, pt.rL, pt.muL, e.Fpd).dP - fl; }, 0.01, 100, 120);
    return { f: 1 / s, s: s, fl: fl };
  };
  M.gpdc = function (pt, D, emp) {
    var q = M.flujos(pt, D), uV = q.G / pt.rG, Cs = uV * Math.sqrt(pt.rG / (pt.rL - pt.rG)), nu = pt.muL / pt.rL * 1e6;
    return { F_LV: q.L / q.G * Math.sqrt(pt.rG / pt.rL), C_s: Cs, nu: nu, C_P: Cs * FT * Math.sqrt(EMP[emp].Fp / FT) * Math.pow(nu, 0.05) };
  };
  // las líneas de caída constante de la GPDC con las propiedades de un punto: [F_LV, C_P, F_s] por cada F_LV de la malla
  M.lineaGPDC = function (pt, emp, dPobj, FLVs) {
    var e = EMP[emp], r_ = Math.sqrt(pt.rG / pt.rL), nu = pt.muL / pt.rL * 1e6, out = [];
    FLVs.forEach(function (FLV) {
      var G = biseccion(function (G) { return M.dpRobbins(G, G * FLV / r_, pt.rG, pt.rL, pt.muL, e.Fpd).dP - dPobj; }, 1e-3, 40, 120);
      if (isNaN(G)) return;
      var Cs = G / pt.rG * Math.sqrt(pt.rG / (pt.rL - pt.rG));
      out.push([FLV, Cs * FT * Math.sqrt(e.Fp / FT) * Math.pow(nu, 0.05), G / Math.sqrt(pt.rG)]);
    });
    return out;
  };
  M.FLV_GRILLA = []; for (var i = 0; i < 25; i++) M.FLV_GRILLA.push(0.008 * Math.pow(0.3 / 0.008, i / 24));
  // la curva de la caída frente a F_s con la razón L/G del punto: k = 0 es el lecho seco, 1 el líquido de diseño, 3 el triple
  M.curvaCaida = function (pt, emp, k, Fs_lista) {
    return Fs_lista.map(function (Fs) { var G = Fs * Math.sqrt(pt.rG); return [Fs, M.dpRobbins(G, k * G * pt.mL / pt.mV, pt.rG, pt.rL, pt.muL, EMP[emp].Fpd).dP]; });
  };
  M.FS_GRILLA = []; for (i = 0; i <= 40; i++) M.FS_GRILLA.push(0.4 * Math.pow(7.0 / 0.4, i / 40));

  // El diámetro que deja la fracción en f_max y el que deja la caída en dp_max, para un punto con la carga c (1 = la de diseño)
  M.diametros = function (pt, emp, fmax, dpmax, c, k) {
    var p = M.escalar(pt, c == null ? 1 : c);
    var Df = biseccion(function (D) { return M.fraccion(p, D, emp, k).f - fmax; }, 0.1, 3.0, 80);
    var Dp = biseccion(function (D) { return M.caida(p, D, emp).dP - dpmax; }, 0.1, 3.0, 80);
    return { D_inundacion: Df, D_caida: Dp, D: Math.max(Df, Dp), manda: Dp > Df ? 'caída' : 'inundación' };
  };
  M.redondeo = function (D, paso) { paso = paso || 0.05; return Math.round(Math.ceil(D / paso - 1e-9) * paso * 1e6) / 1e6; };
})();

(function () {
  'use strict';
  var s = ZB.s, D = ZB.dib, K = D.col, n = ZB.num, TR = ZB.tramo, L = ZB.lerp;
  var DM = window.DATOS_EM, M = window.EMPAQUE_M;
  if (!DM || !M) return;
  var AZ = K.serie[0], OL = K.serie[1], NA = K.serie[2], REF = K.ref, AMA = K.amarillo;
  var F = M.FLEX, EM = M.EMP[F], PC = M.PTS.cima, D0 = 0.50;

  /* === utilidades === */
  function m(x, d) { return '$' + n(x, d).replace(',', '{,}').replace(/[ \u202f]/g, '\\,') + '$'; }   // un número dentro de $…$
  function grupo(padre, op) { return s('g', { opacity: op == null ? 0 : op }, padre); }
  function txt(padre, x, y, str, o) { o = o || {}; return D.t(padre, x, y, str, { tam: o.tam || 13, peso: o.peso, ancla: o.ancla, color: o.color || K.tinta2, halo: o.halo }); }
  function linea(padre, x1, y1, x2, y2, o) {
    o = o || {};
    return s('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: o.color || K.tinta, 'stroke-width': o.ancho || 1.6, 'stroke-dasharray': o.guion || 'none', 'stroke-linecap': 'round' }, padre);
  }
  function rect(padre, x, y, w, h, fill, borde) { return s('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), fill: fill, stroke: borde || 'none', 'stroke-width': borde ? 1.4 : 0 }, padre); }
  function pct(x, d) { return n(100 * x, d) + ' %'; }
  function dTrazo(pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(''); }
  function vaciar(g) { while (g.firstChild) g.removeChild(g.firstChild); }
  // los puntos de una curva que caben bajo el tope de la gráfica, con el cruce interpolado
  function recortar(pts, ymax) {
    var out = [], i;
    for (i = 0; i < pts.length; i++) {
      if (pts[i][1] <= ymax) out.push(pts[i]);
      else { if (i > 0 && pts[i - 1][1] <= ymax) out.push([L(pts[i - 1][0], pts[i][0], (ymax - pts[i - 1][1]) / (pts[i][1] - pts[i - 1][1])), ymax]); break; }
    }
    return out;
  }

  /* ═══════════ Animación 1: del lecho seco a la inundación ═══════════ */
  var R0 = M.caida(PC, D0, F), FR0 = M.fraccion(PC, D0, F), FS0 = R0.Fs_SI, FL = FR0.fl;
  var PAS_R = [{ c: 1, k: 0 }, { c: 1, k: 1 }, { c: 0.7 / FR0.f, k: 1 }, { c: 1.6, k: 1 }, { c: FR0.s, k: 1 }];
  function dpR(c, k) { return k === 0 ? M.curvaCaida(PC, F, 0, [FS0 * c])[0][1] : M.caida(PC, D0, F, c).dP; }
  PAS_R.forEach(function (p) { p.Fs = FS0 * p.c; p.dP = dpR(p.c, p.k); });
  var TX_R = [
    'El lecho seco: el vapor sube por los canales y pierde presión casi con el cuadrado de su caudal. Con $F_s$ = ' + m(PAS_R[0].Fs, 3) + ' Pa$^{0,5}$ la caída es de ' + n(PAS_R[0].dP, 1) + ' Pa/m.',
    'Entra el líquido de diseño: la película ocupa parte del canal y la curva sube. La caída es de ' + n(PAS_R[1].dP, 1) + ' Pa/m: el factor del líquido lleva el término seco a ' + n(R0.dP_seca_Pa, 1) + ' Pa/m y el término del líquido suma ' + n(R0.dP_liq_Pa, 1) + ' Pa/m.',
    'El punto de carga: el vapor frena la película, la retención crece y la caída se separa de la paralela a la seca. Con $f$ = 0,70 el vapor y el líquido son ' + m(PAS_R[2].c, 2) + ' veces los de diseño y la caída es de ' + n(PAS_R[2].dP, 1) + ' Pa/m.',
    'Cerca de la inundación: el líquido se acumula sobre el lecho. Con $s$ = 1,6 la caída es de ' + n(PAS_R[3].dP, 1) + ' Pa/m.',
    'La inundación: la caída llega a la de Kister y Gill y el líquido deja de bajar. Con $s$ = ' + m(PAS_R[4].c, 3) + ' la caída es de ' + n(PAS_R[4].dP, 1) + ' Pa/m; el diseño queda en $f$ = ' + m(FR0.f, 3) + '.'
  ];
  var FILM = [0, 0.45, 0.8, 1.2, 1.6], POOL = [0, 0, 0, 0.3, 1], VAP = PAS_R.map(function (p) { return Math.min(1.7, p.c); });
  function est(arr, k, t) { return L(k ? arr[k - 1] : arr[0], arr[k], t); }
  ZB.animacion('regimenes', {
    vista: [0, 0, 700, 400],
    alt: 'A la izquierda, un trozo de lecho de empaque estructurado visto de frente: láminas corrugadas verticales con canales entre ellas, el vapor que sube por los canales en flechas naranja y la película de líquido que se engruesa sobre las láminas; en los últimos pasos el líquido se acumula sobre el lecho. A la derecha, la caída de presión por metro frente al factor de capacidad del vapor, con las curvas del lecho seco, del líquido de diseño y del triple del líquido, una línea roja con la caída de la inundación de Kister y Gill, 623,7 pascales por metro, y un punto que pasa del lecho seco al de diseño, al punto de carga, a cerca de la inundación y a la inundación.',
    montar: function (svg) {
      var S = {}, i;
      // el lecho
      var X1 = 40, X2 = 250, Y1 = 90, Y2 = 350;
      S.pool = rect(svg, X1, Y1, X2 - X1, 0, K.aguaM, K.aguaO); S.poolTx = txt(svg, (X1 + X2) / 2, Y1 - 12, 'líquido sobre el lecho', { tam: 12, ancla: 'middle', color: K.tinta }); S.poolTx.setAttribute('opacity', 0);
      rect(svg, X1, Y1, X2 - X1, Y2 - Y1, 'none', K.tinta);
      S.film = []; S.arr = [];
      function hoja(x) { var p = [], y; for (y = Y1; y <= Y2; y += 20) p.push([x + ((y - Y1) / 20 % 2 ? 6 : -6), y]); return dTrazo(p); }
      for (i = 0; i < 7; i++) {
        var d = hoja(X1 + 25 + i * 30);
        S.film.push(s('path', { d: d, fill: 'none', stroke: K.aguaO, 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg));
        s('path', { d: d, fill: 'none', stroke: K.metalO, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }, svg);
      }
      for (i = 0; i < 6; i++) S.arr.push(D.flechaViva(svg, { color: NA, ancho: 2.6, punta: 9 }));
      S.arrX = function (j) { return X1 + 40 + j * 30; };
      txt(svg, (X1 + X2) / 2, Y2 + 28, 'vapor', { tam: 13, ancla: 'middle', color: NA, peso: 700 });
      S.peli = txt(svg, X2 + 8, 150, '', { tam: 12, color: K.tinta }); S.peli.setAttribute('opacity', 0);
      S.Y2 = Y2;
      // la gráfica
      var ej = D.ejes(svg, { x: 390, y: 30, w: 270, h: 290, xmin: 0, xmax: 5, ymin: 0, ymax: 800, xt: [0, 1, 2, 3, 4, 5], yt: [0, 200, 400, 600, 800], xr: 'F_s, Pa^{0,5}', yr: 'Δp/Z, Pa/m' });
      S.X = ej.X; S.Y = ej.Y;
      var xs = M.FS_GRILLA.filter(function (v) { return v <= 5; });
      xs.push(5);
      function curva(k, color, guion) {
        var pts = recortar(M.curvaCaida(PC, F, k, xs), 800);
        return D.trazo(svg, D.camino(pts, S.X, S.Y), { color: color, ancho: 2.6, guion: guion });
      }
      S.cSeco = curva(0, REF); S.cDis = curva(1, AZ); S.cTri = curva(3, K.tinta2, '7 4');
      linea(svg, S.X(0), S.Y(FL), S.X(5), S.Y(FL), { color: K.alerta, ancho: 1.8 });
      txt(svg, S.X(0) + 6, S.Y(FL) + 16, 'inundación', { tam: 12, color: K.alerta, peso: 600 });
      S.tSeco = txt(svg, S.X(2.35), S.Y(60), 'lecho seco', { tam: 12, color: K.tinta2 }); S.tSeco.setAttribute('opacity', 0);
      S.tDis = txt(svg, S.X(3.6), S.Y(330), 'líquido de diseño', { tam: 12, color: AZ, peso: 600, ancla: 'end', halo: K.papel }); S.tDis.setAttribute('opacity', 0);
      S.tTri = txt(svg, S.X(1.9), S.Y(730), 'triple del líquido', { tam: 12, color: K.tinta2, ancla: 'start' }); S.tTri.setAttribute('opacity', 0);
      S.pt = D.punto(svg, S.X(FS0), S.Y(0), { r: 7 }); S.pt.setAttribute('opacity', 0);
      S.lec = txt(svg, 0, 0, '', { tam: 12, color: K.tinta, peso: 700, halo: K.papel }); S.lec.setAttribute('opacity', 0);
      return S;
    },
    pasos: TX_R.map(function (tx, k) {
      return {
        texto: tx, dur: 2.2,
        ir: function (S, t) {
          // el punto: sobre la curva seca, sube a la de diseño y sigue por ella
          var Fs, dP;
          if (k === 0) { Fs = PAS_R[0].Fs; dP = PAS_R[0].dP; }
          else if (k === 1) { Fs = FS0; dP = L(PAS_R[0].dP, PAS_R[1].dP, t); }
          else { Fs = L(PAS_R[k - 1].Fs, PAS_R[k].Fs, t); dP = M.caida(PC, D0, F, Fs / FS0).dP; }
          var x = S.X(Fs), y = S.Y(dP);
          S.pt.setAttribute('cx', x); S.pt.setAttribute('cy', y); S.pt.setAttribute('opacity', k === 0 ? t : 1);
          D.ponerTexto(S.lec, 'F_s = ' + n(Fs, 2) + ' · ' + n(dP, 0) + ' Pa/m'); S.lec.setAttribute('x', x - 12); S.lec.setAttribute('y', y - 11); S.lec.setAttribute('text-anchor', 'end'); S.lec.setAttribute('opacity', 1);
          S.cSeco.dibujar(k === 0 ? t : 1); S.cDis.dibujar(k === 1 ? t : k > 1 ? 1 : 0); S.cTri.dibujar(k === 2 ? t : k > 2 ? 1 : 0);
          S.tSeco.setAttribute('opacity', k === 0 ? t : 1); S.tDis.setAttribute('opacity', k === 1 ? t : k > 1 ? 1 : 0); S.tTri.setAttribute('opacity', k === 2 ? t : k > 2 ? 1 : 0);
          // el lecho: la película, el vapor y el líquido acumulado
          var fi = est(FILM, k, t), po = est(POOL, k, t), va = est(VAP, k, t), i;
          S.film.forEach(function (p) { p.setAttribute('stroke-width', (3 + 3.2 * fi).toFixed(2)); p.setAttribute('opacity', fi > 0.01 ? 0.9 : 0); });
          for (i = 0; i < 6; i++) S.arr[i](S.arrX(i), S.Y2 - 12, S.arrX(i), S.Y2 - 12 - 55 * va);
          S.pool.setAttribute('y', 90 - 56 * po); S.pool.setAttribute('height', 56 * po + 0.01); S.poolTx.setAttribute('opacity', po > 0.5 ? (po - 0.5) * 2 : 0);
          D.ponerTexto(S.peli, k >= 1 && k < 3 ? 'película de líquido' : '');
          S.peli.setAttribute('opacity', k === 1 ? t : k === 2 ? 1 - t : 0);
        }
      };
    })
  });

  /* ═══════════ Animación 2: el punto en el plano de la GPDC ═══════════ */
  var G0 = M.gpdc(PC, D0, F), D70 = M.diametros(PC, F, 0.70, 200).D_inundacion, D200 = M.diametros(PC, F, 0.70, 200).D_caida;
  var D_G = [0.8, 0.6, D70, D200];
  function infoG(Dm) { var g = M.gpdc(PC, Dm, F), c = M.caida(PC, Dm, F); return { D: Dm, CP: g.C_P, dP: c.dP, f: M.fraccion(PC, Dm, F).f }; }
  var IG = D_G.map(infoG), IG50 = infoG(D0);
  var TX_G = [
    'La cima en una columna de 0,8 m, el diámetro de los platos: el punto queda bajo la línea de 50 Pa/m. Con $D$ = 0,80 m, $C_P$ = ' + m(IG[0].CP, 3) + '.',
    'Al bajar el diámetro, el vapor se acelera y el punto sube. Con $D$ = 0,60 m, $C_P$ = ' + m(IG[1].CP, 3) + ': ' + n(IG[1].dP, 1) + ' Pa/m y $f$ = ' + m(IG[1].f, 3) + '.',
    'Con 0,46 m el punto toca el 70 % de la inundación, pero pierde 263 Pa/m. Con $D$ = ' + m(IG[2].D, 4) + ' m: ' + n(IG[2].dP, 1) + ' Pa/m.',
    'La línea de 200 Pa/m pide 0,49 m; la columna se hace de 0,50 m. Con $D$ = ' + m(IG[3].D, 4) + ' m el punto toca la línea de 200 Pa/m y con 0,50 m, $C_P$ = ' + m(IG50.CP, 3) + ': ' + n(IG50.dP, 1) + ' Pa/m y $f$ = ' + m(IG50.f, 3) + '.'
  ];
  ZB.animacion('gpdc', {
    vista: [0, 0, 700, 400],
    alt: 'El plano de la correlación generalizada de la caída de presión, con escalas logarítmicas: en la abscisa el parámetro de flujo F_LV, de 0,008 a 0,3, y en la ordenada el parámetro de capacidad C_P, de 0,4 a 2,4. Cuatro líneas de caída constante, de 50, 100, 200 y 400 pascales por metro, y arriba la línea de la inundación del Flexipac 2Y, con una línea de trazos al 70 por ciento de ella. Un punto sobre la vertical de F_LV igual a 0,0195, el de la cima de la columna de etanol, sube cuando el diámetro de la columna baja de 0,80 a 0,60, a 0,4597 y a 0,4899 metros; una marca aparte señala 0,50 metros.',
    montar: function (svg) {
      var S = {}, X0 = 80, Y0 = 30, W = 570, H = 290;
      var lx0 = Math.log(0.008), lx1 = Math.log(0.3), ly0 = Math.log(0.4), ly1 = Math.log(2.4);
      S.X = function (v) { return X0 + (Math.log(v) - lx0) / (lx1 - lx0) * W; }; S.Y = function (v) { return Y0 + H - (Math.log(v) - ly0) / (ly1 - ly0) * H; };
      [0.01, 0.02, 0.05, 0.1, 0.2].forEach(function (v) { linea(svg, S.X(v), Y0, S.X(v), Y0 + H, { color: K.rejilla, ancho: 1 }); txt(svg, S.X(v), Y0 + H + 18, n(v, v < 0.1 ? 2 : 1), { tam: 12, ancla: 'middle' }); });
      [0.5, 1, 2].forEach(function (v) { linea(svg, X0, S.Y(v), X0 + W, S.Y(v), { color: K.rejilla, ancho: 1 }); txt(svg, X0 - 8, S.Y(v) + 4, n(v, 1), { tam: 12, ancla: 'end' }); });
      s('path', { d: 'M' + X0 + ' ' + Y0 + 'V' + (Y0 + H) + 'H' + (X0 + W), fill: 'none', stroke: K.tinta2, 'stroke-width': 1.2 }, svg);
      D.t(svg, X0 + W, Y0 + H + 40, 'F_{LV}', { tam: 13, peso: 600, ancla: 'end', color: K.tinta }); D.t(svg, X0 - 2, Y0 - 10, 'C_P', { tam: 13, peso: 600, color: K.tinta });
      var cl = s('clipPath', { id: 'gp-clip' }, s('defs', {}, svg)); rect(cl, X0, Y0, W, H);
      var g = s('g', { 'clip-path': 'url(#gp-clip)' }, svg);
      [['dp50', 50], ['dp100', 100], ['dp200', 200], ['dp400', 400]].forEach(function (a) {
        var lin = M.lineaGPDC(PC, F, a[1], M.FLV_GRILLA);
        s('path', { d: dTrazo(lin.map(function (p) { return [S.X(p[0]), S.Y(p[1])]; })), fill: 'none', stroke: a[1] === 200 ? K.tinta : REF, 'stroke-width': a[1] === 200 ? 2.4 : 1.6 }, g);
        var u = lin[lin.length - 1]; txt(svg, S.X(u[0]) - 4, S.Y(u[1]) - 7, a[1] + ' Pa/m', { tam: 12, ancla: 'end', color: a[1] === 200 ? K.tinta : K.tinta2, peso: a[1] === 200 ? 700 : 500, halo: K.papel });
      });
      var fl = M.lineaGPDC(PC, F, FL, M.FLV_GRILLA);
      s('path', { d: dTrazo(fl.map(function (p) { return [S.X(p[0]), S.Y(p[1])]; })), fill: 'none', stroke: K.alerta, 'stroke-width': 2.2 }, g);
      s('path', { d: dTrazo(fl.map(function (p) { return [S.X(p[0]), S.Y(0.7 * p[1])]; })), fill: 'none', stroke: NA, 'stroke-width': 1.8, 'stroke-dasharray': '7 4' }, g);
      txt(svg, S.X(fl[0][0]) + 6, S.Y(fl[0][1]) - 8, 'inundación', { tam: 12, color: K.alerta, peso: 600 });
      var l70 = fl[Math.round(fl.length * 0.2)]; txt(svg, S.X(l70[0]), S.Y(0.7 * l70[1]) - 8, '70 % de la inundación', { tam: 12, color: NA, peso: 600, ancla: 'start', halo: K.papel });
      S.x = S.X(G0.F_LV);
      S.guia = linea(svg, S.x, Y0, S.x, Y0 + H, { color: REF, ancho: 1.2, guion: '4 4' });
      S.p50 = s('circle', { cx: S.x, cy: S.Y(IG50.CP), r: 6, fill: K.blanco, stroke: K.tinta, 'stroke-width': 2 }, svg); S.p50.setAttribute('opacity', 0);
      S.t50 = txt(svg, S.x + 12, S.Y(IG50.CP) + 5, 'D = 0,50 m', { tam: 12, color: K.tinta, peso: 700, halo: K.papel }); S.t50.setAttribute('opacity', 0);
      S.pt = D.punto(svg, S.x, S.Y(IG[0].CP), { r: 7 });
      S.lec = [0, 1, 2, 3].map(function (i) { return txt(svg, X0 + W - 6, Y0 + 20 + i * 18, '', { tam: 13, ancla: 'end', color: K.tinta, peso: i === 0 ? 700 : 500 }); });
      return S;
    },
    pasos: TX_G.map(function (tx, k) {
      return {
        texto: tx, dur: 2,
        ir: function (S, t) {
          var Dm = k === 0 ? D_G[0] : L(D_G[k - 1], D_G[k], t), inf = infoG(Dm);
          S.pt.setAttribute('cy', S.Y(inf.CP));
          D.ponerTexto(S.lec[0], 'D = ' + n(Dm, 3) + ' m'); D.ponerTexto(S.lec[1], 'C_P = ' + n(inf.CP, 3)); D.ponerTexto(S.lec[2], 'Δp/Z = ' + n(inf.dP, 1) + ' Pa/m'); D.ponerTexto(S.lec[3], 'f = ' + n(inf.f, 3));
          var v = k === 3 ? TR(t, 0.75, 1) : 0;
          S.p50.setAttribute('opacity', v); S.t50.setAttribute('opacity', v);
        }
      };
    })
  });
})();
