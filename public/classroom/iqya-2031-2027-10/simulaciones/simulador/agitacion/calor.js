/* El tanque con su camisa: el vapor entra arriba, se condensa sobre la pared del tanque y sale por la trampa; el lote se
   calienta con la curva del modelo, que se recorre con el avance. */
import { T, MAT, cil, varilla, caratula, degradado } from '../piezas3d.js';
import { PI, TINTE, entre, parte, recipiente, cuerpo, estelas, camisa, tibio } from './piezas.js';
import { fT, lento, camara, NB } from './formatos.js';
import { campoDe, refer, forma } from './tanque.js';

const { num, un } = XL, gC = v => un(v, 0, '°C');
/* El avance del lote: la temperatura del lote en cada instante, de la curva del modelo */
export function enLote(R, p) { const h = R.heat, c = h.curva; if (!c || !c.length) return { t: 0, T: h.Ts > R.s.T0 ? R.s.T0 : R.s.T0, fin: 0, f: 0 }; const fin = h.t || c.at(-1)[0], t = p * fin; let i = 1; while (i < c.length - 1 && c[i][0] < t) i++; const a = c[i - 1], b = c[i], u = entre((t - a[0]) / (b[0] - a[0] || 1), 0, 1), Tl = a[1] + (b[1] - a[1]) * u; return { t, T: Tl, fin, f: entre((h.Ts - Tl) / Math.max(1, h.Ts - R.s.T0), 0, 1) }; }
const tope = R => Math.max(R.heat.Ts, R.s.T0 + 1), tono = (R, v) => tibio(entre((v - Math.min(20, R.s.T0)) / (tope(R) - Math.min(20, R.s.T0)), 0, 1));
export const firma = R => ['calor', forma(R), R.motor].join('|');
let giro = .5;
export function armar(R) {
  const W = recipiente(R, { camisa: .2 }), L = cuerpo(W, .42), J = camisa(W, .17 * Math.max(.8, W.s)), s = W.s, A = { G: W.G, W, J }; A.E = estelas(W, 330, 'flujo', { color: [255, 255, 255], op: .55, la: .34, an: .026 });
  // el termómetro del lote, con su carátula por encima del borde
  const a = 2.42, x = .7 * W.Rt * Math.cos(a), z = .7 * W.Rt * Math.sin(a), y = W.yT + (W.eli && !W.lab ? W.hb * .8 : 0) + .62 * s, g = new T.Group(); g.add(varilla([x, W.y0 + W.H * .45, z], [x, y - .2 * s, z], .024, MAT.acero), cil(.05, .06, MAT.laton, x, y - .24 * s, z, 6)); A.cara = caratula(x, y, z, .25 * Math.max(.85, s)); g.add(A.cara); W.G.add(parte(g, 'termometro')); A.enC = [x, y, z];
  A.poner = (R, st, q) => { A.R = R; A.q = q || enLote(R, 0); A.Q = campoDe(R); A.ref = refer(R, A.Q); A.f = lento(R.N); L.poner(R, tono(R, A.q.T)); if (W.disp) W.disp.poner(num(R.N * 60, R.N * 60 < 10 ? 1 : 0)); A.cara.userData.aguja.rotation.z = -(entre(A.q.T / 150, 0, 1) - .5) * 1.5 * PI; J.poner(R.heat.U && R.heat.Ts > A.q.T + .05 && R.heat.curva ? entre(A.q.f, .1, 1) : 0); A.mover(0); };
  A.mover = dt => { const d = dt * A.f; giro += d * A.R.omega; W.girar(giro); A.E.mover(d, A.Q, A.ref); J.mover(dt); };
  return A;
}
export const focos = { calor: { dir: [.05, .17, 1], margen: { x: 1.02, y: .95 } } };
export function rotulos(f, R, st, q, A) {
  const W = A.W, J = A.J, h = R.heat, X = J.r, y = k => W.y0 + W.H * k, c = h.curva;
  return [{ en: A.enC, corre: -.3, lado: 'i', t: 'Lote', v: gC(A.q.T) }, { en: J.enV, lado: 'b', t: 'Vapor de la camisa', v: un(h.Ts, 1, '°C') }, { en: [X, y(.52), 0], corre: .05, lado: 'd', t: 'Coeficiente U', v: h.U ? un(h.U, 0, 'W/(m²·K)') : 'sin dato' }, { en: [X, y(.22), 0], corre: .05, lado: 'd', t: 'Área de la camisa', v: un(h.A, h.A < .1 ? 4 : h.A < 1 ? 3 : 2, 'm²') },
    { en: [-X, y(.62), 0], corre: -.05, lado: 'i', t: 'Pared', v: (h.pared.name || '').toLowerCase() }, { en: J.enT, corre: 0, lado: 'i', t: 'Condensado en la trampa', v: c && h.steam ? un(h.steam, h.steam < 1 ? 3 : h.steam < 10 ? 2 : 0, 'kg') + ' por lote' : 'el lote no se calienta' }].filter(Boolean);
}
export const nombres = {
  camisa: R => ['La camisa', 'El vapor se condensa a ' + un(R.heat.Ts, 1, '°C') + ' sobre la pared recta del tanque, ' + un(R.heat.A, 2, 'm²')], vapor: R => ['El vapor', un(R.heat.Psat / 1e5, 2, 'bar') + ' de presión de saturación'],
  trampa: () => ['La trampa de vapor', 'Deja salir el condensado y retiene el vapor'], termometro: (R, st, q, A) => ['El termómetro del lote', gC(A.q.T)]
};
export const leyenda = R => { const a = Math.min(20, R.s.T0), b = tope(R); return `${gC(a)} <i style="background:${degradado(TINTE)}"></i> ${gC(b)} &nbsp; ${camara(lento(R.N))}`; };
/* El reloj del lote */
export const tiempo = {
  escenas: ['calor'], inicial: .4, seg: 16, boton: 'Calentar', etiqueta: 'Avance del calentamiento', puede: R => !!R.heat.curva, en: enLote,
  reloj: (R, q) => q.fin ? [fT(q.t), ' de ' + fT(q.fin)] : ['0' + NB + 's', ' el lote no se calienta'], momento: (R, q) => q.fin ? 'lote a ' + un(q.T, 1, '°C') : 'arranca en el objetivo'
};
