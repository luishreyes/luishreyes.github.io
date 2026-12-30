/* La columna completa: el casco cortado por el plano de su eje con sus platos, el condensador y el tambor sobre su estructura,
   la bomba de reflujo en el piso, el rehervidor de termosifón al pie y la alimentación con su calentador. Sirve a las tres
   columnas: la de etanol, con etapas de equilibrio o con platos reales; la de mosto, con rehervidor o con vapor vivo; y la de
   benceno. La altura crece con el número de platos y el diámetro no va a escala. */
import { T, MAT, liquido, tenir, malla, cil, caja, brida, valvula, flecha, caratula, tuberia, estructura, barra, varilla } from '../piezas3d.js';
import { entre, parte, color, colorB, claro, leyEtanol, leyBenceno, GRIS, casco, fondo, pila, condensador, tambor, bombita, rehervidor, calentador, accesos } from './piezas.js';
import M from './modelo.js';
const XL = window.XL, { num, un, pct, NB } = XL;
const XK = -3.75, gC = t => un(t, 1, '°C'), kmh = x => un(x, x < 99.95 ? 1 : 0, 'kmol/h');

/* Lo que se dibuja: la columna de la escena, con cuántos platos y de qué color va cada uno */
const memo = new WeakMap();
export function vista(R, st, e) {
  const g = memo.get(R) || {}; memo.set(R, g); if (g[e]) return g[e]; const v = { e };
  if (e === 'vapor-vivo') {
    const c = R.mo, x = c.esc.xs, ok = c.ok, n = ok ? Math.max(1, c.esc.Nent - (c.vivo ? 1 : 2)) : 24; Object.assign(v, { c, tipo: 'mo', n, ok, alim: 1, cols: Array.from({ length: n }, (_, i) => x[i + 1] != null ? color(x[i + 1]) : GRIS), xTambor: x[0] == null ? c.xD : x[0], ref: 480, vivo: c.vivo, xB: c.xBe, col: color });
  } else if (e === 'benceno') {
    const c = R.bt, x = c.esc.xs, ok = c.ok, n = ok ? c.esc.Nent - 1 : 36; Object.assign(v, { c, tipo: 'bt', n, ok, alim: ok ? Math.min(n, c.esc.alim) : 24, cols: Array.from({ length: n }, (_, i) => x[i] != null ? colorB(x[i]) : GRIS), xTambor: c.xD, ref: 330, xB: c.xB, col: colorB });
  } else {
    const c = R.et, ok = c.ok, x = c.esc ? c.esc.xs : []; if (e === 'platos' && ok) {
      const p = c.pl, n = p.n, en = j => { const s = entre((j + .5) / n * p.Np - .5, 0, p.Np - 1), i = Math.floor(s); return x[i] + ((x[i + 1] == null ? x[i] : x[i + 1]) - x[i]) * (s - i); }; Object.assign(v, { c, tipo: 'et', real: true, n, ok, alim: p.al, cols: Array.from({ length: n }, (_, j) => color(en(j))), xTambor: c.xD, ref: 60, xB: c.xB, col: color });
    } else { const n = ok ? Math.max(1, c.esc.Nent - 1) : c.esc ? 30 : 17; Object.assign(v, { c, tipo: 'et', n, ok, alim: ok ? Math.min(n, c.esc.alim) : c.esc && c.kf ? Math.min(n, c.kf) : n - 1, cols: Array.from({ length: n }, (_, i) => x[i] != null ? color(x[i]) : GRIS), xTambor: c.xD, ref: 60, xB: c.xB, col: color }); }
  }
  return (g[e] = v);
}
// las alturas de la columna, en unidades de la escena
function medidas(v, st) {
  const { n } = v; if (v.real) { const H = v.c.pl.H, s = Math.min(.26, 9 / H), y0 = 1, dy = st.esp * s, yb = y0 + M.FIJO.abajo * s, yt = yb + (n - 1) * dy; return { r: .62, y0, yl: y0 + .5, dy, yb, yt, y1: yt + M.FIJO.arriba * s, s, yR: Math.min(yb - .16, y0 + .5 + M.FIJO.abajo * s * .3 + .1) }; }
  const dy = n <= 20 ? .285 : .285 * (20 / n) ** .55, y0 = 1.08, yb = 2.42, yt = yb + (n - 1) * dy; return { r: .95, y0, yl: 1.62, dy, yb, yt, y1: yt + .42, yR: 2.1 };
}
export const firma = (R, st, e) => { const v = vista(R, st, e); return [v.tipo, v.real ? 'r' + st.esp : '', v.n, v.alim, v.vivo ? 'v' : ''].join('·'); };

