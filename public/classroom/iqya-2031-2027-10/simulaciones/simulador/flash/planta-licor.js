/* El preflash del licor: la bomba, el calentador en alto, la válvula de expansión, la mirilla y el tambor en corte. En «El flash
   por válvula» la línea llega directa, sin calentador. */
import { T, MAT, tenir, liquido, malla, cil, caja, aro, torno, abierto, brida, valvula, flecha, caratula, tuberia, burbujas, estructura, bomba, granos, azar, varilla } from '../piezas3d.js';
import { entre, parte, gC, kPa, kmol, por, color, claro, ley, recipiente, radioEn, masa, niebla, valvulaControl, visor, rompevortice, alivio, num, un, NB } from './piezas.js';
const CX = 2.05, RT = .86, HT = 2.95, YB = 1.5, YE = 3.12, YM = YB + 2.42, EM = 2 * RT / .8;   // EM: unidades del dibujo por metro del tambor de 0,8 m
const XC = [-2.35, -.75], RC = .42, P0 = [-2.3, .95], EB = .25;
const estado = (R, e) => e === 'valvula' ? R.v : R.l;

export const firma = (R, st, e) => e === 'valvula' ? 'sin' : 'con';
export function armar(R0, st0, e0) {
  const sin = e0 === 'valvula', G = new T.Group(), A = { G, tubos: [], ancla: {} }, linea = (n, pts, o) => { const t = parte(tuberia(pts, o), n); G.add(t); A[n] = t.userData.tuberia; A.tubos.push(t.userData.tuberia); return t; };
  /* la bomba y su línea */
  const b = bomba({ parte: 'bomba', impulsor: 'bomba', motor: 'bomba', gotas: 70 }), B = b.userData.bomba; b.scale.setScalar(EB); b.position.set(P0[0], B.base * EB, P0[1]); G.add(parte(b, 'bomba')); A.b = B; const pu = p => [P0[0] + p[0] * EB, B.base * EB + p[1] * EB, P0[1] + p[2] * EB], su = pu(B.succion), de = pu(B.descarga);
  linea('llega', [[-3.95, su[1], su[2]], su], { r: .085, gota: .024, max: 30 }); G.add(parte(valvula(-3.45, su[1], su[2], .11, 'x'), 'llega'), parte(brida(.17, -3.95, su[1], su[2], 'x'), 'llega'));
  const xs = -3.12, codo = [de, [de[0], 1.45, de[2]], [xs, 1.45, de[2]], [xs, 1.45, 0], [xs, YE, 0]]; linea('sube', sin ? [...codo, [.16, YE, 0]] : [...codo, [XC[0] - .36, YE, 0]], { r: .085, gota: .024, codo: .26, max: 110 });
  const mp = parte(caratula(xs, 2.35, .3, .17), 'sube'); mp.position.z = .22; G.add(mp, parte(varilla([xs, 2.35, 0], [xs, 2.35, .2], .022), 'sube')); A.mp = mp.userData.aguja;
  if (!sin) {
    /* el calentador en alto: coraza de vidrio, tubos de cobre, vapor de servicio arriba y condensado abajo */
    const c = parte(new T.Group(), 'calentador'), xm = (XC[0] + XC[1]) / 2, l = XC[1] - XC[0], hx = (r, h, m, x) => { const q = abierto(r, h, m, x, YE, 0); q.rotation.z = Math.PI / 2; return q; }; G.add(c, parte(estructura(xm, 0, 1.55, .95, 0, YE - RC - .2, { g: .075, tapa: false, piso: 1.3 }), 'estructura'));
    c.add(hx(RC, l, MAT.vidrio, xm)); const tu = granos(19, new T.CylinderGeometry(.036, .036, l + .02, 14), MAT.cobre); let i = 0; for (let f = -2; f <= 2; f++) { const n = 5 - Math.abs(f); for (let k = 0; k < n; k++) tu.userData.poner(i++, xm, YE + f * .145, (k - (n - 1) / 2) * .165, 1, 0, 0, Math.PI / 2); } tu.userData.listo(); c.add(tu);
    for (let k = 1; k <= 4; k++) { const s = k % 2 ? 1 : -1, q = malla(new T.CylinderGeometry(RC - .02, RC - .02, .022, 40, 1, false, s > 0 ? Math.PI * -.32 : Math.PI * .68, Math.PI * 1.28), MAT.acero, XC[0] + l * k / 5, YE, 0); q.rotation.z = Math.PI / 2; q.castShadow = false; c.add(q); }
    [-1, 1].forEach(s => { const x = s < 0 ? XC[0] : XC[1], a = cil(RC + .1, .05, MAT.blanco, x, YE, 0), d = cil(RC + .1, .05, MAT.blanco, x + s * .065, YE, 0), t = torno([[RC, 0], [RC, .1], [RC * .86, .22], [RC * .5, .3], [.1, .33]], MAT.acero, x + s * .09, YE, 0); a.rotation.z = d.rotation.z = Math.PI / 2; t.rotation.z = -s * Math.PI / 2; c.add(a, d, t); c.add(caja(.16, .26, .8, MAT.estructura, x - s * .22, YE - RC - .08, 0)); });
    A.niebla = granos(150, new T.SphereGeometry(.017, 8, 5), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85 })); c.add(A.niebla);
    linea('servicio', [[XC[1] - .3, YE + 1.35, -.9], [XC[1] - .3, YE + 1.35, 0], [XC[1] - .3, YE + RC, 0]], { r: .085, op: .2, nube: true, gota: .02, max: 70 }); G.add(parte(brida(.16, XC[1] - .3, YE + 1.35, -.9, 'z', .08), 'servicio'), parte(brida(.12, XC[0] + .3, 1.95, -.9, 'z', .05), 'condensado'), parte(valvula(XC[1] - .3, YE + .85, 0, .1, 'y', 1), 'servicio'), parte(brida(.17, XC[1] - .3, YE + RC + .1, 0), 'servicio'));
    linea('condensado', [[XC[0] + .3, YE - RC, 0], [XC[0] + .3, 1.95, 0], [XC[0] + .3, 1.95, -.9]], { r: .05, gota: .018, codo: .14 }); G.add(parte(caja(.2, .2, .18, MAT.laton, XC[0] + .3, 2.2, 0), 'condensado'), parte(cil(.075, .09, MAT.laton, XC[0] + .3, 2.34, 0, 6), 'condensado'));
    linea('caliente', [[XC[1] + .36, YE, 0], [.16, YE, 0]], { r: .085, gota: .024, max: 30 }); A.ancla.cal = [xm, YE, RC]; const tc = parte(caratula(-.16, YE + .42, .02, .15), 'caliente'); G.add(tc, parte(cil(.02, .32, MAT.acero, -.16, YE + .22, 0, 10), 'caliente')); A.tc = tc.userData.aguja;
  } else {
    // dos apoyos de tubería y los instrumentos de la línea
    [-2.2, -.7].forEach(x => { const g = parte(new T.Group(), 'sube'); g.add(caja(.1, YE - .1, .1, MAT.estructura, x, (YE - .1) / 2, 0), caja(.34, .04, .34, MAT.estructura, x, .02, 0), caja(.34, .06, .3, MAT.estructura, x, YE - .12, 0)); G.add(g); });
    const t1 = parte(caratula(-1.5, YE + .5, .02, .22), 'sube'), t2 = parte(caratula(-.35, YE + .5, .02, .22), 'sube'); G.add(t1, t2, parte(cil(.022, .4, MAT.acero, -1.5, YE + .22, 0, 10), 'sube'), parte(cil(.022, .4, MAT.acero, -.35, YE + .22, 0, 10), 'sube')); A.tc = t1.userData.aguja; A.ml = t2.userData.aguja;
  }
  /* la válvula de expansión y la mirilla */
  A.vx = parte(valvulaControl(.38, YE, 0, .125), 'expansion'); G.add(A.vx); linea('mezcla', [[.6, YE, 0], [CX - RT + .06, YE, 0]], { r: .1, gota: .03, nube: true, max: 60 }); const mi = parte(new T.Group(), 'mirilla'); G.add(mi); { const q = abierto(.155, .24, MAT.vidrio, .88, YE, 0); q.rotation.z = Math.PI / 2; mi.add(q, brida(.2, .74, YE, 0, 'x', .1), brida(.2, 1.02, YE, 0, 'x', .1)); }
  /* el tambor */
  const t = parte(new T.Group(), 'tambor'); t.position.set(CX, YB, 0); G.add(t); t.add(recipiente(RT, HT)); for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, x = Math.cos(a) * (RT - .06), z = Math.sin(a) * (RT - .06); t.add(cil(.065, YB + .3, MAT.estructura, x, -(YB - .3) / 2, z, 18), cil(.15, .04, MAT.estructura, x, -YB + .02, z, 24)); }
  const ra = radioEn(RT, HT); A.nube = masa(ra, .13, .03); A.nube.children.forEach(m => { m.material.depthWrite = false; m.renderOrder = 2; }); A.liq = masa(ra, .74); t.add(A.liq, A.nube);
  const pl = parte(new T.Group(), 'placa'); pl.add(caja(.03, .62, .74, MAT.acero, -RT + .34, YE - YB, 0), caja(.24, .03, .74, MAT.acero, -RT + .23, YE - YB + .3, 0)); [-1, 1].forEach(s => pl.add(caja(.3, .03, .03, MAT.acero, -RT + .2, YE - YB - .1, s * .3))); t.add(pl); G.add(parte(brida(.2, CX - RT - .06, YE, 0, 'x', .1), 'tambor'));
  const ma = parte(niebla(RT - .03, .2), 'malla'); ma.position.y = YM - YB; t.add(ma, parte(rompevortice(0, -.36, 0, .17), 'tambor'));
  // los hilos que escurren de la placa, las gotas y el vapor que sube
  A.hm = liquido(0x5b9be0, .95); A.hilos = [-.26, -.09, .09, .26].map(z => { const h = cil(.02, 1, A.hm, -RT + .35, 0, z, 10); h.castShadow = false; t.add(h); return h; }); A.gotas = granos(130, new T.SphereGeometry(.026, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff })); t.add(A.gotas); A.sube_ = burbujas(170, .013, 0xffffff, .85); t.add(A.sube_);
  A.vis = parte(visor(CX + RT + .2, YB + .12, YB + 1.95, 0, CX + RT - .02), 'visor'); G.add(A.vis);
  const te = parte(caratula(CX - RT - .3, YB + .22, .1, .19), 'termometro'); G.add(te, parte(varilla([CX - RT - .3, YB + .22, .08], [CX - .5, YB + .22, .08], .022), 'termometro')); A.te = te.userData.aguja;
  G.add(parte(alivio(CX - .42, YB + HT + .34, 0, .95), 'alivio')); const pm = parte(caratula(CX + .46, YB + HT + .78, .02, .18), 'manometro'); G.add(pm, parte(cil(.02, .42, MAT.acero, CX + .46, YB + HT + .46, 0, 10), 'manometro')); A.pm = pm.userData.aguja;
  /* las dos salidas */
  const yt = YB + HT + RT * .5, yv = yt + .62; linea('lvapor', [[CX, yt - .02, 0], [CX, yv, 0], [CX + 1.02, yv, 0]], { r: .13, codo: .3, lleno: .84, op: .3, nube: true, gota: .02, max: 90 }); G.add(parte(brida(.24, CX, yt + .1, 0), 'lvapor')); A.vp = parte(valvulaControl(CX + 1.22, yv, 0, .125), 'presion'); G.add(A.vp); linea('lvapor2', [[CX + 1.44, yv, 0], [CX + 2, yv, 0]], { r: .13, lleno: .84, op: .3, nube: true, gota: .02 }); G.children.at(-1).userData.parte = 'lvapor'; G.add(parte(flecha(MAT.blanco, CX + 2.2, yv, 0, [1, 0, 0], 1.1), 'lvapor'));
  const yl = .5; linea('lliquido', [[CX, YB - RT * .5 + .02, 0], [CX, yl, 0], [CX + 1.02, yl, 0]], { r: .1, gota: .028, codo: .24 }); G.add(parte(brida(.2, CX, YB - RT * .5 - .12, 0), 'lliquido')); A.vn = parte(valvulaControl(CX + 1.22, yl, 0, .115), 'nivel'); G.add(A.vn); linea('lliquido2', [[CX + 1.43, yl, 0], [CX + 2, yl, 0]], { r: .1, gota: .028 }); G.children.at(-1).userData.parte = 'lliquido'; G.add(parte(flecha(MAT.blanco, CX + 2.2, yl, 0, [1, 0, 0], 1.1), 'lliquido'));
  Object.assign(A.ancla, { vapor: [CX, yv - .1, 0], liquido: [CX + 1.22, yl - .16, 0], tambor: [CX, YB + 1.25, RT] });

  A.poner = (R, st, q0, e) => {
    const s = A.s = estado(R, e), cF = color('EA', s.z), cL = color('EA', s.x), hay = s.psi > 0, cV = color('EA', hay ? s.y : s.yb || s.y), F = st.F, nF = 5 * Math.sqrt(F / 100), vF = .3 + .5 * Math.min(2, F / 100), giro = a => -entre(a - .5, -.5, .5) * 1.5 * Math.PI, V = s.V, L = s.L;
    A.b.poner({ rel: 1, n: 1, vel: .5 + .5 * Math.min(2, F / 100), giro: 6, cav: 0, colores: () => cF }); ['llega', 'sube', 'caliente'].forEach(k => A[k] && A[k].poner({ color: cF, n: nF, vel: vF }));
    // si la presión de la línea no alcanza, el licor llega hirviendo: burbujas en toda la tubería
    A.hierve = e === 'valvula' && s.antes; if (e === 'valvula') { A.sube.poner({ color: A.hierve ? claro(cF, .45) : cF, n: A.hierve ? 13 : nF, vel: A.hierve ? 1.3 : vF }); A.tc.rotation.z = giro((s.TF - 60) / 140); A.ml.rotation.z = A.mp.rotation.z = giro(s.pl / 2000); } else { A.tc.rotation.z = giro((s.T - 50) / 65); A.mp.rotation.z = giro(.42); }
    const Q = R.c.Q; if (A.servicio) { const f = entre(Q / 700, .04, 1); A.servicio.poner({ color: [235, 243, 250], n: 6 + 16 * f, vel: .5 + 1.4 * f }); A.condensado.poner({ color: [64, 128, 214], n: 3 + 9 * f, vel: .5 }); A.fq = .12 + .88 * f; }
    A.vx.userData.poner(entre(F / 300, .06, 1)); A.mezcla.poner({ color: hay ? claro(cF, .3 * Math.min(1, 3 * s.psi)) : cF, n: hay ? 10 + 60 * Math.min(1, s.psi * 2.2) : 0, vel: vF * (1 + 2 * s.psi) });
    // el nivel es el de cinco minutos de líquido en un tambor de 0,8 m
    const QL = L * (s.x * 46.068 + (1 - s.x) * 18.015) / s.t.rL / 60 * 5 / (Math.PI * .16), nv = L > 1e-6 ? entre(QL * EM, .06, 1.28) : -.42; A.nv = nv; A.liq.userData.poner(-RT * .5 + .02, nv, cL); A.liq.visible = L > 1e-6; A.nube.userData.poner(Math.max(nv, -RT * .5 + .02), HT + RT * .5 - .02, cV); A.nube.visible = hay; A.vis.userData.poner(YB + nv, cL);
    A.uso = s.t.v / s.t.vm; A.V = V; A.L = L; tenir(A.hm, cL); const y0 = YE - YB - .3, l = Math.max(.02, y0 - nv); A.hilos.forEach((h, i) => { h.visible = L > 1e-6; h.scale.set(.6 + .6 * Math.sqrt(L / 100), l, .6 + .6 * Math.sqrt(L / 100)); h.position.y = y0 - l / 2; }); A.gotas.material.color.setRGB(...claro(cL, .25).map(q => q / 255), T.SRGBColorSpace); A.sube_.material.color.setRGB(...claro(cV, .55).map(q => q / 255), T.SRGBColorSpace);
    A.te.rotation.z = giro((s.T - 50) / 65); A.pm.rotation.z = giro(s.p / 150); const fv = entre(Math.sqrt(V / 100), 0, 1.5); A.lvapor.poner({ color: claro(cV, .35), n: hay ? 5 + 16 * fv : 0, vel: .5 + 1.5 * fv, vacio: !hay }); A.lvapor2.poner({ color: claro(cV, .35), n: hay ? 5 + 16 * fv : 0, vel: .5 + 1.5 * fv, vacio: !hay }); A.vp.userData.poner(entre(V / s.p * 73.7 / 150, 0, 1));
    const fl = Math.sqrt(L / 100); ['lliquido', 'lliquido2'].forEach(k => A[k].poner({ color: cL, n: L > 1e-6 ? 5 * fl : 0, vel: .25 + .5 * fl, vacio: L <= 1e-6 })); A.vn.userData.poner(entre(L / 250, 0, 1));
  };
  let tt = 0; A.mover = dt => {
    tt += dt; A.tubos.forEach(q => q.mover(dt)); A.b.mover(dt); if (A.niebla) nubeHx(A, tt);
    const n = A.V > 0 ? .25 + .75 * entre(Math.sqrt(A.V / 100), 0, 1) : 0, g = A.gotas.userData, u = A.uso, ys = YE - YB - .1; A.sube_.userData.mover(dt, { x: 0, z: 0, r: RT - .1, y0: Math.max(A.nv, 0) + .05, y1: HT + .3, vel: .5 + 1.1 * n }, n);
    // las gotas gruesas caen; las finas suben con el vapor hasta la malla y, si el vapor va demasiado rápido, la cruzan
    for (let i = 0; i < g.n; i++) { if (!(A.V > 0) || A.L <= 0 || i / g.n > .35 + .65 * n) { g.quitar(i); continue; } const fina = azar(i, 7.1) < .35 + .5 * Math.min(1, u), w = (azar(i, 2.7) + tt * (fina ? .28 + .3 * Math.min(1.5, u) : .5)) % 1, a = (azar(i, 3.9) - .5) * 1.2, d = .2 + (RT * 1.55 - .2) * azar(i, 5.3), k = Math.min(1, 2.2 * w), x = -RT + .36 + d * k * Math.cos(a), z = d * k * Math.sin(a) * .9; if (x * x + z * z > (RT - .06) ** 2) { g.quitar(i); continue; } let y; if (fina) y = ys + (u > 1 ? HT + .3 - ys : YM - YB - .1 - ys) * w; else y = ys + .5 * w - (ys + .5 - A.nv) * w * w; g.poner(i, x, y, z, fina ? .55 : 1.1); } g.listo();
  };
  return A;
}
// el vapor de servicio que envuelve los tubos: puntos que caen despacio hacia el fondo de la coraza
function nubeHx(A, t) { const m = A.niebla, M = nubeHx.M || (nubeHx.M = new T.Matrix4()), n = m.count; for (let i = 0; i < n; i++) { if (i / n > A.fq) { M.makeScale(0, 0, 0); m.setMatrixAt(i, M); continue; } const a = azar(i, 1.9) * 2 * Math.PI, r = (RC - .05) * Math.sqrt(azar(i, 2.9)), z = r * Math.sin(a), h = Math.sqrt((RC - .04) ** 2 - z * z), y = h - 2 * h * ((azar(i, 4.7) + t * (.12 + .15 * azar(i, 6.1))) % 1), x = XC[0] + .06 + (XC[1] - XC[0] - .12) * azar(i, 8.3); M.makeScale(1, 1, 1); M.setPosition(x, YE + y, z); m.setMatrixAt(i, M); } m.instanceMatrix.needsUpdate = true; }

