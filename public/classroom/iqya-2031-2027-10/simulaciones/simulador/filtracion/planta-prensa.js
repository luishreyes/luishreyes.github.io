/* La prensa del lodo F-102: TK-104 con su agitador, la bomba neumática P-104 con su línea de aire, el paquete de placas de
   cámara cortado por la mitad entre el cabezal fijo y el móvil, el cilindro hidráulico, el tanque del filtrado, la bandeja y el
   contenedor de la torta. La torta de cada cámara, la presión y el caudal salen del llenado del modelo. */
import { tuberia, granos, azar, tanque, estructura } from '../piezas3d.js';
import { accesorio } from '../bombeo.js';
import { T, MAT, malla, cil, caja, aro, torno, abierto, barra, varilla, brida, liquido, tenir, motor, parte, fuera, entre, eje, mezcla, LODO, SUSP, FILTRADO, MATS, cabezal, reloj, tablero, diafragmas } from './piezas.js';
const XL = window.XL, { num, un, NB } = XL;
const PF = .7, ALMA = 20, Y0 = 1.62, Y2 = 3.2, YM = (Y0 + Y2) / 2, ZF = -.8, NT = 130;
/* El instante del ciclo: el llenado ocupa el 70 % del recorrido y el tiempo muerto, el resto. Dentro del llenado se lee la
   tabla del modelo: tiempo (h), filtrado (m³), presión (bar) y caudal (m³/h). */
