/* La columna de platos. En «Plato», «Ventana» y «Diámetro», un tramo con dos platos perforados a escala; en «Caída» y
   «Platos», la columna completa, con el ancho ampliado cinco veces. */
import { liquido, tenir, malla, cil, caja, aro, torno, abierto, brida, flecha, burbujas, tuberia, caratula, granos, azar } from '../piezas3d.js';
import { M, T, MAT, parte, entre, color, claro, leyEtanol, met, kPa, gC, cabeza, rehervidor, pilaPlatos } from './piezas.js';
const XL = window.XL, { num, un, pct, NB } = XL, K = 4, ANCHO = 5;
export const escenas = { plato: 'plato', ventana: 'plato', diametro: 'planta', caida: 'torre', reales: 'torre' };
const deTorre = e => e === 'caida' || e === 'reales';
const nPlatos = (R, e) => e === 'reales' ? (R.esc.p ? Math.min(120, R.esc.p.pasos.length) : 60) : M.COL.N;
export const firma = (R, st, e) => deTorre(e) ? 't' + nPlatos(R, e) + '|' + st.lt + '|' + st.D + e : ['p', st.D, st.lt, st.hw, st.dh, R.g.ah, st.bj].join('|');
export function armar(R, st, e) { return deTorre(e) ? torre(R, st, e) : tramo(R, st); }

