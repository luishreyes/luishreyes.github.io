/* La columna empacada. En «Lecho» y «Diámetro», un tramo a escala con su distribuidor, el empaque y la rejilla; en «Altura»,
   la columna completa con sus lechos, con el ancho ampliado tres veces. */
import { liquido, tenir, malla, cil, caja, aro, torno, abierto, brida, flecha, burbujas, tuberia, caratula, granos, azar } from '../piezas3d.js';
import { M, T, MAT, parte, entre, color, claro, gris, leyEtanol, met, kPa, gC, cabeza, rehervidor, laminas, matLamina, canal, relleno, tejido } from './piezas.js';
const XL = window.XL, { num, un, pct, NB } = XL, K = 5, HL = .6, ANCHO = 3;
export const escenas = { lecho: 'lecho', 'diametro-lecho': 'planta', altura: 'torre' };
export const firma = (R, st, e) => e === 'altura' ? ['t', st.emp, st.De, R.col.alta ? 'x' : [R.col.lr.n, R.col.la.n, R.col.H.toFixed(1), R.col.Za.toFixed(1)].join('_')].join('|') : ['l', st.emp, st.De].join('|');
export function armar(R, st, e) { return e === 'altura' ? torre(R, st) : tramo(R, st); }
export function rejilla(r, y, n = 9) { const g = new T.Group(); g.add(aro(r, .03, MAT.acero, 0, y, 0)); for (let i = 1; i < n; i++) { const z = -r + 2 * r * i / n, w = 2 * Math.sqrt(r * r - z * z); g.add(caja(w, .05, .022, MAT.acero, 0, y, z)); } return g; }