export function armar(R0, st0, e0) {
  const v0 = vista(R0, st0, e0), m = medidas(v0, st0), { r, y0, yl, dy, yb, yt, y1, yR } = m, { n, vivo } = v0, mo = v0.tipo === 'mo', G = new T.Group(), A = { G, m, n, anclas: {}, tubos: [], real: !!v0.real }, a = r * .36;
  const linea = (k, pts, o) => { const t = parte(tuberia(pts, { codo: .16, ...o }), k); G.add(t); A.tubos.push(t.userData.tuberia); return t.userData.tuberia; };
  /* el casco, su falda, el líquido del fondo y los platos */
  const col = parte(new T.Group(), 'columna'), fal = m2 => m2; G.add(col); col.add(casco(r, y0, y1, a)); A.mB = liquido(0x5b9be0, .94); col.add(fondo(r, y0, yl, A.mB, a));
  { const h = y0 - .02, f = malla(new T.CylinderGeometry(r + .05, r + .05, h, 40, 1, true, Math.PI / 2, Math.PI), MAT.estructura, 0, h / 2, 0); f.material = FALDA; col.add(f); [-1, 1].forEach(s => col.add(caja(.05, h, .012, MAT.estructura, s * (r + .025), h / 2, 0))); const b = malla(new T.CylinderGeometry(r + .2, r + .2, .05, 40, 1, false, Math.PI / 2, Math.PI), MAT.estructura, 0, .025, 0); col.add(b); }
  const alF = v0.alim, lado = (alF - 1) % 2 ? 1 : -1; A.pila = pila({ n, yt, dy, r, ys: yl, lado, nb: n > 60 ? 700 : 850, ng: n > 60 ? 340 : 420 }); A.pila.userData.parte = 'platos'; G.add(A.pila); const yp = i => yt - (i - 1) * dy;
  const H = y1 - y0; col.add(accesos(r, .1, y1 - .1, v0.real ? [y0 + H * .36, y0 + H * .68, y1 - .5] : H > 4 ? [y0 + H * .5, y1 - .42] : [y1 - .42]));
  /* la cima: el vapor sale por arriba y baja al condensador */
  const yk = 4.55, yd = 3.12, yv = Math.max(y1 + a + .42, yk + 1.05), xv = XK + .45; col.add(cil(.13, .14, MAT.acero, 0, y1 + a + .07, 0, 24));
  A.lvapor = linea('lvapor', [[0, y1 + a, 0], [0, yv, 0], [xv, yv, 0], [xv, yk + .4, 0]], { r: .125, codo: .36, lleno: .8, op: .24, nube: true, gota: .02, max: 55 });
  const est = estructura(XK, 0, 2.5, 1.05, 0, yk - .56, { piso: 1.4, tapa: false, g: .075 }); est.userData.parte = 'estructura'; G.add(est); [yd - .5, yk - .56].forEach(y => { est.add(caja(2.5, .035, 1.05, MAT.estructura, XK, y - .02, 0)); });
  A.con = condensador(XK, yk); A.con.userData.parte = 'condensador'; G.add(A.con); A.tam = tambor(XK, yd); A.tam.userData.parte = 'tambor'; G.add(A.tam);
  A.lcond = linea('tambor', [[XK, yk - .4, 0], [XK, yd + .32, 0]], { r: .07, gota: .02, max: 16 });
  /* la bomba, el reflujo y el destilado */
  const bo = parte(bombita(XK + .1, 0), 'bomba'); G.add(bo); const xb = XK + .1, xr = -(r + .72), xs = xb - .5, ys = .98, xe = lado > 0 ? -r * .82 : r * .82;
  A.lsuc = linea('bomba', [[xs, yd - .32, 0], [xs, .36, 0], [xb - .2, .36, 0]], { r: .065, gota: .019, max: 32 });
  A.lreflujo = linea('lreflujo', [[xb, .68, 0], [xb, ys, 0], [xr, ys, 0], [xr, yt + dy * .62 + .03, 0], [Math.max(xe, -r + .1), yt + dy * .62 + .03, -.03]], { r: .06, gota: .02, max: 55 });
  if (!mo) { A.ldest = linea('ldestilado', [[xr - .5, ys, 0], [xr - .5, ys, 1.05], [xb - 1.45, ys, 1.05]], { r: .055, gota: .019, max: 32 }); G.add(parte(valvula(xb - .55, ys, 1.05, .1, 'x'), 'ldestilado'), parte(flecha(MAT.blanco, xb - 1.6, ys, 1.05, [-1, 0, 0], .9), 'ldestilado'), barra([xb - 1.1, 0, 1.05], [xb - 1.1, ys - .06, 1.05], .045)); A.anclas.dest = [xb - 1.3, ys, 1.05]; }
  else { A.ldest = linea('ldestilado', [[XK - .6, yd + .3, 0], [XK - .6, yd + .62, 0], [XK - .6, yd + .62, .8], [XK - 2, yd + .62, .8]], { r: .085, codo: .2, lleno: .8, op: .26, nube: true, gota: .018, max: 26 }); G.add(parte(flecha(MAT.blanco, XK - 2.16, yd + .62, .8, [-1, 0, 0], 1), 'ldestilado')); A.anclas.dest = [XK - 1.85, yd + .62, .8]; }
  /* el fondo: el rehervidor o el vapor vivo */
  const xh = r + 1.28;
  if (!vivo) {
    const hb = .74, ht = yl + .02; A.reh = rehervidor(xh, hb, ht); A.reh.userData.parte = 'rehervidor'; G.add(A.reh); [-1, 1].forEach(s => G.add(barra([xh + s * .3, 0, -.22], [xh + s * .3, hb - .1, -.22], .05)));
    A.lfondo = linea('rehervidor', [[0, y0 - a, 0], [0, .3, 0], [xh, .3, 0], [xh, hb - .28, 0]], { r: .075, gota: .021, max: 32 }); A.lsube = linea('rehervidor', [[xh, ht + .26, 0], [xh, yR, 0], [r - .02, yR, 0]], { r: .11, codo: .2, lleno: .8, op: .4, nube: true, gota: .02, max: 32 });
    A.anclas.vapor = [xh + .95, ht - .2, 0];
  } else {
    A.lfondo = linea('fondos', [[0, y0 - a, 0], [0, .3, 0], [xh, .3, 0]], { r: .075, gota: .021, max: 32 }); const yS = yl - .2; G.add(parte(tuberia([[xh + .9, yS, 0], [-r * .72, yS, -.06]], { r: .075, pared: MAT.rojo, op: 1, max: 2 }), 'vivo'), parte(flecha(MAT.rojo, r + .75, yS, 0, [-1, 0, 0], 1.15), 'vivo'), parte(valvula(xh + .45, yS, 0, .12, 'x'), 'vivo')); A.chorro = tuberia([[0, yl + .2, -.3], [0, yR + .2, -.3]], { r: .01, max: 2 }); A.anclas.vapor = [xh + .8, yS, 0];
  }
  const zb = 1.05, xt = vivo ? xh : r + .42; A.lfondos = linea('fondos', [[xt, .3, 0], [xt, .3, zb], [r + 2.75, .3, zb]], { r: .06, gota: .02, max: 32 }); G.add(parte(valvula(r + 1.75, .3, zb, .1, 'x'), 'fondos'), parte(flecha(MAT.blanco, r + 2.92, .3, zb, [1, 0, 0], .9), 'fondos')); A.anclas.fondos = [r + 2.5, .3, zb];
  /* la alimentación sube desde su calentador hasta su plato */
  const yf = Math.max(yp(alF) + dy * .55 + .02, yR + .22), xc = r + 3.3, zf = -.45, xs2 = r + 2.62; A.cal = calentador(xc, .55, zf); A.cal.userData.parte = 'calentador'; if (!mo) G.add(A.cal);
  A.lalim = linea('lalim', mo ? [[r + 3.9, .5, zf], [xs2, .5, zf], [xs2, yf, zf], [Math.sqrt(r * r - zf * zf) + .02, yf, zf]] : [[xc - .5, .55, zf], [xs2, .55, zf], [xs2, yf, zf], [Math.sqrt(r * r - zf * zf) + .02, yf, zf]], { r: .075, nube: true, gota: .02, max: 55 }); if (mo) G.add(parte(flecha(MAT.blanco, r + 3.7, .5, zf, [-1, 0, 0], .95), 'lalim'));
  if (!mo) A.lentra = linea('lalim', [[xc + 1.25, .55, zf], [xc + .5, .55, zf]], { r: .075, gota: .02, max: 12 }); G.add(parte(flecha(MAT.blanco, (r + 1.5 + xs2) / 2, yf, zf, [-1, 0, 0], .95), 'lalim')); A.anclas.alim = [(r + xs2) / 2 + .3, yf, zf]; A.anclas.cal = [xc, .55, zf];
  G.add(varilla([xs2 + .12, 0, zf], [xs2 + .12, yf - .1, zf], .028, MAT.estructura));
  /* los termómetros de la cima y del fondo */
  A.tCima = caratula(-r * .55, yv + .24, .02, .15, 0); A.tFondo = caratula(r + .3, yR + .3, .05, .13, 0); G.add(parte(A.tCima, 'lvapor'), varilla([-r * .55, yv + .1, 0], [-r * .55, yv + .16, 0], .02), parte(A.tFondo, 'rehervidor')); if (vivo) A.tFondo.visible = false;
  /* la cota de la altura, para los platos reales */
  if (v0.real) { const c = parte(new T.Group(), 'cota'), x = r + .34, z = .1, b = MAT.amarillo; c.add(barra([x, y0, z], [x, y1, z], .02, b), barra([x - .1, y0, z], [x + .1, y0, z], .02, b), barra([x - .1, y1, z], [x + .1, y1, z], .02, b)); G.add(c); A.anclas.cota = [x, (y0 + y1) / 2 + .4, z]; }
  Object.assign(A, { yp, yv, yk, yd, xr, xv, yf, xh, y0, y1, yl, r, yR });

  A.poner = (R, st, q, e) => {
    const v = A.v = vista(R, st, e), c = v.c, u = c.Rmin > 0 && c.V > 0, f = x => u ? entre(x / v.ref, 0, 2.2) : 0, cD = v.col(v.xTambor), cB = v.col(Math.max(0, v.xB)), K = c.K || {}, k = q && q.k; A.k = k;
    tenir(A.mB, cB); tenir(A.tam.userData.m, cD); A.pila.userData.poner({ cols: v.cols, alim: v.alim, L: u ? c.L : 0, Lp: u ? Math.max(0, c.Lp) : 0, V: u ? c.V : 0, Vp: u ? Math.max(0, c.Vp) : 0, ref: v.ref * 1.6, k: k && k <= n ? k : null });
    const Q = (l, x, cc, nn, ve) => l && l.poner({ color: cc, n: u ? Math.max(.6, nn * x) : 0, vel: ve == null ? .8 : ve });
    Q(A.lvapor, f(c.V), claro(cD, .55), 9, 1.5); Q(A.lcond, f(c.V), cD, 9, .8); Q(A.lsuc, f(mo ? c.L : c.V), cD, 9, .8); Q(A.lreflujo, f(c.L), cD, 9, .9); Q(A.ldest, f(c.D), mo ? claro(v.col(c.xD), .5) : cD, 9, mo ? 1.2 : .8);
    Q(A.lfondo, f(Math.max(0, c.Lp)), cB, 6, .8); Q(A.lsube, f(Math.max(0, c.Vp)), claro(cB, .45), 9, 1.3); Q(A.lfondos, f(c.B), cB, 6, .8); const al = v.col(c.zF), psi = c.a ? c.a.psi : 0; Q(A.lalim, f(c.F), claro(al, .6 * psi), 6, .8 + .6 * psi); Q(A.lentra, f(c.F), al, 6, .8);
    A.con.userData.poner(f(c.V)); if (A.reh) { A.reh.userData.poner(f(Math.max(0, c.Vp))); A.reh.userData.marca.visible = !!k && c.ok && k === c.esc.Nent; } A.cal.userData.poner(K.pre ? .3 + K.pre / 500 : 0);
    const T1 = v.tipo === 'bt' ? 113 : K.Tr, T2 = v.tipo === 'bt' ? 150 : v.tipo === 'mo' ? 103 : K.TB, ag = (g, T0) => { g.userData.aguja.rotation.z = -entre((T0 || 20) / 160 - .5, -.5, .5) * 1.5 * Math.PI; }; ag(A.tCima, T1); ag(A.tFondo, T2);
  };
  A.mover = dt => { A.tubos.forEach(t => t.mover(dt)); A.pila.userData.mover(dt); A.con.userData.mover(dt); };
  return A;
}
const FALDA = new T.MeshStandardMaterial({ color: 0x5d6b79, metalness: .3, roughness: .65, side: T.DoubleSide });

