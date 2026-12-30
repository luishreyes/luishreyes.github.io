/* El plato de la alimentación de cerca: cinco etapas de la columna cortadas por su eje, con la alimentación que llega al del
   medio desde su calentador. Las flechas de la izquierda llevan el ancho de los flujos de cada sección. */
import { T, MAT, malla, cil, caja, flecha, tuberia, brida, barra, varilla } from '../piezas3d.js';
import { entre, parte, color, claro, leyEtanol, GRIS, pila, calentador, tramoCasco, caudal } from './piezas.js';
const XL = window.XL, { num, un, NB } = XL, gC = t => un(t, 1, '°C');
const r = 1.6, DY = 1.06, YT = 5.3, N = 5, yp = i => YT - (i - 1) * DY, XF = r + 1.75;

export const firma = () => 'a';
export function armar() {
  const G = new T.Group(), A = { G, tubos: [] }, col = parte(new T.Group(), 'columna'), y0 = .42, y1 = YT + .92; G.add(col); col.add(tramoCasco(r, y0, y1)); [-1, 1].forEach(s => col.add(caja(.2, y0, .2, MAT.estructura, s * (r - .05), y0 / 2, -.1))); col.add(caja(.2, y0, .2, MAT.estructura, 0, y0 / 2, -r + .05));
  A.pila = pila({ n: N, yt: YT, dy: DY, r, ys: y0 + .02, lado: -1, nb: 780, ng: 520, tb: .034 }); A.pila.userData.parte = 'platos'; G.add(A.pila);
  A.arr = [['L', r + .72, 4.42, YT + .88, false], ['V', -r - .72, 4.42, YT + .88, true], ['Lp', r + .72, .5, 2.42, false], ['Vp', -r - .72, .5, 2.42, true]].map(([k, x, a, b, s]) => { const f = parte(caudal(x, a, b, .1, s), 'flujos'); G.add(f); return [k, f.userData]; });
  const linea = (k, pts, o) => { const t = parte(tuberia(pts, { codo: .3, ...o }), k); G.add(t); A.tubos.push(t.userData.tuberia); return t.userData.tuberia; }, yf = yp(3) + DY * .56, xc = XF + .75, zf = -.35; A.yf = yf;
  const ca = calentador(0, .55, 0), cg = parte(new T.Group(), 'calentador'); cg.add(ca); cg.scale.setScalar(1.45); cg.position.set(xc, 0, zf); G.add(cg); A.cal = ca.userData; const yc = .55 * 1.45, m = .5 * 1.45;
  A.lalim = linea('lalim', [[xc - m, yc, zf], [XF - .3, yc, zf], [XF - .3, yf, zf], [Math.sqrt(r * r - zf * zf) - .1, yf, zf]], { r: .14, nube: true, gota: .034, max: 110 }); A.lentra = linea('lalim', [[xc + m + .95, yc, zf], [xc + m, yc, zf]], { r: .14, gota: .034, max: 16 });
  G.add(parte(brida(.27, r + .3, yf, zf, 'x'), 'lalim'), parte(flecha(MAT.blanco, r + .85, yf, zf, [-1, 0, 0], 1.8), 'lalim'), varilla([XF - .08, 0, zf], [XF - .08, yf - .2, zf], .035, MAT.estructura)); A.xc = xc; A.yc = yc; A.zf = zf; A.y1 = y1;
  A.poner = (R, st) => {
    const c = R.et, u = c.Rmin > 0, x = c.esc ? c.esc.xs : [], a = c.esc && c.esc.alim || 3, cols = Array.from({ length: N }, (_, i) => { const j = a - 3 + i; return !u ? GRIS : j < 0 ? color(c.xD) : x[j] != null ? color(x[j]) : color(c.xB); }), ref = Math.max(130, c.F * 1.3); A.a = a;
    A.pila.userData.poner({ cols, alim: 3, L: u ? c.L : 0, Lp: u ? Math.max(0, c.Lp) : 0, V: u ? c.V : 0, Vp: u ? Math.max(0, c.Vp) : 0, ref: ref * .75, k: 3 });
    const F = { L: c.L, V: c.V, Lp: Math.max(0, c.Lp), Vp: Math.max(0, c.Vp) }; A.F = F; A.arr.forEach(([k, f]) => f.poner(u ? F[k] / ref : 0, k === 'L' ? cols[1] : k === 'Lp' ? cols[3] : [226, 236, 246]));
    const al = color(c.zF), p = c.a ? c.a.psi : 0; A.lalim.poner({ color: claro(al, .75 * p), n: 5 + 4 * p, vel: .9 + 1.2 * p }); A.lentra.poner({ color: al, n: 5, vel: .9 }); A.cal.poner(c.K && c.K.pre ? .3 + c.K.pre / 500 : 0);
  };
  A.mover = dt => { A.tubos.forEach(t => t.mover(dt)); A.pila.userData.mover(dt); }; return A;
}
export const alt = 'Cinco etapas de la columna alrededor de la alimentación, cortadas por el eje: el líquido cruza cada plato y baja por su bajante, el vapor sube en burbujas, y la alimentación entra por la derecha al plato del medio desde su calentador.';
export const escenas = { alimentacion: 'tramo' }, focos = { tramo: { dir: [-.1, .16, 1], margen: { x: 1.1, y: 1.09 } }, todo: { dir: [-.1, .16, 1], margen: { x: 1.1, y: 1.06 } } }, irA = { platos: 'escalones' };
export function rotulos(f, R, st, q, A) {
  const c = R.et, L = [], u = c.Rmin > 0, V = Object.fromEntries(A.arr), d = x => un(x, 1, 'kmol/h'); if (!u) return [{ en: [0, yp(2), 0], corre: r, lado: 'd', clase: 'mal', t: 'No hay columna', v: 'con estos datos' }];
  const fl = (k, l, t, v) => ({ en: [V[k].x, V[k].y, .1], corre: (l === 'd' ? 1 : -1) * (V[k].r * 1.4 + .02), lado: l, t, v: d(v), clase: v > 0 ? '' : 'mal' });
  L.push({ en: [XF - .3, (A.yf + A.yc) / 2 + .5, A.zf], corre: .16, lado: 'd', t: 'Alimentación a ' + gC(c.a.T), v: 'q = ' + num(c.q, 2) }, fl('Vp', 'i', 'Vapor abajo, ṅ<sub>V</sub>′', Math.max(0, c.Vp)), fl('V', 'i', 'Vapor arriba, ṅ<sub>V</sub>', c.V), { ...fl('Lp', 'd', 'Líquido abajo, ṅ<sub>L</sub>′', c.Lp), en: [V.Lp.x, .62, .1], lado: 'b' }, fl('L', 'd', 'Líquido arriba, ṅ<sub>L</sub>', c.L), { en: [A.xc + .78, A.yc + .26, A.zf], corre: .16, lado: 'd', t: 'Calentador', v: c.a.Q > 0 ? un(c.a.Q, 0, 'kW') : 'apagado' });
  if (c.ok) L.push({ en: [0, yp(3) - .05, 0], corre: r + .1, lado: 'd', t: 'Etapa ' + c.esc.alim, v: gC(c.tab.T(c.esc.xs[c.esc.alim - 1])) });
  return L;
}
export const leyenda = () => leyEtanol;
export const nombres = { platos: (R, st, q, A) => ['Cinco etapas de equilibrio', 'La del medio es la de la alimentación'], columna: () => ['Un tramo de la columna', 'El diámetro no va a escala'], flujos: R => ['Los flujos de cada sección', 'El ancho de cada flecha va con su flujo'], calentador: R => ['Calentador de la alimentación', R.et.a && R.et.a.Q > 0 ? 'Le da ' + un(R.et.a.Q, 0, 'kW') : 'Está apagado'], lalim: R => ['Alimentación', un(R.et.F, 0, 'kmol/h')] };
