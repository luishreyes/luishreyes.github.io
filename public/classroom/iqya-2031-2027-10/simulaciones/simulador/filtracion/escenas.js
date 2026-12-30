import Modelo from './modelo.js';
let def;
const XL = Object.create(window.XL); XL.explorador = d => { def = d; };
/* El explorador: el armazón (/classroom/explorador-libro.js) pone la página; aquí van los controles, las
   configuraciones y las siete escenas: las tres de la winterización y las cuatro de la torta, cada una con sus dos
   figuras (en SVG; la prensa y el tambor, las isométricas del skill anatomy). */
(function () {
  'use strict';
  var M = Modelo;
  var D = XL.dib, C = D.C, s = D.el, tx = D.texto, set = D.attrs, entre = D.entre, azar = D.azar, suave = D.suave, mezcla = D.mezcla;
  var num = XL.num, un = XL.un, pct = XL.pct, kn = XL.kn, kc = XL.kc, NB = XL.NB, reducido = XL.reducido;

  function mbar(bar) { var m = bar * 1000; return un(m, m < 3 ? 1 : 0, 'mbar'); }
  function placasTxt(n) { return n === 1 ? 'una placa' : n + NB + 'placas'; }
  function colorFrio(T) { return mezcla(C.agua, C.aguaO, entre((20 - T) / 20, 0, 1) * 0.85); }

  /* ================= Los controles: cada uno cambia solo su clave ================= */
  var CONTROLES = {
    T: { etiqueta: 'Temperatura del enfriado', min: 0, max: 20, paso: 0.5, decimales: 1, unidad: '°C' },
    Tllega: { etiqueta: 'Temperatura del aceite que llega', min: 15, max: 30, paso: 0.5, decimales: 1, unidad: '°C', nota: 'la del florentino' },
    kgh: { etiqueta: 'Aceite que llega por hora', min: 5, max: 40, paso: 0.1, decimales: 1, unidad: 'kg/h' },
    loteH: { etiqueta: 'Horas de aceite por lote', min: 4, max: 16, paso: 1, decimales: 0, unidad: 'h' },
    reposo: { etiqueta: 'Horas de reposo', min: 0, max: 24, paso: 0.5, decimales: 1, unidad: 'h' },
    libre: { etiqueta: 'Agua libre que trae el aceite', min: 0, max: 1000, paso: 10, decimales: 0, unidad: 'mg/kg', nota: 'ilustrativa' },
    db: { etiqueta: 'Gota más grande que deja el florentino', min: 6, max: 30, paso: 0.1, decimales: 1, unidad: 'µm' },
    da: { etiqueta: 'Gota más pequeña del agua libre', min: 0.5, max: 5, paso: 0.1, decimales: 1, unidad: 'µm' },
    hd: { etiqueta: 'Altura del líquido sobre el diámetro', min: 0.5, max: 2, paso: 0.05, decimales: 2 },
    placas: { etiqueta: 'Placas de 400 × 400 mm', tipo: 'contador', min: 1, max: 12, menos: 'Una placa menos', mas: 'Una placa más',
      formato: function (v) { return v + ' (' + un(v * M.PLACA, 2, 'm²') + ')'; }, salida: function (v) { return un(v * M.PLACA, 2, 'm²'); } },
    grado: { etiqueta: 'Grado de la placa', tipo: 'opciones', opciones: ['K 900', 'K 250', 'K 100', 'EKS'], nota: 'la más abierta a la izquierda' },
    cap: { etiqueta: 'Agua que retiene cada m² de placa', min: 50, max: 200, paso: 5, decimales: 0, unidad: 'g/m²', nota: 'ilustrativa' },
    tf: { etiqueta: 'Horas para pasar el lote', min: 1, max: 4, paso: 0.5, decimales: 1, unidad: 'h' },
    dpAdm: { etiqueta: 'Caída limpia admisible', min: 0.05, max: 0.5, paso: 0.05, decimales: 2, unidad: 'bar' },
    // la torta
    ensayo: { etiqueta: 'Presión del ensayo, kPa', tipo: 'opciones',
      opciones: M.RUTH.psi.map(function (p, i) { return { valor: i, texto: num(p * M.PSI / 1000, 0) }; }),
      formato: function (v) { return un(M.RUTH.psi[v] * M.PSI / 1000, 1, 'kPa') + ' (' + un(M.RUTH.psi[v], 1, 'psi') + ')'; } },
    primero: { etiqueta: 'El primer punto', tipo: 'opciones', opciones: [{ valor: false, texto: 'fuera del ajuste' }, { valor: true, texto: 'dentro' }] },
    muR: { etiqueta: 'Viscosidad del agua a 25 °C', tipo: 'opciones', opciones: [{ valor: 'iapws', texto: '0,890 mPa·s' }, { valor: 'mccabe', texto: '0,886 mPa·s' }], nota: 'la de la IAPWS o la de McCabe' },
    dpH: { etiqueta: 'Presión del ensayo', min: 40, max: 400, paso: 5, unidad: 'kPa', formato: function (v) { return kpa(v); } },
    cH: { etiqueta: 'Sólido por litro de filtrado', min: 10, max: 50, paso: 0.5, decimales: 1, unidad: 'g/L' },
    tela: { etiqueta: 'La tela', tipo: 'opciones', opciones: [{ valor: 1, texto: 'limpia' }, { valor: 3, texto: 'usada, tres veces' }] },
    mano: { etiqueta: 'El cronómetro', tipo: 'opciones', opciones: [{ valor: false, texto: 'exacto' }, { valor: true, texto: 'a mano' }] },
    ntu: { etiqueta: 'Turbiedad de la quebrada', min: 5, max: 100, paso: 5, decimales: 0, unidad: 'NTU' },
    acond: { etiqueta: 'El lodo', tipo: 'opciones', opciones: [{ valor: true, texto: 'con polímero' }, { valor: false, texto: 'sin polímero' }] },
    pT: { etiqueta: 'Presión de trabajo', min: 1.5, max: 15, paso: 0.5, decimales: 1, unidad: 'barg', nota: 'el aire de la planta llega a 7 barg' },
    bC: { etiqueta: 'Espesor de las cámaras', min: 10, max: 40, paso: 1, decimales: 0, unidad: 'mm' },
    qB: { etiqueta: 'Caudal de la bomba', min: 0.2, max: 2, paso: 0.1, decimales: 1, unidad: 'm³/h', nota: 'ilustrativo' },
    sL: { etiqueta: 'Compresibilidad de la torta', tipo: 'opciones', opciones: [{ valor: 0.35, texto: 's = 0,35' }, { valor: 0.8, texto: 's = 0,8' }, { valor: 0, texto: 's = 0' }] },
    nC: { etiqueta: 'Cámaras de 400 × 400 mm', tipo: 'contador', min: 10, max: 40, menos: 'Una cámara menos', mas: 'Una cámara más',
      formato: function (v) { return v + ' (' + un(v * 0.32, 1, 'm²') + ')'; }, salida: function (v) { return un(v * 0.32, 1, 'm²') + ' de tela'; } },
    tM: { etiqueta: 'Horas para abrir, descargar y cerrar', min: 0.25, max: 3, paso: 0.25, unidad: 'h', nota: 'ilustrativa',
      formato: function (v) { return un(v, Math.abs(v * 2 - Math.round(v * 2)) > 1e-9 ? 2 : v % 1 ? 1 : 0, 'h'); } },
    susp: { etiqueta: 'La suspensión', tipo: 'opciones', opciones: [{ valor: 'carbonato', texto: 'carbonato' }, { valor: 'lodo', texto: 'lodo de alumbre' }] },
    vel: { etiqueta: 'Velocidad del tambor', min: Math.log10(3e-4), max: Math.log10(2), paso: 0.01, nota: 'escala logarítmica',
      formato: function (v) { return rpmTxt(Math.pow(10, v)); } },
    phi: { etiqueta: 'Fracción sumergida', min: 0.1, max: 0.5, paso: 0.01, formato: function (v) { return pct(v); } },
    vac: { etiqueta: 'Vacío', min: 10, max: 71, paso: 0.5, decimales: 1, unidad: 'kPa', nota: 'en Bogotá, hasta 71 kPa' },
    desc: { etiqueta: 'Torta mínima que suelta la descarga', tipo: 'opciones', opciones: [{ valor: 1, texto: '1 mm' }, { valor: 3, texto: '3 mm' }, { valor: 6, texto: '6 mm' }, { valor: 10, texto: '10 mm' }],
      nota: 'rodillo, banda, cuchilla y cuchilla con finos', formato: function (v) { return { 1: 'rodillo, 1 mm', 3: 'banda, 3 mm', 6: 'cuchilla, 6 mm', 10: 'finos, 10 mm' }[v]; } }
  };

  /* ================= Las configuraciones ================= */
  function saturadas(r) { return r.carga > 1; }
  var CONFIGURACIONES = [
    { id: 'caso', ceja: 'Los ejemplos del libro', titulo: 'El caso del libro', cambios: {}, alerta: saturadas,
      fija: 'La winterización del ejemplo 18.5 (enfriado a 5 °C, 8 h de reposo y seis placas K 250), el ensayo de Ruth a 338,5 kPa, la prensa del lodo con 25 cámaras a 6 barg y el tambor de McCabe.',
      resultado: function (r) { return un(r.g, 0, 'g') + ' de agua al filtro; las placas terminan al ' + pct(r.carga) + ', y la prensa se llena en ' + horas(r.pr.F.t) + '.'; } },
    { id: 'sinreposo', ceja: 'Variante del caso', titulo: 'Sin reposo', cambios: { reposo: 0 }, alerta: saturadas,
      fija: 'Después del enfriado, el aceite va directo al filtro, sin reposar.',
      resultado: function (r) { return un(r.g, 0, 'g') + ' al filtro; ' + (r.carga > 1 ? 'las seis placas se saturan y hacen falta ' + r.nAgua + '.' : 'las placas terminan al ' + pct(r.carga) + '.'); } },
    { id: 'reposo16', ceja: 'Variante del caso', titulo: 'Reposo de 16 h', cambios: { reposo: 16 }, alerta: saturadas,
      fija: 'El reposo dura el doble: 16 h en lugar de 8.',
      resultado: function (r) { return un(r.g, 0, 'g') + ' al filtro; bastarían ' + placasTxt(r.nAgua) + '.'; } },
    { id: 'quince', ceja: 'Variante del caso', titulo: 'Enfriado a 15 °C', cambios: { T: 15 }, alerta: saturadas,
      fija: 'El lote se enfría solo hasta 15 °C, con el mismo reposo.',
      resultado: function (r) { return un(r.g, 0, 'g') + ' al filtro, pero el aceite se queda con ' + un(r.queda, 0, 'mg/kg') + ' de agua disuelta.'; } },
    // la torta
    { id: 'ruth46', ceja: 'La torta · ejemplo 18.1', titulo: 'El ensayo a 46 kPa', cambios: { ensayo: 0 },
      fija: 'El ensayo de Ruth a 6,7 psi, la presión más baja de los cinco.',
      resultado: function (r) { return 'La torta resiste ' + hc(r.ru.alfa, 2) + ' m/kg y la tela ' + hc(r.ru.Rm, 2) + ' m⁻¹.'; } },
    { id: 'mitad', ceja: 'La torta · sección 18.3', titulo: 'La mitad de la presión', cambios: { dpH: 170 },
      fija: 'El ensayo de hoja a 170 kPa, con la suspensión y la tela del caso.',
      resultado: function (r) { return 'Los 6 L salen en ' + un(r.ho.t6, 0, 's') + ', ' + pct(r.ho.t6 / r.ho.tEn(338.5, r.s.cH) - 1) + ' más que a 338,5 kPa.'; } },
    { id: 'doble', ceja: 'La torta · sección 18.3', titulo: 'El doble de sólidos', cambios: { cH: 47 },
      fija: 'El ensayo de hoja a 338,5 kPa con 47 g de carbonato por litro de filtrado.',
      resultado: function (r) { return 'Pendiente de ' + un(r.ho.pend, 2, 's/L²') + '; los 6 L salen en ' + un(r.ho.t6, 0, 's') + '.'; } },
    { id: 'usada', ceja: 'La torta · sección 18.3', titulo: 'La tela usada', cambios: { tela: 3 },
      fija: 'Una tela que resiste tres veces lo que la limpia, en el ensayo de hoja a 338,5 kPa.',
      resultado: function (r) { return 'Ordenada de ' + un(r.ho.ord, 1, 's/L') + '; con los 6 L la tela se lleva el ' + pct(r.ho.tela6) + ' de la caída.'; } },
    { id: 'lluvia', ceja: 'La prensa · ejemplo 18.3', titulo: 'La quebrada a 100 NTU', cambios: { ntu: 100 },
      alerta: function (r) { return r.pr.pide > r.pr.porDia; },
      fija: 'El mes de las lluvias: el lodo de la planta con la quebrada a 100 NTU.',
      resultado: function (r) { return un(r.pr.kgD, 1, 'kg/d') + ' de sólidos: el lodo pide ' + num(r.pr.pide, 2) + ' ciclos al día y caben ' + r.pr.porDia + '.'; } },
    { id: 'crudo', ceja: 'La prensa · ejemplo 18.3', titulo: 'Sin polímero', cambios: { acond: false },
      alerta: function (r) { return r.pr.pide > r.pr.porDia; },
      fija: 'El lodo entra a la prensa sin acondicionar, con diez veces la resistencia.',
      resultado: function (r) { return 'La prensa tarda ' + horas(r.pr.F.t) + ' en llenarse' + (r.pr.porDia < 1 ? ': no cabe ni un ciclo en un día.' : '.'); } },
    { id: 'tres', ceja: 'La prensa · sección 18.4', titulo: 'El aire a 3 barg', cambios: { pT: 3 },
      fija: 'El regulador del aire de la bomba baja a 3 barg, la mitad de la presión del caso.',
      resultado: function (r) { return 'La bomba llega a 3 barg a las ' + horas(r.pr.F.tc) + ' y las cámaras se llenan en ' + horas(r.pr.F.t) + '.'; } },
    { id: 'blanda', ceja: 'La prensa · sección 18.4', titulo: 'Una torta muy compresible', cambios: { sL: 0.8 },
      alerta: function (r) { return r.pr.ciclo > 8; },
      fija: 'El lodo con polímero, pero con una torta de s = 0,8 en lugar de 0,35.',
      resultado: function (r) { return 'Llega a 6 barg a las ' + horas(r.pr.F.tc) + ' y tarda ' + horas(r.pr.F.t) + ' en llenarse, más de un turno.'; } },
    { id: 'tamborlodo', ceja: 'El tambor · ejemplo 18.4', titulo: 'El tambor con el lodo', cambios: { susp: 'lodo', vac: 50, desc: 3 },
      alerta: function (r) { return !r.ta.sube; },
      fija: 'El tambor de McCabe con el lodo acondicionado, a 0,5 bar de vacío y con descarga por banda.',
      resultado: function (r) { return 'Deja ' + mm(r.ta.L) + ' por vuelta; la torta de 3 mm pide ' + vueltaTxt(r.ta.rpmMin) + '.'; } }
  ];

  /* ================= 1. El enfriado ================= */
  var ENFRIADO = (function () {
    var S = {};
    var X0 = 54, X1 = 384, Y0 = 40, Y1 = 232;
    function xT(T) { return X0 + T / 30 * (X1 - X0); }
    function yW(w) { return Y1 - (w - 400) / 400 * (Y1 - Y0); }
    function dibujarTanque(r) {
      var T = S.Tvis, Tl = r.s.Tllega;
      S.camisa.setAttribute('fill', colorFrio(Math.min(T, Tl)));
      S.lecT.textContent = un(T, 1, '°C');
      var maxS = Math.max(1, M.disuelta(Tl) - M.disuelta(0)), ahora = Math.max(0, M.disuelta(Tl) - M.disuelta(T));
      var f = ahora / maxS;
      S.puntos.forEach(function (p) { p.el.setAttribute('opacity', p.u <= f ? 1 : 0); });
      S.lupa.forEach(function (p) { p.el.setAttribute('opacity', p.u <= f ? 1 : 0); });
      S.estadoTx.textContent = S.anim ? 'enfriando…' : '';
    }
    function repetir(r) { S.Tvis = r.s.Tllega; S.anim = { desde: r.s.Tllega, hasta: r.s.T, t: 0, dur: 1.8 }; }

    var tanque = {
      titulo: 'El tanque TK‑201 A', ancha: true, tipo: 'svg', vista: [400, 400], repetirTexto: 'Repetir el enfriado',
      alt: 'El tanque de winterización TK-201 A en corte, con su camisa de glicol, el termómetro TT-201 y un círculo de detalle donde aparecen las gotas finas de agua que salen de solución a medida que el aceite se enfría.',
      montar: function (g) {
        var x0 = 80, x1 = 250, xm = 165, yl = 90, yb = 314;
        s('line', { x1: 222, y1: 6, x2: 222, y2: 52, stroke: C.aceiteO, 'stroke-width': 4 }, g);
        tx(g, 232, 20, 'de TK‑203', 'f-ts');
        S.camisa = s('path', { d: 'M68 110V314A97 28 0 0 0 262 314V110Z', fill: colorFrio(20), stroke: C.tinta, 'stroke-width': 1.4 }, g);
        s('path', { d: 'M' + x0 + ' ' + yl + 'V' + yb + 'A85 20 0 0 0 ' + x1 + ' ' + yb + 'V' + yl + 'Z', fill: C.aceite }, g);
        s('line', { x1: x0, y1: yl, x2: x1, y2: yl, stroke: C.aceiteO, 'stroke-width': 1.4 }, g);
        S.gotas = s('g', {}, g);
        s('path', { d: 'M' + x0 + ' 62V' + yb + 'A85 20 0 0 0 ' + x1 + ' ' + yb + 'V62', class: 'f-pared' }, g);
        s('path', { d: 'M' + x0 + ' 62A85 14 0 0 1 ' + x1 + ' 62', class: 'f-pared' }, g);
        tx(g, xm, 112, 'aceite del lote', 'f-ts f-halo', 'middle');
        // la purga
        s('line', { x1: xm, y1: 334, x2: xm, y2: 394, stroke: C.tinta, 'stroke-width': 1.6 }, g);
        D.valvula(g, xm, 366, false);
        tx(g, xm + 16, 371, 'purga', 'f-ts');
        // el glicol de la camisa
        D.flecha(g, 262, 124, 300, 124, C.tinta, 1.6); tx(g, 304, 129, 'glicol', 'f-ts');
        D.flecha(g, 300, 300, 262, 300, C.tinta, 1.6); tx(g, 304, 305, 'glicol', 'f-ts');
        tx(g, 34, 352, 'camisa', 'f-ts', 'middle');
        s('line', { x1: 36, y1: 338, x2: 66, y2: 312, stroke: C.guia, 'stroke-width': 1 }, g);
        // el termómetro
        s('line', { x1: 55, y1: 170, x2: 96, y2: 170, stroke: C.tinta, 'stroke-width': 1.4 }, g);
        D.burbuja(g, 36, 170, 'TT', '201');
        S.lecT = tx(g, 36, 216, '', 'f-vg', 'middle');
        // la lupa
        var lx = 326, ly = 182, lr = 48, cx = 222, cy = 236, cr = 8;
        D.tangentes(cx, cy, cr, lx, ly, lr).forEach(function (q) { s('line', { x1: q[0], y1: q[1], x2: q[2], y2: q[3], stroke: C.guia, 'stroke-width': 1 }, g); });
        s('circle', { cx: cx, cy: cy, r: cr, fill: 'none', stroke: C.tinta, 'stroke-width': 1.2 }, g);
        var clip = s('clipPath', { id: 'lupa1' }, s('defs', {}, g));
        s('circle', { cx: lx, cy: ly, r: lr }, clip);
        s('circle', { cx: lx, cy: ly, r: lr, fill: C.aceite }, g);
        S.gLupa = s('g', { 'clip-path': 'url(#lupa1)' }, g);
        s('circle', { cx: lx, cy: ly, r: lr, fill: 'none', stroke: C.tinta, 'stroke-width': 1.6 }, g);
        tx(g, lx, 250, 'gotas que salen', 'f-ts', 'middle');
        tx(g, lx, 266, 'de solución,', 'f-ts', 'middle');
        tx(g, lx, 282, 'aumentadas', 'f-ts', 'middle');
        S.estadoTx = tx(g, 36, 236, '', 'f-ts', 'middle');
        // las gotas, cada una con el agua que tiene que salir para que aparezca
        var rnd = azar(11);
        S.puntos = []; S.lupa = [];
        for (var i = 0; i < 160; i++) {
          var px = x0 + 7 + rnd() * (x1 - x0 - 14), py = yl + 8 + rnd() * (yb - yl - 12);
          S.puntos.push({ u: (i + rnd()) / 160, el: s('circle', { cx: px.toFixed(1), cy: py.toFixed(1), r: 1.5, fill: C.azul, opacity: 0 }, S.gotas) });
        }
        for (i = 0; i < 36; i++) {
          var ang = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * (lr - 6);
          S.lupa.push({ u: (i + rnd()) / 36, el: s('circle', { cx: (lx + rr * Math.cos(ang)).toFixed(1), cy: (ly + rr * Math.sin(ang)).toFixed(1), r: (2 + rnd() * 2.4).toFixed(1), fill: C.aguaO, stroke: C.azul, 'stroke-width': 0.8, opacity: 0 }, S.gLupa) });
        }
        S.Tvis = M.CASO.Tllega; S.anim = null;
      },
      // el tanque sigue a la temperatura que se anima: al entrar, el enfriado completo; con un cambio, el tramo
      poner: function (r, modo) {
        var T = r.s.T;
        if (modo === 'entrar' && !reducido()) { repetir(r); dibujarTanque(r); }
        else if (modo !== 'cambio' || reducido()) { S.anim = null; S.Tvis = T; dibujarTanque(r); }
        else S.anim = { desde: S.Tvis, hasta: T, t: 0, dur: Math.min(1.6, 0.35 + Math.abs(S.Tvis - T) * 0.08) };
      },
      repetir: function (r) { repetir(r); },
      cuadro: function (dt, r) {
        if (!S.anim) return;
        S.anim.t += dt;
        var f = suave(S.anim.t / S.anim.dur);
        S.Tvis = S.anim.desde + (S.anim.hasta - S.anim.desde) * f;
        if (S.anim.t >= S.anim.dur) { S.Tvis = S.anim.hasta; S.anim = null; }
        dibujarTanque(r);
      }
    };

    var curva = {
      titulo: 'El agua disuelta', tipo: 'svg', vista: [400, 400],
      alt: 'Gráfica del agua disuelta en el aceite contra la temperatura, con el punto del aceite que llega del florentino, el punto después del enfriado y la diferencia que sale de solución; abajo, una barra con el agua disuelta al llegar partida en la que sale y la que se queda.',
      montar: function (g) {
        tx(g, X0, 24, 'agua disuelta en el aceite, mg/kg', 'f-t');
        S.hielo = s('rect', { x: xT(0), y: Y0, width: xT(3) - xT(0), height: Y1 - Y0, fill: C.fuera }, g);
        tx(g, xT(3) + 6, Y0 + 16, 'riesgo de hielo', 'f-ts f-halo');
        for (var T = 0; T <= 30; T += 5) { s('line', { x1: xT(T), x2: xT(T), y1: Y0, y2: Y1, class: 'f-rej' }, g); tx(g, xT(T), Y1 + 18, String(T), 'f-ts', 'middle'); }
        for (var w = 400; w <= 800; w += 100) { s('line', { x1: X0, x2: X1, y1: yW(w), y2: yW(w), class: 'f-rej' }, g); tx(g, X0 - 6, yW(w) + 4, String(w), 'f-ts', 'end'); }
        s('path', { d: 'M' + X0 + ' ' + Y0 + 'V' + Y1 + 'H' + X1, class: 'f-eje' }, g);
        tx(g, X1, Y1 + 38, 'temperatura, °C', 'f-t', 'end');
        var pts = [], ptsX = [];
        for (T = 0; T <= 30.001; T += 0.25) (T < 5 ? ptsX : pts).push(xT(T).toFixed(1) + ' ' + yW(M.disuelta(T)).toFixed(1));
        ptsX.push(pts[0]);
        s('path', { d: 'M' + ptsX.join('L'), fill: 'none', stroke: C.azul, 'stroke-width': 2.2, 'stroke-dasharray': '5 4' }, g);
        s('path', { d: 'M' + pts.join('L'), fill: 'none', stroke: C.azul, 'stroke-width': 2.4 }, g);
        S.guia = s('line', { stroke: C.guia, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, g);
        S.brazo = s('line', { stroke: C.azul, 'stroke-width': 3 }, g);
        S.punta = s('path', { fill: C.azul }, g);
        S.lbSale = tx(g, 0, 0, '', 'f-v f-azul f-halo');
        S.pLl = s('circle', { r: 6, fill: C.blanco, stroke: C.tinta, 'stroke-width': 1.6 }, g);
        S.lbLl = tx(g, 0, 0, '', 'f-v f-halo');
        S.pT = s('circle', { r: 7, fill: C.amarillo, stroke: C.tinta, 'stroke-width': 1.6 }, g);
        S.lbT = tx(g, 0, 0, '', 'f-v f-halo');
        // la barra: lo que traía, partido
        S.barTit = tx(g, X0, 296, '', 'f-t');
        S.barQ = s('rect', { x: X0, y: 306, height: 22, fill: C.metal, stroke: C.tinta, 'stroke-width': 1 }, g);
        S.barS = s('rect', { y: 306, height: 22, fill: C.aguaO, stroke: C.tinta, 'stroke-width': 1 }, g);
        S.lbQ = tx(g, X0, 346, '', 'f-v');
        S.lbS = tx(g, X1, 346, '', 'f-v f-azul', 'end');
        tx(g, X0, 372, 'Lo que se queda disuelto no lo quita ningún filtro.', 'f-ts');
        tx(g, X0, 390, 'La curva punteada, bajo 5 °C, es extrapolada.', 'f-ts');
      },
      poner: function (r) {
        var T = r.s.T, Tl = r.s.Tllega;
        set(S.hielo, { opacity: 1 });
        var xl = xT(entre(Tl, 0, 30)), yl = yW(r.wLl), xt = xT(T), yt = yW(r.wT);
        set(S.pLl, { cx: xl, cy: yl }); set(S.pT, { cx: xt, cy: yt });
        set(S.lbLl, { x: xl + 10, y: yl - 10 }); S.lbLl.textContent = 'llega: ' + num(r.wLl, 0);
        set(S.lbT, { x: xt + 12, y: yt + 20 }); S.lbT.textContent = 'después: ' + num(r.wT, 0);
        var hay = r.sale > 0.5;
        set(S.guia, { x1: xl, y1: yl, x2: xt, y2: yl, opacity: hay ? 1 : 0 });
        set(S.brazo, { x1: xt, y1: yl, x2: xt, y2: yt - 9, opacity: hay ? 1 : 0 });
        set(S.punta, { d: 'M' + xt + ' ' + (yt - 2) + 'L' + (xt - 6) + ' ' + (yt - 12) + 'L' + (xt + 6) + ' ' + (yt - 12) + 'Z', opacity: hay ? 1 : 0 });
        var izq = xt > X0 + 120;
        set(S.lbSale, { x: izq ? xt - 10 : xt + 10, y: (yl + yt) / 2 + 5, 'text-anchor': izq ? 'end' : 'start', opacity: hay ? 1 : 0 });
        S.lbSale.textContent = 'sale ' + num(r.sale, 0);
        var W = X1 - X0, fq = r.queda / r.wLl;
        S.barTit.textContent = 'agua disuelta al llegar: ' + un(r.wLl, 0, 'mg/kg');
        set(S.barQ, { width: W * fq }); set(S.barS, { x: X0 + W * fq, width: Math.max(0, W * (1 - fq)) });
        S.lbQ.textContent = 'se queda ' + num(r.queda, 0);
        S.lbS.textContent = hay ? 'sale ' + num(r.sale, 0) : '';
      }
    };

    return {
      id: 'enfriado', titulo: 'El enfriado', corto: 'Enfriado',
      pregunta: '¿Cuánta agua sale de solución cuando el lote se enfría?',
      controles: ['T'], mas: ['Tllega', 'kgh', 'loteH'], datos: ['T', 'Tllega'],
      kpis: function (r) {
        return [
          { etiqueta: 'Sale de solución', valor: num(r.sale, 0), unidad: 'mg/kg', nota: un(r.gSale, 1, 'g') + ' en el lote de ' + un(r.kg, 0, 'kg') },
          { etiqueta: 'Sigue disuelta', valor: num(r.queda, 0), unidad: 'mg/kg', nota: pct(r.fracQueda) + ' de la que traía' },
          { etiqueta: 'Viscosidad del aceite', valor: num(r.o.mu * 1000, 2), unidad: 'mPa·s', nota: un(r.muLl * 1000, 2, 'mPa·s') + ' a ' + un(r.s.Tllega, 0, '°C') }
        ];
      },
      veredicto: function (r) {
        if (r.s.T < 3) return { alerta: true, html: 'A ' + un(r.s.T, 1, '°C') + ' el agua libre puede congelarse en las placas del filtro y taparlas; el explorador avisa por debajo de 3 °C.' };
        if (r.sale <= 0) return { alerta: false, html: 'El aceite llega a ' + un(r.s.Tllega, 1, '°C') + ': si no se enfría por debajo de esa temperatura, no sale agua de solución.' };
        return { alerta: false, html: 'Enfriado a ' + un(r.s.T, 1, '°C') + ', el aceite suelta <b>' + un(r.sale, 0, 'mg/kg') + '</b> de agua en gotas finas; los ' + un(r.queda, 0, 'mg/kg') + ' que siguen disueltos no los quita ningún filtro.' };
      },
      prediccion: {
        base: { T: 5 }, llevar: { T: 0 },
        pregunta: function (rb) { return 'A 5 °C salen de solución ' + un(rb.sale, 0, 'mg/kg') + '. Si el aceite se enfría a 0 °C, ¿cuánta agua sale?'; },
        opciones: ['Un poco más que a 5 °C', 'El doble que a 5 °C', 'Lo mismo: a 5 °C ya salió toda'],
        instruccion: 'Lleve la temperatura del enfriado a 0 °C y mire el número de la izquierda.',
        cumple: function (st) { return st.T <= 0.001; },
        correcta: function (rn, rb) { var q = rn.sale / rb.sale; return q < 1.02 ? 2 : q > 1.8 ? 1 : 0; },
        explica: function (rn, rb) { return 'A 0 °C salen ' + un(rn.sale, 0, 'mg/kg') + ', ' + num(rn.sale - rb.sale, 0) + ' más que a 5 °C. La solubilidad del agua baja despacio con el frío, y ese poco más se paga con un aceite más viscoso (' + un(rn.o.mu * 1000, 2, 'mPa·s') + ') y con el riesgo de hielo en las placas.'; }
      },
      figuras: [tanque, curva],
      calculo: function (r) {
        var tr = M.tramo(r.s.T);
        return {
          intro: 'El lote llega al tanque con la temperatura del florentino y la camisa lo enfría. El cálculo responde cuánta agua deja de caber disuelta en el aceite frío, y qué pasa con ella.',
          pasos: [
            { titulo: 'El aceite como limoneno',
              texto: 'El explorador trata el aceite como d‑limoneno puro, su componente principal. La densidad y la viscosidad salen de un ajuste a medidas entre 10 y 80 °C, con la temperatura en kelvin; por debajo de 10 °C las dos fórmulas se usan fuera del intervalo medido.',
              ec: '\\rho = 1077{,}4 - 0{,}793\\,T \\qquad \\mu = 0{,}017\\,e^{1173/T}\\ \\ (\\mathrm{mPa\\cdot s})',
              num: 'T = ' + kn(r.s.T, 1) + ' + 273{,}15 = ' + kn(r.s.T + 273.15, 2) + '\\ \\mathrm{K} \\\\ \\rho = 1077{,}4 - 0{,}793 \\times ' + kn(r.s.T + 273.15, 2) + ' = ' + kn(r.o.rho, 1) + '\\ \\mathrm{kg/m^3} \\\\ \\mu = 0{,}017\\,e^{1173/' + kn(r.s.T + 273.15, 2) + '} = ' + kn(r.o.mu * 1000, 3) + '\\ \\mathrm{mPa\\cdot s}',
              fuente: 'Clará y coautores (2009), en las referencias del capítulo 18.', libro: ['filtracion.html#eq-fil-limoneno', 'Libro, ecuación 18.11'] },
            { titulo: 'El agua que cabe disuelta',
              texto: 'La solubilidad del agua en el limoneno baja con la temperatura. El explorador la toma de cinco valores del modelo de Li y Tamura, a 5, 10, 20, 25 y 35 °C, e interpola el logaritmo de la solubilidad contra el inverso de la temperatura absoluta. Por fuera de esos cinco puntos prolonga el tramo más cercano.',
              ec: '\\ln w = \\ln w_i + \\frac{1/T - 1/T_i}{1/T_{i+1} - 1/T_i}\\,\\ln\\frac{w_{i+1}}{w_i}',
              num: 'f = \\frac{1/' + kn(r.s.T + 273.15, 2) + ' - 1/' + kn(tr.T1 + 273.15, 2) + '}{1/' + kn(tr.T2 + 273.15, 2) + ' - 1/' + kn(tr.T1 + 273.15, 2) + '} = ' + kn(tr.f, 3) + ' \\\\ w = ' + tr.w1 + '\\left(\\frac{' + tr.w2 + '}{' + tr.w1 + '}\\right)^{' + kn(tr.f, 3) + '} = ' + kn(r.wT, 0) + '\\ \\mathrm{mg/kg}',
              res: 'Con la misma cuenta, el aceite que llega a ' + un(r.s.Tllega, 1, '°C') + ' puede tener disueltos ' + un(r.wLl, 0, 'mg/kg') + '.',
              fuente: 'Son estimaciones: el modelo se ajustó a 25 °C y aquí se extrapola. Las medidas en que se apoya, a esa temperatura, tienen una incertidumbre de una quinta parte del agua disuelta.', libro: ['filtracion.html#sec-fil-ceras', 'Libro, sección 18.12.11'] },
            { titulo: 'El agua que sale de solución',
              texto: 'El lote junta las horas de aceite que salen del florentino. Al enfriarlo, ya no puede tener disuelta toda el agua que traía, y la diferencia aparece en gotas muy finas que casi no caen en el reposo y terminan en el filtro.',
              ec: 'm_{\\text{lote}} = \\dot m\\,t_{\\text{lote}} \\qquad w_{\\text{sale}} = w(T_{\\text{llega}}) - w(T) \\qquad m_{\\text{sale}} = w_{\\text{sale}}\\,m_{\\text{lote}}',
              num: 'm_{\\text{lote}} = ' + kn(r.s.kgh, 2) + ' \\times ' + kn(r.s.loteH, 0) + ' = ' + kn(r.kg, 1) + '\\ \\mathrm{kg} \\\\ w_{\\text{sale}} = ' + kn(r.wLl, 0) + ' - ' + kn(r.queda, 0) + ' = ' + kn(r.sale, 0) + '\\ \\mathrm{mg/kg} \\\\ m_{\\text{sale}} = ' + kn(r.sale, 0) + ' \\times ' + kn(r.kg, 1) + '/1000 = ' + kn(r.gSale, 1) + '\\ \\mathrm{g}',
              res: 'Se queda disuelto ' + pct(r.fracQueda) + ' del agua que traía el aceite. Ningún filtro lo quita; para secarlo más haría falta un secante, como el sulfato de sodio anhidro.',
              fuente: 'El aceite que sale del florentino, ' + un(M.CASO.kgh, 2, 'kg/h') + ', es el del capítulo 17 del libro.', libro: ['filtracion.html#exm-fil-winter', 'Libro, ejemplo 18.5'] },
            { titulo: 'El límite del frío',
              texto: 'Más frío saca más agua de solución, pero el aceite se vuelve más viscoso y, cerca de 0 °C, el agua libre puede congelarse en las placas y taparlas. El explorador avisa por debajo de 3 °C. Las fuentes que cita el libro no dan una temperatura para un aceite destilado; el caso escoge 5 °C.',
              res: (function () { var c = M.calcular(Object.assign({}, r.s, { T: 0 })); return 'A 0 °C saldrían ' + un(c.sale, 0, 'mg/kg') + ', ' + num(c.sale - r.sale, 0) + ' más que con su temperatura de ' + un(r.s.T, 1, '°C') + ', y el aceite tendría ' + un(c.o.mu * 1000, 2, 'mPa·s') + '.'; })() }
          ],
          libro: [['filtracion.html#sec-fil-profundidad', 'Sección 18.7, El aceite frío'], ['filtracion.html#exm-fil-winter', 'Ejemplo 18.5, la winterización del aceite'], ['filtracion.html#eq-fil-limoneno', 'Ecuación 18.11, el limoneno']]
        };
      }
    };
  })();

  /* ================= 2. El reposo ================= */
  var REPOSO = (function () {
    var S = {};
    var x0 = 120, x1 = 300, Y0 = 62, Y1 = 318, N = 120, DUR = 5.5;
    var X0 = 50, X1 = 384, GY0 = 40, GY1 = 222;
    var LA = Math.log10(1), LB = Math.log10(30);
    function xd(d) { return X0 + (Math.log10(d) - LA) / (LB - LA) * (X1 - X0); }
    function yf(f) { return GY1 - f * (GY1 - GY0); }
    function capa(gr) { return Math.min(40, 1.0 * gr); }
    function dibujarTanque(r) {
      var t = S.t, H = r.H, alto = Y1 - Y0 - 6;
      S.gotas.forEach(function (q) {
        var z = q.z0 + q.v * t * 3600 / H;
        if (z >= 1) q.el.setAttribute('opacity', 0);
        else { q.el.setAttribute('opacity', 1); q.el.setAttribute('cy', (Y0 + 4 + z * alto).toFixed(1)); }
      });
      var gr = r.libre * r.etaEn(t) * r.kg / 1000, th = capa(gr);
      set(S.capa, { y: Y1 - th, height: th });
      S.lbCapa.setAttribute('y', Y1 - th - 18);
      S.lbCapa.style.opacity = th > 1 ? 1 : 0;
      S.reloj.textContent = r.s.reposo > 0 ? 'reposo: ' + num(t, 1) + ' h de ' + un(r.s.reposo, 1, 'h') : 'sin reposo';
      S.barra.setAttribute('width', r.s.reposo > 0 ? (x1 - x0) * t / r.s.reposo : 0);
    }

    var tanque = {
      titulo: 'El tanque en reposo', ancha: true, tipo: 'svg', vista: [400, 400], repetirTexto: 'Repetir el reposo',
      alt: 'El tanque de winterización en reposo, en corte, con gotas de agua de varios tamaños que caen hacia el fondo; las grandes caen más rápido. El agua que llega se junta en el fondo, sobre la válvula de purga.',
      montar: function (g) {
        S.camisa = s('rect', { x: x0 - 12, y: 84, width: x1 - x0 + 24, height: Y1 - 84 + 12, fill: colorFrio(5), stroke: C.tinta, 'stroke-width': 1.4 }, g);
        s('rect', { x: x0, y: Y0, width: x1 - x0, height: Y1 - Y0, fill: C.aceite }, g);
        s('line', { x1: x0, y1: Y0, x2: x1, y2: Y0, stroke: C.aceiteO, 'stroke-width': 1.4 }, g);
        S.capa = s('rect', { x: x0, width: x1 - x0, fill: C.aguaO }, g);
        S.gG = s('g', {}, g);
        s('path', { d: 'M' + x0 + ' 46V' + Y1 + 'H' + x1 + 'V46', class: 'f-pared' }, g);
        // la altura
        s('line', { x1: 92, x2: 92, y1: Y0, y2: Y1, stroke: C.tinta, 'stroke-width': 1.2 }, g);
        s('line', { x1: 86, x2: 98, y1: Y0, y2: Y0, stroke: C.tinta, 'stroke-width': 1.2 }, g);
        s('line', { x1: 86, x2: 98, y1: Y1, y2: Y1, stroke: C.tinta, 'stroke-width': 1.2 }, g);
        S.lbH = tx(g, 0, 0, '', 'f-v', 'middle'); set(S.lbH, { transform: 'translate(80 ' + ((Y0 + Y1) / 2) + ') rotate(-90)' });
        // el reloj
        S.reloj = tx(g, (x0 + x1) / 2, 18, '', 'f-v', 'middle');
        s('rect', { x: x0, y: 26, width: x1 - x0, height: 6, fill: C.rej }, g);
        S.barra = s('rect', { x: x0, y: 26, height: 6, fill: C.tinta }, g);
        // la purga
        var xm = (x0 + x1) / 2;
        s('line', { x1: xm, y1: Y1, x2: xm, y2: 372, stroke: C.tinta, 'stroke-width': 1.6 }, g);
        D.valvula(g, xm, 348, false);
        tx(g, xm + 16, 352, 'purga', 'f-ts');
        S.lbPurga = tx(g, xm + 16, 370, '', 'f-v');
        S.lbCapa = s('text', { x: x1 + 16, class: 'f-ts' }, g);
        s('tspan', { x: x1 + 16, dy: 0 }, S.lbCapa).textContent = 'agua';
        s('tspan', { x: x1 + 16, dy: 16 }, S.lbCapa).textContent = 'del fondo';
        tx(g, 200, 394, 'Las gotas van dibujadas más grandes que su tamaño real.', 'f-ts', 'middle');
        var rnd = azar(23);
        S.gotas = [];
        for (var i = 0; i < N; i++) S.gotas.push({ f: (i + rnd()) / N, z0: rnd(), x: x0 + 7 + rnd() * (x1 - x0 - 14), el: s('circle', { fill: C.aguaO, stroke: C.azul, 'stroke-width': 0.8 }, S.gG) });
        S.t = 0; S.corre = false;
      },
      poner: function (r, modo) {
        S.lbH.textContent = 'H = ' + un(r.H, 2, 'm');
        S.camisa.setAttribute('fill', colorFrio(Math.min(r.s.T, r.s.Tllega)));
        var la = Math.log(r.s.da), lb = Math.log(r.s.db);
        S.gotas.forEach(function (q) { q.d = Math.exp(la + q.f * (lb - la)) * 1e-6; q.v = r.v(q.d); q.el.setAttribute('r', (1.6 + 3.2 * q.f).toFixed(2)); q.el.setAttribute('cx', q.x.toFixed(1)); });
        S.lbPurga.textContent = 'se purgan ' + un(r.gPurga, 1, 'g');
        if (modo === 'entrar' && !reducido() && r.s.reposo > 0) { S.t = 0; S.corre = true; }
        else { S.t = r.s.reposo; S.corre = false; }
        dibujarTanque(r);
      },
      repetir: function (r) { if (r.s.reposo > 0 && !reducido()) { S.t = 0; S.corre = true; } },
      cuadro: function (dt, r) {
        if (!S.corre) return;
        S.t += dt * r.s.reposo / DUR;
        if (S.t >= r.s.reposo) { S.t = r.s.reposo; S.corre = false; }
        dibujarTanque(r);
      }
    };

    var fraccion = {
      titulo: 'La fracción que cae', tipo: 'svg', vista: [400, 400],
      alt: 'Gráfica de la fracción de cada tamaño de gota que llega al fondo en el reposo, contra el diámetro en escala logarítmica: crece con el cuadrado del diámetro hasta la gota de corte, donde llega a uno. La franja de las gotas que deja el florentino y el área bajo la curva dan la fracción purgada; abajo, una barra con el agua libre partida en la que se purga y la que sigue al filtro.',
      montar: function (g) {
        tx(g, X0, 24, 'fracción de cada tamaño que llega al fondo', 'f-t');
        S.banda = s('rect', { y: GY0, height: GY1 - GY0, fill: C.rej }, g);
        S.lbBanda = tx(g, 0, GY0 + 18, 'gotas del florentino', 'f-ts', 'middle');
        [1, 2, 5, 10, 20].forEach(function (d) { s('line', { x1: xd(d), x2: xd(d), y1: GY0, y2: GY1, class: 'f-rej' }, g); tx(g, xd(d), GY1 + 18, String(d), 'f-ts', 'middle'); });
        [0, 0.25, 0.5, 0.75, 1].forEach(function (f) { s('line', { x1: X0, x2: X1, y1: yf(f), y2: yf(f), class: 'f-rej' }, g); tx(g, X0 - 6, yf(f) + 4, num(100 * f, 0) + ' %', 'f-ts', 'end'); });
        S.area = s('path', { fill: C.aguaM, opacity: 0.85 }, g);
        s('path', { d: 'M' + X0 + ' ' + GY0 + 'V' + GY1 + 'H' + X1, class: 'f-eje' }, g);
        tx(g, X1, GY1 + 38, 'diámetro de la gota, µm (escala logarítmica)', 'f-t', 'end');
        S.curva = s('path', { fill: 'none', stroke: C.azul, 'stroke-width': 2.4 }, g);
        S.media = s('line', { stroke: C.tinta, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }, g);
        S.lbEta = tx(g, 0, 0, '', 'f-vg f-azul f-halo', 'middle');
        S.corte = s('line', { y1: GY0, y2: GY1, stroke: C.tinta, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, g);
        S.lbCorte = tx(g, 0, GY0 + 40, '', 'f-v f-halo');
        S.barTit = tx(g, X0, 292, '', 'f-t');
        S.barP = s('rect', { x: X0, y: 302, height: 24, fill: C.aguaO, stroke: C.tinta, 'stroke-width': 1 }, g);
        S.barF = s('rect', { y: 302, height: 24, fill: C.agua, stroke: C.tinta, 'stroke-width': 1 }, g);
        S.lbP = tx(g, X0, 346, '', 'f-v');
        S.lbF = tx(g, X1, 346, '', 'f-v', 'end');
        tx(g, X0, 374, 'Las gotas finas que salen de solución en el', 'f-ts');
        tx(g, X0, 391, 'enfriado no alcanzan a caer: van al filtro.', 'f-ts');
      },
      poner: function (r) {
        var a = r.s.da, bb = r.s.db;
        set(S.banda, { x: xd(entre(a, 1, 30)), width: Math.max(0, xd(entre(bb, 1, 30)) - xd(entre(a, 1, 30))) });
        S.lbBanda.setAttribute('x', (xd(entre(a, 1, 30)) + xd(entre(bb, 1, 30))) / 2);
        var dcu = r.dc * 1e6, fr = function (d) { return isFinite(dcu) ? Math.min(1, Math.pow(d / dcu, 2)) : 0; };
        var c = [], ar = [];
        for (var i = 0; i <= 120; i++) { var d = Math.pow(10, LA + (LB - LA) * i / 120); c.push(xd(d).toFixed(1) + ' ' + yf(fr(d)).toFixed(1)); }
        S.curva.setAttribute('d', 'M' + c.join('L'));
        var lo = Math.max(a, 1), hi = Math.min(bb, 30);
        ar.push(xd(lo).toFixed(1) + ' ' + GY1);
        for (i = 0; i <= 60; i++) { d = lo * Math.pow(hi / lo, i / 60); ar.push(xd(d).toFixed(1) + ' ' + yf(fr(d)).toFixed(1)); }
        ar.push(xd(hi).toFixed(1) + ' ' + GY1);
        S.area.setAttribute('d', 'M' + ar.join('L') + 'Z');
        set(S.media, { x1: xd(lo), x2: xd(hi), y1: yf(r.eta), y2: yf(r.eta) });
        set(S.lbEta, { x: (xd(lo) + xd(hi)) / 2, y: Math.max(GY0 + 44, yf(r.eta) - 12) });
        S.lbEta.textContent = 'η = ' + num(r.eta, 3);
        if (isFinite(dcu) && dcu <= 30) {
          set(S.corte, { x1: xd(dcu), x2: xd(dcu), opacity: 1 });
          var izq = xd(dcu) > X1 - 120;
          set(S.lbCorte, { x: izq ? xd(dcu) - 8 : xd(dcu) + 8, 'text-anchor': izq ? 'end' : 'start', y: Math.abs(yf(r.eta) - GY1 + 35) < 16 ? GY1 - 8 : GY1 - 30 });
          S.lbCorte.textContent = 'corte: ' + un(dcu, 2, 'µm');
        } else {
          set(S.corte, { opacity: 0 });
          set(S.lbCorte, { x: X1 - 4, 'text-anchor': 'end', y: GY1 - 30 });
          S.lbCorte.textContent = isFinite(dcu) ? 'corte: ' + un(dcu, 1, 'µm') + ' →' : 'sin reposo, no cae nada';
        }
        S.barTit.textContent = 'agua libre que trae el aceite: ' + un(r.libre, 0, 'mg/kg');
        var W = X1 - X0;
        set(S.barP, { width: W * r.eta }); set(S.barF, { x: X0 + W * r.eta, width: W * (1 - r.eta) });
        S.lbP.textContent = 'se purga ' + num(r.purga, 0);
        S.lbF.textContent = 'sigue al filtro ' + num(r.libreFiltro, 0);
      }
    };

    return {
      id: 'reposo', titulo: 'El reposo', corto: 'Reposo',
      pregunta: '¿Qué gotas alcanzan a caer al fondo mientras el lote reposa?',
      controles: ['reposo', 'libre'], mas: ['db', 'da', 'hd'], datos: ['reposo', 'libre'],
      info: function (r) { return 'Aceite a <b>' + un(r.s.T, 1, '°C') + '</b>: ' + un(r.o.mu * 1000, 2, 'mPa·s') + ' y ' + un(r.drho, 0, 'kg/m³') + ' menos denso que el agua. <button type="button" data-ir="enfriado">Cambiar en El enfriado</button>'; },
      kpis: function (r) {
        return [
          { etiqueta: 'Gota de corte', valor: isFinite(r.dc) ? num(r.dc * 1e6, 2) : '∞', unidad: 'µm', nota: 'la que baja ' + un(r.H, 2, 'm') + ' en ' + un(r.s.reposo, 1, 'h') },
          { etiqueta: 'Agua libre purgada', valor: num(100 * r.eta, 1), unidad: '%', nota: un(r.purga, 0, 'mg/kg') + ', ' + un(r.gPurga, 1, 'g') + ' por lote' },
          { etiqueta: 'Agua libre al filtro', valor: num(r.libreFiltro, 0), unidad: 'mg/kg', nota: 'sigue con el aceite' }
        ];
      },
      veredicto: function (r) {
        if (r.s.reposo <= 0) return { alerta: false, html: 'Sin reposo no cae ninguna gota: toda el agua libre sigue al filtro.' };
        if (r.dc > r.db) return { alerta: false, html: 'En ' + un(r.s.reposo, 1, 'h') + ' ninguna gota de las que deja el florentino cae entera: el reposo purga el <b>' + pct(r.eta) + '</b> del agua libre.' };
        return { alerta: false, html: 'En ' + un(r.s.reposo, 1, 'h') + ' caen enteras las gotas de más de ' + un(r.dc * 1e6, 1, 'µm') + ', y el reposo purga el <b>' + pct(r.eta) + '</b> del agua libre.' };
      },
      prediccion: {
        base: { reposo: 8 }, llevar: { reposo: 16 },
        pregunta: function (rb) { return 'Con 8 h de reposo se purga el ' + pct(rb.eta) + ' del agua libre. Si el reposo dura 16 h, ¿cuánto se purga?'; },
        opciones: ['El doble', 'Más, pero menos del doble', 'Lo mismo'],
        instruccion: 'Lleve las horas de reposo a 16 y mire el número del centro.',
        cumple: function (st) { return Math.abs(st.reposo - 16) < 0.001; },
        correcta: function (rn, rb) { var q = rn.eta / rb.eta; return q > 1.97 ? 0 : q < 1.03 ? 2 : 1; },
        explica: function (rn, rb) {
          if (rn.dc < rn.db) return 'Con 16 h cada gota baja el doble, así que la fracción de cada tamaño que llega al fondo se duplica, salvo en las gotas de más de ' + un(rn.dc * 1e6, 1, 'µm') + ', que ya caen todas. Por eso el agua purgada sube a ' + pct(rn.eta) + ' y no al ' + pct(2 * rb.eta) + ' que daría el doble.';
          return 'Con 16 h cada gota baja el doble y ningún tamaño alcanza a caer entero, así que la fracción purgada se duplica: ' + pct(rn.eta) + '.';
        }
      },
      figuras: [tanque, fraccion],
      calculo: function (r) {
        var dg = r.db, v = r.v(dg), dcu = r.dc * 1e6, lnab = Math.log(r.db / r.da);
        var etaNum;
        if (!isFinite(r.dc)) etaNum = '\\eta = 0\\quad(\\text{sin reposo, } d_c \\to \\infty)';
        else if (r.dc >= r.db) etaNum = '\\eta = \\frac{' + kn(r.s.db, 2) + '^2 - ' + kn(r.s.da, 2) + '^2}{2 \\times ' + kn(dcu, 2) + '^2 \\times \\ln(' + kn(r.s.db, 2) + '/' + kn(r.s.da, 2) + ')} = ' + kn(r.eta, 3);
        else if (r.dc > r.da) etaNum = '\\eta = \\frac{' + kn(dcu, 2) + '^2 - ' + kn(r.s.da, 2) + '^2}{2 \\times ' + kn(dcu, 2) + '^2 \\times ' + kn(lnab, 3) + '} + \\frac{\\ln(' + kn(r.s.db, 2) + '/' + kn(dcu, 2) + ')}{' + kn(lnab, 3) + '} = ' + kn(r.eta, 3);
        else etaNum = '\\eta = 1\\quad(\\text{todas las gotas son mayores que } d_c)';
        return {
          intro: 'Mientras el lote reposa, las gotas de agua libre bajan hacia el fondo. El cálculo busca qué parte del agua libre alcanza a llegar al fondo para purgarla antes del filtro.',
          pasos: [
            { titulo: 'El lote y el tanque',
              texto: 'El lote ocupa un tanque cilíndrico. El caso pone la altura del líquido igual al diámetro; con el volumen del aceite frío salen las dos medidas.',
              ec: 'V = \\frac{m_{\\text{lote}}}{\\rho} \\qquad D = \\left(\\frac{4V}{\\pi\\,(H/D)}\\right)^{1/3} \\qquad H = (H/D)\\,D',
              num: 'V = ' + kn(r.kg, 1) + '/' + kn(r.o.rho, 1) + ' = ' + kn(r.V, 4) + '\\ \\mathrm{m^3} = ' + kn(r.V * 1000, 0) + '\\ \\mathrm{L} \\\\ D = \\left(\\frac{4 \\times ' + kn(r.V, 4) + '}{\\pi \\times ' + kn(r.s.hd, 2) + '}\\right)^{1/3} = ' + kn(r.D, 3) + '\\ \\mathrm{m} \\qquad H = ' + kn(r.H, 3) + '\\ \\mathrm{m}',
              fuente: 'La relación H/D = 1 es del caso del libro.', libro: ['filtracion.html#exm-fil-winter', 'Libro, ejemplo 18.5'] },
            { titulo: 'La velocidad de una gota',
              texto: 'Una gota de agua cae en el aceite porque es más densa. Si es pequeña y lenta, el aceite la frena como dice la ley de Stokes, que vale mientras el número de Reynolds de la gota no pase de 0,2. La cuenta va con la gota más grande del agua libre, la más rápida.',
              ec: 'v = \\frac{g\\,\\Delta\\rho\\,d^2}{18\\,\\mu} \\qquad \\mathrm{Re} = \\frac{\\rho\\,v\\,d}{\\mu}',
              num: '\\Delta\\rho = ' + kn(r.w.rho, 2) + ' - ' + kn(r.o.rho, 2) + ' = ' + kn(r.drho, 1) + '\\ \\mathrm{kg/m^3} \\\\ v = \\frac{9{,}807 \\times ' + kn(r.drho, 1) + ' \\times (' + kn(r.s.db, 2) + '\\times10^{-6})^2}{18 \\times ' + kc(r.o.mu, 3) + '} \\\\ = ' + kc(v, 2) + '\\ \\mathrm{m/s} = ' + kn(v * 360000, 2) + '\\ \\mathrm{cm/h} \\\\ \\mathrm{Re} = \\frac{' + kn(r.o.rho, 1) + ' \\times ' + kc(v, 2) + ' \\times ' + kc(dg, 2) + '}{' + kc(r.o.mu, 3) + '} = ' + kc(r.re(dg), 1),
              fuente: 'El agua sale de IAPWS‑95 a la presión de Bogotá; el aceite, del primer paso de El enfriado.', libro: ['analisis-dimensional-y-escalado.html#eq-ade-stokes', 'Libro, ecuación 4.5'] },
            { titulo: 'La gota de corte',
              texto: 'En el reposo una gota baja v·t. La más pequeña que alcanza a bajar toda la altura del líquido, desde la superficie, es la gota de corte: las de ese tamaño o mayores llegan todas al fondo, arranquen de donde arranquen.',
              ec: 'd_c = \\left(\\frac{18\\,\\mu\\,H}{g\\,\\Delta\\rho\\,t_r}\\right)^{1/2}',
              num: isFinite(r.dc) ? 'd_c = \\left(\\frac{18 \\times ' + kc(r.o.mu, 3) + ' \\times ' + kn(r.H, 3) + '}{9{,}807 \\times ' + kn(r.drho, 1) + ' \\times ' + kn(r.s.reposo, 1) + ' \\times 3600}\\right)^{1/2} = ' + kn(dcu, 2) + '\\ \\mathrm{\\mu m}' : 't_r = 0 \\;\\Rightarrow\\; d_c \\to \\infty',
              fuente: 'Es la misma cuenta con la que el capítulo 17 halla las gotas que arrastra la fase liviana de un decantador.', libro: ['sedimentacion-y-decantacion.html#eq-sed-arrastre', 'Libro, ecuación 17.14'] },
            { titulo: 'La fracción que cae',
              texto: 'Al empezar el reposo las gotas están repartidas parejo en la altura. Una gota menor que la de corte llega al fondo solo si arrancó a menos de v·t del fondo, y eso le pasa a la fracción (<i>d</i>/<i>d</i><sub>c</sub>)² de las de su tamaño, como en el tanque ideal de Hazen. El agua libre se supone repartida por igual en el logaritmo del diámetro, entre la gota más pequeña y la más grande que deja pasar el florentino; el promedio da la fracción purgada.',
              ec: '\\eta = \\frac{1}{\\ln(d_b/d_a)}\\int_{d_a}^{d_b}\\min\\!\\left[1,\\left(\\frac{d}{d_c}\\right)^{2}\\right]\\mathrm{d}\\ln d',
              num: etaNum,
              fuente: 'El agua libre, ' + un(M.CASO.libre, 0, 'mg/kg') + ', y su reparto son ilustrativos: cuánta trae el aceite se mide con una titulación de Karl Fischer. La gota más grande, ' + un(M.CASO.db, 1, 'µm') + ', es la que deja pasar el florentino del capítulo 17.', libro: ['sedimentacion-y-decantacion.html#eq-sed-retencion', 'Libro, ecuación 17.8'] },
            { titulo: 'Lo que se purga y lo que sigue',
              texto: 'El agua que llega al fondo se purga antes de bombear el aceite. El resto del agua libre sigue con el aceite hacia el filtro.',
              ec: 'w_{\\text{purga}} = \\eta\\,w_{\\text{libre}} \\qquad w_{\\text{libre,filtro}} = (1-\\eta)\\,w_{\\text{libre}}',
              num: 'w_{\\text{purga}} = ' + kn(r.eta, 3) + ' \\times ' + kn(r.libre, 0) + ' = ' + kn(r.purga, 0) + '\\ \\mathrm{mg/kg} \\;\\rightarrow\\; ' + kn(r.gPurga, 1) + '\\ \\mathrm{g} \\\\ w_{\\text{libre,filtro}} = ' + kn(1 - r.eta, 3) + ' \\times ' + kn(r.libre, 0) + ' = ' + kn(r.libreFiltro, 0) + '\\ \\mathrm{mg/kg}' }
          ],
          libro: [['filtracion.html#exm-fil-winter', 'Ejemplo 18.5, la winterización del aceite'], ['analisis-dimensional-y-escalado.html#eq-ade-stokes', 'Ecuación 4.5, la ley de Stokes'], ['sedimentacion-y-decantacion.html#eq-sed-retencion', 'Ecuación 17.8, la retención de Hazen'], ['sedimentacion-y-decantacion.html#eq-sed-arrastre', 'Ecuación 17.14, la gota que arrastra la fase liviana']]
        };
      }
    };
  })();

  /* ================= 3. El filtro de placas ================= */
  var FILTRO = (function () {
    var S = {};
    var DUR = 4.5, PY0 = 98, PY1 = 274, XS = 76, WP = 232;
    var BX0 = 22, BX1 = 400, LA = Math.log10(0.01), LB = Math.log10(3);
    function xa(A) { return BX0 + (Math.log10(entre(A, 0.01, 3)) - LA) / (LB - LA) * (BX1 - BX0); }
    var FILAS = [64, 124, 184];
    var NOM = { caida: 'la caída limpia', flujo: 'el flujo recomendado', agua: 'el agua' };
    // el avance del filtrado mueve las dos figuras: el agua en las placas y la barra de la carga
    function dibujarAvance(r) {
      var f = r.s.tf > 0 ? S.t / r.s.tf : 1, cg = r.carga * f, lleno = cg > 1;
      if (S.hojas) S.hojas.forEach(function (h) {
        var hh = (PY1 - PY0) * Math.min(1, cg);
        set(h.agua, { y: PY1 - hh, height: hh });
        set(h.hoja, { stroke: lleno ? C.alerta : C.metalO, 'stroke-width': lleno ? 2 : 1 });
      });
      S.lbPasa.style.opacity = lleno ? 1 : 0;
      S.pasando = lleno;
      S.prog.textContent = 'filtrado: ' + num(S.t, 1) + ' h de ' + un(r.s.tf, 1, 'h') + ' · ' + un(r.V * 1000 * f, 0, 'L');
      if (!S.cargaBar) return;
      var W = BX1 - BX0, fc = Math.min(1.25, cg) / 1.25;
      set(S.cargaBar, { width: W * fc, fill: lleno ? C.alerta : C.aguaO });
      var xl = BX0 + W * fc, dentro = W * fc > 70;
      set(S.cargaLb, { x: dentro ? xl - 8 : xl + 6, 'text-anchor': dentro ? 'end' : 'start' });
      S.cargaLb.style.fill = dentro && !lleno ? '#17212E' : C.tinta;
      S.cargaLb.textContent = pct(cg);
    }

    var prensa = {
      titulo: 'El filtro F‑201', ancha: true, tipo: 'svg', vista: [420, 400], repetirTexto: 'Repetir el filtrado',
      alt: 'El filtro de placas F-201 de lado: el cabezal fijo, las placas de celulosa entre sus marcos, el cabezal móvil y el tornillo de cierre. La bomba P-201 lleva el aceite del tanque por abajo, el aceite filtrado sale por arriba y el indicador PDI-202 marca la caída de presión. Cada placa se va llenando de agua a medida que pasa el lote.',
      montar: function (g) {
        // la base y los cabezales
        s('rect', { x: 30, y: 282, width: 368, height: 8, fill: C.metalM, stroke: C.tinta, 'stroke-width': 1 }, g);
        s('rect', { x: 38, y: 290, width: 12, height: 14, fill: C.metalM, stroke: C.tinta, 'stroke-width': 1 }, g);
        s('rect', { x: 378, y: 290, width: 12, height: 14, fill: C.metalM, stroke: C.tinta, 'stroke-width': 1 }, g);
        s('rect', { x: 40, y: 86, width: 30, height: 196, fill: C.metal, stroke: C.tinta, 'stroke-width': 1.4 }, g);
        s('rect', { x: 382, y: 86, width: 14, height: 196, fill: C.metal, stroke: C.tinta, 'stroke-width': 1.4 }, g);
        S.husillo = s('line', { y1: 186, y2: 186, x2: 382, stroke: C.metalO, 'stroke-width': 5 }, g);
        S.movil = s('rect', { y: 86, width: 22, height: 196, fill: C.metal, stroke: C.tinta, 'stroke-width': 1.4 }, g);
        S.pack = s('g', {}, g);
        // la entrada: la bomba y la línea del tanque
        S.flujos = [];
        ['M6 350H40', 'M55 334V282', 'M55 86V58H414'].forEach(function (d) { s('path', { d: d, fill: 'none', stroke: C.aceiteM, 'stroke-width': 7 }, g); });
        S.flujos.push(s('path', { d: 'M6 350H40', class: 'fl-flujo', fill: 'none', stroke: C.aceiteO, 'stroke-width': 2.5 }, g));
        S.flujos.push(s('path', { d: 'M55 334V282', class: 'fl-flujo', fill: 'none', stroke: C.aceiteO, 'stroke-width': 2.5 }, g));
        s('circle', { cx: 55, cy: 350, r: 16, fill: C.blanco, stroke: C.tinta, 'stroke-width': 1.4 }, g);
        s('path', { d: 'M47 342L67 350L47 358Z', fill: 'none', stroke: C.tinta, 'stroke-width': 1.4 }, g);
        tx(g, 80, 355, 'P‑201', 'f-tag');
        tx(g, 6, 386, 'del TK‑201', 'f-ts');
        // la salida y el indicador
        S.salida = s('path', { d: 'M55 86V58H414', class: 'fl-flujo', fill: 'none', stroke: C.aceiteO, 'stroke-width': 2.5 }, g);
        S.flujos.push(S.salida);
        tx(g, 414, 46, 'aceite filtrado', 'f-ts', 'end');
        s('line', { x1: 150, y1: 43, x2: 150, y2: 58, stroke: C.tinta, 'stroke-width': 1.4 }, g);
        D.burbuja(g, 150, 24, 'PDI', '202');
        tx(g, 178, 18, 'caída limpia', 'f-ts');
        S.lecDp = tx(g, 178, 38, '', 'f-vg');
        S.paso = s('g', {}, g);
        S.lbPasa = tx(g, 300, 78, 'el agua pasa', 'f-v f-alerta f-halo', 'middle');
        S.lbPlacas = tx(g, 230, 324, '', 'f-v', 'middle');
        tx(g, 230, 342, 'en azul, el agua que retienen', 'f-ts', 'middle');
        S.prog = tx(g, 250, 388, '', 'f-v', 'middle');
        S.gotasPasa = [];
        for (var i = 0; i < 8; i++) S.gotasPasa.push(s('circle', { r: 3.2, fill: C.aguaO, stroke: C.alerta, 'stroke-width': 1.2, opacity: 0 }, S.paso));
        S.t = 0; S.corre = false; S.fase = 0;
      },
      poner: function (r, modo) {
        // las placas: tantas como haya, con su marco
        var n = r.s.placas, p = Math.min(30, WP / n), w = Math.max(5, p * 0.42), ancho = n * p;
        S.pack.innerHTML = '';
        S.hojas = [];
        for (var i = 0; i < n; i++) {
          var x = XS + i * p;
          s('rect', { x: x, y: PY0 - 6, width: p - w, height: PY1 - PY0 + 12, fill: C.metalC, stroke: C.metalO, 'stroke-width': 1 }, S.pack);
          var hoja = s('rect', { x: x + p - w, y: PY0, width: w, height: PY1 - PY0, fill: C.blanco, stroke: C.metalO, 'stroke-width': 1 }, S.pack);
          var agua = s('rect', { x: x + p - w, width: w, fill: C.aguaO }, S.pack);
          S.hojas.push({ hoja: hoja, agua: agua });
        }
        var xm = XS + ancho + 4;
        set(S.movil, { x: xm }); set(S.husillo, { x1: xm + 22 });
        S.lbPlacas.textContent = (n === 1 ? 'Una placa' : n + NB + 'placas') + ' de 400 × 400 mm, ' + un(r.A, 2, 'm²');
        S.lecDp.textContent = mbar(r.dp);
        S.lecDp.setAttribute('class', 'f-vg' + (r.dp > r.s.dpAdm ? ' f-alerta' : ''));
        if (modo === 'entrar' && !reducido()) { S.t = 0; S.corre = true; } else { S.t = r.s.tf; S.corre = false; }
        dibujarAvance(r);
      },
      repetir: function () { if (!reducido()) { S.t = 0; S.corre = true; } },
      cuadro: function (dt, r) {
        if (!reducido()) S.fase = (S.fase + dt * 30) % 36;
        S.flujos.forEach(function (p) { p.style.strokeDashoffset = -S.fase; });
        if (S.pasando) {
          S.gotasPasa.forEach(function (c, i) {
            var u = ((S.fase / 36 + i / 8) % 1), L = 28 + 359, d = u * L, x, y;
            if (d < 28) { x = 55; y = 86 - d; } else { x = 55 + (d - 28); y = 58; }
            set(c, { cx: x, cy: y, opacity: 1 });
          });
        } else S.gotasPasa.forEach(function (c) { c.setAttribute('opacity', 0); });
        if (!S.corre) return;
        S.t += dt * r.s.tf / DUR;
        if (S.t >= r.s.tf) { S.t = r.s.tf; S.corre = false; }
        dibujarAvance(r);
      }
    };

    var criterios = {
      titulo: 'El área por criterio', tipo: 'svg', vista: [420, 400],
      alt: 'Gráfica del área de placa que pide cada criterio, en escala logarítmica: la caída de presión limpia, el flujo recomendado por el fabricante y el agua que retiene la placa, con una línea en el área del filtro escogido; abajo, una barra con la carga de agua de las placas al terminar el lote.',
      montar: function (g) {
        tx(g, BX0, 24, 'área de placa, m² (escala logarítmica)', 'f-t');
        [0.01, 0.03, 0.1, 0.3, 1, 3].forEach(function (A) { s('line', { x1: xa(A), x2: xa(A), y1: 40, y2: 230, class: 'f-rej' }, g); tx(g, xa(A), 248, num(A, A < 0.1 ? 2 : A < 1 ? 1 : 0), 'f-ts', 'middle'); });
        s('line', { x1: BX0, x2: BX1, y1: 230, y2: 230, class: 'f-eje' }, g);
        S.selBanda = s('rect', { y: 40, height: 190, width: 10, fill: C.amarillo }, g);
        S.selLinea = s('line', { y1: 40, y2: 230, stroke: C.tinta, 'stroke-width': 1.6 }, g);
        S.lbSel = tx(g, 0, 270, '', 'f-v f-halo', 'middle');
        S.filas = FILAS.map(function (y) {
          var o = {};
          s('line', { x1: BX0, x2: BX1, y1: y + 24, y2: y + 24, stroke: C.borde, 'stroke-width': 1 }, g);
          o.lb = tx(g, BX0, y - 10, '', 'f-v');
          o.sub = tx(g, BX0, y + 6, '', 'f-ts');
          o.est = tx(g, BX1, y - 10, '', 'f-v', 'end');
          o.bar = s('rect', { y: y + 17, height: 14, fill: C.metal, stroke: C.metalO, 'stroke-width': 1 }, g);
          o.pt = s('circle', { cy: y + 24, r: 7, 'stroke-width': 1.8 }, g);
          return o;
        });
        // la carga
        tx(g, BX0, 312, 'carga de agua de sus placas al terminar el lote', 'f-t');
        s('rect', { x: BX0, y: 324, width: BX1 - BX0, height: 24, fill: C.zona, stroke: C.borde, 'stroke-width': 1 }, g);
        S.cargaBar = s('rect', { x: BX0, y: 324, height: 24 }, g);
        var x100 = BX0 + (BX1 - BX0) / 1.25;
        s('line', { x1: x100, x2: x100, y1: 318, y2: 354, stroke: C.tinta, 'stroke-width': 1.6 }, g);
        tx(g, x100, 372, '100 %', 'f-ts', 'middle');
        S.cargaLb = tx(g, 0, 341, '', 'f-v');
      },
      poner: function (r) {
        var datos = [
          { lb: 'Caída limpia de ' + un(r.s.dpAdm * 1000, 0, 'mbar'), sub: 'placa ' + r.s.grado + ', ' + un(M.PALL[r.s.grado], 0, 'L/(m²·min)') + ' de agua', A: r.A1, k: 'caida' },
          { lb: 'Flujo recomendado', sub: 'entre 525 y 850 L/(m²·h)', A: r.A2[1], A0: r.A2[0], k: 'flujo' },
          { lb: 'Agua retenida', sub: un(r.s.cap, 0, 'g/m²') + ', ilustrativo; ' + un(r.g, 0, 'g') + ' por lote', A: r.A3, k: 'agua' }
        ];
        datos.forEach(function (d, j) {
          var f = S.filas[j], ok = r.A >= d.A - 1e-12, decide = r.decide === d.k;
          f.lb.textContent = d.lb + (decide ? ' · decide' : '');
          f.sub.textContent = d.sub;
          f.est.textContent = ok ? 'cumple' : 'falta área';
          f.est.setAttribute('class', 'f-v' + (ok ? '' : ' f-alerta'));
          if (d.A0) set(f.bar, { x: xa(d.A0), width: Math.max(2, xa(d.A) - xa(d.A0)), opacity: 1 }); else set(f.bar, { opacity: 0 });
          set(f.pt, { cx: xa(d.A), fill: ok ? (decide ? C.tinta : C.blanco) : C.alerta, stroke: ok ? C.tinta : C.alerta });
        });
        var xs = xa(r.A);
        set(S.selBanda, { x: xs - 5 }); set(S.selLinea, { x1: xs, x2: xs });
        set(S.lbSel, { x: entre(xs, BX0 + 80, BX1 - 80) });
        S.lbSel.textContent = 'sus placas: ' + un(r.A, 2, 'm²');
        dibujarAvance(r);
      }
    };

    return {
      id: 'filtro', titulo: 'El filtro de placas', corto: 'Filtro',
      pregunta: '¿Cuánta placa pide el lote, y qué criterio decide el área?',
      controles: ['placas', 'grado', 'cap'], mas: ['tf', 'dpAdm'], datos: ['placas', 'grado', 'cap'],
      info: function (r) { return 'Llegan del reposo <b>' + un(r.libreFiltro, 0, 'mg/kg') + '</b> de agua libre y del enfriado ' + un(r.sale, 0, 'mg/kg') + ' que salieron de solución. <button type="button" data-ir="reposo">Cambiar en El reposo</button>'; },
      kpis: function (r) {
        return [
          { etiqueta: 'Agua al filtro', valor: num(r.g, 0), unidad: 'g', nota: un(r.mgkg, 0, 'mg/kg') + ' en ' + un(r.kg, 0, 'kg') },
          { etiqueta: 'Área que pide el lote', valor: num(r.Amax, 2), unidad: 'm²', nota: 'decide ' + NOM[r.decide] + '; ' + placasTxt(r.nReq) },
          { etiqueta: 'Carga de sus placas', valor: num(100 * r.carga, 0), unidad: '%', nota: placasTxt(r.s.placas) + ', al terminar el lote', alerta: r.carga > 1 }
        ];
      },
      veredicto: function (r) {
        if (r.carga > 1) return { alerta: true, html: 'Con ' + placasTxt(r.s.placas) + ' el agua las satura antes de terminar el lote y pasa con el aceite: hacen falta <b>' + r.nReq + '</b>.' };
        if (r.dp > r.s.dpAdm) return { alerta: true, html: 'La caída limpia, <b>' + un(r.dp * 1000, 0, 'mbar') + '</b>, pasa del límite de ' + un(r.s.dpAdm * 1000, 0, 'mbar') + ': hacen falta ' + r.nReq + ' placas.' };
        if (r.carga < 0.6 && r.nReq < r.s.placas) return { alerta: false, html: 'Las ' + r.s.placas + ' placas terminan el lote al ' + pct(r.carga) + ': sobra área, y con ' + placasTxt(r.nReq) + ' bastaría.' };
        return { alerta: false, html: (r.s.placas === 1 ? 'La placa termina' : 'Las ' + r.s.placas + ' placas terminan') + ' el lote al <b>' + pct(r.carga) + '</b>. Decide ' + NOM[r.decide] + ', y la caída limpia es de ' + mbar(r.dp) + '.' };
      },
      prediccion: {
        base: { grado: 'K 250' }, llevar: { grado: 'EKS' },
        pregunta: function (rb) { return 'Con la placa K 250 el lote pide ' + placasTxt(rb.nReq) + '. Si se cambia por la EKS, la más cerrada, ¿cuántas pide?'; },
        opciones: ['Más placas', 'Las mismas', 'Menos placas'],
        instruccion: 'Escoja el grado EKS y mire el número del centro.',
        cumple: function (st) { return st.grado === 'EKS'; },
        correcta: function (rn, rb) { return rn.nReq > rb.nReq ? 0 : rn.nReq < rb.nReq ? 2 : 1; },
        explica: function (rn, rb) {
          if (rn.nReq === rb.nReq) return 'La EKS frena más el aceite: pide ' + un(rn.A1, 2, 'm²') + ' para que la caída limpia no pase de ' + un(rn.s.dpAdm * 1000, 0, 'mbar') + ', contra ' + un(rb.A1, 3, 'm²') + ' de la K 250. Pero el agua pide ' + un(rn.A3, 2, 'm²') + ', y sigue decidiendo el área; con sus placas la caída limpia sube a ' + mbar(rn.dp) + '.';
          return 'La EKS pide ' + un(rn.A1, 2, 'm²') + ' para que la caída limpia no pase de ' + un(rn.s.dpAdm * 1000, 0, 'mbar') + ', más que los otros criterios: ahora decide la caída de presión, y hacen falta ' + placasTxt(rn.nReq) + '.';
        }
      },
      figuras: [prensa, criterios],
      calculo: function (r) {
        var J = M.PALL[r.s.grado];
        var nom = { caida: 'la caída de presión limpia', flujo: 'el flujo recomendado', agua: 'el agua que retiene la placa' }[r.decide];
        return {
          intro: 'Lo que no se purgó llega al filtro de placas. El cálculo suma esa agua y compara tres maneras de escoger el área; manda la que pide más.',
          pasos: [
            { titulo: 'El agua que llega al filtro',
              texto: 'Al filtro llegan el agua libre que no cayó en el reposo y toda el agua que salió de solución en el enfriado.',
              ec: 'w_{\\text{filtro}} = w_{\\text{libre,filtro}} + w_{\\text{sale}} \\qquad m_{\\text{agua}} = w_{\\text{filtro}}\\,m_{\\text{lote}}',
              num: 'w_{\\text{filtro}} = ' + kn(r.libreFiltro, 0) + ' + ' + kn(r.sale, 0) + ' = ' + kn(r.mgkg, 0) + '\\ \\mathrm{mg/kg} \\\\ m_{\\text{agua}} = ' + kn(r.mgkg, 0) + ' \\times ' + kn(r.kg, 1) + '/1000 = ' + kn(r.g, 1) + '\\ \\mathrm{g}' },
            { titulo: 'El caudal por el filtro',
              texto: 'La bomba pasa el lote por el filtro en el tiempo que fija el caso.',
              ec: 'Q = \\frac{V}{t_f}',
              num: 'Q = \\frac{' + kn(r.V, 4) + '}{' + kn(r.s.tf, 1) + ' \\times 3600} = ' + kc(r.Q, 2) + '\\ \\mathrm{m^3/s} = ' + kn(r.Q * 3.6e6, 1) + '\\ \\mathrm{L/h}' },
            { titulo: 'Primer criterio: la caída limpia',
              texto: 'Sin torta, la ecuación de la filtración deja solo la resistencia del medio. El fabricante da cuánta agua pasa por la placa limpia con 1 bar; de ahí sale la resistencia de la placa, y con la viscosidad del aceite frío, el área que deja pasar el caudal sin superar la caída admisible.',
              ec: 'Q = \\frac{A\\,\\Delta p}{\\mu\\,R_m} \\;\\Rightarrow\\; R_m = \\frac{\\Delta p_{\\text{ens}}}{\\mu_{\\text{agua}}\\,J_{\\text{agua}}} \\qquad A_1 = \\frac{\\mu\\,R_m\\,Q}{\\Delta p_{\\text{adm}}}',
              num: 'R_m = \\frac{10^5}{' + kc(M.MU_W20, 3) + ' \\times ' + kn(J, 0) + '/60\\,000} = ' + kc(r.Rm, 2) + '\\ \\mathrm{m^{-1}} \\\\ A_1 = \\frac{' + kc(r.o.mu, 3) + ' \\times ' + kc(r.Rm, 2) + ' \\times ' + kc(r.Q, 2) + '}{' + kc(r.s.dpAdm * 1e5, 1) + '} = ' + kn(r.A1, 3) + '\\ \\mathrm{m^2}',
              fuente: 'Agua que deja pasar cada placa Seitz K de Pall a 20 °C con 1 bar: 1700 L/(m²·min) la K 900, 510 la K 250, 146 la K 100 y 29 la EKS. La hoja de las placas ZD, de celulosa pura, no trae ese dato; el caso supone que la K 250 ZD deja pasar el agua como la K 250.', libro: ['filtracion.html#eq-fil-torta', 'Libro, ecuación 18.1'] },
            { titulo: 'Segundo criterio: el flujo recomendado',
              texto: 'Pall pide no pasar de 525 L/(m²·h) en sus grados finos ni de 850 en los de pulido. El explorador compara con el área mayor, la del grado fino, que es el lado seguro.',
              ec: 'A_2 = \\frac{Q}{J_{\\text{rec}}}',
              num: 'A_2 = \\frac{' + kn(r.Q * 3.6e6, 1) + '}{850} = ' + kn(r.A2[0], 3) + '\\ \\mathrm{m^2} \\qquad A_2 = \\frac{' + kn(r.Q * 3.6e6, 1) + '}{525} = ' + kn(r.A2[1], 3) + '\\ \\mathrm{m^2}',
              fuente: 'Hojas técnicas Seitz K y Seitz ZD de Pall, en las referencias del capítulo 18.' },
            { titulo: 'Tercer criterio: el agua que retiene la placa',
              texto: 'Cada metro cuadrado de placa guarda una cantidad de agua antes de empezar a soltarla con el aceite. El lote pide el área que alcanza para toda el agua que llega.',
              ec: 'A_3 = \\frac{m_{\\text{agua}}}{c_{\\text{ret}}} \\qquad n = \\left\\lceil \\frac{A_3}{A_{\\text{placa}}} \\right\\rceil',
              num: 'A_3 = \\frac{' + kn(r.g, 1) + '}{' + kn(r.s.cap, 0) + '} = ' + kn(r.A3, 3) + '\\ \\mathrm{m^2} \\qquad n = \\left\\lceil \\frac{' + kn(r.A3, 3) + '}{0{,}16} \\right\\rceil = ' + r.nAgua,
              fuente: 'Los ' + un(M.CASO.cap, 0, 'g/m²') + ' son una cifra ilustrativa del libro: ninguna hoja técnica la da.' },
            { titulo: 'Las placas que usted escogió',
              texto: 'El área que manda es la mayor de las tres; ahora la decide ' + nom + ', con ' + un(r.Amax, 3, 'm²') + ' y ' + placasTxt(r.nReq) + '. Con las placas que usted tiene en pantalla:',
              ec: 'A = n\\,A_{\\text{placa}} \\qquad \\text{carga} = \\frac{m_{\\text{agua}}}{c_{\\text{ret}}\\,A} \\qquad \\Delta p_{\\text{limpia}} = \\frac{\\mu\\,R_m\\,Q}{A}',
              num: 'A = ' + r.s.placas + ' \\times 0{,}16 = ' + kn(r.A, 2) + '\\ \\mathrm{m^2} \\\\ \\text{carga} = \\frac{' + kn(r.g, 1) + '}{' + kn(r.s.cap, 0) + ' \\times ' + kn(r.A, 2) + '} = ' + kn(r.carga, 2) + ' \\\\ \\Delta p_{\\text{limpia}} = \\frac{' + kc(r.o.mu, 3) + ' \\times ' + kc(r.Rm, 2) + ' \\times ' + kc(r.Q, 2) + '}{' + kn(r.A, 2) + '} \\\\ = ' + kn(r.dp * 1e5, 0) + '\\ \\mathrm{Pa} = ' + kn(r.dp * 1000, 1) + '\\ \\mathrm{mbar}',
              res: 'El agua puede no ser toda la carga de las placas: si una parte del residuo no volátil del aceite destilado precipita en frío, se suma. Con un residuo entre 0,08 y 1,4 %, el lote trae entre ' + un(r.residuo[0], 2, 'kg') + ' y ' + un(r.residuo[1], 1, 'kg') + ', y qué parte precipita se averigua enfriando una muestra y filtrándola.',
              fuente: 'El residuo de los aceites destilados está en la sección 18.12.11 del libro.',
              libro: ['filtracion.html#fig-fil-aceite', 'Libro, figura 18.7'] }
          ],
          libro: [['filtracion.html#sec-fil-profundidad', 'Sección 18.7, El aceite frío'], ['filtracion.html#exm-fil-winter', 'Ejemplo 18.5, la winterización del aceite'], ['filtracion.html#fig-fil-aceite', 'Figura 18.7, el área de placa según el criterio'], ['filtracion.html#eq-fil-torta', 'Ecuación 18.1, la torta y la tela']]
        };
      }
    };
  })();

  /* ================= La torta: lo común de sus cuatro escenas ================= */
  var hc = XL.hc;
  // la torta y la suspensión con los colores de la paleta del libro (sólido y suspensión)
  var TORTA = '#A89464', TORTA_C = '#64593F', SUSP_M = '#CDBB92';
  function kpa(v) { return un(v, Math.abs(v - Math.round(v)) > 0.01 ? 1 : 0, 'kPa'); }
  function horas(h) { return un(h, h < 1 ? 2 : h < 20 ? 1 : 0, 'h'); }
  function rpmTxt(rpm) { return un(rpm, rpm >= 0.1 ? 2 : rpm >= 0.01 ? 3 : 4, 'r/min'); }
  function vueltaTxt(rpm) { var m = 1 / rpm; return 'una vuelta cada ' + (m < 90 ? un(m, m < 10 ? 1 : 0, 'min') : un(m / 60, m / 60 < 10 ? 1 : 0, 'h')); }
  function mm(L) { var v = L * 1000; return un(v, v < 1 ? 2 : 1, 'mm'); }
  function logEsc(a, b, p0, p1) { var la = Math.log10(a), lb = Math.log10(b); return function (v) { return p0 + (Math.log10(v) - la) / (lb - la) * (p1 - p0); }; }
  function rgb(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function mezclaRgb(a, b, f) { return a.map(function (v, i) { return v + (b[i] - v) * f; }); }
  // los rótulos de una isométrica cambian con el estado; se escriben solo cuando cambia su texto, a lo sumo cinco veces por segundo
  function rotularVivo(F, X, lista, forzar) {
    var sig = lista.map(function (q) { return q.lineas.join('|'); }).join('·');
    F._dt = (F._dt || 0);
    if (!forzar && (sig === F._sig || F._dt < 0.2)) return;
    F._sig = sig; F._dt = 0;
    X.rotulos(lista);
  }
  function angosta(X) { return X.slot && X.slot.clientWidth < 480; }
  // un número grande para los tres números de la escena: la mantisa en grande y la potencia con la unidad
  var SUP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  function kpiCient(x, d, u) {
    var e = Math.floor(Math.log10(Math.abs(x))), m = x / Math.pow(10, e);
    if (Math.abs(m) >= 9.995) { m /= 10; e += 1; }
    return { valor: num(m, d), unidad: '×' + NB + '10' + String(e).split('').map(function (c) { return SUP[c]; }).join('') + NB + u };
  }
  function kpi(o, extra) { for (var k in extra) o[k] = extra[k]; return o; }

  /* ================= 4. La recta de Ruth ================= */
  var RUTH = (function () {
    var S = { t: 0, corre: false, ens: -1 }, DUR = 6;
    var X0 = 58, X1 = 398, Y0 = 34, Y1 = 262, VMAX = 6, TVMAX = 70;
    function xV(v) { return X0 + v / VMAX * (X1 - X0); }
    function yT(tv) { return Y1 - tv / TVMAX * (Y1 - Y0); }
    function vEn(e, t) { return t <= 0 ? 0 : (-e.b + Math.sqrt(e.b * e.b + 4 * e.m * t)) / (2 * e.m); }
    function arrancar(r) { S.t = 0; S.corre = !reducido(); if (!S.corre) S.t = r.ru.tf; }
    // el avance del ensayo mueve las dos figuras: los puntos que ya se midieron, la torta, el filtrado y los perfiles
    function avance(r) {
      var e = r.ru, fin = S.t >= e.tf - 1e-9;
      if (S.pts) S.pts.forEach(function (c, i) { c.setAttribute('opacity', e.t[i] <= S.t + 1e-9 ? 1 : 0); });
      if (S.linea) [S.linea, S.ord, S.lbOrd, S.lbPend, S.lbOrdT].forEach(function (x) { x.style.opacity = fin ? 1 : 0; });
      var V = Math.min(vEn(e, S.t), e.Vf);
      if (S.reloj) S.reloj.textContent = 'ensayo: ' + num(Math.min(S.t, e.tf), 1) + ' s · ' + un(V * 1000, 2, 'L');
      if (!S.torta) return;
      var h = 84 * V / 6e-3, yT0 = 246 - h, sh = V > 0 ? e.m * 2 * V / (e.m * 2 * V + e.b) : 0;
      set(S.torta, { y: yT0, height: h });
      set(S.lbTorta, { y: Math.max(76, yT0 + h / 2 + 5) }); S.lbTorta.style.opacity = h > 14 ? 1 : 0;
      set(S.filt, { y: 384 - 74 * V / 6e-3, height: 74 * V / 6e-3 });
      // los perfiles: el líquido pierde en la torta lo que ganan los sólidos, y el resto en la tela
      var xp = function (p) { return 214 + p * 156; }, pc = 1 - sh;
      set(S.pLiq, { d: 'M' + xp(1) + ' 56V' + yT0.toFixed(1) + 'L' + xp(pc).toFixed(1) + ' 246L' + xp(0) + ' 256' });
      set(S.pSol, { d: 'M' + xp(0) + ' ' + yT0.toFixed(1) + 'L' + xp(sh).toFixed(1) + ' 246', opacity: h > 2 ? 1 : 0 });
      set(S.guiaT, { y1: yT0, y2: yT0 });
      var W = 156;
      set(S.barT, { width: W * sh }); set(S.barM, { x: 214 + W * sh, width: W * (1 - sh) });
      S.lbBarT.textContent = 'torta ' + pct(sh); S.lbBarM.textContent = 'tela ' + pct(1 - sh);
    }

    var rectas = {
      titulo: 'Los cinco ensayos', ancha: true, tipo: 'svg', vista: [420, 400], repetirTexto: 'Repetir el ensayo',
      alt: 'Gráfica de t/V contra V de los cinco ensayos de Ruth con carbonato de calcio, cada uno con su recta. El ensayo escogido se dibuja punto por punto a medida que sale el filtrado; al final aparece su recta, con la ordenada al origen marcada.',
      montar: function (g) {
        tx(g, X0, 20, 't/V, s/L', 'f-t');
        for (var v = 0; v <= VMAX; v++) { s('line', { x1: xV(v), x2: xV(v), y1: Y0, y2: Y1, class: 'f-rej' }, g); tx(g, xV(v), Y1 + 18, String(v), 'f-ts', 'middle'); }
        for (var j = 0; j <= TVMAX; j += 10) { s('line', { x1: X0, x2: X1, y1: yT(j), y2: yT(j), class: 'f-rej' }, g); tx(g, X0 - 6, yT(j) + 4, String(j), 'f-ts', 'end'); }
        s('path', { d: 'M' + X0 + ' ' + Y0 + 'V' + Y1 + 'H' + X1, class: 'f-eje' }, g);
        tx(g, X1, Y1 + 38, 'V, litros de filtrado', 'f-t', 'end');
        S.gOtros = s('g', {}, g);
        S.gSel = s('g', {}, g);
        S.linea = s('line', { stroke: C.tinta, 'stroke-width': 2.2 }, g);
        S.ord = s('circle', { r: 6, fill: C.amarillo, stroke: C.tinta, 'stroke-width': 1.6 }, g);
        S.lbOrdT = tx(g, 0, 0, 'ordenada', 'f-ts f-halo');
        S.reloj = tx(g, X0, 326, '', 'f-v');
        S.lbPend = tx(g, X0, 347, '', 'f-ts');
        S.lbOrd = tx(g, X0, 367, '', 'f-ts');
        S.nota = tx(g, X0, 388, '', 'f-ts');
      },
      poner: function (r, modo) {
        var e = r.ru, mu = e.mu;
        if (modo === 'entrar' || S.ens !== e.i) arrancar(r);
        // los otros cuatro ensayos, en gris, con el mismo criterio de ajuste
        S.gOtros.innerHTML = '';
        M.RUTH.psi.forEach(function (_, i) {
          if (i === e.i) return;
          var o = M.ensayo(i, r.s.primero, mu), vf = o.V[o.V.length - 1] * 1000;
          s('line', { x1: xV(0), y1: yT(o.b / 1000), x2: xV(vf), y2: yT((o.b + o.m * vf / 1000) / 1000), stroke: C.metalM, 'stroke-width': 1.3 }, S.gOtros);
          o.V.forEach(function (V, k) { s('circle', { cx: xV(V * 1000), cy: yT(o.tV[k] / 1000), r: 2.6, fill: C.metalC, stroke: C.metalO, 'stroke-width': 0.8 }, S.gOtros); });
          tx(S.gOtros, xV(vf), yT(o.tV[o.tV.length - 1] / 1000) - 9, un(o.dp / 1000, 0, 'kPa'), 'f-ts f-halo', 'end');
        });
        // el escogido, punto por punto; el primero va hueco si queda fuera del ajuste
        if (S.ens !== e.i || modo === 'entrar' || !S.pts) {
          S.gSel.innerHTML = '';
          S.pts = e.V.map(function (V, k) { return s('circle', { cx: xV(V * 1000), cy: yT(e.tV[k] / 1000), r: 4.6, 'stroke-width': 1.4, stroke: C.tinta }, S.gSel); });
          S.lbSel = tx(S.gSel, 0, 0, '', 'f-v f-halo', 'end');
        }
        S.pts.forEach(function (c, k) { c.setAttribute('fill', k < e.desde ? C.blanco : C.tinta); });
        var vf = e.Vf * 1000, vMax = Math.min(VMAX, (TVMAX - e.b / 1000) / (e.m / 1e6));
        set(S.lbSel, { x: xV(vf) - 2, y: yT(e.tV[e.tV.length - 1] / 1000) + 24 }); S.lbSel.textContent = kpa(e.dp / 1000);
        set(S.linea, { x1: xV(0), y1: yT(e.b / 1000), x2: xV(vMax), y2: yT(e.b / 1000 + e.m / 1e6 * vMax) });
        set(S.ord, { cx: xV(0), cy: yT(e.b / 1000) });
        set(S.lbOrdT, { x: xV(0) + 11, y: yT(e.b / 1000) + 17 });
        S.lbPend.textContent = 'pendiente: ' + un(e.m / 1e6, 2, 's/L²') + ', la torta';
        S.lbOrd.textContent = 'ordenada (en amarillo): ' + un(e.b / 1000, 2, 's/L') + ', la tela';
        S.nota.textContent = e.desde ? 'El primer punto, hueco, queda fuera del ajuste.' : 'El ajuste incluye el primer punto.';
        S.ens = e.i;
        avance(r);
      },
      repetir: function (r) { arrancar(r); },
      cuadro: function (dt, r) {
        if (!S.corre) return;
        S.t += dt * r.ru.tf / DUR;
        if (S.t >= r.ru.tf) { S.t = r.ru.tf; S.corre = false; }
        avance(r);
      }
    };

    var celda = {
      titulo: 'La torta y la tela', tipo: 'svg', vista: [400, 400],
      alt: 'La celda del ensayo en corte: la suspensión arriba, la torta que crece sobre la tela y la probeta que recoge el filtrado. A la derecha, la presión del líquido y la de los sólidos a través de la torta y de la tela, y una barra con la parte de la caída de presión que se lleva cada una.',
      montar: function (g) {
        var CX0 = 34, CX1 = 154;
        tx(g, (CX0 + CX1) / 2, 26, 'Δp', 'f-v', 'middle');
        D.flecha(g, (CX0 + CX1) / 2, 32, (CX0 + CX1) / 2, 50, C.tinta, 1.6);
        s('rect', { x: CX0, y: 56, width: CX1 - CX0, height: 190, fill: '#8FA6A6' }, g);
        S.torta = s('rect', { x: CX0, y: 246, width: CX1 - CX0, height: 0, fill: '#D0BA8A' }, g);
        s('rect', { x: CX0, y: 246, width: CX1 - CX0, height: 10, fill: C.metalC, stroke: C.metalO, 'stroke-width': 1 }, g);
        s('path', { d: 'M' + CX0 + ' 46V260L' + (CX0 + CX1) / 2 + ' 290M' + CX1 + ' 46V260L' + (CX0 + CX1) / 2 + ' 290', class: 'f-pared' }, g);
        s('line', { x1: (CX0 + CX1) / 2, y1: 290, x2: (CX0 + CX1) / 2, y2: 304, stroke: C.tinta, 'stroke-width': 2.2 }, g);
        tx(g, (CX0 + CX1) / 2, 74, 'suspensión', 'f-ts', 'middle').style.fill = '#17212E';
        S.lbTorta = tx(g, (CX0 + CX1) / 2, 230, 'torta', 'f-ts', 'middle'); S.lbTorta.style.fill = '#17212E';
        tx(g, CX0 - 4, 256, 'tela', 'f-ts', 'end');
        // la probeta
        S.filt = s('rect', { x: 70, y: 384, width: 48, height: 0, fill: '#78BEF0' }, g);
        s('path', { d: 'M70 310V384H118V310', class: 'f-pared' }, g);
        tx(g, 126, 380, 'filtrado', 'f-ts');
        // los perfiles a través de la torta y la tela
        tx(g, 214, 26, 'presión a través de la torta', 'f-t');
        S.guiaT = s('line', { x1: CX1, x2: 214, y1: 200, y2: 200, stroke: C.guia, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, g);
        s('line', { x1: CX1, x2: 214, y1: 246, y2: 246, stroke: C.guia, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, g);
        s('line', { x1: CX1, x2: 214, y1: 256, y2: 256, stroke: C.guia, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, g);
        s('rect', { x: 214, y: 246, width: 156, height: 10, fill: C.zona }, g);
        s('path', { d: 'M214 48V272H370', class: 'f-eje' }, g);
        tx(g, 214, 290, '0', 'f-ts', 'middle'); tx(g, 370, 290, 'Δp', 'f-ts', 'middle');
        S.pSol = s('path', { fill: 'none', stroke: C.oliva, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g);
        S.pLiq = s('path', { fill: 'none', stroke: C.tinta, 'stroke-width': 2.4 }, g);
        // la caída de presión, repartida
        tx(g, 214, 318, 'la caída de presión', 'f-t');
        S.barT = s('rect', { x: 214, y: 326, height: 20, fill: '#D0BA8A', stroke: C.tinta, 'stroke-width': 1 }, g);
        S.barM = s('rect', { y: 326, height: 20, fill: C.metal, stroke: C.tinta, 'stroke-width': 1 }, g);
        S.lbBarT = tx(g, 214, 364, '', 'f-v');
        S.lbBarM = tx(g, 370, 364, '', 'f-v', 'end');
        s('line', { x1: 214, x2: 236, y1: 384, y2: 384, stroke: C.tinta, 'stroke-width': 2.4 }, g); tx(g, 240, 388, 'líquido', 'f-ts');
        s('line', { x1: 300, x2: 322, y1: 384, y2: 384, stroke: C.oliva, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g); tx(g, 326, 388, 'sólidos', 'f-ts');
      },
      poner: function (r) { avance(r); }
    };

    return {
      id: 'ruth', titulo: 'La recta de Ruth', corto: 'Ruth',
      pregunta: '¿Qué dicen la pendiente y la ordenada de un ensayo a presión constante?',
      controles: ['ensayo', 'primero'], mas: ['muR'], datos: ['ensayo', 'primero', 'muR'],
      kpis: function (r) {
        var e = r.ru;
        return [
          kpi(kpiCient(e.alfa, 2, 'm/kg'), { etiqueta: 'Resistencia de la torta', nota: 'de la pendiente, ' + un(e.m / 1e6, 2, 's/L²') }),
          kpi(kpiCient(e.Rm, 2, 'm⁻¹'), { etiqueta: 'Resistencia de la tela', nota: 'de la ordenada, ' + un(e.b / 1000, 2, 's/L') }),
          { etiqueta: 'La torta se lleva', valor: num(100 * e.torta, 0), unidad: '%', nota: 'de la caída a los ' + un(e.Vf * 1000, 1, 'L') + ', a los ' + un(e.tf, 1, 's') }
        ];
      },
      veredicto: function (r) {
        var e = r.ru;
        return { alerta: false, html: 'A ' + kpa(e.dp / 1000) + ' la torta resiste <b>' + hc(e.alfa, 2) + ' m/kg</b> y la tela ' + hc(e.Rm, 2) + ' m⁻¹; al final, la torta se lleva el ' + pct(e.torta) + ' de la caída.' };
      },
      prediccion: {
        base: { primero: false }, llevar: { primero: true },
        pregunta: function (rb) { return 'Sin el primer punto, la recta del ensayo a ' + kpa(rb.ru.dp / 1000) + ' tiene una pendiente de ' + un(rb.ru.m / 1e6, 2, 's/L²') + ' y una ordenada de ' + un(rb.ru.b / 1000, 2, 's/L') + '. Si el ajuste incluye el primer punto, ¿qué cambia más?'; },
        opciones: ['La pendiente, que es la torta', 'La ordenada, que es la tela', 'Las dos, casi lo mismo'],
        instruccion: 'Ponga el primer punto dentro del ajuste y mire los dos primeros números.',
        cumple: function (st) { return st.primero === true; },
        correcta: function (rn, rb) { var dm = Math.abs(rn.ru.m / rb.ru.m - 1), db = Math.abs(rn.ru.b / rb.ru.b - 1); return db > 1.25 * dm ? 1 : dm > 1.25 * db ? 0 : 2; },
        explica: function (rn, rb) {
          var dm = Math.abs(rn.ru.m / rb.ru.m - 1), db = Math.abs(rn.ru.b / rb.ru.b - 1);
          var cifras = 'Con el primer punto, la pendiente cambia ' + pct(dm, 1) + ' y la ordenada ' + pct(db, 1) + '. ';
          if (db > 1.25 * dm) return cifras + 'La ordenada depende de cómo arrancó la filtración y de los primeros segundos, los de más error; la pendiente casi no se entera. Por eso el primer punto se descarta, y por eso la tela se mide peor que la torta.';
          return cifras + 'En este ensayo el primer punto cae casi sobre la recta y mueve poco las dos. En los demás ensayos mueve mucho más la ordenada, que depende de cómo arrancó la filtración.';
        }
      },
      figuras: [rectas, celda],
      calculo: function (r) {
        var e = r.ru, n = e.V.length - e.desde, dp = e.dp, es = e.escala, ext = 'con ' + n + ' puntos desde ' + num(e.V[e.desde] * 1000, 1) + ' L';
        var aV = 2 * e.m * e.Vf;    // K_p V
        return {
          intro: 'Un ensayo a presión constante da una recta de t/V contra V. Su pendiente es la torta y su ordenada al origen es la tela; el cálculo saca las dos resistencias de la recta y la usa para una prensa de planta.',
          pasos: [
            { titulo: 'Los puntos del ensayo',
              texto: 'Ruth y sus colaboradores midieron el tiempo cada medio litro de filtrado, con la presión constante. Cada punto da t/V, y la recta se ajusta por mínimos cuadrados, ' + (e.desde ? 'sin el primer punto, que lleva el error del arranque.' : 'esta vez con el primer punto adentro.'),
              ec: '\\frac{t}{V} = \\frac{K_p}{2}\\,V + B',
              num: '\\frac{K_p}{2} = ' + kn(e.m / 1e6, 3) + '\\ \\mathrm{s/L^2} = ' + kc(e.m, 3) + '\\ \\mathrm{s/m^6} \\\\ B = ' + kn(e.b / 1000, 2) + '\\ \\mathrm{s/L} = ' + kn(e.b, 0) + '\\ \\mathrm{s/m^3} \\\\ r^2 = ' + kn(e.r2, 4),
              res: 'El ajuste va ' + ext + ', hasta ' + un(e.Vf * 1000, 1, 'L') + ' a los ' + un(e.tf, 1, 's') + '.',
              fuente: 'Los tiempos son los de la tabla 29.1 de McCabe, que el libro rehace en unidades SI: carbonato de calcio en agua a 25 °C, 440 cm² de tela y 23,5 g de sólido por litro de filtrado.',
              libro: ['filtracion.html#eq-fil-ruth', 'Libro, ecuación 18.3'] },
            { titulo: 'La resistencia de la torta',
              texto: 'La pendiente lleva la resistencia específica de la torta, α: la caída de presión que da cada kilo de torta por metro cuadrado de tela.',
              ec: '\\alpha = \\frac{2\\,A^2\\,\\Delta p}{\\mu\\,c}\\,\\frac{K_p}{2}',
              num: '\\alpha = \\frac{2 \\times 0{,}044^2 \\times ' + kn(dp, 0) + '}{' + kc(e.mu, 3) + ' \\times 23{,}5} \\times ' + kc(e.m, 3) + ' \\\\ = ' + kc(e.alfa, 3) + '\\ \\mathrm{m/kg}',
              fuente: e.mu === M.RUTH.mu ? 'El agua a 25 °C, 0,890 mPa·s (IAPWS). McCabe usa 0,886, que sube α y ' + XL.Ki('R_m') + ' en 0,4 %.' : 'Con la viscosidad que usa McCabe, 0,886 mPa·s; la de la IAPWS, 0,890, las baja 0,4 %.',
              libro: ['filtracion.html#exm-fil-ruth', 'Libro, ejemplo 18.1'] },
            { titulo: 'La resistencia de la tela',
              texto: 'La ordenada lleva la resistencia del medio, ' + XL.Ki('R_m') + ', que cuenta la tela y las primeras capas de torta que se meten en sus poros.',
              ec: 'R_m = \\frac{A\\,\\Delta p}{\\mu}\\,B',
              num: 'R_m = \\frac{0{,}044 \\times ' + kn(dp, 0) + '}{' + kc(e.mu, 3) + '} \\times ' + kn(e.b, 0) + ' = ' + kc(e.Rm, 3) + '\\ \\mathrm{m^{-1}}',
              res: 'Las telas quedan entre 10¹⁰ y 10¹¹ m⁻¹ (McCabe).',
              libro: ['filtracion.html#exm-fil-ruth', 'Libro, ejemplo 18.1'] },
            { titulo: 'La torta y la tela al final',
              texto: 'Las dos resistencias están en serie, y cada una se lleva su parte de la caída de presión. Al principio todo lo frena la tela; a medida que crece la torta, la tela pesa cada vez menos.',
              ec: '\\frac{\\Delta p_c}{\\Delta p} = \\frac{\\alpha\\,c\\,V/A}{\\alpha\\,c\\,V/A + R_m} = \\frac{K_p\\,V}{K_p\\,V + B}',
              num: '\\frac{\\Delta p_c}{\\Delta p} = \\frac{' + kc(2 * e.m, 3) + ' \\times ' + kc(e.Vf, 1) + '}{' + kn(aV, 0) + ' + ' + kn(e.b, 0) + '} = ' + kn(e.torta, 3),
              fuente: 'Son los dos términos del paréntesis de la ecuación de la filtración.',
              libro: ['filtracion.html#fig-fil-torta', 'Libro, figura 18.2'] },
            { titulo: 'La recta en una prensa',
              texto: 'La recta sirve para escalar. Una prensa de 20 marcos de 0,873 m² con la misma suspensión y la misma presión tiene un área A₂ mayor, así que K_p se divide por (A₂/A)² y B por A₂/A. En 270 s, la recta multiplicada por V es una cuadrática en V.',
              ec: '\\frac{K_p/2}{(A_2/A)^2}\\,V^2 + \\frac{B}{A_2/A}\\,V = t',
              num: 'A_2/A = \\frac{20 \\times 0{,}873}{0{,}044} = ' + kn(es.k, 1) + ' \\\\ ' + kn(es.a, 2) + '\\,V^2 + ' + kn(es.b, 2) + '\\,V = 270 \\;\\Rightarrow\\; V = ' + kn(es.V, 2) + '\\ \\mathrm{m^3}',
              fuente: 'La prensa es la del ejemplo 24.2-2 de Geankoplis.',
              libro: ['filtracion.html#exm-fil-ruth', 'Libro, ejemplo 18.1'] }
          ],
          libro: [['filtracion.html#sec-fil-torta', 'Sección 18.2, La torta y la tela'], ['filtracion.html#exm-fil-ruth', 'Ejemplo 18.1, los ensayos de Ruth'], ['filtracion.html#fig-fil-ruth', 'Figura 18.1, las cinco rectas'], ['filtracion.html#eq-fil-ruth', 'Ecuación 18.3, la recta de Ruth']]
        };
      }
    };
  })();

  /* ================= 5. La torta compresible ================= */
  var LEY = (function () {
    var S = { t: 0, corre: false }, DUR = 7, DPREF = 338.5;
    var X0 = 58, X1 = 398, Y0 = 34, Y1 = 262, VMAX = 6;
    function xV(v) { return X0 + v / VMAX * (X1 - X0); }
    function arrancar(r) { S.t = 0; S.corre = !reducido(); if (!S.corre) S.t = r.ho.pts[11][1]; }
    function avance(r) {
      var h = r.ho, tfin = h.pts[11][1], fin = S.t >= tfin - 1e-9;
      if (S.pts) S.pts.forEach(function (c, i) { c.setAttribute('opacity', h.pts[i][1] <= S.t + 1e-9 ? 1 : 0); });
      [S.linea, S.ord, S.lbOrdT, S.lbOrd, S.lbPend].forEach(function (e) { if (e) e.style.opacity = fin ? 1 : 0; });
      var V = h.Kp > 0 ? (-h.B + Math.sqrt(h.B * h.B + 2 * h.Kp * Math.min(S.t, h.t6))) / h.Kp : 0;
      if (S.reloj) S.reloj.textContent = 'ensayo: ' + num(Math.min(S.t, tfin), 0) + ' s · ' + un(Math.min(V, 6e-3) * 1000, 2, 'L');
    }

    var hoja = {
      titulo: 'El ensayo de hoja', ancha: true, tipo: 'svg', vista: [420, 400], repetirTexto: 'Repetir el ensayo',
      alt: 'Gráfica de t/V contra V de un ensayo de hoja con la suspensión de carbonato, con la torta descrita por la ley ajustada a los ensayos de Ruth: los puntos aparecen a medida que sale el filtrado y al final aparece la recta. En gris, la recta del ensayo a 338,5 kPa con 23,5 g/L y la tela limpia.',
      montar: function (g) {
        tx(g, X0, 20, 't/V, s/L', 'f-t');
        S.ejes = s('g', {}, g);
        S.ref = s('line', { stroke: C.guia, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }, g);
        S.lbRef = tx(g, 0, 0, '', 'f-ts f-halo', 'end');
        S.gPts = s('g', {}, g);
        S.linea = s('line', { stroke: C.tinta, 'stroke-width': 2.2 }, g);
        S.ord = s('circle', { r: 6, fill: C.amarillo, stroke: C.tinta, 'stroke-width': 1.6 }, g);
        S.lbOrdT = tx(g, 0, 0, 'ordenada', 'f-ts f-halo');
        S.reloj = tx(g, X0, 326, '', 'f-v');
        S.lbPend = tx(g, X0, 347, '', 'f-ts');
        S.lbOrd = tx(g, X0, 367, '', 'f-ts');
        S.nota2 = tx(g, X0, 388, '', 'f-ts');
      },
      poner: function (r, modo) {
        var h = r.ho, ref = M.hoja(Object.assign({}, r.s, { dpH: DPREF, cH: 23.5, tela: 1, mano: false }));
        var tvMax = Math.max(10, Math.ceil(Math.max(h.pts[11][2], ref.pts[11][2]) * 1.15 / 10) * 10);
        var yT = function (tv) { return Y1 - tv / tvMax * (Y1 - Y0); };
        S.ejes.innerHTML = '';
        for (var v = 0; v <= VMAX; v++) { s('line', { x1: xV(v), x2: xV(v), y1: Y0, y2: Y1, class: 'f-rej' }, S.ejes); tx(S.ejes, xV(v), Y1 + 18, String(v), 'f-ts', 'middle'); }
        var paso = tvMax > 60 ? 20 : 10;
        for (var j = 0; j <= tvMax; j += paso) { s('line', { x1: X0, x2: X1, y1: yT(j), y2: yT(j), class: 'f-rej' }, S.ejes); tx(S.ejes, X0 - 6, yT(j) + 4, String(j), 'f-ts', 'end'); }
        s('path', { d: 'M' + X0 + ' ' + Y0 + 'V' + Y1 + 'H' + X1, class: 'f-eje' }, S.ejes);
        tx(S.ejes, X1, Y1 + 38, 'V, litros de filtrado', 'f-t', 'end');
        var igual = Math.abs(r.s.dpH - DPREF) < 0.01 && Math.abs(r.s.cH - 23.5) < 1e-9 && r.s.tela === 1;
        set(S.ref, { x1: xV(0), y1: yT(ref.ord), x2: xV(VMAX), y2: yT(ref.ord + ref.pend * VMAX), opacity: igual ? 0 : 1 });
        set(S.lbRef, { x: xV(VMAX) - 2, y: yT(ref.ord + ref.pend * VMAX) - 8, opacity: igual ? 0 : 1 }); S.lbRef.textContent = '338,5 kPa';
        S.gPts.innerHTML = '';
        S.pts = h.pts.map(function (p, i) { return s('circle', { cx: xV(p[0]), cy: yT(p[2]), r: 4.6, fill: i === 0 ? C.blanco : C.tinta, stroke: C.tinta, 'stroke-width': 1.4 }, S.gPts); });
        set(S.linea, { x1: xV(0), y1: yT(h.fit.b), x2: xV(VMAX), y2: yT(h.fit.b + h.fit.m * VMAX) });
        set(S.ord, { cx: xV(0), cy: yT(h.fit.b) });
        set(S.lbOrdT, { x: xV(0) + 11, y: yT(h.fit.b) + 17 });
        S.lbPend.textContent = 'pendiente: ' + un(h.fit.m, 2, 's/L²') + ' → α = ' + hc(h.alfaFit, 2) + ' m/kg';
        S.lbOrd.textContent = 'ordenada: ' + un(h.fit.b, 2, 's/L') + ' → Rₘ = ' + hc(h.rmFit, 2) + ' m⁻¹';
        S.nota2.textContent = r.s.mano ? 'Los tiempos llevan el error de quien cronometra a mano.' : 'El primer punto, hueco, queda fuera del ajuste.';
        if (modo === 'entrar' || modo === 'cambio') arrancar(r);
        avance(r);
      },
      repetir: function (r) { arrancar(r); },
      cuadro: function (dt, r) {
        if (!S.corre) return;
        var tfin = r.ho.pts[11][1];
        S.t += dt * tfin / DUR;
        if (S.t >= tfin) { S.t = tfin; S.corre = false; }
        avance(r);
      }
    };

    var resistencia = {
      titulo: 'La resistencia y el tiempo', tipo: 'svg', vista: [400, 400],
      alt: 'Arriba, la resistencia específica de la torta contra la presión, en escala logarítmica, con los cinco ensayos de Ruth y la recta de la ley de compresibilidad; abajo, el tiempo para filtrar 6 L contra la presión, con la torta que se aprieta y, en gris, la que no se apretara. El punto amarillo es el ensayo en pantalla.',
      montar: function (g) {
        var PX0 = 62, PX1 = 386;
        S.xP = logEsc(40, 400, PX0, PX1);
        S.yA = logEsc(9e10, 2.4e11, 166, 34);
        S.yT = logEsc(50, 4000, 362, 222);
        tx(g, PX0, 20, 'α, 10¹¹ m/kg', 'f-t');
        [40, 100, 200, 400].forEach(function (p) { s('line', { x1: S.xP(p), x2: S.xP(p), y1: 34, y2: 166, class: 'f-rej' }, g); s('line', { x1: S.xP(p), x2: S.xP(p), y1: 222, y2: 362, class: 'f-rej' }, g); tx(g, S.xP(p), 380, String(p), 'f-ts', 'middle'); });
        [1e11, 1.5e11, 2e11].forEach(function (a) { s('line', { x1: PX0, x2: PX1, y1: S.yA(a), y2: S.yA(a), class: 'f-rej' }, g); tx(g, PX0 - 6, S.yA(a) + 4, num(a / 1e11, 1), 'f-ts', 'end'); });
        s('path', { d: 'M' + PX0 + ' 34V166H' + PX1, class: 'f-eje' }, g);
        tx(g, PX0, 210, '6 L de filtrado, s', 'f-t');
        [100, 300, 1000, 3000].forEach(function (t) { s('line', { x1: PX0, x2: PX1, y1: S.yT(t), y2: S.yT(t), class: 'f-rej' }, g); tx(g, PX0 - 6, S.yT(t) + 4, num(t, 0), 'f-ts', 'end'); });
        s('path', { d: 'M' + PX0 + ' 222V362H' + PX1, class: 'f-eje' }, g);
        tx(g, PX1, 398, 'Δp, kPa (escala logarítmica)', 'f-t', 'end');
        // la ley y los cinco ensayos
        var L = M.LEY, pts = [];
        for (var i = 0; i <= 40; i++) { var p = 40 * Math.pow(10, i / 40); pts.push(S.xP(p).toFixed(1) + ' ' + S.yA(L.alfa0 * Math.pow(p * 1000, L.s)).toFixed(1)); }
        s('path', { d: 'M' + pts.join('L'), fill: 'none', stroke: C.tinta, 'stroke-width': 2 }, g);
        L.corridas.forEach(function (c) { s('circle', { cx: S.xP(c.dp / 1000), cy: S.yA(c.alfa), r: 4.4, fill: C.metal, stroke: C.tinta, 'stroke-width': 1.2 }, g); });
        tx(g, S.xP(52), S.yA(L.alfa0 * Math.pow(52000, L.s)) + 24, 's = ' + num(L.s, 2), 'f-v f-halo');
        S.puntoA = s('circle', { r: 6.5, fill: C.amarillo, stroke: C.tinta, 'stroke-width': 1.6 }, g);
        S.lbA = tx(g, 0, 0, '', 'f-v f-halo');
        S.curva = s('path', { fill: 'none', stroke: C.tinta, 'stroke-width': 2 }, g);
        S.rigida = s('path', { fill: 'none', stroke: C.guia, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }, g);
        S.lbRig = tx(g, 0, 0, 'torta rígida', 'f-ts f-halo');
        S.puntoT = s('circle', { r: 6.5, fill: C.amarillo, stroke: C.tinta, 'stroke-width': 1.6 }, g);
        S.lbT = tx(g, 0, 0, '', 'f-v f-halo');
      },
      poner: function (r) {
        var h = r.ho, dp = r.s.dpH, aRef = M.LEY.alfa0 * Math.pow(DPREF * 1000, M.LEY.s), cu = [], ri = [];
        for (var i = 0; i <= 40; i++) {
          var p = 40 * Math.pow(10, i / 40);
          cu.push(S.xP(p).toFixed(1) + ' ' + S.yT(D.entre(h.tEn(p, r.s.cH), 50, 4000)).toFixed(1));
          ri.push(S.xP(p).toFixed(1) + ' ' + S.yT(D.entre(h.tEn(p, r.s.cH, aRef), 50, 4000)).toFixed(1));
        }
        S.curva.setAttribute('d', 'M' + cu.join('L'));
        S.rigida.setAttribute('d', 'M' + ri.join('L'));
        set(S.lbRig, { x: S.xP(46), y: S.yT(D.entre(h.tEn(46, r.s.cH, aRef), 50, 4000)) - 8 });
        var x = S.xP(D.entre(dp, 40, 400)), der = x > 250;
        set(S.puntoA, { cx: x, cy: S.yA(h.alfa) });
        set(S.lbA, { x: der ? x - 12 : x + 12, y: der ? S.yA(h.alfa) - 12 : S.yA(h.alfa) + 22, 'text-anchor': der ? 'end' : 'start' }); S.lbA.textContent = hc(h.alfa, 2) + ' m/kg';
        set(S.puntoT, { cx: x, cy: S.yT(D.entre(h.t6, 50, 4000)) });
        set(S.lbT, { x: der ? x - 12 : x + 12, y: S.yT(D.entre(h.t6, 50, 4000)) - 12, 'text-anchor': der ? 'end' : 'start' }); S.lbT.textContent = un(h.t6, 0, 's');
      }
    };

    return {
      id: 'compresible', titulo: 'La torta compresible', corto: 'Ley',
      pregunta: '¿Cuánto tiempo ahorra subir la presión si la torta se aprieta?',
      controles: ['dpH', 'cH', 'tela'], mas: ['mano'], datos: ['dpH', 'cH', 'tela', 'mano'],
      info: function () { return 'La ley sale de los cinco ensayos: s = ' + num(M.LEY.s, 2) + ' y ' + hc(M.LEY.alfaRef, 2) + ' m/kg a 1 bar. <button type="button" data-ir="ruth">Ver los ensayos</button>'; },
      kpis: function (r) {
        var h = r.ho;
        return [
          kpi(kpiCient(h.alfaFit, 2, 'm/kg'), { etiqueta: 'Resistencia de la torta', nota: r.s.mano ? 'la de la recta; la ley da ' + hc(h.alfa, 2) : 'a ' + kpa(r.s.dpH) + ', con s = ' + num(M.LEY.s, 2) }),
          { etiqueta: '6 L de filtrado', valor: num(h.t6, 0), unidad: 's', nota: 'pendiente ' + un(h.pend, 2, 's/L²') + ' · ordenada ' + un(h.ord, 2, 's/L') },
          { etiqueta: 'La tela se lleva', valor: num(100 * h.tela6, 0), unidad: '%', nota: 'de la caída con los 6 L' }
        ];
      },
      veredicto: function (r) {
        var h = r.ho;
        if (r.s.mano) return { alerta: false, html: 'Con el cronómetro a mano la pendiente casi no cambia, pero la tela sale <b>' + pct(Math.abs(h.rmFit / h.rm - 1), 1) + '</b> lejos de la verdadera: la ordenada es la que se mide mal.' };
        if (Math.abs(r.s.dpH - DPREF) < 0.01) return { alerta: false, html: 'A 338,5 kPa los 6 L salen en <b>' + un(h.t6, 0, 's') + '</b>, y al final la tela se lleva el ' + pct(h.tela6) + ' de la caída.' };
        var ref = h.tEn(DPREF, r.s.cH), q = h.t6 / ref;
        return { alerta: false, html: 'A ' + kpa(r.s.dpH) + ' los 6 L salen en <b>' + un(h.t6, 0, 's') + '</b>, ' + (q >= 1 ? pct(q - 1) + ' más' : pct(1 - q) + ' menos') + ' que a 338,5 kPa con la misma suspensión y la misma tela.' };
      },
      prediccion: {
        base: { dpH: DPREF }, llevar: { dpH: 170 },
        pregunta: function (rb) { return 'A 338,5 kPa los 6 L salen en ' + un(rb.ho.t6, 0, 's') + '. Si la presión baja a la mitad, ¿cuánto tardan?'; },
        opciones: ['El doble', 'Más, pero menos del doble', 'Lo mismo'],
        instruccion: 'Lleve la presión a 170 kPa y mire el número del centro.',
        cumple: function (st) { return Math.abs(st.dpH - 170) < 0.01; },
        correcta: function (rn, rb) { var q = rn.ho.t6 / rb.ho.t6; return q > 1.97 ? 0 : q < 1.03 ? 2 : 1; },
        explica: function (rn, rb) { return 'A 170 kPa tardan ' + un(rn.ho.t6, 0, 's') + ', ' + pct(rn.ho.t6 / rb.ho.t6 - 1) + ' más. La fuerza que empuja el filtrado es la mitad, pero la torta se abre: resiste ' + hc(rn.ho.alfa, 2) + ' m/kg en lugar de ' + hc(rb.ho.alfa, 2) + ', y la tela también resiste menos. Con s = ' + num(M.LEY.s, 2) + ' el tiempo de la torta va como Δp elevada a s − 1.'; }
      },
      figuras: [hoja, resistencia],
      calculo: function (r) {
        var h = r.ho, L = M.LEY, dp = h.dp, s2 = Math.pow(2, L.s - 1), ref = h.tEn(DPREF, r.s.cH);
        return {
          intro: 'Con la ley de compresibilidad ajustada a los cinco ensayos de Ruth, el cálculo predice la recta de un ensayo de hoja a cualquier presión, con cualquier concentración y con la tela limpia o usada, y el tiempo para filtrar 6 L.',
          pasos: [
            { titulo: 'La ley de compresibilidad',
              texto: 'Las cinco α de La recta de Ruth, contra la presión en papel log-log, caen sobre una recta de pendiente s. El libro escribe la ley con una presión de referencia, para que su constante tenga las unidades de α y no dependa de la unidad de presión.',
              ec: '\\alpha = \\alpha_{\\text{ref}}\\left(\\frac{\\Delta p}{\\Delta p_{\\text{ref}}}\\right)^{s}',
              num: 's = ' + kn(L.s, 3) + ' \\qquad \\alpha_{\\text{ref}} = ' + kc(L.alfaRef, 3) + '\\ \\mathrm{m/kg}\\ \\text{a 1 bar} \\\\ \\alpha = ' + kc(L.alfaRef, 3) + ' \\times \\left(\\frac{' + kn(dp / 1e5, 3) + '}{1}\\right)^{' + kn(L.s, 3) + '} = ' + kc(h.alfa, 3) + '\\ \\mathrm{m/kg}',
              fuente: 'El ajuste de los cinco ensayos, con r² = ' + num(L.r2, 2) + ' en log-log. La ley no se debe usar lejos de las presiones con que se midió, entre 46 y 339 kPa.',
              libro: ['filtracion.html#eq-fil-alfa', 'Libro, ecuación 18.4'] },
            { titulo: 'La tela',
              texto: 'La resistencia de la tela también sube con la presión, porque la presión le mete partículas. El libro la describe con una recta que pasa por las cinco ' + XL.Ki('R_m') + ' de los ensayos. Una tela usada resiste tres veces más.',
              ec: 'R_m = (a\\,\\Delta p + b)\\times f_{\\text{tela}}',
              num: 'a\\,\\Delta p = ' + kc(L.Rm.m, 2) + ' \\times ' + kn(dp, 0) + ' = ' + kc(L.Rm.m * dp, 3) + ' \\\\ a\\,\\Delta p + b = ' + kc(L.Rm.m * dp, 3) + ' + ' + kc(L.Rm.b, 3) + ' \\\\ = ' + kc(h.rm / r.s.tela, 3) + '\\ \\mathrm{m^{-1}} \\\\ R_m = ' + kc(h.rm / r.s.tela, 3) + ' \\times ' + r.s.tela + ' = ' + kc(h.rm, 3) + '\\ \\mathrm{m^{-1}}',
              fuente: 'La recta de ' + XL.Ki('R_m') + ' contra Δp pasa por los cinco ensayos de Ruth y está en el ejemplo 18.1; la tela usada es la del recuadro de la sección 18.3.',
              libro: ['filtracion.html#exm-fil-ruth', 'Libro, ejemplo 18.1'] },
            { titulo: 'La recta a esa presión',
              texto: 'Con α y ' + XL.Ki('R_m') + ' a la presión del ensayo, la recta de Ruth da la pendiente y la ordenada. La concentración entra solo en la pendiente; la tela, solo en la ordenada.',
              ec: 'K_p = \\frac{\\mu\\,\\alpha\\,c}{A^2\\,\\Delta p} \\qquad B = \\frac{\\mu\\,R_m}{A\\,\\Delta p}',
              num: 'K_p = \\frac{' + kc(M.RUTH.mu, 3) + ' \\times ' + kc(h.alfa, 3) + ' \\times ' + kn(h.c, 1) + '}{0{,}044^2 \\times ' + kn(dp, 0) + '} = ' + kc(h.Kp, 3) + '\\ \\mathrm{s/m^6} \\\\ B = \\frac{' + kc(M.RUTH.mu, 3) + ' \\times ' + kc(h.rm, 3) + '}{0{,}044 \\times ' + kn(dp, 0) + '} = ' + kc(h.B, 3) + '\\ \\mathrm{s/m^3}',
              res: 'La pendiente es K_p/2 = ' + un(h.pend, 2, 's/L²') + ' y la ordenada, ' + un(h.ord, 2, 's/L') + '.',
              libro: ['filtracion.html#eq-fil-ruth', 'Libro, ecuación 18.3'] },
            { titulo: 'Los 6 L',
              texto: 'La recta multiplicada por V da el tiempo para cualquier volumen de filtrado.',
              ec: 't = \\frac{K_p}{2}\\,V^2 + B\\,V',
              num: 't = \\frac{' + kc(h.Kp, 3) + '}{2} \\times (6\\times10^{-3})^2 \\\\ \\quad + ' + kc(h.B, 3) + ' \\times 6\\times10^{-3} \\\\ = ' + kn(h.t6, 0) + '\\ \\mathrm{s}',
              res: (Math.abs(r.s.dpH - DPREF) < 0.01 ? '' : 'A 338,5 kPa, con la misma suspensión y la misma tela, serían ' + un(ref, 0, 's') + '. ') + 'Al final, la tela se lleva el ' + pct(h.tela6) + ' de la caída de presión.',
              libro: ['filtracion.html#eq-fil-ruth', 'Libro, ecuación 18.3'] },
            { titulo: 'Lo que compra la presión',
              texto: 'Sin la tela, el tiempo para un volumen dado va como α/Δp, es decir, como Δp elevada a s − 1. Con s = 0 el tiempo baja en proporción a la presión; con s = 0,8, doblar la presión ahorra solo 13 %; con s = 1 la presión no cambia nada.',
              ec: 't \\propto \\frac{\\alpha}{\\Delta p} \\propto \\Delta p^{\\,s-1}',
              num: '2^{\\,' + kn(L.s, 2) + ' - 1} = ' + kn(s2, 3),
              res: 'Con s = ' + num(L.s, 2) + ', doblar la presión ahorra el ' + pct(1 - s2) + ' del tiempo de la torta. ' + (r.s.mano ? 'Con los tiempos tomados a mano, la recta da α = ' + hc(h.alfaFit, 2) + ' m/kg y ' + XL.Ki('R_m') + ' = ' + hc(h.rmFit, 2) + ' m⁻¹: la pendiente se mueve ' + pct(Math.abs(h.alfaFit / h.alfa - 1), 1) + ' y la ordenada ' + pct(Math.abs(h.rmFit / h.rm - 1), 1) + '.' : ''),
              libro: ['filtracion.html#sec-fil-compresible', 'Libro, sección 18.3'] }
          ],
          libro: [['filtracion.html#sec-fil-compresible', 'Sección 18.3, La torta compresible'], ['filtracion.html#eq-fil-alfa', 'Ecuación 18.4, la ley de compresibilidad'], ['filtracion.html#fig-fil-alfa', 'Figura 18.3, la resistencia contra la presión'], ['filtracion.html#tbl-fil-alfa', 'Tabla 18.2, resistencias de tortas']]
        };
      }
    };
  })();

  /* ================= 6. La prensa del lodo ================= */
  var PRENSA = (function () {
    var S = { tau: 0 }, TF = 14;
    var CAKE = rgb(TORTA), SLURRY = mezclaRgb(rgb(SUSP_M), [210, 222, 232], 0.25);
    function interp(pts, t) {
      var a = 0, b = pts.length - 1;
      if (t <= 0) return pts[0];
      if (t >= pts[b][0]) return pts[b];
      while (b - a > 1) { var m = (a + b) >> 1; if (pts[m][0] <= t) a = m; else b = m; }
      var f = (t - pts[a][0]) / (pts[b][0] - pts[a][0]);
      return [t, pts[a][1] + f * (pts[b][1] - pts[a][1]), pts[b][2], pts[b][3]];
    }
    // el estado de la figura en el instante de la animación: el llenado (fase f) y la descarga (fase d)
    function instante(r, reduc) {
      var p = r.pr, F = p.F, Td = FP_T.base, qb = r.s.qB;
      if (reduc) return { phase: 'f', k: 1, Td: Td, fill: 1, P: F.pFin, P0: F.pts[1][2], qrel: F.qFin / qb, vfrac: 0.85, t: F.t, V: F.V, q: F.qFin };
      if (S.tau < TF) {
        var k = S.tau / TF, t = k * F.t, q = interp(F.pts, t);
        return { phase: 'f', k: k, Td: Td, fill: q[1] / F.V, P: q[2], P0: F.pts[1][2], qrel: q[3] / qb, vfrac: 0.85 * q[1] / F.V, t: t, V: q[1], q: q[3] };
      }
      var kd = (S.tau - TF) / Td;
      return { phase: 'd', k: kd, Td: Td, fill: 1, P: F.pFin, P0: F.pts[1][2], qrel: 0, vfrac: 0.85 * (1 - D.entre(kd * 1.4, 0, 1)), t: F.t + kd * r.s.tM, V: F.V, q: 0 };
    }
    function rotulos(r, st, X, forzar) {
      var pr = S.fp.C.pr, fase = st.phase === 'd' ? 'descarga' : (st.t <= r.pr.F.tc ? 'caudal constante' : 'presión constante');
      var L = [
        { p: [-11, 2.4, 106.5], lado: 'd', lineas: ['manómetro', st.phase === 'd' ? fase : un(st.P, 2, 'barg')] },
        { p: [58.55, -20, 127], lado: 'i', lineas: [r.s.nC + ' cámaras de ' + un(r.s.bC, 0, 'mm'), 'torta: ' + pct(D.entre(st.fill, 0, 1))] },
        { p: [-14.4, 0.4, 28], lado: 'd', lineas: ['filtrado', un(st.V, 2, 'm³')] }
      ];
      if (!angosta(X)) L.push({ p: [128, -8, 30], lado: 'i', lineas: ['tolva', st.phase === 'd' ? 'cae la torta' : fase] });
      rotularVivo(S, X, L.map(function (q) { var a = pr(q.p[0], q.p[1], q.p[2]); return { x: a[0], y: a[1], lado: q.lado, lineas: q.lineas }; }), forzar);
    }
    function paso(dt, r, X, forzar) {
      var reduc = X.reducido();
      if (!reduc) S.tau = (S.tau + dt) % (TF + FP_T.base);
      var st = instante(r, reduc);
      st.Pset = r.s.pT; st.dt = reduc ? 0 : dt;
      S.fp.update(st);
      S.st = st;
      S._dt = (S._dt || 0) + dt;
      if (S.cursor) cursor(r);
      rotulos(r, st, X, forzar);
    }
    function cursor(r) {
      if (!S.st || !S.xg) return;
      var x = S.xg(S.st.t).toFixed(1);
      set(S.cursor, { x1: x, x2: x });
      var q = S.st.phase === 'd' ? null : S.st;
      set(S.cP, { cx: x, cy: S.yp(q ? q.P : 0), opacity: q ? 1 : 0 });
      set(S.cQ, { cx: x, cy: S.yq(q ? q.q : 0), opacity: q ? 1 : 0 });
    }

    var iso = {
      titulo: 'La prensa de cámaras', ancha: true, peso: 2, tipo: 'iso', plantilla: 'fig-prensa', clase: 'fp-fig',
      alt: 'Filtro prensa de placas de cámara en isométrico, en media sección: la bomba neumática de doble diafragma lleva el lodo del tanque al canal central, la torta crece en las cámaras desde las dos telas, el filtrado sale por el canal de abajo al tanque con mirilla y el manómetro marca la presión del modelo. Al final del llenado, el cilindro retira el cabezal móvil, las placas se corren una por una y cada torta cae a la tolva.',
      montar: function (slot) { S.fp = new FPress(slot, FP_DATA); S.fp.colors(CAKE, SLURRY); S.tau = 0; },
      poner: function (r, modo, X) { if (modo === 'entrar') { S.tau = 0; S.fp.reset(); } paso(0, r, X, true); },
      cuadro: function (dt, r, X) { paso(dt, r, X, false); },
      desmontar: function () { S.fp = null; }
    };

    var grafica = {
      titulo: 'La presión y el caudal', tipo: 'svg', vista: [270, 380],
      alt: 'La presión en la entrada de la prensa y el caudal de filtrado contra el tiempo de un ciclo: la bomba da su caudal mientras la presión sube con la torta, y a la presión de trabajo el caudal baja hasta que las cámaras se llenan; después viene la descarga. Una línea amarilla sigue a la figura de la prensa.',
      montar: function (g) {
        S.gEj = s('g', {}, g);
        S.cuQ = s('path', { fill: 'none', stroke: C.azul, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g);
        S.cuP = s('path', { fill: 'none', stroke: C.tinta, 'stroke-width': 2.4 }, g);
        S.cursor = s('line', { y1: 36, y2: 272, stroke: C.amarillo, 'stroke-width': 3 }, g);
        S.cP = s('circle', { r: 5, fill: C.amarillo, stroke: C.tinta, 'stroke-width': 1.4 }, g);
        S.cQ = s('circle', { r: 5, fill: C.amarillo, stroke: C.azul, 'stroke-width': 1.4 }, g);
        s('line', { x1: 10, x2: 34, y1: 342, y2: 342, stroke: C.tinta, 'stroke-width': 2.4 }, g); tx(g, 40, 347, 'presión, barg', 'f-ts');
        s('line', { x1: 10, x2: 34, y1: 364, y2: 364, stroke: C.azul, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g); tx(g, 40, 369, 'caudal de filtrado, m³/h', 'f-ts');
      },
      poner: function (r) {
        var p = r.pr, F = p.F, X0 = 34, X1 = 236, Y0 = 36, Y1 = 272;
        var tMax = Math.max(2, Math.ceil((F.t + r.s.tM) * 1.06));
        var pMax = [2, 4, 8, 12, 16].filter(function (v) { return v >= r.s.pT * 1.1; })[0] || 16;
        var qMax = [0.4, 0.8, 1.2, 1.6, 2.4].filter(function (v) { return v >= r.s.qB * 1.1; })[0] || 2.4;
        S.xg = function (t) { return X0 + Math.min(t, tMax) / tMax * (X1 - X0); };
        S.yp = function (v) { return Y1 - v / pMax * (Y1 - Y0); };
        S.yq = function (v) { return Y1 - v / qMax * (Y1 - Y0); };
        var e = S.gEj; e.innerHTML = '';
        s('rect', { x: S.xg(F.t), y: Y0, width: S.xg(F.t + r.s.tM) - S.xg(F.t), height: Y1 - Y0, fill: C.zona }, e);
        tx(e, (S.xg(F.t) + S.xg(F.t + r.s.tM)) / 2, Y1 - 10, 'descarga', 'f-ts f-halo', 'middle');
        var paso_ = tMax > 40 ? 10 : tMax > 16 ? 4 : tMax > 6 ? 2 : 1;
        for (var t = 0; t <= tMax; t += paso_) { s('line', { x1: S.xg(t), x2: S.xg(t), y1: Y0, y2: Y1, class: 'f-rej' }, e); tx(e, S.xg(t), Y1 + 18, String(t), 'f-ts', 'middle'); }
        for (var j = 0; j <= 4; j++) {
          var pv = pMax * j / 4, qv = qMax * j / 4;
          s('line', { x1: X0, x2: X1, y1: S.yp(pv), y2: S.yp(pv), class: 'f-rej' }, e);
          tx(e, X0 - 6, S.yp(pv) + 4, num(pv, pv % 1 ? 1 : 0), 'f-ts', 'end');
          var tq = tx(e, X1 + 6, S.yq(qv) + 4, num(qv, 1), 'f-ts'); tq.style.fill = C.azul;
        }
        s('path', { d: 'M' + X0 + ' ' + Y0 + 'V' + Y1 + 'H' + X1 + 'V' + Y0, class: 'f-eje' }, e);
        tx(e, X1, Y1 + 38, 'horas', 'f-t', 'end');
        tx(e, X0, 24, 'barg', 'f-ts'); var tq2 = tx(e, X1, 24, 'm³/h', 'f-ts', 'end'); tq2.style.fill = C.azul;
        if (8 <= tMax) { s('line', { x1: S.xg(8), x2: S.xg(8), y1: Y0, y2: Y1, stroke: C.guia, 'stroke-width': 1.4, 'stroke-dasharray': '4 4' }, e); tx(e, S.xg(8) + 4, Y0 + 40, 'turno', 'f-ts f-halo'); }
        // la presión de trabajo y el cambio de fase
        s('line', { x1: X0, x2: X1, y1: S.yp(r.s.pT), y2: S.yp(r.s.pT), stroke: C.guia, 'stroke-width': 1, 'stroke-dasharray': '2 3' }, e);
        if (F.tc < F.t) tx(e, X1 - 4, S.yp(r.s.pT) - 8, 'constante desde las ' + horas(F.tc), 'f-ts f-halo', 'end');
        var dP = [], dQ = [];
        F.pts.forEach(function (q, i) { if (i % 6 && i !== F.pts.length - 1) return; dP.push(S.xg(q[0]).toFixed(1) + ' ' + S.yp(q[2]).toFixed(1)); dQ.push(S.xg(q[0]).toFixed(1) + ' ' + S.yq(q[3]).toFixed(1)); });
        S.cuP.setAttribute('d', 'M' + dP.join('L'));
        S.cuQ.setAttribute('d', 'M' + dQ.join('L'));
        // la línea amarilla sigue al instante de la prensa en 3D
        var I = window.SIM && window.SIM.q; if (I && I.fase) S.st = { t: I.t, P: I.P, q: I.q, phase: I.fase === 'descarga' ? 'd' : 'f' };
        cursor(r);
      }
    };

    return {
      id: 'prensa', titulo: 'La prensa del lodo', corto: 'Prensa',
      pregunta: '¿Cuánto tarda en llenarse la prensa, y le alcanza el día para el lodo?',
      controles: ['ntu', 'acond', 'pT', 'bC'], mas: ['qB', 'sL', 'nC', 'tM'], datos: ['ntu', 'acond', 'pT', 'bC', 'qB', 'sL'],
      kpis: function (r) {
        var p = r.pr, F = p.F;
        return [
          { etiqueta: 'Se llena en', valor: num(F.t, F.t < 10 ? 1 : 0), unidad: 'h', nota: F.tc < F.t ? 'a ' + un(r.s.pT, 1, 'barg') + ' desde las ' + horas(F.tc) : 'sin llegar a ' + un(r.s.pT, 1, 'barg') },
          { etiqueta: 'Ciclos que pide el lodo', valor: num(p.pide, 2), unidad: 'al día', nota: 'caben ' + p.porDia + ', de ' + horas(p.ciclo) + ' cada uno', alerta: p.pide > p.porDia },
          { etiqueta: 'Torta por ciclo', valor: num(p.kgCiclo, 1), unidad: 'kg', nota: 'de sólido seco, en ' + un(p.A, 1, 'm²') + ' de tela' }
        ];
      },
      veredicto: function (r) {
        var p = r.pr, F = p.F;
        if (r.s.pT > 7) return { alerta: true, html: 'Por encima de 7 barg, el aire de la planta, la bomba neumática no llega: a <b>' + un(r.s.pT, 1, 'barg') + '</b> haría falta otra bomba.' };
        if (p.porDia < 1) return { alerta: true, html: 'La prensa tarda <b>' + horas(F.t) + '</b> en llenarse: no cabe ni un ciclo en un día.' };
        if (p.pide > p.porDia) return { alerta: true, html: 'Con la quebrada a ' + un(r.s.ntu, 0, 'NTU') + ' el lodo pide <b>' + num(p.pide, 2) + '</b> ciclos al día, y caben ' + p.porDia + '.' };
        if (p.ciclo > 8) return { alerta: true, html: 'El ciclo de <b>' + horas(p.ciclo) + '</b> no cabe en un turno de 8 h, aunque el lodo de cada día, ' + num(p.pide, 2) + ' ciclos, sí cabe en el día.' };
        return { alerta: false, html: 'Se llena en <b>' + horas(F.t) + '</b> y su ciclo de ' + horas(p.ciclo) + ' cabe ' + (p.porDia === 1 ? 'una vez' : p.porDia + ' veces') + ' al día; el lodo pide ' + num(p.pide, 2) + '.' };
      },
      prediccion: {
        base: { pT: 6 }, llevar: { pT: 3 },
        pregunta: function (rb) { return 'A 6 barg la prensa se llena en ' + horas(rb.pr.F.t) + '. Si el regulador del aire baja a 3 barg, ¿cuánto tarda?'; },
        opciones: ['El doble', 'Más, pero menos del doble', 'Lo mismo'],
        instruccion: 'Lleve la presión de trabajo a 3 barg y mire el primer número.',
        cumple: function (st) { return Math.abs(st.pT - 3) < 0.001; },
        correcta: function (rn, rb) { var q = rn.pr.F.t / rb.pr.F.t; return q > 1.97 ? 0 : q < 1.03 ? 2 : 1; },
        explica: function (rn, rb) { return 'Con 3 barg tarda ' + horas(rn.pr.F.t) + ', ' + pct(rn.pr.F.t / rb.pr.F.t - 1) + ' más. La presión es la mitad, pero la torta se aprieta menos y resiste ' + hc(rn.pr.alfa, 2) + ' m/kg en lugar de ' + hc(rb.pr.alfa, 2) + '. La bomba llega antes a su presión, a las ' + horas(rn.pr.F.tc) + ' en lugar de las ' + horas(rb.pr.F.tc) + '.'; }
      },
      figuras: [iso, grafica],
      calculo: function (r) {
        var p = r.pr, T = p.T, F = p.F, f1 = p.fase1, f2 = p.fase2, o = p.optimo, sl = r.s.sL, ref = r.s.acond ? M.LODO.alfaCon : M.LODO.alfaSin;
        var llega = F.tc < F.t - 1e-9, cs = 0.26 * M.LODO.dosis + M.LODO.sstNtu * r.s.ntu + M.LODO.pol;
        return {
          intro: 'El lodo de alumbre del clarificador llega espesado a 15 g/L, y la prensa lo deshidrata. El cálculo sigue el llenado de las cámaras, primero a caudal constante y después a presión constante, y cuenta los ciclos que caben en un día y los que pide el lodo.',
          pasos: [
            { titulo: 'La torta y la concentración',
              texto: 'La torta lleva 30 % de sólidos, y su sólido seco pesa 2000 kg/m³. La torta húmeda se lleva agua, así que cada metro cúbico de filtrado deja algo más de sólido que el que trae cada metro cúbico de líquido.',
              ec: '\\rho_{\\text{seco}} = \\frac{x}{x/\\rho_t + (1-x)/\\rho} \\qquad c = \\frac{c_F}{1 - (m_F/m_c - 1)\\,c_F/\\rho}',
              num: '\\rho_{\\text{seco}} = \\frac{0{,}30}{0{,}30/2000 + 0{,}70/' + kn(T.rho, 1) + '} = ' + kn(T.seco, 1) + '\\ \\mathrm{kg/m^3} \\\\ c_F = \\frac{15}{1 - 15/2000} = ' + kn(T.cF, 2) + '\\ \\mathrm{kg/m^3} \\\\ c = \\frac{' + kn(T.cF, 2) + '}{1 - ' + kn(1 / M.LODO.x - 1, 2) + ' \\times ' + kn(T.cF, 2) + '/' + kn(T.rho, 1) + '} = ' + kn(T.c, 2) + '\\ \\mathrm{kg/m^3}',
              fuente: 'La densidad del sólido seco es ilustrativa. El agua, a 15 °C, la más fría de la planta: ' + un(T.rho, 1, 'kg/m³') + ' y ' + un(T.mu * 1000, 3, 'mPa·s') + ' (IAPWS‑95).',
              libro: ['filtracion.html#eq-fil-c', 'Libro, ecuación 18.2'] },
            { titulo: 'La resistencia del lodo',
              texto: 'La resistencia del lodo sigue la ley de compresibilidad, con la presión del ensayo de Buchner como referencia. ' + (r.s.acond ? 'Con polímero resiste diez veces menos que crudo.' : 'Sin acondicionar resiste diez veces más que con polímero.'),
              ec: '\\alpha = \\alpha_{\\text{ref}}\\left(\\frac{\\Delta p}{\\Delta p_{\\text{ref}}}\\right)^{s}',
              num: '\\alpha = ' + kc(ref, 1) + ' \\times \\left(\\frac{' + kn(r.s.pT, 1) + '}{0{,}5}\\right)^{' + kn(sl, 2) + '} = ' + kc(p.alfa, 3) + '\\ \\mathrm{m/kg}',
              fuente: 'Sin acondicionar, 5 × 10¹³ m/kg, el extremo bajo de MWH para los lodos de alumbre; la del polímero y la presión del ensayo son ilustrativas. El índice s = 0,35 es el de los hidróxidos de Wakeman y Tarleton.',
              libro: ['filtracion.html#exm-fil-lodo-alfa', 'Libro, ejemplo 18.2'] },
            { titulo: 'Las cámaras',
              texto: 'Cada cámara de 400 × 400 mm tiene tela en sus dos caras, y la torta crece desde las dos hasta encontrarse en el medio. Las cámaras están llenas cuando cada cara tiene W kilos de sólido por metro cuadrado.',
              ec: 'A = n \\times 2 \\times 0{,}40^2 \\qquad W = \\rho_{\\text{seco}}\\,\\frac{b}{2} \\qquad V_f = \\frac{W\\,A}{c}',
              num: 'A = ' + r.s.nC + ' \\times 0{,}32 = ' + kn(p.A, 2) + '\\ \\mathrm{m^2} \\qquad W = ' + kn(T.seco, 1) + ' \\times ' + kn(p.b / 2, 4) + ' = ' + kn(F.W, 2) + '\\ \\mathrm{kg/m^2} \\\\ V_f = \\frac{' + kn(F.W, 2) + ' \\times ' + kn(p.A, 2) + '}{' + kn(T.c, 2) + '} = ' + kn(F.V, 2) + '\\ \\mathrm{m^3}',
              res: 'Cada ciclo deja ' + un(p.kgCiclo, 1, 'kg') + ' de sólido seco en ' + un(p.Vcam * r.s.nC * 1000, 0, 'L') + ' de torta.',
              libro: ['filtracion.html#exm-fil-prensa', 'Libro, ejemplo 18.3'] },
            { titulo: 'La bomba a caudal constante',
              texto: 'Mientras la torta es delgada, la bomba da su caudal y la presión sube con la torta, más rápido cuanto más compresible es. El explorador integra el llenado paso a paso, con la resistencia a la presión de cada instante, y la ecuación del caudal constante da casi el mismo tiempo para llegar a la presión de trabajo.',
              ec: '(\\Delta p - \\Delta p_m)^{1-s} = K_r\\,t, \\qquad K_r = \\mu\\,v_f^2\\,c\\,\\alpha_0',
              num: 'v_f = \\frac{' + kn(r.s.qB, 1) + '/3600}{' + kn(p.A, 2) + '} = ' + kc(f1.vf, 3) + '\\ \\mathrm{m/s} \\qquad \\alpha_0 = \\frac{' + kc(ref, 1) + '}{(5\\times10^4)^{' + kn(sl, 2) + '}} = ' + kc(p.alfa0, 3) + ' \\\\ \\Delta p_m = \\mu\\,v_f\\,R_m = ' + kn(f1.dpm, 0) + '\\ \\mathrm{Pa} \\qquad K_r = ' + kn(f1.Kr, 3) + ' \\\\ t_1 = \\frac{(' + kc(p.dp, 1) + ' - ' + kn(f1.dpm, 0) + ')^{' + kn(1 - sl, 2) + '}}{' + kn(f1.Kr, 3) + '} = ' + kn(f1.t1, 0) + '\\ \\mathrm{s} = ' + kn(f1.t1 / 3600, 2) + '\\ \\mathrm{h}',
              res: llega ? 'La cuenta paso a paso llega a ' + un(r.s.pT, 1, 'barg') + ' a las ' + horas(F.tc) + ', con ' + un(f1.V1, 2, 'm³') + ' de filtrado según la ecuación.' : 'La bomba llena las cámaras antes de llegar a ' + un(r.s.pT, 1, 'barg') + ': toda la filtración va a caudal constante.',
              fuente: 'La tela, 10¹¹ m⁻¹, el extremo alto de las telas (McCabe). Una bomba neumática real frena antes, así que esta fase dura algo más.',
              libro: ['filtracion.html#eq-fil-caudal', 'Libro, ecuación 18.5'] },
            llega ? { titulo: 'La presión constante hasta llenar',
              texto: 'A la presión de trabajo la prensa sigue a presión constante, con la torta que ya tiene, y el caudal baja a medida que la torta crece.',
              ec: 't - t_1 = \\frac{K_p}{2}\\left(V^2 - V_1^2\\right) + B\\,(V - V_1), \\qquad \\frac{K_p}{2} = \\frac{\\mu\\,\\alpha\\,c}{2\\,A^2\\,\\Delta p}',
              num: '\\frac{K_p}{2} = \\frac{' + kc(T.mu, 2) + ' \\times ' + kc(p.alfa, 2) + ' \\times ' + kn(T.c, 1) + '}{2 \\times ' + kn(p.A, 1) + '^2 \\times ' + kc(p.dp, 1) + '} \\\\ = ' + kn(f2.Kp2, 0) + '\\ \\mathrm{s/m^6} \\\\ t = ' + kn(f1.t1, 0) + ' + ' + kn(f2.Kp2, 0) + '\\,(' + kn(F.V, 2) + '^2 - ' + kn(f1.V1, 2) + '^2) \\\\ \\quad + ' + kn(f2.B, 1) + '\\,(' + kn(F.V, 2) + ' - ' + kn(f1.V1, 2) + ') \\\\ = ' + kn(f2.t, 0) + '\\ \\mathrm{s} = ' + kn(f2.t / 3600, 2) + '\\ \\mathrm{h}',
              res: 'La tela suma ' + un(f2.tela, 0, 's') + '. La cuenta paso a paso del explorador da ' + un(F.t, 2, 'h') + ', y al final el caudal baja a ' + un(F.qFin, 2, 'm³/h') + '.',
              libro: ['filtracion.html#eq-fil-desde', 'Libro, ecuación 18.6'] } : { titulo: 'La presión constante hasta llenar',
              texto: 'Con esta bomba y esta presión de trabajo, las cámaras se llenan antes de que la torta suba la presión hasta ahí: no hay fase a presión constante. La cuenta paso a paso da ' + un(F.t, 2, 'h') + ', y al final la presión llega a ' + un(F.pFin, 2, 'barg') + '.',
              libro: ['filtracion.html#eq-fil-desde', 'Libro, ecuación 18.6'] },
            { titulo: 'El ciclo y el lodo de cada día',
              texto: 'Después del llenado, la prensa se abre, descarga la torta, se lava la tela y se cierra. El lodo de cada día sale del alumbre, de la turbiedad de la quebrada y del polímero, como lo cuenta el capítulo 17.',
              ec: '\\text{ciclo} = t + t\' \\qquad c_s = 0{,}26\\,D_{\\text{Al}} + c_{\\text{ss}} + D_{\\text{pol}}',
              num: '\\text{ciclo} = ' + kn(F.t, 2) + ' + ' + kn(r.s.tM, 2) + ' = ' + kn(p.ciclo, 2) + '\\ \\mathrm{h} \\\\ \\text{caben } ' + p.porDia + '\\ \\text{al día} \\\\ c_s = 0{,}26 \\times 30 + 1{,}3 \\times ' + kn(r.s.ntu, 0) + ' + 1 = ' + kn(cs, 1) + '\\ \\mathrm{g/m^3} \\\\ ' + kn(cs, 1) + ' \\times 25 \\times 24/1000 = ' + kn(p.kgD, 1) + '\\ \\mathrm{kg/d} \\\\ \\frac{' + kn(p.kgD, 1) + '}{' + kn(p.kgCiclo, 1) + '} = ' + kn(p.pide, 2) + '\\ \\text{ciclos al día}',
              fuente: 'El lodo del clarificador del capítulo 17: 30 mg/L de alumbre, 1,3 g/m³ de sólidos por NTU, 1 mg/L de polímero y 25 m³/h de agua. La hora para descargar es ilustrativa.',
              libro: ['sedimentacion-y-decantacion.html#eq-sed-lodo', 'Libro, ecuación 17.11'] },
            { titulo: 'El ciclo óptimo',
              texto: 'Si las cámaras pudieran tener cualquier espesor, la producción sería máxima con el tiempo de filtración del ciclo óptimo, que aquí va por metro cuadrado de tela. Con una hora de tiempo muerto pide cámaras delgadas y ciclos cortos, con una torta pegajosa que se despega mal; el caso toma 25 mm, que se descarga sola y deja el ciclo dentro de un turno.',
              ec: 't_f = t\' + B\\sqrt{\\frac{t\'}{K_p/2}}',
              num: '\\frac{K_p}{2} = \\frac{\\mu\\,\\alpha\\,c}{2\\,\\Delta p} = ' + kc(o.B1, 3) + ' \\\\ B = \\frac{\\mu\\,R_m}{\\Delta p} = ' + kn(o.B2, 1) + ' \\\\ t_f = ' + kn(o.tp, 0) + ' + ' + kn(o.B2, 1) + '\\sqrt{\\frac{' + kn(o.tp, 0) + '}{' + kc(o.B1, 3) + '}} \\\\ = ' + kn(o.ts, 0) + '\\ \\mathrm{s} = ' + kn(o.tf, 2) + '\\ \\mathrm{h} \\\\ W = ' + kn(o.W, 2) + '\\ \\mathrm{kg/m^2} \\\\ b = 2\\,W/\\rho_{\\text{seco}} = ' + kn(o.camara, 1) + '\\ \\mathrm{mm}',
              libro: ['filtracion.html#eq-fil-optimo', 'Libro, ecuación 18.7'] }
          ],
          libro: [['filtracion.html#sec-fil-prensa', 'Sección 18.4, La prensa y su ciclo'], ['filtracion.html#exm-fil-lodo-alfa', 'Ejemplo 18.2, la resistencia del lodo'], ['filtracion.html#exm-fil-prensa', 'Ejemplo 18.3, la prensa del lodo'], ['filtracion.html#fig-fil-prensa-tiempo', 'Figura 18.5, las horas contra la presión'], ['filtracion.html#tbl-fil-hoja-datos', 'Tabla 18.3, la hoja de datos de la prensa']]
        };
      }
    };
  })();

  /* ================= 7. El tambor ================= */
  var TAMBOR = (function () {
    var S = { ang: 0 }, VUELTA = 14;
    var CAKE = { carbonato: rgb(TORTA_C), lodo: rgb(TORTA) };
    function configurar(r) {
      var ta = r.ta, Lf = Math.max(ta.espesor(Math.min(0.93, ta.phi)), 1e-9), dmax = D.entre(6.5 * Math.sqrt(Lf / 0.04), 1.2, 6.5), sc = dmax / Lf, prof = [];
      for (var i = 0; i <= 120; i++) { var fr = i / 120, t = fr > 0.94 && ta.sube ? 0 : ta.espesor(fr) * sc; prof.push(isFinite(t) ? D.entre(t, 0, 6.6) : 0); }
      S.exag = dmax / (Lf * 100);
      var cake = CAKE[r.s.susp], slurry = mezclaRgb(cake, [210, 222, 232], 0.55);
      S.fd.colors(cake, slurry);
      S.fd.configure({ f: D.entre(ta.phi, 0.05, 0.8), prof: prof, peel: ta.sube });
    }
    function rotulos(r, X, forzar) {
      var ta = r.ta, pr = S.fd.C.pr, thK = -Math.PI / 2 + Math.PI * ta.phi - 0.94 * 2 * Math.PI + 2 * Math.PI;
      var L = [
        { p: [0, -60, 242], lado: 'i', lineas: ['tambor', rpmTxt(ta.rpm)] },
        { p: [92 * Math.cos(thK), 0, 150 + 92 * Math.sin(thK)], lado: 'i', lineas: [ta.sube ? 'cuchilla' : 'la cuchilla no la suelta', 'torta de ' + mm(ta.L)] }
      ];
      if (!angosta(X)) {
        L.push({ p: [-88, 0, 150 - 90 * Math.cos(Math.PI * ta.phi) - 12], lado: 'd', lineas: [ta.lodo ? 'lodo de alumbre' : 'suspensión de carbonato', pct(ta.phi) + ' sumergido'] });
        L.push({ p: [-178, -150, 70], lado: 'd', lineas: ['tanque de filtrado', 'vacío de ' + un(r.s.vac, 1, 'kPa')] });
      }
      rotularVivo(S, X, L.map(function (q) { var a = pr(q.p[0], q.p[1], q.p[2]); return { x: a[0], y: a[1], lado: q.lado, lineas: q.lineas }; }), forzar);
    }

    var iso = {
      titulo: 'El tambor rotatorio a vacío', ancha: true, peso: 2, tipo: 'iso', plantilla: 'fig-tambor', clase: 'fd-fig',
      alt: 'Filtro de tambor rotatorio a vacío en isométrico, cortado por un plano normal a su eje: el tambor gira con su parte baja en la suspensión de la artesa, la torta crece mientras la tela está sumergida, las regaderas la lavan, el vacío la seca y la cuchilla la pela antes de que vuelva a entrar; la torta cae por la canaleta a la banda. Si la torta es más delgada que la que suelta la descarga, la cuchilla se marca y la torta da la vuelta.',
      montar: function (slot) { S.fd = new FDrum(slot, FD_DATA); S.ang = 0; },
      poner: function (r, modo, X) { configurar(r); S.fd.update({ ang: S.ang, dt: 0 }); rotulos(r, X, true); },
      cuadro: function (dt, r, X) {
        var red = X.reducido();
        if (!red) S.ang = (S.ang + dt * 2 * Math.PI / VUELTA) % (2 * Math.PI);
        S.fd.update({ ang: S.ang, dt: red ? 0 : dt });
        S._dt = (S._dt || 0) + dt;
        rotulos(r, X, false);
      },
      desmontar: function () { S.fd = null; }
    };

    var grafica = {
      titulo: 'La torta por vuelta', tipo: 'svg', vista: [270, 400],
      alt: 'La torta que deja cada vuelta contra la velocidad del tambor, en escala logarítmica: baja con la raíz de la velocidad. Una línea es la suspensión escogida y la otra, en gris, la otra suspensión; la franja marca lo que giran los tambores a vacío y la línea horizontal, la torta más delgada que suelta la descarga. El punto amarillo es el tambor en pantalla.',
      montar: function (g) {
        var X0 = 44, X1 = 258, Y0 = 36, Y1 = 300;
        S.xr = logEsc(1e-4, 3, X0, X1); S.yl = logEsc(0.05, 500, Y1, Y0);
        tx(g, X0, 24, 'torta por vuelta, mm', 'f-t');
        s('rect', { x: S.xr(0.1), y: Y0, width: S.xr(2) - S.xr(0.1), height: Y1 - Y0, fill: C.zona }, g);
        tx(g, (S.xr(0.1) + S.xr(2)) / 2, Y1 - 10, 'los tambores', 'f-ts', 'middle');
        [[1e-4, '10⁻⁴'], [1e-3, '10⁻³'], [1e-2, '0,01'], [0.1, '0,1'], [1, '1']].forEach(function (q) { s('line', { x1: S.xr(q[0]), x2: S.xr(q[0]), y1: Y0, y2: Y1, class: 'f-rej' }, g); tx(g, S.xr(q[0]), Y1 + 18, q[1], 'f-ts', 'middle'); });
        [0.1, 1, 10, 100].forEach(function (v) { s('line', { x1: X0, x2: X1, y1: S.yl(v), y2: S.yl(v), class: 'f-rej' }, g); tx(g, X0 - 6, S.yl(v) + 4, num(v, v < 1 ? 1 : 0), 'f-ts', 'end'); });
        s('path', { d: 'M' + X0 + ' ' + Y0 + 'V' + Y1 + 'H' + X1, class: 'f-eje' }, g);
        tx(g, X1, Y1 + 38, 'velocidad, r/min', 'f-t', 'end');
        S.lMin = s('line', { x1: X0, x2: X1, stroke: C.tinta, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, g);
        S.lbMin = tx(g, 0, 0, '', 'f-ts f-halo');
        S.otra = s('path', { fill: 'none', stroke: C.metalO, 'stroke-width': 1.8, 'stroke-dasharray': '6 4' }, g);
        S.lbOtra = tx(g, 0, 0, '', 'f-ts f-halo');
        S.esta = s('path', { fill: 'none', stroke: C.tinta, 'stroke-width': 2.4 }, g);
        S.lbEsta = tx(g, 0, 0, '', 'f-v f-halo');
        S.pMin = s('circle', { r: 5, fill: C.blanco, stroke: C.tinta, 'stroke-width': 1.6 }, g);
        S.punto = s('circle', { r: 7, fill: C.amarillo, stroke: C.tinta, 'stroke-width': 1.6 }, g);
        S.lbP = tx(g, 10, 364, '', 'f-v');
        S.lbP2 = tx(g, 10, 386, '', 'f-ts');
      },
      poner: function (r) {
        var ta = r.ta, a = [], b = [];
        for (var i = 0; i <= 45; i++) { var v = 1e-4 * Math.pow(10, 4.477 * i / 45); a.push(S.xr(v).toFixed(1) + ' ' + S.yl(D.entre(ta.LEn(v) * 1000, 0.05, 500)).toFixed(1)); b.push(S.xr(v).toFixed(1) + ' ' + S.yl(D.entre(ta.LEn(v, true) * 1000, 0.05, 500)).toFixed(1)); }
        S.esta.setAttribute('d', 'M' + a.join('L')); S.otra.setAttribute('d', 'M' + b.join('L'));
        var xo = S.xr(0.01), yo = S.yl(D.entre(ta.LEn(0.01, true) * 1000, 0.05, 500));
        set(S.lbOtra, { x: xo + 6, y: yo + (ta.lodo ? -10 : 20) }); S.lbOtra.textContent = ta.lodo ? 'carbonato' : 'lodo de alumbre';
        var xe = S.xr(1e-3), ye = S.yl(D.entre(ta.LEn(1e-3) * 1000, 0.05, 500));
        set(S.lbEsta, { x: xe + 6, y: ye - 10 }); S.lbEsta.textContent = ta.lodo ? 'lodo de alumbre' : 'carbonato';
        var ym = S.yl(ta.Lmin * 1000);
        set(S.lMin, { y1: ym, y2: ym }); set(S.lbMin, { x: S.xr(1e-4) + 4, y: ym - 6 }); S.lbMin.textContent = un(r.s.desc, 0, 'mm');
        var rm = D.entre(ta.rpmMin, 1e-4, 3);
        set(S.pMin, { cx: S.xr(rm), cy: ym, opacity: ta.rpmMin >= 1e-4 && ta.rpmMin <= 3 ? 1 : 0 });
        set(S.punto, { cx: S.xr(D.entre(ta.rpm, 1e-4, 3)), cy: S.yl(D.entre(ta.L * 1000, 0.05, 500)) });
        S.lbP.textContent = 'a ' + rpmTxt(ta.rpm) + ': ' + mm(ta.L) + ' por vuelta';
        S.lbP2.textContent = 'para ' + un(r.s.desc, 0, 'mm') + ', ' + vueltaTxt(ta.rpmMin);
      }
    };

    return {
      id: 'tambor', titulo: 'El tambor', corto: 'Tambor',
      pregunta: '¿Cuánta área pide el tambor, y deja una torta que se pueda descargar?',
      controles: ['susp', 'vel', 'vac'], mas: ['phi', 'desc'], datos: ['susp', 'vel', 'vac', 'phi', 'desc'],
      info: function (r) {
        if (r.ta.lodo) return 'El lodo de la prensa, con la quebrada a ' + un(r.s.ntu, 0, 'NTU') + ', ' + (r.s.acond ? 'con polímero' : 'sin acondicionar') + ' y s = ' + num(r.s.sL, 2) + '. <button type="button" data-ir="prensa">Cambiar en La prensa del lodo</button>';
        return 'El carbonato del ejemplo 29.2 de McCabe, con 236 kg por metro cúbico de agua.';
      },
      kpis: function (r) {
        var ta = r.ta, prod = ta.flux * 3600;
        return [
          { etiqueta: 'Producción de sólidos', valor: num(prod, prod < 10 ? 2 : 1), unidad: 'kg/(m²·h)', nota: 'por metro cuadrado de tambor' },
          { etiqueta: 'Área del tambor', valor: num(ta.A, ta.A < 10 ? 2 : 1), unidad: 'm²', nota: 'para ' + (ta.lodo ? un(ta.ms * 86400, 1, 'kg/d') + ' de lodo seco' : un(ta.ms, 3, 'kg/s') + ' de carbonato') },
          { etiqueta: 'Torta por vuelta', valor: num(ta.L * 1000, ta.L * 1000 < 1 ? 2 : 1), unidad: 'mm', nota: 'la descarga suelta desde ' + un(r.s.desc, 0, 'mm'), alerta: !ta.sube }
        ];
      },
      veredicto: function (r) {
        var ta = r.ta;
        if (!ta.sube) return { alerta: true, html: 'Cada vuelta deja solo <b>' + mm(ta.L) + '</b>, y la descarga suelta desde ' + un(r.s.desc, 0, 'mm') + ': haría falta ' + vueltaTxt(ta.rpmMin) + (ta.rpmMin < M.LODO.giroMin ? ', ' + num(M.LODO.giroMin / ta.rpmMin, 0) + ' veces más despacio que el tambor más lento.' : '.') };
        if (ta.rpm < M.LODO.giroMin) return { alerta: true, html: 'La torta de <b>' + mm(ta.L) + '</b> sí se suelta, pero con ' + vueltaTxt(ta.rpm) + ' el tambor gira más despacio que los 0,1 r/min de los tambores a vacío.' };
        return { alerta: false, html: 'Cada vuelta deja <b>' + mm(ta.L) + '</b> de torta, que la descarga suelta; el tambor necesita ' + un(ta.A, 2, 'm²') + ' de tela.' };
      },
      prediccion: {
        base: { vel: Math.log10(0.2) }, llevar: { vel: Math.log10(0.4) },
        pregunta: function (rb) { return 'Con una vuelta cada 5 min, el tambor deja ' + mm(rb.ta.L) + ' de torta por vuelta. Si gira el doble de rápido, ¿cuánta torta deja por vuelta?'; },
        opciones: ['La mitad', 'Menos, pero más de la mitad', 'La misma'],
        instruccion: 'Lleve la velocidad a 0,40 r/min y mire el número de la derecha.',
        cumple: function (st) { return Math.abs(st.vel - Math.log10(0.4)) < 0.006; },
        correcta: function (rn, rb) { var q = rn.ta.L / rb.ta.L; return q < 0.52 ? 0 : q > 0.98 ? 2 : 1; },
        explica: function (rn, rb) { return 'Deja ' + mm(rn.ta.L) + ', el ' + pct(rn.ta.L / rb.ta.L) + ' de antes. Cada pedazo de tela pasa la mitad del tiempo en la suspensión, y la torta crece como la raíz del tiempo. Por eso la producción sube: ' + un(rn.ta.flux * 3600, 1, 'kg/(m²·h)') + ' contra ' + un(rb.ta.flux * 3600, 1, 'kg/(m²·h)') + ', hasta que la torta sale demasiado delgada para descargarla.'; }
      },
      figuras: [iso, grafica],
      calculo: function (r) {
        var ta = r.ta, K = M.CACO3, lo = ta.lodo, T = M.TORTA_LODO, cn = lo ? 'el lodo' : 'el carbonato';
        return {
          intro: 'Cada pedazo de tela filtra a presión constante mientras está sumergido, y el vacío es la presión. El cálculo da la producción de sólidos por área, el área que pide la suspensión, la torta que deja cada vuelta y la velocidad que dejaría la torta más delgada que se puede descargar.',
          pasos: [
            { titulo: 'La concentración que cuenta',
              texto: lo ? 'El lodo es el de la prensa: 15 g/L y una torta con 30 % de sólidos.' : 'La suspensión trae 14,7 lb de carbonato por pie cúbico de agua, y la torta sale con 50 % de humedad: dos kilos de torta húmeda por cada kilo seco.',
              ec: 'c = \\frac{c_F}{1 - (m_F/m_c - 1)\\,c_F/\\rho}',
              num: lo ? 'c = \\frac{' + kn(T.cF, 2) + '}{1 - ' + kn(1 / M.LODO.x - 1, 2) + ' \\times ' + kn(T.cF, 2) + '/' + kn(T.rho, 1) + '} = ' + kn(T.c, 2) + '\\ \\mathrm{kg/m^3}' : 'c = \\frac{' + kn(K.cF, 1) + '}{1 - (2-1) \\times ' + kn(K.cF, 1) + '/998{,}2} = ' + kn(K.c, 1) + '\\ \\mathrm{kg/m^3}',
              res: lo ? '' : 'Es 31 % más que la concentración de la alimentación: en una suspensión concentrada la corrección pesa.',
              fuente: lo ? 'El ejemplo 18.3.' : 'El ejemplo 29.2 de McCabe, con el agua a 20 °C de 998,2 kg/m³.',
              libro: ['filtracion.html#eq-fil-c', 'Libro, ecuación 18.2'] },
            { titulo: 'La resistencia a ese vacío',
              texto: lo ? 'La resistencia del lodo con la ley de compresibilidad y la presión del ensayo de Buchner como referencia.' : 'La torta de carbonato tiene la compresibilidad de los ensayos de Ruth. McCabe da su constante para la presión en libras por pie cuadrado; pasada a pascales vale 7,1 × 10⁹.',
              ec: lo ? '\\alpha = \\alpha_{\\text{ref}}\\left(\\frac{\\Delta p}{\\Delta p_{\\text{ref}}}\\right)^{s}' : '\\alpha = \\alpha_0\\,\\Delta p^{\\,s}',
              num: lo ? '\\alpha = ' + kc(r.s.acond ? M.LODO.alfaCon : M.LODO.alfaSin, 1) + ' \\times \\left(\\frac{' + kn(ta.dp, 0) + '}{5\\times10^4}\\right)^{' + kn(r.s.sL, 2) + '} = ' + kc(ta.alfa, 3) + '\\ \\mathrm{m/kg}' : '\\alpha = ' + kc(K.alfa0, 3) + ' \\times ' + kn(ta.dp, 0) + '^{\\,0{,}26} = ' + kc(ta.alfa, 3) + '\\ \\mathrm{m/kg}',
              fuente: lo ? 'La resistencia del lodo del ejemplo 18.2, ilustrativa.' : 'El recuadro de la sección 18.3: quien use 1,95 × 10¹⁰ con la presión en pascales sobrestima α 2,7 veces.',
              libro: lo ? ['filtracion.html#eq-fil-alfa', 'Libro, ecuación 18.4'] : ['filtracion.html#sec-fil-compresible', 'Libro, sección 18.3'] },
            { titulo: 'La producción',
              texto: 'Cada pedazo de tela pasa sumergido la fracción φ de cada vuelta, t = φ/N, y la torta crece como la raíz de ese tiempo. Sin la tela, la recta de Ruth da los sólidos por metro cuadrado de tambor.',
              ec: '\\frac{\\dot m_c}{A_T} = \\sqrt{\\frac{2\\,c\\,\\Delta p\\,\\varphi\\,N}{\\alpha\\,\\mu}}',
              num: 'N = ' + kn(ta.rpm, ta.rpm >= 0.1 ? 2 : 4) + '/60 = ' + kc(ta.N, 3) + '\\ \\mathrm{r/s} \\\\ 2\\,c\\,\\Delta p\\,\\varphi\\,N = 2 \\times ' + kn(ta.c, 1) + ' \\times ' + kn(ta.dp, 0) + ' \\\\ \\quad \\times ' + kn(ta.phi, 2) + ' \\times ' + kc(ta.N, 3) + ' = ' + kc(2 * ta.c * ta.dp * ta.phi * ta.N, 3) + ' \\\\ \\alpha\\,\\mu = ' + kc(ta.alfa, 2) + ' \\times ' + kc(ta.mu, 2) + ' = ' + kc(ta.alfa * ta.mu, 3) + ' \\\\ \\frac{\\dot m_c}{A_T} = \\left(\\frac{' + kc(2 * ta.c * ta.dp * ta.phi * ta.N, 3) + '}{' + kc(ta.alfa * ta.mu, 3) + '}\\right)^{1/2} \\\\ = ' + kc(ta.flux, 3) + '\\ \\mathrm{kg/(m^2\\cdot s)}',
              fuente: lo ? 'El agua a 15 °C, ' + un(T.mu * 1000, 3, 'mPa·s') + ' (IAPWS‑95). La tela se desprecia.' : 'El agua a 20 °C con el número de McCabe, 1,002 mPa·s. La tela se desprecia.',
              libro: ['filtracion.html#eq-fil-tambor', 'Libro, ecuación 18.8'] },
            { titulo: 'El área',
              texto: 'El tambor tiene que llevarse todos los sólidos que llegan.',
              ec: 'A_T = \\frac{\\dot m_s}{\\dot m_c/A_T}',
              num: (lo ? '\\dot m_s = \\frac{' + kn(ta.ms * 86400, 1) + '}{86\\,400} = ' + kc(ta.ms, 3) + '\\ \\mathrm{kg/s}' : '\\dot m_s = \\frac{' + kc(K.q, 3) + ' \\times ' + kn(K.cF, 1) + '}{1 + ' + kn(K.cF, 1) + '/' + kn(K.rhoS, 0) + '} = ' + kn(ta.ms, 4) + '\\ \\mathrm{kg/s}') + ' \\\\ A_T = \\frac{' + (lo ? kc(ta.ms, 3) : kn(ta.ms, 4)) + '}{' + kc(ta.flux, 3) + '} = ' + kn(ta.A, 2) + '\\ \\mathrm{m^2}',
              res: lo ? '' : 'Son ' + un(ta.A / 0.092903, 1, 'ft²') + ', el tambor del ejemplo de McCabe.',
              fuente: lo ? 'El lodo del capítulo 17, con la quebrada a ' + un(r.s.ntu, 0, 'NTU') + ' (escena de la prensa).' : '10 gal/min de suspensión y el carbonato de 2704 kg/m³ (McCabe, ejemplo 29.2).',
              libro: ['filtracion.html#exm-fil-tambor', 'Libro, ejemplo 18.4'] },
            { titulo: 'La torta de cada vuelta',
              texto: 'Cada vuelta deja en la tela la producción entre la velocidad. Su espesor sale de la masa de sólido seco que cabe en un metro cúbico de torta.',
              ec: 'W = \\frac{\\dot m_c/A_T}{N} \\qquad L = \\frac{W}{\\rho_{\\text{seco}}}',
              num: 'W = \\frac{' + kc(ta.flux, 3) + '}{' + kc(ta.N, 3) + '} = ' + kn(ta.W, 3) + '\\ \\mathrm{kg/m^2} \\qquad L = \\frac{' + kn(ta.W, 3) + '}{' + kn(ta.seco, 0) + '} = ' + kn(ta.L * 1000, 2) + '\\ \\mathrm{mm}',
              fuente: lo ? 'La torta del lodo, ' + un(T.seco, 0, 'kg') + ' de sólido seco por metro cúbico (ejemplo 18.3).' : 'El libro no da la densidad de la torta seca del carbonato: el explorador la saca con la cuenta del ejemplo 18.3, con 50 % de humedad y el carbonato de 2704 kg/m³.',
              libro: ['filtracion.html#sec-fil-tambor', 'Libro, sección 18.5'] },
            { titulo: 'La velocidad para la torta mínima',
              texto: 'Despejada para la velocidad, la ecuación de la producción da la que deja una torta dada. Cada descarga tiene su torta mínima: 1 mm con rodillo, entre 3 y 5 con banda, 6 con cuchilla y 10 si son precipitados finos.',
              ec: 'N = \\frac{2\\,c\\,\\Delta p\\,\\varphi}{\\alpha\\,\\mu\\,W^2}',
              num: 'W = ' + kn(ta.seco, 0) + ' \\times ' + kn(ta.Lmin, 3) + ' = ' + kn(ta.Wmin, 2) + '\\ \\mathrm{kg/m^2} \\\\ N = \\frac{2 \\times ' + kn(ta.c, 1) + ' \\times ' + kn(ta.dp, 0) + ' \\times ' + kn(ta.phi, 2) + '}{' + kc(ta.alfa, 3) + ' \\times ' + kc(ta.mu, 3) + ' \\times ' + kn(ta.Wmin, 2) + '^2} = ' + kc(ta.Nmin, 2) + '\\ \\mathrm{r/s}',
              res: 'Es ' + vueltaTxt(ta.rpmMin) + ', ' + rpmTxt(ta.rpmMin) + '. Los tambores a vacío giran entre 0,1 y 2 r/min.',
              fuente: 'Las tortas mínimas son las del Perry, tabla 18-8.',
              libro: ['filtracion.html#eq-fil-vuelta', 'Libro, ecuación 18.10'] },
            { titulo: 'El vacío en Bogotá',
              texto: 'El vacío no puede pasar de la presión atmosférica menos la presión de vapor del filtrado, porque el filtrado no debe hervir. En Bogotá, con 73,7 kPa y el agua a 20 °C, eso deja unos 71 kPa.',
              num: 'p_{\\text{bajo la torta}} = 73{,}7 - ' + kn(r.s.vac, 1) + ' = ' + kn(M.PATM - r.s.vac, 1) + '\\ \\mathrm{kPa\\ absolutos}',
              res: 'Para ' + cn + ', el ejemplo de McCabe usa 20 inHg, 67,7 kPa; el libro pone el lodo a 0,5 bar.',
              libro: ['filtracion.html#sec-fil-tambor', 'Libro, sección 18.5'] }
          ],
          libro: [['filtracion.html#sec-fil-tambor', 'Sección 18.5, El filtro de tambor'], ['filtracion.html#exm-fil-tambor', 'Ejemplo 18.4, un tambor para el carbonato, y para el alumbre'], ['filtracion.html#eq-fil-tambor', 'Ecuación 18.8, la producción del tambor'], ['filtracion.html#eq-fil-vuelta', 'Ecuación 18.10, la velocidad para una torta'], ['filtracion.html#sec-fil-eleccion', 'Sección 18.9, La elección del filtro'], ['filtracion.html#tbl-fil-seleccion', 'Tabla 18.4, cuándo un filtro continuo']]
        };
      }
    };
  })();

  /* ================= El explorador ================= */
  XL.explorador({
    id: 'filtracion',
    nombre: 'Explorador de filtración',
    capitulo: '18',
    curso: 'POU · 2027-10',
    modelo: { caso: M.CASO, calcular: M.calcular },
    libro: { capitulo: 'filtracion.html', pie: 'El modelo es el del capítulo 18 del libro.' },
    controles: CONTROLES,
    configuraciones: CONFIGURACIONES,
    partes: [
      { titulo: 'La winterización', escenas: [ENFRIADO, REPOSO, FILTRO] },
      { titulo: 'La torta', escenas: [RUTH, LEY, PRENSA, TAMBOR] }
    ]
  });
})();
export default def;
