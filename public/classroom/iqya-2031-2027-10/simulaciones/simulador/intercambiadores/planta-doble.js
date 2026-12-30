/* El intercambiador de doble tubo: las horquillas del estado, una por una, en una o varias torres de soportes. El tubo
   interior va entero y el exterior es de vidrio, con el fluido del ánulo al fondo; cada uno con el color de su perfil. */
import { T, MAT, malla, cil, caja, brida, barra } from '../piezas3d.js';
import { en, entre, claro, datos, comun, conducto, geoCano, eje, tubo, gotas, boquilla, termo, bombaMotor, muestra, ponerMuestra, mostrar, potencias, may, V } from './piezas.js';
const XL = window.XL, { num, un, NB } = XL, G0 = comun('dp');
export const firma = R => { const r = R.dp, g = r.geo; return [g.nhp, g.size.id, g.Lleg, r.arr, r.steam].join(); };
export function armar(R0) {
  const R = R0.dp, g = R.geo, G = new T.Group(), A = { G, an: {} }, n = g.nhp, par = R.arr === 'paralelo', partes = {}, P = k => partes[k] || (partes[k] = Object.assign(new T.Group(), { userData: { parte: k } }), G.add(partes[k]), partes[k]);
  // las torres: hasta nueve horquillas una sobre otra; si hay más, se reparten en torres que van una detrás de la otra
  const nT = Math.ceil(n / 9), por = Math.ceil(n / nT), niv = 2 * por, p = Math.min(.62, 3.9 / niv), Ro = Math.min(p * .41, .2) * Math.pow(g.D2 / .1023, .3), Ri = Ro * (.34 + .38 * g.d / g.D2), LV = 5.4 * Math.pow(g.Lleg / 6.096, .7), xa = -LV / 2, xb = LV / 2, y0 = .85, dz = Math.max(.62, Ro * 4);
  const ramas = [], pts = [], zT = t => (nT - 1) * dz / 2 - t * dz; for (let t = 0, h = 0; t < nT; t++) { const m = Math.min(por, n - h), sube = t % 2 === 0; for (let i = 0; i < 2 * m; i++) { const k = sube ? i : 2 * m - 1 - i; ramas.push({ y: y0 + k * p, z: zT(t), ida: i % 2 === 0, t }); } h += m; }
  Object.assign(focos.coef, por < 3 ? { alto: .2, margen: { x: 1.2, y: 1.5 } } : { alto: -.5, margen: { x: 1.03, y: 1.1 } }); // con pocas horquillas la muestra quedaría bajo los botones
  // el camino del tubo interior, de la primera rama a la última, con sus curvas afuera de los tubos exteriores
  const xe = xa - .28, xr = xb + .1; ramas.forEach(({ y, z, ida }) => { pts.push([ida ? xe : xr, y, z], [ida ? xr : xe, y, z]); }); pts[0][0] = xa - .5; pts[pts.length - 1][0] = xa - .5;
  const ej = eje(pts, p * .5, .55); A.tin = conducto(ej, Ri, { n: ramas.length > 40 ? 8 : 12, raya: .7 }); const tb = P('interior'); tb.add(A.tin.m);
  // el ánulo sigue el mismo camino: en cada rama, el fluido al fondo y el vidrio delante; en cada vuelta, su cabezal o su puente
  const N = ramas.length, u0 = i => i / N, An = P('anulo'), Vd = P('exterior'); A.anu = ramas.map(({ y, z, ida }, i) => { const c = conducto(eje([[ida ? xa : xb, y, z], [ida ? xb : xa, y, z]], .1, .6), Ro * .95, { n: 14, lado: T.BackSide, raya: 0 }); An.add(c.m); const v = new T.Mesh(geoCano([V([xa, y, z]), V([xb, y, z])], Ro, 16), MAT.vidrio); v.renderOrder = 5; Vd.add(v); return { c, a: u0(i), b: u0(i + 1) }; });
  const bri = N > 40 ? 0 : 1, S = P('soportes'); ramas.forEach(({ y, z }) => { [xa, xb].forEach(x => { const d = cil(Ro * 1.45, .05, MAT.blanco, x, y, z, 24); d.rotation.z = Math.PI / 2; Vd.add(d); if (bri) { const e = cil(Ro * 1.2, .09, MAT.acero, x + (x < 0 ? -.05 : .05), y, z, 24); e.rotation.z = Math.PI / 2; Vd.add(e); } }); });
  A.pu = []; for (let i = 0; i + 1 < N; i++) {
    const a = ramas[i], b = ramas[i + 1]; if (i % 2 === 0) { // el cabezal de retorno, que une los dos ánulos por atrás
      const ym = (a.y + b.y) / 2, r = Ro * 1.12, h = malla(new T.CapsuleGeometry(r, p, 8, 20), MAT.vidrio, xb + .06 + r * 1.1, ym, a.z, false); h.scale.x = 1.35; h.renderOrder = 6; Vd.add(h); Vd.add(caja(.05, p + 2.9 * Ro, Ro * 2.9, MAT.blanco, xb + .03, ym, a.z));
    } else { const x = xa + .34, c = tubo([[x, a.y, a.z], [x, b.y, b.z]].map((q, j, l) => { const o = V(l[1 - j]).sub(V(q)).normalize().multiplyScalar(Ro * .9); return [q[0] + o.x, q[1] + o.y, q[2] + o.z]; }), Ro * .5, { raya: .3 }); P('puentes').add(c.g); A.pu.push({ c, u: u0(i + 1) }); }
  }
  A.gt = gotas(Math.round(entre(N * 14, 60, 420)), Math.max(.018, (Ro - Ri) * .4), (u, i) => { const k = Math.min(N - 1, Math.floor(u * N)), f = u * N - k, r = ramas[k], w = 2 * Math.PI * ((i * .618) % 1), q = (Ro * .95 + Ri) / 2; return [r.ida ? xa + LV * f : xb - LV * f, r.y + q * Math.sin(w), r.z + q * Math.cos(w)]; }); An.add(A.gt.m);
  // los soportes: dos marcos por torre, con una ménsula debajo de cada rama
  const top = y0 + (niv - 1) * p + Ro + .18, zz = [zT(0) + dz * .5, zT(nT - 1) - dz * .5]; [-.3, .3].forEach(f => { const x = LV * f; for (let t = 0; t <= nT; t++) { const z = zT(0) + dz * .5 - t * dz; S.add(caja(.08, top, .08, MAT.estructura, x, top / 2, z), caja(.3, .04, .26, MAT.estructura, x, .02, z)); } S.add(barra([x, top, zz[0]], [x, top, zz[1]], .08)); });
  const me = new T.InstancedMesh(new T.BoxGeometry(.07, .035, dz), MAT.estructura, 2 * N), Q = new T.Matrix4(); ramas.forEach(({ y, z }, i) => [-.3, .3].forEach((f, j) => me.setMatrixAt(2 * i + j, Q.makeTranslation(LV * f, y - Ro - .018, z)))); me.castShadow = true; me.frustumCulled = false; S.add(me, barra([-LV * .3, top - .05, zz[1]], [LV * .3, top - .05, zz[1]], .06), barra([-LV * .3, .35, zz[1]], [LV * .3, .35, zz[1]], .06));
  // las boquillas: el tubo interior entra por la primera rama; el ánulo, por la última en contracorriente o por la primera en paralelo
  const r1 = ramas[0], r2 = ramas[N - 1], rn = Math.max(.055, Ro * .55), B = P('boquillas'), xo = xa + .16, yu = z => z.y > y0 + p * .5 ? 1 : -1, sg = r2.t % 2 ? -1 : 1, f = { flecha: 1, s: .5 };
  const aIn = par ? r1 : r2, aOut = par ? r2 : r1, dIn = aIn === r1 ? -1 : sg, dOut = aOut === r1 ? -1 : sg, fr = { flecha: 1, s: .46 };
  A.si = boquilla([xa - .5, r2.y, r2.z], [-1, 0, 0], Ri, .05, f); A.sa = boquilla([xo, aOut.y + dOut * Ro * .9, aOut.z], [0, dOut, 0], rn, dOut < 0 ? .1 : .16, dOut < 0 ? {} : fr); B.add(A.si, A.sa, brida(Ri * 1.8, xa - .5, r1.y, r1.z, 'x', Ri)); if (dOut < 0) { const q = [xo, aOut.y - Ro - .16, aOut.z], c = malla(new T.SphereGeometry(rn * 1.3, 18, 12), MAT.acero, ...q); A.sa = boquilla(q, [0, 0, 1], rn, dz * .5 + .12, fr); B.add(c, A.sa); }
  // las líneas de llegada con sus bombas
  const w = potencias(R, G0.est(R0)), pB = P('bombas'), LI = P('lineas'), EN = P('entradas'), zF = zT(0) + 1.15, bt = bombaMotor(xa - 1.5, zF, w.st, -1), a = bt.userData.sal; pB.add(bt); A.lt = tubo([a, [a[0], Math.max(r1.y, a[1] + .12), a[2]], [a[0], Math.max(r1.y, a[1] + .12), r1.z], [xa - .52, r1.y, r1.z]], Math.min(Ri, .1), { codo: .2 }); LI.add(A.lt.g);
  const yA = aIn.y + dIn * Ro, zA = aIn.z, yT = Math.max(top, yA) + .45, abajo = dIn < 0; A.en = [xo, yA + dIn * .16, zA]; B.add(boquilla([xo, yA - dIn * Ro * .1, zA], [0, dIn, 0], rn, .14));
  if (R.steam) { const y = abajo ? yA - .3 : yT; A.ls = abajo ? tubo([[xo, y, zA + 1.6], [xo, y, zA], [xo, yA - .1, zA]], rn, { codo: .15 }) : tubo([[xa - 1.9, y, zA], [xo, y, zA], [xo, yA + .1, zA]], rn, { codo: .25 }); A.pS = abajo ? [xo, y, zA + 1.5] : [xa - 1.4, y, zA]; LI.add(boquilla(abajo ? [xo, y, zA + 1.56] : [xa - 1.86, y, zA], abajo ? [0, 0, 1] : [-1, 0, 0], rn, .05)); }
  else { const bs = abajo ? bombaMotor(xo + 1.5, zF + .1, w.ss, 1) : bombaMotor(xa - 1.5, zT(nT - 1) - .9, w.ss, -1), b = bs.userData.sal; pB.add(bs); A.bs = bs; const y = abajo ? Math.min(yA - .26, .5) : yT; A.ls = abajo ? tubo([b, [b[0], b[1] + .15, b[2]], [xo, b[1] + .15, b[2]], [xo, y, b[2]], [xo, y, zA], [xo, yA - .1, zA]], rn, { codo: .12 }) : tubo([b, [b[0], y, b[2]], [xo, y, b[2]], [xo, y, zA], [xo, yA + .1, zA]], rn, { codo: .22 }); A.pS = abajo ? [b[0] - .4, b[1] + .15, b[2]] : [b[0], y * .62, b[2]]; }
  LI.add(A.ls.g); A.ent = [boquilla([xo, yA + dIn * .14, zA], [0, dIn, 0], rn, .03, { flecha: -1, s: abajo ? .3 : .5 }), boquilla([xa - .52, r1.y, r1.z], [-1, 0, 0], Ri, .03, { flecha: -1, s: .5 })]; EN.add(...A.ent);
  A.te = [termo([a[0] + .0, Math.max(r1.y, a[1] + .12), (a[2] + r1.z) / 2], [0, 1, 0], .12), termo(abajo ? [xo + .5, A.pS[1], zF + .1] : [xa - .6, yT, R.steam ? zA : zT(nT - 1) - .9], [0, 1, 0], .12)]; LI.add(A.te[0]); if (!(abajo && R.steam)) LI.add(A.te[1]);
  A.muestra = muestra(xb + 2, 1.35, zT(0) + .5, { giro: -.42 }); G.add(A.muestra.g);
  const o = A.an, hs = R.hotShell, si = A.si.userData.punta, sa = A.sa.userData.punta, it = [a[0], a[1] + .05, a[2]], ld = dOut < 0 ? 'd' : 'a', lp = abajo ? 'd' : R.steam ? 'a' : 'i', e0 = A.ent[0].userData.punta, e1 = A.ent[1].userData.punta;
  Object.assign(o, hs ? { hi: A.pS, lhi: lp, ho: sa, lho: ld, ci: it, lci: 'i', co: si, lco: 'i' } : { hi: it, lhi: 'i', ho: si, lho: 'i', ci: A.pS, lci: lp, co: sa, lco: ld });
  Object.assign(o, { medio: [LV * .22, top, 0], f1: [-LV * .14, top, 0], f2: [LV * .1, y0 - Ro - .05, zT(0) + Ro], lf2: 'b', f3: [xb + .3, y0 + (niv - 1) * p * .85, zT(0)], lf3: 'd', f4: [xb + .3, y0 + (niv - 1) * p * .3, zT(0)], lf4: 'd', ut: [LV * .22, top, 0], lut: 'a', dt: si, ldt: 'i', ds: sa, lds: dOut < 0 ? 'b' : 'a', bt: bt.userData.eje, lbt: 'd' }); if (A.bs) { o.bs = A.bs.userData.eje; o.lbs = abajo ? 'd' : 'i'; }
  A.an0 = { hi: o.hi, lhi: o.lhi, ci: o.ci, lci: o.lci }; const l0 = abajo ? 'd' : 'a'; A.an1 = hs ? { hi: e0, lhi: l0, ci: e1, lci: 'i' } : { hi: e1, lhi: 'i', ci: e0, lci: l0 };
  A.detalle = () => [[LV * .05, y0 - Ro, zT(0) + Ro], 'b', n + (n === 1 ? ' horquilla de ' : ' horquillas de ') + g.size.name, 'ramas de ' + un(g.Lleg, 1, 'm') + (par ? ', en paralelo' : ', en contracorriente'), { sube: .4 }];
  A.poner = (R1, st, q, e) => {
    const R = R1.dp, D = datos(R, q, e), u = D.P.units[0], t = D.tono, dir = u.dirs[0]; A.R0 = R1; const x = s => dir > 0 ? s : 1 - s, Ta = s => en(u.shell, x(s)), Ti = s => en(u.tubes[0], x(s)), met = D.metal;
    A.tin.poner(met ? () => met : s => t(Ti(s)), D.vt); A.anu.forEach(({ c, a, b }) => c.poner(s => claro(t(Ta(a + (b - a) * s)), -.1))); A.pu.forEach(({ c, u }) => { const k = t(Ta(u)); c.poner(() => k, dir * D.vs); });
    A.gt.poner({ tono: s => claro(t(Ta(s)), .5), vel: dir * D.vs / (N * LV) }); const a = t(D.Tsi), b = t(D.Tti); A.ls.poner(() => a, D.vs); A.lt.poner(() => b, D.vt); A.sa.userData.tono(t(D.Tso)); A.si.userData.tono(t(D.Tto)); A.ent[0].userData.tono(a); A.ent[1].userData.tono(b);
    const f = v => (v - D.lo) / Math.max(D.hi - D.lo, .1); A.te[0].userData.poner(f(D.Tti)); A.te[1].userData.poner(f(D.Tsi)); ponerMuestra(A, R, D, q);
    const l = ['dentro', 'balance', 'costo'].includes(D.c); [LI, pB].forEach(g => mostrar(g, l)); mostrar(EN, !l); Object.assign(A.an, l ? A.an0 : A.an1);
  };
  A.mover = dt => { A.tin.mover(dt); A.pu.forEach(p => p.c.mover(dt)); A.gt.mover(dt); A.ls.mover(dt); A.lt.mover(dt); };
  return A;
}
export const alt = 'El intercambiador de doble tubo en tres dimensiones: las horquillas una sobre otra en sus soportes, con el tubo exterior de vidrio, el tubo interior entero, los puentes del ánulo, los cabezales de retorno y las bombas que alimentan cada lado.';
const EQ = ['interior', 'anulo', 'exterior', 'puentes', 'soportes', 'boquillas'], LIN = ['lineas', 'bombas'];
export const focos = {
  dentro: { partes: [...EQ, ...LIN], dir: [-.34, .24, 1], margen: { x: 1.03, y: 1.06 } },
  balance: { partes: [...EQ, ...LIN], dir: [-.95, .26, 1], margen: { x: 1.05, y: 1.05 } },
  mldt: { partes: [...EQ, 'entradas'], dir: [-.1, .12, 1], margen: { x: 1.06, y: 1.1 } },
  coef: { partes: ['muestra', ...EQ, 'entradas'], dir: [-.05, .18, 1], margen: { x: 1.03, y: 1.1 }, alto: -.5 },
  ensuciamiento: { partes: ['muestra', ...EQ, 'entradas'], dir: [.28, .22, 1], margen: { x: 1.03, y: 1.06 } },
  costo: { partes: [...EQ, ...LIN], dir: [-.5, .4, 1], margen: { x: 1.03, y: 1.05 } }
};
export const { escenas, rotulos, leyenda, tiempo } = G0;
export const irA = { interior: 'dp-coef', anulo: 'dp-coef', exterior: 'dp-dentro', puentes: 'dp-mldt', soportes: 'dp-costo', boquillas: 'dp-balance', lineas: 'dp-balance', bombas: 'dp-costo', muestra: 'dp-ensuciamiento' };
const vel = u => u == null ? '' : ', a ' + un(u, 2, 'm/s') + '. Se ve en cámara lenta', donde = (R, sh) => may(R.dp.hotShell === sh ? R.dp.hf.short : R.dp.cf.short);
export const nombres = {
  interior: R => ['Tubo interior', donde(R, false) + vel(R.dp.tube.u)], anulo: R => ['Ánulo', donde(R, true) + (R.dp.shell.u == null ? '; el espacio va ampliado' : vel(R.dp.shell.u) + ' y con el espacio ampliado')], exterior: R => ['Tubo exterior', R.dp.geo.nhp + ' horquillas de ' + R.dp.geo.size.name + ', con ramas de ' + un(R.dp.geo.Lleg, 1, 'm')],
  puentes: () => ['Puente del ánulo', 'Lleva el fluido del ánulo de una horquilla a la siguiente'], soportes: () => ['Soportes', 'Dos marcos con una ménsula por rama'], boquillas: R => ['Boquillas', may(R.dp.hf.short) + ' y ' + R.dp.cf.short], lineas: R => ['Líneas de llegada', may(R.dp.hf.short) + ' y ' + R.dp.cf.short], entradas: () => ['Boquillas de entrada', ''],
  bombas: () => ['Bombas de alimentación', 'Pagan la caída de presión de cada lado; no van a escala'], muestra: () => ['Pared del tubo interior, ampliada', 'El grueso de cada capa es su parte de 1/U']
};