/* ── Un tramo con dos platos ── */
function tramo(R0, st0) {
  const G = new T.Group(), A = { G, tipo: 'tramo' }, g = R0.g, r = g.D / 2 * K, a = g.th / 2, xc = r * Math.cos(a), lt = g.lt / 1000 * K, hw = g.hw / 1000 * K, hap = g.hap / 1000 * K, Y = [1.58 * lt + .1, .58 * lt + .1], S = [1, -1], yt = Y[0] + .6 * lt, yb = .06; Object.assign(A, { r, xc, lt, hw, hap, Y, S, yt });
  const arco = (f, a1, a2, n = 40) => { for (let i = 0; i <= n; i++) { const t = a1 + (a2 - a1) * i / n; f.push(new T.Vector2(r * .992 * Math.cos(t), r * .992 * Math.sin(t))); } return f; };
  const alza = (pts, h) => { const q = new T.ExtrudeGeometry(new T.Shape(pts), { depth: h, bevelEnabled: false }); q.rotateX(-Math.PI / 2); return q; };
  const SEG = alza(arco([], -a, a, 24), 1), MED = alza([...arco([], a, Math.PI - a, 36), ...arco([], Math.PI + a, 2 * Math.PI - a, 36)], 1), CUB = alza(arco([], a, 2 * Math.PI - a, 60), .035);
  /* la carcasa */
  const car = parte(new T.Group(), 'columna'); G.add(car); car.add(abierto(r, yt - yb, MAT.vidrio, 0, (yt + yb) / 2, 0), aro(r, .045, MAT.acero, 0, yt, 0), aro(r, .045, MAT.acero, 0, yb, 0)); Y.forEach(y => car.add(aro(r - .02, .022, MAT.acero, 0, y - .02, 0)));
  /* los orificios: menos y más grandes que los reales, con la misma área total */
  const n = Math.min(620, Math.max(60, Math.round(g.nh))), dh = Math.sqrt(4 * g.Ah / Math.PI / n) * K, H = [], x1 = xc - .05 * K * Math.min(1, g.D), paso = Math.sqrt((2 * x1) * (1.72 * r) / n) * .96; for (let i = 0, x = -x1; x <= x1; x += paso * .87, i++) { const zm = Math.sqrt(Math.max(0, (r * .93) ** 2 - x * x)); for (let z = -zm + (i % 2) * paso / 2; z <= zm; z += paso) H.push([x, z]); }
  const oscuro = new T.MeshBasicMaterial({ color: 0x0e1822 }), ORI = new T.CircleGeometry(dh / 2 * Math.sqrt(n / H.length), 14); ORI.rotateX(-Math.PI / 2);
  A.platos = Y.map((y, k) => {
    const p = parte(new T.Group(), 'plato'), s = S[k]; G.add(p); const cu = malla(CUB, MAT.acero, 0, y - .035, 0); if (s < 0) cu.rotation.y = Math.PI; p.add(cu); const o = granos(H.length, ORI, oscuro); H.forEach((q, i) => o.userData.poner(i, q[0], y + .004, q[1])); o.userData.listo(); o.castShadow = false; p.add(o);
    const zc = 2 * Math.sin(a) * r * .985; p.add(caja(.03, hw, zc, MAT.lamina, s * xc, y + hw / 2, 0));                       // el vertedero
    const bajo = k < 1 ? Y[1] + hap : yb + .02, d = parte(new T.Group(), 'bajante'); d.add(caja(.022, y - bajo, zc, MAT.vidrio, s * xc, (y + bajo) / 2, 0)); d.add(caja(.03, .04, zc, MAT.acero, s * xc, bajo, 0)); G.add(d);   // y el delantal del bajante que sale
    if (k === 0) { const e = parte(new T.Group(), 'bajante'); e.add(caja(.022, yt - y - hap, zc, MAT.vidrio, -s * xc, (yt + y + hap) / 2, 0), caja(.03, .04, zc, MAT.acero, -s * xc, y + hap, 0)); G.add(e); }
    const esp = liquido(0xffb02e, .3), liq = liquido(0xffb02e, .58), me = malla(MED, esp, 0, y, 0, false), ml = malla(MED, liq, 0, y, 0, false); me.renderOrder = 3; ml.renderOrder = 2; me.material.depthWrite = false; p.add(me, ml);
    // la luz bajo el delantal: el líquido que entra
    return { y, s, esp, liq, me, ml, luz: null };
  });
  // el líquido de los bajantes: el que llega a cada plato y el que sale del último
  A.baj = [[-1, Y[0], yt], [1, Y[1], Y[0] + hw], [-1, yb + .03, Y[1] + hw]].map(([s, y, techo], k) => { const m = liquido(0xffb02e, .8), f = liquido(0xffb02e, .32), a1 = malla(SEG, m, 0, y, 0, false), a2 = malla(SEG, f, 0, y, 0, false); f.depthWrite = false; if (s < 0) { a1.rotation.y = Math.PI; a2.rotation.y = Math.PI; } a1.renderOrder = 2; a2.renderOrder = 3; const q = parte(new T.Group(), 'bajante'); q.add(a1, a2); G.add(q); return { m, f, a1, a2, y, alto: techo - y, s, k }; });
  /* lo que se mueve: burbujas en la espuma, gotas que saltan, gotas que lloriquean y el líquido que cae al bajante */
  const NB1 = 260, NG = 210, NL = 150, NC = 60, bl = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85 }), bola = (q, m) => granos(q, new T.SphereGeometry(1, 8, 6), m);
  A.b = bola(NB1, bl); A.g = bola(NG, liquido(0xffb02e, 1)); A.l = bola(NL, new T.MeshBasicMaterial({ color: 0xff8a50 })); A.c = bola(NC, liquido(0xffb02e, 1)); [A.b, A.g, A.l, A.c].forEach(m => { m.renderOrder = 4; m.castShadow = false; m.userData.fuera = true; m.userData.parte = 'plato'; G.add(m); });
  const sitio = i => { const x = (2 * azar(i, 1.3) - 1) * xc * .94, z = (2 * azar(i, 2.9) - 1) * Math.sqrt(r * r - x * x) * .92; return [x, z]; }; for (let i = 0; i < 3; i++) G.add(Object.assign(flecha(MAT.azul, (i - 1) * r * .5, .12 * lt + .1, 0, [0, 1, 0], .8 + .1 * r), {}));
  A.poner = (R, st) => {
    const h = R.h, f = A.f = { inund: h.inund, sost: h.sost, vn: h.vn }, cL = color(R.d.x), fi = entre(Math.exp(-12.55 * Math.pow(h.QV / R.g.Aa * Math.sqrt(h.rG / (h.rL - h.rG)), .91)), .12, .9); let sube = entre((h.inund - .92) / .16, 0, 1); if (h.colma > 1) sube = Math.max(sube, entre((h.colma - 1) / .25, 0, 1));
    const claroL = (st.hw + h.how) / 1000 * K; let hf = Math.min(claroL / fi, lt * .93); hf += (lt - .06 - hf) * sube; hf = Math.max(.03, hf); A.hf = hf; A.sube = sube;
    A.platos.forEach(p => { const alto = p === A.platos[0] ? Math.min(hf, yt - p.y - .03) : hf; p.alto = alto; p.esp.opacity = .3 + .22 * sube; p.me.scale.y = alto; p.ml.scale.y = Math.min(alto * .9, claroL); tenir(p.esp, claro(cL, .45)); tenir(p.liq, cL); });
    const hb = h.hb / 1000 * K, mal = h.colma > 1; A.hb = hb; A.baj.forEach(b => { const e = Math.max(.02, b.alto - .02), u = entre(b.k === 2 ? Math.min(hb, .42 * lt) : hb, .03, e), v = entre(hb / .5, u + .001, e); b.a1.scale.y = u; b.a2.position.y = b.y + u; b.a2.scale.y = Math.max(.002, v - u); tenir(b.m, mal ? [255, 130, 84] : cL); tenir(b.f, claro(cL, .45)); b.sup = b.y + u; });
    tenir(A.g.material, h.inund > 1 ? [255, 130, 84] : cL); tenir(A.c.material, cL); f.nb = entre(.25 + .75 * h.vn / 1.6, .25, 1); f.ng = entre(.05 + .85 * Math.pow(h.inund, 1.3), .03, 1); f.nl = h.sost < 1 ? entre(.15 + 1.1 * (1 - h.sost), .15, 1) : 0; f.vb = .5 + .9 * entre(h.vn / 2, .1, 1.6); f.vl = .15 + .5 * entre(h.L / h.rL / R.g.lw * 3600 / 6, .1, 2.2); f.salto = (lt - hf) * entre(.15 + .95 * h.inund, .1, 1.3);
  };
  let tt = 0; const k1 = .02 + .006 * r; A.mover = dt => {
    const f = A.f; if (!f) return; tt += dt; const hf = A.hf;
    for (let i = 0; i < NB1; i++) { if (i / NB1 > f.nb) { A.b.userData.quitar(i); continue; } const p = A.platos[i % 2], [x, z] = sitio(i), u = (azar(i, 5.1) + tt * f.vb * (.7 + .6 * azar(i, 3.7)) / Math.max(.3, p.alto)) % 1, xx = x + p.s * (u - .5) * f.vl * .5; A.b.userData.poner(i, entre(xx, -xc * .96, xc * .96), p.y + .03 + u * p.alto * .95, z, k1 * (.6 + .9 * azar(i, 7.7))); } A.b.userData.listo();
    for (let i = 0; i < NG; i++) { if (i / NG > f.ng) { A.g.userData.quitar(i); continue; } const p = A.platos[i % 2], [x, z] = sitio(i + 400), alto = f.salto * (.25 + .75 * azar(i, 4.4)), T0 = .75 + .5 * azar(i, 8.1), u = (azar(i, 6.3) + tt / T0) % 1, y = p.y + hf + 4 * alto * u * (1 - u); if (y > (p === A.platos[0] ? yt : p.y + lt) - .05) { A.g.userData.quitar(i); continue; } A.g.userData.poner(i, x, y, z, k1 * (.4 + .45 * azar(i, 2.2))); } A.g.userData.listo();
    for (let i = 0; i < NL; i++) { if (i / NL > f.nl) { A.l.userData.quitar(i); continue; } const p = A.platos[i % 2], [x, z] = sitio(i + 900), h = Math.max(.1, p.y - .04 - (p === A.platos[1] ? yb : p.y - lt + hf)), u = (azar(i, 3.1) + tt * (.7 + .3 * azar(i, 9.2))) % 1; A.l.userData.poner(i, x, p.y - .05 - h * u * u, z, k1 * .75); } A.l.userData.listo();
    for (let i = 0; i < NC; i++) { const p = A.platos[i % 2], b = A.baj[i % 2 + 1], z = (2 * azar(i, 1.9) - 1) * Math.sin(a) * r * .9, y0 = p.y + hw + .03, h = Math.max(.02, y0 - Math.min(y0, b.sup)), u = (azar(i, 4.8) + tt * 1.1) % 1, w = (r - xc) * .55 * Math.sqrt(u); A.c.userData.poner(i, p.s * (xc + w), y0 - h * u * u, z, h < .05 ? 0 : k1 * 1.05); } A.c.userData.listo();
  };
  return A;
}

