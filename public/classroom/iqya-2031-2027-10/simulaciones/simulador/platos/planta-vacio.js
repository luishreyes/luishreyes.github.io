/* La columna del aceite al vacío. En «Fondo», una columna con un tramo por etapa del interno escogido, teñida por su presión;
   en «Internos», las dos columnas a la misma escala: la de platos y la de empaque. */
import { liquido, tenir, malla, cil, caja, aro, torno, abierto, brida, flecha, burbujas, tuberia, caratula, rampa, degradado } from '../piezas3d.js';
import { M, T, MAT, parte, entre, claro, met, kPa, gC, cabeza, laminas, matLamina, pieza, relleno, tejido, pilaPlatos } from './piezas.js';
const XL = window.XL, { num, un, pct, NB } = XL;
export const escenas = { 'fondo-vacio': 'todo', internos: 'dos' };
// la temperatura a la que hierve el líquido del calderín a cada presión: azul la de la cima, naranja el límite
const RP = [[0, [96, 160, 236]], [.5, [234, 222, 150]], [1, [255, 160, 40]], [1.6, [235, 70, 40]]], ram = rampa(RP), col = (T0, Ti, Tm) => ram(entre((T0 - Ti) / Math.max(1, Tm - Ti), 0, 1.6));
export const firma = (R, st, e) => e === 'internos' ? ['d', R.pa.n, R.pa.D, R.ea.Z.toFixed(2), R.ea.D, st.emb, R.ea.lech.n].join('|') : ['f', st.intr, st.Ne].join('|');
export function armar(R, st, e) { return e === 'internos' ? dos(R, st) : una(R, st); }