export function instante(R, p, s) {
  const F = R.pr.F, P = F.pts; if (p > PF) { const u = (p - PF) / (1 - PF); return { p, fase: 'descarga', u, t: F.t + u * s.tM, V: F.V, P: 0, q: 0, f: 1 }; }
  const t = p / PF * F.t; let a = 0, b = P.length - 1; while (b - a > 1) { const m = a + b >> 1; if (P[m][0] <= t) a = m; else b = m; }
  const k = entre((t - P[a][0]) / (P[b][0] - P[a][0] || 1), 0, 1), V = P[a][1] + (P[b][1] - P[a][1]) * k; return { p, fase: t < F.tc - 1e-9 ? 'caudal' : 'presion', u: 0, t, V, P: a ? P[a][2] + (P[b][2] - P[a][2]) * k : P[b][2] * k, q: P[b][3], f: V / F.V };
}
export const firma = (R, s) => [s.nC, s.bC].join();
export function armar(R, s) {
  const G = new T.Group(), A = { G }, n = s.nC, L = entre(n * .2, 3, 5.2), pa = L / n, w = pa * ALMA / (ALMA + s.bC), b = pa - w, xi = -2.55, tr = .95, xm = xi + L + w, xr = xm + .2 + tr + .12;
  /* el bastidor: cabezal fijo, dos barras, cabezal de atrás con el cilindro y la central hidráulica */
  const fj = parte(new T.Group(), 'fijo'); G.add(fj); fj.add(caja(.24, 1.86, 1.86, MATS.tablero, xi - .12, YM, 0), caja(.26, 1.2, 1.86, MATS.tablero, xr + .13, YM, 0));
  [xi - .12, xr + .13].forEach(x => { [-.7, .7].forEach(z => fj.add(barra([x, 0, z], [x, YM - .55, z], .15, MATS.tablero), caja(.34, .05, .3, MATS.tablero, x, .025, z))); fj.add(barra([x, .3, -.7], [x, .3, .7], .1, MATS.tablero)); });
  [-1, 1].forEach(z => fj.add(varilla([xi, YM, z * .92], [xr, YM, z * .92], .055, MAT.acero), caja(.16, .2, .12, MATS.tablero, xi - .05, YM, z * .92)));
  const hi = parte(new T.Group(), 'cilindro'); G.add(hi); hi.add(eje(cil(.24, 1.15, MAT.motor, xr + .83, YM, 0)), eje(cil(.29, .1, MAT.motor, xr + .31, YM, 0)), eje(cil(.29, .1, MAT.motor, xr + 1.4, YM, 0)), caja(.95, .5, .8, MATS.verde, xr + .85, .33, -.35), caja(1, .06, .85, MAT.estructura, xr + .85, .05, -.35), motor(xr + .8, .8, -.35, .17, .5));
  [.42, 1.28].forEach((d, i) => { const t = tuberia([[xr + d, YM - .24, 0], [xr + d, 1.15, 0], [xr + d, 1.15, -.35], [xr + (i ? 1.18 : .5), 1.15, -.35], [xr + (i ? 1.18 : .5), .58, -.35]], { r: .035, pared: MATS.goma, max: 1 }); t.children[1].visible = false; hi.add(t); }); const mh = reloj(xr + 1.1, .58, .0, .13, .1); hi.add(mh);
  /* las placas de cámara: marco, alma, telas y agarraderas; la primera va contra el cabezal fijo y la última es el cabezal móvil */
  const pl = [], mS = liquido(0xffffff, 1), mP = new T.MeshStandardMaterial({ color: 0x4f6c8a, roughness: .55 }), mQ = new T.MeshStandardMaterial({ color: 0x7390ad, roughness: .75 }); tenir(mS, SUSP);
  const gMar = new T.BoxGeometry(pa * .985, .1, .86), gFon = new T.BoxGeometry(pa * .985, Y2 - Y0, .08), gAl = new T.BoxGeometry(w, Y2 - Y0 - .1, .84), gTe = new T.BoxGeometry(Math.min(.02, b * .12), Y2 - Y0 - .16, .85), gAs = new T.BoxGeometry(w, .1, .16);
  for (let i = 0; i <= n; i++) {   // la placa i queda a la izquierda de la cámara i
    const g = parte(new T.Group(), 'placas'), x = xi + i * pa + w / 2; g.position.x = x; if (i < n) { g.add(malla(gMar, mP, pa / 2 - w / 2, Y2 - .02, -.42), malla(gMar, mP, pa / 2 - w / 2, Y0 + .02, -.42), malla(gFon, mP, pa / 2 - w / 2, YM, ZF - .04)); }
    g.add(malla(gAl, mQ, 0, YM, -.41), malla(gAs, mP, 0, YM + .08, -.94)); [-1, 1].forEach(k => { if ((k < 0 && !i) || (k > 0 && i === n)) return; g.add(malla(gTe, MAT.tela, k * (w / 2 + .008), YM, -.41)); }); G.add(g); pl.push(g); g.userData.x = x;
  }
  const mv = parte(new T.Group(), 'movil'); mv.add(caja(.2, 1.78, 1.74, MATS.tablero, xm + .1, YM, 0), eje(cil(.11, tr + .75, MAT.acero, xm + .2 + (tr + .75) / 2, YM, 0, 28)), eje(cil(.2, .12, MAT.acero, xm + .26, YM, 0, 28))); [-1, 1].forEach(z => mv.add(caja(.3, .2, .16, MATS.tablero, xm + .1, YM, z * .92))); G.add(mv);
  /* lo que llena las cámaras: el lodo, las dos mitades de la torta, el canal del centro y el del filtrado */
  const cub = new T.BoxGeometry(1, 1, 1), mT = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .95 }); mT.color.setRGB(...LODO.map(c => c / 255), T.SRGBColorSpace); const lo = granos(n, cub, mS), to = granos(2 * n, cub, mT), hz = Y2 - Y0 - .16; G.add(lo, to);
  const cf = eje(cil(.05, L, mS, xi + L / 2, YM, .01, 16)), mF = liquido(0xffffff, 1), cq = eje(cil(.04, L, mF, xi + L / 2, Y0 + .04, .015, 16)); tenir(mF, FILTRADO); G.add(parte(cf, 'placas'), parte(cq, 'placas'));
  /* la bandeja de dos hojas, la tolva y el contenedor */
  const bj = parte(new T.Group(), 'bandeja'); G.add(bj); const hoj = [-1, 1].map(k => { const h = new T.Group(); h.position.set(xi + L / 2, Y0 - .16, k * .82); h.add(caja(L + .1, .025, .8, k > 0 ? MAT.vidrio : MAT.lamina, 0, 0, -k * .4)); bj.add(h, varilla([xi, Y0 - .16, k * .82], [xr, Y0 - .16, k * .82], .025, MAT.acero)); return h; });
  const ct = parte(new T.Group(), 'contenedor'), xc = xi + (L + tr) / 2, lc = L + tr - .3; ct.add(caja(lc, .05, 1.5, MATS.verde, xc, .1, 0), caja(lc, .72, .05, MATS.verde, xc, .46, -.75), caja(lc, .72, .03, MAT.vidrio, xc, .46, .75)); [-1, 1].forEach(k => { ct.add(caja(.05, .72, 1.5, MATS.verde, xc + k * lc / 2, .46, 0), caja(.08, .1, 1.5, MATS.goma, xc + k * lc * .4, .05, 0)); }); ct.add(barra([xc - lc / 2, .83, .75], [xc + lc / 2, .83, .75], .05, MATS.verde), barra([xc - lc / 2, .83, -.75], [xc + lc / 2, .83, -.75], .05, MATS.verde)); G.add(ct);
  const NM = 220, mo = granos(NM, new T.DodecahedronGeometry(1, 0), mT); G.add(mo);
  /* TK-104, la bomba P-104 con el aire y el regulador, y la línea hasta el centro del cabezal fijo */
  const xk = -6.55, tk = parte(tanque({ x: xk, z: -.2, y: .55, r: .85, h: 1.7, op: .9 }), 'tanque'), kt = tk.userData.tanque; G.add(tk, parte(estructura(xk, -.2, 1.3, 1.3, 0, .48, { tapa: true }), 'tanque')); const ag = parte(new T.Group(), 'tanque'), ro = new T.Group(); ro.position.set(xk, 0, -.2); ag.add(barra([xk - .92, 2.33, -.2], [xk + .92, 2.33, -.2], .1), cabezal(xk, 2.36, -.2, .7), ro); ro.add(cil(.03, 1.6, MAT.acero, 0, 1.55, 0, 12)); for (let i = 0; i < 4; i++) { const h = new T.Group(), a = caja(.42, .12, .02, MAT.acero, .24, .85, 0); a.rotation.x = -.7; h.add(a); h.rotation.y = i * Math.PI / 2; ro.add(h); } G.add(ag);
  const P = diafragmas(-4.75, .62, .1, .52, 'bomba'), q = P.userData.puntos; G.add(P, parte(caja(1.1, .08, .7, MAT.concreto, -4.75, .04, .1), 'bomba'));
  const s1 = parte(tuberia([[xk + .82, .74, -.2], [-5.5, .74, -.2], [-5.5, .22, -.2], [-5.5, .22, .1], [-5.02, .22, .1]], { r: .07, gota: .024, max: 50, codo: .14 }), 'linea'), d0 = q.descarga, xs = xi - .75, s2 = parte(tuberia([d0, [d0[0], YM, d0[2]], [d0[0] + .4, YM, d0[2]], [xi - .4, YM, .01], [xi - .02, YM, .01]], { r: .075, gota: .026, max: 80 }), 'linea'); G.add(s1, s2, parte(brida(.17, xi - .32, YM, .01, 'x', .08), 'linea'), parte(accesorio('ball', [d0[0], 1.75, d0[2]], [0, 1, 0], .075), 'linea'));
  const pi = parte(reloj(xs, YM + .06, .05, .23, .16), 'manometro'); G.add(pi);
  const ai = parte(new T.Group(), 'aire'), at = tuberia([[-5.6, 0, -1.35], [-5.6, 1.7, -1.35], [-4.75, 1.7, -1.35], [-4.75, .68, -1.35], [-4.75, .68, -.02]], { r: .035, pared: MAT.azul, max: 1 }); at.children[1].visible = false; ai.add(at, cil(.1, .2, MAT.motor, -5.18, 1.72, -1.35, 20), cil(.07, .16, MAT.oscuro, -5.18, 1.9, -1.35, 16), reloj(-4.95, 1.72, -1.33, .11, .07)); G.add(ai);
  /* el filtrado: sale por el canal de abajo del cabezal fijo y cae al tanque */
  const xq = -3.75, zq = 1.05, tf = parte(tanque({ x: xq, z: zq, y: .12, r: .5, h: 1.05, op: .8 }), 'filtrado'), kf = tf.userData.tanque; G.add(tf); const s3 = parte(tuberia([[xi - .02, Y0 + .04, .02], [xq, Y0 + .04, .02], [xq, Y0 + .04, zq], [xq, .95, zq]], { r: .065, gota: .024, max: 70, codo: .16 }), 'filtrado'); G.add(s3, parte(brida(.14, xi - .3, Y0 + .04, .02, 'x', .06), 'filtrado'), tablero(-3.1, -1.5, 1.4, .1));
  const go = granos(NT, new T.SphereGeometry(1, 8, 6), new T.MeshStandardMaterial({ color: 0x5c4c30, roughness: .8 })), gf = granos(NT, new T.SphereGeometry(.02, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff })); G.add(go, gf);
  Object.assign(A, { xi, xm, L, pa, b, w, pi: [xs, YM + .72, .1], xq, zq, kf, xc, xr }); let I = null, t = 0, floc = .03;
  const px = i => pl[i].position.x + w / 2;   // la cara derecha de la placa i
  A.poner = (R, st, q0) => {
    I = A.I = q0 && q0.fase ? q0 : instante(R, q0 ? q0.p : .5, st); const des = I.fase === 'descarga', u = I.u, ab = des ? entre(u / .12, 0, 1) * entre((1 - u) / .08, 0, 1) : 0, dx = tr * ab; floc = st.acond ? .032 : .018; mv.position.x = dx;
    // se abre el paquete y las placas se corren de a una hacia el cabezal móvil: cada cámara suelta su torta
    const paso = .66 / n, tau = i => (u - .14 - (n - 1 - i) * paso); let cae = 0;
    pl.forEach((g, i) => { const m = i === 0 ? 0 : i === n ? 1 : des ? entre(tau(i - 1) / (paso * .7), 0, 1) : 0; g.position.x = g.userData.x + dx * (des ? m : 0); });
    const e = I.f * b / 2, fin = Math.max(.002, e); for (let i = 0; i < n; i++) {
      const c = px(i), lib = des ? Math.max(0, tau(i) - paso * .5) : 0; if (lib > 0) cae++; const y = YM - 26 * Math.pow(lib * 3.2, 2), ve = y > .55;
      if (des) lo.userData.quitar(i); else lo.userData.poner(i, c + b / 2, YM, -.42, [b * .96, hz, .8]);
      [0, 1].forEach(k => { const j = 2 * i + k, x = k ? px(i) + pl[i + 1].position.x - px(i) - w / 2 - e / 2 : c + e / 2; if (!ve || (des && u > .9)) to.userData.quitar(j); else to.userData.poner(j, x, y, -.41, [fin, hz, .84]); });
    } lo.userData.listo(); to.userData.listo(); cf.visible = cq.visible = !des; A.cae = cae / n;
    hoj.forEach((h, k) => { h.rotation.x = (k ? -1 : 1) * 1.35 * (des ? entre(u / .1, 0, 1) * entre((1 - u) / .06, 0, 1) : 0); });
    const nm = Math.round(NM * (des ? A.cae : 0)); for (let i = 0; i < NM; i++) { if (i >= nm) { mo.userData.quitar(i); continue; } const x = xi + L + tr * .6 - (i / NM) * (L + .1) + .25 * (azar(i, 2.1) - .5), k = azar(i, 5.3); mo.userData.poner(i, x, .2 + .34 * k * entre(R.pr.kgCiclo / 45, .35, 1.3), (azar(i, 3.7) - .5) * 1.15 * (1.1 - .6 * k), .08 + .09 * azar(i, 7.9), i, i * 2); } mo.userData.listo();
    kt.poner({ nivel: 1.45 - .75 * I.f, color: SUSP }); kf.poner({ nivel: Math.max(.02, .9 * I.f), color: FILTRADO }); pi.userData.poner(I.P / 16); mh.userData.poner(des && u < .94 ? .3 : .75);
    const v = des ? 0 : entre(.9 * Math.sqrt(I.q), .1, 1.5); A.v = v; [s1, s2].forEach(z => z.userData.tuberia.poner({ color: SUSP, n: v ? 5 : 0, vel: v })); s3.userData.tuberia.poner({ color: FILTRADO, n: v ? 6 : 0, vel: v * 1.2, vacio: des }); A.mover(0);
  };
  // el lodo entra por el canal del centro y se reparte en las cámaras; el filtrado sale por el canal de abajo
  A.mover = dt => { if (!I) return; t += dt * A.v; ro.rotation.y += dt * 2; P.userData.mover(dt, A.v); [s1, s2, s3].forEach(z => z.userData.tuberia.mover(dt)); const hu = b * (1 - I.f);
    for (let i = 0; i < NT; i++) {
      if (I.fase === 'descarga') { go.userData.quitar(i); gf.userData.quitar(i); continue; } const j = Math.floor(azar(i, 1.7) * n), xj = xi + j * pa + w + b / 2, l1 = xj - xi, h = (hz / 2) * azar(i, 4.9), l2 = h, d = ((azar(i, 6.3) + t * .11) % 1) * (l1 + l2), k = azar(i, 8.7) < .5 ? -1 : 1;
      if (d < l1) go.userData.poner(i, xi + d, YM + .02 * Math.sin(i), .065, floc * .8, i, i); else if (hu > .012) go.userData.poner(i, xj, YM + k * (d - l1), .02, Math.min(floc, hu * .6), i, i); else go.userData.quitar(i);
      const e2 = ((azar(i, 9.1) + t * .14) % 1) * L; if (i < 70) gf.userData.poner(i, xi + L - e2, Y0 + .04, .06); else gf.userData.quitar(i);
    } go.userData.listo(); gf.userData.listo(); };
  return A;
}
export const alt = 'La prensa del lodo en tres dimensiones: el tanque TK-104, la bomba neumática P-104, las placas de cámara cortadas por la mitad entre el cabezal fijo y el móvil, el cilindro hidráulico, el tanque del filtrado y el contenedor de la torta.';
export const escenas = { prensa: 'paquete' };
export const focos = { todo: { dir: [-.24, .24, 1], margen: { x: 1.03, y: 1.1 } }, paquete: { partes: ['placas', 'fijo', 'movil', 'contenedor', 'manometro', 'filtrado'], dir: [-.16, .19, 1], margen: { x: 1.02, y: 1.1 } } };
export const irA = {};
const hor = h => un(h, h < 1 ? 2 : h < 20 ? 1 : 0, 'h'), m3 = v => un(v, v < 10 ? 2 : 1, 'm³');
export function rotulos(f, R, s, q, A) {
  const I = A.I, p = R.pr, d = I.fase === 'descarga', L = [];
  L.push({ en: A.pi, corre: .25, lado: f === 'todo' ? 'a' : 'a', t: 'Presión del lodo', v: un(I.P, 1, 'barg') }, { en: [A.xi + A.L * .5, Y2 + .05, 0], corre: 0, lado: 'a', t: s.nC + NB + 'cámaras de ' + un(s.bC, 0, 'mm'), v: un(p.A, 1, 'm²') + ' de tela' });
  if (d) L.push({ en: [A.xc + .8, .12, .8], corre: 0, lado: 'b', sube: .05, t: 'Torta descargada', v: un(p.kgCiclo * A.cae, 1, 'kg') + ' de sólido seco' });
  else L.push({ en: [A.xi + A.L * .72, YM - .4, .03], corre: 0, lado: 'b', sube: .75, t: 'Torta en las cámaras', v: num(100 * I.f, 0) + NB + '% · ' + un(p.kgCiclo * I.f, 1, 'kg') + ' secos' }, { en: [A.xi - .55, Y0 + .04, .08], corre: 0, lado: 'b', sube: .12, t: 'Caudal del filtrado', v: un(I.q, 2, 'm³/h') });
  L.push({ en: [A.xq, .12, A.zq + .5], corre: 0, lado: 'b', sube: .02, t: 'Filtrado', v: m3(I.V) + ' de ' + m3(p.F.V) }); if (f === 'todo') L.push({ en: [-6.55, 1.9, .65], corre: 0, lado: 'a', sube: .1, t: 'Lodo', v: un(p.T.cF, 0, 'g/L') });
  return L;
}
const cu = c => `<i class="c" style="background:rgb(${c.map(Math.round)})"></i> `;
export const leyenda = () => `${cu(SUSP)}lodo ${cu(LODO)}torta ${cu(FILTRADO)}filtrado`;
export const nombres = {
  tanque: R => ['Tanque TK‑104', 'El lodo del espesador, con ' + un(R.pr.T.cF, 0, 'g/L') + ' de sólidos'], bomba: (R, s) => ['Bomba neumática P‑104', 'De doble diafragma. Da ' + un(s.qB, 1, 'm³/h') + ' hasta llegar a ' + un(s.pT, 1, 'barg')], aire: () => ['Aire de la planta', 'El regulador fija la presión de la bomba'],
  linea: () => ['Línea del lodo', 'Entra por el centro del cabezal fijo'], manometro: (R, s, q, A) => ['Presión del lodo', un(A.I.P, 1, 'barg') + ' de ' + un(s.pT, 1, 'barg')], fijo: () => ['Bastidor de la prensa F‑102', 'El cabezal fijo, las dos barras y el cabezal de atrás'],
  placas: (R, s, q, A) => ['Placas de cámara', 'Cortadas por la mitad. Cada cámara mide 400 × 400 × ' + num(s.bC, 0) + NB + 'mm y va al ' + num(100 * A.I.f, 0) + NB + '%'], movil: () => ['Cabezal móvil', 'El cilindro lo empuja para cerrar el paquete'], cilindro: () => ['Cilindro y central hidráulica', 'Cierran el paquete y lo abren para descargar'],
  filtrado: (R, s, q, A) => ['Filtrado', m3(A.I.V) + ' en este ciclo; el tanque va sin escala'], bandeja: () => ['Bandeja', 'Recoge lo que gotea y se abre para la descarga'], contenedor: R => ['Contenedor de la torta', 'Cada ciclo deja ' + un(R.pr.kgCiclo, 1, 'kg') + ' de sólido seco']
};
export const tiempo = {
  inicial: .42, seg: 26, vuelve: true, etiqueta: 'Avance del ciclo', boton: 'Correr el ciclo', en: (R, p, s) => instante(R, p, s),
  reloj: (R, q) => [hor(q.t), 'de ' + hor(R.pr.ciclo)],
  momento: (R, q, s) => q.fase === 'caudal' ? 'La bomba da su caudal y la presión sube.' : q.fase === 'presion' ? 'La presión ya no sube y el caudal cae.' : q.u < .12 ? 'El cilindro abre el paquete.' : q.u < .82 ? 'Cada cámara suelta su torta.' : 'Se lavan las telas y se cierra el paquete.'
};
