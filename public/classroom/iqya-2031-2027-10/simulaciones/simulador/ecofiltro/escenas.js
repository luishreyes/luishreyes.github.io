import Modelo from './modelo.js';
let def;
const XL = Object.create(window.XL); XL.explorador = d => { def = d; };
/* El Explorador del ecofiltro: el armazón (/classroom/explorador-libro.js) pone la página; aquí van los controles, las
   configuraciones y las diez escenas. Las cinco primeras son la planta en el tiempo, la actividad de clase de la versión
   de 2026-20: el modelo dinámico corre con el reloj de las figuras y sigue corriendo mientras el estudiante cambia de
   escena dentro de esa parte. Las cinco últimas son el ecofiltro solo, el explorador completo de esa versión. */
(function () {
  'use strict';
  var M = Modelo;
  var D = XL.dib, C = D.C, entre = D.entre;
  var num = XL.num, un = XL.un, kn = XL.kn, kc = XL.kc, NB = XL.NB, esc = XL.esc;
  var CRIT = M.CRIT, FAN = M.FAN, PLANT = M.PLANT, PATM = M.PATM, MW = M.MW, REF = M.REF, HENRY = M.HENRY, KIN = M.KIN, CFM = M.CFM;
  var CEL = XL.celular();
  var UNOM = 2600;               // r/min del V-101 a 60 Hz: la actividad le supone un variador
  var H2S = '#DDA655';           // el H₂S, y nada más, va en ocre
  var VERDE = '#7FE0B0';         // la biopelícula, como en la isométrica
  var AGUA = '#8FB0CF';
  var LIBRO12 = 'ventiladores-compresores-y-vacio.html';

  /* ================= Formato ================= */
  function ppm(p) { return p >= 100 ? num(p, 0) : (p >= 10 ? num(p, 1) : num(p, 2)); }
  function pc(x) { var p = x * 100; return p >= 99.95 && p < 100 ? num(p, 2) : num(p, 1); }
  function gh(g) { return g >= 100 ? num(g, 0) : num(g, 1); }
  function so4(m) { return m >= 1000 ? un(m / 1000, 1, 'g/L') : un(m, m < 10 ? 1 : 0, 'mg/L'); }
  function kg(g) { return g >= 1000 ? un(g / 1000, g >= 1e5 ? 0 : 1, 'kg') : un(g, 0, 'g'); }
  function sgn(x, d) { return (x > 0.5 * Math.pow(10, -(d || 0)) ? '+' : '') + num(x, d || 0); }
  function hz(f) { return un(f, 1, 'Hz'); }
  function may(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function min(t) { return t.charAt(0).toLowerCase() + t.slice(1); }

  /* ================= Las gráficas en SVG ================= */
  function r1(x) { return Math.round(x * 10) / 10; }
  function E(tag, a, inner) { var s = '<' + tag; for (var k in a) if (a[k] != null && a[k] !== '') s += ' ' + k + '="' + a[k] + '"'; return s + '>' + (inner == null ? '' : inner) + '</' + tag + '>'; }
  function T(x, y, s, cls, anc, st) { return E('text', { x: r1(x), y: r1(y), class: cls || 'f-ts', 'text-anchor': anc, style: st }, esc(s)); }
  function LN(x1, y1, x2, y2, st) { return E('line', { x1: r1(x1), y1: r1(y1), x2: r1(x2), y2: r1(y2), style: st }); }
  function PA(d, st, extra) { var a = { d: d, style: 'fill:none;' + st }; if (extra) for (var k in extra) a[k] = extra[k]; return E('path', a); }
  function poly(arr) { return arr.map(function (p, i) { return (i ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1]); }).join(''); }
  function paso(range, n) { var raw = range / (n || 5), p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return (m < 1.5 ? 1 : (m < 3 ? 2 : (m < 7 ? 5 : 10))) * p; }
  function decLab(e) { return e === 0 ? '1' : (e === 1 ? '10' : (e === 2 ? '100' : (e === 3 ? num(1000, 0) : (e === -1 ? '0,1' : (e === -2 ? '0,01' : '10' + String(e).split('').map(function (c) { return { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }[c]; }).join('')))))); }
  function bonito(v) { var p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; }
  var AZUL = 'stroke:' + C.azul + ';stroke-width:2.6', TINTA = 'stroke:' + C.tinta + ';stroke-width:2', ROJO = 'stroke:' + C.alerta + ';stroke-width:1.5;stroke-dasharray:6 4';
  var GUIA = 'stroke:' + C.guia + ';stroke-width:1.1', TRAZO = 'stroke:' + C.tinta + ';stroke-width:1.8;stroke-dasharray:7 5';
  // unos ejes con su rejilla; o: x0 x1 y0 y1 xmin xmax ymin ymax (xlog, ylog) nx ny xlab ylab clip rejilla
  function ejes(o) {
    var out = E('rect', { x: o.x0, y: o.y0, width: o.x1 - o.x0, height: o.y1 - o.y0, fill: C.blanco });
    var fx = o.xlog ? Math.log10 : function (v) { return v; }, fy = o.ylog ? Math.log10 : function (v) { return v; };
    var ax = fx(o.xmin), bx = fx(o.xmax), ay = fy(o.ymin), by = fy(o.ymax);
    var X = function (v) { return o.x0 + (fx(v) - ax) / (bx - ax) * (o.x1 - o.x0); }, Y = function (v) { return o.y1 - (fy(v) - ay) / (by - ay) * (o.y1 - o.y0); };
    var rej = function (x1, y1, x2, y2, menor) { return o.rejilla === false ? '' : LN(x1, y1, x2, y2, 'stroke:' + (menor ? C.zona : C.rej) + ';stroke-width:1'); };
    var v, e, m, d;
    if (o.xlog) {
      for (e = Math.floor(ax); e <= Math.ceil(bx); e++) for (m = 1; m < 10; m++) {
        v = m * Math.pow(10, e); if (v < o.xmin * 0.999 || v > o.xmax * 1.001) continue;
        var xx = X(v); out += rej(xx, o.y0, xx, o.y1, m > 1);
        if (m === 1 || (bx - ax < 1.6 && (m === 2 || m === 5))) out += T(xx, o.y1 + 18, m === 1 ? decLab(e) : num(v, v < 1 ? (v < 0.1 ? 2 : 1) : 0), 'f-ts', 'middle');
      }
    } else {
      d = paso(o.xmax - o.xmin, o.nx || 6);
      for (v = Math.ceil(o.xmin / d - 1e-9) * d; v <= o.xmax + 1e-9; v += d) { var x2 = X(v); out += rej(x2, o.y0, x2, o.y1); out += T(x2, o.y1 + 18, num(v, d < 1 ? (d < 0.1 ? 2 : 1) : 0), 'f-ts', 'middle'); }
    }
    if (o.ylog) {
      for (e = Math.floor(ay); e <= Math.ceil(by); e++) for (m = 1; m < 10; m++) {
        v = m * Math.pow(10, e); if (v < o.ymin * 0.999 || v > o.ymax * 1.001) continue;
        var yy = Y(v); out += rej(o.x0, yy, o.x1, yy, m > 1); if (m === 1) out += T(o.x0 - 7, yy + 5, decLab(e), 'f-ts', 'end');
      }
    } else {
      d = paso(o.ymax - o.ymin, o.ny || 5);
      for (v = Math.ceil(o.ymin / d - 1e-9) * d; v <= o.ymax + 1e-9; v += d) { var y2 = Y(v); out += rej(o.x0, y2, o.x1, y2); out += T(o.x0 - 7, y2 + 5, num(v, d < 1 ? (d < 0.1 ? 2 : 1) : 0), 'f-ts', 'end'); }
    }
    out += E('rect', { x: o.x0, y: o.y0, width: o.x1 - o.x0, height: o.y1 - o.y0, style: 'fill:none;stroke:' + C.tinta + ';stroke-width:1.3' });
    if (o.clip) out += E('clipPath', { id: o.clip }, E('rect', { x: o.x0, y: o.y0, width: o.x1 - o.x0, height: o.y1 - o.y0 }));
    if (o.xlab) out += T((o.x0 + o.x1) / 2, o.y1 + 38, o.xlab, 'f-t', 'middle');
    if (o.ylab) { var yo = o.x0 - (o.ylabOff || 46), ym = (o.y0 + o.y1) / 2; out += E('text', { x: r1(yo), y: r1(ym), class: 'f-t', 'text-anchor': 'middle', transform: 'rotate(-90 ' + r1(yo) + ' ' + r1(ym) + ')' }, esc(o.ylab)); }
    return { svg: out, X: X, Y: Y, o: o };
  }
  function pto(x, y, r, col) { return E('circle', { cx: r1(x), cy: r1(y), r: r, style: 'fill:' + (col || C.azul) + ';stroke:#fff;stroke-width:2' }); }
  // la leyenda de una gráfica, en una fila: [[estilo de la línea, texto], …]
  function leyenda(x, y, items) {
    var out = '', cx = x;
    items.forEach(function (it) {
      if (it[0] === 'punto') out += E('circle', { cx: r1(cx + 9), cy: r1(y - 5), r: 4.5, style: 'fill:' + (it[2] || C.azul) + ';stroke:#fff;stroke-width:1.5' });
      else if (it[0] === 'cuadro') out += E('rect', { x: r1(cx + 3), y: r1(y - 11), width: 12, height: 12, style: 'fill:' + it[2] });
      else out += LN(cx, y - 5, cx + 18, y - 5, it[0]);
      out += T(cx + 24, y, it[1], 'f-ts');
      cx += 32 + it[1].length * 7.4;
    });
    return out;
  }
  // el punto del SVG bajo el puntero (el SVG va centrado y a escala, como en un viewBox con meet)
  function lector(svg, fn) {
    var mover = function (ev) {
      var b = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, k = Math.max(vb.width / b.width, vb.height / b.height);
      var ox = (b.width - vb.width / k) / 2, oy = (b.height - vb.height / k) / 2;
      fn(vb.x + (ev.clientX - b.left - ox) * k, vb.y + (ev.clientY - b.top - oy) * k);
    };
    svg.addEventListener('pointermove', mover); svg.addEventListener('pointerdown', mover);
  }
  // una figura en SVG que se dibuja entera con una cadena (las gráficas)
  function grafica(spec) {
    var dibujar = spec.dibujar;
    spec.tipo = 'svg';
    spec.montar = function (svg, X) { svg.classList.add('ec-ch'); this.g = D.el('g', {}, svg); this.cur = D.el('g', {}, svg); if (spec.leer) { var self = this; lector(svg, function (x, y) { self.cur.innerHTML = spec.leer.call(self, x, y, X.R()) || ''; }); } };
    spec.poner = function (r, modo, X) { this.g.innerHTML = dibujar.call(this, r, X); if (spec.leer) this.cur.innerHTML = spec.leer.call(this, null, null, r) || ''; };
    return spec;
  }
  function html(spec) {
    var llenar = spec.llenar;
    spec.tipo = 'html';
    spec.montar = function (div) { this.d = document.createElement('div'); this.d.className = 'ec-html'; div.appendChild(this.d); };
    spec.poner = function (r, modo, X) { var h = llenar.call(this, r, X); if (this.d.innerHTML !== h) this.d.innerHTML = h; };
    return spec;
  }

  /* ================= La planta en el tiempo: la corrida ================= */
  /* La corrida es una sola para las cinco escenas de la actividad: la mueve la figura principal de la escena en pantalla,
     con la pausa y la velocidad de su cabecera. Con movimiento reducido no corre en
     el tiempo: cada corrida se calcula entera y se muestra terminada. */
  var SCEN = M.SCEN;
  var VELS = [{ valor: 600, texto: '10 min/s' }, { valor: 3600, texto: '1 h/s' }, { valor: 21600, texto: '6 h/s' }];
  var RUN = { A: null, terminada: false, corridas: [], fig: null, pausada: false, vel: 3600, pintado: 0, rehacer: 0, vis: { ang: 0, gas: 0, bf: 0, water: 0, t: 0, els: null } };
  function corrida(e) { if (!RUN.A) nuevaCorrida(e || (XL._app ? XL._app.estado() : M.CASO)); return RUN.A; }
  function nuevaCorrida(e) {
    var A = M.plantNew({ f: e.af, K: PLANT.K[e.ductos], mode: e.modo, sp: e.sp, lim: e.lim, scen: e.carga });
    A.tags = {}; A.spSet = {}; A.fMin = null; A.fMax = null; A.yMax2 = 0;
    RUN.A = A; RUN.terminada = false; etiquetar();
    if (XL.reducido()) correrToda();
  }
  // lo que se cambia en los dos primeros minutos de la corrida cuenta como el punto de partida
  function etiquetar() {
    var A = RUN.A; if (!A) return;
    if (A.t < 120) { A.tags = {}; A.spSet = {}; A.fMin = null; A.fMax = null; }
    A.tags[A.mode === 'man' ? 'man' : (A.lim ? 'auto' : 'autonl')] = 1;
    A.tags[A.K === PLANT.K.dirty ? 'dirty' : 'clean'] = 1;
    if (A.mode === 'man') { A.fMin = A.fMin == null ? A.f : Math.min(A.fMin, A.f); A.fMax = A.fMax == null ? A.f : Math.max(A.fMax, A.f); }
    else A.spSet[A.sp] = 1;
  }
  function etiquetaCorrida() {
    var A = RUN.A, t = A.tags, n = (t.man ? 1 : 0) + (t.auto ? 1 : 0) + (t.autonl ? 1 : 0), s;
    if (n > 1) s = 'Mixta';
    else if (t.man) s = 'Manual, ' + (Math.abs(A.fMax - A.fMin) < 0.01 ? hz(A.fMin) : 'entre ' + num(A.fMin, 0) + ' y ' + un(A.fMax, 0, 'Hz'));
    else { var sp = Object.keys(A.spSet); s = 'Automático, ' + (sp.length === 1 ? un(+sp[0], 0, 'ppm') : 'varias consignas') + (t.autonl ? ', sin límite' : ''); }
    if (t.dirty) s += t.clean ? ', ductos limpios y sucios' : ', ductos sucios';
    return s;
  }
  function terminar() {
    RUN.terminada = true;
    var A = RUN.A, a = A.acc;
    RUN.corridas.unshift({ name: etiquetaCorrida(), scen: M.byId(SCEN, A.scen).name, leak: a.leak, hOver: a.hOver, carbon: a.carbon, kWh: a.kWh });
    if (RUN.corridas.length > 8) RUN.corridas.pop();
  }
  function correrToda() {
    var A = RUN.A, end = A.days * 86400;
    while (A.t < end - 1e-6) M.plantStep(A, Math.min(10, end - A.t));
    terminar();
  }
  // los cambios del estudiante llegan a la corrida en marcha; cambiar la carga la vuelve a empezar
  function aplicar(e) {
    var A = RUN.A;
    if (!A || e.carga !== A.scen) { nuevaCorrida(e); return; }
    var K = PLANT.K[e.ductos], hubo = false;
    if (e.modo !== A.mode) { if (e.modo === 'auto') { A.IH = A.f; A.IP = A.f; } else { A.f = e.af; A.cmd = 'man'; } A.mode = e.modo; hubo = true; }
    if (A.mode === 'man' && A.f !== e.af) { A.f = e.af; hubo = true; }
    if (A.sp !== e.sp) { A.sp = e.sp; hubo = true; }
    if (A.lim !== e.lim) { A.lim = e.lim; if (A.mode === 'auto') { A.IH = A.f; A.IP = A.f; } hubo = true; }
    if (A.K !== K) { A.K = K; hubo = true; }
    if (!hubo) return;
    etiquetar();
    // con movimiento reducido la corrida se vuelve a calcular entera con lo nuevo (después de que el estudiante suelte el control)
    if (XL.reducido()) { clearTimeout(RUN.rehacer); RUN.rehacer = setTimeout(function () { nuevaCorrida(e); if (XL._app) XL._app.repintar(); figurasAct('fijo'); }, 350); }
  }
  // al cambiar de modo, la frecuencia manual parte de la que traía el control automático
  function ajustar(e, k) {
    if (k === 'modo' && e.modo === 'man' && RUN.A && RUN.A.mode === 'auto') e.af = entre(Math.round(RUN.A.f * 2) / 2, PLANT.fmin, PLANT.fmax);
    // al cambiar la manera de fijar el ventilador se conserva el caudal que hay en pantalla
    if (k === 'fanMode' && XL._app) {
      var r = XL._app.R();
      if (e.fanMode === 'q') e.qset = Math.round(r.Q * 100) / 100; else e.f = entre(Math.round(r.f * 2) / 2, 15, 60);
    }
  }
  function avanzar(dt) {
    var A = RUN.A; if (!A || RUN.terminada || XL.reducido()) return;
    var end = A.days * 86400, n = Math.max(1, Math.ceil(dt / 10)), h = dt / n;
    for (var i = 0; i < n; i++) { M.plantStep(A, Math.min(h, end - A.t)); if (A.t >= end - 1e-6) { terminar(); break; } }
  }
  /* La pausa y la velocidad de la corrida van en la cabecera de la figura principal de La planta y de La corrida, como la
     barra de la corrida de 2026-20 iba solo en el diagrama; las otras escenas de la actividad la siguen moviendo con la
     pausa y la velocidad que el estudiante dejó. Al entrar a una de las dos, su cabecera toma las de la corrida. */
  function adoptar(X) {
    var f = X.figura;
    if (RUN.fig !== f && (f.pausada !== RUN.pausada || f.vel !== RUN.vel)) {
      f.pausada = RUN.pausada;
      if (f.ponerVel) f.ponerVel(RUN.vel); else f.vel = RUN.vel;
      if (f.ranura && f.ranura.pintarCab) f.ranura.pintarCab();
    }
    RUN.fig = f;
  }
  // dt llega en segundos reales (las velocidades { valor, texto } no lo multiplican; en pausa llega en cero): la corrida
  // avanza dt por los segundos de planta de cada segundo de la velocidad escogida
  function conducir(dt, X, mandos) {
    if (mandos) { if (RUN.fig !== X.figura) adoptar(X); RUN.pausada = X.pausada(); RUN.vel = X.velocidad(); }
    if (!RUN.pausada) avanzar(dt * (typeof RUN.vel === 'number' ? RUN.vel : 3600));
    var ahora = performance.now();
    if (ahora - RUN.pintado > 250) { RUN.pintado = ahora; X.app.repintar(); return true; }
    return false;
  }
  var ACT_FIGS = [];
  function figurasAct(modo) { ACT_FIGS.forEach(function (s) { if (s._X && s._X.figura && s._X.figura.estado === 'lista' && s._X.figura.activa) s._X.figura.poner(s._X.R(), modo); }); }
  function repetir() { nuevaCorrida(XL._app.estado()); RUN.pintado = 0; XL._app.repintar(); figurasAct('fijo'); }
  // las figuras de la actividad: la principal de cada escena mueve la corrida (papel 'mandos', con la pausa y la velocidad en
  // su cabecera, o 'motor', sin ellas); todas se redibujan cuatro veces por segundo
  function deActividad(spec, papel) {
    var poner = spec.poner, montar = spec.montar, mandos = papel === 'mandos';
    spec.montar = function (c, X) { spec._X = X; if (montar) montar.call(this, c, X); };
    spec.poner = function (r, modo, X) { spec._X = X; if (mandos && modo === 'entrar') adoptar(X); corrida(r.e); poner.call(this, r, modo, X); };
    var cuadro = spec.cuadro;
    spec.cuadro = function (dt, r, X) {
      var toca = papel ? conducir(dt, X, mandos) : (performance.now() - (this._t || 0) > 250);
      if (cuadro) cuadro.call(this, dt, r, X);
      if (toca) { this._t = performance.now(); poner.call(this, r, 'fijo', X); }
    };
    if (mandos) { spec.pausa = true; spec.velocidades = VELS; spec.velocidad = 3600; spec.repetir = repetir; spec.repetirTexto = 'Volver a correr'; spec.repetirReducido = true; }
    ACT_FIGS.push(spec);
    return spec;
  }
  function reloj(t) {
    var A = RUN.A, end = A.days * 86400;
    if (t >= end - 1) return 'fin del día ' + A.days;
    var d = Math.floor(t / 86400), s = t - d * 86400, h = Math.floor(s / 3600), m = Math.floor((s - h * 3600) / 60);
    return 'día ' + (d + 1) + ' · ' + (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }
  function modoTxt(A) { return A.mode === 'auto' ? 'automático, ' + (A.cmd === 'P' ? 'manda la presión' : A.cmd === 'max' ? 'en 60 Hz' : A.cmd === 'min' ? 'en 20 Hz' : 'manda el H₂S') : 'manual a ' + hz(A.f); }
  // quién manda en automático
  function quienManda(A) {
    var fuga = A.leakGh > 0.05;
    if (A.cmd === 'P') return 'Manda el <b>PIC-101</b>: para bajar el H₂S tendría que frenar más el ventilador y el tanque empezaría a botar gas. La salida queda en ' + un(A.yOut, 1, 'ppm') + '.';
    if (A.cmd === 'max') return 'El AIC-102 llevó el ventilador al máximo, <b>60 Hz</b>, y aun así salen ' + un(A.yOut, 1, 'ppm') + ', menos que la consigna.';
    if (A.cmd === 'min') return 'El AIC-102 frenó el ventilador hasta el mínimo, <b>20 Hz</b>, y salen ' + un(A.yOut, 1, 'ppm') + '.' + (fuga ? ' El tanque bota ' + un(A.leakGh, 0, 'g/h') + ' de H₂S.' : '');
    return 'Manda el <b>AIC-102</b>: mueve la frecuencia para que salgan ' + un(A.sp, 0, 'ppm') + '.' + (fuga ? ' Sin el límite de presión, el tanque bota ' + un(A.leakGh, 0, 'g/h') + ' de H₂S.' : '');
  }
  function infoActividad(r) {
    var e = r.e, A = corrida(e), sc = M.byId(SCEN, e.carga), h = '';
    if (RUN.pausada && !XL.reducido()) h += '<p>La corrida está en <b>pausa</b>: sígala desde la escena 1 o la 2.</p>';
    if (e.modo === 'auto') h += '<p>' + quienManda(A) + '</p>';
    else h += '<p>Usted fija la velocidad: N = ' + num(e.af / FAN.fnom, 2) + ' de la nominal, ' + un(UNOM * e.af / FAN.fnom, 0, 'r/min') + '. Con estos ductos el tanque queda en succión desde <b>' + hz(r.act.piso) + '</b>.</p>';
    h += '<p>' + sc.name + ': ' + min(sc.desc) + '</p>';
    h += '<p>' + (e.ductos === 'clean' ? 'Ductos y separadores con K = 900 Pa·s²/m⁶.' : 'Los separadores cargados de humedad y biomasa doblan la resistencia: K = ' + num(1800, 0) + ' Pa·s²/m⁶.') + '</p>';
    return h.replace(/<\/p><p>/g, '<br>').replace(/^<p>|<\/p>$/g, '');
  }

  /* ================= La planta en el tiempo: el diagrama ================= */
  /* El diagrama de la versión de 2026-20, con el mismo dibujo: arriba las casas vecinas, el tanque de aquietamiento con el
     biofiltro en su lazo, el D-101, el V-101 con su variador, el ecofiltro, el D-102, el carbón activado y la chimenea; abajo,
     alineada con cada equipo, la presión manométrica a lo largo del tren de gas. Es una isométrica para el armazón: se
     acerca con su acercamiento, que acepta el origen del viewBox. */
  var MUT = 'var(--muted-ink)';
  function TX(x, y, s, o) { o = o || {}; return E('text', { x: r1(x), y: r1(y), 'text-anchor': o.a, 'font-size': r1((o.fs || 11) * 1.3), 'font-weight': o.fw ? Math.min(o.fw, 650) : null, style: o.c ? 'fill:' + o.c : null }, esc(s)); }
  var A_HOUSES = [[214, 98, 22], [241, 101, 17], [266, 96, 24], [295, 100, 19], [321, 97, 22], [348, 102, 17]];
  var A_PZX = [232, 470, 556, 620, 670, 941], A_PZN = ['tanque', 'succión', 'descarga', 'base', 'tope', 'chimenea'];
  var A_Y0 = -4, A_H = 616;
  function plantaSvg() {
    var s = '', i, Mu = MUT;
    var duct = function (d, id, cls) { return '<path class="duct" d="' + d + '"/><path class="duct-in" d="' + d + '"/><path class="' + (cls || 'gasflow') + '"' + (id ? ' id="' + id + '"' : '') + ' d="' + d + '"/>'; };
    var inst = function (x, y, a, b, panel) { return '<circle class="inst" cx="' + x + '" cy="' + y + '" r="14"/>' + (panel ? '<line x1="' + (x - 14) + '" y1="' + y + '" x2="' + (x + 14) + '" y2="' + y + '" style="stroke:var(--ink);stroke-width:1"/>' : '') + '<text class="inst-t" x="' + x + '" y="' + (y - 3) + '">' + a + '</text><text class="inst-t" x="' + x + '" y="' + (y + 10) + '">' + b + '</text>'; };
    s += '<defs><linearGradient id="aBedG" x1="0" y1="1" x2="0" y2="0"><stop id="aBedG0" offset="0" stop-color="' + H2S + '" stop-opacity=".4"/><stop id="aBedG1" offset="1" stop-color="' + H2S + '" stop-opacity=".1"/></linearGradient>' +
      '<clipPath id="aBedC"><rect x="603" y="116" width="84" height="134"/></clipPath><clipPath id="aCarbC"><rect x="832" y="112" width="58" height="136"/></clipPath>' +
      '<marker id="aArr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8Z" style="fill:var(--ink)"/></marker>' +
      '<marker id="aArrG" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8Z" style="fill:var(--ok)"/></marker></defs>';
    s += '<rect class="chart-bg" x="0" y="' + A_Y0 + '" width="1000" height="' + A_H + '"/>';
    /* las casas vecinas */
    s += '<path class="hill" d="M150 106C196 76 250 70 296 86S372 96 404 82"/>';
    A_HOUSES.forEach(function (q) { var x = q[0], y = q[1], w = q[2], h = w * 0.78; s += '<path class="house" d="M' + (x - w / 2) + ' ' + y + 'V' + r1(y - h) + 'L' + x + ' ' + r1(y - h - w * 0.45) + 'L' + (x + w / 2) + ' ' + r1(y - h) + 'V' + y + 'Z"/><rect x="' + (x - 3) + '" y="' + (y - 8) + '" width="6" height="8" style="fill:var(--ink)"/>'; });
    s += TX(204, 40, 'Casas vecinas', { fs: 14, fw: 750 });
    s += '<g class="apuffs">'; for (i = 0; i < 10; i++) s += '<circle class="puff" r="4" cx="323" cy="160" opacity="0"/>'; s += '</g>';
    /* el biofiltro, en su lazo */
    s += duct('M120 196H95', null, 'bfflow') + duct('M95 254H120', null, 'bfflow');
    s += '<rect class="wall" x="22" y="186" width="73" height="110" rx="4" style="stroke-width:1.8"/>';
    for (i = 0; i < 26; i++) s += '<circle cx="' + (30 + (i * 37) % 58) + '" cy="' + (232 + (i * 23) % 26) + '" r="1.6" style="fill:var(--n400)"/>';
    s += TX(58.5, 206, 'B-101', { a: 'middle', fs: 11.5, fw: 750 }) + TX(58.5, 221, 'biofiltro', { a: 'middle', fs: 10.5, c: Mu });
    s += TX(58.5, 276, 'lazo', { a: 'middle', fs: 10.5, c: Mu }) + TX(58.5, 289, 'interno', { a: 'middle', fs: 10.5, c: Mu });
    /* el tanque de aquietamiento */
    s += '<rect class="wall" x="120" y="175" width="225" height="170"/>';
    s += '<rect id="aTankGas" x="121.2" y="176.2" width="222.6" height="93.6" style="fill:' + H2S + ';fill-opacity:.2"/>';
    s += '<rect class="water" x="121.2" y="270" width="222.6" height="73.8"/>';
    s += '<path class="wflow" d="M126 294H340"/><path class="wflow" d="M126 322H340"/>';
    s += '<g class="abubs">'; for (i = 0; i < 7; i++) s += '<circle class="bub" r="2.2" cx="' + (140 + i * 29) + '" cy="330"/>'; s += '</g>';
    s += '<rect class="wall" x="310" y="166" width="26" height="9" style="stroke-width:1.6"/>';
    s += TX(132, 195, 'TA-101', { fs: 12, fw: 750 }) + TX(132, 210, 'tanque de aquietamiento', { fs: 11, c: Mu });
    s += '<path d="M97 318H117" style="stroke:var(--ink);stroke-width:1.6;fill:none" marker-end="url(#aArr)"/><path d="M345 318H364" style="stroke:var(--ink);stroke-width:1.6;fill:none" marker-end="url(#aArr)"/>';
    s += '<g id="aAir"><path class="air" d="M317 136V158" marker-end="url(#aArrG)"/><path class="air" d="M329 136V158" marker-end="url(#aArrG)"/><text class="air-t" x="323" y="129" text-anchor="middle">entra aire</text></g>';
    /* instrumentos del tanque */
    s += '<path d="M170 175V154" style="stroke:var(--ink);stroke-width:1.3"/>' + inst(170, 140, 'AIT', '101') + '<text class="rd" id="aRdIn" x="190" y="145"></text>';
    s += '<path d="M345 186H372V164" style="stroke:var(--ink);stroke-width:1.3;fill:none"/>' + inst(372, 150, 'PIT', '101') + '<text class="rd" id="aRdP" x="392" y="155"></text>';
    /* D-101, V-101 y el variador */
    s += duct('M345 205H392') + duct('M426 240H462V290H486') + duct('M556 270H600');
    s += '<rect class="wall" x="392" y="182" width="34" height="80" rx="10"/>';
    for (i = 0; i < 4; i++) s += '<path d="M' + (397 + i * 7) + ' 196L' + (400 + i * 7) + ' 204L' + (397 + i * 7) + ' 212L' + (400 + i * 7) + ' 220L' + (397 + i * 7) + ' 228L' + (400 + i * 7) + ' 236L' + (397 + i * 7) + ' 244L' + (400 + i * 7) + ' 252" style="stroke:var(--n500);stroke-width:1;fill:none"/>';
    s += TX(409, 278, 'D-101', { a: 'middle', fs: 11.5, fw: 750 }) + TX(409, 292, 'separador', { a: 'middle', fs: 10.5, c: Mu });
    s += '<rect class="wall" x="516" y="256" width="40" height="28"/>';
    s += '<circle class="wall" cx="520" cy="290" r="34"/>';
    s += '<g id="aRot">';
    for (i = 0; i < 7; i++) { var a = i * 2 * Math.PI / 7, c = Math.cos(a), si = Math.sin(a), c2 = Math.cos(a + 0.55), s2 = Math.sin(a + 0.55); s += '<path d="M' + r1(520 + 8 * c) + ' ' + r1(290 + 8 * si) + 'Q' + r1(520 + 20 * c2) + ' ' + r1(290 + 20 * s2) + ' ' + r1(520 + 28 * Math.cos(a + 0.9)) + ' ' + r1(290 + 28 * Math.sin(a + 0.9)) + '" style="stroke:var(--ink);stroke-width:2.4;fill:none;stroke-linecap:round"/>'; }
    s += '<circle cx="520" cy="290" r="7" style="fill:var(--ink)"/></g>';
    s += '<path d="M520 324V328" style="stroke:var(--ink);stroke-width:3"/><rect class="wall" x="503" y="328" width="34" height="20" rx="2" style="stroke-width:1.8"/>' + TX(520, 343, 'M', { a: 'middle', fs: 12, fw: 800 });
    s += '<text class="rd" id="aRdkW" x="545" y="343"></text>';
    s += '<text class="rd" id="aRdDp" x="520" y="224" text-anchor="middle"></text><text class="rd" id="aRdQ" x="520" y="243" text-anchor="middle"></text>';
    s += '<path d="M472 338H503" style="stroke:var(--ink);stroke-width:1.3"/><rect class="wall" x="398" y="316" width="74" height="32" rx="2" style="stroke-width:1.6"/>';
    s += TX(435, 328, 'SIC-101', { a: 'middle', fs: 10, fw: 700 }) + '<text class="rd" id="aRdF" x="435" y="344" text-anchor="middle"></text>';
    /* el ecofiltro */
    s += duct('M645 72V50H783V58') + duct('M783 128V150H830') + duct('M892 130H930');
    s += '<rect class="wall" x="600" y="72" width="90" height="273" rx="10"/>';
    s += '<rect x="603" y="116" width="84" height="134" style="fill:url(#aBedG)"/>';
    s += '<g clip-path="url(#aBedC)">'; for (i = -8; i < 12; i++) s += '<path d="M' + (603 + i * 12) + ' 250L' + (603 + i * 12 + 134) + ' 116" style="stroke:var(--n400);stroke-width:.8"/><path d="M' + (603 + i * 12) + ' 116L' + (603 + i * 12 + 134) + ' 250" style="stroke:var(--n400);stroke-width:.8"/>'; s += '</g>';
    s += '<rect x="603" y="116" width="84" height="134" style="fill:none;stroke:var(--ink);stroke-width:1.2"/>';
    s += '<path d="M612 100H678" style="stroke:var(--ink);stroke-width:2"/>';
    for (i = 0; i < 5; i++) s += '<path d="M' + (618 + i * 13.5) + ' 100L' + (613 + i * 13.5) + ' 110M' + (618 + i * 13.5) + ' 100L' + (623 + i * 13.5) + ' 110" style="stroke:' + AGUA + ';stroke-width:1.4"/>';
    s += '<rect class="water" x="601.2" y="312" width="87.6" height="31.8"/>';
    s += TX(645, 92, 'riego', { a: 'middle', fs: 10.5, c: Mu }) + TX(645, 186, 'lecho', { a: 'middle', fs: 11, fw: 650 });
    /* D-102, carbón activado y chimenea */
    s += '<rect class="wall" x="768" y="58" width="30" height="70" rx="9"/>';
    for (i = 0; i < 3; i++) s += '<path d="M' + (774 + i * 7) + ' 68L' + (777 + i * 7) + ' 76L' + (774 + i * 7) + ' 84L' + (777 + i * 7) + ' 92L' + (774 + i * 7) + ' 100L' + (777 + i * 7) + ' 108L' + (774 + i * 7) + ' 116" style="stroke:var(--n500);stroke-width:1;fill:none"/>';
    s += TX(806, 80, 'D-102', { fs: 11.5, fw: 750 }) + TX(806, 94, 'separador', { fs: 10.5, c: Mu });
    s += '<rect class="wall" x="830" y="110" width="62" height="140" rx="6"/>';
    s += '<g clip-path="url(#aCarbC)">'; for (i = 0; i < 90; i++) s += '<circle cx="' + (834 + (i * 13) % 56) + '" cy="' + (200 + (i * 7) % 46) + '" r="2" style="fill:var(--n500)"/>'; s += '</g>';
    s += TX(861, 150, 'carbón', { a: 'middle', fs: 10.5, fw: 650 }) + TX(861, 164, 'activado', { a: 'middle', fs: 10.5, fw: 650 });
    s += '<rect class="wall" x="930" y="26" width="22" height="319"/>';
    s += '<g class="asmoke">'; for (i = 0; i < 4; i++) s += '<circle class="smoke" r="5" cx="941" cy="20" opacity="0"/>'; s += '</g>';
    /* instrumentos y control: el lazo automático solo se dibuja cuando existe */
    s += '<path d="M735 78V50" style="stroke:var(--ink);stroke-width:1.3"/>' + inst(735, 92, 'AIT', '102') + '<text class="rd" id="aRdOut" x="735" y="126" text-anchor="middle"></text>';
    s += '<g id="aCtlH"><path class="sig" d="M735 106V266"/><path class="sig" d="M735 294V412H452"/>' + inst(735, 280, 'AIC', '102', true) + '<text class="rd" id="aRdSP" x="753" y="285" style="font-size:14px"></text></g>';
    s += '<g id="aCtlP"><path class="sig" d="M372 186V398"/><path class="sig" d="M386 412H428"/>' + inst(372, 412, 'PIC', '101', true) + '<text class="rd" x="352" y="417" text-anchor="end" style="font-size:14px">−50 Pa</text></g>';
    s += '<g id="aCtlS"><path class="sig" d="M440 400V348"/><rect class="inst" x="428" y="400" width="24" height="24" rx="1"/><text class="inst-t" x="440" y="416" style="font-size:13px">&gt;</text></g>';
    /* suelo y rótulos */
    s += '<path d="M0 349H1000" style="stroke:var(--n400);stroke-width:1.2"/>';
    s += TX(122, 368, 'agua de un río contaminado,', { fs: 11, c: Mu }) + TX(122, 383, 'después de las turbinas', { fs: 11, c: Mu });
    s += TX(520, 368, 'V-101', { a: 'middle', fs: 11.5, fw: 750 }) + TX(520, 383, 'ventilador', { a: 'middle', fs: 10.5, c: Mu });
    s += TX(645, 368, 'E-101', { a: 'middle', fs: 11.5, fw: 750 }) + TX(645, 383, 'ecofiltro', { a: 'middle', fs: 10.5, c: Mu });
    s += TX(861, 368, 'adsorción', { a: 'middle', fs: 10.5, c: Mu }) + TX(941, 368, 'chimenea', { a: 'middle', fs: 10.5, c: Mu });
    /* la presión a lo largo del tren, alineada con cada equipo */
    s += '<rect class="pz-band" x="0" y="436" width="1000" height="172"/>';
    s += TX(14, 460, 'Presión manométrica a lo largo del tren de gas', { fs: 12.5, fw: 750 });
    s += '<path class="pz-zero" id="aPzZero" d="M0 520H1000"/><text class="rd" id="aPzZeroL" x="14" y="515" style="font-size:13px;font-weight:400;fill:var(--muted-ink)">atmosférica</text>';
    s += '<path class="pz-line" id="aPzLine" d=""/><path class="pz-fan" id="aPzFan" d=""/>';
    for (i = 0; i < 6; i++) s += '<circle id="aPzD' + i + '" r="4.5" cx="' + A_PZX[i] + '" cy="520" style="fill:var(--ink);stroke:var(--paper);stroke-width:2"/><text class="rd" id="aPzL' + i + '" x="' + A_PZX[i] + '" y="510" text-anchor="middle" style="font-size:14px"></text>' + TX(A_PZX[i], 603, A_PZN[i], { a: 'middle', fs: 10.5, c: Mu });
    return s;
  }
  function aEls(id) { var a = document.getElementById(id); return a ? [a] : []; }
  function aTxt(id, v) { aEls(id).forEach(function (el) { if (el.textContent !== v) el.textContent = v; }); }
  function aCls(id, c, on) { aEls(id).forEach(function (el) { el.classList.toggle(c, !!on); }); }
  function aAttr(id, k, v) { aEls(id).forEach(function (el) { el.setAttribute(k, v); }); }
  /* lo que se mueve: el rodete, el gas por los ductos, el agua, las burbujas, las fugas y la chimenea */
  function plantaAnima(svg, dt) {
    var A = RUN.A, aVis = RUN.vis; if (!A) return;
    var h = A.h, k = dt;
    aVis.t += k; aVis.ang = (aVis.ang + k * A.f / 60 * 330) % 360; aVis.gas -= k * h.Q * 30; aVis.bf -= k * 30; aVis.water -= k * 26;
    aAttr('aRot', 'transform', 'rotate(' + r1(aVis.ang) + ' 520 290)');
    if (!aVis.els) { var q = function (s) { return Array.prototype.slice.call(svg.querySelectorAll(s)); }; aVis.els = { gas: q('.gasflow'), bf: q('.bfflow'), w: q('.wflow'), bub: q('.abubs circle'), puff: q('.apuffs circle'), smoke: q('.asmoke circle') }; }
    var V = aVis.els, nb = V.bub.length, np = V.puff.length, ns = V.smoke.length;
    V.gas.forEach(function (p) { p.style.strokeDashoffset = r1(aVis.gas); });
    V.bf.forEach(function (p) { p.style.strokeDashoffset = r1(aVis.bf); });
    V.w.forEach(function (p) { p.style.strokeDashoffset = r1(aVis.water); });
    V.bub.forEach(function (c, j) { var i = j % nb, u = ((aVis.t * 0.5 + i * 0.37) % 1); c.setAttribute('cy', r1(340 - u * 68)); c.setAttribute('opacity', r1(0.85 * (1 - u))); });
    var lk = entre(A.leakGh / 150, 0, 1);
    V.puff.forEach(function (c, j) {
      var i = j % np, u = ((aVis.t * 0.32 + i / 10) % 1), x = 323 - u * 40 + Math.sin(u * 7 + i) * 9 * u, y = 162 - u * 72;
      c.setAttribute('cx', r1(x)); c.setAttribute('cy', r1(y)); c.setAttribute('r', r1(3 + u * 6)); c.setAttribute('opacity', r1(lk * 0.75 * (1 - u * 0.7)));
    });
    var sm = entre(A.carbonGh / 60, 0.15, 0.6);
    V.smoke.forEach(function (c, j) { var i = j % ns, u = ((aVis.t * 0.25 + i / 4) % 1); c.setAttribute('cy', r1(22 - u * 18)); c.setAttribute('cx', r1(941 + u * 10)); c.setAttribute('r', r1(4 + u * 5)); c.setAttribute('opacity', r1(sm * (1 - u))); });
  }
  function aTint(ppmv) { return entre(Math.log10(Math.max(ppmv, 1)) / Math.log10(700), 0, 1) * 0.55 + 0.04; }
  function plantaVive() {
    var A = RUN.A, h = A.h, auto = A.mode === 'auto';
    aEls('aTankGas').forEach(function (el) { el.style.fillOpacity = r1(aTint(A.cin) * 100) / 100; });
    aAttr('aBedG0', 'stop-opacity', r1(aTint(A.cin) * 100) / 100); aAttr('aBedG1', 'stop-opacity', r1(aTint(A.cout) * 100) / 100);
    aTxt('aRdIn', ppm(A.yIn) + NB + 'ppm'); aTxt('aRdOut', ppm(A.yOut) + NB + 'ppm'); aCls('aRdOut', 'bad', A.yOut > CRIT);
    aTxt('aRdP', sgn(h.dP) + NB + 'Pa'); aCls('aRdP', 'bad', h.dP > 0.5); aCls('aRdP', 'good', h.dP <= 0.5);
    aTxt('aRdF', hz(A.f)); aTxt('aRdkW', un(h.kW, 1, 'kW'));
    aTxt('aRdDp', 'Δp ' + un(h.dPfan, 0, 'Pa')); aTxt('aRdQ', un(h.Q, 2, 'm³/s'));
    aTxt('aRdSP', 'consigna ' + un(A.sp, 0, 'ppm'));
    aEls('aAir').forEach(function (el) { el.style.display = h.dP < -5 ? '' : 'none'; });
    var on = function (id, st) { aEls(id).forEach(function (g) { g.style.display = st === 0 ? 'none' : ''; g.classList.toggle('ctl-on', st === 2); }); };
    on('aCtlH', !auto ? 0 : (A.cmd === 'H' || A.cmd === 'max' || A.cmd === 'min' ? 2 : 1));
    on('aCtlP', !auto || !A.lim ? 0 : (A.cmd === 'P' ? 2 : 1));
    on('aCtlS', !auto || !A.lim ? 0 : 1);
    /* la presión a lo largo del tren */
    var n = h.nodes, mn = Math.min.apply(null, n), mx = Math.max.apply(null, n);
    var lo = -Math.max(600, bonito(Math.max(1, -mn) * 1.2)), hi = Math.max(1500, bonito(Math.max(1, mx) * 1.15));
    var Y = function (p) { return 586 - (p - lo) / (hi - lo) * 100; };
    aAttr('aPzZero', 'd', 'M0 ' + r1(Y(0)) + 'H1000'); aAttr('aPzZeroL', 'y', r1(Y(0) - 5));
    aAttr('aPzLine', 'd', n.map(function (p, i) { return (i ? 'L' : 'M') + A_PZX[i] + ' ' + r1(Y(p)); }).join(''));
    aAttr('aPzFan', 'd', 'M' + A_PZX[1] + ' ' + r1(Y(n[1])) + 'L' + A_PZX[2] + ' ' + r1(Y(n[2])));
    n.forEach(function (p, i) {
      aAttr('aPzD' + i, 'cy', r1(Y(p)));
      aEls('aPzD' + i).forEach(function (el) { el.style.fill = i === 0 ? (p > 0.5 ? 'var(--redline)' : 'var(--ok)') : (i === 1 || i === 2 ? 'var(--hl)' : 'var(--ink)'); });
      var below = i === 1, y = below ? Y(p) + 18 : Y(p) - 9;
      aAttr('aPzL' + i, 'y', r1(entre(y, 474, 592)));
      aTxt('aPzL' + i, sgn(p) + (i === 0 ? NB + 'Pa' : ''));
      aCls('aPzL' + i, 'bad', i === 0 && p > 0.5); aCls('aPzL' + i, 'good', i === 0 && p <= 0.5);
    });
  }
  // la plantilla del diagrama, para que el armazón lo ponga como una isométrica con su acercamiento
  (function () {
    var t = document.createElement('template');
    t.id = 'fig-planta';
    t.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ' + A_Y0 + ' 1000 ' + A_H + '">' + plantaSvg() + '</svg>';
    document.body.appendChild(t);
  })();
  var PLANTA = deActividad({
    etiqueta: 'Diagrama', titulo: 'La planta', tipo: 'iso', plantilla: 'fig-planta', clase: 'ec-planta', vista: [1000, A_H], origen: [0, A_Y0],
    // en el celular el recuadro es más alto que el dibujo: arriba queda el lugar de los botones del acercamiento
    proporcionCel: [1000, 860],
    alt: 'Diagrama de la planta: las casas vecinas, el tanque de aquietamiento con el biofiltro en su lazo, el separador de gotas D-101, el ventilador V-101 con su variador, el ecofiltro E-101, el separador de gotas D-102, el carbón activado y la chimenea, con sus instrumentos y el lazo de control; abajo, la presión manométrica a lo largo del tren de gas. Las lecturas cambian con la corrida.',
    montar: function (slot, X) { RUN.vis.els = null; this.svg = X.svg; },
    poner: function (r, modo, X) {
      plantaVive();
      if (modo !== 'fijo' || !this.anim) plantaAnima(this.svg, 0);
    },
    cuadro: function (dt, r, X) { this.anim = true; plantaAnima(this.svg, RUN.terminada || X.reducido() ? 0 : dt); }
  }, 'mandos');

  /* La actividad, como otra vista de la misma ranura: lo que cuenta la planta, lo que se pide en clase y de dónde sale el modelo */
  var ACTIVIDAD = {
    etiqueta: 'La actividad', titulo: 'La actividad', tipo: 'html',
    alt: 'El texto de la actividad de clase: la planta, siete preguntas para resolver con la corrida y de dónde sale el modelo.',
    montar: function (div) {
      var d = document.createElement('div'); d.className = 'ec-html ec-act'; div.appendChild(d);
      d.innerHTML = '<h4>La planta</h4><p>Una central hidroeléctrica colombiana genera energía con el agua de un río contaminado. Al frenarse en el tanque de aquietamiento, esa agua suelta sulfuro de hidrógeno (H₂S), un gas tóxico con olor a huevo podrido, y la planta lo trata antes de botarlo. El ventilador V-101 saca el gas del tanque y lo empuja por el ecofiltro, donde una biopelícula de bacterias oxida el H₂S, y por el carbón activado antes de la chimenea. Si el tanque se presuriza, el gas sale sin tratar por sus rendijas hacia las casas vecinas. Usted opera la planta con el modelo dinámico que construyó Jesús Rafael Acevedo Mastrogiacomo en su maestría, a partir de los datos de una planta real.</p>' +
        '<h4>Para la actividad</h4><ol>' + [
          'Con los ductos limpios y en manual, busque la frecuencia más baja con la que el tanque no bota gas. Compruébela con el balance de energía mecánica y con la curva del ventilador (escena 3, Las presiones).',
          'Ensucie los ductos y los separadores. ¿Qué les pasa al caudal, a la presión del tanque y a la potencia? ¿Hasta dónde tiene que subir la frecuencia para que el tanque vuelva a quedar en succión?',
          'Corra la semana típica en manual y después en automático, con la consigna en 20 ppm. Compare en la escena 5, El balance, las fugas, las horas por encima de 20 ppm, el H₂S que llega al carbón y la energía. ¿Por qué el control acelera el ventilador en las madrugadas?',
          'Mire la escena 4, La remoción y la carga, mientras corre la temporada seca. ¿Por qué la remoción cae cuando llega más H₂S, y por qué no cae en la misma proporción?',
          'Apague el límite de presión y corra la temporada seca. ¿A dónde va el H₂S que deja de pasar por el ecofiltro?',
          'Con la frecuencia fija, ajuste una recta a la salida contra la entrada de la semana típica (escena 4). ¿Qué tan bien ajusta? Compare en la escena 2, La corrida, la remoción cuando llegan unos 50 ppm y cuando llegan más de 300: ¿la relación es lineal?',
          'En «¿Cómo se calcula?» de la escena 2 están los tiempos de la planta. ¿Por qué el H₂S que llega al ecofiltro se demora en seguir a la carga, y por qué la salida responde casi al instante? ¿En qué casos dejaría de valer esa aproximación, por ejemplo después de días sin carga?'
        ].map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol>' +
        '<h4>De dónde sale el modelo</h4><p class="ec-supuestos">' + SUPUESTOS_ACT + '</p>';
    }
  };
  var SUPUESTOS_ACT = 'La planta es la de la tesis de maestría de Jesús Rafael Acevedo Mastrogiacomo (Universidad de los Andes, 2026), con sus parámetros nominales: el desprendimiento de gas, las rendijas del tanque, el lazo del biofiltro, la curva del ventilador y la resistencia de los ductos. El ecofiltro, su riego y su biopelícula son los de la operación de referencia de la segunda parte, calibrados para reproducir la curva de salida contra entrada de la tesis. La carga de H₂S es sintética, pero sigue lo que registró la planta en el tanque de aquietamiento: casi siempre baja, con media cercana a 103 ppm, y episodios que llegaron a unos 710 ppm en la temporada seca de 2023. Hoy el V-101 no tiene variador de frecuencia; la actividad supone uno, con ' + num(UNOM, 0) + ' r/min a 60 Hz. El reparto de K entre la succión y la descarga (40 % antes del ventilador) es un supuesto para dibujar las presiones. El ecofiltro va en estado cuasiestacionario y con la biopelícula de actividad constante, como en la tesis: el gas cruza el lecho en segundos y el líquido en minutos, mucho menos que lo que tarda en cambiar la carga.';

  /* ================= La planta en el tiempo: las tendencias ================= */
  var VT = CEL ? [400, 730] : [820, 410];
  var TENDENCIAS = deActividad(grafica({
    titulo: 'Lo que va pasando', ancha: true, vista: VT,
    alt: 'Tendencias de la corrida, una debajo de la otra contra el tiempo: el H₂S que llega al ecofiltro, el H₂S a la salida con el criterio de 20 ppm, la remoción, la frecuencia del ventilador con el piso de la succión y la presión del tanque con la atmosférica.',
    dibujar: function () {
      var A = RUN.A, W = VT[0], H = VT[1], narrow = CEL, out = '';
      var x0 = narrow ? 52 : 62, x1 = W - 12, top = 28, gap = narrow ? 40 : 30, nP = 5;
      var ph = (H - top - (nP - 1) * gap - (narrow ? 60 : 30)) / nP;
      var Hh = A.days * 24, X = function (t) { return x0 + t / Hh * (x1 - x0); }, log = A.log;
      var serMax = Math.max.apply(null, A.ser);
      var mxIn = bonito(Math.max(serMax * 1.12, 100)), mxOut = bonito(Math.max(CRIT * 2, A.sp * 1.5, A.yMax2 || 0));
      log.forEach(function (q) { if (q[2] * 1.1 > mxOut) mxOut = bonito(q[2] * 1.1); if (q[1] * 1.05 > mxIn) mxIn = bonito(q[1] * 1.05); });
      A.yMax2 = Math.max(A.yMax2 || 0, mxOut);
      var P = [
        { t: 'H₂S que llega al ecofiltro, ppm', lo: 0, hi: mxIn, i: 1, col: H2S },
        { t: 'H₂S a la salida del ecofiltro, ppm', lo: 0, hi: mxOut, i: 2, col: C.tinta },
        { t: 'Remoción del ecofiltro, %', lo: 30, hi: 90, i: 9, col: C.sec },
        { t: 'Frecuencia del V-101, Hz', lo: 20, hi: 60, i: 3, col: C.azul },
        { t: 'Presión del tanque, Pa', lo: -600, hi: 500, i: 4, col: C.tinta }
      ];
      var auto = A.tags && (A.tags.auto || A.tags.autonl);
      var nota = auto ? 'franja sobre la frecuencia: azul, manda el H₂S; gris, manda la presión' : 'una muestra cada 5 min';
      if (narrow) out += T(x0, H - 6, auto ? 'franja: azul, manda el H₂S; gris, la presión' : nota, 'f-ts'); else out += T(x1, 16, nota, 'f-ts', 'end');
      P.forEach(function (p, k) {
        var y0 = top + k * (ph + gap), y1 = y0 + ph, Y = function (v) { return y1 - (entre(v, p.lo, p.hi) - p.lo) / (p.hi - p.lo) * ph; };
        out += E('rect', { x: x0, y: y0, width: x1 - x0, height: ph, fill: C.blanco });
        var st = paso(p.hi - p.lo, 2.5);
        for (var v = Math.ceil(p.lo / st) * st; v <= p.hi + 1e-9; v += st) { out += LN(x0, Y(v), x1, Y(v), 'stroke:' + C.rej + ';stroke-width:1'); out += T(x0 - 6, Y(v) + 5, num(v, 0), 'f-ts', 'end'); }
        var step = A.days > 1 ? 24 : 3;
        for (var t = step; t < Hh; t += step) out += LN(X(t), y0, X(t), y1, 'stroke:' + C.rej + ';stroke-width:1');
        out += T(x0, y0 - 7, p.t, 'f-tag');
        if (p.i === 2) { out += LN(x0, Y(CRIT), x1, Y(CRIT), ROJO) + T(x1 - 4, Y(CRIT) - 5, CRIT + NB + 'ppm', 'f-ts f-alerta', 'end'); if (A.mode === 'auto' && Math.abs(A.sp - CRIT) > 0.5) out += LN(x0, Y(A.sp), x1, Y(A.sp), 'stroke:' + C.azul + ';stroke-width:1.3;stroke-dasharray:3 3'); }
        if (p.i === 3) { var fl = M.floorF(A.K); out += E('rect', { x: x0, y: r1(Y(fl)), width: x1 - x0, height: r1(Y(p.lo) - Y(fl)), style: 'fill:' + C.alerta + ';opacity:.07' }) + LN(x0, Y(fl), x1, Y(fl), ROJO) + T(x1 - 4, Y(fl) + 16, 'por debajo de ' + hz(fl) + ' el tanque bota gas', 'f-ts f-alerta', 'end'); }
        if (p.i === 4) { out += E('rect', { x: x0, y: r1(Y(p.hi)), width: x1 - x0, height: r1(Y(0) - Y(p.hi)), style: 'fill:' + C.alerta + ';opacity:.07' }) + LN(x0, Y(0), x1, Y(0), 'stroke:' + C.tinta + ';stroke-width:1.2') + T(x1 - 4, Y(0) - 5, narrow ? 'arriba, el gas sale' : 'atmosférica: arriba, el gas sale del tanque', 'f-ts f-alerta', 'end'); }
        if (log.length > 1) {
          var d = '';
          for (var j = 0; j < log.length; j++) d += (j ? 'L' : 'M') + r1(X(log[j][0])) + ' ' + r1(Y(log[j][p.i]));
          out += PA(d, 'stroke:' + p.col + ';stroke-width:' + (p.i === 4 ? 1.7 : 2) + ';stroke-linejoin:round');
          if (p.i === 4) { var dd = ''; for (j = 0; j < log.length; j++) if (log[j][4] > 0.5) dd += 'M' + r1(X(log[j][0])) + ' ' + r1(Y(0)) + 'V' + r1(Y(log[j][4])); if (dd) out += PA(dd, 'stroke:' + C.alerta + ';stroke-width:2;opacity:.6'); }
          if (p.i === 3 && auto) {
            var cur = null, from = 0, band = '';
            var flush = function (to) { if (cur === 'P' || cur === 'H' || cur === 'max' || cur === 'min') band += E('rect', { x: r1(X(from)), y: y0, width: Math.max(0.5, r1(X(to) - X(from))), height: 5, style: 'fill:' + (cur === 'P' ? C.sec : cur === 'H' ? C.azul : C.borde) }); };
            for (j = 0; j < log.length; j++) { if (log[j][7] !== cur) { flush(log[j][0]); cur = log[j][7]; from = log[j][0]; } }
            flush(log[log.length - 1][0]); out += band;
          }
        }
        out += E('rect', { x: x0, y: y0, width: x1 - x0, height: ph, style: 'fill:none;stroke:' + C.tinta + ';stroke-width:1.2' });
      });
      var yb = top + nP * ph + (nP - 1) * gap;
      if (A.days > 1) for (var d2 = 0; d2 < A.days; d2++) out += T(X(d2 * 24 + 12), yb + 20, (narrow ? 'd' : 'día ') + (d2 + 1), 'f-ts', 'middle');
      else for (var hh = 0; hh <= 24; hh += 6) out += T(X(hh), yb + 20, hh + NB + 'h', 'f-ts', 'middle');
      var xn = X(Math.min(A.t / 3600, Hh));
      out += LN(xn, top - 2, xn, yb, 'stroke:' + C.tinta + ';stroke-width:1;opacity:.45');
      return out;
    }
  }), 'mandos');

  /* ================= La planta en el tiempo: las presiones ================= */
  var A_NODES = [['tanque', 'TA-101'], ['succión', 'V-101'], ['descarga', 'V-101'], ['base', 'E-101'], ['tope', 'E-101'], ['salida', 'chimenea']];
  var PRESION = deActividad(grafica({
    titulo: 'La presión a lo largo del tren', ancha: true, vista: [440, 400],
    alt: 'La presión manométrica en seis puntos del tren de gas: el tanque, la succión y la descarga del V-101, la base y el tope del ecofiltro y la salida de la chimenea, con lo que sube el ventilador y lo que cae en cada tramo.',
    dibujar: function () {
      var A = RUN.A, h = A.h, n = h.nodes, K = A.K, s = PLANT.split, Q = h.Q;
      var x0 = 64, x1 = 428, y0 = 22, y1 = 318;
      var lo = -Math.max(600, bonito(Math.max(1, -Math.min.apply(null, n)) * 1.15)), hi = Math.max(2000, bonito(Math.max(1, Math.max.apply(null, n)) * 1.15));
      var X = function (i) { return x0 + 22 + i * (x1 - x0 - 44) / 5; }, Y = function (v) { return y1 - (v - lo) / (hi - lo) * (y1 - y0); };
      var out = E('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, fill: C.blanco });
      var st = paso(hi - lo, 5);
      for (var v = Math.ceil(lo / st) * st; v <= hi + 1e-9; v += st) { out += LN(x0, Y(v), x1, Y(v), 'stroke:' + C.rej + ';stroke-width:1'); out += T(x0 - 6, Y(v) + 5, num(v, 0), 'f-ts', 'end'); }
      out += LN(x0, Y(0), x1, Y(0), 'stroke:' + C.tinta + ';stroke-width:1.3;stroke-dasharray:5 3') + T(x1 - 6, Y(0) + 18, 'atmosférica, 82,6' + NB + 'kPa', 'f-ts', 'end');
      var segs = [[0, 1, -s[0] * K * Q * Q], [1, 2, h.dPfan], [2, 3, -s[1] * K * Q * Q], [3, 4, -h.bed], [4, 5, -s[2] * K * Q * Q]];
      segs.forEach(function (g) {
        var up = g[2] > 0;
        out += LN(X(g[0]), Y(n[g[0]]), X(g[1]), Y(n[g[1]]), up ? AZUL + ';stroke-width:3' : TINTA);
        var xm = (X(g[0]) + X(g[1])) / 2, ym = (Y(n[g[0]]) + Y(n[g[1]])) / 2;
        out += T(xm + (up ? -6 : 4), ym + (up ? 0 : -8), (up ? '+' : '−') + num(Math.abs(g[2]), 0), 'f-ts', up ? 'end' : 'start', 'fill:' + (up ? C.azul : C.tinta) + ';font-weight:600');
      });
      n.forEach(function (v, i) {
        out += pto(X(i), Y(v), 5, i === 0 ? (v > 0.5 ? C.alerta : C.tinta) : C.tinta);
        out += T(X(i), y1 + 18, A_NODES[i][0], 'f-ts', 'middle') + T(X(i), y1 + 36, A_NODES[i][1], 'f-ts', 'middle', 'font-weight:600');
      });
      out += T(X(0) - 10, Y(n[0]) - 12, sgn(n[0]) + NB + 'Pa', 'f-v', 'start', 'fill:' + (n[0] > 0.5 ? C.alerta : C.tinta));
      out += E('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, style: 'fill:none;stroke:' + C.tinta + ';stroke-width:1.3' });
      out += E('text', { x: 18, y: r1((y0 + y1) / 2), class: 'f-t', 'text-anchor': 'middle', transform: 'rotate(-90 18 ' + r1((y0 + y1) / 2) + ')' }, 'Presión manométrica, Pa');
      return out;
    }
  }), 'motor');
  var VENT_ACT = deActividad(grafica({
    titulo: 'El ventilador contra el sistema', vista: [400, 400],
    alt: 'La curva del V-101 a la frecuencia de ahora y a 30, 40, 50 y 60 Hz contra la curva del sistema, que se empina donde el ventilador saca más gas del que suelta el agua; el punto de operación y la línea del gas que suelta el agua.',
    dibujar: function () {
      var A = RUN.A, h = A.h, K = A.K;
      var x0 = 62, x1 = 382, y0 = 30, y1 = 330, qmax = 2, lo = -400, hi = 3600;
      var X = function (q) { return x0 + q / qmax * (x1 - x0); }, Y = function (v) { return y1 - (entre(v, lo - 200, hi + 200) - lo) / (hi - lo) * (y1 - y0); };
      var out = E('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, fill: C.blanco }), v, q, d, i;
      var qg = M.QGEN / PATM;
      out += E('rect', { x: x0, y: y0, width: r1(X(qg) - x0), height: y1 - y0, style: 'fill:' + C.alerta + ';opacity:.07' });
      for (v = 0; v <= hi; v += 1000) out += LN(x0, Y(v), x1, Y(v), 'stroke:' + C.rej + ';stroke-width:1') + T(x0 - 6, Y(v) + 5, num(v, 0), 'f-ts', 'end');
      for (q = 0; q <= qmax + 1e-9; q += 0.5) out += LN(X(q), y0, X(q), y1, 'stroke:' + C.rej + ';stroke-width:1') + T(X(q), y1 + 18, num(q, 1), 'f-ts', 'middle');
      out += T((x0 + x1) / 2, y1 + 40, 'Q, m³/s', 'f-t', 'middle');
      out += E('text', { x: 16, y: r1((y0 + y1) / 2), class: 'f-t', 'text-anchor': 'middle', transform: 'rotate(-90 16 ' + r1((y0 + y1) / 2) + ')' }, 'Δp del ventilador, Pa');
      out += LN(X(qg), y0, X(qg), y1, ROJO) + T(X(qg) - 5, y0 - 8, 'el tanque bota gas', 'f-ts f-alerta', 'end') + T(X(qg) + 5, y0 - 8, 'entra aire', 'f-ts', 'start');
      [30, 40, 50, 60].forEach(function (f) {
        d = '';
        for (i = 0; i <= 60; i++) { q = i / 60 * qmax; v = FAN.c * Math.pow(f / FAN.fnom, 2) - FAN.b * q * q; if (v < lo) break; d += (i ? 'L' : 'M') + r1(X(q)) + ' ' + r1(Y(v)); }
        out += PA(d, GUIA);
        out += T(X(0) + 5, Y(FAN.c * Math.pow(f / FAN.fnom, 2)) - 5, f + NB + 'Hz', 'f-ts');
      });
      d = ''; for (i = 0; i <= 60; i++) { q = i / 60 * qmax; v = FAN.c * Math.pow(A.f / FAN.fnom, 2) - FAN.b * q * q; d += (i ? 'L' : 'M') + r1(X(q)) + ' ' + r1(Y(v)); }
      out += '<clipPath id="ecFanAct"><rect x="' + x0 + '" y="' + y0 + '" width="' + (x1 - x0) + '" height="' + (y1 - y0) + '"/></clipPath>';
      out += '<g clip-path="url(#ecFanAct)">' + PA(d, AZUL);
      d = ''; for (i = 1; i <= 80; i++) { q = i / 80 * qmax; d += (i > 1 ? 'L' : 'M') + r1(X(q)) + ' ' + r1(Y(M.aSysDp(q, K))); }
      out += PA(d, TINTA) + '</g>';
      out += pto(X(h.Q), Y(h.dPfan), 6, h.dP > 0.5 ? C.alerta : C.azul);
      out += E('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, style: 'fill:none;stroke:' + C.tinta + ';stroke-width:1.3' });
      out += leyenda(x0 + 6, y1 + 62, [[AZUL, 'V-101 ahora'], [TINTA, 'sistema']]);
      return out;
    }
  }), null);

  /* ================= La planta en el tiempo: la remoción contra la carga ================= */
  function curvasRemocion() {
    var A = RUN.A, Qn = A.h.Q;
    return [[Qn, AZUL], [M.plantHyd(60, A.K).Q, TRAZO], [M.plantHyd(M.floorF(A.K) + 0.2, A.K).Q, 'stroke:' + C.tinta + ';stroke-width:1.8;stroke-dasharray:2 3']];
  }
  function muestras() { var log = RUNlog(), out = [], stride = Math.max(1, Math.floor(log.length / 400)); for (var i = 0; i < log.length; i += stride) out.push(log[i]); return out; }
  function RUNlog() { return RUN.A.log; }
  var ETA_FIG = deActividad(grafica({
    titulo: 'Remoción contra lo que llega', ancha: true, vista: [440, 400],
    alt: 'La remoción del ecofiltro contra el H₂S que llega, en escala logarítmica, con el caudal de ahora, a 60 Hz y en el piso de la succión, el techo de la transferencia y las muestras de la corrida.',
    dibujar: function () {
      var A = RUN.A, Qn = A.h.Q, cs = curvasRemocion(), pts = muestras();
      var a = ejes({ x0: 64, x1: 428, y0: 34, y1: 322, xmin: 10, xmax: 2000, ymin: 0, ymax: 100, xlog: true, ny: 5, xlab: 'H₂S que llega, ppm (escala logarítmica)', ylab: 'Remoción, %', clip: 'ecEtaC' });
      var out = a.svg, ce = M.aCeil(Qn) * 100;
      out += LN(a.o.x0, a.Y(ce), a.o.x1, a.Y(ce), 'stroke:' + C.oliva + ';stroke-width:1.5;stroke-dasharray:4 4') + T(a.o.x1 - 6, a.Y(ce) - 6, 'techo de la transferencia, ' + un(ce, 0, '%'), 'f-ts', 'end', 'fill:' + C.oliva);
      out += '<g clip-path="url(#ecEtaC)">';
      cs.forEach(function (c) { var d = ''; for (var k = 0; k <= 60; k++) { var p = Math.pow(10, 1 + k / 60 * Math.log10(200)); d += (k ? 'L' : 'M') + r1(a.X(p)) + ' ' + r1(a.Y(M.etaOf(c[0], p) * 100)); } out += PA(d, c[1]); });
      pts.forEach(function (q) { var et = q[1] > 0 ? (1 - q[2] / q[1]) * 100 : 0; out += E('circle', { cx: r1(a.X(entre(q[1], 10, 2000))), cy: r1(a.Y(et)), r: 2.4, style: 'fill:' + H2S + ';fill-opacity:.35;stroke:' + H2S + ';stroke-width:.6' }); });
      out += '</g>' + pto(a.X(entre(A.cin, 10, 2000)), a.Y(A.eta * 100), 6);
      out += leyenda(a.o.x0, 16, [[AZUL, 'ahora'], [TRAZO, 'a 60 Hz'], ['stroke:' + C.tinta + ';stroke-width:1.8;stroke-dasharray:2 3', 'en el piso']]);
      return out;
    }
  }), 'motor');
  function cin20(Qn, cmax) { var c20 = 0; for (var i = 1; i <= 400; i++) { var c0 = i / 400 * cmax; if (c0 * (1 - M.etaOf(Qn, c0)) <= CRIT) c20 = c0; } return c20; }
  function xmaxIO() { var A = RUN.A; return bonito(Math.max(400, Math.max.apply(null, A.ser) * 1.1, A.cin * 1.1)); }
  var IO_FIG = deActividad(grafica({
    titulo: 'Lo que sale contra lo que llega', vista: [400, 400],
    alt: 'El H₂S a la salida del ecofiltro contra el H₂S que llega, con las mismas tres curvas, la diagonal sin remoción, el criterio de 20 ppm y las muestras de la corrida.',
    dibujar: function () {
      var A = RUN.A, cs = curvasRemocion(), pts = muestras(), xmax = xmaxIO(), ymax = bonito(Math.max(100, xmax * 0.5));
      var b = ejes({ x0: 62, x1: 372, y0: 34, y1: 322, xmin: 0, xmax: xmax, ymin: 0, ymax: ymax, ny: 5, nx: 4, xlab: 'H₂S que llega, ppm', ylab: 'H₂S que sale, ppm', clip: 'ecIOC' });
      var o = b.svg;
      o += '<g clip-path="url(#ecIOC)">' + LN(b.X(0), b.Y(0), b.X(Math.min(xmax, ymax)), b.Y(Math.min(xmax, ymax)), 'stroke:' + C.guia + ';stroke-width:1.2;stroke-dasharray:3 4');
      o += LN(b.o.x0, b.Y(CRIT), b.o.x1, b.Y(CRIT), ROJO);
      cs.forEach(function (c) { var d = ''; for (var k = 0; k <= 60; k++) { var p = Math.max(1, k / 60 * xmax); d += (k ? 'L' : 'M') + r1(b.X(p)) + ' ' + r1(b.Y(p * (1 - M.etaOf(c[0], p)))); } o += PA(d, c[1]); });
      pts.forEach(function (q) { o += E('circle', { cx: r1(b.X(q[1])), cy: r1(b.Y(q[2])), r: 2.4, style: 'fill:' + H2S + ';fill-opacity:.35;stroke:' + H2S + ';stroke-width:.6' }); });
      o += '</g>' + pto(b.X(Math.min(A.cin, xmax)), b.Y(Math.min(A.cout, ymax)), 6);
      o += T(b.X(Math.min(xmax, ymax)) - 6, b.Y(Math.min(xmax, ymax)) + 18, 'sin remoción', 'f-ts', 'end') + T(b.o.x1 - 6, b.Y(CRIT) - 6, CRIT + NB + 'ppm', 'f-ts f-alerta', 'end');
      o += leyenda(b.o.x0, 16, [['punto', 'ahora'], ['cuadro', 'las muestras', H2S]]);
      return o;
    }
  }), null);

  /* ================= La planta en el tiempo: el balance de la corrida ================= */
  var AC = { bf: C.aguaO, btf: VERDE, carbon: C.sec, leak: C.alerta };
  function tarjeta(l, v, u, al) { return '<div><span class="k">' + l + '</span><span class="v' + (al ? ' al' : '') + '">' + v + '</span><span class="s">' + u + '</span></div>'; }
  var BALANCE = deActividad(html({
    titulo: 'El H₂S que salió del agua', ancha: true,
    alt: 'El H₂S que salió del agua en la corrida en pantalla, repartido según a dónde fue: el biofiltro del lazo interno, el ecofiltro, el carbón activado y las fugas del tanque; debajo, seis cifras de la corrida.',
    llenar: function () {
      var A = RUN.A, a = A.acc, tot = a.bf + a.btf + a.carbon + a.leak || 1, hrs = A.t / 3600 || 1;
      var parts = [['B-101, en el lazo interno', a.bf, AC.bf], ['E-101, el ecofiltro', a.btf, AC.btf], ['al carbón activado', a.carbon, AC.carbon], ['fugas del tanque', a.leak, AC.leak]];
      var h = '<h4>' + M.byId(SCEN, A.scen).name + ' · ' + reloj(A.t) + ' · ' + kg(tot) + ' en total</h4>';
      h += '<div class="ec-pila">' + parts.map(function (p) { var w = p[1] / tot * 100; return '<div style="flex:0 0 ' + r1(w) + '%;background:' + p[2] + '">' + (w > 9 ? '<span>' + un(w, 0, '%') + '</span>' : '') + '</div>'; }).join('') + '</div>';
      h += '<div class="ec-ley">' + parts.map(function (p) { return '<i style="background:' + p[2] + '"></i><span>' + p[0] + '</span><b>' + kg(p[1]) + ' · ' + un(p[1] / tot * 100, 0, '%') + '</b>'; }).join('') + '</div>';
      var fm = A.log.length ? A.log.reduce(function (s, q) { return s + q[3]; }, 0) / A.log.length : A.f;
      h += '<div class="ec-tarjetas">' + tarjeta('Fugas del tanque', kg(a.leak), 'de H₂S sin tratar', a.leak > 1) +
        tarjeta('Horas con fugas', un(a.hLeak, 1, 'h'), 'con el tanque por encima de la atmosférica', a.hLeak > 0.05) +
        tarjeta('Horas con más de ' + CRIT + NB + 'ppm', un(a.hOver, 1, 'h'), un(a.hOver / hrs * 100, 0, '%') + ' de la corrida, a la salida', a.hOver > 0.05) +
        tarjeta('Al carbón activado', kg(a.carbon), 'lo que el ecofiltro deja pasar', false) +
        tarjeta('Energía del V-101', un(a.kWh, 0, 'kWh'), 'en el eje, con η = ' + un(FAN.eta * 100, 0, '%'), false) +
        tarjeta('Frecuencia media', hz(fm), 'en lo que va de la corrida', false) + '</div>';
      return h;
    }
  }), 'motor');
  var CORRIDAS = deActividad(html({
    titulo: 'Corridas terminadas',
    alt: 'Las ocho últimas corridas terminadas, para comparar estrategias: la manera de operar, la carga, las fugas, las horas por encima de 20 ppm, el H₂S que llegó al carbón y la energía.',
    llenar: function () {
      if (!RUN.corridas.length) return '<h4>Las ocho últimas</h4><p class="ec-vacio">Cuando termine una corrida, quedará aquí para compararla con las siguientes.</p>';
      return '<h4>Las ocho últimas</h4><table class="ec-tabla"><thead><tr><th>Corrida</th><th>Fugas</th><th>&gt; ' + CRIT + NB + 'ppm</th><th>Carbón</th><th>Energía</th></tr></thead><tbody>' +
        RUN.corridas.map(function (q) { return '<tr><td>' + esc(q.name) + '<small>' + esc(q.scen) + '</small></td><td>' + kg(q.leak) + '</td><td>' + un(q.hOver, 0, 'h') + '</td><td>' + kg(q.carbon) + '</td><td>' + un(q.kWh, 0, 'kWh') + '</td></tr>'; }).join('') + '</tbody></table>';
    }
  }), null);

  /* ================= El ecofiltro: la isométrica, el esquema y la hoja ================= */
  var REFRX = null;
  function capas(P) { var out = [], N = P.N; for (var i = 0; i < 12; i++) { var a = Math.floor(i * N / 12), b = Math.floor((i + 1) * N / 12), s = 0; for (var j = a; j < b; j++) s += P.rx[j]; out.push(s / (b - a)); } return out; }
  // lo que la isométrica necesita del modelo: el perfil de H₂S en 24 tramos, el consumo de cada capa, el riego, el pH, el caudal y la frecuencia
  function estadoFig(r) {
    var P = r.P, N = P.N, prof = [], i, j;
    if (REFRX === null) { var rr = capas(M.compute(Object.assign({}, M.BASE)).P); REFRX = Math.max.apply(null, rr) || 1; }
    for (i = 0; i < 24; i++) { var a = Math.floor(i * N / 24), b = Math.floor((i + 1) * N / 24), sum = 0; for (j = a; j < b; j++) sum += P.CG[j]; prof.push(r.m.Cin > 0 ? sum / (b - a) / r.m.Cin : 1); }
    var bio = capas(P).map(function (x) { return Math.min(1.4, x / REFRX); });
    return { f: Math.min(60, r.f), Q: r.Q, cin: r.cin, cout: r.cout, prof: prof, bio: bio, wet: r.s.wet / 100, qrec: r.s.qrec, qmu: r.s.qmu, pH: r.S.pH };
  }
  var eco = null, sel = { encima: null, fijo: null };
  var ISO = {
    etiqueta: 'Equipo', tipo: 'iso', plantilla: 'fig-eco', clase: 'ec-fig', vista: [EC_DATA.W, EC_DATA.H], pausa: true, velocidades: [0.25, 1, 4],
    alt: 'El ecofiltro en isométrico: la torre E-101 abierta por el plano de su eje, con la entrada de gas, la rejilla de soporte, el lecho de empaque estructurado en capas, la rejilla de sujeción, los aspersores y el eliminador de niebla; a la izquierda el separador de gotas D-101 y los ventiladores V-101 A y B; a la derecha el tanque TK-103 con la bomba sumergible PS-101, el rotámetro y la válvula de la reposición; arriba el separador de gotas D-102. Las moléculas de H₂S suben por el lecho y las que pasan a la película se apagan.',
    montar: function (slot, X) {
      eco = new FEco(slot, EC_DATA); sel = { encima: null, fijo: null };
      var svg = X.svg, abajo = null;
      var clave = function (ev) { var g = ev.target && ev.target.closest ? ev.target.closest('[data-pick]') : null; return g ? g.getAttribute('data-pick') : null; };
      var pintar = function () { if (eco) eco.highlight(sel.encima || sel.fijo); };
      svg.addEventListener('pointerdown', function (ev) { abajo = { x: ev.clientX, y: ev.clientY }; });
      svg.addEventListener('mousemove', function (ev) { var k = clave(ev); if (k !== sel.encima) { sel.encima = k; pintar(); } });
      svg.addEventListener('mouseleave', function () { if (sel.encima) { sel.encima = null; pintar(); } });
      svg.addEventListener('click', function (ev) { if (abajo && Math.hypot(ev.clientX - abajo.x, ev.clientY - abajo.y) > 5) return; var k = clave(ev); sel.fijo = sel.fijo === k ? null : k; pintar(); });
    },
    poner: function (r, modo, X) {
      this.o = estadoFig(r); this.o.dt = 0; this.o.snap = true; eco.update(this.o);
      X.leyenda('<em>E-101 · remoción ' + un(r.eff * 100, 1, '%') + '</em><em>entra ' + un(r.cin, 0, 'ppm') + '</em><em>sale ' + ppm(r.cout) + NB + 'ppm</em><em>Δp lecho ' + un(r.dPbed, 0, 'Pa') + '</em>' + (isFinite(r.S.pH) ? '<em>pH ' + num(r.S.pH, 1) + '</em>' : ''));
    },
    cuadro: function (dt, r, X) { if (!this.o) return; this.o.dt = X.reducido() ? 0 : dt; this.o.snap = X.reducido(); eco.update(this.o); },
    desmontar: function () { eco = null; }
  };

  /* El esquema animado de la versión de 2026-20: el ecofiltro en corte con las moléculas de H₂S, el riego y el perfil junto
     a la torre. Dibuja en las unidades lógicas de siempre (1000 × 590); el armazón pone el lienzo y el reloj. */
  var G = { cx0: 430, cx1: 570, dome: 80, shTop: 104, shBot: 500, botCap: 516, outY: 114, mist0: 128, mist1: 140, spray: 156, bedTop: 172, bedBot: 420, grid: 424, inY: 446, sump0: 470, prof0: 612, prof1: 760 };
  var P_IN = [[14, 446], [430, 446]], P_OUT = [[570, 114], [796, 114], [796, 66], [992, 66]];
  function polyLen(p) { var L = 0; for (var i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; }
  function polyAt(p, s) { for (var i = 1; i < p.length; i++) { var dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1], l = Math.hypot(dx, dy); if (s <= l) return [p[i - 1][0] + dx * s / l, p[i - 1][1] + dy * s / l]; s -= l; } return p[p.length - 1]; }
  var LIN = polyLen(P_IN), LOUT = polyLen(P_OUT);
  function lerp(a, b, t) { return a + (b - a) * t; }
  function hexRGB(hex) { var h = hex.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function rgba(hex, a) { var c = hexRGB(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function mixHex(h1, h2, t) { var a = hexRGB(h1), b = hexRGB(h2); return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(lerp(a[i], b[i], entre(t, 0, 1))); }).join(',') + ')'; }
  function Esquema() { this.t = 0; this.rot = 0; this.mol = []; this.spark = []; this.air = []; this.drop = []; this.acc = 0; this.accD = 0; this.seed(); }
  Esquema.prototype.seed = function () { this.air = []; for (var i = 0; i < 70; i++) this.air.push({ x: lerp(G.cx0 + 8, G.cx1 - 8, Math.random()), y: lerp(G.outY, G.inY, Math.random()) }); };
  Esquema.prototype.reset = function () { this.mol = []; this.spark = []; this.drop = []; this.seed(); };
  Esquema.prototype.cgAt = function (y) {
    var P = this.R.P, N = P.N, fr = entre((G.bedBot - y) / (G.bedBot - G.bedTop), 0, 1);
    if (y >= G.bedBot) return this.R.m.Cin; if (y <= G.bedTop) return P.Cout;
    var x = fr * N - 0.5, i = Math.floor(x); if (i < 0) return lerp(this.R.m.Cin, P.CG[0], fr * N * 2); if (i >= N - 1) return P.CG[N - 1];
    return lerp(P.CG[i], P.CG[i + 1], x - i);
  };
  Esquema.prototype.step = function (dt) {
    var R = this.R; if (!R) return;
    this.t += dt;
    var m = R.m, s = R.s, uRel = entre((m.QG / m.A) / 0.166, 0.15, 4);
    var vCol = 42 * uRel, vDuct = 150 * entre(m.QG / 1.21, 0.2, 3);
    this.rot += dt * 2 * Math.PI * (R.f / 60) * 0.9;
    this.air.forEach(function (a) { a.y -= vCol * dt; if (a.y < G.outY + 6) { a.y = G.inY; a.x = lerp(G.cx0 + 8, G.cx1 - 8, Math.random()); } });
    /* moléculas de H₂S: entran en proporción a la carga (C_in · Q) */
    if (R.e.mol) {
      var rate = entre(26 * (s.cin / 450) * (m.QG / 1.21), 0, 120);
      this.acc += rate * dt;
      while (this.acc >= 1 && this.mol.length < 420) { this.acc -= 1; this.mol.push({ st: 0, s: Math.random() * 6, x: 0, y: 0, tx: lerp(G.cx0 + 10, G.cx1 - 10, Math.random()) }); }
      if (this.acc >= 1) this.acc = 0;
    } else { this.mol = []; this.acc = 0; }
    var self = this, keep = [];
    this.mol.forEach(function (o) {
      if (o.st === 0) { o.s += vDuct * dt; var p = polyAt(P_IN, o.s); o.x = p[0]; o.y = p[1] + Math.sin(o.s * 0.21 + o.tx) * 3; if (o.s >= LIN) { o.st = 1; o.x = G.cx0 + 4; o.y = G.inY; } }
      else if (o.st === 1) {
        var y0 = o.y; o.y -= vCol * dt * (0.85 + 0.3 * ((o.tx * 7) % 1)); o.x += (o.tx - o.x) * Math.min(1, dt * 1.6) + Math.sin(self.t * 3 + o.tx) * 0.25;
        if (o.y < G.bedBot && y0 > G.bedTop) { var c0 = self.cgAt(y0), c1 = self.cgAt(o.y), pS = c0 > 0 ? c1 / c0 : 0; if (Math.random() > pS) { self.spark.push({ x: o.x, y: o.y, a: 1, dx: (Math.random() < 0.5 ? -1 : 1) * (4 + Math.random() * 5) }); return; } }
        if (o.y <= G.outY + 2) { o.st = 2; o.s = 0; }
      } else { o.s += vDuct * dt; var q = polyAt(P_OUT, o.s); o.x = q[0]; o.y = q[1] + Math.sin(o.s * 0.21 + o.tx) * 3; if (o.s >= LOUT) return; }
      keep.push(o);
    });
    this.mol = keep;
    this.spark = this.spark.filter(function (sp) { sp.a -= dt * 1.4; sp.x += sp.dx * dt * 1.4; return sp.a > 0; });
    /* gotas del riego, solo en la parte del lecho que moja el aspersor */
    var qL = m.QL * 60000, wetW = (G.cx1 - G.cx0 - 16) * m.wet;
    if (qL > 0) { this.accD += dt * entre(10 * Math.sqrt(qL / 170), 1.5, 36); while (this.accD >= 1) { this.accD -= 1; this.drop.push({ x: G.cx0 + 8 + Math.random() * wetW, y: G.spray + 6, ph: Math.random() * 6 }); } }
    this.drop = this.drop.filter(function (d) { d.y += 70 * dt; d.ph += dt * 5; return d.y < G.sump0; });
  };
  Esquema.prototype.draw = function (Xc) {
    var R = this.R; if (!R) return;
    var c = Xc.ctx, s = R.s, m = R.m, self = this;
    var col = { ink: C.tinta, paper: '#fff', muted: C.sec, hl: C.azul, red: C.alerta, ok: VERDE };
    var water = AGUA, h2s = H2S;
    // en pantallas chicas las letras no bajan de 13 px y se quitan los rótulos de menos peso (en el celular, casi todos)
    var kpx = 13 / Xc.letra(1e-6, 13), small = kpx < 0.62, diminuto = kpx < 0.45;
    var X = function (x) { return x; }, Y = function (y) { return y; }, k = 1;
    Xc.limpiar();
    c.fillStyle = col.paper; c.fillRect(-20, -20, 1040, 640);
    function txt(t, x, y, o) { o = o || {}; c.font = Xc.fuente(o.fs || 11, o.fw >= 700 ? 600 : (o.fw || 400)); c.textAlign = o.a || 'left'; c.textBaseline = o.b || 'alphabetic'; c.fillStyle = o.c || col.ink; c.fillText(t, X(x), Y(y)); }
    function line(pts, w, st, dash, off) { c.beginPath(); pts.forEach(function (p, i) { if (i) c.lineTo(X(p[0]), Y(p[1])); else c.moveTo(X(p[0]), Y(p[1])); }); c.lineWidth = w * k; c.strokeStyle = st; c.setLineDash(dash ? dash.map(function (d) { return d * k; }) : []); c.lineDashOffset = off || 0; c.stroke(); c.setLineDash([]); }
    function rect(x, y, w, h, fill, st, lw) { if (fill) { c.fillStyle = fill; c.fillRect(X(x), Y(y), w * k, h * k); } if (st) { c.lineWidth = (lw || 1.5) * k; c.strokeStyle = st; c.strokeRect(X(x), Y(y), w * k, h * k); } }
    function duct(pts, w) { line(pts, w + 3, col.ink); line(pts, w, col.paper); }
    function arrowHead(x, y, dx, dy, st) { var a = 6 * k; c.beginPath(); c.moveTo(X(x), Y(y)); c.lineTo(X(x) - dx * a - dy * a * 0.6, Y(y) - dy * a + dx * a * 0.6); c.lineTo(X(x) - dx * a + dy * a * 0.6, Y(y) - dy * a - dx * a * 0.6); c.closePath(); c.fillStyle = st; c.fill(); }
    var liqOn = m.QL > 0, flowOff = -this.t * 40, i;
    duct(P_IN, 12); duct(P_OUT, 12);
    line([[205, 446], [205, 366], [262, 366]], 1.4, col.muted, [5, 4]); line([[318, 366], [372, 366], [372, 446]], 1.4, col.muted, [5, 4]);
    var pipeW = 4, wc = liqOn ? water : col.muted;
    [[[500, G.botCap], [500, 530], [620, 530]], [[690, 520], [762, 520]], [[790, 520], [884, 520], [884, G.spray], [G.cx1, G.spray]]].forEach(function (p) { line(p, pipeW + 2, col.ink); line(p, pipeW, col.paper); if (liqOn) line(p, pipeW - 1.5, wc, [7, 7], flowOff); });
    var mu = [[985, 300], [884, 300]], pg = [[655, 536], [655, 560], [592, 560]];
    [mu, pg].forEach(function (p) { line(p, pipeW + 2, col.ink); line(p, pipeW, col.paper); if (m.Qmu > 0) line(p, pipeW - 1.5, wc, [5, 7], flowOff * 0.5); });
    c.fillStyle = col.paper; c.strokeStyle = col.ink; c.lineWidth = 1.4 * k;
    c.beginPath(); c.moveTo(X(925), Y(292)); c.lineTo(X(941), Y(308)); c.lineTo(X(941), Y(292)); c.lineTo(X(925), Y(308)); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(X(933), Y(278), 8 * k, 0, 2 * Math.PI); c.fill(); c.stroke(); if (!diminuto) txt('FC', 921, 284, { a: 'right', fs: 8, fw: 700 });
    if (!small) { txt('Reposición', 990, 260, { a: 'right', fs: 10.5, c: col.muted }); txt(num(s.qmu, 0) + ' L/h', 990, 326, { a: 'right', fs: 10.5, c: col.muted }); }
    arrowHead(592, 560, -1, 0, wc); if (!small) txt('Purga · ' + num(s.qmu, 0) + ' L/h', 584, 564, { a: 'right', fs: 10.5, c: col.muted });
    /* columna */
    var x0 = G.cx0, x1 = G.cx1, w = x1 - x0;
    c.fillStyle = rgba(C.azul, 0.04); c.fillRect(X(x0), Y(G.shTop), w * k, (G.shBot - G.shTop) * k);
    var P = R.P, rmax = 0; for (i = 0; i < P.N; i++) rmax = Math.max(rmax, P.rx[i]);
    var wetX = x0 + 4 + (w - 8) * m.wet;
    if (rmax > 0 && liqOn) { var gr = c.createLinearGradient(0, Y(G.bedBot), 0, Y(G.bedTop)); for (i = 0; i < P.N; i += 6) gr.addColorStop(i / (P.N - 1), rgba(col.ok, 0.05 + 0.32 * P.rx[i] / rmax)); gr.addColorStop(1, rgba(col.ok, 0.05 + 0.32 * P.rx[P.N - 1] / rmax)); c.fillStyle = gr; c.fillRect(X(x0 + 4), Y(G.bedTop), (wetX - x0 - 4) * k, (G.bedBot - G.bedTop) * k); }
    var nLay = 6, lh = (G.bedBot - G.bedTop) / nLay;
    c.save(); c.beginPath(); c.rect(X(x0 + 2), Y(G.bedTop), (w - 4) * k, (G.bedBot - G.bedTop) * k); c.clip();
    for (var l = 0; l < nLay; l++) {
      var ya = G.bedTop + l * lh, yb = ya + lh, dir = l % 2 ? 1 : -1;
      for (var xx = x0 - lh; xx < x1 + lh; xx += 9) { c.beginPath(); c.moveTo(X(xx), Y(yb)); c.lineTo(X(xx + dir * lh), Y(ya)); c.strokeStyle = rgba(C.tinta, xx > wetX && m.wet < 1 ? 0.12 : 0.28); c.lineWidth = 1 * k; c.stroke(); }
      line([[x0, yb], [x1, yb]], 0.8, rgba(C.tinta, 0.35));
    }
    c.restore();
    if (m.wet < 0.999 && liqOn && !small) txt('seco', (wetX + x1) / 2, (G.bedTop + G.bedBot) / 2, { a: 'center', fs: 10, c: col.muted });
    line([[x0, G.grid], [x1, G.grid]], 2.4, col.ink);
    for (var gxx = x0 + 10; gxx < x1; gxx += 14) line([[gxx, G.grid], [gxx, G.grid + 6]], 1, col.ink);
    rect(x0 + 2, G.mist0, w - 4, G.mist1 - G.mist0, rgba(C.tinta, 0.08), col.ink, 1);
    for (var mx = x0 + 6; mx < x1 - 4; mx += 6) line([[mx, G.mist0 + 1], [mx + 4, G.mist1 - 1]], 0.7, col.muted);
    line([[x0 + 8, G.spray], [x1, G.spray]], 3, col.ink);
    for (var n = 0; n < 5; n++) { var nx = x0 + 16 + n * (w - 32) / 4, on = liqOn && (nx - x0) / w <= m.wet + 0.08; line([[nx, G.spray], [nx, G.spray + 6]], 2, col.ink); if (on) { c.beginPath(); c.moveTo(X(nx), Y(G.spray + 6)); c.lineTo(X(nx - 12), Y(G.bedTop - 1)); c.lineTo(X(nx + 12), Y(G.bedTop - 1)); c.closePath(); c.fillStyle = rgba(water, 0.18); c.fill(); } }
    var ph = R.S.pH, phc = !isFinite(ph) ? col.muted : (ph < 2 ? mixHex('#FF8A6B', '#B7791F', (ph - 0.5) / 1.5) : mixHex('#B7791F', '#90B9E1', (ph - 2) / 4));
    if (liqOn) { c.fillStyle = rgba(water, 0.12); c.fillRect(X(x0), Y(G.sump0), w * k, (G.shBot - G.sump0) * k); c.fillStyle = phc; c.globalAlpha = 0.55; c.fillRect(X(x0), Y(G.sump0), w * k, (G.shBot - G.sump0) * k); c.globalAlpha = 1; line([[x0, G.sump0], [x1, G.sump0]], 1, phc); }
    c.fillStyle = water; this.drop.forEach(function (d) { var dx = Math.sin(d.ph) * 2; c.beginPath(); c.ellipse(X(d.x + dx), Y(d.y), 1.6 * k, 2.6 * k, 0, 0, 2 * Math.PI); c.fill(); });
    c.strokeStyle = rgba(C.tinta, 0.16); c.lineWidth = 1 * k; this.air.forEach(function (a) { c.beginPath(); c.moveTo(X(a.x), Y(a.y)); c.lineTo(X(a.x), Y(a.y + 7)); c.stroke(); });
    c.lineWidth = 2.4 * k; c.strokeStyle = col.ink;
    c.beginPath(); c.moveTo(X(x0), Y(G.shBot)); c.lineTo(X(x0), Y(G.shTop)); c.quadraticCurveTo(X(x0), Y(G.dome), X((x0 + x1) / 2), Y(G.dome)); c.quadraticCurveTo(X(x1), Y(G.dome), X(x1), Y(G.shTop)); c.lineTo(X(x1), Y(G.shBot)); c.quadraticCurveTo(X(x1), Y(G.botCap), X((x0 + x1) / 2), Y(G.botCap)); c.quadraticCurveTo(X(x0), Y(G.botCap), X(x0), Y(G.shBot)); c.stroke();
    if (!small) {
      line([[x0 - 16, G.bedTop], [x0 - 16, G.bedBot]], 1, col.muted); line([[x0 - 20, G.bedTop], [x0 - 12, G.bedTop]], 1, col.muted); line([[x0 - 20, G.bedBot], [x0 - 12, G.bedBot]], 1, col.muted);
      c.save(); c.translate(X(x0 - 24), Y((G.bedTop + G.bedBot) / 2)); c.rotate(-Math.PI / 2); c.font = Xc.fuente(10.5, 600); c.textAlign = 'center'; c.fillStyle = col.muted; c.fillText('L = ' + un(m.L, 1, 'm'), 0, 0); c.restore();
    }
    txt('E-101', (x0 + x1) / 2, G.dome - 8, { a: 'center', fs: 11.5, fw: 700 });
    if (!small) txt('ecofiltro · A = ' + un(m.A, 1, 'm²'), (x0 + x1) / 2, G.botCap + 30, { a: 'center', fs: 10.5, c: col.muted });
    function demister(xc, yc, tag, side) {
      var ww = 30, hh = 74; c.fillStyle = col.paper; c.fillRect(X(xc - ww / 2), Y(yc - hh / 2), ww * k, hh * k); c.lineWidth = 1.8 * k; c.strokeStyle = col.ink; c.strokeRect(X(xc - ww / 2), Y(yc - hh / 2), ww * k, hh * k);
      for (var yy = yc - 14; yy <= yc + 14; yy += 5) line([[xc - ww / 2 + 3, yy], [xc + ww / 2 - 3, yy + 3]], 0.8, col.muted);
      if (diminuto) return;
      if (side) txt(tag, xc - ww / 2 - 6, yc + 4, { a: 'right', fs: 10, fw: 700 }); else txt(tag, xc, yc + hh / 2 + 16, { a: 'center', fs: 10, fw: 700 });
    }
    demister(126, 446, 'D-101'); demister(796, 100, 'D-102', true);
    rect(620, 462, 70, 74, col.paper, col.ink, 1.8);
    if (liqOn) { c.fillStyle = phc; c.globalAlpha = 0.4; c.fillRect(X(622), Y(484), 66 * k, 50 * k); c.globalAlpha = 1; }
    if (!diminuto) txt('TK-103', 655, 454, { a: 'center', fs: 10, fw: 700 });
    if (s.neut) { line([[655, 420], [655, 460]], 1.4, col.ink); arrowHead(655, 460, 0, 1, col.ink); txt('NaOH', 662, 428, { fs: 10, fw: 700 }); }
    (function pump(xc, yc, tag) { c.beginPath(); c.arc(X(xc), Y(yc), 14 * k, 0, 2 * Math.PI); c.fillStyle = col.paper; c.fill(); c.lineWidth = 1.8 * k; c.strokeStyle = col.ink; c.stroke(); c.beginPath(); c.moveTo(X(xc - 6), Y(yc - 9)); c.lineTo(X(xc + 10), Y(yc)); c.lineTo(X(xc - 6), Y(yc + 9)); c.closePath(); c.stroke(); if (!diminuto) txt(tag, xc, yc + 32, { a: 'center', fs: 10, fw: 700 }); })(776, 520, 'PS-101');
    function fan(xc, yc, tag, run) {
      var r = 26, cc = run ? col.ink : col.muted;
      c.beginPath(); c.arc(X(xc), Y(yc), r * k, 0, 2 * Math.PI); c.fillStyle = col.paper; c.fill(); c.lineWidth = 2 * k; c.strokeStyle = cc; c.stroke();
      var a0 = run ? self.rot : 0.3;
      for (var b = 0; b < 8; b++) { var a = a0 + b * Math.PI / 4; c.beginPath(); c.moveTo(X(xc + Math.cos(a) * 6), Y(yc + Math.sin(a) * 6)); c.quadraticCurveTo(X(xc + Math.cos(a + 0.5) * 16), Y(yc + Math.sin(a + 0.5) * 16), X(xc + Math.cos(a + 0.35) * (r - 4)), Y(yc + Math.sin(a + 0.35) * (r - 4))); c.lineWidth = 1.6 * k; c.strokeStyle = cc; c.stroke(); }
      c.beginPath(); c.arc(X(xc), Y(yc), 5 * k, 0, 2 * Math.PI); c.fillStyle = cc; c.fill();
      if (run || !diminuto) txt(tag, xc, yc - r - 8, { a: 'center', fs: 10, fw: 700, c: run ? col.ink : col.muted });
      if (run && !diminuto) txt(hz(R.f), xc, yc + r + 17, { a: 'center', fs: 10, c: col.muted });
    }
    fan(290, 446, 'V-101 A', true); fan(290, 366, 'V-101 B · respaldo', false);
    c.fillStyle = h2s; this.mol.forEach(function (o) { c.beginPath(); c.arc(X(o.x), Y(o.y), 2.6, 0, 2 * Math.PI); c.fill(); });
    this.spark.forEach(function (sp) { c.fillStyle = rgba(col.ok, sp.a); c.beginPath(); c.arc(X(sp.x), Y(sp.y), 2.4, 0, 2 * Math.PI); c.fill(); });
    arrowHead(14, 446, 1, 0, col.ink);
    if (!small) { txt('Gas del tanque', 16, 380, { fs: 10.5, c: col.muted }); txt('de aquietamiento', 16, 398, { fs: 10.5, c: col.muted }); }
    txt(ppm(s.cin) + ' ppm', 16, 478, { fs: 11, fw: 700 });
    arrowHead(992, 66, 1, 0, col.ink);
    if (!small) txt('Al tanque de adsorción', 990, 88, { a: 'right', fs: 10.5, c: col.muted });
    txt(ppm(R.cout) + ' ppm', 990, 108, { a: 'right', fs: 11, fw: 700, c: R.cout > CRIT ? col.red : col.ink });
    if (!diminuto) txt(un(m.QG, 2, 'm³/s'), 360, 474, { a: 'center', fs: 10.5, fw: 600, c: col.muted });
    if (R.e.prof) {
      var p0 = G.prof0, p1 = G.prof1, cmax = m.Cin > 0 ? m.Cin : 1;
      line([[p0, G.bedTop], [p0, G.bedBot], [p1, G.bedBot]], 1.2, col.ink);
      var crit = M.ppm2C(CRIT); if (crit < cmax) line([[p0 + (p1 - p0) * crit / cmax, G.bedTop], [p0 + (p1 - p0) * crit / cmax, G.bedBot]], 1, col.red, [4, 4]);
      var pts = [[p1, G.bedBot]], eq = [];
      for (i = 0; i < P.N; i++) { var yy2 = G.bedBot - (i + 0.5) / P.N * (G.bedBot - G.bedTop); pts.push([p0 + (p1 - p0) * P.CG[i] / cmax, yy2]); eq.push([p0 + (p1 - p0) * Math.min(P.CL[i] / HENRY / cmax, 1.05), yy2]); }
      line(eq, 1.4, col.muted, [4, 3]); line(pts, 2.4, col.hl);
      if (!diminuto) { txt('H₂S en el gas, ppm', p1, G.bedBot + 18, { a: 'right', fs: 10, c: col.muted }); txt('0', p0, G.bedBot + 18, { a: 'center', fs: 10, c: col.muted }); }
      txt(ppm(s.cin), p1, G.bedBot - 6, { a: 'right', fs: 10, fw: 700 });
      txt(ppm(R.cout), p0 + (p1 - p0) * P.Cout / cmax + 4, G.bedTop + 14, { fs: 10, fw: 700, c: R.cout > CRIT ? col.red : col.ink });
      if (!small) txt('20 ppm', p0 + (p1 - p0) * Math.min(crit / cmax, 1) + 3, G.bedTop - 5, { fs: 9.5, c: col.red });
    }
  };
  var ESQUEMA = {
    etiqueta: 'Esquema', tipo: 'canvas', vista: [1000, 590], pausa: true, velocidades: [0.25, 1, 4], repetir: function () { if (this.esq) this.esq.reset(); }, repetirTexto: 'Vaciar el lecho',
    alt: 'Esquema animado del ecofiltro en corte: el gas entra abajo y sube por el lecho mojado, el riego cae desde los aspersores y la bomba lo devuelve arriba; los puntos ocres son moléculas de H₂S y las que pasan a la película se vuelven verdes. Junto a la torre va el perfil de H₂S contra la altura.',
    montar: function (cv, X) { this.esq = new Esquema(); },
    poner: function (r, modo, X) { this.esq.R = r; this.esq.draw(X); },
    cuadro: function (dt, r, X) { this.esq.R = r; if (!X.reducido()) this.esq.step(dt); this.esq.draw(X); }
  };
  var HOJA = html({
    etiqueta: 'Lecturas', titulo: 'Lo que leería la planta',
    alt: 'Lo que leería la planta en el caso en pantalla, en una lista, y el diagnóstico: los problemas, que impiden que el ecofiltro trabaje, y las advertencias.',
    llenar: function (r) {
      var s = r.s, P = r.P, S = r.S;
      var filas = [
        ['Caudal de gas', un(r.Q, 2, 'm³/s') + ' · ' + un(r.Q / CFM, 0, 'cfm')],
        ['Velocidad superficial del gas', un(r.k.uG, 3, 'm/s')],
        ['Tiempo de contacto en lecho vacío', un(r.ebrt, 1, 's'), r.ebrt < 10],
        ['Δp del lecho', un(r.dPbed, 0, 'Pa') + ' · la planta midió 378 Pa'],
        ['Δp del ventilador', un(r.dPfan, 0, 'Pa') + ' a ' + hz(r.f)],
        ['Riego', un(s.qrec, 1, 'L/min') + ' + ' + un(s.qmu, 0, 'L/h') + ' · ' + un(r.irr, 2, 'm³/(m²·h)')],
        ['H₂S disuelto en el fondo', un(P.CLbot * MW, 2, 'mg/L')],
        ['Sulfato en la purga', isFinite(S.ST) ? so4(S.so4) : 'sin purga'],
        ['pH de la purga', isFinite(S.pH) ? num(S.pH, 1) + (s.neut ? ' · con NaOH' : '') : 'sin dato', isFinite(S.pH) && S.pH < 2]
      ];
      var orden = { c: 0, w: 1, ok: 2 }, ws = r.warn.slice().sort(function (a, b) { return orden[a.sev] - orden[b.sev]; });
      return '<h4>Lo que leería la planta</h4><dl class="ec-hoja">' + filas.map(function (f) { return '<dt>' + f[0] + '</dt><dd' + (f[2] ? ' class="al"' : '') + '>' + f[1] + '</dd>'; }).join('') + '</dl>' +
        '<h4>El diagnóstico</h4><ul class="ec-diag">' + ws.map(function (w) {
          return '<li class="' + (w.sev === 'c' ? 'c' : (w.sev === 'ok' ? 'ok' : '')) + '">' + XL.ico(w.sev === 'ok' ? 'ok' : (w.sev === 'c' ? 'alerta' : 'info')) + '<div><span class="e">' + (w.sev === 'c' ? 'Problema' : (w.sev === 'ok' ? 'Cumple' : 'Advertencia')) + '</span>' + esc(nb(w.t)) + '</div></li>';
        }).join('') + '</ul>';
    }
  });
  // los avisos del modelo traen espacios normales: entre el número y su unidad va un espacio duro
  function nb(t) { return t.replace(/(\d) (?=(%|ppm|m³\/s|m\/s|m|Hz|kW|Pa|L\/min|L\/h|s)(?![\p{L}\d]))/gu, '$1' + NB).replace(/(\d) (\d{3})/g, '$1' + NB + '$2'); }

  /* ================= El ecofiltro: los perfiles ================= */
  var PERFIL = grafica({
    titulo: 'Concentración contra altura', ancha: true, vista: [440, 400],
    alt: 'El H₂S en el gas contra la altura en el lecho, desde la entrada abajo hasta la salida arriba, con el H₂S del gas que estaría en equilibrio con el líquido y el criterio de 20 ppm. Con el puntero se lee cada altura.',
    dibujar: function (r, X) {
      var P = r.P, L = r.m.L, cmax = Math.max(r.cin, 1) * 1.05, i;
      var a = ejes({ x0: 62, x1: 428, y0: 64, y1: 330, xmin: 0, xmax: cmax, ymin: 0, ymax: L, nx: 5, ny: 6, xlab: 'H₂S en el gas, ppm', ylab: 'Altura en el lecho, m', ylabOff: 44, clip: 'ecProfC', rejilla: r.e.grid });
      var o = a.svg, g = [[a.X(r.cin), a.Y(0)]], q = [];
      for (i = 0; i < P.N; i++) { var h = (i + 0.5) / P.N * L; g.push([a.X(M.C2ppm(P.CG[i])), a.Y(h)]); q.push([a.X(M.C2ppm(P.CL[i] / HENRY)), a.Y(h)]); }
      if (CRIT < cmax) o += LN(a.X(CRIT), a.o.y0, a.X(CRIT), a.o.y1, ROJO) + T(a.X(CRIT) + 5, a.o.y0 + 18, '20' + NB + 'ppm', 'f-ts f-alerta');
      o += PA(poly(q), TRAZO, { 'clip-path': 'url(#ecProfC)' }) + PA(poly(g), AZUL, { 'clip-path': 'url(#ecProfC)' });
      o += pto(a.X(r.cin), a.Y(0), 5) + pto(a.X(r.cout), a.Y(L), 5, r.cout > CRIT ? C.alerta : null);
      o += T(a.X(r.cin) - 8, a.Y(0) - 10, 'entra ' + ppm(r.cin) + NB + 'ppm', 'f-v', 'end');
      o += T(Math.min(a.X(r.cout) + 8, a.o.x1 - 120), a.Y(L) + 20, 'sale ' + ppm(r.cout) + NB + 'ppm', 'f-v');
      this.a = a;
      return o;
    },
    leer: function (x, y, r) {
      var a = this.a; if (!a) return '';
      var lin = function (t1, t2) { return T(14, 18, t1, 'f-ts', 'start', 'fill:' + C.tinta) + T(14, 38, t2, 'f-ts'); };
      if (x == null || y < a.o.y0 || y > a.o.y1 || x < a.o.x0 || x > a.o.x1) return lin('Pase el puntero sobre la gráfica para leer cada altura.', 'Azul: el gas. Trazos: el gas en equilibrio con el líquido.');
      var L = r.m.L, h = entre((a.o.y1 - y) / (a.o.y1 - a.o.y0) * L, 0, L), P = r.P, i = entre(Math.floor(h / L * P.N), 0, P.N - 1);
      var cg = M.C2ppm(P.CG[i]), cl = M.C2ppm(P.CL[i] / HENRY);
      return LN(a.o.x0, a.Y(h), a.o.x1, a.Y(h), 'stroke:' + C.tinta + ';stroke-width:.8;opacity:.5') + pto(a.X(cg), a.Y(h), 4.5) +
        lin('h = ' + un(h, 2, 'm') + ' · gas ' + ppm(cg) + NB + 'ppm · equilibrio ' + ppm(cl) + NB + 'ppm', 'disuelto ' + un(P.CL[i] * MW, 2, 'mg/L') + ' · consumo ' + un(P.rx[i] * MW * 3600, 1, 'g/(m³·h)'));
    }
  });
  var VELOC = grafica({
    etiqueta: 'Velocidades', titulo: 'Velocidades locales', vista: [400, 400],
    alt: 'La transferencia del gas al líquido y el consumo en la biopelícula a lo largo del lecho, en gramos de H₂S por metro cúbico de lecho y por hora.',
    dibujar: function (r) {
      var P = r.P, L = r.m.L, fx = MW * 3600, rmax = 0, i;
      for (i = 0; i < P.N; i++) rmax = Math.max(rmax, P.tr[i] * fx, P.rx[i] * fx);
      var b = ejes({ x0: 60, x1: 388, y0: 40, y1: 330, xmin: 0, xmax: Math.max(rmax * 1.1, 1), ymin: 0, ymax: L, nx: 4, ny: 6, xlab: 'g de H₂S por m³ de lecho y por hora', ylab: 'Altura, m', ylabOff: 42, rejilla: r.e.grid });
      var t1 = [], t2 = [];
      for (i = 0; i < P.N; i++) { var hh = (i + 0.5) / P.N * L; t1.push([b.X(P.tr[i] * fx), b.Y(hh)]); t2.push([b.X(P.rx[i] * fx), b.Y(hh)]); }
      return b.svg + PA(poly(t2), TRAZO) + PA(poly(t1), AZUL) + leyenda(b.o.x0, 22, [[AZUL, 'transferencia'], [TRAZO, 'consumo']]);
    }
  });
  function regimen(r) { return r.m.QL <= 0 ? 'sin riego' : (r.P.sat < 0.3 ? 'manda la transferencia' : (r.P.sat > 0.7 ? 'manda la biopelícula' : 'mandan las dos')); }
  var MANDA = html({
    etiqueta: 'Quién manda', titulo: 'Quién manda',
    alt: 'Las cifras de la transferencia de masa en el lecho: la película de gas, la de líquido, cuánta resistencia está en el líquido, el coeficiente global, la película y su retención, qué tan cerca del equilibrio llega el líquido y el techo de la transferencia.',
    llenar: function (r) {
      var k = r.k;
      var filas = [
        ['Película de gas, k<sub>G</sub> (Bravo)', un(k.kG * 1000, 2, 'mm/s')],
        ['Película de líquido, k<sub>L</sub>', un(k.kL * 1e6, 1, 'µm/s')],
        ['Resistencia en la película de líquido', un(k.fLiq * 100, 1, '%')],
        ['K<sub>L</sub>a<sub>w</sub>', un(k.KLa, 4, 's⁻¹') + ' · ' + un(k.KLa * 3600, 0, 'h⁻¹')],
        ['Película de líquido: espesor y retención', un(k.delta * 1e6, 0, 'µm') + ' · ' + un(k.hL * 100, 1, '%') + ' del lecho'],
        ['Líquido frente al equilibrio, C<sub>L</sub>/(H·C<sub>G</sub>)', un(r.P.sat * 100, 0, '%') + ' en promedio'],
        ['Techo de la transferencia', un(r.ceil * 100, 1, '%')]
      ];
      return '<h4>' + may(regimen(r)) + '</h4><dl class="ec-hoja">' + filas.map(function (f) { return '<dt>' + f[0] + '</dt><dd>' + f[1] + '</dd>'; }).join('') + '</dl>' +
        '<p class="ec-nota">La fuerza impulsora es la diferencia entre lo que el líquido tendría en equilibrio con el gas (H·C<sub>G</sub>) y lo que de verdad tiene (C<sub>L</sub>). Si la biopelícula consume rápido, el líquido se queda lejos del equilibrio y manda la transferencia de masa; si consume lento, el líquido se satura y manda la biología.</p>';
    }
  });

  /* ================= El ecofiltro: el ventilador ================= */
  function barridoQ(r) {
    var out = [], t = Object.assign({}, r.s, { fanMode: 'q' });
    for (var i = 0; i <= 32; i++) { var q = 0.15 + (2.8 - 0.15) * i / 32; t.qset = q; var m = M.modelOf(t), P = M.profiles(m, 60); out.push({ q: q, out: M.C2ppm(P.Cout), eff: P.eff, J: P.J * MW * 3600 }); }
    return out;
  }
  var BQ = { clave: null, datos: null };
  function barrido(r) { var k = JSON.stringify(M.CLAVES_MODELO.map(function (x) { return r.s[x]; })); if (BQ.clave !== k) { BQ.clave = k; BQ.datos = barridoQ(r); } return BQ.datos; }
  var CURVAS = grafica({
    titulo: 'El ventilador contra el sistema', ancha: true, vista: [440, 400],
    alt: 'La presión del ventilador contra el caudal a la frecuencia de ahora y a 30, 40, 50 y 60 Hz, la curva del sistema completo, la del lecho solo y el punto de operación. Con el puntero se lee cada caudal.',
    dibujar: function (r) {
      var m = r.m, bc = m.bc, Kd = m.Kd;
      var a = ejes({ x0: 64, x1: 422, y0: 48, y1: 330, xmin: 0, xmax: 3, ymin: 0, ymax: 4000, nx: 6, ny: 4, xlab: 'Caudal de gas, m³/s', ylab: 'Δp, Pa', clip: 'ecFanC', rejilla: r.e.grid });
      var o = a.svg, curva = function (fn) { var p = []; for (var j = 0; j <= 60; j++) { var q = 3 * j / 60; p.push([a.X(q), a.Y(fn(q))]); } return poly(p); };
      [30, 40, 50, 60].forEach(function (ff) { o += PA(curva(function (q) { return M.fanDP(ff, q); }), GUIA, { 'clip-path': 'url(#ecFanC)' }); o += T(a.X(0) + 5, a.Y(M.fanDP(ff, 0)) - 5, ff + NB + 'Hz', 'f-ts'); });
      var f = Math.min(r.f, 60);
      o += PA(curva(function (q) { return bc.alpha * q + bc.beta * q * q; }), 'stroke:' + C.tinta + ';stroke-width:1.8;stroke-dasharray:2 4', { 'clip-path': 'url(#ecFanC)' });
      o += PA(curva(function (q) { return bc.alpha * q + (bc.beta + Kd) * q * q; }), TINTA + ';stroke-width:2.6', { 'clip-path': 'url(#ecFanC)' });
      o += PA(curva(function (q) { return M.fanDP(f, q); }), AZUL, { 'clip-path': 'url(#ecFanC)' });
      var yop = bc.alpha * r.Q + (bc.beta + Kd) * r.Q * r.Q;
      o += LN(a.X(r.Q), a.Y(0), a.X(r.Q), a.Y(Math.min(yop, 4000)), 'stroke:' + C.tinta + ';stroke-width:.8;stroke-dasharray:3 3') + pto(a.X(r.Q), a.Y(Math.min(yop, 4000)), 6.5, r.f > 60 ? C.alerta : null);
      o += T(Math.min(a.X(r.Q) + 10, a.o.x1 - 150), a.Y(Math.min(yop, 4000)) - 12, un(r.Q, 2, 'm³/s') + ' · ' + un(yop, 0, 'Pa'), 'f-v');
      o += leyenda(a.o.x0, 40, [[AZUL, 'ventilador'], [TINTA, 'sistema'], ['stroke:' + C.tinta + ';stroke-width:1.8;stroke-dasharray:2 4', 'lecho']]);
      this.a = a;
      return o;
    },
    leer: function (x, y, r) {
      var a = this.a; if (!a) return '';
      if (x == null || x < a.o.x0 || x > a.o.x1 || y < a.o.y0 || y > a.o.y1) return T(14, 18, r.f > 60 ? 'Ni a 60 Hz cruza el sistema en ' + un(r.Q, 2, 'm³/s') + ': el ventilador no da ese caudal.' : 'Pase el puntero sobre la gráfica para leer cada caudal.', 'f-ts', 'start', r.f > 60 ? 'fill:' + C.alerta : null);
      var q = (x - a.o.x0) / (a.o.x1 - a.o.x0) * 3, bc = r.m.bc, sys = bc.alpha * q + (bc.beta + r.m.Kd) * q * q, fan = M.fanDP(Math.min(r.f, 60), q);
      return LN(x, a.o.y0, x, a.o.y1, 'stroke:' + C.tinta + ';stroke-width:.8;opacity:.5') + T(14, 18, 'Q = ' + un(q, 2, 'm³/s') + ' · ventilador ' + un(fan, 0, 'Pa') + ' · sistema ' + un(sys, 0, 'Pa') + ' · lecho ' + un(bc.alpha * q + bc.beta * q * q, 0, 'Pa'), 'f-ts', 'start', 'fill:' + C.tinta);
    }
  });
  var SALIDAQ = grafica({
    etiqueta: 'La salida', titulo: 'H₂S a la salida contra el caudal', vista: [400, 400],
    alt: 'El H₂S a la salida del ecofiltro contra el caudal de gas, con el criterio de 20 ppm y el punto de ahora. Con el puntero se lee cada caudal.',
    dibujar: function (r) {
      var sw = barrido(r), ymax = Math.max(r.cin, 30) * 1.05;
      var b = ejes({ x0: 62, x1: 384, y0: 48, y1: 330, xmin: 0, xmax: 2.8, ymin: 0, ymax: ymax, nx: 5, ny: 5, xlab: 'Caudal de gas, m³/s', ylab: 'H₂S a la salida, ppm', clip: 'ecSwQ', rejilla: r.e.grid });
      this.b = b; this.sw = sw;
      return b.svg + LN(b.o.x0, b.Y(CRIT), b.o.x1, b.Y(CRIT), ROJO) + T(b.o.x1 - 6, b.Y(CRIT) - 6, '20' + NB + 'ppm', 'f-ts f-alerta', 'end') +
        PA(poly(sw.map(function (p) { return [b.X(p.q), b.Y(p.out)]; })), AZUL, { 'clip-path': 'url(#ecSwQ)' }) + pto(b.X(r.Q), b.Y(r.cout), 6);
    },
    leer: function (x, y, r) {
      var b = this.b, sw = this.sw; if (!b) return '';
      if (x == null || x < b.o.x0 || x > b.o.x1) return T(14, 18, 'Con ' + un(r.Q, 2, 'm³/s') + ' salen ' + ppm(r.cout) + NB + 'ppm, ' + un(r.eff * 100, 1, '%') + ' de remoción.', 'f-ts', 'start', 'fill:' + C.tinta);
      var q = (x - b.o.x0) / (b.o.x1 - b.o.x0) * 2.8, best = sw[0];
      sw.forEach(function (p) { if (Math.abs(p.q - q) < Math.abs(best.q - q)) best = p; });
      return LN(b.X(best.q), b.o.y0, b.X(best.q), b.o.y1, 'stroke:' + C.tinta + ';stroke-width:.8;opacity:.5') + pto(b.X(best.q), b.Y(best.out), 4.5) +
        T(14, 18, 'Q = ' + un(best.q, 2, 'm³/s') + ' · salen ' + ppm(best.out) + NB + 'ppm', 'f-ts', 'start', 'fill:' + C.tinta) + T(14, 37, 'remoción ' + un(best.eff * 100, 1, '%') + ' · ' + un(best.J, best.J >= 100 ? 0 : 1, 'g/h') + ' retirados', 'f-ts');
    }
  });
  var RETIRADOQ = grafica({
    etiqueta: 'Lo retirado', titulo: 'H₂S retirado contra el caudal', vista: [400, 400],
    alt: 'Los gramos por hora de H₂S que retira el ecofiltro contra el caudal de gas, con el punto de ahora.',
    dibujar: function (r) {
      var sw = barrido(r), jmax = 0; sw.forEach(function (p) { jmax = Math.max(jmax, p.J); });
      var c = ejes({ x0: 66, x1: 384, y0: 48, y1: 330, xmin: 0, xmax: 2.8, ymin: 0, ymax: Math.max(jmax * 1.1, 10), nx: 5, ny: 5, xlab: 'Caudal de gas, m³/s', ylab: 'H₂S retirado, g/h', ylabOff: 52, rejilla: r.e.grid });
      return c.svg + PA(poly(sw.map(function (p) { return [c.X(p.q), c.Y(p.J)]; })), AZUL) + pto(c.X(r.Q), c.Y(r.Jgh), 6) + T(14, 18, 'Ahora: ' + un(r.Jgh, r.Jgh >= 100 ? 0 : 1, 'g/h') + ' con ' + un(r.Q, 2, 'm³/s') + '.', 'f-ts', 'start', 'fill:' + C.tinta);
    }
  });

  /* ================= El ecofiltro: el azufre ================= */
  // lo que el laboratorio permite concluir: el veredicto de la versión de 2026-20
  function veredictoLab(r) {
    var S = r.S, s = r.s, v = '', alk = s.alk / 1000, Qp = S.Qp, full = isFinite(S.ST) ? (S.J / Qp) * M.MWSO4 * 1000 : NaN;
    if (S.J <= 0) return 'El ecofiltro no está retirando H₂S: no hay nada que buscar en la purga.';
    if (s.labSO4 == null && s.labPH == null) return 'Escoja lo que midió el laboratorio en la purga. Si los ' + un(S.J * MW * 60, 1, 'g/min') + ' que deja el gas se oxidaran todos a sulfato, la purga llevaría <b>' + so4(full) + '</b> de sulfato y tendría pH <b>' + num(M.pHof(S.J / Qp, alk), 1) + '</b>.';
    if (s.labSO4 != null && isFinite(full)) {
      var fr = s.labSO4 / full;
      v += 'Si los ' + un(S.J * MW * 60, 1, 'g/min') + ' que deja el gas se oxidaran a sulfato, la purga llevaría <b>' + so4(full) + '</b>. El laboratorio midió <b>' + so4(s.labSO4) + '</b>: aparece como sulfato el <b>' + (fr < 0.001 ? num(fr * 100, 4) : num(fr * 100, 2)) + NB + '%</b> de lo retirado. ';
      v += 'Con ese sulfato y alcalinidad de ' + un(s.alk, 1, 'meq/L') + ', la purga tendría pH <b>' + num(M.pHof(s.labSO4 / 1000 / M.MWSO4, alk), 1) + '</b>. ';
    }
    if (s.labPH != null) {
      var lo = 0, hi = 1; for (var i = 0; i < 80; i++) { var mid = (lo + hi) / 2; if (M.pHof(mid, alk) > s.labPH) lo = mid; else hi = mid; }
      v += 'Un pH de <b>' + num(s.labPH, 1) + '</b> pide unos <b>' + so4(lo * M.MWSO4 * 1000) + '</b> de sulfato, u otro ácido fuerte en cantidad equivalente. ';
    }
    return v + '<br>El balance no cierra si la remoción es biológica y completa. O el azufre se queda en el lecho como azufre elemental, que a la larga tapa el empaque y sube la caída de presión, o el H₂S no se está oxidando y la remoción que leen los sensores tiene otra explicación, o las mediciones no son del mismo momento ni del mismo punto. Cerrar el balance obliga a escoger, y a medir lo que falta.';
  }
  var AZUFRE = html({
    etiqueta: 'Balance', titulo: 'El H₂S que entra, repartido',
    alt: 'El H₂S que entra al ecofiltro, repartido entre lo que sale con el gas, el sulfato de la purga, el azufre elemental que se queda en el lecho y el H₂S disuelto en la purga; seis cifras del balance y lo que permite concluir lo que midió el laboratorio.',
    llenar: function (r) {
      var S = r.S, s = r.s, m = r.m;
      var inG = m.QG * m.Cin * MW * 60, outG = m.QG * r.P.Cout * MW * 60, so4G = S.toSO4 * MW * 60, s0G = S.toS0 * MW * 60, disG = S.dis * MW * 60;
      so4G = Math.max(so4G - disG * (s.fso4 / 100), 0); s0G = Math.max(s0G - disG * (1 - s.fso4 / 100), 0);
      var parts = [['Sale con el gas', outG, C.guia], ['Sulfato en la purga', so4G, '#B7791F'], ['Azufre elemental en el lecho', s0G, C.azul], ['H₂S disuelto en la purga', disG, AGUA]];
      var h = '<h4>Entran ' + un(inG, 1, 'g/min') + ' de H₂S</h4><div class="ec-pila">' + parts.map(function (p) { var fr = inG > 0 ? p[1] / inG : 0; return '<div style="flex:0 0 ' + (fr * 100).toFixed(2) + '%;background:' + p[2] + '">' + (fr > 0.12 ? '<span>' + un(fr * 100, 0, '%') + '</span>' : '') + '</div>'; }).join('') + '</div>';
      h += '<div class="ec-ley">' + parts.map(function (p) { return '<i style="background:' + p[2] + '"></i><span>' + p[0] + '</span><b>' + un(p[1], p[1] < 1 ? 2 : 1, 'g/min') + '</b>'; }).join('') + '</div>';
      h += '<div class="ec-tarjetas">' + tarjeta('Sulfato en la purga', isFinite(S.ST) ? so4(S.so4) : 'sin purga', un(S.Qp * 3600, 0, 'L/h') + ' de purga', false) +
        tarjeta('pH de la purga', isFinite(S.pH) ? num(S.pH, 1) : 'sin dato', s.neut ? 'con NaOH en el TK-103' : 'sin neutralizar · alcalinidad ' + un(s.alk, 1, 'meq/L'), isFinite(S.pH) && S.pH < 2) +
        tarjeta('NaOH para pH ' + num(s.pHset, 1), isFinite(S.naoh) ? un(S.naoh, S.naoh < 10 ? 1 : 0, 'kg/d') : 'sin dato', s.neut ? 'lo que gasta el TK-103' : 'lo que haría falta', false) +
        tarjeta('Azufre elemental', un(S.s0, S.s0 < 10 ? 1 : 0, 'kg/d'), un(S.s0 * 365 / 1000, 1, 't/año') + ' que se quedan en el empaque', S.s0 > 1) +
        tarjeta('H₂S retirado del gas', un(S.J * MW * 60, 1, 'g/min'), un(S.J * MW * 86400 / 1000, 1, 'kg/d'), false) +
        tarjeta('H₂S disuelto en la purga', un(S.dis * MW * 86400, 1, 'g/d'), un(r.P.CLbot * MW, 2, 'mg/L') + ' en el fondo', false) + '</div>';
      return h;
    }
  });
  var LABORATORIO = html({
    etiqueta: 'Laboratorio', titulo: 'Compare con el laboratorio',
    alt: 'Lo que exigiría en la purga la remoción que leen los sensores, frente a lo que midió el laboratorio, y lo que permite concluir.',
    llenar: function (r) { return '<h4>Compare con el laboratorio</h4><p class="ec-veredicto">' + veredictoLab(r) + '</p><p class="ec-nota">Escoja en los controles lo que midió el laboratorio: el sulfato, el pH o los dos.</p>'; }
  });
  var PHF = grafica({
    titulo: 'pH contra lo que llega a sulfato', vista: [400, 400],
    alt: 'El pH de la purga contra la fracción del H₂S retirado que llega a sulfato, en escala logarítmica, con el límite de pH 2 del equipo, el punto del caso y, si se escogió, el punto del laboratorio.',
    dibujar: function (r) {
      var S = r.S, s = r.s, alk = s.alk / 1000, Qp = S.Qp, full = isFinite(S.ST) ? (S.J / Qp) * M.MWSO4 * 1000 : NaN;
      var a = ejes({ x0: 56, x1: 384, y0: 40, y1: 330, xlog: true, xmin: 1e-6, xmax: 1, ymin: 0, ymax: 8, ny: 4, xlab: 'Fracción que llega a sulfato', ylab: 'pH de la purga', ylabOff: 38, clip: 'ecPhC', rejilla: r.e.grid });
      var o = a.svg, pts = [];
      if (isFinite(S.ST) && S.J > 0) {
        for (var j = 0; j <= 60; j++) { var fx = Math.pow(10, -6 + 6 * j / 60); pts.push([a.X(fx), a.Y(entre(M.pHof(fx * S.J / Qp, alk), 0, 8))]); }
        o += LN(a.o.x0, a.Y(2), a.o.x1, a.Y(2), ROJO) + T(a.o.x1 - 6, a.Y(2) - 6, 'pH 2 · límite del equipo', 'f-ts f-alerta', 'end');
        o += PA(poly(pts), AZUL, { 'clip-path': 'url(#ecPhC)' });
        var fNow = Math.max(s.fso4 / 100, 1e-6), pNow = M.pHof(fNow * S.J / Qp, alk);
        o += pto(a.X(fNow), a.Y(entre(pNow, 0, 8)), 6) + (fNow > 0.01 ? T(a.o.x1 - 6, a.Y(2) - 28, 'el caso: ' + un(s.fso4, 0, '%'), 'f-v', 'end') : T(a.X(fNow) + 10, a.Y(entre(pNow, 0, 8)) - 12, 'el caso: ' + un(s.fso4, 0, '%'), 'f-v', 'start'));
        if (s.labSO4 != null && s.labPH != null && isFinite(full) && full > 0) {
          var fl = entre(s.labSO4 / full, 1e-6, 1);
          o += E('rect', { x: r1(a.X(fl) - 6), y: r1(a.Y(s.labPH) - 6), width: 12, height: 12, style: 'fill:#fff;stroke:' + C.alerta + ';stroke-width:2' }) + T(a.X(fl) + 12, a.Y(s.labPH) + 5, 'laboratorio', 'f-v', 'start', 'fill:' + C.alerta);
        }
      } else o += T((a.o.x0 + a.o.x1) / 2, (a.o.y0 + a.o.y1) / 2, 'Sin purga o sin remoción no hay pH estacionario', 'f-ts', 'middle');
      return o;
    }
  });

  /* ================= El ecofiltro: el diseño ================= */
  /* Las palancas para llegar a 20 ppm se buscan con el modelo (solveFor, por bisección): son cuentas pesadas, así que con el
     control en movimiento se hacen cuando el estudiante lo suelta. */
  function pesada(spec) {
    var dibujar = spec.poner;
    spec.poner = function (r, modo, X) {
      var self = this; clearTimeout(this._to);
      if (modo === 'cambio') { this._to = setTimeout(function () { if (X.figura.estado === 'lista') dibujar.call(self, X.R(), 'fijo', X); }, 220); return; }
      dibujar.call(this, r, modo, X);
    };
    return spec;
  }
  var NEC = { clave: null, filas: null };
  function necesidades(r) {
    var k = JSON.stringify(M.CLAVES_MODELO.map(function (x) { return r.s[x]; }));
    if (NEC.clave === k) return NEC.filas;
    var s = r.s, fixedQ = Object.assign({}, s, { fanMode: 'q', qset: r.Q }), rows = [];
    var need = function (st, key, lo, hi, lg, fmt) {
      var x = M.solveFor(st, key, CRIT, lo, hi, lg);
      if (x.all) return ['si', 'ya cumple', null];
      if (x.none) return ['no', 'no alcanza en el rango: lo mejor deja ' + ppm(x.best) + NB + 'ppm', null];
      return ['', fmt(x.v), x.v];
    };
    if (r.cout <= CRIT) rows.push(['Ya cumple', 'sin dato', 'Salen ' + ppm(r.cout) + NB + 'ppm', '', 'si']);
    else {
      var nL = need(fixedQ, 'L', 1, 400, true, function (v) { return un(v, 1, 'm'); });
      rows.push(['Altura del lecho, con el mismo caudal', un(s.L, 1, 'm'), nL[1], nL[2] ? 'un lecho ' + num(nL[2] / s.L, 1) + ' veces más alto' : '', nL[0]]);
      var nQ = need(fixedQ, 'qset', 0.01, 3, true, function (v) { return un(v, 3, 'm³/s'); });
      rows.push(['Caudal de gas, con la misma altura', un(r.Q, 2, 'm³/s'), nQ[1], nQ[2] ? 'trata ' + un(nQ[2] / r.Q * 100, 0, '%') + ' del gas de hoy' : '', nQ[0]]);
      var nR = need(fixedQ, 'qrec', 0, 4000, false, function (v) { return un(v, 0, 'L/min'); });
      rows.push(['Recirculación de la PS-101', un(s.qrec, 1, 'L/min'), nR[1], nR[0] === 'no' ? 'la película de líquido no da para tanto' : '', nR[0]]);
      var nA = need(fixedQ, 'act', 0, 40, false, function (v) { return '×' + num(v, 1); });
      rows.push(['Actividad de la biopelícula', '×' + num(s.act, 2), nA[1], nA[0] === 'no' ? 'el techo de la transferencia es ' + un(r.ceil * 100, 1, '%') : '', nA[0]]);
      var t = Object.assign({}, fixedQ), cin = s.cin, nS = 0;
      while (cin > CRIT && nS < 12) { t.cin = cin; cin = M.C2ppm(M.profiles(M.modelOf(t), 60).Cout); nS++; }
      rows.push(['Ecofiltros iguales en serie', '1', cin <= CRIT ? String(nS) : 'más de 12', 'cada uno recibe la salida del anterior', cin <= CRIT ? '' : 'no']);
    }
    NEC.clave = k; NEC.filas = rows;
    return rows;
  }
  var NECESIDAD = pesada(html({
    titulo: 'Para llegar a 20 ppm', ancha: true,
    alt: 'Una tabla con cada palanca, su valor de hoy y lo que haría falta para que salgan 20 ppm con lo demás como está: la altura del lecho, el caudal de gas, la recirculación, la actividad de la biopelícula y cuántos ecofiltros iguales en serie.',
    llenar: function (r) {
      var rows = necesidades(r);
      return '<h4>Con lo demás como está</h4><table class="ec-tabla"><thead><tr><th>Palanca</th><th>Hoy</th><th>Para 20' + NB + 'ppm</th></tr></thead><tbody>' +
        rows.map(function (q) { return '<tr><td>' + q[0] + (q[3] ? '<small>' + q[3] + '</small>' : '') + '</td><td>' + q[1] + '</td><td class="' + (q[4] || '') + '">' + q[2] + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<p class="ec-nota">Cada palanca mueve la salida de manera distinta. La altura y el caudal cambian el tiempo que pasa el gas en el lecho; el riego cambia la película de líquido, que es donde está la resistencia; la biología solo ayuda hasta el techo que pone la transferencia de masa.</p>';
    }
  }));
  function barridoD(r, key, xs) { var t2 = Object.assign({}, r.s, { fanMode: 'q', qset: r.Q }); return xs.map(function (x) { t2[key] = x; var mm = M.modelOf(t2), P = M.profiles(mm, 60); return { x: x, out: M.C2ppm(P.Cout), eff: P.eff }; }); }
  function serie(a, b, n) { var xs = []; for (var i = 0; i <= n; i++) xs.push(a + (b - a) * i / n); return xs; }
  function barridoDiseno(key, etiqueta, titulo, xs, xlab) {
    return pesada(grafica({
      etiqueta: etiqueta, titulo: titulo, vista: [400, 400],
      alt: 'La salida del ecofiltro contra ' + min(titulo) + ', con el caudal de hoy fijo, el criterio de 20 ppm y el punto de hoy.',
      dibujar: function (r) {
        var sw = barridoD(r, key, xs), ymax = Math.max(r.s.cin, 30) * 1.05, x0 = xs[0], x1 = xs[xs.length - 1];
        var a = ejes({ x0: 62, x1: 378, y0: 40, y1: 330, xmin: x0, xmax: x1, ymin: 0, ymax: ymax, nx: 5, ny: 5, xlab: xlab, ylab: 'Salida, ppm', clip: 'ecD' + key, rejilla: r.e.grid });
        return a.svg + LN(a.o.x0, a.Y(CRIT), a.o.x1, a.Y(CRIT), ROJO) + T(a.o.x1 - 6, a.Y(CRIT) - 6, '20' + NB + 'ppm', 'f-ts f-alerta', 'end') + PA(poly(sw.map(function (p) { return [a.X(p.x), a.Y(p.out)]; })), AZUL, { 'clip-path': 'url(#ecD' + key + ')' }) + pto(a.X(entre(r.s[key], x0, x1)), a.Y(r.cout), 5.5);
      }
    }));
  }
  var DIS_L = barridoDiseno('L', 'Altura', 'La altura del lecho', serie(1, 30, 30), 'L, m');
  var DIS_REC = barridoDiseno('qrec', 'Recirculación', 'La recirculación', serie(0, 600, 30), 'Recirculación, L/min');
  var DIS_ACT = pesada(grafica({
    etiqueta: 'Actividad', titulo: 'La actividad de la biopelícula', vista: [400, 400],
    alt: 'La remoción del ecofiltro contra la actividad de la biopelícula, con el caudal de hoy fijo, el techo de la transferencia y el punto de hoy.',
    dibujar: function (r) {
      var sw = barridoD(r, 'act', serie(0, 5, 30));
      var c = ejes({ x0: 62, x1: 380, y0: 40, y1: 330, xmin: 0, xmax: 5, ymin: 0, ymax: 100, nx: 5, ny: 5, xlab: 'Actividad, veces la calibrada', ylab: 'Remoción, %', clip: 'ecDact', rejilla: r.e.grid });
      return c.svg + LN(c.o.x0, c.Y(r.ceil * 100), c.o.x1, c.Y(r.ceil * 100), 'stroke:' + C.oliva + ';stroke-width:1.5;stroke-dasharray:6 4') + T(c.o.x1 - 6, c.Y(r.ceil * 100) - 6, 'techo ' + un(r.ceil * 100, 1, '%'), 'f-ts', 'end', 'fill:' + C.oliva) +
        PA(poly(sw.map(function (p) { return [c.X(p.x), c.Y(p.eff * 100)]; })), AZUL, { 'clip-path': 'url(#ecDact)' }) + pto(c.X(entre(r.s.act, 0, 5)), c.Y(r.eff * 100), 5.5);
    }
  }));

  /* ================= Los controles: cada uno cambia solo su clave ================= */
  var siMan = function (e) { return e.modo === 'man'; }, siAuto = function (e) { return e.modo === 'auto'; };
  var CONTROLES = {
    // la planta en el tiempo
    carga: { etiqueta: 'Carga de H₂S', tipo: 'opciones', columnas: 3, nota: 'cambiarla vuelve a empezar la corrida',
      opciones: [{ valor: 'semana', texto: 'Semana típica' }, { valor: 'seca', texto: 'Temporada seca' }, { valor: 'escalon', texto: 'Escalón' }] },
    modo: { etiqueta: 'Operación del V-101', tipo: 'opciones', opciones: [{ valor: 'man', texto: 'Manual' }, { valor: 'auto', texto: 'Automático' }] },
    af: { etiqueta: 'Frecuencia del motor', min: 20, max: 60, paso: 0.5, decimales: 1, unidad: 'Hz', ver: siMan },
    sp: { etiqueta: 'Consigna de H₂S a la salida', min: 5, max: 60, paso: 1, decimales: 0, unidad: 'ppm', nota: 'el criterio interno es de 20 ppm', ver: siAuto },
    lim: { etiqueta: 'Límite de presión del tanque', tipo: 'opciones', opciones: [{ valor: true, texto: 'Con límite' }, { valor: false, texto: 'Sin límite' }], nota: 'no lo deja pasar de −50 Pa', ver: siAuto },
    ductos: { etiqueta: 'Ductos y separadores', tipo: 'opciones', opciones: [{ valor: 'clean', texto: 'Limpios' }, { valor: 'dirty', texto: 'Sucios' }] },
    // el ecofiltro
    cin: { etiqueta: 'H₂S a la entrada', min: 10, max: 1800, paso: 5, decimales: 0, unidad: 'ppm', nota: 'el tanque da entre 100 y 500 ppm' },
    fanMode: { etiqueta: 'Cómo se fija el V-101', tipo: 'opciones', opciones: [{ valor: 'f', texto: 'Variador' }, { valor: 'q', texto: 'Caudal fijado' }] },
    f: { etiqueta: 'Frecuencia del variador', min: 15, max: 60, paso: 0.5, decimales: 1, unidad: 'Hz', ver: function (e) { return e.fanMode === 'f'; } },
    qset: { etiqueta: 'Caudal de gas', min: 0.2, max: 3, paso: 0.01, decimales: 2, unidad: 'm³/s', ver: function (e) { return e.fanMode === 'q'; } },
    lkd: { etiqueta: 'Resistencia de ductos y separadores', min: 1.65, max: 3.65, paso: 0.01, nota: 'escala logarítmica', formato: function (v) { return num(Math.pow(10, v), 0) + NB + 'Pa·s²/m⁶'; } },
    L: { etiqueta: 'Altura del lecho', min: 1, max: 30, paso: 0.1, decimales: 1, unidad: 'm', nota: 'instalada: 6 m' },
    A: { etiqueta: 'Sección de la torre', min: 2, max: 30, paso: 0.1, decimales: 1, unidad: 'm²', nota: 'instalada: 7,3 m²' },
    qrec: { etiqueta: 'Recirculación, bomba PS-101', min: 0, max: 400, paso: 0.1, decimales: 1, unidad: 'L/min', nota: 'la planta reporta unos 170 L/min' },
    qmu: { etiqueta: 'Agua de reposición', min: 0, max: 2000, paso: 10, decimales: 0, unidad: 'L/h', nota: 'sale la misma cantidad como purga' },
    wet: { etiqueta: 'Empaque que moja el aspersor', min: 5, max: 100, paso: 1, decimales: 0, unidad: '%' },
    alk: { etiqueta: 'Alcalinidad del agua de reposición', min: 0, max: 10, paso: 0.1, decimales: 1, unidad: 'meq/L', nota: 'no se ha medido; 0 es lo más ácido' },
    neut: { etiqueta: 'Neutralizar con NaOH en el TK-103', tipo: 'opciones', opciones: [{ valor: false, texto: 'No' }, { valor: true, texto: 'Sí' }] },
    pHset: { etiqueta: 'pH objetivo de la purga', min: 3, max: 8, paso: 0.1, decimales: 1, ver: function (e) { return !!e.neut; } },
    act: { etiqueta: 'Actividad de las oxidantes de azufre', min: 0, max: 3, paso: 0.01, nota: '×1 es la calibrada', formato: function (v) { return '×' + num(v, 2); } },
    fso4: { etiqueta: 'H₂S retirado que llega a sulfato', min: 0, max: 100, paso: 1, decimales: 0, unidad: '%', nota: 'el resto, azufre elemental' },
    lab: { etiqueta: 'Lo que midió el laboratorio', tipo: 'opciones', columnas: 2, opciones: [{ valor: 'no', texto: 'Nada' }, { valor: 'so4', texto: 'Sulfato' }, { valor: 'ph', texto: 'pH' }, { valor: 'los', texto: 'Los dos' }] },
    lso4: { etiqueta: 'Sulfato medido en la purga', min: -2, max: 4, paso: 0.01, nota: 'escala logarítmica', formato: function (v) { return so4(Math.pow(10, v)); }, ver: function (e) { return e.lab === 'so4' || e.lab === 'los'; } },
    labPH: { etiqueta: 'pH medido en la purga', min: 0, max: 14, paso: 0.1, decimales: 1, ver: function (e) { return e.lab === 'ph' || e.lab === 'los'; } },
    mol: { etiqueta: 'Moléculas de H₂S en el esquema', tipo: 'opciones', opciones: [{ valor: true, texto: 'Con' }, { valor: false, texto: 'Sin' }] },
    prof: { etiqueta: 'Perfil junto a la torre', tipo: 'opciones', opciones: [{ valor: true, texto: 'Con' }, { valor: false, texto: 'Sin' }] },
    grid: { etiqueta: 'Cuadrícula en las gráficas', tipo: 'opciones', opciones: [{ valor: true, texto: 'Con' }, { valor: false, texto: 'Sin' }] }
  };
  var CLAVES_ACT = ['carga', 'modo', 'af', 'sp', 'lim', 'ductos'];
  var CLAVES_EXP = ['cin', 'fanMode', 'f', 'qset', 'lkd', 'L', 'A', 'qrec', 'qmu', 'wet', 'alk', 'neut', 'pHset', 'act', 'fso4', 'lab', 'lso4', 'labPH'];
  var VISTA = ['mol', 'prof', 'grid'];
  // en cada escena del ecofiltro, «Más ajustes» trae todo lo que la escena no tiene a la vista (como la barra lateral de antes)
  function masDe(vistos, extra) { return CLAVES_EXP.filter(function (k) { return vistos.indexOf(k) < 0 && ['lso4', 'labPH', 'lab'].indexOf(k) < 0; }).concat(extra || []); }

  /* ================= Las configuraciones ================= */
  function resEco(r) { return 'Sale ' + ppm(r.cout) + NB + 'ppm, el ' + un(r.eff * 100, 1, '%') + ' de remoción, ' + un(r.Jgh, r.Jgh >= 100 ? 0 : 1, 'g/h') + ' retirados' + (isFinite(r.S.pH) ? ' y pH ' + num(r.S.pH, 1) + ' en la purga' : '') + '.'; }
  var PROMESA = null;
  function promesa() {
    if (!PROMESA) {
      var st = Object.assign({}, M.BASE, { fanMode: 'q', qset: 2.643, cin: 1800, lkd: Math.log10(45) }), r = M.compute(st, 80);
      var x = M.solveFor(Object.assign({}, st), 'L', st.cin * 1e-4, 1, 1000, true, 80);
      PROMESA = { eff: r.eff, L: x.v };
    }
    return 'Con el modelo calibrado con la planta, el lecho de 6 m retira el ' + un(PROMESA.eff * 100, 1, '%') + ' en ese punto; para el 99,99 % haría falta un lecho de unos ' + un(PROMESA.L, 0, 'm') + '.';
  }
  var CONS_EXP = VISTA.concat(CLAVES_ACT), CONS_ACT = VISTA.concat(CLAVES_EXP);
  function hechos(cambios) {
    var st = Object.assign({}, M.CASO, cambios), r = M.calcular(st), s = r.s;
    var h = [un(s.cin, 0, 'ppm') + ' a la entrada', s.fanMode === 'q' ? 'caudal fijado en ' + un(s.qset, 2, 'm³/s') + ' (' + un(s.qset / CFM, 0, 'cfm') + ')' : hz(s.f) + ' y ' + un(r.Q, 2, 'm³/s'),
      'lecho de ' + un(s.L, 1, 'm') + ' × ' + un(s.A, 1, 'm²'), 'riego de ' + un(s.qrec, 1, 'L/min') + ' + ' + un(s.qmu, 0, 'L/h') + ', moja el ' + un(s.wet, 0, '%'), 'actividad ×' + num(s.act, 2)];
    if (s.labSO4 != null) h.push('laboratorio: sulfato < ' + un(s.labSO4, 1, 'mg/L') + ' y pH ' + num(s.labPH, 1));
    return h.join(' · ') + '.';
  }
  function eco_(o) {
    o.parte = 'ecofiltro'; o.conserva = CONS_EXP; if (!o.resultado) o.resultado = resEco;
    var desc = o.fija, cache = null;
    Object.defineProperty(o, 'fija', { get: function () { if (!cache) cache = desc + ' <span class="ec-hechos">' + hechos(o.cambios) + '</span>'; return cache; } });
    return o;
  }
  var CONFIGURACIONES = [
    { id: 'corrida', parte: 'planta', conserva: CONS_ACT, ceja: 'La actividad de clase', titulo: 'La semana típica en manual', cambios: {},
      fija: 'Una semana típica de carga, con el V-101 en manual a 45 Hz, la consigna del automático en 20 ppm, el límite de presión puesto y los ductos limpios.',
      resultado: function (r) { return 'A 45 Hz el tanque queda en ' + un(r.act.hyd.dP, 0, 'Pa') + ' y está en succión desde ' + hz(r.act.piso) + '.'; },
      alerta: function (r) { return r.act.hyd.dP > 0.5; } },
    eco_({ id: 'referencia', ceja: 'Tesis de maestría · modelo calibrado', titulo: 'Operación de referencia', cambios: {},
      fija: 'El ecofiltro con el caudal con que se calibró el modelo, unos 1,2 m³/s con el variador a 45 Hz, y 450 ppm a la entrada, la carga con que los informes del proyecto cierran el balance de operación. El riego recircula unos 170 L/min con 240 L/h de agua de reposición, y la biopelícula tiene la actividad calibrada con datos de operación de la planta: el explorador reproduce la curva de salida contra entrada de la tesis.',
      alerta: function (r) { return r.cout > CRIT; } }),
    eco_({ id: 'carga', ceja: 'Ejemplo del explorador', titulo: 'Carga alta', cambios: { cin: 1000 },
      fija: 'La misma operación con 1000 ppm a la entrada, una carga como las de los meses secos. El lecho retira más gramos por hora, pero la remoción baja: el consumo en la biopelícula crece con la raíz de la concentración, no con la concentración.',
      alerta: function (r) { return r.cout > CRIT; } }),
    eco_({ id: 'promesa', ceja: 'Especificación del equipo', titulo: 'La promesa de diseño', cambios: { fanMode: 'q', qset: 2.643, cin: 1800, lkd: Math.log10(45) },
      fija: 'El equipo se especificó para retirar el 99,99 % del H₂S con hasta 5600 cfm y entre 10 y 1800 ppm a la entrada. Esta es la esquina más exigente de esa promesa: el caudal máximo con la carga máxima, con ductos de pérdidas mínimas.',
      resultado: function (r) { return resEco(r) + ' ' + promesa(); }, alerta: function (r) { return r.cout > CRIT; } }),
    eco_({ id: 'laboratorio', ceja: 'Diagnóstico de 2023', titulo: 'El laboratorio no encuentra sulfato', cambios: { lab: 'los', lso4: Math.log10(0.5), labPH: 2.5 }, escena: 'azufre',
      fija: 'La operación de referencia con dos datos del diagnóstico: menos de 0,5 mg/L de sulfato en el agua de recirculación (laboratorio, octubre de 2023) y el pH de 2,5 que reportaba la operación. Abre en El azufre, para compararlos con lo que exige la remoción que leen los sensores.',
      resultado: function (r) { var S = r.S, full = (S.J / S.Qp) * M.MWSO4 * 1000; return 'La remoción pediría ' + so4(full) + ' de sulfato en la purga; el laboratorio midió 0,5 mg/L.'; } }),
    eco_({ id: 'sinbio', ceja: 'Ejemplo del explorador', titulo: 'Biopelícula sin oxidantes de azufre', cambios: { act: 0.1 },
      fija: 'Un lecho arrancado en pocas horas, con un inóculo que casi no trae bacterias que oxiden azufre: la actividad queda en el 10 % de la calibrada. El líquido de recirculación se carga de H₂S y deja de absorber.',
      alerta: function (r) { return r.cout > CRIT; } }),
    eco_({ id: 'aspersor', ceja: 'Ejemplo del explorador', titulo: 'Aspersor que riega mal', cambios: { wet: 40 },
      fija: 'Un aspersor con ángulo o capacidad insuficientes deja seca buena parte del empaque. Aquí moja el 40 %: el resto ni transfiere ni mantiene viva la biopelícula.',
      alerta: function (r) { return r.cout > CRIT; } }),
    eco_({ id: 'fresca', ceja: 'Supuesto de la tesis', titulo: 'Solo agua fresca, sin recirculación', cambios: { qrec: 0 },
      fija: 'La tesis modela el riego como 240 L/h de agua fresca que pasa una sola vez. Sin la recirculación de la PS-101 la película de líquido es mucho más delgada y transfiere menos.',
      alerta: function (r) { return r.cout > CRIT; } }),
    eco_({ id: 'triple', ceja: 'Ejemplo del explorador', titulo: 'Biopelícula tres veces más activa', cambios: { act: 3 },
      fija: 'Lo que pasaría si las bacterias consumieran al triple de la actividad calibrada. La remoción sube, pero se queda bajo el techo que pone la transferencia de masa.',
      alerta: function (r) { return r.cout > CRIT; } }),
    eco_({ id: 'lento', ceja: 'Ejemplo del explorador', titulo: 'Ventilador a 30 Hz', cambios: { f: 30 },
      fija: 'El variador baja a 30 Hz, la mitad de la velocidad nominal: pasa menos gas, cada metro cúbico pasa más tiempo en el lecho y sale más limpio, pero el ecofiltro trata menos gas.',
      alerta: function (r) { return r.cout > CRIT; } })
  ];

  /* ================= Las escenas de la planta en el tiempo ================= */
  var DATOS_ACT = ['modo', 'af', 'ductos'];
  function kpiSalida(A) { return { etiqueta: 'H₂S a la salida', valor: ppm(A.yOut), unidad: 'ppm', nota: 'llegan ' + ppm(A.yIn) + NB + 'ppm · criterio de 20', alerta: A.yOut > CRIT }; }
  function kpiPresion(A) { var h = A.h; return { etiqueta: 'Presión del tanque', valor: sgn(h.dP), unidad: 'Pa', nota: h.dP > 0.5 ? 'sobrepresión: sale gas' : 'succión: entra aire', alerta: h.dP > 0.5 }; }
  function resumenFin(A) { var a = A.acc; return 'Terminó la corrida, ' + min(etiquetaCorrida()) + ': fugas de <b>' + kg(a.leak) + '</b>, ' + un(a.hOver, 0, 'h') + ' con más de 20 ppm a la salida, ' + kg(a.carbon) + ' al carbón y ' + un(a.kWh, 0, 'kWh') + '.'; }
  // el H₂S del tanque y lo que pasa en el tanque, con los números del instante
  function pasoTanque(A) {
    var h = A.h, tH = A.t / 3600, n = M.scenAt(A.ser, tH), C2 = M.ppm2C;
    return { titulo: 'El H₂S del tanque',
      texto: 'El H₂S que suelta el agua, ṅ(t), es la carga que cambia hora por hora. El lazo del biofiltro mueve 2,04 m³/s y le devuelve el gas con lo que no alcanzó a quitarle; el V-101 se lleva su caudal y las rendijas, lo que se escapa. El tanque, con 7000 m³ de gas, amortigua todo eso.',
      ec: 'V_T\\frac{dC_T}{dt} = \\dot n(t) + Q_E\\,C_F - (Q_E + Q + Q_{fuga})\\,C_T',
      num: 'C_T = ' + kc(A.CT, 3) + '\\ \\mathrm{mol/m^3}\\ (' + kn(A.cin, 1) + '\\ \\mathrm{ppm}) \\\\ Q_E + Q + Q_{fuga} = 2{,}04 + ' + kn(h.Q, 3) + ' + ' + kn(h.leak, 3) + ' = ' + kn(PLANT.QE + h.Q + h.leak, 3) + '\\ \\mathrm{m^3/s}',
      res: 'La carga que trae el agua en este instante equivale a ' + un(n, 0, 'ppm') + ' a la extracción de referencia. El ecofiltro deja pasar el ' + un((1 - A.eta) * 100, 0, '%') + ' de lo que le llega.',
      fuente: 'La tesis de maestría de Jesús Rafael Acevedo Mastrogiacomo: V<sub>T</sub> = 7000 m³, Q<sub>E</sub> = 2,04 m³/s y el biofiltro B-101 con cinética de orden ½. El libro todavía no trae el balance del tanque: es del explorador.' };
  }
  // la hidráulica de las cuentas: en manual, la de la frecuencia y los ductos escogidos (la corrida la toma en su próximo
  // paso, aunque la capa la tenga en pausa); en automático, la del instante de la corrida
  function hidr(r, A) { return A.mode === 'man' ? { h: r.act.hyd, f: r.e.af, K: r.act.K } : { h: A.h, f: A.f, K: A.K }; }
  function pasoCruce(r, A) {
    var hh = hidr(r, A), h = hh.h, f = hh.f, K = hh.K, bc = M.bedCoef(REF.L, REF.A), qg = M.QGEN / PATM, dq = h.Q - qg;
    return { titulo: 'El cruce con el ventilador',
      texto: 'Con el tanque abierto por sus rendijas, la curva del sistema no pasa por el origen: a la presión del tanque le toca empujar el gas, o le toca al ventilador chupar aire de afuera. El caudal es el que cumple a la vez la curva del ventilador y la del sistema, y se busca con Newton.',
      ec: 'c\\left(\\frac{f}{60}\\right)^2 - bQ^2 = (p_{atm} - p_T) + (K + \\beta)\\,Q^2 + \\alpha\\,Q',
      num: kn(FAN.c, 0) + '\\left(\\frac{' + kn(f, 1) + '}{60}\\right)^2 - ' + kn(FAN.b, 0) + '\\times' + kn(h.Q, 3) + '^2 = ' + kn(-h.dP, 0) + ' + (' + kn(K, 0) + ' + ' + kn(bc.beta, 0) + ')\\times' + kn(h.Q, 3) + '^2 + ' + kn(bc.alpha, 0) + '\\times' + kn(h.Q, 3) + ' \\\\ \\Delta p_V = ' + kn(h.dPfan, 0) + '\\ \\mathrm{Pa}',
      res: 'A ' + hz(f) + ' el V-101 da ' + un(h.dPfan, 0, 'Pa') + ' con ' + un(h.Q, 2, 'm³/s') + ', ' + (dq >= 0 ? un(dq, 2, 'm³/s') + ' más que el gas que suelta el agua (' + un(qg, 2, 'm³/s') + '): esa diferencia entra como aire por las rendijas.' : un(-dq, 2, 'm³/s') + ' menos que el gas que suelta el agua (' + un(qg, 2, 'm³/s') + '): lo que falta se escapa por las rendijas.') + ' La curva del sistema se empina a la derecha de esa línea porque, para sacar más gas del que se desprende, el ventilador tiene que chupar aire de afuera.',
      fuente: 'La curva del ventilador con las leyes de afinidad, sobre los datos del fabricante (c = 3125 Pa y b = 61 Pa·s²/m⁶, R² = 0,908); el lecho con la forma de Ergun ajustada a los 378 Pa medidos (α = 101 Pa·s/m³ y β = 153 Pa·s²/m⁶); K, de ductos y separadores. Los mismos números del problema 5 del capítulo 12.',
      libro: [LIBRO12 + '#eq-gas-afinidad', 'Libro, ecuación 12.8'] };
  }
  var PLANTA_ESC = {
    id: 'planta', titulo: 'La planta', corto: 'Planta',
    pregunta: '¿A qué frecuencia debe ir el V-101 para que el tanque no bote gas?',
    controles: ['carga', 'modo', 'af', 'sp', 'ductos'], mas: ['lim'], datos: DATOS_ACT,
    info: infoActividad,
    kpis: function (r) { var A = corrida(r.e), fuga = A.leakGh > 0.05; return [kpiSalida(A), kpiPresion(A), { etiqueta: 'Fugas del tanque', valor: fuga ? gh(A.leakGh) : '0', unidad: 'g/h', nota: fuga ? 'de H₂S sin tratar' : 'el tanque no bota gas', alerta: fuga }]; },
    veredicto: function (r) {
      var A = corrida(r.e), h = A.h;
      if (RUN.terminada) return { alerta: A.acc.leak > 1, html: resumenFin(A) };
      var c1 = h.dP > 0.5 ? 'El V-101 saca menos gas del que suelta el agua: el tanque está en <b>' + sgn(h.dP) + NB + 'Pa</b> y bota ' + un(A.leakGh, A.leakGh >= 100 ? 0 : 1, 'g/h') + ' de H₂S sin tratar.' : 'El tanque está en succión, ' + sgn(h.dP) + NB + 'Pa: entra aire y no se escapa gas.';
      return { alerta: h.dP > 0.5 || A.cout > CRIT, html: may(reloj(A.t)) + '. ' + c1 + ' Al ecofiltro llegan ' + ppm(A.cin) + ' y salen <b>' + ppm(A.cout) + NB + 'ppm</b>' + (A.cout > CRIT ? ', más que el criterio de 20.' : '.') };
    },
    prediccion: {
      base: { modo: 'man', af: 45 }, llevar: { modo: 'man', af: 35 },
      pregunta: function (rb) { return 'A 45 Hz, con ' + (rb.e.ductos === 'clean' ? 'los ductos limpios' : 'los ductos sucios') + ', el tanque queda en ' + un(rb.act.hyd.dP, 0, 'Pa') + '. Si el V-101 baja a 35 Hz, ¿qué le pasa al tanque?'; },
      opciones: ['Sigue en succión, con menos vacío', 'Sube por encima de la atmosférica y bota gas', 'Queda igual'],
      instruccion: 'En manual, lleve la frecuencia a 35 Hz y mire la presión del tanque.',
      cumple: function (e) { return e.modo === 'man' && Math.abs(e.af - 35) < 0.01; },
      correcta: function (rn, rb) { var a = rn.act.hyd.dP, b = rb.act.hyd.dP; return a > 0.5 ? 1 : (Math.abs(a - b) < 1 ? 2 : 0); },
      explica: function (rn, rb) { return 'A 35 Hz el tanque queda en ' + un(rn.act.hyd.dP, 0, 'Pa') + ' y bota ' + un(rn.act.hyd.leak * 3600, 0, 'm³/h') + ' de gas por las rendijas. El ventilador da ' + un(rn.act.hyd.Q, 2, 'm³/s') + ', menos que el gas que suelta el agua; el tanque queda en succión desde ' + hz(rn.act.piso) + '.'; }
    },
    figuras: [{ titulo: 'La planta', ancha: true, alt: 'La planta en el tiempo.', vistas: [PLANTA, ACTIVIDAD] }],
    calculo: function (r) {
      var A = corrida(r.e), h = hidr(r, A).h, Pt = h.PT;
      return {
        intro: 'La planta corre en el tiempo. El agua suelta gas a razón constante y el V-101 lo saca del tanque: si saca menos, el tanque sube de presión y el gas se escapa por las rendijas sin tratar; si saca más, entra aire de afuera. Las cuentas van con los números del instante en pantalla (' + reloj(A.t) + ').',
        pasos: [
          { titulo: 'El gas que suelta el agua',
            texto: 'El agua suelta ṁ = 1 kg/s de gas. Con la ley de los gases ideales, su producto presión por caudal es fijo; lo que el V-101 no se lleva sale por las rendijas, y si se lleva más, el último término cambia de signo y entra aire.',
            ec: '\\frac{RT}{M}\\,\\dot m = p_T\\,Q + \\lambda\\,p_T\\,(p_T - p_{atm})',
            num: '\\frac{8{,}314 \\times 298{,}15}{0{,}02897}\\times 1 = ' + kn(M.QGEN, 0) + ' = ' + kn(Pt, 0) + '\\times' + kn(h.Q, 3) + ' + 10^{-3}\\times' + kn(Pt, 0) + '\\times(' + kn(h.dP, 1) + ')',
            res: 'Son unos ' + un(M.QGEN / PATM, 2, 'm³/s') + ' de gas a la presión del sitio. Ahora ' + (h.dP > 0.5 ? 'salen ' + un(h.leak, 3, 'm³/s') + ' de gas por las rendijas.' : 'entran ' + un(h.infil, 3, 'm³/s') + ' de aire.'),
            fuente: 'ṁ = 1 kg/s y λ = 10⁻³ m³/(s·Pa) son de la tesis de Jesús Rafael Acevedo Mastrogiacomo; el balance del tanque es del explorador. La densidad del gas ideal está en el capítulo 12.',
            libro: [LIBRO12 + '#eq-gas-condiciones', 'Libro, ecuación 12.1'] },
          pasoCruce(r, A),
          { titulo: 'El piso de la succión',
            texto: 'Al frenar el ventilador baja el caudal, y llega una frecuencia en la que el V-101 se lleva justo el gas que suelta el agua: el tanque queda a la atmosférica. Por debajo, bota gas. Esa frecuencia se busca por bisección con el mismo cruce.',
            num: 'p_T - p_{atm} = 0 \\;\\Rightarrow\\; f = ' + kn(M.floorF(PLANT.K.clean), 1) + '\\ \\mathrm{Hz\\ con\\ ductos\\ limpios},\\quad ' + kn(M.floorF(PLANT.K.dirty), 1) + '\\ \\mathrm{Hz\\ con\\ sucios}',
            res: 'Con los ductos de ahora el piso está en ' + hz(r.act.piso) + '. Frenar el ventilador siempre baja el H₂S de salida, hasta ese piso.',
            fuente: 'Cálculo del explorador, con K = 900 Pa·s²/m⁶ para los ductos limpios y el doble para los sucios.' },
          pasoTanque(A),
          { titulo: 'De dónde sale el modelo', texto: SUPUESTOS_ACT }
        ],
        libro: [[LIBRO12 + '#sec-gas-ventiladores', 'Sección 12.2, Ventiladores y sopladores'], [LIBRO12 + '#eq-gas-condiciones', 'Ecuación 12.1, la densidad de un gas ideal'], [LIBRO12 + '#sec-gas-problemas', 'Problemas del capítulo 12']]
      };
    }
  };
  var CORRIDA_ESC = {
    id: 'corrida', titulo: 'La corrida', corto: 'Corrida',
    pregunta: '¿Cómo siguen la salida, el ventilador y el tanque a la carga que cambia?',
    controles: ['carga', 'modo', 'af', 'sp', 'ductos'], mas: ['lim'], datos: ['modo', 'af', 'sp'],
    info: infoActividad,
    kpis: function (r) {
      var A = corrida(r.e), h = A.h;
      return [{ etiqueta: 'H₂S que llega', valor: ppm(A.yIn), unidad: 'ppm', nota: 'al tanque de aquietamiento' },
        { etiqueta: 'Ventilador V-101', valor: num(A.f, 1), unidad: 'Hz', nota: un(h.Q, 2, 'm³/s') + ' · ' + un(UNOM * A.f / FAN.fnom, 0, 'r/min') },
        { etiqueta: 'Potencia', valor: num(h.kW, 1), unidad: 'kW', nota: 'en el eje · ' + un(A.acc.kWh, 0, 'kWh') + ' en la corrida' }];
    },
    veredicto: function (r) {
      var A = corrida(r.e);
      if (RUN.terminada) return { alerta: A.acc.leak > 1, html: resumenFin(A) };
      return { alerta: A.yOut > CRIT || A.h.dP > 0.5, html: may(reloj(A.t)) + ', ' + modoTxt(A) + ': el ecofiltro retira el <b>' + un(A.eta * 100, 0, '%') + '</b> y salen ' + ppm(A.yOut) + NB + 'ppm' + (A.h.dP > 0.5 ? ', con el tanque botando gas.' : '.') };
    },
    figuras: [TENDENCIAS],
    calculo: function (r) {
      var A = corrida(r.e), h = A.h, tauT = PLANT.VT / (PLANT.QE + h.Q + h.leak), ebrt = REF.A * REF.L / h.Q, liq = M.aLiq(), tauL = liq.hL * REF.A * REF.L / liq.QL;
      var eH = A.sp - A.yOut, eP = h.dP - PLANT.pSP;
      return {
        intro: 'Cada muestra de las tendencias sale de avanzar la planta en pasos de a lo sumo 10 s: el control escoge la frecuencia, el cruce del ventilador da el caudal y la presión, el tanque acumula H₂S y el ecofiltro, cuasiestacionario, quita lo que le toca con ese caudal y esa carga.',
        pasos: [
          { titulo: 'El control automático',
            texto: 'El AIC-102 es un PI sobre el H₂S de salida: si sale más de la consigna frena el ventilador, para que el gas pase más tiempo en el lecho, y si sale menos lo acelera. El PIC-101 pide la frecuencia que deja el tanque en −50 Pa, y el selector se queda con la mayor de las dos. Los que no mandan siguen a la salida, para que no haya saltos al cambiar de lazo.',
            ec: 'f = \\max(f_{AIC},\\, f_{PIC}),\\qquad f_{AIC} = K_c\\,e + \\frac{K_c}{\\tau_I}\\int e\\,dt',
            num: A.mode === 'auto' ? 'e_{AIC} = ' + kn(A.sp, 0) + ' - ' + kn(A.yOut, 1) + ' = ' + kn(eH, 1) + '\\ \\mathrm{ppm},\\quad e_{PIC} = ' + kn(h.dP, 0) + ' - (-50) = ' + kn(eP, 0) + '\\ \\mathrm{Pa} \\\\ f = ' + kn(A.f, 1) + '\\ \\mathrm{Hz}' : 'f = ' + kn(A.f, 1) + '\\ \\mathrm{Hz\\ (en\\ manual)}',
            res: A.mode === 'auto' ? quienManda(A).replace(/<\/?b>/g, '') : 'En manual la frecuencia es la del control. Pase a automático para ver los dos lazos.',
            fuente: 'K<sub>c</sub> = ' + num(M.CTL.KcH, 1) + ' Hz/ppm y τ<sub>I</sub> = ' + num(M.CTL.TiH / 60, 0) + ' min para el H₂S; K<sub>c</sub> = ' + num(M.CTL.KcP, 2) + ' Hz/Pa y τ<sub>I</sub> = ' + num(M.CTL.TiP / 60, 0) + ' min para la presión; la frecuencia entre 20 y 60 Hz. Sintonía del explorador.' },
          { titulo: 'Los analizadores',
            texto: 'El AIT-101 y el AIT-102 no leen el instante: responden con un retraso de primer orden de un minuto. Eso es lo que ve el control, y lo que muestran los números de arriba.',
            ec: 'y_{k+1} = y_k + (c - y_k)\\left(1 - e^{-\\Delta t/\\tau_A}\\right)',
            num: 'y_{salida} = ' + kn(A.yOut, 2) + '\\ \\mathrm{ppm}\\quad (c = ' + kn(A.cout, 2) + '\\ \\mathrm{ppm}),\\qquad \\tau_A = 60\\ \\mathrm{s}',
            fuente: 'Supuesto del explorador.' },
          { titulo: 'Los tiempos de la planta',
            texto: 'El tanque amortigua la carga: el H₂S que llega al ecofiltro sigue a lo que suelta el agua con un retraso del orden de su tiempo de residencia. El gas cruza el lecho en segundos y el líquido que baja por el empaque tarda minutos. Frente a una carga que cambia en horas, la salida sigue a la entrada casi al instante, como concluye la tesis: el ecofiltro es lo más rápido de la planta y el tanque lo más lento.',
            ec: '\\tau_T = \\frac{V_T}{Q_E + Q + Q_{fuga}},\\qquad \\text{EBRT} = \\frac{A\\,L}{Q},\\qquad \\tau_L = \\frac{h_L\\,A\\,L}{Q_L}',
            num: '\\tau_T = \\frac{7000}{' + kn(PLANT.QE + h.Q + h.leak, 2) + '} = ' + kn(tauT / 60, 0) + '\\ \\mathrm{min},\\quad \\text{EBRT} = \\frac{7{,}3\\times 6}{' + kn(h.Q, 2) + '} = ' + kn(ebrt, 0) + '\\ \\mathrm{s},\\quad \\tau_L = ' + kn(tauL / 60, 0) + '\\ \\mathrm{min}',
            res: 'El líquido retiene el ' + un(liq.hL * 100, 1, '%') + ' del lecho. La biopelícula va con actividad constante, como en la tesis. En biopercoladores de H₂S ya aclimatados, la literatura reporta que un salto de carga apenas baja la remoción y que se recupera en pocas horas; las adaptaciones de días aparecen después de periodos largos sin carga.',
            fuente: 'EBRT es el tiempo de residencia en lecho vacío, por su sigla en inglés. Cálculo del explorador con el lecho de 7,3 m² y 6 m.' },
          pasoTanque(A)
        ],
        libro: [[LIBRO12 + '#sec-gas-ventiladores', 'Sección 12.2, Ventiladores y sopladores']]
      };
    }
  };
  var PRESIONES_ESC = {
    id: 'presiones', titulo: 'Las presiones', corto: 'Presiones',
    pregunta: '¿Cuánta presión da el ventilador, y en qué se gasta a lo largo del tren?',
    controles: ['modo', 'af', 'sp', 'ductos'], mas: ['carga', 'lim'], datos: ['af', 'ductos'],
    info: infoActividad,
    kpis: function (r) {
      var A = corrida(r.e), h = A.h, mx = Math.max(Math.abs(Math.min.apply(null, h.nodes)), Math.max.apply(null, h.nodes));
      return [{ etiqueta: 'Δp del V-101', valor: num(h.dPfan, 0), unidad: 'Pa', nota: un(h.Q, 2, 'm³/s') + ' a ' + hz(A.f) }, kpiPresion(A),
        { etiqueta: 'Mayor variación', valor: num(mx / PATM * 100, 1), unidad: '%', nota: 'de la atmosférica: el gas, incompresible' }];
    },
    veredicto: function (r) {
      var A = corrida(r.e), h = A.h, KQ = A.K * h.Q * h.Q;
      return { alerta: h.dP > 0.5, html: 'El V-101 sube <b>' + un(h.dPfan, 0, 'Pa') + '</b>; los ductos y separadores se llevan ' + num(KQ, 0) + ' y el lecho ' + num(h.bed, 0) + '.' };
    },
    prediccion: {
      base: { modo: 'man', af: 45, ductos: 'clean' }, llevar: { modo: 'man', af: 45, ductos: 'dirty' },
      pregunta: function (rb) { return 'A 45 Hz y con los ductos limpios, el tanque queda en ' + un(rb.act.hyd.dP, 0, 'Pa') + '. Si los separadores se cargan y la resistencia se dobla, ¿qué le pasa al tanque?'; },
      opciones: ['Sigue en succión, con menos vacío', 'Sube por encima de la atmosférica y bota gas', 'Queda igual: el ventilador compensa'],
      instruccion: 'En manual a 45 Hz, ponga los ductos sucios y mire la presión del tanque.',
      cumple: function (e) { return e.modo === 'man' && Math.abs(e.af - 45) < 0.01 && e.ductos === 'dirty'; },
      correcta: function (rn, rb) { var a = rn.act.hyd.dP; return a > 0.5 ? 1 : (Math.abs(a - rb.act.hyd.dP) < 1 ? 2 : 0); },
      explica: function (rn, rb) { return 'Con los ductos sucios el caudal baja a ' + un(rn.act.hyd.Q, 2, 'm³/s') + ' y el tanque sube a ' + un(rn.act.hyd.dP, 0, 'Pa') + '. Para volver a la succión, el V-101 tiene que pasar de ' + hz(rn.act.piso) + ', y gasta ' + un(M.plantHyd(rn.act.piso, rn.act.K).kW, 1, 'kW') + ' en ese punto.'; }
    },
    figuras: [PRESION, VENT_ACT],
    calculo: function (r) {
      var A = corrida(r.e), hh = hidr(r, A), h = hh.h, n = h.nodes, mx = Math.max(Math.abs(Math.min.apply(null, n)), Math.max.apply(null, n)), bc = M.bedCoef(REF.L, REF.A), KQ = hh.K * h.Q * h.Q, s = PLANT.split;
      return {
        intro: 'Las presiones del tren se apartan muy poco de la atmosférica, así que el gas se trata como incompresible y vale el balance de energía mecánica con pérdidas entre el tanque y la salida de la chimenea. El caudal sale del cruce de la curva del ventilador con la del sistema.',
        pasos: [
          { titulo: 'El gas, como un líquido',
            texto: 'A 82,6 kPa y 25 °C el aire húmedo tiene ρ = ' + un(M.GAS.rho, 3, 'kg/m³') + '. Si la presión cambia poco, la densidad también, y el gas se calcula con las ecuaciones de los líquidos. El libro pone el umbral en un cambio de presión de 10 %.',
            ec: '\\frac{\\Delta\\rho}{\\rho} \\approx \\frac{\\Delta p}{p}',
            num: '\\frac{\\Delta p}{p} = \\frac{' + kn(mx, 0) + '}{82\\,600} = ' + kn(mx / PATM * 100, 1) + '\\ \\%',
            res: 'Muy por debajo del 10 %: el gas se trata como un fluido incompresible.',
            fuente: 'La presión del sitio, 82,6 kPa a 1780 m de altitud, es de la tesis.',
            libro: [LIBRO12 + '#sec-gas-compresible', 'Libro, sección 12.1'] },
          { titulo: 'El balance de energía mecánica',
            texto: 'Entre el tanque y la salida de la chimenea, en presiones: lo que entrega el ventilador más la presión del tanque se gasta en los ductos y separadores y en el lecho. La energía cinética de la salida va dentro de K.',
            ec: 'p_T + \\Delta p_V = p_{atm} + K\\,Q^2 + \\alpha\\,Q + \\beta\\,Q^2',
            num: kn(h.dP, 0) + ' + ' + kn(h.dPfan, 0) + ' = 0 + ' + kn(KQ, 0) + ' + ' + kn(h.bed, 0) + '\\ \\mathrm{Pa}',
            res: 'K = ' + un(hh.K, 0, 'Pa·s²/m⁶') + ' en ductos y separadores; α = ' + un(bc.alpha, 0, 'Pa·s/m³') + ' y β = ' + un(bc.beta, 0, 'Pa·s²/m⁶') + ' en el lecho.',
            fuente: 'Las presiones son manométricas. Los coeficientes del lecho tienen la forma de Ergun, ajustada a los 378 Pa medidos en la planta.',
            libro: ['flujo-de-fluidos-en-tuberias.html#eq-tub-energia', 'Libro, ecuación 10.1'] },
          { titulo: 'La curva del ventilador y su potencia',
            texto: 'La presión del ventilador va con el cuadrado de la velocidad de giro, y la del variador va con la frecuencia: son las leyes de afinidad. La potencia al eje es el caudal por la presión entre la eficiencia.',
            ec: '\\Delta p_V = c\\left(\\frac{f}{60}\\right)^2 - b\\,Q^2,\\qquad W = \\frac{Q\\,\\Delta p_V}{\\eta}',
            num: '\\Delta p_V = 3125\\left(\\frac{' + kn(hh.f, 1) + '}{60}\\right)^2 - 61\\times' + kn(h.Q, 3) + '^2 = ' + kn(h.dPfan, 0) + '\\ \\mathrm{Pa} \\\\ W = \\frac{' + kn(h.Q, 3) + '\\times' + kn(h.dPfan, 0) + '}{0{,}65} = ' + kn(h.kW, 2) + '\\ \\mathrm{kW}',
            fuente: 'c y b, del ajuste a los datos del fabricante; la eficiencia de 65 % es un supuesto del explorador.',
            libro: [LIBRO12 + '#eq-gas-potencia-ventilador', 'Libro, ecuación 12.6'] },
          pasoCruce(r, A),
          { titulo: 'El reparto de K',
            texto: 'Para dibujar la presión punto por punto hace falta repartir K entre los tramos: el 40 % antes del ventilador (el ducto del tanque y el D-101), el 10 % entre el ventilador y el ecofiltro y el 50 % en el D-102, el tanque de adsorción y la chimenea.',
            num: '\\text{succión: } ' + kn(-s[0] * KQ, 0) + ',\\quad \\text{descarga: } ' + kn(-s[1] * KQ, 0) + ',\\quad \\text{salida: } ' + kn(-s[2] * KQ, 0) + '\\ \\mathrm{Pa}',
            fuente: 'El reparto es un supuesto del explorador.' }
        ],
        libro: [[LIBRO12 + '#sec-gas-compresible', 'Sección 12.1, Flujo de gases con densidad variable'], [LIBRO12 + '#eq-gas-afinidad', 'Ecuación 12.8, las leyes de afinidad'], [LIBRO12 + '#eq-gas-potencia-ventilador', 'Ecuación 12.6, la potencia del ventilador'], ['flujo-de-fluidos-en-tuberias.html#eq-tub-energia', 'Ecuación 10.1, el balance de energía mecánica'], ['particulas-en-un-fluido.html#eq-par-ergun', 'Ecuación 16.10, la ecuación de Ergun']]
      };
    }
  };
  var REMOCION_ESC = {
    id: 'remocion', titulo: 'La remoción y la carga', corto: 'Remoción',
    pregunta: '¿Por qué la remoción del ecofiltro cae cuando llega más H₂S?',
    controles: ['modo', 'af', 'sp', 'ductos'], mas: ['carga', 'lim'], datos: ['af', 'ductos'],
    info: infoActividad,
    kpis: function (r) {
      var A = corrida(r.e), Qn = A.h.Q, c20 = cin20(Qn, xmaxIO());
      return [{ etiqueta: 'Remoción ahora', valor: num(A.eta * 100, 0), unidad: '%', nota: 'llegan ' + ppm(A.cin) + NB + 'ppm' },
        { etiqueta: 'Techo de la transferencia', valor: num(M.aCeil(Qn) * 100, 0), unidad: '%', nota: 'con ' + un(Qn, 2, 'm³/s') },
        { etiqueta: 'Carga para 20 ppm', valor: num(c20, 0), unidad: 'ppm', nota: 'lo más que puede llegar' }];
    },
    veredicto: function (r) {
      var A = corrida(r.e), Qn = A.h.Q;
      return { alerta: false, html: 'Con ' + un(Qn, 2, 'm³/s') + ' el ecofiltro retira el <b>' + un(M.etaOf(Qn, 50) * 100, 0, '%') + '</b> de 50 ppm, el ' + un(M.etaOf(Qn, 200) * 100, 0, '%') + ' de 200 y el ' + un(M.etaOf(Qn, 700) * 100, 0, '%') + ' de 700.' };
    },
    prediccion: {
      base: { modo: 'man', af: 45 }, llevar: { modo: 'man', af: 40 },
      pregunta: function (rb) { return 'A 45 Hz el ecofiltro retira el ' + un(rb.act.eta200 * 100, 1, '%') + ' de una carga de 200 ppm. Si el V-101 baja a 40 Hz, ¿qué pasa con esa remoción?'; },
      opciones: ['Sube', 'Baja', 'No cambia'],
      instruccion: 'En manual, lleve la frecuencia a 40 Hz y mire la curva azul.',
      cumple: function (e) { return e.modo === 'man' && Math.abs(e.af - 40) < 0.01; },
      correcta: function (rn, rb) { var d = rn.act.eta200 - rb.act.eta200; return d > 0.002 ? 0 : (d < -0.002 ? 1 : 2); },
      explica: function (rn, rb) { return 'A 40 Hz retira el ' + un(rn.act.eta200 * 100, 1, '%') + ' de 200 ppm. Con menos caudal el gas pasa más tiempo en el lecho y toda la curva sube; pero no puede bajar del piso de la succión, ' + hz(rn.act.piso) + ', sin que el tanque bote gas.'; }
    },
    figuras: [ETA_FIG, IO_FIG],
    calculo: function (r) {
      var A = corrida(r.e), Qn = A.h.Q, ce = M.aCeil(Qn), k = M.transfer(M.modelOf(Object.assign({}, M.BASE, { fanMode: 'q', qset: Qn })));
      return {
        intro: 'La remoción no es una constante del equipo. Con poca carga el límite es la transferencia gas-líquido; con mucha, la biopelícula, que consume con la raíz de la concentración.',
        pasos: [
          { titulo: 'El techo de la transferencia',
            texto: 'Si la biopelícula consumiera al instante todo lo que se disuelve, el líquido no tendría H₂S y la remoción solo dependería del contacto entre el gas y la película. Depende del caudal y del riego, no de la carga.',
            ec: '\\eta_{\\text{máx}} = 1 - \\exp\\!\\left(-\\frac{K_L a_w\\,H\\,L}{u_G}\\right)',
            num: '\\eta_{\\text{máx}} = 1 - \\exp\\!\\left(-\\frac{' + kn(k.KLa, 4) + '\\times 2{,}54\\times 6}{' + kn(Qn / REF.A, 3) + '}\\right) = ' + kn(ce * 100, 1) + '\\ \\%',
            fuente: 'H = 2,54 es la constante de Henry adimensional del H₂S a 25 °C (C<sub>L</sub>/C<sub>G</sub>); el lecho y el riego son los de la operación de referencia. El libro todavía no tiene el capítulo de la transferencia de masa: es del explorador.' },
          { titulo: 'El consumo en la biopelícula',
            texto: 'La cinética de Monod integrada en el espesor de la biopelícula. A las concentraciones de la planta se comporta como de orden ½: si la carga se cuadruplica, el consumo apenas se duplica, y la remoción cae.',
            ec: 'r = k_S\\sqrt{C_L - k_M\\ln\\!\\left(1 + \\frac{C_L}{k_M}\\right)}',
            num: 'k_S = 2{,}4\\times10^{-3}\\ \\mathrm{mol^{1/2}/(m^{3/2}\\,s)},\\qquad k_M = 2\\times10^{-5}\\ \\mathrm{mol/m^3}',
            res: 'Llegan ' + un(A.cin, 0, 'ppm') + ' y el ecofiltro retira el ' + un(A.eta * 100, 0, '%') + '.',
            fuente: 'Ecuación 4.17 de la tesis de Jesús Rafael Acevedo Mastrogiacomo; k<sub>S</sub> y k<sub>M</sub> recalibrados por el explorador para reproducir la curva de la tesis con la recirculación.' },
          { titulo: 'La tabla de remoción',
            texto: 'Para correr la planta en el tiempo, el ecofiltro va cuasiestacionario: su remoción sale de una tabla calculada con los perfiles estacionarios de la segunda parte, con 45 caudales entre 0,1 y 2,3 m³/s y 37 cargas entre 1 y unos 4000 ppm en escala logarítmica, e interpolada en línea recta en cada dirección.',
            num: '\\eta(' + kn(Qn, 2) + ';\\ ' + kn(A.cin, 0) + '\\ \\mathrm{ppm}) = ' + kn(A.eta * 100, 1) + '\\ \\%',
            fuente: 'Cálculo del explorador.' },
          { titulo: 'Por qué cae la remoción',
            texto: 'Con poca carga, el ecofiltro retira casi todo lo que alcanza a disolverse en la película de líquido: el límite es el techo de la transferencia, que cambia con el caudal y no con la carga. Con mucha carga, el límite pasa a la biopelícula. Por eso la curva casi no baja entre 10 y 100 ppm y cae entre 300 y 2000. Frenar el ventilador sube toda la curva, porque el gas pasa más tiempo en el lecho, pero no puede bajar del piso que pone la succión del tanque.',
            res: 'Con ' + un(Qn, 2, 'm³/s') + ', el ecofiltro deja 20 ppm o menos mientras al tanque no lleguen más de ' + un(cin20(Qn, xmaxIO()), 0, 'ppm') + '. Los puntos de las gráficas son las muestras de la corrida en pantalla.' }
        ],
        libro: [[LIBRO12 + '#sec-gas-explorar', 'Sección 12.11, Para explorar']]
      };
    }
  };
  var BALANCE_ESC = {
    id: 'balance', titulo: 'El balance', corto: 'Balance',
    pregunta: '¿A dónde fue el H₂S que soltó el agua en la corrida?',
    controles: ['carga', 'modo', 'af', 'sp'], mas: ['ductos', 'lim'], datos: ['carga', 'modo', 'af'],
    info: function (r) { return 'Para comparar estrategias: corra la semana típica en manual y después en automático con la consigna en 20 ppm; y con la temporada seca, quite el límite de presión y mire a dónde va el H₂S que deja de pasar por el ecofiltro.'; },
    kpis: function (r) {
      var A = corrida(r.e), a = A.acc, hrs = A.t / 3600 || 1;
      return [{ etiqueta: 'Fugas del tanque', valor: kg(a.leak).split(NB)[0], unidad: kg(a.leak).split(NB)[1], nota: un(a.hLeak, 1, 'h') + ' con fugas', alerta: a.leak > 1 },
        { etiqueta: 'Más de 20 ppm', valor: num(a.hOver, 1), unidad: 'h', nota: un(a.hOver / hrs * 100, 0, '%') + ' de la corrida', alerta: a.hOver > 0.05 },
        { etiqueta: 'Al carbón activado', valor: kg(a.carbon).split(NB)[0], unidad: kg(a.carbon).split(NB)[1], nota: 'lo que el ecofiltro deja pasar' }];
    },
    veredicto: function (r) {
      var A = corrida(r.e), a = A.acc, tot = a.bf + a.btf + a.carbon + a.leak || 1;
      if (RUN.terminada) return { alerta: a.leak > 1, html: resumenFin(A) };
      return { alerta: a.leak > 1, html: 'En lo que va de la corrida, el ecofiltro se llevó el <b>' + un(a.btf / tot * 100, 0, '%') + '</b> del H₂S, el biofiltro el ' + un(a.bf / tot * 100, 0, '%') + ', el carbón el ' + un(a.carbon / tot * 100, 0, '%') + ' y las fugas el ' + un(a.leak / tot * 100, 0, '%') + '.' };
    },
    figuras: [BALANCE, CORRIDAS],
    calculo: function (r) {
      var A = corrida(r.e), a = A.acc, h = A.h, CT = A.CT, CF = Math.pow(Math.max(0, Math.sqrt(CT) - PLANT.kF / PLANT.QE), 2);
      return {
        intro: 'El balance suma, paso a paso, a dónde va el H₂S que suelta el agua: lo que el biofiltro quita en su lazo, lo que retira el ecofiltro, lo que deja pasar al carbón activado y lo que se escapa por las rendijas del tanque.',
        pasos: [
          { titulo: 'Lo que se va sumando',
            texto: 'Cada paso de tiempo suma los gramos de cada destino con los caudales y las concentraciones del instante. El ecofiltro retira la fracción η de lo que le llega con el caudal del V-101.',
            ec: '\\begin{gathered}B\\text{-}101 = \\int Q_E\\,(C_T - C_F)\\,M\\,dt,\\qquad E\\text{-}101 = \\int Q\\,C_T\\,\\eta\\,M\\,dt \\\\ \\text{carbón} = \\int Q\\,C_T\\,(1 - \\eta)\\,M\\,dt,\\qquad \\text{fugas} = \\int Q_{fuga}\\,C_T\\,M\\,dt\\end{gathered}',
            num: 'Q\\,C_T\\,\\eta\\,M = ' + kn(h.Q, 3) + '\\times' + kc(CT, 3) + '\\times' + kn(A.eta, 3) + '\\times 34{,}08 = ' + kn(A.Jgh, 1) + '\\ \\mathrm{g/h} \\\\ Q_E\\,(C_T - C_F)\\,M = 2{,}04\\times(' + kc(CT, 3) + ' - ' + kc(CF, 3) + ')\\times 34{,}08\\times 3600 = ' + kn(PLANT.QE * (CT - CF) * MW * 3600, 1) + '\\ \\mathrm{g/h}',
            res: 'En la corrida: ' + kg(a.btf) + ' en el ecofiltro, ' + kg(a.bf) + ' en el biofiltro, ' + kg(a.carbon) + ' al carbón y ' + kg(a.leak) + ' de fugas.',
            fuente: 'C<sub>F</sub>, lo que el biofiltro le devuelve al tanque, con su cinética de orden ½ (tesis). Cálculo del explorador.' },
          { titulo: 'La energía y las horas',
            texto: 'La energía del V-101 es la potencia al eje integrada en el tiempo. Las horas con fugas cuentan el tiempo con el tanque por encima de la atmosférica, y las horas con más de 20 ppm, el tiempo con la salida del ecofiltro por encima del criterio interno.',
            ec: 'E = \\int W\\,dt',
            num: 'E = ' + kn(a.kWh, 0) + '\\ \\mathrm{kWh},\\quad t_{fugas} = ' + kn(a.hLeak, 1) + '\\ \\mathrm{h},\\quad t_{>20\\ ppm} = ' + kn(a.hOver, 1) + '\\ \\mathrm{h}',
            fuente: 'La potencia con la eficiencia supuesta de 65 % (escena 3).',
            libro: [LIBRO12 + '#eq-gas-potencia-ventilador', 'Libro, ecuación 12.6'] },
          { titulo: 'Las corridas terminadas',
            texto: 'Cada corrida que termina queda en la tabla con su nombre: la manera de operar que tuvo después de sus dos primeros minutos, y si en algún momento se ensuciaron los ductos. Si se cambió la manera de operar por el camino, la corrida es mixta.' }
        ],
        libro: [[LIBRO12 + '#sec-gas-ventiladores', 'Sección 12.2, Ventiladores y sopladores']]
      };
    }
  };

  /* ================= Las escenas del ecofiltro ================= */
  function sev(r) { return r.warn.some(function (w) { return w.sev === 'c'; }) ? 'c' : (r.warn.some(function (w) { return w.sev === 'w'; }) ? 'w' : 'ok'); }
  function kpiSalidaEco(r) { return { etiqueta: 'H₂S a la salida', valor: ppm(r.cout), unidad: 'ppm', nota: 'entran ' + ppm(r.cin) + NB + 'ppm · criterio de 20', alerta: r.cout > CRIT }; }
  function kpiRemocion(r) { return { etiqueta: 'Remoción', valor: pc(r.eff), unidad: '%', nota: 'techo de la transferencia ' + un(r.ceil * 100, 1, '%') }; }
  function pasoConcentracion(r) {
    return { titulo: 'La concentración en el gas',
      texto: 'El H₂S llega como partes por millón en volumen. Con la ley de los gases ideales se pasa a moles por metro cúbico. A 1780 m de altitud la presión es 82,6 kPa: el mismo ppm lleva menos H₂S por metro cúbico que a nivel del mar.',
      ec: 'C = \\frac{y\\,P}{R\\,T}',
      num: 'C = \\frac{(' + kn(r.s.cin, 0) + '\\times10^{-6})\\times 82\\,600}{8{,}314\\times 298{,}15} = ' + kn(r.m.Cin, 4) + '\\ \\mathrm{mol/m^3}',
      res: 'Son ' + un(M.ppm2C(r.cin) * MW * 1000, 0, 'mg/m³') + ' de H₂S. El H₂S es traza: no cambia las propiedades del aire húmedo.',
      fuente: 'Aire húmedo a 25 °C y 82,6 kPa (tesis).',
      libro: [LIBRO12 + '#eq-gas-condiciones', 'Libro, ecuación 12.1'] };
  }
  var SUPUESTOS_EXP = 'El modelo del lecho es el de la tesis de maestría de Jesús Rafael Acevedo Mastrogiacomo (Departamento de Ingeniería Química y de Alimentos, Universidad de los Andes, 2026): balances de Diks y Ottengraf en estado estacionario, cinética de Monod integrada en la biopelícula, operación isotérmica a 25 °C, régimen aeróbico y biomasa constante. De la tesis salen la geometría (7,3 m² y 6 m), la curva del ventilador, la pérdida de Ergun ajustada a los 378 Pa medidos y la constante de Henry. El explorador agrega dos cosas: el riego incluye la recirculación de la PS-101 (unos 170 L/min), que la tesis no considera, y la película de líquido se calcula con el espesor de Nusselt. Por eso recalibra k<sub>S</sub> y k<sub>M</sub> para reproducir la curva calibrada de la tesis, la salida contra la entrada a 1,2 m³/s. El pH no cambia la cinética, como en la tesis. La pérdida del lecho escala con L/A y L/A². La eficiencia del ventilador (65 %), la alcalinidad del agua y la fracción mojada del empaque son supuestos del explorador. El balance de azufre es estacionario: lo que se oxida a sulfato sale con la purga.';
  var EQUIPO_ESC = {
    id: 'equipo', titulo: 'El ecofiltro por dentro', corto: 'Por dentro',
    pregunta: '¿Cuánto H₂S retira el lecho con la carga y el ventilador de hoy?',
    controles: ['cin', 'fanMode', 'f', 'qset'], mas: masDe(['cin', 'fanMode', 'f', 'qset'], ['mol', 'prof']), datos: ['cin', 'f', 'qrec'],
    info: function (r) { return 'El gas llega a ' + un(r.m.Cin, 4, 'mol/m³') + ': aire húmedo a 25 °C y 82,6 kPa, la presión de la central a 1780 m de altitud; el H₂S es traza. El ventilador lo empuja por debajo del lecho, el gas sube por el empaque mojado y el riego cae desde los aspersores; la bomba PS-101 lo devuelve arriba.'; },
    kpis: function (r) { return [kpiSalidaEco(r), kpiRemocion(r), { etiqueta: 'H₂S retirado', valor: gh(r.Jgh), unidad: 'g/h', nota: un(r.Jgh / 60, 1, 'g/min') }]; },
    veredicto: function (r) {
      var orden = { c: 0, w: 1, ok: 2 }, ws = r.warn.slice().sort(function (a, b) { return orden[a.sev] - orden[b.sev]; }), sv = sev(r), html, dicho = 1;
      if (sv === 'c') html = 'El ecofiltro no puede trabajar así: ' + esc(min(nb(ws[0].t)));
      else if (r.cout > CRIT) { html = 'Salen <b>' + ppm(r.cout) + NB + 'ppm</b>, más que el criterio interno de 20 a la salida del ecofiltro: el carbón activado tendría que quitar el resto.'; dicho = ws.some(function (w) { return /criterio interno/.test(w.t); }) ? 1 : 0; }
      else if (sv === 'w') html = esc(nb(ws[0].t));
      else html = 'Salen <b>' + ppm(r.cout) + NB + 'ppm</b>: cumple el criterio interno de 20 ppm sin depender del carbón activado.';
      var n = ws.filter(function (w) { return w.sev !== 'ok'; }).length - (sv === 'ok' ? 0 : dicho);
      if (n > 0) html += ' ' + (n === 1 ? 'Hay un aviso más' : 'Hay ' + n + ' avisos más') + ' en la vista Lecturas.';
      return { alerta: sv === 'c' || r.cout > CRIT, html: html };
    },
    prediccion: {
      base: { cin: 450 }, llevar: { cin: 1000 },
      pregunta: function (rb) { return 'Con 450 ppm a la entrada el lecho retira el ' + un(rb.eff * 100, 1, '%') + ', ' + un(rb.Jgh, 0, 'g/h') + '. Si llegan 1000 ppm, ¿qué pasa?'; },
      opciones: ['Baja la remoción, pero retira más gramos por hora', 'Sube la remoción y retira más', 'Baja la remoción y retira menos'],
      instruccion: 'Lleve el H₂S a la entrada a 1000 ppm y mire los números de arriba.',
      cumple: function (e) { return Math.abs(e.cin - 1000) < 0.01; },
      correcta: function (rn, rb) { return rn.eff < rb.eff ? (rn.Jgh > rb.Jgh ? 0 : 2) : 1; },
      explica: function (rn, rb) { return 'Con 1000 ppm retira el ' + un(rn.eff * 100, 1, '%') + ', pero ' + un(rn.Jgh, 0, 'g/h') + ' contra ' + un(rb.Jgh, 0, 'g/h') + '. El consumo en la biopelícula crece con la raíz de la concentración, no con la concentración.'; }
    },
    figuras: [{ titulo: 'El ecofiltro', ancha: true, alt: 'El ecofiltro.', vistas: [ISO, ESQUEMA, HOJA] }],
    calculo: function (r) {
      return {
        intro: 'El ventilador saca el gas del tanque de aquietamiento y lo empuja por debajo del lecho; el gas sube por el empaque mojado y sale arriba hacia el carbón activado. El H₂S se disuelve en la película de líquido y la biopelícula lo oxida: lo que llega arriba sale con el gas.',
        pasos: [
          pasoConcentracion(r),
          { titulo: 'La remoción y lo retirado',
            texto: 'La remoción es la fracción del H₂S que entra y no sale; lo retirado, los gramos por hora que el gas deja en el lecho.',
            ec: '\\eta = 1 - \\frac{C_{\\text{sale}}}{C_{\\text{entra}}},\\qquad J = Q_G\\,(C_{\\text{entra}} - C_{\\text{sale}})\\,M',
            num: '\\eta = 1 - \\frac{' + kn(r.cout, 1) + '}{' + kn(r.s.cin, 0) + '} = ' + kn(r.eff * 100, 1) + '\\ \\% \\\\ J = ' + kn(r.Q, 3) + '\\times(' + kn(r.m.Cin, 4) + ' - ' + kn(r.P.Cout, 4) + ')\\times 34{,}08\\times 3600 = ' + kn(r.Jgh, 0) + '\\ \\mathrm{g/h}',
            res: 'Los perfiles a lo largo del lecho, que dan C<sub>sale</sub>, están en la escena 7.',
            fuente: 'Masa molar del H₂S, 34,08 g/mol. Cálculo del explorador.' },
          { titulo: 'El diagnóstico',
            texto: 'El explorador revisa el caso contra lo que pide un biopercolador: riego, biopelícula viva, que el ventilador alcance, el criterio interno de 20 ppm a la salida del ecofiltro, el techo de la transferencia, el aspersor, el rango de velocidad de la planta, la purga y su pH, y el tiempo de contacto.',
            res: r.warn.map(function (w) { return nb(w.t); }).join(' '),
            fuente: 'El criterio de 20 ppm es interno de la planta; el rango entre 0,4 y 0,8 de la velocidad nominal es el observado. Reglas del explorador.' },
          { titulo: 'Supuestos y fuentes', texto: SUPUESTOS_EXP }
        ],
        libro: [[LIBRO12 + '#eq-gas-condiciones', 'Ecuación 12.1, la densidad de un gas ideal'], [LIBRO12 + '#sec-gas-explorar', 'Sección 12.11, Para explorar']]
      };
    }
  };
  var PERFILES_ESC = {
    id: 'perfiles', titulo: 'Los perfiles', corto: 'Perfiles',
    pregunta: '¿Qué frena la remoción: la transferencia de masa o la biopelícula?',
    controles: ['qrec', 'act', 'wet'], mas: masDe(['qrec', 'act', 'wet'], ['grid']), datos: ['qrec', 'act', 'wet', 'cin'],
    info: function (r) { return 'Riego total de ' + un(r.irr, 2, 'm³/(m²·h)') + '. ' + (r.s.wet < 60 ? 'Buena parte del lecho queda seca. ' : '') + 'Empaque estructurado de referencia tipo Mellapak 250Y: 250 m²/m³, corrugación de 17 mm inclinada 45° y porosidad efectiva de 0,63, la que reproduce los 378 Pa medidos en el lecho. Pruebe a llevar la actividad a 3 y compare la remoción con el techo de la transferencia.'; },
    kpis: function (r) {
      return [{ etiqueta: 'Líquido frente al equilibrio', valor: num(r.P.sat * 100, 0), unidad: '%', nota: regimen(r) },
        { etiqueta: 'Resistencia en el líquido', valor: num(r.k.fLiq * 100, 0), unidad: '%', nota: 'del total de la transferencia' }, kpiRemocion(r)];
    },
    veredicto: function (r) {
      var P = r.P, reg = r.m.QL <= 0 ? 'Sin riego no hay película: el gas pasa sin tocar líquido.' :
        (P.sat < 0.3 ? 'La biopelícula consume casi todo lo que se disuelve: el líquido llega al <b>' + un(P.sat * 100, 0, '%') + '</b> de su equilibrio con el gas y manda la transferencia de masa.' :
          (P.sat > 0.7 ? 'El líquido llega al <b>' + un(P.sat * 100, 0, '%') + '</b> de su equilibrio con el gas: la biopelícula no alcanza a consumir lo que llega y manda la biología.' :
            'El líquido llega al <b>' + un(P.sat * 100, 0, '%') + '</b> de su equilibrio con el gas: pesan la transferencia y la biopelícula.'));
      return { alerta: r.m.QL <= 0, html: reg };
    },
    prediccion: {
      base: { qrec: M.BASE.qrec }, llevar: { qrec: 0 },
      pregunta: function (rb) { return 'Con la PS-101 recirculando ' + un(rb.s.qrec, 1, 'L/min') + ', el lecho retira el ' + un(rb.eff * 100, 1, '%') + '. Si se apaga la recirculación y queda solo el agua de reposición, ¿qué pasa con la remoción?'; },
      opciones: ['Baja', 'Sube', 'No cambia'],
      instruccion: 'Lleve la recirculación a cero y mire la remoción.',
      cumple: function (e) { return e.qrec === 0; },
      correcta: function (rn, rb) { return rn.eff < rb.eff - 0.002 ? 0 : (rn.eff > rb.eff + 0.002 ? 1 : 2); },
      explica: function (rn, rb) { return 'Baja al ' + un(rn.eff * 100, 1, '%') + '. La película de líquido queda en ' + un(rn.k.delta * 1e6, 0, 'µm') + ', contra ' + un(rb.k.delta * 1e6, 0, 'µm') + ' con la recirculación, y k<sub>L</sub> baja a ' + un(rn.k.kL * 1e6, 1, 'µm/s') + ', contra ' + un(rb.k.kL * 1e6, 1, 'µm/s') + ': la resistencia está en el líquido.'; }
    },
    figuras: [PERFIL, { titulo: 'La transferencia', alt: 'La transferencia en el lecho.', vistas: [VELOC, MANDA] }],
    calculo: function (r) {
      var s = r.s, m = r.m, k = r.k, uG = k.uG;
      var tesis = 'El libro todavía no tiene los capítulos de transferencia de masa y de biofiltración: el modelo es el de la tesis de Jesús Rafael Acevedo Mastrogiacomo, con lo que agrega el explorador.';
      return {
        intro: 'El gas entra abajo y pierde H₂S a medida que sube. La fuerza impulsora es la diferencia entre lo que el líquido tendría en equilibrio con el gas y lo que de verdad tiene. El lecho se resuelve por celdas, con barridos alternos del gas hacia arriba y del líquido hacia abajo, hasta que no cambian.',
        pasos: [
          { titulo: 'El balance del H₂S en el gas',
            texto: 'En cada altura el gas le pasa H₂S al líquido con el coeficiente global por el área mojada.',
            ec: '\\frac{Q_G}{A}\\frac{dC_G}{dh} = -K_La_w\\,(H\\,C_G - C_L)',
            num: '\\frac{Q_G}{A} = ' + kn(uG, 3) + '\\ \\mathrm{m/s},\\qquad C_G(0) = ' + kn(m.Cin, 4) + '\\ \\mathrm{mol/m^3}',
            fuente: 'Ecuación 4.16 de la tesis, en estado estacionario (Diks y Ottengraf). ' + tesis },
          { titulo: 'El balance del H₂S en el líquido',
            texto: 'El riego baja y recibe lo que le pasa el gas; la biopelícula consume con la cinética de Monod integrada en su espesor. El líquido que entra arriba es la mezcla del fondo, que devuelve la PS-101, con el agua de reposición.',
            ec: '-\\frac{Q_L}{A}\\frac{dC_L}{dh} = K_La_w(HC_G - C_L) - k_S\\sqrt{C_L - k_M\\ln\\!\\left(1 + \\frac{C_L}{k_M}\\right)}',
            num: '\\frac{Q_L}{A} = ' + kc(m.QL / m.A, 2) + '\\ \\mathrm{m/s},\\qquad k_S = ' + kc(KIN.kS * s.act, 2) + ',\\qquad k_M = 2\\times10^{-5}\\ \\mathrm{mol/m^3}',
            fuente: 'Ecuación 4.17 de la tesis; k<sub>S</sub> y k<sub>M</sub> recalibrados por el explorador.' },
          { titulo: 'La película de gas',
            texto: 'La correlación de Bravo, Rocha y Fair para empaque estructurado, con el lado de la corrugación como longitud.',
            ec: '\\frac{k_G\\,S}{D_G} = 0{,}0338\\,\\mathrm{Re}_G^{0{,}8}\\,\\mathrm{Sc}_G^{1/3}',
            num: '\\frac{k_G\\,S}{D_G} = 0{,}0338\\times' + kn(k.ReG, 0) + '^{0{,}8}\\times' + kn(k.ScG, 3) + '^{1/3} \\;\\Rightarrow\\; k_G = ' + kn(k.kG * 1000, 2) + '\\ \\mathrm{mm/s}',
            fuente: 'Bravo, Rocha y Fair (1985), con S = 17 mm. ' + tesis },
          { titulo: 'El espesor de la película de líquido',
            texto: 'El líquido baja por la lámina inclinada como una película de Nusselt; la retención de líquido del lecho sale de su espesor.',
            ec: '\\delta = \\left(\\frac{3\\,\\mu_L\\,\\Gamma}{\\rho_L^2\\,g\\,\\sin\\theta}\\right)^{1/3},\\qquad \\Gamma = \\frac{\\rho_L\\,u_L}{a_p}',
            num: '\\delta = ' + kn(k.delta * 1e6, 0) + '\\ \\mathrm{\\mu m},\\qquad h_L = a_p\\,\\delta = ' + kn(k.hL * 100, 2) + '\\ \\%',
            fuente: 'Supuesto del explorador, que la tesis no trae.' },
          { titulo: 'La película de líquido',
            texto: 'Por penetración: el tiempo de contacto del líquido es el que tarda en recorrer una corrugación.',
            ec: 'k_L = 2\\sqrt{\\frac{D_L\\,u_{Le}}{\\pi\\,S}},\\qquad u_{Le} = \\frac{u_L}{\\varepsilon\\,h_L\\,\\sin\\theta}',
            num: 'u_{Le} = ' + kn(k.uLe * 1000, 1) + '\\ \\mathrm{mm/s} \\;\\Rightarrow\\; k_L = ' + kn(k.kL * 1e6, 1) + '\\ \\mathrm{\\mu m/s}',
            fuente: 'Penetración de Higbie sobre la película; supuesto del explorador.' },
          { titulo: 'El coeficiente global',
            texto: 'Las dos resistencias en serie, con la constante de Henry. El área que transfiere es la mojada.',
            ec: '\\frac{1}{K_L} = \\frac{1}{k_L} + \\frac{H}{k_G}',
            num: '\\frac{1}{K_L} = \\frac{1}{' + kc(k.kL, 2) + '} + \\frac{2{,}54}{' + kc(k.kG, 2) + '} \\;\\Rightarrow\\; K_La_w = ' + kn(k.KLa, 4) + '\\ \\mathrm{s^{-1}}',
            res: 'Con a<sub>w</sub> = ' + un(k.aw, 0, 'm²/m³') + ' mojados. El ' + un(k.fLiq * 100, 0, '%') + ' de la resistencia está en el líquido.',
            fuente: 'H = 2,54, la constante de Henry adimensional del H₂S a 25 °C (tesis).' },
          { titulo: 'El techo de la transferencia',
            texto: 'La remoción si la biopelícula consumiera al instante todo lo que se disuelve (C<sub>L</sub> = 0).',
            ec: '\\eta_{\\text{máx}} = 1 - \\exp\\!\\left(-\\frac{K_La_w\\,H\\,L}{u_G}\\right)',
            num: '\\eta_{\\text{máx}} = 1 - \\exp\\!\\left(-\\frac{' + kn(k.KLa, 4) + '\\times 2{,}54\\times' + kn(m.L, 1) + '}{' + kn(uG, 3) + '}\\right) = ' + kn(r.ceil * 100, 1) + '\\ \\%',
            fuente: 'Cálculo del explorador.' }
        ],
        libro: [[LIBRO12 + '#sec-gas-explorar', 'Sección 12.11, Para explorar']]
      };
    }
  };
  var VENTILADOR_ESC = {
    id: 'ventilador', titulo: 'El ventilador', corto: 'Ventilador',
    pregunta: '¿Qué caudal da el V-101 contra el lecho y los ductos, y cuánto gasta?',
    controles: ['fanMode', 'f', 'qset', 'lkd'], mas: masDe(['fanMode', 'f', 'qset', 'lkd'], ['grid']), datos: ['f', 'lkd', 'L', 'A'],
    info: function (r) {
      if (r.s.fanMode === 'q') return 'Usted fija el caudal: ' + un(r.Q / CFM, 0, 'cfm') + '. El variador tendría que ir a ' + hz(r.f) + (r.f > 60 ? ', y no alcanza.' : '.');
      return 'El variador fija la frecuencia: N = ' + num(r.N, 2) + ' de la velocidad nominal, y el caudal sale del cruce de la curva del ventilador con la del sistema. La planta opera entre 0,4 y 0,8 de la nominal.';
    },
    kpis: function (r) {
      return [{ etiqueta: 'Caudal de gas', valor: num(r.Q, 2), unidad: 'm³/s', nota: hz(r.f) + ' · ' + un(r.Q / CFM, 0, 'cfm'), alerta: r.f > 60 },
        { etiqueta: 'Δp del ventilador', valor: num(r.dPfan, 0), unidad: 'Pa', nota: 'lecho ' + un(r.dPbed, 0, 'Pa') + ' · ductos ' + un(r.dPduct, 0, 'Pa') },
        { etiqueta: 'Potencia al eje', valor: num(r.power, 2), unidad: 'kW', nota: 'contacto en lecho vacío ' + un(r.ebrt, 1, 's'), alerta: r.ebrt < 10 }];
    },
    veredicto: function (r) {
      if (r.f > 60) return { alerta: true, html: 'El V-101 no da ' + un(r.Q, 2, 'm³/s') + ' contra este sistema ni a 60 Hz: haría falta <b>' + un(r.f, 0, 'Hz') + '</b>.' };
      return { alerta: r.cout > CRIT, html: 'A ' + hz(r.f) + ' el ventilador mueve ' + un(r.Q, 2, 'm³/s') + ' con ' + un(r.power, 2, 'kW') + '; cada metro cúbico pasa ' + un(r.ebrt, 1, 's') + ' en el lecho y salen <b>' + ppm(r.cout) + NB + 'ppm</b>.' };
    },
    prediccion: {
      base: { fanMode: 'f', f: 45 }, llevar: { fanMode: 'f', f: 30 },
      pregunta: function (rb) { return 'A 45 Hz pasan ' + un(rb.Q, 2, 'm³/s') + ' y salen ' + ppm(rb.cout) + NB + 'ppm. Si el variador baja a 30 Hz, ¿qué pasa?'; },
      opciones: ['Sale más limpio, pero se trata menos gas', 'Sale más sucio', 'Sale igual, con menos gas'],
      instruccion: 'Con el variador, lleve la frecuencia a 30 Hz y mire la salida.',
      cumple: function (e) { return e.fanMode === 'f' && Math.abs(e.f - 30) < 0.01; },
      correcta: function (rn, rb) { return rn.cout < rb.cout - 0.01 ? 0 : (rn.cout > rb.cout + 0.01 ? 1 : 2); },
      explica: function (rn, rb) { return 'A 30 Hz pasan ' + un(rn.Q, 2, 'm³/s') + ' y salen ' + ppm(rn.cout) + NB + 'ppm: cada metro cúbico pasa ' + un(rn.ebrt, 1, 's') + ' en el lecho, contra ' + un(rb.ebrt, 1, 's') + '. Pero el lecho retira ' + un(rn.Jgh, 0, 'g/h') + ', contra ' + un(rb.Jgh, 0, 'g/h') + ', y gasta ' + un(rn.power, 2, 'kW') + ' en lugar de ' + un(rb.power, 2, 'kW') + '.'; }
    },
    figuras: [CURVAS, { titulo: 'Contra el caudal', alt: 'La salida y lo retirado contra el caudal.', vistas: [SALIDAQ, RETIRADOQ] }],
    calculo: function (r) {
      var m = r.m, bc = m.bc;
      return {
        intro: 'El caudal sale del cruce entre la curva del ventilador, que sube con el cuadrado de la frecuencia, y la del sistema: el lecho más los ductos y los separadores. Más caudal trata más gas, pero cada metro cúbico pasa menos tiempo en el lecho y sale más sucio.',
        pasos: [
          { titulo: 'El ventilador contra el sistema',
            texto: 'La curva del ventilador con las leyes de afinidad y la del sistema, que aquí no tiene parte estática: es una parábola con el término lineal del lecho.',
            ec: 'c\\,N^2 - b\\,Q^2 = \\alpha\\,Q + \\beta\\,Q^2 + K\\,Q^2',
            num: '3125\\times' + kn(r.N, 3) + '^2 - 61\\,Q^2 = ' + kn(bc.alpha, 0) + '\\,Q + (' + kn(bc.beta, 0) + ' + ' + kn(m.Kd, 0) + ')\\,Q^2 \\;\\Rightarrow\\; Q = ' + kn(r.Q, 3) + '\\ \\mathrm{m^3/s}',
            res: r.s.fanMode === 'q' ? 'Con el caudal fijado, la misma ecuación despejada da la frecuencia: ' + hz(r.f) + '.' : 'N = ' + num(r.N, 3) + ' de la velocidad nominal.',
            fuente: 'c = 3125 Pa y b = 61 Pa·s²/m⁶, ajuste a los datos del fabricante (R² = 0,908); α y β del lecho, con la forma de Ergun ajustada a los 378 Pa medidos y escalada con L/A y L/A²; K de ductos y separadores. Son los números del problema 5 del capítulo 12.',
            libro: [LIBRO12 + '#eq-gas-afinidad', 'Libro, ecuación 12.8'] },
          { titulo: 'La pérdida del lecho',
            texto: 'La ecuación de Ergun tiene un término viscoso, que crece con la velocidad, y uno inercial, que crece con su cuadrado. Con el empaque de la planta sus constantes se ajustaron a la caída medida; al cambiar la altura y la sección, escalan con L/A y L/A².',
            ec: '\\Delta p_{lecho} = \\alpha\\,Q + \\beta\\,Q^2,\\qquad \\alpha = 101\\,\\frac{L}{6}\\,\\frac{7{,}3}{A},\\qquad \\beta = 153\\,\\frac{L}{6}\\left(\\frac{7{,}3}{A}\\right)^2',
            num: '\\Delta p_{lecho} = ' + kn(bc.alpha, 1) + '\\times' + kn(r.Q, 3) + ' + ' + kn(bc.beta, 1) + '\\times' + kn(r.Q, 3) + '^2 = ' + kn(r.dPbed, 0) + '\\ \\mathrm{Pa}',
            res: 'La planta midió 378 Pa en el lecho.',
            fuente: 'Ajuste de la tesis a la forma de Ergun.',
            libro: ['particulas-en-un-fluido.html#eq-par-ergun', 'Libro, ecuación 16.10'] },
          { titulo: 'La potencia al eje',
            texto: 'El caudal por la presión que sube el ventilador, entre su eficiencia.',
            ec: 'W = \\frac{Q\\,\\Delta p_V}{\\eta}',
            num: 'W = \\frac{' + kn(r.Q, 3) + '\\times' + kn(r.dPfan, 0) + '}{0{,}65} = ' + kn(r.power, 2) + '\\ \\mathrm{kW}',
            fuente: 'La eficiencia de 65 % es un supuesto del explorador.',
            libro: [LIBRO12 + '#eq-gas-potencia-ventilador', 'Libro, ecuación 12.6'] },
          { titulo: 'El tiempo de contacto',
            texto: 'El tiempo que pasaría el gas en el lecho si estuviera vacío. Bajar el caudal lo alarga y el gas sale más limpio, pero se trata menos gas.',
            ec: '\\text{EBRT} = \\frac{A\\,L}{Q}',
            num: '\\text{EBRT} = \\frac{' + kn(m.A, 1) + '\\times' + kn(m.L, 1) + '}{' + kn(r.Q, 3) + '} = ' + kn(r.ebrt, 1) + '\\ \\mathrm{s}',
            res: r.ebrt < 10 ? 'Menos de 10 s: muy poco tiempo para un biopercolador.' : '',
            fuente: 'Cálculo del explorador.' }
        ],
        libro: [[LIBRO12 + '#sec-gas-ventiladores', 'Sección 12.2, Ventiladores y sopladores'], [LIBRO12 + '#eq-gas-afinidad', 'Ecuación 12.8, las leyes de afinidad'], [LIBRO12 + '#eq-gas-sistema', 'Ecuación 12.9, la curva de un sistema sin cabeza estática'], [LIBRO12 + '#eq-gas-potencia-ventilador', 'Ecuación 12.6, la potencia del ventilador'], ['particulas-en-un-fluido.html#eq-par-ergun', 'Ecuación 16.10, la ecuación de Ergun']]
      };
    }
  };
  var AZUFRE_ESC = {
    id: 'azufre', titulo: 'El azufre', corto: 'Azufre',
    pregunta: '¿A dónde va el azufre que el lecho le quita al gas, y cuadra con el laboratorio?',
    controles: ['fso4', 'lab', 'lso4', 'labPH'], mas: masDe(['fso4'], []), datos: ['fso4', 'qmu', 'alk', 'neut'],
    info: function (r) { return 'Todo el H₂S que deja el gas aparece en alguna parte: como sulfato en la purga, que acidifica el agua, como azufre elemental que se queda en el lecho o disuelto en la purga. Pruebe a encender la neutralización en Más ajustes y mire cuánta soda cáustica pide al día.'; },
    kpis: function (r) {
      var S = r.S;
      return [{ etiqueta: 'pH de la purga', valor: isFinite(S.pH) ? num(S.pH, 1) : 'sin dato', unidad: '', nota: r.s.neut ? 'con NaOH en el TK-103' : 'sin neutralizar', alerta: isFinite(S.pH) && S.pH < 2 },
        { etiqueta: 'Sulfato en la purga', valor: isFinite(S.ST) ? so4(S.so4).split(NB)[0] : 'sin purga', unidad: isFinite(S.ST) ? so4(S.so4).split(NB)[1] : '', nota: un(S.Qp * 3600, 0, 'L/h') + ' de purga' },
        { etiqueta: 'Azufre elemental', valor: num(S.s0, S.s0 < 10 ? 1 : 0), unidad: 'kg/d', nota: 'se queda en el empaque', alerta: S.s0 > 1 }];
    },
    veredicto: function (r) {
      var S = r.S;
      if (!isFinite(S.ST) && S.toSO4 > 0) return { alerta: true, html: 'Sin agua de reposición no hay purga: el sulfato se acumula sin límite y el pH no llega a un <b>estado estacionario</b>.' };
      if (r.s.labSO4 != null && isFinite(S.ST) && S.J > 0) { var full = (S.J / S.Qp) * M.MWSO4 * 1000, fr = r.s.labSO4 / full; return { alerta: true, html: 'La remoción que leen los sensores pediría ' + so4(full) + ' de sulfato en la purga; el laboratorio midió ' + so4(r.s.labSO4) + ', el <b>' + (fr < 0.001 ? num(fr * 100, 4) : num(fr * 100, 2)) + NB + '%</b>. El balance no cierra.' }; }
      return { alerta: isFinite(S.pH) && S.pH < 2, html: 'El ' + un(r.s.fso4, 0, '%') + ' llega a sulfato: la purga lleva ' + so4(S.so4) + ' y queda en pH <b>' + num(S.pH, 1) + '</b>' + (S.pH < 2 ? ', por debajo del límite de 2 del equipo.' : '.') };
    },
    prediccion: {
      base: { fso4: 100 }, llevar: { fso4: 0 },
      pregunta: function (rb) { return 'Si todo lo que deja el gas llega a sulfato, la purga queda en pH ' + num(rb.S.pH, 1) + '. Si no llega nada a sulfato, ¿qué pasa?'; },
      opciones: ['El pH vuelve al del agua, pero el azufre se queda en el lecho', 'El pH baja todavía más', 'El pH vuelve al del agua y el azufre sale con la purga'],
      instruccion: 'Lleve a cero lo que llega a sulfato y mire el pH y el azufre elemental.',
      cumple: function (e) { return e.fso4 === 0; },
      correcta: function (rn, rb) { return rn.S.pH < rb.S.pH ? 1 : (rn.S.s0 > rb.S.s0 ? 0 : 2); },
      explica: function (rn, rb) { return 'El pH sube a ' + num(rn.S.pH, 1) + ', pero se quedan ' + un(rn.S.s0, 0, 'kg/d') + ' de azufre elemental en el empaque, ' + un(rn.S.s0 * 365 / 1000, 1, 't/año') + ', que a la larga lo tapan y suben la caída de presión.'; }
    },
    figuras: [{ titulo: 'El azufre', ancha: true, alt: 'El balance de azufre.', vistas: [AZUFRE, LABORATORIO] }, PHF],
    calculo: function (r) {
      var S = r.S, s = r.s;
      return {
        intro: 'Todo el H₂S que deja el gas tiene que aparecer en alguna parte. Comparar lo que el balance predice con lo que mide el laboratorio dice si la remoción que leen los sensores es biológica. El balance es estacionario: lo que se oxida a sulfato sale con la purga, que es igual al agua de reposición.',
        pasos: [
          { titulo: 'El sulfato en la purga',
            texto: 'La fracción f de lo retirado llega a sulfato y sale con la purga; el resto queda en el lecho como azufre elemental.',
            ec: '[\\mathrm{SO_4^{2-}}] = \\frac{f\\,J}{Q_{purga}}',
            num: isFinite(S.ST) ? '[\\mathrm{SO_4^{2-}}] = \\frac{' + kn(s.fso4 / 100, 2) + '\\times' + kc(S.J, 3) + '}{' + kc(S.Qp, 3) + '} = ' + kc(S.ST, 3) + '\\ \\mathrm{mol/L}\\ (' + kn(S.so4, S.so4 < 10 ? 1 : 0) + '\\ \\mathrm{mg/L})' : '\\text{sin purga}',
            res: 'El azufre elemental que se queda: ' + un(S.s0, S.s0 < 10 ? 1 : 0, 'kg/d') + '.',
            fuente: 'J en mol/s y la purga en L/s. Cálculo del explorador; el libro todavía no tiene el capítulo de biofiltración.' },
          { titulo: 'El pH de la purga',
            texto: 'Un balance de cargas con el segundo pKa del ácido sulfúrico. El sodio viene de la alcalinidad del agua de reposición y, si se neutraliza, de la soda cáustica; el pH se busca por bisección.',
            ec: '[\\mathrm{H^+}] + [\\mathrm{Na^+}] = [\\mathrm{HSO_4^-}] + 2\\,[\\mathrm{SO_4^{2-}}] + [\\mathrm{OH^-}]',
            num: 'pK_{a2} = 1{,}99,\\qquad [\\mathrm{Na^+}] = ' + kc(s.alk / 1000 + (s.neut ? S.naoh / (S.Qp * 40 * 86400 / 1000) : 0), 2) + '\\ \\mathrm{mol/L} \\;\\Rightarrow\\; \\mathrm{pH} = ' + (isFinite(S.pH) ? kn(S.pH, 2) : '\\text{sin dato}'),
            res: 'La soda cáustica para llevar la purga a pH ' + num(s.pHset, 1) + ': ' + (isFinite(S.naoh) ? un(S.naoh, S.naoh < 10 ? 1 : 0, 'kg/d') : 'sin dato') + (s.neut ? ', lo que gasta el TK-103.' : ', lo que haría falta.'),
            fuente: 'El pH no cambia la cinética, como en la tesis. La alcalinidad del agua no se ha medido. Cálculo del explorador.' },
          { titulo: 'Lo que dice el laboratorio',
            texto: veredictoLab(r).replace(/<\/?b>/g, '').replace(/<br>/g, ' '),
            fuente: 'Los dos datos del diagnóstico de 2023 (menos de 0,5 mg/L de sulfato y pH 2,5) están en la configuración «El laboratorio no encuentra sulfato».' }
        ],
        libro: [[LIBRO12 + '#sec-gas-explorar', 'Sección 12.11, Para explorar']]
      };
    }
  };
  var DISENO_ESC = {
    id: 'diseno', titulo: 'El diseño', corto: 'Diseño',
    pregunta: '¿Qué haría falta para que salgan 20 ppm?',
    controles: ['L', 'A', 'qrec', 'act'], mas: masDe(['L', 'A', 'qrec', 'act'], ['grid']), datos: ['L', 'qrec', 'act'],
    info: function (r) { return 'Lecho de ' + un(r.m.A * r.m.L, 1, 'm³') + '; la torre de ' + un(r.m.A, 1, 'm²') + ' tiene unos ' + un(Math.sqrt(4 * r.m.A / Math.PI), 2, 'm') + ' de diámetro. Instalados: 6 m y 7,3 m². Pruebe a fijar el caudal y doblar la altura: ¿se dobla la remoción?'; },
    kpis: function (r) { return [kpiSalidaEco(r), kpiRemocion(r), { etiqueta: 'Contacto en lecho vacío', valor: num(r.ebrt, 1), unidad: 's', nota: un(r.m.A * r.m.L, 1, 'm³') + ' de lecho', alerta: r.ebrt < 10 }]; },
    veredicto: function (r) { return { alerta: false, html: 'El <b>' + un(r.k.fLiq * 100, 0, '%') + '</b> de la resistencia está en la película de líquido: aunque las bacterias consumieran al instante, este lecho con este caudal no pasa del ' + un(r.ceil * 100, 1, '%') + ' de remoción.' }; },
    prediccion: {
      base: { fanMode: 'q', qset: 1.21, L: 6 }, llevar: { fanMode: 'q', qset: 1.21, L: 12 },
      pregunta: function (rb) { return 'Con el caudal fijo en 1,21 m³/s, el lecho de 6 m retira el ' + un(rb.eff * 100, 1, '%') + '. Si el lecho mide 12 m, ¿cuánto retira?'; },
      opciones: ['El doble', 'Más, pero menos del doble', 'Lo mismo'],
      instruccion: 'Fije el caudal en 1,21 m³/s y lleve la altura a 12 m.',
      cumple: function (e) { return e.fanMode === 'q' && Math.abs(e.qset - 1.21) < 0.001 && Math.abs(e.L - 12) < 0.01; },
      correcta: function (rn, rb) { var q = rn.eff / rb.eff; return q > 1.97 ? 0 : (q < 1.03 ? 2 : 1); },
      explica: function (rn, rb) { return 'Retira el ' + un(rn.eff * 100, 1, '%') + ', ' + num(rn.eff / rb.eff, 2) + ' veces lo de antes. Cada metro de lecho quita una fracción de lo que le llega, no una cantidad fija: los metros de arriba trabajan con gas más limpio.'; }
    },
    figuras: [NECESIDAD, { titulo: 'La salida', alt: 'La salida contra cada palanca.', vistas: [DIS_L, DIS_REC, DIS_ACT] }],
    calculo: function (r) {
      return {
        intro: 'Cada palanca se busca con el mismo modelo, con el caudal de hoy fijo: el explorador prueba valores hasta dar con el que deja 20 ppm a la salida.',
        pasos: [
          { titulo: 'La palanca que deja 20 ppm',
            texto: 'Para la altura, el caudal, la recirculación y la actividad se resuelven los perfiles con cada valor y se busca por bisección el que da 20 ppm, en escala logarítmica para la altura y el caudal. Si todo el rango cumple, la tabla dice «ya cumple»; si ninguno, da lo mejor que se alcanza.',
            ec: 'C_{\\text{sale}}(x) - 20\\ \\mathrm{ppm} = 0',
            num: 'C_{\\text{sale}} = ' + kn(r.cout, 1) + '\\ \\mathrm{ppm\\ hoy},\\qquad Q = ' + kn(r.Q, 3) + '\\ \\mathrm{m^3/s\\ fijo}',
            fuente: 'Cálculo del explorador, con 60 celdas por perfil.' },
          { titulo: 'Ecofiltros en serie',
            texto: 'Cada ecofiltro igual recibe la salida del anterior, con el mismo caudal. Se cuentan los que hacen falta para bajar de 20 ppm, hasta doce.',
            ec: 'C_{\\text{entra}}^{(n+1)} = C_{\\text{sale}}^{(n)}',
            fuente: 'Cálculo del explorador.' },
          { titulo: 'Por qué la biología no basta',
            texto: 'El ' + un(r.k.fLiq * 100, 0, '%') + ' de la resistencia a la transferencia está en la película de líquido: el H₂S es poco soluble y la película es delgada. Aunque las bacterias consumieran al instante, este lecho con este caudal no pasa del ' + un(r.ceil * 100, 1, '%') + ' de remoción. Para ir más allá hay que darle al gas más contacto (más altura, menos caudal, otro equipo en serie) o engrosar la película con más riego.',
            ec: '\\eta_{\\text{máx}} = 1 - \\exp\\!\\left(-\\frac{K_La_w\\,H\\,L}{u_G}\\right)',
            num: '\\eta_{\\text{máx}} = ' + kn(r.ceil * 100, 1) + '\\ \\%',
            fuente: 'El techo de la escena 7.' }
        ],
        libro: [[LIBRO12 + '#sec-gas-explorar', 'Sección 12.11, Para explorar']]
      };
    }
  };

  /* ================= El explorador ================= */
  XL.explorador({
    id: 'ecofiltro',
    nombre: 'Explorador del ecofiltro',
    capitulo: '12',
    curso: 'POU · 2027-10',
    modelo: { caso: M.CASO, calcular: M.calcular, ajustar: ajustar },
    libro: { pie: 'El ventilador y su curva del sistema están en el capítulo 12 del libro.', enlaces: [[LIBRO12 + '#sec-gas-ventiladores', 'Abrir el capítulo']] },
    controles: CONTROLES,
    configuraciones: CONFIGURACIONES,
    conserva: VISTA,
    textos: { configuraciones: 'Al cargar una, la parte de la tarjeta vuelve a su caso con los cambios de la tarjeta; la otra parte y las opciones de vista se quedan como están. Los resultados salen del mismo modelo.' },
    partes: [
      { id: 'planta', titulo: 'La planta en el tiempo', caso: 'corrida', claves: CLAVES_ACT, escenas: [PLANTA_ESC, CORRIDA_ESC, PRESIONES_ESC, REMOCION_ESC, BALANCE_ESC] },
      { id: 'ecofiltro', titulo: 'El ecofiltro', caso: 'referencia', claves: CLAVES_EXP, escenas: [EQUIPO_ESC, PERFILES_ESC, VENTILADOR_ESC, AZUFRE_ESC, DISENO_ESC] }
    ],
    alCambiar: function (r, e) { aplicar(e); }
  });
})();
export default def;