/* ── La columna completa ── */
function filas(R, e) { return e === 'reales' ? (R.esc.p ? R.esc.p.pasos.map(q => ({ x: q.x })) : []) : R.perf.filas; }
function torre(R0, st0, e) {
  const G = new T.Group(), n = nPlatos(R0, e), A = { G, tipo: 'torre', n }, ltm = st0.lt / 1000, alto = n * ltm + 3, s = Math.min(9 / alto, .32), r = entre(st0.D / 2 * s * ANCHO, .2, 1.5), dy = ltm * s, y0 = .75, yl = y0 + 1.6 * s, yf = yl + .5 * s + (n - 1) * dy + .1, yt = yf + 1.1 * s, F = filas(R0, e); Object.assign(A, { r, dy, y0, yf, yt, yl, s });
  const c = parte(new T.Group(), 'columna'); G.add(c); c.add(abierto(r, yt - y0, MAT.vidrio, 0, (yt + y0) / 2, 0), torno([[r, 0], [r * .85, r * .28], [r * .4, r * .42], [.11, r * .45], [.11, r * .45 + .12]], MAT.acero, 0, yt, 0), torno([[r, 0], [r * .85, -r * .28], [r * .4, -r * .42], [.05, -r * .45]], MAT.acero, 0, y0, 0), aro(r, .03, MAT.acero, 0, yt, 0), aro(r, .03, MAT.acero, 0, y0, 0));
  for (let i = 0; i < 4; i++) { const q = i * Math.PI / 2 + Math.PI / 4; c.add(caja(.07, y0 + .1, .07, MAT.estructura, Math.cos(q) * r * .95, (y0 + .1) / 2, Math.sin(q) * r * .95)); }
  const p = parte(pilaPlatos(n, yf, dy, r), 'platos'); G.add(p); A.L = p.userData.L; A.fon = liquido(0x4080d6, .85); const lf = cil(r - .02, yl - y0 - .05, A.fon, 0, (yl + y0) / 2, 0); lf.renderOrder = 1; c.add(lf); A.v = burbujas(170, .014, 0xffffff, .85); G.add(A.v);
  const al = e === 'reales' ? (R0.esc.p ? Math.min(n, R0.esc.p.alim) : 1) : M.COL.alim || 39; A.al = al; A.ya = yf - (al - 1) * dy + dy * .5; A.lf = parte(tuberia([[-r - 1.5, A.ya, 0], [-r + .02, A.ya, 0]], { r: .055, gota: .018 }), 'alimentacion'); G.add(A.lf, parte(flecha(MAT.azul, -r - .5, A.ya, 0, [1, 0, 0], .9), 'alimentacion'));
  A.cab = cabeza({ r, yt: yt + .15, ys: yt + r * .45 + .1, yr: yf + dy * .6 + .05 }); A.reh = rehervidor({ r, y0: y0 - r * .4, yl: yl + .3 * s + .06 }); G.add(A.cab, A.reh); A.mB = caratula(-r - .16, y0 + .5, .12, .15, 0); G.add(parte(A.mB, 'columna'));
  A.poner = (R, st) => { const F = filas(R, e), f = e === 'reales' ? 1 : st.carga / 100, bien = F.length > 0; A.L.forEach((q, i) => tenir(q.m, F[i] ? color(F[i].x) : [120, 130, 140])); tenir(A.fon, color(M.COL.xB)); A.cab.userData.poner({ color: color(M.COL.xD), f }); A.reh.userData.poner({ color: color(M.COL.xB), f }); A.lf.userData.tuberia.poner({ color: color(M.COL.zF), n: 5 * entre(f, .3, 1.6), vel: .6 }); A.f = bien ? f : .3; A.cab.userData.man.userData.aguja.rotation.z = -(entre(M.COL.p / 160, 0, 1) - .5) * 1.5 * Math.PI; A.mB.userData.aguja.rotation.z = -(entre((e === 'reales' ? M.COL.p : R.perf.pB) / 160, 0, 1) - .5) * 1.5 * Math.PI; };
  A.mover = dt => { A.cab.userData.mover(dt); A.reh.userData.mover(dt); A.lf.userData.tuberia.mover(dt); A.v.userData.mover(dt, { x: 0, z: 0, r: r - .07, y0: yl, y1: yt, vel: .5 + .6 * A.f }, entre(.4 + .4 * A.f, .3, 1)); };
  return A;
}
export const alt = 'La columna de platos en tres dimensiones: un tramo con dos platos perforados, su espuma, sus vertederos y sus bajantes, o la columna completa con el condensador y el rehervidor.';
export const focos = { plato: { partes: ['columna'], dir: [-.16, .22, 1], margen: { x: 1.6, y: 1.05 } }, planta: { partes: ['columna'], dir: [-.2, .62, 1], margen: { x: 1.4, y: 1.08 } }, torre: { dir: [-.25, .12, 1], margen: { x: 1.3, y: 1.03 } } };
export const irA = { platos: 'caida', rehervidor: 'caida' };
export function rotulos(f, R, st, q, A, e) {
  const h = R.h, g = R.g, L = [], k = st.carga / 100;
  if (A.tipo === 'torre') {
    if (e === 'caida') { const P = R.perf, u = P.filas; L.push({ en: [A.cab.userData.x * .45, A.cab.userData.y + 1.08, .05], corre: .16, lado: 'i', t: 'Cima, ' + gC(u[0].T), v: kPa(M.COL.p) }, { en: [-A.r - .16, A.y0 + .5, .12], corre: .16, lado: 'i', t: 'Fondo, ' + gC(P.TB), v: kPa(P.pB) }, { en: [0, (A.yf + A.ya) / 2, 0], corre: -A.r, lado: 'i', t: num(M.COL.N, 0) + ' platos', v: 'pierden ' + kPa(P.dP) }, { en: [-A.r - .9, A.ya, 0], lado: 'b', t: 'Alimentación', v: 'plato ' + A.al }, { en: [A.reh.userData.x, 1.2, 0], corre: .24, lado: 'd', t: 'Rehervidor', v: 'a ' + gC(P.TB) }); }
    else { const p = R.esc.p; L.push({ en: [0, (A.yf + A.y0) / 2 + 1, 0], corre: -A.r, lado: 'i', t: p ? num(p.N, 0) + ' platos reales' : 'Sin solución', v: p ? un(p.N * st.lt / 1000, 1, 'm') + ' de platos' : 'los escalones no avanzan', clase: p ? '' : 'mal' }, { en: [A.cab.userData.x - .3, A.yf + A.dy * .6, 0], corre: .05, lado: 'b', t: 'Reflujo', v: 'R<sub>D</sub> = ' + num(R.esc.R, 2) }, { en: [A.reh.userData.x, 1.2, 0], corre: .24, lado: 'd', t: 'Rehervidor', v: 'una etapa más' }); if (p) L.push({ en: [-A.r - .9, A.ya, 0], lado: 'b', t: 'Alimentación', v: 'plato ' + p.alim }, { en: [0, (A.yf + A.y0) / 2 + 1, 0], corre: A.r, lado: 'd', t: 'Ideales', v: num(R.esc.Nid, 1) + ' con E = 1' }); }
    return L;
  }
  const p = A.platos[1], b = A.baj[1], q0 = (h.hb > g.lt + g.hw) ? 'lleno' : un(h.hb, 0, 'mm');
  if (f === 'planta') { L.push({ en: [A.r * .72, A.yt, A.r * .7], lado: 'd', corre: .1, t: 'Diámetro', v: met(st.D) }, { en: [A.S[0] * (A.r + A.xc) / 2, A.Y[0], 0], lado: 'd', corre: .3, t: 'Bajante', v: num(100 * g.bj, 0) + NB + '% del área' }, { en: [0, A.Y[0] + A.hf, A.r * .4], lado: 'b', t: 'Orificios', v: num(100 * g.ah, 1) + NB + '% del área activa' }, { en: [-A.r, A.Y[1] + .5 * A.lt, 0], lado: 'i', t: 'Vapor, ' + un(h.vn, 2, 'm/s'), v: pct(h.inund) + ' de la inundación', clase: h.inund > 1 ? 'mal' : '' }); return L; }
  L.push({ en: [0, A.Y[0] + A.hf * .5, A.r * .5], corre: -A.r, lado: 'i', t: A.sube > 0 ? 'Espuma' : 'Espuma y vapor', v: pct(h.inund) + ' de la inundación', clase: h.inund > 1 ? 'mal' : '' }, { en: [b.s * (A.r + A.xc) / 2, Math.min(b.sup, A.Y[0]), 0], corre: (A.r - A.xc) / 2 + .05, lado: 'd', t: 'Bajante', v: q0 + ' de ' + un(h.hbLim, 0, 'mm'), clase: h.colma > 1 ? 'mal' : '' }, { en: [-A.xc * .3, A.Y[0] - .1, A.r * .5], corre: -A.r, lado: 'i', t: 'Orificios, ' + un(h.vh, 1, 'm/s'), v: h.sost < 1 ? 'lloriquea, pide ' + num(h.vmin, 1) : 'mínimo, ' + num(h.vmin, 1), clase: h.sost < 1 ? 'mal' : '' }, { en: [A.S[1] * A.xc, A.Y[1] + A.hw, 0], corre: -(A.r - A.xc + .05), lado: 'i', t: 'Vertedero, ' + un(st.hw, 0, 'mm'), v: 'cresta de ' + un(h.how, 1, 'mm') });
  if (e === 'ventana') L.push({ en: [0, A.yt - .25, 0], corre: A.r, lado: 'd', t: 'Carga, ' + un(st.carga, 0, '%'), v: isFinite(R.lim[R.lim.techo]) ? 'admite de ' + num(100 * R.lim.lloriqueo, 0) + ' a ' + un(100 * R.lim[R.lim.techo], 0, '%') : '', clase: k < R.lim.lloriqueo || k > R.lim[R.lim.techo] ? 'mal' : '' });
  return L;
}
export const leyenda = (R, st, f) => leyEtanol + (f === 'torre' ? ' · ancho ampliado 5 veces' : '');
export const nombres = {
  columna: (R, st, q, A) => ['Carcasa', met(st.D) + ' de diámetro'], platos: (R, st, q, A) => ['Platos perforados', A.n + ' platos, a ' + met(st.lt / 1000) + ' uno de otro'], plato: (R, st) => ['Plato perforado', 'Unos ' + num(R.g.nh, 0) + ' orificios de ' + un(st.dh, 1, 'mm') + '; aquí van menos y más grandes, con la misma área'], bajante: R => ['Bajante', 'El líquido se queda ' + un(R.h.tr, 1, 's') + ' y suelta el vapor'],
  condensador: () => ['Condensador', 'Condensa el vapor de la cima con agua'], lvapor: () => ['Vapor de la cima', 'Con 80 % molar de etanol'], lreflujo: () => ['Reflujo', 'Vuelve al primer plato'], ldestilado: () => ['Destilado', 'Lo que no vuelve a la columna'], rehervidor: () => ['Rehervidor', 'Vuelve vapor el líquido del fondo con vapor de servicio'], alimentacion: () => ['Alimentación', 'Entra donde el líquido tiene su composición']
};
