/* La operación «Destilación por lotes» para el simulador único. El modelo, los controles, los casos, las predicciones, las
   gráficas y los pasos del cálculo son los del explorador de hoy (window.DEFS.lotes); aquí solo va lo que pide la planta. */
import { armar } from './planta-lotes.js';
const M = window.Modelo, XL = window.XL, D = window.DEFS.lotes, { num, un, pct, NB } = XL;
const esc = id => D.partes.flatMap(p => p.escenas).find(e => e.id === id);
const vol = M.vol, gv = (v, d = 1) => num(v, d) + NB + '% vol', RD = 'R<sub>D</sub>';
const ent = (v, d = 1) => num(v, Math.abs(v - Math.round(v)) < 1e-9 ? 0 : d);
const horas = t => { const m = Math.round(t * 60), h = Math.floor(m / 60); return h ? h + NB + 'h' + (m % 60 ? ' ' + m % 60 + NB + 'min' : '') : m + NB + 'min'; };
const lit = v => un(v, v < 10 ? 2 : 1, 'L'), rTx = R => R > 1000 ? 'total' : num(R, R < 9.995 ? 1 : 0);

// del agua (azul) al etanol (ámbar), con los tonos del libro llevados a un fondo oscuro
export const RAMPA = [[0, [64, 128, 214]], [18, [122, 176, 232]], [40, [234, 216, 146]], [65, [255, 210, 74]], [95, [255, 150, 26]]];
function color(v) { v = Math.max(0, Math.min(95, v)); for (let i = 1; i < RAMPA.length; i++) if (v <= RAMPA[i][0]) { const a = RAMPA[i - 1], b = RAMPA[i], f = (v - a[0]) / (b[0] - a[0]); return a[1].map((q, k) => q + (b[1][k] - q) * f); } return RAMPA.at(-1)[1]; }

// el lote que corresponde a los datos, como una lista de instantes desde que hierve
function recorrido(st) {
  const b = M.baseCol(st), tb = b.tb, n0 = b.c.n0, x0 = b.c.x0, comp = st.pol === 'comp', q = comp ? M.loteComp(b, st.N, st.Rmax) : M.loteR(b, st.R, st.N);
  let P;
  if (!q.cumple) { const R = comp ? st.Rmax : st.R, xD = M.xDde(tb, x0, R, st.N); P = [{ t: 0, x: x0, R, xD, nD: 0, xb: xD }]; }
  else if (comp) P = q.C.map(c => ({ t: c.tV / b.V, x: c.x, R: c.R, xD: b.xDo, nD: c.nD, xb: b.xDo }));
  else P = q.C.map(c => ({ t: (st.R + 1) * n0 * (1 - c.r) / b.V, x: c.x, R: st.R, xD: c.xD, nD: n0 * (1 - c.r), xb: c.xb }));
  return { b, q, P, T: P.at(-1).t };
}
function calcular(st) { const r = M.calcular(st); r.lote = recorrido(st); return r; }
// el instante en la fracción p del tiempo del lote
function en(r, p) {
  const L = r.lote, P = L.P, b = L.b, tb = b.tb, n0 = b.c.n0, t = p * L.T; let i = 1;
  if (P.length > 1) { let lo = 0, hi = P.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m].t <= t) lo = m; else hi = m; } i = hi; }
  const a = P[Math.max(0, i - 1)], c = P[Math.min(i, P.length - 1)], f = c.t > a.t ? (t - a.t) / (c.t - a.t) : 0, q = { t, p };
  for (const k of ['x', 'R', 'xD', 'nD', 'xb']) q[k] = a[k] + (c[k] - a[k]) * f;
  q.et = M.escalera(tb, q.xD, q.R, r.s.N).x; q.et[q.et.length - 1] = q.x;      // de la cima al calderín
  q.Te = q.et.map(x => tb.T(x)); q.T = q.Te.at(-1); q.Ttop = tb.rocio(q.xD);
  q.LD = M.litros(q.nD, q.xb); q.LW = M.litros(n0 - q.nD, q.x); q.rec = q.nD * q.xb / b.c.etanol;
  q.V = b.V; q.D = b.V / (q.R + 1); q.vV = M.litros(q.V, q.xD); q.vD = M.litros(q.D, q.xD); q.vR = q.vV - q.vD;
  q.Qc = q.V * M.lam(q.xD, q.Ttop) / 3600; q.bajo = q.xD < b.xDo - 5e-4; q.ok = L.q.cumple;
  return q;
}

const CLAVES = ['pol', 'R', 'Rmax', 'N', 'xDo'], MAS = ['cvol', 'cL', 'cQ', 'cTc'], ctl = {};
[...CLAVES, ...MAS].forEach(k => { ctl[k] = { ...D.controles[k] }; });
ctl.R.ver = s => s.pol === 'cte'; ctl.Rmax.ver = s => s.pol === 'comp';
ctl.pol.opciones = [{ valor: 'cte', texto: 'Constante' }, { valor: 'comp', texto: 'Creciente' }]; ctl.pol.nota = 'el creciente mantiene el grado';