/* ── Un tramo de 0,60 m de lecho ── */
function tramo(R0, st0) {
  const E = M.EMP[st0.emp], est = E.est, r = st0.De / 2 * K, h = HL * K, y0 = 1.05, y1 = y0 + h, yt = y1 + 1.05, yb = .08, G = new T.Group(), A = { G, tipo: 'tramo', r, y0, y1, yt, est };
  const car = parte(new T.Group(), 'columna'); G.add(car); car.add(abierto(r, yt - yb, MAT.vidrio, 0, (yt + yb) / 2, 0), aro(r, .045, MAT.acero, 0, yt, 0), aro(r, .045, MAT.acero, 0, yb, 0));
  const so = parte(new T.Group(), 'rejilla'); G.add(so); so.add(rejilla(r - .03, y0 - .05, Math.round(entre(r * 7, 6, 18)))); so.add(rejilla(r - .03, y1 + .05, 6));
  const em = parte(new T.Group(), 'empaque'); G.add(em); A.mats = [];
  if (est) { const n = 3, hs = h / n, b = canal(E.a) * K, geo = laminas(r - .05, hs - .025, b * Math.SQRT2, b * .72); for (let i = 0; i < n; i++) { const m = matLamina(), s = malla(geo, m, 0, y0 + i * hs, 0, false); if (i % 2) s.rotation.y = Math.PI / 2; em.add(s, aro(r - .03, .016, MAT.acero, 0, y0 + i * hs + .02, 0)); A.mats.push(m); } A.hs = hs; }
  else { const g = relleno(st0.emp, E.d / 1000 * K, r - .03, y0, y1); em.add(g); A.mats.push(g.userData.mat); }
  /* el distribuidor de tubos con sus puntos de goteo: unos 100 por metro cuadrado */
  const di = parte(new T.Group(), 'distribuidor'), yd = y1 + .5; G.add(di); const tubo = (L, rr, x, z, ex) => { const c = cil(rr, L, MAT.acero, x, yd, z, 14); if (ex) c.rotation.z = Math.PI / 2; else c.rotation.x = Math.PI / 2; return c; }; di.add(tubo(2 * r * .86, .07, 0, 0, true), tuberia([[-r - 1.1, yd, 0], [-r * .86, yd, 0]], { r: .075, pared: MAT.acero, op: 1 }), flecha(MAT.azul, -r - .5, yd, 0, [1, 0, 0], 1.25));
  const nt = Math.max(6, Math.round(100 * Math.PI * st0.De ** 2 / 4)), P = [], q = Math.sqrt(Math.PI / nt) * r; for (let x = -r + q / 2; x < r; x += q) { const zm = Math.sqrt(r * r - x * x) * .9; if (zm < q * .4) continue; di.add(tubo(2 * zm, .035, x, 0, false)); for (let z = -zm + q * .3; z <= zm; z += q) P.push([x, z]); } A.P = P;
  /* el líquido que se acumula, y lo que se mueve */
  A.ac = liquido(0xffb02e, .2); A.ac.depthWrite = false; A.am = cil(r - .012, 1, A.ac, 0, 0, 0); A.am.renderOrder = 3; A.am.castShadow = false; em.add(A.am); A.so = liquido(0xffb02e, .55); A.sm = cil(r - .012, 1, A.so, 0, 0, 0); A.sm.renderOrder = 3; A.sm.castShadow = false; em.add(A.sm);
  const bola = (n, m) => { const g = granos(n, new T.SphereGeometry(1, 8, 6), m); g.castShadow = false; g.renderOrder = 4; g.userData.fuera = true; g.userData.parte = 'empaque'; G.add(g); return g; }; A.NG = 230; A.NV = 200; A.gt = liquido(0xffb02e, 1); A.g = bola(A.NG, A.gt); A.v = bola(A.NV, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85 })); A.c = bola(Math.min(140, P.length * 2), A.gt); for (let i = 0; i < 3; i++) G.add(flecha(MAT.blanco, (i - 1) * r * .55, .45, 0, [0, 1, 0], .8 + .1 * r));
  A.poner = (R, st) => {
    const l = R.le, c = color(R.pt.x), f = A.f = { fe: R.fe, uV: l.uV, car: l.carga, seco: l.carga < M.mojado(st.emp, st.mat), ac: entre((R.fe - .7) / .3, 0, 1) }; f.in = R.fe >= 1; const m = f.seco ? .06 : entre(.22 + .05 * Math.sqrt(l.carga), .2, .5);
    A.mats.forEach(q => { q.color.setRGB(...gris(claro(c, .1), 1 - m).map(x => x / 255), T.SRGBColorSpace); }); tenir(A.gt, f.in ? [255, 130, 84] : c); tenir(A.ac, c); tenir(A.so, f.in ? claro([255, 130, 84], .2) : c); A.ac.opacity = .02 + .5 * f.ac; A.am.visible = f.ac > .01; A.am.scale.y = h; A.am.position.y = y0 + h / 2; A.sm.visible = f.in; if (f.in) { const z = .12 + .3 * entre((R.fe - 1) / .3, 0, 1); A.sm.scale.y = z; A.sm.position.y = y1 + z / 2; }
    f.ng = entre((10 + 14 * Math.sqrt(l.carga)) / 100, .1, 1); f.nv = entre(.25 + .14 * l.uV, .2, 1); f.vv = entre(.5 + .55 * l.uV, .5, 4) * (f.in ? .5 : 1); f.vl = entre(.55 + .1 * l.carga, .5, 1.6) * (f.in ? -.3 : 1 - .72 * f.ac);
  };
  let tt = 0, tl = 0, tv = 0; const kg = .024 + .004 * r; A.mover = dt => {
    const f = A.f; if (!f) return; tt += dt; tl += dt * f.vl; tv += dt * f.vv; const giro = (y, a0) => { if (!est) return a0 + .06 * Math.sin(y * 9 + a0 * 7); const n = Math.floor(entre((y - y0) / A.hs, 0, 2.999)), u = y - y0 - n * A.hs, sg = a0 * 1e3 % 2 > 1 ? 1 : -1; let d = n * 0; for (let i = 0; i < n; i++) d += (i % 2 ? -1 : 1) * A.hs; return a0 + sg * (d + (n % 2 ? -1 : 1) * u) / r * .8; };
    for (let i = 0; i < A.NG; i++) { if (i / A.NG > f.ng) { A.g.userData.quitar(i); continue; } const y = y1 - (((azar(i, 4.3) * h + tl * (.7 + .6 * azar(i, 2.7))) % h) + h) % h, a = giro(y, azar(i, 1.1) * 6.283), rr = r - .035; A.g.userData.poner(i, rr * Math.cos(a), y, rr * Math.sin(a), [kg * .8, kg * 1.4, kg * .8]); } A.g.userData.listo();
    const H = yt - yb - .1; for (let i = 0; i < A.NV; i++) { if (i / A.NV > f.nv) { A.v.userData.quitar(i); continue; } const y = yb + .05 + ((azar(i, 6.1) * H + tv * (.7 + .5 * azar(i, 3.3))) % H), en = y > y0 && y < y1, a = giro(y, azar(i, 8.7) * 6.283), rr = en ? r - .03 : r * Math.sqrt(azar(i, 5.9)) * .93; A.v.userData.poner(i, rr * Math.cos(a), y, rr * Math.sin(a), kg * (f.ac > 0 && en ? .95 : .62)); } A.v.userData.listo();
    const n = A.c.userData.n; for (let i = 0; i < n; i++) { const p = A.P[i % A.P.length], ho = .4, u = (azar(i, 7.1) + tt * 1.3) % 1; A.c.userData.poner(i, p[0], yd - .04 - ho * u * u, p[1], kg * .85); } A.c.userData.listo();
  };
  return A;
}

