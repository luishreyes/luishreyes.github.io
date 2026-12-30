import Modelo from './modelo.js';
import Flujo from './anima.js';
let def;
const XL = Object.create(window.XL); XL.explorador = d => { def = d; };
/* El simulador: el armazón (/classroom/explorador-libro.js) pone la página; aquí van los controles, las configuraciones
   y las nueve escenas, con el tanque en corte (un lienzo movido por el flujo del dibujo) y las gráficas en SVG. */
(function () {
  'use strict';
  var M = Modelo, F = Flujo;
  var D = XL.dib, C = D.C, el = D.el, tx = D.texto, set = D.attrs, entre = D.entre;
  var num = XL.num, un = XL.un, pct = XL.pct, kn = XL.kn, kc = XL.kc, NB = XL.NB, esc = XL.esc;
  var L10 = Math.log10, G = M.G, byId = M.byId;
  var C14 = 'agitacion.html', C15 = 'mezclado-y-escalado-de-tanques-agitados.html', C16 = 'particulas-en-un-fluido.html';

  /* ================= Formato ================= */
  function fW(P) { return P < 1000 ? un(P, P < 10 ? 2 : (P < 100 ? 1 : 0), 'W') : un(P / 1000, P < 1e4 ? 2 : (P < 1e5 ? 1 : 0), 'kW'); }
  function fV(V) { return V < 1 ? un(V * 1000, V < 0.01 ? 2 : (V < 0.1 ? 1 : 0), 'L') : un(V, V < 10 ? 2 : 1, 'm³'); }
  function fT(t) { if (t == null || !isFinite(t)) return 'sin dato'; return t < 60 ? un(t, t < 10 ? 1 : 0, 's') : (t < 3600 ? un(t / 60, 1, 'min') : un(t / 3600, 1, 'h')); }
  function fTm(t) { return t < 600 ? fT(t) : un(t / 60, 0, 'min'); }
  function fL(m) { return m < 1 ? un(m * 1000, 0, 'mm') : un(m, 2, 'm'); }
  function fRPM(r) { return num(r, r < 10 ? 1 : 0); }
  function rpm(r) { return un(r, r < 10 ? 1 : 0, 'r/min'); }
  function fMu(mu) { return mu >= 0.1 ? un(mu, 2, 'Pa·s') : un(mu * 1000, mu < 0.01 ? 3 : 1, 'mPa·s'); }
  function fRe(Re) { return !(Re > 0) ? '0' : (Re < 1e4 ? num(Re, Re < 100 ? 1 : 0) : XL.hc(Re, 2)); }
  function kRe(Re) { return Re < 1e4 ? kn(Re, Re < 100 ? 1 : 0) : kc(Re, 2); }
  function fPV(x) { return x > 0 && x < 0.001 ? XL.hc(x, 2) : num(x, x < 1 ? 3 : (x < 10 ? 2 : (x < 100 ? 1 : 0))); }
  function iec(m) { return num(m, m < 1 ? 2 : (m % 1 ? 1 : 0)); }
  function fKW(m) { return m ? iec(m) + NB + 'kW' : 'más de 315' + NB + 'kW'; }
  function um(x) { return un(x * 1e6, x * 1e6 < 10 ? 1 : 0, 'µm'); }
  function npTxt(x) { return num(x, x < 10 ? 2 : 1); }
  function pvClass(pv) { return pv < 0.1 ? 'agitación suave' : (pv < 0.4 ? 'agitación moderada' : (pv < 0.8 ? 'agitación vigorosa' : (pv <= 2 ? 'agitación intensa' : 'muy intensa: gas y emulsiones'))); }
  var nt = XL.nt;   // un símbolo dentro de un rótulo en versalitas (t₉₅, kLa) conserva su caja
  function regTxt(r) { return r.reg === 'transición' ? 'de transición' : r.reg; }
  function cap1(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function kW(P) { return P < 1000 ? kn(P, P < 10 ? 2 : (P < 100 ? 1 : 0)) + '\\ \\mathrm{W}' : kn(P / 1000, 2) + '\\ \\mathrm{kW}'; }
  // el texto del diagnóstico que remite a la interfaz anterior, dicho con las escenas de esta
  function notaTxt(t) { return t.replace('El trazador de la pestaña 1 sí corre.', 'El trazador de la escena «El tiempo de mezcla» sí corre.'); }
  function diag(r) {
    var c = 0, a = 0;
    r.warn.forEach(function (w) { if (w.sev === 'c') c++; else if (w.sev === 'w') a++; });
    return { c: c, a: a };
  }
  function cuentaNotas(d) {
    if (!d.c && !d.a) return 'ninguna nota';
    return (d.c ? d.c + (d.c === 1 ? ' problema' : ' problemas') : '') + (d.c && d.a ? ' y ' : '') + (d.a ? d.a + (d.a === 1 ? ' advertencia' : ' advertencias') : '');
  }
  function diagInfo(r) {
    var d = diag(r);
    return (d.c || d.a ? 'El diagnóstico del sistema tiene ' + (d.c ? '<b>' + cuentaNotas({ c: d.c, a: 0 }) + '</b>' + (d.a ? ' y ' + cuentaNotas({ c: 0, a: d.a }) : '') : cuentaNotas(d)) + '.' : 'El diagnóstico del sistema no tiene notas.') +
      ' <button type="button" data-ir="hoja">Ver el diagnóstico</button>';
  }

  /* ================= Los controles: cada uno cambia solo su clave ================= */
  function pot10(v) { return Math.pow(10, v); }
  var IMP_OP = M.IMPS.map(function (m) { return { valor: m.id, texto: m.short }; });
  var FLU_CORTO = { agua: 'Agua', etanol: 'Etanol', glicerina: 'Glicerina', aceite: 'Aceite VG 32', extracto: 'Extracto', papilla: 'Puré', custom: 'Propio' };
  var FLU_OP = M.FLUIDS.map(function (f) { return { valor: f.id, texto: FLU_CORTO[f.id] || f.name }; });
  var CRIT_OP = M.SCALE_CRIT.map(function (c) { return { valor: c.id, texto: c.short }; });
  var FLU_NOTA = {
    agua: 'El agua de servicios y de proceso. A 80 °C su viscosidad es la tercera parte de la que tiene a 20 °C, y su presión de vapor sube veinte veces, hasta 47 kPa.',
    etanol: 'Un solvente de extracción y de limpieza, común en las plantas de alimentos y de aromas. Es mucho menos viscoso que la glicerina y más liviano que el agua: con la misma velocidad da un Reynolds más alto.',
    glicerina: 'Un líquido newtoniano muy viscoso: a 20 °C es unas 1400 veces más viscoso que el agua. Sirve para ver el flujo laminar.',
    aceite: 'Un aceite mineral ligero, de grado ISO VG 32, de los de lubricación e hidráulica. Trabaja en laminar o en transición en casi toda la escala de diseño.',
    extracto: 'Un extracto acuoso caliente de una planta de alimentos, con cerca de 1 % de sólidos. Su densidad y su presión de vapor son las del agua a la misma temperatura; su viscosidad depende de los sólidos y puede ser pseudoplástica, así que la de los controles es un dato de referencia que se mide en el laboratorio.',
    papilla: 'El puré de manzana del capítulo 14, un líquido adelgazante de ley de potencia con m = 2,4 Pa·sⁿ y n = 0,5, 1200 kg/m³, k = 0,516 W/(m·K) y cₚ = 3600 J/(kg·K). Sus propiedades son las de 90 °C y el simulador no las cambia con la temperatura.',
    custom: 'Un líquido con la densidad y la viscosidad que usted le pone en «Más ajustes»; la conductividad y el calor específico son los de un líquido acuoso.'
  };
  function fluDe(st) { return byId(M.FLUIDS, st.fluid); }
  var CONTROLES = {
    imp: { etiqueta: 'Impulsor', tipo: 'opciones', columnas: 3, opciones: IMP_OP },
    baff: { etiqueta: 'Bafles', tipo: 'opciones', opciones: [{ valor: true, texto: '4 de Dₜ/10' }, { valor: false, texto: 'Sin bafles' }] },
    lT: { etiqueta: 'Diámetro del tanque, Dₜ', min: -1.1, max: 0.6, paso: 0.005, formato: function (v) { var T = pot10(v); return un(T, T < 1 ? 3 : 2, 'm'); } },
    HT: { etiqueta: 'Altura del líquido, H/Dₜ', min: 0.6, max: 2, paso: 0.01, decimales: 2 },
    DT: { etiqueta: 'Diámetro del impulsor, D/Dₜ', min: 0.2, max: 0.6, paso: 0.001, decimales: 3, nota: 'el ancla y la cinta fijan el suyo' },
    CT: { etiqueta: 'Altura del impulsor, C/Dₜ', min: 0.1, max: 0.6, paso: 0.005, decimales: 3, nota: 'lo usual, entre 1/4 y 1/3' },
    fondo: { etiqueta: 'Fondo del tanque', tipo: 'opciones', opciones: [{ valor: 'plano', texto: 'Plano' }, { valor: 'eliptico', texto: 'Elíptico 2:1' }] },
    lrpm: { etiqueta: 'Velocidad del agitador, N', min: 0.7, max: 3.3, paso: 0.002, formato: function (v) { return rpm(pot10(v)); } },
    alt: { etiqueta: 'Lo que da el motor en la altitud', min: 0.8, max: 1, paso: 0.01, formato: function (v) { return num(100 * v, 0) + NB + '%'; }, nota: 'a 2600 m: 95 % con aire frío, 89 % caliente' },
    tope: { etiqueta: 'Tope de la carga del impulsor', min: 0.8, max: 0.9, paso: 0.01, formato: function (v) { return num(100 * v, 0) + NB + '%'; } },
    fluid: { etiqueta: 'Líquido', tipo: 'opciones', columnas: 3, opciones: FLU_OP },
    Tf: { etiqueta: 'Temperatura del líquido', paso: 1, decimales: 0, unidad: '°C',
      min: function (st) { var f = fluDe(st); return f.T ? f.T[0] : 0; }, max: function (st) { var f = fluDe(st); return f.T ? f.T[1] : 100; } },
    pMu: { etiqueta: 'Viscosidad del extracto', min: 1, max: 60, paso: 0.5, decimales: 1, unidad: 'mPa·s', nota: 'solo con el extracto; mídala' },
    cRho: { etiqueta: 'Densidad del líquido propio', min: 600, max: 1800, paso: 5, decimales: 0, unidad: 'kg/m³', nota: 'solo con el líquido propio' },
    cMuExp: { etiqueta: 'Viscosidad del líquido propio', min: -4, max: 2, paso: 0.05, formato: function (v) { return fMu(pot10(v)); }, nota: 'escala logarítmica; solo con el líquido propio' },
    solids: { etiqueta: 'Sólidos en suspensión', tipo: 'opciones', opciones: [{ valor: true, texto: 'Con sólidos' }, { valor: false, texto: 'Sin sólidos' }] },
    ldp: { etiqueta: 'Tamaño del sólido, x', min: -1.3, max: 1.7, paso: 0.01, formato: function (v) { var d = pot10(v); return un(d, d < 1 ? 2 : 1, 'mm'); } },
    rhoS: { etiqueta: 'Densidad del sólido, ρₚ', min: 800, max: 4000, paso: 10, decimales: 0, unidad: 'kg/m³', nota: 'flota si es menor que la del líquido' },
    X: { etiqueta: 'Carga de sólidos, X', min: 1, max: 50, paso: 0.5, decimales: 1, nota: '100 × masa de sólido / masa de líquido' },
    gas: { etiqueta: 'Gas por un anillo distribuidor', tipo: 'opciones', opciones: [{ valor: true, texto: 'Con gas' }, { valor: false, texto: 'Sin gas' }] },
    vvm: { etiqueta: 'Caudal de gas', min: 0.05, max: 2, paso: 0.01, decimales: 2, unidad: 'vvm', nota: 'gas por volumen de líquido y por minuto' },
    coal: { etiqueta: 'Medio líquido', tipo: 'opciones', opciones: [{ valor: true, texto: 'Coalescente' }, { valor: false, texto: 'Con sales' }], nota: 'agua, o con electrolitos' },
    gotas: { etiqueta: 'Gotas de una fase dispersa', tipo: 'opciones', opciones: [{ valor: true, texto: 'Con gotas' }, { valor: false, texto: 'Sin gotas' }] },
    phi: { etiqueta: 'Fracción dispersa, φ', min: 0.005, max: 0.4, paso: 0.005, decimales: 3, nota: 'la correlación vale hasta 0,3' },
    sig: { etiqueta: 'Tensión interfacial, σ', min: 1, max: 50, paso: 0.5, decimales: 1, unidad: 'mN/m', nota: 'los 6 del laboratorio son supuestos' },
    lV2: { etiqueta: 'Volumen de la otra escala', min: -3.5, max: 2.3, paso: 0.01, formato: function (v) { return fV(pot10(v)); } },
    crit: { etiqueta: 'Lo que se conserva al escalar', tipo: 'opciones', columnas: 3, opciones: CRIT_OP },
    Tw: { etiqueta: 'Vapor en la camisa', min: 30, max: 160, paso: 0.5, decimales: 1, unidad: '°C', nota: 'vapor saturado' },
    pared: { etiqueta: 'Pared de la camisa', tipo: 'opciones', columnas: 2, opciones: [{ valor: 'vidriado', texto: 'Vidriado' }, { valor: 'inox8', texto: 'Inox 8 mm' }, { valor: 'inox6', texto: 'Inox 6 mm' }, { valor: 'carbono', texto: 'Carbono' }] },
    T0: { etiqueta: 'Temperatura inicial del lote', min: 5, max: 60, paso: 1, decimales: 0, unidad: '°C' },
    Tgoal: { etiqueta: 'Temperatura objetivo', min: 20, max: 98, paso: 1, decimales: 0, unidad: '°C' },
    tH: { etiqueta: 'Tiempo de calentamiento deseado', min: 5, max: 240, paso: 1, decimales: 0, unidad: 'min' }
  };
  // lo único que un cambio puede tocar en otra clave: la temperatura, recortada al rango de datos del líquido nuevo
  function ajustar(st, k) {
    if (k !== 'fluid') return;
    var f = fluDe(st);
    if (f.T) st.Tf = entre(st.Tf, f.T[0], f.T[1]);
  }

  /* ================= Las configuraciones ================= */
  function cambiosDe(id) {
    var full = M.ESTADOS[id], out = {};
    Object.keys(full).forEach(function (k) { if (full[k] !== M.CASO[k]) out[k] = full[k]; });
    return out;
  }
  function con(r, cambios) { return M.calcular(Object.assign({}, r.s, cambios)); }
  function problema(r) { return r.warn.some(function (w) { return w.sev === 'c'; }); }
  // la línea de resultado de siempre: el régimen, la potencia, el tiempo de mezcla y lo propio del sistema
  function resumen(r) {
    var it = ['Re ' + fRe(r.Re), 'Nₚ ' + npTxt(r.NpG), 'P ' + fW(r.Pw), 't₉₅ ' + (r.th95 ? fT(r.th95) : 'sin correlación')];
    if (r.sol && r.sol.NJ) it.push('N/N de Joosten ' + num(r.sol.ratio, 2));
    else if (r.sol && r.sol.Njs) it.push('N/Nⱼₛ ' + num(r.sol.ratio, 2));
    else if (r.drops) it.push('d₃₂ ' + um(r.drops.d32));
    else if (r.gas && r.gas.reg) it.push('gas ' + r.gas.reg, 'kLa ' + un(r.gas.kLa * 3600, 0, 'h⁻¹'));
    else it.push('punta ' + un(r.tip, 2, 'm/s'));
    if (r.heat.t) it.push('calentar ' + fTm(r.heat.t));
    return '<span style="display:block;margin-top:4px;font-weight:400">' + it.map(function (x) { return x.replace(/ /g, NB); }).join(' · ') + '</span>';
  }
  function crit(r, id) { return byId(r.scale.crit, id); }
  var CONFIGURACIONES = [
    { id: 'lavado', ceja: 'Bitácora 2 · datos supuestos', titulo: 'Tanque de lavado', alerta: problema,
      fija: 'El tanque de lavado de la planta de aceite esencial, con números supuestos: 1,4 m de diámetro y 1,4 m de agua a 20 °C, unos 2,2 m³, cuatro bafles y una turbina de palas inclinadas de D/Dₜ = 1/3 a C/Dₜ = 1/4, a 120 r/min. La cáscara de la juguera entra en trozos de unos 20 mm, con 950 kg/m³ y el 10 % en peso, y flota; su densidad empapada hay que medirla, como pide el capítulo 14. El motor sale con el 95 % de la altitud, porque el agua está fría, y el tope de 85 %. La otra escala es el vaso del Laboratorio 2, unos 480 mL, y el tanque no se calienta. Son supuestos del simulador, no un diseño: su equipo dimensiona el suyo con la capacidad que le asignaron.',
      resultado: function (r) {
        var j = r.sol && r.sol.NJ ? con(r, { lrpm: L10(r.sol.NJ * 60) }) : null, v = crit(r, 'pv');
        return 'A ' + rpm(r.N * 60) + ' la turbina toma ' + fW(r.Pw) + (j ? ', pero Joosten pide ' + rpm(r.sol.NJ * 60) + ' para hundir la cáscara, y a esa velocidad toma ' + fW(j.Pw) : '') +
          '. En el vaso, con la geometría del tanque, la turbina mediría ' + fL(r.scale.D2) + ' y no los 34 mm del laboratorio.' + resumen(r);
      } },
    { id: 'vaso-rushton', ceja: 'Laboratorio 2 · medidas de la guía', titulo: 'Vaso del Laboratorio 2 con Rushton', alerta: problema,
      fija: 'El vaso del Laboratorio 2: 85 mm de diámetro con 85 mm de líquido, unos 480 mL, cuatro bafles de Dₜ/10 y la Rushton impresa de 34 mm (D = 0,4 Dₜ) a 28 mm del fondo, a 850 r/min, la velocidad más alta de las gotas. La solución de Tween 80 va como agua a 20 °C y el aceite, al 1 %, no se dibuja. La tensión interfacial de 6 mN/m es un valor supuesto, así que en el laboratorio manda lo que mida el Mastersizer, y el vaso queda por debajo de los 0,3 m de los tanques de Grenville. La otra escala son los 2,2 m³ del tanque de lavado.',
      resultado: function (r) {
        var v = crit(r, 'pv');
        return 'Re = ' + fRe(r.Re) + ': la Rushton toma ' + fW(r.Pw) + ', ' + un(r.PV / 1000, 1, 'kW/m³') + ', con la escala de Kolmogorov en ' + um(r.etaK) + ' de media y ' + um(r.etaKmin) + ' junto al impulsor, y gotas de ' + (r.drops ? um(r.drops.d32) : 'sin dato') +
          '. Con la misma potencia por volumen, en 2,2 m³ giraría a ' + rpm(v.rpm2) + ' con ' + fW(v.P2) + '.' + resumen(r);
      } },
    { id: 'vaso-pbt', ceja: 'Laboratorio 2 · medidas de la guía', titulo: 'Vaso del Laboratorio 2 con palas inclinadas', alerta: problema,
      fija: 'El mismo vaso con la turbina de palas inclinadas impresa, de 34 mm, a 850 r/min. La mitad de los equipos trabaja con cada impulsor y el curso junta los datos de los dos. La tensión interfacial, 6 mN/m, es supuesta.',
      resultado: function (r) {
        var ru = con(r, { imp: 'rushton' });
        return 'A la misma velocidad toma ' + fW(r.Pw) + ', menos de la cuarta parte que la Rushton, porque su número de potencia es ' + npTxt(r.Np) + ' contra ' + npTxt(ru.Np) + ' a este Reynolds; la escala de Kolmogorov sube a ' + um(r.etaK) +
          ' y las gotas salen de ' + (r.drops ? um(r.drops.d32) : 'sin dato') + ', porque con otro impulsor la correlación de la Rushton se multiplica por (5,75/Nₚ)^(2/5).' + resumen(r);
      } },
    { id: 'libro', ceja: 'Libro · capítulos 14 y 15', titulo: 'Reactor de los capítulos 14 y 15', alerta: problema,
      fija: 'El reactor vidriado de extracción del caso del libro: 2,5 m de diámetro con fondo elíptico y 3,0 m de agua a 85 °C, 13,7 m³, una turbina de palas inclinadas de 0,83 m a 100 r/min y cáscara de 2 mm con 950 kg/m³, que flota. La camisa recibe vapor a 2,00 bara y calienta el lote, que arranca a 20 °C, hasta 85 °C. El dibujo pone fondo plano y cuatro bafles de pared en lugar de las dos aletas del libro; la otra escala es el piloto de 0,5 m del capítulo 15.',
      resultado: function (r) {
        var v = crit(r, 'pv');
        return 'Reproduce el libro: ' + fW(r.Pw) + ', ' + un(r.PV, 0, 'W/m³') + ' y t₉₅ de ' + fT(r.th95) + '; la turbina va al ' + pct(r.sol.ratio) + ' de los ' + rpm(r.sol.NJ * 60) + ' que pide Joosten. El arranque en frío pide ' + fW(r.Pmot) +
          ', así que el motor debe dar por lo menos ' + fW(r.Pmot / (r.s.alt * r.s.tope)) + ': el de ' + fKW(r.motor) + '. El lote llega a 85 °C en ' + fTm(r.heat.t) + ' con U = ' + un(r.heat.U, 0, 'W/(m²·K)') + '. El piloto, con la misma potencia por volumen, gira a ' + rpm(v.rpm2) + '.' + resumen(r);
      } },
    { id: 'marmita', ceja: 'Libro · capítulos 14 y 15', titulo: 'Marmita de puré con ancla', alerta: problema,
      fija: 'La marmita de los ejemplos 14.8 y 15.6: 1,2 m de diámetro con 1,2 m de puré de manzana, 1,36 m³, un ancla de 1,14 m a 30 r/min y una camisa de inoxidable de 6 mm con el vapor del reactor, para calentar el puré, que arranca a 20 °C, hasta 90 °C. El puré adelgaza y su viscosidad aparente sale de Metzner y Otto. El libro no da el tiempo de mezcla del ancla: el trazador es la simulación del simulador.',
      resultado: function (r) {
        return 'Con ' + un(r.mo.gam, 1, 's⁻¹') + ' la viscosidad aparente es de ' + fMu(r.P.mu) + ', el Reynolds ' + fRe(r.Re) + ' y el ancla toma ' + fW(r.Pw) + ' con Nₚ = ' + npTxt(r.Np) + '. U = ' + un(r.heat.U, 0, 'W/(m²·K)') +
          ', porque la película del puré, de ' + un(r.heat.hp, 0, 'W/(m²·K)') + ', pone casi toda la resistencia, y el puré tarda unos ' + fTm(r.heat.t) + '. A media carrera la cara de la pared llega a ' + un(r.heat.Tface, 0, '°C') + ': por eso las marmitas llevan raspadores.' + resumen(r);
      } },
    { id: 'lab', ceja: 'Ejemplo del simulador', titulo: 'Tanque de laboratorio con Rushton', alerta: problema,
      fija: 'La geometría normalizada a escala de banco: un tanque de 0,3 m con H = Dₜ, una Rushton de D = Dₜ/3 a 300 r/min, cuatro bafles y agua a 20 °C, con la que se calibró el trazador simulado contra Grenville. Los números son del simulador; la otra escala son los 2,2 m³ del tanque de lavado con la misma geometría.',
      resultado: function (r) {
        return 'Grenville da ' + fT(r.th95) + ': inyecte el trazador y compárelo con las sondas. En 2,2 m³ el tanque mediría ' + fL(r.scale.T2) + ', con una Rushton de ' + fL(r.scale.D2) + '.' + resumen(r);
      } },
    { id: 'vortice', ceja: 'Ejemplo del simulador · capítulo 14', titulo: 'Tanque de laboratorio sin bafles', alerta: problema,
      fija: 'El mismo tanque de banco con la Rushton a 450 r/min y sin bafles. La caída de la potencia a la quinta parte es la del libro; el vórtice que se dibuja es un modelo de Rankine del simulador, y sin bafles el libro no da el tiempo de mezcla. Trae agua a 20 °C: con un líquido viscoso el Reynolds baja y en laminar los bafles no cambian la potencia.',
      resultado: function (r) {
        var b = con(r, { baff: true });
        return 'El líquido gira con las palas y Nₚ baja a ' + npTxt(r.Np) + ', desde ' + npTxt(b.Np) + ' con bafles; el simulador dibuja un vórtice de unos ' + un(100 * r.vx.depth, 0, 'cm') + ' bajo el nivel en reposo.' + resumen(r);
      } },
    { id: 'viscoso', ceja: 'Ejemplo del simulador · capítulo 14', titulo: 'Tanque de laboratorio con glicerina', alerta: problema,
      fija: 'El tanque de banco con la Rushton, ahora en glicerina a 20 °C, unas 1400 veces más viscosa que el agua (1,41 Pa·s, de Segur y Oberstar), a 120 r/min. La curva de la Rushton es la del capítulo 14; el tanque y la velocidad son del simulador.',
      resultado: function (r) {
        return 'El Reynolds es ' + fRe(r.Re) + ' y la curva da Nₚ = ' + npTxt(r.Np) + '. Nₚ^(1/3)·Re = ' + num(Math.cbrt(r.Np) * r.Re, 0) + ', por debajo de los 183 de la frontera laminar del capítulo 15, así que Grenville no da t₉₅, y por debajo de Re = 100 el capítulo 14 pide un impulsor para el laminar.' + resumen(r);
      } },
    { id: 'cinta', ceja: 'Ejemplo del simulador · capítulo 14', titulo: 'Cinta helicoidal en glicerina', alerta: problema,
      fija: 'La misma glicerina con una cinta helicoidal que barre la pared a 30 r/min. El 52 de la cinta es el del capítulo 14, que da la cinta solo en laminar; su transición y las unas 40 vueltas con que se mezcla en el trazador son del simulador. Cuando mezclar con un impulsor de alta velocidad pide más de 200 vueltas conviene uno hecho para el laminar (capítulo 15).',
      resultado: function (r) {
        return 'El Reynolds es ' + fRe(r.Re) + ', en transición, aunque casi todo el Nₚ de ' + npTxt(r.Np) + ' es todavía el término laminar 52/Re. La cinta sube el líquido por la pared y lo baja por el centro, donde la Rushton dejaba zonas quietas; el libro no da su tiempo de mezcla.' + resumen(r);
      } },
    { id: 'arena', ceja: 'McCabe · arena de la fig. 9.20 · S del capítulo 14', titulo: 'Suspensión de arena con PBT', alerta: problema,
      fija: 'La arena de la figura 9.20 de McCabe, de 200 µm y 2590 kg/m³ con X = 11,1 (10 % en peso), en un tanque de 0,5 m con fondo abombado y una turbina de palas inclinadas de D/Dₜ = 0,33 a C/Dₜ = 0,25, con agua a 20 °C. El tamaño del tanque y la velocidad son del simulador; S = 4,4 es el de la tabla del capítulo 14 para esta turbina con fondo abombado, y con fondo plano la velocidad sube entre 10 y 20 %.',
      resultado: function (r) {
        return 'A ' + rpm(r.N * 60) + ' la turbina va al ' + pct(r.sol.ratio) + ' de los ' + rpm(r.sol.Njs * 60) + ' de Zwietering, y parte del lecho sigue quieto en el fondo.' + resumen(r);
      } },
    { id: 'gas', ceja: 'Capítulo 14 del libro', titulo: 'Tanque de aireación con Rushton', alerta: problema,
      fija: 'El tanque de aireación del ejemplo 14.4: 0,6 m con H = Dₜ, una Rushton de 0,2 m a Dₜ/3 del fondo a 250 r/min y aire a 1 vvm por un anillo bajo el impulsor, en agua a 30 °C. Las fronteras del gas son las de Smith y de Nienow, la potencia con gas la de Calderbank y el kLa el de van\'t Riet para agua (C = 0,026, α = 0,4, β = 0,5).',
      resultado: function (r) {
        var g = r.gas;
        return 'El gas queda ' + g.reg + ', entre la inundación (' + rpm(g.NF * 60) + ') y la dispersión completa (' + rpm(g.NCD * 60) + '), como en el libro; la potencia con gas baja al ' + pct(g.ratio) + ', a ' + fW(r.Pw) + ', y el kLa sale en unos ' + un(g.kLa * 3600, 0, 'h⁻¹') +
          '. Con ' + un(g.PgV, 0, 'W/m³') + ' el tanque queda por debajo de los 500 W/m³ desde los que vale la correlación.' + resumen(r);
      } }
  ];
  CONFIGURACIONES.forEach(function (c) { c.cambios = cambiosDe(c.id); });

  /* ================= Las gráficas en SVG: ejes, curvas y rótulos ================= */
  var nClip = 0;
  function dec(e) { return e === 0 ? '1' : (e === 1 ? '10' : (e === 2 ? '100' : (e === 3 ? '1000' : (e === -1 ? '0,1' : (e === -2 ? '0,01' : (e === -3 ? '0,001' : '10' + String(e).split('').map(function (c) { return { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }[c]; }).join(''))))))); }
  function pasoBonito(rango, n) { var raw = rango / (n || 5), p = Math.pow(10, Math.floor(L10(raw))), m = raw / p; return (m < 1.5 ? 1 : (m < 3 ? 2 : (m < 7 ? 5 : 10))) * p; }
  // ejes lineales o logarítmicos; la etiqueta del eje vertical va arriba, como título, y la del horizontal abajo a la derecha
  function ejes(g, o) {
    var id = function (v) { return v; }, fx = o.xlog ? L10 : id, fy = o.ylog ? L10 : id;
    var ax = fx(o.xmin), bx = fx(o.xmax), ay = fy(o.ymin), by = fy(o.ymax);
    var X = function (v) { return o.x0 + (fx(v) - ax) / (bx - ax) * (o.x1 - o.x0); };
    var Y = function (v) { return o.y1 - (fy(v) - ay) / (by - ay) * (o.y1 - o.y0); };
    var v, e, m, xs = o.xs || 1, ys = o.ys || 1;
    if (o.xlog) {
      for (e = Math.floor(ax); e <= Math.ceil(bx); e++) for (m = 1; m < 10; m++) {
        v = m * Math.pow(10, e); if (v < o.xmin * 0.999 || v > o.xmax * 1.001) continue;
        var xx = X(v); el('line', { x1: xx, x2: xx, y1: o.y0, y2: o.y1, class: 'f-rej', opacity: m > 1 ? 0.5 : 1 }, g);
        if (m === 1 || (bx - ax < 1.6 && (m === 2 || m === 5))) tx(g, xx, o.y1 + 18, m === 1 ? dec(e) : num(v, v < 1 ? (v < 0.1 ? 2 : 1) : 0), 'f-ts', 'middle');
      }
    } else {
      var dx = pasoBonito((o.xmax - o.xmin) * xs, o.nx || 6);
      for (v = Math.ceil(o.xmin * xs / dx - 1e-9) * dx; v <= o.xmax * xs + 1e-9; v += dx) { var x2 = X(v / xs); el('line', { x1: x2, x2: x2, y1: o.y0, y2: o.y1, class: 'f-rej' }, g); tx(g, x2, o.y1 + 18, num(v, dx < 1 ? (dx < 0.1 ? 2 : 1) : 0), 'f-ts', 'middle'); }
    }
    if (o.ylog) {
      for (e = Math.floor(ay); e <= Math.ceil(by); e++) for (m = 1; m < 10; m++) {
        v = m * Math.pow(10, e); if (v < o.ymin * 0.999 || v > o.ymax * 1.001) continue;
        var yy = Y(v); el('line', { x1: o.x0, x2: o.x1, y1: yy, y2: yy, class: 'f-rej', opacity: m > 1 ? 0.5 : 1 }, g);
        if (m === 1 || (by - ay < 1.6 && (m === 2 || m === 5))) tx(g, o.x0 - 6, yy + 5, m === 1 ? dec(e) : num(v, v < 1 ? (v < 0.1 ? 2 : 1) : 0), 'f-ts', 'end');
      }
    } else {
      var dy = pasoBonito((o.ymax - o.ymin) * ys, o.ny || 5);
      for (v = Math.ceil(o.ymin * ys / dy - 1e-9) * dy; v <= o.ymax * ys + 1e-9; v += dy) { var y2 = Y(v / ys); el('line', { x1: o.x0, x2: o.x1, y1: y2, y2: y2, class: 'f-rej' }, g); tx(g, o.x0 - 6, y2 + 5, num(v, dy < 1 ? (dy < 0.1 ? 2 : 1) : 0), 'f-ts', 'end'); }
    }
    el('path', { d: 'M' + o.x0 + ' ' + o.y0 + 'V' + o.y1 + 'H' + o.x1, class: 'f-eje' }, g);
    if (o.ylab) tx(g, o.x0 - (o.ylabX || 0), o.y0 - 14, o.ylab, 'f-t');
    if (o.xlab) tx(g, o.x1, o.y1 + 38, o.xlab, 'f-t', 'end');
    var cid = 'agc' + (++nClip);
    el('rect', { x: o.x0, y: o.y0, width: o.x1 - o.x0, height: o.y1 - o.y0 }, el('clipPath', { id: cid }, el('defs', {}, g)));
    return { X: X, Y: Y, o: o, clip: 'url(#' + cid + ')' };
  }
  function camino(pts) { return pts.filter(function (p) { return isFinite(p[0]) && isFinite(p[1]); }).map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(''); }
  function linea(g, pts, at) { return el('path', Object.assign({ d: camino(pts), fill: 'none' }, at), g); }
  function punto(g, x, y, r) { return el('circle', { cx: x, cy: y, r: r || 7, fill: C.amarillo, stroke: C.tinta, 'stroke-width': 1.6 }, g); }
  // rótulos que no se encimen: ordena por y y separa por lo menos «paso» unidades
  function separar(ls, paso, ymin, ymax) {
    ls.sort(function (a, b) { return a.y - b.y; });
    for (var i = 1; i < ls.length; i++) if (ls[i].y - ls[i - 1].y < paso) ls[i].y = ls[i - 1].y + paso;
    var sobra = ls.length ? ls[ls.length - 1].y - ymax : 0;
    if (sobra > 0) ls.forEach(function (l) { l.y -= sobra; });
    if (ls.length && ls[0].y < ymin) { var d = ymin - ls[0].y; ls.forEach(function (l) { l.y += d; }); }
    return ls;
  }
  // texto en varias líneas (el SVG no parte las líneas solo)
  function parrafo(g, x, y, lineas, cls, dy) { lineas.forEach(function (l, i) { tx(g, x, y + i * (dy || 18), l, cls || 'f-ts'); }); }
  function partirTexto(t, max) { var out = [], l = ''; t.split(' ').forEach(function (w) { if ((l + ' ' + w).trim().length > max) { out.push(l.trim()); l = w; } else l += ' ' + w; }); if (l.trim()) out.push(l.trim()); return out; }
  function limpiar(g) { while (g.firstChild) g.removeChild(g.firstChild); }
  // el punto del SVG bajo el cursor, en unidades del viewBox
  function puntoSvg(svg, ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; var m = svg.getScreenCTM(); return m ? p.matrixTransform(m.inverse()) : { x: 0, y: 0 }; }
  function lectura(svg, fn) {
    svg.addEventListener('pointermove', function (ev) { fn(puntoSvg(svg, ev)); });
    svg.addEventListener('pointerleave', function () { fn(null); });
  }
  function conRpm(st, r) { return M.calcular(Object.assign({}, st, { lrpm: L10(r) })); }

  /* ================= El tanque en corte: un lienzo con el flujo del dibujo ================= */
  /* Vista lateral con una perspectiva ligera y vista en planta. Las partículas viven en 3D (r, θ, z): siguen la circulación
     media del flujo del dibujo, el giro u_θ y una dispersión turbulenta (un proceso de Ornstein-Uhlenbeck con la
     difusividad local). El trazador es el campo de volúmenes finitos y se dibuja en el corte que pasa por el eje, reflejado
     a los dos lados. Es el TankScene del explorador anterior, sin su reloj, sus escuchas ni el fondo papel o blueprint: el
     armazón le da los cuadros y el tamaño. */
  var PAL = [[46, 94, 158], [143, 176, 207], [227, 207, 122], [176, 138, 30]];   // lenta → rápida, con la paleta del libro
  function palRGB(t) { t = entre(t, 0, 1) * (PAL.length - 1); var i = Math.min(PAL.length - 2, Math.floor(t)), f = t - i, a = PAL[i], b = PAL[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }
  function palAt(t) { var c = palRGB(t); return 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')'; }
  function gauss() { var u = 1 - Math.random(), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185307 * v); }
  var TILT = 0.17;            // inclinación de la cámara: lo de atrás se ve un poco más arriba
  var KVIS = 0.3;             // fracción de la difusividad turbulenta que se ve en los elementos de líquido; los sólidos usan la completa
  var TRAIL = 14;             // puntos de la estela de cada partícula
  var SONDA = ['#8CC0FF', '#D6E08A', '#B08A1E'];
  var DYE = [205, 34, 92];    // fucsina
  var CAFE = '#F1C39E', CAFE2 = '#E1AC7D';
  var MEAS = [];              // los t₉₅ que miden las sondas, mientras la página esté abierta
  function measKey(s) { return [s.imp, s.baff, s.fondo, s.fluid, Math.round(s.Tf), s.lT.toFixed(3), s.HT, s.DT, s.CT, s.pMu, s.cRho, s.cMuExp, s.gas, s.vvm].join('|'); }
  function lastMeas(s) { var k = measKey(s), r = Math.pow(10, s.lrpm), m = MEAS.filter(function (x) { return x.key === k && Math.abs(x.rpm / r - 1) < 0.01; }); return m.length ? m[m.length - 1] : null; }
  var alMedir = [];           // las figuras que se vuelven a dibujar cuando llega una medición

  function Tanque(op) {
    this.view = Object.assign({ parts: true, sol: true, gas: true, dye: true, stream: true, map: false, dims: true }, op.vista || {});
    this.running = !XL.reducido(); this.speedSel = 'auto'; this.eff = 1;
    this.rot = 0; this.ts = 0; this.tw = 0; this.parts = []; this.sol = []; this.bub = []; this.gasB = []; this.R = null; this.F = null; this.tr = null; this.lines = [];
    this.key = ''; this.pend = null; this.msSub = 0.06; this.budget = 6; this.autoInj0 = op.autoInj || 0; this.autoInj = this.autoInj0; this.thetaSent = false;
    this.font = getComputedStyle(document.body).fontFamily || 'sans-serif';
    this.col = { ink: C.tinta, paper: C.blanco, muted: C.sec, hl: C.azul, red: C.alerta };
    this.reserva = { top: 44, bot: 56 };
  }
  Tanque.prototype.lienzo = function (ctx, W, H) { this.ctx = ctx; this.W = W; this.H = H; if (this.R) this.layout(); };
  /* clave del campo de flujo: si no cambia, no hace falta resolver ψ otra vez */
  Tanque.prototype.flowKey = function (R) { var g = R.geo; return [R.imp.id, R.baff, g.T, g.HT, g.dt, g.CT, R.N.toPrecision(3), R.Re.toPrecision(2), R.NpG.toPrecision(3)].join('|'); };
  Tanque.prototype.configure = function (R) {
    var first = !this.R; this.R = R;
    var k = this.flowKey(R), self = this;
    if (!this.F) { this.key = k; this.rebuild(); }
    else if (k !== this.key) { this.key = k; clearTimeout(this.pend); this.pend = setTimeout(function () { if (!self.muerto) self.rebuild(); }, 70); }
    this.layout();
    if (first) this.prime();
  };
  Tanque.prototype.rebuild = function () {
    var R = this.R, old = this.F, otr = this.tr;
    this.F = F.buildFlow(R, old); this.lines = F.streamlines(this.F, 5);
    var tr = new F.Tracer(this.F);
    if (otr && otr.on && old && old.NR === this.F.NR && old.NZ === this.F.NZ) { tr.c.set(otr.c); tr.mean = otr.mean; tr.mass = otr.mass; tr.on = true; tr.t = otr.t; tr.hist = otr.hist; tr.valid = false; }
    this.tr = tr; this.thetaSent = false;
    // las partículas conservan su posición relativa si cambia la geometría
    var Rr = R.geo.T / 2, H = R.geo.H;
    if (this.geo0 && (this.geo0.Rr !== Rr || this.geo0.H !== H)) {
      var fr = Rr / this.geo0.Rr, fz = H / this.geo0.H;
      this.parts.concat(this.sol, this.bub, this.gasB).forEach(function (p) { p.x *= fr; p.y *= fr; p.z *= fz; p.vx = p.vy = p.vz = 0; });
    }
    this.geo0 = { Rr: Rr, H: H };
    this.initSolids();
  };
  Tanque.prototype.reset = function () { this.parts = []; this.sol = []; this.bub = []; this.gasB = []; this.ts = 0; this.prime(); if (this.tr) { this.tr.on = false; this.tr.hist = []; this.tr.done = false; } this.thetaSent = false; this.autoInj = this.autoInj0 ? 0.8 : 0; };
  Tanque.prototype.prime = function () {
    var R = this.R; if (!R) return;
    var n = this.W < 640 ? 430 : 760, Rr = R.geo.T / 2;
    this.parts = [];
    for (var i = 0; i < n; i++) {
      var r = Rr * 0.97 * Math.sqrt(Math.random()), th = Math.random() * 6.2832;
      this.parts.push({ x: r * Math.cos(th), y: r * Math.sin(th), z: R.geo.H * (0.02 + 0.95 * Math.random()), vx: 0, vy: 0, vz: 0, sx: null, sy: null, qx: null, qy: null, sp: 0 });
    }
    this.geo0 = { Rr: Rr, H: R.geo.H };
    this.initSolids();
  };
  Tanque.prototype.initSolids = function () {
    var R = this.R; if (!R) return;
    if (!R.sol) { this.sol = []; return; }
    var n = this.W < 640 ? 160 : 260, Rr = R.geo.T / 2;
    if (this.sol.length === n) return;
    this.sol = [];
    for (var i = 0; i < n; i++) {
      var r = Rr * 0.95 * Math.sqrt(Math.random()), th = Math.random() * 6.2832, fl = R.sol.float;
      this.sol.push({ x: r * Math.cos(th), y: r * Math.sin(th), z: fl ? R.geo.H * 0.98 : 0.004 * R.geo.T, vx: 0, vy: 0, vz: 0, rest: true, sx: null, sy: null });
    }
  };
  /* superficie libre: plana con bafles; con vórtice, el perfil de Rankine */
  Tanque.prototype.zs = function (r) {
    var R = this.R, H = R.geo.H;
    if (!R.vx.on) return H;
    return Math.max(0.04 * H, H + R.vx.prof(Math.min(r, R.geo.T / 2)));
  };
  /* El tanque a la izquierda y la planta a la derecha si el lienzo es ancho; si es angosto, la planta pequeña en la esquina
     de arriba a la derecha, con la leyenda debajo. Arriba quedan las lecturas y abajo los mandos. */
  Tanque.prototype.layout = function () {
    var R = this.R, W = this.W, Hc = this.H; if (!W || !Hc || !R) return;
    var g = R.geo, Rr = g.T / 2, compact = W < 640 || W / Hc < 1.25;
    var zrim = this.zs(Rr), Ht = Math.max(g.H * 1.14, zrim + 0.06 * g.T);
    var top = this.reserva.top, bot = this.reserva.bot, motor = 0.2 * g.T, ps, sideW, colW = 0;
    if (compact) { ps = entre(Math.min(W * 0.13, Hc * 0.12), 30, 58); colW = 2 * ps + 28; sideW = W - colW; }
    else { sideW = W * 0.62; ps = Math.max(30, Math.min(W * 0.15, (Hc - 260) / 2, (W - sideW) / 2 - 24)); }
    var k = Math.max(1, Math.min((sideW - 70) / g.T, (Hc - top - bot) / (Ht + motor + TILT * g.T)));
    var L = { compact: compact, mob: W < 520, k: k, Rr: Rr, Ht: Ht, motor: motor, sideW: sideW, colW: colW };
    L.cx = compact ? sideW / 2 + 6 : 34 + (sideW - 34) / 2 + 10;
    var mh = Math.max(22, 0.13 * g.T * k), hpx = k * (TILT * Rr + Ht + 0.06 * g.T) + mh, avail = Hc - top - bot;
    L.by = top + Math.max(0, (avail - hpx) / 2) + hpx - k * TILT * Rr;
    L.ps = ps;
    if (compact) { L.pcx = W - colW / 2; L.pcy = 34 + ps; }
    else { L.pcx = sideW + (W - sideW) / 2; L.pcy = 40 + ps; }
    L.kp = L.ps / Rr;
    this.Lo = L; this.parts.forEach(function (p) { p.hn = 0; });
  };
  Tanque.prototype.P = function (x, y, z) { var L = this.Lo; return [L.cx + L.k * x, L.by - L.k * (z + TILT * y)]; };

  /* ---------- paso de tiempo ---------- */
  Tanque.prototype.target = function () { var R = this.R; return this.speedSel === 'auto' ? entre(1.1 / Math.max(R.N, 0.05), 0.05, 1) : this.speedSel; };
  Tanque.prototype.step = function (dtw) {
    var R = this.R, Fl = this.F; if (!R || !Fl) return;
    this.tw += dtw;
    if (this.autoInj > 0) { this.autoInj -= dtw; if (this.autoInj <= 0) this.inject('top'); }
    var dts = dtw * this.target(), tr = this.tr;
    // el trazador tiene presupuesto de CPU: si no alcanza, todo corre en cámara más lenta
    if (tr && tr.on && !tr.done) {
      var need = Math.ceil(dts / tr.dtS), cap = Math.max(4, Math.floor(this.budget / this.msSub));
      if (need > cap) dts = cap * tr.dtS;
      var t0 = performance.now(); tr.step(dts, cap + 1); var ela = performance.now() - t0, ns = Math.max(1, Math.ceil(dts / tr.dtS));
      this.msSub = 0.85 * this.msSub + 0.15 * (ela / ns);
      var th = tr.theta();
      if (th !== null && !this.thetaSent && tr.valid) { this.thetaSent = true; if (this.onTheta) this.onTheta(th); }
      if (th !== null && tr.t > th * 1.6 + 3 && tr.cov() < 0.012) tr.done = true;
    }
    this.eff = 0.9 * this.eff + 0.1 * (dts / Math.max(dtw, 1e-4));
    this.ts += dts; this.rot += R.omega * dts; this.dts = dts;
    this.stepParts(this.parts, dts, 0);
    if (R.sol) this.stepSolids(dts);
    this.stepBubbles(dts);
    this.stepGas(dts);
  };
  /* velocidad media en un punto (cartesianas) */
  Tanque.prototype.vel = function (x, y, z) {
    var R = this.R, Fl = this.F, r = Math.hypot(x, y) + 1e-9, u = F.sampleUV(Fl, r, z), ut = F.uTheta(R, Fl, r, z);
    var ex = x / r, ey = y / r;
    return { vx: u.ur * ex - ut * ey, vy: u.ur * ey + ut * ex, vz: u.uz, D: u.D, Dv: u.Dv, ur: u.ur, ut: ut, r: r };
  };
  Tanque.prototype.stepParts = function (arr, dts, vset, kv) {
    var R = this.R, Fl = this.F, Rr = R.geo.T / 2 * 0.985, H = R.geo.H, TL = entre(0.3 / Math.max(R.N, 0.05), 0.02, 2.5);
    var nsub = entre(Math.ceil(dts * Fl.umax * 1.6 / Fl.dr), 1, 6), h = dts / nsub, f = Math.exp(-h / TL), sq = Math.sqrt(1 - f * f);
    for (var s = 0; s < nsub; s++) for (var i = 0; i < arr.length; i++) {
      var p = arr[i], v = this.vel(p.x, p.y, p.z), sig = Math.sqrt((kv === undefined ? KVIS : kv) * v.Dv / TL);
      p.vx = f * p.vx + sq * sig * gauss(); p.vy = f * p.vy + sq * sig * gauss(); p.vz = f * p.vz + sq * sig * gauss();
      p.x += (v.vx + p.vx) * h; p.y += (v.vy + p.vy) * h; p.z += (v.vz + p.vz + (vset || 0)) * h;
      var r = Math.hypot(p.x, p.y);
      if (r > Rr) { var q = (2 * Rr - r) / r; p.x *= q; p.y *= q; var nx = p.x / r, ny = p.y / r, vn = p.vx * nx + p.vy * ny; if (vn > 0) { p.vx -= 2 * vn * nx; p.vy -= 2 * vn * ny; } r = Math.hypot(p.x, p.y); }
      var top = this.zs(r) - 0.004 * H;
      if (p.z < 0.004 * H) { p.z = 0.008 * H - p.z; if (p.vz < 0) p.vz = -p.vz; }
      if (p.z > top) { p.z = Math.max(0.004 * H, 2 * top - p.z); if (p.vz > 0) p.vz = -p.vz; }
      if (s === nsub - 1) { p.sp = Math.hypot(v.vx, v.vy, v.vz); p.ux = v.vx + p.vx; p.uy = v.vy + p.vy; }
    }
  };
  Tanque.prototype.stepSolids = function (dts) {
    var R = this.R, so = R.sol, H = R.geo.H, Rr = R.geo.T / 2;
    var vt = so.vt * (so.float ? 1 : -1), ratio = so.ratio || 0;
    // tasa de levantamiento desde el lecho: nula bajo 0,5·Nⱼₛ y unas 3 por segundo en Nⱼₛ (ninguna partícula dura más de 1 a 2 s quieta)
    var lam = 3 * Math.pow(entre((ratio - 0.5) / 0.5, 0, 2.4), 3);
    var free = this.sol.filter(function (p) { return !p.rest; });
    this.stepParts(free, dts, vt, 1);
    for (var i = 0; i < this.sol.length; i++) {
      var p = this.sol[i], r = Math.hypot(p.x, p.y);
      if (!p.rest) {
        if (!so.float && p.z < 0.012 * H) { p.rest = true; p.z = 0.004 * H; }
        if (so.float && p.z > this.zs(r) - 0.014 * H) { p.rest = true; p.z = this.zs(r) - 0.006 * H; }
        continue;
      }
      // en el lecho: se arrastra con el flujo cercano a la pared y se acumula donde ese flujo se anula
      var zz = so.float ? this.zs(r) - 0.03 * H : 0.03 * H, v = this.vel(p.x, p.y, zz), sp = Math.hypot(v.ur, v.ut);
      var creep = 0.25 * entre(ratio, 0, 1.2);
      p.x += v.vx * creep * dts; p.y += v.vy * creep * dts;
      var rr = Math.hypot(p.x, p.y); if (rr > Rr * 0.97) { p.x *= Rr * 0.97 / rr; p.y *= Rr * 0.97 / rr; }
      var loc = entre(sp / (0.12 * R.tip + 1e-6), 0.08, 1.5);
      if (Math.random() < 1 - Math.exp(-lam * loc * dts)) { p.rest = false; p.z = so.float ? this.zs(rr) - 0.03 * H : 0.03 * H; p.vx = p.vy = 0; p.vz = 0; }
    }
  };
  Tanque.prototype.stepBubbles = function (dts) {
    var R = this.R, H = R.geo.H;
    if (R.airEntr && this.bub.length < 220) {
      this.bacc = (this.bacc || 0) + dts * 70;
      while (this.bacc > 1) { this.bacc -= 1; var a = Math.random() * 6.2832, r = 0.25 * R.vx.rc * Math.random(); this.bub.push({ x: r * Math.cos(a), y: r * Math.sin(a), z: this.zs(0) - 0.01 * H, vx: 0, vy: 0, vz: 0, d: 0.6 + Math.random() }); }
    }
    if (!this.bub.length) return;
    this.stepParts(this.bub, dts, 0.22);
    var self = this;
    this.bub = this.bub.filter(function (b) { return b.z < self.zs(Math.hypot(b.x, b.y)) - 0.012 * H; });
  };
  /* gas del distribuidor: con la Rushton el régimen (inundado, cargado, disperso) decide cuánto arrastra el líquido a las burbujas */
  Tanque.prototype.stepGas = function (dts) {
    var R = this.R, H = R.geo.H, gq = R.gas, self = this;
    if (gq) {
      var rate = entre(130 * R.s.vvm, 15, 280), cap = this.W < 640 ? 260 : 480;
      this.gacc = (this.gacc || 0) + dts * rate;
      while (this.gacc > 1 && this.gasB.length < cap) { this.gacc -= 1; var a = Math.random() * 6.2832, rs = 0.375 * R.geo.D; this.gasB.push({ x: rs * Math.cos(a), y: rs * Math.sin(a), z: this.spZ(), vx: 0, vy: 0, vz: 0, d: 0.4 + 0.8 * Math.random() }); }
      if (this.gacc > 1) this.gacc = 1;
    }
    if (!this.gasB.length) return;
    var reg = gq ? gq.reg : 'disperso', cpl = reg === 'inundado' ? 0.18 : 1, Cc = R.geo.C, Rr = R.geo.T / 2 * 0.985;
    var TL = entre(0.3 / Math.max(R.N, 0.05), 0.02, 2.5), f = Math.exp(-dts / TL), sq = Math.sqrt(1 - f * f);
    for (var i = 0; i < this.gasB.length; i++) {
      var b = this.gasB[i], v = this.vel(b.x, b.y, b.z), sig = Math.sqrt(KVIS * v.Dv / TL) * cpl;
      b.vx = f * b.vx + sq * sig * gauss(); b.vy = f * b.vy + sq * sig * gauss(); b.vz = f * b.vz + sq * sig * gauss();
      var up = 0.23 + (reg === 'cargado' && b.z < Cc ? 0.18 : 0);
      b.x += (cpl * v.vx + b.vx) * dts; b.y += (cpl * v.vy + b.vy) * dts; b.z += (cpl * v.vz + b.vz + up) * dts;
      var r = Math.hypot(b.x, b.y); if (r > Rr) { b.x *= Rr / r; b.y *= Rr / r; }
      if (b.z < 0.01 * H) b.z = 0.01 * H;
    }
    this.gasB = this.gasB.filter(function (bb) { return bb.z < self.zs(Math.hypot(bb.x, bb.y)) - 0.01 * H; });
  };
  Tanque.prototype.spZ = function () { var R = this.R; return Math.max(0.03 * R.geo.T, 0.5 * R.geo.C); };
  Tanque.prototype.drawSparger = function (front) {
    var R = this.R; if (!R.gas) return;
    var c = this.ctx, rs = 0.375 * R.geo.D, z = this.spZ(), L = this.Lo, i;
    c.strokeStyle = this.col.ink; c.lineWidth = Math.max(1.5, 0.012 * R.geo.T * L.k);
    c.beginPath();
    for (i = 0; i <= 24; i++) { var ph = (front ? Math.PI : 0) + Math.PI * i / 24, q = this.P(rs * Math.cos(ph), rs * Math.sin(ph), z); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }
    c.globalAlpha = front ? 0.95 : 0.5; c.stroke();
    if (front) { var a = this.P(rs, 0, z), b = this.P(L.Rr * 0.9, 0, z), d = this.P(L.Rr * 0.9, 0, L.Ht); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.stroke(); }
    c.globalAlpha = 1;
  };
  Tanque.prototype.drawGas = function (back) {
    if (!this.gasB.length) return;
    var c = this.ctx, Rr = this.Lo.Rr; c.lineWidth = 0.8; c.strokeStyle = this.col.ink;
    for (var i = 0; i < this.gasB.length; i++) { var b = this.gasB[i]; if ((b.y > 0) !== back) continue; var q = this.P(b.x, b.y, b.z), fr = entre(0.5 - 0.5 * b.y / Rr, 0, 1); c.globalAlpha = 0.35 + 0.5 * fr; c.fillStyle = '#fff'; c.beginPath(); c.arc(q[0], q[1], (1.2 + 1.4 * b.d) * (0.7 + 0.5 * fr), 0, 6.2832); c.fill(); c.globalAlpha = 0.25 + 0.4 * fr; c.stroke(); }
    c.globalAlpha = 1;
  };
  Tanque.prototype.inject = function (where) { if (!this.tr) return; this.tr.inject(where); this.tr.done = false; this.thetaSent = false; this.autoInj = 0; this.view.dye = true; };
  Tanque.prototype.click = function (ev, cv) {
    if (!this.R || !this.tr || !this.Lo) return false;
    var b = cv.getBoundingClientRect(), Xp = ev.clientX - b.left, Yp = ev.clientY - b.top, L = this.Lo;
    var x = (Xp - L.cx) / L.k, z = (L.by - Yp) / L.k, r = Math.abs(x);
    if (r < L.Rr * 0.98 && z > 0 && z < this.zs(r)) { this.tr.injectAt(r, z); this.tr.done = false; this.thetaSent = false; this.autoInj = 0; this.view.dye = true; return true; }
    return false;
  };

  /* ---------- geometría de los impulsores en 3D ---------- */
  function rz(p, a) { var c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; }
  Tanque.prototype.impPolys = function (rot) {
    var R = this.R, g = R.geo, imp = R.imp, Dd = g.D, Rd = Dd / 2, Cc = g.C, out = [], i, j;
    function quad(pts, kind) { out.push({ p: pts, k: kind || 'b' }); }
    function cyl(r0, z0, z1, kind) { var pts = []; for (var a = 0; a <= 16; a++) pts.push([r0 * Math.cos(a / 16 * 6.2832), r0 * Math.sin(a / 16 * 6.2832), z1]); out.push({ p: pts, k: 'disk' }); out.push({ p: [[-r0, 0, z0], [r0, 0, z0], [r0, 0, z1], [-r0, 0, z1]], k: kind || 'hub' }); }
    if (imp.id === 'pbt') {
      var al = Math.PI / 4, w = 0.2 * Dd, rh = 0.09 * Dd;
      for (i = 0; i < 4; i++) { var a = rot + i * Math.PI / 2, P = []; [[rh, -1], [Rd, -1], [Rd, 1], [rh, 1]].forEach(function (q) { P.push(rz([q[0], q[1] * w / 2 * Math.cos(al), Cc - q[1] * w / 2 * Math.sin(al)], a)); }); quad(P); }
      cyl(rh, Cc - 0.09 * Dd, Cc + 0.09 * Dd);
    } else if (imp.id === 'helice' || imp.id === 'hidro') {
      var hd = imp.id === 'hidro', nb = 3, rh2 = 0.1 * Dd, pitch = hd ? 0.75 * Dd : Dd, dmax = hd ? 0.36 : 0.85, n = 9;
      for (i = 0; i < nb; i++) {
        var a0 = rot + i * 2 * Math.PI / nb, le = [], te = [];
        for (j = 0; j <= n; j++) {
          var r = rh2 + (Rd - rh2) * j / n, f = (r - rh2) / (Rd - rh2), dl = dmax * (hd ? (0.7 + 0.3 * (1 - f)) * (j === n ? 0.8 : 1) : Math.pow(Math.sin(Math.PI * (0.18 + 0.78 * f)), 0.7)), sk = (hd ? 0.25 : 0.35) * f;
          var tl = a0 + sk + dl / 2, tt = a0 + sk - dl / 2, pz = pitch / (2 * Math.PI) * (hd ? (1 - 0.35 * f) : 1);
          le.push([r * Math.cos(tl), r * Math.sin(tl), Cc - pz * (dl / 2)]); te.push([r * Math.cos(tt), r * Math.sin(tt), Cc + pz * (dl / 2)]);
        }
        quad(le.concat(te.reverse()));
      }
      cyl(rh2, Cc - 0.1 * Dd, Cc + 0.1 * Dd);
    } else if (imp.id === 'rushton') {
      var rdk = 0.375 * Dd, pts = [];
      for (var q2 = 0; q2 <= 24; q2++) pts.push([rdk * Math.cos(q2 / 24 * 6.2832), rdk * Math.sin(q2 / 24 * 6.2832), Cc]);
      out.push({ p: pts, k: 'disk' });
      for (i = 0; i < 6; i++) { var a2 = rot + i * Math.PI / 3; quad([rz([0.25 * Dd, 0, Cc - 0.1 * Dd], a2), rz([Rd, 0, Cc - 0.1 * Dd], a2), rz([Rd, 0, Cc + 0.1 * Dd], a2), rz([0.25 * Dd, 0, Cc + 0.1 * Dd], a2)]); }
      cyl(0.07 * Dd, Cc - 0.06 * Dd, Cc + 0.08 * Dd);
    } else if (imp.id === 'ancla') {
      var wa = 0.07 * Dd, ztop = Math.min(g.H * 0.82, Cc + 0.85 * g.H), hb = 0.06 * Dd;
      for (i = 0; i < 2; i++) { var a3 = rot + i * Math.PI; quad([rz([Rd - wa, 0, Cc + hb], a3), rz([Rd, 0, Cc], a3), rz([Rd, 0, ztop], a3), rz([Rd - wa, 0, ztop], a3)]); }
      quad([rz([-Rd, 0, Cc], rot), rz([Rd, 0, Cc], rot), rz([Rd - wa, 0, Cc + hb], rot), rz([-Rd + wa, 0, Cc + hb], rot)]);
      cyl(0.04 * Dd, Cc, Cc + 0.18 * Dd);
    } else if (imp.id === 'cinta') {
      var Ro = Rd, zb = Cc, zt = Math.min(g.H * 0.92, g.H - 0.03 * g.T), turns = Math.max(0.8, (zt - zb) / Dd), hr = 0.075 * Dd, ns = Math.round(28 * turns);
      for (i = 0; i < 2; i++) for (j = 0; j < ns; j++) {
        var t1 = j / ns, t2 = (j + 1) / ns, b1 = rot + i * Math.PI + t1 * turns * 6.2832, b2 = rot + i * Math.PI + t2 * turns * 6.2832, z1 = zb + t1 * (zt - zb - hr), z2 = zb + t2 * (zt - zb - hr);
        quad([[Ro * Math.cos(b1), Ro * Math.sin(b1), z1], [Ro * Math.cos(b2), Ro * Math.sin(b2), z2], [Ro * Math.cos(b2), Ro * Math.sin(b2), z2 + hr], [Ro * Math.cos(b1), Ro * Math.sin(b1), z1 + hr]], 'rib');
      }
      // brazos de soporte
      [0.12, 0.5, 0.88].forEach(function (fz) { for (var m = 0; m < 2; m++) { var zz = zb + fz * (zt - zb - hr), b = rot + m * Math.PI + fz * turns * 6.2832; quad([rz([0, 0, zz], b), rz([Ro, 0, zz], b), rz([Ro, 0, zz + 0.03 * Dd], b), rz([0, 0, zz + 0.03 * Dd], b)], 'arm'); } });
    }
    return out;
  };
  Tanque.prototype.metal = function (sh) {
    var b = [118, 131, 146], hi = [214, 222, 230];
    return 'rgb(' + Math.round(b[0] + (hi[0] - b[0]) * sh) + ',' + Math.round(b[1] + (hi[1] - b[1]) * sh) + ',' + Math.round(b[2] + (hi[2] - b[2]) * sh) + ')';
  };
  Tanque.prototype.drawPoly = function (o, alpha) {
    var c = this.ctx, self = this, pp = o.p.map(function (q) { return self.P(q[0], q[1], q[2]); });
    var sh = 0.5;
    if (o.p.length >= 3) {
      var a = o.p[0], b = o.p[1], d = o.p[o.p.length - 1], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      var n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], nn = Math.hypot(n[0], n[1], n[2]) || 1;
      sh = 0.25 + 0.75 * Math.abs((-0.45 * n[0] - 0.7 * n[1] + 0.55 * n[2]) / nn);
    }
    if (o.k === 'disk') sh = 0.85;
    c.globalAlpha = alpha; c.beginPath(); pp.forEach(function (q, i) { if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.closePath();
    c.fillStyle = this.metal(sh); c.fill(); c.lineWidth = o.k === 'rib' ? 0.6 : 1; c.strokeStyle = this.col.ink; c.globalAlpha = alpha * (o.k === 'rib' ? 0.5 : 0.85); c.stroke(); c.globalAlpha = 1;
  };

  /* ---------- dibujo ---------- */
  Tanque.prototype.liquidPath = function (c, wob) {
    var L = this.Lo, Rr = L.Rr, i, q;
    c.beginPath();
    for (i = 0; i <= 24; i++) { var ph = Math.PI + Math.PI * i / 24; q = this.P(Rr * Math.cos(ph), Rr * Math.sin(ph), 0); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }
    for (i = 0; i <= 60; i++) { var x = Rr - 2 * Rr * i / 60; q = this.P(x, 0, this.zs(Math.abs(x)) + (wob ? wob(x) : 0)); c.lineTo(q[0], q[1]); }
    c.closePath();
  };
  Tanque.prototype.draw = function () {
    var c = this.ctx, R = this.R, L = this.Lo, col = this.col, W = this.W, Hc = this.H; if (!c || !R || !L || !this.F) return;
    var g = R.geo, Rr = L.Rr, self = this, i; this.frame = (this.frame || 0) + 1;
    c.fillStyle = col.paper; c.fillRect(0, 0, W, Hc);
    var flu = R.fl.color || '#6FB3FF', amp = R.baff && R.Re > 2000 ? Math.min(0.02 * R.tip * R.tip / (2 * G), 0.008 * g.T) : 0, tw = this.ts;
    var wob = amp ? function (x) { return amp * (Math.sin(9 * x / Rr + tw * 3.1) * 0.6 + Math.sin(17 * x / Rr - tw * 4.3) * 0.4); } : null;
    var zr = this.zs(Rr);
    // pared trasera, fondo y bafles de atrás
    var tl = this.P(-Rr, 0, 0), trr = this.P(Rr, 0, L.Ht);
    var grd = c.createLinearGradient(tl[0], 0, trr[0], 0);
    grd.addColorStop(0, 'rgba(25,34,47,0.07)'); grd.addColorStop(0.35, 'rgba(255,255,255,0)'); grd.addColorStop(1, 'rgba(25,34,47,0.10)');
    c.fillStyle = grd; c.fillRect(tl[0], trr[1], trr[0] - tl[0], tl[1] - trr[1]);
    // líquido
    c.save(); this.liquidPath(c, wob); c.fillStyle = flu; c.globalAlpha = 0.13; c.fill(); c.globalAlpha = 1; c.restore();
    // la superficie vista desde arriba (mitad trasera del borde) y el embudo del vórtice
    c.beginPath();
    for (i = 0; i <= 30; i++) { var ph = Math.PI * i / 30, q = this.P(Rr * Math.cos(ph), Rr * Math.sin(ph), zr); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }
    for (i = 0; i <= 60; i++) { var x = -Rr + 2 * Rr * i / 60, q2 = this.P(x, 0, this.zs(Math.abs(x)) + (wob ? wob(x) : 0)); c.lineTo(q2[0], q2[1]); }
    c.closePath(); c.fillStyle = flu; c.globalAlpha = 0.24; c.fill(); c.globalAlpha = 1;
    var bafs = R.baff ? [0, 1, 2, 3].map(function (j) { return Math.PI / 4 + j * Math.PI / 2; }) : [];
    bafs.filter(function (a) { return Math.sin(a) > 0; }).forEach(function (a) { self.drawBaffle(a, 0.5); });
    // mapas del corte meridional
    c.save(); this.liquidPath(c, wob); c.clip();
    if (this.view.map) this.drawMap('speed');
    if (this.view.dye && this.tr && this.tr.on) this.drawMap('dye');
    if (this.view.stream) this.drawStream();
    c.restore();
    // partículas de atrás, impulsor ordenado por profundidad, partículas de adelante
    var polys = this.impPolys(this.rot).map(function (o) { var d = 0; o.p.forEach(function (q) { d += q[1]; }); o.d = d / o.p.length; return o; });
    polys.sort(function (a, b) { return b.d - a.d; });
    if (this.view.parts) this.drawParts(this.parts, true);
    if (this.view.sol) this.drawSolids(true);
    this.drawSparger(false); if (this.view.gas) this.drawGas(true);
    this.drawShaft();
    var blur = Math.abs(R.omega * (this.dts || 0)) > 0.35 && this.running;
    polys.forEach(function (o) { if (o.d > 0.02 * Rr || o.k === 'disk' || o.k === 'hub') self.drawPoly(o, blur && o.k !== 'hub' ? 0.6 : 1); });
    polys.forEach(function (o) { if (!(o.d > 0.02 * Rr || o.k === 'disk' || o.k === 'hub')) self.drawPoly(o, blur ? 0.6 : 1); });
    if (blur) this.drawSwept();
    if (this.view.parts) this.drawParts(this.parts, false);
    if (this.view.sol) this.drawSolids(false);
    this.drawSparger(true); if (this.view.gas) { this.drawGas(false); this.drawBubbles(); }
    bafs.filter(function (a) { return Math.sin(a) <= 0; }).forEach(function (a) { self.drawBaffle(a, 1); });
    if (this.view.dye && this.tr && this.tr.on) this.drawProbes();
    // contorno del tanque
    this.drawShell(zr, wob);
    this.drawMotorLabel();
    if (this.view.dims && !L.mob) this.drawDims();
    this.drawPlan();
    this.drawLegend();
  };
  Tanque.prototype.drawBaffle = function (a, alpha) {
    var c = this.ctx, R = this.R, L = this.Lo, Rr = L.Rr, B = R.geo.B, self = this, ca = Math.cos(a), sa = Math.sin(a), z0 = 0.02 * R.geo.H, z1 = L.Ht * 0.985;
    var pts = [[(Rr - B) * ca, (Rr - B) * sa, z0], [Rr * ca, Rr * sa, z0], [Rr * ca, Rr * sa, z1], [(Rr - B) * ca, (Rr - B) * sa, z1]].map(function (q) { return self.P(q[0], q[1], q[2]); });
    c.beginPath(); pts.forEach(function (q, i) { if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.closePath();
    c.fillStyle = this.metal(alpha < 1 ? 0.35 : 0.7); c.globalAlpha = alpha < 1 ? 0.55 : 0.42; c.fill(); c.globalAlpha = alpha < 1 ? 0.5 : 0.9; c.strokeStyle = this.col.ink; c.lineWidth = 1; c.stroke(); c.globalAlpha = 1;
  };
  Tanque.prototype.drawShaft = function () {
    var c = this.ctx, R = this.R, L = this.Lo, g = R.geo, w = Math.max(2.2, 0.035 * g.D * L.k), ztop = L.Ht + 0.06 * g.T, a = this.P(0, 0, g.C), b = this.P(0, 0, ztop);
    c.fillStyle = this.metal(0.55); c.strokeStyle = this.col.ink; c.lineWidth = 1;
    c.fillRect(a[0] - w / 2, b[1], w, a[1] - b[1]); c.strokeRect(a[0] - w / 2, b[1], w, a[1] - b[1]);
    // motor y reductor
    var mw = Math.max(34, 0.24 * g.T * L.k), mh = Math.max(22, 0.13 * g.T * L.k), my = b[1] - mh;
    c.fillStyle = '#414447'; c.fillRect(b[0] - mw / 2, my, mw, mh); c.lineWidth = 1.5; c.strokeRect(b[0] - mw / 2, my, mw, mh);
    for (var i = 1; i < 5; i++) { c.globalAlpha = 0.35; c.beginPath(); c.moveTo(b[0] - mw / 2 + mw * i / 5, my + 3); c.lineTo(b[0] - mw / 2 + mw * i / 5, my + mh - 3); c.stroke(); } c.globalAlpha = 1;
    this.motorXY = [b[0] + mw / 2 + 6, my];
  };
  // el rótulo del motor va al final, encima del borde del tanque
  Tanque.prototype.drawMotorLabel = function () {
    var c = this.ctx, R = this.R, lx = this.motorXY[0], my = this.motorXY[1];
    c.font = '600 13px ' + this.font; c.textAlign = 'left';
    var t1 = 'motor ' + (R.motor ? iec(R.motor) + ' kW' : '> 315 kW'), t2 = rpm(R.s.rpm), tw = Math.max(c.measureText(t1).width, c.measureText(t2).width);
    c.fillStyle = this.col.paper; c.globalAlpha = 0.92; c.fillRect(lx - 3, my - 3, tw + 6, 34); c.globalAlpha = 1;
    c.fillStyle = this.col.ink; c.fillText(t1, lx, my + 11);
    c.fillStyle = this.col.muted; c.font = '400 13px ' + this.font; c.fillText(t2, lx, my + 27);
  };
  Tanque.prototype.drawSwept = function () {
    var c = this.ctx, R = this.R, g = R.geo, imp = R.imp, k = this.Lo.k, a = this.P(0, 0, g.C);
    if (imp.close) return;
    var rx = g.D / 2 * k, ry = TILT * g.D / 2 * k;
    c.strokeStyle = this.col.hl; c.globalAlpha = 0.35; c.lineWidth = 1.2; c.setLineDash([3, 4]); c.beginPath(); c.ellipse(a[0], a[1], rx, ry, 0, 0, 6.2832); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
  };
  Tanque.prototype.drawShell = function (zr, wob) {
    var c = this.ctx, L = this.Lo, Rr = L.Rr, col = this.col, i, q;
    c.strokeStyle = col.ink; c.lineWidth = 2;
    var a = this.P(-Rr, 0, 0), b = this.P(-Rr, 0, L.Ht), d = this.P(Rr, 0, 0), e = this.P(Rr, 0, L.Ht);
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.moveTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.stroke();
    // fondo (mitad delantera) y borde superior
    c.beginPath(); for (i = 0; i <= 30; i++) { var ph = Math.PI + Math.PI * i / 30; q = this.P(Rr * Math.cos(ph), Rr * Math.sin(ph), 0); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); } c.stroke();
    c.lineWidth = 1.4; c.beginPath(); for (i = 0; i <= 60; i++) { var ph2 = 2 * Math.PI * i / 60; q = this.P(Rr * Math.cos(ph2), Rr * Math.sin(ph2), L.Ht); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); } c.stroke();
    c.globalAlpha = 0.45; c.beginPath(); for (i = 0; i <= 30; i++) { var ph3 = Math.PI * i / 30; q = this.P(Rr * Math.cos(ph3), Rr * Math.sin(ph3), 0); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); } c.stroke(); c.globalAlpha = 1;
    // superficie libre: el perfil y el borde de la superficie
    c.strokeStyle = col.hl; c.lineWidth = 1.8; c.beginPath();
    for (i = 0; i <= 60; i++) { var x = -Rr + 2 * Rr * i / 60; q = this.P(x, 0, this.zs(Math.abs(x)) + (wob ? wob(x) : 0)); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); } c.stroke();
    c.lineWidth = 1; c.globalAlpha = 0.55; c.beginPath(); for (i = 0; i <= 30; i++) { var p4 = Math.PI * i / 30; q = this.P(Rr * Math.cos(p4), Rr * Math.sin(p4), zr); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); } c.stroke(); c.globalAlpha = 1;
    // brillo del vidrio
    var g1 = this.P(-Rr * 0.86, 0, L.Ht * 0.92), g2 = this.P(-Rr * 0.86, 0, L.Ht * 0.12);
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 5; c.beginPath(); c.moveTo(g1[0], g1[1]); c.lineTo(g2[0], g2[1]); c.stroke();
  };
  Tanque.prototype.drawMap = function (what) {
    var c = this.ctx, Fl = this.F, tr = this.tr, NR = Fl.NR, NZ = Fl.NZ, L = this.Lo, R = this.R;
    if (!this.off || this.off.width !== NR || this.off.height !== NZ) { this.off = document.createElement('canvas'); this.off.width = NR; this.off.height = NZ; this.offc = this.off.getContext('2d'); this.img = this.offc.createImageData(NR, NZ); }
    var d = this.img.data, i, j, k, p;
    if (what === 'dye') {
      var m = tr.mean;
      for (j = 0; j < NZ; j++) for (i = 0; i < NR; i++) { k = j * NR + i; p = ((NZ - 1 - j) * NR + i) * 4; var v = tr.c[k] / m, al = 0.78 * (1 - Math.exp(-0.5 * v)), dk = entre((v - 1) / 6, 0, 1);
        d[p] = DYE[0] * (1 - 0.35 * dk); d[p + 1] = DYE[1] * (1 - 0.5 * dk); d[p + 2] = DYE[2] * (1 - 0.3 * dk); d[p + 3] = 255 * al; }
    } else {
      var umx = Math.max(1e-6, Fl.umax);
      for (j = 0; j < NZ; j++) for (i = 0; i < NR; i++) {
        var r = (i + 0.5) * Fl.dr, z = (j + 0.5) * Fl.dz, u = F.sampleUV(Fl, r, z), ut = F.uTheta(R, Fl, r, z), s = Math.hypot(u.ur, u.uz, ut) / Math.max(umx, R.tip * 0.5);
        var cc = palRGB(Math.sqrt(entre(s, 0, 1))); p = ((NZ - 1 - j) * NR + i) * 4; d[p] = cc[0]; d[p + 1] = cc[1]; d[p + 2] = cc[2]; d[p + 3] = 120;
      }
    }
    this.offc.putImageData(this.img, 0, 0);
    var x0 = L.cx, y0 = L.by - L.k * Fl.H, w = L.k * Fl.Rr, h = L.k * Fl.H;
    c.imageSmoothingEnabled = true;
    c.drawImage(this.off, x0, y0, w, h);
    c.save(); c.translate(x0, 0); c.scale(-1, 1); c.drawImage(this.off, 0, y0, w, h); c.restore();
  };
  Tanque.prototype.drawStream = function () {
    var c = this.ctx, L = this.Lo, k = L.k;
    c.strokeStyle = this.col.ink; c.lineWidth = 1.5; c.setLineDash([6, 8]); c.lineDashOffset = -this.tw * 28;
    for (var side = -1; side <= 1; side += 2) this.lines.forEach(function (ln) {
      c.globalAlpha = 0.4 + 0.4 * ln.lev; c.beginPath();
      ln.pts.forEach(function (q, i) { var Xp = L.cx + side * k * q[0], Yp = L.by - k * q[1]; if (i) c.lineTo(Xp, Yp); else c.moveTo(Xp, Yp); });
      c.stroke();
    });
    c.setLineDash([]); c.globalAlpha = 1;
  };
  Tanque.prototype.drawParts = function (arr, back) {
    var c = this.ctx, L = this.Lo, R = this.R, Rr = L.Rr, ref = Math.max(0.15 * R.tip, 0.6 * this.F.umax, 1e-4), rec = this.running && this.dts > 0 && (this.frame % 2 === 0), K = TRAIL;
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (var i = 0; i < arr.length; i++) {
      var p = arr[i]; if ((p.y > 0) !== back) continue;
      var q = this.P(p.x, p.y, p.z), fr = entre(0.5 - 0.5 * p.y / Rr, 0, 1);
      if (!p.h) { p.h = new Float32Array(2 * K); p.hn = 0; p.hi = 0; }
      if (rec || !p.hn) {
        var li = (p.hi - 1 + K) % K;
        if (p.hn && Math.hypot(q[0] - p.h[2 * li], q[1] - p.h[2 * li + 1]) > 30) p.hn = 0;
        p.h[2 * p.hi] = q[0]; p.h[2 * p.hi + 1] = q[1]; p.hi = (p.hi + 1) % K; if (p.hn < K) p.hn++;
      }
      var cc = palRGB(Math.sqrt(entre(p.sp / ref, 0, 1)));
      c.strokeStyle = 'rgb(' + (cc[0] | 0) + ',' + (cc[1] | 0) + ',' + (cc[2] | 0) + ')';
      c.globalAlpha = 0.28 + 0.62 * fr; c.lineWidth = 0.9 + 1.2 * fr;
      c.beginPath(); var st = (p.hi - p.hn + K) % K;
      for (var n = 0; n < p.hn; n++) { var kk = (st + n) % K; if (n) c.lineTo(p.h[2 * kk], p.h[2 * kk + 1]); else c.moveTo(p.h[2 * kk], p.h[2 * kk + 1]); }
      c.lineTo(q[0], q[1] + 0.01); c.stroke();
      c.globalAlpha = 0.45 + 0.55 * fr; c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(q[0], q[1], 0.9 + 0.9 * fr, 0, 6.2832); c.fill();
    }
    c.globalAlpha = 1;
  };
  Tanque.prototype.drawSolids = function (back) {
    var R = this.R; if (!R.sol || !this.sol.length) return;
    var c = this.ctx, Rr = this.Lo.Rr;
    for (var i = 0; i < this.sol.length; i++) {
      var p = this.sol[i]; if ((p.y > 0) !== back) continue;
      var q = this.P(p.x, p.y, p.z), fr = entre(0.5 - 0.5 * p.y / Rr, 0, 1);
      c.globalAlpha = 0.45 + 0.55 * fr; c.fillStyle = p.rest ? CAFE : CAFE2;
      c.beginPath(); c.arc(q[0], q[1], 1.6 + 1.6 * fr, 0, 6.2832); c.fill();
    }
    c.globalAlpha = 1;
  };
  Tanque.prototype.drawBubbles = function () {
    if (!this.bub.length) return;
    var c = this.ctx; c.lineWidth = 1; c.strokeStyle = this.col.ink;
    for (var i = 0; i < this.bub.length; i++) { var b = this.bub[i], q = this.P(b.x, b.y, b.z); c.globalAlpha = 0.85; c.fillStyle = '#fff'; c.beginPath(); c.arc(q[0], q[1], 1.6 + 1.6 * b.d, 0, 6.2832); c.fill(); c.globalAlpha = 0.6; c.stroke(); }
    c.globalAlpha = 1;
  };
  Tanque.prototype.drawProbes = function () {
    var c = this.ctx, Fl = this.F, L = this.Lo, tr = this.tr, last = tr.hist.length ? tr.hist[tr.hist.length - 1].v : null;
    c.font = '600 13px ' + this.font; c.textAlign = 'left';
    tr.probes.forEach(function (pr, n) {
      var Xp = L.cx + L.k * (pr[0] + 0.5) * Fl.dr, Yp = L.by - L.k * (pr[1] + 0.5) * Fl.dz, ok = last && Math.abs(last[n] - 1) <= 0.05;
      c.fillStyle = SONDA[n]; c.strokeStyle = '#fff'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(Xp, Yp - 6); c.lineTo(Xp + 6, Yp); c.lineTo(Xp, Yp + 6); c.lineTo(Xp - 6, Yp); c.closePath(); c.fill(); c.stroke();
      var t = 'P' + (n + 1) + (ok ? ' ✓' : ''), w = c.measureText(t).width, lx = Xp + 9 + w > L.cx + L.k * L.Rr ? Xp - 9 - w : Xp + 9;
      c.fillStyle = 'rgba(255,255,255,0.88)'; c.fillRect(lx - 2, Yp - 9, w + 4, 16); c.fillStyle = SONDA[n]; c.fillText(t, lx, Yp + 4);
    });
  };
  Tanque.prototype.drawDims = function () {
    var c = this.ctx, R = this.R, g = R.geo, L = this.Lo, col = this.col, k = L.k, Rr = L.Rr;
    c.strokeStyle = col.muted; c.fillStyle = col.muted; c.lineWidth = 1; c.font = '400 13px ' + this.font;
    function arr(x1, y1, x2, y2, t, tx2, ty, al) {
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      [[x1, y1, x2, y2], [x2, y2, x1, y1]].forEach(function (s) { var a = Math.atan2(s[3] - s[1], s[2] - s[0]); c.beginPath(); c.moveTo(s[0], s[1]); c.lineTo(s[0] + 6 * Math.cos(a + 0.4), s[1] + 6 * Math.sin(a + 0.4)); c.moveTo(s[0], s[1]); c.lineTo(s[0] + 6 * Math.cos(a - 0.4), s[1] + 6 * Math.sin(a - 0.4)); c.stroke(); });
      c.textAlign = al || 'center'; if (t) c.fillText(t, tx2, ty);
    }
    var yb = L.by + k * TILT * Rr + 14, xl = L.cx - k * Rr, xr = L.cx + k * Rr;
    arr(xl, yb, xr, yb, 'Dₜ = ' + un(g.T, 2, 'm'), L.cx, yb + 16);
    var xh = xl - 16; arr(xh, L.by, xh, L.by - k * g.H, '', 0, 0);
    c.save(); c.translate(xh - 7, L.by - k * g.H / 2); c.rotate(-Math.PI / 2); c.textAlign = 'center'; c.fillText('H = ' + un(g.H, 2, 'm'), 0, 0); c.restore();
    if (!R.imp.close) {
      var yc = L.by - k * g.C, xd = xr + 14;
      arr(xd, L.by, xd, yc, '', 0, 0); c.textAlign = 'left'; c.fillText('C = ' + un(g.C, 2, 'm'), xd + 5, (L.by + yc) / 2 + 4);
      var yd = yc + k * 0.16 * g.D + 9;
      c.globalAlpha = 0.9; arr(L.cx - k * g.D / 2, yd, L.cx + k * g.D / 2, yd, 'D = ' + un(g.D, 2, 'm'), L.cx + k * g.D / 2 + 6, yd + 5, 'left'); c.globalAlpha = 1;
    }
    if (R.baff) { var ab = 5 * Math.PI / 4, rb = Rr - g.B / 2, q = this.P(rb * Math.cos(ab), rb * Math.sin(ab), g.H * 0.62), t = 'B = Dₜ/10', w = c.measureText(t).width; c.textAlign = 'center'; c.fillStyle = col.paper; c.fillRect(q[0] - w / 2 - 4, q[1] - 12, w + 8, 17); c.fillStyle = col.muted; c.fillText(t, q[0], q[1]); }
  };
  Tanque.prototype.drawPlan = function () {
    var c = this.ctx, R = this.R, L = this.Lo, col = this.col, g = R.geo, kp = L.kp, cx = L.pcx, cy = L.pcy, Rr = L.Rr, Dd = g.D, Rd = Dd / 2, rot = this.rot, i;
    var P2 = function (x, y) { return [cx + kp * x, cy - kp * y]; };
    c.save();
    c.fillStyle = col.paper; c.globalAlpha = 0.92; c.fillRect(cx - L.ps - 10, cy - L.ps - 26, 2 * L.ps + 20, 2 * L.ps + 36); c.globalAlpha = 1;
    c.font = '400 13px ' + this.font; c.fillStyle = col.muted; c.textAlign = L.compact ? 'center' : 'left'; c.fillText(L.compact ? 'planta' : 'vista en planta', L.compact ? cx : cx - L.ps - 6, cy - L.ps - 12);
    c.beginPath(); c.arc(cx, cy, L.ps, 0, 6.2832); c.fillStyle = R.fl.color || '#6FB3FF'; c.globalAlpha = 0.12; c.fill(); c.globalAlpha = 1;
    if (R.vx.on && R.vx.depth > 0.01 * g.T) { var rg = c.createRadialGradient(cx, cy, 0, cx, cy, kp * R.vx.rc * 1.6); rg.addColorStop(0, 'rgba(25,34,47,0.22)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = rg; c.beginPath(); c.arc(cx, cy, L.ps, 0, 6.2832); c.fill(); }
    c.save(); c.beginPath(); c.arc(cx, cy, L.ps, 0, 6.2832); c.clip();
    // partículas en planta (la mitad, para no saturar)
    if (this.view.parts) {
      var ref = Math.max(0.15 * R.tip, 0.6 * this.F.umax, 1e-4);
      c.lineCap = 'round'; c.lineWidth = 1.4;
      for (i = 0; i < this.parts.length; i += 2) {
        var p = this.parts[i], q = P2(p.x, p.y), uu = Math.hypot(p.ux || 0, p.uy || 0), ln = Math.min(16, 10 * uu / ref) / Math.max(uu, 1e-9);
        c.strokeStyle = palAt(Math.sqrt(entre(p.sp / ref, 0, 1))); c.globalAlpha = 0.4 + 0.45 * entre(p.z / g.H, 0, 1);
        c.beginPath(); c.moveTo(q[0] - (p.ux || 0) * ln, q[1] + (p.uy || 0) * ln); c.lineTo(q[0], q[1]); c.stroke();
      }
    }
    if (R.sol && this.view.sol) for (i = 0; i < this.sol.length; i++) { var s = this.sol[i], q3 = P2(s.x, s.y); c.fillStyle = s.rest ? CAFE : '#B07A45'; c.globalAlpha = 0.9; c.beginPath(); c.arc(q3[0], q3[1], 1.7, 0, 6.2832); c.fill(); }
    c.globalAlpha = 1; c.restore();
    // bafles
    if (R.baff) for (i = 0; i < 4; i++) { var a = Math.PI / 4 + i * Math.PI / 2, p1 = P2((Rr - g.B) * Math.cos(a), (Rr - g.B) * Math.sin(a)), p2 = P2(Rr * Math.cos(a), Rr * Math.sin(a)); c.strokeStyle = col.ink; c.lineWidth = 3; c.beginPath(); c.moveTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.stroke(); }
    // impulsor en planta
    c.strokeStyle = col.ink; c.fillStyle = this.metal(0.6); c.lineWidth = 1;
    var poly = function (pts) { c.beginPath(); pts.forEach(function (q, n) { var s2 = P2(q[0], q[1]); if (n) c.lineTo(s2[0], s2[1]); else c.moveTo(s2[0], s2[1]); }); c.closePath(); c.fill(); c.stroke(); };
    var top = this.impPolys(rot);
    if (R.imp.id === 'cinta') { c.strokeStyle = this.metal(0.3); c.lineWidth = Math.max(2, 0.075 * Dd * kp); c.beginPath(); c.arc(cx, cy, Rd * kp, 0, 6.2832); c.stroke(); c.lineWidth = 1; c.strokeStyle = col.ink; }
    top.forEach(function (o) { if (o.k === 'hub' || o.k === 'rib') return; if (o.k === 'disk') { var rr = Math.hypot(o.p[0][0], o.p[0][1]); c.beginPath(); c.arc(cx, cy, rr * kp, 0, 6.2832); c.fill(); c.stroke(); return; } poly(o.p); });
    // sentido de giro
    c.strokeStyle = col.hl; c.lineWidth = 1.6; var ra = L.ps + 6; c.beginPath(); c.arc(cx, cy, ra, -2.4, -1.4); c.stroke();
    var ea = -1.4, ex = cx + ra * Math.cos(ea), ey = cy + ra * Math.sin(ea); c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex - 6, ey - 3); c.moveTo(ex, ey); c.lineTo(ex - 2, ey + 6); c.stroke();
    c.strokeStyle = col.ink; c.lineWidth = 1.6; c.beginPath(); c.arc(cx, cy, L.ps, 0, 6.2832); c.stroke();
    c.restore();
  };
  Tanque.prototype.drawLegend = function () {
    var c = this.ctx, L = this.Lo, col = this.col, w = L.compact ? L.colW - 18 : 2 * L.ps, x = L.pcx - w / 2, y = L.pcy + L.ps + (L.compact ? 30 : 36), i;
    if (w < 96) return;
    var lim = this.H - (L.compact ? this.reserva.bot : (this.barraH || 44) + 16);
    c.font = '400 13px ' + this.font; c.textAlign = 'left'; c.fillStyle = col.muted;
    if ((this.view.parts || this.view.map) && y + 30 < lim) {
      c.fillText(L.compact ? 'velocidad' : (this.view.map ? 'velocidad local' : 'líquido: velocidad local'), x, y);
      for (i = 0; i <= 40; i++) { c.fillStyle = palAt(i / 40); c.fillRect(x + w * i / 41, y + 6, w / 41 + 0.6, 8); }
      c.fillStyle = col.muted; c.fillText('lenta', x, y + 30); c.textAlign = 'right'; c.fillText('rápida', x + w, y + 30); c.textAlign = 'left'; y += 50;
    }
    if (this.view.dye && this.tr && this.tr.on && y + 30 < lim) {
      c.fillText(L.compact ? 'trazador' : 'trazador, c/c∞', x, y);
      for (i = 0; i <= 40; i++) { var v = 4 * i / 40, al = 0.78 * (1 - Math.exp(-0.5 * v)); c.fillStyle = 'rgba(' + DYE.join(',') + ',' + al.toFixed(3) + ')'; c.fillRect(x + w * i / 41, y + 6, w / 41 + 0.6, 8); }
      c.fillStyle = col.muted; c.fillText('0', x, y + 30); c.textAlign = 'center'; if (!L.compact) c.fillText('1 = mezclado', x + w / 4, y + 30); c.textAlign = 'right'; c.fillText('4', x + w, y + 30); c.textAlign = 'left'; y += 50;
    }
    if (this.R.sol && this.view.sol && y < lim) { c.fillStyle = CAFE; c.beginPath(); c.arc(x + 4, y - 4, 3.5, 0, 6.2832); c.fill(); c.fillStyle = col.muted; c.fillText(L.compact ? 'sólidos' : (this.R.sol.float ? 'sólidos (oscuros: quietos arriba)' : 'sólidos (oscuros: quietos en el fondo)'), x + 12, y); y += 20; }
    if (this.view.gas && (this.bub.length || this.gasB.length) && y < lim) { c.strokeStyle = col.ink; c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 4, y - 4, 3.5, 0, 6.2832); c.fill(); c.stroke(); c.fillStyle = col.muted; c.fillText(this.gasB.length ? (L.compact ? 'gas' : 'burbujas de gas' + (this.R.gas && this.R.gas.reg ? ' · ' + this.R.gas.reg : '')) : (L.compact ? 'aire' : 'aire que arrastra el vórtice'), x + 12, y); }
  };

  /* La figura del armazón que lleva un tanque: el lienzo, las lecturas de arriba y los mandos de abajo (pausa, velocidad
     de la animación, reiniciar, el trazador y las capas que se ven). Cada escena que la usa la declara con sus capas. */
  var VEL = ['auto', 0.25, 1, 4, 16], VEL_TX = { auto: 'auto', 0.25: '¼×', 1: '1×', 4: '4×', 16: '16×' };
  var CAPAS = [['parts', 'Líquido'], ['sol', 'Sólidos'], ['gas', 'Burbujas'], ['dye', 'Trazador'], ['stream', 'Líneas de corriente'], ['map', 'Mapa de velocidad'], ['dims', 'Cotas']];
  XL.simbolos({ inyectar: '<path d="M12 2v6"/><path d="m9 5 3 3 3-3"/><path d="M6 12a6 6 0 1 0 12 0c0-3-3-5-6-8-3 3-6 5-6 8z"/>', capas: '<path d="m12 2 10 5-10 5L2 7l10-5z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>' });
  function figTanque(op) {
    var spec = {
      titulo: op.titulo, tipo: 'canvas', ancha: true, peso: op.peso, proporcion: [4, 5], alt: op.alt,
      redimensionar: function (w, h) { this.w = w; this.h = h; if (this.t) this.t.lienzo(this.X.ctx, w, h); },
      montar: function (cv, X) {
        var self = this, t = this.t = new Tanque(op);
        this.X = X; this.cv = cv; this.acc = 0;
        var host = cv.parentNode; host.classList.add('ag-lienzo');
        this.hudEl = document.createElement('div'); this.hudEl.className = 'ag-hud'; this.hudEl.setAttribute('aria-hidden', 'true'); host.appendChild(this.hudEl);
        var b = this.barra = document.createElement('div'); b.className = 'ag-barra';
        b.innerHTML = '<button type="button" data-a="play"></button>' +
          '<button type="button" data-a="vel" title="La velocidad de la animación; «auto» es una cámara lenta que depende de la velocidad del agitador"></button>' +
          '<button type="button" data-a="reset" aria-label="Reiniciar la animación" title="Reiniciar">' + XL.ico('rot') + '</button>' +
          '<details class="ag-menu"><summary>' + XL.ico('inyectar') + 'Trazador</summary><div><button type="button" data-a="top">Inyectar arriba</button><button type="button" data-a="imp">Inyectar en el impulsor</button><p>O toque el líquido donde quiera echarlo.</p></div></details>' +
          '<details class="ag-menu"><summary>' + XL.ico('capas') + 'Capas</summary><div>' + CAPAS.map(function (c) { return '<button type="button" data-capa="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '<p>El color del líquido es la rapidez local; los puntos cafés, los sólidos; los blancos, las burbujas.</p></div></details>';
        host.appendChild(b);
        b.addEventListener('click', function (ev) {
          var x = ev.target.closest('[data-a], [data-capa]'); if (!x) return;
          var a = x.dataset.a;
          if (x.dataset.capa) t.view[x.dataset.capa] = !t.view[x.dataset.capa];
          else if (a === 'play') t.running = !t.running;
          else if (a === 'vel') { var i = VEL.indexOf(t.speedSel); t.speedSel = VEL[(i + 1) % VEL.length]; }
          else if (a === 'reset') t.reset();
          else if (a === 'top' || a === 'imp') { t.inject(a); x.closest('details').open = false; }
          self.sync(); t.draw();
        });
        cv.addEventListener('pointerdown', function (ev) { if (t.click(ev, cv)) { self.sync(); t.draw(); } });
        t.onTheta = function (th) {
          var st = X.estado();
          MEAS.push({ key: measKey(st), rpm: Math.pow(10, st.lrpm), th: th }); if (MEAS.length > 60) MEAS.shift();
          alMedir.forEach(function (fn) { fn(); });
          // la nota de la escena y la capa leen la medición: el armazón las vuelve a pintar sin cambiar el estado
          X.app.repintar();
        };
        t.lienzo(X.ctx, X.ancho || cv.clientWidth, X.alto || cv.clientHeight);
        if (op.alMontar) op.alMontar(t);
      },
      sync: function () {
        var t = this.t, b = this.barra, R = t.R;
        if (!b) return;
        var pl = b.querySelector('[data-a="play"]');
        pl.innerHTML = XL.ico(t.running ? 'pausa' : 'play'); pl.setAttribute('aria-label', t.running ? 'Pausar la animación' : 'Seguir la animación'); pl.title = t.running ? 'Pausar' : 'Seguir';
        var v = b.querySelector('[data-a="vel"]'); v.textContent = VEL_TX[t.speedSel]; v.setAttribute('aria-label', 'Velocidad de la animación: ' + VEL_TX[t.speedSel]);
        var has = { sol: !!(R && R.sol), gas: !!(R && (R.gas || (R.vx && R.vx.on))) };
        b.querySelectorAll('[data-capa]').forEach(function (x) { var k = x.dataset.capa; x.setAttribute('aria-pressed', t.view[k] ? 'true' : 'false'); x.hidden = k in has && !has[k]; });
      },
      hud: function () {
        var t = this.t, R = t.R, tr = t.tr, chips = [], L = t.Lo;
        if (!R || !L) return;
        var f = t.eff; chips.push('<span>t = ' + fT(t.ts) + ' · ' + (!t.running ? 'en pausa' : (f < 0.98 ? 'cámara lenta × ' + num(f, f < 0.1 ? 3 : 2) : (f > 1.02 ? 'acelerado × ' + num(f, 1) : 'tiempo real'))) + '</span>');
        if (tr && tr.on) { var th = tr.theta(); chips.push('<span' + (th ? ' class="acento"' : '') + '>' + (th ? 't₉₅ simulado ' + fT(th) : 'mezclando… ' + fT(tr.t)) + '</span>'); }
        if (R.vx.on && R.vx.depth > 0.03 * R.geo.T) chips.push('<span' + (R.airEntr ? ' class="alerta"' : '') + '>' + (R.airEntr ? 'el vórtice arrastra aire' : 'vórtice de ' + un(100 * R.vx.depth, 0, 'cm')) + '</span>');
        if (R.sol && (R.sol.Njs || R.sol.NJ)) { var quietos = t.sol.filter(function (p) { return p.rest; }).length; chips.push('<span' + (R.sol.ratio < 1 ? ' class="alerta"' : '') + '>' + num(100 * quietos / Math.max(1, t.sol.length), 0) + ' % de sólidos ' + (R.sol.float ? 'arriba' : 'en el fondo') + '</span>'); }
        if (R.gas && R.gas.reg) chips.push('<span' + (R.gas.reg === 'inundado' ? ' class="alerta"' : '') + '>gas ' + R.gas.reg + '</span>');
        var html = chips.join('');
        this.hudEl.style.maxWidth = (L.sideW - 12) + 'px';
        if (this.hudEl.innerHTML !== html) this.hudEl.innerHTML = html;
        // los mandos van bajo la planta si el lienzo es ancho, y abajo a lo ancho si es angosto
        this.barra.classList.toggle('ag-der', !L.compact);
        this.barra.style.maxWidth = L.compact ? '' : (t.W - L.sideW - 8) + 'px';
        // lo que ocupan las lecturas y los mandos se le quita al dibujo
        var top = this.hudEl.offsetHeight + 16, bot = L.compact ? this.barra.offsetHeight + 38 : 40;
        t.barraH = this.barra.offsetHeight;
        if (Math.abs(top - t.reserva.top) > 3 || Math.abs(bot - t.reserva.bot) > 3) { t.reserva = { top: top, bot: bot }; t.layout(); }
      },
      poner: function (r, modo) {
        var t = this.t; t.configure(r);
        // al abrirse la escena o cargar una configuración: el flujo se resuelve desde cero (sin arrancar del campo de otro
        // sistema, que deja una solución a medio converger) y el tanque arranca de nuevo, como al cargar una tarjeta antes
        if (modo === 'entrar') { clearTimeout(t.pend); t.F = null; t.key = t.flowKey(r); t.rebuild(); t.reset(); }
        this.sync(); this.hud();
        if (op.alPoner) op.alPoner(t, r, modo);
        if (!t.running || modo === 'fijo') { t.dts = 0; t.draw(); }
      },
      cuadro: function (dt, r, X) {
        var t = this.t; t.dtw = dt;
        if (t.running) t.step(dt); else t.dts = 0;
        t.draw();
        this.acc += dt; if (this.acc > 0.25) { this.acc = 0; this.hud(); this.sync(); }
      },
      desmontar: function () { if (this.t) { clearTimeout(this.t.pend); this.t.muerto = true; } this.t = null; if (this.hudEl) this.hudEl.remove(); if (this.barra) this.barra.remove(); this.hudEl = this.barra = null; }
    };
    if (op.repetirTexto) { spec.repetirTexto = op.repetirTexto; spec.repetir = function () { op.repetir(this.t); this.sync(); }; }
    return spec;
  }

  /* ================= 1. El tanque por dentro ================= */
  function patron(r) {
    var imp = r.imp;
    if (imp.kind === 'radial') return 'Dos lazos: el chorro radial choca con la pared y se parte arriba y abajo del impulsor';
    if (imp.kind === 'axial') return 'Un solo lazo: el impulsor empuja hacia el fondo y el líquido sube por la pared';
    if (imp.kind === 'ribbon') return 'La cinta sube el líquido junto a la pared y lo deja bajar por el centro';
    return 'El ancla barre la pared y casi no mueve el centro: solo hay lazos débiles cerca de la pared';
  }
  var TANQUE = {
    id: 'tanque', titulo: 'El tanque por dentro', corto: 'Tanque',
    pregunta: '¿Cómo mueve el líquido este impulsor, y cada cuánto pasa el tanque entero por él?',
    controles: ['imp', 'baff', 'lrpm', 'DT'], mas: ['lT', 'HT', 'CT', 'fondo', 'fluid', 'Tf', 'pMu', 'cRho', 'cMuExp'], datos: ['lrpm', 'DT', 'lT'],
    info: function (r) { return r.imp.note + ' ' + diagInfo(r); },
    kpis: function (r) {
      var tm = M.tipMax(r.imp);
      return [
        { etiqueta: 'Reynolds del impulsor', valor: fRe(r.Re), nota: 'régimen ' + regTxt(r) + (r.mo ? ', con la viscosidad aparente' : '') },
        { etiqueta: 'Caudal de bombeo, Q', valor: num(r.Q * 1000, r.Q < 0.01 ? 2 : 1), unidad: 'L/s', nota: 'el tanque pasa por el impulsor cada ' + fT(r.tc) },
        { etiqueta: 'Velocidad de punta', valor: num(r.tip, 2), unidad: 'm/s', nota: tm ? 'un fabricante da hasta ' + un(tm, 0, 'm/s') : 'impulsor de pared, lento', alerta: !!tm && r.tip > tm }
      ];
    },
    veredicto: function (r) {
      if (r.airEntr) return { alerta: true, html: 'Sin bafles el vórtice llega al impulsor: arrastra aire, el número de potencia cae y la mezcla se degrada. Ponga bafles o baje la velocidad.' };
      if (!r.imp.close && r.Re < 100) return { alerta: true, html: 'Con Re = <b>' + fRe(r.Re) + '</b> la turbina solo mueve el líquido cerca de las palas y deja zonas quietas: el régimen pide un ancla o una cinta.' };
      var extra = !r.baff && !r.imp.close && r.vx.on ? '; sin bafles casi todo es giro, como muestra la planta' : '';
      return { alerta: false, html: patron(r) + extra + '. Bombea <b>' + un(r.Q * 1000, r.Q < 0.01 ? 2 : 1, 'L/s') + '</b> en régimen ' + regTxt(r) + '.' };
    },
    prediccion: {
      base: { imp: 'pbt' }, llevar: { imp: 'rushton' },
      pregunta: function () { return 'La turbina de palas inclinadas empuja el líquido hacia el fondo y lo deja subir por la pared en un solo lazo. Si la cambia por una Rushton del mismo diámetro, ¿cuántos lazos aparecen?'; },
      opciones: ['Uno, como con la turbina inclinada', 'Dos, uno arriba y otro abajo del impulsor', 'Ninguno: el líquido solo gira'],
      instruccion: 'Escoja la Rushton y mire el corte del tanque.',
      cumple: function (st) { return st.imp === 'rushton'; },
      correcta: function (rn) { return rn.imp.kind === 'radial' ? 1 : 0; },
      explica: function (rn, rb) { return 'La Rushton descarga un chorro radial que se parte en la pared en dos lazos. Con el mismo diámetro y la misma velocidad toma ' + fW(rn.Pw) + ' contra ' + fW(rb.Pw) + ' de la turbina inclinada, ' + num(rn.Pw / rb.Pw, 1) + ' veces, la razón de sus números de potencia, y bombea ' + num(rn.Q / rb.Q, 1) + ' veces más.'; }
    },
    figuras: [figTanque({
      titulo: 'El tanque en corte y en planta', vista: { dye: true, stream: true, parts: true }, alPoner: function (t) { TANQUE._F = t.F; },
      alt: 'El tanque agitado en corte con una perspectiva ligera y, a la derecha, en planta: cientos de elementos de líquido siguen la circulación que se calcula para la geometría, coloreados por su rapidez, con las líneas de corriente punteadas, el impulsor que gira, los bafles, las cotas y, si se inyecta, el trazador.'
    })],
    calculo: function (r) {
      var g = r.geo, imp = r.imp, eli = g.eli;
      return {
        intro: 'El impulsor bombea líquido y el tanque se lo devuelve. El cálculo dice en qué régimen trabaja, cuánto bombea, cada cuánto pasa todo el tanque por él y con qué velocidad corre la punta de sus palas.',
        pasos: [
          { titulo: 'La geometría',
            texto: 'Con el diámetro del tanque y las proporciones salen las medidas: la altura del líquido, el diámetro del impulsor, su altura sobre el fondo y el ancho de los bafles, Dₜ/10. El volumen es el de un cilindro; con fondo elíptico 2:1 se le resta lo que el fondo no ocupa, y la camisa moja solo la pared recta. El dibujo del tanque es siempre de fondo plano.',
            ec: eli ? 'V = \\frac{\\pi D_t^3}{24} + \\frac{\\pi}{4} D_t^2\\left(H - \\frac{D_t}{4}\\right) \\qquad L_w = H - \\frac{D_t}{4}' : 'V = \\frac{\\pi}{4} D_t^2 H \\qquad L_w = H',
            num: 'D_t = ' + kn(g.T, 3) + '\\ \\mathrm{m} \\qquad H = ' + kn(g.H, 3) + '\\ \\mathrm{m} \\qquad D = ' + kn(g.D, 3) + '\\ \\mathrm{m} \\qquad C = ' + kn(g.C, 3) + '\\ \\mathrm{m} \\\\ V = ' + (g.V < 1 ? kn(g.V * 1000, 2) + '\\ \\mathrm{L}' : kn(g.V, 2) + '\\ \\mathrm{m^3}') + ' \\qquad L_w = ' + kn(g.Lw, 3) + '\\ \\mathrm{m}',
            res: imp.close ? 'El ' + imp.short.toLowerCase() + ' fija su diámetro, ' + num(imp.dt, 2) + ' del tanque, y barre la pared: no lleva bafles.' : 'Para este impulsor el D/Dₜ típico es ' + num(imp.dt, 2) + '.',
            fuente: 'Las proporciones del tanque normalizado y el fondo elíptico del reactor son las del libro.', libro: [C14 + '#tbl-agi-proporciones', 'Libro, tabla 14.2'] },
          { titulo: 'El Reynolds del impulsor',
            texto: 'El régimen lo dice el Reynolds del impulsor: laminar por debajo de 10, turbulento por encima de 10⁴ y en transición entre los dos. ' + (r.mo ? 'El puré adelgaza, y su viscosidad es la aparente de Metzner y Otto (escena La potencia).' : 'Las propiedades del líquido salen de su temperatura.'),
            ec: '\\mathrm{Re} = \\frac{\\rho N D^2}{\\mu}',
            num: 'N = ' + kn(r.s.rpm, r.s.rpm < 10 ? 1 : 0) + '/60 = ' + kn(r.N, 3) + '\\ \\mathrm{r/s} \\\\ \\mathrm{Re} = \\frac{' + kn(r.P.rho, 1) + ' \\times ' + kn(r.N, 3) + ' \\times ' + kn(g.D, 3) + '^2}{' + kc(r.P.mu, 3) + '} = ' + kRe(r.Re),
            res: 'Régimen ' + regTxt(r) + '.',
            libro: [C14 + '#eq-agi-re', 'Libro, ecuación 14.1'] },
          { titulo: 'El caudal que bombea',
            texto: 'El caudal que sale del impulsor crece con la velocidad y con el cubo del diámetro; el número de flujo depende del impulsor. Con ese caudal, el tanque entero pasa por el impulsor cada V/Q, el tiempo de una vuelta.',
            ec: 'Q = N_Q\\,N D^3 \\qquad t_c = \\frac{V}{Q}',
            num: 'Q = ' + kn(imp.NQ, 2) + ' \\times ' + kn(r.N, 3) + ' \\times ' + kn(g.D, 3) + '^3 = ' + kn(r.Q * 1000, r.Q < 0.01 ? 2 : 1) + '\\ \\mathrm{L/s} \\\\ t_c = ' + kn(g.V, 3) + '/' + kc(r.Q, 3) + ' = ' + kn(r.tc, 1) + '\\ \\mathrm{s}',
            fuente: 'El número de flujo de cada impulsor es el de la tabla del libro.', libro: [C14 + '#eq-agi-q', 'Libro, ecuación 14.5'] },
          { titulo: 'La cabeza del impulsor',
            texto: 'La potencia que entra es la cabeza que le da el impulsor al caudal que bombea. En las turbinas de palas planas el chorro arrastra líquido del tanque, y el caudal total que circula se puede contar.',
            ec: 'H_i = \\frac{N_P\\,N^2 D^2}{N_Q\\,g}' + (r.qT ? ' \\qquad Q_T = 0{,}92\\,N D^3\\,\\frac{D_t}{D}' : ''),
            num: 'H_i = \\frac{' + kn(r.Np, 2) + ' \\times ' + kn(r.N, 3) + '^2 \\times ' + kn(g.D, 3) + '^2}{' + kn(imp.NQ, 2) + ' \\times 9{,}81} = ' + kn(r.Hi, r.Hi < 1 ? 3 : 2) + '\\ \\mathrm{m}' + (r.qT ? ' \\\\ Q_T = 0{,}92 \\times ' + kn(r.N, 3) + ' \\times ' + kn(g.D, 3) + '^3 \\times ' + kn(g.T / g.D, 2) + ' = ' + kn(r.qT * 1000, r.qT < 0.01 ? 2 : 1) + '\\ \\mathrm{L/s}' : ''),
            fuente: 'La cabeza usa el número de potencia de la tabla, sin la corrección por la altura del impulsor.', libro: [C14 + '#eq-agi-carga', 'Libro, ecuación 14.6'] },
          { titulo: 'La punta de las palas',
            texto: 'La velocidad de la punta fija la cizalla más alta del tanque, la que rompe gotas, flóculos, cristales o células. Las turbinas trabajan a menudo entre 2,5 y 4,6 m/s; un fabricante da hasta 15 m/s para hélices y turbinas de palas inclinadas y hasta 7 m/s para la Rushton.',
            ec: 'u_p = \\pi N D',
            num: 'u_p = \\pi \\times ' + kn(r.N, 3) + ' \\times ' + kn(g.D, 3) + ' = ' + kn(r.tip, 2) + '\\ \\mathrm{m/s} \\qquad \\omega = 2\\pi N = ' + kn(r.omega, 1) + '\\ \\mathrm{rad/s}',
            fuente: 'El intervalo usual es el del libro; los límites de 15 y 7 m/s son de un fabricante.', libro: [C14 + '#sec-agi-potencia', 'Libro, sección 14.3'] },
          { titulo: 'El vórtice',
            texto: 'Sin bafles el líquido gira en bloque y la superficie se hunde en el centro. El simulador dibuja un vórtice de Rankine, con un núcleo de radio cercano a 0,55 D que gira a κω (κ ≈ 0,42 en turbulento, Nagata). Es solo para el dibujo: no viene del libro y no entra en la potencia.',
            ec: 'z(r) = \\frac{\\Omega_f^2 r^2}{2g}\\ \\ (r < r_c) \\qquad z(r) = \\frac{\\Omega_f^2 r_c^2}{g}\\left(1 - \\frac{r_c^2}{2 r^2}\\right)\\ \\ (r > r_c)',
            num: r.vx.on ? '\\Omega_f = ' + kn(r.vx.kappa, 3) + ' \\times ' + kn(r.omega, 1) + ' = ' + kn(r.vx.Om, 2) + '\\ \\mathrm{rad/s} \\qquad r_c = ' + kn(r.vx.rc, 3) + '\\ \\mathrm{m} \\\\ \\text{el centro baja } ' + kn(100 * r.vx.depth, 1) + '\\ \\mathrm{cm}' : '\\text{sin vórtice}',
            res: r.vx.on ? '' : 'Con bafles, con un impulsor de pared o en laminar no hay vórtice.',
            fuente: 'Es del simulador. El libro solo dice que sin bafles la gravedad sostiene el vórtice y el Froude entra en la potencia.', libro: [C14 + '#sec-agi-potencia', 'Libro, sección 14.3'] },
          { titulo: 'Lo que se dibuja',
            texto: 'El flujo del dibujo es del simulador, no del libro. La circulación media es una función de corriente axisimétrica que se resuelve en cada cambio, con fuentes de vorticidad que imitan la descarga de cada impulsor y el caudal total del capítulo 14. La dispersión turbulenta va con Nₚ^(1/3)·N·D² y cae como (Re/6400)^1,5 en la transición. Las partículas siguen ese campo, el giro y la turbulencia; su color es la rapidez local.',
            res: 'Velocidad media más alta del dibujo: ' + (TANQUE._F ? un(TANQUE._F.umax, 2, 'm/s') : 'sin dato') + '. El tanque se dibuja con fondo plano aunque se escoja el elíptico. Es un modelo para ver el flujo; un diseño real se verifica con datos del fabricante o con ensayos.' }
        ],
        libro: [[C14 + '#sec-agi-tanque', 'Sección 14.1, El tanque'], [C14 + '#sec-agi-impulsores', 'Sección 14.2, Los impulsores'], [C14 + '#sec-agi-bombeo', 'Sección 14.4, El caudal de bombeo'], [C14 + '#exm-agi-bombeo', 'Ejemplo 14.2, el caudal de bombeo de la turbina del caso']]
      };
    }
  };

  /* ================= 2. La potencia ================= */
  var NP_FIG = {
    titulo: 'El número de potencia', tipo: 'svg', vista: [440, 440], ancha: true,
    alt: 'El número de potencia contra el Reynolds, en escala logarítmica, de los seis impulsores, con el impulsor escogido resaltado, su curva sin bafles punteada y el punto en que trabaja; al pasar el cursor se lee el número de potencia a cualquier Reynolds.',
    montar: function (svg) {
      var self = this;
      this.g = el('g', {}, svg); this.cur = el('g', {}, svg);
      this.lec = tx(svg, 20, 426, '', 'f-ts');
      lectura(svg, function (p) {
        limpiar(self.cur);
        var a = self.a, r = self.r; if (!a || !r) return;
        if (!p || p.x < a.o.x0 || p.x > a.o.x1) { self.lec.textContent = self.def; return; }
        var Re = Math.pow(10, L10(a.o.xmin) + (p.x - a.o.x0) / (a.o.x1 - a.o.x0) * (L10(a.o.xmax) - L10(a.o.xmin)));
        var n1 = M.npOf(r.imp, Re, true, r.Fr), n2 = M.npOf(r.imp, Re, false, r.Fr);
        el('line', { x1: p.x, x2: p.x, y1: a.o.y0, y2: a.o.y1, stroke: C.guia, 'stroke-width': 1 }, self.cur);
        el('circle', { cx: p.x, cy: a.Y(r.baff || r.imp.close ? n1 : n2), r: 4, fill: C.tinta }, self.cur);
        self.lec.textContent = 'Re = ' + fRe(Re) + ' · Nₚ = ' + num(n1, 3) + (r.imp.close ? '' : ' con bafles, ' + num(n2, 3) + ' sin bafles') + ' · ' + (Re < 10 ? 'laminar' : (Re < 1e4 ? 'transición' : 'turbulento'));
      });
    },
    poner: function (r) {
      var g = this.g; limpiar(g); this.r = r;
      var xmx = Math.max(1e6, Math.pow(10, Math.ceil(L10(r.Re * 2))));
      var a = this.a = ejes(g, { x0: 58, x1: 426, y0: 44, y1: 316, xlog: true, ylog: true, xmin: 1, xmax: xmx, ymin: 0.05, ymax: 1000, ylab: 'número de potencia, Nₚ = P/(ρN³D⁵)', xlab: 'Reynolds del impulsor, Re = ρND²/μ' });
      g.insertBefore(el('rect', { x: a.X(10), y: 44, width: a.X(1e4) - a.X(10), height: 272, fill: C.zona }), g.firstChild);
      [[1, 10, 'laminar'], [10, 1e4, 'transición'], [1e4, xmx, 'turbulento']].forEach(function (z) { tx(g, (a.X(z[0]) + a.X(z[1])) / 2, 62, z[2], 'f-ts f-halo', 'middle'); });
      var res = []; for (var e = 0; e <= L10(xmx) + 1e-4; e += 0.05) res.push(Math.pow(10, e));
      var cg = el('g', { 'clip-path': a.clip }, g), labs = [];
      M.IMPS.forEach(function (m) {
        if (m.id === r.imp.id) return;
        linea(cg, res.map(function (Re) { return [a.X(Re), a.Y(M.npOf(m, Re, !m.close, r.Fr))]; }), { stroke: C.eje, 'stroke-width': 1.4 });
        labs.push({ y: a.Y(M.npOf(m, xmx * 0.6, !m.close, r.Fr)) - 6, t: m.short, cls: 'f-ts' });
      });
      var cur = r.imp;
      if (!r.baff && !cur.close) linea(cg, res.map(function (Re) { return [a.X(Re), a.Y(M.npOf(cur, Re, false, r.Fr))]; }), { stroke: C.tinta, 'stroke-width': 2.2, 'stroke-dasharray': '6 4' });
      linea(cg, res.map(function (Re) { return [a.X(Re), a.Y(M.npOf(cur, Re, true, r.Fr))]; }), { stroke: C.azul, 'stroke-width': r.baff || cur.close ? 3 : 1.8 });
      separar(labs, 16, 76, 310).forEach(function (l) { tx(g, 424, l.y, l.t, l.cls + ' f-halo', 'end'); });
      // el laminar: K_p/Re
      var kl = cur.id === 'ancla' ? '215·Re^−0,955' : 'Kₚ = ' + num(M.NP_CURVA[cur.id] ? M.NP_CURVA[cur.id][0] : cur.KL, cur.close ? 0 : 1);
      tx(g, a.X(2.2), a.Y(M.npTabla(cur, 2.2)) - 10, cur.short + ' · ' + kl, 'f-v f-azul f-halo');
      if (!r.baff && !cur.close) tx(g, a.X(30), a.Y(M.npOf(cur, 3000, false, r.Fr)) + 22, 'sin bafles', 'f-ts f-halo');
      // el punto en que trabaja
      el('line', { x1: a.X(r.Re), x2: a.X(r.Re), y1: a.Y(0.05), y2: a.Y(r.NpG), stroke: C.guia, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, g);
      punto(g, a.X(r.Re), a.Y(r.NpG));
      this.def = 'Su impulsor: Re = ' + fRe(r.Re) + ' y Nₚ = ' + npTxt(r.NpG) + '.';
      this.lec.textContent = this.def;
    }
  };
  var PN_FIG = {
    etiqueta: 'Contra N', titulo: 'La potencia contra la velocidad', tipo: 'svg', vista: [400, 440],
    alt: 'La potencia al eje contra la velocidad del agitador, con el punto en que trabaja, la línea de lo que da el motor con la altitud y el tope y, si hay sólidos, la velocidad que piden; al pasar el cursor se lee la potencia a cualquier velocidad.',
    montar: function (svg, X) {
      var self = this; this.X = X;
      this.g = el('g', {}, svg); this.cur = el('g', {}, svg); this.lec = tx(svg, 20, 426, '', 'f-ts');
      lectura(svg, function (p) {
        limpiar(self.cur);
        var a = self.a; if (!a) return;
        if (!p || p.x < a.o.x0 || p.x > a.o.x1) { self.lec.textContent = 'P ∝ N³ en turbulento. Pase el cursor para leer la potencia.'; return; }
        var n = Math.max(0.5, (p.x - a.o.x0) / (a.o.x1 - a.o.x0) * a.o.xmax), rr = conRpm(X.estado(), n);
        el('line', { x1: p.x, x2: p.x, y1: a.o.y0, y2: a.o.y1, stroke: C.guia, 'stroke-width': 1 }, self.cur);
        el('circle', { cx: p.x, cy: a.Y(rr.Pw), r: 4, fill: C.tinta }, self.cur);
        self.lec.textContent = rpm(n) + ' · P ' + fW(rr.Pw) + ' · P/V ' + un(rr.PV / 1000, 3, 'kW/m³') + ' · Re ' + fRe(rr.Re) + (rr.sol && rr.sol.Njs ? ' · N/Nⱼₛ ' + num(rr.sol.ratio, 2) : (rr.sol && rr.sol.NJ ? ' · N/N de Joosten ' + num(rr.sol.ratio, 2) : ''));
      });
    },
    poner: function (r, modo, X) {
      var g = this.g; limpiar(g);
      var st = X.estado(), n0 = r.s.rpm, nmax = n0 * 2.2, pts = [], pmax = 0;
      for (var i = 0; i <= 50; i++) { var n = Math.max(0.5, nmax * i / 50), rr = conRpm(st, n); pts.push([n, rr.Pw]); if (rr.Pw > pmax) pmax = rr.Pw; }
      var mot = r.motor ? r.motor * 1000 * r.s.alt * r.s.tope : null; if (mot) pmax = Math.max(pmax, mot * 1.1);
      var enkW = pmax > 2000;
      var a = this.a = ejes(g, { x0: 62, x1: 386, y0: 44, y1: 300, xmin: 0, xmax: nmax, ymin: 0, ymax: pmax * 1.08, ys: enkW ? 1e-3 : 1, ylab: 'potencia al eje, ' + (enkW ? 'kW' : 'W'), xlab: 'velocidad del agitador, r/min', ylabX: 4 });
      var cg = el('g', { 'clip-path': a.clip }, g);
      var so = r.sol;
      if (so && so.Njs) { var nj = so.Njs * 60; el('rect', { x: a.X(nj * 1.2), y: 44, width: Math.max(0, a.X(Math.min(nj * 1.5, nmax)) - a.X(nj * 1.2)), height: 256, fill: C.zona }, cg); if (nj < nmax) { el('line', { x1: a.X(nj), x2: a.X(nj), y1: 44, y2: 300, stroke: CAFE, 'stroke-width': 1.6, 'stroke-dasharray': '5 3' }, cg); tx(g, a.X(nj) + 5, 62, 'Nⱼₛ', 'f-v f-halo'); } }
      if (so && so.NJ) { var nJ = so.NJ * 60; if (nJ < nmax) { el('line', { x1: a.X(nJ), x2: a.X(nJ), y1: 44, y2: 300, stroke: CAFE, 'stroke-width': 1.6, 'stroke-dasharray': '5 3' }, cg); tx(g, a.X(nJ) + 5, 62, 'Joosten', 'f-v f-halo'); } }
      if (mot) { el('line', { x1: 62, x2: 386, y1: a.Y(mot), y2: a.Y(mot), stroke: C.alerta, 'stroke-width': 1.4, 'stroke-dasharray': '6 4' }, cg); el('line', { x1: 20, x2: 44, y1: 366, y2: 366, stroke: C.alerta, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }, g); tx(g, 50, 371, 'lo que da el motor de ' + fKW(r.motor) + ' con la altitud y el tope', 'f-ts'); }
      if (so && (so.Njs || so.NJ)) { el('line', { x1: 20, x2: 44, y1: 392, y2: 392, stroke: CAFE, 'stroke-width': 1.6, 'stroke-dasharray': '5 3' }, g); tx(g, 50, 397, so.NJ ? 'la velocidad que pide Joosten para hundir lo que flota' : 'Nⱼₛ y, sombreado, el margen entre 1,2 y 1,5 Nⱼₛ', 'f-ts'); }
      linea(cg, pts.map(function (p) { return [a.X(p[0]), a.Y(p[1])]; }), { stroke: C.azul, 'stroke-width': 2.6 });
      punto(g, a.X(n0), a.Y(r.Pw), 6);
      tx(g, a.X(n0) - 10, a.Y(r.Pw) - 10, fW(r.Pw), 'f-v f-halo', 'end');
      this.lec.textContent = 'P ∝ N³ en turbulento. Pase el cursor para leer la potencia.';
    }
  };
  var MOTOR_FIG = {
    etiqueta: 'Motor', titulo: 'Del eje al motor', tipo: 'svg', vista: [400, 440],
    alt: 'Barras con la potencia que pide el impulsor, la corrección por su altura, el arranque con el lote frío, lo que debe dar el motor en la altitud con el tope, y el motor normalizado que se escoge.',
    montar: function (svg) { this.g = el('g', {}, svg); },
    poner: function (r) {
      var g = this.g; limpiar(g);
      var need = r.Pmot / (r.s.alt * r.s.tope), filas = [];
      filas.push({ t: 'Potencia al eje' + (r.gas && r.gas.ratio ? ', con gas' : ''), v: r.Pw });
      if (r.gas && r.gas.ratio) filas.push({ t: 'Sin gas: el motor se escoge con esta', v: r.PwU });
      if (r.kC !== 1) filas.push({ t: 'Con la altura del impulsor, × ' + num(r.kC, 3), v: r.PwU * r.kC });
      if (r.Tfrio !== null) filas.push({ t: 'Con el lote a ' + un(r.Tfrio, 0, '°C') + ', al arrancar', v: r.Pmot });
      filas.push({ t: 'Lo que debe dar, ÷ (' + num(r.s.alt, 2) + ' × ' + num(r.s.tope, 2) + ')', v: need, fuerte: true });
      filas.push({ t: 'Motor normalizado', v: r.motor ? r.motor * 1000 : null, motor: true, txt: fKW(r.motor) });
      var vmax = Math.max.apply(null, filas.map(function (f) { return f.v || 0; })) * 1.18, X0 = 20, X1 = 380, y = 34;
      tx(g, X0, 22, 'la mayor potencia que puede pedir el impulsor', 'f-t');
      filas.forEach(function (f) {
        y += 22; tx(g, X0, y, f.t, f.fuerte || f.motor ? 'f-v' : 'f-ts');
        y += 8;
        var w = f.v ? (X1 - X0) * f.v / vmax : X1 - X0;
        el('rect', { x: X0, y: y, width: Math.max(2, w), height: 18, fill: f.motor ? (f.v ? C.amarillo : C.alerta) : (f.fuerte ? C.azul : C.metal), stroke: f.motor ? C.tinta : 'none', 'stroke-width': 1.2 }, g);
        tx(g, f.v ? X0 + w + 6 : X0 + 6, y + 14, f.txt || (f.v ? fW(f.v) : 'más de 315 kW'), 'f-v' + (f.motor && !f.v ? ' f-alerta' : '') + (f.fuerte && w > 300 ? '' : ''), 'start');
        y += 22;
      });
      var i = M.IEC.indexOf(r.motor), prev = i > 0 ? M.IEC[i - 1] : null, tq = r.PwU / r.omega;
      y += 12;
      parrafo(g, X0, y, partirTexto((prev ? 'El de ' + fKW(prev) + ' se queda corto. ' : '') + 'El factor de servicio de la placa queda de reserva. Par en el eje: ' + un(tq, tq < 10 ? 2 : 0, 'N·m') + '.', 50), 'f-ts', 18);
    }
  };
  var PV_FIG = {
    etiqueta: 'P/V', titulo: 'La intensidad de la agitación', tipo: 'svg', vista: [400, 440],
    alt: 'Una escala logarítmica de la potencia por volumen, con las zonas de agitación suave, moderada, vigorosa, intensa y muy intensa de McCabe, y la marca del tanque en pantalla.',
    montar: function (svg) { this.g = el('g', {}, svg); },
    poner: function (r) {
      var g = this.g; limpiar(g);
      var pv = r.PV / 1000, X0 = 24, X1 = 384, lo = -2, hi = 1, X = function (v) { return X0 + entre((L10(v) - lo) / (hi - lo), 0, 1) * (X1 - X0); };
      var zonas = [[0.01, 0.1, 'suave', C.zona], [0.1, 0.4, 'moderada', C.agua], [0.4, 0.8, 'vigorosa', C.aguaM], [0.8, 2, 'intensa', C.aguaO], [2, 10, 'muy intensa', '#6F93BD']];
      tx(g, X0, 30, 'potencia por volumen, kW/m³ (escala logarítmica)', 'f-t');
      var yb = 150;
      zonas.forEach(function (z) { el('rect', { x: X(z[0]), y: yb, width: X(z[1]) - X(z[0]), height: 44, fill: z[3], stroke: C.blanco, 'stroke-width': 1 }, g); });
      el('rect', { x: X0, y: yb, width: X1 - X0, height: 44, fill: 'none', stroke: C.tinta, 'stroke-width': 1.2 }, g);
      [0.01, 0.1, 1, 10].forEach(function (v) { el('line', { x1: X(v), x2: X(v), y1: yb + 44, y2: yb + 50, stroke: C.tinta }, g); tx(g, X(v), yb + 66, num(v, v < 0.1 ? 2 : (v < 1 ? 1 : 0)), 'f-ts', 'middle'); });
      // los nombres, en dos filas con su guía
      zonas.forEach(function (z, i) { var xm = (X(z[0]) + X(z[1])) / 2, yl = yb + (i % 2 ? 116 : 92); el('line', { x1: xm, x2: xm, y1: yb + 44, y2: yl - 14, stroke: C.guia, 'stroke-width': 1 }, g); tx(g, entre(xm, X0 + 30, X1 - 40), yl, z[2], 'f-ts', 'middle'); });
      // la marca del tanque
      var xp = X(pv);
      el('path', { d: 'M' + xp + ' ' + (yb - 2) + 'L' + (xp - 8) + ' ' + (yb - 16) + 'L' + (xp + 8) + ' ' + (yb - 16) + 'Z', fill: C.amarillo, stroke: C.tinta, 'stroke-width': 1.4 }, g);
      el('line', { x1: xp, x2: xp, y1: yb, y2: yb + 44, stroke: C.tinta, 'stroke-width': 2.4 }, g);
      tx(g, entre(xp, X0 + 60, X1 - 60), yb - 26, un(pv, pv < 0.1 ? 3 : 2, 'kW/m³') + ': ' + pvClass(pv), 'f-v f-halo', 'middle');
      parrafo(g, X0, 296, partirTexto('McCabe llama moderada a la agitación entre 0,1 y 0,2 kW/m³, vigorosa entre 0,4 y 0,6 e intensa entre 0,8 y 2; 1 kW/m³ son 5 hp por cada 1000 galones. Son cifras de potencia entregada al líquido, para líquidos poco viscosos.', 52), 'f-ts', 18);
    }
  };
  var POTENCIA = {
    id: 'potencia', titulo: 'La potencia', corto: 'Potencia',
    pregunta: '¿Cuánta potencia le entrega el impulsor al líquido, y qué motor la mueve en Bogotá?',
    controles: ['imp', 'baff', 'lrpm', 'fluid'], mas: ['Tf', 'DT', 'CT', 'lT', 'HT', 'alt', 'tope', 'T0', 'pMu', 'cRho', 'cMuExp'], datos: ['lrpm', 'fluid', 'alt', 'tope'],
    info: function (r) { return diagInfo(r); },
    kpis: function (r) {
      var need = r.Pmot / (r.s.alt * r.s.tope);
      return [
        { etiqueta: 'Número de potencia', valor: npTxt(r.NpG), nota: 'Re ' + fRe(r.Re) + ', ' + (r.imp.close ? 'impulsor de pared' : (r.baff ? 'con bafles' : 'sin bafles')) + (r.gas && r.gas.ratio ? ', con gas' : '') },
        { etiqueta: 'Potencia al eje', valor: r.Pw < 1000 ? num(r.Pw, r.Pw < 10 ? 2 : (r.Pw < 100 ? 1 : 0)) : num(r.Pw / 1000, r.Pw < 1e4 ? 2 : 1), unidad: r.Pw < 1000 ? 'W' : 'kW', nota: un(r.PV / 1000, r.PV < 100 ? 3 : 2, 'kW/m³') + ', ' + pvClass(r.PV / 1000) },
        { etiqueta: 'Motor', valor: r.motor ? iec(r.motor) : '> 315', unidad: 'kW', nota: 'debe dar ' + fW(need) + ' en la altitud', alerta: !r.motor }
      ];
    },
    veredicto: function (r) {
      var need = r.Pmot / (r.s.alt * r.s.tope);
      if (!r.motor) return { alerta: true, html: 'El impulsor pide más de lo que da el catálogo: el motor tendría que dar <b>' + fW(need) + '</b>.' };
      return { alerta: false, html: 'El impulsor toma <b>' + fW(r.Pw) + '</b>; con ' + (r.Tfrio !== null ? 'el arranque en frío, ' : '') + 'la altitud y el tope el motor debe dar ' + fW(need) + ', y el normalizado es el de ' + fKW(r.motor) + '.' };
    },
    prediccion: {
      base: { baff: true }, llevar: { baff: false },
      pregunta: function (rb) { return 'Con cuatro bafles el impulsor toma ' + fW(rb.Pw) + '. Si se quitan los bafles, ¿cuánta potencia toma?'; },
      opciones: ['Más: el líquido le opone más resistencia', 'Casi la misma', 'Menos: el líquido gira con las palas'],
      instruccion: 'Escoja «Sin bafles» y mire el número del centro.',
      cumple: function (st) { return st.baff === false; },
      correcta: function (rn, rb) { var q = rn.Pw / rb.Pw; return q < 0.9 ? 2 : (q > 1.05 ? 0 : 1); },
      explica: function (rn, rb) {
        var q = rn.Pw / rb.Pw;
        if (rb.imp.close) return 'El ' + rb.imp.short.toLowerCase() + ' barre la pared y no lleva bafles: la potencia no cambia.';
        if (q > 0.9) return 'Con Re = ' + fRe(rb.Re) + ' el régimen es laminar o casi, y en laminar los bafles no cambian la potencia: toma ' + fW(rn.Pw) + '.';
        return 'Sin bafles el líquido gira con las palas, la velocidad relativa baja y la potencia cae a ' + fW(rn.Pw) + ', el ' + pct(q) + '. En Re = 10⁴ una Rushton toma la quinta parte; la caída de los demás impulsores es del simulador. A cambio se forma un vórtice y la circulación de arriba abajo se debilita.';
      }
    },
    figuras: [NP_FIG, { titulo: 'La potencia', alt: 'La potencia del agitador.', vistas: [PN_FIG, MOTOR_FIG, PV_FIG] }],
    calculo: function (r) {
      var g = r.geo, imp = r.imp, P = r.P, fl = r.fl, need = r.Pmot / (r.s.alt * r.s.tope);
      var kp = M.NP_CURVA[imp.id] ? M.NP_CURVA[imp.id][0] : imp.KL, sinB = imp.close ? null : M.npOf(imp, r.Re, false, r.Fr) / M.npOf(imp, r.Re, true, r.Fr);
      var pasos = [
        { titulo: 'El líquido',
          texto: FLU_NOTA[fl.id] + ' ' + (r.mo ? 'Su viscosidad sale de la velocidad de corte media, que según Metzner y Otto es proporcional a la velocidad de giro, con kₛ = 10 para la hélice, 12 para la Rushton, 25 para el ancla y 30 para la cinta, y aquí 11 para las turbinas inclinadas y los hidrofoiles. Vale en laminar para todos los impulsores y en la transición solo para el ancla y la cinta.' : ''),
          ec: r.mo ? '\\dot\\gamma = k_s N \\qquad \\mu_{ap} = m\\,\\dot\\gamma^{\\,n-1}' : '\\nu = \\frac{\\mu}{\\rho} \\qquad \\mathrm{Pr} = \\frac{c_p\\,\\mu}{k}',
          num: (r.mo ? '\\dot\\gamma = ' + kn(r.mo.ks, 0) + ' \\times ' + kn(r.N, 3) + ' = ' + kn(r.mo.gam, 1) + '\\ \\mathrm{s^{-1}} \\\\ \\mu_{ap} = ' + kn(fl.pl.m, 1) + ' \\times ' + kn(r.mo.gam, 1) + '^{' + kn(fl.pl.n - 1, 1) + '} = ' + kn(P.mu, 3) + '\\ \\mathrm{Pa\\cdot s} \\\\ ' : '') +
            '\\rho = ' + kn(P.rho, 1) + '\\ \\mathrm{kg/m^3} \\qquad \\mu = ' + kc(P.mu, 3) + '\\ \\mathrm{Pa\\cdot s} \\\\ \\nu = ' + kc(P.nu, 3) + '\\ \\mathrm{m^2/s} \\qquad \\mathrm{Pr} = ' + kn(r.Pr, r.Pr < 10 ? 2 : 0),
          res: 'A ' + un(r.Tf, 0, '°C') + (fl.T ? ', dentro del rango de sus datos, entre ' + fl.T[0] + ' y ' + fl.T[1] + ' °C' : '') + '.',
          fuente: 'Propiedades: ' + fl.src + '.', libro: r.mo ? [C14 + '#eq-agi-metzner', 'Libro, ecuación 14.12'] : [C14 + '#sec-agi-potencia', 'Libro, sección 14.3'] },
        { titulo: 'El número de potencia',
          texto: 'El número de potencia es la potencia hecha adimensional, y depende del Reynolds y de la geometría. En laminar Nₚ·Re es constante (Kₚ) y la potencia crece con la viscosidad; en turbulento Nₚ es constante y la potencia ya no depende de ella. ' + (imp.id === 'ancla' ? 'El ancla sigue la correlación de Geankoplis bajo Re = 100 y, entre 100 y 10⁴, la curva de Hemrajani y Tatterson para una holgura de 2,75 % del tanque: son dos fuentes con holguras distintas, y por eso la curva salta en Re = 100.' : (imp.id === 'cinta' ? 'El libro da la cinta solo en laminar, con Kₚ = 52; la transición de la curva es del simulador.' : 'Entre Re = 10 y 10⁴ la curva es la medida con cuatro bafles, leída por sus coordenadas (McCabe y colaboradores; la hélice, del Perry).')),
          ec: 'N_P = \\frac{P}{\\rho N^3 D^5}',
          num: 'K_p = ' + kn(kp, imp.close ? 0 : 1) + (imp.close ? '' : ' \\qquad N_P = ' + kn(M.npTabla(imp, 1e7), 2) + '\\ (\\mathrm{Re} > 10^4)') + ' \\\\ N_P(\\mathrm{Re} = ' + kRe(r.Re) + ') = ' + kn(r.Np, 3),
          fuente: 'Las curvas son las de la figura del número de potencia del libro.', libro: [C14 + '#fig-agi-potencia', 'Libro, figura 14.3'] },
        { titulo: 'Sin bafles',
          texto: 'Sin bafles el líquido gira con las palas y la potencia cae. En laminar los bafles no cambian nada; en Re = 10⁴ una Rushton sin bafles toma la quinta parte. En el simulador la razón vale 1 en Re = 10 y baja hasta esa fracción en Re = 10⁴; la fracción de los demás impulsores es suya, no del libro.',
          ec: '\\frac{N_{P,\\text{sin bafles}}}{N_{P,\\text{con bafles}}}' + (sinB ? ' = ' + kn(sinB, 2) : ''),
          num: imp.close ? '\\text{el ' + imp.short.toLowerCase() + ' no lleva bafles}' : (r.baff ? '\\text{con bafles: } N_P = ' + kn(r.Np, 3) : '\\text{sin bafles: } N_P = ' + kn(r.Np, 3) + '\\quad (\\mathrm{Fr} = ' + kn(r.Fr, 3) + ')'),
          libro: [C14 + '#sec-agi-tanque', 'Libro, sección 14.1'] },
        { titulo: 'La potencia',
          texto: 'Con el número de potencia sale la potencia que el impulsor le entrega al líquido, sin las pérdidas del motor ni del reductor. Duplicar el diámetro a la misma velocidad la multiplica por 32. ' + (r.gas && r.gas.ratio ? 'Con gas la potencia baja (escena El gas).' : ''),
          ec: '\\text{turbulento: } P = N_P\\,\\rho N^3 D^5 \\qquad \\text{laminar: } P = K_p\\,\\mu N^2 D^3',
          num: 'P = ' + kn(r.NpG, 3) + ' \\times ' + kn(P.rho, 1) + ' \\times ' + kn(r.N, 3) + '^3 \\times ' + kn(g.D, 3) + '^5 = ' + kW(r.Pw) + ' \\\\ P/V = ' + kn(r.PV, r.PV < 100 ? 1 : 0) + '\\ \\mathrm{W/m^3} \\qquad \\text{par} = \\frac{P}{2\\pi N} = ' + kn(r.PwU / r.omega, 1) + '\\ \\mathrm{N\\cdot m}',
          libro: [C14 + '#eq-agi-p', 'Libro, ecuación 14.3'] },
        { titulo: 'La altura del impulsor',
          texto: 'El número de potencia de la turbina de palas inclinadas se midió con el impulsor a Dₜ/3 del fondo, y cambia con (C/D)^−0,25. La corrección entra en la potencia con que se escoge el motor; el caudal, la cabeza y el tiempo de mezcla usan el Nₚ de la tabla.',
          ec: '\\frac{N_{P,2}}{N_{P,1}} = \\left(\\frac{C_2/D}{C_1/D}\\right)^{-0{,}25}',
          num: r.kC !== 1 ? 'N_P = ' + kn(r.Np, 3) + ' \\times ' + kn(r.kC, 3) + ' = ' + kn(r.Np * r.kC, 3) : '\\text{sin corrección}',
          res: r.kC !== 1 ? '' : 'Sin corrección para este impulsor, o sin bafles.',
          libro: [C14 + '#eq-agi-altura', 'Libro, ecuación 14.4'] },
        { titulo: 'El motor',
          texto: 'El motor se escoge para la mayor potencia que puede pedir el impulsor: sin gas, con el número de potencia corregido por la altura y, si el lote arranca frío, con el líquido más denso y más viscoso del arranque. Esa potencia se divide por lo que el motor da en la altitud (a 2600 m, el 95 % con aire de menos de 30 °C y el 89 % entre 30 y 40 °C) y por el tope, entre 85 y 90 %, que se le deja al impulsor. El factor de servicio de la placa queda de reserva.',
          ec: 'P_{\\text{motor}} \\ge \\frac{P_{\\text{máx}}}{f_{\\text{alt}}\\,f_{\\text{tope}}}',
          num: 'P_{\\text{máx}} = ' + kW(r.Pmot) + (r.Tfrio !== null ? '\\ (\\text{lote a } ' + kn(r.Tfrio, 0) + '\\ ^\\circ\\mathrm{C})' : '') + ' \\\\ P_{\\text{motor}} \\ge \\frac{' + kW(r.Pmot) + '}{' + kn(r.s.alt, 2) + ' \\times ' + kn(r.s.tope, 2) + '} = ' + kW(need),
          res: 'El motor normalizado es el de ' + fKW(r.motor) + '.',
          fuente: 'Los tamaños son los de la serie IEC.', libro: [C14 + '#el-motor', 'Libro, sección 14.3.2, El motor'] },
        { titulo: 'La potencia por volumen',
          texto: 'Para líquidos poco viscosos hay una escala de agitación: moderada entre 0,1 y 0,2 kW/m³, vigorosa entre 0,4 y 0,6 e intensa entre 0,8 y 2. Es solo una guía: más potencia da más turbulencia, pero la potencia por volumen no dice cómo se reparte en el tanque.',
          ec: '\\frac{P}{V}',
          num: '\\frac{P}{V} = \\frac{' + kW(r.Pw) + '}{' + kn(g.V, 3) + '\\ \\mathrm{m^3}} = ' + kn(r.PV / 1000, 3) + '\\ \\mathrm{kW/m^3}',
          res: cap1(pvClass(r.PV / 1000)) + '.',
          libro: [C14 + '#la-potencia-por-volumen', 'Libro, sección 14.3.1, La potencia por volumen'] }
      ];
      return { intro: 'El número de potencia sale de la curva del impulsor con el Reynolds; con él, la potencia, y con la potencia y las condiciones de Bogotá, el motor.', pasos: pasos,
        libro: [[C14 + '#sec-agi-potencia', 'Sección 14.3, La potencia'], [C14 + '#exm-agi-potencia', 'Ejemplo 14.1, la potencia del reactor'], [C14 + '#tbl-agi-np', 'Tabla 14.3, las constantes de la potencia'], [C14 + '#exm-agi-pure', 'Ejemplo 14.8, el puré de manzana en una marmita con ancla']] };
    }
  };

  /* ================= 3. El tiempo de mezcla ================= */
  var MZ = {};
  var SONDAS_FIG = {
    etiqueta: 'Sondas', titulo: 'Las sondas', tipo: 'svg', vista: [400, 440],
    alt: 'La concentración del trazador en las tres sondas contra el tiempo desde la inyección, con la banda de más o menos 5 % del valor final, el tiempo de mezcla de Grenville y el que miden las sondas.',
    montar: function (svg) { this.g = el('g', {}, svg); this.acc = 0; },
    poner: function (r) { this.dibujar(r); },
    cuadro: function (dt, r) { this.acc += dt; if (this.acc > 0.25) { this.acc = 0; this.dibujar(r); } },
    dibujar: function (r) {
      var g = this.g; limpiar(g);
      var t = MZ.t, tr = t && t.tr && t.tr.on ? t.tr : null, hist = tr ? tr.hist : [], th = tr ? tr.theta() : null;
      var tmax = Math.max(r.th95 ? r.th95 * 1.6 : 10, hist.length ? hist[hist.length - 1].t * 1.08 : 1, th ? th * 1.5 : 0);
      var ymax = 2; hist.forEach(function (h) { h.v.forEach(function (v) { if (v > ymax) ymax = v; }); }); ymax = Math.min(4, Math.ceil(ymax * 2) / 2);
      var a = ejes(g, { x0: 52, x1: 386, y0: 44, y1: 290, xmin: 0, xmax: tmax, ymin: 0, ymax: ymax, ylab: 'c/c∞ en la sonda', xlab: 'tiempo desde la inyección, s' });
      g.insertBefore(el('rect', { x: 52, y: a.Y(1.05), width: 334, height: a.Y(0.95) - a.Y(1.05), fill: C.zona }), g.firstChild);
      el('line', { x1: 52, x2: 386, y1: a.Y(1), y2: a.Y(1), stroke: C.guia, 'stroke-width': 1, 'stroke-dasharray': '4 3' }, g);
      var cg = el('g', { 'clip-path': a.clip }, g);
      for (var p = 0; p < 3; p++) linea(cg, hist.map(function (h) { return [a.X(h.t), a.Y(Math.min(h.v[p], ymax))]; }), { stroke: SONDA[p], 'stroke-width': 2.2 });
      ['P1', 'P2', 'P3'].forEach(function (n, i) { var x = 230 + i * 52; el('line', { x1: x, x2: x + 18, y1: 25, y2: 25, stroke: SONDA[i], 'stroke-width': 3 }, g); tx(g, x + 22, 30, n, 'f-ts'); });
      if (r.th95 && r.th95 < tmax) { el('line', { x1: a.X(r.th95), x2: a.X(r.th95), y1: 44, y2: 290, stroke: C.tinta, 'stroke-width': 1.2, 'stroke-dasharray': '5 4' }, g); tx(g, a.X(r.th95) + 5, 64, 'Grenville ' + fT(r.th95), 'f-ts f-halo'); }
      if (th) { el('line', { x1: a.X(th), x2: a.X(th), y1: 44, y2: 290, stroke: C.tinta, 'stroke-width': 2.2 }, g); tx(g, a.X(th) + 5, 84, 'simulado ' + fT(th), 'f-v f-halo'); }
      if (!hist.length) tx(g, 219, 120, 'Inyecte el trazador para ver las sondas', 'f-t f-halo', 'middle');
      var nota;
      if (tr) {
        nota = 't = ' + fT(tr.t) + ' · CoV en todo el tanque ' + un(100 * tr.cov(), 1, '%') + (th ? ' · t₉₅ simulado ' + fT(th) + (r.th95 ? ' frente a ' + fT(r.th95) + ' de Grenville (' + (th >= r.th95 ? '+' : '−') + num(Math.abs(100 * (th / r.th95 - 1)), 0) + ' %)' : '') : '');
        if (!tr.valid) nota += '. Cambió el sistema durante el ensayo: inyecte de nuevo para medir t₉₅.';
      } else nota = 'Las tres sondas están marcadas en el corte. t₉₅ es el instante desde el cual las tres quedan a ±5 % del valor final.';
      parrafo(g, 20, 370, partirTexto(nota, 52), 'f-ts', 18);
    }
  };
  var TH_FIG = {
    etiqueta: 't₉₅ y N', titulo: 'El tiempo de mezcla contra la velocidad', tipo: 'svg', vista: [400, 440],
    alt: 'El tiempo de mezcla de Grenville y el tiempo para el 99 % contra la velocidad, en escala logarítmica, con el punto del tanque y los tiempos que hayan medido las sondas a distintas velocidades; al pasar el cursor se leen a cualquier velocidad.',
    montar: function (svg, X) {
      var self = this; this.X = X;
      this.g = el('g', {}, svg); this.cur = el('g', {}, svg); this.lec = tx(svg, 20, 426, '', 'f-ts');
      lectura(svg, function (p) {
        limpiar(self.cur); var a = self.a; if (!a) return;
        if (!p || p.x < a.o.x0 || p.x > a.o.x1) { self.lec.textContent = self.def; return; }
        var n = Math.pow(10, L10(a.o.xmin) + (p.x - a.o.x0) / (a.o.x1 - a.o.x0) * (L10(a.o.xmax) - L10(a.o.xmin))), rr = conRpm(X.estado(), n);
        el('line', { x1: p.x, x2: p.x, y1: a.o.y0, y2: a.o.y1, stroke: C.guia, 'stroke-width': 1 }, self.cur);
        self.lec.textContent = rpm(n) + ' · t₉₅ ' + fT(rr.th95) + (rr.t99 ? ' · t₉₉ ' + fT(rr.t99) : '') + ' · P ' + fW(rr.Pw) + (rr.th95 ? ' · ' + num(rr.N * rr.th95, 0) + ' vueltas' : '');
      });
      this.redibujar = function () { if (self.r) self.poner(self.r, 'fijo', X); };
      alMedir.push(this.redibujar);
    },
    poner: function (r, modo, X) {
      var g = this.g; limpiar(g); this.r = r;
      var st = X.estado(), n0 = r.s.rpm, lo = n0 / 4, hi = n0 * 3, ths = [], tts = [], tmax = 0, tmin = 1e9;
      for (var i = 0; i <= 60; i++) { var n = lo * Math.pow(hi / lo, i / 60), rr = conRpm(st, n); if (rr.th95) { ths.push([n, rr.th95]); tmax = Math.max(tmax, rr.th95); tmin = Math.min(tmin, rr.th95); } if (rr.t99) { tts.push([n, rr.t99]); tmax = Math.max(tmax, rr.t99); tmin = Math.min(tmin, rr.t99); } }
      var meas = MEAS.filter(function (m) { return m.key === measKey(st); });
      meas.forEach(function (m) { tmax = Math.max(tmax, m.th); tmin = Math.min(tmin, m.th); });
      this.def = 'En turbulento t₉₅ ∝ 1/N: las vueltas para mezclar no cambian.';
      if (!(tmax > 0)) { this.a = null; tx(g, 200, 170, cap1(r.th95src) + ':', 'f-t', 'middle'); tx(g, 200, 194, 'mida t₉₅ con el trazador', 'f-t', 'middle'); this.lec.textContent = ''; return; }
      var a = this.a = ejes(g, { x0: 56, x1: 386, y0: 44, y1: 300, xlog: true, ylog: true, xmin: lo, xmax: hi, ymin: Math.pow(10, Math.floor(L10(tmin * 0.8))), ymax: Math.pow(10, Math.ceil(L10(tmax * 1.2))), ylab: 'tiempo de mezcla, s', xlab: 'velocidad del agitador, r/min' });
      var cg = el('g', { 'clip-path': a.clip }, g);
      linea(cg, ths.map(function (p) { return [a.X(p[0]), a.Y(p[1])]; }), { stroke: C.azul, 'stroke-width': 2.6 });
      if (tts.length) linea(cg, tts.map(function (p) { return [a.X(p[0]), a.Y(p[1])]; }), { stroke: C.tinta, 'stroke-width': 1.8, 'stroke-dasharray': '6 4' });
      meas.forEach(function (m) { el('rect', { x: a.X(m.rpm) - 5, y: a.Y(m.th) - 5, width: 10, height: 10, fill: C.tinta }, cg); });
      if (r.th95) { punto(g, a.X(n0), a.Y(r.th95), 6); tx(g, a.X(n0) + 10, a.Y(r.th95) - 9, fT(r.th95), 'f-v f-halo'); }
      // leyenda
      el('line', { x1: 20, x2: 38, y1: 364, y2: 364, stroke: C.azul, 'stroke-width': 3 }, g); tx(g, 44, 369, 't₉₅ de Grenville', 'f-ts');
      el('line', { x1: 170, x2: 188, y1: 364, y2: 364, stroke: C.tinta, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g); tx(g, 194, 369, 't₉₉', 'f-ts');
      el('rect', { x: 236, y: 359, width: 10, height: 10, fill: C.tinta }, g); tx(g, 252, 369, 'lo que midieron las sondas', 'f-ts');
      this.lec.textContent = this.def;
    }
  };
  var CMP_FIG = {
    etiqueta: 'Igual P/V', titulo: 'Con la misma potencia por volumen', tipo: 'svg', vista: [400, 440],
    alt: 'Barras con el tiempo de mezcla de Grenville de cuatro impulsores en el mismo tanque con bafles y la misma potencia por volumen, cada uno con su diámetro típico, su velocidad, su punta y su número de potencia.',
    montar: function (svg, X) { this.g = el('g', {}, svg); this.X = X; },
    poner: function (r, modo, X) {
      var g = this.g; limpiar(g);
      var st = X.estado(), PV = r.PV;
      var filas = M.IMPS.filter(function (m) { return !m.close; }).map(function (m) {
        var base = Object.assign({}, st, { imp: m.id, DT: m.dt, baff: true, gas: false }), N1 = 0.05, N2 = 3000, rr;
        for (var k = 0; k < 40; k++) { var Nm = Math.sqrt(N1 * N2); rr = M.calcular(Object.assign({}, base, { lrpm: L10(Nm) })); if (rr.PV > PV) N2 = Nm; else N1 = Nm; }
        return { m: m, R: rr };
      });
      var val = filas.filter(function (x) { return x.R.th95; });
      if (!val.length) { tx(g, 200, 170, 'Grenville no aplica en este régimen', 'f-t', 'middle'); return; }
      var tm = Math.max.apply(null, val.map(function (x) { return x.R.th95; })) * 1.2, X0 = 112, X1 = 386;
      tx(g, 20, 24, 't₉₅ de Grenville con P/V = ' + un(PV / 1000, 3, 'kW/m³'), 'f-t');
      filas.forEach(function (x, i) {
        var y = 44 + i * 72, cur = x.m.id === r.imp.id, w = x.R.th95 ? (X1 - X0) * x.R.th95 / tm : 0;
        tx(g, X0 - 8, y + 18, x.m.short, cur ? 'f-v f-azul' : 'f-v', 'end');
        tx(g, X0 - 8, y + 35, 'D/Dₜ ' + num(x.m.dt, 2), 'f-ts', 'end');
        el('rect', { x: X0, y: y + 4, width: Math.max(2, w), height: 24, fill: cur ? C.azul : C.metal }, g);
        tx(g, X0 + w + 6, y + 22, x.R.th95 ? fT(x.R.th95) : 'fuera de rango', 'f-v');
        tx(g, X0, y + 48, rpm(x.R.N * 60) + ' · punta ' + un(x.R.tip, 2, 'm/s') + ' · Nₚ ' + npTxt(x.R.Np) + (x.R.sol && x.R.sol.Njs ? ' · N/Nⱼₛ ' + num(x.R.sol.ratio, 2) : ''), 'f-ts');
      });
      parrafo(g, 20, 370, partirTexto('A igual potencia, el impulsor más grande y de menor Nₚ gira más despacio pero mueve más líquido. Con el mismo D/Dₜ, Grenville da el mismo t₉₅ a igual P/V; las diferencias vienen del diámetro típico de cada impulsor.', 54), 'f-ts', 18);
    }
  };
  var MEZCLA = {
    id: 'mezcla', titulo: 'El tiempo de mezcla', corto: 'Mezcla',
    pregunta: '¿Cuánto tarda en repartirse lo que entra al tanque, y cuánto lo acorta girar más rápido?',
    controles: ['lrpm', 'imp', 'baff', 'HT'], mas: ['DT', 'CT', 'lT', 'fluid', 'Tf', 'pMu', 'cRho', 'cMuExp'], datos: ['lrpm', 'HT', 'DT'],
    info: function (r) { var m = lastMeas(r.s); return (m ? 'Las sondas midieron <b>' + fT(m.th) + '</b> con este sistema. ' : 'Inyecte el trazador desde el menú del tanque o toque el líquido. ') + diagInfo(r); },
    kpis: function (r) {
      return [
        { etiqueta: nt('t₉₅') + ' de Grenville', valor: r.th95 ? (r.th95 < 60 ? num(r.th95, r.th95 < 10 ? 1 : 0) : num(r.th95 / 60, 1)) : 'sin dato', unidad: r.th95 ? (r.th95 < 60 ? 's' : 'min') : '', nota: r.th95src, alerta: !r.th95 && !r.imp.close && r.baff },
        { etiqueta: nt('t₉₉') + ', al 99 %', valor: r.t99 ? (r.t99 < 60 ? num(r.t99, r.t99 < 10 ? 1 : 0) : num(r.t99 / 60, 1)) : 'sin dato', unidad: r.t99 ? (r.t99 < 60 ? 's' : 'min') : '', nota: 't₉₉ = 1,537 t₉₅' },
        { etiqueta: 'Vueltas para mezclar, ' + nt('N·t₉₅'), valor: r.th95 ? num(r.N * r.th95, 0) : 'sin dato', nota: 'una vuelta del tanque, V/Q: ' + fT(r.tc), alerta: !!r.th95 && r.N * r.th95 > 200 }
      ];
    },
    veredicto: function (r) {
      if (!r.th95) return { alerta: !r.imp.close && r.baff, html: cap1(r.th95src) + ': el libro no da t₉₅ para este sistema. Mídalo con el trazador.' };
      if (r.N * r.th95 > 200) return { alerta: true, html: 'Mezclar pide <b>' + num(r.N * r.th95, 0) + ' vueltas</b> del eje: pasadas las 200 conviene un impulsor para el laminar.' };
      return { alerta: false, html: 'Grenville da <b>' + fT(r.th95) + '</b> para que todo el tanque quede a ±5 %, ' + num(r.N * r.th95, 0) + ' vueltas del eje; al 99 % son ' + fT(r.t99) + '.' };
    },
    prediccion: {
      base: { lrpm: L10(120) }, llevar: { lrpm: L10(240) },
      pregunta: function (rb) { return rb.th95 ? 'A 120 r/min el tanque se mezcla en ' + fT(rb.th95) + ' con ' + fW(rb.Pw) + '. Si la velocidad se dobla, ¿cuánto tarda?' : 'A 120 r/min Grenville no da t₉₅ para este sistema. Si la velocidad se dobla, ¿qué espera del tiempo de mezcla?'; },
      opciones: ['La mitad', 'La octava parte, como crece la potencia', 'La cuarta parte'],
      instruccion: 'Lleve la velocidad a 240 r/min y mire el número de la izquierda.',
      cumple: function (st) { return Math.abs(st.lrpm - L10(240)) < 0.003; },
      correcta: function (rn, rb) { if (!rn.th95 || !rb.th95) return 0; var q = rn.th95 / rb.th95; return q < 0.19 ? 1 : (q < 0.37 ? 2 : 0); },
      explica: function (rn, rb) {
        if (!rn.th95 || !rb.th95) return 'Grenville no da t₉₅ en este régimen; en turbulento, el número de vueltas para mezclar es constante y el tiempo va con 1/N.';
        return 'Con 240 r/min tarda ' + fT(rn.th95) + ', el ' + pct(rn.th95 / rb.th95) + ': en turbulento el número de vueltas para mezclar es constante, así que t₉₅ va con 1/N. La potencia, en cambio, se multiplica por ' + num(rn.Pw / rb.Pw, 1) + ', hasta ' + fW(rn.Pw) + '.';
      }
    },
    figuras: [figTanque({
      titulo: 'El trazador en el tanque', vista: { dye: true, stream: false, parts: true }, autoInj: 1.2,
      repetirTexto: 'Inyectar de nuevo', repetir: function (t) { if (t) t.inject('top'); },
      alMontar: function (t) { MZ.t = t; },
      alt: 'El tanque agitado en corte, con el trazador de fucsina que se reparte desde donde se inyectó, las tres sondas P1, P2 y P3 marcadas y los elementos de líquido que siguen la circulación.'
    }), { titulo: 'La mezcla', alt: 'El tiempo de mezcla.', vistas: [SONDAS_FIG, TH_FIG, CMP_FIG] }],
    calculo: function (r) {
      var g = r.geo, x = Math.cbrt(r.Np) * r.Re;
      return {
        intro: 't₉₅ es el tiempo para que todas las sondas queden a ±5 % del valor final. La correlación de Grenville lo da en turbulento y en la transición, con bafles estándar y turbinas de alta velocidad; el trazador del simulador lo simula para cualquier sistema.',
        pasos: [
          { titulo: 'El régimen de Grenville',
            texto: 'Grenville separa el turbulento de la transición con Nₚ^(1/3)·Re = 6370, y la transición del laminar con 183. Midió con bafles, D/Dₜ entre 1/3 y 1/2 y tanques entre 0,30 y 2,97 m. Sin bafles, con el ancla o con la cinta, el libro no da correlación.',
            ec: 'N_P^{1/3}\\,\\mathrm{Re}',
            num: 'N_P^{1/3}\\,\\mathrm{Re} = ' + kn(r.Np, 3) + '^{1/3} \\times ' + kRe(r.Re) + ' = ' + (x < 1e4 ? kn(x, 0) : kc(x, 2)),
            res: cap1(r.th95src) + '.',
            libro: [C15 + '#sec-mez-tiempo', 'Libro, sección 15.4'] },
          { titulo: 'El tiempo en turbulento',
            texto: 'En turbulento el número de vueltas para mezclar es constante: t₉₅ va con 1/N, y doblar la potencia solo lo acorta un 20 %, 2^(1/3).',
            ec: 't_{95} = \\frac{5{,}20\\,D_t^{1{,}5}H^{0{,}5}}{N_P^{1/3}\\,N D^2}',
            num: r.th95 && x > 6370 ? 't_{95} = \\frac{5{,}20 \\times ' + kn(g.T, 2) + '^{1{,}5} \\times ' + kn(g.H, 2) + '^{0{,}5}}{' + kn(r.Np, 3) + '^{1/3} \\times ' + kn(r.N, 3) + ' \\times ' + kn(g.D, 3) + '^2} = ' + kn(r.th95, 1) + '\\ \\mathrm{s}' : '\\text{no es turbulento en el sentido de Grenville}',
            libro: [C15 + '#eq-mez-grenville', 'Libro, ecuación 15.3'] },
          { titulo: 'El tiempo en la transición',
            texto: 'En la transición Grenville correlaciona el número de Fourier de la mezcla, que lleva la viscosidad; despejado, da el tiempo.',
            ec: 'N_P^{1/3}\\,\\mathrm{Re} = \\frac{183}{\\sqrt{\\mathrm{Fo}_m}} \\qquad \\frac{1}{\\mathrm{Fo}_m} = \\frac{\\rho\\,D_t^{1{,}5}H^{0{,}5}}{\\mu\\,t_{95}}',
            num: r.th95 && x <= 6370 ? 't_{95} = \\frac{183^2\\,D_t^{1{,}5}H^{0{,}5}}{N\\,N_P^{2/3}\\,\\mathrm{Re}\\,D^2} = ' + kn(r.th95, 1) + '\\ \\mathrm{s}' : '\\text{fuera de la transición de Grenville}',
            libro: [C15 + '#eq-mez-transicion', 'Libro, ecuación 15.5'] },
          { titulo: 'El grado de homogeneidad',
            texto: 'La mezcla es de primer orden: las fluctuaciones decaen como una exponencial, y otro grado de homogeneidad sale del mismo t₉₅.',
            ec: 't_z = t_{95}\\,\\frac{\\ln\\left[(100 - z)/100\\right]}{\\ln 0{,}05} \\;\\Rightarrow\\; t_{99} = 1{,}537\\,t_{95}',
            num: r.t99 ? 't_{99} = 1{,}537 \\times ' + kn(r.th95, 1) + ' = ' + kn(r.t99, 1) + '\\ \\mathrm{s}' : '\\text{sin } t_{95}',
            libro: [C15 + '#eq-mez-grado', 'Libro, ecuación 15.2'] },
          { titulo: 'El impulsor y el tamaño',
            texto: 'Con la misma potencia por masa, dos impulsores del mismo diámetro mezclan en el mismo tiempo, aunque uno bombee más; uno más grande, con la misma potencia, sí lo acorta. Cuando mezclar pide más de 200 vueltas, conviene un impulsor para el laminar.',
            ec: 't_{95} \\propto \\varepsilon^{-1/3}\\left(\\frac{D_t}{D}\\right)^{1/3} D_t^{2/3}',
            num: r.th95 ? 'N\\,t_{95} = ' + kn(r.N, 3) + ' \\times ' + kn(r.th95, 1) + ' = ' + kn(r.N * r.th95, 0) + '\\ \\text{vueltas}' : '\\text{sin } t_{95}',
            libro: [C15 + '#eq-mez-costo', 'Libro, ecuación 15.4'] },
          { titulo: 'El trazador simulado',
            texto: 'El trazador se resuelve con volúmenes finitos conservativos en el corte que pasa por el eje, con el flujo del dibujo. Las tres sondas están cerca de la superficie junto a la pared, en el fondo al centro y a media altura; t₉₅ es el instante desde el cual las tres quedan a ±5 %, como en el ensayo de conductividad. La dispersión turbulenta se calibró para que el caso estándar coincida con Grenville: en turbulento el simulado queda a unos 25 % de Grenville y en la transición a unos 35 %. En laminar el ancla y la cinta pliegan el líquido junto a la pared, con unas 250 y 40 vueltas para mezclar, valores del simulador.',
            res: (function () { var m = lastMeas(r.s); return m ? 'Con este sistema las sondas midieron ' + fT(m.th) + (r.th95 ? ', frente a ' + fT(r.th95) + ' de Grenville.' : '.') : 'Todavía no hay una medición con este sistema: inyecte el trazador.'; })(),
            libro: [C15 + '#sec-mez-medir', 'Libro, sección 15.3'] }
        ],
        libro: [[C15 + '#sec-mez-tiempo', 'Sección 15.4, El tiempo de mezcla'], [C15 + '#exm-mez-acido', 'Ejemplo 15.1, el tiempo de reparto del ácido'], [C15 + '#sec-mez-medir', 'Sección 15.3, La medida de una mezcla'], [C15 + '#fig-mez-regimen', 'Figura 15.1, los regímenes de Grenville']]
      };
    }
  };

  /* ================= 4. Los sólidos ================= */
  var SOL_FIG = {
    etiqueta: 'Velocidad', titulo: 'La velocidad que pide el sólido', tipo: 'svg', vista: [400, 440],
    alt: 'Si el sólido flota, la velocidad que pide la turbina contra la densidad del sólido, con Joosten del lado de lo que flota y Zwietering del lado de lo que se hunde; si se hunde, la velocidad de suspensión completa de Zwietering contra el tamaño de partícula para cada impulsor. La línea punteada es la velocidad del agitador.',
    montar: function (svg) { this.g = el('g', {}, svg); },
    poner: function (r, modo, X) {
      var g = this.g; limpiar(g);
      var s = r.s, P = r.P, n0 = s.rpm, flotan = s.rhoS < P.rho - 1, dr = Math.abs(s.rhoS - P.rho), a, cg;
      // sin sólidos en el sistema, el punto es el que tendrían con ellos
      var hip = r.sol || r.imp.close ? r : M.calcular(Object.assign({}, X.estado(), { solids: true }));
      if (flotan && !r.imp.close) {
        // la velocidad que pide el sólido contra su densidad, como la figura de la cáscara del capítulo 14
        var Dc = r.geo.D, dtc = r.geo.dt, Sc = M.zwS(r.imp, r.geo.T / Dc, r.geo.CT), xa = Math.max(600, Math.floor((P.rho - 110) / 10) * 10), xb = Math.ceil((P.rho + 300) / 10) * 10, jo = [], zw = [], ymx = n0;
        var nJ = function (rs) { return 60 * Math.sqrt(0.036 * Math.pow(dtc, -3.65) * Math.pow((P.rho - rs) / P.rho, 0.42) * G / Dc); };
        var nZ = function (rs) { return Sc ? 60 * Sc * Math.pow(P.nu, 0.1) * Math.pow(s.dp / 1000, 0.2) * Math.pow(G * (rs - P.rho) / P.rho, 0.45) * Math.pow(s.X, 0.13) / Math.pow(Dc, 0.85) : null; };
        for (var k = 0; k <= 80; k++) { var rs = xa + (P.rho - xa) * k / 80; jo.push([rs, nJ(Math.min(rs, P.rho))]); }
        for (k = 0; k <= 80; k++) { var rz2 = P.rho + (xb - P.rho) * k / 80, nz = nZ(rz2); if (nz !== null) zw.push([rz2, nz]); }
        jo.concat(zw).forEach(function (p) { ymx = Math.max(ymx, p[1]); });
        a = ejes(g, { x0: 62, x1: 374, y0: 44, y1: 300, xmin: xa, xmax: xb, ymin: 0, ymax: ymx * 1.15, ylab: 'velocidad que pide, r/min', xlab: 'densidad del sólido, kg/m³', ylabX: 4 });
        var fondo = el('rect', { x: 62, y: 44, width: a.X(P.rho) - 62, height: 256, fill: C.zona }); g.insertBefore(fondo, g.firstChild);
        el('line', { x1: a.X(P.rho), x2: a.X(P.rho), y1: 44, y2: 300, stroke: C.tinta, 'stroke-width': 1, 'stroke-dasharray': '3 4' }, g);
        tx(g, a.X(P.rho) + 5, 62, 'el líquido, ' + num(P.rho, 0), 'f-ts f-halo');

        cg = el('g', { 'clip-path': a.clip }, g);
        linea(cg, jo.map(function (p) { return [a.X(p[0]), a.Y(p[1])]; }), { stroke: C.azul, 'stroke-width': 2.8 });
        if (zw.length) linea(cg, zw.map(function (p) { return [a.X(p[0]), a.Y(p[1])]; }), { stroke: C.sec, 'stroke-width': 2 });
        tx(g, 68, 284, 'flota: hundirlo', 'f-v f-azul f-halo'); tx(g, 68, 266, 'Joosten', 'f-ts f-halo');
        if (zw.length) { tx(g, 368, 284, 'se hunde: levantarlo', 'f-v f-halo', 'end'); tx(g, 368, 266, 'Zwietering', 'f-ts f-halo', 'end'); }
        el('line', { x1: 62, x2: 374, y1: a.Y(n0), y2: a.Y(n0), stroke: C.tinta, 'stroke-width': 1.3, 'stroke-dasharray': '6 4' }, g);
        var so2 = hip.sol;
        if (so2 && so2.NJ) { var xq = a.X(s.rhoS), yq = a.Y(so2.NJ * 60); punto(g, xq, yq, 6).setAttribute('fill', hip === r ? C.amarillo : C.blanco); tx(g, xq + (xq > 220 ? -10 : 10), yq - 10, un(s.rhoS, 0, 'kg/m³') + ': ' + rpm(so2.NJ * 60), 'f-v f-halo', xq > 220 ? 'end' : 'start'); }
        parrafo(g, 20, 370, partirTexto((hip === r ? '' : 'El sistema no tiene sólidos: el punto es el que tendrían con «Con sólidos». ') + 'La línea punteada es su agitador, a ' + rpm(n0) + ': por debajo de ella la turbina no alcanza. La turbina en pantalla tiene D/Dₜ = ' + num(dtc, 2) + '; del lado de lo que se hunde, Zwietering con x = ' + un(s.dp, s.dp < 1 ? 2 : 1, 'mm') + ' y X = ' + num(s.X, 1) + '.', 54), 'f-ts', 18);
        return;
      }
      // Nⱼₛ contra el tamaño, cada impulsor con su D/Dₜ típico en el mismo tanque
      var dps = [], d; for (d = -1.3; d <= 1.7001; d += 0.05) dps.push(Math.pow(10, d));
      var curvas = [], nmin = 1e9, nmax = 0;
      M.IMPS.filter(function (m) { return !m.close; }).forEach(function (m) {
        var Dd = m.id === r.imp.id ? r.geo.D : m.dt * r.geo.T, S = M.zwS(m, r.geo.T / Dd, r.geo.CT), pts = [];
        if (!S || dr < 1) return;
        dps.forEach(function (dmm) { var n = 60 * S * Math.pow(P.nu, 0.1) * Math.pow(dmm / 1000, 0.2) * Math.pow(G * dr / P.rho, 0.45) * Math.pow(s.X, 0.13) / Math.pow(Dd, 0.85); pts.push([dmm, n]); nmin = Math.min(nmin, n); nmax = Math.max(nmax, n); });
        curvas.push({ m: m, pts: pts });
      });
      if (!curvas.length) { tx(g, 200, 170, r.imp.close ? 'Ni Zwietering ni Joosten aplican' : 'Sin diferencia de densidad, el sólido', 'f-t', 'middle'); tx(g, 200, 194, r.imp.close ? 'a los impulsores de pared' : 'ni flota ni se hunde', 'f-t', 'middle'); return; }
      nmax = Math.max(nmax, n0); nmin = Math.min(nmin, n0);
      a = ejes(g, { x0: 56, x1: 386, y0: 44, y1: 300, xlog: true, ylog: true, xmin: 0.05, xmax: 50, ymin: nmin / 1.6, ymax: nmax * 1.6, ylab: 'velocidad de suspensión completa, Nⱼₛ, r/min', xlab: 'tamaño de partícula, x, mm' });
      cg = el('g', { 'clip-path': a.clip }, g);
      var labs = [];
      curvas.forEach(function (cv) { var cur = cv.m.id === r.imp.id; linea(cg, cv.pts.map(function (p) { return [a.X(p[0]), a.Y(p[1])]; }), { stroke: cur ? C.azul : C.eje, 'stroke-width': cur ? 2.8 : 1.4 }); var lp = cv.pts[4]; labs.push({ y: a.Y(lp[1]) - 6, t: cv.m.short, cls: cur ? 'f-v f-azul' : 'f-ts' }); });
      separar(labs, 16, 60, 296).forEach(function (l) { tx(g, 62, l.y, l.t, l.cls + ' f-halo'); });
      el('line', { x1: 56, x2: 386, y1: a.Y(n0), y2: a.Y(n0), stroke: C.tinta, 'stroke-width': 1.3, 'stroke-dasharray': '6 4' }, g);
      var sj = hip.sol;
      if (sj && sj.Njs) { punto(g, a.X(s.dp), a.Y(sj.Njs * 60), 6).setAttribute('fill', hip === r ? C.amarillo : C.blanco); tx(g, a.X(s.dp) + 10, a.Y(sj.Njs * 60) + 18, 'Nⱼₛ ' + rpm(sj.Njs * 60), 'f-v f-halo'); }
      parrafo(g, 20, 370, partirTexto((hip === r ? '' : 'El sistema no tiene sólidos: el punto es el que tendrían. ') + 'Cada impulsor con su D/Dₜ típico en el mismo tanque; ρₚ = ' + un(s.rhoS, 0, 'kg/m³') + ', X = ' + num(s.X, 1) + '. La línea punteada es su agitador, a ' + rpm(n0) + ': por encima de ella, los sólidos de ese tamaño se quedan en el fondo.', 54), 'f-ts', 18);
    }
  };
  var STABLA_FIG = {
    etiqueta: 'Tabla de S', titulo: 'La constante S de Zwietering', tipo: 'html', vista: [400, 440],
    alt: 'La tabla de la constante S de Zwietering del capítulo 14 para la Rushton, la hélice, la turbina de palas inclinadas y el hidrofoil, con el valor que toma el tanque en pantalla.',
    montar: function (div) { this.d = document.createElement('div'); this.d.className = 'ag-html'; div.appendChild(this.d); },
    poner: function (r) {
      var cur = r.imp, Sx = M.zwS(cur, r.geo.T / r.geo.D, r.geo.CT), fuera = M.zwFuera(cur, r.geo.T / r.geo.D, r.geo.CT);
      var filas = [['rushton', 'Rushton', '1/2 · 1/3 · 1/4', '1/4', '4,1 · 7,5 · 11,5', 'plano'], ['helice', 'Hélice', '1/3 · 1/4', '1/4', '6,5 · 8,5', 'plano'], ['pbt', 'Palas inclinadas, palas de D/4', '1/3', '1/4 · 1/6 · 1/8', '4,4 · 4,1 · 3,7', 'abombado'], ['pbt', 'Palas inclinadas, palas de D/3,5', '1/2', '1/4 · 1/6 · 1/8', '5,2 · 4,2 · 3,7', 'abombado'], ['hidro', 'Hidrofoil A‑310', '1/2', '1/4', '7,1', 'abombado']];
      this.d.innerHTML = '<table class="ag-tabla ag-corta"><tr><th>Impulsor</th><th>D/Dₜ</th><th>C/Dₜ</th><th>S</th><th>Fondo</th></tr>' + filas.map(function (z) { return '<tr' + (z[0] === cur.id ? ' class="on"' : '') + '><td style="white-space:normal">' + z[1] + '</td><td>' + z[2] + '</td><td>' + z[3] + '</td><td>' + z[4] + '</td><td>' + z[5] + '</td></tr>'; }).join('') + '</table>' +
        '<p class="ag-nota">' + (Sx ? 'Este tanque, con Dₜ/D = ' + num(r.geo.T / r.geo.D, 2) + ' y C/Dₜ = ' + num(r.geo.CT, 3) + ', toma <b>S = ' + num(Sx, 2) + '</b>' + (fuera ? ', el del borde de la tabla, porque cae fuera de ella, sin corrección.' : ', interpolado en la tabla.') : 'La tabla no trae este impulsor.') +
        ' Los fondos planos son los de los tanques de Zwietering; con fondo plano, la velocidad de los impulsores medidos con fondo abombado sube entre 10 y 20 %.</p>';
    }
  };
  var SOLIDOS = {
    id: 'solidos', titulo: 'Los sólidos', corto: 'Sólidos',
    pregunta: '¿A qué velocidad la turbina hunde lo que flota, o levanta del fondo lo que se hunde?',
    controles: ['solids', 'lrpm', 'DT', 'rhoS'], mas: ['ldp', 'X', 'CT', 'fondo', 'imp', 'HT', 'lT', 'fluid', 'Tf'], datos: ['lrpm', 'DT', 'rhoS', 'ldp'],
    info: function (r) { return (r.sol ? 'Δρ = ' + un(r.s.rhoS - r.P.rho, 0, 'kg/m³') + (r.sol.float ? ': el sólido flota.' : ': el sólido se hunde.') + ' ' : '') + diagInfo(r); },
    kpis: function (r) {
      var so = r.sol;
      if (!so) return [{ etiqueta: 'Sólidos', valor: 'sin sólidos', nota: 'escoja «Con sólidos»' }, { etiqueta: 'Potencia al eje', valor: fW(r.Pw).split(NB)[0], unidad: fW(r.Pw).split(NB)[1] }, { etiqueta: 'Reynolds', valor: fRe(r.Re), nota: 'régimen ' + regTxt(r) }];
      if (so.NJ) return [
        { etiqueta: 'Arrastre, N/N de Joosten', valor: num(so.ratio, 2), nota: 'lo que flota, desde la superficie', alerta: so.ratio < 1 },
        { etiqueta: 'Velocidad que lo hunde', valor: fRPM(so.NJ * 60), unidad: 'r/min', nota: 'Fr = ' + num(so.FrJ, 3) + ' de Joosten' },
        { etiqueta: 'Potencia a esa velocidad', valor: fW(so.Pjs).split(NB)[0], unidad: fW(so.Pjs).split(NB)[1], nota: 'hoy toma ' + fW(r.Pw) }
      ];
      if (so.Njs) return [
        { etiqueta: 'Suspensión, N/Nⱼₛ', valor: num(so.ratio, 2), nota: 'el margen usual, entre 1,2 y 1,5', alerta: so.ratio < 1 },
        { etiqueta: 'Suspensión completa, Nⱼₛ', valor: fRPM(so.Njs * 60), unidad: 'r/min', nota: 'S = ' + num(so.S, 2) + ' de Zwietering' },
        { etiqueta: 'Potencia en Nⱼₛ', valor: fW(so.Pjs).split(NB)[0], unidad: fW(so.Pjs).split(NB)[1], nota: 'hoy toma ' + fW(r.Pw) }
      ];
      return [{ etiqueta: 'Sólidos', valor: 'sin correlación', nota: r.imp.close ? 'impulsor de pared' : 'sin diferencia de densidad' }, { etiqueta: 'Velocidad terminal', valor: num(so.vt * 1000, 2), unidad: 'mm/s' }, { etiqueta: 'Potencia al eje', valor: fW(r.Pw).split(NB)[0], unidad: fW(r.Pw).split(NB)[1] }];
    },
    veredicto: function (r) {
      var so = r.sol;
      if (!so) return { alerta: false, html: 'El sistema no tiene sólidos: escoja «Con sólidos» para ver la velocidad que piden.' };
      if (so.NJ) return so.ratio < 1 ? { alerta: true, html: 'Lo que flota se queda arriba: la turbina gira a ' + rpm(r.s.rpm) + ' y Joosten pide <b>' + rpm(so.NJ * 60) + '</b> para hundirlo.' } : { alerta: false, html: 'La turbina hunde lo que flota: va a <b>' + num(so.ratio, 2) + '</b> veces la velocidad de Joosten, que midió con un solo bafle parcial; con cuatro bafles hay que ensayarlo.' };
      if (so.Njs) return so.ratio < 1 ? { alerta: true, html: 'Parte de los sólidos se queda quieta en el fondo: la turbina gira a ' + rpm(r.s.rpm) + ' y Zwietering pide <b>' + rpm(so.Njs * 60) + '</b>.' } : { alerta: false, html: 'Ningún sólido queda quieto en el fondo más de uno o dos segundos: la turbina va a <b>' + num(so.ratio, 2) + '</b> veces Nⱼₛ.' };
      return { alerta: false, html: r.imp.close ? 'Ni Zwietering ni Joosten aplican a los impulsores de pared.' : 'Sin diferencia de densidad el sólido ni flota ni se hunde.' };
    },
    prediccion: {
      base: { solids: true, DT: 0.333 }, llevar: { solids: true, DT: 0.5 },
      pregunta: function (rb) { var so = rb.sol; return so && so.NJ ? 'Con D/Dₜ = 0,333 Joosten pide ' + rpm(so.NJ * 60) + ' para hundir lo que flota. Con una turbina de D/Dₜ = 0,5, ¿qué velocidad pide?' : (so && so.Njs ? 'Con D/Dₜ = 0,333 Zwietering pide ' + rpm(so.Njs * 60) + ' para levantar los sólidos. Con una turbina de D/Dₜ = 0,5, ¿qué velocidad pide?' : 'Con este sistema no hay una velocidad que pida el sólido. Si la turbina crece a D/Dₜ = 0,5, ¿qué espera?'); },
      opciones: ['Más', 'Menos', 'La misma'],
      instruccion: 'Lleve el diámetro del impulsor a D/Dₜ = 0,5 y mire el número del centro.',
      cumple: function (st) { return st.solids && Math.abs(st.DT - 0.5) < 0.0006; },
      correcta: function (rn, rb) { var a = rb.sol && (rb.sol.NJ || rb.sol.Njs), b = rn.sol && (rn.sol.NJ || rn.sol.Njs); if (!a || !b) return 2; var q = b / a; return q < 0.97 ? 1 : (q > 1.03 ? 0 : 2); },
      explica: function (rn, rb) {
        var so = rn.sol, sb = rb.sol;
        if (!so || !(so.NJ || so.Njs)) return rb.imp.close ? 'El ancla y la cinta fijan su diámetro, y ni Zwietering ni Joosten les aplican.' : 'Sin una correlación para este sólido, la velocidad no cambia en el simulador.';
        if (so.NJ) return 'Con D/Dₜ = 0,5 Joosten pide ' + rpm(so.NJ * 60) + ': el Froude que pide baja con (D/Dₜ)^−3,65, así que una turbina más grande hunde lo que flota mucho más despacio. La potencia a esa velocidad es ' + fW(so.Pjs) + ', contra ' + fW(sb.Pjs) + ' con la turbina chica.';
        return 'Con D/Dₜ = 0,5 Zwietering pide ' + rpm(so.Njs * 60) + ': Nⱼₛ va con D^−0,85 y la tabla de S cambia con Dₜ/D. La potencia en Nⱼₛ es ' + fW(so.Pjs) + ', contra ' + fW(sb.Pjs) + ' con la turbina chica.';
      }
    },
    figuras: [figTanque({
      titulo: 'Los sólidos en el tanque', vista: { sol: true, stream: false, parts: true, dye: true },
      repetirTexto: 'Reiniciar los sólidos', repetir: function (t) { if (t) t.reset(); },
      alt: 'El tanque agitado en corte, con los sólidos en café: los oscuros siguen quietos en la superficie o en el fondo, y los claros los mueve el líquido, cuanto más cerca está el agitador de la velocidad que piden.'
    }), { titulo: 'Lo que pide', alt: 'La velocidad que pide el sólido.', vistas: [SOL_FIG, STABLA_FIG] }],
    calculo: function (r) {
      var s = r.s, P = r.P, so = r.sol, vt = M.settling(s.dp / 1000, s.rhoS, P.rho, P.mu), Rep = P.rho * vt * s.dp / 1000 / P.mu, flota = s.rhoS < P.rho;
      var Sx = M.zwS(r.imp, r.geo.T / r.geo.D, r.geo.CT);
      return {
        intro: 'Lo que se hunde hay que levantarlo del fondo, y para eso está la correlación de Zwietering; lo que flota hay que hundirlo desde la superficie, y para eso manda el número de Froude, con la correlación de Joosten.',
        pasos: [
          { titulo: 'La velocidad terminal',
            texto: 'Una partícula sube o baja en el líquido quieto con su velocidad terminal, que sale del coeficiente de arrastre de Turton y Levenspiel resuelto para el Reynolds de la partícula. ' + (flota ? 'Este sólido es más liviano que el líquido: sube.' : 'Este sólido es más denso que el líquido: baja.'),
            ec: '\\begin{gathered} C_D = \\frac{24}{\\mathrm{Re}_p}\\left(1 + 0{,}173\\,\\mathrm{Re}_p^{0{,}657}\\right) \\\\ + \\frac{0{,}413}{1 + 16\\,300\\,\\mathrm{Re}_p^{-1{,}09}} \\\\ v_t = \\sqrt{\\frac{4\\,x\\,|\\rho_p - \\rho|\\,g}{3\\,\\rho\\,C_D}} \\end{gathered}',
            num: 'x = ' + kn(s.dp, s.dp < 1 ? 2 : 1) + '\\ \\mathrm{mm} \\qquad \\Delta\\rho = ' + kn(s.rhoS - P.rho, 1) + '\\ \\mathrm{kg/m^3} \\\\ v_t = ' + kn(vt * 1000, vt < 0.01 ? 2 : 1) + '\\ \\mathrm{mm/s} \\qquad \\mathrm{Re}_p = ' + kn(Rep, Rep < 10 ? 2 : 0),
            fuente: 'La correlación es la del capítulo 16; el capítulo 14 la usa para la cáscara.', libro: [C14 + '#eq-agi-arrastre', 'Libro, ecuación 14.14'] },
          { titulo: 'Lo que se hunde: Zwietering',
            texto: 'Nⱼₛ es la velocidad a la que ninguna partícula queda quieta en el fondo más de uno o dos segundos. Mandan la diferencia de densidad y el diámetro del impulsor, con exponente −0,85; la carga pesa poco. S sale de la tabla del capítulo 14 según el impulsor, Dₜ/D y C/Dₜ. Más allá de Nⱼₛ, agitar más rinde poco: la nube de sólidos sube, pero la transferencia casi no mejora.',
            ec: 'N_{js} = S\\,\\nu^{0{,}1}\\left(\\frac{g\\,\\Delta\\rho}{\\rho}\\right)^{0{,}45} X^{0{,}13}\\,x^{0{,}2}\\,D^{-0{,}85}',
            num: so && so.Njs ? 'N_{js} = ' + kn(so.S, 2) + ' \\times (' + kc(P.nu, 3) + ')^{0{,}1} \\\\ \\times \\left(\\frac{9{,}81 \\times ' + kn(so.drho, 1) + '}{' + kn(P.rho, 1) + '}\\right)^{0{,}45} \\\\ \\times ' + kn(s.X, 1) + '^{0{,}13} \\times ' + kn(s.dp / 1000, 4) + '^{0{,}2} \\times ' + kn(r.geo.D, 3) + '^{-0{,}85} \\\\ = ' + kn(so.Njs, 3) + '\\ \\mathrm{r/s} = ' + kn(so.Njs * 60, 0) + '\\ \\mathrm{r/min}' : (flota ? '\\text{el sólido flota: Zwietering no aplica}' : '\\text{sin } S \\text{ para este impulsor}') + (Sx ? '\\qquad S = ' + kn(Sx, 2) : ''),
            fuente: 'X es 100 veces la masa de sólido sobre la de líquido. La tabla de S es la de la segunda vista de la figura.', libro: [C14 + '#eq-agi-zw', 'Libro, ecuación 14.8'] },
          { titulo: 'Lo que flota: Joosten',
            texto: 'Lo que flota no se levanta del fondo: se arrastra desde la superficie, y para eso manda el número de Froude. La correlación de Joosten da el que hace falta, sin término para el tamaño ni para la carga. Joosten midió con una turbina de palas inclinadas que bombea hacia abajo y un solo bafle parcial que deja un vórtice; con cuatro bafles de pared el vórtice es menor y lo que flota puede pedir más velocidad.',
            ec: '\\mathrm{Fr} = \\frac{N^2 D}{g} = 0{,}036\\left(\\frac{D}{D_t}\\right)^{-3{,}65}\\left(\\frac{\\rho - \\rho_p}{\\rho}\\right)^{0{,}42}',
            num: so && so.NJ ? '\\mathrm{Fr} = 0{,}036 \\times ' + kn(r.geo.dt, 3) + '^{-3{,}65} \\times \\left(\\frac{' + kn(-so.drho, 1) + '}{' + kn(P.rho, 1) + '}\\right)^{0{,}42} = ' + kn(so.FrJ, 3) + ' \\\\ N = \\sqrt{\\frac{' + kn(so.FrJ, 3) + ' \\times 9{,}81}{' + kn(r.geo.D, 3) + '}} = ' + kn(so.NJ, 3) + '\\ \\mathrm{r/s} = ' + kn(so.NJ * 60, 0) + '\\ \\mathrm{r/min}' : '\\text{el sólido no flota, o el impulsor es de pared}',
            res: 'El Froude de su agitador es ' + num(r.Fr, 3) + '.',
            libro: [C14 + '#eq-agi-joosten', 'Libro, ecuación 14.9'] },
          { titulo: 'El margen y la potencia',
            texto: 'Con lo que se hunde se trabaja con un margen entre 1,2 y 1,5 Nⱼₛ: con H = Dₜ, a 1,5 Nⱼₛ la nube de sólidos pasa del 95 % de la altura. La potencia a la velocidad que pide el sólido sale del número de potencia de la curva a ese Reynolds.',
            ec: 'P = N_P\\,\\rho N^3 D^5',
            num: so && (so.Njs || so.NJ) ? '\\frac{N}{N_{\\text{pide}}} = \\frac{' + kn(r.N, 3) + '}{' + kn(so.Njs || so.NJ, 3) + '} = ' + kn(so.ratio, 2) + ' \\qquad P_{\\text{pide}} = ' + kW(so.Pjs) : '\\text{sin velocidad que pida el sólido}',
            res: so && so.Njs ? 'El margen va entre ' + rpm(so.Njs * 72) + ' y ' + rpm(so.Njs * 90) + '.' : '',
            fuente: 'El margen es del simulador: el libro deja la velocidad de operación a los ensayos y da la altura de la nube.', libro: [C14 + '#sec-agi-constante-s', 'Libro, sección 14.12.7'] }
        ],
        libro: [[C14 + '#sec-agi-solidos', 'Sección 14.6, Sólidos en suspensión'], [C14 + '#tbl-agi-s', 'Tabla 14.7, la constante S'], [C14 + '#exm-agi-cascara', 'Ejemplo 14.3, la incorporación de la cáscara del caso'], [C14 + '#fig-agi-cascara', 'Figura 14.4, lo que pide la cáscara según su densidad']]
      };
    }
  };

  /* ================= 5. Las gotas ================= */
  var D32_FIG = {
    titulo: 'El tamaño de las gotas', tipo: 'svg', vista: [440, 440], ancha: true,
    alt: 'El diámetro de Sauter de las gotas contra la velocidad, en escala logarítmica, con las correlaciones de Chen y Middleman, de McCabe y de Gnanasundaram, la escala de Kolmogorov media y el punto del sistema en pantalla.',
    montar: function (svg) { this.g = el('g', {}, svg); },
    poner: function (r, modo, X) {
      var g = this.g; limpiar(g);
      var hip = r.drops || r.imp.close ? null : M.calcular(Object.assign({}, X.estado(), { gotas: true }));
      var dq = (hip || r).drops, n0 = r.s.rpm;
      if (!dq) { tx(g, 220, 170, 'El libro no da el tamaño de las gotas', 'f-t', 'middle'); tx(g, 220, 194, 'con impulsores de pared', 'f-t', 'middle'); return; }
      var st = Object.assign({}, X.estado(), { gotas: true }), lo = n0 / 3, hi = n0 * 3, pc = [], pm = [], pg = [], pk = [], dmn = 1e9, dmx = 0;
      for (var k = 0; k <= 60; k++) {
        var n = lo * Math.pow(hi / lo, k / 60), rr = conRpm(st, n); if (!rr.drops) continue;
        pc.push([n, rr.drops.d32 * 1e6]); pm.push([n, rr.drops.d32M * 1e6]); pg.push([n, rr.drops.d32G * 1e6]); pk.push([n, rr.etaK * 1e6]);
        [rr.drops.d32, rr.drops.d32M, rr.etaK].forEach(function (v) { dmn = Math.min(dmn, v * 1e6); dmx = Math.max(dmx, v * 1e6); });
      }
      var a = ejes(g, { x0: 58, x1: 426, y0: 44, y1: 300, xlog: true, ylog: true, xmin: lo, xmax: hi, ymin: dmn / 1.8, ymax: dmx * 1.8, ylab: 'diámetro de Sauter de las gotas, d₃₂, µm', xlab: 'velocidad del agitador, r/min' });
      var cg = el('g', { 'clip-path': a.clip }, g), P = function (pts) { return pts.map(function (p) { return [a.X(p[0]), a.Y(p[1])]; }); };
      linea(cg, P(pk), { stroke: C.guia, 'stroke-width': 1.6, 'stroke-dasharray': '3 3' });
      linea(cg, P(pm), { stroke: C.eje, 'stroke-width': 1.6 });
      linea(cg, P(pg), { stroke: C.eje, 'stroke-width': 1.6, 'stroke-dasharray': '7 4' });
      linea(cg, P(pc), { stroke: C.azul, 'stroke-width': 2.6 });
      var xl = lo * Math.pow(hi / lo, 0.08), labs = [[pc, 'Chen y Middleman', 'f-v f-azul'], [pm, 'McCabe', 'f-ts'], [pg, 'Gnanasundaram', 'f-ts'], [pk, 'escala de Kolmogorov', 'f-ts']].map(function (q) {
        var p = q[0].reduce(function (b, x) { return Math.abs(L10(x[0] / xl)) < Math.abs(L10(b[0] / xl)) ? x : b; }); return { y: entre(a.Y(p[1]), 60, 296) - 6, t: q[1], cls: q[2] }; });
      separar(labs, 16, 60, 296).forEach(function (l) { tx(g, a.X(xl) + 2, l.y, l.t, l.cls + ' f-halo'); });
      punto(g, a.X(n0), a.Y(dq.d32 * 1e6), 6).setAttribute('fill', hip ? C.blanco : C.amarillo); tx(g, a.X(n0) + 10, a.Y(dq.d32 * 1e6) - 9, um(dq.d32), 'f-v f-halo');
      parrafo(g, 20, 370, partirTexto((hip ? 'Sin gotas en el sistema: así saldrían con φ = ' + num(r.s.phi, 3) + ' y σ = ' + un(r.s.sig, 1, 'mN/m') + '. ' : '') + 'La gota va con N^−1,2, porque el Weber va con N².' + (r.imp.id === 'rushton' ? '' : ' Con otro impulsor, × (5,75/Nₚ)^(2/5) = ' + num(dq.fNp, 2) + '.'), 62), 'f-ts', 18);
    }
  };
  var VALIDEZ_FIG = {
    titulo: 'Lo que pide la correlación', tipo: 'svg', vista: [400, 440],
    alt: 'Las condiciones en que vale la correlación de las gotas, cada una con su marca de si se cumple, y los tamaños que dan las tres correlaciones.',
    montar: function (svg) { this.g = el('g', {}, svg); },
    poner: function (r, modo, X) {
      var g = this.g; limpiar(g);
      if (!r.drops && !r.imp.close) r = M.calcular(Object.assign({}, X.estado(), { gotas: true }));
      var dq = r.drops;
      if (!dq) { tx(g, 200, 180, 'Sin gotas con un impulsor de pared', 'f-t', 'middle'); return; }
      if (!X.R().drops) tx(g, 20, 430, 'Sin gotas en el sistema: así saldrían.', 'f-ts');
      var conds = [['Turbulento, Re > 10⁴', r.Re > 1e4, 'Re = ' + fRe(r.Re)], ['Gotas más grandes que λK', dq.d32 > r.etaK, um(dq.d32) + ' frente a ' + um(r.etaK)], ['Gotas más pequeñas que el impulsor', dq.d32 < r.geo.D, 'D = ' + fL(r.geo.D)], ['Fracción dispersa hasta 0,3', dq.phi <= 0.3, 'φ = ' + num(dq.phi, 3)]];
      tx(g, 20, 26, 'la correlación de Chen y Middleman vale si', 'f-t');
      conds.forEach(function (c, i) {
        var y = 58 + i * 44;
        el('circle', { cx: 32, cy: y - 5, r: 10, fill: c[1] ? C.tinta : C.blanco, stroke: c[1] ? C.tinta : C.alerta, 'stroke-width': 2 }, g);
        el('path', { d: c[1] ? 'M26 ' + (y - 5) + 'l4 4 7 -8' : 'M28 ' + (y - 9) + 'l8 8M36 ' + (y - 9) + 'l-8 8', fill: 'none', stroke: c[1] ? C.blanco : C.alerta, 'stroke-width': 2.2, 'stroke-linecap': 'round' }, g);
        tx(g, 52, y, c[0], c[1] ? 'f-v' : 'f-v f-alerta'); tx(g, 52, y + 18, c[2], 'f-ts');
      });
      var y0 = 250;
      tx(g, 20, y0, 'd₃₂ con las tres correlaciones', 'f-t');
      [['Chen y Middleman', dq.d32], ['McCabe', dq.d32M], ['Gnanasundaram', dq.d32G]].forEach(function (q, i) { tx(g, 20, y0 + 26 + i * 22, q[0], 'f-ts'); tx(g, 380, y0 + 26 + i * 22, um(q[1]), 'f-v', 'end'); });
      parrafo(g, 20, y0 + 104, partirTexto('Pide además un sistema que no coalesce, como el aceite con Tween 80 del Laboratorio 2.', 54), 'f-ts', 18);
    }
  };
  var GOTAS = {
    id: 'gotas', titulo: 'Las gotas', corto: 'Gotas',
    pregunta: '¿De qué tamaño salen las gotas de una emulsión, y en qué condiciones vale el número?',
    controles: ['gotas', 'lrpm', 'phi', 'sig'], mas: ['imp', 'DT', 'lT', 'baff', 'fluid', 'Tf'], datos: ['lrpm', 'phi', 'sig'],
    info: function (r) { return 'El vaso del Laboratorio 2 está en «Casos», con sus dos impulsores. ' + diagInfo(r); },
    kpis: function (r) {
      var dq = r.drops;
      return [
        { etiqueta: 'Gotas, ' + nt('d₃₂'), valor: dq ? num(dq.d32 * 1e6, dq.d32 * 1e6 < 10 ? 1 : 0) : 'sin gotas', unidad: dq ? 'µm' : '', nota: dq ? 'Chen y Middleman' : (r.imp.close ? 'impulsor de pared' : 'escoja «Con gotas»'), alerta: !!dq && (dq.d32 < r.etaK || r.Re < 1e4) },
        { etiqueta: 'Weber, ' + nt('ρN²D³/σ'), valor: dq ? num(dq.We, dq.We < 100 ? 1 : 0) : 'sin dato', nota: dq ? 'σ = ' + un(r.s.sig, 1, 'mN/m') : '' },
        { etiqueta: 'Escala de Kolmogorov', valor: num(r.etaK * 1e6, 0), unidad: 'µm', nota: 'media; ' + um(r.etaKmin) + ' junto al impulsor' }
      ];
    },
    veredicto: function (r) {
      var dq = r.drops;
      if (!dq) return { alerta: false, html: r.imp.close ? 'El libro no da el tamaño de las gotas con impulsores de pared.' : 'El sistema no tiene gotas: escoja «Con gotas» o cargue el vaso del Laboratorio 2.' };
      if (r.Re < 1e4) return { alerta: true, html: 'Las gotas salen de <b>' + um(dq.d32) + '</b>, pero con Re = ' + fRe(r.Re) + ' la correlación se extrapola: vale en turbulento.' };
      if (dq.d32 < r.etaK) return { alerta: true, html: 'Las gotas de <b>' + um(dq.d32) + '</b> quedan por debajo de la escala de Kolmogorov, ' + um(r.etaK) + ': es una extrapolación, y manda lo que mida el Mastersizer.' };
      return { alerta: false, html: 'Las gotas salen de <b>' + um(dq.d32) + '</b>, dentro del intervalo de la correlación.' };
    },
    prediccion: {
      base: { gotas: true, sig: 6 }, llevar: { gotas: true, sig: 3 },
      pregunta: function (rb) { return rb.drops ? 'Con 6 mN/m las gotas salen de ' + um(rb.drops.d32) + '. Si más Tween 80 baja la tensión interfacial a 3 mN/m, ¿de qué tamaño salen?' : 'Con un impulsor de pared el libro no da las gotas. Si la tensión interfacial baja a la mitad, ¿qué espera?'; },
      opciones: ['La mitad', 'Más pequeñas, pero no la mitad', 'Del mismo tamaño'],
      instruccion: 'Lleve la tensión interfacial a 3 mN/m y mire el número de la izquierda.',
      cumple: function (st) { return st.gotas && Math.abs(st.sig - 3) < 0.01; },
      correcta: function (rn, rb) { if (!rn.drops || !rb.drops) return 1; var q = rn.drops.d32 / rb.drops.d32; return Math.abs(q - 0.5) < 0.03 ? 0 : (q < 0.97 ? 1 : 2); },
      explica: function (rn, rb) { if (!rn.drops || !rb.drops) return 'Con el ancla o la cinta el simulador no calcula gotas.'; return 'Salen de ' + um(rn.drops.d32) + ', el ' + pct(rn.drops.d32 / rb.drops.d32) + ': el Weber va con 1/σ y la gota con We^−0,6, así que la mitad de la tensión las deja en 2^−0,6 = 0,66 de su tamaño.'; }
    },
    figuras: [D32_FIG, VALIDEZ_FIG],
    calculo: function (r) {
      var dq = r.drops, g = r.geo, P = r.P;
      return {
        intro: 'La potencia que entra termina en remolinos cada vez más pequeños, y los de la escala de Kolmogorov fijan el piso de lo que se puede romper. Las gotas salen del número de Weber, con tres correlaciones que difieren en un cuarto entre sí.',
        pasos: [
          { titulo: 'La escala de Kolmogorov',
            texto: 'El tamaño de los remolinos más pequeños depende de la viscosidad cinemática y de la potencia por unidad de masa. La disipación no es pareja: la mejor estimación del máximo es la del volumen que barre el impulsor, Nₚ·N³·D². En los tanques agitados la escala suele quedar entre 10 y 30 µm.',
            ec: '\\lambda_K = \\left(\\frac{\\nu^3}{\\varepsilon}\\right)^{1/4} \\qquad \\varepsilon = \\frac{P}{\\rho V}',
            num: '\\varepsilon = ' + kn(r.eps, r.eps < 0.1 ? 4 : 3) + '\\ \\mathrm{W/kg} \\qquad \\lambda_K = \\left(\\frac{(' + kc(P.nu, 3) + ')^3}{' + kn(r.eps, 4) + '}\\right)^{1/4} = ' + kn(r.etaK * 1e6, 0) + '\\ \\mathrm{\\mu m} \\\\ \\varepsilon_{\\text{máx}} = N_P N^3 D^2 = ' + kn(r.epsMax, 2) + '\\ \\mathrm{W/kg} \\;\\Rightarrow\\; \\lambda_K = ' + kn(r.etaKmin * 1e6, 0) + '\\ \\mathrm{\\mu m}',
            libro: [C14 + '#eq-agi-kolmogorov', 'Libro, ecuación 14.7'] },
          { titulo: 'El Weber',
            texto: 'El Weber compara la inercia del líquido que golpea la gota con la tensión interfacial que la mantiene entera. Con la fase continua como líquido del tanque:',
            ec: '\\mathrm{We} = \\frac{\\rho_c N^2 D^3}{\\sigma}',
            num: dq ? '\\mathrm{We} = \\frac{' + kn(P.rho, 1) + ' \\times ' + kn(r.N, 3) + '^2 \\times ' + kn(g.D, 4) + '^3}{' + kn(dq.sig, 4) + '} = ' + kn(dq.We, dq.We < 100 ? 1 : 0) : '\\text{sin gotas}',
            libro: [C14 + '#eq-agi-gota', 'Libro, ecuación 14.11'] },
          { titulo: 'Las gotas de Chen y Middleman',
            texto: 'El libro usa las constantes de Chen y Middleman con la corrección de Doulah, porque es la única de las tres correlaciones que dice su intervalo. Son de la Rushton; con otro impulsor se multiplican por (5,75/Nₚ)^(2/5).',
            ec: '\\frac{d_{32}}{D} = c_1\\,(1 + c_2\\,\\alpha_d)\\,\\mathrm{We}^{-0{,}6} \\qquad c_1 = 0{,}053,\\ c_2 = 3',
            num: dq ? 'd_{32} = 0{,}053 \\times (1 + 3 \\times ' + kn(dq.phi, 3) + ') \\\\ \\times ' + kn(dq.We, 0) + '^{-0{,}6}' + (dq.fNp !== 1 ? ' \\\\ \\times ' + kn(dq.fNp, 3) : '') + ' \\times ' + kn(g.D, 4) + ' \\\\ = ' + kn(dq.d32 * 1e6, 1) + '\\ \\mathrm{\\mu m}' : '\\text{sin gotas}',
            libro: [C14 + '#exm-agi-gotas', 'Libro, ejemplo 14.5'] },
          { titulo: 'Otras dos correlaciones',
            texto: 'McCabe usa las constantes 0,058 y 5,4; Gnanasundaram y colaboradores corrigen la fracción dispersa con una exponencial y cambian de forma en We = 10 000. Una predicción absoluta del tamaño de las gotas casi nunca es posible: con datos del sistema real, las correlaciones sirven para los cambios relativos.',
            ec: '\\frac{d_{32}}{D} = \\begin{cases} 0{,}052\\,\\mathrm{We}^{-0{,}6}\\,e^{4\\alpha_d} & \\mathrm{We} < 10\\,000 \\\\ 0{,}39\\,\\mathrm{We}^{-0{,}6} & \\mathrm{We} > 10\\,000 \\end{cases}',
            num: dq ? 'd_{32,\\text{McCabe}} = ' + kn(dq.d32M * 1e6, 1) + '\\ \\mathrm{\\mu m} \\qquad d_{32,\\text{Gnanasundaram}} = ' + kn(dq.d32G * 1e6, 1) + '\\ \\mathrm{\\mu m}' : '\\text{sin gotas}',
            libro: [C14 + '#eq-agi-seader', 'Libro, ecuación 14.17'] },
          { titulo: 'El intervalo',
            texto: 'La correlación vale en turbulento, con gotas poco viscosas entre la escala de Kolmogorov y el impulsor, en un sistema que no coalesce y con una fracción dispersa de hasta 0,3, que confirmaron Brown y Pitt. Para un sistema que coalesce, Leng y Calabrese no la recomiendan y hay que medir. La tensión interfacial del aceite con Tween 80 del laboratorio, 6 mN/m, es un valor supuesto: mídala.',
            res: dq ? (dq.d32 > r.etaK && r.Re > 1e4 && dq.d32 < g.D && dq.phi <= 0.3 ? 'El sistema en pantalla cumple las cuatro condiciones.' : 'El sistema en pantalla no cumple todas las condiciones: el número es una extrapolación, y en el laboratorio manda el Mastersizer.') : 'Sin gotas.',
            libro: [C14 + '#sec-agi-gotas', 'Libro, sección 14.8'] }
        ],
        libro: [[C14 + '#sec-agi-gotas', 'Sección 14.8, Gotas'], [C14 + '#exm-agi-gotas', 'Ejemplo 14.5, gotas de ciclohexano en agua'], [C14 + '#eq-agi-kolmogorov', 'Ecuación 14.7, la escala de Kolmogorov']]
      };
    }
  };

  /* ================= 6. El gas ================= */
  var MAPA_FIG = {
    titulo: 'El mapa del gas', tipo: 'svg', vista: [440, 440], ancha: true,
    alt: 'El mapa de régimen del gas para la Rushton: el número de flujo de gas contra el Froude, con la frontera de la inundación de Smith y la de la dispersión completa de Nienow, las zonas inundado, cargado y disperso, la franja de Froude bajo y el punto del sistema.',
    montar: function (svg) { this.g = el('g', {}, svg); },
    poner: function (r, modo, X) {
      var g = this.g; limpiar(g);
      var hip = r.gas || r.imp.close ? null : M.calcular(Object.assign({}, X.estado(), { gas: true }));
      var dT = r.geo.D / r.geo.T, gq = (hip || r).gas, Frm = Math.max(0.6, r.Fr * 1.6);
      var fF = function (Fr) { return 30 * Fr * Math.pow(dT, 3.5); }, fCD = function (Fr) { return 0.2 * Math.sqrt(Fr) * Math.sqrt(dT); };
      var flm = Math.max(fF(Frm) * 1.05, gq ? gq.Fl * 1.3 : 0, 0.05);
      var a = ejes(g, { x0: 62, x1: 426, y0: 44, y1: 300, xmin: 0, xmax: Frm, ymin: 0, ymax: flm, ylab: 'número de flujo de gas, Fl = Qg/(ND³)', xlab: 'Froude, Fr = N²D/g', ylabX: 4 });
      var fondo = el('rect', { x: 62, y: 44, width: Math.max(0, a.X(Math.min(0.04, Frm)) - 62), height: 256, fill: C.zona }); g.insertBefore(fondo, g.firstChild);
      var cg = el('g', { 'clip-path': a.clip }, g), fr = [];
      for (var k = 0; k <= 60; k++) fr.push(Frm * k / 60);
      linea(cg, fr.map(function (x) { return [a.X(x), a.Y(fF(x))]; }), { stroke: C.alerta, 'stroke-width': 2.2 });
      linea(cg, fr.map(function (x) { return [a.X(x), a.Y(fCD(x))]; }), { stroke: C.azul, 'stroke-width': 2.2 });
      tx(g, a.X(Frm * 0.16), a.Y(Math.min(flm * 0.9, fF(Frm * 0.16) + flm * 0.25)), 'inundado', 'f-v f-alerta f-halo');
      tx(g, a.X(Frm * 0.62), a.Y((fF(Frm * 0.62) + fCD(Frm * 0.62)) / 2), 'cargado', 'f-v f-halo', 'middle');
      tx(g, a.X(Frm * 0.96), a.Y(fCD(Frm * 0.96) * 0.4), 'disperso', 'f-v f-azul f-halo', 'end');
      if (gq) { punto(g, a.X(r.Fr), a.Y(gq.Fl), 6).setAttribute('fill', hip ? C.blanco : C.amarillo); tx(g, a.X(r.Fr) + 10, a.Y(gq.Fl) + 5, 'su tanque', 'f-v f-halo'); }
      parrafo(g, 20, 372, partirTexto((hip ? 'El sistema no lleva gas: el punto es el que tendría con ' + num(r.s.vvm, 2) + ' vvm. ' : '') + 'Las fronteras son las de la Rushton con D/Dₜ = ' + num(dT, 2) + '. En la franja gris, con Fr por debajo de unos 0,04, el impulsor casi no actúa sobre el gas.' + (gq && !gq.rush ? ' El impulsor en pantalla no es radial: el mapa es solo de referencia.' : ''), 60), 'f-ts', 18);
    }
  };
  var FRONTERAS_FIG = {
    titulo: 'Las dos fronteras', tipo: 'svg', vista: [400, 440],
    alt: 'Una escala de velocidad con la velocidad de inundación y la de dispersión completa de la Rushton, las zonas inundado, cargado y disperso, la marca de la velocidad del agitador y los números del gas: el caudal, la velocidad superficial, la potencia con gas y el kLa.',
    montar: function (svg) { this.g = el('g', {}, svg); },
    poner: function (r, modo, X) {
      var g = this.g; limpiar(g);
      if (!r.gas && !r.imp.close) { r = M.calcular(Object.assign({}, X.estado(), { gas: true })); tx(g, 20, 430, 'Sin gas en el sistema: así quedaría con gas.', 'f-ts'); }
      var gq = r.gas, n0 = r.s.rpm;
      if (!gq) { tx(g, 200, 170, 'El simulador no calcula el gas', 'f-t', 'middle'); tx(g, 200, 194, 'con impulsores de pared', 'f-t', 'middle'); return; }
      var X0 = 20, X1 = 380, y = 30;
      if (gq.rush) {
        var nF = gq.NF * 60, nC = gq.NCD * 60, nmx = Math.max(nC, n0) * 1.35, X = function (n) { return X0 + (X1 - X0) * entre(n / nmx, 0, 1); };
        tx(g, X0, 24, 'velocidad del agitador, r/min', 'f-t');
        el('rect', { x: X(0), y: 40, width: X(nF) - X(0), height: 34, fill: C.fuera }, g);
        el('rect', { x: X(nF), y: 40, width: X(nC) - X(nF), height: 34, fill: C.zona }, g);
        el('rect', { x: X(nC), y: 40, width: X(nmx) - X(nC), height: 34, fill: C.agua }, g);
        el('rect', { x: X0, y: 40, width: X1 - X0, height: 34, fill: 'none', stroke: C.tinta, 'stroke-width': 1.2 }, g);
        tx(g, (X(0) + X(nF)) / 2, 62, 'inundado', 'f-ts', 'middle'); tx(g, (X(nF) + X(nC)) / 2, 62, 'cargado', 'f-ts', 'middle'); tx(g, (X(nC) + X(nmx)) / 2, 62, 'disperso', 'f-ts', 'middle');
        tx(g, X(nF), 94, num(nF, 0), 'f-v', 'middle'); tx(g, X(nC), 94, num(nC, 0), 'f-v', 'middle');
        el('path', { d: 'M' + X(n0) + ' 38L' + (X(n0) - 8) + ' 26L' + (X(n0) + 8) + ' 26Z', fill: C.amarillo, stroke: C.tinta, 'stroke-width': 1.4 }, g);
        el('line', { x1: X(n0), x2: X(n0), y1: 40, y2: 74, stroke: C.tinta, 'stroke-width': 2.4 }, g);
        y = 128;
      } else { parrafo(g, X0, 30, partirTexto('Las fronteras y la potencia con gas son de la Rushton: con este impulsor no hay correlación.', 50), 'f-ts', 18); y = 82; }
      var filas = [['Caudal de gas, Qg', un(gq.Qg * 3600, gq.Qg * 3600 < 10 ? 2 : 1, 'm³/h')], ['Velocidad superficial, vsg', un(gq.vs * 1000, 2, 'mm/s')], ['Número de flujo de gas, Fl', num(gq.Fl, 4)], ['Régimen', gq.reg || 'sin correlación'], ['Potencia con gas, Pg/P', gq.ratio ? num(gq.ratio, 2) : 'sin correlación'], ['Pg/V', un(gq.PgV / 1000, 3, 'kW/m³')], ['kLa, ' + (r.s.coal ? 'coalescente' : 'con sales'), un(gq.kLa, 4, 's⁻¹') + ' · ' + un(gq.kLa * 3600, 0, 'h⁻¹')]];
      filas.forEach(function (f, i) { var yy = y + i * 26; tx(g, X0, yy, f[0], 'f-ts'); tx(g, X1, yy, f[1], 'f-v' + (f[1] === 'inundado' ? ' f-alerta' : ''), 'end'); el('line', { x1: X0, x2: X1, y1: yy + 8, y2: yy + 8, stroke: C.zona }, g); });
    }
  };
  var GAS = {
    id: 'gas', titulo: 'El gas', corto: 'Gas',
    pregunta: '¿Dispersa el impulsor el aire en todo el tanque, o se inunda?',
    controles: ['gas', 'lrpm', 'vvm', 'coal'], mas: ['imp', 'DT', 'CT', 'lT', 'HT', 'fluid', 'Tf'], datos: ['lrpm', 'vvm', 'coal'],
    info: function (r) { return 'El tanque de aireación del ejemplo 14.4 está en «Casos». ' + diagInfo(r); },
    kpis: function (r) {
      var gq = r.gas;
      if (!gq) return [{ etiqueta: 'Régimen del gas', valor: 'sin gas', nota: r.imp.close ? 'impulsor de pared' : 'escoja «Con gas»' }, { etiqueta: 'Potencia al eje', valor: fW(r.Pw).split(NB)[0], unidad: fW(r.Pw).split(NB)[1] }, { etiqueta: 'Froude, ' + nt('N²D/g'), valor: num(r.Fr, 3), nota: 'el gas pide más de 0,04' }];
      return [
        { etiqueta: 'Régimen del gas', valor: gq.reg || 'sin correlación', nota: gq.rush ? 'inundación a ' + rpm(gq.NF * 60) : 'impulsor axial', alerta: gq.reg === 'inundado' },
        { etiqueta: 'Potencia con gas', valor: gq.ratio ? num(100 * gq.ratio, 0) : 'sin dato', unidad: gq.ratio ? '%' : '', nota: gq.ratio ? fW(r.Pw) + ' de ' + fW(r.PwU) : 'sin correlación' },
        { etiqueta: nt('kLa'), valor: num(gq.kLa * 3600, 0), unidad: 'h⁻¹', nota: 'van\'t Riet, ' + (r.s.coal ? 'coalescente' : 'con sales') }
      ];
    },
    veredicto: function (r) {
      var gq = r.gas;
      if (!gq) return { alerta: false, html: r.imp.close ? 'El simulador no calcula el gas con impulsores de pared.' : 'El sistema no lleva gas: escoja «Con gas» o cargue el tanque de aireación.' };
      if (!gq.rush) return { alerta: true, html: 'Con un impulsor axial que bombea hacia abajo el gas se vuelve inestable y las fluctuaciones gastan los sellos y pueden romper el eje. El kLa sale en <b>' + un(gq.kLa * 3600, 0, 'h⁻¹') + '</b>.' };
      if (gq.reg === 'inundado') return { alerta: true, html: 'El impulsor se inunda: el gas sube por el eje sin dispersarse. Pide más de <b>' + rpm(gq.NF * 60) + '</b>, o menos gas.' };
      if (gq.reg === 'cargado') return { alerta: false, html: 'El gas queda cargado: no llega al lazo de abajo. La dispersión completa pide <b>' + rpm(gq.NCD * 60) + '</b>.' };
      return { alerta: false, html: 'El gas se dispersa en todo el tanque, con un kLa de <b>' + un(gq.kLa * 3600, 0, 'h⁻¹') + '</b>.' };
    },
    prediccion: {
      base: { gas: true, vvm: 0.5 }, llevar: { gas: true, vvm: 1 },
      pregunta: function (rb) { return rb.gas ? 'Con 0,5 vvm de aire el kLa es de ' + un(rb.gas.kLa * 3600, 0, 'h⁻¹') + '. Si el aire se dobla, a 1 vvm, ¿qué pasa con el kLa?' : 'Con un impulsor de pared el simulador no calcula el gas. Si el aire se dobla, ¿qué espera del kLa?'; },
      opciones: ['Se dobla', 'Sube, pero menos del doble', 'Baja'],
      instruccion: 'Lleve el caudal de gas a 1 vvm y mire el número de la derecha.',
      cumple: function (st) { return st.gas && Math.abs(st.vvm - 1) < 0.005; },
      correcta: function (rn, rb) { if (!rn.gas || !rb.gas) return 1; var q = rn.gas.kLa / rb.gas.kLa; return q > 1.95 ? 0 : (q > 1.02 ? 1 : 2); },
      explica: function (rn, rb) { if (!rn.gas || !rb.gas) return 'Con el ancla o la cinta el simulador no calcula el gas.'; return 'Sube a ' + un(rn.gas.kLa * 3600, 0, 'h⁻¹') + ', ' + num(rn.gas.kLa / rb.gas.kLa, 2) + ' veces: el kLa crece con la raíz de la velocidad superficial del gas' + (rn.gas.ratio ? ', y con la Rushton la potencia con gas baja al ' + pct(rn.gas.ratio) + ', desde ' + pct(rb.gas.ratio) + ', así que crece todavía menos' : '') + '.'; }
    },
    figuras: [MAPA_FIG, FRONTERAS_FIG],
    calculo: function (r) {
      var gq = r.gas, g = r.geo, dT = g.D / g.T;
      return {
        intro: 'El gas entra por un anillo de 0,75 D bajo el impulsor. Con la Rushton, dos fronteras separan el impulsor inundado, el cargado y el que dispersa en todo el tanque; la potencia con gas baja, y el kLa sale de la potencia por volumen y de la velocidad superficial.',
        pasos: [
          { titulo: 'El caudal de gas',
            texto: 'El caudal en vvm es el volumen de gas por volumen de líquido y por minuto. Con él salen la velocidad superficial, el número de flujo de gas y el Froude del impulsor.',
            ec: 'Q_g = \\frac{\\text{vvm}\\,V}{60} \\qquad v_{sg} = \\frac{Q_g}{\\pi D_t^2/4} \\qquad \\mathrm{Fl}_G = \\frac{Q_g}{N D^3} \\qquad \\mathrm{Fr} = \\frac{N^2 D}{g}',
            num: gq ? 'Q_g = ' + kc(gq.Qg, 3) + '\\ \\mathrm{m^3/s} \\qquad v_{sg} = ' + kn(gq.vs * 1000, 2) + '\\ \\mathrm{mm/s} \\\\ \\mathrm{Fl}_G = ' + kn(gq.Fl, 4) + ' \\qquad \\mathrm{Fr} = ' + kn(r.Fr, 3) : '\\text{sin gas}',
            libro: [C14 + '#eq-agi-gas', 'Libro, ecuación 14.10'] },
          { titulo: 'Las dos fronteras',
            texto: 'La inundación es de Smith y colaboradores y la dispersión completa de Nienow y colaboradores, las dos para la Rushton. Despejadas para la velocidad, con el mismo caudal de gas, dan la velocidad por debajo de la cual el impulsor se inunda y la que dispersa del todo. Por debajo de Fr ≈ 0,04 el impulsor casi no actúa sobre el gas.',
            ec: '\\text{inundación: } \\mathrm{Fl}_G = 30\\,\\mathrm{Fr}\\,(D/D_t)^{3{,}5} \\qquad \\text{dispersión: } \\mathrm{Fl}_G = 0{,}2\\,(D/D_t)^{0{,}5}\\,\\mathrm{Fr}^{0{,}5}',
            num: gq && gq.rush ? 'N_F = ' + kn(gq.NF * 60, 0) + '\\ \\mathrm{r/min} \\qquad N_{CD} = ' + kn(gq.NCD * 60, 0) + '\\ \\mathrm{r/min} \\qquad D/D_t = ' + kn(dT, 3) : '\\text{solo para la Rushton}',
            res: gq && gq.reg ? 'A ' + rpm(r.s.rpm) + ' el impulsor está ' + gq.reg + '.' : '',
            libro: [C14 + '#fig-agi-gas', 'Libro, figura 14.5'] },
          { titulo: 'La potencia con gas',
            texto: 'Con gas la Rushton toma menos potencia, según Calderbank, pero no baja de 0,4 de la potencia sin gas. El motor se escoge con la potencia sin gas, porque si el gas se corta la carga vuelve a subir.',
            ec: '\\frac{P_g}{P} = \\begin{cases} 1 - 12{,}6\\,\\mathrm{Fl}_G & \\mathrm{Fl}_G < 0{,}035 \\\\ 0{,}62 - 1{,}85\\,\\mathrm{Fl}_G & \\mathrm{Fl}_G \\ge 0{,}035 \\end{cases}',
            num: gq && gq.ratio ? '\\frac{P_g}{P} = ' + kn(gq.ratio, 3) + ' \\qquad P_g = ' + kW(r.Pw) + '\\ \\text{de } ' + kW(r.PwU) : '\\text{sin correlación para este impulsor}',
            libro: [C14 + '#eq-agi-calderbank', 'Libro, ecuación 14.15'] },
          { titulo: 'El kLa',
            texto: 'El kLa de van\'t Riet usa los extremos de los exponentes publicados: C = 0,026, α = 0,4 y β = 0,5 en agua, y C = 0,002, α = 0,7 y β = 0,2 con electrolitos. Vale hasta unos 2,6 m³ y entre 500 y 10 000 W/m³.',
            ec: '\\text{agua: } k_La = 0{,}026\\,(P_g/V)^{0{,}4}\\,v_{sg}^{0{,}5} \\qquad \\text{con electrolitos: } k_La = 0{,}002\\,(P_g/V)^{0{,}7}\\,v_{sg}^{0{,}2}',
            num: gq ? 'k_La = ' + (r.s.coal ? '0{,}026 \\times ' + kn(gq.PgV, 0) + '^{0{,}4} \\times ' + kn(gq.vs, 4) + '^{0{,}5}' : '0{,}002 \\times ' + kn(gq.PgV, 0) + '^{0{,}7} \\times ' + kn(gq.vs, 4) + '^{0{,}2}') + ' \\\\ = ' + kn(gq.kLa, 4) + '\\ \\mathrm{s^{-1}} = ' + kn(gq.kLa * 3600, 0) + '\\ \\mathrm{h^{-1}}' : '\\text{sin gas}',
            res: gq && gq.PgV < 500 ? 'Con ' + un(gq.PgV, 0, 'W/m³') + ' el tanque queda por debajo de los 500 W/m³ desde los que vale la correlación: es un orden de magnitud.' : '',
            libro: [C14 + '#eq-agi-kla', 'Libro, ecuación 14.16'] },
          { titulo: 'El impulsor con gas',
            texto: 'Un impulsor axial que bombea hacia abajo se vuelve inestable con gas: salta entre un régimen en que manda su descarga y otro en que manda el gas que sube, y las fluctuaciones de potencia gastan sellos y rodamientos y pueden romper el eje. Con gas trabajan las turbinas de palas huecas o cóncavas, los hidrofoiles anchos que bombean hacia arriba y la Rushton. Un solo impulsor alcanza hasta H/Dₜ = 1,0 con gas.',
            res: 'El impulsor en pantalla es ' + (r.imp.kind === 'radial' ? 'radial.' : (r.imp.close ? 'de pared.' : 'axial.')),
            libro: [C14 + '#sec-agi-gas', 'Libro, sección 14.7'] }
        ],
        libro: [[C14 + '#sec-agi-gas', 'Sección 14.7, Gas en el líquido'], [C14 + '#exm-agi-gas', 'Ejemplo 14.4, un tanque de aireación'], [C14 + '#fig-agi-gas', 'Figura 14.5, el mapa de regímenes']]
      };
    }
  };

  /* ================= 7. El escalado ================= */
  // qué conserva cada criterio, de dónde sale su exponente y para qué se usa
  var SC_TXT = {
    tm: { keep: 'el tiempo de mezcla, t₉₅', der: 'En turbulento Grenville da N·t₉₅ = 5,20·Nₚ^(−1/3)·(Dₜ/D)²·(H/Dₜ)^(1/2). Con la misma geometría Nₚ, Dₜ/D y H/Dₜ no cambian, así que N·t₉₅ es una constante del tanque: conservar t₉₅ es conservar N, y x = 0.' },
    fr: { keep: 'el Froude, Fr = N²D/g', der: 'Fr₁ = Fr₂ pide N₂²D₂ = N₁²D₁, es decir N₂ = N₁·(D₁/D₂)^(1/2). El Froude compara la inercia con la gravedad y fija la forma de la superficie: el vórtice de un tanque sin bafles y el arrastre de lo que flota, que Joosten correlaciona con el Froude. Conserva también el coeficiente de la camisa, porque con Nu ∝ Re^(2/3) el h va con N^(2/3)·D^(1/3).' },
    pv: { keep: 'la potencia por volumen, P/V', der: 'En turbulento P = Nₚ·ρ·N³·D⁵ y V ∝ D³, así que P/V ∝ N³·D². Conservarla pide N³D² igual en las dos escalas: N₂ = N₁·(D₁/D₂)^(2/3). La misma P/V es la misma disipación media, la intensidad de la turbulencia que rompe burbujas y gotas y fija el kLa.' },
    x34: { keep: 'N·D^(3/4)', der: 'La tabla de las reglas del capítulo 15 da N·D^(3/4) constante para suspender sólidos de dificultad media. Queda entre la P/V constante, x = 2/3, y la suspensión de Zwietering, x = 0,85: la P/V baja con D^(−1/4) y el t₉₅ crece con D^(3/4).' },
    js: { keep: 'el margen sobre la suspensión completa, N/Nⱼₛ', der: 'Zwietering da Nⱼₛ ∝ D^(−0,85) con la misma geometría, los mismos sólidos y el mismo líquido: para seguir al mismo múltiplo de Nⱼₛ, x = 0,85.' },
    tip: { keep: 'la velocidad de punta, πND', der: 'πN₂D₂ = πN₁D₁ da N₂ = N₁·(D₁/D₂). La punta fija la cizalla más alta del tanque, la que rompe gotas, flóculos o células.' },
    re: { keep: 'el Reynolds, ρND²/μ', der: 'ρN₂D₂²/μ = ρN₁D₁²/μ con el mismo líquido da N₂ = N₁·(D₁/D₂)². Conserva el régimen, y con él el Nₚ y el Nusselt de la camisa.' }
  };
  function expo(n) { return n === 0 ? '0' : (Math.abs(n - 0.75) < 1e-9 ? '3/4' : (Math.abs(n - 0.5) < 1e-9 ? '1/2' : (Math.abs(n - 2 / 3) < 1e-9 ? '2/3' : num(n, n % 1 ? 2 : 0)))); }
  function scExp(x) {
    if (Math.abs(x) < 1e-9) return '0';
    var sg = x < 0 ? '−' : '', aa = Math.abs(x), k;
    for (k = 1; k <= 3; k++) { var m = aa * k; if (Math.abs(m - Math.round(m)) < 1e-6) return sg + (k === 1 ? String(Math.round(m)) : Math.round(m) + '/' + k); }
    return sg + num(aa, 2);
  }
  function scMul(f) { var d = function (v) { return v < 10 ? (v < 1.995 ? 2 : 1) : 0; }; return Math.abs(f - 1) < 0.005 ? 'igual' : (f >= 1 ? '×' + num(f, d(f)) : '÷' + num(1 / f, d(1 / f))); }
  function critDe(r) { return byId(r.scale.crit, r.s.crit || 'pv'); }
  function costo(r, c) {
    var Rf = r.scale.R, ex = function (k) { return M.SCALE_EXP.filter(function (q) { return q.k === k; })[0].ex(c.n); };
    var lose = { tm: ['PV', 'tip', 'P'], fr: ['PV', 'th', 'tip'], pv: ['th', 'tip', 'QV'], x34: ['PV', 'th', 'tip'], js: ['PV', 'th', 'tip'], tip: ['PV', 'th', 'Re'], re: ['PV', 'tip', 'th'] }[c.id];
    var WN = { PV: 'la P/V', th: 'el t₉₅', tip: 'la punta', P: 'la potencia', QV: 'el bombeo por volumen', Re: 'el Reynolds' };
    return lose.map(function (k) { var e = ex(k); return WN[k] + ' va con R^' + scExp(e) + ', ' + scMul(Math.pow(Rf, e)); }).join('; ');
  }
  function veredictoSc(r, c) {
    var up = r.scale.R >= 1, Rf = r.scale.R, hasJs = !!(r.sol && r.sol.Njs), hasJd = !!(r.sol && r.sol.NJ);
    var fx = function (k) { return Math.pow(Rf, M.SCALE_EXP.filter(function (q) { return q.k === k; })[0].ex(c.n)); };
    return {
      tm: up ? 'Al crecer, la potencia sube con R⁵: subir de escala con el mismo t₉₅ se vuelve imposible pronto, y en planta se acepta un t₉₅ mayor o se divide la alimentación.' : 'Al reducir la escala con la misma N el tanque chico queda con mucha menos P/V: mezcla igual de rápido, pero no reproduce la turbulencia de la planta.',
      fr: (hasJd ? 'Con lo que flota en este caso, la otra escala opera al mismo ' + num(r.sol.ratio, 2) + ' de la velocidad de Joosten: es la regla que conserva el arrastre desde la superficie. ' : '') + 'Manda donde cuenta la superficie: el vórtice de un tanque sin bafles y lo que flota y hay que hundir. Pide más P/V que la P/V constante al crecer.',
      pv: up ? 'Es la regla que más se usa: la turbulencia media queda igual, pero el tanque grande mezcla más despacio y la punta corre más rápido, con más cizalla junto a las palas.' : 'Al bajar de escala con la misma P/V el tanque chico mezcla más rápido que la planta: un ensayo de laboratorio a P/V constante subestima el t₉₅ industrial.',
      x34: 'Es la regla para sólidos que no son fáciles de suspender: pide menos P/V que la P/V constante, pero más que la suspensión de Zwietering, que vale para los fáciles.',
      js: (hasJs ? 'Con los sólidos de este caso, la otra escala opera al mismo ' + num(r.sol.ratio, 2) + '·Nⱼₛ. ' : (hasJd ? 'Los sólidos de este caso flotan, así que Zwietering no les aplica: el arrastre desde la superficie se escala con el Froude. ' : 'Este caso no tiene sólidos: el criterio se muestra con la misma ley, pero no hay Nⱼₛ que respetar. ')) + 'Pide menos P/V que la P/V constante al crecer, porque un impulsor grande levanta los sólidos con menos velocidad.',
      tip: up ? 'La cizalla máxima queda igual, pero la P/V cae y el mezclado se hace más lento. Gasta menos potencia que la P/V constante: P ∝ R² en lugar de R³.' : 'Al bajar de escala con la misma punta el tanque chico recibe más P/V que la planta.',
      re: up ? 'En la planta la velocidad queda tan baja que el tanque casi no se agita: con R = ' + num(Rf, 2) + ' la P/V se divide por ' + num(1 / fx('PV'), 0) + '. Por eso casi nunca se usa al subir de escala; sirve para entender la transición.' : 'Al bajar de escala el tanque chico necesita velocidades enormes para el mismo Reynolds.'
    }[c.id];
  }
  var ND_FIG = {
    titulo: 'La velocidad contra el tamaño', tipo: 'svg', vista: [440, 440], ancha: true,
    alt: 'La velocidad del agitador contra el diámetro del impulsor, en escala logarítmica: cada criterio de escalado es una recta que sale de la escala actual, la del criterio escogido resaltada, y la vertical punteada es el impulsor de la otra escala; si hay sólidos, la recta de la velocidad que piden.',
    montar: function (svg) { this.g = el('g', {}, svg); },
    poner: function (r) {
      var g = this.g; limpiar(g);
      var sc = r.scale, Rf = sc.R, crit = sc.crit, c = critDe(r), up = Rf >= 1, hasJs = !!(r.sol && r.sol.Njs), hasJd = !!(r.sol && r.sol.NJ);
      var D1 = r.geo.D, D2 = sc.D2, N1 = r.N * 60, Njs1 = hasJs ? r.sol.Njs * 60 : 0, NJ1 = hasJd ? r.sol.NJ * 60 : 0, ys = [N1];
      crit.forEach(function (q) { ys.push(q.rpm2); });
      if (hasJs) ys.push(Njs1, Njs1 * Math.pow(Rf, -0.85));
      if (hasJd) ys.push(NJ1, NJ1 * Math.pow(Rf, -0.5));
      var ya = Math.min.apply(null, ys) / 1.6, yb = Math.max.apply(null, ys) * 1.6;
      if (L10(yb / ya) < 1.2) { var mid = Math.sqrt(ya * yb); ya = mid / 4; yb = mid * 4; }
      // del lado de la otra escala quedan unos 130 de ancho libres para los rótulos
      var span = Math.abs(L10(D2 / D1)) + L10(1.35), tot = span * 366 / 236, xa = up ? D1 / 1.35 : D2 / Math.pow(10, tot - span), xb = up ? D2 * Math.pow(10, tot - span) : D1 * 1.35;
      var a = ejes(g, { x0: 60, x1: 426, y0: 44, y1: 300, xmin: xa, xmax: xb, ymin: ya, ymax: yb, xlog: true, ylog: true, ylab: 'velocidad del agitador, r/min', xlab: 'diámetro del impulsor, m' });
      var cg = el('g', { 'clip-path': a.clip }, g), labs = [];
      var seg = function (N0, n) { return [[a.X(D1), a.Y(N0)], [a.X(D2), a.Y(N0 * Math.pow(Rf, -n))]]; };
      el('line', { x1: a.X(D2), x2: a.X(D2), y1: 44, y2: 300, stroke: C.tinta, 'stroke-width': 1, 'stroke-dasharray': '3 4' }, g);
      if (hasJs) { linea(cg, seg(Njs1, 0.85), { stroke: CAFE, 'stroke-width': 1.8, 'stroke-dasharray': '6 4' }); labs.push({ y: a.Y(Njs1 * Math.pow(Rf, -0.85)), t: 'Nⱼₛ · ' + fRPM(Njs1 * Math.pow(Rf, -0.85)), cls: 'f-v' }); }
      if (hasJd) { linea(cg, seg(NJ1, 0.5), { stroke: CAFE, 'stroke-width': 1.8, 'stroke-dasharray': '6 4' }); labs.push({ y: a.Y(NJ1 * Math.pow(Rf, -0.5)), t: 'Joosten · ' + fRPM(NJ1 * Math.pow(Rf, -0.5)), cls: 'f-v' }); }
      crit.forEach(function (q) { if (q.id !== c.id) linea(cg, seg(N1, q.n), { stroke: C.eje, 'stroke-width': 1.4 }); });
      linea(cg, seg(N1, c.n), { stroke: C.azul, 'stroke-width': 3 });
      crit.forEach(function (q) { var on = q.id === c.id; if (!on) el('circle', { cx: a.X(D2), cy: a.Y(q.rpm2), r: 3.4, fill: C.guia }, g); labs.push({ y: a.Y(q.rpm2), t: q.short + ' · ' + fRPM(q.rpm2), cls: on ? 'f-v f-azul' : 'f-ts' }); });
      punto(g, a.X(D2), a.Y(c.rpm2), 6.5);
      el('circle', { cx: a.X(D1), cy: a.Y(N1), r: 5.5, fill: C.tinta }, g);
      tx(g, a.X(D1) + (up ? 8 : -4), a.Y(N1) + 24, 'escala actual · ' + fRPM(N1), 'f-v f-halo', up ? 'start' : 'end');
      separar(labs, 15, 52, 296).forEach(function (l) { tx(g, a.X(D2) + (up ? 10 : -10), l.y + 5, l.t, l.cls + ' f-halo', up ? 'start' : 'end'); });
      tx(g, 426, 360, 'escala actual, D₁ = ' + fL(D1) + '; otra escala, D₂ = ' + fL(D2), 'f-ts', 'end');
      parrafo(g, 20, 392, ['Cada criterio es una recta de pendiente −x; la vertical', 'punteada es el impulsor de la otra escala.'], 'f-ts', 18);
    }
  };
  var PSC_FIG = {
    etiqueta: 'Potencia', titulo: 'La potencia en la otra escala', tipo: 'svg', vista: [400, 440],
    alt: 'Barras con la potencia que pide la otra escala con cada uno de los siete criterios, en escala logarítmica, con la potencia de la escala actual marcada.',
    montar: function (svg) { this.g = el('g', {}, svg); },
    poner: function (r) {
      var g = this.g; limpiar(g);
      var crit = r.scale.crit, c = critDe(r), ps = crit.map(function (q) { return q.P2; }).concat([r.scale.P1]), lo = Math.floor(L10(Math.min.apply(null, ps))), hi = Math.ceil(L10(Math.max.apply(null, ps)) + 1e-9);
      if (hi - lo < 2) hi = lo + 2;
      var X0 = 104, X1 = 340, X = function (v) { return X0 + (L10(v) - lo) / (hi - lo) * (X1 - X0); };
      var etq = function (e) { var v = Math.pow(10, e); return e >= 3 ? num(v / 1000, 0) + ' kW' : (e >= 0 ? num(v, 0) + ' W' : num(v, -e) + ' W'); }, cada = hi - lo > 5 ? 2 : 1;
      tx(g, 20, 22, 'potencia de la otra escala (escala logarítmica)', 'f-t');
      for (var e = lo; e <= hi; e++) { var xe = X(Math.pow(10, e)); el('line', { x1: xe, x2: xe, y1: 34, y2: 312, class: 'f-rej' }, g); if ((e - lo) % cada === 0) tx(g, xe, 330, etq(e), 'f-ts', 'middle'); }
      crit.forEach(function (q, i) {
        var y = 36 + i * 39, on = q.id === c.id, mal = q.js2 !== undefined && q.js2 < 1, w = Math.max(1, X(q.P2) - X0);
        tx(g, X0 - 8, y + 15, q.short, on ? 'f-v f-azul' : 'f-v', 'end'); tx(g, X0 - 8, y + 31, fRPM(q.rpm2) + ' r/min', 'f-ts', 'end');
        el('rect', { x: X0, y: y + 4, width: w, height: 22, fill: mal ? C.alerta : (on ? C.azul : C.metal) }, g);
        tx(g, X0 + w + 6, y + 20, fW(q.P2), 'f-v');
      });
      el('line', { x1: X(r.scale.P1), x2: X(r.scale.P1), y1: 34, y2: 312, stroke: C.tinta, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' }, g);
      tx(g, X(r.scale.P1) > 260 ? X(r.scale.P1) - 4 : X(r.scale.P1) + 4, 360, 'escala actual' + (r.scale.sinGas ? ', sin gas' : '') + ': ' + fW(r.scale.P1), 'f-ts', X(r.scale.P1) > 260 ? 'end' : 'start');
      if (crit.some(function (q) { return q.js2 !== undefined && q.js2 < 1; })) tx(g, 20, 400, 'En rojo, los criterios con los que los sólidos se asientan.', 'f-ts');
    }
  };
  var MATRIZ_FIG = {
    etiqueta: 'Factores', titulo: 'Lo que le pasa a todo lo demás', tipo: 'html', vista: [400, 440],
    alt: 'Una tabla con el factor de la otra escala sobre la actual de cada magnitud con cada criterio, y su exponente de R; lo que cada criterio conserva va subrayado. Una fila se toca para escoger ese criterio.',
    montar: function (div, X) {
      var self = this; this.d = document.createElement('div'); this.d.className = 'ag-html'; div.appendChild(this.d);
      this.d.addEventListener('click', function (ev) { var tr = ev.target.closest('[data-crit]'); if (tr) X.app.cambiar('crit', tr.dataset.crit); });
    },
    poner: function (r) {
      var sc = r.scale, Rf = sc.R, c = critDe(r), hasJs = !!(r.sol && r.sol.Njs), hasJd = !!(r.sol && r.sol.NJ);
      var cols = M.SCALE_EXP.filter(function (q) { return (q.k !== 'js' || hasJs) && (q.k !== 'jd' || hasJd); });
      var h = '<table class="ag-tabla ag-rejilla"><tr><th>Criterio</th><th>x</th>' + cols.map(function (q) { return '<th>' + q.name + '</th>'; }).join('') + '</tr>' +
        sc.crit.map(function (q) {
          return '<tr data-crit="' + q.id + '"' + (q.id === c.id ? ' class="on"' : '') + '><td>' + q.short + '</td><td>' + expo(q.n) + '</td>' + cols.map(function (k) {
            var e = k.ex(q.n), f = Math.pow(Rf, e);
            return Math.abs(e) < 1e-9 ? '<td class="k">igual<small>R⁰</small></td>' : '<td>' + scMul(f) + '<small>R<sup>' + scExp(e) + '</sup></small></td>';
          }).join('') + '</tr>';
        }).join('') + '</table>';
      h += '<p class="ag-nota">Cada casilla es el factor de la otra escala sobre la actual, con R = ' + num(Rf, Rf < 1 ? 3 : 2) + ' y su exponente de R debajo. Salen de la misma geometría con Nₚ constante (turbulento): P = Nₚ·ρ·N³·D⁵, V ∝ D³, par = P/(2πN), Q = N_Q·N·D³ y N·t₉₅ constante (Grenville)' + (hasJs ? ', y Nⱼₛ ∝ D^−0,85 (Zwietering)' : '') + (hasJd ? ', y la velocidad de Joosten ∝ D^−1/2, con D/Dₜ y Δρ fijos' : '') + '. Subrayado, lo que cada criterio conserva; toque una fila para escogerlo. Ninguna fila deja todo igual: escalar es escoger qué se sacrifica.' +
        (r.Re < 1e4 ? ' El caso no está en turbulento (Re = ' + fRe(r.Re) + '): Nₚ cambia con el Reynolds y estas leyes son aproximadas; la tabla de los siete criterios usa el Nₚ de cada escala.' : '') + '</p>';
      this.d.innerHTML = h;
    }
  };
  var CRIT_FIG = {
    etiqueta: 'Tabla', titulo: 'Los siete criterios con los números del caso', tipo: 'html', vista: [400, 440],
    alt: 'Una tabla con la escala actual y la otra escala con cada criterio: la velocidad, la potencia, la potencia por volumen, la punta, el Reynolds, el número de potencia, el tiempo de mezcla y, si hay sólidos, el margen sobre la suspensión completa.',
    montar: function (div, X) {
      this.d = document.createElement('div'); this.d.className = 'ag-html'; div.appendChild(this.d);
      this.d.addEventListener('click', function (ev) { var tr = ev.target.closest('[data-crit]'); if (tr) X.app.cambiar('crit', tr.dataset.crit); });
    },
    poner: function (r) {
      var sc = r.scale, c = critDe(r), hasJs = !!(r.sol && r.sol.Njs), tm = M.tipMax(r.imp);
      var h = '<table class="ag-tabla ag-rejilla"><tr><th>Criterio</th><th>N₂, r/min</th><th>P₂</th><th>P₂/V₂, kW/m³</th><th>Punta, m/s</th><th>Re₂</th><th>Nₚ₂</th><th>t₉₅</th>' + (hasJs ? '<th>N₂/Nⱼₛ₂</th>' : '') + '</tr>' +
        '<tr><td>Escala actual' + (r.scale.sinGas ? ', sin gas' : '') + '</td><td>' + fRPM(r.N * 60) + '</td><td>' + fW(r.scale.P1) + '</td><td>' + fPV(r.scale.PV1 / 1000) + '</td><td>' + num(r.tip, 2) + '</td><td>' + fRe(r.Re) + '</td><td>' + npTxt(r.Np) + '</td><td>' + fT(r.th95) + '</td>' + (hasJs ? '<td>' + num(r.sol.ratio, 2) + '</td>' : '') + '</tr>' +
        sc.crit.map(function (q) {
          return '<tr data-crit="' + q.id + '"' + (q.id === c.id ? ' class="on"' : '') + '><td>' + q.name + '<small>' + q.use + '</small></td><td>' + fRPM(q.rpm2) + '</td><td>' + fW(q.P2) + '</td><td>' + fPV(q.PV2 / 1000) + '</td><td' + (tm && q.tip2 > tm ? ' class="al"' : '') + '>' + num(q.tip2, 2) + '</td><td>' + fRe(q.Re2) + '</td><td>' + npTxt(q.Np2) + '</td><td>' + fT(q.th2) + '</td>' + (hasJs ? '<td' + (q.js2 < 1 ? ' class="al"' : '') + '>' + num(q.js2, 2) + '</td>' : '') + '</tr>';
        }).join('') + '</table>' +
        '<p class="ag-nota">Aquí la potencia sale del número de potencia de la otra escala, con su Reynolds (y su Froude sin bafles), y t₉₅ de Grenville con el H/Dₜ del caso: por eso puede diferir un poco de los factores de la vista «Factores», que suponen Nₚ constante. En rojo, la punta que pasa de lo que da un fabricante y los criterios con los que los sólidos se asientan.</p>';
      this.d.innerHTML = h;
    }
  };
  var ESCALADO = {
    id: 'escalado', titulo: 'El escalado', corto: 'Escalado',
    pregunta: '¿A qué velocidad debe girar el tanque de otro tamaño, y qué se pierde con cada regla?',
    controles: ['lV2', 'crit'], mas: ['lrpm', 'imp', 'DT', 'lT', 'HT', 'baff'], datos: ['lV2', 'crit'],
    info: function (r) { return 'Con semejanza geométrica todo el tanque crece con un solo factor, R = ' + num(r.scale.R, r.scale.R < 1 ? 3 : 2) + ': la otra escala mide ' + fL(r.scale.T2) + ' de diámetro, con un impulsor de ' + fL(r.scale.D2) + '. ' + diagInfo(r); },
    kpis: function (r) {
      var c = critDe(r), mot = M.motorFor(c.P2 * r.kC / 1000, r.s.alt, r.s.tope);
      return [
        { etiqueta: 'Velocidad, N₂', valor: fRPM(c.rpm2), unidad: 'r/min', nota: scMul(c.f) + '; hoy, ' + rpm(r.N * 60) },
        { etiqueta: 'Potencia, P₂', valor: fW(c.P2).split(NB)[0], unidad: fW(c.P2).split(NB)[1], nota: 'motor ' + fKW(mot), alerta: !mot },
        { etiqueta: 'P₂/V₂', valor: fPV(c.PV2 / 1000), unidad: 'kW/m³', nota: scMul(c.PV2 / r.scale.PV1) + (r.scale.sinGas ? ', sin gas; ' : '; ') + pvClass(c.PV2 / 1000) }
      ];
    },
    veredicto: function (r) {
      var c = critDe(r), mal = (c.js2 !== undefined && c.js2 < 1) || (c.jd2 !== undefined && c.jd2 < 1 && c.id === 'fr');
      return { alerta: mal, html: 'Con ' + SC_TXT[c.id].keep + ' igual, la otra escala gira a <b>' + rpm(c.rpm2) + '</b>' + (c.th2 ? ', mezcla en ' + fT(c.th2) : '') + ' y su punta corre a ' + un(c.tip2, 2, 'm/s') + (mal ? '; los sólidos ya no se suspenden' : '') + '.' };
    },
    prediccion: {
      base: { crit: 'pv' }, llevar: { crit: 'tip' },
      pregunta: function (rb) { var c = byId(rb.scale.crit, 'pv'); return 'Con la misma potencia por volumen, la otra escala (' + fV(rb.scale.V2) + ') pide ' + fW(c.P2) + '. Si en cambio se conserva la velocidad de punta, ¿cuánta potencia pide?'; },
      opciones: ['Más', 'Menos', 'La misma'],
      instruccion: 'Escoja «Punta» en lo que se conserva y mire el número del centro.',
      cumple: function (st) { return st.crit === 'tip'; },
      correcta: function (rn) { var a = byId(rn.scale.crit, 'pv').P2, b = byId(rn.scale.crit, 'tip').P2; return b < 0.97 * a ? 1 : (b > 1.03 * a ? 0 : 2); },
      explica: function (rn) {
        var a = byId(rn.scale.crit, 'pv'), b = byId(rn.scale.crit, 'tip');
        if (rn.scale.R >= 1) return 'Con la punta igual pide ' + fW(b.P2) + ': la potencia crece con R² en lugar de R³. Pero la potencia por volumen cae a ' + un(b.PV2 / 1000, 3, 'kW/m³') + ' y el tiempo de mezcla se alarga a ' + fT(b.th2) + ', contra ' + fT(a.th2) + ' con la P/V constante.';
        return 'Al bajar de escala con la misma punta, el tanque chico recibe más potencia por volumen que con la P/V constante: pide ' + fW(b.P2) + ' contra ' + fW(a.P2) + '.';
      }
    },
    figuras: [ND_FIG, { titulo: 'La otra escala', alt: 'La otra escala con cada criterio.', vistas: [PSC_FIG, MATRIZ_FIG, CRIT_FIG] }],
    calculo: function (r) {
      var sc = r.scale, c = critDe(r), t = SC_TXT[c.id], Rf = sc.R, mot = M.motorFor(c.P2 * r.kC / 1000, r.s.alt, r.s.tope);
      return {
        intro: 'Con semejanza geométrica el tanque grande es el chico con todas sus medidas multiplicadas por el mismo factor, y queda una sola decisión: la velocidad de la otra escala. La fija la variable que se quiere conservar, la que protege el resultado del proceso. Ninguna regla conserva todo a la vez.',
        pasos: [
          { titulo: 'La razón de escala',
            texto: 'Con la misma geometría, el factor de escala es la raíz cúbica de la razón de volúmenes, y todas las longitudes crecen con él.',
            ec: 'R = \\frac{D_2}{D_1} = \\left(\\frac{V_2}{V_1}\\right)^{1/3}',
            num: 'R = \\left(\\frac{' + (sc.V2 < 1 ? kc(sc.V2, 3) : kn(sc.V2, 3)) + '}{' + kn(r.geo.V, 4) + '}\\right)^{1/3} = ' + kn(Rf, Rf < 1 ? 4 : 3) + ' \\\\ D_{t,2} = ' + kn(sc.T2, 3) + '\\ \\mathrm{m} \\qquad D_2 = ' + kn(sc.D2, 4) + '\\ \\mathrm{m}',
            libro: [C15 + '#sec-mez-escalar', 'Libro, sección 15.6'] },
          { titulo: 'La regla',
            texto: 'Casi todas las reglas tienen la misma forma: N·Dˣ constante. El exponente lo fija lo que se conserva: 0 para el tiempo de mezcla, 1/2 para el Froude, 2/3 para la potencia por volumen, 3/4 para los sólidos de dificultad media, 0,85 para la suspensión de Zwietering, 1 para la punta y 2 para el Reynolds.',
            ec: 'N D^x = \\text{constante} \\;\\Rightarrow\\; N_2 = N_1 \\left(\\frac{D_1}{D_2}\\right)^{x} = N_1\\,R^{-x}',
            num: 'x = ' + expo(c.n).replace('/', '/') + ' \\qquad N_2 = ' + kn(r.N * 60, r.N * 60 < 10 ? 1 : 0) + ' \\times ' + kn(Rf, Rf < 1 ? 4 : 3) + '^{-' + kn(c.n, c.n % 1 ? 3 : 0) + '} = ' + kn(c.rpm2, c.rpm2 < 10 ? 1 : 0) + '\\ \\mathrm{r/min}',
            libro: [C15 + '#eq-mez-ndx', 'Libro, ecuación 15.6'] },
          { titulo: 'La potencia de la otra escala',
            texto: 'La potencia sale del número de potencia de la otra escala con su propio Reynolds; el motor, con la misma regla de la escena La potencia.',
            ec: 'P_2 = N_{P,2}\\,\\rho\\,N_2^3 D_2^5',
            num: '\\mathrm{Re}_2 = ' + kRe(c.Re2) + ' \\qquad N_{P,2} = ' + kn(c.Np2, 3) + ' \\\\ P_2 = ' + kn(c.Np2, 3) + ' \\times ' + kn(r.P.rho, 1) + ' \\times ' + kn(c.N2, 4) + '^3 \\times ' + kn(sc.D2, 4) + '^5 = ' + kW(c.P2) + ' \\\\ P_2/V_2 = ' + kn(c.PV2 / 1000, 3) + '\\ \\mathrm{kW/m^3}',
            res: 'El motor de la otra escala es el de ' + fKW(mot) + '.',
            libro: [C14 + '#eq-agi-p', 'Libro, ecuación 14.3'] },
          { titulo: 'Lo que conserva y lo que cuesta',
            texto: 'La regla escogida conserva ' + t.keep + '. ' + t.der + ' Lo que cuesta: ' + costo(r, c) + '. ' + veredictoSc(r, c),
            res: 'Se usa para ' + c.use + '.',
            fuente: 'Las reglas son las de la tabla del capítulo 15.', libro: [C15 + '#tbl-mez-criterios', 'Libro, tabla 15.4'] },
          { titulo: 'La mezcla y los sólidos en la otra escala',
            texto: 'El tiempo de mezcla de la otra escala sale de Grenville con su velocidad y su número de potencia. Si hay sólidos que se hunden, Nⱼₛ cambia con D^−0,85; si flotan, la velocidad de Joosten cambia con D^−1/2, con el mismo D/Dₜ.',
            ec: 't_{95,2} = \\frac{5{,}20\\,D_{t,2}^{1{,}5}H_2^{0{,}5}}{N_{P,2}^{1/3}\\,N_2 D_2^2}',
            num: (c.th2 ? 't_{95,2} = ' + kn(c.th2, 1) + '\\ \\mathrm{s}' : '\\text{sin correlación en este régimen}') + (c.js2 !== undefined ? ' \\qquad N_2/N_{js,2} = ' + kn(c.js2, 2) : '') + (c.jd2 !== undefined ? ' \\qquad N_2/N_{J,2} = ' + kn(c.jd2, 2) : ''),
            libro: [C15 + '#exm-mez-escalado', 'Libro, ejemplo 15.2'] }
        ],
        libro: [[C15 + '#sec-mez-escalar', 'Sección 15.6, Escalado'], [C15 + '#tbl-mez-criterios', 'Tabla 15.4, las reglas N·Dˣ'], [C15 + '#exm-mez-escalado', 'Ejemplo 15.2, del piloto a la planta'], [C15 + '#fig-mez-escalado', 'Figura 15.2, lo que da cada regla']]
      };
    }
  };

  /* ================= 8. El calentamiento ================= */
  var CALOR_FIG = {
    titulo: 'El lote en la camisa', tipo: 'svg', vista: [440, 440], ancha: true,
    alt: 'La temperatura del lote contra el tiempo cuando la camisa recibe vapor, con la temperatura objetivo, la del vapor, el tiempo deseado y la curva que daría el área necesaria para lograrlo; al pasar el cursor se lee la temperatura en cada instante.',
    montar: function (svg, X) {
      var self = this; this.X = X;
      this.g = el('g', {}, svg); this.cur = el('g', {}, svg); this.lec = tx(svg, 20, 426, '', 'f-ts');
      lectura(svg, function (p) {
        limpiar(self.cur); var a = self.a; if (!a) return;
        if (!p || p.x < a.o.x0 || p.x > a.o.x1) { self.lec.textContent = 'Pase el cursor para leer la temperatura del lote.'; return; }
        var cv = self.cv, tm = (p.x - a.o.x0) / (a.o.x1 - a.o.x0) * a.o.xmax, ts = tm * 60;
        if (!cv || cv.length < 2) return;
        el('line', { x1: p.x, x2: p.x, y1: a.o.y0, y2: a.o.y1, stroke: C.guia, 'stroke-width': 1 }, self.cur);
        var fin = cv[cv.length - 1];
        if (ts > fin[0]) { self.lec.textContent = 't = ' + un(tm, 1, 'min') + ' · ' + (self.t ? 'el lote ya llegó al objetivo, a los ' + un(self.t / 60, 1, 'min') : 'la cuenta se detiene en ' + un(fin[0] / 60, 0, 'min')); return; }
        var i = 1; while (i < cv.length - 1 && cv[i][0] < ts) i++;
        var f = (ts - cv[i - 1][0]) / (cv[i][0] - cv[i - 1][0]), T = cv[i - 1][1] + (cv[i][1] - cv[i - 1][1]) * f;
        el('circle', { cx: p.x, cy: a.Y(T), r: 4, fill: C.tinta }, self.cur);
        self.lec.textContent = 't = ' + un(tm, 1, 'min') + ' · T = ' + un(T, 1, '°C');
      });
    },
    poner: function (r, modo, X) {
      var g = this.g; limpiar(g); var hq = r.heat, s = r.s;
      if (!hq.U) { this.a = null; tx(g, 220, 170, 'El libro no da la película del lote', 'f-t', 'middle'); tx(g, 220, 194, 'para ' + (r.imp.id === 'helice' ? 'la hélice' : (r.imp.id === 'hidro' ? 'el hidrofoil' : 'la cinta')), 'f-t', 'middle'); this.lec.textContent = ''; return; }
      // la curva es la del modelo: el lote integrado paso a paso con U en cada temperatura (o la exponencial, si U es constante);
      // con el área necesaria el tiempo va con 1/A, y la misma curva llega al objetivo en el tiempo deseado
      var cv = this.cv = hq.curva || [], t = this.t = hq.t, fin = cv.length ? cv[cv.length - 1][0] : 0, kR = t && hq.Areq ? s.tH * 60 / t : null;
      var tEnd = t ? Math.max(s.tH * 60 * 1.5, t * 1.25, 600) : Math.max(s.tH * 60 * 1.5, Math.min(fin, 4 * s.tH * 60), 600);
      var pts = cv.filter(function (p) { return p[0] <= tEnd * 1.02; }), ptsR = kR ? cv.map(function (p) { return [p[0] * kR, p[1]]; }).filter(function (p) { return p[0] <= tEnd * 1.02; }) : [];
      var a = this.a = ejes(g, { x0: 52, x1: 426, y0: 44, y1: 300, xmin: 0, xmax: tEnd / 60, ymin: Math.min(s.T0, s.Tgoal) - 5, ymax: Math.max(s.Tw, s.Tgoal) + 8, ylab: 'temperatura del lote, °C', xlab: 'tiempo, min' });
      var cg = el('g', { 'clip-path': a.clip }, g);
      el('line', { x1: 52, x2: 426, y1: a.Y(s.Tgoal), y2: a.Y(s.Tgoal), stroke: C.oliva, 'stroke-width': 1.3, 'stroke-dasharray': '5 4' }, g); tx(g, 58, a.Y(s.Tgoal) - 6, 'objetivo, ' + un(s.Tgoal, 0, '°C'), 'f-ts f-halo');
      el('line', { x1: 52, x2: 426, y1: a.Y(s.Tw), y2: a.Y(s.Tw), stroke: C.tinta, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, g); tx(g, 58, a.Y(s.Tw) + 17, 'vapor a ' + un(s.Tw, 1, '°C') + ', ' + un(hq.Psat / 100, 2, 'bara'), 'f-ts f-halo');
      el('line', { x1: a.X(s.tH), x2: a.X(s.tH), y1: 44, y2: 300, stroke: C.tinta, 'stroke-width': 1, 'stroke-dasharray': '3 4' }, g); tx(g, a.X(s.tH) + 5, 294, 'deseado, ' + un(s.tH, 0, 'min'), 'f-ts f-halo');
      if (ptsR.length) linea(cg, ptsR.map(function (p) { return [a.X(p[0] / 60), a.Y(p[1])]; }), { stroke: C.tinta, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' });
      linea(cg, pts.map(function (p) { return [a.X(p[0] / 60), a.Y(p[1])]; }), { stroke: C.azul, 'stroke-width': 2.6 });
      if (hq.t) { punto(g, a.X(hq.t / 60), a.Y(s.Tgoal), 6); tx(g, a.X(hq.t / 60) + 10, a.Y(s.Tgoal) + 20, fTm(hq.t), 'f-v f-halo'); }
      this.lec.textContent = s.Tgoal <= s.T0 ? 'Este lote no se calienta: el objetivo no pasa de la inicial.' : (s.Tw <= s.T0 ? 'El vapor no está más caliente que el lote.' : 'La punteada es la del área necesaria. Pase el cursor para leer.');
    }
  };
  var RES_FIG = {
    titulo: 'Las cinco resistencias', tipo: 'svg', vista: [400, 440],
    alt: 'Una barra partida con la parte de cada resistencia al calor: la película del vapor, su ensuciamiento, cada capa de la pared, el ensuciamiento del lado del lote y la película del lote, con su valor y el coeficiente global.',
    montar: function (svg) { this.g = el('g', {}, svg); },
    poner: function (r) {
      var g = this.g; limpiar(g); var hq = r.heat;
      if (!hq.U) { tx(g, 200, 170, 'Sin la película del lote', 'f-t', 'middle'); tx(g, 200, 194, 'no hay coeficiente global', 'f-t', 'middle'); parrafo(g, 20, 240, partirTexto('El capítulo 15 da la constante de la película del lote para la turbina de palas inclinadas (0,45) y el ancla (0,32); la de la turbina de disco (0,76) es del simulador. La pared, ' + hq.pared.name.toLowerCase() + ', y la camisa, de ' + un(hq.A, hq.A < 1 ? 3 : (hq.A < 10 ? 2 : 1), 'm²') + ', no cambian.', 52), 'f-ts', 18); return; }
      var Rt = 1 / hq.U, X0 = 20, X1 = 380, x = X0, cols = [C.aguaO, C.aguaM, C.metal, C.metalM, C.aceiteM, C.aceite, C.metalC];
      tx(g, X0, 24, 'resistencia al calor, 10⁻⁴ m²·K/W', 'f-t');
      hq.res.forEach(function (q, i) {
        var w = (X1 - X0) * q[1] / Rt;
        el('rect', { x: x, y: 40, width: Math.max(0.5, w), height: 40, fill: cols[i % cols.length], stroke: C.blanco, 'stroke-width': 1 }, g);
        if (w > 34) tx(g, x + w / 2, 66, pct(q[1] / Rt), i % cols.length === 5 ? 'f-ts' : 'f-ts ag-enbarra', 'middle');
        x += w;
      });
      el('rect', { x: X0, y: 40, width: X1 - X0, height: 40, fill: 'none', stroke: C.tinta, 'stroke-width': 1.2 }, g);
      hq.res.forEach(function (q, i) {
        var y = 110 + i * 26;
        el('rect', { x: X0, y: y - 11, width: 14, height: 14, fill: cols[i % cols.length], stroke: C.tinta, 'stroke-width': 0.8 }, g);
        tx(g, X0 + 22, y, q[0], 'f-ts'); tx(g, X1, y, num(q[1] * 1e4, 1) + ' · ' + pct(q[1] / Rt), 'f-v', 'end');
      });
      var y2 = 110 + hq.res.length * 26 + 12;
      el('line', { x1: X0, x2: X1, y1: y2 - 18, y2: y2 - 18, stroke: C.borde }, g);
      tx(g, X0, y2, 'Total: U = ' + un(hq.U, 0, 'W/(m²·K)'), 'f-v');
      tx(g, X0, y2 + 22, 'película del lote ' + un(hq.hp, 0, 'W/(m²·K)') + '; del vapor ' + un(hq.hs, 0, 'W/(m²·K)'), 'f-ts');
    }
  };
  var CALOR = {
    id: 'calor', titulo: 'El calentamiento', corto: 'Calor',
    pregunta: '¿Cuánto tarda la camisa en llevar el lote a su temperatura, y qué resistencia lo frena?',
    controles: ['pared', 'Tw', 'T0', 'Tgoal'], mas: ['tH', 'lrpm', 'imp', 'fondo', 'lT', 'HT', 'fluid', 'Tf'], datos: ['pared', 'Tw', 'T0', 'Tgoal'],
    info: function (r) { return 'Vapor saturado a ' + un(r.heat.Psat / 100, 2, 'bara') + ', con ' + un(r.heat.hfg / 1000, 1, 'kJ/kg') + ' de calor latente. ' + r.heat.pared.name + ': ' + r.heat.pared.capas.map(function (c) { return c[2] + ' con k = ' + un(c[1], c[1] < 10 ? 2 : 0, 'W/(m·K)'); }).join(' y ') + '. ' + diagInfo(r); },
    kpis: function (r) {
      var hq = r.heat, s = r.s, calienta = s.Tgoal > s.T0;
      return [
        { etiqueta: 'Coeficiente global, U', valor: hq.U ? num(hq.U, 0) : 'sin dato', unidad: hq.U ? 'W/(m²·K)' : '', nota: hq.U ? 'película del lote, ' + un(hq.hp, 0, 'W/(m²·K)') : 'sin Kₕ para este impulsor' },
        { etiqueta: 'Tiempo hasta el objetivo', valor: !calienta ? 'no calienta' : (hq.t ? num(hq.t / 60, hq.t < 600 ? 1 : 0) : 'no llega'), unidad: calienta && hq.t ? 'min' : '', nota: calienta ? 'deseado, ' + un(s.tH, 0, 'min') : 'el objetivo no pasa de la inicial', alerta: calienta && (!hq.t || hq.t > s.tH * 60) && !!hq.U },
        { etiqueta: 'Área necesaria', valor: hq.Areq ? num(hq.Areq, hq.Areq < 1 ? 3 : (hq.Areq < 10 ? 2 : 1)) : 'sin dato', unidad: hq.Areq ? 'm²' : '', nota: 'para el tiempo deseado; la camisa tiene ' + un(hq.A, hq.A < 1 ? 3 : (hq.A < 10 ? 2 : 1), 'm²'), alerta: !!hq.Areq && hq.Areq > hq.A }
      ];
    },
    veredicto: function (r) {
      var hq = r.heat, s = r.s;
      if (s.Tgoal <= s.T0) return { alerta: false, html: 'Este lote no se calienta. El reactor y la marmita del libro, que sí, están en «Casos».' };
      if (!hq.Kh) return { alerta: false, html: 'El libro no da la constante de la película del lote para este impulsor, y el simulador no calcula el calentamiento.' };
      if (s.Tw <= s.Tgoal) return { alerta: true, html: 'El vapor está a ' + un(s.Tw, 0, '°C') + ' y el lote tiene que llegar a ' + un(s.Tgoal, 0, '°C') + ': <b>no llega</b>.' };
      var mayor = hq.res.reduce(function (a, b) { return b[1] > a[1] ? b : a; });
      return { alerta: hq.t > s.tH * 60, html: 'El lote llega a ' + un(s.Tgoal, 0, '°C') + ' en <b>' + fTm(hq.t) + '</b>' + (hq.t > s.tH * 60 ? ', más que los ' + un(s.tH, 0, 'min') + ' deseados' : '') + '; la resistencia mayor es ' + mayor[0].toLowerCase() + ', el ' + pct(mayor[1] * hq.U) + '.' };
    },
    prediccion: {
      base: { pared: 'vidriado', Tw: 120.21, T0: 20, Tgoal: 85 }, llevar: { pared: 'inox8', Tw: 120.21, T0: 20, Tgoal: 85 },
      pregunta: function (rb) { return rb.heat.t ? 'Con vapor a 120,2 °C, la camisa vidriada lleva el lote, que arranca a 20 °C, hasta 85 °C en ' + fTm(rb.heat.t) + '. Si la pared fuera de inoxidable de 8 mm, ¿cuánto tardaría?' : 'Con este impulsor el simulador no calcula el calentamiento. Si la pared fuera de inoxidable de 8 mm, ¿qué espera?'; },
      opciones: ['Casi lo mismo: manda la película del lote', 'Menos de la mitad', 'Algo menos, pero más de la mitad'],
      instruccion: 'Use «Llevarlo ahí»: pone la pared de inoxidable de 8 mm con el vapor a 120,2 °C y el lote entre 20 y 85 °C.',
      cumple: function (st) { return st.pared === 'inox8' && Math.abs(st.Tw - 120.21) < 0.3 && st.T0 === 20 && st.Tgoal === 85; },
      correcta: function (rn, rb) { if (!rn.heat.t || !rb.heat.t) return 0; var q = rn.heat.t / rb.heat.t; return q < 0.5 ? 1 : (q > 0.9 ? 0 : 2); },
      explica: function (rn, rb) {
        if (!rn.heat.t || !rb.heat.t) return 'Sin la película del lote no hay coeficiente global.';
        var vid = rb.heat.res.filter(function (q) { return /vidrio/.test(q[0]); })[0];
        return 'Con inoxidable tarda ' + fTm(rn.heat.t) + ', el ' + pct(rn.heat.t / rb.heat.t) + (vid ? ': el vidrio, con 1,16 W/(m·K), ponía el ' + pct(vid[1] * rb.heat.U) + ' de la resistencia' : '') + ', y U sube a ' + un(rn.heat.U, 0, 'W/(m²·K)') + ', desde ' + un(rb.heat.U, 0, 'W/(m²·K)') + '. El vidrio se usa porque el ácido clorhídrico caliente pica el inoxidable.';
      }
    },
    figuras: [CALOR_FIG, RES_FIG],
    calculo: function (r) {
      var hq = r.heat, s = r.s, g = r.geo;
      if (!hq.U) return { intro: 'El calentamiento con vapor en la camisa pasa por cinco resistencias en serie; la agitación solo cambia la última, la película del lote.', pasos: [
        { titulo: 'La película del lote', texto: 'El capítulo 15 da la constante Kₕ de la película del lote para la turbina de palas inclinadas (0,45) y el ancla (0,32); la de la turbina de disco (0,76) es del simulador. Para la hélice, el hidrofoil y la cinta no hay constante, y el simulador no calcula el calentamiento.',
          ec: '\\frac{h_p D_t}{k} = K_h\\,\\mathrm{Re}^{2/3}\\mathrm{Pr}^{1/3}\\left(\\frac{\\mu}{\\mu_w}\\right)^{0{,}14} G_c', num: '\\text{sin } K_h \\text{ para este impulsor}', libro: [C15 + '#eq-mez-nu', 'Libro, ecuación 15.8'] }],
        libro: [[C15 + '#sec-mez-calor', 'Sección 15.7, El calor por la camisa']] };
      var Rt = 1 / hq.U;
      return {
        intro: 'El vapor se condensa en la camisa y el calor cruza cinco resistencias en serie hasta el lote. Con el coeficiente global sale cuánto tarda el lote en llegar a su temperatura y qué área haría falta para lograrlo a tiempo.',
        pasos: [
          { titulo: 'Las cinco resistencias',
            texto: 'La película del vapor, su ensuciamiento, la pared, el ensuciamiento del lado del lote y la película del lote. La agitación solo cambia la última. Los ensuciamientos, 1 × 10⁻⁴ m²·K/W del lado del vapor y 2 × 10⁻⁴ del lado del lote, y los espesores de la pared son ilustrativos, como en el libro. Aquí van con el lote a media carrera, como en la tabla del libro; el calentamiento las vuelve a calcular en cada temperatura.',
            ec: '\\frac{1}{U} = \\frac{1}{h_s} + R_{f,s} + \\sum \\frac{\\delta}{k} + R_{f,p} + \\frac{1}{h_p}',
            num: (function () { var t = hq.res.map(function (q) { return kn(q[1] * 1e4, 2); }), m = Math.ceil(t.length / 2); return '\\frac{1}{U} = (' + t.slice(0, m).join(' + ') + ' \\\\ + ' + t.slice(m).join(' + ') + ') \\times 10^{-4} \\\\ = ' + kn(Rt * 1e4, 2) + ' \\times 10^{-4}'; })() + ' \\\\ U = ' + kn(hq.U, 0) + '\\ \\mathrm{W/(m^2\\cdot K)}',
            libro: [C15 + '#eq-mez-U', 'Libro, ecuación 15.7'] },
          { titulo: 'La película del lote',
            texto: 'La película del lado del lote sale de una correlación de Nusselt con el Reynolds del impulsor y las propiedades del lote a su temperatura; aquí, a media carrera. Kₕ vale 0,45 para la turbina de palas inclinadas, con la corrección geométrica G_c = (Dₜ/H)^0,15·(L_b/L_b,s)^0,2; 0,32 para el ancla (Harry y Uhl, Re > 100) y, en el simulador, 0,76 para la turbina de disco, que el libro no da. La viscosidad en la pared sale de la temperatura de su cara, que se halla por tanteo.' + (r.fl.pl ? ' Con el puré la razón de viscosidades se toma como 1.' : (r.fl.id === 'agua' || r.fl.id === 'extracto' ? ' El agua junto a la pared es la de IAPWS-95 a 0,5 MPa, como en el libro, líquida aun en la cara caliente.' : '')),
            ec: '\\frac{h_p D_t}{k} = K_h\\,\\mathrm{Re}^{2/3}\\mathrm{Pr}^{1/3}\\left(\\frac{\\mu}{\\mu_w}\\right)^{0{,}14} G_c',
            num: 'T_m = ' + kn(hq.Tm, 1) + '\\ ^\\circ\\mathrm{C} \\qquad \\mathrm{Re} = ' + kRe(hq.Re) + ' \\qquad \\mathrm{Pr} = ' + kn(hq.Pr, hq.Pr < 10 ? 3 : 0) + ' \\qquad T_{\\text{cara}} = ' + kn(hq.Tface, 1) + '\\ ^\\circ\\mathrm{C} \\\\ h_p = \\frac{' + kn(hq.k, 4) + '}{' + kn(g.T, 3) + '} \\times ' + kn(hq.Kh, 2) + ' \\times (' + kRe(hq.Re) + ')^{2/3} \\\\ \\times ' + kn(hq.Pr, 3) + '^{1/3} \\times \\left(\\frac{\\mu}{\\mu_w}\\right)^{0{,}14} \\times ' + kn(hq.Gc, 3) + ' \\\\ = ' + kn(hq.hp, 0) + '\\ \\mathrm{W/(m^2\\cdot K)}',
            libro: [C15 + '#eq-mez-nu', 'Libro, ecuación 15.8'] },
          { titulo: 'La película del vapor',
            texto: 'El condensado baja en flujo laminar por la pared recta mojada, y su coeficiente sale de Nusselt, con las propiedades del condensado a Tₛ − 3ΔTₒ/4. La caída en el condensado sale del mismo tanteo.',
            ec: 'h_s = 0{,}943\\left(\\frac{k_f^3\\,\\rho_f^2\\,g\\,\\hat H_{fg}}{\\Delta T_o\\,L_w\\,\\mu_f}\\right)^{1/4}',
            num: 'T_s = ' + kn(s.Tw, 1) + '\\ ^\\circ\\mathrm{C} \\qquad \\hat H_{fg} = ' + kn(hq.hfg / 1000, 1) + '\\ \\mathrm{kJ/kg} \\\\ \\Delta T_o = ' + kn(hq.dTo, 2) + '\\ \\mathrm{K} \\qquad L_w = ' + kn(hq.Lw, 3) + '\\ \\mathrm{m} \\\\ h_s = ' + kn(hq.hs, 0) + '\\ \\mathrm{W/(m^2\\cdot K)}',
            fuente: 'El condensado sale de IAPWS-95 a 0,5 MPa y el calor latente, de la saturación de IAPWS-95, como en el libro.', libro: [C15 + '#eq-mez-nusselt', 'Libro, ecuación 15.13'] },
          { titulo: 'El tiempo del lote',
            texto: hq.fija ? 'Las propiedades de ' + (r.fl.pl ? 'el puré' : 'este líquido') + ' no cambian con la temperatura, y U se toma constante, el de media carrera, como en el ejemplo de la marmita del libro. El balance del lote, m·cₚ·dT/dt = U·A·(Tₛ − T), da entonces la forma cerrada, con el tiempo hasta el objetivo; con el tiempo deseado, el área que haría falta.'
              : 'U cambia con la temperatura del lote, y el balance m·cₚ·dT/dt = U·A·(Tₛ − T) se integra por pasos, como en el libro: en cada paso, U sale de las dos películas y las caras de la pared por tanteo, y cₚ, de la temperatura del lote. El tiempo va con 1/A, y de ahí sale el área para el tiempo deseado. Con U constante, el de media carrera, la forma cerrada da casi lo mismo.',
            ec: hq.fija ? '\\ln\\frac{T_s - T_0}{T_s - T} = \\frac{U A\\,t}{m_b\\,c_p} \\qquad A = \\pi D_t L_w' : 'm_b\\,c_p\\,\\frac{dT}{dt} = U A\\,(T_s - T) \\qquad A = \\pi D_t L_w',
            num: 'm_b = ' + kn(hq.mass, 0) + '\\ \\mathrm{kg} \\quad c_p = ' + kn(hq.cp, 0) + '\\ \\mathrm{J/(kg\\cdot K)} \\quad A = ' + kn(hq.A, 2) + '\\ \\mathrm{m^2} \\\\ ' + (!hq.t ? '\\text{el lote no se calienta o no llega}' : (hq.fija
              ? 't = \\frac{' + kn(hq.mass, 0) + ' \\times ' + kn(hq.cp, 0) + '}{' + kn(hq.U, 0) + ' \\times ' + kn(hq.A, 2) + '} \\ln\\frac{' + kn(s.Tw, 1) + ' - ' + kn(s.T0, 0) + '}{' + kn(s.Tw, 1) + ' - ' + kn(s.Tgoal, 0) + '} = ' + kn(hq.t / 60, 1) + '\\ \\mathrm{min}'
              : '\\Delta t = ' + kn(hq.dt, hq.dt < 10 ? 2 : 0) + '\\ \\mathrm{s} \\quad t = ' + kn(hq.t / 60, 1) + '\\ \\mathrm{min} \\\\ \\text{con } U = ' + kn(hq.U, 0) + '\\text{ constante: } ' + kn(hq.tCerr / 60, 1) + '\\ \\mathrm{min}')
              + ' \\\\ A_{\\text{req}} = A\\,\\frac{t}{t_{\\text{deseado}}} = ' + kn(hq.Areq, 2) + '\\ \\mathrm{m^2}\\ (' + kn(s.tH, 0) + '\\ \\mathrm{min})'),
            res: hq.steam ? 'El vapor que se condensa, el calor que toma el lote dividido por el calor latente del vapor, es ' + un(hq.steam, hq.steam < 10 ? 2 : 0, 'kg') + '.' : '',
            libro: [C15 + '#eq-mez-lote', 'Libro, ecuación 15.9'] },
          { titulo: 'La cara de la pared',
            texto: 'En Bogotá el agua hierve a 91,3 °C, y una pared más caliente que eso hierve el líquido que la toca. El vidrio tiene además un límite: el capítulo 15 pone 124 K, el del vapor a 4,00 bara con el lote a 20 °C, en el borde de lo que aguanta; más que eso pide calentar por etapas.',
            res: 'A media carrera la cara de la pared del lado del lote llega a ' + un(hq.Tface, 1, '°C') + (hq.TfaceFin != null ? ', y con el lote ya en ' + un(s.Tgoal, 0, '°C') + ', a ' + un(hq.TfaceFin, 1, '°C') : '') + (hq.pared.vidrio ? '. El vapor le lleva ' + un(s.Tw - s.T0, 0, 'K') + ' al lote frío.' : '.'),
            libro: [C15 + '#exm-mez-calor', 'Libro, ejemplo 15.3'] }
        ],
        libro: [[C15 + '#sec-mez-calor', 'Sección 15.7, El calor por la camisa'], [C15 + '#exm-mez-calor', 'Ejemplo 15.3, el calentamiento del lote'], [C15 + '#exm-mez-marmita', 'Ejemplo 15.6, la marmita de puré'], [C15 + '#tbl-mez-resistencias', 'Tabla 15.5, las resistencias del reactor']]
      };
    }
  };

  /* ================= 9. La hoja del agitador ================= */
  var HOJA_FIG = {
    titulo: 'La hoja de datos', tipo: 'html', vista: [440, 440], ancha: true,
    alt: 'La hoja de datos del agitador en pantalla: el servicio, el tanque, el impulsor, la potencia y el motor, la mezcla, lo que lleva el líquido, el escalado y el calor.',
    montar: function (div) { this.d = document.createElement('div'); this.d.className = 'ag-html'; div.appendChild(this.d); },
    poner: function (r) {
      var g = r.geo, imp = r.imp, fl = r.fl, s = r.s, P = r.P, need = r.Pmot / (s.alt * s.tope), so = r.sol, dq = r.drops, gq = r.gas, hq = r.heat, c = critDe(r);
      var filas = [
        ['El servicio'], ['Líquido', fl.name + (fl.T ? ' a ' + un(r.Tf, 0, '°C') : '')], ['Densidad y viscosidad', un(P.rho, 1, 'kg/m³') + '; ' + fMu(P.mu)],
        ['El tanque'], ['Diámetro y altura del líquido', un(g.T, 2, 'm') + ' × ' + un(g.H, 2, 'm')], ['Volumen', fV(g.V)], ['Fondo', g.eli ? 'elíptico 2:1' : 'plano'], ['Bafles', r.baff ? '4 de ' + fL(g.B) : (imp.close ? 'no lleva' : 'sin bafles')],
        ['El impulsor'], ['Tipo', imp.name], ['Diámetro y altura sobre el fondo', fL(g.D) + ' a ' + fL(g.C)], ['Velocidad y punta', rpm(s.rpm) + '; ' + un(r.tip, 2, 'm/s'), !!M.tipMax(imp) && r.tip > M.tipMax(imp)],
        ['Potencia y motor'], ['Reynolds y número de potencia', fRe(r.Re) + '; ' + npTxt(r.NpG)], ['Potencia al eje', fW(r.Pw) + ' (' + un(r.PV / 1000, 3, 'kW/m³') + ')'], ['La mayor que puede pedir', fW(r.Pmot)], ['Lo que debe dar el motor', fW(need)], ['Motor normalizado', fKW(r.motor), !r.motor], ['Par en el eje', un(r.PwU / r.omega, r.PwU / r.omega < 10 ? 2 : 0, 'N·m')],
        ['La mezcla'], ['Bombeo y una vuelta del tanque', un(r.Q * 1000, r.Q < 0.01 ? 2 : 1, 'L/s') + '; ' + fT(r.tc)], ['t₉₅ de Grenville', r.th95 ? fT(r.th95) : 'sin correlación'], ['Escala de Kolmogorov', um(r.etaK) + ' de media']
      ];
      if (so) filas.push(['Los sólidos'], so.NJ ? ['Velocidad de Joosten y margen', rpm(so.NJ * 60) + '; ' + num(so.ratio, 2), so.ratio < 1] : (so.Njs ? ['Nⱼₛ y margen', rpm(so.Njs * 60) + '; ' + num(so.ratio, 2), so.ratio < 1] : ['Correlación', 'no aplica']));
      if (dq) filas.push(['Las gotas'], ['d₃₂ y Weber', um(dq.d32) + '; ' + num(dq.We, 0), dq.d32 < r.etaK || r.Re < 1e4]);
      if (gq) filas.push(['El gas'], ['Régimen y kLa', (gq.reg || 'sin correlación') + '; ' + un(gq.kLa * 3600, 0, 'h⁻¹'), gq.reg === 'inundado']);
      filas.push(['El escalado'], ['Otra escala, con ' + c.short, fV(r.scale.V2) + ': ' + rpm(c.rpm2) + ', ' + fW(c.P2)]);
      filas.push(['El calor'], ['Pared y vapor', hq.pared.name.toLowerCase() + '; ' + un(s.Tw, 1, '°C')], ['Calentar', s.Tgoal > s.T0 ? (hq.t ? un(s.T0, 0, '°C') + ' → ' + un(s.Tgoal, 0, '°C') + ' en ' + fTm(hq.t) : (hq.U ? 'no llega' : 'sin correlación')) : 'no se calienta']);
      this.d.innerHTML = '<dl class="ag-hoja">' + filas.map(function (f) { return f.length === 1 ? '<h4>' + f[0] + '</h4>' : '<dt>' + f[0] + '</dt><dd' + (f[2] ? ' class="al"' : '') + '>' + f[1] + '</dd>'; }).join('') + '</dl>';
    }
  };
  var DIAG_FIG = {
    titulo: 'El diagnóstico', tipo: 'html', vista: [400, 440],
    alt: 'La lista de notas del diagnóstico del sistema en pantalla: los problemas, que impiden que el agitador haga su trabajo, y las advertencias, que piden revisar una correlación o una regla de los capítulos 14 y 15.',
    montar: function (div) { this.d = document.createElement('div'); this.d.className = 'ag-html'; div.appendChild(this.d); },
    poner: function (r) {
      var orden = { c: 0, w: 1, ok: 2 }, ws = r.warn.slice().sort(function (a, b) { return orden[a.sev] - orden[b.sev]; });
      this.d.innerHTML = '<ul class="ag-diag">' + ws.map(function (w) {
        return '<li class="' + (w.sev === 'c' ? 'c' : (w.sev === 'ok' ? 'ok' : '')) + '">' + XL.ico(w.sev === 'ok' ? 'ok' : (w.sev === 'c' ? 'alerta' : 'info')) + '<div><span class="e">' + (w.sev === 'c' ? 'Problema' : (w.sev === 'ok' ? 'Bien' : 'Advertencia')) + '</span>' + esc(notaTxt(w.t)) + '</div></li>';
      }).join('') + '</ul>';
    }
  };
  var HOJA = {
    id: 'hoja', titulo: 'La hoja del agitador', corto: 'Hoja',
    pregunta: '¿Qué pide el agitador completo, y qué le falta o le sobra al sistema?',
    controles: ['imp', 'baff', 'lrpm', 'DT'], mas: ['lT', 'HT', 'CT', 'fondo', 'fluid', 'Tf', 'alt', 'tope', 'solids', 'gotas', 'gas'], datos: ['lrpm', 'DT'],
    kpis: function (r) {
      var d = diag(r);
      return [
        { etiqueta: 'Potencia al eje', valor: fW(r.Pw).split(NB)[0], unidad: fW(r.Pw).split(NB)[1], nota: un(r.PV / 1000, 3, 'kW/m³') },
        { etiqueta: 'Motor', valor: r.motor ? iec(r.motor) : '> 315', unidad: 'kW', nota: 'con la altitud y el tope', alerta: !r.motor },
        { etiqueta: 'Notas del diagnóstico', valor: String(d.c + d.a), nota: cuentaNotas(d), alerta: d.c > 0 }
      ];
    },
    veredicto: function (r) {
      var d = diag(r);
      if (d.c) return { alerta: true, html: 'El sistema tiene <b>' + cuentaNotas({ c: d.c, a: 0 }) + '</b>' + (d.a ? ' y ' + cuentaNotas({ c: 0, a: d.a }) : '') + ': las notas están en «Gráficas», primero los problemas.' };
      if (d.a) return { alerta: false, html: 'El agitador hace su trabajo, con <b>' + cuentaNotas(d) + '</b> que piden revisar una correlación o una regla.' };
      return { alerta: false, html: 'El sistema es coherente: régimen ' + regTxt(r) + ', sin vórtice y con la potencia que pide la geometría.' };
    },
    figuras: [HOJA_FIG, DIAG_FIG],
    calculo: function (r) {
      var need = r.Pmot / (r.s.alt * r.s.tope), d = diag(r);
      return {
        intro: 'La selección termina en una hoja de datos, como la de una bomba: el servicio, el tanque, el impulsor, la potencia y el motor, y lo que el líquido lleva. El diagnóstico revisa el sistema contra las reglas de los capítulos 14 y 15.',
        pasos: [
          { titulo: 'El motor',
            texto: 'De todos los números de la hoja, el que se compra es el motor: la mayor potencia que puede pedir el impulsor, dividida por lo que el motor da en la altitud y por el tope, y redondeada al tamaño normalizado que sigue.',
            ec: 'P_{\\text{motor}} \\ge \\frac{P_{\\text{máx}}}{f_{\\text{alt}}\\,f_{\\text{tope}}}',
            num: 'P_{\\text{motor}} \\ge \\frac{' + kW(r.Pmot) + '}{' + kn(r.s.alt, 2) + ' \\times ' + kn(r.s.tope, 2) + '} = ' + kW(need) + ' \\qquad \\Rightarrow\\; ' + (r.motor ? iec(r.motor).replace(',', '{,}') + '\\ \\mathrm{kW}' : '\\text{más de 315 kW}'),
            libro: [C14 + '#el-motor', 'Libro, sección 14.3.2, El motor'] },
          { titulo: 'La hoja de datos',
            texto: 'Una solicitud de cotización dice los líquidos, los sólidos y los gases, sus cantidades y cuál importa más, si el proceso es por lotes o continuo, el tamaño y la densidad de las partículas y lo que se busca con la agitación. El proveedor completa el agitador. La hoja de esta escena junta los números del sistema en pantalla, que salen de las escenas anteriores.',
            libro: [C14 + '#tbl-agi-hoja-datos', 'Libro, tabla 14.8'] },
          { titulo: 'El diagnóstico',
            texto: 'Cada nota sale de una regla o del intervalo de una correlación de los capítulos 14 y 15: el régimen que le sirve a cada impulsor, la punta que da un fabricante, el intervalo de Grenville, las 200 vueltas, el margen de suspensión, el gas con impulsores axiales, el intervalo de las gotas, la altura del líquido que alcanza un impulsor y los límites de la pared caliente. Un problema impide que el agitador haga su trabajo; una advertencia pide revisar un número.',
            res: 'El sistema tiene ' + cuentaNotas(d) + '.',
            libro: [C14 + '#sec-agi-planta', 'Libro, sección 14.10'] }
        ],
        libro: [[C14 + '#sec-agi-hoja-datos', 'La hoja de datos del agitador'], [C14 + '#sec-agi-planta', 'Sección 14.10, Fallas en planta'], [C15 + '#sec-mez-planta', 'Sección 15.10, Diagnóstico en planta']]
      };
    }
  };

  /* ================= El explorador ================= */
  XL.explorador({
    id: 'agitacion',
    nombre: 'Simulador de agitación',
    capitulo: '14',
    curso: 'POU · 2027-10',
    limpiar: ['pou-agitacion:'],
    rielCelular: 'rejilla',   // las nueve escenas, de a tres por fila en el celular
    modelo: { caso: M.CASO, calcular: M.calcular, ajustar: ajustar },
    libro: { pie: 'El modelo es el de los capítulos 14 y 15 del libro.', enlaces: [[C14, 'Capítulo 14'], [C15, 'Capítulo 15']] },
    controles: CONTROLES,
    configuraciones: CONFIGURACIONES,
    textos: { configuraciones: 'Al cargar una, el sistema completo cambia al de la tarjeta: impulsor, tanque, velocidad, líquido, sólidos, gotas o gas, escalado y calor. Los resultados de cada tarjeta salen del mismo modelo.' },
    partes: [
      { titulo: 'El tanque', escenas: [TANQUE, POTENCIA] },
      { titulo: 'La mezcla', escenas: [MEZCLA, SOLIDOS, GOTAS, GAS] },
      { titulo: 'Escala y calor', escenas: [ESCALADO, CALOR] },
      { titulo: 'El diseño', escenas: [HOJA] }
    ]
  });
})();
export default def;
