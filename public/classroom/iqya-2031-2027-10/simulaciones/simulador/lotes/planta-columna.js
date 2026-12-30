/* El alambique con columna: el calderín, la columna de platos, el condensador, el divisor de reflujo y el recibo. */
import { T, MAT, liquido, tenir, malla, cil, caja, aro, torno, abierto, brida, valvula, flecha, caratula, tuberia, burbujas } from '../piezas3d.js';
import { calderin, recibo, CAL, color, vol, gv, lit, ent, horas, rTx, entre, leyEtanol } from './piezas.js';
import M from './modelo.js';
const XL = window.XL, { num, un, pct, NB } = XL;
const PASO = .56, CX = 3.75, parte = (g, n) => { g.userData.parte = n; return g; };

/* El lote completo como una lista de instantes, y el instante en la fracción p de su tiempo */
const memo = new WeakMap(), creciente = st => { const a = window.Explorador; return st.pol === 'comp' && a.escenas[a.escena()].id !== 'costo'; };   // «El costo» es siempre a reflujo constante
export function recorrido(R, st) {
  const comp = creciente(st), g = memo.get(R); if (g && g.comp === comp) return g;
  const b = R.b, n0 = b.c.n0, x0 = b.c.x0, q = comp ? R.pol.comp : R.pol.cte; let P;
  if (!q.cumple) { const r = comp ? st.Rmax : st.R, xD = M.xDde(b.tb, x0, r, st.N); P = [{ t: 0, x: x0, R: r, xD, nD: 0, xb: xD }]; }
  else if (comp) P = q.C.map(c => ({ t: c.tV / b.V, x: c.x, R: c.R, xD: b.xDo, nD: c.nD, xb: b.xDo }));
  else P = q.C.map(c => ({ t: (st.R + 1) * n0 * (1 - c.r) / b.V, x: c.x, R: st.R, xD: c.xD, nD: n0 * (1 - c.r), xb: c.xb }));
  const L = { q, P, T: P.at(-1).t, comp }; memo.set(R, L); return L;
}
function completar(R, st, q) {
  const b = R.b, tb = b.tb, n0 = b.c.n0;
  q.Te = q.et.map(x => tb.T(x)); q.T = q.Te.at(-1); q.Ttop = tb.rocio(q.xD); q.LD = q.nD > 0 ? M.litros(q.nD, q.xb) : 0; q.LW = M.litros(n0 - q.nD, q.x); q.rec = q.nD * q.xb / b.c.etanol;
  q.V = b.V; q.D = q.sale ? b.V / (q.R + 1) : 0; q.vV = M.litros(q.V, q.xD); q.vD = q.D ? M.litros(q.D, q.xD) : 0; q.vR = q.vV - q.vD; q.Qc = q.V * M.lam(q.xD, q.Ttop) / 3600; q.bajo = q.xD < b.xDo - 5e-4; return q;
}
export function en(R, p, st) {
  const L = recorrido(R, st), P = L.P, t = p * L.T; let i = 1; if (P.length > 1) { let lo = 0, hi = P.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m].t <= t) lo = m; else hi = m; } i = hi; }
  const a = P[Math.max(0, i - 1)], c = P[Math.min(i, P.length - 1)], f = c.t > a.t ? (t - a.t) / (c.t - a.t) : 0, q = { t, p, sale: L.q.cumple, ok: L.q.cumple };
  for (const k of ['x', 'R', 'xD', 'nD', 'xb']) q[k] = a[k] + (c[k] - a[k]) * f;
  q.et = M.escalera(R.b.tb, q.xD, q.R, st.N).x; q.et[q.et.length - 1] = q.x; return completar(R, st, q);
}
// el instante de «Los escalones»: el que fija el etanol del calderín
function deEscalones(R, st) { const i = R.i; return completar(R, st, { x: i.xw, R: i.R, xD: i.xD, xb: i.xb, nD: i.nD, et: i.esc.x.slice(0, st.N), sale: i.posible, ok: true, posible: i.posible }); }

