import Modelo from './modelo.js';
let def;
const XL = Object.create(window.XL); XL.explorador = d => { def = d; };
/* El simulador: la página es simulador.js; aquí van los controles, las
   configuraciones y las once escenas de la línea de los capítulos 10 y 11 del libro, con sus figuras: la línea en
   operación en un lienzo (el del explorador anterior) y las gráficas en SVG con la paleta de las figuras del libro. */
(function () {
  'use strict';
  var M = Modelo;
  var D = XL.dib, C = D.C, el = D.el;
  var num = XL.num, un = XL.un, pct = XL.pct, kn = XL.kn, kc = XL.kc, hc = XL.hc, NB = XL.NB, nt = XL.nt, esc = XL.esc;
  var FIT = M.FIT, NPS = M.NPS, MATS = M.MATS, FLUIDS = M.FLUIDS, ENTR = M.ENTR, byId = M.byId, G = M.G;
  var fmtN = M.fmtN, fmtRe = M.fmtRe, zAt = M.zAt;
  var RE_LAM = M.RE_LAM, RE_TURB = M.RE_TURB;
  // la paleta de las gráficas del libro: azul, oliva, naranja, tinta y gris; el rojo, solo para un límite
  var S1 = C.azul, S2 = C.oliva, S3 = '#FF9A6B', S4 = C.tinta, S5 = C.guia;
  // las rutas del libro en línea
  var TUB = 'flujo-de-fluidos-en-tuberias.html#', BOM = 'bombas.html#', VAL = 'valvulas-tuberias-y-medicion-de-flujo.html#';
  function L(r, t) { return [r, t]; }

  /* ================= Lo que se repite ================= */
  function est() { return window.Explorador ? window.Explorador.estado() : M.CASO; }
  function Qh(lQ) { return Math.pow(10, lQ); }
  function fq(qh) { return num(qh, Math.abs(qh) < 10 ? 2 : (Math.abs(qh) < 100 ? 1 : 0)); }   // m³/h
  function fQ(Qs) { return fq(Qs * 3600); }                                                      // de m³/s
  function Qu(Qs) { return fQ(Qs) + NB + 'm³/h'; }
  function hm(m) { return un(m, Math.abs(m) < 10 ? 2 : 1, 'm'); }
  function kW(k) { return un(k, k < 10 ? 2 : 1, 'kW'); }
  function kWm(k) { return un(k, k < 1 ? 2 : (k < 10 ? 1 : 0), 'kW'); }       // los tamaños de motor IEC
  function fF(f) { return num(f, f >= 1 ? 2 : (f >= 0.1 ? 3 : 4)); }
  function fRe(Re) { return !(Re > 0) ? '0' : (Re < 1e4 ? num(Re, Re < 100 ? 1 : 0) : hc(Re, 2)); }
  function kRe(Re) { return !(Re > 0) ? '0' : (Re < 1e4 ? kn(Re, Re < 100 ? 1 : 0) : kc(Re, 2)); }
  function fMu(mu) { return mu >= 0.1 ? un(mu, 2, 'Pa·s') : un(mu * 1000, mu < 0.01 ? 3 : 1, 'mPa·s'); }
  function kp(x, d) { return x < 0 ? '(' + kn(x, d) + ')' : kn(x, d); }       // un número que puede ser negativo, entre paréntesis
  function npsTxt(i, sch) { var p = NPS[Math.max(0, Math.min(NPS.length - 1, i))]; return 'NPS' + NB + p.n + ' · ' + un(sch === 80 ? p.s80 : p.s40, 1, 'mm'); }
  function sev(r) { return r.warn.some(function (w) { return w.sev === 'c'; }) ? 'c' : (r.warn.some(function (w) { return w.sev === 'w'; }) ? 'w' : 'ok'); }
  function critico(r) { return sev(r) === 'c'; }
  // las velocidades de partida de la tabla 10.9 del libro: la regla de la sección 10.6 y, si el líquido es viscoso, su fila
  function vRango(r) { var V = M.V_REC, visc = r.P.mu > V.muVisc, d = visc ? V.dVisc : V.d, sc = visc ? V.sVisc : V.s; return { lo: d[0], hi: d[1], sLo: sc[0], sMax: sc[1], visc: visc }; }
  // g, como la escriben las cuentas: la gravedad normal de las tablas del capítulo 10
  var GK = '9{,}807';
  function vMal(r) { var g = vRango(r), v = r.sc.td.v; return !r.noFlow && (v > g.hi || v < g.lo); }
  function modo(r) { return r.s.mode; }
  var NOM_MODO = { diseno: 'la bomba que hace falta', operacion: 'una bomba dada', gravedad: 'sin bomba, por gravedad' };
  var FEM = { teL: 1, teR: 1, compuerta: 1, bola: 1, globo: 1, diafragma: 1, check: 1, pie: 1 };
  var FSHORT = { codoB: 'codo de radio largo', codoR: 'codo estándar', codoM: 'codo a inglete', codo45: 'codo de 45°', teL: 'te de paso directo', teR: 'te por la rama',
    compuerta: 'compuerta', bola: 'válvula de bola', globo: 'válvula de globo', diafragma: 'válvula de diafragma', check: 'retención', pie: 'válvula de pie' };
  var NOM_CORR = { colebrook: 'Colebrook', haaland: 'Haaland', churchill: 'Churchill', swamee: 'Swamee y Jain' };
  // la bomba que se usa: la 2×3-8 del capítulo 11 o la genérica del simulador
  function carta(e) { return e.mode === 'operacion' && e.bomba === 'carta'; }
  /* ================= Los controles: cada uno cambia solo su clave ================= */
  var CONTROLES = {
    mode: { etiqueta: 'Bomba', tipo: 'opciones', columnas: 2, opciones: [{ valor: 'diseno', texto: 'La que hace falta' }, { valor: 'operacion', texto: 'Una bomba dada' }, { valor: 'gravedad', texto: 'Ninguna' }] },
    fluid: { etiqueta: 'Líquido', tipo: 'opciones', columnas: 2, opciones: FLUIDS.map(function (f) { return { valor: f.id, texto: f.id === 'acuoso' ? 'Solución acuosa' : f.name }; }) },
    T: { etiqueta: 'Temperatura', min: function (e) { var f = byId(FLUIDS, e.fluid); return f.T ? f.T[0] : 0; }, max: function (e) { var f = byId(FLUIDS, e.fluid); return f.T ? f.T[1] : 100; },
      paso: 1, decimales: 0, unidad: '°C', ver: function (e) { return !!byId(FLUIDS, e.fluid).T; } },
    pMu: { etiqueta: 'Viscosidad de la solución', min: 1, max: 60, paso: 0.5, decimales: 1, unidad: 'mPa·s', nota: 'dato de referencia: se mide', ver: function (e) { return e.fluid === 'acuoso'; } },
    cRho: { etiqueta: 'Densidad', min: 500, max: 1800, paso: 5, decimales: 0, unidad: 'kg/m³', ver: function (e) { return e.fluid === 'custom'; } },
    cMuExp: { etiqueta: 'Viscosidad', min: -4, max: 0.5, paso: 0.05, nota: 'escala logarítmica', formato: function (v) { return fMu(Math.pow(10, v)); }, ver: function (e) { return e.fluid === 'custom'; } },
    cPv: { etiqueta: 'Presión de vapor', min: 0, max: 90, paso: 0.5, decimales: 1, unidad: 'kPa', ver: function (e) { return e.fluid === 'custom'; } },
    lQ: { etiqueta: 'Caudal que pide el proceso', min: -0.3, max: 2.6, paso: 0.005, formato: function (v) { return fq(Qh(v)) + NB + 'm³/h'; }, ver: function (e) { return e.mode !== 'gravedad'; } },
    eta: { etiqueta: 'Eficiencia de la bomba', min: 0.3, max: 0.9, paso: 0.01, nota: 'supuesta: no hay curva', formato: function (v) { return pct(v); }, ver: function (e) { return e.mode === 'diseno'; } },
    bomba: { etiqueta: 'La bomba dada', tipo: 'opciones', opciones: [{ valor: 'carta', texto: 'La 2×3‑8 del libro' }, { valor: 'generica', texto: 'Una genérica' }], ver: function (e) { return e.mode === 'operacion'; } },
    D: { etiqueta: 'Diámetro del impulsor', min: 152, max: 203, paso: 1, decimales: 0, unidad: 'mm', nota: '2×3‑8 a 1750 r/min; el caso, 190 mm', ver: carta },
    pArr: { etiqueta: 'Arreglo', tipo: 'opciones', columnas: 3, opciones: [{ valor: '1', texto: 'Una' }, { valor: 'serie', texto: 'En serie' }, { valor: 'paralelo', texto: 'En paralelo' }], ver: function (e) { return e.mode === 'operacion'; } },
    qB: { etiqueta: 'Caudal de máxima eficiencia', min: 0.5, max: 400, paso: 0.5, decimales: 1, unidad: 'm³/h', nota: 'de cada bomba · genérica, del simulador', ver: function (e) { return e.mode === 'operacion' && e.bomba !== 'carta'; } },
    hB: { etiqueta: 'Cabeza con máxima eficiencia', min: 2, max: 150, paso: 0.5, decimales: 1, unidad: 'm', nota: 'de cada bomba', ver: function (e) { return e.mode === 'operacion' && e.bomba !== 'carta'; } },
    eB: { etiqueta: 'Eficiencia máxima', min: 0.35, max: 0.9, paso: 0.01, formato: function (v) { return pct(v); }, ver: function (e) { return e.mode === 'operacion' && e.bomba !== 'carta'; } },
    N: { etiqueta: 'Velocidad con el variador', min: 40, max: 110, paso: 1, decimales: 0, unidad: '%', nota: 'leyes de afinidad', ver: function (e) { return e.mode === 'operacion'; } },
    aire: { etiqueta: 'Aire alrededor del motor', tipo: 'opciones', opciones: [{ valor: 'frio', texto: 'Bajo 30 °C' }, { valor: 'tibio', texto: 'Entre 30 y 40 °C' }], nota: 'reduce el motor con la altitud', ver: function (e) { return e.mode !== 'gravedad'; } },
    imotor: { etiqueta: 'Motor instalado', min: 0, max: M.IEC_MOTORS.length - 1, paso: 1, decimales: 0, formato: function (i) { return kWm(M.IEC_MOTORS[Math.round(i)]); }, nota: 'potencia de placa, serie IEC', ver: function (e) { return e.mode !== 'gravedad'; } },
    FS: { etiqueta: 'Factor de servicio del motor', tipo: 'opciones', columnas: 3, opciones: [{ valor: 1, texto: '1,0' }, { valor: 1.15, texto: '1,15' }, { valor: 1.25, texto: '1,25' }], nota: 'queda de reserva', ver: function (e) { return e.mode !== 'gravedad'; } },
    nS: { etiqueta: 'Diámetro de la succión', min: 0, max: 13, paso: 1, formato: function (v) { return npsTxt(v, est().sch); } },
    nD: { etiqueta: 'Diámetro de la descarga', min: 0, max: 13, paso: 1, formato: function (v) { return npsTxt(v, est().sch); } },
    Ls: { etiqueta: 'Largo de la succión', min: 1, max: 60, paso: 0.5, decimales: 1, unidad: 'm' },
    Ld: { etiqueta: 'Largo de la descarga', min: 2, max: 500, paso: 1, decimales: 0, unidad: 'm' },
    mat: { etiqueta: 'Material del tubo', tipo: 'opciones', columnas: 2, nota: 'rugosidades de la tabla 10.6', opciones: [
      { valor: 'pvc', texto: 'PVC' }, { valor: 'vidrio', texto: 'Vidrio' }, { valor: 'inox', texto: 'Inoxidable' }, { valor: 'acero', texto: 'Acero comercial' },
      { valor: 'galv', texto: 'Galvanizado' }, { valor: 'fundidoA', texto: 'Fundido asfaltado' }, { valor: 'fundido', texto: 'Hierro fundido' }, { valor: 'oxidoL', texto: 'Óxido ligero' },
      { valor: 'oxidoG', texto: 'Óxido general' }, { valor: 'concretoA', texto: 'Concreto alisado' }, { valor: 'concretoR', texto: 'Concreto rugoso' }] },
    sch: { etiqueta: 'Cédula', tipo: 'opciones', opciones: [{ valor: 40, texto: 'Cédula 40' }, { valor: 80, texto: 'Cédula 80' }] },
    ent: { etiqueta: 'Salida del tanque al tubo', tipo: 'opciones', columnas: 2, opciones: ENTR.map(function (e) { return { valor: e.id, texto: { reentrante: 'Reentrante', aguda: 'Canto vivo', ligera: 'Redondeada', redonda: 'Bien redondeada' }[e.id] }; }),
      nota: 'K de 0,8, 0,5, 0,12 y 0,05; la reentrante y la redondeada, del simulador' },
    z1: { etiqueta: 'Nivel del tanque de succión', min: -6, max: 15, paso: 0.1, decimales: 1, unidad: 'm', nota: 'sobre el eje de la bomba' },
    P1: { etiqueta: 'Presión sobre ese tanque', min: -60, max: 400, paso: 5, decimales: 0, unidad: 'kPa', nota: 'manométrica; 0 es abierto' },
    alt: { etiqueta: 'Altitud del sitio', min: 0, max: 3500, paso: 50, formato: function (v) { return un(v, 0, 'm') + ' · ' + un(M.patmKPa(v), 1, 'kPa'); }, nota: 'Bogotá: 2600 m' },
    dest: { etiqueta: 'Llegada', tipo: 'opciones', opciones: [{ valor: 'tanque', texto: 'A un tanque' }, { valor: 'chorro', texto: 'Chorro libre' }] },
    alto: { etiqueta: 'Tramo alto sobre la llegada', tipo: 'opciones', opciones: [{ valor: 'si', texto: 'Sí, como el caso' }, { valor: 'no', texto: 'No' }], ver: function (e) { return e.dest !== 'chorro'; } },
    zA: { etiqueta: 'Cota del tramo alto', min: 0, max: 45, paso: 0.1, decimales: 1, unidad: 'm', nota: 'sobre el eje de la bomba; el caso, 13 m', ver: function (e) { return e.dest !== 'chorro' && e.alto === 'si'; } },
    brida: { etiqueta: 'Bridas de la bomba', tipo: 'opciones', opciones: [{ valor: 'si', texto: 'Las de la 2×3‑8' }, { valor: 'no', texto: 'Sin bridas' }], nota: 'succión de 3 in y descarga de 2 in', ver: function (e) { return e.mode === 'diseno' || carta(e); } },
    z2: { etiqueta: 'Nivel de llegada', min: -5, max: 40, paso: 0.1, decimales: 1, unidad: 'm', nota: 'el tanque, o la boquilla del chorro' },
    P2: { etiqueta: 'Presión sobre el tanque de llegada', min: -60, max: 600, paso: 5, decimales: 0, unidad: 'kPa', nota: 'manométrica', ver: function (e) { return e.dest !== 'chorro'; } },
    corr: { etiqueta: 'Factor de fricción', tipo: 'opciones', columnas: 2, nota: 'Swamee y Jain, del simulador', opciones: [{ valor: 'colebrook', texto: 'Colebrook' }, { valor: 'haaland', texto: 'Haaland' }, { valor: 'churchill', texto: 'Churchill' }, { valor: 'swamee', texto: 'Swamee y Jain' }] },
    minor: { etiqueta: 'Pérdidas en los accesorios', tipo: 'opciones', opciones: [{ valor: 'K', texto: 'Con K' }, { valor: 'Le', texto: 'Con longitud equivalente' }] }
  };
  // un contador por accesorio y por tramo, y la apertura de las válvulas que la tienen, visible si hay alguna
  var NOM_ACC = { codoB: 'Codos de 90° de radio largo', codoR: 'Codos de 90° estándar', codoM: 'Codos de 90° a inglete', codo45: 'Codos de 45°', teL: 'Tes de paso directo',
    teR: 'Tes por la rama', compuerta: 'Válvulas de compuerta', bola: 'Válvulas de bola', globo: 'Válvulas de globo', diafragma: 'Válvulas de diafragma', check: 'Retenciones de bisagra', pie: 'Válvulas de pie con colador' };
  function nK(k) { return num(k, k < 0.1 ? 3 : (k < 1 ? 2 : (k < 10 ? 1 : 0))); }
  FIT.forEach(function (f) {
    var nota = (f.expl ? 'del simulador · ' : '') + 'K = ' + nK(f.K) + (f.Klam != null ? ' (' + nK(f.Klam) + ' en laminar)' : '');
    [['s', 'succión'], ['d', 'descarga']].forEach(function (w) {
      if (f.only && f.only !== w[0]) return;
      CONTROLES['f' + w[0] + '_' + f.id] = { etiqueta: NOM_ACC[f.id], tipo: 'contador', min: 0, max: 12, nota: w[1] + ' · ' + nota,
        menos: 'Quitar uno de la ' + w[1], mas: 'Agregar uno a la ' + w[1], salida: function () { return ''; } };
    });
  });
  [['s', 'succión'], ['d', 'descarga']].forEach(function (w) {
    var hay = function (id) { return function (e) { return (e['f' + w[0] + '_' + id] || 0) > 0; }; };
    CONTROLES['o' + w[0] + '_compuerta'] = { etiqueta: 'Apertura de la compuerta', tipo: 'opciones', nota: w[1] + ' · tabla 13.3', ver: hay('compuerta'),
      opciones: [{ valor: 100, texto: 'Abierta' }, { valor: 75, texto: '¾' }, { valor: 50, texto: '½' }, { valor: 25, texto: '¼' }] };
    CONTROLES['o' + w[0] + '_diafragma'] = { etiqueta: 'Apertura de la diafragma', tipo: 'opciones', nota: w[1] + ' · tabla 13.3', ver: hay('diafragma'),
      opciones: [{ valor: 100, texto: 'Abierta' }, { valor: 75, texto: '¾' }, { valor: 50, texto: '½' }, { valor: 25, texto: '¼' }] };
    CONTROLES['o' + w[0] + '_bola'] = { etiqueta: 'Apertura de la bola', tipo: 'opciones', nota: w[1] + ' · a medio abrir, del simulador', ver: hay('bola'),
      opciones: [{ valor: 100, texto: 'Abierta' }, { valor: 67, texto: '67 %' }, { valor: 33, texto: '33 %' }] };
    CONTROLES['o' + w[0] + '_globo'] = { etiqueta: 'Apertura de la globo', min: 10, max: 100, paso: 1, decimales: 0, unidad: '%', nota: w[1] + ' · K = 6/x², del simulador', ver: hay('globo') };
  });
  var ACC_S = FIT.filter(function (f) { return f.only !== 'd'; }).map(function (f) { return 'fs_' + f.id; });
  var ACC_D = FIT.filter(function (f) { return f.only !== 's'; }).map(function (f) { return 'fd_' + f.id; });

  // el líquido cambia solo el líquido; la temperatura se recorta a su rango de datos (lo físicamente necesario)
  function ajustar(e, k) {
    if (k === 'fluid') { var f = byId(FLUIDS, e.fluid); if (f.T) e.T = Math.max(f.T[0], Math.min(f.T[1], e.T)); }
  }

  /* ================= Las configuraciones ================= */
  // Cada tarjeta es un sistema completo sobre el caso. Conservan el líquido del estudiante, salvo las que se definen
  // por el suyo (el ejemplo resuelto y las dos del libro), que lo cargan.
  var CONSERVA = ['fluid', 'T', 'pMu', 'cRho', 'cMuExp', 'cPv'], PROPIO = ['pMu', 'cRho', 'cMuExp', 'cPv'];
  function resCfg(r) {
    var s = sev(r), cola = s === 'c' ? ' · no viable' : (s === 'w' ? ' · con avisos' : '');
    if (r.noFlow) return 'Sin flujo' + cola;
    if (modo(r) === 'diseno') return 'H = ' + un(r.hA, 1, 'm') + ' para ' + Qu(r.Q) + ' · ' + (r.Pshaft > 0 ? kW(r.Pshaft) : 'sin potencia') + cola;
    if (modo(r) === 'operacion') return Qu(r.Q) + ' a ' + un(r.hA, 1, 'm') + ' · NPSH<sub>a</sub> ' + un(r.npsha, 1, 'm') + cola;
    return Qu(r.Q) + ' por gravedad' + cola;
  }
  // los resultados de cada tarjeta salen del modelo al cargar la página, con el agua a 25 °C salvo que diga otra cosa
  function con(c, extra) { return M.calcular(Object.assign({}, M.CASO, c, extra || {})); }
  function hfd(r) { return r.sc.td.hf + r.sc.hmD + r.sc.hexit; }
  // las tarjetas del explorador anterior: su caso, con la bomba genérica, sin tramo alto ni bridas
  var VIEJO = M.plano({ mode: 'diseno', fluid: 'agua', T: 25, lQ: Math.log10(36), mat: 'acero', sch: 40, nS: 5, nD: 5, Ls: 6, Ld: 114, ent: 'aguda',
    fit: { s: { codoB: 2, compuerta: 1 }, d: { codoB: 4, compuerta: 1 } }, op: { s: {}, d: {} }, z1: 2, P1: 0, dest: 'tanque', z2: 20, P2: 0, alt: 2600,
    qB: 36, hB: 72.5, eB: 0.72, N: 100, eta: 0.70, pArr: '1', corr: 'swamee', minor: 'K', alto: 'no', brida: 'no', bomba: 'generica' });
  function viejo(c) { return Object.assign({}, VIEJO, M.plano(c)); }
  // sin el líquido, para las tarjetas que conservan el del estudiante
  function sinLiquido(c) { var o = Object.assign({}, c); CONSERVA.forEach(function (k) { delete o[k]; }); return o; }
  var C_REBOSE = M.plano({ fluid: 'agua', T: 25, mode: 'gravedad', mat: 'acero', sch: 40, nS: 5, nD: 5, Ls: 11.5, Ld: 18.5, ent: 'aguda',
    fit: { s: { codoR: 2 }, d: { codoR: 2, compuerta: 1 } }, op: { s: {}, d: {} }, z1: 12, P1: 0, dest: 'tanque', z2: 2, P2: 0, alt: 2600, corr: 'colebrook', minor: 'K', alto: 'no', brida: 'no' });
  var C_PUNTO = { mode: 'operacion', bomba: 'carta', D: 190, N: 100, pArr: '1' };
  var C_ACEITE = { fluid: 'aceite', T: 20, brida: 'no' };
  var C_FILTRO = sinLiquido(viejo({ mode: 'operacion', lQ: Math.log10(6), mat: 'inox', nS: 5, nD: 4, Ls: 4, Ld: 35,
    fit: { s: { codoB: 2, compuerta: 1 }, d: { codoB: 3, check: 1, compuerta: 1, globo: 1, teL: 1 } }, op: { s: {}, d: {} }, z1: 2, z2: 4, P2: 150, qB: 6, hB: 21, eB: 0.62, corr: 'colebrook' }));
  var C_GRAV = sinLiquido(viejo({ mode: 'gravedad', mat: 'pvc', nS: 5, nD: 5, Ls: 10, Ld: 40, z1: 8, z2: 1, fit: { s: { codoB: 2, compuerta: 1 }, d: { codoB: 2, compuerta: 1 } }, op: { s: {}, d: {} }, corr: 'colebrook' }));
  var C_CAVITA = sinLiquido(viejo({ lQ: Math.log10(12), nS: 5, nD: 4, Ls: 8, Ld: 30, z1: -3, z2: 10, fit: { s: { codoR: 2, pie: 1 }, d: { codoB: 2, check: 1, compuerta: 1 } }, op: { s: {}, d: {} }, corr: 'colebrook' }));
  // las tarjetas que no usan la 2×3-8 del caso instalan el motor mínimo que pide la regla para su sistema
  function conMin(c) { var r = con(c); return r.motor && r.motor.min ? Object.assign({}, c, { imotor: M.IEC_MOTORS.indexOf(r.motor.min) }) : c; }
  var C_VIEJO = conMin(VIEJO); C_FILTRO = conMin(C_FILTRO); C_CAVITA = conMin(C_CAVITA);
  var R_CASO = con({}), R_PUNTO = con(C_PUNTO), R_ACEITE = con(C_ACEITE), R_REBOSE = con(C_REBOSE), R_VIEJO = con(C_VIEJO);
  var AGUA25 = { fluid: 'agua', T: 25 };
  var R_FILTRO = con(C_FILTRO, { fluid: 'acuoso', T: 85 }), R_FILTRO_A = con(C_FILTRO, AGUA25), R_GRAV = con(C_GRAV, AGUA25);
  var R_CAV = [25, 50, 60].map(function (T) { return con(C_CAVITA, { fluid: 'agua', T: T }); });
  function npshTxt(r) { return !r.noFlow && r.minP && r.minP.pabs < r.P.Pv ? 'el agua hierve en la succión' : hm(r.npsha); }
  var CONFIGURACIONES = [
    { id: 'caso', ceja: 'Capítulo 10 · tabla 10.1', titulo: 'La línea de agua de servicios', cambios: {}, conserva: PROPIO, resultado: resCfg, alerta: critico,
      fija: 'La línea del caso de los capítulos 10 y 11: 25 m³/h de agua a 25 °C en Bogotá, succión de 3 in y 9,5 m, descarga de 2½ in y 24 m que cruza a 13 m sobre el tanque de llegada, niveles a 2 y 12 m, Colebrook, los K de la tabla 10.2 y la ampliación de la brida de 2 in. Pide ' + hm(R_CASO.hA) + ': ' + hm(R_CASO.sc.stat) + ' de estática, ' + hm(R_CASO.sc.hfs) + ' en la succión y ' + hm(hfd(R_CASO)) + ' en la descarga. El agua y su temperatura vienen con la tarjeta.' },
    { id: 'punto', ceja: 'Capítulo 11 · ejemplo 11.4', titulo: 'El punto de operación del caso', cambios: C_PUNTO, conserva: PROPIO, resultado: resCfg, alerta: critico, escena: 'curva',
      fija: 'La misma línea con la bomba del caso, la 2×3‑8 con su impulsor de 190 mm a 1750 r/min. Las dos curvas se cruzan en ' + Qu(R_PUNTO.Q) + ' y ' + hm(R_PUNTO.hA) + ', con ' + num(100 * R_PUNTO.eta, 1) + NB + '% de eficiencia, al ' + pct(R_PUNTO.x) + ' de su caudal de máxima eficiencia, y con ' + hm(R_PUNTO.npsha) + ' de NPSH disponible.' },
    { id: 'aceite', ceja: 'Capítulo 10 · ejemplo 10.7', titulo: 'La línea con aceite', cambios: C_ACEITE, conserva: PROPIO, resultado: resCfg, alerta: critico, escena: 'accesorios',
      fija: 'La línea del caso con aceite ISO VG 32 a 20 °C, de ' + un(R_ACEITE.P.nu * 1e6, 0, 'cSt') + ': la descarga pasa a laminar, con Re = ' + fRe(R_ACEITE.sc.td.Re) + ', y pierde ' + hm(hfd(R_ACEITE)) + ' con los K laminares del libro, contra ' + hm(hfd(R_CASO) - R_CASO.sc.hbD) + ' con agua. Como el ejemplo, sin la ampliación de la brida.' },
    { id: 'rebose', ceja: 'Capítulo 10 · ejemplo 10.3', titulo: 'Un rebose por gravedad', cambios: C_REBOSE, conserva: PROPIO, resultado: resCfg, alerta: critico,
      fija: '30 m de tubo de acero de 2 in entre dos niveles con 10 m de diferencia, con entrada viva, cuatro codos estándar, una compuerta y la salida, que suman K = 4,67, como el ejemplo. Bajan ' + Qu(R_REBOSE.Q) + '.' },
    { id: 'tanque', ceja: 'Ejemplo del simulador · Swamee y Jain', titulo: 'Bombeo a un tanque elevado', cambios: C_VIEJO, conserva: PROPIO, resultado: resCfg, alerta: critico,
      fija: 'De un tanque abierto a otro 18 m más arriba, 36 m³/h de agua a 25 °C por 120 m de tubo de acero de 2 in con seis codos de radio largo y dos compuertas. Pide ' + hm(R_VIEJO.hA) + ' y ' + kW(R_VIEJO.Pshaft) + ' al eje con 70 % de eficiencia, con un motor de ' + kWm(R_VIEJO.motor.kW) + '; la descarga va a ' + un(R_VIEJO.sc.td.v, 1, 'm/s') + ', muy por encima de la tabla 10.9.' },
    { id: 'filtro', ceja: 'Datos supuestos', titulo: 'Bombeo a un filtro prensa', cambios: C_FILTRO, resultado: resCfg, alerta: critico,
      fija: 'De un tanque de proceso al filtro prensa, presurizado a 150 kPa, por inoxidable con retención, globo y una te, con una bomba genérica que tiene su punto de máxima eficiencia en 6 m³/h y 21 m. Con la solución acuosa a 85 °C entrega ' + Qu(R_FILTRO.Q) + ' con ' + hm(R_FILTRO.npsha) + ' de NPSH disponible; con agua a 25 °C, ' + Qu(R_FILTRO_A.Q) + '.' },
    { id: 'gravedad', ceja: 'Ejemplo del simulador', titulo: 'Trasiego entre tanques por gravedad', cambios: C_GRAV, resultado: resCfg, alerta: critico,
      fija: 'El tanque de origen está 7 m más alto que el de llegada y la línea no tiene bomba: corre el caudal que gasta todo el desnivel en pérdidas, por 50 m de PVC de 2 in. Con agua a 25 °C bajan ' + Qu(R_GRAV.Q) + '.' },
    { id: 'cavita', ceja: 'Ejemplo del simulador', titulo: 'Bomba por encima del tanque', cambios: C_CAVITA, resultado: resCfg, alerta: critico, escena: 'npsh',
      fija: 'El líquido está 3 m por debajo del eje de la bomba y la succión lleva válvula de pie con colador y codos estándar, a 12 m³/h. Con agua a 25 °C quedan ' + npshTxt(R_CAV[0]) + ' de NPSH disponible; a 50 °C, ' + npshTxt(R_CAV[1]) + ', y a 60 °C, ' + npshTxt(R_CAV[2]) + ', cerca del piso de 0,6 m bajo el que ninguna bomba cumple la regla del margen.' }
  ];

  /* ================= Dibujo en SVG, como texto ================= */
  function r1(x) { return Math.round(x * 10) / 10; }
  function atr(o) { var s = ''; for (var k in o) if (o[k] != null && o[k] !== '') s += ' ' + k + '="' + o[k] + '"'; return s; }
  function E(tag, a, inner) { return '<' + tag + atr(a) + (inner == null ? '/>' : '>' + inner + '</' + tag + '>'); }
  function TX(x, y, s, cls, anc, extra) { return E('text', Object.assign({ x: r1(x), y: r1(y), class: cls || 'f-ts', 'text-anchor': anc }, extra || {}), s); }
  function LN(x1, y1, x2, y2, a) { return E('line', Object.assign({ x1: r1(x1), y1: r1(y1), x2: r1(x2), y2: r1(y2) }, a || {})); }
  function PA(d, a, clip) { return E('path', Object.assign({ d: d, fill: 'none', 'clip-path': clip ? 'url(#' + clip + ')' : null }, a || {})); }
  function poly(pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1]); }).join(''); }
  function niceStep(range, n) { var raw = range / (n || 5), p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return (m < 1.5 ? 1 : (m < 3 ? 2 : (m < 7 ? 5 : 10))) * p; }
  function punto(x, y, rr) { return E('circle', { cx: r1(x), cy: r1(y), r: rr || 7, fill: C.amarillo, stroke: C.tinta, 'stroke-width': 1.6 }); }
  function rombo(x, y) { return E('path', { d: 'M' + r1(x) + ' ' + r1(y - 7) + 'l7 7l-7 7l-7 -7z', fill: C.blanco, stroke: S4, 'stroke-width': 1.6 }); }
  function cuadro(x, y) { return E('rect', { x: r1(x - 5), y: r1(y - 5), width: 10, height: 10, fill: C.blanco, stroke: S4, 'stroke-width': 2 }); }
  function rejilla() { return XL.preferencia('rejilla') !== 'no'; }
  // una muestra de línea para una leyenda: [color, grosor, guiones, texto]
  function leyenda(x, y, items, paso) {
    var h = '', xx = x;
    items.forEach(function (it) {
      if (it[2] === 'punto') h += punto(xx + 12, y - 5, 6);
      else if (it[2] === 'banda') h += E('rect', { x: xx, y: y - 11, width: 24, height: 11, fill: it[0] });
      else h += LN(xx, y - 5, xx + 24, y - 5, { stroke: it[0], 'stroke-width': it[1], 'stroke-dasharray': it[2] || null });
      h += TX(xx + 30, y, it[3], 'f-ts');
      xx += paso || 128;
    });
    return h;
  }
  // ejes lineales con rejilla: o = { x0, x1, y0, y1, xmin, xmax, ymin, ymax, nx, ny, clip }
  function ejes(o) {
    var xmin = o.xmin || 0;
    var X = function (v) { return o.x0 + (v - xmin) / (o.xmax - xmin) * (o.x1 - o.x0); };
    var Y = function (v) { return o.y1 - (v - o.ymin) / (o.ymax - o.ymin) * (o.y1 - o.y0); };
    var dx = niceStep(o.xmax - xmin, o.nx || 5), dy = niceStep(o.ymax - o.ymin, o.ny || 5), h = '', v;
    for (v = Math.ceil(xmin / dx - 1e-9) * dx; v <= o.xmax + 1e-9; v += dx) { var xx = X(v); if (rejilla()) h += LN(xx, o.y0, xx, o.y1, { class: 'f-rej' }); h += TX(xx, o.y1 + 18, num(v, dx < 1 ? 1 : 0), 'f-ts', 'middle'); }
    for (v = Math.ceil(o.ymin / dy - 1e-9) * dy; v <= o.ymax + 1e-9; v += dy) { var yy = Y(v); if (rejilla()) h += LN(o.x0, yy, o.x1, yy, { class: 'f-rej' }); h += TX(o.x0 - 7, yy + 5, num(v, dy < 1 ? (dy < 0.1 ? 2 : 1) : 0), 'f-ts', 'end'); }
    h += PA('M' + o.x0 + ' ' + o.y0 + 'V' + o.y1 + 'H' + o.x1, { class: 'f-eje' });
    if (o.ymin < 0 && o.ymax > 0) h += LN(o.x0, Y(0), o.x1, Y(0), { stroke: C.eje, 'stroke-width': 1.2 });
    if (o.clip) h += E('clipPath', { id: o.clip }, E('rect', { x: o.x0, y: o.y0 - 2, width: o.x1 - o.x0, height: o.y1 - o.y0 + 2 }));
    return { svg: h, X: X, Y: Y };
  }
  // un punto de la pantalla en las unidades del viewBox de un SVG
  function enSvg(svg, e) { var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; var m = svg.getScreenCTM(); return m ? p.matrixTransform(m.inverse()) : { x: 0, y: 0 }; }
  // la lectura con el cursor (o el dedo) sobre una gráfica: fig.leer(x en el viewBox) devuelve el SVG de la lectura
  function cursor(fig, svg) {
    svg.addEventListener('pointermove', function (e) { if (fig.leer && fig.gCur) fig.gCur.innerHTML = fig.leer(enSvg(svg, e).x) || fig.pista || ''; });
    svg.addEventListener('pointerleave', function () { if (fig.gCur) fig.gCur.innerHTML = fig.pista || ''; });
  }
  // una figura en SVG que se rehace entera con cada resultado, con una capa para la lectura del cursor
  function figSvg(spec, dib, leer, pista) {
    return Object.assign({ tipo: 'svg', vista: [400, 400] }, spec, {
      montar: function (g, X) { this.g = el('g', {}, g); this.gCur = el('g', {}, g); if (leer) { var fig = this; this.leer = function (x) { return leer.call(fig, x); }; cursor(this, X.svg); } },
      poner: function (r, modo, X) { this.g.innerHTML = dib.call(this, r, X); this.pista = pista ? pista.call(this, r) : ''; this.gCur.innerHTML = this.pista; }
    });
  }
  function figHtml(spec, html, alClic) {
    return Object.assign({ tipo: 'html' }, spec, {
      montar: function (d, X) { var fig = this; this.d = d; if (alClic) d.addEventListener('click', function (ev) { alClic.call(fig, ev, X); }); },
      poner: function (r, modo, X) { var h = html.call(this, r, X); if (this.d.innerHTML !== h) this.d.innerHTML = h; }
    });
  }

  /* ================= La línea en operación: el lienzo del explorador anterior ================= */
  var FX = null;
  function F(t, w) { w = Math.min(w || 400, 600); return FX ? FX.fuente(t, w) : w + ' ' + Math.max(13, t) + 'px sans-serif'; }
  /* El lienzo del explorador anterior: su dibujo y su animación, sin su propio reloj ni sus medidas (las pone la
     página), con la letra y la paleta del libro. */
  function clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }
  function randn() { var u = 1 - Math.random(), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function hexA(hex, a) { var h = hex.replace('#', ''); var r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16); return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')'; }
  function shade(hex, k) { var h = hex.replace('#', ''); var c = [0, 2, 4].map(function (i) { return Math.round(clamp(parseInt(h.substr(i, 2), 16) * k, 0, 255)); }); return 'rgb(' + c.join(',') + ')'; }

  function Scene(ctx) {
    this.ctx = ctx;
    this.running = true; this.speed = 1; this.t = 0; this.theta = 0;
    this.parts = []; this.ex = []; this.bub = []; this.R = null; this.Lo = null; this.puff = { s: false, d: false }; this.puffT = 0;
  }
  Scene.prototype.configure = function (R) { this.R = R; this.layout(); if (!this.parts.length) this.seed(); };
  Scene.prototype.reset = function () { this.parts = []; this.ex = []; this.bub = []; this.seed(); };

  Scene.prototype.layout = function () {
    var R = this.R, W = this.W, H = this.H; if (!W || !R) return;
    var g = R.geo, s = R.s, pump = R.mode !== 'gravedad', jet = s.dest === 'chorro', mob = W < 640;
    this.col = { ink: C.tinta, paper: '#24384B', muted: C.sec, hl: S1, acc: S1, red: C.alerta, grid: C.zona };
    var L = { pump: pump, jet: jet, mob: mob };
    L.xT1a = W * 0.03; L.xT1b = W * (mob ? 0.17 : 0.145);
    L.xc1 = g.vS > 0.01 ? W * (mob ? 0.235 : 0.205) : null;
    L.xp = W * (mob ? 0.32 : 0.285);
    L.xc2 = g.vD > 0.01 ? W * (mob ? 0.42 : 0.37) : null;
    L.xo = jet ? W * (mob ? 0.70 : 0.78) : W * 0.855; L.xT2a = W * 0.865; L.xT2b = W * 0.975;
    // con el tramo alto la descarga cruza sobre el tanque de llegada y baja dentro de él, como en el caso del libro
    L.alto = g.zA != null; if (L.alto) { L.xT2a = W * (mob ? 0.74 : 0.79); L.xo = L.xT2a + (L.xT2b - L.xT2a) * 0.26; }
    var zs = [g.zn1 - 0.7, s.z1 + 0.9, -0.9, g.zOut, jet ? g.zOut + 0.6 : s.z2 + 0.9, g.zOut - 0.7];
    if (L.alto) zs.push(g.zA + 0.8);
    L.ground = Math.min(g.zn1 - 0.7, -0.9, jet ? g.zOut - 2.5 : g.zOut - 0.7);
    zs.push(L.ground - 0.15);
    var P = R.P, rg = R.rg, vapOff = (P.Pv - R.Patm) * 1000 / rg;
    L.vapOff = vapOff; L.showVap = false;
    if (this.lines) {
      R.prof.pts.forEach(function (p) { zs.push(p.egl); zs.push(p.hgl); });
      var minMargin = Infinity; R.prof.pts.forEach(function (p) { if (p.s <= g.LsE + 1e-6) minMargin = Math.min(minMargin, p.hgl - (p.z + vapOff)); });
      if (minMargin < 6) { L.showVap = true; zs.push(g.zn1 + vapOff, vapOff); }
    }
    var zmin = Math.min.apply(null, zs), zmax = Math.max.apply(null, zs);
    var top = mob ? 92 : 64, bot = 44, avail = H - top - bot;
    var ky = Math.min(avail / Math.max(1.5, zmax - zmin), 64), used = (zmax - zmin) * ky, off = top + (avail - used) / 2;
    L.ky = ky; L.Y = function (z) { return off + (zmax - z) * ky; };
    var thOf = function (p) { return clamp(4 + p.D * 1000 * 0.12, 6, 28); };
    L.thS = thOf(R.pS); L.thD = thOf(R.pD);
    L.rp = pump ? clamp(14 + L.thS * 0.9, 18, 32) : 0;
    var Y0 = L.Y(0), yD = pump ? Y0 - L.rp + L.thD / 2 : Y0;
    L.Y0 = Y0; L.yD = yD;
    var v = [];
    v.push({ x: L.xT1b, y: L.Y(g.zn1), s: 0 });
    if (L.xc1 != null) { v.push({ x: L.xc1, y: L.Y(g.zn1), s: g.hS1, corner: 's0' }); v.push({ x: L.xc1, y: Y0, s: g.hS1 + g.vS, corner: 's1' }); }
    v.push({ x: L.xp - L.rp, y: Y0, s: g.LsE });
    if (pump) { v.push({ x: L.xp, y: Y0, s: g.LsE, hide: true }); v.push({ x: L.xp, y: yD, s: g.LsE, hide: true }); }
    v.push({ x: L.xp + (pump ? L.rp * 0.15 : L.rp), y: yD, s: g.LsE });
    var zTop = L.alto ? g.zA : g.zOut;
    if (L.xc2 != null) { v.push({ x: L.xc2, y: yD, s: g.LsE + g.hD1, corner: 'd0' }); v.push({ x: L.xc2, y: L.Y(zTop), s: g.LsE + g.hD1 + g.vD, corner: 'd1' }); }
    if (L.alto) v.push({ x: L.xo, y: L.Y(g.zA), s: g.LsE + g.hD1 + g.vD + g.hD2, corner: 'd2' });
    v.push({ x: L.xo, y: L.Y(g.zOut), s: g.Ltot });
    // segmentos con su escala px/m
    var segs = [];
    for (var i = 1; i < v.length; i++) {
      var a = v[i - 1], b = v[i], dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy);
      if (len < 0.01) continue;
      segs.push({ a: a, b: b, s0: a.s, s1: b.s, len: len, ux: dx / len, uy: dy / len, th: b.s <= g.LsE + 1e-9 && a.s < g.LsE ? L.thS : (a.s >= g.LsE ? L.thD : L.thS), hide: !!(a.hide && b.hide) });
    }
    L.v = v; L.segs = segs; L.pathPx = segs.reduce(function (t, q) { return t + q.len; }, 0);
    this.Lo = L;
  };
  Scene.prototype.pointAt = function (sv) {
    var L = this.Lo, segs = L.segs, best = null;
    for (var i = 0; i < segs.length; i++) {
      var q = segs[i];
      if (sv >= q.s0 - 1e-9 && sv <= q.s1 + 1e-9 && q.s1 > q.s0) { var t = (sv - q.s0) / (q.s1 - q.s0); return { x: q.a.x + (q.b.x - q.a.x) * t, y: q.a.y + (q.b.y - q.a.y) * t, ux: q.ux, uy: q.uy, th: q.th, k: q.len / (q.s1 - q.s0), seg: q }; }
    }
    var last = segs[segs.length - 1];
    return { x: last.b.x, y: last.b.y, ux: last.ux, uy: last.uy, th: last.th, k: 1, seg: last };
  };
  Scene.prototype.seed = function () {
    var L = this.Lo; if (!L) return;
    var n = clamp(Math.round(L.pathPx / 1.5), 220, 1100), Lt = this.R.geo.Ltot;
    this.parts = [];
    for (var i = 0; i < n; i++) this.parts.push({ s: Math.random() * Lt, r: Math.random() * 2 - 1 });
  };
  function velProfile(reg, r, Re, turb) {
    var a = Math.abs(r);
    if (reg === 'laminar' && !turb) return 2 * (1 - a * a);
    var n = clamp(-1.7 + 1.8 * Math.log10(Math.max(Re, 4000)), 5, 11);
    return (n + 1) * (2 * n + 1) / (2 * n * n) * Math.pow(Math.max(0, 1 - a), 1 / n);
  }
  Scene.prototype.step = function (dt) {
    var R = this.R, L = this.Lo; if (!R || !L) return;
    var g = R.geo, ts = R.sc.ts, td = R.sc.td, Ls = g.LsE, Lt = g.Ltot, sp = this.speed, h = dt * sp, flowing = !R.noFlow;
    this.theta += dt * (R.mode === 'gravedad' ? 0 : (R.mode === 'operacion' ? 7 * R.pm.n : 7)) * (flowing ? 1 : 0.35);
    // intermitencia de la transición
    this.puffT -= h; if (this.puffT <= 0) { this.puffT = 0.4 + Math.random() * 1.2; this.puff.s = Math.random() < 0.5; this.puff.d = Math.random() < 0.5; }
    var fits = R.C.fitS.concat(R.C.fitD);
    for (var i = 0; i < this.parts.length; i++) {
      var p = this.parts[i], t = p.s < Ls ? ts : td, turb = t.reg === 'turbulento' || (t.reg === 'transición' && (p.s < Ls ? this.puff.s : this.puff.d));
      if (!flowing) continue;
      var u = t.v * Math.max(0.03, velProfile(t.reg === 'transición' ? (turb ? 'turbulento' : 'laminar') : t.reg, p.r, t.Re, turb));
      var ds = u * h; p.s += ds;
      var amp = 0;
      for (var j = 0; j < fits.length; j++) { var d = p.s - fits[j].s; if (d >= 0 && d < 1.2 + 25 * t.D) { amp = Math.max(amp, Math.sqrt(fits[j].K) * (1 - d / (1.2 + 25 * t.D))); } }
      if (turb || amp > 0) {
        var sig = (turb ? 0.55 : 0.12) * (1 + 1.6 * amp);
        p.r += randn() * sig * Math.sqrt(Math.min(h, 0.05));
        if (p.r > 1) p.r = 2 - p.r; if (p.r < -1) p.r = -2 - p.r; p.r = clamp(p.r, -0.999, 0.999);
      }
      if (p.s >= Lt) {
        if (this.ex.length < 420 && Math.random() < 0.7) this.spawnExit(p.r);
        p.s -= Lt; if (p.s > Lt) p.s = Math.random() * Lt * 0.05; p.r = Math.random() * 2 - 1;
      }
    }
    // partículas a la salida
    var kxy = L.ky, gy = 9.81 * kxy, yG = L.Y(L.ground) - 7;
    for (var k = this.ex.length - 1; k >= 0; k--) {
      var e = this.ex[k]; e.age += h;
      if (e.jet) { e.vy += gy * h; e.x += e.vx * h; e.y += e.vy * h; if (e.y >= yG || e.x > this.W) { if (e.y >= yG && this.ex.length < 460 && Math.random() < 0.25) this.ex.push({ x: e.x, y: yG, vx: (Math.random() - 0.3) * 30, vy: -20 - Math.random() * 40, age: 0, splash: true, life: 0.35 }); this.ex.splice(k, 1); } }
      else if (e.splash) { e.vy += gy * 0.4 * h; e.x += e.vx * h; e.y += e.vy * h; if (e.age > e.life) this.ex.splice(k, 1); }
      else { var dec = Math.exp(-h / 0.35); e.vx *= dec; e.vy *= dec; e.x += e.vx * h; e.y += e.vy * h + Math.sin(e.age * 9 + e.ph) * 0.15; if (e.age > e.life || e.x > L.xT2b - 4) this.ex.splice(k, 1); }
    }
    // burbujas de cavitación
    // las burbujas: con la 2×3-8, cuando no se cumple la regla del margen; con otra bomba, bajo el piso de 0,6 m
    var bajoMargen = R.npsha != null && (R.npsh3 != null ? R.npsha < R.npshReq : R.npsha < 0.6);
    var cav = flowing && R.mode !== 'gravedad' && (bajoMargen || (R.minP && R.minP.pabs < R.P.Pv));
    var cav2 = flowing && R.minP && R.minP.pabs < R.P.Pv;
    if (cav || cav2) {
      var at = cav2 && R.minP.s < Ls - 0.5 ? this.pointAt(R.minP.s) : { x: L.xp - L.rp * 0.55, y: L.Y0, th: L.thS };
      var rate = (cav2 ? 70 : 30) * dt;
      for (var b = 0; b < rate; b++) if (this.bub.length < 120) this.bub.push({ x: at.x + (Math.random() - 0.5) * 16, y: at.y + (Math.random() - 0.5) * at.th * 0.7, r: 0, age: 0, life: 0.3 + Math.random() * 0.5 });
    }
    for (var m = this.bub.length - 1; m >= 0; m--) { var bb = this.bub[m]; bb.age += dt; bb.x += 22 * dt; bb.r = 3.2 * Math.sin(Math.PI * Math.min(1, bb.age / bb.life)); if (bb.age > bb.life) this.bub.splice(m, 1); }
  };
  Scene.prototype.spawnExit = function (r) {
    var R = this.R, L = this.Lo, td = R.sc.td, end = L.v[L.v.length - 1], th = L.thD, sg = L.segs[L.segs.length - 1];
    var V = td.v * L.ky; // px/s con la misma escala que la vertical: trayectoria con proporciones reales
    if (L.jet) { this.ex.push({ jet: true, x: end.x, y: end.y + r * (th / 2 - 1.5), vx: V, vy: 0, age: 0 }); return; }
    // sale en la dirección del último tramo: de lado, o hacia abajo cuando baja dentro del tanque
    var ux = sg.ux, uy = sg.uy, o = r * (th / 2 - 1.5), Vm = Math.max(V, 40) * (0.8 + Math.random() * 0.4), sp = (Math.random() - 0.5) * 30;
    this.ex.push({ x: end.x - uy * o, y: end.y + ux * o, vx: ux * Vm - uy * sp, vy: uy * Vm + ux * sp, age: 0, life: 1.0 + Math.random() * 0.8, ph: Math.random() * 6 });
  };

  /* ---------- dibujo ---------- */
  Scene.prototype.draw = function () {
    var R = this.R, L = this.Lo, c = this.ctx; if (!R || !L) return;
    var W = this.W, H = this.H, col = this.col, s = R.s, g = R.geo, fc = R.fl.color;
    c.clearRect(0, 0, W, H);
    c.fillStyle = col.paper; c.fillRect(0, 0, W, H);
    c.strokeStyle = col.grid; c.lineWidth = 1;
    if (this.rejilla) for (var gx = 0; gx < W; gx += 24) { c.beginPath(); c.moveTo(gx + 0.5, 0); c.lineTo(gx + 0.5, H); c.stroke(); }
    if (this.rejilla) for (var gy = 0; gy < H; gy += 24) { c.beginPath(); c.moveTo(0, gy + 0.5); c.lineTo(W, gy + 0.5); c.stroke(); }
    c.font = F(11, 600);
    // suelo
    var yG = L.Y(L.ground);
    c.strokeStyle = col.ink; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, yG); c.lineTo(W, yG); c.stroke();
    c.strokeStyle = hexA('#888888', 0.5); c.lineWidth = 1;
    for (var hx = 0; hx < W; hx += 9) { c.beginPath(); c.moveTo(hx, yG); c.lineTo(hx - 6, yG + 6); c.stroke(); }
    // datum z = 0
    c.setLineDash([5, 5]); c.strokeStyle = col.muted; c.beginPath(); c.moveTo(0, L.Y0); c.lineTo(W, L.Y0); c.stroke(); c.setLineDash([]);
    if (L.pump) { c.fillStyle = col.muted; c.textAlign = 'left'; c.fillText('z = 0 · eje de la bomba', L.xp + L.rp + 34, L.Y0 + 14); }
    this.drawTank(1);
    if (L.jet) this.drawBasin(); else this.drawTank(2);
    if (this.lines) this.drawLines(true);
    this.drawPipe();
    this.drawParticles();
    this.drawFittings();
    if (L.pump) this.drawPump(); else { c.fillStyle = col.muted; c.textAlign = 'center'; c.fillText('punto bajo · z = 0 · sin bomba', L.xp, L.Y0 + L.thS / 2 + 16); }
    this.drawExit();
    if (this.lines) this.drawLines(false);
    this.drawDims();
    // burbujas
    c.strokeStyle = '#fff'; c.lineWidth = 1.2;
    this.bub.forEach(function (b) { if (b.r <= 0.2) return; c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 6.283); c.fill(); c.strokeStyle = hexA('#FF8A6B', 0.7); c.stroke(); });
  };
  Scene.prototype.drawTank = function (which) {
    var R = this.R, L = this.Lo, c = this.ctx, col = this.col, s = R.s, g = R.geo, fc = R.fl.color;
    var x0 = which === 1 ? L.xT1a : L.xT2a, x1 = which === 1 ? L.xT1b : L.xT2b;
    var zs = which === 1 ? s.z1 : s.z2, zn = which === 1 ? g.zn1 : g.zOut, Pg = which === 1 ? s.P1 : s.P2;
    var ySurf = L.Y(zs), yTop = Math.min(L.Y(zs + 0.9), ySurf - 16), yBot = Math.max(L.Y(zn - 0.7), L.Y(zn) + 14, ySurf + 26), closed = Math.abs(Pg) > 0.01;
    // el tramo alto pasa sobre el borde del tanque de llegada
    if (which === 2 && L.alto) yTop = Math.max(yTop, Math.min(L.Y(g.zA) + L.thD / 2 + 5, ySurf - 8));
    // líquido
    c.fillStyle = hexA(fc, 0.30); c.fillRect(x0, ySurf, x1 - x0, yBot - ySurf);
    c.strokeStyle = fc; c.lineWidth = 2; c.beginPath();
    for (var x = x0; x <= x1; x += 3) { var yy = ySurf + Math.sin(x * 0.12 + this.t * 2.2 + which) * 1.3; if (x === x0) c.moveTo(x, yy); else c.lineTo(x, yy); }
    c.stroke();
    // nivel ▽
    // con el tramo alto, los rótulos del tanque de llegada van a la derecha del tubo que baja
    var cx = which === 2 && L.alto ? (L.xo + L.thD / 2 + x1) / 2 + 2 : (x0 + x1) / 2;
    c.fillStyle = col.ink; c.beginPath(); var xm = which === 2 && L.alto ? x0 + (x1 - x0) * 0.86 : x0 + (x1 - x0) * 0.62; c.moveTo(xm - 5, ySurf - 9); c.lineTo(xm + 5, ySurf - 9); c.lineTo(xm, ySurf - 2); c.closePath(); c.fill();
    // paredes
    c.strokeStyle = col.ink; c.lineWidth = 2.5; c.beginPath();
    c.moveTo(x0, yTop); c.lineTo(x0, yBot); c.lineTo(x1, yBot); c.lineTo(x1, yTop);
    if (closed) { c.moveTo(x0, yTop); c.quadraticCurveTo((x0 + x1) / 2, yTop - 16, x1, yTop); }
    c.stroke();
    c.fillStyle = col.ink; c.textAlign = 'center'; c.font = F(11, 700);
    c.fillText(which === 1 ? 'Tanque 1' : 'Tanque 2', cx, which === 2 && L.alto ? yBot + 16 : (closed ? yTop - 20 : yTop - 6));
    c.font = F(10.5, 600); c.fillStyle = col.muted; c.fillText((which === 2 && L.alto && L.mob ? '' : (which === 1 ? 'z₁ = ' : 'z₂ = ')) + fmtN(zs, 1) + ' m', cx, ySurf + 14);
    c.font = F(11, 600);
    if (closed) { c.fillStyle = col.acc; c.fillText((Pg > 0 ? '+' : '') + fmtN(Pg, 0) + ' kPa man.', cx, yTop - 34); }
  };
  Scene.prototype.drawBasin = function () {
    var L = this.Lo, c = this.ctx, col = this.col, yG = L.Y(L.ground), x0 = L.xo + 8, x1 = this.W - 10, fc = this.R.fl.color;
    c.fillStyle = hexA(fc, 0.25); c.fillRect(x0, yG - 12, x1 - x0, 12);
    c.strokeStyle = col.ink; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, yG - 22); c.lineTo(x0, yG); c.lineTo(x1, yG); c.lineTo(x1, yG - 22); c.stroke();
    c.fillStyle = col.muted; c.textAlign = 'center'; c.fillText('Descarga libre a la atmósfera', (x0 + x1) / 2, yG - 28);
  };
  Scene.prototype.pipePath = function (from, to) {
    var L = this.Lo, c = this.ctx, v = L.v, R = this.R, fitS = R.C.fitS, fitD = R.C.fitD;
    c.beginPath(); var started = false;
    for (var i = 0; i < v.length; i++) {
      var p = v[i]; if (p.hide && i > 0 && v[i - 1].hide) { continue; }
      if (p.s < from - 1e-9 || p.s > to + 1e-9) continue;
      if (!started) { c.moveTo(p.x, p.y); started = true; continue; }
      if (p.corner && i < v.length - 1) {
        var o = (p.corner[0] === 's' ? fitS : fitD).filter(function (f) { return f.corner && Math.abs(f.s - p.s) < 1e-6; })[0];
        var rad = !o ? 0 : (o.ft.id === 'codoB' ? 2.2 : (o.ft.id === 'codoR' ? 0.9 : 0)) * (p.corner[0] === 's' ? L.thS : L.thD);
        // el radio no puede pasar de la mitad de los tramos vecinos: si no, el arco se sale del trazado
        var pv = v[i - 1], nx = v[i + 1], la = Math.hypot(p.x - pv.x, p.y - pv.y), lb = Math.hypot(nx.x - p.x, nx.y - p.y);
        rad = Math.min(rad, 0.5 * la, 0.5 * lb);
        if (rad > 0.5) c.arcTo(p.x, p.y, nx.x, nx.y, rad); else c.lineTo(p.x, p.y);
      } else c.lineTo(p.x, p.y);
    }
  };
  Scene.prototype.drawPipe = function () {
    var R = this.R, L = this.Lo, c = this.ctx, col = this.col, g = R.geo, fc = R.fl.color;
    c.lineJoin = 'miter'; c.lineCap = 'butt';
    [['s', 0, g.LsE, L.thS], ['d', g.LsE, g.Ltot, L.thD]].forEach(function (a) {
      this.pipePath(a[1], a[2]);
      c.strokeStyle = col.ink; c.lineWidth = a[3] + 4; c.stroke();
      this.pipePath(a[1], a[2]);
      c.strokeStyle = col.paper; c.lineWidth = a[3]; c.stroke();
      this.pipePath(a[1], a[2]);
      c.strokeStyle = hexA(fc, R.noFlow ? 0.12 : 0.28); c.lineWidth = a[3]; c.stroke();
    }, this);
  };
  Scene.prototype.drawParticles = function () {
    var R = this.R, L = this.Lo, c = this.ctx, g = R.geo, fc = R.fl.color, ts = R.sc.ts, td = R.sc.td, contr = { reentrante: 0.71, aguda: 0.79, ligera: 0.93, redonda: 1 }[R.C.ent.id] || 1;
    var dark = /^#?(0|1|2)/.test((this.col.paper || '#fff').replace('#', '')) && this.col.paper !== '#fff', pc = dark ? shade(fc, 1.6) : shade(fc, 0.55);
    c.lineCap = 'round'; c.strokeStyle = pc; c.lineWidth = 1.5;
    c.beginPath();
    for (var i = 0; i < this.parts.length; i++) {
      var p = this.parts[i], q = this.pointAt(p.s);
      if (q.seg.hide) continue;
      var t = p.s < g.LsE ? ts : td, rr = p.r;
      var px = p.s * q.k; if (p.s < g.LsE && px < 46 && q.seg === L.segs[0]) rr *= 1 - (1 - contr) * Math.sin(Math.PI * px / 46);
      var off = rr * (q.th / 2 - 1.6), x = q.x - q.uy * off, y = q.y + q.ux * off;
      var u = t.v * velProfile(t.reg, p.r, t.Re, t.reg !== 'laminar');
      var len = clamp(u * q.k * 0.05 * this.speed, 0.6, 11);
      if (R.noFlow) len = 0.6;
      c.moveTo(x, y); c.lineTo(x - q.ux * len, y - q.uy * len);
    }
    c.stroke();
    // salida
    var self = this;
    c.strokeStyle = pc; c.fillStyle = pc;
    this.ex.forEach(function (e) {
      if (e.jet) { var sp = Math.sqrt(e.vx * e.vx + e.vy * e.vy) || 1, l = clamp(sp * 0.03, 1, 9); c.globalAlpha = 0.9; c.beginPath(); c.moveTo(e.x, e.y); c.lineTo(e.x - e.vx / sp * l, e.y - e.vy / sp * l); c.stroke(); }
      else { c.globalAlpha = clamp(1 - e.age / (e.life || 1), 0, 1) * 0.85; c.beginPath(); c.arc(e.x, e.y, e.splash ? 1.2 : 1.5, 0, 6.283); c.fill(); }
    });
    c.globalAlpha = 1;
  };
  Scene.prototype.drawFittings = function () {
    var R = this.R, L = this.Lo, c = this.ctx, col = this.col, g = R.geo, self = this;
    var planCount = { s: 0, d: 0 }, planFirst = {};
    R.C.fitS.concat(R.C.fitD).forEach(function (o) {
      var p = self.pointAt(o.s), th = o.s < g.LsE ? L.thS : L.thD, k = o.ft.kind, gs = Math.max(8, th * 0.85) + 2;
      var w = o.s < g.LsE ? 's' : 'd';
      if (o.corner) {
        if (o.ft.id === 'codoM') { c.strokeStyle = col.ink; c.lineWidth = 1.2; c.beginPath(); c.moveTo(p.x - th, p.y - th); c.lineTo(p.x + th, p.y + th); c.stroke(); }
        return;
      }
      if (o.plan) { planCount[w]++; if (!planFirst[w]) planFirst[w] = p; c.fillStyle = col.ink; c.fillRect(p.x - 3.5, p.y - th / 2 - 9, 7, 7); return; }
      c.save(); c.translate(p.x, p.y);
      var ang = Math.atan2(p.uy, p.ux); c.rotate(ang);
      c.lineWidth = 1.8; c.strokeStyle = col.ink; c.fillStyle = col.paper;
      var bow = function () { c.beginPath(); c.moveTo(-gs, -gs * 0.75); c.lineTo(-gs, gs * 0.75); c.lineTo(0, 0); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(gs, -gs * 0.75); c.lineTo(gs, gs * 0.75); c.lineTo(0, 0); c.closePath(); c.fill(); c.stroke(); };
      var opn = o.op == null ? 100 : o.op;
      if (k === 'diaph') {
        // la de diafragma: el cuerpo con su vertedero y el bonete
        c.beginPath(); c.rect(-gs, -gs * 0.7, gs * 2, gs * 1.4); c.fill(); c.stroke();
        c.beginPath(); c.moveTo(-gs * 0.7, gs * 0.7); c.quadraticCurveTo(0, -gs * 0.2 + gs * 0.6 * (1 - opn / 100), gs * 0.7, gs * 0.7); c.stroke();
        c.beginPath(); c.rect(-gs * 0.55, -gs * 1.5, gs * 1.1, gs * 0.8); c.fill(); c.stroke();
        if (opn < 100) { c.fillStyle = col.acc; c.textAlign = 'center'; c.font = F(10, 700); c.save(); c.rotate(-ang); c.fillText(fmtN(opn, 0) + ' %', 0, gs + 14); c.restore(); }
      } else if (k === 'gate' || k === 'globe') {
        bow();
        if (k === 'globe') { c.beginPath(); c.arc(0, 0, gs * 0.42, 0, 6.283); c.fillStyle = col.ink; c.fill(); }
        var stem = gs * 0.9 + gs * 0.9 * opn / 100;
        c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -stem); c.stroke();
        c.beginPath(); c.ellipse(0, -stem, gs * 0.75, gs * 0.22, 0, 0, 6.283); c.stroke();
        if (opn < 100) { c.fillStyle = col.acc; c.textAlign = 'center'; c.font = F(10, 700); c.save(); c.rotate(-ang); c.fillText(fmtN(opn, 0) + ' %', 0, gs + 14); c.restore(); }
      } else if (k === 'ball') {
        bow(); c.beginPath(); c.arc(0, 0, gs * 0.42, 0, 6.283); c.fillStyle = col.ink; c.fill();
        var a2 = -(Math.PI / 2) * (1 - opn / 100);
        c.beginPath(); c.moveTo(0, -gs * 0.4); c.lineTo(Math.cos(a2) * gs * 1.6, -gs * 0.9 + Math.sin(a2) * gs * 1.6 * 0.6); c.lineWidth = 2.6; c.stroke();
      } else if (k === 'check' || k === 'foot') {
        bow();
        var fl = R.noFlow ? 0 : clamp(R.sc.td.v / 2, 0.15, 1);
        c.beginPath(); c.moveTo(0, -gs * 0.85); c.lineTo(Math.sin(fl * 1.1) * gs * 0.9, -gs * 0.85 + Math.cos(fl * 1.1) * gs * 1.4); c.strokeStyle = col.acc; c.lineWidth = 2.2; c.stroke();
        if (k === 'foot') { c.strokeStyle = col.ink; c.lineWidth = 1; c.strokeRect(-gs * 2.6, -gs * 0.8, gs * 1.3, gs * 1.6); for (var hh = -gs * 0.6; hh < gs * 0.8; hh += 3) { c.beginPath(); c.moveTo(-gs * 2.6, hh); c.lineTo(-gs * 1.3, hh); c.stroke(); } }
      } else if (k === 'tee' || k === 'teeB') {
        c.fillStyle = col.paper; c.fillRect(-th * 0.5, -th * 1.6, th, th * 1.6 - th / 2); c.strokeRect(-th * 0.5 - 2, -th * 1.6, th + 4, th * 1.6 - th / 2);
        c.beginPath(); c.moveTo(-th * 0.9, -th * 1.6); c.lineTo(th * 0.9, -th * 1.6); c.lineWidth = 2.6; c.stroke();
        if (k === 'teeB') { c.fillStyle = col.acc; c.beginPath(); c.moveTo(-3, -th * 0.9); c.lineTo(3, -th * 0.9); c.lineTo(0, -th * 1.35); c.closePath(); c.fill(); }
      } else if (k === 'e45') {
        c.beginPath(); c.moveTo(-gs, th * 0.7); c.lineTo(gs, -th * 0.7); c.lineWidth = 2; c.stroke();
      }
      c.restore();
    });
    ['s', 'd'].forEach(function (w) {
      if (!planCount[w]) return; var p = planFirst[w];
      c.fillStyle = col.muted; c.textAlign = 'left'; c.font = F(10, 600);
      c.fillText('▪ codo en planta ×' + planCount[w], p.x - 4, p.y - (w === 's' ? L.thS : L.thD) / 2 - 14);
    });
  };
  Scene.prototype.drawPump = function () {
    var R = this.R, L = this.Lo, c = this.ctx, x = L.xp, y = L.Y0, r = L.rp, arr = R.mode === 'operacion' ? (R.s.pArr || '1') : '1';
    // la segunda bomba del arreglo: en serie, en línea antes de la primera; en paralelo, detrás de ella
    if (arr === 'serie') this.pumpAt(x - r * 2.5, y, r * 0.86, 1);
    else if (arr === 'paralelo') this.pumpAt(x + r * 0.7, y - r * 0.75, r, 0.55);
    this.pumpAt(x, y, r, 1);
    c.fillStyle = this.col.ink; c.textAlign = 'center'; c.font = F(11, 700);
    c.fillText(arr === 'serie' ? 'Dos bombas en serie' : (arr === 'paralelo' ? 'Dos bombas en paralelo' : 'Bomba'), x - (arr === 'serie' ? r * 1.25 : 0), y + r + 22);
  };
  Scene.prototype.pumpAt = function (x, y, r, alpha) {
    var L = this.Lo, c = this.ctx, col = this.col;
    c.save(); c.globalAlpha = alpha;
    c.fillStyle = col.ink; c.fillRect(x - r * 1.1, y + r * 0.8, r * 2.2, 5);
    c.beginPath(); c.moveTo(x - r * 0.6, y + r * 0.8); c.lineTo(x - r * 0.4, y + r * 0.45); c.lineTo(x + r * 0.4, y + r * 0.45); c.lineTo(x + r * 0.6, y + r * 0.8); c.fill();
    // carcasa (voluta) con boquilla tangencial
    c.fillStyle = col.paper; c.strokeStyle = col.ink; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * 0.95, y - r); c.lineTo(x + r * 0.95, y - r + L.thD + 2); c.lineTo(x + r * 0.6, y - r + L.thD + 2); c.arc(x, y, r, -0.35, Math.PI * 1.5, false); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); c.stroke();
    // impulsor
    c.translate(x, y); c.rotate(this.theta);
    c.strokeStyle = col.acc; c.lineWidth = 2.2;
    for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.22, Math.sin(a) * r * 0.22); c.quadraticCurveTo(Math.cos(a + 0.5) * r * 0.55, Math.sin(a + 0.5) * r * 0.55, Math.cos(a + 0.95) * r * 0.78, Math.sin(a + 0.95) * r * 0.78); c.stroke(); }
    c.fillStyle = col.ink; c.beginPath(); c.arc(0, 0, r * 0.18, 0, 6.283); c.fill();
    c.restore();
  };
  Scene.prototype.drawExit = function () {
    var R = this.R, L = this.Lo, c = this.ctx, col = this.col, end = L.v[L.v.length - 1];
    if (L.jet) {
      c.fillStyle = col.ink; c.beginPath(); c.moveTo(end.x, end.y - L.thD / 2 - 2); c.lineTo(end.x + 5, end.y - L.thD / 2 + 1); c.lineTo(end.x + 5, end.y + L.thD / 2 - 1); c.lineTo(end.x, end.y + L.thD / 2 + 2); c.closePath(); c.fill();
      c.fillStyle = col.muted; c.textAlign = 'left'; c.fillText('p₂ = atmosférica', end.x + 8, end.y - L.thD / 2 - 8);
    }
  };
  Scene.prototype.drawLines = function (under) {
    var R = this.R, L = this.Lo, c = this.ctx, col = this.col, g = R.geo, pts = R.prof.pts, self = this, Y = L.Y;
    var X = function (sv) { var q = self.pointAt(Math.min(sv, g.Ltot)); return q.x; };
    var xy = pts.map(function (p, i) {
      var x = X(p.s);
      if (p.kind === 'start') x = L.xT1a + (L.xT1b - L.xT1a) * 0.5;
      if (p.kind === 'end') x = L.xT2a + (L.xT2b - L.xT2a) * 0.5;
      if (p.kind === 'pout' && L.pump) x = L.xp + L.rp + 6;
      if (p.kind === 'pin' && L.pump) x = L.xp - L.rp - 2;
      return { x: x, ye: Y(p.egl), yh: Y(p.hgl), p: p };
    });
    if (under) {
      c.fillStyle = hexA(col.hl.charAt(0) === '#' ? col.hl : '#90B9E1', 0.14);
      c.beginPath(); xy.forEach(function (q, i) { if (i) c.lineTo(q.x, q.ye); else c.moveTo(q.x, q.ye); });
      for (var i = xy.length - 1; i >= 0; i--) c.lineTo(xy[i].x, xy[i].yh); c.closePath(); c.fill();
      // límite de vaporización en la succión
      if (L.showVap) {
        c.strokeStyle = col.red; c.lineWidth = 1.4; c.setLineDash([2, 4]); c.beginPath();
        var first = true;
        for (var sv = 0; sv <= g.LsE; sv += Math.max(0.05, g.LsE / 80)) { var x = X(sv), y = Y(zAt(g, sv) + L.vapOff); if (first) { c.moveTo(x, y); first = false; } else c.lineTo(x, y); }
        c.stroke(); c.setLineDash([]);
        c.fillStyle = col.red; c.textAlign = 'right'; c.fillText('p = pᵥ', X(g.LsE) - 26, Y(L.vapOff) + 13);
      }
      return;
    }
    // piezómetros
    var st = [];
    var sA = g.cornersS.length ? g.hS1 * 0.5 : g.LsE * 0.3;
    st.push(sA);
    if (L.pump) { st.push(g.LsE - 1e-6); st.push(g.LsE + Math.min(0.6, g.hD1 * 0.6 || g.LdE * 0.02)); }
    if (g.cornersD.length) st.push(g.LsE + g.hD1 + g.vD + 0.1 * g.hD2);
    st.push(g.cornersD.length ? g.LsE + g.hD1 + g.vD + 0.8 * g.hD2 : g.Ltot - 0.2 * g.LdE);
    // en una figura angosta sale una lectura por tramo: las dos de la bomba, la llegada y el codo si le queda sitio
    if (L.mob && L.pump) { st = st.slice(1); }
    var fc = R.fl.color, letreros = [];
    st.forEach(function (sv, idx) {
      if (L.mob && L.pump) idx += 1;
      var prof = profAt(R, sv), yH = Y(prof.hgl), q, th;
      if (L.pump && idx === 1) { q = { x: L.xp - L.rp - 12, y: L.Y0 }; th = L.thS; }
      else { q = self.pointAt(sv); th = q.th; }
      var x = q.x, yTop = q.y - th / 2 - 2, pg = prof.pg;
      if (yH < yTop) {
        c.fillStyle = hexA(fc, 0.55); c.fillRect(x - 2, yH, 4, yTop - yH);
        c.strokeStyle = col.ink; c.lineWidth = 1; c.strokeRect(x - 3, yH - 8, 6, yTop - yH + 8);
      } else {
        c.strokeStyle = col.muted; c.setLineDash([2, 3]); c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, q.y); c.lineTo(x, yH); c.stroke(); c.setLineDash([]);
      }
      c.font = F(10, 700); c.textAlign = 'center';
      var ty = Math.min(yH, yTop) - 12, txt = fmtN(pg, Math.abs(pg) < 10 ? 1 : 0) + ' kPa';
      var tw = c.measureText(txt).width + 6;
      if (letreros.some(function (o) { return Math.abs(o.x - x) < (o.w + tw) / 2 && Math.abs(o.y - ty) < 14; })) return;
      letreros.push({ x: x, y: ty, w: tw }); c.fillStyle = col.paper; c.fillRect(x - tw / 2, ty - 9, tw, 12);
      c.fillStyle = col.ink; c.fillText(txt, x, ty);
    });
    // LE y LP
    c.lineJoin = 'round';
    c.strokeStyle = col.hl; c.lineWidth = 2.4; c.beginPath(); xy.forEach(function (q, i) { if (i) c.lineTo(q.x, q.ye); else c.moveTo(q.x, q.ye); }); c.stroke();
    c.strokeStyle = col.ink; c.lineWidth = 1.5; c.setLineDash([6, 4]); c.beginPath(); xy.forEach(function (q, i) { if (i) c.lineTo(q.x, q.yh); else c.moveTo(q.x, q.yh); }); c.stroke(); c.setLineDash([]);
    var lastQ = xy.filter(function (q) { return q.p.kind === 'out'; })[0] || xy[xy.length - 1];
    // con el tramo alto, los rótulos van al final del tramo alto, antes de que el tubo baje al tanque
    if (L.alto) { var sFin = g.LsE + g.hD1 + g.vD + g.hD2 * 0.97, pf = profAt(R, sFin); lastQ = { x: X(sFin), ye: Y(pf.egl), yh: Y(pf.hgl) }; }
    c.font = F(11, 800); c.textAlign = 'right';
    var lx = lastQ.x - 8, sep = Math.abs(lastQ.yh - lastQ.ye) < 13;
    c.fillStyle = col.hl; c.fillText('LE', lx, lastQ.ye - (sep ? 9 : 5));
    c.fillStyle = col.ink; c.fillText('LP', lx - (sep ? 20 : 0), lastQ.yh + (sep ? -9 : 13));
    // salto de la bomba
    if (L.pump && R.hA > 0) {
      var pin = R.pin, pout = R.pout, xa = L.xp + L.rp + 14, y1 = Y(pin.egl), y2 = Y(pout.egl);
      c.strokeStyle = col.hl; c.fillStyle = col.hl; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(xa, y1); c.lineTo(xa, y2 + 6); c.stroke();
      c.beginPath(); c.moveTo(xa - 4, y2 + 8); c.lineTo(xa + 4, y2 + 8); c.lineTo(xa, y2); c.closePath(); c.fill();
      c.font = F(12, 800); c.textAlign = 'left';
      var tt = 'H = ' + fmtN(R.hA, 1) + ' m';
      var tw2 = c.measureText(tt).width + 8, ty2 = (y1 + y2) / 2;
      c.fillStyle = col.paper; c.fillRect(xa + 5, ty2 - 10, tw2, 15); c.fillStyle = col.hl; c.fillText(tt, xa + 9, ty2 + 2);
    }
  };
  function profAt(R, sv) {
    var pts = R.prof.pts, i = -1, j = -1;
    for (var k = 0; k < pts.length; k++) { if (pts[k].kind === 'start' || pts[k].kind === 'end') continue; if (pts[k].s <= sv + 1e-9) i = k; }
    if (i < 0) i = 1;
    for (var m = i + 1; m < pts.length; m++) if (pts[m].s > sv + 1e-9) { j = m; break; }
    var a = pts[i], b = j > 0 ? pts[j] : a, t = b.s > a.s ? (sv - a.s) / (b.s - a.s) : 0;
    var egl = a.egl + (b.egl - a.egl) * t, hgl = a.hgl + (b.hgl - a.hgl) * t, z = zAt(R.geo, sv);
    return { egl: egl, hgl: hgl, z: z, pg: (hgl - z) * R.rg / 1000 };
  }
  Scene.prototype.drawDims = function () {
    var R = this.R, L = this.Lo, c = this.ctx, col = this.col, s = R.s, g = R.geo, Y = L.Y;
    c.strokeStyle = col.muted; c.fillStyle = col.ink; c.lineWidth = 1.2; c.font = F(11, 700);
    var dim = function (x, z0, z1, lab, left) {
      var y0 = Y(z0), y1 = Y(z1); if (Math.abs(y1 - y0) < 10) return;
      c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke();
      c.beginPath(); c.moveTo(x - 4, y1); c.lineTo(x + 4, y1); c.moveTo(x - 4, y0); c.lineTo(x + 4, y0); c.stroke();
      c.textAlign = left ? 'right' : 'left'; c.fillText(lab, x + (left ? -5 : 5), (y0 + y1) / 2 + 4);
    };
    dim(L.xT1a - 5, 0, s.z1, '', true);
    if (s.dest === 'chorro') dim(L.xo - 10, 0, g.zOut, 'z₂ = ' + fmtN(g.zOut, 1) + ' m', true); else dim(L.xT2a - 5, 0, s.z2, '', true);
    // rótulos de los tramos
    c.font = F(10.5, 600); c.fillStyle = col.muted; c.textAlign = 'center';
    var ts = R.sc.ts, td = R.sc.td;
    var qs = this.pointAt(0);
    if (!L.mob) { c.textAlign = 'left'; c.fillText('NPS ' + R.pS.nps + ' · ' + fmtN(ts.v, 2) + ' m/s', qs.x + 2, qs.y + L.thS / 2 + 15); c.textAlign = 'center'; }
    var qd = this.pointAt(g.LsE + g.hD1 + g.vD + g.hD2 * 0.5);
    if (!L.mob || !L.alto) c.fillText('NPS ' + R.pD.nps + ' · ' + fmtN(td.v, 2) + ' m/s · Re ' + fmtRe(td.Re), qd.x, qd.y + L.thD / 2 + 16);
  };

  function chips(r) {
    var ts = r.sc.ts, td = r.sc.td, m = modo(r), out = [];
    out.push('<em>' + (m === 'diseno' ? 'Bomba por calcular' : (m === 'operacion' ? M.modeName(r.s) : 'Sin bomba')) + ' · ' + (r.noFlow ? 'sin flujo' : Qu(r.Q)) + '</em>');
    out.push('<em>Succión ' + ts.reg + ' · Re ' + fRe(ts.Re) + '</em>');
    out.push('<em>Descarga ' + td.reg + ' · Re ' + fRe(td.Re) + '</em>');
    if (r.npsha != null && m !== 'gravedad') out.push('<em>NPSH<sub>a</sub> ' + un(r.npsha, 1, 'm') + '</em>');
    if (r.minP && !r.noFlow && r.minP.pabs < r.P.Pv) out.push('<em>el líquido hierve</em>');
    return out.join('<br>');
  }
  function figLinea(lineas, etiqueta) {
    return {
      etiqueta: etiqueta, tipo: 'canvas', proporcion: [16, 10], proporcionCel: [4, 5],
      pausa: true, velocidades: [0.25, 1, 4, 16], repetirTexto: 'Reiniciar el flujo',
      montar: function (cv, X) { this.sc = new Scene(X.ctx); this.sc.lines = lineas; this.sc.W = X.ancho; this.sc.H = X.alto; },
      redimensionar: function (w, h) { var sc = this.sc; if (!sc) return; sc.W = w; sc.H = h; if (sc.R) { sc.layout(); if (!sc.parts.length) sc.seed(); } },
      poner: function (r, modo, X) {
        FX = X; var sc = this.sc; sc.W = X.ancho; sc.H = X.alto; sc.rejilla = rejilla();
        sc.configure(r); X.limpiar(); sc.draw(); X.leyenda(chips(r));
      },
      cuadro: function (dt, r, X) {
        FX = X; var sc = this.sc; if (!sc || !sc.R) return;
        var v = X.velocidad() || 1; sc.speed = v;
        if (!X.reducido()) { sc.t += dt / v; sc.step(dt / v); }
        X.limpiar(); sc.draw();
      },
      repetir: function () { if (this.sc) this.sc.reset(); },
      desmontar: function () { this.sc = null; }
    };
  }
  var LINEA = { titulo: 'La línea en operación', ancha: true,
    alt: 'La línea en elevación: el tanque de succión, la bomba, la descarga y la llegada. Las partículas viajan a la velocidad real con el perfil laminar o turbulento; encima van la línea de energía y la piezométrica, con piezómetros que marcan la presión, y el chorro libre cae con su trayectoria. Si el líquido hierve en la succión, aparecen burbujas.',
    vistas: [figLinea(true, 'Con LE y LP'), figLinea(false, 'Solo el flujo')] };

  /* ================= Las líneas de energía y piezométrica ================= */
  function dibPerfil(r) {
    var g = r.geo, pts = r.prof.pts, rg = r.rg, vapOff = (r.P.Pv - r.Patm) * 1000 / rg;
    var X0 = 58, X1 = 384, Y0 = 46, Y1 = 300, zs = [], sv;
    pts.forEach(function (p) { zs.push(p.egl, p.hgl, p.z); });
    var vap = []; for (sv = 0; sv <= g.Ltot + 1e-9; sv += g.Ltot / 200) vap.push([sv, zAt(g, sv) + vapOff]);
    var vmin = Math.min.apply(null, vap.map(function (p) { return p[1]; })), hmin = Math.min.apply(null, zs);
    if (vmin > hmin - 8) zs.push(vmin);
    var lo = Math.min.apply(null, zs), hi = Math.max.apply(null, zs), pad = (hi - lo) * 0.06 + 0.5; lo -= pad; hi += pad;
    var a = ejes({ x0: X0, x1: X1, y0: Y0, y1: Y1, xmin: 0, xmax: g.Ltot, ymin: lo, ymax: hi, nx: 5, ny: 6, clip: 'cl-perf' }), X = a.X, Y = a.Y, h = '';
    h += E('rect', { x: X0, y: Y0, width: r1(X(g.LsE) - X0), height: Y1 - Y0, fill: C.zona, opacity: 0.8 }) + a.svg;
    var xs = X(g.LsE) - X0;
    h += xs > 70 ? TX(X(g.LsE / 2), Y0 + 16, 'succión', 'f-ts', 'middle') : E('text', { x: r1(X0 + xs / 2 + 5), y: Y0 + 8, class: 'f-ts', 'text-anchor': 'end', transform: 'rotate(-90 ' + r1(X0 + xs / 2 + 5) + ' ' + (Y0 + 8) + ')' }, 'succión');
    h += TX((X(g.LsE) + X1) / 2, Y0 + 16, 'descarga', 'f-ts', 'middle');
    var malos = []; pts.forEach(function (p) { if (p.kind !== 'start' && p.kind !== 'end' && p.pabs < r.P.Pv) malos.push(p.s); });
    if (malos.length) h += E('rect', { x: r1(X(Math.min.apply(null, malos)) - 4), y: Y0, width: r1(Math.max(8, X(Math.max.apply(null, malos)) - X(Math.min.apply(null, malos)) + 8)), height: Y1 - Y0, fill: C.fuera, opacity: 0.7 });
    h += PA(poly(vap.map(function (p) { return [X(p[0]), Y(p[1])]; })), { stroke: C.alerta, 'stroke-width': 1.4, 'stroke-dasharray': '2 4' }, 'cl-perf');
    var zp = []; for (sv = 0; sv <= g.Ltot + 1e-9; sv += g.Ltot / 300) zp.push([X(sv), Y(zAt(g, sv))]);
    h += PA(poly(zp), { stroke: C.metalM, 'stroke-width': 5, 'stroke-linejoin': 'round' }, 'cl-perf');
    var le = pts.map(function (p) { return [X(p.s), Y(p.egl)]; }), lp = pts.map(function (p) { return [X(p.s), Y(p.hgl)]; });
    h += E('path', { d: poly(le) + ' ' + poly(lp.slice().reverse()).replace(/^M/, 'L') + 'Z', fill: S1, opacity: 0.12, 'clip-path': 'url(#cl-perf)' });
    h += PA(poly(le), { stroke: S1, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }, 'cl-perf');
    h += PA(poly(lp), { stroke: S4, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }, 'cl-perf');
    var hL = r.sc.hL || 1;
    r.prof.evs.forEach(function (e) { if (e.dh / hL > 0.04 || e.kind === 'excess') h += LN(X(e.s), Y1, X(e.s), Y1 - 7, { stroke: S4, 'stroke-width': 1.2 }); });
    if (r.hA > 0 && r.pin) h += TX(X(g.LsE) + 7, (Y(r.pin.egl) + Y(r.pout.egl)) / 2, 'H = ' + hm(r.hA), 'f-v f-halo', null, { style: 'fill:' + S1 });
    h += TX(X0 - 4, 28, 'cabeza, m de líquido', 'f-t');
    h += TX(X1, Y1 + 38, 'longitud desarrollada, m', 'f-t', 'end');
    h += leyenda(X0 - 4, 362, [[S1, 2.6, null, 'LE'], [S4, 1.6, '6 4', 'LP'], [C.metalM, 5, null, 'tubo'], [C.alerta, 1.4, '2 4', 'p = pᵥ']], 82);
    this.pf = { X0: X0, X1: X1, Y0: Y0, Y1: Y1, L: g.Ltot, X: X, Y: Y, r: r };
    return h;
  }
  function lecturaPerfil(r, sv, c) {
    var p = profAt(r, sv), cur = '';
    if (c) cur = LN(c.X(sv), c.Y0, c.X(sv), c.Y1, { stroke: S4, 'stroke-width': 0.9, opacity: 0.5 }) + E('circle', { cx: r1(c.X(sv)), cy: r1(c.Y(p.egl)), r: 4.5, fill: S1 }) +
      E('circle', { cx: r1(c.X(sv)), cy: r1(c.Y(p.hgl)), r: 4, fill: C.blanco, stroke: S4, 'stroke-width': 1.5 });
    return cur + TX(54, 388, 's = ' + un(sv, 1, 'm') + ' · LE ' + un(p.egl, 2, 'm') + ' · LP ' + un(p.hgl, 2, 'm') + ' · ' + un(p.pg + r.Patm, 1, 'kPa') + ' abs.', 'f-ts');
  }
  function pistaPerfil(r) {
    var m = r.minP; if (!m || r.noFlow) return TX(54, 388, 'Pase el cursor para leer cada punto.', 'f-ts');
    return TX(54, 388, 'Presión mínima: ' + un(m.pabs, 1, 'kPa') + ' abs. en ' + (m.lab ? m.lab.toLowerCase() : 's = ' + un(m.s, 1, 'm')), 'f-ts' + (m.pabs < r.P.Pv ? ' f-alerta' : ''));
  }
  function htmlPuntos(r) {
    var g = r.geo, pts = r.prof.pts.filter(function (p) { return p.lab; }), e0 = r.prof.pts[0].egl;
    var h = '<table class="br-tabla"><thead><tr><th>Punto</th><th>LE<small>m</small></th><th>LP<small>m</small></th><th>p man.<small>kPa</small></th><th>p abs.<small>kPa</small></th><th>Perdido<small>m</small></th></tr></thead><tbody>';
    pts.forEach(function (p) {
      var acc = e0 - p.egl + (p.s >= g.LsE && p.kind !== 'pin' && r.hA > 0 ? r.hA : 0), mal = p.pabs < r.P.Pv && p.kind !== 'start' && p.kind !== 'end';
      h += '<tr' + (mal ? ' class="mal"' : '') + '><th>' + esc(p.lab) + '<small>s = ' + un(p.s, 1, 'm') + ' · z = ' + un(p.z, 2, 'm') + '</small></th><td>' + num(p.egl, 2) + '</td><td>' + num(p.hgl, 2) + '</td><td>' + num(p.pg, 1) + '</td><td>' + num(p.pabs, 1) + '</td><td>' + num(acc, 2) + '</td></tr>';
    });
    return h + '</tbody></table><p class="br-nota">Presiones manométricas y absolutas con ' + un(r.Patm, 1, 'kPa') + ' de presión atmosférica. «Perdido» es la energía que la línea gastó desde la superficie del tanque de succión.</p>';
  }
  function figPerfil(titulo, alt) {
    return { titulo: titulo, ancha: true, alt: alt, vistas: [
      figSvg({ etiqueta: 'Gráfica' }, function (r) { return dibPerfil.call(this, r); },
        function (x) { var c = this.pf; if (!c || x < c.X0 || x > c.X1) return ''; return lecturaPerfil(c.r, (x - c.X0) / (c.X1 - c.X0) * c.L, c); },
        function (r) { return pistaPerfil(r); }),
      figHtml({ etiqueta: 'Puntos', vista: [400, 400] }, function (r) { return '<div class="br-html">' + htmlPuntos(r) + '</div>'; })
    ] };
  }

  /* ================= ¿En qué se usa la cabeza? ================= */
  function partesCabeza(r) {
    var sc = r.sc, ts = sc.ts, td = sc.td;
    var p = [
      { l: 'subir el líquido', v: sc.dz, c: C.aguaO }, { l: 'vencer la presión', v: sc.dp, c: C.aguaM }, { l: 'el chorro que sale', v: sc.hkin, c: C.agua },
      { l: 'el tubo de la succión', v: ts.hf, c: '#794D21' }, { l: 'el tubo de la descarga', v: td.hf, c: '#E8A27A' },
      { l: 'los accesorios', v: sc.hmS + sc.hmD, c: C.aceiteM }, { l: 'la entrada y la salida', v: sc.hent + sc.hexit, c: C.aceite }
    ];
    if (modo(r) === 'diseno' && r.excess > 0) p.push({ l: 'lo que sobra', v: r.excess, c: C.borde });
    return p;
  }
  function dibCabeza(r) {
    var p = partesCabeza(r), pos = p.filter(function (q) { return q.v > 1e-6; }), neg = p.filter(function (q) { return q.v < -1e-6; });
    var tot = pos.reduce(function (a, q) { return a + q.v; }, 0) || 1, Y0 = 56, Y1 = 344, x0 = 18, x1 = 66, h = '', acc = 0, et = [];
    if (modo(r) === 'gravedad') h += TX(8, 26, 'en qué se gasta el desnivel', 'f-t');
    pos.forEach(function (q) {
      var ya = Y1 - acc / tot * (Y1 - Y0), yb = Y1 - (acc + q.v) / tot * (Y1 - Y0); acc += q.v;
      h += E('rect', { x: x0, y: r1(yb), width: x1 - x0, height: r1(Math.max(1, ya - yb)), fill: q.c, stroke: C.tinta, 'stroke-width': 0.8 });
      et.push({ y: (ya + yb) / 2, y0: ya, y1: yb, q: q });
    });
    // las etiquetas a la derecha de la barra, sin encimarse
    for (var i = 0; i < et.length; i++) if (i && et[i].y > et[i - 1].y - 34) et[i].y = et[i - 1].y - 34;
    var baja = Y0 + 12 - Math.min(Y0 + 12, et.length ? et[et.length - 1].y : Y0 + 12);
    et.forEach(function (o, i) { var y = o.y + baja, y0 = (o.y0 + o.y1) / 2; h += PA('M' + x1 + ' ' + r1(y0) + 'L' + (x1 + 8) + ' ' + r1(y0) + 'L' + (x1 + 8) + ' ' + r1(y + 3) + 'L' + (x1 + 12) + ' ' + r1(y + 3), { stroke: C.guia, 'stroke-width': 1 }) + TX(x1 + 16, y - 2, o.q.l, 'f-ts') + TX(x1 + 16, y + 15, hm(o.q.v) + ' · ' + pct(o.q.v / tot), 'f-v'); });
    if (neg.length) h += TX(8, Y1 + 30, 'a favor: ' + neg.map(function (q) { return q.l + ' ' + hm(q.v); }).join(', '), 'f-ts');
    h += TX(8, Y1 + (neg.length ? 50 : 30), (modo(r) === 'gravedad' ? 'desnivel ' : 'total ') + hm(tot), 'f-v');
    return h;
  }
  var CABEZA = figSvg({ titulo: 'La cabeza, por partes', vista: [260, 400], peso: 0.7, altoCel: 420,
    alt: 'Una barra con la cabeza que da la bomba repartida en lo que la gasta: subir el líquido, vencer la presión del destino, la energía del chorro, la fricción de cada tubo, los accesorios y la entrada y la salida.' }, dibCabeza);

  /* ================= Los perfiles de velocidad ================= */
  function dibPerfiles(r) {
    var h = '', tr = [[r.sc.ts, r.pS, 'succión', 6], [r.sc.td, r.pD, 'descarga', 200]];
    tr.forEach(function (q) {
      var t = q[0], p = q[1], y0 = q[3], R0 = 46, yc = y0 + 34 + R0, x0 = 60, umax = 2.15, w = 250;
      h += TX(14, y0 + 16, 'la ' + q[2] + ': NPS ' + p.nps + ', ' + un(t.v, 2, 'm/s'), 'f-v');
      h += E('rect', { x: x0 - 8, y: yc - R0 - 6, width: w + 60, height: 6, fill: C.metalM }) + E('rect', { x: x0 - 8, y: yc + R0, width: w + 60, height: 6, fill: C.metalM });
      h += LN(x0, yc - R0, x0, yc + R0, { stroke: C.eje, 'stroke-width': 1, 'stroke-dasharray': '3 3' });
      var turb = t.reg !== 'laminar', pts = [];
      for (var i = -20; i <= 20; i++) { var rr = i / 20, u = t.v > 0 ? velProfile(t.reg, rr, t.Re, turb) : 0; pts.push([x0 + u / umax * w, yc + rr * R0]); }
      h += E('path', { d: 'M' + x0 + ' ' + r1(yc - R0) + ' ' + poly(pts).replace(/^M/, 'L') + ' L' + x0 + ' ' + r1(yc + R0) + 'Z', fill: S1, opacity: 0.14 });
      h += PA(poly(pts), { stroke: S1, 'stroke-width': 2.4 });
      for (var j = -16; j <= 16; j += 4) { var r0 = j / 20, uu = t.v > 0 ? velProfile(t.reg, r0, t.Re, turb) : 0, xx = x0 + uu / umax * w; h += LN(x0, yc + r0 * R0, xx - 4, yc + r0 * R0, { stroke: S1, 'stroke-width': 1 }) + E('path', { d: 'M' + r1(xx) + ' ' + r1(yc + r0 * R0) + 'l-7 -3.5v7z', fill: S1 }); }
      var xm = x0 + 1 / umax * w;
      h += LN(xm, yc - R0, xm, yc + R0, { stroke: S4, 'stroke-width': 1.2, 'stroke-dasharray': '5 4' }) + TX(xm + 4, yc + R0 + 22, 'la media', 'f-ts');
      h += TX(14, yc + R0 + 44, t.reg === 'reposo' ? 'sin flujo' : (t.reg + ' · Re ' + fRe(t.Re) + (t.reg === 'laminar' ? ' · el centro va al doble de la media' : ' · casi plano')), 'f-ts');
    });
    return h;
  }
  var PERFILES = figSvg({ titulo: 'Los perfiles de velocidad', ancha: true,
    alt: 'El perfil de velocidad en la succión y en la descarga: una parábola en laminar, con el centro al doble de la velocidad media, o un perfil casi plano en turbulento.' }, dibPerfiles);

  /* ================= El líquido ================= */
  function htmlLiquido(r) {
    var fl = r.fl, P = r.P;
    return '<div class="br-html"><p class="br-t">' + esc(fl.name) + (fl.T || fl.custom === 'mu' ? ' a ' + un(r.T, 0, '°C') : '') + '</p><dl class="br-spec">' +
      '<dt>Densidad, ρ</dt><dd>' + un(P.rho, 1, 'kg/m³') + '</dd><dt>Viscosidad, μ</dt><dd>' + fMu(P.mu) + '</dd>' +
      '<dt>Viscosidad cinemática, ν</dt><dd>' + hc(P.nu, 2) + NB + 'm²/s</dd><dt>Presión de vapor, p<sub>v</sub></dt><dd>' + un(P.Pv, P.Pv < 1 ? 3 : 1, 'kPa') + '</dd>' +
      (fl.T ? '<dt>Datos válidos</dt><dd>entre ' + num(fl.T[0], 0) + ' y ' + un(fl.T[1], 0, '°C') + '</dd>' : '') + '<dt>Fuente</dt><dd class="txt">' + esc(fl.src) + '</dd></dl>' +
      '<p class="br-nota">' + esc(fl.note) + '</p></div>';
  }
  var LIQUIDO = figHtml({ titulo: 'El líquido', vista: [400, 400], alt: 'Las propiedades del líquido a la temperatura de proceso: densidad, viscosidad, viscosidad cinemática y presión de vapor, con su fuente.' }, htmlLiquido);

  /* ================= El diagrama de Moody ================= */
  function dibMoody(r) {
    var ts = r.sc.ts, td = r.sc.td, rr = r.pD.rr, corr = r.s.corr, X0 = 60, X1 = 336, Y0 = 34, Y1 = 300, h = '';
    var reMin = Math.min(600, ts.Re > 0 ? ts.Re / 2 : 600, td.Re > 0 ? td.Re / 2 : 600), fmax = Math.max(0.1, ts.f * 1.4, td.f * 1.4);
    var lx0 = Math.floor(Math.log10(Math.max(reMin, 1))), lx1 = 8, ly0 = Math.log10(0.008), ly1 = Math.log10(Math.min(fmax, 100));
    var X = function (re) { return X0 + (Math.log10(re) - lx0) / (lx1 - lx0) * (X1 - X0); }, Y = function (f) { return Y0 + (ly1 - Math.log10(f)) / (ly1 - ly0) * (Y1 - Y0); };
    h += E('clipPath', { id: 'cl-moo' }, E('rect', { x: X0, y: Y0, width: X1 - X0, height: Y1 - Y0 }));
    h += E('rect', { x: r1(X(RE_LAM)), y: Y0, width: r1(X(RE_TURB) - X(RE_LAM)), height: Y1 - Y0, fill: C.zona });
    for (var d = lx0; d <= lx1; d++) {
      if (rejilla()) { h += LN(X(Math.pow(10, d)), Y0, X(Math.pow(10, d)), Y1, { class: 'f-rej' }); for (var m2 = 2; m2 < 10 && d < lx1; m2++) h += LN(X(m2 * Math.pow(10, d)), Y0, X(m2 * Math.pow(10, d)), Y1, { stroke: C.zona, 'stroke-width': 0.6 }); }
      h += TX(X(Math.pow(10, d)), Y1 + 18, '10' + String(d).split('').map(function (c) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]; }).join(''), 'f-ts', 'middle');
    }
    var fticks = [0.01, 0.015, 0.02, 0.03, 0.04, 0.05, 0.07, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50].filter(function (f) { return f <= Math.pow(10, ly1) * 1.001; });
    fticks.forEach(function (f) { if (rejilla()) h += LN(X0, Y(f), X1, Y(f), { class: 'f-rej' }); h += TX(X0 - 7, Y(f) + 5, num(f, f === 0.015 ? 3 : (f < 0.1 ? 2 : (f < 1 ? 1 : 0))), 'f-ts', 'end'); });
    h += PA('M' + X0 + ' ' + Y0 + 'V' + Y1 + 'H' + X1, { class: 'f-eje' });
    var lam = []; for (var re = Math.pow(10, lx0); re <= RE_TURB; re *= 1.08) lam.push([X(re), Y(64 / re), re]);
    h += PA(poly(lam.filter(function (p) { return p[2] <= RE_LAM; })), { stroke: S4, 'stroke-width': 2 }, 'cl-moo');
    h += PA(poly(lam.filter(function (p) { return p[2] >= RE_LAM; })), { stroke: S4, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }, 'cl-moo');
    var RR = [0, 1e-5, 5e-5, 1e-4, 2e-4, 5e-4, 1e-3, 2e-3, 5e-3, 0.01, 0.02, 0.05], ult = -99;
    RR.slice().reverse().forEach(function (q) {
      var a = []; for (var l = Math.log10(RE_TURB); l <= 8.0001; l += 0.05) { var rv = Math.pow(10, l); a.push([X(rv), Y(M.fColebrook(rv, q).f)]); }
      h += PA(poly(a), { stroke: C.eje, 'stroke-width': 1 }, 'cl-moo');
      var yl = Y(M.fColebrook(1e8, q).f) + 5;
      if (yl - ult >= 17 && yl < Y1 - 4) { h += TX(X1 + 5, yl, q === 0 ? 'liso' : (q < 1e-3 ? hc(q, 0).replace('1' + NB + '×' + NB, '') : num(q, q < 0.01 ? 3 : 2)), 'f-ts'); ult = yl; }
    });
    h += TX(X1 + 5, Y0 - 12, 'ε/D', 'f-ts');
    var mine = []; for (var l2 = Math.log10(RE_TURB); l2 <= 8.0001; l2 += 0.03) { var rv2 = Math.pow(10, l2); mine.push([X(rv2), Y(M.fTurb(rv2, rr, corr))]); }
    h += PA(poly(mine), { stroke: S1, 'stroke-width': 2.6 }, 'cl-moo');
    var pt = function (t, lab, lleno, dy) {
      if (!(t.Re > 0)) return '';
      var x = X(t.Re), y = Y(t.f);
      return LN(x, y, x, Y1, { stroke: S1, 'stroke-width': 1, 'stroke-dasharray': '3 3' }) + LN(X0, y, x, y, { stroke: S1, 'stroke-width': 1, 'stroke-dasharray': '3 3' }) +
        (lleno ? punto(x, y, 6.5) : E('circle', { cx: r1(x), cy: r1(y), r: 6, fill: C.blanco, stroke: S1, 'stroke-width': 2.4 })) +
        TX(x > (X0 + X1) / 2 ? x - 10 : x + 10, y - 12 + (dy || 0), lab + ' · f = ' + fF(t.f), 'f-v f-halo', x > (X0 + X1) / 2 ? 'end' : 'start');
    };
    var igual = ts.Re > 0 && Math.abs(Math.log10(ts.Re / td.Re)) < 0.06 && Math.abs(ts.f - td.f) / td.f < 0.04;
    h += igual ? pt(td, 'los dos tramos', true) : pt(ts, 'succión', false, 26) + pt(td, 'descarga', true);
    h += TX(X0 - 4, 22, 'f de Darcy', 'f-t');
    h += TX(X1, Y1 + 38, 'Re = ρvD/μ', 'f-t', 'end');
    h += leyenda(X0 - 4, 362, [[S1, 2.6, null, 'su tubo, ε/D = ' + hc(rr, 2)], [S4, 2, null, '64/Re']], 230);
    this.mo = { X0: X0, X1: X1, Y0: Y0, Y1: Y1, lx0: lx0, lx1: lx1, Y: Y, X: X, rr: rr, corr: corr };
    return h;
  }
  function lecturaMoody(x) {
    var c = this.mo; if (!c || x < c.X0 || x > c.X1) return '';
    var Re = Math.pow(10, c.lx0 + (x - c.X0) / (c.X1 - c.X0) * (c.lx1 - c.lx0)), fr = M.friction(Re, c.rr, c.corr);
    return LN(x, c.Y0, x, c.Y1, { stroke: S4, 'stroke-width': 0.9, opacity: 0.5 }) + E('circle', { cx: r1(x), cy: r1(c.Y(fr.f)), r: 4.5, fill: S1 }) +
      TX(56, 388, 'Re = ' + fRe(Re) + ' · ' + fr.reg + ' · f = ' + fF(fr.f), 'f-ts');
  }
  var MOODY = figSvg({ titulo: 'El diagrama de Moody', ancha: true,
    alt: 'El diagrama de Moody: f de Darcy contra el número de Reynolds para varias rugosidades relativas, la recta laminar 64/Re, la curva de su tubo y los dos tramos de la línea como puntos. Pase el cursor para leer f.' },
    dibMoody, lecturaMoody, function (r) { return TX(56, 388, 'Descarga: Re ' + fRe(r.sc.td.Re) + ' · f ' + fF(r.sc.td.f), 'f-ts'); });

  function htmlCorr(r) {
    var td = r.sc.td, c = r.corrs, corr = r.s.corr;
    if (!c) return '<div class="br-html"><p class="br-t">La descarga va en laminar</p><p>Con Re = ' + fRe(td.Re) + ', f = 64/Re = ' + fF(64 / td.Re) + ' es exacta y no depende de la rugosidad.' + (corr === 'churchill' ? ' Churchill, que vale en los tres regímenes, da ' + fF(td.f) + '.' : '') + '</p></div>';
    var fila = function (nm, f, nota, id) {
      var dif = 100 * (f - c.col) / c.col;
      return '<tr' + (corr === id ? ' class="sel"' : '') + '><th>' + nm + (corr === id ? '<small>la escogida</small>' : '') + '</th><td>' + num(f, 5) + '</td><td>' + (id === 'colebrook' ? 'referencia' : (dif >= 0 ? '+' : '') + num(dif, 2) + NB + '%') + '</td></tr><tr class="nota"><td colspan="3">' + nota + '</td></tr>';
    };
    return '<div class="br-html"><p class="br-t">La descarga</p><p>Re = ' + fRe(c.Re) + ', ε/D = ' + hc(c.rr, 2) + '</p><table class="br-tabla"><thead><tr><th>Correlación</th><th>' + nt('f') + '</th><th>Diferencia</th></tr></thead><tbody>' +
      fila('Colebrook', c.col, 'Implícita; convergió en ' + c.it + ' sustituciones desde f = 0,02.', 'colebrook') +
      fila('Haaland', c.ha, 'Explícita; se aparta de Colebrook menos de 2 %.', 'haaland') +
      fila('Churchill', c.ch, 'Explícita; vale en laminar, en la transición y en turbulento.', 'churchill') +
      fila('Swamee y Jain', c.sj, 'Explícita; vale con 10⁴ < Re < 10⁸ y 10⁻⁶ < ε/D < 10⁻². Es del simulador: el libro no la trae.', 'swamee') +
      (c.bl ? fila('Blasius', c.bl, 'Solo tubo liso y Re < 10⁵: no tiene rugosidad.', 'blasius') : '') + '</tbody></table>' +
      '<p class="br-nota">' + (td.reg === 'transición' ? 'Re cae en la transición: Colebrook, Haaland y Swamee y Jain dan el valor turbulento, que es el del lado seguro; Churchill lo interpola.' : 'La pérdida del tubo es proporcional a f, así que se aparta lo mismo que f.') + '</p></div>';
  }
  var CORRS = figHtml({ titulo: 'Las correlaciones', vista: [400, 400], alt: 'El factor de fricción de la descarga con Colebrook, Haaland, Churchill, Swamee y Jain y Blasius, y cuánto se aparta cada una de Colebrook.' }, htmlCorr);

  /* ================= Accesorios: el desglose y el aporte de cada uno ================= */
  function filasPerdidas(r) {
    var sc = r.sc, ts = sc.ts, td = sc.td, rows = [];
    var add = function (nm, tr, n, K, hK, LeD, hLe, id) { rows.push({ nm: nm, tr: tr, n: n, K: K, hK: hK, LeD: LeD, hLe: hLe, id: id }); };
    add('Tubo recto, ' + un(r.geo.LsE, 1, 'm'), 'succión', null, 'fL/D = ' + num(ts.f * r.geo.LsE / ts.D, 1), ts.hf, null, ts.hf);
    add('Entrada, ' + r.C.ent.name.toLowerCase(), 'succión', 1, num(r.C.Kent, 2), sc.hent, null, sc.hent, 'entrada');
    var grupo = function (list, t, nm) {
      var gm = {}, orden = [];
      list.forEach(function (o) { var k = o.ft.id + '|' + o.K; if (!gm[k]) { gm[k] = { o: o, n: 0 }; orden.push(k); } gm[k].n++; });
      orden.forEach(function (k) { var q = gm[k], o = q.o, kk = M.Kde(o, t), op = o.op != null && o.op < 100 ? ' al ' + num(o.op, 0) + NB + '%' : ''; add(o.ft.name + op, nm, q.n, nK(kk), q.n * kk * t.vh, num(o.LeD, 0), q.n * t.f * o.LeD * t.vh, o.ft.id); });
    };
    // la brida: Borda sobre la velocidad de la brida (ampliación) o la contracción sobre la del tubo (sección 10.4)
    var brida = function (b, h, tr) { if (!(h > 0)) return; add((b.tipo === 'ampliación' ? 'Ampliación' : 'Reducción') + ' de la brida', tr, 1, nK(b.K), h, null, h, 'brida'); };
    grupo(r.C.fitS, ts, 'succión');
    brida(sc.br.s, sc.hbS, 'succión');
    add('Tubo recto, ' + un(r.geo.LdE, 1, 'm'), 'descarga', null, 'fL/D = ' + num(td.f * r.geo.LdE / td.D, 1), td.hf, null, td.hf);
    brida(sc.br.d, sc.hbD, 'descarga');
    grupo(r.C.fitD, td, 'descarga');
    if (r.s.dest !== 'chorro') add('Salida sumergida, K = α', 'descarga', 1, num(td.alpha, 0), sc.hexit, null, sc.hexit, 'salida');
    return rows;
  }
  function htmlPerdidas(r) {
    var rows = filasPerdidas(r), useLe = r.s.minor === 'Le';
    var tK = rows.reduce(function (a, q) { return a + q.hK; }, 0), tL = rows.reduce(function (a, q) { return a + q.hLe; }, 0), tot = useLe ? tL : tK;
    var h = '<div class="br-html"><table class="br-tabla"><thead><tr><th>Elemento</th><th>' + nt('n') + '</th><th>K</th><th' + (useLe ? '' : ' class="usa"') + '>Con K</th><th' + (useLe ? ' class="usa"' : '') + '>Con ' + nt('L<sub>e</sub>') + '</th><th>%</th></tr></thead><tbody>';
    rows.forEach(function (q) {
      var tubo = /^fL/.test(q.K);
      h += '<tr><th>' + esc(q.nm) + '<small>' + q.tr + (q.LeD ? ' · Lₑ/D = ' + q.LeD : '') + (tubo ? ' · ' + q.K : '') + '</small></th><td>' + (q.n == null ? '' : q.n) + '</td><td>' + (tubo ? '' : q.K) + '</td><td' + (useLe ? '' : ' class="usa"') + '>' + num(q.hK, 3) + '</td><td' + (useLe ? ' class="usa"' : '') + '>' + num(q.hLe, 3) + '</td><td>' + num(100 * (useLe ? q.hLe : q.hK) / (tot || 1), 1) + '</td></tr>';
    });
    h += '<tr class="tot"><th>Total, h<sub>f</sub></th><td></td><td></td><td>' + num(tK, 2) + '</td><td>' + num(tL, 2) + '</td><td>100</td></tr></tbody></table>';
    var nS = r.geo.cornersS.length, nD = r.geo.cornersD.length;
    var lam = r.sc.ts.reg === 'laminar' || r.sc.td.reg === 'laminar';
    return h + '<p class="br-nota">Pérdidas en metros de líquido. K de la tabla 10.2 del libro y, a medio abrir, de la tabla 13.3' + (lam ? '; en laminar, los K que da el libro a Re = 1000' : '') + '. La brida, con Borda sobre su propia velocidad (ecuación 10.12). Del simulador: el codo a inglete, la bola a medio abrir, la válvula de pie, la globo con K = 6/x² y las L<sub>e</sub>/D, de Crane TP‑410. El dibujo usa ' + nS + ' codos de la succión y ' + nD + ' de la descarga para los cambios de dirección; los demás van en planta.</p></div>';
  }
  var DESGLOSE = figHtml({ titulo: 'El desglose', vista: [400, 400], alt: 'Cada elemento de la línea con su número, su K, su pérdida con K y con longitud equivalente y su parte de las pérdidas.' }, htmlPerdidas);
  function dibAporte(r) {
    var useLe = r.s.minor === 'Le';
    var it = filasPerdidas(r).map(function (q) { return { l: q.nm.replace(/, .*$/, '') + (q.n > 1 ? ' ×' + q.n : ''), tr: q.tr, v: useLe ? q.hLe : q.hK }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 9);
    var X0 = 184, X1 = 340, Y0 = 50, rowH = Math.min(36, 290 / Math.max(it.length, 1)), vmax = Math.max.apply(null, it.map(function (i) { return i.v; })) || 1, h = '';
    h += TX(8, 26, 'pérdida de cada elemento, m', 'f-t');
    it.forEach(function (q, i) {
      var y = Y0 + i * rowH, w = q.v / vmax * (X1 - X0), l = q.l.length > 22 ? q.l.slice(0, 21) + '…' : q.l;
      h += TX(X0 - 8, y + rowH / 2 - 2, l, 'f-ts', 'end') + TX(X0 - 8, y + rowH / 2 + 13, q.tr, 'f-ts', 'end', { style: 'fill:' + C.guia });
      h += E('rect', { x: X0, y: r1(y + rowH * 0.18), width: r1(Math.max(1, w)), height: r1(rowH * 0.64), fill: q.tr === 'succión' ? C.aguaM : S1 });
      h += TX(X0 + w + 6, y + rowH / 2 + 5, num(q.v, 2), 'f-v');
    });
    h += leyenda(X0 - 176, 384, [[C.aguaM, 0, 'banda', 'succión'], [S1, 0, 'banda', 'descarga']], 120);
    return h;
  }
  var APORTE = figSvg({ titulo: 'El aporte de cada elemento', ancha: true,
    alt: 'Barras con la pérdida de los nueve elementos que más pierden, de mayor a menor, en la succión y en la descarga.' }, dibAporte);

  /* ================= El diámetro de la descarga ================= */
  function dibBarrido(r) {
    var sw = r.sweep, nD = r.s.nD, g = vRango(r), X0 = 56, X1 = 344, Y0 = 46, Y1 = 300, n = sw.length, h = '';
    var hmax = Math.max(2.2 * Math.abs(sw[nD].H), 10), hmin = Math.min(0, Math.min.apply(null, sw.map(function (q) { return q.H; }))), vmax = 6, bw = (X1 - X0) / n;
    var Y = function (v) { return Y1 - (Math.min(v, hmax) - hmin) / (hmax - hmin) * (Y1 - Y0); }, YV = function (v) { return Y1 - Math.min(v, vmax) / vmax * (Y1 - Y0); };
    h += E('rect', { x: X0, y: r1(YV(g.hi)), width: X1 - X0, height: r1(YV(g.lo) - YV(g.hi)), fill: C.zona });
    h += TX(X1 - 4, YV(g.hi) + 16, 'v de partida', 'f-ts', 'end');
    var dh = niceStep(hmax - hmin, 5), v;
    for (v = Math.ceil(hmin / dh) * dh; v <= hmax + 1e-9; v += dh) { if (rejilla()) h += LN(X0, Y(v), X1, Y(v), { class: 'f-rej' }); h += TX(X0 - 7, Y(v) + 5, num(v, 0), 'f-ts', 'end'); }
    for (v = 0; v <= vmax; v += 1) h += TX(X1 + 7, YV(v) + 5, num(v, 0), 'f-ts', null, { style: 'fill:' + S2 });
    sw.forEach(function (q, i) {
      var x = X0 + i * bw, cur = i === nD, top = Y(Math.max(q.H, hmin));
      h += E('rect', { x: r1(x + bw * 0.16), y: r1(Math.min(top, Y(0))), width: r1(bw * 0.68), height: r1(Math.abs(Y(0) - top)), fill: cur ? S1 : C.borde });
      if (q.H > hmax) h += TX(x + bw / 2, Y0 + 14, '↑', 'f-ts', 'middle');
      if (i % 2 === 0 || cur) h += TX(x + bw / 2, Y1 + 18, q.nps, cur ? 'f-v' : 'f-ts', 'middle');
    });
    h += PA('M' + X0 + ' ' + Y0 + 'V' + Y1 + 'H' + X1, { class: 'f-eje' });
    h += PA(poly(sw.map(function (q, i) { return [X0 + (i + 0.5) * bw, YV(q.v)]; })), { stroke: S2, 'stroke-width': 2 });
    sw.forEach(function (q, i) { h += E('circle', { cx: r1(X0 + (i + 0.5) * bw), cy: r1(YV(q.v)), r: i === nD ? 5 : 3, fill: S2 }); });
    h += TX(X0 - 4, 28, 'cabeza a ' + fq(r.Qd * 3600) + NB + 'm³/h, m', 'f-t');
    h += TX(X1 + 40, 28, 'v, m/s', 'f-t', 'end', { style: 'fill:' + S2 });
    h += TX(X1, Y1 + 38, 'diámetro nominal de la descarga, in', 'f-t', 'end');
    h += leyenda(X0 - 4, 372, [[S1, 0, 'banda', 'cabeza'], [S2, 2, null, 'velocidad'], [C.zona, 0, 'banda', 'tabla 10.9']], 110);
    return h;
  }
  var BARRIDO = figSvg({ titulo: 'La cabeza según el diámetro', ancha: true,
    alt: 'La cabeza que pide la línea al caudal del proceso con cada diámetro nominal de la descarga, en barras, y la velocidad en la descarga, en línea, con la banda de velocidades recomendadas.' }, dibBarrido);
  function htmlTramos(r) {
    var ts = r.sc.ts, td = r.sc.td, sc = r.sc, s = r.s;
    var f = [['Tubo', 'NPS ' + r.pS.nps, 'NPS ' + r.pD.nps], ['Cédula', s.sch, s.sch], ['Diámetro interno', un(r.pS.D * 1000, 1, 'mm'), un(r.pD.D * 1000, 1, 'mm')],
      ['Largo', un(r.geo.LsE, 1, 'm'), un(r.geo.LdE, 1, 'm')], ['Velocidad', un(ts.v, 2, 'm/s'), un(td.v, 2, 'm/s')], ['Reynolds', fRe(ts.Re), fRe(td.Re)], ['Régimen', ts.reg, td.reg],
      ['ε/D', hc(r.pS.rr, 2), hc(r.pD.rr, 2)], ['f de Darcy', fF(ts.f), fF(td.f)], ['v²/2g', un(ts.vh, 3, 'm'), un(td.vh, 3, 'm')],
      ['Pérdida en el tubo', un(ts.hf, 2, 'm'), un(td.hf, 2, 'm')], ['Pérdida en accesorios, entrada y salida', un(sc.hmS + sc.hent, 2, 'm'), un(sc.hmD + sc.hexit, 2, 'm')]];
    return '<div class="br-html"><table class="br-tabla"><thead><tr><th></th><th>Succión</th><th>Descarga</th></tr></thead><tbody>' +
      f.map(function (q) { return '<tr><th>' + q[0] + '</th><td>' + q[1] + '</td><td>' + q[2] + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }
  var TRAMOS = figHtml({ titulo: 'Los dos tramos', vista: [400, 400], alt: 'La succión y la descarga lado a lado: el tubo, el diámetro interno, el largo, la velocidad, el número de Reynolds, el régimen, la rugosidad relativa, el factor de fricción y las pérdidas.' }, htmlTramos);

  /* ================= Las curvas del sistema y de la bomba ================= */
  // el cruce de una curva de bomba con la del sistema, como lo busca el modelo
  function cruce(pm, Hs) {
    var fn = function (q) { return pm.H(q) - Hs(q); };
    if (fn(1e-7) <= 0) return null;
    var q = M.bisect(fn, 1e-7, pm.Qmax());
    return { Q: q, H: pm.H(q), eta: pm.eta(q) };
  }
  function bombaDe(r, arr) { var st = Object.assign({}, r.s, { pArr: arr }); return st.bomba === 'carta' ? M.bombaCarta(st, r.P) : M.pumpModel(st, r.P); }
  function dibCurvas(r, vista) {
    var s = r.s, oper = modo(r) === 'operacion', pm = r.pm, X0 = 56, X1 = 346, Y0 = 46, Y1 = 300, h = '';
    var Qd = r.Qd * 3600, Qop = r.Q * 3600;
    var arrs = vista === 'arreglos' && oper ? ['1', 'serie', 'paralelo'].map(function (a) { return { a: a, pm: bombaDe(r, a) }; }) : [];
    var Qmax = Math.max(Qd * 1.6, Qop * 1.4, oper ? pm.Qmax(Math.max(1, pm.n)) * 3600 * 1.02 : 0, 1);
    arrs.forEach(function (q) { Qmax = Math.max(Qmax, Math.min(q.pm.Qmax() * 3600 * 1.02, Qd * 3.5)); });
    var N = 90, hs = [], i, q;
    for (i = 0; i <= N; i++) hs.push(r.Hs(Math.max(Qmax * i / N, 1e-6) / 3600));
    var hmaxC = oper ? pm.H0 * pm.ns * Math.max(1, pm.n * pm.n) * 1.08 : 0;
    arrs.forEach(function (o) { hmaxC = Math.max(hmaxC, o.pm.H(0) * 1.08); });
    var hmax = Math.max(hmaxC, r.Hs(r.Qd) * 1.25, r.H0sys + 5, 5), hmin = Math.min(0, r.H0sys - 2, Math.min.apply(null, hs));
    hmax = Math.min(hmax, Math.max(hmaxC, r.Hs(r.Qd) * 1.6, 10));
    var a = ejes({ x0: X0, x1: X1, y0: Y0, y1: Y1, xmin: 0, xmax: Qmax, ymin: hmin, ymax: hmax, nx: 5, ny: 6, clip: 'cl-cur-' + vista }), X = a.X, Y = a.Y, cl = 'cl-cur-' + vista;
    h += a.svg;
    var curva = function (fn, at) { var p = []; for (var k = 0; k <= N; k++) { var qq = Qmax * k / N, hh = fn(Math.max(qq, 1e-6) / 3600); if (hh > hmin - 5) p.push([X(qq), Y(hh)]); } return PA(poly(p), at, cl); };
    h += LN(X0, Y(r.H0sys), X1, Y(r.H0sys), { stroke: S4, 'stroke-width': 1, 'stroke-dasharray': '4 4', opacity: 0.7 });
    h += TX(X1 - 6, Y(r.H0sys) + 18, 'estática ' + hm(r.H0sys), 'f-ts', 'end');
    var ley = [[S1, 2.6, null, 'línea']];
    if (vista === 'arreglos') {
      if (oper) {
        var col = { '1': S4, serie: S3, paralelo: S2 }, nom = { '1': 'una', serie: 'serie', paralelo: 'paralelo' };
        arrs.forEach(function (o) { h += curva(function (Q) { return o.pm.H(Q); }, { stroke: col[o.a], 'stroke-width': o.a === s.pArr ? 2.8 : 1.8, 'stroke-dasharray': o.a === s.pArr ? null : '6 4' }); });
        arrs.forEach(function (o) {
          var c = cruce(o.pm, r.Hs); if (!c || c.H > hmax) return;
          var x = X(c.Q * 3600), y = Y(c.H), sel = o.a === s.pArr;
          h += sel ? punto(x, y, 7.5) : E('circle', { cx: r1(x), cy: r1(y), r: 5.5, fill: col[o.a], stroke: C.blanco, 'stroke-width': 2 });
          h += TX(x + (o.a === '1' ? -10 : 10), y + (o.a === 'serie' ? -12 : 22), nom[o.a], 'f-v f-halo', o.a === '1' ? 'end' : 'start', { style: 'fill:' + col[o.a] });
        });
        ley.push([S4, 2.4, null, 'una'], [S3, 2.4, null, 'serie'], [S2, 2.4, null, 'paralelo']);
      }
    } else if (oper) {
      var ef = [];
      for (i = 0; i <= N; i++) { q = Qmax * i / N; ef.push([X(q), Y1 - pm.eta(q / 3600) * (Y1 - Y0) * 0.9]); }
      if (pm.count > 1) h += curva(function (Q) { return pm.H1(Q); }, { stroke: S4, 'stroke-width': 1.4, 'stroke-dasharray': '7 4', opacity: 0.7 });
      h += PA(poly(ef), { stroke: S2, 'stroke-width': 1.6, 'stroke-dasharray': '1 3', 'stroke-linecap': 'round' }, cl);
      if (Math.abs(pm.n - 1) > 0.005) h += curva(function (Q) { return pm.H(Q, 1); }, { stroke: S4, 'stroke-width': 1.2, opacity: 0.4 });
      h += curva(function (Q) { return pm.H(Q); }, { stroke: S4, 'stroke-width': 2.6 });
      var xb = X(pm.qBn() * pm.np * 3600), yb = Y(pm.H(pm.qBn() * pm.np));
      h += rombo(xb, yb) + TX(xb + 10, yb - 9, 'BEP', 'f-ts');
      for (var e = 0; e <= 100; e += 20) h += TX(X1 + 7, Y1 - e / 100 * (Y1 - Y0) * 0.9 + 5, e, 'f-ts', null, { style: 'fill:' + S2 });
      h += TX(X1 + 46, 28, 'η, %', 'f-t', 'end', { style: 'fill:' + S2 });
      ley.push([S4, 2.6, null, pm.count > 1 ? 'arreglo' : 'bomba'], [S2, 1.6, '1 3', 'η']);
      var th = r.thr;
      if (vista === 'reg' && th && th.can) {
        h += curva(function (Q) { return M.sysCalc(r.C, Q, { extraK: th.Kadd }).H; }, { stroke: S3, 'stroke-width': 1.8, 'stroke-dasharray': '5 4' });
        h += curva(function (Q) { return pm.H(Q, th.nV); }, { stroke: S2, 'stroke-width': 2, 'stroke-dasharray': '5 4' });
        ley = [[S1, 2.6, null, 'línea'], [S4, 2.6, null, 'bomba'], [S3, 1.8, '5 4', 'estrangulada'], [S2, 2, '5 4', 'al ' + pct(th.nV)]];
      }
    }
    h += curva(r.Hs, { stroke: S1, 'stroke-width': 2.6 });
    var Hd = r.Hs(r.Qd);
    if (modo(r) !== 'gravedad') {
      h += LN(X(Qd), Y0, X(Qd), Y1, { stroke: C.guia, 'stroke-width': 1, 'stroke-dasharray': '3 4' });
      h += cuadro(X(Qd), Y(Hd)) + TX(X(Qd) - 9, Y(Hd) - 10, oper ? 'pedido' : 'diseño', 'f-ts f-halo', 'end');
    }
    if (!r.noFlow && modo(r) !== 'diseno' && vista !== 'arreglos') {
      var yo = Y(modo(r) === 'gravedad' ? 0 : r.hA);
      h += punto(X(Qop), yo, 7) + TX(X(Qop) + 11, yo + 20, 'operación', 'f-v f-halo');
    }
    h += TX(X0 - 4, 28, 'cabeza, m', 'f-t');
    h += TX(X1, Y1 + 38, 'caudal, m³/h', 'f-t', 'end');
    h += leyenda(X0 - 4, 352, ley.slice(0, 2), 160) + (ley.length > 2 ? leyenda(X0 - 4, 372, ley.slice(2, 4), 160) : '');
    this.cv = { X0: X0, X1: X1, Y0: Y0, Y1: Y1, Qmax: Qmax, Y: Y, X: X, r: r };
    return h;
  }
  function lecturaCurvas(x) {
    var c = this.cv; if (!c || x < c.X0 || x > c.X1) return '';
    var r = c.r, Q = (x - c.X0) / (c.X1 - c.X0) * c.Qmax, Hs = r.Hs(Math.max(Q, 1e-6) / 3600), t = 'Q = ' + un(Q, 1, 'm³/h') + ' · línea ' + hm(Hs);
    var h = LN(x, c.Y0, x, c.Y1, { stroke: S4, 'stroke-width': 0.9, opacity: 0.5 }) + E('circle', { cx: r1(x), cy: r1(c.Y(Hs)), r: 4.5, fill: S1 });
    if (modo(r) === 'operacion') { var Hp = r.pm.H(Q / 3600); t += ' · bomba ' + hm(Hp) + ' · η ' + pct(r.pm.eta(Q / 3600)); h += E('circle', { cx: r1(x), cy: r1(c.Y(Hp)), r: 4.5, fill: S4 }); }
    return h + TX(52, 388, t, 'f-ts');
  }
  function pistaCurvas(r) {
    var m = modo(r);
    if (r.noFlow) return TX(52, 388, 'Sin punto de operación: la bomba no vence la cabeza estática.', 'f-ts f-alerta');
    if (m === 'diseno') return TX(52, 388, 'Diseño: ' + Qu(r.Qd) + ' a ' + hm(r.Hs(r.Qd)) + '.', 'f-ts');
    if (m === 'gravedad') return TX(52, 388, 'Por gravedad: ' + Qu(r.Q) + ', donde la línea pide 0 m.', 'f-ts');
    return TX(52, 388, 'Operación: ' + Qu(r.Q) + ' a ' + hm(r.hA) + ' · η ' + pct(r.eta) + '.', 'f-ts');
  }
  function figCurvas(titulo, vista, alt) {
    return figSvg({ titulo: titulo, ancha: true, alt: alt }, function (r) { return dibCurvas.call(this, r, vista); }, lecturaCurvas, pistaCurvas);
  }

  /* ================= El punto y la bomba que se escoge ================= */
  /* la bomba para un punto: la 2×3-8 con el impulsor que da esa cabeza a ese caudal, si cabe entre 152 y 203 mm y el
     caudal queda en la ventana de su punto de máxima eficiencia; si no, la genérica con su punto de máxima eficiencia en el punto pedido */
  function bombaPara(r, Q, H) {
    var ns = r.s.pArr === 'serie' ? 2 : 1, np = r.s.pArr === 'paralelo' ? 2 : 1;
    var hq = function (d) { return M.bombaCarta(Object.assign({}, r.s, { D: d, N: 100, pArr: '1' }), r.P); };
    var lo = hq(152), hi = hq(203), q1 = Q / np, h1 = H / ns;
    if (lo.H1(q1, 1) <= h1 && hi.H1(q1, 1) >= h1) {
      var d = M.bisect(function (x) { return hq(x).H1(q1, 1) - h1; }, 152, 203, 30), b = hq(Math.round(d)), x = q1 / b.qBn(1);
      if (x >= 0.7 && x <= 1.1) return { bomba: 'carta', D: Math.round(d), N: 100 };
    }
    return { bomba: 'generica', qB: Math.max(0.5, Math.min(400, Math.round(Q * 3600 / np * 2) / 2)), hB: Math.max(2, Math.min(150, Math.round(H / ns * 2) / 2)), N: 100 };
  }
  function motorTxt(r) {
    var m = r.motor; if (!m) return '';
    if (!m.min) return 'ninguno de la tabla alcanza ' + kW(m.Pmax);
    return 'da ' + kW(m.sitio) + ' aquí, al ' + pct(m.fAlt) + ' por la altitud · la regla pide ' + kWm(m.min) + (m.ok ? '' : ': se queda corto');
  }
  // si la bomba nueva pide más motor del instalado, el botón pone el mínimo de la regla
  function conMotor(X, p) { var r = M.calcular(Object.assign({}, X.estado(), p)), m = r.motor; return m && m.min && !m.ok ? Object.assign({}, p, { imotor: M.IEC_MOTORS.indexOf(m.min) }) : p; }
  function htmlPunto(r) {
    var m = modo(r), h = '<div class="br-html"><div class="br-cards">';
    h += '<div><span class="k">Punto de ' + (m === 'diseno' ? 'diseño' : 'operación') + '</span><span class="v">' + (r.noFlow ? 'sin flujo' : Qu(r.Q)) + '</span><span class="s">' + (m === 'gravedad' ? 'por gravedad' : hm(r.hA) + ' de cabeza') + '</span></div>';
    h += '<div><span class="k">Potencia al freno</span><span class="v">' + (r.Pshaft > 0 ? kW(r.Pshaft) : 'sin bomba') + '</span><span class="s">' + (r.Phyd > 0 ? 'hidráulica ' + kW(r.Phyd) + ' · η ' + pct(r.eta) : '') + '</span></div>';
    h += '<div' + (r.motor && !r.motor.ok ? ' class="mal"' : '') + '><span class="k">' + (r.nP > 1 ? 'Motor instalado en cada bomba' : 'Motor instalado') + '</span><span class="v">' + (r.motor ? (r.nP > 1 ? r.nP + ' × ' : '') + kWm(r.motor.kW) : 'sin motor') + '</span><span class="s">' + motorTxt(r) + '</span></div></div>';
    var pm = r.pm, quien = r.s.bomba === 'carta' ? 'La 2×3‑8 con su impulsor de ' + un(r.s.D, 0, 'mm') : 'La bomba genérica';
    if (m === 'diseno') h += '<p class="br-nota">La línea pide ' + hm(r.Hs(r.Qd)) + ' a ' + Qu(r.Qd) + '. El botón pone la 2×3‑8 del libro con el impulsor que da ese punto, o una genérica con su punto de máxima eficiencia ahí si la 2×3‑8 no sirve; vea dónde cruza.</p><button type="button" class="xl-b xl-b--navy br-b" data-accion="aOper">Poner una bomba para este punto</button>';
    else if (m === 'operacion') h += '<p class="br-nota">' + quien + ' tiene su punto de máxima eficiencia en ' + Qu(pm.qBn() ) + ' y ' + hm(pm.H1(pm.qBn())) + (pm.count > 1 ? ', cada una' : '') + '. El proceso pide ' + Qu(r.Qd) + ', y la línea ' + hm(r.Hs(r.Qd)) + ' a ese caudal.</p><button type="button" class="xl-b xl-b--navy br-b" data-accion="ajustar">Escoger la bomba para el caudal del proceso</button>';
    else h += '<p class="br-nota">Sin bomba, el caudal sale del cruce de la curva de la línea con H = 0: a ese caudal las pérdidas gastan todo el desnivel.</p>';
    return h + '</div>';
  }
  function accionPunto(ev, X) {
    var b = ev.target.closest('[data-accion]'); if (!b) return;
    var r = X.R(), p = bombaPara(r, r.Qd, r.Hs(r.Qd));
    if (b.dataset.accion === 'aOper') X.app.ponerVarios(conMotor(X, Object.assign({ mode: 'operacion' }, p)));
    // con la bomba ya dada, la misma regla: el impulsor de la 2×3-8 o la genérica
    else if (b.dataset.accion === 'ajustar') X.app.ponerVarios(conMotor(X, p));
  }
  var PUNTO = figHtml({ titulo: 'El punto y la bomba', vista: [400, 400], alt: 'El punto de diseño o de operación, la potencia al freno con su eficiencia y el motor estándar, con un botón para poner o ajustar la bomba.' }, htmlPunto, accionPunto);

  function htmlArreglos(r, X) {
    if (modo(r) !== 'operacion') return '<div class="br-html"><p class="br-t">Los arreglos necesitan una bomba</p><p class="br-nota">Escoja «Una bomba dada» en el control de la bomba: con su curva se arman dos iguales en serie y en paralelo.</p></div>';
    var e = X.estado(), nom = { '1': 'Una bomba', serie: 'Dos en serie', paralelo: 'Dos en paralelo' };
    var h = '<div class="br-html"><table class="br-tabla"><thead><tr><th>Arreglo</th><th>Q<small>m³/h</small></th><th>H<small>m</small></th><th>' + nt('η') + '<small>%</small></th><th>Potencia<small>kW</small></th></tr></thead><tbody>';
    ['1', 'serie', 'paralelo'].forEach(function (a) {
      var q = M.calcular(Object.assign({}, e, { pArr: a }));
      h += '<tr' + (a === e.pArr ? ' class="sel"' : '') + '><th>' + nom[a] + (q.motor && q.motor.kW ? '<small>' + (q.nP > 1 ? q.nP + ' motores de ' : 'motor de ') + kWm(q.motor.kW) + '</small>' : '') + '</th>' +
        (q.noFlow ? '<td colspan="4" class="mal">no vence la línea</td>' : '<td>' + fQ(q.Q) + '</td><td>' + num(q.hA, 1) + '</td><td>' + num(100 * q.eta, 0) + '</td><td>' + num(q.Pshaft, q.Pshaft < 10 ? 2 : 1) + '</td>') + '</tr>';
    });
    return h + '</tbody></table><p class="br-nota">En serie, cada bomba da la mitad de la cabeza con el mismo caudal; en paralelo, cada una pasa la mitad del caudal con la misma cabeza. La línea decide cuánto de verdad pasa.</p></div>';
  }
  var ARRS = figHtml({ titulo: 'Los tres arreglos', vista: [400, 400], alt: 'Una tabla con el caudal, la cabeza, la eficiencia y la potencia de una bomba, de dos en serie y de dos en paralelo en la misma línea.' }, htmlArreglos);

  function htmlReg(r) {
    var m = modo(r), th = r.thr;
    if (m === 'gravedad') return '<div class="br-html"><p class="br-t">La línea no tiene bomba</p><p class="br-nota">Sin bomba no hay velocidad que regular: el caudal lo fija el desnivel.</p></div>';
    if (m === 'diseno') return '<div class="br-html"><p class="br-t">Hace falta una bomba dada</p><p class="br-nota">La comparación necesita la curva de una bomba. Ponga una con su punto de máxima eficiencia en el punto de diseño, ' + Qu(r.Qd) + ' y ' + hm(r.Hs(r.Qd)) + '.</p><button type="button" class="xl-b xl-b--navy br-b" data-accion="aOper">Poner una bomba para este punto</button></div>';
    if (th.grav) return '<div class="br-html"><p class="br-t">El caudal corre solo</p><p class="br-nota">A ' + Qu(th.Qd) + ' el desnivel ya supera las pérdidas: la línea pide ' + hm(th.Hsys) + '. La bomba sobra; basta una válvula que regule.</p></div>';
    if (!th.can) return '<div class="br-html"><p class="br-t br-mal">La bomba no llega</p><p class="br-nota">A toda velocidad la bomba da ' + hm(th.Hp100) + ' a ' + Qu(th.Qd) + ' y la línea pide ' + hm(th.Hsys) + ': ni abriendo todo se llega al caudal. Hace falta una bomba mayor, más velocidad o menos pérdidas.</p></div>';
    return '<div class="br-html"><div class="br-cmp"><div><p class="br-t">Con la válvula</p><p class="big">' + kW(th.Pthr) + '</p><p class="br-nota">La bomba sigue al 100 % y da ' + hm(th.Hp100) + '; la válvula disipa ' + hm(th.dHvalve) + ', un K adicional de ' + num(th.Kadd, 0) + (th.globeOpen ? ', con la globo al ' + pct(Math.min(100, th.globeOpen) / 100) : '') + '. η = ' + pct(th.etaThr) + '.</p>' +
      (th.globeOpen ? '<button type="button" class="xl-b xl-b--blanco br-b" data-accion="valvula">Cerrar la globo</button>' : '<p class="br-nota">Agregue una válvula de globo en la descarga para aplicarlo.</p>') + '</div>' +
      '<div><p class="br-t">Con el variador</p><p class="big">' + kW(th.Pvfd) + '</p><p class="br-nota">La bomba gira al ' + pct(th.nV) + ' y da solo los ' + hm(th.Hsys) + ' que pide la línea. η = ' + pct(th.etaV) + '.</p><button type="button" class="xl-b xl-b--blanco br-b" data-accion="variador">Llevar la velocidad al ' + pct(th.nV) + '</button></div></div>' +
      '<p class="br-nota">El variador ahorra ' + pct(th.save) + ' de la potencia al freno, ' + kW(th.Pthr - th.Pvfd) + '; en 8000 h al año, ' + un((th.Pthr - th.Pvfd) * 8000, 0, 'kWh') + '.</p></div>';
  }
  function accionReg(ev, X) {
    var b = ev.target.closest('[data-accion]'); if (!b) return;
    var r = X.R(), th = r.thr;
    if (b.dataset.accion === 'aOper') X.app.ponerVarios(conMotor(X, Object.assign({ mode: 'operacion' }, bombaPara(r, r.Qd, r.Hs(r.Qd)))));
    else if (b.dataset.accion === 'valvula' && th && th.globeOpen) X.app.ponerVarios({ od_globo: Math.max(10, Math.min(100, Math.round(th.globeOpen))), N: 100 });
    else if (b.dataset.accion === 'variador' && th) X.app.ponerVarios({ N: Math.max(40, Math.min(110, Math.round(100 * th.nV))), od_globo: 100 });
  }
  var REG = figHtml({ titulo: 'Válvula o variador', vista: [400, 400], alt: 'La potencia al freno para entregar el caudal del proceso estrangulando la válvula y con el variador de velocidad, con el ahorro y botones para aplicar cada uno.' }, htmlReg, accionReg);

  /* ================= El NPSH disponible, término por término ================= */
  // los términos de la ecuación 11.16, uno por uno
  function terminosNpsh(r) {
    var rg = r.rg, s = r.s;
    var a = r.Patm * 1000 / rg, p1 = s.P1 * 1000 / rg, z1 = s.z1, hfs = r.sc.hfs, pv = r.P.Pv * 1000 / rg;
    return [{ l: 'atmósfera', v: a }, { l: 'presión del tanque', v: p1 }, { l: 'nivel sobre el eje', v: z1 }, { l: 'pérdidas de la succión', v: -hfs }, { l: 'presión de vapor', v: -pv }];
  }
  // las rayas de la regla del margen: con la 2×3-8, su NPSH3 y lo que pide la regla; con otra bomba, el piso de 0,6 m
  function rayasNpsh(r) {
    if (r.npsh3 != null) return [[r.npsh3, 'NPSH3, ' + num(r.npsh3, 2) + ' m', C.alerta], [r.npshReq, 'la regla, ' + num(r.npshReq, 2) + ' m', C.guia]];
    return [[0.6, 'piso, 0,6 m', C.alerta]];
  }
  function npshMal(r) { return r.npsh3 != null ? r.npsha < r.npshReq : r.npsha < 0.6; }
  function dibNpsh(r) {
    if (modo(r) === 'gravedad' || r.npsha == null) return TX(20, 60, 'Sin bomba no hay NPSH que revisar.', 'f-t');
    var t = terminosNpsh(r), X0 = 176, X1 = 376, Y0 = 70, h = '', acc = 0, lo = 0, hi = 1.5;
    t.forEach(function (q) { var a0 = acc; acc += q.v; lo = Math.min(lo, acc, a0); hi = Math.max(hi, acc, a0); });
    lo = Math.min(lo, r.npsha); hi = Math.max(hi, r.npsha);
    var dx = niceStep(hi - lo, 5); lo = Math.floor(lo / dx - 1e-9) * dx; hi = Math.ceil(hi / dx + 1e-9) * dx;
    var n = t.length + 1, rowH = Math.min(44, 264 / n), Yb = Y0 + n * rowH;
    var X = function (v) { return X0 + (v - lo) / (hi - lo) * (X1 - X0); };
    for (var v = lo; v <= hi + 1e-9; v += dx) { if (rejilla()) h += LN(X(v), Y0 - 6, X(v), Yb, { class: 'f-rej' }); h += TX(X(v), Yb + 20, num(v, dx < 1 ? 1 : 0), 'f-ts', 'middle'); }
    h += PA('M' + X0 + ' ' + Yb + 'H' + X1, { class: 'f-eje' }) + LN(X(0), Y0 - 6, X(0), Yb, { stroke: C.eje, 'stroke-width': 1.2 });
    rayasNpsh(r).forEach(function (q, k) {
      if (q[0] < lo || q[0] > hi) return;
      h += LN(X(q[0]), Y0 - 6, X(q[0]), Yb, { stroke: q[2], 'stroke-width': 1.3, 'stroke-dasharray': '6 4' }) + TX(X(q[0]) + (k ? 4 : -4), Y0 - 12 - k * 18, q[1], 'f-ts', k ? 'start' : 'end');
    });
    acc = 0;
    t.concat([{ l: 'NPSH disponible', v: r.npsha, fin: true }]).forEach(function (q, i) {
      var y = Y0 + i * rowH, a0 = q.fin ? 0 : acc, a1 = q.fin ? q.v : acc + q.v, bad = q.fin && npshMal(r);
      h += E('rect', { x: r1(X(Math.min(a0, a1))), y: r1(y + rowH * 0.2), width: r1(Math.max(1.5, Math.abs(X(a1) - X(a0)))), height: r1(rowH * 0.6),
        fill: q.fin ? (bad ? C.alerta : S1) : (q.v >= 0 ? C.aguaM : '#794D21'), stroke: q.fin ? 'none' : C.tinta, 'stroke-width': 0.8 });
      if (!q.fin && i < t.length) h += LN(X(a1), y + rowH * 0.8, X(a1), y + rowH * 1.2, { stroke: C.guia, 'stroke-width': 1, 'stroke-dasharray': '2 2' });
      h += TX(X0 - 10, y + rowH / 2 + 5, q.l, q.fin ? 'f-v' : 'f-ts', 'end');
      var xa = Math.min(X(a0), X(a1)), xb = Math.max(X(a0), X(a1)), cabe = xb + 6 < X1 - 44, dentro = !cabe && xb - xa > 58, tv = (q.fin ? '' : (q.v >= 0 ? '+' : '')) + num(q.v, 2);
      h += TX(cabe ? xb + 6 : (dentro ? xb - 6 : xa - 6), y + rowH / 2 + 5, tv, (q.fin || dentro ? 'f-v' : 'f-ts') + (bad ? ' f-alerta' : ''), cabe ? 'start' : 'end', dentro && q.fin ? { style: 'fill:#17212E' } : null);
      if (!q.fin) acc += q.v;
    });
    h += TX(X1, Yb + 42, 'm de líquido', 'f-t', 'end');
    return h;
  }
  var NPSHFIG = figSvg({ titulo: 'El NPSH disponible', ancha: true,
    alt: 'Cómo se arma el NPSH disponible con la ecuación 11.16: la presión atmosférica, la del tanque y el nivel sobre el eje suman; las pérdidas de la succión y la presión de vapor restan. La última barra es el NPSH disponible, con el NPSH3 de la bomba y lo que pide la regla del margen, o con el piso de 0,6 m si la bomba no tiene curva.' }, dibNpsh);
  var PRESION = figSvg({ titulo: 'La presión a lo largo de la línea', alt: 'Las líneas de energía y piezométrica de toda la línea con el límite de vaporización: donde la piezométrica baja de él, el líquido hierve. Pase el cursor para leer cada punto.' },
    function (r) { return dibPerfil.call(this, r); },
    function (x) { var c = this.pf; if (!c || x < c.X0 || x > c.X1) return ''; return lecturaPerfil(c.r, (x - c.X0) / (c.X1 - c.X0) * c.L, c); },
    function (r) { return pistaPerfil(r); });

  /* ================= La revisión ================= */
  function htmlDiag(r) {
    var ic = { c: 'alerta', w: 'info', ok: 'ok' };
    return '<div class="br-html"><ul class="br-lista">' + r.warn.map(function (w) { return '<li class="' + w.sev + '"><span class="ic">' + XL.ico(ic[w.sev]) + '</span><span>' + esc(w.t) + '</span></li>'; }).join('') + '</ul></div>';
  }
  var DIAG = figHtml({ titulo: 'Lo que se revisa', ancha: true, vista: [400, 400], alt: 'La lista de lo que el simulador revisa en la línea: vaporización, NPSH, velocidades, régimen, la ventana de la bomba y los codos del trazado.' }, htmlDiag);
  var SUPUESTOS = figHtml({ titulo: 'Los supuestos', vista: [400, 400], alt: 'Los supuestos y las fuentes del modelo, con lo que es del simulador.' }, function () {
    return '<div class="br-html"><ul class="br-sup">' +
      '<li>Estado estacionario, líquido incompresible y temperatura constante; tanques grandes, con la superficie casi quieta; g = 9,80665 m/s².</li>' +
      '<li>Laminar hasta Re = 2100 y turbulento desde 4000. f = 64/Re en laminar; en turbulento, Colebrook, Haaland o Churchill, del libro, o Swamee y Jain, del simulador. En la transición las tres primeras dan el valor turbulento, el lado seguro; Churchill vale en los tres regímenes. α vale 2 en laminar y 1 en turbulento.</li>' +
      '<li>K de la tabla 10.2 del libro y, a medio abrir, de la tabla 13.3; en laminar, los K que da el libro a Re = 1000. La ampliación de la brida, con Borda (ecuación 10.12). Del simulador: el codo a inglete, la bola a medio abrir, la válvula de pie, la globo con K = 6/x², la entrada reentrante y la ligeramente redondeada, y las L<sub>e</sub>/D de Crane TP‑410.</li>' +
      '<li>Diámetros internos de ASME B36.10M en cédulas 40 y 80; el PVC con las mismas medidas (ASTM D1785). Rugosidades de la tabla 10.6 y velocidades de partida de la tabla 10.9.</li>' +
      '<li>Agua: IAPWS‑95 y, la viscosidad, IAPWS 2008, en las tablas del libro. Etanol: Andrade y Antoine; glicerina: Segur y Oberstar; aceite ISO VG 32: Walther (ASTM D341). Presión atmosférica de la atmósfera estándar.</li>' +
      '<li>La bomba dada: la 2×3‑8 del capítulo 11, con el modelo del Simulador de bombas centrífugas, o una genérica del simulador, con H = H₀n² − aQ², H₀ = 1,25 H<sub>BEP</sub>, y η = η<sub>BEP</sub>(2x − x²).</li>' +
      '<li>El motor y el NPSH con las reglas del capítulo 11: el mínimo es el menor motor IEC que, reducido por la altitud, cubre la mayor potencia al eje de la curva, con el factor de servicio de reserva; el instalado es un dato del sistema (el caso lleva el de 3,0 kW, como el libro) y de él salen la eficiencia del motor y la potencia eléctrica. El NPSH disponible de la ecuación 11.16, por lo menos el mayor entre 1,25 NPSH3 y NPSH3 + 0,6 m. Sin curva, el mínimo cubre la potencia del punto, regla del simulador.</li></ul></div>';
  });

  /* ================= Las escenas ================= */
  var L25 = Math.log10(25), L125 = Math.log10(12.5);
  // un diámetro nominal para KaTeX: las fracciones (½, ¼, ¾) no están en su letra de texto
  function npsK(n) { var FR = { '½': '\\tfrac12', '¼': '\\tfrac14', '¾': '\\tfrac34' }; return '\\text{NPS }' + n.replace(/[½¼¾]/, function (c) { return FR[c]; }); }
  function tubos(r) { return r.sc.ts.hf + r.sc.td.hf; }
  function sinFlujo(r) {
    if (modo(r) === 'gravedad') return { alerta: true, html: 'Sin desnivel a favor no hay flujo: la energía del tanque de succión, <b>' + hm(r.C.z1 + r.C.P1 * 1000 / r.rg) + '</b>, no supera la de la llegada.' };
    return { alerta: true, html: 'La bomba no vence la línea: a caudal cero da <b>' + hm(r.pm.H(0)) + '</b> y la cabeza estática es ' + hm(r.H0sys) + '.' };
  }
  function hierve(r) { return !r.noFlow && r.minP && r.minP.pabs < r.P.Pv; }
  function dondeMin(r) { var m = r.minP; return m.lab ? '«' + m.lab.toLowerCase() + '»' : (m.s < r.geo.LsE ? 'la succión' : 'la descarga'); }
  // los pasos del cálculo que se repiten
  function pasoVel(r) {
    var ts = r.sc.ts, td = r.sc.td;
    return { titulo: 'La velocidad en cada tramo',
      texto: 'El caudal es el mismo en los dos tramos; la velocidad media cambia con el área del tubo.',
      ec: 'v = \\frac{Q}{A} = \\frac{4\\,Q}{\\pi D^2}',
      num: 'v_d = \\frac{4 \\times ' + kn(r.Q, 5) + '}{\\pi \\times ' + kn(r.pD.D, 4) + '^2} = ' + kn(td.v, 2) + '\\ \\mathrm{m/s} \\\\ v_s = \\frac{4 \\times ' + kn(r.Q, 5) + '}{\\pi \\times ' + kn(r.pS.D, 4) + '^2} = ' + kn(ts.v, 2) + '\\ \\mathrm{m/s}',
      fuente: 'Los diámetros internos son los de la cédula ' + r.s.sch + ': ' + un(r.pD.D * 1000, 2, 'mm') + ' en la descarga y ' + un(r.pS.D * 1000, 2, 'mm') + ' en la succión.',
      libro: L(TUB + 'exm-tub-friccion', 'Libro, ejemplo 10.1') };
  }
  function pasoBalance(r) {
    var sc = r.sc, s = r.s, rg = r.rg, p1 = s.P1 * 1000 / rg, p2 = r.C.P2 * 1000 / rg, hLx = sc.hL + (modo(r) === 'diseno' ? r.excess : 0);
    return { titulo: 'El balance entre las dos superficies',
      texto: 'Entre la superficie del tanque de succión y la llegada, la energía que entra con el líquido más la que da la bomba es la que sale más la que se pierde. En las superficies la velocidad es casi cero y las presiones son manométricas: la atmosférica está en los dos lados y se cancela.' + (s.dest === 'chorro' ? ' Con chorro libre, la energía cinética sale con el líquido.' : ''),
      ec: '\\frac{p_1}{\\rho g} + z_1 + \\frac{\\alpha_1 v_1^2}{2g} + H = \\frac{p_2}{\\rho g} + z_2 + \\frac{\\alpha_2 v_2^2}{2g} + h_f',
      num: kp(p1, 2) + ' + ' + kp(s.z1, 2) + ' + 0 + ' + kn(r.hA, 2) + ' = ' + kp(p2, 2) + ' + ' + kp(s.z2, 2) + ' + ' + kn(sc.hkin, 2) + ' + ' + kn(hLx, 2) + ' \\\\ ' + kn(p1 + s.z1 + r.hA, 2) + '\\ \\mathrm{m} = ' + kn(p2 + s.z2 + sc.hkin + hLx, 2) + '\\ \\mathrm{m}',
      res: modo(r) === 'diseno' && r.excess > 0 ? 'A ese caudal sobran ' + hm(r.excess) + ': una válvula tendría que disiparlos, y por eso entran en h<sub>f</sub>.' : '',
      fuente: 'α vale 1 en turbulento y 2 en laminar.',
      libro: L(TUB + 'eq-tub-energia', 'Libro, ecuación 10.1') };
  }

  // la nota del motor bajo la potencia: el instalado, y si se queda corto
  function motorNota(r) {
    if (!r.motor) return 'sin bomba';
    return (r.nP > 1 ? r.nP + ' motores de ' : 'motor de ') + kWm(r.motor.kW) + (r.motor.ok ? ' · η ' + pct(r.eta) : ', corto');
  }
  // el punto de operación con la bomba dada: la 2×3-8 del capítulo 11 o la genérica
  function pasoPunto(r) {
    var pm = r.pm, x = r.x;
    if (r.s.bomba === 'carta') return { titulo: 'El punto de operación',
      texto: 'Con una bomba dada, el caudal no se escoge: es el único en que la cabeza que da la bomba es la que pide la línea. La bomba es la del caso, la 2×3‑8 a 1750 r/min con su impulsor, con el modelo del Simulador de bombas centrífugas, que da la carta del capítulo 11; el variador la lleva a otra velocidad con el mismo modelo.',
      ec: 'H_{bomba}(Q) = H_{sis}(Q)',
      num: 'D = ' + kn(r.s.D, 0) + '\\ \\mathrm{mm},\\quad N = ' + kn(1750 * pm.n, 0) + '\\ \\mathrm{r/min} \\\\ Q = ' + kn(r.Q * 3600, 2) + '\\ \\mathrm{m^3/h},\\quad H = ' + kn(r.hA, 2) + '\\ \\mathrm{m},\\quad \\eta = ' + kn(100 * r.eta, 1) + '\\ \\%,\\quad Q/Q_{BEP} = ' + kn(100 * x, 0) + '\\ \\%',
      fuente: 'El libro da para el caso 27,3 m³/h y 16,6 m, con 71,6 % de eficiencia, al 108 % de su caudal de máxima eficiencia.',
      libro: L(BOM + 'exm-punto', 'Libro, ejemplo 11.4') };
    return { titulo: 'El punto de operación',
      texto: 'Con una bomba dada, el caudal no se escoge: es el único en que la cabeza que da la bomba es la que pide la línea. La curva es la genérica del simulador, escalada con su punto de máxima eficiencia y con la velocidad del variador.',
      ec: 'H_{bomba}(Q) = n_s\\left[H_0\\,n^2 - a\\left(\\frac{Q}{n_p}\\right)^2\\right] = H_{sis}(Q)',
      num: 'H_0 = 1{,}25 \\times ' + kn(pm.hB, 1) + ' = ' + kn(pm.H0, 2) + '\\ \\mathrm{m},\\quad n = ' + kn(pm.n, 2) + ',\\quad n_s = ' + pm.ns + ',\\quad n_p = ' + pm.np + ' \\\\ Q = ' + kn(r.Q * 3600, 2) + '\\ \\mathrm{m^3/h},\\quad H = ' + kn(r.hA, 2) + '\\ \\mathrm{m}',
      fuente: 'La forma de la curva es del simulador; el capítulo 11 trabaja con la carta de la 2×3‑8, que se escoge en el control de la bomba.',
      libro: L(BOM + 'sec-bombas-curva-sistema', 'Libro, sección 11.6') };
  }
  // el motor y la potencia eléctrica, con las reglas del capítulo 11: el mínimo de la regla y el motor instalado, como
  // el paso «El motor» del Simulador de bombas centrífugas
  function pasosMotor(r) {
    var m = r.motor, s = r.s, fa = m.fAlt, curva = m.cubre === 'curva', dm = function (v) { return kn(v, v < 1 ? 2 : 1); }, out = [];
    var pm = curva ? 'P_{eje,\\text{máx}}' : 'P_{eje}';
    var nm = (curva ? 'P_{eje} = ' + kn(m.P1op, 3) + '\\ \\mathrm{kW}\\ \\text{en el punto},\\quad ' : '') + pm + ' = ' + kn(m.Pmax, 3) + '\\ \\mathrm{kW},\\quad f_{alt} = ' + kn(fa, 2) + '\\ \\text{a}\\ ' + kn(s.alt, 0) + '\\ \\mathrm{m} \\\\ ' +
      (m.min ? '\\text{mínimo: } ' + kn(fa, 2) + '\\times ' + dm(m.min) + ' = ' + kn(fa * m.min, 2) + '\\ \\mathrm{kW} \\ge ' + kn(m.Pmax, 3) + '\\ \\mathrm{kW}' : '\\text{ningún motor de la tabla alcanza}') + ' \\\\ ' +
      '\\text{instalado: } ' + kn(fa, 2) + '\\times ' + dm(m.kW) + ' = ' + kn(m.sitio, 2) + '\\ \\mathrm{kW}\\ ' + (m.ok ? '\\ge' : '<') + '\\ ' + kn(m.Pmax, 3) + '\\ \\mathrm{kW}';
    out.push({ titulo: 'El motor',
      texto: (curva ? 'El motor tiene que cubrir la mayor potencia al freno que la bomba pueda pedir en su curva publicada, con la densidad real' + (r.nP > 1 ? ', la de cada bomba' : '') + ', y no solo la del punto de operación, porque el punto puede correrse.'
        : 'Sin curva de bomba no hay potencia máxima que cubrir: el simulador aplica la regla a la potencia al freno del punto de diseño. Con la bomba escogida, la regla del libro pide cubrir la mayor potencia de toda su curva.') +
        ' Por encima de 1000 m el aire enfría menos y el motor da solo una parte de su potencia de placa. Con esa regla sale el motor más pequeño de la serie IEC que sirve; el instalado, que es un dato del sistema, puede ser ese o uno mayor, y el simulador revisa que cumpla. El factor de servicio no entra en la cuenta: queda de reserva para las sobrecargas ocasionales.',
      ec: 'f_{alt}\\,P_{mot} \\ge ' + pm,
      num: nm,
      res: !m.min ? 'Ningún motor de la tabla alcanza: hace falta otra bomba u otra velocidad.' :
        m.ok ? (m.kW > m.min ? 'El instalado, de ' + kWm(m.kW) + ', cumple con holgura: la regla aceptaba desde el de ' + kWm(m.min) + '.' : 'El instalado es el mínimo que pide la regla.') + ' Su factor de servicio de ' + num(m.FS, 2) + ' queda de reserva: hasta ' + kW(m.reserva) + ' en sobrecargas ocasionales.' :
        'El instalado, de ' + kWm(m.kW) + ', se queda corto' + (curva ? (m.punto ? ' si el punto se corre' : ' ya en el punto') : '') + ': hace falta por lo menos el de ' + kWm(m.min) + '.',
      fuente: 'La regla y la reducción por altitud son las del libro: la potencia de placa vale hasta 1000 m y 40 °C, y a 2600 m el libro toma el 95 % con aire de menos de 30 °C y el 89 % entre 30 y 40 °C, de la tabla de un fabricante que el simulador interpola para las demás altitudes. El caso del libro lleva un motor de 3,0 kW, que da 2,67 kW en Bogotá; la regla aceptaba desde el de 2,2 kW.' + (curva ? '' : ' Cubrir el punto de diseño, y no la curva, es regla del simulador.'),
      libro: L(BOM + 'sec-bombas-motor', 'Libro, sección 11.16.1, El motor') });
    out.push({ titulo: 'La potencia eléctrica',
      texto: 'La red entrega más que el eje, porque el motor también pierde. La eficiencia es la del motor instalado: crece con el tamaño, y el simulador la interpola en línea recta entre los valores de la tabla del libro.',
      ec: 'P_{el} = \\frac{P_{eje}}{\\eta_m}',
      num: '\\eta_m(' + dm(m.kW) + '\\ \\mathrm{kW}) = ' + kn(100 * m.etaM, 1) + '\\ \\% \\qquad P_{el} = \\frac{' + kn(r.Pshaft, 3) + '}{' + kn(m.etaM, 3) + '} = ' + kn(r.Pelec, 3) + '\\ \\mathrm{kW}',
      fuente: 'El ejemplo 11.2 del libro da 83 % para el motor de 3,0 kW del caso y 1,72/0,83 = 2,07 kW.',
      libro: L(BOM + 'eq-potencia-electrica', 'Libro, ecuación 11.6, y tabla 11.20') });
    return out;
  }

  /* ---------- 1. La línea en operación ---------- */
  var SISTEMA = {
    id: 'sistema', titulo: 'La línea en operación', corto: 'La línea',
    pregunta: '¿Cuánta cabeza le pide la línea a la bomba para mover el caudal?',
    controles: ['mode', 'lQ', 'z2'], mas: ['eta', 'bomba', 'D', 'imotor', 'fluid', 'T', 'z1', 'P1', 'P2', 'dest', 'alto', 'zA', 'brida', 'alt', 'aire', 'FS', 'Ls', 'Ld'], datos: ['lQ', 'z2', 'eta'],
    kpis: function (r) {
      var m = modo(r);
      return [
        { etiqueta: 'Caudal', valor: r.noFlow ? '0' : fQ(r.Q), unidad: 'm³/h', nota: { diseno: 'lo pide el proceso', operacion: 'el punto de operación', gravedad: 'el que baja por gravedad' }[m] },
        m === 'gravedad' ? { etiqueta: 'Desnivel disponible', valor: num(-r.H0sys, 1), unidad: 'm', nota: 'lo gastan las pérdidas', alerta: r.noFlow }
          : { etiqueta: 'Cabeza de la bomba', valor: r.noFlow ? 'sin dato' : num(r.hA, 1), unidad: 'm', nota: m === 'diseno' ? 'la que pide la línea' : 'en el punto de operación', alerta: r.noFlow },
        { etiqueta: 'Potencia al freno', valor: num(r.Pshaft, r.Pshaft < 10 ? 2 : 1), unidad: 'kW', nota: motorNota(r), alerta: !!r.motor && !r.motor.ok }
      ];
    },
    veredicto: function (r) {
      var m = modo(r);
      if (r.noFlow) return sinFlujo(r);
      if (hierve(r)) return { alerta: true, html: 'El líquido hierve en ' + dondeMin(r) + ': la presión absoluta baja a <b>' + un(r.minP.pabs, 1, 'kPa') + '</b>, menos que su presión de vapor.' };
      if (m === 'diseno' && r.excess > 0) return { alerta: false, html: 'A ese caudal la línea no necesita bomba: <b>sobran ' + hm(r.excess) + '</b> que una válvula tendría que disipar.' };
      if (m === 'diseno') return { alerta: false, html: 'Para mover ' + Qu(r.Q) + ' la bomba tiene que dar <b>' + hm(r.hA) + '</b>: ' + hm(r.sc.stat) + ' de cabeza estática y ' + hm(r.sc.hL) + ' de pérdidas.' };
      if (m === 'operacion') return { alerta: false, html: 'La bomba y la línea se cruzan en <b>' + Qu(r.Q) + ' a ' + hm(r.hA) + '</b>, con ' + pct(r.eta) + ' de eficiencia.' };
      return { alerta: false, html: 'El desnivel de ' + hm(-r.H0sys) + ' mueve <b>' + Qu(r.Q) + '</b>: a ese caudal las pérdidas gastan toda la energía disponible.' };
    },
    prediccion: function (e) {
      if (e.mode !== 'diseno') return null;
      return { id: 'mitad', base: { lQ: L25 }, llevar: { lQ: L125 },
        pregunta: function (rb) { return 'Con 25 m³/h la línea pide ' + hm(rb.hA) + '. Si el proceso pide la mitad, 12,5 m³/h, ¿cuánta cabeza pide?'; },
        opciones: ['La mitad', 'Más de la mitad', 'Menos de la mitad'],
        instruccion: 'Lleve el caudal a 12,5 m³/h y mire la cabeza.',
        cumple: function (st) { return Math.abs(st.lQ - L125) < 0.002; },
        correcta: function (rn, rb) { var q = rn.hA / rb.hA; return Math.abs(q - 0.5) < 0.01 ? 0 : (q > 0.5 ? 1 : 2); },
        explica: function (rn, rb) { return 'La cabeza estática, ' + hm(rb.sc.stat) + ', no depende del caudal; las pérdidas sí, más o menos con su cuadrado: bajan de ' + hm(rb.sc.hL) + ' a ' + hm(rn.sc.hL) + '. La línea pide ' + hm(rn.hA) + ', el ' + pct(rn.hA / rb.hA) + ' de lo de antes.'; } };
    },
    figuras: [LINEA],
    calculo: function (r) {
      var m = modo(r), pasos = [pasoVel(r), pasoBalance(r)];
      if (m === 'operacion' && !r.noFlow) pasos.push(pasoPunto(r));
      if (r.Pshaft > 0) {
        pasos.push({ titulo: 'La potencia',
          texto: 'El líquido recibe la potencia hidráulica; el eje recibe más, porque la bomba pierde una parte.' + (m === 'diseno' ? ' Sin curva de bomba, la eficiencia es un dato supuesto.' : ' La eficiencia es la de la curva de la bomba en el punto de operación.'),
          ec: 'P_h = \\rho g Q H \\qquad P_{eje} = \\frac{P_h}{\\eta}',
          num: 'P_h = ' + kn(r.P.rho, 1) + ' \\times ' + GK + ' \\times ' + kn(r.Q, 5) + ' \\times ' + kn(r.hA, 2) + ' = ' + kn(r.Phyd, 3) + '\\ \\mathrm{kW} \\\\ P_{eje} = \\frac{' + kn(r.Phyd, 3) + '}{' + kn(r.eta, 3) + '} = ' + kn(r.Pshaft, 3) + '\\ \\mathrm{kW}',
          libro: L(BOM + 'eq-potencia-eje', 'Libro, ecuaciones 11.4 y 11.5') });
        if (r.motor) pasos = pasos.concat(pasosMotor(r));
      }
      var ts = r.sc.ts, td = r.sc.td;
      if (!r.noFlow) pasos.push({ titulo: 'Lo que muestra la animación',
        texto: 'Las partículas viajan a la velocidad real de cada tramo, ' + un(ts.v, 2, 'm/s') + ' en la succión y ' + un(td.v, 2, 'm/s') + ' en la descarga, y siguen el perfil ' + (td.reg === 'laminar' ? 'parabólico del flujo laminar: el centro corre al doble de la media y la pared casi no se mueve' : 'casi plano del flujo turbulento, con mezcla en toda la sección') + '. Los piezómetros suben hasta la línea piezométrica y marcan la presión manométrica, a la misma escala vertical que las cotas. ' + (r.s.dest === 'chorro' ? 'El chorro cae con la trayectoria de su velocidad de salida.' : 'En el tanque de llegada el chorro se frena y su energía cinética se disipa: esa es la pérdida de salida.') });
      return { intro: 'La línea toma el líquido del tanque de succión y lo lleva a la llegada. El cálculo pasa del caudal a las velocidades, del balance de energía a la cabeza que se le pide a la bomba, y de la cabeza a la potencia y al motor.',
        pasos: pasos,
        libro: [L(TUB + 'sec-tub-energia', 'Sección 10.1, La energía de un líquido que fluye'), L(TUB + 'exm-tub-perdidas', 'Ejemplo 10.2, las pérdidas de la línea del caso'), L(BOM + 'sec-bombas-sistema', 'Sección 11.1, La bomba en el sistema')] };
    }
  };

  /* ---------- 2. El balance de energía ---------- */
  var BALANCE = {
    id: 'balance', titulo: 'El balance de energía', corto: 'Balance',
    pregunta: '¿En qué se va la cabeza de la bomba y dónde queda la presión más baja?',
    controles: ['z1', 'z2', 'P2'], mas: ['P1', 'dest', 'alto', 'zA', 'brida', 'lQ', 'mode', 'alt', 'Ls', 'Ld'], datos: ['z1', 'z2', 'P2', 'lQ'],
    kpis: function (r) {
      var sc = r.sc, mn = r.minP;
      return [
        { etiqueta: 'Cabeza estática', valor: num(sc.stat, 2), unidad: 'm', nota: 'Δz ' + hm(sc.dz) + ' · Δp/ρg ' + hm(sc.dp) },
        { etiqueta: 'Pérdidas, ' + nt('h<sub>f</sub>'), valor: r.noFlow ? 'sin dato' : num(sc.hL, 2), unidad: 'm', nota: 'tubos ' + hm(tubos(r)) + ' · lo demás ' + hm(sc.hL - tubos(r)) },
        { etiqueta: 'Presión mínima', valor: mn && !r.noFlow ? num(mn.pabs, 1) : 'sin dato', unidad: 'kPa abs.', nota: mn && !r.noFlow ? (mn.lab ? mn.lab.toLowerCase() : 's = ' + un(mn.s, 1, 'm')) : '', alerta: hierve(r) }
      ];
    },
    veredicto: function (r) {
      if (r.noFlow) return sinFlujo(r);
      if (hierve(r)) return { alerta: true, html: 'La piezométrica baja del límite de vaporización en ' + dondeMin(r) + ': <b>' + un(r.minP.pabs, 1, 'kPa') + '</b> absolutos, y el líquido hierve.' };
      var H = modo(r) === 'gravedad' ? -r.H0sys : r.hA;
      return { alerta: false, html: '<b>' + pct(r.sc.hL / Math.max(1e-9, H + (modo(r) === 'diseno' ? r.excess : 0))) + '</b> de la cabeza se va en pérdidas; la presión más baja, ' + un(r.minP.pabs, 1, 'kPa') + ' absolutos, queda en ' + dondeMin(r) + '.' };
    },
    prediccion: function (e) {
      if (e.mode !== 'diseno' || e.dest === 'chorro') return null;
      return { id: 'presion', base: { P2: 0 }, llevar: { P2: 50 },
        pregunta: function (rb) { return 'Con el tanque de llegada abierto la bomba tiene que dar ' + hm(rb.hA) + '. Si se cierra y se presuriza a 50 kPa manométricos, ¿cuánto más tiene que dar?'; },
        opciones: ['Lo que valen 50 kPa en metros de líquido', 'Más: también suben las pérdidas', 'Menos: la presión empuja el líquido'],
        instruccion: 'Lleve la presión sobre el tanque de llegada a 50 kPa.',
        cumple: function (st) { return Math.abs(st.P2 - 50) < 0.5; },
        correcta: function (rn, rb) { var d = rn.hA - rb.hA, e = 50000 / rb.rg; return Math.abs(d - e) < 0.05 ? 0 : (d > e ? 1 : 2); },
        explica: function (rn, rb) { var d = rn.hA - rb.hA; return 'La cabeza pasa de ' + hm(rb.hA) + ' a ' + hm(rn.hA) + ': ' + hm(d) + ' más, que es 50 kPa entre ρg. La presión del tanque entra solo en la cabeza estática; las pérdidas dependen del caudal, del largo y de los accesorios, y nada de eso cambió.'; } };
    },
    figuras: [figPerfil('Las líneas de energía', 'Las líneas de energía y piezométrica a lo largo de la línea, con el tubo, el límite de vaporización y el salto de la bomba. En la vista «Puntos», la tabla con cada punto del recorrido.'), CABEZA],
    calculo: function (r) {
      var sc = r.sc, ts = sc.ts, td = sc.td, mn = r.minP, rg = r.rg, pasos = [pasoBalance(r)];
      pasos.push({ titulo: 'Las pérdidas',
        texto: 'Cada tramo pierde en su tubo y en sus accesorios, con su propia cabeza de velocidad: la entrada y los accesorios de la succión con la de la succión, y los de la descarga y la salida con la de la descarga.',
        ec: 'h_f = \\left(f\\frac{L}{D} + \\sum K\\right)\\frac{v^2}{2g}',
        num: 'h_f = \\underbrace{' + kn(ts.hf, 3) + ' + ' + kn(sc.hmS + sc.hent, 3) + '}_{\\text{succión}} + \\underbrace{' + kn(td.hf, 3) + ' + ' + kn(sc.hmD + sc.hexit, 3) + '}_{\\text{descarga}} = ' + kn(sc.hL, 3) + '\\ \\mathrm{m}',
        fuente: r.s.minor === 'Le' ? 'Los accesorios van con longitud equivalente, como pide el control de las pérdidas.' : '',
        libro: L(TUB + 'eq-tub-k', 'Libro, ecuación 10.11') });
      if (mn && !r.noFlow) pasos.push({ titulo: 'Las dos líneas y la presión',
        texto: 'La línea de energía suma la presión, la cota y la cabeza de velocidad; la piezométrica queda una cabeza de velocidad por debajo. La distancia de la piezométrica al tubo es la presión manométrica, y con la atmosférica del sitio da la absoluta. El punto más bajo de la presión es donde el líquido está más cerca de hervir.',
        ec: 'LE = \\frac{p}{\\rho g} + z + \\frac{v^2}{2g} \\qquad LP = LE - \\frac{v^2}{2g} \\qquad p_{abs} = (LP - z)\\,\\rho g + p_{atm}',
        num: 'p_{abs} = (' + kn(mn.hgl, 2) + ' - ' + kp(mn.z, 2) + ') \\times ' + kn(r.P.rho, 1) + ' \\times ' + GK + ' + ' + kn(r.Patm, 1) + '\\ \\mathrm{kPa} = ' + kn(mn.pabs, 1) + '\\ \\mathrm{kPa}',
        res: 'Es el punto ' + dondeMin(r) + '. La presión de vapor del líquido es ' + un(r.P.Pv, 2, 'kPa') + '.',
        libro: L(TUB + 'fig-tub-energia', 'Libro, figura 10.2') });
      pasos.push({ titulo: 'La presión atmosférica del sitio',
        texto: 'Con la atmósfera estándar, la presión baja con la altitud; en Bogotá, a 2600 m, es cerca de tres cuartos de la del nivel del mar.',
        ec: 'p_{atm} = 101{,}325\\,(1 - 2{,}25577\\times10^{-5}\\,h)^{5{,}25588}',
        num: 'p_{atm} = 101{,}325\\,(1 - 2{,}25577\\times10^{-5} \\times ' + kn(r.s.alt, 0) + ')^{5{,}25588} = ' + kn(r.Patm, 2) + '\\ \\mathrm{kPa}',
        fuente: 'Con h en metros sobre el nivel del mar; es la tabla 11.21 del libro, que da 73,7 kPa para Bogotá.',
        libro: L(BOM + 'tbl-patm', 'Libro, tabla 11.21') });
      return { intro: 'El balance de energía mecánica dice cuánta cabeza tiene que dar la bomba; dibujado a lo largo de la línea, dice además dónde se pierde y qué presión queda en cada punto.',
        pasos: pasos,
        libro: [L(TUB + 'sec-tub-energia', 'Sección 10.1, La energía de un líquido que fluye'), L(TUB + 'fig-tub-energia', 'Figura 10.2, las líneas de la línea del caso'), L(TUB + 'exm-tub-perdidas', 'Ejemplo 10.2, las pérdidas de la línea del caso')] };
    }
  };

  /* ---------- 3. El régimen ---------- */
  var REGIMEN = {
    id: 'regimen', titulo: 'El régimen', corto: 'Régimen',
    pregunta: '¿El líquido corre en laminar o en turbulento, y qué le cambia eso al perfil?',
    controles: ['fluid', 'T', 'pMu', 'cMuExp', 'nD'], mas: ['cRho', 'cPv', 'nS', 'lQ'], datos: ['T', 'lQ', 'nD'],
    kpis: function (r) {
      var ts = r.sc.ts, td = r.sc.td;
      return [
        { etiqueta: 'Reynolds en la succión', valor: r.noFlow ? 'sin flujo' : fRe(ts.Re), nota: ts.reg, alerta: ts.reg === 'transición' },
        { etiqueta: 'Reynolds en la descarga', valor: r.noFlow ? 'sin flujo' : fRe(td.Re), nota: td.reg + ' · f = ' + fF(td.f), alerta: td.reg === 'transición' },
        { etiqueta: 'Viscosidad cinemática, ' + nt('ν'), valor: hc(r.P.nu, 2), unidad: 'm²/s', nota: 'μ = ' + fMu(r.P.mu) }
      ];
    },
    veredicto: function (r) {
      var td = r.sc.td;
      if (r.noFlow) return sinFlujo(r);
      if (td.reg === 'transición') return { alerta: true, html: 'La descarga cae en la <b>transición</b> (Re = ' + fRe(td.Re) + '): el factor de fricción es incierto ahí' + (r.s.corr === 'churchill' ? ', y Churchill lo interpola.' : ', y se calcula como turbulento.') };
      if (td.reg === 'laminar') return { alerta: false, html: 'La descarga va en <b>laminar</b> (Re = ' + fRe(td.Re) + '): el perfil es una parábola y el centro corre al doble de la media.' };
      return { alerta: false, html: 'La descarga va en <b>turbulento</b> (Re = ' + fRe(td.Re) + '): los remolinos aplanan el perfil y la rugosidad empieza a contar.' };
    },
    prediccion: function (e) {
      if (e.mode !== 'diseno') return null;
      return { id: 'glicerina', base: { fluid: 'agua' }, llevar: { fluid: 'glicerina' },
        pregunta: function (rb) { return 'Con agua, el tubo de la descarga pierde ' + hm(rb.sc.td.hf) + '. Con glicerina, a la misma temperatura y el mismo caudal, ¿cuánto pierde?'; },
        opciones: ['Menos que con agua', 'Un poco más', 'Varias veces más'],
        instruccion: 'Escoja la glicerina en el control del líquido.',
        cumple: function (st) { return st.fluid === 'glicerina'; },
        correcta: function (rn, rb) { var q = rn.sc.td.hf / rb.sc.td.hf; return q < 1 ? 0 : (q < 2 ? 1 : 2); },
        explica: function (rn, rb) { return 'La glicerina es ' + num(rn.P.mu / rb.P.mu, 0) + ' veces más viscosa: Re cae de ' + fRe(rb.sc.td.Re) + ' a ' + fRe(rn.sc.td.Re) + ' y el flujo pasa a ' + rn.sc.td.reg + '. f sube de ' + fF(rb.sc.td.f) + ' a ' + fF(rn.sc.td.f) + ', y el tubo pierde ' + hm(rn.sc.td.hf) + ', ' + num(rn.sc.td.hf / rb.sc.td.hf, 0) + ' veces más.'; } };
    },
    figuras: [PERFILES, LIQUIDO],
    calculo: function (r) {
      var td = r.sc.td, ts = r.sc.ts, P = r.P, fl = r.fl, T = r.T, pasos = [];
      pasos.push({ titulo: 'El número de Reynolds',
        texto: 'Reynolds compara la inercia del líquido con su viscosidad. Se calcula en cada tramo con su velocidad y su diámetro interno.',
        ec: '\\mathrm{Re} = \\frac{\\rho\\,v\\,D}{\\mu}',
        num: '\\mathrm{Re}_d = \\frac{' + kn(P.rho, 1) + ' \\times ' + kn(td.v, 3) + ' \\times ' + kn(r.pD.D, 4) + '}{' + kc(P.mu, 3) + '} = ' + kRe(td.Re) + ' \\\\ \\mathrm{Re}_s = ' + kRe(ts.Re),
        libro: L(TUB + 'eq-tub-re', 'Libro, ecuación 10.2') });
      pasos.push({ titulo: 'El régimen',
        texto: 'Por debajo de 2100 el flujo es laminar y por encima de 4000, turbulento. En medio, la transición: Colebrook, Haaland y Swamee y Jain dan ahí el factor de fricción turbulento, que es el del lado seguro; Churchill vale en los tres regímenes. En laminar, los accesorios que el libro trae con su K laminar lo usan.',
        ec: '\\mathrm{Re} \\le 2100:\\ \\text{laminar} \\qquad 2100 < \\mathrm{Re} < 4000:\\ \\text{transición} \\qquad \\mathrm{Re} \\ge 4000:\\ \\text{turbulento}',
        res: 'La succión va en ' + ts.reg + ' y la descarga en ' + td.reg + '.',
        libro: L(TUB + 'sec-tub-regimen', 'Libro, sección 10.2') });
      if (fl.id === 'agua') pasos.push({ titulo: 'Las propiedades del agua',
        texto: 'El agua sale de las tablas del libro: IAPWS‑95 para la densidad y la presión de vapor, e IAPWS 2008 para la viscosidad, del líquido saturado, cada grado entre 0 y 100 °C. Entre dos grados se interpola la densidad y el logaritmo de las otras dos.',
        num: 'T = ' + kn(T, 1) + '\\ \\mathrm{°C}:\\quad \\rho = ' + kn(P.rho, 2) + '\\ \\mathrm{kg/m^3},\\quad \\mu = ' + kc(P.mu, 4) + '\\ \\mathrm{Pa\\cdot s},\\quad p_v = ' + kn(P.Pv, 3) + '\\ \\mathrm{kPa}',
        fuente: 'Las tablas son las que el libro escribe con el paquete iapws 1.5.4; a 25 °C dan 997,0 kg/m³, 0,890 mPa·s y 3,17 kPa, los de la tabla 10.1.',
        libro: L(BOM + 'tbl-pvapor', 'Libro, tabla 11.19') });
      else pasos.push({ titulo: 'Las propiedades del líquido',
        texto: 'Cada líquido trae sus correlaciones con la temperatura. Las de este son: ' + esc(fl.src) + '.',
        num: '\\rho = ' + kn(P.rho, 1) + '\\ \\mathrm{kg/m^3},\\quad \\mu = ' + kc(P.mu, 3) + '\\ \\mathrm{Pa\\cdot s},\\quad \\nu = ' + kc(P.nu, 3) + '\\ \\mathrm{m^2/s}',
        fuente: fl.id === 'aceite' ? 'El libro toma para el aceite ISO VG 32 a 20 °C 86 cSt y 857 kg/m³ (ejemplo 10.7).' : '' });
      return { intro: 'El régimen decide cómo se calcula todo lo demás: el factor de fricción, los K de los accesorios y la forma de la curva del sistema. Sale del número de Reynolds de cada tramo.',
        pasos: pasos,
        libro: [L(TUB + 'sec-tub-regimen', 'Sección 10.2, Flujo laminar y turbulento'), L(TUB + 'fig-tub-perfiles', 'Figura 10.3, los dos perfiles'), L(TUB + 'exm-tub-aceite', 'Ejemplo 10.7, la descarga del caso con aceite')] };
    }
  };

  /* ---------- 4. El factor de fricción ---------- */
  function ecF(r, t) {
    var corr = r.s.corr, rr = t === r.sc.td ? r.pD.rr : r.pS.rr;
    if (corr === 'churchill') return { ec: '\\begin{gathered} f = 8\\left[\\left(\\frac{8}{\\mathrm{Re}}\\right)^{12} + \\frac{1}{(A + B)^{3/2}}\\right]^{1/12} \\\\ A = \\left[2{,}457\\,\\ln\\frac{1}{(7/\\mathrm{Re})^{0{,}9} + 0{,}27\\,\\varepsilon/D}\\right]^{16},\\quad B = \\left(\\frac{37\\,530}{\\mathrm{Re}}\\right)^{16} \\end{gathered}',
      num: '\\mathrm{Re} = ' + kRe(t.Re) + ',\\quad \\varepsilon/D = ' + kc(rr, 3) + ' \\Rightarrow f = ' + kn(t.f, 5), libro: L(TUB + 'eq-tub-churchill', 'Libro, ecuación 10.24') };
    if (t.reg === 'laminar') return { ec: 'f = \\frac{64}{\\mathrm{Re}}', num: 'f = \\frac{64}{' + kn(t.Re, 0) + '} = ' + kn(t.f, 4), libro: L(TUB + 'eq-tub-laminar', 'Libro, ecuación 10.7') };
    if (corr === 'colebrook') return { ec: '\\frac{1}{\\sqrt f} = -2{,}0\\,\\log\\left(\\frac{\\varepsilon/D}{3{,}7} + \\frac{2{,}51}{\\mathrm{Re}\\,\\sqrt f}\\right)', num: '\\frac{1}{\\sqrt f} = -2{,}0\\,\\log\\left(\\frac{' + kc(rr, 3) + '}{3{,}7} + \\frac{2{,}51}{' + kRe(t.Re) + '\\,\\sqrt f}\\right) \\Rightarrow f = ' + kn(t.f, 5), libro: L(TUB + 'eq-tub-colebrook', 'Libro, ecuación 10.8') };
    if (corr === 'haaland') return { ec: '\\frac{1}{\\sqrt f} = -1{,}8\\,\\log\\left[\\frac{6{,}9}{\\mathrm{Re}} + \\left(\\frac{\\varepsilon/D}{3{,}7}\\right)^{1{,}11}\\right]', num: '\\frac{1}{\\sqrt f} = -1{,}8\\,\\log\\left[\\frac{6{,}9}{' + kRe(t.Re) + '} + \\left(\\frac{' + kc(rr, 3) + '}{3{,}7}\\right)^{1{,}11}\\right] \\Rightarrow f = ' + kn(t.f, 5), libro: L(TUB + 'eq-tub-haaland', 'Libro, ecuación 10.9') };
    return { ec: 'f = \\frac{0{,}25}{\\left[\\log\\left(\\frac{\\varepsilon/D}{3{,}7} + \\frac{5{,}74}{\\mathrm{Re}^{0{,}9}}\\right)\\right]^2}', num: 'f = \\frac{0{,}25}{\\left[\\log\\left(\\frac{' + kc(rr, 3) + '}{3{,}7} + \\frac{5{,}74}{(' + kRe(t.Re) + ')^{0{,}9}}\\right)\\right]^2} = ' + kn(t.f, 5), libro: null };
  }
  var FRICCION = {
    id: 'friccion', titulo: 'El factor de fricción', corto: 'Fricción',
    pregunta: '¿Cuánto vale el factor de fricción de cada tramo y cuánto cambia con la correlación?',
    controles: ['corr', 'mat', 'sch'], mas: ['nD', 'nS', 'Ld', 'Ls', 'lQ'], datos: ['lQ', 'nD', 'mat'],
    kpis: function (r) {
      var ts = r.sc.ts, td = r.sc.td;
      return [
        { etiqueta: nt('f') + ' en la descarga', valor: fF(td.f), nota: 'Re ' + fRe(td.Re) + ' · ε/D ' + hc(r.pD.rr, 2) },
        { etiqueta: nt('f') + ' en la succión', valor: fF(ts.f), nota: 'Re ' + fRe(ts.Re) + ' · ε/D ' + hc(r.pS.rr, 2) },
        { etiqueta: 'Pérdida en los tubos', valor: num(tubos(r), 2), unidad: 'm', nota: 'descarga ' + hm(td.hf) + ' · succión ' + hm(ts.hf) }
      ];
    },
    veredicto: function (r) {
      var td = r.sc.td;
      if (r.noFlow) return sinFlujo(r);
      if (td.reg === 'laminar') return { alerta: false, html: 'En laminar <b>f = ' + fF(td.f) + '</b>, que es 64/Re: la rugosidad no cuenta y la correlación no importa.' };
      if (r.s.corr === 'swamee' && (td.Re < 1e4 || td.Re > 1e8)) return { alerta: true, html: 'Swamee y Jain se usa fuera de su rango (Re = ' + fRe(td.Re) + '): <b>f = ' + fF(td.f) + '</b> puede apartarse de Colebrook.' };
      return { alerta: false, html: 'Con ' + NOM_CORR[r.s.corr] + ', la descarga tiene <b>f = ' + fF(td.f) + '</b>, y sus ' + un(r.geo.LdE, 0, 'm') + ' de tubo pierden ' + hm(td.hf) + '.' };
    },
    prediccion: function (e) {
      if (e.mode !== 'diseno') return null;
      return { id: 'pvc', base: { mat: 'acero' }, llevar: { mat: 'pvc' },
        pregunta: function (rb) { return 'En acero comercial los tubos de la línea pierden ' + hm(tubos(rb)) + '. En PVC, con el mismo diámetro y el mismo caudal, ¿cuánto pierden?'; },
        opciones: ['Casi lo mismo', 'Entre 10 y 40 % menos', 'La mitad o menos'],
        instruccion: 'Escoja el PVC en el material del tubo.',
        cumple: function (st) { return st.mat === 'pvc'; },
        correcta: function (rn, rb) { var q = 1 - tubos(rn) / tubos(rb); return q < 0.1 ? 0 : (q < 0.4 ? 1 : 2); },
        explica: function (rn, rb) { return 'f baja de ' + fF(rb.sc.td.f) + ' a ' + fF(rn.sc.td.f) + ' en la descarga: el PVC es casi liso, pero en turbulento f no cae a cero, porque queda la viscosidad. Los tubos pierden ' + hm(tubos(rn)) + ', ' + pct(1 - tubos(rn) / tubos(rb)) + ' menos.'; } };
    },
    figuras: [MOODY, CORRS],
    calculo: function (r) {
      var td = r.sc.td, ts = r.sc.ts, m = r.mat, ef = ecF(r, td), pasos = [];
      pasos.push({ titulo: 'La rugosidad relativa',
        texto: 'El factor de fricción turbulento depende de Reynolds y de la rugosidad del tubo dividida por su diámetro.',
        ec: '\\frac{\\varepsilon}{D}',
        num: '\\frac{\\varepsilon}{D_d} = \\frac{' + kn(m.eps, 4) + '}{' + kn(r.pD.D * 1000, 2) + '} = ' + kc(r.pD.rr, 3) + ' \\qquad \\frac{\\varepsilon}{D_s} = ' + kc(r.pS.rr, 3),
        fuente: 'La rugosidad del material, ' + m.name.toLowerCase() + ', ' + un(m.eps, 4, 'mm') + ', es la de la tabla 10.6 del libro; para el plástico, el vidrio y el inoxidable estirados, que la tabla da entre 0,0015 y 0,002 mm, el simulador usa el extremo bajo.',
        libro: L(TUB + 'tbl-tub-rugosidad', 'Libro, tabla 10.6') });
      pasos.push({ titulo: td.reg === 'laminar' ? 'El factor de fricción laminar' : 'El factor de fricción con ' + NOM_CORR[r.s.corr],
        texto: r.s.corr === 'churchill' ? 'Churchill es explícita y vale en los tres regímenes: en laminar tiende a 64/Re y en turbulento a Colebrook.' : (td.reg === 'laminar' ? 'En laminar el factor sale de la ecuación de Hagen y Poiseuille y no depende de la rugosidad.' : (r.s.corr === 'colebrook' ? 'Colebrook es implícita: el simulador la itera desde f = 0,02 hasta que dos sustituciones seguidas se apartan menos de una millonésima.' : 'Es una correlación explícita: da f sin iterar.')),
        ec: ef.ec, num: ef.num,
        fuente: td.reg !== 'laminar' && r.s.corr === 'swamee' ? 'Swamee y Jain (1976) es del simulador: el libro trae Colebrook, Haaland, Churchill y Blasius.' : 'El f es el de Darcy, cuatro veces el de Fanning.',
        libro: ef.libro });
      pasos.push({ titulo: 'La pérdida en el tubo',
        texto: 'Con el factor de fricción, la ecuación de Darcy y Weisbach da la pérdida del tramo recto.',
        ec: 'h_f = f\\,\\frac{L}{D}\\,\\frac{v^2}{2g}',
        num: 'h_{f,d} = ' + kn(td.f, 4) + ' \\times \\frac{' + kn(r.geo.LdE, 1) + '}{' + kn(r.pD.D, 4) + '} \\times ' + kn(td.vh, 3) + ' = ' + kn(td.hf, 3) + '\\ \\mathrm{m} \\\\ h_{f,s} = ' + kn(ts.f, 4) + ' \\times \\frac{' + kn(r.geo.LsE, 1) + '}{' + kn(r.pS.D, 4) + '} \\times ' + kn(ts.vh, 3) + ' = ' + kn(ts.hf, 3) + '\\ \\mathrm{m}',
        libro: L(TUB + 'eq-tub-darcy', 'Libro, ecuación 10.6') });
      return { intro: 'La pérdida de un tubo recto es proporcional a su factor de fricción. El cálculo saca la rugosidad relativa, el factor con la correlación escogida y la pérdida de cada tramo.',
        pasos: pasos,
        libro: [L(TUB + 'sec-tub-friccion', 'Sección 10.3, El factor de fricción'), L(TUB + 'exm-tub-friccion', 'Ejemplo 10.1, el factor de fricción de la descarga del caso'), L(TUB + 'fig-tub-moody', 'Figura 10.4, el diagrama de Moody')] };
    }
  };

  /* ---------- 5. Accesorios y válvulas ---------- */
  var ACCESORIOS = {
    id: 'accesorios', titulo: 'Accesorios y válvulas', corto: 'Accesorios',
    pregunta: '¿Cuánto se llevan los codos y las válvulas frente a los tubos?',
    controles: ['minor', 'od_compuerta', 'fd_globo', 'od_globo'],
    mas: ACC_D.filter(function (k) { return k !== 'fd_globo'; }).concat(['od_bola', 'od_diafragma', 'brida', 'ent', 'dest']), datos: ['minor', 'od_compuerta', 'od_globo'],
    kpis: function (r) {
      var t = tubos(r), m = r.sc.hL - t;
      return [
        { etiqueta: 'En los tubos', valor: num(t, 2), unidad: 'm', nota: 'fricción en los tramos rectos' },
        { etiqueta: 'En los accesorios', valor: num(m, 2), unidad: 'm', nota: 'con la entrada y la salida' },
        { etiqueta: 'Parte de los accesorios', valor: num(100 * m / Math.max(1e-9, r.sc.hL), 0), unidad: '%', nota: 'de ' + hm(r.sc.hL) + ' de pérdidas' }
      ];
    },
    veredicto: function (r) {
      if (r.noFlow) return sinFlujo(r);
      var f = filasPerdidas(r).filter(function (q) { return !/^Tubo/.test(q.nm); }).sort(function (a, b) { return (r.s.minor === 'Le' ? b.hLe - a.hLe : b.hK - a.hK); })[0];
      var m = r.sc.hL - tubos(r);
      var nom = f ? ({ entrada: 'la entrada', salida: 'la salida' }[f.id] || (f.n > 1 ? (FEM[f.id] ? 'las ' : 'los ') + f.n + ' ' + NOM_ACC[f.id].toLowerCase() : (FEM[f.id] ? 'la ' : 'el ') + FSHORT[f.id]) + ' de la ' + f.tr) : '';
      return { alerta: false, html: 'Los accesorios se llevan <b>' + pct(m / Math.max(1e-9, r.sc.hL)) + '</b> de las pérdidas' + (f ? '; lo que más pierde: ' + nom + ', ' + hm(r.s.minor === 'Le' ? f.hLe : f.hK) + '.' : '.') };
    },
    prediccion: function (e) {
      if (e.mode !== 'diseno' || !(e.fd_compuerta > 0)) return null;
      return { id: 'compuerta', base: { od_compuerta: 100 }, llevar: { od_compuerta: 25 },
        pregunta: function (rb) { return 'Con la compuerta de la descarga abierta, la línea pide ' + hm(rb.hA) + '. Si se cierra hasta un cuarto de su apertura, ¿cuánto más pide?'; },
        opciones: ['Menos de 1 m', 'Entre 1 y 5 m', 'Más de 5 m'],
        instruccion: 'Lleve la apertura de la compuerta a ¼.',
        cumple: function (st) { return st.od_compuerta === 25; },
        correcta: function (rn, rb) { var d = rn.hA - rb.hA; return d < 1 ? 0 : (d <= 5 ? 1 : 2); },
        explica: function (rn, rb) { return 'El K de la compuerta pasa de ' + nK(kCompuerta(rb)) + ' a ' + nK(kCompuerta(rn)) + ' (tabla 13.3), y la cabeza de velocidad de la descarga es ' + un(rb.sc.td.vh, 3, 'm') + ': la compuerta sola se lleva ' + hm(rn.hA - rb.hA) + ' más, y la línea pide ' + hm(rn.hA) + '. Una válvula a medio cerrar puede pesar más que todo un tubo.'; } };
    },
    figuras: [APORTE, DESGLOSE],
    calculo: function (r) {
      var sc = r.sc, ts = sc.ts, td = sc.td, pasos = [];
      pasos.push({ titulo: 'La pérdida de los accesorios',
        texto: 'Cada accesorio quita un múltiplo de la cabeza de velocidad del tubo en que está. Se suman por tramos: en la succión la entrada y sus accesorios, en la descarga sus accesorios y la salida.',
        ec: 'h_m = \\sum K\\,\\frac{v^2}{2g}',
        num: 'h_{m,s} = (' + kn(r.C.Kent, 2) + ' + ' + kn(ts.sumK, 2) + ') \\times ' + kn(ts.vh, 3) + ' = ' + kn(sc.hent + ts.hmK, 3) + '\\ \\mathrm{m} \\\\ h_{m,d} = (' + kn(td.sumK, 2) + (r.s.dest === 'chorro' ? '' : ' + ' + kn(td.alpha, 0)) + ') \\times ' + kn(td.vh, 3) + ' = ' + kn(td.hmK + sc.hexit, 3) + '\\ \\mathrm{m}',
        fuente: 'Los K son los de la tabla 10.2 del libro, un K por accesorio: el codo estándar 0,75, la compuerta 0,17, la globo 6,0 y la retención 2,0.' + (td.reg === 'laminar' || ts.reg === 'laminar' ? ' En laminar, el codo estándar, la compuerta, la globo y la retención llevan los K del libro a Re = 1000: 0,9, 1,2, 11 y 4.' : ''),
        libro: L(TUB + 'tbl-tub-k', 'Libro, ecuación 10.11, y tabla 10.2') });
      if (sc.hbD > 0 || sc.hbS > 0) pasos.push({ titulo: 'Las bridas de la bomba',
        texto: 'La bomba del caso tiene la succión de 3 in y la descarga de 2 in. Entre la brida de descarga y el tubo de la descarga hay un cambio brusco de diámetro: si el tubo es mayor, el chorro de la brida se abre y pierde con Borda, sobre la velocidad de la brida; si es menor, la contracción pierde sobre la del tubo.',
        ec: 'h = \\left(1 - \\frac{A_1}{A_2}\\right)^2\\frac{v_1^2}{2g}',
        num: sc.br.d.tipo === 'ampliación' ? 'h = \\left(1 - \\frac{' + kn(sc.br.d.D * 1000, 1) + '^2}{' + kn(r.pD.D * 1000, 2) + '^2}\\right)^2 \\times \\frac{' + kn(r.Q / (Math.PI * sc.br.d.D * sc.br.d.D / 4), 3) + '^2}{2 \\times ' + GK + '} = ' + kn(sc.hbD, 4) + '\\ \\mathrm{m}' : 'h_{brida} = ' + kn(sc.hbD + sc.hbS, 4) + '\\ \\mathrm{m}',
        fuente: sc.br.d.tipo === 'ampliación' ? 'Es la ampliación de la línea del caso del libro: 0,047 m a 25 m³/h.' : 'La contracción brusca, K = 0,5(1 − A₂/A₁), es la de la sección 10.4 del libro.',
        libro: L(TUB + 'eq-tub-borda', 'Libro, ecuación 10.12') });
      pasos.push({ titulo: 'La longitud equivalente',
        texto: 'La otra manera de contar un accesorio es el largo de tubo recto que perdería lo mismo. Como lleva el factor de fricción, cambia con Reynolds; los K no.',
        ec: 'h_m = f\\,\\frac{L_e}{D}\\,\\frac{v^2}{2g}',
        num: 'h_{m,s} = ' + kn(ts.f, 4) + ' \\times ' + kn(ts.sumLeD, 0) + ' \\times ' + kn(ts.vh, 3) + ' = ' + kn(ts.hmLe, 3) + '\\ \\mathrm{m} \\\\ h_{m,d} = ' + kn(td.f, 4) + ' \\times ' + kn(td.sumLeD, 0) + ' \\times ' + kn(td.vh, 3) + ' = ' + kn(td.hmLe, 3) + '\\ \\mathrm{m}',
        res: 'La entrada y la salida van con K en los dos métodos. El simulador usa ' + (r.s.minor === 'Le' ? 'la longitud equivalente.' : 'los K.'),
        fuente: 'Las L<sub>e</sub>/D son de Crane TP‑410 y son del simulador: el libro cuenta los accesorios con K.',
        libro: L(TUB + 'sec-tub-accesorios', 'Libro, sección 10.4') });
      pasos.push({ titulo: 'Las válvulas a medio abrir',
        texto: 'La pérdida de una válvula crece mucho más rápido de lo que se cierra. La compuerta y la diafragma tienen un K por apertura; la globo de regulación sigue una característica lineal, con K = 6,0 abierta.',
        ec: 'K_{globo} = \\frac{6{,}0}{x^2}',
        num: 'K_{compuerta} = 0{,}17,\\ 0{,}9,\\ 4{,}5\\ \\text{y}\\ 24\\ \\text{abierta, a } \\tfrac34,\\ \\tfrac12\\ \\text{y } \\tfrac14' + (r.s.fit.d.globo > 0 ? ' \\\\ K_{globo} = \\frac{6{,}0}{' + kn(r.s.op.d.globo / 100, 2) + '^2} = ' + kn(6 / Math.pow(Math.max(0.05, r.s.op.d.globo / 100), 2), 1) : ''),
        fuente: 'Los K de la compuerta y de la diafragma por apertura son los de la tabla 13.3 del libro, de los ensayos de Lansford. La característica de la globo es del simulador.',
        libro: L(VAL + 'tbl-val-k', 'Libro, tabla 13.3') });
      pasos.push({ titulo: 'La entrada y la salida',
        texto: 'En la salida a un tanque se pierde toda la energía cinética del chorro: α cabezas de velocidad, 1 en turbulento y 2 en laminar. La entrada pierde según su forma: 0,5 con el canto vivo y 0,05 bien redondeada.',
        ec: 'h_{salida} = \\alpha\\,\\frac{v_d^2}{2g} \\qquad h_{entrada} = K_e\\,\\frac{v_s^2}{2g}',
        num: 'h_{salida} = ' + kn(td.alpha, 0) + ' \\times ' + kn(td.vh, 3) + ' = ' + kn(sc.hexit, 3) + '\\ \\mathrm{m} \\qquad h_{entrada} = ' + kn(r.C.Kent, 2) + ' \\times ' + kn(ts.vh, 3) + ' = ' + kn(sc.hent, 3) + '\\ \\mathrm{m}',
        res: r.s.dest === 'chorro' ? 'Con chorro libre no hay pérdida de salida: la energía cinética queda en el balance.' : '',
        libro: L(TUB + 'eq-tub-borda', 'Libro, sección 10.4 y ecuación 10.12') });
      return { intro: 'Los codos, las válvulas, la entrada y la salida pierden cada uno un múltiplo de la cabeza de velocidad. En una línea corta con muchos accesorios pueden pesar más que los tubos.',
        pasos: pasos,
        libro: [L(TUB + 'sec-tub-accesorios', 'Sección 10.4, Accesorios y válvulas'), L(TUB + 'tbl-tub-k', 'Tabla 10.2, los coeficientes de pérdida'), L(VAL + 'sec-val-manuales', 'Sección 13.2, Las válvulas manuales')] };
    }
  };

  function kCompuerta(r) { var o = r.C.fitD.filter(function (f) { return f.ft.id === 'compuerta'; })[0]; return o ? M.Kde(o, r.sc.td) : 0; }

  /* ---------- 6. El diámetro de la descarga ---------- */
  var DIAMETRO = {
    id: 'diametro', titulo: 'El diámetro', corto: 'Diámetro',
    pregunta: '¿Qué diámetro de descarga deja la velocidad en su intervalo sin pedirle de más a la bomba?',
    controles: ['nD', 'nS', 'sch'], mas: ['Ld', 'Ls', 'mat', 'lQ'], datos: ['nD', 'nS', 'lQ'],
    kpis: function (r) {
      var g = vRango(r), ts = r.sc.ts, td = r.sc.td, sw = r.sweep, ok = sw.filter(function (q) { return q.v <= g.hi; })[0];
      return [
        { etiqueta: 'Velocidad en la descarga', valor: num(td.v, 2), unidad: 'm/s', nota: 'de partida, entre ' + num(g.lo, g.lo < 1 ? 2 : 1) + ' y ' + un(g.hi, 1, 'm/s'), alerta: vMal(r) },
        { etiqueta: 'Velocidad en la succión', valor: num(ts.v, 2), unidad: 'm/s', nota: 'de partida, entre ' + num(g.sLo, g.sLo < 1 ? 2 : 1) + ' y ' + un(g.sMax, 1, 'm/s'), alerta: !r.noFlow && modo(r) !== 'gravedad' && ts.v > g.sMax },
        { etiqueta: 'Cabeza con este diámetro', valor: num(sw[r.s.nD].H, 1), unidad: 'm', nota: un(sw[r.s.nD].E, 0, 'kWh') + ' al año en la fricción de la descarga' }
      ];
    },
    veredicto: function (r) {
      var g = vRango(r), td = r.sc.td, sw = r.sweep, ok = sw.filter(function (q) { return q.v <= g.hi; })[0];
      if (r.noFlow) return sinFlujo(r);
      if (td.v > g.hi) return { alerta: true, html: 'A <b>' + un(td.v, 2, 'm/s') + '</b> la descarga pasa de los ' + un(g.hi, 1, 'm/s') + ' de la tabla 10.9' + (ok ? ': con NPS ' + ok.nps + ' la línea pediría ' + hm(ok.H) + ' en vez de ' + hm(sw[r.s.nD].H) + '.' : '.') };
      if (td.v < g.lo) return { alerta: true, html: 'A <b>' + un(td.v, 2, 'm/s') + '</b> la descarga quedó grande: cuesta más tubo del que la cabeza ahorra' + (td.v < 0.3 ? ', y los sólidos pueden asentarse.' : '.') };
      return { alerta: false, html: 'Con NPS ' + r.pD.nps + ' la descarga va a <b>' + un(td.v, 2, 'm/s') + '</b>, dentro del intervalo; la línea pide ' + hm(sw[r.s.nD].H) + ' al caudal del proceso.' };
    },
    prediccion: function (e) {
      if (e.mode === 'gravedad') return null;
      return { id: 'diam', base: { nD: 5 }, llevar: { nD: 6 },
        pregunta: function (rb) { return 'Con la descarga de 2 in la línea pide ' + hm(rb.scd.H) + ' al caudal del proceso. Con una de 2½ in, ¿cuánto baja la cabeza?'; },
        opciones: ['Menos del 10 %', 'Entre 10 y 40 %', 'Más del 40 %'],
        instruccion: 'Lleve el diámetro de la descarga a NPS 2½.',
        cumple: function (st) { return st.nD === 6; },
        correcta: function (rn, rb) { var q = 1 - rn.scd.H / rb.scd.H; return q < 0.1 ? 0 : (q <= 0.4 ? 1 : 2); },
        explica: function (rn, rb) { return 'La velocidad baja de ' + un(rb.scd.td.v, 2, 'm/s') + ' a ' + un(rn.scd.td.v, 2, 'm/s') + ' y la pérdida de la descarga de ' + hm(rb.scd.td.hf + rb.scd.hmD + rb.scd.hexit) + ' a ' + hm(rn.scd.td.hf + rn.scd.hmD + rn.scd.hexit) + ': a caudal fijo cae casi con la quinta potencia del diámetro. La cabeza total baja ' + pct(1 - rn.scd.H / rb.scd.H) + ', porque la estática no cambia. Es el ejemplo 10.4 del libro.'; } };
    },
    figuras: [BARRIDO, TRAMOS],
    calculo: function (r) {
      var g = vRango(r), sw = r.sweep, nD = r.s.nD, cur = sw[nD], up = sw[Math.min(sw.length - 1, nD + 1)], pasos = [];
      pasos.push({ titulo: 'La velocidad de diseño',
        texto: 'El diámetro empieza por una velocidad razonable: muy alta gasta energía y hace ruido; muy baja cuesta tubo y deja asentar los sólidos.',
        ec: 'v = \\frac{4\\,Q}{\\pi D^2}',
        num: 'v_d = \\frac{4 \\times ' + kn(r.Qd, 5) + '}{\\pi \\times ' + kn(cur.D, 4) + '^2} = ' + kn(cur.v, 2) + '\\ \\mathrm{m/s}',
        fuente: 'Para los líquidos ' + (g.visc ? 'viscosos' : 'poco viscosos') + ', la tabla 10.9 del libro empieza entre ' + num(g.lo, g.lo < 1 ? 2 : 1) + ' y ' + un(g.hi, 1, 'm/s') + ' en la descarga y entre ' + num(g.sLo, g.sLo < 1 ? 2 : 1) + ' y ' + un(g.sMax, 1, 'm/s') + ' en la succión. Llamar viscoso a lo que pasa de 10 mPa·s es del simulador.',
        libro: L(TUB + 'tbl-tub-velocidades', 'Libro, tabla 10.9') });
      pasos.push({ titulo: 'La cabeza con cada diámetro',
        texto: 'Con el mismo caudal, cada diámetro de la descarga da otra velocidad, otro Reynolds, otro f y otra pérdida; la cabeza estática no cambia. La gráfica repite la cuenta para los catorce tamaños.',
        ec: 'H(D) = H_{est} + h_{f,s} + \\left(f\\frac{L_d}{D} + \\sum K_d\\right)\\frac{v_d^2}{2g}',
        num: 'H(' + npsK(cur.nps) + ') = ' + kn(cur.H, 2) + '\\ \\mathrm{m} \\qquad H(' + npsK(up.nps) + ') = ' + kn(up.H, 2) + '\\ \\mathrm{m}',
        libro: L(TUB + 'exm-tub-diametro', 'Libro, ejemplo 10.4') });
      pasos.push({ titulo: 'La energía de la fricción',
        texto: 'Lo que la descarga pierde en fricción lo paga el eje de la bomba. Con su eficiencia y las horas del año, el ahorro de un diámetro mayor se pone en kilovatios hora y se compara con lo que cuesta el tubo.',
        ec: 'P_f = \\frac{\\rho\\,g\\,Q\\,h_{f,d}}{\\eta} \\qquad E = P_f \\times 8000\\ \\mathrm{h}',
        num: 'P_f = \\frac{' + kn(r.P.rho, 1) + ' \\times ' + GK + ' \\times ' + kn(r.Qd, 5) + ' \\times ' + kn(cur.hf, 3) + '}{' + kn(r.etaE, 3) + '} = ' + kn(cur.Pf, 3) + '\\ \\mathrm{kW} \\qquad E = ' + kn(cur.E, 0) + '\\ \\mathrm{kWh}',
        res: 'Con NPS ' + up.nps + ' serían ' + un(up.E, 0, 'kWh') + ' al año.',
        fuente: 'La eficiencia es ' + (modo(r) === 'operacion' ? 'la de la bomba dada en el caudal del proceso' : 'la supuesta de la bomba') + '; el libro usa 72,3 %, la de la bomba del caso a 25 m³/h, y 8000 h al año.',
        libro: L(TUB + 'eq-tub-potencia-friccion', 'Libro, ecuación 10.14') });
      pasos.push({ titulo: 'El tubo comercial',
        texto: 'El diámetro nominal no es una medida real: lo fijo es el diámetro exterior, y la cédula fija la pared y con ella el diámetro interno.',
        num: npsK(r.pD.nps) + '\\text{, cédula ' + r.s.sch + '}:\\ D = ' + kn(r.pD.D * 1000, 2) + '\\ \\mathrm{mm} \\qquad ' + npsK(r.pS.nps) + ':\\ D = ' + kn(r.pS.D * 1000, 2) + '\\ \\mathrm{mm}',
        fuente: 'Diámetros de ASME B36.10M; el PVC va con las mismas medidas.',
        libro: L(TUB + 'tbl-tub-tubos', 'Libro, tabla 10.11') });
      return { intro: 'Un diámetro más grande pierde menos y cuesta más. El cálculo revisa la velocidad del diámetro escogido y la cabeza que pide la línea con cada tamaño comercial.',
        pasos: pasos,
        libro: [L(TUB + 'sec-tub-diametro', 'Sección 10.6, El diámetro de la línea'), L(TUB + 'exm-tub-diametro', 'Ejemplo 10.4, el diámetro de la descarga del caso'), L(TUB + 'tbl-tub-velocidades', 'Tabla 10.9, las velocidades de diseño')] };
    }
  };

  /* ---------- 7. La curva del sistema ---------- */
  var CURVA = {
    id: 'curva', titulo: 'La curva del sistema', corto: 'Curva', capitulo: ['11', 'bombas.html'],
    pregunta: '¿Dónde se cruzan la curva de la línea y la de la bomba?',
    controles: ['mode', 'lQ', 'eta', 'bomba', 'D'], mas: ['N', 'qB', 'hB', 'eB', 'pArr', 'z2', 'P2', 'z1', 'imotor', 'aire', 'FS'], datos: ['lQ', 'D', 'N'],
    kpis: function (r) {
      var m = modo(r), x = m === 'operacion' && !r.noFlow ? r.x : null;
      return [
        { etiqueta: 'Caudal', valor: r.noFlow ? '0' : fQ(r.Q), unidad: 'm³/h', nota: { diseno: 'lo pide el proceso', operacion: 'el cruce', gravedad: 'donde la línea pide 0 m' }[m] },
        { etiqueta: 'Cabeza', valor: r.noFlow ? 'sin dato' : num(m === 'gravedad' ? 0 : r.hA, 1), unidad: 'm', nota: 'estática ' + hm(r.H0sys), alerta: r.noFlow },
        { etiqueta: 'Eficiencia', valor: m === 'gravedad' ? 'sin bomba' : num(100 * r.eta, m === 'operacion' ? 1 : 0), unidad: m === 'gravedad' ? '' : '%', nota: m === 'diseno' ? 'supuesta' : (x != null ? 'al ' + pct(x) + ' del caudal de máxima eficiencia' : ''), alerta: x != null && (x < 0.7 || x > 1.1) }
      ];
    },
    veredicto: function (r) {
      var m = modo(r);
      if (r.noFlow) return sinFlujo(r);
      if (m === 'diseno') return { alerta: false, html: 'La línea pide <b>' + hm(r.hA) + ' a ' + Qu(r.Q) + '</b>: con ese par se escoge la bomba.' };
      if (m === 'gravedad') return { alerta: false, html: 'Sin bomba, el caudal es el del cruce con H = 0: <b>' + Qu(r.Q) + '</b>.' };
      var x = r.x;
      if (x < 0.7 || x > 1.1) return { alerta: true, html: 'El cruce cae en ' + Qu(r.Q) + ', al <b>' + pct(x) + '</b> del caudal de máxima eficiencia: fuera de la ventana, entre el 70 y el 110 %.' };
      return { alerta: false, html: 'El cruce cae en <b>' + Qu(r.Q) + ' a ' + hm(r.hA) + '</b>, al ' + pct(x) + ' del caudal de máxima eficiencia.' };
    },
    prediccion: { base: { mode: 'operacion', N: 100 }, llevar: { mode: 'operacion', N: 90 },
      pregunta: function (rb) { return rb.noFlow ? 'A toda velocidad esta bomba no vence la línea. Al 90 %, ¿pasa algo?' : 'Con la bomba dada a toda velocidad pasan ' + Qu(rb.Q) + '. Si el variador la lleva al 90 %, ¿cuánto baja el caudal?'; },
      opciones: ['Un 10 %, como la velocidad', 'Más del 10 %', 'Menos del 10 %'],
      instruccion: 'Escoja «Una bomba dada» y lleve la velocidad al 90 %.',
      cumple: function (st) { return st.mode === 'operacion' && st.N === 90; },
      correcta: function (rn, rb) { if (rb.noFlow) return 1; var d = 1 - (rn.noFlow ? 0 : rn.Q) / rb.Q; return Math.abs(d - 0.1) < 0.01 ? 0 : (d > 0.1 ? 1 : 2); },
      explica: function (rn, rb) { if (rb.noFlow) return 'Si a toda velocidad no vence la línea, más despacio tampoco.'; return 'La afinidad mueve la curva de la bomba, no el punto: su cabeza a caudal cero cae al 81 %. Con ' + hm(rb.H0sys) + ' de cabeza estática el cruce baja a ' + (rn.noFlow ? 'cero' : Qu(rn.Q)) + ', ' + pct(1 - (rn.noFlow ? 0 : rn.Q) / rb.Q) + ' menos. Sin cabeza estática bajaría justo un 10 %.'; } },
    figuras: [figCurvas('Las dos curvas', 'punto', 'La curva de la línea, que crece con el caudal desde la cabeza estática, y la de la bomba cuando hay una dada, con su eficiencia, su punto de máxima eficiencia, el punto de diseño y el de operación. Pase el cursor para leer cada caudal.'), PUNTO],
    calculo: function (r) {
      var m = modo(r), pm = r.pm, sc = r.sc, pasos = [];
      pasos.push({ titulo: 'La curva del sistema',
        texto: 'La línea pide una parte fija, la cabeza estática, y otra que crece con el caudal, las pérdidas. El simulador recalcula Re, f y las pérdidas en cada caudal, así que la curva no es exactamente una parábola.',
        ec: 'H_{sis}(Q) = (z_2 - z_1) + \\frac{p_2 - p_1}{\\rho g} + h_f(Q)',
        num: 'H_{est} = ' + kp(sc.dz, 2) + ' + ' + kp(sc.dp, 2) + ' = ' + kn(sc.stat, 2) + '\\ \\mathrm{m} \\\\ H_{sis}(' + kn(r.Qd * 3600, 1) + '\\ \\mathrm{m^3/h}) = ' + kn(r.Hs(r.Qd), 2) + '\\ \\mathrm{m}',
        fuente: 'El libro escribe la parte dinámica como una parábola que pasa por un caudal de referencia, y muestra que en la línea del caso casi coincide con la curva que recalcula f.',
        libro: L(TUB + 'eq-tub-sistema', 'Libro, ecuación 10.15, y figura 10.5') });
      if (m === 'operacion') {
        if (r.s.bomba === 'carta') {
          var q0 = [10, 20, 25].map(function (q) { return q / 3600; });
          pasos.push({ titulo: 'La curva de la bomba',
            texto: 'La bomba es la 2×3‑8 del capítulo 11 a 1750 r/min, con el modelo del Simulador de bombas centrífugas: el triángulo de velocidades de Euler con el deslizamiento de Wiesner, menos la fricción y el choque en el impulsor y la voluta. Ese modelo da la carta del libro. Si el líquido es viscoso, la curva se corrige con ANSI/HI 9.6.7.',
            num: 'D = ' + kn(r.s.D, 0) + '\\ \\mathrm{mm}:\\quad ' + q0.map(function (q) { return 'H(' + kn(q * 3600, 0) + ') = ' + kn(pm.H1(q, 1), 1); }).join(',\\ ') + '\\ \\mathrm{m} \\\\ Q_{BEP} = ' + kn(pm.qBn(1) * 3600, 1) + '\\ \\mathrm{m^3/h},\\quad H_{BEP} = ' + kn(pm.H1(pm.qBn(1), 1), 1) + '\\ \\mathrm{m},\\quad \\eta_{BEP} = ' + kn(100 * pm.eta(pm.qBn(1) * pm.np, 1), 1) + '\\ \\%',
            fuente: 'Con el impulsor de 190 mm, la tabla del ejemplo 11.4 da 19,8, 18,6 y 17,4 m a 10, 20 y 25 m³/h.',
            libro: L(BOM + 'exm-punto', 'Libro, ejemplo 11.4, y figura de la carta') });
        } else pasos.push({ titulo: 'La curva de la bomba',
          texto: 'La bomba es la genérica del simulador: una parábola que a caudal cero da 1,25 veces la cabeza del punto de máxima eficiencia, con la eficiencia como otra parábola que tiene su máximo en ese punto.',
          ec: '\\begin{gathered} H = H_0\\,n^2 - a\\,Q^2,\\quad H_0 = 1{,}25\\,H_{BEP},\\quad a = \\frac{H_0 - H_{BEP}}{Q_{BEP}^2} \\\\ \\eta = \\eta_{BEP}\\,(2x - x^2),\\quad x = \\frac{Q}{n\\,Q_{BEP}} \\end{gathered}',
          num: 'H_0 = ' + kn(pm.H0, 2) + '\\ \\mathrm{m},\\quad a = ' + kc(pm.a, 3) + '\\ \\mathrm{m/(m^3/s)^2},\\quad n = ' + kn(pm.n, 2),
          fuente: 'La forma es del simulador; el capítulo 11 lee la curva y la eficiencia en la carta de la 2×3‑8, que se escoge en el control de la bomba.',
          libro: L(BOM + 'sec-bombas-curvas', 'Libro, sección 11.5') });
        if (!r.noFlow) pasos.push({ titulo: 'El punto de operación',
          texto: 'En estado estacionario la bomba y la línea trabajan en el mismo punto: el cruce de las dos curvas. El simulador lo busca por bisección.' + (r.drop > 0.005 ? ' La bomba cavita y pierde parte de su cabeza, como en el Simulador de bombas centrífugas.' : ''),
          ec: 'H_{bomba}(Q) = H_{sis}(Q)',
          num: 'Q = ' + kn(r.Q * 3600, 2) + '\\ \\mathrm{m^3/h},\\quad H = ' + kn(r.hA, 2) + '\\ \\mathrm{m},\\quad \\eta = ' + kn(100 * r.eta, 1) + '\\ \\%',
          fuente: r.s.bomba === 'carta' ? 'El libro da 27,3 m³/h y 16,6 m con el impulsor de 190 mm.' : '',
          libro: L(BOM + 'exm-punto', 'Libro, ejemplo 11.4') });
        if (Math.abs(pm.n - 1) > 0.005) pasos.push({ titulo: 'Las leyes de afinidad',
          texto: 'Con el variador, la curva de la bomba se corre: el caudal va con la velocidad y la cabeza con su cuadrado.',
          ec: '\\frac{Q_2}{Q_1} = \\frac{N_2}{N_1} \\qquad \\frac{H_2}{H_1} = \\left(\\frac{N_2}{N_1}\\right)^2',
          num: 'H(0)\\,n^2 = ' + kn(pm.H(1e-9, 1), 2) + ' \\times ' + kn(pm.n, 2) + '^2 = ' + kn(pm.H(1e-9, 1) * pm.n * pm.n, 2) + '\\ \\mathrm{m}',
          libro: L(BOM + 'eq-afinidad', 'Libro, ecuación 11.12') });
      } else if (m === 'gravedad') {
        pasos.push({ titulo: 'El caudal por gravedad',
          texto: 'Sin bomba, el caudal es el que hace que las pérdidas gasten todo el desnivel: el cruce de la curva de la línea con H = 0. Como f depende del caudal, se busca por tanteo.',
          ec: 'H_{sis}(Q) = 0',
          num: 'Q = ' + kn(r.Q * 3600, 2) + '\\ \\mathrm{m^3/h}',
          libro: L(TUB + 'exm-tub-gravedad', 'Libro, ejemplo 10.3') });
      }
      return { intro: 'La curva del sistema es lo que la línea pide para cada caudal. Con una bomba dada, el caudal no se escoge: lo fija el cruce con la curva de la bomba.',
        pasos: pasos,
        libro: [L(TUB + 'sec-tub-sistemas', 'Sección 10.7, Tuberías en serie, en paralelo y la curva del sistema'), L(BOM + 'sec-bombas-curva-sistema', 'Sección 11.6, La curva del sistema y el punto de operación'), L(BOM + 'exm-punto', 'Ejemplo 11.4, el punto de operación del caso')] };
    }
  };

  /* ---------- 8. Serie y paralelo ---------- */
  var ARREGLOS = {
    id: 'arreglos', titulo: 'Serie y paralelo', corto: 'Arreglos', capitulo: ['11', 'bombas.html'],
    pregunta: '¿Cuánto caudal y cuánta cabeza dan dos bombas iguales en serie o en paralelo?',
    controles: ['mode', 'pArr', 'bomba', 'D'], mas: ['qB', 'hB', 'eB', 'N', 'imotor', 'lQ', 'z2'], datos: ['pArr', 'D'],
    kpis: function (r) {
      var oper = modo(r) === 'operacion';
      return [
        { etiqueta: 'Caudal', valor: r.noFlow ? '0' : fQ(r.Q), unidad: 'm³/h', nota: oper ? M.ARRS[r.s.pArr] : NOM_MODO[modo(r)] },
        { etiqueta: 'Cabeza', valor: r.noFlow ? 'sin dato' : num(modo(r) === 'gravedad' ? 0 : r.hA, 1), unidad: 'm', nota: oper && r.pm.count > 1 ? (r.s.pArr === 'serie' ? 'la mitad en cada bomba' : 'la misma en las dos') : '', alerta: r.noFlow },
        { etiqueta: 'Potencia al freno', valor: num(r.Pshaft, r.Pshaft < 10 ? 2 : 1), unidad: 'kW', nota: motorNota(r), alerta: !!r.motor && !r.motor.ok }
      ];
    },
    veredicto: function (r) {
      if (modo(r) !== 'operacion') return { alerta: false, html: 'Escoja <b>«Una bomba dada»</b>: los arreglos se arman con la curva de una bomba.' };
      if (r.noFlow) return sinFlujo(r);
      var uno = cruce(bombaDe(r, '1'), r.Hs), a = r.s.pArr;
      if (a === '1') return { alerta: false, html: 'Una bomba sola pasa <b>' + Qu(r.Q) + '</b> a ' + hm(r.hA) + '.' };
      if (!uno) return { alerta: false, html: (a === 'serie' ? 'Dos en serie' : 'Dos en paralelo') + ' pasan <b>' + Qu(r.Q) + '</b>, donde una sola no vencía la línea.' };
      return { alerta: false, html: (a === 'serie' ? 'Dos en serie' : 'Dos en paralelo') + ' pasan <b>' + Qu(r.Q) + '</b>, ' + num(r.Q / uno.Q, 2) + ' veces lo de una sola: la línea pide más cabeza a más caudal.' };
    },
    prediccion: { base: { mode: 'operacion', pArr: '1' }, llevar: { mode: 'operacion', pArr: 'paralelo' },
      pregunta: function (rb) { return rb.noFlow ? 'Una bomba sola no vence la línea. Con dos en paralelo, ¿pasa algo?' : 'Con una bomba pasan ' + Qu(rb.Q) + '. Con dos iguales en paralelo, ¿cuánto pasa?'; },
      opciones: ['El doble', 'Más, pero menos del doble', 'Lo mismo'],
      instruccion: 'Escoja «Una bomba dada» y el arreglo en paralelo.',
      cumple: function (st) { return st.mode === 'operacion' && st.pArr === 'paralelo'; },
      correcta: function (rn, rb) { if (rb.noFlow) return 2; var q = (rn.noFlow ? 0 : rn.Q) / rb.Q; return q > 1.97 ? 0 : (q < 1.03 ? 2 : 1); },
      explica: function (rn, rb) { if (rb.noFlow) return 'En paralelo cada bomba da la misma cabeza que sola: si una no vence la cabeza estática, dos tampoco.'; return 'En paralelo cada bomba pasa la mitad del caudal con la misma cabeza; pero con más caudal la línea pide más cabeza, y el cruce se corre a ' + Qu(rn.Q) + ', ' + num(rn.Q / rb.Q, 2) + ' veces lo de una. Cuanto más pesa la fricción en la línea, menos se gana.'; } },
    figuras: [figCurvas('Las curvas de los arreglos', 'arreglos', 'La curva de la línea con la de una bomba, la de dos iguales en serie (cabezas sumadas a cada caudal) y la de dos en paralelo (caudales sumados a cada cabeza), con el punto de operación de cada arreglo.'), ARRS],
    calculo: function (r) {
      var pm = r.pm, pasos = [];
      pasos.push({ titulo: 'Dos bombas en serie',
        texto: 'Una después de la otra, con el mismo caudal: las cabezas se suman. Sirve cuando una sola no llega a la cabeza que pide la línea.',
        ec: 'H_{serie}(Q) = 2\\,H(Q)',
        num: 'H_{serie}(0) = 2 \\times ' + kn(pm.H1(0), 2) + ' = ' + kn(2 * pm.H1(0), 2) + '\\ \\mathrm{m}',
        libro: L(BOM + 'sec-bombas-arreglos', 'Libro, sección 11.8') });
      pasos.push({ titulo: 'Dos bombas en paralelo',
        texto: 'Lado a lado, con la succión y la descarga comunes: a cada cabeza, los caudales se suman. El caudal de la línea no se duplica, porque la línea pide más cabeza a más caudal.',
        ec: 'H_{paralelo}(Q) = H\\!\\left(\\frac{Q}{2}\\right)',
        num: 'Q_{\\text{máx, paralelo}} = 2 \\times ' + kn(pm.Qmax() / pm.np * 3600, 1) + ' = ' + kn(2 * pm.Qmax() / pm.np * 3600, 1) + '\\ \\mathrm{m^3/h}',
        libro: L(BOM + 'sec-bombas-arreglos', 'Libro, sección 11.8') });
      if (modo(r) === 'operacion' && !r.noFlow) pasos.push({ titulo: 'El punto del arreglo',
        texto: 'El arreglo trabaja donde su curva cruza la de la línea. Cada bomba lleva su motor, escogido con la mayor potencia de la curva de una sola.',
        ec: 'H_{arreglo}(Q) = H_{sis}(Q)',
        num: 'Q = ' + kn(r.Q * 3600, 2) + '\\ \\mathrm{m^3/h},\\quad H = ' + kn(r.hA, 2) + '\\ \\mathrm{m},\\quad P_{eje} = ' + kn(r.Pshaft, 2) + '\\ \\mathrm{kW}',
        libro: L(BOM + 'sec-bombas-curva-sistema', 'Libro, sección 11.6') });
      return { intro: 'Dos bombas iguales se pueden poner en serie, para sumar cabeza, o en paralelo, para sumar caudal. Lo que de verdad pasa por la línea lo decide el cruce con su curva.',
        pasos: pasos,
        libro: [L(BOM + 'sec-bombas-arreglos', 'Sección 11.8, Bombas en serie y en paralelo'), L(TUB + 'exm-tub-paralelo', 'Ejemplo 10.5, una segunda descarga en paralelo')] };
    }
  };

  /* ---------- 9. Válvula o variador ---------- */
  var REGULACION = {
    id: 'regulacion', titulo: 'Válvula o variador', corto: 'Regulación', capitulo: ['11', 'bombas.html'],
    pregunta: '¿Cuánta potencia se ahorra si el caudal se regula con la velocidad y no con la válvula?',
    controles: ['mode', 'lQ', 'N', 'od_globo'], mas: ['fd_globo', 'bomba', 'D', 'qB', 'hB', 'eB', 'pArr'], datos: ['lQ', 'N', 'od_globo'],
    kpis: function (r) {
      var th = r.thr, ok = th && th.can;
      return [
        { etiqueta: 'Con la válvula', valor: ok ? num(th.Pthr, th.Pthr < 10 ? 2 : 1) : 'sin dato', unidad: ok ? 'kW' : '', nota: ok ? 'disipa ' + hm(th.dHvalve) : (modo(r) === 'operacion' ? 'la bomba no llega al caudal' : 'hace falta una bomba dada') },
        { etiqueta: 'Con el variador', valor: ok ? num(th.Pvfd, th.Pvfd < 10 ? 2 : 1) : 'sin dato', unidad: ok ? 'kW' : '', nota: ok ? 'al ' + pct(th.nV) + ' de la velocidad' : '' },
        { etiqueta: 'Ahorro', valor: ok ? num(100 * th.save, 0) : 'sin dato', unidad: ok ? '%' : '', nota: ok ? un((th.Pthr - th.Pvfd) * 8000, 0, 'kWh') + ' en 8000 h' : '' }
      ];
    },
    veredicto: function (r) {
      var m = modo(r), th = r.thr;
      if (m !== 'operacion') return { alerta: false, html: 'Escoja <b>«Una bomba dada»</b>: la comparación necesita la curva de una bomba.' };
      if (th.grav) return { alerta: false, html: 'A ' + Qu(th.Qd) + ' el desnivel ya basta: <b>la bomba sobra</b> y una válvula regula.' };
      if (!th.can) return { alerta: true, html: 'A toda velocidad la bomba da ' + hm(th.Hp100) + ' y la línea pide <b>' + hm(th.Hsys) + '</b>: no llega al caudal del proceso.' };
      return { alerta: false, html: 'El variador entrega ' + Qu(th.Qd) + ' con <b>' + kW(th.Pvfd) + '</b>, ' + pct(th.save) + ' menos que estrangulando la válvula.' };
    },
    prediccion: function (e) {
      var np = e.pArr === 'paralelo' ? 2 : 1, r0 = M.calcular(Object.assign({}, e, { mode: 'operacion' })), qb = Math.round(r0.pm.qBn(1) * 3600 * 10) / 10;
      var a = Math.log10(0.9 * qb * np), b = Math.log10(0.6 * qb * np);
      return { id: 'reg-' + e.bomba + '-' + qb + '-' + np, base: { mode: 'operacion', lQ: a }, llevar: { mode: 'operacion', lQ: b },
        pregunta: function (rb) { var t = rb.thr; return t && t.can ? 'Para entregar ' + Qu(t.Qd) + ', el variador ahorra ' + pct(t.save) + ' frente a la válvula. Si el proceso pide ' + fq(Math.pow(10, b)) + NB + 'm³/h, ¿el ahorro…?' : 'Con esta bomba, ¿el ahorro del variador sube o baja si el proceso pide menos caudal?'; },
        opciones: ['Sube', 'Baja', 'Queda igual'],
        instruccion: 'Lleve el caudal que pide el proceso a ' + fq(Math.pow(10, b)) + NB + 'm³/h.',
        cumple: function (st) { return st.mode === 'operacion' && Math.abs(st.lQ - b) < 0.002; },
        correcta: function (rn, rb) { var x = rb.thr && rb.thr.can ? rb.thr.save : 0, y = rn.thr && rn.thr.can ? rn.thr.save : 0; return Math.abs(y - x) < 0.005 ? 2 : (y > x ? 0 : 1); },
        explica: function (rn, rb) { var t = rn.thr; if (!t || !t.can) return 'Con este caudal la comparación no se puede hacer.'; return 'Con menos caudal la válvula tiene que disipar más cabeza, ' + hm(t.dHvalve) + ', mientras el variador baja la velocidad al ' + pct(t.nV) + '. El ahorro pasa a ' + pct(t.save) + '.'; } };
    },
    figuras: [figCurvas('Estrangular o bajar la velocidad', 'reg', 'La curva de la línea y la de la bomba; la línea estrangulada, que cruza la bomba en el caudal del proceso, y la bomba a la velocidad que da justo la cabeza de la línea en ese caudal.'), REG],
    calculo: function (r) {
      var th = r.thr, pm = r.pm;
      if (modo(r) !== 'operacion' || !th || !th.can) return { intro: 'La comparación necesita una bomba dada que alcance el caudal del proceso.', pasos: [{ titulo: 'Sin comparación', texto: 'Escoja «Una bomba dada» con su punto de máxima eficiencia cerca del punto de diseño.' }], libro: [L(BOM + 'sec-bombas-regulacion', 'Sección 11.7, La regulación del caudal')] };
      return { intro: 'Hay dos maneras de bajar el caudal de una bomba dada hasta el que pide el proceso: cerrar una válvula, que disipa la cabeza que sobra, o bajar la velocidad, que deja de producirla.',
        pasos: [
          { titulo: 'Con la válvula',
            texto: 'La bomba sigue a toda velocidad y da su cabeza en el caudal del proceso; la válvula disipa lo que sobra sobre la curva de la línea.',
            ec: '\\Delta H = H_{bomba}(Q_d) - H_{sis}(Q_d) \\qquad K_{ad} = \\frac{\\Delta H}{v_d^2/2g} \\qquad P = \\frac{\\rho g Q_d H_{bomba}}{\\eta}',
            num: '\\Delta H = ' + kn(th.Hp100, 2) + ' - ' + kn(th.Hsys, 2) + ' = ' + kn(th.dHvalve, 2) + '\\ \\mathrm{m},\\quad K_{ad} = ' + kn(th.Kadd, 1) + ' \\\\ P = \\frac{' + kn(r.P.rho, 1) + ' \\times ' + GK + ' \\times ' + kn(th.Qd, 5) + ' \\times ' + kn(th.Hp100, 2) + '}{' + kn(th.etaThr, 3) + '} = ' + kn(th.Pthr, 3) + '\\ \\mathrm{kW}',
            libro: L(BOM + 'sec-bombas-regulacion', 'Libro, sección 11.7') },
          { titulo: 'Con el variador',
            texto: 'La velocidad baja hasta que la bomba da justo la cabeza de la línea en ese caudal; con la afinidad, el punto de máxima eficiencia se corre con ella.' + (r.s.bomba === 'carta' ? ' Con la 2×3‑8, la velocidad se busca por bisección con el mismo modelo de la bomba.' : ''),
            ec: (r.s.bomba === 'carta' ? 'H_{bomba}(Q_d,\\,n) = H_{sis}(Q_d)' : 'n = \\sqrt{\\frac{H_{sis}/n_s + a\\,(Q_d/n_p)^2}{H_0}}') + ' \\qquad P = \\frac{\\rho g Q_d H_{sis}}{\\eta(n)}',
            num: 'n = ' + kn(th.nV, 3) + ' \\qquad P = \\frac{' + kn(r.P.rho, 1) + ' \\times ' + GK + ' \\times ' + kn(th.Qd, 5) + ' \\times ' + kn(th.Hsys, 2) + '}{' + kn(th.etaV, 3) + '} = ' + kn(th.Pvfd, 3) + '\\ \\mathrm{kW}',
            libro: L(BOM + 'eq-afinidad', 'Libro, ecuación 11.12') },
          { titulo: 'El ahorro',
            texto: 'La diferencia es la potencia que la válvula convierte en calor. En un año de trabajo continuo se vuelve energía que se paga.',
            ec: '\\text{ahorro} = 1 - \\frac{P_{variador}}{P_{válvula}}',
            num: '1 - \\frac{' + kn(th.Pvfd, 3) + '}{' + kn(th.Pthr, 3) + '} = ' + kn(100 * th.save, 1) + '\\ \\% \\qquad (' + kn(th.Pthr, 3) + ' - ' + kn(th.Pvfd, 3) + ') \\times 8000 = ' + kn((th.Pthr - th.Pvfd) * 8000, 0) + '\\ \\mathrm{kWh}',
            fuente: 'Las 8000 horas al año son las del libro para una bomba de servicio continuo.' + (r.s.bomba === 'carta' && Math.abs(r.s.D - 190) < 0.5 && Math.abs(th.Qd * 3600 - 25) < 0.05 ? ' Para el caso a 25 m³/h, el libro da 1,64 kW con la válvula y 1,46 kW con el variador al 95,5 %.' : ''),
            libro: L(TUB + 'exm-tub-diametro', 'Libro, ejemplo 10.4') }
        ],
        libro: [L(BOM + 'sec-bombas-regulacion', 'Sección 11.7, La regulación del caudal'), L(BOM + 'eq-afinidad', 'Ecuación 11.12, las leyes de afinidad')] };
    }
  };

  /* ---------- 10. La succión y el NPSH ---------- */
  var NPSH = {
    id: 'npsh', titulo: 'La succión y el NPSH', corto: 'NPSH', capitulo: ['11', 'bombas.html'],
    pregunta: '¿Le queda al líquido presión suficiente en la succión para no hervir en la bomba?',
    controles: ['z1', 'T', 'alt', 'Ls'], mas: ['fluid', 'P1', 'nS', 'ent', 'mode', 'bomba', 'D'].concat(ACC_S, ['os_compuerta', 'os_bola', 'os_globo', 'os_diafragma', 'lQ']), datos: ['z1', 'T', 'alt'],
    kpis: function (r) {
      var g = modo(r) === 'gravedad', pin = r.pin;
      return [
        { etiqueta: 'NPSH disponible', valor: g || r.npsha == null ? 'sin bomba' : num(r.npsha, 2), unidad: g ? '' : 'm', nota: g ? '' : (r.npsh3 != null ? 'la regla pide ' + hm(r.npshReq) : 'con la bomba por escoger'), alerta: !g && r.npsha != null && npshMal(r) },
        { etiqueta: 'Presión a la entrada', valor: pin && !r.noFlow ? num(pin.pabs, 1) : 'sin dato', unidad: 'kPa abs.', nota: pin && !r.noFlow ? un(pin.pg, 1, 'kPa') + ' manométricos' : '', alerta: hierve(r) },
        { etiqueta: 'Presión de vapor', valor: num(r.P.Pv, r.P.Pv < 1 ? 3 : 1), unidad: 'kPa', nota: 'atmosférica ' + un(r.Patm, 1, 'kPa') }
      ];
    },
    veredicto: function (r) {
      if (r.noFlow) return sinFlujo(r);
      if (hierve(r)) return { alerta: true, html: 'El líquido hierve en ' + dondeMin(r) + ': <b>' + un(r.minP.pabs, 1, 'kPa') + '</b> absolutos, menos que su presión de vapor; la columna se rompe.' };
      if (modo(r) === 'gravedad') return { alerta: false, html: 'Sin bomba no hay NPSH que revisar; la presión más baja es <b>' + un(r.minP.pabs, 1, 'kPa') + '</b> absolutos.' };
      if (r.npsh3 != null) {
        if (r.npsha < r.npsh3) return { alerta: true, html: 'Con <b>' + hm(r.npsha) + '</b> de NPSH disponible y un NPSH3 de ' + hm(r.npsh3) + ', la bomba cavita: pierde ' + pct(r.drop) + ' de su cabeza.' };
        if (r.npsha < r.npshReq) return { alerta: true, html: 'Quedan <b>' + hm(r.npsha) + '</b> de NPSH disponible, menos que los ' + hm(r.npshReq) + ' que pide la regla del margen con el NPSH3 de ' + hm(r.npsh3) + '.' };
        return { alerta: false, html: 'Quedan <b>' + hm(r.npsha) + '</b> de NPSH disponible, más que los ' + hm(r.npshReq) + ' que pide la regla del margen con el NPSH3 de la 2×3‑8, ' + hm(r.npsh3) + '.' };
      }
      if (r.npsha < 0.6) return { alerta: true, html: 'Con <b>' + hm(r.npsha) + '</b> de NPSH disponible ninguna bomba cumple la regla del margen, que pide por lo menos NPSH3 + 0,6 m.' };
      return { alerta: false, html: 'Quedan <b>' + hm(r.npsha) + '</b> de NPSH disponible: la regla del margen admite una bomba con un NPSH3 de hasta ' + hm(Math.min(r.npsha - 0.6, r.npsha / 1.25)) + ' en este caudal.' };
    },
    prediccion: function (e) {
      if (e.mode === 'gravedad') return null;
      return { id: 'caliente', base: { fluid: 'agua', T: 25 }, llevar: { fluid: 'agua', T: 60 },
        pregunta: function (rb) { return 'Con agua a 25 °C quedan ' + hm(rb.npsha) + ' de NPSH disponible. Si el agua llega a 60 °C, ¿cuánto baja?'; },
        opciones: ['Menos de 1 m', 'Entre 1 y 3 m', 'Más de 3 m'],
        instruccion: 'Escoja el agua y lleve la temperatura a 60 °C.',
        cumple: function (st) { return st.fluid === 'agua' && st.T === 60; },
        correcta: function (rn, rb) { var d = rb.npsha - rn.npsha; return d < 1 ? 0 : (d <= 3 ? 1 : 2); },
        explica: function (rn, rb) { return 'La presión de vapor sube de ' + un(rb.P.Pv, 2, 'kPa') + ' a ' + un(rn.P.Pv, 1, 'kPa') + ', unos ' + hm((rn.P.Pv * 1000 / rn.rg) - (rb.P.Pv * 1000 / rb.rg)) + ' de agua: el NPSH disponible baja a ' + hm(rn.npsha) + '. Cerca de la ebullición cada grado cuenta más, porque la presión de vapor crece casi en forma exponencial.'; } };
    },
    figuras: [NPSHFIG, PRESION],
    calculo: function (r) {
      if (modo(r) === 'gravedad' || r.npsha == null) return { intro: 'Sin bomba no hay NPSH.', pasos: [{ titulo: 'Sin bomba', texto: 'Escoja una bomba para revisar su succión.' }], libro: [L(BOM + 'sec-bombas-npsh', 'Sección 11.9, Cavitación y NPSH')] };
      var t = terminosNpsh(r), a = t[0].v, p1 = t[1].v, z1 = t[2].v, hfs = -t[3].v, pv = -t[4].v, ts = r.sc.ts, sc = r.sc;
      return { intro: 'El NPSH disponible es la energía que le queda al líquido en la brida de succión por encima de la que lo haría hervir. Lo da la instalación, no la bomba.',
        pasos: [
          { titulo: 'El NPSH disponible',
            texto: 'Desde la superficie del tanque de succión hasta la bomba: la presión absoluta sobre el líquido, menos la de vapor, más el nivel sobre el eje, menos lo que pierde la succión.',
            ec: '\\mathrm{NPSH_a} = \\frac{p_0 - p_v}{\\rho g} + z_0 - h_{f,s}',
            num: '\\mathrm{NPSH_a} = ' + kn(a + p1, 2) + ' - ' + kn(pv, 2) + ' + ' + kp(z1, 2) + ' - ' + kn(hfs, 2) + ' = ' + kn(r.npsha, 2) + '\\ \\mathrm{m}',
            fuente: 'p<sub>0</sub> es la atmosférica del sitio, ' + un(r.Patm, 1, 'kPa') + ', más la manométrica del tanque, ' + un(r.s.P1, 0, 'kPa') + '.' + (r.s.bomba === 'carta' && r.mode === 'operacion' ? ' El libro da 8,6 m para el caso a 27,3 m³/h.' : ''),
            libro: L(BOM + 'eq-npsha', 'Libro, ecuación 11.16') },
          { titulo: 'Las pérdidas de la succión',
            texto: 'Todo lo que pierde la succión le quita NPSH: el tubo, la entrada y sus accesorios. Por eso la succión se hace corta, recta y de un diámetro mayor que la descarga.',
            ec: 'h_{f,s} = \\left(f\\frac{L_s}{D_s} + K_e + \\sum K_s\\right)\\frac{v_s^2}{2g}',
            num: 'h_{f,s} = ' + kn(ts.hf, 3) + ' + ' + kn(sc.hent, 3) + ' + ' + kn(sc.hmS, 3) + ' = ' + kn(hfs, 3) + '\\ \\mathrm{m}',
            fuente: sc.hbS > 0 ? 'Incluye la reducción a la brida de succión, ' + un(sc.hbS, 3, 'm') + '.' : '',
            libro: L(TUB + 'eq-tub-k', 'Libro, ecuación 10.11') },
          { titulo: 'La presión de vapor',
            texto: 'La presión de vapor crece casi en forma exponencial con la temperatura.' + (r.fl.id === 'agua' || r.fl.id === 'acuoso' ? ' Para el agua, el simulador la lee en las tablas de IAPWS‑95 del libro, cada grado, e interpola su logaritmo.' : ''),
            num: 'p_v(' + kn(r.T, 0) + '\\ \\mathrm{°C}) = ' + kn(r.P.Pv, 3) + '\\ \\mathrm{kPa} \\Rightarrow \\frac{p_v}{\\rho g} = ' + kn(pv, 3) + '\\ \\mathrm{m}',
            fuente: r.fl.id === 'agua' ? 'Son los valores de la tabla 11.19 del libro: 3,17 kPa a 25 °C, 19,9 a 60 °C y 70,2 a 90 °C.' : 'La de este líquido: ' + esc(r.fl.src) + '.',
            libro: L(BOM + 'tbl-pvapor', 'Libro, tabla 11.19') },
          { titulo: 'La regla del margen',
            texto: 'El NPSH disponible tiene que ser por lo menos el mayor entre 1,25 veces el NPSH3 de la bomba y NPSH3 + 0,6 m. ' + (r.npsh3 != null ? 'El NPSH3 es el de la 2×3‑8 en el caudal de operación.' : 'Sin la curva de una bomba no hay NPSH3: el simulador solo puede decir qué NPSH3 admite la línea, y marca crítico lo que baja de 0,6 m, donde ninguna bomba cumple.'),
            ec: '\\mathrm{NPSH_a} \\ge \\max\\left(1{,}25\\,\\mathrm{NPSH_3},\\ \\mathrm{NPSH_3} + 0{,}6\\ \\mathrm{m}\\right)',
            num: r.npsh3 != null ? '\\max(1{,}25 \\times ' + kn(r.npsh3, 2) + ',\\ ' + kn(r.npsh3, 2) + ' + 0{,}6) = ' + kn(r.npshReq, 2) + '\\ \\mathrm{m} \\;' + (r.npsha >= r.npshReq ? '\\le' : '>') + '\\; ' + kn(r.npsha, 2) + '\\ \\mathrm{m}'
              : '\\mathrm{NPSH_3} \\le \\min\\left(' + kn(r.npsha, 2) + ' - 0{,}6,\\ \\frac{' + kn(r.npsha, 2) + '}{1{,}25}\\right) = ' + kn(Math.min(r.npsha - 0.6, r.npsha / 1.25), 2) + '\\ \\mathrm{m}',
            fuente: 'Es la regla de la sección 11.9 del libro (Gülich); el libro da para el caso un NPSH3 de 0,68 m a 27,3 m³/h.',
            libro: L(BOM + 'eq-margen', 'Libro, ecuación 11.17, y tabla 11.11') }
        ],
        libro: [L(BOM + 'sec-bombas-npsh', 'Sección 11.9, Cavitación y NPSH'), L(BOM + 'exm-npsha', 'Ejemplo 11.7, el NPSH disponible del caso'), L(BOM + 'tbl-patm', 'Tabla 11.21, la presión atmosférica con la altitud')] };
    }
  };

  /* ---------- 11. La revisión ---------- */
  var REVISION = {
    id: 'revision', titulo: 'La revisión de la línea', corto: 'Revisión',
    pregunta: '¿Qué le falta a la línea para darla por buena?',
    controles: ['nS', 'nD', 'z1'], mas: ['lQ', 'mode', 'bomba', 'D', 'imotor', 'fluid', 'T', 'corr', 'aire', 'FS', 'Ls', 'Ld'], datos: ['nS', 'nD', 'z1'],
    kpis: function (r) {
      var c = r.warn.filter(function (w) { return w.sev === 'c'; }).length, w = r.warn.filter(function (x) { return x.sev === 'w'; }).length, s = sev(r);
      return [
        { etiqueta: 'Críticos', valor: num(c, 0), nota: c ? 'la línea no funciona así' : 'ninguno', alerta: c > 0 },
        { etiqueta: 'Avisos', valor: num(w, 0), nota: w ? 'para revisar' : 'ninguno' },
        { etiqueta: 'Estado', valor: s === 'c' ? 'no viable' : (s === 'w' ? 'con avisos' : 'coherente'), nota: NOM_MODO[modo(r)], alerta: s === 'c' }
      ];
    },
    veredicto: function (r) {
      var c = r.warn.filter(function (w) { return w.sev === 'c'; }), w = r.warn.filter(function (x) { return x.sev === 'w'; });
      if (c.length) return { alerta: true, html: '<b>' + c.length + (c.length > 1 ? ' críticos' : ' crítico') + '</b>' + (w.length ? ' y ' + w.length + (w.length > 1 ? ' avisos' : ' aviso') : '') + ': empiece por el primero de la lista.' };
      if (w.length) return { alerta: false, html: 'Sin críticos y con <b>' + w.length + (w.length > 1 ? ' avisos' : ' aviso') + '</b>: la línea funciona, pero conviene revisarla.' };
      return { alerta: false, html: '<b>Línea coherente</b>: régimen definido, velocidades dentro de las de partida y sin riesgo de que el líquido hierva.' };
    },
    figuras: [DIAG, SUPUESTOS],
    calculo: function (r) {
      var g = vRango(r);
      return { intro: 'La revisión junta lo que las otras escenas miden y lo compara con un criterio. Cada criterio tiene su fuente; los que no vienen del libro van marcados como del simulador.',
        pasos: [
          { titulo: 'Que el líquido no hierva', texto: 'En ningún punto la presión absoluta puede bajar de la de vapor: el líquido hierve, la columna se rompe y el caudal calculado no se alcanza.',
            ec: 'p_{abs} \\ge p_v', num: 'p_{\\text{abs, mín}} = ' + kn(r.minP ? r.minP.pabs : NaN, 1) + '\\ \\mathrm{kPa} \\qquad p_v = ' + kn(r.P.Pv, 2) + '\\ \\mathrm{kPa}', libro: L(TUB + 'sec-tub-energia', 'Libro, sección 10.1') },
          { titulo: 'El NPSH disponible', texto: 'Con la 2×3‑8 dada, por lo menos el mayor entre 1,25 NPSH3 y NPSH3 + 0,6 m; si no llega al NPSH3, la bomba cavita. Sin curva de bomba, crítico por debajo de 0,6 m, donde ninguna bomba cumple la regla.', ec: '\\mathrm{NPSH_a} = \\frac{p_0 - p_v}{\\rho g} + z_0 - h_{f,s}', libro: L(BOM + 'eq-npsha', 'Libro, ecuación 11.16, y sección 11.9') },
          { titulo: 'Las velocidades', texto: 'Las de partida de la tabla 10.9: en la descarga, entre ' + num(g.lo, g.lo < 1 ? 2 : 1) + ' y ' + un(g.hi, 1, 'm/s') + '; en la succión, entre ' + num(g.sLo, g.sLo < 1 ? 2 : 1) + ' y ' + un(g.sMax, 1, 'm/s') + (g.visc ? ', las de los líquidos viscosos' : '') + '.', libro: L(TUB + 'tbl-tub-velocidades', 'Libro, tabla 10.9') },
          { titulo: 'El régimen', texto: 'Un tramo en la transición tiene un factor de fricción incierto: se avisa. Con flujo laminar y accesorios, el codo estándar, la compuerta, la globo y la retención llevan los K laminares del libro; los demás, los de turbulento, que se quedan cortos.', libro: L(TUB + 'sec-tub-regimen', 'Libro, sección 10.2') },
          { titulo: 'La retención', texto: 'Una retención de bisagra abre del todo con más de 35 ρ<sup>−1/2</sup> pies por segundo, con ρ en libras por pie cúbico: con agua, ' + un(r.vmin, 2, 'm/s') + '. Más despacio, pierde más de lo que dice su K.', libro: L(TUB + 'sec-tub-valvulas', 'Libro, sección 10.12.7') },
          { titulo: 'La ventana de la bomba', texto: 'Con una bomba dada, el punto de operación debe caer entre el 70 y el 110 % de su caudal de máxima eficiencia.', libro: L(BOM + 'tbl-ventana', 'Libro, tabla 11.8') },
          { titulo: 'El motor', texto: 'El motor instalado, reducido por la altitud, tiene que cubrir la mayor potencia al eje de la curva de la bomba: crítico si no cubre ni el punto, aviso si no cubre la curva. La regla da el mínimo de la serie IEC; el factor de servicio queda de reserva.' + (r.motor ? ' Aquí: instalado ' + kWm(r.motor.kW) + ', mínimo ' + (r.motor.min ? kWm(r.motor.min) : 'ninguno de la tabla') + '.' : ''), libro: L(BOM + 'sec-bombas-motor', 'Libro, sección 11.16.1, El motor') },
          { titulo: 'Los codos del trazado', texto: 'El dibujo necesita un codo de 90° en cada cambio de dirección; si la línea declara menos, el simulador avisa. Es una regla del simulador.' }
        ],
        libro: [L(TUB + 'sec-tub-planta', 'Sección 10.10, Fallas en planta'), L(BOM + 'sec-bombas-seleccion', 'Sección 11.13, La selección de una bomba')] };
    }
  };

  /* ================= El explorador ================= */
  XL.explorador({
    id: 'bernoulli',
    nombre: 'Simulador de Bernoulli',
    capitulo: ['10', 'flujo-de-fluidos-en-tuberias.html'],
    limpiar: ['pou-bernoulli:'],
    modelo: { caso: M.CASO, calcular: M.calcular, ajustar: ajustar },
    preferencias: [{ clave: 'rejilla', etiqueta: 'Cuadrícula', opciones: [{ valor: 'si', texto: 'Sí' }, { valor: 'no', texto: 'No' }], inicial: 'si' }],
    conserva: CONSERVA,
    controles: CONTROLES,
    configuraciones: CONFIGURACIONES,
    partes: [
      { titulo: 'La línea', escenas: [SISTEMA, BALANCE] },
      { titulo: 'Las pérdidas', escenas: [REGIMEN, FRICCION, ACCESORIOS, DIAMETRO] },
      { titulo: 'La bomba y la revisión', escenas: [CURVA, ARREGLOS, REGULACION, NPSH, REVISION] }
    ]
  });
})();
export default def;
