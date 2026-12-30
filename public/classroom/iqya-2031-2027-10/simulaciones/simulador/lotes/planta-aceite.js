/* La rectificación por lotes del aceite al vacío: el calderín con su chaqueta, la columna con una sección de empaque por
   etapa, el condensador, el divisor de reflujo, el recibo, la trampa fría y la bomba de vacío. Dos unidades son un metro:
   el diámetro de la columna, la altura del empaque, el calderín y el recibo van a escala. */
import { T, MAT, liquido, tenir, malla, cil, caja, aro, torno, abierto, brida, valvula, flecha, caratula, tuberia, burbujas, estructura, motor, tanque, granos, azar, rampa, degradado } from '../piezas3d.js';
import { ent, entre, horas, rTx } from './piezas.js';
import M from './modelo.js';
const XL = window.XL, { num, un, pct, NB } = XL, LIM = 90;
const E = 2, RP = .5 * E, Y0 = .75, HV = .95 * E, RC = .195 * E, HS = M.HETP * E, CX = 3.5, parte = (g, n) => { g.userData.parte = n; return g; };
// del limoneno (amarillo claro) a lo que se queda, linalol y citral (naranja quemado), por su fracción en masa
const RA = [[0, [255, 236, 132]], [6, [255, 208, 84]], [25, [246, 156, 62]], [60, [206, 92, 44]]], color = rampa(RA);
const oxi = w => 100 * (w[1] + w[2]), kg = v => un(v, v < 1 ? 3 : v < 9.95 ? 2 : 0, 'kg'), mg = v => v < 1 ? num(v, 2) : v < 10 ? num(v, 1) : num(v, 0);
/* El instante: se han destilado m kg. Cada etapa tiene su líquido, con la columna calculada desde la cima. */
export function en(R, p, st) {
  const A = R.a, S = A.S, mm = S.at(-1).m, m = p * mm; let i = 1; while (i < S.length - 1 && S[i].m < m) i++;
  const a = S[i - 1], b = S[i], f = entre((m - a.m) / (b.m - a.m || 1), 0, 1), v = (x, y) => x.map((z, k) => z + (y[k] - z) * f), q = { p, m, t: m * (st.aR + 1) / st.aV, x: v(a.x, b.x), xD: v(a.xD, b.xD).map((z, k) => k ? Math.exp(Math.log(a.xD[k]) + (Math.log(b.xD[k]) - Math.log(a.xD[k])) * f) : z), T: a.T + (b.T - a.T) * f };
  q.w = M.wDeX3(q.x); q.wD = M.wDeX3(q.xD); q.queda = M.KG0 - m; q.nl = M.AW0[1] * M.KG0 - q.queda * q.w[1]; q.ppm = 1e6 * q.wD[1];
  // el líquido de cada etapa: en equilibrio con el vapor que sale de ella, a su presión
  let y = q.xD.slice(), T0 = A.Ttop; q.et = []; for (let j = 0; j < A.N - 1; j++) { const P = A.P.top + j * A.P.dp, g = T => [0, 1, 2].reduce((s, c) => s + y[c] * P / M.apv(c, T, A.P.f), 0) - 1; let lo = 0, hi = 200; for (let k = 0; k < 40; k++) { const c = (lo + hi) / 2; if (g(c) > 0) lo = c; else hi = c; } T0 = (lo + hi) / 2; const x = y.map((z, c) => z * P / M.apv(c, T0, A.P.f)), s = x[0] + x[1] + x[2], xn = x.map(z => z / s); q.et.push({ T: T0, w: M.wDeX3(xn), p: P }); y = xn.map((z, c) => (A.R * z + q.xD[c]) / (A.R + 1)); }
  return q;
}
// una sección de empaque estructurado: láminas corrugadas, con el pliegue alternado de una a la otra
function seccion(h, mat) {
  const g = new T.Group(), n = 9, d = 2 * RC / n, am = d * .42; for (let k = 0; k < n; k++) {
    const z = -RC + d * (k + .5), w = 2 * Math.sqrt(Math.max(.001, (RC - .03) ** 2 - z * z)); if (w < .1) continue; const nu = Math.max(8, Math.round(w / .035)), geo = new T.PlaneGeometry(w, h - .03, nu, 6), P = geo.attributes.position, s = k % 2 ? 1 : -1;
    for (let i = 0; i < P.count; i++) { const u = (P.getX(i) + s * P.getY(i)) / .14, f = u - Math.floor(u); P.setZ(i, am * (4 * Math.abs(f - .5) - 1)); } geo.computeVertexNormals(); const m = malla(geo, mat, 0, 0, z); m.castShadow = false; g.add(m);
  } return g;
}
export const firma = (R, st) => 'N' + st.aN;
export function armar(R0, st0) {
  const G = new T.Group(), np = st0.aN - 1, A = { G, np }; A.tubos = [];
  /* el calderín de chaqueta */
  const cal = parte(new T.Group(), 'calderin'); G.add(cal); const fon = s => { const L = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI / 2; L.push([Math.max(.001, RP * Math.cos(a)), s * .32 * Math.sin(a)]); } return L; };
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; cal.add(cil(.055, Y0 + .1, MAT.estructura, Math.cos(a) * RP * .92, (Y0 + .1) / 2, Math.sin(a) * RP * .92, 14), cil(.12, .04, MAT.estructura, Math.cos(a) * RP * .92, .02, Math.sin(a) * RP * .92, 20)); }
  cal.add(torno(fon(-1), MAT.acero, 0, Y0, 0), abierto(RP, HV, MAT.vidrio, 0, Y0 + HV / 2, 0), aro(RP, .04, MAT.acero, 0, Y0, 0), aro(RP, .04, MAT.acero, 0, Y0 + HV, 0)); const tp = fon(1).filter(p => p[0] > RC); tp.push([RC, .32], [RC, .5]); cal.add(torno(tp, MAT.lamina, 0, Y0 + HV, 0));
  A.liq = liquido(0xffd054, .86); A.masa = cil(RP - .03, 1, A.liq, 0, 0, 0); A.masa.renderOrder = 1; cal.add(A.masa); A.her = burbujas(80, .026, 0xffffff, .75); cal.add(A.her);
  // la chaqueta del agua caliente, abierta por delante
  const cha = new T.MeshStandardMaterial({ color: 0xff8d58, transparent: true, opacity: .3, side: T.DoubleSide, depthWrite: false, emissive: 0xff5a24, emissiveIntensity: .3 }); A.cha = cha;
  const jac = malla(new T.CylinderGeometry(RP + .12, RP + .12, HV * .82, 56, 1, true, Math.PI * .3, Math.PI * 1.4), cha, 0, Y0 + HV * .43, 0, false); jac.renderOrder = 3; cal.add(jac); [.02, .84].forEach(k => { const a = malla(new T.TorusGeometry(RP + .12, .03, 10, 60, Math.PI * 1.4), MAT.acero, 0, Y0 + HV * k, 0); a.rotation.set(Math.PI / 2, 0, Math.PI * .8 + 0); cal.add(a); });
  cal.add(tuberia([[-RP - .85, .42, 0], [-RP - .85, Y0 + .3, 0], [-RP - .1, Y0 + .3, 0]], { r: .06, pared: MAT.rojo, op: 1 }), flecha(MAT.rojo, -RP - .5, Y0 + .3, 0, [1, 0, 0], .9)); cal.add(tuberia([[-RP - .1, Y0 + HV * .72, 0], [-RP - .85, Y0 + HV * .72, 0], [-RP - .85, Y0 + HV * .72 + .5, 0]], { r: .06, pared: MAT.rojo, op: 1 }), flecha(MAT.rojo, -RP - .85, Y0 + HV * .72 + .56, 0, [0, 1, 0], .9));
  const sal = tuberia([[0, Y0 - .3, 0], [0, .3, 0], [0, .3, 1.35]], { r: .06, pared: MAT.acero, op: 1, codo: .15 }); cal.add(sal, valvula(0, .3, .95, .1, 'x')); A.ter = caratula(-.55, Y0 + HV + .42, .86, .19, -.4); cal.add(A.ter);
  /* la columna */
  const col = parte(new T.Group(), 'columna'), yb = Y0 + HV + .5, ye = yb + .22, yt = ye + np * HS + .8; G.add(col); col.add(brida(RC + .12, 0, yb + .02, 0, 'y', RC), brida(RC + .12, 0, yt, 0, 'y', RC), abierto(RC, yt - yb, MAT.vidrio, 0, (yt + yb) / 2, 0));
  const rej = y => { const g = new T.Group(); g.add(aro(RC - .02, .018, MAT.acero, 0, y, 0)); for (let i = -3; i <= 3; i++) { const z = i * RC / 4, w = 2 * Math.sqrt(RC * RC - z * z) - .04; g.add(caja(w, .02, .016, MAT.acero, 0, y, z)); } return g; }; col.add(rej(ye - .02), rej(ye + np * HS + .03));
  A.sec = []; const geos = {}; for (let k = 0; k < np; k++) { const m = new T.MeshStandardMaterial({ color: 0xffe884, metalness: .3, roughness: .5, side: T.DoubleSide, envMapIntensity: .5, emissive: 0x3a3012 }), s = seccion(HS, m), y = ye + (np - 1 - k + .5) * HS; s.position.y = y; if (k % 2) s.rotation.y = Math.PI / 2; col.add(s, aro(RC + .006, .012, MAT.acero, 0, y - HS / 2, 0)); A.sec.push({ m, y }); }
  // el distribuidor con sus chimeneas, el domo y las gotas que bajan
  const yd0 = ye + np * HS + .24; col.add(cil(RC - .03, .03, MAT.acero, 0, yd0, 0)); [[-.13, .1], [.15, .06], [0, -.17]].forEach(([x, z]) => col.add(cil(.05, .16, MAT.acero, x, yd0 + .08, z, 16))); A.dis = liquido(0xffe884, .85); const ld = cil(RC - .035, .07, A.dis, 0, yd0 + .05, 0); ld.renderOrder = 1; col.add(ld);
  col.add(torno([[RC, 0], [RC * .9, .16], [RC * .6, .3], [.17, .36], [.17, .5]], MAT.acero, 0, yt + .03, 0)); A.vap = burbujas(90, .015, 0xffffff, .85); col.add(A.vap); A.got = granos(50, new T.SphereGeometry(.016, 8, 6), new T.MeshBasicMaterial({ color: 0xffd54a })); col.add(A.got); A.zc = { y0: yb + .05, y1: yt, yg: ye }; A.yd0 = yd0;
  /* el condensador, su estructura y el divisor */
  const yr = yd0 + .26, yq = yr + .22, yk = Math.max(yq + 1.05, 4.6), rk = .36, xd = CX - .25, con = parte(new T.Group(), 'condensador'); G.add(con); const ca = abierto(rk, 1.7, MAT.vidrio, CX, yk, 0); ca.rotation.z = Math.PI / 2; con.add(ca);
  [-1, 1].forEach(s => { const t = malla(new T.SphereGeometry(rk, 36, 18, 0, 2 * Math.PI, 0, Math.PI / 2), MAT.azul, CX + s * .85, yk, 0); t.scale.y = .55; t.rotation.z = -s * Math.PI / 2; const a = malla(new T.TorusGeometry(rk + .03, .045, 12, 44), MAT.blanco, CX + s * .84, yk, 0); a.rotation.y = Math.PI / 2; con.add(t, a); });
  for (let i = 0; i < 19; i++) { const k = i ? (i < 7 ? 1 : 2) : 0, a = k ? (i - (k === 1 ? 1 : 7)) * 2 * Math.PI / (6 * k) : 0, t = cil(.026, 1.66, MAT.acero, CX, yk + k * .12 * Math.cos(a), k * .12 * Math.sin(a), 10); t.rotation.z = Math.PI / 2; con.add(t); } A.nie = burbujas(50, .016, 0xffffff, .8); con.add(A.nie); A.yk = yk;
  con.add(tuberia([[CX + 1.5, yk - .9, 0], [CX + 1.5, yk - .14, 0], [CX + 1, yk - .14, 0]], { r: .055, pared: MAT.azul, op: 1 }), flecha(MAT.azul, CX + 1.5, yk - .6, 0, [0, 1, 0], .9)); con.add(tuberia([[CX + 1, yk + .14, 0], [CX + 1.5, yk + .14, 0], [CX + 1.5, yk + .62, 0]], { r: .055, pared: MAT.azul, op: 1 }), flecha(MAT.azul, CX + 1.5, yk + .7, 0, [0, 1, 0], .9));
  G.add(estructura(CX, 0, 1.5, .84, 0, yk - rk - .06, { tapa: false })); [-.55, .55].forEach(d => G.add(caja(.12, .12, .84, MAT.estructura, CX + d, yk - rk, 0)));
  const div = parte(new T.Group(), 'divisor'), yv = yk + .85, am = [[.07, .32]]; G.add(div); for (let i = 0; i <= 18; i++) { const a = (1 - i / 9) * 1.27; am.push([.25 * Math.cos(a), .03 + .25 * Math.sin(a)]); } am.push([.07, -.27]); const amp = torno(am, MAT.vidrio, xd, yq, 0); amp.renderOrder = 3; amp.castShadow = false; div.add(amp);
  A.mez = liquido(0xffe884, .9); A.emb = new T.Group(); A.emb.position.set(xd, yq + .18, 0); const co = malla(new T.ConeGeometry(.09, .12, 22, 1, true), MAT.lamina, 0, -.02, 0); co.rotation.x = Math.PI; A.emb.add(co, cil(.022, .2, A.mez, 0, -.15, 0, 10)); div.add(A.emb);
  /* el recibo, la trampa fría y la bomba de vacío */
  const zr = 1.5, xr = xd, hr = 1.6, rr = .84, rec = parte(tanque({ x: xr, z: zr, y: .42, r: rr, h: hr, tapa: true }), 'recibo'); G.add(rec); A.rec = rec.userData.tanque; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; rec.add(cil(.05, .42, MAT.estructura, xr + Math.cos(a) * rr * .9, .21, zr + Math.sin(a) * rr * .9, 12)); } A.hr = hr; A.rr = rr;
  const xt = CX + 2.35, tr = parte(tanque({ x: xt, z: 0, y: 1.5, r: .3, h: .95, tapa: true, op: .7 }), 'trampa'); G.add(tr); tr.userData.tanque.poner({ nivel: .72, color: [92, 160, 236] }); G.add(estructura(xt, 0, .7, .7, 0, 1.42, { g: .06 }));
  const bo = parte(new T.Group(), 'bomba'), xb = xt + .1, zb = 1.35; G.add(bo); bo.add(caja(1.7, .1, .72, MAT.estructura, xb, .12, zb), motor(xb + .42, .5, zb, .24, .72)); const cu = cil(.33, .5, MAT.motor, xb - .38, .52, zb, 40); cu.rotation.z = Math.PI / 2; const ej = cil(.05, .4, MAT.acero, xb - .02, .5, zb, 14); ej.rotation.z = Math.PI / 2; bo.add(cu, ej, cil(.09, .22, MAT.acero, xb - .38, .92, zb, 20), cil(.07, .5, MAT.acero, xb - .55, 1.05, zb - .16, 18)); A.eje = caja(.12, .16, .05, MAT.amarillo, xb - .02, .5, zb); bo.add(A.eje);
  /* las líneas */
  const lin = (n, pts, o) => { const t = parte(tuberia(pts, o), n); G.add(t); A.tubos.push(t.userData.tuberia); return t.userData.tuberia; };
  A.lv = lin('lvapor', [[0, yt + .5, 0], [0, yv, 0], [xd - .35, yv, 0], [xd - .35, yk + .33, 0]], { r: .17, codo: .4, lleno: .8, op: .24, nube: true, gota: .02, max: 90 }); G.add(parte(brida(.27, 0, yt + .58, 0), 'lvapor')); A.man = caratula((xd - .35) * .52, yv + .42, .05, .2, 0); const vm = cil(.03, .3, MAT.acero, (xd - .35) * .52, yv + .2, 0, 10); G.add(parte(A.man, 'lvapor'), parte(vm, 'lvapor'));
  A.lc = lin('lcond', [[xd, yk - .34, 0], [xd, yq + .3, 0]], { r: .06, gota: .02 }); const yi = yr - .02;
  A.lr = lin('lreflujo', yi < yq - .1 ? [[xd - .23, yq - .03, 0], [1, yi + .04, 0], [.05, yi, 0]] : [[xd - .23, yq, 0], [.05, yi, 0]], { r: .06, gota: .022, codo: .16 }); const yh = 2.75;
  A.ld = lin('ldestilado', [[xd, yq - .24, 0], [xd, yh, 0], [xd, yh, zr], [xd, .42 + hr + .22, zr]], { r: .055, gota: .02, codo: .25 }); G.add(parte(valvula(xd, 3.05, 0, .1, 'y', 1), 'ldestilado'));
  A.lg = lin('vacio', [[CX + .55, yk + .3, 0], [CX + .55, yk + .95, 0], [xt, yk + .95, 0], [xt, 2.7, 0]], { r: .05, gota: .014, codo: .3, op: .16 }); A.lb = lin('vacio', [[xt + .28, 2.2, 0], [xb + .85, 2.2, 0], [xb + .85, 2.2, zb - .55], [xb - .38, 2.2, zb - .55], [xb - .38, 1.5, zb], [xb - .38, 1.02, zb]], { r: .05, gota: .014, codo: .16, op: .16 });
  A.lg2 = lin('vacio', [[xr + .5, .42 + hr + .15, zr], [xr + .5, 2.9, zr], [xt, 2.9, zr - .2], [xt, 2.9, 0]], { r: .035, gota: .012, codo: .16, op: .12 });
  Object.assign(A, { yt, yb, ye, yv, yk, yq, xd, xr, zr, xt, xb, zb });
  A.poner = (R, st, q) => {
    A.z = q; const V = q.queda / M.aRho(q.x, q.T), h = V / (Math.PI * .25) * E, cD = color(oxi(q.wD)), cW = color(oxi(q.w)); A.masa.scale.y = h; A.masa.position.y = Y0 + .01 + h / 2; A.sup = Y0 + h; tenir(A.liq, cW); [A.dis, A.mez].forEach(m => tenir(m, cD));
    A.sec.forEach((s, i) => tenir(s.m, color(oxi(q.et[i].w)).map(c => c * .92))); A.sec.forEach(s => s.m.emissive.multiplyScalar(.12)); const v = entre(st.aV / 225, .3, 1.8), f = A.f = st.aR / (st.aR + 1), k = 9 * Math.min(1.4, v); A.v = v;
    A.lv.poner({ color: cD.map(c => c + (255 - c) * .5), n: 7 * Math.min(1.5, .4 + .6 * v), vel: 1.1 + .9 * v }); A.lc.poner({ color: cD, n: k, vel: .7 }); A.lr.poner({ color: cD, n: k * f, vel: .7 }); A.ld.poner({ color: cD, n: k * (1 - f), vel: .7 }); [A.lg, A.lb, A.lg2].forEach(t => t.poner({ color: [190, 214, 236], n: 3, vel: 1 }));
    A.rec.poner({ nivel: q.m / M.aRho([1, 0, 0], 20) / (Math.PI * (A.rr / E) ** 2) * E, color: cD }); A.ter.userData.aguja.rotation.z = -entre((q.T - 70) / 60, -.5, .5) * 1.5 * Math.PI; A.man.userData.aguja.rotation.z = -(entre(st.aP / 100, 0, 1) - .5) * 1.5 * Math.PI; A.cha.emissiveIntensity = .12 + .3 * Math.min(1.5, R.a.kW / 21.65);
  };
  let tt = 0; A.mover = dt => {
    tt += dt; A.tubos.forEach(t => t.mover(dt)); A.her.userData.mover(dt, { x: 0, z: 0, r: RP - .12, y0: Y0 + .03, y1: A.sup, vel: .55 }, Math.min(1, .35 + .4 * A.v)); A.vap.userData.mover(dt, { x: 0, z: 0, r: RC - .06, y0: A.zc.y0, y1: A.zc.y1, vel: .9 }, Math.min(1, .5 * A.v + .2)); A.nie.userData.mover(dt, { x: CX, z: 0, r: .28, y0: A.yk - .3, y1: A.yk + .3, vel: .3 }, .8);
    for (let i = 0; i < 50; i++) { const a = azar(i, 2.1) * 6.283, r = (RC - .05) * Math.sqrt(azar(i, 3.3)), h = A.yd0 - A.zc.y0, y = A.yd0 - ((azar(i, 5.7) * h + tt * (.7 + .4 * azar(i, 1.9))) % h); if (i / 50 > .35 + .6 * A.f) A.got.userData.quitar(i); else A.got.userData.poner(i, r * Math.cos(a), y, r * Math.sin(a)); } A.got.userData.listo();
    const c = (tt % 5) / 5, s = c > A.f ? 1 : -1; A.giro = (A.giro || 0) + (s * .4 - (A.giro || 0)) * Math.min(1, dt * 9); A.emb.rotation.z = A.giro; A.eje.rotation.x += dt * 7;
  };
  return A;
}
export const alt = 'La rectificación por lotes del aceite al vacío en tres dimensiones: el calderín con su chaqueta, la columna con el empaque en secciones, el condensador, el divisor de reflujo, el recibo, la trampa fría y la bomba de vacío.';
export const escenas = { aceite: 'todo', 'politica-aceite': 'columna' };
export const focos = { todo: { dir: [-.2, .2, 1], margen: { x: 1.12, y: 1.06 } }, columna: { partes: ['columna', 'condensador', 'divisor', 'lreflujo', 'lvapor'], dir: [-.2, .13, 1], margen: { x: 1.3, y: 1.08 } } };
export const irA = { columna: 'politica-aceite', divisor: 'politica-aceite', calderin: 'aceite', recibo: 'aceite', bomba: 'aceite' };
export function rotulos(f, R, st, q, A) {
  const a = R.a, L = [], cima = { en: [(A.xd - .35) * .52, A.yv + .42, .05], corre: .22, lado: 'a', t: 'Cima, ' + un(a.Ttop, 1, '°C'), v: un(st.aP, 0, 'mbar') };
  const cal = { en: [0, Math.max(Y0 + .15, A.sup - .25), 0], corre: -RP - .1, lado: 'i', t: 'Calderín, ' + un(q.T, 1, '°C'), v: un(q.queda, 0, 'kg') + ' con ' + num(100 * q.w[1], 1) + NB + '% de linalol', clase: q.T > LIM ? 'mal' : '' };
  if (f === 'todo') L.push(cal, cima, { en: [0, (A.ye + A.yt) / 2 - .4, 0], corre: -RC, lado: 'i', t: 'Empaque', v: un(A.np * M.HETP, 2, 'm') + ' para ' + A.np + ' etapas' }, { en: [A.xr, .42 + Math.max(.3, A.rec.sup - .5), A.zr], corre: A.rr, lado: 'b', t: 'Recibo, ' + un(q.m, 0, 'kg'), v: num(q.ppm, q.ppm < 10 ? 1 : 0) + NB + 'mg/kg de linalol al salir' }, { en: [A.xb, .6, A.zb], lado: 'b', t: 'Bomba de vacío' }, { en: [A.xt, 2.1, 0], corre: .3, lado: 'd', t: 'Trampa fría' });
  if (f === 'columna') { L.push(cima, { en: [A.xd, A.yq, 0], corre: .27, lado: 'd', t: 'Divisor, R<sub>D</sub> = ' + num(st.aR, 1), v: un(st.aV / (st.aR + 1), 0, 'kg/h') + ' al recibo' }); const m = A.np > 5 ? 2 : 1; A.sec.forEach((s, i) => { if (i % m && i !== A.np - 1) return; const w = q.et[i].w[1]; L.push({ en: [0, s.y, 0], corre: i % 2 && m === 1 ? RC : -RC, lado: i % 2 && m === 1 ? 'd' : 'i', t: 'Etapa ' + (i + 1) + ', ' + un(q.et[i].T, 1, '°C'), v: (w < 1e-3 ? num(1e6 * w, 0) + NB + 'mg/kg' : num(100 * w, w < .01 ? 2 : 1) + NB + '%') + ' de linalol' }); }); }
  return L;
}
export const leyenda = () => `limoneno <i style="background:${degradado(RA)}"></i> linalol y citral`;
export const nombres = {
  calderin: (R, st, q) => ['Calderín', un(q.queda, 0, 'kg') + ' a ' + un(q.T, 1, '°C') + ' y ' + un(10 * R.a.pCal, 1, 'mbar')], columna: (R, st, q, A) => ['Columna empacada', A.np + ' secciones de 0,2032 m, una por etapa'], condensador: (R, st) => ['Condensador', 'Condensa ' + un(st.aV, 0, 'kg/h') + ' de vapor con agua helada'],
  divisor: (R, st) => ['Divisor de reflujo', num(st.aR, 1) + ' partes vuelven y una sale'], recibo: (R, st, q) => ['Recibo', kg(q.m) + ' de limoneno casi puro'], trampa: () => ['Trampa fría', 'Condensa lo que se escapa del condensador antes de la bomba'], bomba: (R, st) => ['Bomba de vacío', 'Mantiene la cima a ' + un(st.aP, 0, 'mbar')],
  lvapor: (R, st) => ['Vapor de la cima', un(st.aV, 0, 'kg/h') + ' a ' + un(R.a.Ttop, 1, '°C')], lcond: (R, st) => ['Condensado', un(st.aV, 0, 'kg/h')], lreflujo: (R, st) => ['Reflujo', un(st.aV * st.aR / (st.aR + 1), 0, 'kg/h')], ldestilado: (R, st) => ['Destilado', un(st.aV / (st.aR + 1), 0, 'kg/h')], vacio: () => ['Línea de vacío', 'Aire que entra por las juntas y vapor sin condensar']
};
