/* La trituradora de mandíbulas de un solo toggle: el eje excéntrico mueve la biela con la mandíbula móvil, el toggle la
   apoya abajo y el tirante con su resorte la devuelve. La placa lateral de adelante es de vidrio. La abertura de descarga
   es la del modelo (Oss) y las piedras van a la escala de la máquina. */
import { T, MAT, caja, barra, malla, azar } from '../piezas3d.js';
import { MM, taller, prisma, cz, cx, tz, pernos, vuelta, plinto, chumacera, polea, correas, enCorrea, rMotor, motorZ, tolva, banda, monton, lleno, geoMat, matGrano, simular, granosSim, lluvia, resorte, plano, px, entre, colorDe, rotulosDe, leyendaDe, nombresDe, tam, kwMot } from './piezas.js';
const XL = window.XL, { un, num, NB } = XL, K = 1 / 47, S = .316, W = 42, PI = Math.PI;
const EX = 48, EY = 204, EC = 1.4, F1 = [1.9, 70];     // el eje excéntrico, su excentricidad y el pie de la mandíbula móvil en reposo
export const firma = R => [R.motor, R.mat.id].join();
// la abertura del lado abierto, en cm: la del modelo, y sin índice de Bond la que da el tamaño del producto
export const abertura = R => R.oss ? R.oss * 2.54 : R.P80 / 1e4;
export function armar(R, st) {
  const Q = taller(K), P = Q.parte, geo = geoMat(R.mat.id), mg = matGrano();
  /* las bases y el bastidor: la placa de atrás, la de adelante de vidrio y las vigas que las unen */
  P('bastidor', plinto(-106, -14, -62, 62, 34), plinto(64, 152, -62, 62, 34)); const lado = [[-86, 34], [138, 34], [138, 124], [106, 150], [82, 186], [16, 186], [6, 204], [-86, 204]], hue = [[-52, 150, 0]];
  P('bastidor', prisma(lado, -53, -45, MM.pintura, [], .8)); const v = prisma(lado, 45, 49, MM.puerta); v.renderOrder = 6; P('bastidor', v); [[-86, 34, 138, 34], [-86, 34, -86, 204], [-86, 204, 6, 204], [6, 204, 16, 186], [16, 186, 82, 186], [82, 186, 106, 150], [106, 150, 138, 124], [138, 124, 138, 34]].forEach(([a, b, c, d]) => P('bastidor', barra([a, b, 48], [c, d, 48], 4.4, MM.pintura)));
  P('bastidor', prisma([[-86, 34], [-20, 34], [-16, 62], [-46, 174], [-46, 204], [-86, 204]], -45, 45, MM.pinturaOsc)); [-28, 0, 28].forEach(z => P('bastidor', prisma([[-98, 34], [-86, 34], [-86, 190], [-92, 190]], z - 3, z + 3, MM.pintura)));
  /* la mandíbula fija, acanalada, con sus cuñas */
  const dado = (g, a, b, s, n = 12) => { const u = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(...u), nx = -s * u[1] / L, ny = s * u[0] / L, q = (p, d) => [p[0] + nx * d, p[1] + ny * d]; g.add(prisma([q(a, .8), q(b, .8), q(b, 7), q(a, 7)], -W, W, MM.desgaste)); for (let i = 0; i < n; i++) { const z = -W + (i + .5) * 2 * W / n, m = barra([...q(a, 1.6), z], [...q(b, 1.6), z], 2.6, MM.filo); m.rotateY(PI / 4); g.add(m); } };
  const f = P('fija'); dado(f, [-30, 173], [-4.4, 70], 1); f.add(prisma([[-37, 170], [-46, 170], [-46, 186], [-33, 186], [-31, 176]], -W, W, MM.fundido));
  /* la biela: cuelga del eje excéntrico y lleva la mandíbula móvil */
  const bi = new T.Group(); P('biela', bi); const b0 = new T.Group(); b0.position.set(-EX, -EY, 0); bi.add(b0); dado(b0, F1, [30, 172], 1);
  b0.add(prisma([[37, 174], [9.4, 70], [9, 58], [30, 56], [38, 66], [40, 82], [62, 160], [73, 196], [64, 226], [44, 230], [28, 222], [30, 190]], -W + 2, W - 2, MM.fundido, [[EX, EY, 13]], 1), cz(26, 2 * W - 2, MM.fundido, EX, EY, 0, 48)); [-1, 1].forEach(s => b0.add(tz([[13, 0], [23, 0], [23, 2.4], [13, 2.4]], MAT.acero, EX, EY, s > 0 ? W - 1.2 : -W - 1.2), pernos(vuelta(8, 19, EX, EY, .3), s * (W + 1.4), 1.5)));
  b0.add(caja(7, 11, 2 * W - 8, MM.desgaste, 36, 75, 0));
  /* el eje con sus chumaceras, el volante y la polea del motor */
  const eje = new T.Group(); eje.position.set(EX, EY, 0); P('eje', eje); eje.add(cz(12, 168, MAT.acero, 0, 0, -14)); const ex = cz(14.5, 2 * W + 6, MM.desgaste, EC, 0, 0); eje.add(ex); const cu = caja(3, 8, 1.4, MAT.amarillo, 7, 0, 70.4); eje.add(cu);
  P('bastidor', chumacera(EX, EY, 60, 13, 18, 14), chumacera(EX, EY, -60, 13, 18, 14), caja(66, 8, 20, MM.pintura, EX, 182, 58), caja(66, 8, 20, MM.pintura, EX, 182, -58), caja(16, 60, 16, MM.pintura, EX + 8, 152, 57), caja(16, 60, 16, MM.pintura, EX + 8, 152, -59));
  const rm = Math.min(30, rMotor(R.motor)), xm = 196 + rm, zp = -89, ym = 34 + rm * 1.13, r2 = entre(rm * .6, 8, 15), vo = polea(EX, EY, zp, 60, 17, { radios: 6, n: 4, h: .05 }), pm = polea(xm, ym, zp, r2, 17, { n: 4 }), mo = motorZ(xm, ym, 0, rm, 1); mo.position.z = zp - rm * .9 - mo.userData.l / 2;
  P('volante', vo, pm, correas([EX, EY], 60, [xm, ym], r2, zp, 16, 4)); P('motor', mo, plinto(xm - rm * 1.3, xm + rm * 1.3, mo.position.z - rm * 1.7, mo.position.z + rm * 1.7, 34));
  /* el toggle, su apoyo, el tirante y el resorte */
  P('bastidor', prisma([[98, 60], [138, 60], [138, 118], [104, 118], [98, 96]], -45, 45, MM.pinturaOsc), caja(7, 14, 78, MM.desgaste, 96, 68, 0)); const tg = caja(1, 5, 76, MM.desgaste, 0, 0, 0), ta = [cz(3.4, 76, MM.desgaste, 0, 0, 0, 20), cz(3.4, 76, MM.desgaste, 92, 68, 0, 20)]; P('toggle', tg, ...ta);
  const ti = malla(new T.CylinderGeometry(2.1, 2.1, 1, 14), MAT.acero), re = new T.Group(); P('toggle', ti, re, caja(5, 26, 24, MM.pintura, 135.5, 50, 0), cx(6.5, 2, MAT.acero, 162, 48, 0, 20), cx(4, 5, MAT.acero, 165.5, 48, 0, 6)); re.add(resorte(23, 5, 1, 6)); re.position.set(138, 48, 0);
  /* la tolva de alimentación */
  const g0 = { x0: -33, x1: 27, z0: -W, z1: W }, gA = { x0: -84, x1: 27, z0: -58, z1: 58, y: 262 }; P('tolva', tolva({ ...g0, y: 187 }, { ...g0, y: 208 }, { vidrio: 1 }), tolva({ ...g0, y: 208 }, gA, { vidrio: 1, g: 2.2 }), barra([-80, 204, -48], [-80, 250, -48], 5, MM.pintura), barra([-80, 204, 48], [-80, 250, 48], 5, MM.pintura));
  const he = lleno(170, geo, mg, { ...g0, y: 208 }, gA, .5, 12), ca = lluvia(10, geo, mg); P('tolva', he, ca);
  /* la banda del producto y el montón, hacia adelante */
  const bd = banda({ a: -56, b: 118, x: 14, y: 32, w: 52, r: 4.4, n: 120, geo, mat: mg }), mt = monton(200, geo, mg, { x: 14, z: 158, rx: 46, rz: 34, y: 0, h: 25, max: 7 }), fin = lluvia(12, geo, mg); P('producto', bd, mt, fin);
  const sims = simular('mand', 4, R, st, () => { }, 420), gs = granosSim(sims, W, S, plano(450, 421.4, S, 0, 70), geo, mg, 60, (q, r) => q[1] > 204 - r || (q[1] > 150 && (q[0] < -30 + r || q[0] > 32 - r))); P('carga', gs);
  const A = { G: Q.G, Q, p: { ent: { en: Q.en(-60, 246, 54), lado: 'i', corre: .5 }, sal: { en: Q.en(4, 34, 100), lado: 'i', corre: 1.6 }, cam: { en: Q.en(-26, 140, W), lado: 'i', corre: 1.7 }, mot: { en: Q.en(xm + rm, ym + rm, mo.position.z + rm), lado: 'd', corre: .2 }, motA: { en: Q.en(xm + rm * .6, ym + rm * .5, mo.position.z - rm), lado: 'i', corre: .9 }, camA: { en: Q.en(-60, 160, -54), lado: 'd', corre: .8 }, boca: { en: Q.en(10, 200, W), lado: 'd', corre: 1.9 }, cap: { en: Q.en(26, 256, 50), lado: 'd', corre: .8 }, tra: { en: Q.en(...enCorrea([EX, EY], 60, [xm, ym], r2), zp), lado: 'v', corre: .8 }, abre: { en: Q.en(-1, 70, W), lado: 'd', corre: 3 }, exc: { en: Q.en(EX, EY, 70), lado: 'd', corre: 1.2 }, tog: { en: Q.en(66, 70, 38), lado: 'd', corre: 2 } } };
  A.poner = (R, st, q, e) => {
    const rF = entre(px(R.F80, S), 6, 27), rP = entre(px(R.P80, S), 2.4, 14), C = colorDe(R, e), rf = rF * S, rp = rP * S, ab = entre(abertura(R) / S, 9, 62);
    simular('mand', 4, R, st, a => { const g = a.geo; g.amp = Math.min(12, ab * .5); g.xr1 = g.xl1 + ab - g.amp; g.xr0 = 545; a.feedR = () => rF; a.prodR = () => rP; }); gs.userData.sim.poner({ color: C, rF, rP });
    he.userData.monton.poner({ r: rf, color: C(0) }); ca.userData.lluvia.poner({ r: rf, color: C(0), v: .6, n: entre(6 / rf, .3, 1), desde: i => [-3 + 22 * (azar(i, 5.1) - .5), 210, 56 * (azar(i, 6.3) - .5)], hasta: i => [-3 + 22 * (azar(i, 5.1) - .5), 188, 56 * (azar(i, 6.3) - .5)] });
    fin.userData.lluvia.poner({ r: rp, color: C(1), v: .9, n: entre(3 / rp, .4, 1), desde: i => [14 + 36 * (azar(i, 5.9) - .5), 34, 121], hasta: i => [14 + 36 * (azar(i, 5.9) - .5), 18, 146 + 8 * azar(i, 2.7)] }); bd.userData.banda.poner({ r: rp, color: C(1), u0: .3, v: 15 }); mt.userData.monton.poner({ r: rp, color: C(1) }); A.gira();
  };
  // la biela: el centro sigue la excéntrica y el pie de la mandíbula, la abertura de la simulación
  A.gira = () => {
    const s = sims[0], j = s.jaw(s.t), t = 5.5 * s.t, cxE = EX + EC * Math.sin(t), cyE = EY + EC * Math.cos(t), X = (j.x1 - 450) * S, bx = F1[0] - EX, by = F1[1] - EY, L = Math.hypot(bx, by), a = Math.acos(entre((X - cxE) / L, -1, 1)), th = -a - Math.atan2(by, bx); bi.position.set(cxE, cyE, 0); bi.rotation.z = th; eje.rotation.z = -t; vo.rotation.z = -t; pm.rotation.z = -t * 60 / r2;
    const de = (x, y) => [cxE + (x - EX) * Math.cos(th) - (y - EY) * Math.sin(th), cyE + (x - EX) * Math.sin(th) + (y - EY) * Math.cos(th)], p = de(41, 75.5), d = [92 - p[0], 68 - p[1]], D = Math.hypot(...d); tg.scale.x = D; tg.position.set((p[0] + 92) / 2, (p[1] + 68) / 2, 0); tg.rotation.z = Math.atan2(d[1], d[0]); ta[0].position.set(p[0], p[1], 0);
    const h = de(26, 58), k = [165 - h[0], 48 - h[1]], H = Math.hypot(...k); ti.scale.y = H; ti.position.set((165 + h[0]) / 2, (48 + h[1]) / 2, 0); ti.rotation.z = Math.atan2(k[1], k[0]) - PI / 2;
  };
  A.mover = dt => { if (dt > 0) sims.forEach(a => { const t = a.t; a.step(dt); if (a !== sims[0]) a.t = sims[0].t; }); A.gira(); gs.userData.sim.mover(); [ca, fin].forEach(m => m.userData.lluvia.mover(dt)); bd.userData.banda.mover(dt); };
  return A;
}
export const alt = 'La trituradora de mandíbulas en tres dimensiones, con la placa lateral de vidrio: la tolva, la mandíbula fija, la biela con la móvil, el eje excéntrico con su volante, el toggle, la banda del producto y el motor.';
export const focos = {
  todo: { dir: [-.3, .24, 1], margen: { x: 1.08, y: 1.04 } }, dentro: { partes: ['fija', 'biela', 'toggle', 'tolva', 'producto'], dir: [-.25, .2, 1], margen: { x: 1.1, y: 1 } }, atras: { partes: ['motor', 'volante', 'bastidor'], dir: [.75, .42, -1], margen: { x: 1.15, y: 1.1 } }
};
export const escenas = { maquina: 'todo', seleccion: 'todo', bond: 'dentro', motor: 'atras', calor: 'todo' };
export const irA = { motor: 'motor', volante: 'motor', biela: 'maquina', fija: 'maquina', eje: 'maquina', toggle: 'maquina', tolva: 'seleccion', producto: 'calor' };
export function rotulos(f, R, st, q, A, e) {
  if (e !== 'maquina') return rotulosDe(e, R, st, A.p);
  return [{ ...A.p.ent, t: 'Alimentación, F₈₀', v: tam(R.F80) }, { ...A.p.exc, t: 'Eje excéntrico', v: 'mueve la biela' }, { ...A.p.cam, t: 'Entre las mandíbulas', v: R.mill.mech.toLowerCase() }, R.oss ? { ...A.p.abre, t: 'Abertura de descarga, O<sub>SS</sub>', v: un(R.oss * 25.4, 0, 'mm') } : { ...A.p.abre, t: 'Abertura de descarga', v: 'fija el producto' }, { ...A.p.sal, t: 'Producto, P₈₀', v: tam(R.P80) }, { ...A.p.mot, t: 'Motor', v: kwMot(R.motor) }];
}
const fuera = R => { const a = px(R.P80, S), b = px(R.F80, S); return a < 2.4 ? '; producto ampliado' : b > 27 ? '; piedras hasta de ' + num(27 * 2 * S, 0) + NB + 'cm' : b < 6 ? '; alimentación ampliada' : ''; };
export const leyenda = (R, st, f, q, e) => leyendaDe(e, 'Mandíbula en cámara lenta' + fuera(R));
export const nombres = {
  ...nombresDe, fija: () => ['Mandíbula fija', 'La cara contra la que se aprieta la piedra; se cambia cuando se gasta'], biela: () => ['Biela con la mandíbula móvil', 'Se acerca a la fija, parte la piedra y se aleja para que baje'], eje: () => ['Eje excéntrico', 'Mueve en un círculo pequeño la parte de arriba de la biela'],
  toggle: () => ['Toggle, tirante y resorte', 'El toggle apoya la biela por abajo; el resorte la hala hacia atrás'], volante: () => ['Volante', 'Guarda energía mientras la cámara se abre y la devuelve cuando aprieta la piedra'], bastidor: () => ['Bastidor', 'Resiste la fuerza con que se aprieta la roca; la placa de adelante es de vidrio'], carga: R => ['Material', R.mat.name]
};