export const alt = 'El preflash del licor en tres dimensiones: la bomba, el calentador en alto, la válvula de expansión, la mirilla y el tambor vertical en corte, con la placa desviadora, la malla y las dos salidas.';
export const escenas = { palanca: 'todo', calor: 'todo', valvula: 'todo' };
export const focos = { todo: { dir: [-.3, .2, 1], margen: { x: 1.02, y: 1.0 } } };
export const irA = { calentador: 'calor', servicio: 'calor', tambor: 'palanca', lvapor: 'palanca', expansion: 'valvula' };
export function rotulos(f, R, st, q, A, e) {
  const s = A.s, an = A.ancla, v = { en: an.vapor, corre: -.13, lado: 'i', t: 'Vapor, ' + (s.psi > 0 ? num(s.V, s.V < 9.95 ? 1 : 0) + NB + 'kmol/h' : 'no hay'), v: s.psi > 0 ? por(s.y) + ' de etanol' : 'el licor no hierve', clase: s.psi > 0 ? '' : 'mal' }, l = { en: an.liquido, lado: 'b', t: 'Líquido, ' + (s.L > 1e-6 ? num(s.L, 0) + NB + 'kmol/h' : 'no hay'), v: s.L > 1e-6 ? por(s.x) + ' de etanol' : 'todo es vapor', clase: s.L > 1e-6 ? '' : 'mal' }, t = { en: [CX, YB + .5, 0], corre: RT, lado: 'd', t: 'Tambor a ' + kPa(s.p), v: gC(s.T) };
  if (e === 'valvula') return [{ en: [-1.5, YE + .5, 0], corre: -.22, lado: 'i', t: 'Licor a ' + un(s.pl, 0, 'kPa'), v: gC(s.TF), clase: s.antes ? 'mal' : '' }, v, l, t, { en: [.38, YE + .75, 0], lado: 'a', t: 'Válvula', v: s.antes ? 'llega hirviendo' : 'baja a ' + kPa(s.p), clase: s.antes ? 'mal' : '' }, { en: [.62, YE - .2, 0], lado: 'b', t: 'Mirilla', v: s.psi > 0 ? por(s.psi) + ' vapor' : 'sin burbujas' }];
  const c = { en: [(XC[0] + XC[1]) / 2 - .3, YE + RC, 0], lado: 'a', t: 'Calentador', v: un(R.c.Q, 0, 'kW') }, k = { en: [-3.12, 2.75, 0], corre: -.09, lado: 'i', t: 'Licor, ' + un(st.F, 0, 'kmol/h'), v: e === 'calor' ? 'llega a ' + gC(st.Tal, 0) : por(s.z) + ' de etanol' };
  return e === 'calor' ? [c, t, k, v, l] : [v, l, t, k, c];
}
export const leyenda = () => ley('agua', 'etanol');
const S = A => A.s;
export const nombres = {
  bomba: (R, st) => ['Bomba', 'Sube la presión del licor para que no hierva en la línea'], llega: (R, st, q, A) => ['Licor', un(st.F, 0, 'kmol/h') + ' con ' + por(S(A).z) + ' de etanol'], sube: (R, st, q, A) => ['Licor', un(st.F, 0, 'kmol/h') + ' con ' + por(S(A).z) + ' de etanol'], caliente: (R, st, q, A) => ['Licor caliente', 'Va a presión y sigue líquido hasta la válvula'],
  calentador: R => ['Calentador', un(R.c.Q, 0, 'kW') + ' de vapor de servicio que condensa afuera de los tubos'], servicio: () => ['Vapor de servicio', 'Condensa y le entrega su calor al licor'], condensado: () => ['Trampa de condensado', 'Deja salir el agua y retiene el vapor'], estructura: () => ['Estructura', 'Sostiene el calentador a la altura de la entrada del tambor'],
  expansion: (R, st, q, A) => ['Válvula de expansión', 'Baja la presión hasta ' + kPa(S(A).p)], mirilla: (R, st, q, A) => ['Mirilla', S(A).psi > 0 ? 'Aquí ya van las primeras burbujas' : 'No hay burbujas'], mezcla: (R, st, q, A) => ['Mezcla', por(S(A).psi) + ' de los moles es vapor'], placa: () => ['Placa desviadora', 'Frena el chorro para que no levante gotas'],
  tambor: (R, st, q, A) => ['Tambor', gC(S(A).T) + ' y ' + kPa(S(A).p)], malla: (R, st, q, A) => ['Malla eliminadora de niebla', A.uso > 1 ? 'El vapor va demasiado rápido y se lleva las gotas' : 'Retiene las gotas finas que suben con el vapor'], visor: () => ['Visor de nivel', 'Marca el nivel del líquido adentro'], termometro: (R, st, q, A) => ['Termómetro', gC(S(A).T)], manometro: (R, st, q, A) => ['Manómetro', kPa(S(A).p)], alivio: () => ['Válvula de alivio', 'Se abre sola si sube demasiado la presión'],
  lvapor: (R, st, q, A) => ['Vapor', kmol(S(A).V) + ' con ' + por(S(A).y) + ' de etanol'], presion: (R, st, q, A) => ['Válvula de presión', 'Mantiene el tambor a ' + kPa(S(A).p)], lliquido: (R, st, q, A) => ['Líquido', kmol(S(A).L) + ' con ' + por(S(A).x) + ' de etanol'], nivel: () => ['Válvula de nivel', 'Se abre más cuando sube el nivel']
};