export const firma = (R, st) => 'N' + st.N;
export function armar(R0, st0) {
  const N = st0.N, G = new T.Group(), np = N - 1, A = { G, np, tubos: [], anclas: {} }, { y0, hv, r: rp } = CAL;
  const domo = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI / 2; domo.push([.42 + (rp - .42) * Math.cos(a), .62 * Math.sin(a)]); } domo.push([.42, .74]);
  const cal = calderin(domo); G.add(cal); A.cal = cal.userData;
  /* la columna */
  const col = parte(new T.Group(), 'columna'), yb = y0 + hv + .74, rc = .5, yt = yb + .2 + np * PASO + .25; G.add(col);
  col.add(brida(.62, 0, yb + .02, 0), brida(.62, 0, yt, 0), abierto(rc, yt - yb, MAT.vidrio, 0, (yt + yb) / 2, 0)); A.platos = [];
  for (let k = 0; k < np; k++) {                // k = 0 es el plato de arriba
    const y = yb + .2 + (np - 1 - k) * PASO + .12, m = liquido(0xffb02e, .92), s = k % 2 ? 1 : -1; col.add(cil(rc - .015, .035, MAT.cobreOsc, 0, y, 0), aro(rc + .01, .032, MAT.cobre, 0, y, 0));
    const l = cil(rc - .03, .13, m, 0, y + .085, 0); l.renderOrder = 1; col.add(l); const b = cil(.065, k === np - 1 ? .5 : PASO - .1, m, s * .33, y - (k === np - 1 ? .16 : PASO / 2 - .1), 0, 16); b.renderOrder = 1; col.add(b, cil(.075, .2, MAT.cobre, s * .33, y + .09, 0, 16)); A.platos.push({ m, y: y + .09, s });
  }
  A.vapor = burbujas(150, .02, 0xffffff, .9); col.add(A.vapor); A.col = { y0: yb + .05, y1: yt };
  col.add(torno([[.5, 0], [.48, .16], [.36, .34], [.2, .44], [.2, .62]], MAT.cobre, 0, yt + .03, 0)); A.termoT = caratula(.02, yt + .3, .52, .19, 0); col.add(A.termoT);
  /* el condensador y su estructura; con pocos platos, no baja del recibo */
  const yr = Math.max(A.platos[0].y + .2, 3.6), yd = yr + .22, yk = yd + 1.18, yv = yk + 1.02, con = parte(new T.Group(), 'condensador'), rk = .5; G.add(con);
  const casco = abierto(rk, 2, MAT.vidrio, CX, yk, 0); casco.rotation.z = Math.PI / 2; con.add(casco);
  [-1, 1].forEach(s => { const t = malla(new T.SphereGeometry(rk, 40, 20, 0, 2 * Math.PI, 0, Math.PI / 2), MAT.acero, CX + s, yk, 0); t.scale.y = .5; t.rotation.z = -s * Math.PI / 2; con.add(t); const a = malla(new T.TorusGeometry(rk + .03, .055, 12, 48), MAT.blanco, CX + s * .98, yk, 0); a.rotation.y = Math.PI / 2; con.add(a); });
  class Helice extends T.Curve { getPoint(t, v = new T.Vector3()) { const a = t * 2 * Math.PI * 9; return v.set(CX - .82 + 1.64 * t, yk + .3 * Math.cos(a), .3 * Math.sin(a)); } }
  con.add(malla(new T.TubeGeometry(new Helice(), 420, .05, 10), MAT.cobre)); A.niebla = burbujas(70, .02, 0xffffff, .8); con.add(A.niebla); A.zc = { y0: yk - .42, y1: yk + .42 };
  // el agua de enfriamiento entra por abajo y sale por arriba
  con.add(tuberia([[CX + 1.72, yk - 1.05, 0], [CX + 1.72, yk - .22, 0], [CX + 1.2, yk - .22, 0]], { r: .07, pared: MAT.azul, op: 1 }), flecha(MAT.azul, CX + 1.72, yk - .68, 0, [0, 1, 0], 1.1), cil(.12, .05, MAT.blanco, CX + 1.72, yk - 1.05, 0, 24));
  con.add(tuberia([[CX + 1.2, yk + .22, 0], [CX + 1.72, yk + .22, 0], [CX + 1.72, yk + .8, 0]], { r: .07, pared: MAT.azul, op: 1 }), flecha(MAT.azul, CX + 1.72, yk + .9, 0, [0, 1, 0], 1.1));
  const est = new T.Group(), xs = [CX - 1.05, CX + 1.05], zs = [-.55, .55], ye = yk - .56; G.add(est); xs.forEach(x => zs.forEach(z => est.add(caja(.09, ye, .09, MAT.estructura, x, ye / 2, z), caja(.22, .04, .22, MAT.estructura, x, .02, z))));
  const viga = (x1, y1, z1, x2, y2, z2, g = .06) => { const a = new T.Vector3(x1, y1, z1), b = new T.Vector3(x2, y2, z2), m = caja(g, a.distanceTo(b), g, MAT.estructura); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize()); est.add(m); };
  zs.forEach(z => { viga(xs[0], ye, z, xs[1], ye, z, .09); viga(xs[0], 1.2, z, xs[1], 1.2, z); }); xs.forEach(x => { viga(x, ye, zs[0], x, ye, zs[1], .09); viga(x, 1.2, zs[0], x, 1.2, zs[1]); }); viga(xs[0], 1.2, zs[0], xs[1], ye, zs[0], .045); viga(xs[1], 1.2, zs[0], xs[0], ye, zs[0], .045); [-.6, .6].forEach(d => est.add(caja(.14, .16, 1.1, MAT.estructura, CX + d, ye + .06, 0)));
  /* el divisor: una ampolla con el embudo que se mece entre la columna y el recibo */
  const div = parte(new T.Group(), 'divisor'), xd = CX - .3, amp = [[.09, .42]]; G.add(div); for (let i = 0; i <= 20; i++) { const a = (1 - i / 10) * 1.29; amp.push([.33 * Math.cos(a), .04 + .33 * Math.sin(a)]); } amp.push([.09, -.36]);
  const am = torno(amp, MAT.vidrio, xd, yd, 0); am.renderOrder = 3; am.castShadow = false; div.add(am); A.mezq = liquido(0xffb02e, .9); A.embudo = new T.Group(); A.embudo.position.set(xd, yd + .24, 0);
  const co = malla(new T.ConeGeometry(.12, .16, 24, 1, true), MAT.cobre.clone(), 0, -.02, 0); co.rotation.x = Math.PI; co.material.side = T.DoubleSide; A.embudo.add(co, cil(.03, .26, A.mezq, 0, -.2, 0, 12)); div.add(A.embudo, aro(.31, .02, MAT.cobre, xd, yd - .1, 0));
  /* el recibo y las líneas */
  const zr = 1.6, hr = 1.25, yr0 = .5, rec = parte(recibo(xd, yr0, zr, .46, hr), 'recibo'); G.add(rec); A.rec = rec.userData; A.anclas.recibo = [xd, yr0 + .7, zr];
  const linea = (n, pts, o) => { const t = parte(tuberia(pts, o), n); G.add(t); A[n] = t.userData.tuberia; A.tubos.push(t.userData.tuberia); };
  linea('lvapor', [[0, yt + .62, 0], [0, yv, 0], [xd, yv, 0], [xd, yk + .46, 0]], { r: .17, codo: .42, lleno: .8, op: .26, nube: true, gota: .024, max: 90 }); G.add(parte(brida(.27, 0, yt + .72, 0), 'lvapor'), parte(brida(.27, xd, yk + .6, 0), 'lvapor'));
  linea('lcond', [[xd, yk - .48, 0], [xd, yd + .4, 0]], { r: .08, gota: .024 }); const yp = A.platos[0].y + .2;
  linea('lreflujo', yp < yr - .1 ? [[xd - .3, yd - .04, 0], [1.05, yr + .06, 0], [1.05, yp, 0], [.2, yp, 0]] : [[xd - .3, yd - .04, 0], [.2, yr, 0]], { r: .075, gota: .026, codo: .16 });
  linea('ldestilado', [[xd, yd - .32, 0], [xd, 2.35, 0], [xd, 2.35, zr], [xd, yr0 + hr + .02, zr]], { r: .06, gota: .024, codo: .3 }); G.add(parte(valvula(xd, 2.75, 0, .13, 'y', 1), 'ldestilado'));
  A.anclas.lvapor = [xd * .5, yv + .2, 0]; A.anclas.lreflujo = [xd * .55, (yr + yd) / 2 + .12, 0]; Object.assign(A, { yt, yb, xd, yk, yd });
  A.poner = (R, st, q0, e) => {
    const q = A.z = q0 || deEscalones(R, st), cD = color(vol(q.xD)), k = 9 * Math.min(1.6, st.cQ), f = q.sale ? q.R / (q.R + 1) : 1;
    A.cal.poner({ nivel: q.LW / st.cL, color: color(vol(q.x)), kW: st.cQ, T: q.T }); A.boil = Math.min(1, .3 + .45 * st.cQ); A.platos.forEach((p, i) => tenir(p.m, color(vol(q.et[i])))); tenir(A.mezq, cD);
    A.rec.llenar(q.LD / (.95 * st.cL * st.cvol / st.xDo), color(vol(q.xb))); A.termoT.userData.aguja.rotation.z = -entre((q.Ttop - 85) / 30, -.5, .5) * 1.5 * Math.PI;
    // las gotas de cada línea van en proporción a sus moles: el vapor es la suma del reflujo y el destilado
    A.lvapor.poner({ color: cD.map(c => c + (255 - c) * .55), n: 7 * Math.min(1.5, .4 + .6 * st.cQ), vel: 1.7 }); A.lcond.poner({ color: cD, n: k, vel: .8 }); A.lreflujo.poner({ color: cD, n: k * f, vel: .8 }); A.ldestilado.poner({ color: cD, n: k * (1 - f), vel: .8 }); A.f = f;
  };
  let tt = 0; A.mover = dt => {
    tt += dt; A.cal.mover(dt); A.tubos.forEach(t => t.mover(dt)); A.vapor.userData.mover(dt, { x: 0, z: 0, r: .4, y0: A.col.y0, y1: A.col.y1, vel: .85 }, A.boil); A.niebla.userData.mover(dt, { x: CX, z: 0, r: .42, y0: A.zc.y0, y1: A.zc.y1, vel: .35 }, .8);
    // de cada cinco segundos, el embudo pasa sobre la línea del recibo la parte 1/(R + 1)
    const c = (tt % 5) / 5, s = c > A.f ? 1 : -1; A.giro = (A.giro || 0) + (s * .42 - (A.giro || 0)) * Math.min(1, dt * 9); A.embudo.rotation.z = A.giro;
  };
  return A;
}
export const alt = 'El alambique con columna en tres dimensiones: el calderín, los platos de la columna, el condensador, el divisor que reparte el condensado entre el reflujo y el recibo.';
export const escenas = { escalones: 'columna', politicas: 'todo', costo: 'todo' };
export const focos = { todo: { dir: [-.3, .2, 1], margen: { x: 1.16, y: 1.06 } }, columna: { partes: ['calderin', 'columna', 'lreflujo', 'divisor'], dir: [-.2, .14, 1], margen: { x: 1.22, y: 1.05 } } };
export const irA = { columna: 'escalones', calderin: 'escalones', divisor: 'politicas', lreflujo: 'costo', recibo: 'costo' };
export function rotulos(f, R, st, q0, A, e) {
  const q = A.z, L = [], s = A.cal.sup(), cal = { en: [0, Math.max(CAL.y0 + .25, s - .3), 0], corre: -CAL.r, lado: 'i', t: 'Calderín, ' + un(q.T, 1, '°C'), v: gv(vol(q.x)) };
  if (f === 'columna') { const m = A.np > 5 ? 2 : 1; A.platos.forEach((p, i) => { if (i % m && i !== A.np - 1) return; const d = m === 1 && i % 2; L.push({ en: [0, p.y, 0], corre: d ? .55 : -.55, lado: d ? 'd' : 'i', t: 'Plato ' + (i + 1), v: gv(vol(q.et[i])) }); }); L.push(cal, { en: A.anclas.lreflujo, lado: 'a', t: 'Reflujo', v: 'R<sub>D</sub> = ' + rTx(q.R) }, { en: [0, A.yt + .42, 0], corre: -.3, lado: 'i', t: 'Vapor de la cima', v: gv(vol(q.xD)), clase: q.bajo ? 'ojo' : '' }); return L; }
  L.push(cal, { en: [0, (A.yt + A.yb) / 2, 0], corre: -.55, lado: 'i', t: A.np + (A.np > 1 ? ' platos' : ' plato'), v: 'y el calderín' }, { en: A.anclas.lvapor, lado: 'a', t: 'Vapor', v: un(q.V, 0, 'mol/h') }, { en: A.anclas.lreflujo, lado: 'b', t: 'Reflujo', v: un(q.V - q.D, 0, 'mol/h') }, { en: A.anclas.recibo, corre: .46, lado: 'd', t: 'Recibo', v: q.LD > .005 ? lit(q.LD) + ' de ' + gv(vol(q.xb)) : 'vacío' }, { en: [A.xd, A.yd, 0], corre: .34, lado: 'd', t: 'Sale', v: un(q.D, q.D < 9.95 ? 1 : 0, 'mol/h') });
  return L;
}
export const leyenda = () => leyEtanol;
export const nombres = {
  calderin: (R, st, z, A) => ['Calderín', 'Hierve a ' + un(A.z.T, 1, '°C') + ' con ' + gv(vol(A.z.x))], columna: (R, st, z, A) => ['Columna de platos', gv(vol(A.z.et[0])) + ' arriba y ' + gv(vol(A.z.et[Math.max(0, A.z.et.length - 2)])) + ' abajo'],
  condensador: (R, st, z, A) => ['Condensador', 'Retira ' + un(A.z.Qc, 2, 'kW') + ' con agua'], divisor: (R, st, z, A) => ['Divisor de reflujo', 'Devuelve ' + pct(A.f) + ' del condensado'], recibo: (R, st, z, A) => ['Recibo', lit(A.z.LD) + ' de ' + gv(vol(A.z.xb))],
  lvapor: (R, st, z, A) => ['Vapor de la cima', un(A.z.V, 0, 'mol/h') + ' a ' + un(A.z.Ttop, 1, '°C')], lcond: (R, st, z, A) => ['Condensado', un(A.z.vV, 2, 'L/h')], lreflujo: (R, st, z, A) => ['Reflujo', un(A.z.vR, 2, 'L/h') + ' que vuelven a la cima'], ldestilado: (R, st, z, A) => ['Destilado', (A.z.sale ? un(A.z.vD, 2, 'L/h') : 'no sale') + ', con ' + gv(vol(A.z.xD))]
};
