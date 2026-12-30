/* El molino de discos de un solo rotor: el material baja por el tubo, entra por el ojo del disco fijo, que va en la puerta,
   y avanza hacia el borde entre las dos caras ranuradas. La puerta es de vidrio para ver la cara que gira. */
import { T, MAT, caja, cil, barra, malla, azar } from '../piezas3d.js';
import { MM, taller, prisma, sector, cz, cx, tz, pernos, vuelta, plinto, chumacera, polea, correas, enCorrea, resorte, rMotor, motorZ, tolva, monton, lleno, geoMat, matGrano, simular, granosSim, lluvia, plano, px, entre, colorDe, rotulosDe, leyendaDe, nombresDe, tam, kwMot, gr } from './piezas.js';
const XL = window.XL, { un, num, NB } = XL, K = 1 / 30, S = 30 / 210.7, YC = 104, RD = 30, PI = Math.PI;
export const firma = R => [R.motor, R.mat.id].join();
export function armar(R, st) {
  const Q = taller(K), P = Q.parte, geo = geoMat(R.mat.id), mg = matGrano();
  /* la base y la carcasa: el techo curvo, los costados y el chute de abajo */
  P('bastidor', plinto(-52, 52, -30, 30, 9), plinto(-22, 22, -98, -30, 9));
  P('carcasa', prisma([...Array.from({ length: 25 }, (_, i) => [38 * Math.cos(PI * i / 24), YC + 38 * Math.sin(PI * i / 24)]), [-38, YC - 26], [-15, YC - 52], [15, YC - 52], [38, YC - 26]], -18, -15, MM.pinturaOsc, [[0, YC, 7]]), sector(35.5, 38, 0, PI, -15, 3, MM.pintura, 0, YC));
  [-1, 1].forEach(s => P('carcasa', prisma([[s * 35.5, YC], [s * 38, YC], [s * 38, YC - 27], [s * 35.5, YC - 26]], -15, 3, MM.pintura), prisma([[s * 35.5, YC - 26], [s * 38, YC - 27], [s * 15.5, YC - 53], [s * 13, YC - 52]], -15, 3, MM.pintura), prisma([[s * 13, YC - 52], [s * 15.5, YC - 53], [s * 15.5, YC - 60], [s * 13, YC - 60]], -15, 3, MM.pintura), prisma([[s * 38, YC - 18], [s * 44, YC - 18], [s * 50, 9], [s * 41, 9]], -13, -3, MM.pintura), caja(16, 2, 16, MM.pintura, s * 45, 10, -8)));
  P('carcasa', tz([[7, -15], [35, -15], [35, -14.2], [7, -14.2]], MM.interior, 0, YC));
  /* la puerta de vidrio con su marco, sus orejas y las cuatro varillas con resorte */
  const vd = prisma([...Array.from({ length: 25 }, (_, i) => [37 * Math.cos(PI * i / 24), YC + 37 * Math.sin(PI * i / 24)]), [-37, YC - 26], [-14, YC - 52], [14, YC - 52], [37, YC - 26]], 4, 5, MM.puerta, [[0, YC, 9]]); vd.renderOrder = 6; P('puerta', vd, sector(35.5, 40, 0, PI, 3.4, 7, MM.fundido, 0, YC));
  [-1, 1].forEach(s => P('puerta', prisma([[s * 35.5, YC], [s * 40, YC], [s * 40, YC - 28], [s * 35.5, YC - 26]], 3.4, 7, MM.fundido), prisma([[s * 35.5, YC - 26], [s * 40, YC - 28], [s * 16, YC - 55], [s * 13, YC - 52]], 3.4, 7, MM.fundido))); P('puerta', caja(32, 4, 3.6, MM.fundido, 0, YC - 53.5, 5.2));
  P('puerta', tz([[8.4, 2], [13, 2], [13, 8], [8.4, 8], [8.4, 2]], MM.fundido, 0, YC), pernos(vuelta(8, 11, 0, YC, .39), 8.5, 1)); [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([s, k]) => { const x = s * (k > 0 ? 33 : 41.5), y = YC + (k > 0 ? 28 : -20); P('puerta', caja(9, 9, 3.6, MM.fundido, x, y, 5.2), caja(9, 9, 3.6, MM.pintura, x, y, -6), cz(1.3, 34, MAT.acero, x, y, 10, 14), cz(3.6, 1, MAT.acero, x, y, 8, 20), cz(3.6, 1, MAT.acero, x, y, 21, 20), cz(2.6, 2.4, MAT.acero, x, y, 23, 6)); const m = resorte(12, 2.9, .5, 6); m.rotation.y = -PI / 2; m.position.set(x, y, 8.6); P('puerta', m); });
  /* el rotor con su cara ranurada, el eje, sus chumaceras y la transmisión */
  const rot = new T.Group(); rot.position.y = YC; P('rotor', rot); rot.add(tz([[5, -9], [RD, -9], [RD, -2.4], [5, -2.4]], MM.rotor), tz([[RD - 1.2, -2.4], [RD, -2.4], [RD, -1.2], [RD - 1.2, -1.2], [RD - 1.2, -2.4]], MM.desgaste), cz(10, 4, MM.fundido, 0, 0, -11), cz(4.5, 104, MAT.acero, 0, 0, -61), cz(4.4, 1.6, MAT.acero, 0, 0, -1.8, 6));
  const cr = new T.Shape(), za = r => .62 * Math.pow((r - 8) / 22, .8), an = (r, d) => { const a = za(r) + d / r; return new T.Vector2(r * Math.cos(a), r * Math.sin(a)); }; for (let i = 0; i <= 12; i++) { const p = an(9 + 19.6 * i / 12, -.65); i ? cr.lineTo(p.x, p.y) : cr.moveTo(p.x, p.y); } for (let i = 12; i >= 0; i--) { const p = an(9 + 19.6 * i / 12, .65); cr.lineTo(p.x, p.y); } const cg = new T.ExtrudeGeometry(cr, { depth: 1.2, bevelEnabled: false });
  for (let i = 0; i < 24; i++) { const m = malla(cg, i ? MM.filo : MAT.amarillo, 0, 0, -2.4); m.rotation.z = i / 24 * 2 * PI; rot.add(m); }
  P('bastidor', prisma([[-18, 9], [18, 9], [12, YC - 12], [-12, YC - 12]], -88, -34, MM.pinturaOsc, [], 1)); [-42, -80].forEach(z => P('bastidor', chumacera(0, YC, z, 5.6, 12, 9)));
  const rm = Math.min(28, rMotor(R.motor)), xm = 58 + rm, ym = 9 + rm * 1.13, zp = -100, r1 = 19, r2 = entre(rm * .55, 6, 12), po = polea(0, YC, zp, r1, 11, { radios: 5 }), pm = polea(xm, ym, zp, r2, 11), mo = motorZ(xm, ym, 0, rm, -1); mo.position.z = zp + rm * .9 + mo.userData.l / 2;
  P('transmision', po, pm, correas([0, YC], r1, [xm, ym], r2, zp, 10)); P('motor', mo, plinto(xm - rm * 1.3, xm + rm * 1.3, mo.position.z - rm * 1.7, mo.position.z + rm * 1.7, 9));
  /* la alimentación: la tolva, la compuerta y el tubo con su codo hasta el ojo */
  const zt = 21, g0 = { x0: -7, x1: 7, z0: zt - 7, z1: zt + 7, y: YC + 56 }, gA = { x0: -26, x1: 26, z0: zt - 20, z1: zt + 20, y: YC + 90 }, cv = new T.CatmullRomCurve3([[0, YC, 7], [0, YC, 13], [0, YC + 2.2, 18.8], [0, YC + 8, zt], [0, YC + 14, zt]].map(p => new T.Vector3(...p))), codo = malla(new T.TubeGeometry(cv, 30, 7.4, 26), MAT.lamina); P('tubo', codo, cil(7.4, 36, MAT.lamina, 0, YC + 32, zt, 30), cil(10, 2.4, MAT.acero, 0, YC + 14.5, zt, 30), cil(10, 2.4, MAT.acero, 0, YC + 50, zt, 30));
  P('tolva', caja(20, 3, 20, MM.fundido, 0, YC + 54, zt), varillaX(zt), tolva(g0, gA, { vidrio: 1, g: 1.3 }), barra([-9, YC + 53, zt - 8], [-22, YC + 33, 0], 3, MM.pintura), barra([9, YC + 53, zt - 8], [22, YC + 33, 0], 3, MM.pintura));
  const he = lleno(230, geo, mg, g0, gA, .62, 7); P('tolva', he);
  /* el recipiente del producto, de frente de vidrio */
  const c0 = { x0: -24, x1: 24, z0: -24, z1: 14, y: 9.5 }; P('producto', tolva(c0, { ...c0, y: 42 }, { vidrio: 1, pie: 1, g: 1.6 })); const mt = monton(420, geo, mg, { x: 0, z: -5, rx: 22, rz: 17.4, y: 9.8, h: 22, max: 2 }), ll = lluvia(150, geo, mg), nivel = monton(260, geo, mg, { x: 0, z: -5, rx: 23.4, rz: 18.4, y: 9.8, h: 9, max: 2, caja: 1 }); P('producto', mt, ll, nivel);
  const sims = simular('disc', 5, R, st, () => { }, 420), gs = granosSim(sims, 1.2, S, plano(450, 245, S, 0, YC), geo, mg, 60); gs.position.z = .6; P('carga', gs);
  const zm = mo.position.z, A = { G: Q.G, Q, p: { ent: { en: Q.en(-20, YC + 82, zt + 16), lado: 'i', corre: 1.1 }, sal: { en: Q.en(-24, 30, 14), lado: 'i', corre: .9 }, cam: { en: Q.en(-19, YC - 12, 1), lado: 'i', corre: 1.7 }, mot: { en: Q.en(xm + rm * .75, ym + rm * .75, zm + rm), lado: 'd', corre: .3 }, motA: { en: Q.en(xm, ym + rm * 1.3, zm), lado: 'i', corre: 1.4 }, camA: { en: Q.en(30, YC + 24, -10), lado: 'i', corre: 1.8 }, boca: { en: Q.en(6, YC + 6, 14), lado: 'd', corre: 2.2 }, cap: { en: Q.en(22, YC + 84, zt + 16), lado: 'd', corre: .7 }, tra: { en: Q.en(...enCorrea([0, YC], r1, [xm, ym], r2), zp), lado: 'd', corre: 1.2 }, res: { en: Q.en(41.5, YC - 20, 16), lado: 'd', corre: .9 } } };
  A.poner = (R, st, q, e) => {
    const C = colorDe(R, e), rf = entre(R.F80 / 2e4, .55, 1.4), rp = entre(R.P80 / 2e4, .24, .5); simular('disc', 5, R, st, () => { }); gs.userData.sim.poner({ color: C, rF: 7, rP: 1.4 });
    he.userData.monton.poner({ r: rf, color: C(0) }); mt.userData.monton.poner({ r: rp, color: C(1) }); nivel.userData.monton.poner({ r: rp, color: C(1) });
    const a = i => (1.06 + .88 * azar(i, 4.7)) * PI; ll.userData.lluvia.poner({ r: rp, color: C(1), v: 1.1, desde: i => [31.5 * Math.cos(a(i)), YC + 31.5 * Math.sin(a(i)), -1 + 2 * azar(i, 7.3)], hasta: i => [14 * Math.cos(a(i)), 30, -3 + 5 * azar(i, 7.3)] }); A.gira();
  };
  A.gira = () => { const a = sims[0].ang; rot.rotation.z = -a; po.rotation.z = -a; pm.rotation.z = -a * r1 / r2; };
  A.mover = dt => { if (dt > 0) sims.forEach(a => { a.step(dt); a.ang = sims[0].ang; }); A.gira(); gs.userData.sim.mover(); ll.userData.lluvia.mover(dt); };
  return A;
}
// la varilla con que se mueve la compuerta
const varillaX = z => { const g = new T.Group(); g.add(cx(.8, 14, MAT.acero, 16, YC + 54, z, 12), cx(1.7, 5, MM.lona, 25, YC + 54, z, 16)); return g; };
export const alt = 'El molino de discos en tres dimensiones, con la puerta de vidrio: la tolva, el tubo que entra por el ojo del disco fijo, la cara ranurada del rotor, los resortes de la puerta, el recipiente del producto y el motor.';
export const focos = {
  todo: { dir: [-.4, .2, 1], margen: { x: 1.1, y: 1.05 } }, dentro: { partes: ['carcasa', 'puerta', 'rotor', 'producto'], dir: [-.3, .1, 1], margen: { x: 1.2, y: 1.06 } }, atras: { partes: ['motor', 'transmision', 'bastidor', 'carcasa', 'tolva'], dir: [1, .4, -.62], margen: { x: 1.1, y: 1.04 } }
};
export const escenas = { maquina: 'todo', seleccion: 'todo', bond: 'dentro', motor: 'atras', calor: 'dentro' };
export const irA = { motor: 'motor', transmision: 'motor', rotor: 'maquina', puerta: 'maquina', carcasa: 'maquina', tolva: 'seleccion', tubo: 'seleccion', producto: 'calor' };
export function rotulos(f, R, st, q, A, e) {
  const p = A.p; if (f === 'dentro') { const Q = A.Q; return rotulosDe(e, R, st, { ...p, ent: { en: Q.en(4, YC, 14), lado: 'd', corre: 1.9 }, boca: { en: Q.en(22, YC - 13, 1), lado: 'd', corre: 1.2 }, cap: { en: Q.en(-20, YC + 12, 1), lado: 'i', corre: 1.2 } }); }
  if (e !== 'maquina') return rotulosDe(e, R, st, p);
  return [{ ...p.ent, t: 'Alimentación, F₈₀', v: tam(R.F80) }, { ...p.cam, t: 'Entre los discos', v: R.mill.mech.toLowerCase() }, { ...p.res, t: 'Resortes de la puerta', v: 'ceden si entra algo duro' }, { ...p.boca, t: 'Ojo del disco fijo', v: 'entrada del material' }, { ...p.sal, t: 'Producto, P₈₀', v: tam(R.P80) }, { ...p.mot, t: 'Motor', v: kwMot(R.motor) }];
}
export const leyenda = (R, st, f, q, e) => leyendaDe(e, 'Rotor unas diez veces más lento; granos ampliados');
export const nombres = {
  ...nombresDe, tubo: () => ['Tubo de entrada', 'Lleva el material al centro del disco fijo'], rotor: R => ['Cara ranurada del rotor', 'Sus ranuras cizallan el material y lo llevan al borde; sale a ' + gr(R.Tout)], puerta: () => ['Puerta con el disco fijo', 'Los resortes fijan la luz y la dejan abrir si entra algo que no se muele'], carcasa: () => ['Carcasa', 'Recoge lo que sale por el borde de los discos'],
  transmision: () => ['Poleas y correas', 'Llevan la potencia del motor al eje'], bastidor: () => ['Apoyos', 'Sostienen la carcasa y las chumaceras del eje'], carga: R => ['Material', R.mat.name]
};
