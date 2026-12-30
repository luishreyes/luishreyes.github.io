/* El escalado: el tanque de hoy y el de la otra escala, con la misma geometría, uno junto al otro. Van a escala entre sí;
   si el más pequeño casi no se vería, va ampliado y a su lado queda uno del tamaño que le corresponde. */
import { T, MAT, cil, caja, varilla, degradado } from '../piezas3d.js';
import Modelo from './modelo.js';
import { VELEY, entre, parte, rgb, recipiente, cuerpo, estelas, escala, esLab } from './piezas.js';
import { fV, fL, rpm, fMS, fPV, r3, lento, camara, movil } from './formatos.js';
import { campoDe, refer, forma } from './tanque.js';

const { num } = XL, AMP = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100];
// el resultado del modelo en la otra escala, con las revoluciones del criterio escogido
const crit = (R, st) => R.scale.crit.find(c => c.id === (st.crit || 'pv')) || R.scale.crit[0];
let M2 = null; const otro = (R, st) => { const c = crit(R, st), k = c.id + '|' + st.lV2; if (!M2 || M2.R !== R || M2.k !== k) M2 = { R, k, c, r: Modelo.calcular({ ...st, lT: Math.log10(R.scale.T2), lrpm: Math.log10(c.rpm2), gas: false, solids: false, gotas: false }) }; return M2; };
const ampli = f => AMP.find(a => a * f >= .42) || 100;
export const firma = (R, st) => ['escalado', forma(R), r3(R.scale.T2), R.motor, otro(R, st).r.motor].join('|');
let giro = [.4, .9];
function mesa(W, base) {      // la mesa del recipiente pequeño, con el lugar para el que va a su tamaño
  const g = new T.Group(), a = 2 * W.Rt + 1.25 * W.s, b = 2 * W.Rt + 1.5 * W.s, x1 = a / 2 + .5; g.add(caja(a + .62, .08, b, MAT.estructura, .31, base - .04, -.2 * W.s)); [-a / 2 + .08, x1 + .02].forEach(x => [-1, 1].forEach(z => g.add(caja(.08, base - .08, .08, MAT.estructura, x, (base - .08) / 2, -.2 * W.s + z * (b / 2 - .08))))); g.userData.libre = [a / 2 + .27, base, b * .5 - .2 * W.s - .3]; return parte(g, 'mesa');
}
export function armar(R, st) {
  const A = { G: new T.Group() }, r2 = otro(R, st).r, f = R.scale.R, gm = f > 1 ? r2.geo : R.geo, k = escala(gm, 2.9), am = ampli(Math.min(f, 1 / f)), tan = (r, chico) => { const kk = k * (chico ? am : 1), lab = esLab(r.geo.T), al = chico && am > 1 || lab ? 1.05 : 0, W = recipiente(r, { k: kk, lab, base: al && lab ? al : 0 }), L = cuerpo(W, .2), q = { W, L, E: null, chico, am: chico ? am : 1 }; if (al && lab) W.G.add(q.mesa = mesa(W, al)); return q; };
  const a = A.a = tan(R, f > 1), b = A.b = tan(r2, f <= 1), hueco = 1.5, ga = a.mesa ? .9 : .25, gb = b.mesa ? .5 : .25; a.E = estelas(a.W, 330, 'esc1'); b.E = estelas(b.W, 330, 'esc2'); a.x = -(hueco / 2 + a.W.Rt + ga); b.x = hueco / 2 + b.W.Rt + gb; [a, b].forEach(q => { q.W.G.position.x = q.x; A.G.add(q.W.G); });
  // el recipiente pequeño a la misma escala del grande, sin ampliar
  const c = A.c = a.chico ? a : b; if (am > 1) { const W = c.W, u = 1 / am, m = new T.Group(), o = c.mesa ? c.mesa.userData.libre : [a.chico ? W.Rt + 1.02 : -(W.Rt + .62), 0, a.chico ? .2 : -.3], ri = W.Rt * u, h = (W.yT - W.y0) * u; if (!c.mesa) m.add(caja(ri * 2 + .25, .06, ri * 2 + .25, MAT.estructura, 0, .03, 0)); const y = c.mesa ? 0 : .06; m.add(cil(ri, h, MAT.vidrio, 0, y + h / 2, 0, 32), cil(ri * .94, W.H * u, new T.MeshStandardMaterial({ color: 0x3f86cc, emissive: 0x1f4f80, emissiveIntensity: .4, roughness: .4 }), 0, y + W.H * u / 2 + .004, 0, 32), varilla([0, y + W.C * u, 0], [0, y + h + .3 * u, 0], Math.max(.008, W.re * u), MAT.acero, 8), caja(.3 * u + .02, .8 * u, .3 * u + .02, MAT.oscuro, 0, y + h + .7 * u, 0)); m.position.set(...o); W.G.add(parte(m, 'mini')); c.mini = [o[0], o[1] + .02, o[2] + ri]; c.arriba = y + h + 1.1 * u; }
  A.poner = (R, st) => {
    const o = otro(R, st), r = o.r; A.R = R; A.r = r; A.f = lento(Math.max(R.N, r.N)); a.Q = campoDe(R); b.Q = campoDe(r, 'b'); A.ref = Math.max(refer(R, a.Q), refer(r, b.Q));
    [[a, R], [b, r]].forEach(([q, z]) => { q.L.poner(z, rgb(R.fl.color)); q.N = z.N; }); [a, b].forEach(q => { if (q.W.disp) q.W.disp.poner(num(q.N * 60, q.N * 60 < 10 ? 1 : 0)); }); A.mover(0);
  };
  A.mover = dt => { const d = dt * A.f; [a, b].forEach((q, i) => { giro[i] += d * 2 * Math.PI * q.N; q.W.girar(giro[i]); q.E.mover(d, q.Q, A.ref); }); };
  return A;
}
export const focos = { escalado: { dir: [.06, .2, 1], margen: { x: 1.4, y: .98 } } };
export function rotulos(f, R, st, q, A) {
  const { a, b, r, c } = A, o = crit(R, st), E = [], fila = (t, z, lado) => { const W = t.W, s = lado === 'i' ? -1 : 1, x = t.x + s * W.Rt, y = k => W.y0 + W.H * k; return [
    { en: t.chico ? [t.x, W.ym + (W.lab ? .7 : .5) * W.s, 0] : [x, y(1), 0], corre: t.chico ? 0 : s * .06, lado: t.chico ? 'a' : lado, t: t === a ? 'Tanque de hoy' : 'La otra escala' + (t.am > 1 ? ', ampliada ' + t.am + ' veces' : ''), v: fV(z.V) + ', D<sub>t</sub> = ' + fL(z.T) }, { en: [x, y(t.chico ? 1.02 : .62), 0], corre: s * .06, lado, t: 'Giro', v: rpm(z.n) }, { en: [x, y(t.chico ? .5 : .26), 0], corre: s * .06, lado, t: R.scale.sinGas ? 'P/V sin gas' : 'P/V', v: fPV(z.pv) }]; };
  E.push(...fila(a, { V: R.geo.V, T: R.geo.T, n: R.N * 60, pv: R.scale.PV1 }, 'i'), ...fila(b, { V: R.scale.V2, T: R.scale.T2, n: o.rpm2, pv: o.PV2 }, 'd')); if (a.am > 1) E[0].t += ', ampliado ' + a.am + ' veces';
  if (movil()) return [[a, E[0], E[1]], [b, E[3], E[4]]].flatMap(([t, n, g]) => [{ ...n, en: t.chico ? [t.x, 0, 0] : [t.x, t.W.ym + .5 * t.W.s, 0], corre: 0, lado: t.chico ? 'b' : 'a' }, g]);
  if (c.mini) { const alto = a.chico && !c.mesa; E.push({ en: [c.x + c.mini[0], c.mini[1] + (alto ? c.arriba : 0), c.mini[2]], lado: alto ? 'a' : 'b', t: 'El mismo, a la escala del otro', v: '' }); } return E;
}
export const nombres = { mesa: () => ['La mesa', 'Sostiene el recipiente de laboratorio'], mini: (R, st, q, A) => ['A la misma escala', 'El recipiente pequeño, del tamaño que tiene frente al grande'] };
export const leyenda = (R, st) => { const o = crit(R, st), r = otro(R, st).r, v = Math.max(refer(R, campoDe(R)), refer(r, campoDe(r, 'b'))); return `${movil() ? '' : 'criterio: '}${o.short} &nbsp; 0 <i style="background:${degradado(VELEY)}"></i> ${fMS(v)} &nbsp; ${camara(lento(Math.max(R.N, r.N)))}`; };