const caso = D.configuraciones.filter(c => c.parte === 'columna');
export default {
  id: 'lotes', nombre: 'Destilación por lotes', capitulo: '31', libro: 'destilacion-por-lotes.html',
  titulo: 'Etanol y agua en un alambique con columna',
  subtitulo: r => ent(r.s.cL) + NB + 'L de carga con ' + ent(r.s.cvol) + NB + '% vol, en Bogotá, a 73,7 kPa',
  estado: { ...M.CASO }, controles: ctl, claves: CLAVES, mas: MAS,
  casos: caso.map(c => ({ id: c.id, titulo: c.titulo, ceja: c.ceja, fija: c.fija, estado: { ...M.CASO, ...c.cambios } })),
  ajustar(st) { st.xw = Math.min(st.xw, M.xDeVol(st.cvol)); },
  calcular, en, armar, horas,
  partes: [['planta', 'Planta completa'], ['calderin', 'Calderín'], ['columna', 'Columna'], ['condensador', 'Condensador'], ['divisor', 'Divisor de reflujo'], ['recibo', 'Recibo']],
  leyenda: { a: 'agua', b: 'etanol', fondo: 'linear-gradient(90deg,' + RAMPA.map(q => 'rgb(' + q[1] + ') ' + q[0] / .95 + '%').join(',') + ')' },
  insignia: (r, q) => !q.ok ? ['mal', 'No llega a ' + gv(r.s.xDo)] : q.bajo ? ['ojo', 'Gotea por debajo de lo pedido'] : ['bien', 'Gotea ' + gv(vol(q.xD))],
  // lo que se ve de la planta en el instante
  planta: (r, q) => ({ nivel: q.LW / r.s.cL, cW: color(vol(q.x)), platos: q.et.slice(0, -1).map(x => color(vol(x))), cD: color(vol(q.xD)), cRec: color(vol(q.xb)),
    llenado: Math.min(1, q.LD / (.95 * r.s.cL * r.s.cvol / r.s.xDo)), kW: r.s.cQ, T: q.T, Ttop: q.Ttop, R: q.R, para: !q.ok }),
  valores(v, r, q) {
    const s = r.s, b = r.lote.b;
    if (v === 'calderin') return [['Temperatura', num(q.T, 1), '°C'], ['Queda', num(q.LW, 2), 'L'], ['Grado del líquido', num(vol(q.x), 1), '% vol'], ['Calor que recibe', num(s.cQ, 3), 'kW']];
    if (v === 'columna') { const m = M.Rmin(b.tb, q.x, b.xDo).R; return [['Plato de arriba', num(vol(q.et[0]), 1), '% vol'], ['Plato de abajo', num(vol(q.et[q.et.length - 2]), 1), '% vol'], ['Reflujo', rTx(q.R), ''], ['Reflujo mínimo', rTx(m), '', m > q.R]]; }
    if (v === 'condensador') return [['Vapor que llega', num(q.V, 0), 'mol/h'], ['Temperatura del vapor', num(q.Ttop, 1), '°C'], ['Condensado', num(q.vV, 2), 'L/h'], ['Calor que retira', num(q.Qc, 2), 'kW']];
    if (v === 'divisor') return [['Vuelve a la columna', num(q.vR, 2), 'L/h'], ['Sale al recibo', num(q.ok ? q.vD : 0, 2), 'L/h'], ['Reflujo', rTx(q.R), ''], ['Parte que vuelve', num(100 * q.R / (q.R + 1), 0), '%']];
    if (v === 'recibo') return [['Juntado', num(q.LD, 2), 'L'], ['Grado de lo juntado', num(vol(q.xb), 1), '% vol'], ['Etanol recogido', num(100 * q.rec, 0), '%'], ['Lo que gotea', num(vol(q.xD), 1), '% vol', q.bajo]];
    return [['Gotea', num(vol(q.xD), 1), '% vol', q.bajo], ['Juntado', num(q.LD, 2), 'L'], ['Queda en el calderín', num(vol(q.x), 1), '% vol'], ['Reflujo', rTx(q.R), '']];
  },
  momento: (r, q) => {
    if (!q.ok) return 'La primera gota sale con ' + gv(vol(q.xD)) + '. El lote no se puede hacer con estos datos.';
    const e = '<b>' + (q.R < 9.995 ? ent(q.R) : num(q.R, 0)) + '</b>';
    return 'De cada ' + (q.R < 9.995 ? ent(q.R + 1) : num(q.R + 1, 0)) + ' moles que condensan, ' + e + ' vuelven a la columna y uno sale al recibo.';
  },
  veredicto: r => esc(r.s.pol === 'comp' ? 'politicas' : 'costo').veredicto(r),
  resultados(r) {
    const q = r.lote.q, b = r.lote.b, L = q.cumple, E = L ? M.mjPorL(q, b) : NaN, f = (v, d) => L ? num(v, d) : 'no hay';
    return [
      { et: 'Destilado de ' + gv(r.s.xDo, r.s.xDo % 1 ? 1 : 0), v: q.L, t: f(q.L, 2), u: 'L', d: 2, mas: true }, { et: 'Etanol recogido', v: 100 * q.rec, t: f(100 * q.rec, 0), u: '%', d: 0, mas: true },
      { et: 'Duración', v: q.t, t: L ? horas(q.t) : 'no hay', u: '', d: 1, uD: 'h', mas: false }, { et: 'Calor por litro de etanol', v: E, t: f(E, 1), u: 'MJ', d: 1, mas: false }];
  },
  resumen: s => (s.pol === 'comp' ? 'Reflujo creciente hasta ' + num(s.Rmax, 0) : 'Reflujo ' + num(s.R, 1)) + ', ' + s.N + ' etapas',
  serie: r => { const L = r.lote; return { vol: L.P.map(p => [p.t, vol(p.xD)]), pide: r.s.xDo, perfil: en(r, 1).et.map(x => ({ v: vol(x), c: color(vol(x)) })) }; },
  // los rótulos sobre la planta: [punto, lado, renglones]
  rotulos(v, r, q, A) {
    const a = A.anclas, yc = A.y0 + .55;      // cada punto: x, y, z del eje del equipo y cuánto se corre hacia un lado
    if (v === 'columna') return A.platos.map((p, i) => [[0, p.y, 0, i % 2 ? .55 : -.55], i % 2 ? 'd' : 'i', ['Plato ' + (i + 1), gv(vol(q.et[i])) + ' · ' + un(q.Te[i], 1, '°C')]]);
    if (v === 'calderin') return [[[0, yc, 0, A.rp], 'd', ['Líquido', gv(vol(q.x)) + ' · ' + un(q.T, 1, '°C')]], [[0, A.marca.position.y, 0, -A.rp], 'i', ['Nivel al comenzar', ent(r.s.cL) + NB + 'L']]];
    if (v === 'planta') return [[[0, yc, 0, -A.rp], 'i', ['Calderín', un(q.T, 1, '°C')]], [[0, (A.yt + A.y0 + A.hv + .8) / 2, 0, -.55], 'i', ['Columna', A.np + (A.np > 1 ? ' platos' : ' plato')]], [a.lvapor, 'a', ['Vapor', un(q.V, 0, 'mol/h')]], [a.lreflujo, 'a', ['Reflujo', un(q.V - q.D, 0, 'mol/h')]], [a.recibo, 'd', ['Recibo', lit(q.LD)]]];
    return [];
  },
  nombres: {
    calderin: q => ['Calderín', 'Hierve a ' + un(q.T, 1, '°C') + ' con ' + gv(vol(q.x))], columna: q => ['Columna de platos', 'De ' + gv(vol(q.et[0])) + ' arriba a ' + gv(vol(q.et[Math.max(0, q.et.length - 2)])) + ' abajo'],
    condensador: q => ['Condensador', 'Retira ' + un(q.Qc, 2, 'kW') + ' con agua'], divisor: q => ['Divisor de reflujo', 'Devuelve ' + pct(q.R / (q.R + 1)) + ' del condensado'],
    recibo: q => ['Recibo', lit(q.LD) + ' de ' + gv(vol(q.xb))], lvapor: q => ['Vapor de la cima', un(q.V, 0, 'mol/h') + ' a ' + un(q.Ttop, 1, '°C')], lcond: q => ['Condensado', un(q.vV, 2, 'L/h')],
    lreflujo: q => ['Reflujo', un(q.vR, 2, 'L/h') + ' que vuelven a la cima'], ldestilado: q => ['Destilado', (q.ok ? un(q.vD, 2, 'L/h') : 'no sale') + ', con ' + gv(vol(q.xD))]
  },
  // las gráficas y el cálculo del explorador de hoy, sin cambios
  graficas: { escalones: { spec: esc('escalones').figuras[0], pie: 'El mismo instante de la planta en el diagrama de McCabe-Thiele. Los escalones son los platos y el calderín.' },
    tiempo: { spec: esc('politicas').figuras[0], pie: 'Los dos manejos del reflujo, con el mismo grado promedio. A trazos, el reflujo constante que junta tanto destilado como la composición constante. El tiempo se cuenta desde que hierve.' } },
  instante: (st, q) => ({ ...st, xw: q.x }),
  calculos: [['Los escalones de este instante', r => esc('escalones').calculo(r)], ['El lote completo', r => esc('politicas').calculo(r)], ['El calor del reflujo', r => esc('costo').calculo(r)]],
  predicciones: ['escalones', 'politicas', 'costo'].map(id => esc(id).prediccion)
};