/* ── La columna completa ── */
function torre(R0, st0) {
  const G = new T.Group(), k = R0.col, mala = k.alta, H = mala ? 16 : k.H, s = Math.min(9.2 / H, .56), r = entre(st0.De / 2 * s * ANCHO, .16, 1.4), A = { G, tipo: 'torre', r, s, mala }, y0 = .75, est = M.EMP[st0.emp].est, yt = y0 + H * s; let z = yt - 1.2192 * s;
  const c = parte(new T.Group(), 'columna'); G.add(c); c.add(abierto(r, yt - y0, MAT.vidrio, 0, (yt + y0) / 2, 0), torno([[r, 0], [r * .85, r * .28], [r * .4, r * .42], [.11, r * .45], [.11, r * .45 + .12]], MAT.acero, 0, yt, 0), torno([[r, 0], [r * .85, -r * .28], [r * .4, -r * .42], [.05, -r * .45]], MAT.acero, 0, y0, 0), aro(r, .03, MAT.acero, 0, yt, 0), aro(r, .03, MAT.acero, 0, y0, 0));
  for (let i = 0; i < 4; i++) { const q = i * Math.PI / 2 + Math.PI / 4; c.add(caja(.07, y0 + .1, .07, MAT.estructura, Math.cos(q) * r * .95, (y0 + .1) / 2, Math.sin(q) * r * .95)); }
  A.B = []; A.D = []; const lech = parte(new T.Group(), 'empaque'); G.add(lech);
  const dist = (alto, n) => { const y = z - alto * s * .55, g = parte(new T.Group(), 'distribuidor'); g.add(cil(r - .03, .045, MAT.lamina, 0, y, 0, 32)); for (let i = 0; i < 7; i++) { const a = i * 2 * Math.PI / 7; g.add(cil(.012, alto * s * .4, MAT.acero, Math.cos(a) * r * .6, y - alto * s * .22, Math.sin(a) * r * .6, 6)); } G.add(g); A.D.push([y, n]); z -= alto * s; }, lecho = (Z, N, x) => { const h = Z * s, m = new T.MeshStandardMaterial({ map: tejido(est, Math.max(2, Math.round(2 * Math.PI * r / .42)), Math.max(1, h / .42)), metalness: .1, roughness: .7 }), q = cil(r - .025, h, m, 0, z - h / 2, 0, 48); lech.add(q, cil(r - .01, .03, MAT.acero, 0, z - h, 0, 32)); A.B.push({ m, y: z - h / 2, Z, N, x }); z -= h; };
  if (!mala) { const X = M.PT; dist(.4, 'Distribuidor'); for (let i = 0; i < k.lr.n; i++) { lecho(k.lr.Z, k.lr.N, X.cima.x + (X.rect.x - X.cima.x) * (i + .5) / k.lr.n); if (i < k.lr.n - 1) dist(.62, 'Redistribuidor'); } A.ya = z - .3 * s; dist(.62, 'Alimentación'); for (let i = 0; i < k.la.n; i++) { lecho(k.la.Z, k.la.N, X.agot.x + (X.fondo.x - X.agot.x) * (i + .5) / k.la.n); if (i < k.la.n - 1) dist(.62, 'Redistribuidor'); } }
  else { lecho(H - 4.5, 0, M.PT.cima.x); A.ya = y0 + 3 * s; }
  A.v = burbujas(120, .013, 0xffffff, .85); G.add(A.v); A.yl = y0 + 1.6 * s; A.fon = liquido(0x4080d6, .85); const lf = cil(r - .02, A.yl - y0 - .05, A.fon, 0, (A.yl + y0) / 2, 0); lf.renderOrder = 1; c.add(lf); if (mala) { const m = liquido(0xff8254, .5), q = cil(r - .01, yt - y0 - .3 * s, m, 0, (yt + y0) / 2, 0); q.renderOrder = 3; c.add(q); }
  A.lf = parte(tuberia([[-r - 1.5, A.ya, 0], [-r + .02, A.ya, 0]], { r: .055, gota: .018 }), 'alimentacion'); G.add(A.lf, parte(flecha(MAT.azul, -r - .5, A.ya, 0, [1, 0, 0], .9), 'alimentacion'));
  A.cab = cabeza({ r, yt: yt + .15, ys: yt + r * .45 + .1, yr: yt - 1.2192 * s - .02 }); A.reh = rehervidor({ r, y0: y0 - r * .4, yl: A.yl + .3 * s + .06 }); G.add(A.cab, A.reh); A.mB = caratula(-r - .16, y0 + .35, .12, .15, 0); G.add(parte(A.mB, 'columna')); Object.assign(A, { y0, yt });
  A.poner = (R, st) => { const f = A.f = st.ce / 100, w = (p) => -(entre(p / 160, 0, 1) - .5) * 1.5 * Math.PI; A.B.forEach(b => b.m.color.setRGB(...claro(color(b.x), .12).map(q => q / 255), T.SRGBColorSpace)); tenir(A.fon, color(M.COL.xB)); A.cab.userData.poner({ color: color(M.COL.xD), f }); A.reh.userData.poner({ color: color(M.COL.xB), f }); A.lf.userData.tuberia.poner({ color: color(M.COL.zF), n: 5 * entre(f, .3, 1.6), vel: .6 }); A.cab.userData.man.userData.aguja.rotation.z = w(M.COL.p); A.mB.userData.aguja.rotation.z = w(R.col.alta ? 160 : R.col.pB); };
  A.mover = dt => { A.cab.userData.mover(dt); A.reh.userData.mover(dt); A.lf.userData.tuberia.mover(dt); A.v.userData.mover(dt, { x: 0, z: 0, r: r - .04, y0: A.yl, y1: yt, vel: .5 + .5 * A.f }, .6); };
  return A;
}
export const alt = 'La columna empacada en tres dimensiones: un tramo de lecho con su distribuidor y su rejilla, o la columna completa con sus lechos, el condensador y el rehervidor.';
export const focos = { lecho: { partes: ['columna'], dir: [-.16, .2, 1], margen: { x: 1.5, y: 1.05 } }, planta: { partes: ['columna'], dir: [-.2, .5, 1], margen: { x: 1.4, y: 1.06 } }, torre: { dir: [-.25, .12, 1], margen: { x: 1.3, y: 1.03 } } };
export const irA = { rehervidor: 'altura' };
export function rotulos(f, R, st, q, A) {
  const L = [], l = R.le, k = R.col, moj = M.mojado(st.emp, st.mat);
  if (A.tipo === 'torre') {
    L.push({ en: [A.cab.userData.x * .45, A.cab.userData.y + 1.08, .05], corre: .16, lado: 'i', t: 'Cima', v: kPa(M.COL.p) }); if (k.alta) { L.push({ en: [0, (A.yt + A.y0) / 2, 0], corre: -A.r, lado: 'i', t: 'El lecho se inunda', v: 'la columna no opera', clase: 'mal' }); return L; }
    A.B.forEach((b, i) => L.push({ en: [0, b.y, 0], corre: -A.r, lado: 'i', t: 'Lecho ' + (i + 1) + ', ' + un(b.N, 1, 'etapas'), v: un(b.Z, 2, 'm') })); L.push({ en: [-A.r - .16, A.y0 + .35, .12], corre: .16, lado: 'i', t: 'Fondo, ' + gC(k.TB), v: kPa(k.pB) }); const d = A.D.find(x => x[1] === 'Redistribuidor'); if (d) L.push({ en: [0, d[0], 0], corre: A.r, lado: 'd', t: 'Redistribuidor' }); L.push({ en: [0, A.ya, 0], corre: A.r, lado: 'd', t: 'Alimentación' }, { en: [0, A.yt - .1, 0], corre: A.r, lado: 'd', t: 'Altura total', v: un(k.H, 1, 'm') }); return L;
  }
  const c = R.fe >= 1 ? 'mal' : R.fe > .7 ? 'ojo' : '';
  L.push({ en: [0, A.y0 + (A.y1 - A.y0) * .62, 0], corre: -A.r, lado: 'i', t: st.emp, v: pct(R.fe) + ' de la inundación', clase: c }, { en: [0, .45, 0], corre: A.r, lado: 'd', t: 'Vapor', v: un(l.uV, 2, 'm/s') }, { en: [0, A.y1 + .5, 0], corre: A.r, lado: 'd', t: 'Distribuidor', v: un(l.carga, 1, 'm³/(m²·h)'), clase: l.carga < moj ? 'mal' : '' });
  if (f === 'planta') L.push({ en: [-A.r * .72, A.yt, A.r * .7], corre: -.1, lado: 'i', t: 'Diámetro', v: met(st.De) }); L.push({ en: [0, A.y0 + (A.y1 - A.y0) * .3, 0], corre: A.r, lado: 'd', t: 'Caída', v: isFinite(l.dP) && l.dP < 1e5 ? un(l.dP, 0, 'Pa/m') : 'fuera de escala', clase: f === 'planta' && l.dP > st.dpm ? 'ojo' : '' }); return L;
}
export const leyenda = (R, st, f) => leyEtanol + (f === 'torre' ? ' · ancho ampliado 3 veces' : '');
export const nombres = {
  columna: (R, st) => ['Carcasa', met(st.De) + ' de diámetro'], empaque: (R, st) => [st.emp, num(M.EMP[st.emp].a, 0) + ' m²/m³, a escala'], rejilla: () => ['Rejillas', 'La de abajo sostiene el lecho; la de arriba lo retiene'], distribuidor: () => ['Distribuidor', 'Unos 100 puntos de goteo por metro cuadrado'],
  condensador: () => ['Condensador', 'Condensa el vapor de la cima con agua'], lvapor: () => ['Vapor de la cima', 'Con 80 % molar de etanol'], lreflujo: () => ['Reflujo', 'Llega al distribuidor de la cima'], ldestilado: () => ['Destilado', 'Lo que no vuelve a la columna'], rehervidor: (R) => ['Rehervidor', 'Una etapa más'], alimentacion: () => ['Alimentación', 'Entra entre los lechos, sobre un redistribuidor']
};