function calderin(x, rp, y0, hv, rc) {
  const g = parte(new T.Group(), 'calderin'), fon = s => { const L = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI / 2; L.push([Math.max(.001, rp * Math.cos(a)), s * rp * .36 * Math.sin(a)]); } return L; };
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; g.add(cil(.05, y0 + .1, MAT.estructura, x + Math.cos(a) * rp * .92, (y0 + .1) / 2, Math.sin(a) * rp * .92, 12)); }
  const cha = new T.MeshStandardMaterial({ color: 0xff8d58, transparent: true, opacity: .28, side: T.DoubleSide, depthWrite: false, emissive: 0xff5a24, emissiveIntensity: .3 }), j = malla(new T.CylinderGeometry(rp + .09, rp + .09, hv * .8, 52, 1, true, Math.PI * .3, Math.PI * 1.4), cha, x, y0 + hv * .42, 0, false); j.renderOrder = 3;
  g.add(torno(fon(-1), MAT.acero, x, y0, 0), abierto(rp, hv, MAT.vidrio, x, y0 + hv / 2, 0), aro(rp, .035, MAT.acero, x, y0, 0), aro(rp, .035, MAT.acero, x, y0 + hv, 0), torno([...fon(1).filter(p => p[0] > rc), [rc, rp * .36], [rc, rp * .36 + .14]], MAT.lamina, x, y0 + hv, 0), j);
  const m = liquido(0xffa028, .86), h = hv * .5, l = cil(rp - .03, h, m, x, y0 + h / 2 + .01, 0); l.renderOrder = 1; const b = burbujas(60, .022, 0xffffff, .75), t = caratula(x - rp * .55, y0 + hv + rp * .3, rp * .82, .17, -.4); g.add(l, b, t); g.userData = { parte: 'calderin', sup: y0 + h, yc: y0 + hv + rp * .36 + .14, poner(c, T0) { tenir(m, c); t.userData.aguja.rotation.z = -entre((T0 - 90) / 80, -.5, .5) * 1.5 * Math.PI; }, mover(dt) { b.userData.mover(dt, { x, z: 0, r: rp - .1, y0: y0 + .04, y1: y0 + h, vel: .5 }, .7); } }; return g;
}
/* ── Una columna, un tramo por etapa ── */
function una(R0, st0) {
  const G = new T.Group(), n = st0.Ne - 1, i0 = st0.intr, A = { G, tipo: 'una', n }, r = .42, hs = Math.min(.46, 5.2 / Math.max(1, n)), cal = calderin(0, .95, .75, 1.45, r), yb = cal.userData.yc, ye = yb + .2, yt = ye + n * hs + .75; G.add(cal); A.cal = cal.userData; Object.assign(A, { r, yb, ye, yt, hs });
  const c = parte(new T.Group(), 'columna'); G.add(c); c.add(brida(r + .11, 0, yb + .02, 0, 'y', r), brida(r + .11, 0, yt, 0, 'y', r), abierto(r, yt - yb, MAT.vidrio, 0, (yt + yb) / 2, 0), torno([[r, 0], [r * .88, .14], [r * .5, .26], [.12, .32], [.12, .44]], MAT.acero, 0, yt + .03, 0)); A.et = [];
  const geo = i0 === 'estructurado' ? laminas(r - .03, hs - .02, .16, .1) : i0 === 'diseno' ? laminas(r - .03, hs - .02, .085, .055) : null, w = parte(new T.Group(), 'interno'); G.add(w);
  for (let k = 0; k < n; k++) { const y = ye + (n - 1 - k) * hs; let m; if (geo) { m = matLamina(); const s = malla(geo, m, 0, y, 0, false); if (k % 2) s.rotation.y = Math.PI / 2; w.add(s, aro(r - .005, .01, MAT.acero, 0, y, 0)); } else if (i0 === 'aleatorio') { const g = relleno('Pall 25 mm', .1, r - .02, y + .015, y + hs - .015); m = g.userData.mat; w.add(g, cil(r - .02, .014, MAT.acero, 0, y, 0, 32)); } else { const g = pilaPlatos(1, y + .06, hs * .9, r); w.add(g); m = g.userData.L[0].m; } A.et.push({ m, y: y + hs / 2 }); }
  A.v = burbujas(130, .015, 0xffffff, .85); G.add(A.v); A.cab = cabeza({ r, yt: yt + .3, ys: yt + .42, yr: ye + n * hs + .3 }); G.add(A.cab); A.mB = caratula(r + .55, yb - .02, .35, .16, 0); G.add(parte(A.mB, 'calderin'));
  A.poner = (R, st) => { const F = R.fon, Ti = F.Tsin; A.et.forEach((q, k) => { const p = st.pc + (k + .5) * F.de, c = col(M.tBurb(st.res, p), Ti, st.tmax); if (i0 === 'platos') tenir(q.m, c); else q.m.color.setRGB(...claro(c, .1).map(x => x / 255), T.SRGBColorSpace); }); const cf = col(F.T, Ti, st.tmax); A.cal.poner(cf, F.T); A.cab.userData.poner({ color: ram(0), f: 1 }); const g = p => -(entre(p / 10, 0, 1) - .5) * 1.5 * Math.PI; A.cab.userData.man.userData.aguja.rotation.z = g(st.pc); A.mB.userData.aguja.rotation.z = g(F.p); };
  A.mover = dt => { A.cal.mover(dt); A.cab.userData.mover(dt); A.v.userData.mover(dt, { x: 0, z: 0, r: r - .05, y0: yb, y1: yt, vel: .8 }, .7); }; return A;
}
/* ── Las dos columnas, a la misma escala ── */
function dos(R0, st0) {
  const G = new T.Group(), p = R0.pa, e = R0.ea, A = { G, tipo: 'dos' }, alto = Math.max(p.Z + .45, e.Z + .3, 1.5), k = Math.min(1.7, 5.6 / alto), X = 1.75; A.k = k; const una = (x, D, Z, n) => {
    const r = Math.max(.08, D / 2 * k), rp = .5 * k, cal = calderin(x, rp, .3 + rp * .4, .95 * k, r), yb = cal.userData.yc, yt = yb + Z * k + .2, c = parte(new T.Group(), n); G.add(cal, c); c.add(aro(r + .02, .03, MAT.acero, x, yb, 0), abierto(r, yt - yb, MAT.vidrio, x, (yt + yb) / 2, 0), aro(r + .02, .03, MAT.acero, x, yt, 0), torno([[r, 0], [r * .85, r * .4], [r * .35, r * .6], [.07, r * .65], [.07, r * .65 + .15]], MAT.acero, x, yt + .02, 0), flecha(MAT.blanco, x, yt + r * .65 + .42, 0, [0, 1, 0], .8)); const v = burbujas(70, .013, 0xffffff, .85); G.add(v); return { c, r, yb, yt, x, cal: cal.userData, v };
  };
  A.a = una(-X, p.D, p.Z + .45, 'platos'); A.b = una(X, e.D, Math.max(e.Z, .05) + .12, 'empaque'); const t = pilaPlatos(p.n, A.a.yb + .12 + (p.n - 1) * .45 * k, .45 * k, A.a.r); t.position.x = -X; A.a.c.add(t); A.L = t.userData.L;
  A.B = []; const nl = e.lech.n, h = Math.max(.03, e.Z * k / nl - (nl > 1 ? .08 : 0)); for (let i = 0; i < nl; i++) { const m = new T.MeshStandardMaterial({ map: tejido(M.EMP[st0.emb].est, Math.max(2, Math.round(2 * Math.PI * A.b.r / .3)), Math.max(1, h / .3)), metalness: .1, roughness: .7 }), y = A.b.yb + .1 + (nl - 1 - i) * e.Z * k / nl + h / 2; A.b.c.add(cil(A.b.r - .015, h, m, X, y, 0, 40), cil(A.b.r - .005, .025, MAT.acero, X, y - h / 2, 0, 32), cil(A.b.r - .02, .03, MAT.lamina, X, y + h / 2 + .05, 0, 32)); A.B.push({ m, i }); }
  A.poner = (R, st) => { const a = R.pa, b = R.ea, Ti = M.tBurb(st.res, st.pc), c = q => col(M.tBurb(st.res, q), Ti, st.tmax); A.L.forEach((q, i) => tenir(q.m, c(a.filas[i].p))); A.B.forEach(q => q.m.color.setRGB(...claro(c(st.pc + (q.i + .5) / A.B.length * b.dP), .1).map(x => x / 255), T.SRGBColorSpace)); A.a.cal.poner(c(a.pW), a.T); A.b.cal.poner(c(b.pW), b.T); A.f = st.Vk / 225; };
  A.mover = dt => { [A.a, A.b].forEach(q => { q.cal.mover(dt); q.v.userData.mover(dt, { x: q.x, z: 0, r: q.r * .85, y0: q.yb, y1: q.yt, vel: .4 + .4 * entre(A.f, .2, 2.5) }, .8); }); }; return A;
}
export const alt = 'La columna del aceite al vacío en tres dimensiones: el calderín, los internos de la columna y el condensador, o las dos columnas a la misma escala, la de platos y la de empaque.';
export const focos = { todo: { dir: [-.22, .16, 1], margen: { x: 1.3, y: 1.04 } }, dos: { dir: [-.1, .14, 1], margen: { x: 1.35, y: 1.05 } } };
export const irA = {};
const INT = { platos: 'platos', aleatorio: 'empaque aleatorio', estructurado: 'empaque estructurado', diseno: 'gasa' };
export function rotulos(f, R, st, q, A) {
  if (A.tipo === 'una') { const F = R.fon, m = F.T > st.tmax, u = A.cab.userData; return [{ en: [u.x * .45, u.y + 1.08, .05], corre: .16, lado: 'i', t: 'Cima', v: kPa(st.pc) }, A.n ? { en: [0, (A.ye + A.yt) / 2, 0], corre: -A.r, lado: 'i', t: A.n + (A.n > 1 ? ' etapas' : ' etapa') + ' de ' + INT[st.intr], v: un(1000 * F.de, F.de < .01 ? 1 : 0, 'Pa') + ' cada una' } : null, { en: [A.r + .55, A.yb - .02, .35], corre: .17, lado: 'd', t: 'Presión del fondo', v: kPa(F.p), clase: m ? 'mal' : '' }, { en: [0, .98, 0], corre: -1, lado: 'i', t: 'Calderín', v: gC(F.T), clase: m ? 'mal' : '' }, { en: [0, 1.7, 0], corre: 1.05, lado: 'd', t: 'Límite', v: un(st.tmax, 0, '°C') }]; }
  const a = R.pa, b = R.ea, L = []; [[A.a, a, 'Con platos', a.n + ' en ' + met(a.Z), 'i'], [A.b, b, 'Con ' + st.emb, met(b.Z) + ' de empaque', 'd']].forEach(([c, z, t, v, l]) => { const s = l === 'i' ? -1 : 1, m = z.T > st.tmax; L.push({ en: [c.x, (c.yb + c.yt) / 2, 0], corre: s * c.r, lado: l, t, v }, { en: [c.x, c.yt - .1, 0], corre: s * c.r, lado: l, t: 'Diámetro', v: met(z.D) }, { en: [c.x, c.cal.sup - .1, 0], corre: s * (.5 * A.k + .1), lado: l, t: 'Calderín, ' + kPa(z.pW), v: gC(z.T), clase: m ? 'mal' : '' }); }); return L;
}
export const leyenda = (R, st) => `cima <i style="background:${degradado(RP.slice(0, 3))}"></i> ${un(st.tmax, 0, '°C')}`;
export const nombres = {
  calderin: (R, st) => ['Calderín', 'Su temperatura la fija la presión del fondo'], columna: (R, st) => ['Columna', num(st.Ne - 1, 0) + ' etapas sobre el calderín; una por tramo'], interno: (R, st) => [INT[st.intr].charAt(0).toUpperCase() + INT[st.intr].slice(1), un(1000 * R.fon.de, 0, 'Pa') + ' por etapa'], platos: R => ['Columna de platos', R.pa.n + ' platos de ' + met(R.pa.D)], empaque: (R, st) => ['Columna empacada', st.emb + ' en ' + met(R.ea.D)],
  condensador: () => ['Condensador', 'Trabaja a la presión de la cima'], lvapor: () => ['Vapor de la cima', 'Va al condensador y a la bomba de vacío'], lreflujo: () => ['Reflujo', 'Vuelve a la cima'], ldestilado: () => ['Destilado', 'Limoneno casi puro']
};
