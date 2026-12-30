/* El alambique simple: el calderín, el capitel con su cuello de cisne, el serpentín en su tanque de agua, el loro con el
   densímetro y los tres recibos de los cortes. */
import { T, MAT, liquido, tenir, malla, cil, caja, aro, torno, abierto, brida, valvula, flecha, tuberia, burbujas, barra, estructura } from '../piezas3d.js';
import { calderin, recibo, CAL, color, vol, gv, lit, ent, horas, entre, leyEtanol } from './piezas.js';
import M from './modelo.js';
const XL = window.XL, { num, un, pct, NB } = XL;
const XC = 3.35, RC = .78, Y0 = 2.35, HC = 1.95, XR = [2.25, 3.35, 4.45], ZR = 1.55, YM = 1.98, parte = (g, n) => { g.userData.parte = n; return g; };
export const firma = () => 'alambique';
// el instante que se ve: en «El lote», el del avance; en las demás escenas, el lote terminado
export function ahora(R, st, escena) {
  const o = R.o, psi = escena === 'lote' ? R.q.psi : o.psi, q = M.enPsi(o, psi, st.Q), k = R.cor, c = (a, b, id) => b - a > 1e-9 ? M.corte(o, st, a, b, id) : { L: 0, vol: 0, et: 0 };
  return { q, J: [c(0, Math.min(psi, k.pc), 'cab'), c(k.pc, entre(psi, k.pc, k.ph), 'cor'), c(k.ph, Math.max(psi, k.ph), 'col')], toca: psi < k.pc ? 0 : psi < k.ph ? 1 : 2, fin: psi >= o.psi - 1e-9 };
}
export function armar() {
  const G = new T.Group(), A = { G }, { y0, hv } = CAL, yt = y0 + hv;
  /* el calderín con su capitel de cebolla */
  const tapa = [[1.25, 0]]; for (let i = 1; i <= 10; i++) { const a = i / 10 * Math.PI / 2; tapa.push([.4 + .85 * Math.cos(a), .42 * Math.sin(a)]); } tapa.push([.38, .5], [.42, .56]); for (let i = 0; i <= 14; i++) { const a = -1.05 + i / 14 * 2.2; tapa.push([.26 + .38 * Math.cos(a), .98 + .44 * Math.sin(a)]); } tapa.push([.22, 1.5], [.2, 1.62]);
  const cal = calderin(tapa); G.add(cal); cal.add(aro(.42, .035, MAT.laton, 0, yt + .53, 0)); A.cal = cal.userData;
  /* el cuello de cisne: el vapor que sube y baja al serpentín */
  const yc = yt + 2.35, cue = parte(tuberia([[0, yt + 1.58, 0], [0, yc, 0], [XC, yc, 0], [XC, Y0 + HC + .02, 0]], { r: .17, codo: .75, lleno: .8, op: .26, nube: true, gota: .024, max: 90 }), 'cuello'); G.add(cue); A.vap = cue.userData.tuberia;
  [[.1, 0], [.9, 0]].forEach(([x]) => G.add(parte(brida(.27, x * XC + (x < .5 ? -.335 : .335), x < .5 ? yt + 1.72 : Y0 + HC + .32, 0), 'cuello')));
  /* el tanque del serpentín, abierto arriba, sobre su estructura */
  const con = parte(new T.Group(), 'serpentin'); G.add(con); con.add(abierto(RC, HC, MAT.vidrio, XC, Y0 + HC / 2, 0), cil(RC + .03, .07, MAT.cobre, XC, Y0, 0), aro(RC, .04, MAT.cobre, XC, Y0 + HC, 0));
  const agua = cil(RC - .03, HC - .2, liquido(0x3f86d8, .3), XC, Y0 + (HC - .2) / 2 + .04, 0); agua.renderOrder = 2; agua.material.depthWrite = false; con.add(agua);
  class Espira extends T.Curve { getPoint(t, v = new T.Vector3()) { const n = 6.25, a = t * 2 * Math.PI * n, y = Y0 + HC - .28 - (HC - .52) * t; return v.set(XC + .52 * Math.sin(a), y, .52 * Math.cos(a)); } }
  con.add(malla(new T.TubeGeometry(new Espira(), 360, .06, 10), MAT.cobre), barra([XC, Y0 + HC + .05, 0], [XC, Y0 + HC - .28, .5], .1, MAT.cobre));
  con.add(tuberia([[XC + 1.55, Y0 - .55, 0], [XC + 1.55, Y0 + .25, 0], [XC + RC - .02, Y0 + .25, 0]], { r: .06, pared: MAT.azul, op: 1 }), flecha(MAT.azul, XC + 1.55, Y0 - .2, 0, [0, 1, 0], 1), cil(.1, .05, MAT.blanco, XC + 1.55, Y0 - .55, 0, 24));
  con.add(tuberia([[XC + RC - .02, Y0 + HC - .24, 0], [XC + 1.3, Y0 + HC - .24, 0], [XC + 1.3, Y0 + HC - .75, 0]], { r: .06, pared: MAT.azul, op: 1 }), flecha(MAT.azul, XC + 1.3, Y0 + HC - .85, 0, [0, -1, 0], 1));
  G.add(estructura(XC, 0, 1.5, 1.2, 0, Y0 - .06));
  /* la salida, el loro con el densímetro y el distribuidor con una llave por recibo */
  const zl = 1.12, sal = parte(tuberia([[XC + .5, Y0 + .24, .3], [XC + .5, Y0 + .24, zl], [XC + .12, Y0 + .24, zl]], { r: .05, codo: .14, gota: .02 }), 'loro'); G.add(sal); A.sal = sal.userData.tuberia;
  const lo = parte(new T.Group(), 'loro'), yl = Y0 - .1; G.add(lo); lo.add(abierto(.15, .62, MAT.vidrio, XC, yl + .31, zl), cil(.16, .04, MAT.cobre, XC, yl, zl), aro(.15, .02, MAT.cobre, XC, yl + .62, zl));
  A.loro = liquido(0xffb02e, .8); const la = cil(.13, .5, A.loro, XC, yl + .27, zl); la.renderOrder = 1; lo.add(la);
  A.dens = new T.Group(); A.dens.position.set(XC, yl + .3, zl); A.dens.add(malla(new T.SphereGeometry(.055, 18, 12), MAT.rojo, 0, 0, 0), cil(.014, .46, MAT.blanco, 0, .26, 0, 10)); lo.add(A.dens); A.yl = yl;
  const baj = parte(tuberia([[XC, yl, zl], [XC, YM, zl], [XC, YM, ZR]], { r: .05, codo: .1, gota: .02 }), 'loro'); G.add(baj); A.baj = baj.userData.tuberia;
  G.add(parte((() => { const g = new T.Group(); const t = cil(.055, XR[2] - XR[0] + .16, MAT.cobre, (XR[0] + XR[2]) / 2, YM, ZR); t.rotation.z = Math.PI / 2; g.add(t); return g; })(), 'recibos'));
  A.caidas = []; A.recibos = []; A.llaves = [];
  XR.forEach((x, i) => {
    const r = parte(recibo(x, .42, ZR, .42, .95), 'recibos'); G.add(r); A.recibos.push(r.userData);
    const c = parte(tuberia([[x, YM, ZR], [x, 1.44, ZR]], { r: .045, gota: .02 }), 'recibos'); G.add(c); A.caidas.push(c.userData.tuberia);
    const v = parte(valvula(x, 1.72, ZR, .085, 'y', 1), 'recibos'); v.children[2].children.forEach(m => { m.material = m.material.clone(); }); G.add(v); A.llaves.push(v.children[2].children.map(m => m.material));
  });
  A.tubos = [A.vap, A.sal, A.baj, ...A.caidas]; A.anc = { cuello: [XC * .5, yc + .17, 0], loro: [XC, yl + .4, zl], sup: () => A.cal.sup() };
  A.poner = (R, st, q0, e) => {
    const z = A.z = ahora(R, st, e), q = z.q, o = R.o, cD = color(vol(q.y)), f = Math.min(1.6, st.Q), go = true;
    A.cal.poner({ nivel: q.LW / st.L, color: color(vol(q.x)), kW: st.Q, T: q.T }); A.vap.poner({ color: cD.map(c => c + (255 - c) * .55), n: 7 * Math.min(1.5, .4 + .6 * f), vel: 1.7 });
    const n = 9 * f; A.sal.poner({ color: cD, n, vel: .7 }); A.baj.poner({ color: cD, n, vel: .7 }); tenir(A.loro, cD);
    // el densímetro se hunde más en lo que lleva más etanol
    A.dens.position.y = A.yl + .4 - .3 * entre(vol(q.y) / 95, 0, 1);
    const cap = Math.max(R.cor.cab.L, R.cor.cor.L, R.cor.col.L, 1e-6);
    A.caidas.forEach((t, i) => { const on = go && i === z.toca; t.poner({ color: cD, n: on ? n : 0, vel: .7, vacio: !on }); A.llaves[i].forEach(m => m.color.set(on ? 0xfff500 : 0x3f86d8)); });
    z.J.forEach((j, i) => A.recibos[i].llenar(.94 * j.L / cap, color(j.vol)));
  };
  A.mover = dt => { A.cal.mover(dt); A.tubos.forEach(t => t.mover(dt)); };
  return A;
}
export const alt = 'El alambique en tres dimensiones: el calderín de vidrio y cobre sobre su placa, el cuello de cisne, el serpentín en su tanque de agua, el loro con el densímetro y tres recibos, para las cabezas, el corazón y las colas.';
export const escenas = { lote: 'todo', rayleigh: 'calderin', calor: 'calderin', cortes: 'recibos' };
export const focos = {
  todo: { dir: [-.12, .2, 1], margen: { x: 1.14, y: 1.08 } },
  calderin: { partes: ['calderin'], dir: [-.3, .16, 1], margen: { x: 1.6, y: 1.24 }, alto: .26 },
  recibos: { partes: ['recibos', 'loro'], dir: [.05, .3, 1], margen: { x: 1.3, y: 1.3 }, alto: -.2 }
};
export const irA = { calderin: 'rayleigh', recibos: 'cortes', cuello: 'lote', serpentin: 'lote' };
const NOM = ['Cabezas', 'Corazón', 'Colas'];
export function rotulos(f, R, st, q0, A, e) {
  const z = A.z, q = z.q, s = A.cal.sup(), rc = CAL.r, L = [];
  const cal = { en: [0, Math.max(CAL.y0 + .25, s - .3), 0], corre: -rc, lado: 'i', t: 'Calderín, ' + un(q.T, 1, '°C'), v: gv(vol(q.x)) };
  const rec = i => ({ en: [XR[i], .06, ZR + .5], corre: 0, lado: 'b', t: NOM[i], v: z.J[i].L > 5e-4 ? lit(z.J[i].L) + (f === 'recibos' ? ' de ' + gv(z.J[i].vol) : '') : 'vacío', clase: '' });
  if (f === 'todo') L.push(cal, { en: A.anc.loro, corre: .16, lado: 'd', t: 'Gotea', v: gv(vol(q.y)) }, { en: [XC, Y0 + HC * .6, 0], corre: RC, lado: 'd', t: 'Serpentín', v: 'en agua' }, ...[0, 1, 2].map(rec));
  if (f === 'calderin') {
    L.push({ en: [0, CAL.y0 + 1.22, 0], corre: rc, lado: 'd', t: 'Al comenzar', v: ent(st.L) + NB + 'L de ' + gv(st.vol) });
    if (e === 'calor') L.push({ en: [0, .8, 1.1], corre: .9, lado: 'd', t: 'Calor', v: un(st.Q, 3, 'kW') }, cal, { en: [0, CAL.y0 + CAL.hv + .9, 0], corre: .62, lado: 'd', t: 'Vapor al final', v: gv(vol(q.y)) });
    else L.push({ en: [0, Math.max(CAL.y0 + .3, s - .35), 0], corre: -rc, lado: 'i', t: 'Queda', v: lit(q.LW) + ' de ' + gv(vol(q.x), 2) }, { en: [0, CAL.y0 + CAL.hv + .9, 0], corre: .62, lado: 'd', t: 'Vapor, en equilibrio', v: 'y = ' + num(q.y, 3) });
  }
  if (f === 'recibos') L.push(...[0, 1, 2].map(rec), { en: A.anc.loro, corre: .16, lado: 'd', t: 'Último goteo', v: gv(vol(q.y)) });
  return L;
}
export const leyenda = () => leyEtanol;
export const nombres = {
  calderin: (R, st, q, A) => ['Calderín', lit(A.z.q.LW) + ' de ' + gv(vol(A.z.q.x)) + ' a ' + un(A.z.q.T, 1, '°C')], cuello: (R, st, q, A) => ['Cuello de cisne', 'Vapor de ' + gv(vol(A.z.q.y)) + ', en equilibrio con el calderín'],
  serpentin: () => ['Serpentín', 'El vapor se condensa contra el agua del tanque'], loro: (R, st, q, A) => ['Loro con densímetro', 'Lo que gotea tiene ' + gv(vol(A.z.q.y))],
  recibos: (R, st, q, A) => ['Recibos', 'Cabezas, corazón y colas; ahora llena ' + ['las cabezas', 'el corazón', 'las colas'][A.z.toca]]
};
