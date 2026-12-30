/* La trituradora de rodillos dobles: dos rodillos lisos que giran el uno hacia el otro y arrastran el material hacia la luz.
   El de la derecha flota sobre una guía, contra sus resortes. La luz sigue el tamaño del producto. La tapa es de vidrio. */
import { T, MAT, caja, barra, varilla, azar } from '../piezas3d.js';
import { MM, taller, prisma, cz, cx, tz, pernos, vuelta, plinto, chumacera, polea, correas, enCorrea, rMotor, motorZ, tolva, banda, monton, lleno, geoMat, matGrano, simular, granosSim, lluvia, resorte, plano, px, entre, colorDe, rotulosDe, leyendaDe, nombresDe, tam, kwMot } from './piezas.js';
const XL = window.XL, { un, num, NB } = XL, K = 1 / 36, S = .18, YC = 100, RR = 30, W = 20, PI = Math.PI;
export const firma = R => [R.motor, R.mat.id].join();
export function armar(R, st) {
  const Q = taller(K), P = Q.parte, geo = geoMat(R.mat.id), mg = matGrano();
  /* el bastidor: dos vigas a lo largo, sus patas y las bases */
  [-32, 32].forEach(z => { P('bastidor', caja(206, 14, 12, MM.pintura, 4, 77, z), caja(206, 2, 16, MM.pintura, 4, 84.5, z)); [-82, 90].forEach(x => P('bastidor', caja(12, 58, 12, MM.pintura, x, 41, z), caja(20, 2.4, 18, MM.pintura, x, 13, z))); });
  [-82, 90].forEach(x => P('bastidor', plinto(x - 14, x + 14, -46, 46, 12), caja(8, 8, 52, MM.pintura, x, 48, 0)));
  /* los rodillos: el fijo en su chumacera y el flotante sobre su guía */
  const rodillo = () => {
    const g = new T.Group(); g.add(tz([[25, -W], [RR, -W], [RR, W], [25, W]], MM.filo), tz([[8, -W + 2.5], [25, -W + 2.5], [25, W - 2.5], [8, W - 2.5]], MM.rotor), cz(9, 2 * W + 3, MM.fundido, 0, 0, 0, 32), cz(6, 128, MAT.acero, 0, 0, -20, 28));
    g.add(pernos(vuelta(6, 13, 0, 0), W - 2, 1.5)); vuelta(6, 19, 0, 0, .52).forEach(([x, y]) => g.add(cz(3.4, .6, MAT.oscuro, x, y, W - 2.2, 20))); g.add(caja(5, 1.6, .6, MAT.amarillo, 27, 0, W + .1)); return g;
  };
  const fi = rodillo(), fl = rodillo(), G1 = new T.Group(), G2 = new T.Group(); G1.position.y = G2.position.y = YC; P('fijo', G1); P('flotante', G2); G1.add(fi); G2.add(fl);
  [G1, G2].forEach(g => { [-34, 34].forEach(z => g.add(chumacera(0, 0, z, 6.8, 12, 11))); }); [-33, 33].forEach(z => { G2.add(caja(42, 2.4, 13, MM.desgaste, 2, -13.2, z)); P('bastidor', caja(64, 1.4, 15, MM.desgaste, 38, 86.2, z)); });
  /* los resortes de alivio, contra un tope del bastidor */
  const res = []; [-33, 33].forEach(z => {
    P('resortes', caja(8, 30, 14, MM.pintura, 98, 100, z), prisma([[102, 86], [112, 86], [102, 112]], z - 3, z + 3, MM.pintura)); const m = resorte(42, 6, 1.2, 7); m.position.set(0, 102, z); res.push(m); P('resortes', m);
    const v = varilla([0, 0, 0], [56, 0, 0], 1.8); const g = new T.Group(); g.add(v, cx(7.4, 2, MM.desgaste, 1, 0, 0, 24)); g.position.set(18, 2, z); G2.add(g); P('resortes', cx(3.8, 4, MAT.acero, 104, 102, z, 6));
  });
  /* la caja de los rodillos, con la tapa de vidrio, y la tolva */
  const cj = [[-70, 86], [72, 86], [72, 122], [40, 142], [-38, 142], [-70, 122]]; P('caja', prisma(cj, -W - 4, -W - 2, MM.pinturaOsc, [[-30.4, YC, 8], [31, YC, 14]])); const tp = prisma(cj, W + 2, W + 3, MM.puerta); tp.renderOrder = 6; P('caja', tp);
  cj.forEach((a, i) => { const b = cj[(i + 1) % 6]; if (i !== 3 && i !== 0) P('caja', prisma([a, b, [b[0] * .97, b[1] - (i === 1 || i === 5 ? 0 : 2)], [a[0] * .97, a[1] - (i === 1 || i === 5 ? 0 : 2)]], -W - 2, W + 2, MM.pintura)); P('caja', barra([...a, W + 3], [...b, W + 3], 2.4, MM.pintura)); });
  const g0 = { x0: -27, x1: 27, z0: -W, z1: W }, gA = { x0: -58, x1: 58, z0: -40, z1: 40, y: 200 }; P('tolva', tolva({ ...g0, y: 134 }, { ...g0, y: 160 }, { vidrio: 1, pie: 1 }), tolva({ ...g0, y: 160 }, gA, { vidrio: 1 })); [-1, 1].forEach(s => P('tolva', barra([s * 60, 122, -24], [s * 54, 192, -36], 4, MM.pintura)));
  const he = lleno(260, geo, mg, { ...g0, y: 160 }, gA, .55, 9), ca = lluvia(26, geo, mg); P('tolva', he, ca);
  /* un motor por rodillo, con sus correas por detrás */
  const kW = R.motor == null ? null : R.motor / 2, rm = Math.min(28, rMotor(kW)), y0 = 12, ym = y0 + rm * 1.13, xm = 122 + rm, zp = -76, r1 = 25, r2 = entre(rm * .6, 6, 13), T2 = [-1, 1].map(s => { const po = polea(0, 0, zp, r1, 11, { radios: 5 }), pm = polea(s * xm, ym, zp, r2, 11), mo = motorZ(s * xm, ym, 0, rm, -1), co = new T.Group(); (s < 0 ? G1 : G2).add(po); mo.position.z = zp + rm * .8 + mo.userData.l / 2; P('transmision', pm, co); P('motor', mo, plinto(s * xm - rm * 1.3, s * xm + rm * 1.3, mo.position.z - rm * 1.7, mo.position.z + rm * 1.7, y0)); return { s, po, pm, co, mo }; });
  [G1, G2].forEach((g, i) => { const z = -62; g.add(caja(26, 74, 10, MM.pinturaOsc, 0, -49 - 1, z)); g.add(chumacera(0, 0, z, 6.4, 13, 10)); });
  /* la caja del producto con la banda debajo de la luz, hacia adelante */
  P('descarga', tolva({ x0: -15, x1: 15, z0: -15, z1: 15, y: 40 }, { x0: -60, x1: 60, z0: -W - 3, z1: W + 3, y: 72 }, { vidrio: 1, mat: MM.interior }), tolva({ x0: -60, x1: 60, z0: -W - 3, z1: W + 3, y: 72 }, { x0: -68, x1: 68, z0: -W - 3, z1: W + 3, y: 86 }, { vidrio: 1, mat: MM.interior }));
  const bd = banda({ a: -36, b: 96, x: 0, y: 32, w: 30, r: 3.8, n: 130, geo, mat: mg }), mt = monton(220, geo, mg, { x: 0, z: 128, rx: 34, rz: 27, y: 0, h: 20, max: 4 }), ll = lluvia(26, geo, mg), fin = lluvia(16, geo, mg); P('producto', bd, mt, ll, fin);
  const sims = simular('rod', 4, R, st, () => { }, 220), gs = granosSim(sims, W, S, plano(450, 274.4, S, 0, YC), geo, mg, 60, q => q[1] > 148); P('carga', gs);
  const zm = T2[1].mo.position.z, A = { G: Q.G, Q, p: { ent: { en: Q.en(-50, 190, 38), lado: 'i', corre: .7 }, sal: { en: Q.en(-8, 34, 84), lado: 'i', corre: 1.8 }, cam: { en: Q.en(0, YC, W), lado: 'i', corre: 3 }, mot: { en: Q.en(xm + rm * .8, ym + rm * .7, zm), lado: 'd', corre: .2 }, motA: { en: Q.en(xm + rm * .9, ym + rm * .4, zm - rm), lado: 'i', corre: .5, sube: .3 }, camA: { en: Q.en(0, 142, -22), lado: 'd', corre: 2.4 }, boca: { en: Q.en(20, 150, W), lado: 'd', corre: 1.8 }, cap: { en: Q.en(50, 194, 38), lado: 'd', corre: .5 }, tra: { en: Q.en(...enCorrea([RR, YC], r1, [xm, ym], r2), zp), lado: 'd', corre: 1.2 }, res: { en: Q.en(86, 106, 36), lado: 'd', corre: 1 } } };
  A.poner = (R, st, q, e) => {
    const rF = entre(px(R.F80, S), 4, 19), rP = entre(px(R.P80, S), 1.6, 9), C = colorDe(R, e), rf = rF * S, rp = rP * S, gap = entre(px(R.P80, S) * 2, 3, 26);
    simular('rod', 4, R, st, a => { a.geo.gap = gap; a.feedR = () => rF; a.prodR = () => rP; }); gs.userData.sim.poner({ color: C, rF, rP }); G1.position.x = -RR - gap * S / 2; G2.position.x = RR + gap * S / 2;
    res.forEach(m => { const x0 = G2.position.x + 20; m.position.x = x0; m.userData.largo(94 - x0); });
    if (A.gap !== gap) T2.forEach(t => { t.co.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); t.co.clear(); t.co.add(correas([(t.s < 0 ? G1 : G2).position.x, YC], r1, [t.s * xm, ym], r2, zp, 10)); }); A.gap = gap;
    he.userData.monton.poner({ r: rf, color: C(0) }); ca.userData.lluvia.poner({ r: rf, color: C(0), v: .8, desde: i => [34 * (azar(i, 5.1) - .5), 162, 30 * (azar(i, 6.3) - .5)], hasta: i => [30 * (azar(i, 5.1) - .5), 150 - 4 * azar(i, 8.3), 30 * (azar(i, 6.3) - .5)] });
    ll.userData.lluvia.poner({ r: rp, color: C(1), v: 1.6, desde: i => [8 * (azar(i, 5.9) - .5), 58, 32 * (azar(i, 7.3) - .5)], hasta: i => [22 * (azar(i, 5.9) - .5), 34, 22 * (azar(i, 7.3) - .5)] });
    fin.userData.lluvia.poner({ r: rp, color: C(1), v: 1, desde: i => [22 * (azar(i, 5.9) - .5), 33, 98], hasta: i => [22 * (azar(i, 5.9) - .5), 16, 118 + 8 * azar(i, 2.7)] }); bd.userData.banda.poner({ r: rp, color: C(1), u0: .27, v: 16 }); mt.userData.monton.poner({ r: rp, color: C(1) }); A.gira();
  };
  A.gira = () => { const a = sims[0].ang; fi.rotation.z = -a; fl.rotation.z = a; T2.forEach(t => { t.po.rotation.z = t.s * a; t.pm.rotation.z = t.s * a * r1 / r2; }); };
  A.mover = dt => { if (dt > 0) sims.forEach(a => { a.step(dt); a.ang = sims[0].ang; }); A.gira(); gs.userData.sim.mover(); [ca, ll, fin].forEach(m => m.userData.lluvia.mover(dt)); bd.userData.banda.mover(dt); };
  return A;
}
export const alt = 'La trituradora de rodillos dobles en tres dimensiones, con la tapa de vidrio: la tolva, el rodillo fijo, el flotante con sus resortes, la banda del producto y un motor por rodillo.';
export const focos = {
  todo: { dir: [-.26, .3, 1], margen: { x: 1.08, y: 1.05 } }, dentro: { partes: ['fijo', 'flotante', 'caja', 'tolva', 'descarga'], dir: [-.18, .2, 1], margen: { x: 1.15, y: 1.05 } }, atras: { partes: ['motor', 'transmision', 'bastidor', 'fijo', 'flotante', 'tolva'], dir: [.55, .4, -1], margen: { x: 1.24, y: 1.08 } }
};
export const escenas = { maquina: 'todo', seleccion: 'todo', bond: 'dentro', motor: 'atras', calor: 'todo' };
export const irA = { motor: 'motor', transmision: 'motor', fijo: 'maquina', flotante: 'maquina', resortes: 'maquina', caja: 'maquina', tolva: 'seleccion', producto: 'calor' };
export function rotulos(f, R, st, q, A, e) {
  if (e !== 'maquina') { const L = rotulosDe(e, R, st, A.p); if (e === 'motor') L[2].t = 'Dos motores, ' + kwMot(R.motor) + ' en total'; return L; }
  return [{ ...A.p.ent, t: 'Alimentación, F₈₀', v: tam(R.F80) }, { ...A.p.cam, t: 'Luz entre los rodillos', v: R.mill.mech.toLowerCase() }, { ...A.p.res, t: 'Resortes de alivio', v: 'ceden si entra algo duro' }, { ...A.p.sal, t: 'Producto, P₈₀', v: tam(R.P80) }, { ...A.p.mot, t: 'Dos motores', v: kwMot(R.motor) + ' en total' }];
}
export const leyenda = (R, st, f, q, e) => leyendaDe(e, 'Rodillos en cámara lenta' + (px(R.P80, S) < 1.6 ? '; producto ampliado' : px(R.F80, S) > 19 ? '; piedras hasta de ' + num(38 * S * 10, 0) + NB + 'mm' : ''));
export const nombres = {
  ...nombresDe, motor: R => ['Motores', 'Uno por rodillo; entre los dos, ' + kwMot(R.motor)], fijo: () => ['Rodillo fijo', 'Gira en chumaceras atornilladas al bastidor'], flotante: () => ['Rodillo flotante', 'Gira al contrario del fijo y retrocede si entra algo que no se rompe'], resortes: () => ['Resortes de alivio', 'Empujan el rodillo flotante hacia el fijo'],
  caja: () => ['Caja de los rodillos', 'La tapa de adelante es de vidrio'], descarga: () => ['Caja del producto', 'Recoge lo que pasa por la luz'], transmision: () => ['Correas', 'Cada rodillo tiene las suyas'], bastidor: () => ['Bastidor', 'Sostiene los rodillos y resiste la fuerza que los separa'], carga: R => ['Material', R.mat.name]
};