export const alt = 'La columna de destilación en tres dimensiones, cortada por el plano de su eje: los platos con su líquido, el condensador y el tambor de reflujo sobre su estructura, la bomba, el rehervidor y la alimentación.';
export const escenas = { columna: 'todo', minimo: 'todo', escalones: 'todo', reflujo: 'todo', platos: 'todo', 'vapor-vivo': 'todo', benceno: 'todo' };
export const focos = { todo: { dir: [-.12, .13, 1], margen: { x: 1.04, y: 1.04 } } };
export const irA = { platos: 'escalones', lalim: 'alimentacion', calentador: 'alimentacion', lreflujo: 'minimo', rehervidor: 'reflujo', condensador: 'reflujo', columna: 'platos' };
const frac = x => num(x, x < .00995 && x > 0 ? 4 : x < .0995 ? 3 : 2);
export function rotulos(foco, R, st, q, A, e) {
  const v = A.v, c = v.c, K = c.K || {}, N = A.anclas, r = A.r, L = [], bt = v.tipo === 'bt', mo = v.tipo === 'mo', u = c.Rmin > 0, k = A.k, my = (A.yp(1) + A.yp(A.n)) / 2;
  const alim = (t, val) => ({ en: N.alim, lado: 'a', t, v: val }), dest = (t, val) => c.por !== 'orden' && ({ en: N.dest, lado: 'a', t, v: val }), fon = (t, val) => c.por !== 'orden' && ({ en: [0, A.yl - .3, 0], corre: -r, lado: 'i', t, v: val }), cima = K.Tr && { en: [-r * .55, A.yv + .24, 0], corre: .16, lado: 'd', t: 'Cima', v: gC(K.Tr) }, piso = K.TB && fon('Fondo', gC(K.TB));
  const no = !v.ok ? { en: [0, my, 0], corre: r, lado: 'd', clase: 'mal', t: c.por === 'pobre' ? 'Sobra la rectificación' : c.por === 'azeotropo' || c.por === 'orden' ? 'No hay columna' : 'No llega a los fondos', v: c.por === 'azeotropo' ? 'azeótropo en ' + num(c.tab.xmax, 3) : c.por === 'orden' ? 'z<sub>F</sub> bajo x<sub>B</sub>' : c.por === 'pobre' ? 'y* de la alimentación, ' + num(c.yF, 2) : c.esc && c.esc.xs.length ? 'x se queda en ' + num(c.esc.xs[Math.min(c.esc.xs.length, A.n) - 1], 2) : '' } : null;
  const reflujo = u && { en: [A.xr, Math.max(A.y1 - .9, 2), 0], corre: -.06, lado: 'i', t: 'Reflujo', v: 'R<sub>D</sub> = ' + num(c.R, 2) }, agua = K.Qc && { en: [A.con.userData.xa, A.yk + .66, 0], lado: 'a', t: 'Agua de torre', v: K.agua ? un(K.agua / 1000, 1, 't/h') : un(K.Qc, 0, 'kW') }, vap = { en: N.vapor, lado: 'd', t: 'Vapor', v: K.ms ? un(K.ms, 0, 'kg/h') : '' };
  const con = (t, val) => u && { en: [XK - .5, A.yk + .42, 0], lado: 'a', t, v: val }, reh = (t, val) => u && !v.vivo && { en: N.vapor, lado: 'd', t, v: val };
  if (e === 'columna') L.push(no, dest('Destilado, x<sub>D</sub> ' + frac(c.xD), kmh(c.D)), fon('Fondos, x<sub>B</sub> ' + frac(c.xB), kmh(c.B)), alim('Alimentación, z<sub>F</sub> ' + frac(c.zF), kmh(c.F)), cima, con('Condensador', un(K.Qc, 0, 'kW')), c.ok && reh('Rehervidor', un(K.Qr, 0, 'kW')));
  else if (e === 'minimo') {
    if (v.ok) { let j = 0, d = 9; c.esc.xs.forEach((x, i) => { if (i < A.n && Math.abs(x - c.piz.x) < d) { d = Math.abs(x - c.piz.x); j = i; } }); L.push({ en: [0, A.yp(j + 1) + .1, 0], corre: r, lado: 'd', t: 'Se aprietan aquí', v: 'x cerca de ' + num(c.piz.x, 2) }); }
    L.push(no, reflujo, u && alim('Alimentación, z<sub>F</sub>', frac(c.zF)), dest('Destilado, x<sub>D</sub>', frac(c.xD)), cima);
  } else if (e === 'escalones') {
    if (k) { const x = c.esc.xs[k - 1]; L.push(k <= A.n ? { en: [0, A.yp(k) + .06, 0], corre: -r - .08, lado: 'i', t: 'Etapa ' + k + (k === c.esc.alim ? ', alimentación' : ''), v: 'x ' + num(x, 3) + ' · ' + gC(c.tab.T(x)) } : reh('Etapa ' + k + ', el rehervidor', 'x ' + num(x, 3) + ' · ' + gC(c.tab.T(x)))); }
    L.push(no, alim('Alimentación', c.esc && c.esc.alim ? 'etapa ' + c.esc.alim : ''), u && { en: [0, A.yp(1) + .1, 0], corre: r, lado: 'd', t: 'Rectificación', v: 'L/V = ' + num(c.L / c.V, 2) }, u && c.Vp > 0 && { en: [0, A.yl - .3, 0], corre: -r, lado: 'i', t: 'Agotamiento', v: 'L/V = ' + num(c.Lp / c.Vp, 2) });
  } else if (e === 'reflujo') L.push(no, v.ok && { ...vap, t: 'Vapor de 200 kPa' }, v.ok && { en: [0, my + .3, 0], corre: r, lado: 'd', t: num(c.esc.N, 1) + ' etapas', v: c.pl.n + ' platos reales' }, reflujo, agua, dest('Destilado', kmh(c.D)), cima);
  else if (e === 'platos') L.push(no, v.ok && { en: N.cota, corre: .06, lado: 'd', t: 'Altura', v: un(c.pl.H, 1, 'm') }, v.ok && { en: [0, my - .5, 0], corre: -r, lado: 'i', t: c.pl.n + ' platos', v: 'a ' + un(st.esp, 2, 'm') }, v.ok && alim('Alimentación', 'plato ' + c.pl.al), v.ok && { en: [0, A.y1 - .2, 0], corre: r + .46, lado: 'd', t: 'Diámetro sin escala', v: '0,80 m' });
  else if (mo) L.push(no, v.ok && { ...vap, t: v.vivo ? 'Vapor vivo' : 'Vapor de 250 kPa', v: un(c.o.ms / 1000, 2, 't/h') }, v.ok && fon('Vinaza', un(c.o.vinaza / 1000, 1, 't/h')), alim('Mosto, ' + num(st.mw, st.mw % 1 ? 1 : 0) + ' % en masa', un(st.mF, 0, 't/h')), dest('Flemas, x<sub>D</sub> ' + num(c.xD, 2), kmh(c.D)), reflujo, con('Condensador parcial', 'etapa 1'));
  else if (bt) L.push(no, dest('Benceno, ' + num(100 * c.xD, 2) + ' %', kmh(c.D)), fon('Tolueno, ' + num(100 * (1 - c.xB), 1) + ' %', kmh(c.B)), v.ok && reh('Rehervidor', un(K.Qr, 0, 'kW')), reflujo && { ...reflujo, t: 'Reflujo a ' + un(K.TL, 0, '°C') }, alim('Alimentación', c.ok ? 'etapa ' + c.esc.alim : kmh(c.F)), cima);
  return L.filter(Boolean);
}
export const leyenda = (R, st, f, q, e) => e === 'benceno' ? leyBenceno : leyEtanol;
const de = f => (R, st, q, A) => { const v = A.v, c = v.c; return f(c, c.K || {}, v, st, A); };
export const nombres = {
  platos: de((c, K, v) => [v.real ? v.n + ' platos reales' : v.n + ' etapas en la columna', v.ok ? (v.c.vivo || v.real ? '' : v.tipo === 'mo' ? 'más el condensador y el rehervidor' : 'más el rehervidor') : 'así no se llega a los fondos']), columna: de((c, K, v) => ['Columna', v.tipo === 'et' ? 'De 0,80 m de diámetro, que aquí no va a escala' : 'El diámetro no va a escala']),
  condensador: de((c, K, v) => [v.tipo === 'mo' ? 'Condensador parcial' : 'Condensador', K.Qc ? 'Retira ' + un(K.Qc, 0, 'kW') : '']), tambor: de((c, K, v) => ['Tambor de reflujo', 'x = ' + num(v.xTambor, 3)]), bomba: de(c => ['Bomba de reflujo', c.L ? 'Sube ' + kmh(c.L) + ' a la cima' : '']),
  rehervidor: de((c, K) => ['Rehervidor de termosifón', K.Qr ? 'Recibe ' + un(K.Qr, 0, 'kW') + ' y evapora ' + kmh(c.Vp) : '']), calentador: de((c, K) => ['Calentador de la alimentación', K.pre ? 'Le da ' + un(K.pre, 0, 'kW') : 'Está apagado']), vivo: de((c, K) => ['Vapor vivo', un(c.o.ms, 0, 'kg/h') + ' que entran al líquido del fondo']),
  lvapor: de(c => ['Vapor de la cima', c.V ? kmh(c.V) : '']), lreflujo: de(c => ['Reflujo', c.L ? kmh(c.L) : '']), ldestilado: de(c => ['Destilado', kmh(c.D) + ', con x = ' + num(c.xD, 3)]), fondos: de(c => ['Fondos', kmh(c.vivo ? c.Bv : c.B)]), lalim: de(c => ['Alimentación', kmh(c.F) + (c.a ? ' a ' + gC(c.a.T) : '')]), estructura: de(() => ['Estructura', 'Sostiene el condensador y el tambor para que la bomba tenga líquido encima'])
};
