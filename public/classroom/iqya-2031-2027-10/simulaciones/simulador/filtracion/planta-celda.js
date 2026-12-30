/* La celda del ensayo a presión constante: el recipiente de vidrio con la suspensión, la tela sobre su soporte, la torta que
   crece, la línea de aire con su regulador, la probeta sobre la balanza y el cronómetro. El filtrado, el caudal y la torta salen
   de la recta de Ruth o de la ley de compresibilidad, según la escena; la altura de la torta va ampliada. */
import { granos, azar, tuberia } from '../piezas3d.js';
import { accesorio } from '../bombeo.js';
import { T, MAT, malla, cil, caja, aro, torno, abierto, barra, varilla, brida, liquido, tenir, parte, fuera, entre, eje, mezcla, CARBONATO, FILTRADO, MATS, reloj } from './piezas.js';
import M from './modelo.js';
const XL = window.XL, { num, un, NB } = XL;
const EU = 9, AM = 6, S2 = M.RUTH.A, LV = v => v / S2 * EU, YT = 1.1, YC = YT + 2.62, RC = Math.sqrt(S2 / Math.PI) * EU, V0 = 9.2e-3, ALTO = 2.25, YP = YT + .26, HP = 1.8, LP = v => v / 6e-3 * 1.55, N = 420, NG = 26;
/* El ensayo de cada escena: V(t), el caudal, la torta y lo que se lleva de la caída */
const ley = (R, e) => { const h = R.ho, r = R.ru; return e === 'compresible' ? { m: h.Kp / 2, b: h.B, Vf: 6e-3, tf: h.t6, dp: h.dp, c: h.c } : { m: r.m, b: r.b, Vf: r.Vf, tf: r.m * r.Vf * r.Vf + r.b * r.Vf, dp: r.dp, c: M.RUTH.c }; };
export function instante(R, p, e) { const L = ley(R, e), t = p * L.tf, V = Math.min(L.Vf, (-L.b + Math.sqrt(L.b * L.b + 4 * L.m * t)) / (2 * L.m)); return { ...L, e, p, t, V, q: 1 / (2 * L.m * V + L.b), torta: 2 * L.m * V / (2 * L.m * V + L.b), kg: L.c * V, L: L.c * V / S2 / M.CACO3.seco }; }
export const firma = () => 'celda';
export function armar() {
  const G = new T.Group(), A = { G }, C = parte(new T.Group(), 'celda'); G.add(C);
  /* la mesa */
  const me = fuera(parte(new T.Group(), 'mesa')); me.add(caja(8.4, .12, 3.4, MATS.tablero, .1, YT - .06, 0)); [-3.9, 4.1].forEach(x => [-1.5, 1.5].forEach(z => me.add(barra([x, 0, z], [x, YT - .1, z], .12)))); [-1.5, 1.5].forEach(z => me.add(barra([-3.9, .25, z], [4.1, .25, z], .07))); G.add(me);
  /* el recipiente, sus bridas con tirantes, el trípode, el soporte de la tela y el embudo */
  C.add(abierto(RC, ALTO, MAT.vidrio, 0, YC + ALTO / 2, 0), cil(RC + .2, .1, MAT.acero, 0, YC + ALTO + .05, 0, 64), torno([[RC - .02, -.1], [RC + .2, -.1], [RC + .2, 0], [RC - .02, 0], [RC - .02, -.1]], MAT.acero, 0, YC, 0), torno([[RC - .02, -.2], [RC + .2, -.2], [RC + .2, -.12], [RC - .02, -.12], [RC - .02, -.2]], MAT.acero, 0, YC, 0));
  for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4, x = Math.sin(a) * (RC + .13), z = Math.cos(a) * (RC + .13); C.add(varilla([x, YC - .28, z], [x, YC + ALTO + .2, z], .028, MAT.acero, 10), cil(.055, .06, MAT.acero, x, YC + ALTO + .13, z, 6), cil(.055, .06, MAT.acero, x, YC - .23, z, 6)); }
  C.add(torno([[RC, -.14], [RC * .75, -.24], [.13, -.46], [.07, -.52], [.07, -.62]], MAT.lamina, 0, YC, 0)); for (let i = 0; i < 3; i++) { const a = i * 2 * Math.PI / 3 + Math.PI, x = Math.sin(a) * (RC + .1), z = Math.cos(a) * (RC + .1); C.add(barra([x, YC - .2, z], [x * 1.22, YT, z * 1.22], .08, MAT.acero), cil(.09, .04, MAT.acero, x * 1.22, YT + .02, z * 1.22, 16)); }
  const sop = parte(new T.Group(), 'tela'), mTe = MAT.tela.clone(); sop.add(cil(RC - .02, .07, MAT.estructura, 0, YC - .075, 0, 64), cil(RC - .02, .04, mTe, 0, YC - .02, 0, 64)); G.add(sop);
  /* la suspensión, sus partículas y la torta */
  const mS = liquido(0xffffff, .5), mK = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .95 }); mS.depthWrite = false; tenir(mS, mezcla(FILTRADO, CARBONATO, .55)); mK.color.setRGB(...CARBONATO.map(c => c / 290), T.SRGBColorSpace);
  const li = parte(cil(RC - .02, 1, mS, 0, YC, 0, 64), 'suspension'), to = parte(cil(RC - .015, 1, mK, 0, YC, 0, 64), 'torta'); li.renderOrder = 2; G.add(li, to);
  const gr = granos(N, new T.IcosahedronGeometry(1, 0), new T.MeshStandardMaterial({ color: 0xf0e4c4, roughness: .9, transparent: true })); gr.renderOrder = 3; G.add(gr);
  /* el aire: la bajante detrás de la mesa, el filtro, el regulador, el manómetro y la entrada por la tapa */
  const xa = -2.55, ya = YT + 2.3, yT = YC + ALTO + .55, aire = parte(new T.Group(), 'aire'); G.add(aire); const tubo = (P, r = .05) => { const t = tuberia(P, { r, pared: MAT.acero, max: 1 }); t.children[1].visible = false; aire.add(t); };
  aire.add(cil(.07, ya - YT + .4, MAT.estructura, xa, YT + (ya - YT + .4) / 2, -.55, 16), caja(.5, .05, .5, MAT.estructura, xa, YT + .025, -.55)); aire.add(caja(.9, .08, .1, MAT.estructura, xa, ya, -.45)); fuera(parte(new T.Group(), 'aire'));
  tubo([[xa - .95, YT - .9, -1.85], [xa - .95, ya, -1.85], [xa - .95, ya, -.3], [xa + .55, ya, -.3], [xa + .55, yT, -.3], [0, yT, -.3], [0, yT, 0], [0, YC + ALTO + .08, 0]]); const ab = fuera(cil(.05, YT, MAT.acero, xa - .95, YT / 2, -1.85)); aire.add(ab);
  aire.add(cil(.17, .34, MAT.motor, xa - .45, ya + .02, -.3, 24), cil(.14, .3, MAT.vidrio, xa - .45, ya - .3, -.3, 24), cil(.19, .34, MAT.motor, xa + .1, ya + .04, -.3, 24), cil(.11, .2, MAT.oscuro, xa + .1, ya + .3, -.3, 20)); const ma = parte(reloj(xa + .1, ya + .4, -.3, .26, .1), 'aire'); G.add(ma);
  const mc = parte(reloj(-.62, YC + ALTO + .08, .45, .2, .2), 'aire'); G.add(mc, parte(accesorio('ball', [xa + .55, ya + 1.55, -.3], [0, 1, 0], .05), 'aire'), parte(brida(.14, 0, YC + ALTO + .16, 0, 'y', .06), 'celda')); C.add(cil(.05, .3, MAT.acero, .6, YC + ALTO + .22, .3, 12), cil(.09, .18, MAT.laton, .6, YC + ALTO + .42, .3, 16));
  /* la probeta con sus marcas de medio litro sobre la balanza */
  const pr = parte(new T.Group(), 'probeta'), rp = .62, mF = liquido(0xffffff, .85); tenir(mF, FILTRADO); const lf = cil(rp - .03, 1, mF, 0, YP, 0, 48); pr.add(caja(1.7, .2, 1.5, MATS.tablero, 0, YT + .1, 0), caja(.46, .1, .02, MATS.pantalla, 0, YT + .11, .755), cil(.7, .03, MAT.acero, 0, YT + .225, 0, 48), abierto(rp, HP, MAT.vidrio, 0, YP + HP / 2, 0), cil(rp, .04, MAT.vidrio, 0, YP, 0), aro(rp, .02, MAT.blanco, 0, YP + HP, 0), lf); G.add(pr);
  for (let i = 1; i <= 12; i++) { const m = malla(new T.TorusGeometry(rp + .004, i % 2 ? .006 : .01, 6, 24, i % 2 ? .55 : 1), MAT.blanco, 0, YP + LP(i * .5e-3), 0, false); m.rotation.set(Math.PI / 2, 0, i % 2 ? .75 : .52); pr.add(m); }
  const ch = parte(cil(1, 1, mF, 0, 0, 0, 14), 'probeta'); G.add(ch); const go = granos(NG, new T.SphereGeometry(.034, 8, 6), new T.MeshBasicMaterial({ color: 0xd6ecff })); G.add(go);
  /* el cronómetro */
  const cr = parte(new T.Group(), 'cronometro'), k = reloj(0, 0, 0, .42, .02); k.position.y = .6; cr.add(k, cil(.06, .12, MAT.acero, 0, 1.07, 0, 14), caja(.5, .12, .34, MAT.estructura, 0, .06, 0), barra([0, .1, -.05], [0, .3, -.05], .1)); k.children.at(-1).visible = false; cr.position.set(2.05, YT, .35); cr.rotation.y = -.12; G.add(cr);
  // el balde de la suspensión de reserva, con su agitador
  const ba = parte(new T.Group(), 'balde'), mb = liquido(0xffffff, 1); tenir(mb, mezcla(FILTRADO, CARBONATO, .7)); ba.add(torno([[.001, 0], [.44, 0], [.52, .95], [.55, .95], [.55, .98], [.5, .98]], MAT.lamina, 2.9, YT, -.75), cil(.5, .02, mb, 2.9, YT + .78, -.75, 40), cil(.025, 1.5, MAT.acero, 2.9, YT + 1.1, -.75, 10), caja(.26, .3, .26, MAT.motor, 2.9, YT + 1.95, -.75), barra([3.55, YT, -.95], [3.55, YT + 1.95, -.95], .07), barra([3.55, YT + 1.92, -.95], [2.95, YT + 1.92, -.8], .06), caja(.6, .05, .5, MAT.estructura, 3.55, YT + .025, -.95)); G.add(ba);
  let I = null, t = 0;
  A.poner = (R, s, q, e) => {
    I = A.I = q && q.V != null ? q : instante(R, q ? q.p : .6, e); const h = Math.max(.004, I.L * EU * AM), ns = LV(V0 - I.V), dens = entre(I.c / 50, .15, 1);
    to.scale.y = h; to.position.y = YC + h / 2; A.yk = YC + h; A.yl = Math.min(YC + ALTO - .06, YC + ns + h * (1 - 1 / AM)); li.scale.y = A.yl - A.yk; li.position.y = (A.yl + A.yk) / 2; mS.opacity = .28 + .42 * dens;
    const usada = e === 'compresible' ? entre((s.tela - 1) / 2, 0, 1) : 0; mTe.color.setRGB(...mezcla([226, 220, 202], [122, 96, 62], usada).map(c => c / 255), T.SRGBColorSpace);
    const n = Math.round(N * dens); for (let i = 0; i < N; i++) { const y = A.yl - .02 - azar(i, 6.1) * LV(V0); if (i >= n || y <= A.yk) { gr.userData.quitar(i); continue; } const a = azar(i, 2.3) * 6.283, r = Math.sqrt(azar(i, 4.7)) * (RC - .06); gr.userData.poner(i, Math.sin(a) * r, y, Math.cos(a) * r, .014 + .018 * azar(i, 8.9), i, i * 2); } gr.userData.listo();
    const v = Math.max(.006, LP(I.V)); lf.scale.y = v; lf.position.y = YP + v / 2; A.yf = YP + v; const cae = I.p < 1, y1 = YC - .62; ch.visible = cae; const rh = entre(.045 * Math.sqrt(I.q / 6e-5), .012, .06); ch.scale.set(rh, Math.max(.01, y1 - A.yf), rh); ch.position.y = (y1 + A.yf) / 2;
    const f = I.dp / 4e5; mc.userData.poner(f); ma.userData.poner(f); k.userData.poner(I.t / Math.max(I.tf, 1)); A.pm = [-.62, YC + ALTO + .5, .5]; A.mover(0);
  };
  // las gotas del filtrado bajan por el embudo, más despacio a medida que cae el caudal
  A.mover = dt => { if (!I) return; t += dt * entre(Math.sqrt(I.q / 6e-5), .25, 2); for (let i = 0; i < NG; i++) { if (I.p >= 1) { go.userData.quitar(i); continue; } const u = (azar(i, 3.1) + t * .9) % 1, y = YC - .62 - u * u * (YC - .62 - A.yf); go.userData.poner(i, .03 * Math.sin(i), y, .05 + .02 * Math.cos(i * 3), .7); } go.userData.listo(); };
  return A;
}
export const alt = 'La celda del ensayo a presión constante en tres dimensiones: el recipiente de vidrio con la suspensión y la torta sobre la tela, el regulador de aire con su manómetro, la probeta sobre la balanza y el cronómetro.';
export const escenas = { ruth: 'celda', compresible: 'celda' };
export const focos = { todo: { dir: [-.3, .2, 1], margen: { x: 1.1, y: 1.08 } }, celda: { partes: ['celda', 'torta', 'tela', 'suspension', 'probeta', 'cronometro'], dir: [-.2, .2, 1], margen: { x: 1.15, y: 1.06 } } };
export const irA = {};
const kPa = v => un(v / 1000, Math.abs(v / 1000 - Math.round(v / 1000)) > .01 ? 1 : 0, 'kPa'), seg = t => un(t, 0, 's'), lit = v => un(v * 1000, 1, 'L');
export function rotulos(f, R, s, q, A) {
  const I = A.I, x = RC; return [
    { en: A.pm, corre: .2, lado: 'i', t: 'Presión del ensayo', v: kPa(I.dp) }, { en: [x * .9, A.yl, .4], corre: .35, lado: 'd', t: 'Suspensión', v: un(I.c, 1, 'g') + ' por litro de filtrado' },
    { en: [x * .75, (A.yk + YC) / 2, .8], corre: .5, lado: 'd', t: 'Torta, se lleva el ' + num(100 * I.torta, 0) + NB + '%', v: un(I.kg * 1000, 0, 'g') + ' de sólido seco' }, { en: [-x * .75, YC - .03, .8], corre: .5, lado: 'i', t: s.tela > 1 && I.e === 'compresible' ? 'Tela usada' : 'Tela', v: 'se lleva el ' + num(100 * (1 - I.torta), 0) + NB + '%' },
    { en: [.02, YC - .8, .06], corre: .5, lado: 'd', t: 'Caudal', v: I.p < 1 ? un(I.q * 1e6, 0, 'mL/s') : 'terminó' }, { en: [-.62, A.yf, 0], corre: .3, lado: 'i', t: 'Filtrado', v: lit(I.V) + ' de ' + lit(I.Vf) }, { en: [2.05, YT + .55, .4], corre: .5, lado: 'd', t: 'Cronómetro', v: seg(I.t) }];
}
const cu = c => `<i class="c" style="background:rgb(${c.map(Math.round)})"></i> `;
export const leyenda = () => `${cu(mezcla(FILTRADO, CARBONATO, .55))}suspensión ${cu(CARBONATO)}torta, ampliada ${cu(FILTRADO)}filtrado`;
export const nombres = {
  celda: () => ['Celda de presión', '440 cm² de tela, con la suspensión a la vista'], suspension: (R, s, q, A) => ['Suspensión', 'Deja ' + un(A.I.c, 1, 'g') + ' de carbonato de calcio por litro de filtrado'],
  torta: (R, s, q, A) => ['Torta', un(A.I.kg * 1000, 0, 'g') + ' de sólido, unos ' + un(A.I.L * 1000, 1, 'mm') + ' con la mitad de agua. Se dibuja ' + AM + ' veces más gruesa'], tela: (R, s, q, A) => ['Tela y su soporte', 'La tela y el arranque se llevan el ' + num(100 * (1 - A.I.torta), 0) + NB + '% de la caída'],
  aire: (R, s, q, A) => ['Aire comprimido', 'El regulador sostiene ' + kPa(A.I.dp) + ' durante todo el ensayo'], probeta: (R, s, q, A) => ['Probeta sobre la balanza', lit(A.I.V) + ' de filtrado. Las marcas van cada medio litro y no están a la escala de la celda'],
  cronometro: (R, s, q, A) => ['Cronómetro', seg(A.I.t) + ' desde que se abrió el aire'], balde: () => ['Suspensión de reserva', 'Se agita para que el sólido no se asiente'], mesa: () => ['Mesa del ensayo', '']
};
export const tiempo = {
  inicial: .6, seg: 14, etiqueta: 'Tiempo del ensayo', boton: 'Filtrar', en: (R, p) => ({ p, e: 'ruth' }), parche: (R, q, s, e) => { Object.assign(q, instante(R, q.p, e)); return null; },
  reloj: (R, q) => { const I = q.V != null ? q : instante(R, q.p, q.e); return [seg(I.t), 'de ' + seg(I.tf)]; },
  momento: (R, q) => { const I = q.V != null ? q : instante(R, q.p, q.e); return I.p >= 1 ? 'El ensayo terminó.' : I.torta < .5 ? 'Todavía manda la tela: el caudal cambia poco.' : 'La torta ya manda, y el caudal cae a medida que crece.'; }
};
