/* El molino de martillos: rotor en voladizo con cuatro filas de martillos, blindaje, criba y tolva de descarga. La tapa de
   adelante es de vidrio. La alimentación, el producto y los agujeros de la criba van con los tamaños del resultado. */
import { T, MAT, caja, cil, granos, azar } from '../piezas3d.js';
import { MM, taller, prisma, sector, cz, tz, pernos, vuelta, plinto, chumacera, polea, correas, enCorrea, rMotor, motorZ, tolva, banda, monton, lleno, geoMat, matGrano, colorMat, simular, granosSim, lluvia, criba, plano, px, entre, colorDe, rotulosDe, leyendaDe, nombresDe, tam, kwMot } from './piezas.js';
const XL = window.XL, { un, num, NB } = XL, K = 1 / 34, S = .194, YC = 106, RC = 40, W = 26, PI = Math.PI;
export const firma = R => [R.motor, R.mat.id].join();
export function armar(R, st) {
  const Q = taller(K), P = Q.parte, geo = geoMat(R.mat.id), mg = matGrano();
  /* la base, los apoyos de la carcasa y la tolva de descarga */
  P('bastidor', plinto(-70, 70, -34, -14, 10), plinto(-70, 70, 14, 34, 10));
  [-1, 1].forEach(s => { [-23, 23].forEach(z => P('bastidor', prisma([[s * 66, 12], [s * 50, 12], [s * 43.5, YC - 12], [s * 43.5, YC + 10], [s * 52, YC + 10], [s * 56, YC - 10]], z - 4, z + 4, MM.pintura), caja(22, 3, 14, MM.pintura, s * 58, 11.5, z))); P('bastidor', caja(7, 8, 42, MM.pintura, s * 50, YC - 6, 0)); });
  P('descarga', tolva({ x0: -11, x1: 11, z0: -13, z1: 13, y: 38 }, { x0: -37, x1: 37, z0: -27, z1: 27, y: 58 }, { vidrio: 1, mat: MM.interior }), tolva({ x0: -37, x1: 37, z0: -27, z1: 27, y: 58 }, { x0: -38, x1: 38, z0: -27, z1: 27, y: YC - 25 }, { vidrio: 1, mat: MM.interior }));
  /* la carcasa: el anillo con su blindaje, el fondo y la tapa de vidrio con sus pernos */
  const ab = [.53 * PI, .74 * PI];
  P('carcasa', sector(RC + .4, RC + 3.4, -.18 * PI, ab[0], -W - 2, W + 2, MM.pintura, 0, YC), sector(RC + .4, RC + 3.4, ab[1], 1.18 * PI, -W - 2, W + 2, MM.pintura, 0, YC));
  const bl = granos(26, new T.CylinderGeometry(1.5, 1.5, 2 * W, 3), MM.desgaste); for (let i = 0; i < 26; i++) { const a = (i < 19 ? -.16 + .66 * i / 18 : .77 + .37 * (i - 19) / 6) * PI; bl.userData.poner(i, (RC + .4) * Math.cos(a), YC + (RC + .4) * Math.sin(a), 0, 1, PI / 2, 0, 0); } bl.userData.listo(); P('carcasa', bl);
  P('carcasa', tz([[8, -W - 5], [RC + 7, -W - 5], [RC + 7, -W - 2], [8, -W - 2], [8, -W - 5]], MM.pinturaOsc, 0, YC), tz([[8, -W - 2], [RC, -W - 2], [RC, -W - 1.2], [8, -W - 1.2]], MM.interior, 0, YC));
  P('carcasa', tz([[RC + .4, W + 1], [RC + 7, W + 1], [RC + 7, W + 3.4], [RC + .4, W + 3.4], [RC + .4, W + 1]], MM.pintura, 0, YC), pernos(vuelta(18, RC + 5, 0, YC, .17), W + 4.2, 1.3), pernos(vuelta(18, RC + 5, 0, YC, .17), -W - 5.6, 1.3)); const tapa = cz(RC + 1, .8, MM.puerta, 0, YC, W + 2.6, 64); tapa.renderOrder = 6; P('carcasa', tapa);
  const cr = criba(RC + .8, 1.18 * PI, 1.82 * PI, -W, W, 0, YC, 4); P('criba', cr); [-W, W].forEach(z => P('criba', sector(RC + .2, RC + 2.4, 1.18 * PI, 1.82 * PI, z - .9, z + .9, MM.desgaste, 0, YC)));
  /* la garganta y la tolva de alimentación, con el material adentro */
  const g0 = { x0: -30, x1: -3, z0: -W, z1: W }, gA = { x0: -62, x1: 24, z0: -36, z1: 36, y: YC + 82 }; P('tolva', tolva({ ...g0, y: YC + 31 }, { ...g0, y: YC + 50 }, { vidrio: 1 }), tolva({ ...g0, y: YC + 50 }, gA, { vidrio: 1 }));
  P('tolva', caja(4, 40, 4, MM.pintura, 16, YC + 50, -30));
  const he = lleno(210, geo, mg, { ...g0, y: YC + 50 }, gA, .55, 9), ca = lluvia(16, geo, mg); P('tolva', he, ca);
  /* el rotor: el eje, los discos con sus pasadores y los martillos */
  const rot = new T.Group(); rot.position.y = YC; P('rotor', rot); rot.add(cz(5.5, 118, MAT.acero, 0, 0, -34), cz(8.5, 2 * W - 3, MM.rotor, 0, 0, 0), cz(8, 3, MAT.acero, 0, 0, W - .5, 6));
  for (let i = 0; i < 6; i++) rot.add(tz([[5, -.8], [18, -.8], [18, .8], [5, .8]], MM.rotor, 0, 0, -W + 4 + i * 8.8));
  for (let h = 0; h < 4; h++) { const a = h * PI / 2; rot.add(cz(1.5, 2 * W - 5, MAT.acero, 15 * Math.cos(a), 15 * Math.sin(a), 0, 14)); for (let i = 0; i < 5; i++) { const b = caja(19, 6, 3.6, MM.desgaste, 22.6 * Math.cos(a), 22.6 * Math.sin(a), -W + 8.4 + i * 8.8); b.rotation.z = a; const f = caja(1.6, 6.4, 3.8, MM.filo, 31.6 * Math.cos(a), 31.6 * Math.sin(a), -W + 8.4 + i * 8.8); f.rotation.z = a; rot.add(b, f); } }
  /* la transmisión: pedestal con dos chumaceras, poleas, correas y el motor a su tamaño */
  P('bastidor', plinto(-26, 26, -100, -40, 10), prisma([[-22, 10], [22, 10], [15, YC - 13], [-15, YC - 13]], -92, -42, MM.pinturaOsc, [], 1)); [-48, -84].forEach(z => P('bastidor', chumacera(0, YC, z, 6.4, 13, 9)));
  const rm = rMotor(R.motor), xm = 74 + rm, ym = 10 + rm * 1.13, zp = -103, r1 = 17, r2 = entre(rm * .55, 7, 15), po = polea(0, YC, zp, r1, 12, { radios: 0 }), pm = polea(xm, ym, zp, r2, 12, {}); const mo = motorZ(xm, ym, 0, rm, -1); mo.position.z = zp + rm * .9 + mo.userData.l / 2;
  P('transmision', po, pm, correas([0, YC], r1, [xm, ym], r2, zp, 11)); P('motor', mo, plinto(xm - rm * 1.2, xm + rm * 1.2, mo.position.z - rm * 1.6, mo.position.z + rm * 1.6, 10));
  /* la descarga: la banda y el montón */
  const bd = banda({ eje: 'x', a: 26, b: -120, y: 30, w: 24, r: 3.6, n: 120, geo, mat: mg }), mt = monton(170, geo, mg, { x: -142, z: 0, rx: 25, rz: 24, y: 0, h: 17, max: 3 }), ll = lluvia(70, geo, mg), fin = lluvia(18, geo, mg); P('producto', bd, mt, ll, fin);
  /* las simulaciones del golpe, una por tajada del fondo */
  const sims = simular('mart', 4, R, st, () => {}), gs = granosSim(sims, W - 1, S, plano(450, 249, S, 0, YC), geo, mg); P('carga', gs);
  const A = { G: Q.G, Q, rm, p: { ent: { en: Q.en(-52, YC + 74, 36), lado: 'i', corre: 1.2 }, sal: { en: Q.en(-100, 32, 8), lado: 'i', corre: 1.2 }, cam: { en: Q.en(-30, YC + 6, W), lado: 'i', corre: 1.1 }, mot: { en: Q.en(xm + rm * .75, ym + rm * .75, mo.position.z + rm), lado: 'd', corre: .3 }, motA: { en: Q.en(xm, ym + rm * 1.3, mo.position.z), lado: 'i', corre: 1.6 }, boca: { en: Q.en(-4, YC + 46, W), lado: 'd', corre: 1.1 }, cap: { en: Q.en(18, YC + 78, 36), lado: 'd', corre: .7 }, tra: { en: Q.en(...enCorrea([0, YC], r1, [xm, ym], r2), zp), lado: 'd', corre: 1.2 }, criba: { en: Q.en(28, YC - 29, W), lado: 'd', corre: 1 }, rotor: { en: Q.en(22, YC + 10, W), lado: 'd', corre: 1.4 } } };
  A.poner = (R, st, q, e) => {
    const rF = entre(px(R.F80, S), 4.5, 17), rP = entre(px(R.P80, S), 1.5, 9), C = colorDe(R, e), rf = rF * S, rp = rP * S; A.k = rp * 2e4 / R.P80; A.kF = rf * 2e4 / R.F80;
    simular('mart', 4, R, st, a => { a.feedR = () => rF; a.prodR = () => rP; a.geo.hole = entre(rP * 1.5, 2.6, 13); }); cr.userData.paso(entre(rp * 5.6, 3, 14)); gs.userData.sim.poner({ color: C, rF, rP });
    he.userData.monton.poner({ r: rf, color: C(0) }); ca.userData.lluvia.poner({ r: rf, color: C(0), v: 1.1, desde: i => [-16 + 16 * (azar(i, 5.1) - .5), YC + 52, 34 * (azar(i, 6.3) - .5)], hasta: i => [-16 + 18 * (azar(i, 5.1) - .5), YC + 38, 36 * (azar(i, 6.3) - .5)] });
    const an = i => (1.24 + .52 * azar(i, 4.7)) * PI; ll.userData.lluvia.poner({ r: rp, color: C(1), v: 1.3, desde: i => [(RC + 2) * Math.cos(an(i)), YC + (RC + 2) * Math.sin(an(i)), 44 * (azar(i, 7.3) - .5)], hasta: i => [18 * (azar(i, 5.9) - .5), 31, 18 * (azar(i, 7.3) - .5)] });
    fin.userData.lluvia.poner({ r: rp, color: C(1), v: 1.2, desde: i => [-122, 30, 16 * (azar(i, 5.9) - .5)], hasta: i => [-136 - 8 * azar(i, 2.7), 12, 16 * (azar(i, 5.9) - .5)] }); bd.userData.banda.poner({ r: rp, color: C(1), u0: .22, v: 16 }); mt.userData.monton.poner({ r: rp, color: C(1) }); A.gira();
  };
  A.gira = () => { const a = sims[0].ang; rot.rotation.z = -a; po.rotation.z = -a; pm.rotation.z = -a * r1 / r2; };
  A.mover = dt => { if (dt > 0) sims.forEach(a => { a.ang = sims[0].ang - (a === sims[0] ? 0 : 11 * Math.min(dt, 1 / 30)); a.step(dt); }); A.gira(); gs.userData.sim.mover(); [ca, ll, fin].forEach(m => m.userData.lluvia.mover(dt)); bd.userData.banda.mover(dt); };
  return A;
}
export const alt = 'El molino de martillos en tres dimensiones, con la tapa de adelante de vidrio: la tolva, el rotor con sus martillos, la criba, la banda del producto y el motor.';
const INT = ['carcasa', 'rotor', 'criba', 'tolva'];
export const focos = {
  todo: { dir: [-.42, .3, 1], margen: { x: 1.12, y: 1.06 } }, dentro: { partes: INT, dir: [-.3, .2, 1], margen: { x: 1.25, y: 1.06 } }, atras: { partes: ['motor', 'transmision', 'bastidor', 'carcasa'], dir: [1, .42, -.62], margen: { x: 1.2, y: 1.12 } }
};
export const escenas = { maquina: 'todo', seleccion: 'todo', bond: 'dentro', motor: 'atras', calor: 'todo' };
export const irA = { motor: 'motor', transmision: 'motor', rotor: 'maquina', criba: 'maquina', carcasa: 'maquina', tolva: 'seleccion', producto: 'calor' };
export function rotulos(f, R, st, q, A, e) {
  if (e !== 'maquina') return rotulosDe(e, R, st, A.p);
  return [{ ...A.p.ent, t: 'Alimentación, F₈₀', v: tam(R.F80) }, { ...A.p.rotor, t: 'Martillos', v: R.mill.mech.toLowerCase() }, { ...A.p.criba, t: 'Criba', v: 'retiene lo más grueso' }, { ...A.p.sal, t: 'Producto, P₈₀', v: tam(R.P80) }, R.motor > 30 && { ...A.p.mot, t: 'Motor', v: kwMot(R.motor) }];
}
export const leyenda = (R, st, f, q, e) => leyendaDe(e, 'Rotor en cámara lenta' + (px(R.P80, S) < 1.5 ? '; producto ampliado ' + num(1.5 / px(R.P80, S), 0) + NB + 'veces' : ''));
export const nombres = {
  ...nombresDe, rotor: () => ['Rotor con sus martillos', 'Golpea las partículas y las lanza contra la carcasa'], carcasa: () => ['Carcasa', 'La pared contra la que chocan las partículas; la tapa de adelante es de vidrio'], criba: R => ['Criba perforada', 'Deja salir lo que cabe por sus agujeros: P₈₀ de ' + tam(R.P80)], descarga: () => ['Descarga', 'Recoge lo que pasa la criba'],
  transmision: () => ['Poleas y correas', 'Llevan la potencia del motor al eje del rotor'], bastidor: () => ['Apoyos', 'Sostienen la carcasa y las chumaceras del eje'], carga: R => ['Material', R.mat.name]
};
