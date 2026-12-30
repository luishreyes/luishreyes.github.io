import Modelo from './modelo.js';
import { MillAnim, SieveAnim } from './anima.js';
let def;
const XL = Object.create(window.XL); XL.explorador = d => { def = d; };
/* El explorador: el armazón (/classroom/explorador-libro.js) pone la página; aquí van los controles, las
   configuraciones y las ocho escenas, en tres partes: la máquina, la energía y el producto. Las figuras de las
   máquinas y de la tamizadora son las isométricas de scripts/figuras/molienda, movidas por las simulaciones de
   partículas de siempre (MillAnim y SieveAnim), que ahora corren con el reloj del armazón. */
(function () {
  'use strict';
  var M = Modelo;
  var D = XL.dib, C = D.C, s = D.el, tx = D.texto, set = D.attrs, entre = D.entre;
  var num = XL.num, un = XL.un, pct = XL.pct, kn = XL.kn, kc = XL.kc, NB = XL.NB, esc = XL.esc;
  var MATS = M.MATERIALS, MILLS = M.MILLS;
  var SANS = '"ff-dax-pro", "Archivo Variable", system-ui, sans-serif';

  /* ================= Formato ================= */
  function tam(um) { return M.fmtSize(um).replace(' ', NB); }
  function capTxt(c) { return un(c, c < 10 ? 1 : 0, 't/h'); }
  function kw(v) { return v == null ? 'más de 20 MW' : un(v, v < 10 ? 2 : v < 100 ? 1 : 0, 'kW'); }
  // un motor de la serie IEC, con los decimales de su tamaño (0,37; 2,2; 11; 18,5)
  function kwMot(v) { if (v == null) return 'más de 20 MW'; var d = Math.round(v * 100) % 10 ? 2 : Math.round(v * 10) % 10 ? 1 : 0; return un(v, d, 'kW'); }
  function kwN(v) { return num(v, v < 10 ? 2 : v < 100 ? 1 : 0); }
  function log(x) { return Math.log10(x); }
  function mill(id) { return M.byId(MILLS, id); }
  function mat(id) { return M.byId(MATS, id); }
  var CORTO = { cascarah: 'Cáscara húmeda', caliza: 'Caliza', carbon: 'Carbón', maiz: 'Maíz', azucar: 'Azúcar', arcilla: 'Arcilla', cascara: 'Cáscara seca' };
  var DEL = { mand: 'la trituradora de mandíbulas', rod: 'la trituradora de rodillos', mart: 'el molino de martillos', bolas: 'el molino de bolas', cuch: 'el molino de cuchillas', disc: 'el molino de discos' };
  function de(id) { return DEL[id].replace(/^el /, 'del ').replace(/^la /, 'de la '); }
  function nAvisos(n) { return n === 1 ? 'un aviso' : n + NB + 'avisos'; }
  // la primera oración de un aviso del modelo, escapada (los avisos traen «<» y paréntesis)
  function corto(t) { var i = t.indexOf('. '); return esc(i > 0 ? t.slice(0, i + 1) : t); }
  // cada máquina con la corriente del estudiante: sirve sin avisos, con avisos o no sirve
  function cuenta(r) {
    var out = { ok: [], adv: [], inv: [], res: {} };
    MILLS.forEach(function (m) {
      var q = M.calcular(Object.assign({}, r.s, { mill: m.id }));
      out.res[m.id] = q;
      out[q.status === 'viable' ? 'ok' : q.status === 'advertencias' ? 'adv' : 'inv'].push(m.id);
    });
    return out;
  }
  function listaLarga(ids) {
    var t = ids.map(function (id) { return DEL[id]; });
    return t.length < 2 ? t.join('') : t.slice(0, -1).join(', ') + ' y ' + t[t.length - 1];
  }
  function lista(ids) {
    var t = ids.map(function (id) { return mill(id).short.toLowerCase(); });
    return t.length < 2 ? t.join('') : t.slice(0, -1).join(', ') + ' y ' + t[t.length - 1];
  }
  // el molino de bolas con el material y la corriente del estudiante, aunque el equipo escogido sea otro
  function deBolas(r) { return r.mill.id === 'bolas' ? r : M.calcular(Object.assign({}, r.s, { mill: 'bolas' })); }

  /* ================= Los controles: cada uno cambia solo su clave ================= */
  function esHumeda(st) { return !!mat(st.mat).noBond; }
  var CONTROLES = {
    mat: { etiqueta: 'Material', tipo: 'opciones', columnas: 2, opciones: MATS.map(function (m) { return { valor: m.id, texto: CORTO[m.id] }; }) },
    mill: { etiqueta: 'Equipo', tipo: 'opciones', columnas: 3, opciones: MILLS.map(function (m) { return { valor: m.id, texto: m.short }; }) },
    modo: { etiqueta: 'Modo de operación', tipo: 'opciones', opciones: [{ valor: 'seca', texto: 'En seco' }, { valor: 'hum', texto: 'En húmedo' }] },
    hum: { etiqueta: 'Humedad del material, w', paso: 0.5, decimales: 1, unidad: '%', nota: 'en base seca; solo en seco',
      min: function (st) { return esHumeda(st) ? 233 : 0; }, max: function (st) { return esHumeda(st) ? 400 : 25; },
      formato: function (v) { return v > 40 ? un(v, 0, '%') + ' (' + num(100 * v / (100 + v), 0) + NB + '% b.' + NB + 'h.)' : un(v, 1, '%'); } },
    sol: { etiqueta: 'Sólidos en la pulpa, Cw', min: 30, max: 80, paso: 1, decimales: 0, unidad: '%', nota: 'solo en húmedo' },
    cEsp: { etiqueta: 'Consumo específico de corte', min: 5, max: 20, paso: 0.5, decimales: 1, unidad: 'kWh/t', nota: 'por tonelada de cáscara húmeda' },
    cWi: { etiqueta: 'Wi de la cáscara seca', min: 3, max: 40, paso: 0.1, decimales: 1, unidad: 'kWh/t', nota: 'el de su ensayo' },
    cCp: { etiqueta: 'cp de la cáscara seca', min: 0.8, max: 2.5, paso: 0.05, decimales: 2, unidad: 'kJ/(kg·K)' },
    cTmax: { etiqueta: 'Temperatura límite de la cáscara seca', min: 40, max: 120, paso: 1, decimales: 0, unidad: '°C' },
    lF: { etiqueta: 'Alimentación, F₈₀', min: 2.7, max: 6, paso: 0.01, formato: function (v) { return tam(Math.pow(10, v)); } },
    lP: { etiqueta: 'Producto objetivo, P₈₀', min: 1.3, max: 5.5, paso: 0.01, formato: function (v) { return tam(Math.pow(10, v)); } },
    lC: { etiqueta: 'Capacidad de sólido seco', min: -0.7, max: 3, paso: 0.01, formato: function (v) { return capTxt(Math.pow(10, v)); } },
    phi: { etiqueta: 'Velocidad, φ', min: 30, max: 120, paso: 1, decimales: 0, unidad: '%', nota: 'fracción de la crítica' },
    D: { etiqueta: 'Diámetro interno del tambor, D', min: 0.5, max: 5, paso: 0.1, decimales: 1, unidad: 'm' },
    J: { etiqueta: 'Carga de bolas, J', min: 20, max: 45, paso: 1, decimales: 0, unidad: '%', nota: 'del volumen del tambor' },
    rowland: { etiqueta: 'Correcciones de Bond', tipo: 'opciones', opciones: [{ valor: true, texto: 'Aplicadas' }, { valor: false, texto: 'Sin corregir' }], nota: 'tabla 7.1, en el molino de bolas' },
    Tamb: { etiqueta: 'Temperatura ambiente', min: 5, max: 40, paso: 1, decimales: 0, unidad: '°C' },
    series: { etiqueta: 'Serie de tamices', tipo: 'opciones', opciones: [{ valor: 'astm', texto: 'ASTM E11' }, { valor: 'tyler', texto: 'Tyler' }], nota: 'la ASTM E11 es la de la ISO 3310' }
  };

  /* ================= Las configuraciones ================= */
  var CARB = { mat: 'caliza', hum: 0, modo: 'seca', lC: log(5), rowland: true };   // el libro no le pone agua al carbonato
  function energia(r) { return un(r.Eeq, r.Eeq < 10 ? 3 : 1, 'kWh/t') + ', ' + un(r.Peje, r.Peje < 10 ? 2 : r.Peje < 100 ? 1 : 0, 'kW') + ' en el eje y un motor de ' + kwMot(r.motor) + '.'; }
  var CONFIGURACIONES = [
    { id: 'caso', ceja: 'Planta de aceite esencial', titulo: 'La cáscara del proyecto', cambios: {}, alerta: function (r) { return r.crit; },
      fija: 'La cáscara cítrica húmeda que sale de la juguera, en el molino de cuchillas: entra con 50 mm y sale con 7,9 mm, 2 t/h de sólido seco.',
      resultado: function (r) { return energia(r) + ' Sale a ' + un(r.Tout, 0, '°C') + '.'; } },
    { id: 'etapa1', ceja: 'Ejemplo 7.1 del libro', titulo: 'Carbonato, etapa 1', alerta: function (r) { return r.crit; },
      cambios: Object.assign({}, CARB, { mill: 'mand', lF: log(200000), lP: log(40000) }),
      fija: 'La caliza seca de la cantera en la trituradora de mandíbulas: entra con 200 mm y sale con 40 mm, 5 t/h.',
      resultado: function (r) { return energia(r) + ' La abertura del lado abierto es de ' + un(r.oss * 25.4, 0, 'mm') + '.'; } },
    { id: 'etapa2', ceja: 'Ejemplo 7.1 del libro', titulo: 'Carbonato, etapa 2', alerta: function (r) { return r.crit; },
      cambios: Object.assign({}, CARB, { mill: 'mart', lF: log(40000), lP: log(3000) }),
      fija: 'La piedra de 40 mm en el molino de martillos, hasta 3 mm, 5 t/h.',
      resultado: function (r) { return energia(r) + ' El libro la toma como una primera estimación.'; } },
    { id: 'etapa3', ceja: 'Ejemplos 7.1 y 7.2 del libro', titulo: 'Carbonato, etapa 3', alerta: function (r) { return r.crit; },
      cambios: Object.assign({}, CARB, { mill: 'bolas', lF: log(3000), lP: log(34.907), D: 2.0, J: 40, phi: 75 }),
      fija: 'El molino de bolas en seco, de 2,0 m, con 40 % de carga a 75 % de la crítica: entra con 3 mm y sale con el P₈₀ que da el circuito del libro, 34,9 µm, 5 t/h.',
      resultado: function (r) { return energia(r) + ' Gira a ' + un(r.ball.N, 1, 'r/min') + ' con ' + un(r.ball.mb, 1, 't') + ' de bolas, en un tambor de ' + un(r.ball.L, 2, 'm') + ' de largo.'; } }
  ];

  /* ================= Las máquinas en isométrico y en corte ================= */
  var FIGCAP = {
    cuch: 'Molino de cuchillas con la tapa de adelante quitada. La carcasa, la criba y la transmisión son las del molino de martillos; el rotor es un tambor con tres cuchillas que pasan rozando dos cuchillas fijas de la carcasa. El material entra por el chute de arriba y sale por la criba de abajo hacia la tolva de descarga.',
    bolas: 'Molino de bolas de 3 m con la mitad del tambor que mira al lector quitada entre dos planos: en la artesa de atrás giran los levantadores con la carga de la simulación a lo largo de todo el tambor, y en el corte del lado de la descarga se ve la sección entera de la carga. La corona y el piñón mueven el tambor; el mineral entra por el muñón de la izquierda y sale por el trommel de la derecha.',
    mand: 'Trituradora de mandíbulas de un solo toggle con la placa lateral de adelante quitada. El eje excéntrico, arriba, mueve la biela; el toggle la empuja abajo contra la mandíbula fija y la varilla con su resorte la devuelve. Las rocas de la simulación van en el plano del corte.',
    rod: 'Trituradora de rodillos dobles con la tapa lateral de adelante quitada. El rodillo de la derecha es flotante: sus chumaceras se apoyan en resortes que ceden si entra algo que no se rompe. Cada rodillo lleva su polea, sus correas y su motor.',
    mart: 'Molino de martillos con la tapa de adelante quitada. El rotor en voladizo gira con sus cuatro filas de martillos; el material entra por el chute de arriba y sale por la criba perforada de abajo hacia la tolva de descarga.',
    disc: 'Molino de discos de un solo rotor, con la mitad de abajo de la puerta y del disco fijo quitada entre el cubo y el anillo de los pernos. El material baja de la tolva por el tubo que entra al ojo del disco fijo, avanza en espiral por la luz entre los dos discos y sale por la periferia a la carcasa, que lo descarga por abajo al recipiente. La puerta va sostenida por cuatro varillas con resortes: ceden si entra algo que no se rompe, y con sus tuercas se ajusta la luz. El rotor dibujado gira unas diez veces más despacio que uno real, que gira entre 350 y 700 r/min según McCabe.'
  };
  var REGIMEN = { 'Deslizamiento': 'la carga apenas se levanta y resbala contra la pared: casi no hay molienda.', 'Cascada': 'las bolas ruedan sobre la superficie de la carga: molienda fina por frotación, con poco impacto.', 'Catarata': 'las bolas se despegan en el hombro y caen sobre el pie de la carga: el régimen de impacto que se busca en la operación normal.', 'Catarata intensa': 'las bolas vuelan por encima de la carga y golpean el revestimiento: más desgaste que molienda.', 'Centrifugado': 'la fuerza centrífuga supera al peso y la carga gira pegada a la pared: no hay molienda.' };
  function bolasEnSeccion(J) { return Math.round(0.8 * J / 100 * 3364 / 50) * 50; }
  var SIMCAP = {
    cuch: function () { return 'Las cuchillas del rotor pasan rozando las cuchillas fijas de la carcasa y cortan el material como unas tijeras. No hace falta que la partícula se fracture, y por eso este equipo sirve para la cáscara húmeda y fibrosa, que en un molino de impacto solo se aplasta. Sale lo que pasa por la criba de abajo, cuya abertura fija el tamaño. La simulación usa la mecánica de partículas del molino de martillos con el rotor de cuchillas.'; },
    bolas: function (r) { var b = r.ball; return 'Es una simulación de elementos discretos: unas ' + num(bolasEnSeccion(b.J), 0) + ' bolas de acero de entre 4 y 6 cm, de 5 cm en promedio, y granos de mineral en una sección del tambor con sus levantadores, girando a φ = ' + un(b.phi, 0, '%') + ' de la crítica. En ' + b.reg.toLowerCase() + ', ' + REGIMEN[b.reg] + ' Los destellos son impactos de bola contra mineral; el mineral se fractura con impactos repetidos y los finos se descargan. Como el régimen depende solo de ω²R/g, la simulación es dinámicamente semejante al molino real aunque su escala sea otra.'; },
    mand: function () { return 'La mandíbula móvil oscila impulsada por la excéntrica y aprieta el material contra la fija. Una partícula se fractura cuando queda atrapada entre las dos; los fragmentos descienden hasta pasar por la abertura de descarga, que fija el tamaño máximo del producto. No produce finos.'; },
    rod: function () { return 'Los rodillos giran en sentidos opuestos y arrastran el material por fricción hacia la luz. Solo pasan las partículas que caben; las demás se fracturan en la línea de contacto. Por eso el producto es uniforme, con un n alto, y con pocos finos.'; },
    mart: function () { return 'Los martillos giran a gran velocidad periférica y golpean el material, que rebota contra la carcasa y vuelve a ser golpeado. Solo sale lo que pasa por la criba de la parte inferior: la abertura de la criba controla el tamaño del producto. La distribución es amplia, con un n bajo.'; },
    disc: function (r) { return 'El material entra por el ojo del disco fijo y avanza en espiral entre las ranuras del disco rotatorio, reduciéndose por fricción hasta salir por la periferia. Casi toda la energía se vuelve calor: el color del disco sigue la temperatura de salida, ' + un(r.Tout, 0, '°C') + '.'; }
  };
  // una simulación de partículas sin su propio lienzo: corre en las 900 × 490 unidades de la máquina, y la vista
  // «Corte» le presta el contexto del lienzo del armazón para dibujarla
  function nuevaSimulacion() {
    var a = new MillAnim({ getContext: function () { return null; } });
    a.resize = function () { this.W = 900; this.H = 490; };
    return a;
  }
  function rotulosMolino(rr, fm, X) {
    var angosta = (X.slot && X.slot.clientWidth) < 560, E = fm.D.ends, id = rr.mill.id, feed = 'F₈₀ = ' + tam(rr.F80), prod = 'P₈₀ = ' + tam(rr.P80), c = capTxt(rr.cap), L;
    if (id === 'bolas') {
      var b = rr.ball;
      L = [{ p: E.sec, a: 'd', e: 1, t: ['carga, J = ' + un(b.J, 0, '%'), b.reg.toLowerCase() + ', φ = ' + un(b.phi, 0, '%')] },
        { p: E.gear, a: 'i', e: 1, t: ['corona y piñón', 'N = ' + un(b.N, 1, 'r/min') + (angosta ? '' : ', N<sub>c</sub> = ' + un(b.Nc, 1, 'r/min'))] },
        { p: E.feed, a: 'd', t: ['alimentación', feed + ', ' + c] },
        { p: E.trommel, a: 'i', t: ['descarga por el trommel', prod] },
        { p: E.motor, a: 'i', t: ['motor', kwMot(rr.motor)] }];
    } else if (id === 'mand') {
      L = [{ p: E.gape, a: 'd', t: ['boca de alimentación', feed + ', ' + c] },
        { p: E.setting, a: 'd', t: ['abertura de descarga', (rr.oss ? 'Oₛₛ = ' + un(rr.oss * 25.4, 0, 'mm') + ', ' : '') + prod] },
        { p: E.fly, a: 'i', t: ['volante y eje excéntrico', 'mueven la biela'] },
        { p: E.motor, a: 'i', t: ['motor y correas', kwMot(rr.motor)] }];
    } else if (id === 'rod') {
      L = [{ p: E.bin, a: 'd', t: ['producto', prod] },
        { p: E.spring, a: 'i', t: ['resortes de alivio', 'dejan pasar lo que no se rompe'] },
        { p: E.motor, a: 'i', t: ['motores', kwMot(rr.motor)] }];
    } else if (id === 'disc') {
      L = [{ p: E.feed, a: 'd', t: ['alimentación por el ojo', feed + ', ' + c] },
        { p: E.gap, a: 'i', t: ['entre los dos discos', 'frotación, sale a ' + un(rr.Tout, 0, '°C')] },
        { p: E.springs, a: 'i', t: ['resortes de la puerta', 'ceden si entra algo duro'] },
        { p: E.out, a: 'i', t: ['descarga por la periferia', prod] },
        { p: E.motor, a: 'i', t: ['motor y correas', kwMot(rr.motor)] }];
    } else {
      L = [{ p: E.feed, a: 'd', t: ['alimentación', feed + ', ' + c] },
        { p: E.rotor, a: 'd', t: [id === 'cuch' ? 'rotor de cuchillas' : 'rotor y martillos', id === 'cuch' ? 'cortan contra las fijas' : 'golpean a alta velocidad'] },
        { p: E.screen, a: 'i', t: ['por la criba y la tolva', 'sale con ' + prod] },
        { p: E.motor, a: 'i', t: ['motor', kwMot(rr.motor)] }];
    }
    // en la pantalla angosta no caben al lado de la máquina: quedan los de la carga del molino de bolas, que van sobre
    // el tambor; lo demás está en los números de la escena
    if (angosta) L = L.filter(function (q) { return q.e; });
    X.rotulos(L.filter(function (q) { return q.p; }).map(function (q) { var p = fm.C.pr(q.p[0], q.p[1], q.p[2]); return { x: p[0], y: p[1], lado: q.a, lineas: q.t }; }));
  }
  // la ranura de la máquina: la isométrica y el corte, con una simulación para las dos vistas
  // la pausa y las velocidades de la simulación del molino, como en el explorador anterior: la simulación lleva su
  // propia velocidad (MillAnim.speed), así que el armazón no multiplica el tiempo
  var VEL_MOLINO = [{ valor: 0.5, texto: '½×' }, { valor: 1, texto: '1×' }, { valor: 2, texto: '2×' }];
  function ranuraMolino(cfg) {
    var Z = { sim: null, rr: null };
    function sim() { if (!Z.sim) Z.sim = nuevaSimulacion(); return Z.sim; }
    function conf(r, X) { Z.rr = cfg.res(r); sim().configure(Z.rr, { J: X.estado().J }); return Z.rr; }
    function reiniciar() { sim().reset(); }
    var maquina = {
      etiqueta: 'Máquina', tipo: 'iso', repetirTexto: 'Reiniciar', repetir: reiniciar, pausa: true, velocidades: VEL_MOLINO,
      variante: function (r) { return cfg.res(r).mill.id; },
      svg: function (v) { return 'fig/molienda/molino-' + v + '.svg'; },
      vista: function (v) { var d = ML_FIGS[v]; return [d.W, d.H]; },
      montar: function (slot, X) {
        var cv = document.createElement('canvas'); cv.className = 'ml-live'; cv.setAttribute('aria-hidden', 'true'); slot.appendChild(cv);
        this.fm = new FMill(slot, ML_FIGS[X.variante]);
      },
      poner: function (r, modo, X) { var rr = conf(r, X); this.dibujar(); rotulosMolino(rr, this.fm, X); },
      // con movimiento reducido o en pausa la máquina queda quieta: solo se vuelve a pintar si cambia el acercamiento
      cuadro: function (dt, r, X) {
        if (X.reducido() || X.pausada()) { var vb = X.svg && X.svg.getAttribute('viewBox'); if (vb === this.vb) return; this.vb = vb; } else { this.vb = null; sim().speed = X.velocidad(); sim().step(dt); }
        this.dibujar();
      },
      dibujar: function () {
        var a = sim(), rr = Z.rr;
        if (!this.fm || !rr || !a.geo || (a.cuch ? 'cuch' : a.kind) !== rr.mill.id) return;
        try { this.fm.draw(a, rr); } catch (e) { /* un cuadro que no se pudo pintar no detiene la página */ }
      },
      desmontar: function () { this.fm = null; }
    };
    var corte = {
      etiqueta: 'Corte', tipo: 'canvas', vista: [900, 490], repetirTexto: 'Reiniciar', repetir: reiniciar, pausa: true, velocidades: VEL_MOLINO,
      montar: function () {},
      poner: function (r, modo, X) { conf(r, X); this.dibujar(X); },
      cuadro: function (dt, r, X) { if (X.pausada()) return; if (!X.reducido()) { sim().speed = X.velocidad(); sim().step(dt); } this.dibujar(X); },
      dibujar: function (X) { var a = sim(); if (!a.W) return; X.limpiar(); a.ctx = X.ctx; a.fs = X.letra(15); a.draw(); }
    };
    return { titulo: cfg.titulo, ancha: true, alt: cfg.alt, vistas: [maquina, corte] };
  }

  /* ================= 1. La máquina ================= */
  var MECANISMO = {
    cuch: function (r) { return 'Las cuchillas cortan el material, que entra con F₈₀ = ' + tam(r.F80) + ' y sale por la criba con <b>P₈₀ = ' + tam(r.P80) + '</b>.'; },
    mand: function (r) { return 'La mandíbula móvil aprieta las rocas contra la fija: entran con ' + tam(r.F80) + ' y salen por la abertura con <b>P₈₀ = ' + tam(r.P80) + '</b>.'; },
    rod: function (r) { return 'Los rodillos aprietan el material en la luz: entra con ' + tam(r.F80) + ' y sale con <b>P₈₀ = ' + tam(r.P80) + '</b>.'; },
    mart: function (r) { return 'Los martillos golpean el material hasta que pasa por la criba: entra con ' + tam(r.F80) + ' y sale con <b>P₈₀ = ' + tam(r.P80) + '</b>.'; },
    bolas: function (r) { return 'Las bolas muelen por impacto y frotación, en ' + r.ball.reg.toLowerCase() + ': el material entra con ' + tam(r.F80) + ' y sale con <b>P₈₀ = ' + tam(r.P80) + '</b>.'; },
    disc: function (r) { return 'Los discos muelen por frotación entre sus caras: el material entra con ' + tam(r.F80) + ' y sale con <b>P₈₀ = ' + tam(r.P80) + '</b> a ' + un(r.Tout, 0, '°C') + '.'; }
  };
  function infoCorriente(r) {
    return 'Material: <b>' + esc(r.mat.name) + '</b>, ' + (r.wet ? 'en húmedo' : 'en seco') + '; entra con F₈₀ = ' + tam(r.F80) + ', el objetivo es P₈₀ = ' + tam(r.P80t) + ' y pasan ' + capTxt(r.cap) + '. ';
  }
  var MAQUINA = {
    id: 'maquina', titulo: 'La máquina', corto: 'Máquina',
    pregunta: '¿Cómo rompe el material esta máquina, y qué tamaño entrega?',
    controles: ['mill', 'mat'], mas: ['modo', 'hum', 'sol', 'cEsp'], datos: ['lF', 'lP'],
    info: function (r) { return infoCorriente(r) + '<button type="button" data-ir="seleccion">Cambiar en La selección</button>'; },
    kpis: function (r) {
      return [
        { etiqueta: 'Razón de reducción', valor: num(r.rr, r.rr < 10 ? 1 : 0) + NB + ': 1', nota: 'la máquina llega a ' + r.mill.rrMax + NB + ': 1' + (r.mill.rrExpl ? ', según el explorador' : ''), alerta: r.rr > r.mill.rrMax },
        { etiqueta: 'P₈₀ del producto', valor: tam(r.P80), nota: r.clamped ? 'limitado; el objetivo era ' + tam(r.P80t) : 'el del objetivo', alerta: r.clamped },
        { etiqueta: 'Avisos', valor: String(r.warns.length), nota: r.crit ? 'la selección es inviable' : r.warns.length ? 'opera con advertencias' : 'selección viable', alerta: r.crit }
      ];
    },
    veredicto: function (r) {
      var cr = r.warns.filter(function (w) { return w.c; });
      if (cr.length) return { alerta: true, html: corto(cr[0].t) };
      return { alerta: false, html: MECANISMO[r.mill.id](r) + (r.warns.length ? ' Opera con ' + nAvisos(r.warns.length) + '.' : '') };
    },
    prediccion: {
      base: { mat: 'cascarah', hum: 300, mill: 'cuch' }, llevar: { mat: 'cascarah', hum: 300, mill: 'mart' },
      pregunta: function () { return 'La cáscara húmeda del proyecto pasa por el molino de cuchillas. Si se lleva al molino de martillos, ¿qué pasa?'; },
      opciones: ['Muele igual, con otro mecanismo', 'Se aplasta, tapa la criba y la selección queda inviable', 'Gasta menos energía, porque golpea en vez de cortar'],
      instruccion: 'Escoja la cáscara húmeda y el molino de martillos, y mire el veredicto.',
      cumple: function (st) { return st.mat === 'cascarah' && st.mill === 'mart'; },
      correcta: function (rn, rb) { return rn.warns.some(function (w) { return w.c && /se corta/.test(w.t); }) ? 1 : rn.Eeq < rb.Eeq * 0.98 ? 2 : 0; },
      explica: function (rn) {
        var w = rn.warns.filter(function (q) { return /se corta/.test(q.t); })[0];
        return (w ? esc(w.t) : 'El molino de martillos la acepta con esta corriente.') + ' La cáscara con 75 % de agua es blanda y fibrosa: no se fractura por impacto, se corta.';
      }
    },
    figuras: [ranuraMolino({ titulo: 'La máquina en operación', res: function (r) { return r; },
      alt: 'La máquina de reducción escogida, en isométrico con una parte de la carcasa quitada para ver por dentro, o en corte, movida por una simulación de partículas: el material entra, se rompe según el mecanismo de la máquina y sale con el tamaño del producto.' })],
    calculo: function (r) {
      var m = r.mill;
      return {
        intro: 'La máquina recibe el material con su F₈₀ y lo entrega con el P₈₀ que puede alcanzar. El cálculo dice qué producto sale, cuánto se redujo el tamaño y cómo rompe esta máquina.',
        pasos: [
          { titulo: 'El producto que alcanza la máquina',
            texto: 'Cada máquina tiene un intervalo de producto. Si el objetivo cae fuera de él, el explorador calcula con el extremo que la máquina sí alcanza, y en ningún caso con un producto más grueso que F₈₀/1,2.',
            ec: 'P_{80} = \\min\\left[\\max(P_{80,\\text{obj}},\\,P_{\\text{mín}}),\\;P_{\\text{máx}},\\;F_{80}/1{,}2\\right]',
            num: 'P_{80} = \\min\\left[\\max(' + kn(r.P80t, 0) + ',\\,' + kn(r.pminUm, 0) + '),\\;' + kn(r.pmaxUm, 0) + ',\\;' + kn(r.F80 / 1.2, 0) + '\\right] = ' + kn(r.P80, 0) + '\\ \\mu\\mathrm{m}',
            res: r.clamped ? 'El objetivo, ' + tam(r.P80t) + ', queda fuera del alcance ' + de(m.id) + '.' : 'El objetivo queda dentro del alcance ' + de(m.id) + '.',
            fuente: 'Los intervalos son los de la tabla 7.2 del libro donde los da; los que la tabla no trae son del explorador.', libro: ['reduccion-de-tamano.html#tbl-red-maquinas', 'Libro, tabla 7.2'] },
          { titulo: 'La razón de reducción',
            texto: 'La razón de reducción compara el tamaño que entra con el que sale. Una máquina tiene una razón máxima típica; una reducción más grande se hace en varias etapas en serie.',
            ec: 'R_r = \\frac{F_{80}}{P_{80}}',
            num: 'R_r = \\frac{' + kn(r.F80, 0) + '}{' + kn(r.P80, 0) + '} = ' + kn(r.rr, 1) + ' \\qquad R_{r,\\text{máx}} = ' + m.rrMax,
            fuente: 'La razón máxima es la de la tabla 7.2 donde la da; la de la trituradora, 6, es la de cada etapa de trituración en el libro. La tabla no da razón para el molino de martillos, el de cuchillas ni el de discos: sus razones máximas, 40, 15 y 600, son del explorador.', libro: ['reduccion-de-tamano.html#sec-red-equipos', 'Libro, sección 7.4'] },
          r.oss ? { titulo: 'La abertura de la trituradora',
            texto: 'Lo que sale de una trituradora de mandíbulas lo gobierna su abertura del lado abierto, la luz abajo de la cámara cuando la mandíbula móvil está más lejos de la fija. Bond da la abertura que deja un producto, con el índice por tonelada corta.',
            ec: 'P_{80} = 25\\,400\\,O_{ss}\\,(0{,}04\\,W_i + 0{,}40)',
            num: 'O_{ss} = \\frac{' + kn(r.P80, 0) + '}{25\\,400 \\times (0{,}04 \\times ' + kn(r.mat.WiC, 2) + ' + 0{,}40)} = ' + kn(r.oss, 2) + '\\ \\mathrm{pulgadas} = ' + kn(r.oss * 25.4, 0) + '\\ \\mathrm{mm}',
            fuente: 'Oₛₛ en pulgadas; el 25 400 las pasa a micrómetros.', libro: ['reduccion-de-tamano.html#eq-red-oss', 'Libro, ecuación 7.16'] } : null,
          { titulo: 'La máquina', texto: FIGCAP[m.id] },
          { titulo: 'La simulación', texto: SIMCAP[m.id](r) + ' Los tamaños se dibujan en escala logarítmica entre F₈₀ y P₈₀: la simulación es un esquema del mecanismo, no una medida.' }
        ].filter(Boolean),
        libro: [['reduccion-de-tamano.html#sec-red-fractura', 'Sección 7.2, La rotura de un sólido'], ['reduccion-de-tamano.html#sec-red-equipos', 'Sección 7.4, Las máquinas'], ['reduccion-de-tamano.html#fig-red-maquinas', 'Figura 7.4, las máquinas abiertas']]
      };
    }
  };

  /* ================= 2. La selección ================= */
  var SELECCION = {
    id: 'seleccion', titulo: 'La selección', corto: 'Selección',
    pregunta: '¿Qué máquinas aceptan esta alimentación, llegan a este producto y aguantan el material?',
    controles: ['lF', 'lP', 'lC'], mas: ['mat', 'modo', 'hum', 'sol'], datos: ['lF', 'lP', 'lC'],
    info: function (r) { return 'Material: <b>' + esc(r.mat.name) + '</b>, ' + (r.wet ? 'en húmedo' : 'en seco') + '. Con un clic en la tabla se escoge la máquina. <button type="button" data-ir="maquina">Verla en La máquina</button>'; },
    kpis: function (r) {
      var c = cuenta(r), sirven = c.ok.length + c.adv.length;
      return [
        { etiqueta: 'Sirven sin avisos', valor: String(c.ok.length), nota: c.ok.length ? lista(c.ok) : 'ninguna', alerta: !sirven },
        { etiqueta: 'Sirven con avisos', valor: String(c.adv.length), nota: c.adv.length ? lista(c.adv) : 'ninguna' },
        { etiqueta: 'No sirven', valor: String(c.inv.length), nota: c.inv.length ? lista(c.inv) : 'ninguna' }
      ];
    },
    veredicto: function (r) {
      var c = cuenta(r), sirven = c.ok.concat(c.adv);
      var donde = 'Para ' + esc(r.mat.name.toLowerCase()) + ' que entra con ' + tam(r.F80) + ' y sale con ' + tam(r.P80t);
      if (!sirven.length) return { alerta: true, html: donde + ', ninguna máquina hace sola la reducción: divídala en etapas o cambie el producto.' };
      return { alerta: false, html: donde + ', sirve' + (sirven.length > 1 ? 'n <b>' + sirven.length + ' máquinas</b>' : ' <b>una máquina</b>') + ': ' + listaLarga(sirven) + (c.adv.length ? (c.adv.length === sirven.length ? (sirven.length > 1 ? ', todas con avisos' : ', con avisos') : '; con avisos, ' + listaLarga(c.adv)) : '') + '.' };
    },
    prediccion: {
      base: { lP: log(8000) }, llevar: { lP: log(500) },
      pregunta: function (rb) { var c = cuenta(rb), n = c.ok.length + c.adv.length; return 'Con el producto objetivo en 8 mm, ' + (n === 1 ? 'sirve una máquina' : n ? 'sirven ' + n + ' máquinas' : 'no sirve ninguna máquina') + '. Si el objetivo baja a 0,5 mm, ¿cuántas sirven?'; },
      opciones: ['Más máquinas', 'Las mismas', 'Menos máquinas'],
      instruccion: 'Lleve el producto objetivo a 0,5 mm y mire los números.',
      cumple: function (st) { return Math.abs(st.lP - log(500)) < 0.006; },
      correcta: function (rn, rb) { var a = cuenta(rb), b = cuenta(rn), na = a.ok.length + a.adv.length, nb = b.ok.length + b.adv.length; return nb > na ? 0 : nb < na ? 2 : 1; },
      explica: function (rn, rb) {
        var a = cuenta(rb), b = cuenta(rn), na = a.ok.concat(a.adv), nb = b.ok.concat(b.adv);
        return 'Con 8 mm ' + (na.length ? (na.length > 1 ? 'sirven ' : 'sirve ') + listaLarga(na) : 'no sirve ninguna') + '; con 0,5 mm, ' + (nb.length ? (nb.length > 1 ? 'sirven ' : 'sirve ') + listaLarga(nb) : 'ninguna') + '. Un producto más fino deja por fuera a las máquinas que no bajan hasta él y sube la razón de reducción, que puede pasar de la máxima de cada una.';
      }
    },
    figuras: [{
      titulo: 'Las seis máquinas con su corriente', ancha: true, tipo: 'html',
      alt: 'Tabla de las seis máquinas de reducción con sus límites (boca de entrada, producto alcanzable, razón de reducción, capacidad, humedad y molienda húmeda) y el resultado de cada una con la corriente del estudiante; debajo, los avisos de la máquina escogida y la ficha del material.',
      montar: function (div, X) {
        div.classList.add('ml-sel');
        div.addEventListener('click', function (ev) { var b = ev.target.closest('[data-mill]'); if (b) X.app.cambiar('mill', b.getAttribute('data-mill')); });
      },
      poner: function (r, modo, X) {
        var c = cuenta(r), m0 = r.mill.id;
        var h = '<table class="ml-tabla ml-maq"><thead><tr><th>Máquina</th><th>Boca</th><th>Producto</th><th>Razón máx.</th><th>t/h típicas</th><th>Humedad en seco</th><th>En húmedo</th><th class="sym">n</th><th>Con su corriente</th></tr></thead><tbody>';
        MILLS.forEach(function (m) {
          var q = c.res[m.id], st = q.status === 'viable' ? 'sirve' : q.status === 'advertencias' ? nAvisos(q.warns.length) : 'no sirve';
          h += '<tr' + (m.id === m0 ? ' class="sel"' : '') + '><td><button type="button" data-mill="' + m.id + '" aria-pressed="' + (m.id === m0) + '"><b>' + esc(m.short) + '</b><small>' + esc(m.mech) + '</small></button></td>' +
            '<td>≤' + NB + num(m.fmax, 0) + NB + 'mm</td><td>' + tam(m.pmin * 1000) + ' a ' + tam(m.pmax * 1000) + '</td><td>' + m.rrMax + NB + ': 1</td><td>' + num(m.capMin, m.capMin < 1 ? 1 : 0) + ' a ' + num(m.capMax, 0) + '</td>' +
            '<td>≤' + NB + num(m.humMax, 0) + NB + '%</td><td>' + (m.wet ? 'sí' : 'no') + '</td><td>' + num(m.n, 1) + '</td>' +
            '<td class="' + (q.crit ? 'mal' : '') + '">' + st + (q.crit ? '' : '<small>' + un(q.Eeq, q.Eeq < 10 ? 2 : 1, 'kWh/t') + '</small>') + '</td></tr>';
        });
        h += '</tbody></table><div class="ml-sel-pie"><div><h3>Avisos ' + de(m0) + '</h3>';
        h += r.warns.length ? '<ul class="ml-avisos">' + r.warns.map(function (w) { return '<li class="' + (w.c ? 'c' : '') + '"><span aria-hidden="true">' + (w.c ? '!' : 'i') + '</span>' + esc(w.t) + '</li>'; }).join('') + '</ul>' :
          '<p class="ml-ok">La selección es viable: la máquina acepta la alimentación, alcanza el producto y opera dentro de sus límites de humedad, temperatura y capacidad.</p>';
        var mt = r.mat;
        h += '</div><div><h3>' + esc(mt.name) + '</h3><dl class="ml-ficha">' +
          '<dt>Índice de Bond, Wi</dt><dd>' + (mt.Wi == null ? 'no tiene' : un(mt.Wi, 1, 'kWh/t')) + '</dd><dt>Fuente del Wi</dt><dd>' + esc(mt.WiSrc) + '</dd>' +
          '<dt>Dureza de Mohs</dt><dd>' + esc(mt.mohs) + '</dd><dt>Calor específico</dt><dd>' + un(mt.cp, 2, 'kJ/(kg·K)') + '</dd>' +
          '<dt>Humedad típica</dt><dd>' + (mt.noBond ? '75' + NB + '% en base húmeda' : un(mt.hum, 1, '%')) + '</dd><dt>Temperatura límite</dt><dd>' + (mt.tmax ? un(mt.tmax, 0, '°C') : 'no tiene') + '</dd></dl>' +
          '<p class="ml-nota">' + esc(mt.note) + '</p></div></div>';
        X.figura.cuerpo.innerHTML = h;
      }
    }],
    calculo: function (r) {
      return {
        intro: 'El explorador revisa cada máquina con la misma corriente: si la acepta, si llega al producto y si aguanta el material. Lo que no cumple da un aviso; un aviso crítico deja la selección inviable.',
        pasos: [
          { titulo: 'Los límites de cada máquina',
            texto: 'La alimentación no puede pasar de la boca de entrada. El producto tiene que caer en el intervalo de la máquina, y la razón de reducción no debería pasar de su máxima típica. Fuera de la capacidad típica, la máquina queda chica o sobredimensionada. En seco, una humedad por encima del máximo de la máquina la tapa, y no todas admiten la molienda húmeda.',
            res: 'Con su corriente: F₈₀ = ' + tam(r.F80) + ', P₈₀ objetivo = ' + tam(r.P80t) + ', ' + capTxt(r.cap) + (r.wet ? ', en húmedo con ' + un(r.s.sol, 0, '%') + ' de sólidos.' : ', en seco con ' + un(r.s.hum, 1, '%') + ' de humedad.') },
          { titulo: 'El material y la máquina',
            texto: 'El material decide el mecanismo. Los fibrosos y elásticos se rompen mal por compresión y piden impacto o frotación; los húmedos y blandos, como la cáscara fresca, se cortan; los abrasivos gastan martillos y discos; los solubles no se muelen en pulpa; los sensibles al calor tienen una temperatura límite, y el polvo seco de carbón forma atmósferas explosivas.',
            res: r.mat.noBond ? 'La cáscara fresca lleva 70 a 90 % de humedad, como los desechos de fruta de la sección 7.9 del libro: húmeda no se fractura, y se muele en un molino de cuchillas.' : '',
            libro: r.mat.noBond ? ['reduccion-de-tamano.html#sec-red-blandos', 'Libro, sección 7.9'] : ['reduccion-de-tamano.html#tbl-red-escoger', 'Libro, tabla 7.6'] },
          { titulo: 'Los avisos de su selección',
            texto: r.warns.length ? 'Con ' + DEL[r.mill.id] + ' quedan ' + nAvisos(r.warns.length) + (r.crit ? ', y por lo menos uno es crítico:' : ':') : 'Con ' + DEL[r.mill.id] + ' no queda ningún aviso.',
            res: r.warns.length ? r.warns.map(function (w) { return (w.c ? 'Crítico. ' : '') + esc(w.t); }).join('<br>') : '' }
        ],
        libro: [['reduccion-de-tamano.html#tbl-red-maquinas', 'Tabla 7.2, intervalos típicos de las máquinas'], ['reduccion-de-tamano.html#tbl-red-escoger', 'Tabla 7.6, cómo escoger la máquina por el material'], ['reduccion-de-tamano.html#sec-red-fractura', 'Sección 7.2, La rotura de un sólido']]
      };
    }
  };

  /* ================= 3. El molino de bolas ================= */
  var BOLAS = {
    id: 'bolas', titulo: 'El molino de bolas', corto: 'Bolas',
    pregunta: '¿A qué velocidad gira el tambor, y cuántas bolas y qué largo pide la potencia?',
    controles: ['phi', 'D', 'J'], mas: [], datos: ['phi', 'D'],
    info: function (r) {
      if (r.mill.id === 'bolas') return 'Molino de bolas con ' + esc(r.mat.name.toLowerCase()) + ': entra con ' + tam(r.F80) + ', sale con ' + tam(r.P80) + ' y toma <b>' + kw(r.Peje) + '</b> en el eje. <button type="button" data-ir="motor">Cambiar en La potencia y el motor</button>';
      return 'El equipo escogido es ' + DEL[r.mill.id] + '; esta escena muestra un molino de bolas con el mismo material y la misma corriente. <button type="button" data-ml-bolas>Escoger el molino de bolas</button>';
    },
    kpis: function (r) {
      var b = deBolas(r).ball;
      return [
        { etiqueta: 'Velocidad del tambor', valor: num(b.N, 1), unidad: 'r/min', nota: 'φ = ' + un(b.phi, 0, '%') + ' de Nc = ' + un(b.Nc, 1, 'r/min'), alerta: b.phi >= 100 },
        { etiqueta: 'Bolas', valor: num(b.mb, b.mb < 10 ? 2 : 1), unidad: 't', nota: 'Kwb = ' + num(b.kwb, 2) + ' kW por t corta, con J = ' + un(b.J, 0, '%') },
        { etiqueta: 'Largo del tambor', valor: num(b.L, 2), unidad: 'm', nota: 'L/D = ' + num(b.LD, 2) + (b.bola ? ', bola de ' + un(b.bola, 0, 'mm') : '') }
      ];
    },
    veredicto: function (r) {
      var b = deBolas(r).ball;
      var ld = b.LD && (b.LD < 0.8 || b.LD > 2) ? ' El tambor queda ' + (b.LD < 0.8 ? 'corto' : 'largo') + ' para su diámetro, con L/D = ' + num(b.LD, 2) + '.' : '';
      return { alerta: b.reg === 'Centrifugado', html: 'A φ = ' + un(b.phi, 0, '%') + ' la carga trabaja en <b>' + b.reg.toLowerCase() + '</b>: ' + REGIMEN[b.reg].split(':')[0] + '.' + ld };
    },
    prediccion: {
      base: { mill: 'bolas', phi: 75 }, llevar: { mill: 'bolas', phi: 105 },
      pregunta: function (rb) { return 'A 75 % de la crítica la carga trabaja en ' + rb.ball.reg.toLowerCase() + '. Si el tambor gira a 105 % de la crítica, ¿qué hace la carga?'; },
      opciones: ['Las bolas caen con más fuerza y muelen más', 'Se pega a la pared y deja de moler', 'Sigue igual, en catarata'],
      instruccion: 'Lleve la velocidad a 105 % y mire la carga en la figura.',
      cumple: function (st) { return st.mill === 'bolas' && st.phi >= 104.5; },
      correcta: function (rn, rb) { return rn.ball.reg === 'Centrifugado' ? 1 : rn.ball.reg === rb.ball.reg ? 2 : 0; },
      explica: function (rn, rb) { return 'A 105 % el tambor gira a ' + un(rn.ball.N, 1, 'r/min') + ', por encima de la velocidad crítica de ' + un(rn.ball.Nc, 1, 'r/min') + ': arriba del tambor el peso de una bola ya no alcanza para despegarla de la pared, y la carga centrifuga. A 75 % giraba a ' + un(rb.ball.N, 1, 'r/min') + ', en ' + rb.ball.reg.toLowerCase() + '.'; }
    },
    figuras: [ranuraMolino({ titulo: 'El molino de bolas', res: deBolas,
      alt: 'El molino de bolas en isométrico, con la mitad del tambor quitada, o en corte: las bolas suben con los levantadores y caen según la fracción de la velocidad crítica; con la velocidad cambian el hombro y el pie de la carga.' })],
    calculo: function (r) {
      var B = deBolas(r), b = B.ball, cs = b.phi / 100, Jf = b.J / 100, Lft = b.L / 0.3048, seco = !B.wet;
      return {
        intro: 'El tambor sube la carga de bolas por la pared y la deja caer. El cálculo da la velocidad de giro, la potencia que mueve cada tonelada de bolas y, con la potencia que pide la molienda, las bolas, el largo del tambor y la bola de reposición, como el ejemplo 7.2 del libro.',
        pasos: [
          { titulo: 'La velocidad crítica',
            texto: 'Arriba del tambor, el peso de una bola pegada al revestimiento tiene que poner la fuerza centrípeta. A la velocidad crítica ya no alcanza, y la bola no se despega nunca. Los molinos se diseñan con la forma que deja por fuera la bola, porque Bond ajustó a ella sus ecuaciones de la potencia y de la bola.',
            ec: 'N_c = \\frac{42{,}3}{\\sqrt{D}}\\ \\ \\mathrm{r/min}',
            num: 'N_c = \\frac{42{,}3}{\\sqrt{' + kn(b.D, 1) + '}} = ' + kn(b.Nc, 1) + '\\ \\mathrm{r/min}',
            fuente: 'D en metros, dentro del revestimiento. La forma con el radio de la bola da una velocidad un poco más alta.', libro: ['reduccion-de-tamano.html#eq-red-critica', 'Libro, ecuación 7.4'] },
          { titulo: 'La velocidad del tambor',
            texto: 'El molino gira a una fracción φ de la velocidad crítica.',
            ec: 'N = \\varphi\\,N_c',
            num: 'N = ' + kn(cs, 2) + ' \\times ' + kn(b.Nc, 1) + ' = ' + kn(b.N, 1) + '\\ \\mathrm{r/min}',
            fuente: 'El ejemplo 7.2 hace la misma cuenta con el molino del carbonato, de 2,0 m, a 75 % de la crítica.', libro: ['reduccion-de-tamano.html#exm-red-molino', 'Libro, ejemplo 7.2'] },
          { titulo: 'La potencia por tonelada de bolas',
            texto: 'Bond dio la potencia que mueve cada tonelada corta de bolas en un molino húmedo de rebose. Crece con el diámetro y con la velocidad, y cae cuando la carga pasa de cierto llenado, porque una carga muy llena tiene su centro de gravedad cerca del eje.',
            ec: 'K_{wb} = 2{,}8\\,D^{0{,}4}\\,(3{,}2 - 3J)\\,\\varphi\\left(1 - \\frac{0{,}1}{2^{\\,9 - 10\\varphi}}\\right)',
            num: 'K_{wb} = 2{,}8 \\times ' + kn(b.Dft, 2) + '^{0{,}4} \\times (3{,}2 - 3 \\times ' + kn(Jf, 2) + ') \\times ' + kn(cs, 2) + '\\left(1 - \\frac{0{,}1}{2^{' + kn(9 - 10 * cs, 1) + '}}\\right) = ' + kn(b.kwb0, 2) + '\\ \\mathrm{kW/t\\ corta}' + (seco ? ' \\\\ K_{wb} = ' + kn(b.kwb0, 2) + ' \\times 1{,}08 = ' + kn(b.kwb, 2) + '\\ \\mathrm{kW/t\\ corta}' : ''),
            fuente: 'D en pies, dentro del revestimiento. En seco y con descarga por parrilla se multiplica por 1,08; el explorador supone parrilla en seco y rebose en húmedo.', libro: ['reduccion-de-tamano.html#eq-red-kwb', 'Libro, ecuación 7.6'] },
          { titulo: 'Las bolas y el largo del tambor',
            texto: 'Las toneladas de bolas son la potencia que pide la molienda dividida por lo que mueve cada una, y el largo sale del volumen que ocupan con el llenado J.',
            ec: 'm_b = \\frac{P_{\\text{eje}}}{K_{wb}} \\qquad m_b = \\frac{J\\,D^2 L}{8{,}4}',
            num: 'm_b = \\frac{' + kn(B.Peje, 1) + '}{' + kn(b.kwb, 2) + '} = ' + kn(b.mbC, 2) + '\\ \\mathrm{t\\ cortas} = ' + kn(b.mb, 2) + '\\ \\mathrm{t} \\\\ L = \\frac{8{,}4 \\times ' + kn(b.mbC, 2) + '}{' + kn(Jf, 2) + ' \\times ' + kn(b.Dft, 2) + '^2} = ' + kn(Lft, 2) + '\\ \\mathrm{pies} = ' + kn(b.L, 2) + '\\ \\mathrm{m}',
            res: 'El tambor mide ' + un(b.D, 1, 'm') + ' × ' + un(b.L, 2, 'm') + ', con L/D = ' + num(b.LD, 2) + '. El molino del ejemplo 7.2 tiene L/D = 1,18; el explorador avisa por debajo de 0,8 y por encima de 2.',
            fuente: 'La potencia en el eje es la de la escena La potencia y el motor; D y L en pies.', libro: ['reduccion-de-tamano.html#eq-red-tb', 'Libro, ecuación 7.7'] },
          { titulo: 'La bola de reposición',
            texto: 'La bola de reposición es la que apenas rompe las partículas más grandes de la alimentación: va como la raíz del tamaño que tiene que romper.',
            ec: 'B = \\left(\\frac{F_{80}}{K_B}\\right)^{1/2}\\left(\\frac{S_g\\,W_i}{100\\,\\varphi\\,\\sqrt{D}}\\right)^{1/3}',
            num: b.bola ? 'B = \\left(\\frac{' + kn(B.F80, 0) + '}{' + b.KB + '}\\right)^{1/2}\\left(\\frac{' + kn(B.mat.Sg, 2) + ' \\times ' + kn(B.mat.WiC, 2) + '}{100 \\times ' + kn(cs, 2) + ' \\times \\sqrt{' + kn(b.Dft, 2) + '}}\\right)^{1/3} = ' + kn(b.bola / 25.4, 2) + '\\ \\mathrm{pulgadas} = ' + kn(b.bola, 0) + '\\ \\mathrm{mm}' : '',
            res: b.bola ? '' : 'Sin índice de trabajo no hay bola de reposición: la cáscara húmeda no se muele en un molino de bolas.',
            fuente: 'F₈₀ en µm, el índice de trabajo por tonelada corta y D en pies; la constante del denominador vale 335 en seco y 350 en húmedo. La gravedad específica es la de la tabla 7.4 para la caliza, el carbón y la arcilla, y del explorador para los demás materiales.', libro: ['reduccion-de-tamano.html#eq-red-bola', 'Libro, ecuación 7.8'] },
          { titulo: 'El régimen de la carga',
            texto: 'El explorador nombra el régimen por la fracción de la crítica: deslizamiento por debajo de 45 %, cascada hasta 65 %, catarata hasta 85 %, catarata intensa hasta 100 % y centrifugado desde ahí. Los molinos de bolas giran entre 65 y 80 % de la crítica, y el libro explica con su ecuación dónde se suelta la bola de afuera.',
            res: 'A ' + un(b.phi, 0, '%') + ': ' + b.reg.toLowerCase() + ', ' + REGIMEN[b.reg],
            libro: ['reduccion-de-tamano.html#eq-red-suelta', 'Libro, ecuación 7.5'] },
          { titulo: 'La carga y la simulación',
            texto: 'La carga ocupa la fracción J del volumen del tambor. ' + SIMCAP.bolas(B) }
        ],
        libro: [['reduccion-de-tamano.html#sec-red-molino', 'Sección 7.5, El molino de bolas por dentro'], ['reduccion-de-tamano.html#exm-red-molino', 'Ejemplo 7.2, el molino del caso'], ['reduccion-de-tamano.html#fig-red-bolas', 'Figura 7.5, el molino de bolas abierto']]
      };
    }
  };

  /* ================= 4. La ley de Bond ================= */
  // ejes logarítmicos del tamaño, de 10 µm a 1 m, comunes a las gráficas de la energía y del producto
  function ejeTam(X0, X1) {
    return { x: function (um) { return X0 + (log(um) - 1) / 5 * (X1 - X0); }, u: function (x) { return Math.pow(10, 1 + (x - X0) / (X1 - X0) * 5); } };
  }
  var TICKS_TAM = [[10, '10 µm'], [100, '100 µm'], [1000, '1 mm'], [1e4, '10 mm'], [1e5, '100 mm'], [1e6, '1 m']];
  var LEYES = (function () {
    var S = {}, X0 = 58, X1 = 426, Y0 = 40, Y1 = 316, ex = ejeTam(X0, X1);
    function ye(e) { return Y1 - (log(e) + 2) / 4 * (Y1 - Y0); }
    function camino(f, F) {
      var d = '', on = false, hi = log(F * 0.995);
      for (var i = 0; i <= 160; i++) { var um = Math.pow(10, 1 + (hi - 1) * i / 160), e = f(um); if (!(e > 0.0005)) { on = false; continue; } d += (on ? 'L' : 'M') + ex.x(um).toFixed(1) + ' ' + ye(Math.min(e, 400)).toFixed(1); on = true; }
      return d;
    }
    function leer(x) {
      var r = S.r, um = ex.u(entre(x, X0, X1));
      set(S.hx, { x1: entre(x, X0, X1), x2: entre(x, X0, X1), opacity: 1 });
      if (r.noBond) return;
      if (um >= r.F80) { S.lee.textContent = 'P₈₀ = ' + tam(um) + ' no es menor que F₈₀:'; S.lee2.textContent = 'no hay reducción.'; return; }
      var b = 10 * r.mat.Wi * (1 / Math.sqrt(um) - 1 / Math.sqrt(r.F80)), k = r.CK * Math.log(r.F80 / um), rt = r.CR * (1 / um - 1 / r.F80);
      S.lee.textContent = 'Con P₈₀ = ' + tam(um) + ', en kWh/t: Bond ' + num(b, 2) + ',';
      S.lee2.textContent = 'Kick ' + num(k, 2) + ' y Rittinger ' + num(rt, 2) + '. Un clic fija ese P₈₀.';
    }
    var AYUDA = ['Pase el cursor por la gráfica para leer las tres', 'leyes; un clic fija ese P₈₀.'];
    return {
      titulo: 'Las tres leyes', ancha: true, tipo: 'svg', vista: [440, 430],
      alt: 'Gráfica de la energía específica contra el P₈₀ del producto, las dos en escala logarítmica: la ley de Bond, la de Kick y la de Rittinger, ajustadas para pasar por el punto de operación, con la línea de la alimentación.',
      montar: function (g, X) {
        S.X = X;
        var ejes = S.ejes = s('g', {}, g);
        tx(ejes, X0, 24, 'energía, kWh/t (escala logarítmica)', 'f-t');
        var clip = s('clipPath', { id: 'mlClipE' }, s('defs', {}, g)); s('rect', { x: X0, y: Y0, width: X1 - X0, height: Y1 - Y0 }, clip);
        TICKS_TAM.forEach(function (t) { s('line', { x1: ex.x(t[0]), x2: ex.x(t[0]), y1: Y0, y2: Y1, class: 'f-rej' }, ejes); tx(ejes, ex.x(t[0]), Y1 + 18, t[1], 'f-ts', 'middle'); });
        [[0.01, '0,01'], [0.1, '0,1'], [1, '1'], [10, '10'], [100, '100']].forEach(function (t) { s('line', { x1: X0, x2: X1, y1: ye(t[0]), y2: ye(t[0]), class: 'f-rej' }, ejes); tx(ejes, X0 - 6, ye(t[0]) + 5, t[1], 'f-ts', 'end'); });
        s('path', { d: 'M' + X0 + ' ' + Y0 + 'V' + Y1 + 'H' + X1, class: 'f-eje' }, ejes);
        tx(ejes, X1, Y1 + 40, 'P₈₀ del producto (escala logarítmica)', 'f-t', 'end');
        S.leyes = s('g', {}, g);
        var cg = s('g', { 'clip-path': 'url(#mlClipE)' }, S.leyes);
        S.alim = s('line', { y1: Y0, y2: Y1, stroke: C.guia, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, cg);
        S.kick = s('path', { fill: 'none', stroke: C.azul, 'stroke-width': 2, 'stroke-dasharray': '7 5' }, cg);
        S.ritt = s('path', { fill: 'none', stroke: C.sec, 'stroke-width': 2, 'stroke-dasharray': '2 4' }, cg);
        S.bond = s('path', { fill: 'none', stroke: C.tinta, 'stroke-width': 2.8 }, cg);
        S.guiaP = s('line', { stroke: C.tinta, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, cg);
        S.pt = s('circle', { r: 7, fill: C.amarillo, stroke: C.tinta, 'stroke-width': 1.6 }, S.leyes);
        S.lbPt = tx(S.leyes, 0, 0, '', 'f-v f-halo');
        S.lbF = tx(S.leyes, 0, Y0 + 16, 'F₈₀', 'f-ts f-halo');
        // la leyenda, abajo a la izquierda, donde las curvas no llegan
        var ly = Y1 - 66;
        [['Bond', C.tinta, null, 2.8], ['Kick', C.azul, '7 5', 2], ['Rittinger', C.sec, '2 4', 2]].forEach(function (q, i) {
          var y = ly + i * 20, at = { x1: X0 + 12, x2: X0 + 40, y1: y, y2: y, stroke: q[1], 'stroke-width': q[3] };
          if (q[2]) at['stroke-dasharray'] = q[2];
          s('line', at, S.leyes); tx(S.leyes, X0 + 48, y + 5, q[0], 'f-ts');
        });
        S.hx = s('line', { y1: Y0, y2: Y1, stroke: C.tinta, 'stroke-width': 1, opacity: 0 }, g);
        // sin índice de Bond: el consumo específico
        S.nb = s('g', {}, g);
        S.nbT = [tx(S.nb, 24, 90, 'Bond, Kick y Rittinger no aplican', 'f-vg'),
          tx(S.nb, 24, 120, 'Las tres leyes describen materiales que se', 'f-ts'),
          tx(S.nb, 24, 140, 'fracturan. La cáscara húmeda se corta y no', 'f-ts'),
          tx(S.nb, 24, 160, 'tiene índice de trabajo.', 'f-ts'),
          tx(S.nb, 24, 210, '', 'f-v'), tx(S.nb, 24, 244, '', 'f-vg'), tx(S.nb, 24, 270, '', 'f-ts'), tx(S.nb, 24, 290, '', 'f-ts')];
        S.lee = tx(g, 18, 402, AYUDA[0], 'f-ts'); S.lee2 = tx(g, 18, 422, AYUDA[1], 'f-ts');
        var hit = s('rect', { x: X0, y: Y0, width: X1 - X0, height: Y1 - Y0, fill: 'transparent', style: 'cursor:crosshair' }, g);
        function px(ev) { var b = g.getBoundingClientRect(), k = Math.min(b.width / 440, b.height / 430), ox = (b.width - 440 * k) / 2; return (ev.clientX - b.left - ox) / k; }
        hit.addEventListener('pointermove', function (ev) { if (S.r) leer(px(ev)); });
        hit.addEventListener('pointerleave', function () { set(S.hx, { opacity: 0 }); S.lee.textContent = S.r && S.r.noBond ? '' : AYUDA[0]; S.lee2.textContent = S.r && S.r.noBond ? '' : AYUDA[1]; });
        hit.addEventListener('click', function (ev) { if (!S.r || S.r.noBond) return; var um = ex.u(entre(px(ev), X0, X1)); S.X.app.cambiar('lP', Math.round(entre(log(um), 1.3, 5.5) * 100) / 100); });
      },
      poner: function (r) {
        S.r = r;
        S.leyes.style.display = S.ejes.style.display = r.noBond ? 'none' : '';
        S.nb.style.display = r.noBond ? '' : 'none';
        if (r.noBond) {
          S.nbT[4].textContent = 'Consumo específico de corte';
          S.nbT[5].textContent = un(r.cEsp, 1, 'kWh/t') + ' de cáscara húmeda';
          S.nbT[6].textContent = 'Por tonelada de sólido seco: ' + un(r.Eeq, 1, 'kWh/t');
          S.nbT[7].textContent = 'Se multiplica por 1 + w = ' + num(1 + r.w, 2) + '.';
          S.lee.textContent = S.lee2.textContent = '';
          return;
        }
        if (S.lee.textContent === '') { S.lee.textContent = AYUDA[0]; S.lee2.textContent = AYUDA[1]; }
        var Wi = r.mat.Wi, F = r.F80;
        S.bond.setAttribute('d', camino(function (p) { return 10 * Wi * (1 / Math.sqrt(p) - 1 / Math.sqrt(F)); }, F));
        S.kick.setAttribute('d', r.Ebond > 0 ? camino(function (p) { return r.CK * Math.log(F / p); }, F) : '');
        S.ritt.setAttribute('d', r.Ebond > 0 ? camino(function (p) { return r.CR * (1 / p - 1 / F); }, F) : '');
        var xF = ex.x(F); set(S.alim, { x1: xF, x2: xF }); set(S.lbF, { x: Math.min(xF + 6, X1 - 30) });
        var xp = ex.x(r.P80), yp = r.Ebond > 0 ? entre(ye(r.Ebond), Y0, Y1) : Y1;
        set(S.pt, { cx: xp, cy: yp }); set(S.guiaP, { x1: xp, x2: xp, y1: yp, y2: Y1 });
        var der = xp < X1 - 150;
        set(S.lbPt, { x: der ? xp + 12 : xp - 12, y: Math.max(Y0 + 14, yp - 12), 'text-anchor': der ? 'start' : 'end' });
        S.lbPt.textContent = 'Bond: ' + un(r.Ebond, 2, 'kWh/t');
      }
    };
  })();
  var REGISTRO = (function () {
    var S = {}, X0 = 50, X1 = 386, Y0 = 40, Y1 = 300, ex = ejeTam(X0, X1);
    return {
      titulo: 'El registro de energía', tipo: 'svg', vista: [400, 400],
      alt: 'El registro de energía de Bond, 10 Wi/√x, contra el tamaño en escala logarítmica: el punto de la alimentación y el del producto, y la diferencia entre los dos, que es la energía de la etapa.',
      montar: function (g) {
        var ejes = S.ejes = s('g', {}, g);
        tx(ejes, X0, 24, 'registro de Bond, 10 Wᵢ/√x, kWh/t', 'f-t');
        TICKS_TAM.forEach(function (t) { s('line', { x1: ex.x(t[0]), x2: ex.x(t[0]), y1: Y0, y2: Y1, class: 'f-rej' }, ejes); tx(ejes, ex.x(t[0]), Y1 + 18, t[1].replace(' ', NB), 'f-ts', 'middle'); });
        s('path', { d: 'M' + X0 + ' ' + Y0 + 'V' + Y1 + 'H' + X1, class: 'f-eje' }, ejes);
        tx(ejes, X1, Y1 + 40, 'tamaño (escala logarítmica)', 'f-t', 'end');
        S.todo = s('g', {}, g);
        var clip = s('clipPath', { id: 'mlClipR' }, s('defs', {}, g)); s('rect', { x: X0, y: Y0, width: X1 - X0, height: Y1 - Y0 }, clip);
        S.curva = s('path', { fill: 'none', stroke: C.tinta, 'stroke-width': 2.4, 'clip-path': 'url(#mlClipR)' }, S.todo);
        S.hF = s('line', { stroke: C.guia, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, S.todo);
        S.flecha = s('line', { stroke: C.tinta, 'stroke-width': 3 }, S.todo);
        S.punta = s('path', { fill: C.tinta }, S.todo);
        S.pF = s('circle', { r: 6, fill: C.blanco, stroke: C.tinta, 'stroke-width': 1.6 }, S.todo);
        S.pP = s('circle', { r: 7, fill: C.amarillo, stroke: C.tinta, 'stroke-width': 1.6 }, S.todo);
        S.lbF = tx(S.todo, 0, 0, '', 'f-ts f-halo'); S.lbP = tx(S.todo, 0, 0, '', 'f-ts f-halo'); S.lbW = tx(S.todo, 0, 0, '', 'f-v f-halo');
        S.pie = [tx(g, X0 - 38, 364, '', 'f-ts'), tx(g, X0 - 38, 384, '', 'f-ts')];
        S.yt = [];
        for (var i = 0; i < 6; i++) S.yt.push(tx(ejes, X0 - 6, 0, '', 'f-ts', 'end'));
        S.nb = s('g', {}, g);
        S.nbT = [tx(S.nb, 24, 90, 'Sin índice no hay registro', 'f-vg'), tx(S.nb, 24, 120, 'La energía de la cáscara húmeda es el', 'f-ts'),
          tx(S.nb, 24, 140, 'consumo de corte por el agua que trae:', 'f-ts'), tx(S.nb, 24, 186, '', 'f-v'), tx(S.nb, 24, 210, '', 'f-v'), tx(S.nb, 24, 244, '', 'f-vg')];
      },
      poner: function (r) {
        S.todo.style.display = S.ejes.style.display = r.noBond ? 'none' : '';
        S.nb.style.display = r.noBond ? '' : 'none';
        if (r.noBond) {
          S.nbT[3].textContent = un(r.cEsp, 1, 'kWh/t') + ' de cáscara húmeda';
          S.nbT[4].textContent = '× (1 + w) = × ' + num(1 + r.w, 2);
          S.nbT[5].textContent = '= ' + un(r.Eeq, 1, 'kWh/t') + ' de sólido seco';
          S.pie[0].textContent = S.pie[1].textContent = '';
          return;
        }
        var Wi = r.mat.Wi, reg = function (x) { return 10 * Wi / Math.sqrt(x); }, rP = reg(r.P80), rF = reg(r.F80);
        var top = Math.max(1, rP * 1.3), paso = [0.2, 0.5, 1, 2, 5, 10, 20, 50][[0.2, 0.5, 1, 2, 5, 10, 20, 50].findIndex(function (p) { return top / p <= 5; })] || 100;
        top = Math.ceil(top / paso) * paso;
        var y = function (v) { return Y1 - v / top * (Y1 - Y0); };
        S.yt.forEach(function (t, i) { var v = i * paso; if (v > top + 1e-9) { t.textContent = ''; return; } set(t, { y: y(v) + 5 }); t.textContent = num(v, paso < 1 ? 1 : 0); });
        var d = '';
        for (var i = 0; i <= 120; i++) { var um = Math.pow(10, 1 + 5 * i / 120); d += (i ? 'L' : 'M') + ex.x(um).toFixed(1) + ' ' + Math.max(Y0 - 40, y(reg(um))).toFixed(1); }
        S.curva.setAttribute('d', d);
        var xF = ex.x(r.F80), xP = ex.x(r.P80), yF = y(rF), yP = y(rP);
        set(S.pF, { cx: xF, cy: yF }); set(S.pP, { cx: xP, cy: yP });
        set(S.hF, { x1: xP, x2: xF, y1: yF, y2: yF });
        set(S.flecha, { x1: xP, x2: xP, y1: yF, y2: yP + 9 });
        S.punta.setAttribute('d', 'M' + xP + ' ' + (yP + 2) + 'L' + (xP - 6) + ' ' + (yP + 12) + 'L' + (xP + 6) + ' ' + (yP + 12) + 'Z');
        set(S.lbF, { x: Math.min(xF + 8, X1), y: yF - 10, 'text-anchor': xF > X1 - 80 ? 'end' : 'start' }); S.lbF.textContent = 'alimentación: ' + num(rF, 2);
        set(S.lbP, { x: xP + 12, y: yP - 4 }); S.lbP.textContent = 'producto: ' + num(rP, 2);
        set(S.lbW, { x: xP + 12, y: (yF + yP) / 2 + 12 }); S.lbW.textContent = 'W = ' + un(r.Ebond, 2, 'kWh/t');
        S.pie[0].textContent = 'W = registro del producto − registro de la alimentación,';
        S.pie[1].textContent = 'con Wᵢ = ' + un(Wi, 1, 'kWh/t') + ' por tonelada métrica.';
      }
    };
  })();
  var BOND = {
    id: 'bond', titulo: 'La ley de Bond', corto: 'Bond',
    pregunta: '¿Cuánta energía por tonelada pide esta reducción de tamaño?',
    controles: ['mat', 'lF', 'lP'], mas: ['cWi', 'cEsp', 'hum'], datos: ['lF', 'lP'],
    info: function (r) {
      if (r.noBond) return 'La cáscara húmeda no tiene índice de Bond. Para ver las leyes con la caliza, cargue una etapa de la planta del carbonato. <button type="button" data-ml-cfg>Abrir las configuraciones</button>';
      return 'Material: <b>' + esc(r.mat.name) + '</b>, con Wi = ' + un(r.mat.Wi, 1, 'kWh/t') + '. El P₈₀ es el que alcanza ' + DEL[r.mill.id] + '. <button type="button" data-ir="maquina">Cambiar en La máquina</button>';
    },
    kpis: function (r) {
      if (r.noBond) return [
        { etiqueta: 'Consumo de corte', valor: num(r.cEsp, 1), unidad: 'kWh/t', nota: 'por tonelada de cáscara húmeda' },
        { etiqueta: 'Agua por kg seco', valor: num(r.w, 2), unidad: 'kg', nota: '1 + w = ' + num(1 + r.w, 2) },
        { etiqueta: 'Energía del equipo', valor: num(r.Eeq, 1), unidad: 'kWh/t', nota: 'por tonelada de sólido seco' }];
      return [
        { etiqueta: 'Energía de Bond', valor: num(r.Ebond, r.Ebond < 10 ? 2 : 1), unidad: 'kWh/t', nota: 'sin correcciones' },
        { etiqueta: 'Razón de reducción', valor: num(r.rr, r.rr < 10 ? 1 : 0) + NB + ': 1', nota: tam(r.F80) + ' a ' + tam(r.P80) },
        { etiqueta: 'Energía del equipo', valor: num(r.Eeq, r.Eeq < 10 ? 2 : 1), unidad: 'kWh/t', nota: r.EF > 1.0001 ? 'con las correcciones, × ' + num(r.EF, 3) : r.mill.eMed ? 'Bond, una primera estimación' : 'Bond sin corregir' }];
    },
    veredicto: function (r) {
      if (r.noBond) return { alerta: false, html: 'La cáscara húmeda no sigue a Bond: el molino gasta <b>' + un(r.Eeq, 1, 'kWh/t') + '</b> de sólido seco, el consumo de corte por el agua que trae.' };
      return { alerta: false, html: 'Con ' + esc(r.mat.name.toLowerCase()) + ' que entra con ' + tam(r.F80) + ' y sale con ' + tam(r.P80) + ', Bond pide <b>' + un(r.Ebond, r.Ebond < 10 ? 2 : 1, 'kWh/t') + '</b>; Kick y Rittinger dan lo mismo solo en ese punto.' };
    },
    prediccion: {
      base: { mat: 'caliza', hum: 2, mill: 'bolas', lF: log(3000), lP: log(140) }, llevar: { mat: 'caliza', hum: 2, mill: 'bolas', lF: log(3000), lP: log(35) },
      pregunta: function (rb) { return 'En el molino de bolas, la caliza de 3 mm molida a 140 µm pide ' + un(rb.Eeq, 1, 'kWh/t') + '. Si se muele a 35 µm, la cuarta parte, ¿cuánta energía pide?'; },
      opciones: ['El doble', 'Más del doble, pero menos de cuatro veces', 'Cuatro veces'],
      instruccion: 'Lleve el producto objetivo a 35 µm, con la caliza en el molino de bolas.',
      cumple: function (st) { return st.mat === 'caliza' && st.mill === 'bolas' && Math.abs(st.lP - log(35)) < 0.006 && Math.abs(st.lF - log(3000)) < 0.006; },
      correcta: function (rn, rb) { var q = rn.Eeq / rb.Eeq; return q < 2.15 ? 0 : q < 3.7 ? 1 : 2; },
      explica: function (rn, rb) {
        var qb = rn.Ebond / rb.Ebond, q = rn.Eeq / rb.Eeq;
        return 'Bond da ' + num(qb, 2) + ' veces: sería el doble con una alimentación infinita, y es un poco más porque la alimentación de 3 mm ya trae su registro de energía.' + (Math.abs(q - qb) > 0.01 ? ' Con la corrección de finura, que entra por debajo de 70 µm, la energía del equipo sube ' + num(q, 2) + ' veces: ' + un(rn.Eeq, 1, 'kWh/t') + '.' : ' La energía del equipo pasa a ' + un(rn.Eeq, 1, 'kWh/t') + '.');
      }
    },
    figuras: [LEYES, REGISTRO],
    calculo: function (r) {
      if (r.noBond) return {
        intro: 'La cáscara húmeda no se fractura: se corta. Por eso no tiene índice de trabajo, y su energía se toma de un consumo medido.',
        pasos: [
          { titulo: 'El consumo específico',
            texto: 'El consumo de corte va por tonelada de cáscara tal como llega de la juguera. El explorador lo pasa a tonelada de sólido seco con el agua que trae la cáscara, w kg por kg de sólido seco.',
            ec: 'E = e_c\\,(1 + w)',
            num: 'E = ' + kn(r.cEsp, 1) + ' \\times (1 + ' + kn(r.w, 2) + ') = ' + kn(r.Eeq, 1) + '\\ \\mathrm{kWh/t\\ de\\ s\\acute{o}lido\\ seco}',
            fuente: 'El control va entre 5 y 20 kWh/t, el intervalo del explorador para desgarradores y molinos de cuchillas; use el valor de su fuente. El libro trae energías medidas para alimentos y fibras.', libro: ['reduccion-de-tamano.html#tbl-red-energias', 'Libro, tabla 7.5'] },
          { titulo: 'Por qué no sirve Bond',
            texto: 'Bond, Kick y Rittinger describen materiales frágiles, que absorben energía hasta que falla una grieta. Un material blando, húmedo y fibroso se deforma sin romperse, y se diseña con energías medidas en la máquina.',
            libro: ['reduccion-de-tamano.html#sec-red-blandos', 'Libro, sección 7.9'] }
        ],
        libro: [['reduccion-de-tamano.html#sec-red-blandos', 'Sección 7.9, Alimentos, fibras y fármacos'], ['reduccion-de-tamano.html#tbl-red-energias', 'Tabla 7.5, energías medidas para alimentos y fibras']]
      };
      var Wi = r.mat.Wi, corta = r.mat.WiC, deJ = r.mat.id === 'maiz' || r.mat.id === 'azucar';
      return {
        intro: 'La ley de Bond da la energía por tonelada de una reducción de tamaño con el F₈₀ y el P₈₀. El cálculo pasa el índice a tonelada métrica, aplica la ley y ajusta las de Kick y Rittinger al mismo punto.',
        pasos: [
          { titulo: 'El índice de trabajo',
            texto: 'Bond publicó el índice por tonelada corta, de 907,18 kg. El explorador lo pasa a tonelada métrica, como el ejemplo 7.1, y con ese valor la ley da kWh por tonelada métrica con los tamaños en micrómetros. El maíz y el azúcar no tienen índice de Bond: el libro da para los alimentos duros entre 40 000 y 80 000 J/kg, y el explorador toma el extremo bajo.',
            ec: 'W_i\\,(\\text{t métrica}) = \\frac{W_i\\,(\\text{t corta})}{0{,}9072}',
            num: deJ ? 'W_i = \\frac{40\\,000\\ \\mathrm{J/kg}}{3600} = ' + kn(Wi, 2) + '\\ \\mathrm{kWh/t}' : r.mat.custom ? 'W_i = ' + kn(Wi, 1) + '\\ \\mathrm{kWh/t}\\quad(\\text{el que usted fijó})' : 'W_i = \\frac{' + kn(corta, 2) + '}{0{,}9072} = ' + kn(Wi, 2) + '\\ \\mathrm{kWh/t}',
            fuente: 'Fuente del índice: ' + esc(r.mat.WiSrc) + '.', libro: ['reduccion-de-tamano.html#tbl-red-indices', 'Libro, tabla 7.4'] },
          { titulo: 'La ley de Bond',
            texto: 'La energía de una etapa es el registro de energía del producto menos el de la alimentación.',
            ec: 'W = \\frac{10\\,W_i}{\\sqrt{P_{80}}} - \\frac{10\\,W_i}{\\sqrt{F_{80}}}',
            num: 'W = 10 \\times ' + kn(Wi, 1) + '\\left(\\frac{1}{\\sqrt{' + kn(r.P80, 0) + '}} - \\frac{1}{\\sqrt{' + kn(r.F80, 0) + '}}\\right) = ' + kn(r.Ebond, 3) + '\\ \\mathrm{kWh/t}',
            fuente: 'F₈₀ y P₈₀ en micrómetros; el P₈₀ es el que alcanza la máquina.', libro: ['reduccion-de-tamano.html#eq-red-bond', 'Libro, ecuación 7.3'] },
          { titulo: 'Kick y Rittinger en el mismo punto',
            texto: 'Las dos leyes antiguas se calibran para pasar por el punto de operación. Lejos de él se separan: hacia lo fino, Rittinger pide más que Bond y Kick menos; hacia lo grueso, al revés.',
            ec: 'W_{\\text{Kick}} = C_K\\ln\\frac{F_{80}}{P_{80}} \\qquad W_{\\text{Rittinger}} = C_R\\left(\\frac{1}{P_{80}} - \\frac{1}{F_{80}}\\right)',
            num: 'C_K = \\frac{' + kn(r.Ebond, 3) + '}{\\ln(' + kn(r.F80, 0) + '/' + kn(r.P80, 0) + ')} = ' + kn(r.CK, 3) + '\\ \\mathrm{kWh/t} \\\\ C_R = \\frac{' + kn(r.Ebond, 3) + '}{1/' + kn(r.P80, 0) + ' - 1/' + kn(r.F80, 0) + '} = ' + kn(r.CR, 0) + '\\ \\mathrm{kWh\\cdot\\mu m/t}',
            fuente: 'Las constantes salen del punto de operación, no de un ensayo.', libro: ['reduccion-de-tamano.html#eq-red-rk', 'Libro, ecuación 7.2'] },
          { titulo: 'Dónde vale cada ley',
            texto: 'La ley de Kick se ajusta mejor a la trituración gruesa, por encima de un centímetro, y la de Rittinger a la molienda fina. La de Bond es la que se usa para dimensionar molinos de barras y de bolas, porque detrás de ella hay un ensayo normalizado y una tabla de índices.',
            libro: ['reduccion-de-tamano.html#fig-red-leyes', 'Libro, figura 7.3'] }
        ],
        libro: [['reduccion-de-tamano.html#sec-red-energia', 'Sección 7.3, La energía: Rittinger, Kick y Bond'], ['reduccion-de-tamano.html#eq-red-bond', 'Ecuación 7.3, la ley de Bond'], ['reduccion-de-tamano.html#exm-red-etapas', 'Ejemplo 7.1, la energía de las tres etapas']]
      };
    }
  };

  /* ================= 5. La potencia y el motor ================= */
  var CADENA = {
    titulo: 'De la energía al motor', ancha: true, tipo: 'html',
    alt: 'Tabla de la cadena del cálculo: la energía de Bond, las correcciones de la tabla 7.1 en el molino de bolas, la energía del equipo, la capacidad, la potencia en el eje, la eficiencia de la transmisión, la potencia del motor y el motor estándar.',
    montar: function (div) { div.classList.add('ml-cad'); },
    poner: function (r, modo, X) {
      var m = r.mill, ef = r.ef, f = [];
      if (r.noBond) { f.push(['Consumo de corte por tonelada de cáscara húmeda', '', un(r.cEsp, 1, 'kWh/t')]); f.push(['Agua de la cáscara, 1 + w', '×', num(1 + r.w, 2)]); }
      else f.push(['Ley de Bond con el Wi de la tabla', '', un(r.Ebond, 3, 'kWh/t')]);
      if (m.id === 'bolas' && r.s.rowland && !r.noBond) {
        f.push(['EF1, molienda en seco', '×', num(ef.EF1, 2)]);
        f.push(['EF3, diámetro de ' + un(r.s.D, 1, 'm') + ', ' + num(ef.Dft, 2) + ' pies', '×', num(ef.EF3, 3)]);
        f.push(['EF4, alimentación más gruesa que F₀ = ' + tam(ef.F0), '×', num(ef.EF4, 3)]);
        f.push(['EF5, finura, P₈₀ menor que 70' + NB + 'µm', '×', num(ef.EF5, 3)]);
        f.push(['EF6, razón de reducción menor que 3', '×', num(ef.EF6, 3)]);
      }
      f.push(['Energía del equipo', '=', un(r.Eeq, r.Eeq < 1 ? 3 : 2, 'kWh/t'), 'tot']);
      f.push(['Capacidad', '×', capTxt(r.cap)]);
      f.push(['Potencia en el eje', '=', un(r.Peje, r.Peje < 10 ? 2 : r.Peje < 100 ? 1 : 0, 'kW'), 'tot']);
      f.push(['Eficiencia de la transmisión, η, del explorador', '÷', '0,95']);
      f.push(['Potencia del motor', '=', un(r.Pmot, r.Pmot < 10 ? 2 : r.Pmot < 100 ? 1 : 0, 'kW'), 'tot']);
      f.push(['Motor IEC inmediatamente superior', '→', r.motor ? kwMot(r.motor) : 'ninguno de la serie', 'tot']);
      var nota = r.noBond ? 'La cáscara húmeda no tiene índice de Bond: no se fractura, se corta. La energía del equipo es la que reporta el fabricante o la literatura por tonelada de cáscara, y se pasa a sólido seco con su agua; el consumo de corte es del explorador.'
        : m.id === 'bolas' ? 'El índice de Bond corresponde a un molino de bolas de rebose de 8 pies que muele en húmedo y en circuito cerrado. Para el molino de la planta se multiplica por las correcciones de la tabla 7.1 del libro: 1,30 en seco, (8/D) elevado a 0,2 por el diámetro, con D en pies, la de la alimentación más gruesa que F₀, la de finura por debajo de 70 µm y la de razón de reducción menor que 3. El circuito es cerrado, como el del caso del libro. ' + (r.s.rowland ? 'Están aplicadas; con «Sin corregir» se quitan.' : 'Están quitadas; con «Aplicadas» vuelven.')
        : 'Las demás máquinas van con la ley de Bond sin corregir, como el ejemplo 7.1 del libro lleva la trituradora y el molino de martillos.' + (m.eMed ? ' Para ' + DEL[m.id] + ' Bond da solo una primera estimación: según el libro, las máquinas comerciales gastan entre ' + m.eMed[0] + ' y ' + m.eMed[1] + ' kWh/t.' : '');
      X.figura.cuerpo.innerHTML = '<table class="ml-tabla ml-flujo"><tbody>' + f.map(function (x) { return '<tr class="' + (x[3] || '') + '"><td>' + esc(x[0]) + '</td><td class="op">' + x[1] + '</td><td>' + esc(x[2]) + '</td></tr>'; }).join('') + '</tbody></table><p class="ml-nota">' + nota + '</p>';
    }
  };
  var POTENCIA = (function () {
    var S = {}, X0 = 70, X1 = 380, Y0 = 40, Y1 = 300, CMIN = Math.pow(10, -0.7), CMAX = 1000;
    function xc(c) { return X0 + (log(c) - log(CMIN)) / (log(CMAX) - log(CMIN)) * (X1 - X0); }
    return {
      titulo: 'La potencia y la capacidad', tipo: 'svg', vista: [400, 400],
      alt: 'Gráfica de la potencia en el eje y del motor estándar contra la capacidad, las dos en escala logarítmica, con la franja de capacidad típica de la máquina y el punto de operación.',
      montar: function (g) {
        tx(g, X0, 24, 'potencia, kW (escala logarítmica)', 'f-t');
        S.zona = s('rect', { y: Y0, height: Y1 - Y0, fill: C.zona }, g);
        S.lbZona = tx(g, 0, Y0 + 16, 'capacidad típica', 'f-ts', 'middle');
        [[0.2, '0,2'], [1, '1'], [10, '10'], [100, '100'], [1000, '1000']].forEach(function (t) { s('line', { x1: xc(t[0]), x2: xc(t[0]), y1: Y0, y2: Y1, class: 'f-rej' }, g); tx(g, xc(t[0]), Y1 + 18, t[1], 'f-ts', 'middle'); });
        S.yg = s('g', {}, g);
        s('path', { d: 'M' + X0 + ' ' + Y0 + 'V' + Y1 + 'H' + X1, class: 'f-eje' }, g);
        tx(g, X1, Y1 + 40, 'capacidad, t/h (escala logarítmica)', 'f-t', 'end');
        var clip = s('clipPath', { id: 'mlClipP' }, s('defs', {}, g)); s('rect', { x: X0, y: Y0, width: X1 - X0, height: Y1 - Y0 }, clip);
        var cg = s('g', { 'clip-path': 'url(#mlClipP)' }, g);
        S.motor = s('path', { fill: 'none', stroke: C.azul, 'stroke-width': 2 }, cg);
        S.eje = s('path', { fill: 'none', stroke: C.tinta, 'stroke-width': 2.6 }, cg);
        S.pt = s('circle', { r: 7, fill: C.amarillo, stroke: C.tinta, 'stroke-width': 1.6 }, g);
        S.lb = tx(g, 0, 0, '', 'f-v f-halo');
        [['en el eje', C.tinta, 2.6], ['motor IEC', C.azul, 2]].forEach(function (q, i) { var y = 360 + i * 20; s('line', { x1: 14, x2: 42, y1: y, y2: y, stroke: q[1], 'stroke-width': q[2] }, g); tx(g, 50, y + 5, q[0], 'f-ts'); });
        S.nota = tx(g, X1, 366, '', 'f-ts', 'end'); S.nota2 = tx(g, X1, 386, '', 'f-ts', 'end');
      },
      poner: function (r) {
        var m = r.mill, E = r.Eeq, pm = function (c) { return E * c / 0.95; };
        var lo = Math.floor(log(Math.max(1e-3, pm(CMIN) * 0.95))), hi = Math.ceil(log(pm(CMAX)) + 0.01);
        if (hi - lo < 2) hi = lo + 2;
        var y = function (p) { return Y1 - (log(p) - lo) / (hi - lo) * (Y1 - Y0); };
        S.yg.innerHTML = '';
        for (var e = lo; e <= hi; e++) { s('line', { x1: X0, x2: X1, y1: y(Math.pow(10, e)), y2: y(Math.pow(10, e)), class: 'f-rej' }, S.yg); tx(S.yg, X0 - 6, y(Math.pow(10, e)) + 5, num(Math.pow(10, e), e < 0 ? -e : 0), 'f-ts', 'end'); }
        set(S.zona, { x: xc(m.capMin), width: Math.max(2, xc(m.capMax) - xc(m.capMin)) }); set(S.lbZona, { x: (xc(m.capMin) + xc(m.capMax)) / 2 });
        var d = '', dm = '', prev = null;
        for (var i = 0; i <= 200; i++) {
          var c = Math.pow(10, log(CMIN) + (log(CMAX) - log(CMIN)) * i / 200), p = E * c, mot = null;
          for (var k = 0; k < M.IEC_MOTORS.length; k++) if (M.IEC_MOTORS[k] >= p / 0.95) { mot = M.IEC_MOTORS[k]; break; }
          d += (i ? 'L' : 'M') + xc(c).toFixed(1) + ' ' + y(Math.max(p, 1e-6)).toFixed(1);
          if (mot) { dm += (prev === null ? 'M' + xc(c).toFixed(1) + ' ' + y(mot).toFixed(1) : (mot !== prev ? 'H' + xc(c).toFixed(1) + 'V' + y(mot).toFixed(1) : 'H' + xc(c).toFixed(1))); prev = mot; }
        }
        S.eje.setAttribute('d', d); S.motor.setAttribute('d', dm);
        var xp = xc(r.cap), yp = y(Math.max(r.Peje, 1e-6)), der = xp < X1 - 150;
        set(S.pt, { cx: xp, cy: yp });
        set(S.lb, { x: der ? xp + 12 : xp - 12, y: Math.max(Y0 + 14, yp - 12), 'text-anchor': der ? 'start' : 'end' });
        S.lb.textContent = kw(r.Peje) + ' en el eje';
        S.nota.textContent = 'La recta tiene pendiente 1: la energía';
        S.nota2.textContent = 'por tonelada no cambia con el flujo.';
      }
    };
  })();
  var MOTOR = {
    id: 'motor', titulo: 'La potencia y el motor', corto: 'Motor',
    pregunta: '¿Qué potencia toma el equipo y qué motor necesita?',
    controles: ['lC', 'rowland', 'mill'], mas: ['modo', 'lF', 'lP'], datos: ['lC', 'rowland'],
    info: function (r) { return 'Entra con F₈₀ = ' + tam(r.F80) + ' y sale con ' + tam(r.P80) + ' en ' + DEL[r.mill.id] + '. <button type="button" data-ir="bond">Cambiar en La ley de Bond</button>'; },
    kpis: function (r) {
      return [
        { etiqueta: 'Energía del equipo', valor: num(r.Eeq, r.Eeq < 1 ? 3 : r.Eeq < 10 ? 2 : 1), unidad: 'kWh/t', nota: r.noBond ? 'de sólido seco' : 'Bond ' + num(r.Ebond, r.Ebond < 1 ? 3 : 2) + (r.EF > 1.0001 ? ' × ' + num(r.EF, 3) : r.mill.eMed ? ', una primera estimación' : ', sin corregir') },
        { etiqueta: 'Potencia en el eje', valor: kwN(r.Peje), unidad: 'kW', nota: 'con ' + capTxt(r.cap) },
        { etiqueta: 'Motor IEC', valor: r.motor ? kwMot(r.motor).replace(/\s*kW$/, '') : 'no hay', unidad: r.motor ? 'kW' : '', nota: 'para ' + kw(r.Pmot) + ' con η = 0,95', alerta: !r.motor }
      ];
    },
    veredicto: function (r) {
      if (!r.motor) return { alerta: true, html: 'La potencia pasa de la serie de motores: con ' + capTxt(r.cap) + ' hacen falta <b>' + kw(r.Pmot) + '</b>; reparta el flujo en varias máquinas.' };
      return { alerta: false, html: 'Con ' + capTxt(r.cap) + ', ' + DEL[r.mill.id] + ' toma <b>' + kw(r.Peje) + '</b> en el eje y pide un motor IEC de ' + kwMot(r.motor) + '.' };
    },
    prediccion: {
      base: { lC: log(2) }, llevar: { lC: log(4) },
      pregunta: function (rb) { return 'Con 2 t/h el equipo gasta ' + un(rb.Eeq, rb.Eeq < 10 ? 2 : 1, 'kWh/t') + '. Si la capacidad sube a 4 t/h, ¿qué pasa con la energía por tonelada?'; },
      opciones: ['Se duplica', 'Sigue igual', 'Baja a la mitad'],
      instruccion: 'Lleve la capacidad a 4 t/h y mire los tres números.',
      cumple: function (st) { return Math.abs(st.lC - log(4)) < 0.006; },
      correcta: function (rn, rb) { var q = rn.Eeq / rb.Eeq; return Math.abs(q - 1) < 0.01 ? 1 : q > 1.5 ? 0 : 2; },
      explica: function (rn, rb) { return 'La energía por tonelada sigue en ' + un(rn.Eeq, rn.Eeq < 10 ? 2 : 1, 'kWh/t') + ': depende del material y de la reducción, no del flujo. Lo que se duplica es la potencia: ahora son ' + kw(rn.Peje) + ' en el eje, contra ' + kw(rb.Peje) + ' con 2 t/h, y el motor es de ' + kwMot(rn.motor) + ', contra ' + kwMot(rb.motor) + '.'; }
    },
    figuras: [CADENA, POTENCIA],
    calculo: function (r) {
      var m = r.mill, ef = r.ef, bolas = m.id === 'bolas' && r.s.rowland && !r.noBond, WiC = r.mat.WiC;
      var row = bolas ? 'EF_1 = ' + (r.wet ? '1\\quad(\\text{en húmedo})' : '1{,}30') + ' \\qquad EF_3 = \\left(\\frac{8}{' + kn(ef.Dft, 2) + '}\\right)^{0{,}2} = ' + kn(ef.EF3, 3) +
        ' \\\\ F_0 = 4000\\sqrt{13/' + kn(WiC, 2) + '} = ' + kn(ef.F0, 0) + '\\ \\mu\\mathrm{m}' + (ef.EF4 > 1.00001 ? ' \\qquad EF_4 = \\frac{' + kn(r.rr, 2) + ' + (' + kn(WiC, 2) + ' - 7)(' + kn(r.F80, 0) + ' - ' + kn(ef.F0, 0) + ')/' + kn(ef.F0, 0) + '}{' + kn(r.rr, 2) + '} = ' + kn(ef.EF4, 3) : ' > F_{80}, \\quad EF_4 = 1') +
        ' \\\\ ' + (r.P80 < 70 ? 'EF_5 = \\frac{' + kn(r.P80, 1) + ' + 10{,}3}{1{,}145 \\times ' + kn(r.P80, 1) + '} = ' + kn(ef.EF5, 3) : 'EF_5 = 1\\quad (P_{80} \\ge 70\\ \\mu\\mathrm{m})') +
        ' \\qquad ' + (ef.EF6 > 1.00001 ? 'EF_6 = \\frac{20(' + kn(r.rr, 2) + ' - 1{,}35) + 2{,}60}{20(' + kn(r.rr, 2) + ' - 1{,}35)} = ' + kn(ef.EF6, 3) : 'EF_6 = 1\\quad (R_r \\ge 3)') +
        ' \\\\ E = ' + kn(r.Ebond, 3) + ' \\times ' + kn(r.EF, 4) + ' = ' + kn(r.Eeq, 2) + '\\ \\mathrm{kWh/t}' : '';
      var pasos = [];
      if (!r.noBond) pasos.push({ titulo: 'Las correcciones de la tabla 7.1',
        texto: bolas ? 'El índice es el de un molino de bolas de rebose de 8 pies, en húmedo y en circuito cerrado. Para el molino de la planta, la energía de Bond se multiplica por las correcciones que le tocan; con F₀ y con la corrección gruesa, el índice va por tonelada corta.' : (m.id === 'bolas' ? 'Las correcciones están quitadas: la energía es la de Bond sola.' : 'Las correcciones de la tabla 7.1 son para los molinos de volteo. Para ' + DEL[m.id] + ' el explorador usa Bond sin corregir, como el ejemplo 7.1 lleva la trituradora y el molino de martillos.'),
        ec: 'EF_1 = 1{,}30\\ (\\text{seco}) \\qquad EF_3 = \\left(\\frac{8}{D}\\right)^{0{,}2} \\\\ EF_4 = \\frac{R_r + (W_i - 7)(F_{80} - F_0)/F_0}{R_r},\\quad F_0 = 4000\\sqrt{\\frac{13}{W_i}} \\\\ EF_5 = \\frac{P_{80} + 10{,}3}{1{,}145\\,P_{80}}\\ (P_{80} < 70) \\qquad EF_6 = \\frac{20(R_r - 1{,}35) + 2{,}60}{20(R_r - 1{,}35)}\\ (R_r < 3)',
        num: bolas ? row : 'EF = 1 \\qquad E = ' + kn(r.Ebond, 3) + '\\ \\mathrm{kWh/t}',
        res: (!bolas && m.eMed) ? 'Para ' + DEL[m.id] + ' Bond da solo una primera estimación: según el libro, las máquinas comerciales gastan entre ' + m.eMed[0] + ' y ' + m.eMed[1] + ' kWh/t, y lo mejor es medirla en la máquina con el material real.' : '',
        fuente: 'D en pies, dentro del revestimiento; F₈₀ y P₈₀ en µm; el índice de trabajo por tonelada corta. La corrección de circuito abierto no entra: el circuito es cerrado, como el del caso del libro.', libro: ['reduccion-de-tamano.html#tbl-red-correcciones', 'Libro, tabla 7.1'] });
      pasos.push({ titulo: 'La potencia en el eje y la del motor',
        texto: 'La energía por tonelada por el flujo de sólido seco da la potencia en el eje. El explorador le suma una pérdida de transmisión para escoger el motor.',
        ec: 'P_{\\text{eje}} = E_{\\text{equipo}}\\,\\dot m \\qquad P_{\\text{motor}} = \\frac{P_{\\text{eje}}}{\\eta}',
        num: 'P_{\\text{eje}} = ' + kn(r.Eeq, 2) + ' \\times ' + kn(r.cap, 2) + ' = ' + kn(r.Peje, 1) + '\\ \\mathrm{kW} \\\\ P_{\\text{motor}} = ' + kn(r.Peje, 1) + '/0{,}95 = ' + kn(r.Pmot, 1) + '\\ \\mathrm{kW}',
        fuente: 'La potencia de Bond es la del eje del motor, y el ejemplo 7.1 del libro la calcula con la misma cuenta. La eficiencia de la transmisión, 0,95, es del explorador: deja el margen con que se escoge el motor.', libro: ['reduccion-de-tamano.html#exm-red-etapas', 'Libro, ejemplo 7.1'] });
      pasos.push({ titulo: 'El motor estándar',
        texto: 'El motor se escoge entre los tamaños normalizados de la IEC, el inmediatamente superior a la potencia que pide.',
        res: r.motor ? 'Para ' + kw(r.Pmot) + ', el motor IEC es de ' + kwMot(r.motor) + '.' : 'La serie del explorador termina en 20 MW: con ' + kw(r.Pmot) + ' no hay un motor estándar.' });
      return {
        intro: 'La energía por tonelada lleva a la potencia: en el molino de bolas se corrige con la tabla 7.1, se multiplica por el flujo y, para escoger el motor, se divide por la eficiencia de la transmisión.',
        pasos: pasos,
        libro: [['reduccion-de-tamano.html#tbl-red-correcciones', 'Tabla 7.1, las correcciones de la ley de Bond'], ['reduccion-de-tamano.html#exm-red-etapas', 'Ejemplo 7.1, la energía de las tres etapas']]
      };
    }
  };

  /* ================= 6. El calor ================= */
  var SANKEY = (function () {
    var S = {}, x0 = 26, W = 388;
    return {
      titulo: 'A dónde va la potencia', ancha: true, tipo: 'svg', vista: [440, 400],
      alt: 'Diagrama de flujo de la potencia: del motor salen las pérdidas de la transmisión y la potencia en el eje, que se reparte en el calor que calienta el producto y la energía que queda en la superficie nueva.',
      montar: function (g) {
        S.tit = tx(g, x0, 30, '', 'f-v');
        S.motor = s('rect', { x: x0, y: 40, width: W, height: 30, fill: C.tinta }, g);
        S.perd = s('path', { fill: C.metalM }, g);
        S.lbPerd = tx(g, x0, 372, '', 'f-ts');
        S.flujo = s('path', { fill: C.aceite, stroke: C.aceiteM, 'stroke-width': 1 }, g);
        S.lbEje = tx(g, 0, 112, '', 'f-v f-halo', 'middle');
        S.calor = s('rect', { y: 210, height: 30, fill: C.aceiteM }, g);
        S.sup = s('rect', { y: 210, height: 30, fill: C.tinta }, g);
        S.lbQ = tx(g, 0, 264, '', 'f-v');
        S.lbQ2 = tx(g, 0, 284, '', 'f-ts');
        S.lbQ3 = tx(g, 0, 304, '', 'f-ts');
        S.lbS = tx(g, x0 + W, 334, '', 'f-v', 'end');
        S.lbS2 = tx(g, x0 + W, 354, '', 'f-ts', 'end');
        tx(g, x0, 394, 'Los anchos son proporcionales a la potencia.', 'f-ts');
      },
      poner: function (r) {
        var Pm = Math.max(r.Pmot, 1e-6), f = function (v) { return Math.max(3, W * v / Pm); };
        var hL = f(r.Ploss), hS = f(r.Qsurf), hQ = Math.max(3, W - hL - 40 - hS);
        S.tit.textContent = 'potencia del motor: ' + kw(r.Pmot);
        S.perd.setAttribute('d', 'M' + x0 + ' 70L' + x0 + ' 352L' + (x0 + hL) + ' 352L' + (x0 + hL) + ' 70Z');
        S.lbPerd.textContent = 'pérdidas de la transmisión: ' + kw(r.Ploss) + ' (5 %, del explorador)';
        var a = x0 + hL, b = x0 + W, c0 = x0 + hL + 40;
        S.flujo.setAttribute('d', 'M' + a + ' 70C' + a + ' 140,' + c0 + ' 140,' + c0 + ' 210L' + (c0 + hQ + hS) + ' 210C' + (c0 + hQ + hS) + ' 140,' + b + ' 140,' + b + ' 70Z');
        set(S.lbEje, { x: (a + b) / 2 }); S.lbEje.textContent = 'potencia en el eje: ' + kw(r.Peje);
        set(S.calor, { x: c0, width: hQ }); set(S.sup, { x: c0 + hQ, width: hS });
        [S.lbQ, S.lbQ2, S.lbQ3].forEach(function (t) { set(t, { x: c0 }); });
        S.lbQ.textContent = 'calor: ' + kw(r.Q) + ', toda la potencia en el eje';
        S.lbQ2.textContent = 'calienta ' + capTxt(r.cap) + ' de sólido' + (r.w > 0 ? ' y ' + un(r.agua, r.agua < 10 ? 2 : 1, 't/h') + ' de agua' : '');
        S.lbQ3.textContent = 'ṁ·c̄p = ' + un(r.mcp, 2, 'kW/K') + ', ΔT = ' + un(r.dT, 1, '°C');
        S.lbS.textContent = 'superficie nueva: unos ' + kw(r.Qsurf) + ', una milésima';
        S.lbS2.textContent = 'según Bond; el libro la desprecia';
      }
    };
  })();
  var TERMOMETRO = (function () {
    var S = {}, cx = 70, yT = 40, yB = 320;
    return {
      titulo: 'La temperatura del producto', tipo: 'svg', vista: [400, 400],
      alt: 'Termómetro con la temperatura ambiente, la temperatura de salida del producto y, si el material la tiene, su temperatura límite; al lado, la subida de temperatura y el calor específico de la mezcla.',
      montar: function (g) {
        s('rect', { x: cx - 13, y: yT - 10, width: 26, height: yB - yT + 18, rx: 13, fill: C.blanco, stroke: C.tinta, 'stroke-width': 1.8 }, g);
        S.bulbo = s('circle', { cx: cx, cy: yB + 26, r: 22, stroke: C.tinta, 'stroke-width': 1.8 }, g);
        S.col = s('rect', { x: cx - 7, width: 14 }, g);
        S.esc = s('g', {}, g);
        S.amb = s('line', { x1: cx - 26, x2: cx - 13, stroke: C.azul, 'stroke-width': 2.4 }, g);
        S.lim = s('line', { x1: cx - 30, x2: cx + 30, stroke: C.tinta, 'stroke-width': 1.6, 'stroke-dasharray': '5 3' }, g);
        S.lbLim = tx(g, cx - 32, 0, 'límite', 'f-ts', 'end');
        var X = 170;
        S.t = [tx(g, X, 56, 'temperatura ambiente', 'f-t'), tx(g, X, 82, '', 'f-vg'),
          tx(g, X, 126, 'temperatura de salida', 'f-t'), tx(g, X, 154, '', 'f-vg'),
          tx(g, X, 198, '', 'f-ts'), tx(g, X, 218, '', 'f-ts'), tx(g, X, 238, '', 'f-ts'),
          tx(g, X, 282, 'ΔT no depende del flujo: si se', 'f-ts'), tx(g, X, 302, 'duplica la capacidad, se duplican', 'f-ts'), tx(g, X, 322, 'el calor y la masa que se calienta.', 'f-ts')];
      },
      poner: function (r) {
        var Tm = r.mat.tmax, top = Math.max(100, Math.ceil((Math.max(r.Tout, Tm || 0) + 20) / 20) * 20), y = function (T) { return yB - Math.max(0, T) / top * (yB - yT); };
        var malo = !!(Tm && r.Tout > Tm), col = malo ? C.alerta : C.aceiteO;
        set(S.col, { y: y(r.Tout), height: yB + 10 - y(r.Tout), fill: col }); set(S.bulbo, { fill: col });
        S.esc.innerHTML = '';
        var paso = top > 200 ? 50 : 20;
        for (var T = 0; T <= top; T += paso) { s('line', { x1: cx + 13, x2: cx + 21, y1: y(T), y2: y(T), stroke: C.tinta, 'stroke-width': 1 }, S.esc); tx(S.esc, cx + 25, y(T) + 5, String(T), 'f-ts'); }
        set(S.amb, { y1: y(r.Tamb), y2: y(r.Tamb) });
        S.lim.style.display = S.lbLim.style.display = Tm ? '' : 'none';
        if (Tm) { set(S.lim, { y1: y(Tm), y2: y(Tm) }); set(S.lbLim, { y: y(Tm) + 5 }); }
        S.t[1].textContent = un(r.Tamb, 0, '°C');
        S.t[3].textContent = un(r.Tout, 0, '°C') + (malo ? ', sobre el límite' : '');
        S.t[3].setAttribute('class', 'f-vg' + (malo ? ' f-alerta' : ''));
        S.t[4].textContent = 'subida: ' + un(r.dT, 1, '°C');
        S.t[5].textContent = 'c̄p de la mezcla: ' + un(r.cpmix, 2, 'kJ/(kg·K)');
        S.t[6].textContent = 'límite del material: ' + (Tm ? un(Tm, 0, '°C') : 'no tiene');
      }
    };
  })();
  var LIMITE = { maiz: 'el almidón se gelatiniza y se daña', cascara: 'la cáscara se degrada', azucar: 'el azúcar se carameliza y se apelmaza' };
  var CALOR = {
    id: 'calor', titulo: 'El calor', corto: 'Calor',
    pregunta: '¿Cuánto se calienta el producto con la energía que se queda en él?',
    controles: ['Tamb', 'modo', 'hum'], mas: ['sol', 'cCp', 'cTmax', 'lC'], datos: ['Tamb', 'hum', 'sol'],
    info: function (r) { return 'El equipo gasta <b>' + un(r.Eeq, r.Eeq < 10 ? 2 : 1, 'kWh/t') + '</b> con ' + esc(r.mat.name.toLowerCase()) + '. <button type="button" data-ir="motor">Cambiar en La potencia y el motor</button>'; },
    kpis: function (r) {
      var Tm = r.mat.tmax;
      return [
        { etiqueta: 'Calor disipado', valor: kwN(r.Q), unidad: 'kW', nota: 'toda la potencia en el eje' },
        { etiqueta: 'Subida de temperatura', valor: num(r.dT, 1), unidad: '°C', nota: 'no depende del flujo' },
        { etiqueta: 'Temperatura de salida', valor: num(r.Tout, 0), unidad: '°C', nota: Tm ? 'límite del material: ' + un(Tm, 0, '°C') : 'el material no tiene límite', alerta: !!(Tm && r.Tout > Tm) }
      ];
    },
    veredicto: function (r) {
      var Tm = r.mat.tmax;
      if (Tm && r.Tout > Tm) return { alerta: true, html: 'El producto sale a <b>' + un(r.Tout, 0, '°C') + '</b>, por encima de los ' + un(Tm, 0, '°C') + ' en que ' + (LIMITE[r.mat.id] || 'el material se daña') + ': hace falta aire de barrido o enfriamiento.' };
      return { alerta: false, html: 'Si el calor se queda en el producto, este sale a <b>' + un(r.Tout, 0, '°C') + '</b>, ' + un(r.dT, 1, '°C') + ' por encima del ambiente.' };
    },
    prediccion: {
      base: { modo: 'seca' }, llevar: { modo: 'hum' },
      pregunta: function (rb) { return 'En seco, el producto sale a ' + un(rb.Tout, 0, '°C') + '. Si se muele en húmedo, en una pulpa con ' + un(rb.s.sol, 0, '%') + ' de sólidos, ¿a qué temperatura sale?'; },
      opciones: ['Más frío', 'A la misma temperatura', 'Más caliente'],
      instruccion: 'Escoja la molienda en húmedo y mire el número de la derecha.',
      cumple: function (st) { return st.modo === 'hum'; },
      correcta: function (rn, rb) { var d = rn.Tout - rb.Tout; return d < -0.5 ? 0 : d > 0.5 ? 2 : 1; },
      explica: function (rn, rb) {
        var t = 'En húmedo la mezcla lleva ' + num(rn.w, 2) + ' kg de agua por kg de sólido, contra ' + num(rb.w, 2) + ' en seco, y su calor específico es ' + un(rn.cpmix, 2, 'kJ/(kg·K)') + ', contra ' + un(rb.cpmix, 2, 'kJ/(kg·K)') + '. La energía por tonelada es ' + un(rn.Eeq, 1, 'kWh/t') + ', contra ' + un(rb.Eeq, 1, 'kWh/t') + '. ';
        return t + 'El producto sale a ' + un(rn.Tout, 0, '°C') + (rn.Tout < rb.Tout - 0.5 ? ', más frío: el agua de la pulpa se lleva parte del calor.' : rn.Tout > rb.Tout + 0.5 ? ', más caliente: la pulpa trae menos agua que el material en seco.' : ', casi igual.');
      }
    },
    figuras: [SANKEY, TERMOMETRO],
    calculo: function (r) {
      var cp = r.mat.cp, calcita = r.mat.id === 'caliza';
      return {
        intro: 'Casi toda la energía de la molienda se vuelve calor. Como en la sección 7.7 del libro, el cálculo supone que ese calor se queda en el producto y da cuánto se calienta; en la planta, el aire o el agua de enfriamiento se llevan una parte.',
        pasos: [
          { titulo: 'Lo que se vuelve calor',
            texto: 'La superficie nueva guarda del orden de una milésima de la energía que gasta la planta, según Bond, y el libro la desprecia: toda la potencia en el eje se vuelve calor.',
            ec: '\\dot Q = P_{\\text{eje}}',
            num: '\\dot Q = ' + kn(r.Q, r.Q < 10 ? 2 : 1) + '\\ \\mathrm{kW} \\qquad \\dot Q_{\\text{superficie}} \\approx \\frac{P_{\\text{eje}}}{1000} = ' + kn(r.Qsurf, 3) + '\\ \\mathrm{kW}',
            fuente: 'La milésima es la cifra de Bond que trae el libro.', libro: ['reduccion-de-tamano.html#sec-red-fractura', 'Libro, sección 7.2'] },
          { titulo: 'El calor específico de la mezcla',
            texto: (calcita ? 'Para la caliza, el calor específico es el de la calcita a 55 °C, como en la sección 7.7, con la correlación del Perry; la tabla de datos del libro trae el valor que da a esa temperatura. ' : 'El calor específico de ' + esc(r.mat.name.toLowerCase()) + ' es del explorador: el libro solo da el de la calcita. ') + 'El agua que sale con el sólido, la humedad en seco o la de la pulpa en húmedo, se calienta con él; ese término es del explorador, y en el caso del libro no hay agua.',
            ec: (calcita ? 'c_{p,s} = \\frac{(19{,}68 + 0{,}01189\\,T - 307\\,600/T^2) \\times 4{,}184}{100{,}09} \\\\ ' : '') + '\\bar c_p = c_{p,s} + 4{,}18\\,w \\qquad w_{\\text{pulpa}} = \\frac{100}{C_w} - 1',
            num: (calcita ? 'c_{p,s} = \\frac{(19{,}68 + 0{,}01189 \\times 328{,}15 - 307\\,600/328{,}15^2) \\times 4{,}184}{100{,}09} = ' + kn(cp, 3) + ' \\\\ ' : '') + 'w = ' + kn(r.w, 3) + ' \\qquad \\bar c_p = ' + kn(cp, 3) + ' + 4{,}18 \\times ' + kn(r.w, 3) + ' = ' + kn(r.cpmix, 3) + '\\ \\mathrm{kJ/(kg\\cdot K)}',
            fuente: calcita ? 'T en kelvin; la correlación da cal/(mol·K), y 100,09 g/mol es la masa molar del carbonato de calcio.' : 'w en kg de agua por kg de sólido seco.', libro: ['reduccion-de-tamano.html#tbl-red-datos', 'Libro, tabla 7.3'] },
          { titulo: 'La subida de temperatura',
            texto: 'Si el calor de cada tonelada se queda en la mezcla de esa tonelada, la subida de temperatura es la energía por tonelada dividida por el calor específico, y no depende de la capacidad: el calor y la masa crecen juntos con el flujo. 1 kWh/t son 3,6 kJ/kg.',
            ec: '\\Delta T = \\frac{3{,}6\\,E}{\\bar c_p} \\qquad T = T_{\\text{amb}} + \\Delta T',
            num: '\\Delta T = \\frac{3{,}6 \\times ' + kn(r.Eeq, 2) + '}{' + kn(r.cpmix, 3) + '} = ' + kn(r.dT, 1) + '\\ \\mathrm{K} \\\\ T = ' + kn(r.Tamb, 0) + ' + ' + kn(r.dT, 1) + ' = ' + kn(r.Tout, 1) + '\\ ^{\\circ}\\mathrm{C}',
            fuente: 'En la planta del carbonato el calor no se queda en el producto: el libro calcula que, si el carbonato sale a 60 °C, el aire del clasificador se lleva el resto.', libro: ['reduccion-de-tamano.html#sec-red-desgaste', 'Libro, sección 7.7'] },
          { titulo: 'El límite del material',
            texto: r.mat.tmax ? 'Por encima de ' + un(r.mat.tmax, 0, '°C') + ', ' + (LIMITE[r.mat.id] || 'el material se daña') + '. El calor se saca con aire de barrido, camisas de agua fría o molienda criogénica, o se reparte en etapas con menos reducción cada una.' : esc(r.mat.name) + ' no tiene límite térmico en el explorador: el calor es un costo de ventilación, no un límite de la operación.',
            res: 'Su producto sale a ' + un(r.Tout, 0, '°C') + '.' }
        ],
        libro: [['reduccion-de-tamano.html#sec-red-desgaste', 'Sección 7.7, Los efectos del molino en el producto'], ['reduccion-de-tamano.html#sec-red-blandos', 'Sección 7.9, Alimentos, fibras y fármacos']]
      };
    }
  };

  /* ================= 7. La distribución ================= */
  var PSD = (function () {
    var S = {}, X0 = 52, X1 = 426, Y0 = 40, Y1 = 316, ex = ejeTam(X0, X1);
    function yp(p) { return Y1 - p / 100 * (Y1 - Y0); }
    var AYUDA = 'Pase el cursor por la gráfica para leer el pasante de cada abertura.';
    return {
      titulo: 'La distribución del producto', ancha: true, peso: 1, tipo: 'svg', vista: [440, 430],
      alt: 'Gráfica del pasante acumulado del producto contra la abertura del tamiz en escala logarítmica, con barras de lo retenido en cada tamiz y la línea del P₈₀.',
      montar: function (g) {
        tx(g, X0, 24, '% en masa', 'f-t');
        TICKS_TAM.forEach(function (t) { s('line', { x1: ex.x(t[0]), x2: ex.x(t[0]), y1: Y0, y2: Y1, class: 'f-rej' }, g); tx(g, ex.x(t[0]), Y1 + 18, t[1], 'f-ts', 'middle'); });
        [0, 20, 40, 60, 80, 100].forEach(function (p) { s('line', { x1: X0, x2: X1, y1: yp(p), y2: yp(p), class: 'f-rej' }, g); tx(g, X0 - 6, yp(p) + 5, String(p), 'f-ts', 'end'); });
        S.barras = s('g', {}, g);
        s('path', { d: 'M' + X0 + ' ' + Y0 + 'V' + Y1 + 'H' + X1, class: 'f-eje' }, g);
        tx(g, X1, Y1 + 40, 'abertura del tamiz (escala logarítmica)', 'f-t', 'end');
        s('line', { x1: X0, x2: X1, y1: yp(80), y2: yp(80), stroke: C.guia, 'stroke-width': 1, 'stroke-dasharray': '2 4' }, g);
        S.curva = s('path', { fill: 'none', stroke: C.tinta, 'stroke-width': 2.6 }, g);
        S.p80 = s('line', { y1: Y0, y2: Y1, stroke: C.tinta, 'stroke-width': 1.4, 'stroke-dasharray': '6 5' }, g);
        S.lb80 = tx(g, 0, Y0 + 18, '', 'f-v f-halo');
        S.hx = s('line', { y1: Y0, y2: Y1, stroke: C.tinta, 'stroke-width': 1, opacity: 0 }, g);
        S.hd = s('circle', { r: 5, fill: C.amarillo, stroke: C.tinta, 'stroke-width': 1.4, opacity: 0 }, g);
        [['pasante acumulado', 'l'], ['retenido en cada tamiz', 'b']].forEach(function (q, i) {
          var y = 368 + i * 20;
          if (q[1] === 'l') s('line', { x1: X0 - 40, x2: X0 - 12, y1: y, y2: y, stroke: C.tinta, 'stroke-width': 2.6 }, g);
          else s('rect', { x: X0 - 40, y: y - 7, width: 28, height: 12, fill: C.metal, stroke: C.metalO, 'stroke-width': 1 }, g);
          tx(g, X0 - 4, y + 5, q[0], 'f-ts');
        });
        S.lee = tx(g, 12, 424, AYUDA, 'f-ts');
        S.lee2 = { set textContent(v) { } };
        var hit = s('rect', { x: X0, y: Y0, width: X1 - X0, height: Y1 - Y0, fill: 'transparent', style: 'cursor:crosshair' }, g);
        function px(ev) { var b = g.getBoundingClientRect(), k = Math.min(b.width / 440, b.height / 430), ox = (b.width - 440 * k) / 2; return (ev.clientX - b.left - ox) / k; }
        hit.addEventListener('pointermove', function (ev) {
          if (!S.r) return;
          var x = entre(px(ev), X0, X1), um = ex.u(x), f = S.r.Fpass(um) * 100;
          set(S.hx, { x1: x, x2: x, opacity: 1 }); set(S.hd, { cx: x, cy: yp(f), opacity: 1 });
          S.lee.textContent = 'Abertura de ' + tam(um) + ': pasa el ' + num(f, 1) + ' % y queda el ' + num(100 - f, 1) + ' %.';
        });
        hit.addEventListener('pointerleave', function () { set(S.hx, { opacity: 0 }); set(S.hd, { opacity: 0 }); S.lee.textContent = AYUDA; S.lee2.textContent = ''; });
      },
      poner: function (r) {
        S.r = r;
        var d = '';
        for (var i = 0; i <= 140; i++) { var um = Math.pow(10, 1 + 5 * i / 140); d += (i ? 'L' : 'M') + ex.x(um).toFixed(1) + ' ' + yp(r.Fpass(um) * 100).toFixed(1); }
        S.curva.setAttribute('d', d);
        S.barras.innerHTML = '';
        r.rows.forEach(function (row) { var x1 = ex.x(row.a), x2 = ex.x(row.hi), h = Math.max(0, row.ret / 100 * (Y1 - Y0)); s('rect', { x: x1, y: Y1 - h, width: Math.max(2, x2 - x1), height: h, fill: C.metal, stroke: C.metalO, 'stroke-width': 1 }, S.barras); });
        var x80 = entre(ex.x(r.P80), X0, X1), der = x80 < X1 - 120;
        set(S.p80, { x1: x80, x2: x80 }); set(S.lb80, { x: der ? x80 + 8 : x80 - 8, 'text-anchor': der ? 'start' : 'end' });
        S.lb80.textContent = 'P₈₀ = ' + tam(r.P80);
      }
    };
  })();
  var TABLA = {
    titulo: 'El análisis por tamizado', tipo: 'html', peso: 1.05,
    alt: 'Tabla del análisis por tamizado del producto: la malla, la abertura, el porcentaje retenido, el retenido acumulado y el pasante, con el fondo.',
    montar: function (div) { div.classList.add('ml-tam'); },
    poner: function (r, modo, X) {
      var h = '<p class="ml-serie">' + esc(r.series.name) + ', porcentajes en masa</p><table class="ml-tabla ml-tamiz"><thead><tr><th>Malla</th><th>Abertura</th><th>Retenido</th><th>Acumulado</th><th>Pasante</th></tr></thead><tbody>' +
        r.rows.map(function (x) { return '<tr><td>' + esc(x.m) + '</td><td>' + tam(x.a) + '</td><td>' + num(x.ret, 1) + '</td><td>' + num(x.retAc, 1) + '</td><td>' + num(x.pas, 1) + '</td></tr>'; }).join('') +
        '<tr class="tot"><td>Fondo</td><td></td><td>' + num(r.fondo, 1) + '</td><td>100,0</td><td>0,0</td></tr></tbody></table>';
      h += '<p class="ml-nota">' + (r.sub38 > 15 ? 'El ' + num(r.sub38, 0) + NB + '% del producto es menor de 38 µm, la malla N.º 400: en ese intervalo el tamizado pierde resolución, y conviene completarlo con difracción láser o sedimentación.' : 'Porcentajes en masa sobre el sólido seco, entre mallas consecutivas de la serie; cuando el intervalo es amplio se usa una malla sí y otra no.') + '</p>';
      X.figura.cuerpo.innerHTML = h;
    }
  };
  function anchura(n) { return n < 1 ? 'amplia' : n < 1.6 ? 'media' : 'estrecha'; }
  var DISTRIBUCION = {
    id: 'distribucion', titulo: 'La distribución', corto: 'Distribución',
    pregunta: '¿Qué tamaños salen de la máquina, y cuánto queda en cada tamiz?',
    controles: ['mill', 'lP', 'series'], mas: ['lF'], datos: ['lP', 'series'],
    info: function (r) { return 'La forma de la distribución depende del mecanismo ' + de(r.mill.id) + ': n = ' + num(r.n, 1) + '.'; },
    kpis: function (r) {
      return [
        { etiqueta: 'Mediana, P₅₀', valor: tam(r.P50), nota: 'x′ = ' + tam(r.x63) + ', el 63,2 % pasa' },
        { etiqueta: 'Exponente de uniformidad', valor: num(r.n, 1), nota: 'n de Rosin-Rammler: distribución ' + anchura(r.n) },
        { etiqueta: 'Pasa la N.º 400', valor: num(r.sub38, r.sub38 < 10 ? 1 : 0), unidad: '%', nota: r.sub38 > 15 ? 'menor de 38' + NB + 'µm: el tamizado no alcanza' : 'lo menor de 38' + NB + 'µm', alerta: r.sub38 > 15 }
      ];
    },
    veredicto: function (r) {
      if (r.sub38 > 15) return { alerta: true, html: 'El <b>' + num(r.sub38, 0) + NB + '%</b> del producto es menor de 38 µm: el tamizado pierde resolución y hay que completarlo con difracción láser o sedimentación.' };
      return { alerta: false, html: DEL[r.mill.id].charAt(0).toUpperCase() + DEL[r.mill.id].slice(1) + ' da una distribución ' + anchura(r.n) + ': el 80 % pasa por ' + tam(r.P80) + ' y la mitad por <b>' + tam(r.P50) + '</b>.' };
    },
    prediccion: {
      base: { mill: 'mart', lP: log(5000) }, llevar: { mill: 'rod', lP: log(5000) },
      pregunta: function (rb) { return 'El molino de martillos entrega un P₈₀ de 5 mm con la mediana en ' + tam(rb.P50) + '. Si el mismo producto sale de una trituradora de rodillos, ¿dónde queda la mediana?'; },
      opciones: ['Más gruesa, con menos finos', 'En el mismo lugar, porque el P₈₀ es el mismo', 'Más fina'],
      instruccion: 'Escoja la trituradora de rodillos con el producto a 5 mm y mire el número de la izquierda.',
      cumple: function (st) { return st.mill === 'rod' && Math.abs(st.lP - log(5000)) < 0.006; },
      correcta: function (rn, rb) { return rn.P50 > rb.P50 * 1.01 ? 0 : rn.P50 < rb.P50 * 0.99 ? 2 : 1; },
      explica: function (rn, rb) { return 'Los rodillos comprimen y dan una distribución estrecha, n = ' + num(rn.n, 1) + ', contra n = ' + num(rb.n, 1) + ' del impacto de los martillos. Con el mismo P₈₀, la mediana queda en ' + tam(rn.P50) + ', contra ' + tam(rb.P50) + ' con los martillos, y lo menor de 38 µm es el ' + num(rn.sub38, 2) + ' %, contra ' + num(rb.sub38, 2) + ' %.'; }
    },
    figuras: [PSD, TABLA],
    calculo: function (r) {
      var big = r.rows.reduce(function (a, b) { return b.ret > a.ret ? b : a; }, r.rows[0]), i = r.rows.indexOf(big), prev = i ? r.rows[i - 1].pas : 100;
      return {
        intro: 'El explorador describe el producto con una distribución de Rosin-Rammler anclada en su P₈₀ y la lee con una serie de tamices de ensayo.',
        pasos: [
          { titulo: 'La distribución de Rosin-Rammler',
            texto: 'El 80 % del producto pasa por el P₈₀, y de ahí sale el tamaño x′ por el que pasa el 63,2 %. El exponente n es el típico del mecanismo de la máquina: bajo para el impacto, que da distribuciones amplias, y alto para la compresión entre rodillos.',
            ec: 'Q_3(x) = 1 - \\exp\\left[-\\left(\\frac{x}{x\'}\\right)^{n}\\right] \\qquad x\' = \\frac{P_{80}}{(\\ln 5)^{1/n}}',
            num: 'x\' = \\frac{' + kn(r.P80, 0) + '}{(\\ln 5)^{1/' + kn(r.n, 1) + '}} = ' + kn(r.x63, 0) + '\\ \\mu\\mathrm{m}',
            fuente: 'El n de cada máquina es del explorador.', libro: ['caracterizacion-de-solidos-particulados.html#eq-rrb', 'Libro, ecuación 5.3'] },
          { titulo: 'La mediana',
            texto: 'Despejada para el tamaño, la misma distribución da la mediana, por la que pasa la mitad de la masa.',
            ec: 'x_{50,3} = x\'\\,(\\ln 2)^{1/n}',
            num: 'P_{50} = ' + kn(r.x63, 0) + ' \\times (\\ln 2)^{1/' + kn(r.n, 1) + '} = ' + kn(r.P50, 0) + '\\ \\mu\\mathrm{m}',
            libro: ['caracterizacion-de-solidos-particulados.html#eq-rrb-tamano', 'Libro, ecuación 5.4'] },
          { titulo: 'Lo retenido en cada tamiz',
            texto: 'Lo que queda en un tamiz es lo que pasa por el de arriba menos lo que pasa por él. El explorador escoge los tamices de la serie entre el que deja pasar casi todo y el que retiene casi todo, y usa uno sí y otro no si son más de nueve.',
            ec: '\\Delta R_i = Q_3(a_{i-1}) - Q_3(a_i)',
            num: '\\Delta R_{' + kn(big.a, 0) + '\\,\\mu\\mathrm{m}} = ' + kn(prev, 1) + ' - ' + kn(big.pas, 1) + ' = ' + kn(big.ret, 1) + '\\ \\%',
            fuente: 'Serie ' + esc(r.series.name) + '; el tamiz que más retiene es el ' + esc(big.m) + '.', libro: ['tamizado-y-analisis-granulometrico.html#sec-tam-series', 'Libro, sección 6.2'] },
          { titulo: 'Los finos',
            texto: 'La malla más fina de la serie es la N.º 400, de 38 µm. Por debajo, el tamizado en seco ya no separa bien, y el tamaño se mide en húmedo, con chorro de aire o con otro método.',
            res: 'Su producto tiene ' + num(r.sub38, 2) + ' % por debajo de 38 µm.',
            libro: ['tamizado-y-analisis-granulometrico.html#sec-tam-finos', 'Libro, los polvos finos'] }
        ],
        libro: [['caracterizacion-de-solidos-particulados.html#sec-cs-distribucion', 'Sección 5.3, La distribución de tamaños'], ['tamizado-y-analisis-granulometrico.html#sec-tam-series', 'Sección 6.2, Tamices y series'], ['tamizado-y-analisis-granulometrico.html#sec-tam-analisis', 'Sección 6.3, El análisis paso a paso']]
      };
    }
  };

  /* ================= 8. La tamizadora ================= */
  var T8 = { sim: null, key: '' };
  function simTamiz() {
    if (!T8.sim) { T8.sim = new SieveAnim({ getContext: function () { return null; } }); T8.sim.resize = function () { this.W = 560; this.H = 420; }; }
    return T8.sim;
  }
  function completar(a) { for (var i = 0; i < 6000 && (a.done < a.total || a.parts.some(function (p) { return !p.settled; })); i++) a.step(0.05); }
  function tamizar(r, otra) {
    var key = [r.mill.id, M.fmtN(r.P80, 0), r.series.name, r.mat.id].join('|'), a = simTamiz();
    if (otra || key !== T8.key || !a.rows) { T8.key = key; a.configure(r); if (XL.reducido()) completar(a); }
    return a;
  }
  function nPila(r) { return String(Math.max(3, Math.min(9, r.rows.length))); }
  var TAMIZADORA = {
    titulo: 'La tamizadora de golpeteo', ancha: true,
    alt: 'La tamizadora de golpeteo con los tamices del análisis, abierta por la mitad que mira al lector, o en esquema: cada partícula de la muestra cae hasta el tamiz que la retiene, y lo retenido en cada tamiz se compara con la tabla.',
    vistas: [{
      etiqueta: 'Máquina', tipo: 'iso', repetirTexto: 'Otra muestra', repetirReducido: true, repetir: function (r) { tamizar(r, true); },
      variante: nPila,
      svg: function (v) { return 'fig/molienda/tamiz-' + v + '.svg'; },
      vista: function (v) { var d = ML_TAMIZ[v]; return [d.W, d.H]; },
      montar: function (slot, X) { this.fs = new window.FSieve(slot, ML_TAMIZ[X.variante]); this.t = 0; this.rk = ''; },
      poner: function (r, modo, X) { tamizar(r); this.r = r; if (this.ok()) this.fs.setRows(r); this.mover(0, X); },
      cuadro: function (dt, r, X) { if (!X.reducido()) simTamiz().step(dt); this.mover(dt, X); },
      ok: function () { return this.fs && this.r && this.r.rows.length === this.fs.D.n; },
      mover: function (dt, X) {
        var r = this.r;
        if (!this.ok()) { if (this.rk !== 'x') { this.rk = 'x'; X.rotulos([{ x: this.fs.D.W / 2, y: 40, lado: 'b', lineas: ['la pila del análisis tiene ' + r.rows.length + (r.rows.length === 1 ? ' tamiz' : ' tamices'), 'véala en el esquema'] }]); } return; }
        try { this.fs.update({ sim: simTamiz(), dt: X.reducido() ? 0 : dt, snap: X.reducido() }); } catch (e) { /* un cuadro que no se pudo pintar no detiene la página */ }
        this.t += dt;
        if (dt && this.t < 0.25) return;
        this.t = 0;
        var a = simTamiz(), D = this.fs.D, n = D.n, pr = this.fs.C.pr, tot = Math.max(1, (a.counts || []).reduce(function (p, q) { return p + q; }, 0)), L = [];
        if (X.slot.clientWidth >= 500) {
          for (var k = 0; k <= n; k++) {
            var i = k === 0 ? n : n - k, nom = k === 0 ? 'Fondo' : r.rows[i].m, ret = k === 0 ? r.fondo : r.rows[i].ret, got = 100 * ((a.counts || [])[i] || 0) / tot;
            var e = D.ends.levels[k], izq = k % 2 === 0, p = izq ? pr(e[0], e[1], e[2]) : pr(-1.45 * e[0], -1.45 * e[1], e[2]);
            L.push({ x: p[0], y: p[1], lado: izq ? 'd' : 'i', lineas: [esc(nom) + ' · ' + num(got, 1) + NB + '% <span class="ml-tab">(tabla ' + num(ret, 1) + NB + '%)</span>'] });
          }
          var pm = pr(0, 1.5, D.arm + 1), pp = pr(0, 12.5, 28.6);
          L.push({ x: pm[0], y: pm[1], lado: 'd', lineas: ['martillo de 2,44 kg', '150 golpes por minuto'] });
          L.push({ x: pp[0], y: pp[1], lado: 'i', lineas: ['plato portatamices', '278 órbitas por minuto'] });
        }
        var key = L.map(function (q) { return q.lineas.join('/'); }).join('|');
        if (key !== this.rk) { this.rk = key; X.rotulos(L); }
      },
      desmontar: function () { this.fs = null; }
    }, {
      etiqueta: 'Esquema', tipo: 'canvas', vista: [560, 420], repetirTexto: 'Otra muestra', repetirReducido: true, repetir: function (r) { tamizar(r, true); },
      montar: function () {},
      poner: function (r, modo, X) { tamizar(r); this.dibujar(X); },
      cuadro: function (dt, r, X) { if (!X.reducido()) simTamiz().step(dt); this.dibujar(X); },
      dibujar: function (X) { var a = simTamiz(); X.limpiar(); a.ctx = X.ctx; a.fs = X.letra(15); a.draw(); }
    }]
  };
  var TAMIZ = {
    id: 'tamizadora', titulo: 'La tamizadora', corto: 'Tamizadora',
    pregunta: '¿Cuánto retiene cada tamiz de una muestra del producto?',
    controles: ['series', 'lP'], mas: ['mill', 'lF'], datos: ['series', 'lP'],
    info: function (r) { return 'El producto ' + de(r.mill.id) + ', con P₈₀ = ' + tam(r.P80) + '. <button type="button" data-ir="distribucion">Ver la distribución</button>'; },
    kpis: function (r) {
      var big = r.rows.reduce(function (a, b) { return b.ret > a.ret ? b : a; }, r.rows[0]);
      return [
        { etiqueta: 'Tamices en la pila', valor: String(r.rows.length), nota: esc(r.rows[0].m) + ' a ' + esc(r.rows[r.rows.length - 1].m) },
        { etiqueta: 'El tamiz más cargado', valor: num(big.ret, 1), unidad: '%', nota: esc(big.m) + ', ' + tam(big.a) },
        { etiqueta: 'En el fondo', valor: num(r.fondo, 1), unidad: '%', nota: 'lo que pasa por el tamiz más fino', alerta: r.fondo > 5 }
      ];
    },
    veredicto: function (r) {
      var big = r.rows.reduce(function (a, b) { return b.ret > a.ret ? b : a; }, r.rows[0]);
      if (r.fondo > 5) return { alerta: true, html: 'El fondo recibe el <b>' + num(r.fondo, 1) + NB + '%</b>: la serie no tiene tamices más finos para este producto.' };
      return { alerta: false, html: 'La pila de ' + r.rows.length + ' tamices retiene más en el ' + esc(big.m) + ', <b>' + num(big.ret, 1) + NB + '%</b>, y deja ' + num(r.fondo, 1) + NB + '% en el fondo.' };
    },
    prediccion: {
      base: { lP: log(8000) }, llevar: { lP: log(4000) },
      pregunta: function (rb) { return 'Con el producto objetivo en 8 mm, el fondo recibe el ' + num(rb.fondo, 1) + ' %. Si el objetivo baja a 4 mm, ¿cuánto recibe el fondo?'; },
      opciones: ['Bastante más', 'Más o menos lo mismo', 'Bastante menos'],
      instruccion: 'Lleve el producto objetivo a 4 mm y mire el número de la derecha.',
      cumple: function (st) { return Math.abs(st.lP - log(4000)) < 0.006; },
      correcta: function (rn, rb) { var d = rn.fondo - rb.fondo; return d > 1 ? 0 : d < -1 ? 2 : 1; },
      explica: function (rn, rb) { if (Math.abs(rn.P80 - rb.P80) < 1e-6) return 'La máquina no llega a ninguno de los dos objetivos y entrega ' + tam(rn.P80) + ' en los dos casos: el fondo se queda en ' + num(rn.fondo, 1) + ' %. Con otra máquina, la pila se corre con el producto.'; return 'El fondo recibe el ' + num(rn.fondo, 1) + ' %, contra ' + num(rb.fondo, 1) + ' % con 8 mm. La pila se escoge con el producto: con 4 mm entran tamices más finos y salen los gruesos que ya no retienen nada, así que el fondo sigue recibiendo poco. Lo que se corre es la pila: arriba queda el ' + esc(rn.rows[0].m) + ', donde antes estaba el ' + esc(rb.rows[0].m) + '.'; }
    },
    figuras: [TAMIZADORA],
    calculo: function (r) {
      return {
        intro: 'La tamizadora separa una muestra del producto en los tamices de la tabla. Cada partícula se saca al azar de la distribución calculada, y con muchas partículas lo retenido en cada tamiz se acerca al de la tabla.',
        pasos: [
          { titulo: 'La pila',
            texto: 'Los tamices son de una sola serie y la pila se escoge con el producto: arriba, el primero que ya retiene algo; abajo, el que deja pasar casi nada. Así casi nada queda sobre el más grueso ni pasa por el más fino.',
            res: 'Su pila: ' + r.rows.length + ' tamices de la serie ' + esc(r.series.name) + ', del ' + esc(r.rows[0].m) + ' arriba al ' + esc(r.rows[r.rows.length - 1].m) + ' abajo, con ' + num(r.fondo, 1) + ' % en el fondo.',
            libro: ['tamizado-y-analisis-granulometrico.html#sec-tam-analisis', 'Libro, sección 6.3'] },
          { titulo: 'La muestra',
            texto: 'Cada partícula sale de la distribución despejada para el tamaño, con u un número al azar entre 0 y 1. La partícula queda en el primer tamiz cuya abertura es menor que ella; si ninguno la detiene, cae al fondo.',
            ec: 'x = x\'\\left[-\\ln(1 - u)\\right]^{1/n}',
            num: 'x\' = ' + kn(r.x63, 0) + '\\ \\mu\\mathrm{m} \\qquad n = ' + kn(r.n, 1),
            fuente: 'La muestra tiene 360 partículas; cada vez que se tamiza otra, salen otras.', libro: ['caracterizacion-de-solidos-particulados.html#eq-rrb-tamano', 'Libro, ecuación 5.4'] },
          { titulo: 'La tamizadora de golpeteo',
            texto: 'Los tamices son de 8 pulgadas y de media altura, sobre su fondo. Mientras dura el ensayo, el plato describe una órbita 278 veces por minuto y un martillo de 2,44 kg golpea el corcho de la tapa 150 veces por minuto, lo que hace saltar las partículas sobre las mallas; el temporizador cuenta los 10 minutos del ensayo. La trama de las mallas y el tamaño de los granos van en escala logarítmica, porque entre la abertura más fina, de 38 µm, y las más gruesas, de varios centímetros, hay más de tres órdenes de magnitud.',
            libro: ['tamizado-y-analisis-granulometrico.html#fig-tam-tamizadora', 'Libro, figura 6.2'] }
        ],
        libro: [['tamizado-y-analisis-granulometrico.html#sec-tam-analisis', 'Sección 6.3, El análisis paso a paso'], ['tamizado-y-analisis-granulometrico.html#fig-tam-tamizadora', 'Figura 6.2, la tamizadora de golpeteo']]
      };
    }
  };

  /* ================= Botones propios de las notas de la escena ================= */
  document.addEventListener('click', function (ev) {
    if (ev.target.closest('[data-ml-bolas]')) window.Explorador.cambiar('mill', 'bolas');
    else if (ev.target.closest('[data-ml-cfg]')) window.Explorador.abrirCfg();
  });

  /* ================= El explorador ================= */
  XL.explorador({
    id: 'molienda',
    nombre: 'Explorador de molienda y tamizado',
    capitulo: '7',
    curso: 'POU · 2027-10',
    modelo: { caso: M.CASO, calcular: M.calcular, ajustar: M.ajustar },
    libro: { pie: 'El modelo es el de los capítulos 6 y 7 del libro.', enlaces: [['reduccion-de-tamano.html', 'Capítulo 7'], ['tamizado-y-analisis-granulometrico.html', 'Capítulo 6']] },
    limpiar: ['pou-molienda:'],
    textos: { configuraciones: 'Al cargar una, el sistema vuelve al caso del curso con los cambios de la tarjeta. Los resultados de cada tarjeta salen del mismo modelo.' },
    controles: CONTROLES,
    configuraciones: CONFIGURACIONES,
    partes: [
      { titulo: 'La máquina', escenas: [MAQUINA, SELECCION, BOLAS] },
      { titulo: 'La energía', escenas: [BOND, MOTOR, CALOR] },
      { titulo: 'El producto', escenas: [DISTRIBUCION, TAMIZ] }
    ]
  });
})();
export default def;
