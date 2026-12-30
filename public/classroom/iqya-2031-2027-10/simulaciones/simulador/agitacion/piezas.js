/* Las piezas del tanque agitado: los seis impulsores, el recipiente con su soporte y su accionamiento, la camisa, el
   difusor y todo lo que se mueve adentro. Las medidas salen del resultado del modelo, en metros, por la escala k. */
import { T, MAT, malla, cil, caja, aro, torno, brida, valvula, varilla, barra, tuberia, liquido, tenir, granos, azar, rampa } from '../piezas3d.js';
import Flujo from './anima.js';

export const entre = (x, a, b) => Math.max(a, Math.min(b, x)), PI = Math.PI;
export const parte = (g, n) => { g.userData.parte = n; return g; };
export const rgb = c => { const k = new T.Color(c); return [k.r, k.g, k.b].map(v => Math.pow(v, 1 / 2.2) * 255); };
const DOS = MAT.acero.clone(); DOS.side = T.DoubleSide; DOS.color.set(0xf4f7fa); DOS.roughness = .3; DOS.metalness = .5; DOS.emissive.set(0x8fa3b5); DOS.emissiveIntensity = .1;
const LAMINA = MAT.estructura.clone(); LAMINA.color.set(0x7c8fa3); LAMINA.metalness = .55; LAMINA.roughness = .42;
const COTA = new T.MeshBasicMaterial({ color: 0xdfe9f3, toneMapped: false }), GRIS = MAT.estructura;
// lenta → rápida: del azul claro al naranja, para que se lea sobre el fondo oscuro. VELEY es la misma escala para la leyenda
export const VEL = [[0, [96, 156, 222]], [.35, [176, 212, 240]], [.65, [255, 222, 120]], [1, [255, 146, 48]]], color = rampa(VEL), VELEY = VEL.map(([t, c]) => [Math.pow(t, 1 / .7), c]);
export const TINTE = [[0, [58, 140, 232]], [.35, [40, 178, 190]], [.65, [250, 186, 46]], [1, [240, 78, 34]]], tibio = rampa(TINTE);

/* Una pala: una superficie f(u, v) con espesor e y su canto */
function pala(f, nu, nv, e, mat = DOS) {
  const P = [], I = [], d = .002, V = new T.Vector3(), q = (u, v) => new T.Vector3(...f(u, v));
  const en = (u, v, s) => { const n = q(Math.min(1, u + d), v).sub(q(Math.max(0, u - d), v)).cross(q(u, Math.min(1, v + d)).sub(q(u, Math.max(0, v - d)))).normalize(); return V.copy(q(u, v)).addScaledVector(n, s * e / 2).clone(); };
  [1, -1].forEach(s => { const b = P.length / 3; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) P.push(...en(i / nu, j / nv, s)); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = b + i * (nv + 1) + j, c = a + nv + 1; s > 0 ? I.push(a, c, a + 1, c, c + 1, a + 1) : I.push(a, a + 1, c, c, a + 1, c + 1); } });
  const B = []; for (let i = 0; i < nu; i++) B.push([i / nu, 0]); for (let j = 0; j < nv; j++) B.push([1, j / nv]); for (let i = nu; i > 0; i--) B.push([i / nu, 1]); for (let j = nv; j > 0; j--) B.push([0, j / nv]);
  B.forEach((p, i) => { const r = B[(i + 1) % B.length], b = P.length / 3; P.push(...en(...p, 1), ...en(...p, -1), ...en(...r, 1), ...en(...r, -1)); I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return malla(g, mat);
}
const pol = (r, a, y) => [r * Math.cos(a), y, r * Math.sin(a)];
/* Los impulsores, con el centro en y = 0 (el ancla y la cinta, con su borde de abajo). Giran hacia el ángulo creciente y el
   borde de adelante va arriba, así que la hélice, las palas inclinadas y el hidrofoil bombean hacia abajo. */
export function impulsor(id, D, o = {}) {
  const g = new T.Group(), R = D / 2, e = Math.max(.018, .016 * D), cubo = (r, a, b) => g.add(cil(r, b - a, DOS, 0, (a + b) / 2, 0, 32));
  const veces = (n, f) => { for (let i = 0; i < n; i++) g.add(f(i * 2 * PI / n)); }, plana = (r0, W, inc) => a => pala((u, v) => { const r = r0 + (R - r0) * u, s = (v - .5) * W, t = s * Math.cos(inc); return [r * Math.cos(a) - t * Math.sin(a), s * Math.sin(inc), r * Math.sin(a) + t * Math.cos(a)]; }, 1, 1, e);
  if (id === 'pbt') { veces(4, plana(.06 * D, .2 * D, PI / 4)); cubo(.085 * D, -.09 * D, .11 * D); }
  else if (id === 'hidro') {
    veces(3, a => pala((u, v) => { const r = .07 * D + (R - .07 * D) * u, W = D * (.25 - .12 * u), b = (42 - 22 * u) * PI / 180, s = (v - .5) * W, t = s * Math.cos(b) + .04 * D * u; return [r * Math.cos(a) - t * Math.sin(a), s * Math.sin(b) + .025 * D * (1 - (2 * v - 1) ** 2), r * Math.sin(a) + t * Math.cos(a)]; }, 10, 6, e)); cubo(.085 * D, -.08 * D, .11 * D);
  } else if (id === 'helice') {
    veces(3, a => pala((u, v) => { const f = u * .985, r = .07 * D + (R - .07 * D) * f, dl = .95 * Math.pow(Math.sin(PI * (.2 + .79 * f)), .6), p = .36 * f + (v - .5) * dl; return pol(r, a + p, D / (2 * PI) * (p - .36 * f)); }, 14, 8, e)); cubo(.1 * D, -.09 * D, .12 * D); g.add(malla(new T.SphereGeometry(.1 * D, 24, 12, 0, 2 * PI, PI / 2, PI / 2), DOS, 0, -.09 * D, 0));
  } else if (id === 'rushton') {
    g.add(cil(.375 * D, e, DOS, 0, 0, 0, 56)); veces(6, a => pala((u, v) => pol(D * (.25 + .25 * u), a, (v - .5) * .2 * D), 1, 1, e)); cubo(.07 * D, -.06 * D, .1 * D);
  } else if (id === 'ancla') {
    const W = .1 * D, alto = o.alto, yb = o.fondo || (() => 0), P = [], n = 16, rc = .14 * D;      // el perfil que sigue el fondo y sube junto a la pared
    P.push([-R, alto]); if (o.eli) for (let i = 0; i <= 2 * n; i++) { const x = -R * Math.cos(PI * i / (2 * n)); P.push([x, yb(Math.abs(x))]); } else { for (let i = 0; i <= 8; i++) { const a = PI + i / 8 * PI / 2; P.push([-R + rc + rc * Math.cos(a), rc + rc * Math.sin(a)]); } for (let i = 0; i <= 8; i++) { const a = -PI / 2 + i / 8 * PI / 2; P.push([R - rc + rc * Math.cos(a), rc + rc * Math.sin(a)]); } } P.push([R, alto]);
    const N = P.length - 1, nor = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
    const m = (i, v) => [P[i][0] + nor[i][0] * W * v, P[i][1] + nor[i][1] * W * v, 0], pu = (u, v) => { const x = u * N, i = Math.min(N - 1, Math.floor(x)), f = x - i, a = m(i, v), b = m(i + 1, v); return a.map((q, k) => q + (b[k] - q) * f); };
    g.add(pala(pu, N, 1, 1.6 * e)); [.42, .86].forEach(f => { const y = alto * f; g.add(caja(2 * R - W, .07 * D, 1.4 * e, DOS, 0, y, 0)); g.add(cil(.05 * D, .11 * D, DOS, 0, y, 0, 24)); }); g.add(cil(.05 * D, .16 * D, DOS, 0, yb(0) + W * .9, 0, 24));
  } else if (id === 'cinta') {
    const W = .1 * D, alto = o.alto, tn = Math.max(.8, alto / D), n = Math.round(44 * tn);
    [0, PI].forEach(a => g.add(pala((u, v) => pol(R - W * (1 - v), a - 2 * PI * tn * u, .02 * D + u * (alto - .04 * D)), n, 1, 1.2 * e)));
    const m = Math.round(2 * tn) + 1; for (let i = 0; i <= m; i++) { const u = .03 + .94 * i / m, y = .02 * D + u * (alto - .04 * D), a = -2 * PI * tn * u; g.add(varilla(pol(R - W * .5, a, y), pol(R - W * .5, a + PI, y), .016 * D, DOS), cil(.04 * D, .07 * D, DOS, 0, y, 0, 20)); }
  }
  return g;
}

/* El campo del simulador (anima.js) con el giro en los mismos nodos, para mover muchos granos por cuadro */
export function campo(R, previo) {
  const F = Flujo.buildFlow(R, previo && previo.F), n = (F.NR + 1) * (F.NZ + 1), th = new Float64Array(n);
  for (let j = 0; j <= F.NZ; j++) for (let i = 0; i <= F.NR; i++) th[F.id(i, j)] = Flujo.uTheta(R, F, Math.max(i, .02) * F.dr, j * F.dz) || 0;
  let vmax = 1e-9; for (let k = 0; k < n; k++) vmax = Math.max(vmax, Math.hypot(F.ur[k], F.uz[k], th[k]));
  return { F, th, vmax, Rr: F.Rr, H: F.H, en(r, z, o) {
    const a = entre(r / F.dr, 0, F.NR - 1e-6), b = entre(z / F.dz, 0, F.NZ - 1e-6), i = a | 0, j = b | 0, x = a - i, y = b - j, k = j * (F.NR + 1) + i, k1 = k + F.NR + 1, p = (1 - x) * (1 - y), q = x * (1 - y), s = (1 - x) * y, t = x * y;
    const v = A => A[k] * p + A[k + 1] * q + A[k1] * s + A[k1 + 1] * t; o[0] = v(F.ur); o[1] = v(F.uz); o[2] = v(th); o[3] = v(F.Dt); o[4] = v(F.Dv); return o;
  } };
}

/* El recipiente: vidrio con aros de acero. En el laboratorio, un vaso sobre la base de su soporte con el agitador de cabeza;
   en la planta, un tanque sobre cuatro patas con su puente o su tapa, el reductor y el motor. Medidas en unidades (k = u/m). */
export const esLab = T0 => T0 <= .35;
export function escala(g, alto = 3) { return alto / Math.max(g.T * .98, g.H, .62 * (g.T + g.H) * .8); }
export function recipiente(R, o = {}) {
  const g = R.geo, k = o.k || escala(g), G = new T.Group(), Rt = g.T * k / 2, H = g.H * k, D = g.D * k, C = g.C * k, B = (g.B || g.T / 10) * k, close = R.imp.close, lab = o.lab ?? esLab(g.T), s = o.s || Math.min(1, Rt / 1.35);
  const hb = g.eli ? Rt / 2 : 0, yf = r => g.eli ? hb * (1 - Math.sqrt(Math.max(0, 1 - (r / Rt) ** 2))) : 0, base = o.base || 0, y0 = base + (lab ? (g.eli ? .3 : .17) : g.eli ? .82 : .7) * (lab ? Math.max(.5, s) : s), libre = Math.max(.3 * s, .13 * H), yT = y0 + H + libre, e = .035;
  const V = new T.Group(); parte(V, 'vaso'); G.add(V);
  // la pared y el fondo
  const perf = []; if (g.eli) for (let i = 0; i <= 18; i++) { const r = Rt * Math.sin(i / 18 * PI / 2); perf.push([Math.max(.001, r), yf(r)]); } else perf.push([Rt, 0]);
  const pared = torno([...perf, [Rt, yT - y0]], MAT.vidrio, 0, y0, 0); pared.castShadow = false; pared.renderOrder = 3; V.add(pared);
  V.add(aro(Rt, .03 * Math.max(.6, s), lab ? MAT.vidrio : MAT.acero, 0, yT, 0)); if (!g.eli) V.add(lab ? cil(Rt, .04, MAT.vidrio, 0, y0 - .022, 0) : cil(Rt + .05, .07 * s, MAT.acero, 0, y0 - .037 * s, 0), aro(Rt, .028 * s, lab ? MAT.vidrio : MAT.acero, 0, y0, 0)); else V.add(aro(Rt + .012, .026 * s, lab ? MAT.vidrio : MAT.acero, 0, y0 + hb, 0));
  // los bafles, con sus apoyos
  if (R.baff && !close) for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2, rb = Rt - B / 2 - B / 6, b = new T.Group(), y1 = yT - .04, y2 = y0 + (g.eli ? hb * .9 : .03), m = caja(B, y1 - y2, Math.max(.02, .03 * s), LAMINA, rb, (y1 + y2) / 2, 0); b.add(m); [.12, .5, .88].forEach(f => b.add(caja(B / 6 + .05, .05 * s, .03, MAT.acero, Rt - B / 12 - .01, y2 + (y1 - y2) * f, 0))); b.rotation.y = -a; parte(b, 'bafles'); G.add(b); }
  // el soporte y el accionamiento; el eje cuelga de ahí
  const M = new T.Group(); parte(M, 'motor'); G.add(M); const P = new T.Group(); parte(P, 'soporte'); G.add(P); let yE, disp = null, ym, W0 = 0;
  const re = Math.max(.026 * s, .028 * D);
  if (lab) {
    const cm = o.camisa || 0, w = 2 * Rt + 1.1 * s + 2 * cm, zc = -Rt * .62 - .1 * s, xc = Rt + .3 * s + cm, hh = 1.25 * s; yE = yT + .5 * s; ym = yE + .26 * s + hh / 2;
    P.add(caja(w, .1 * s, 2 * Rt + 1.35 * s, MAT.oscuro, 0, base + .05 * s, -.2 * s)); if (base + .1 * s < y0 - .06 && !g.eli) P.add(caja(2 * Rt * .8, y0 - .05 - base - .1 * s, 2 * Rt * .8, MAT.caucho, 0, (y0 - .05 + base + .1 * s) / 2, 0));
    if (g.eli) { P.add(aro(Rt * .62, .05 * s, MAT.caucho, 0, y0 + yf(Rt * .62) - .04 * s, 0)); for (let i = 0; i < 3; i++) { const a = .5 + i * 2 * PI / 3; P.add(varilla([Rt * .62 * Math.cos(a), base + .08 * s, Rt * .62 * Math.sin(a)], [Rt * .62 * Math.cos(a), y0 + yf(Rt * .62) - .05 * s, Rt * .62 * Math.sin(a)], .03 * s, MAT.acero)); } }
    P.add(varilla([xc, base + .1 * s, zc], [xc, ym + hh * .62, zc], .055 * s, MAT.acero), cil(.12 * s, .1 * s, MAT.acero, xc, base + .15 * s, zc, 24));
    P.add(caja(.2 * s, .24 * s, .24 * s, MAT.oscuro, xc, ym, zc), varilla([xc, ym, zc], [.1 * s, ym, -.3 * s], .04 * s, MAT.acero), varilla([xc, ym, zc], [xc + .24 * s, ym, zc], .03 * s, MAT.oscuro));
    M.add(caja(.62 * s, hh, .66 * s, MAT.blanco, 0, ym, 0), caja(.5 * s, .1 * s, .54 * s, MAT.oscuro, 0, ym + hh / 2 + .05 * s, 0), cil(.17 * s, .16 * s, MAT.oscuro, 0, ym - hh / 2 - .08 * s, 0, 28), cil(.1 * s, .24 * s, MAT.acero, 0, ym - hh / 2 - .26 * s, 0, 24));
    disp = pantallita(); const q = malla(new T.PlaneGeometry(.5 * s, .25 * s), disp.mat, 0, ym + hh * .2, .332 * s, false); M.add(q); const per = cil(.09 * s, .06 * s, MAT.oscuro, 0, ym - hh * .16, .35 * s, 24); per.rotation.x = PI / 2; M.add(per); yE = ym - hh / 2 - .3 * s;
  } else {
    // cuatro patas con placa, unidas por los aros de arriba y de abajo
    const rp = Rt + .1 * s + (o.camisa || 0), t = .1 * s; for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2, x = rp * Math.cos(a), z = rp * Math.sin(a), y2 = g.eli ? y0 + hb + .5 * s : yT; P.add(barra([x, base, z], [x, y2, z], t), caja(.26 * s, .04, .26 * s, GRIS, x, base + .02, z)); }
    const yb = g.eli ? y0 + hb - (o.camisa ? .06 : 0) : y0 - .1 * s; P.add(aro(rp, .045 * s, GRIS, 0, yb, 0)); if (!g.eli) { P.add(aro(rp, .045 * s, GRIS, 0, yT, 0)); [-1, 1].forEach(q => P.add(barra([q * Rt * .7, y0 - .1 * s, -Rt * .75], [q * Rt * .7, y0 - .1 * s, Rt * .75], .06 * s))); }
    // el desagüe con su válvula
    const des = new T.Group(); if (g.eli) des.add(varilla([0, y0 + .02, 0], [0, y0 - .5 * s, 0], .07 * s, MAT.acero), brida(.14 * s, 0, y0 - .14 * s, 0), valvula(0, y0 - .34 * s, 0, .085 * s, 'y'), brida(.14 * s, 0, y0 - .54 * s, 0)); else { const y = y0 + .2 * s, x = Rt; des.add(varilla([x, y, 0], [x + .62 * s, y, 0], .065 * s, MAT.acero), brida(.13 * s, x + .16 * s, y, 0, 'x'), valvula(x + .36 * s, y, 0, .08 * s, 'x'), brida(.13 * s, x + .6 * s, y, 0, 'x')); } P.add(des);
    // el tamaño del motor sale de su potencia nominal
    const kW = R.motor || 200, u = Math.pow(kW / .37, .26), rm = entre(.07 * u * k, .15, .52) , lm = entre(.27 * u * k, .42, 1.35), rr = rm * 1.15; let ya;
    if (g.eli) {   // tapa elíptica con su linterna y tres boquillas
      const tp = []; for (let i = 0; i <= 14; i++) { const r = Rt * Math.cos(i / 14 * PI / 2); tp.push([Math.max(.001, r), hb * .8 * Math.sin(i / 14 * PI / 2)]); } P.add(torno([[Rt + .1 * s, -.05 * s], [Rt + .1 * s, .05 * s], [Rt, .05 * s], ...tp.slice(1)], MAT.lamina, 0, yT + .02, 0)); ya = yT + hb * .8 + .05;
      [[.62, 2.5, .1], [.62, .5, .08], [.6, -1.1, .15]].forEach(([f, a, r]) => { const x = Rt * f * Math.cos(a), z = Rt * f * Math.sin(a), y = yT + hb * .8 * Math.sqrt(1 - f * f); P.add(varilla([x, y - .1, z], [x, y + .22 * s, z], r * s, MAT.acero), brida(r * 1.75 * s, x, y + .24 * s, z, 'y', .001)); });
      P.add(cil(rr * 1.5, .06, MAT.acero, 0, ya, 0));
    } else { ya = yT + .12 * s; [-1, 1].forEach(q => P.add(caja(2 * rp + .2 * s, .13 * s, .1 * s, GRIS, 0, yT + .06 * s, q * rr * 1.05))); P.add(caja(rr * 2.8, .05 * s, rr * 2.9, MAT.acero, 0, ya + .02, 0)); ya += .045 * s; }
    const hl = Math.max(.3 * s, rr * 1.3); for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; M.add(varilla([rr * 1.12 * Math.cos(a), ya, rr * 1.12 * Math.sin(a)], [rr * 1.12 * Math.cos(a), ya + hl, rr * 1.12 * Math.sin(a)], .035 * s, MAT.azul)); }
    const yr = ya + hl, hr = rr * 1.5; M.add(cil(rr * 1.36, .05, MAT.azul, 0, yr, 0), cil(rr * 1.05, hr, MAT.azul, 0, yr + hr / 2, 0), caja(rr * 1.5, hr * .62, rr * 1.1, MAT.azul, rr * .55, yr + hr * .5, 0), cil(rr * 1.2, .05, MAT.azul, 0, yr + hr, 0));
    const y2 = yr + hr + .03; ym = y2 + lm / 2; M.add(cil(rm * .9, lm * .8, MAT.motor, 0, ym, 0), cil(rm * 1.02, .05, MAT.motor, 0, y2, 0), cil(rm, lm * .16, MAT.oscuro, 0, y2 + lm * .92, 0)); for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI, f = caja(rm * .13, lm * .68, rm * .035, MAT.motor, Math.cos(a) * rm * .93, y2 + lm * .42, Math.sin(a) * rm * .93); f.rotation.y = -a; M.add(f); } M.add(caja(rm * .5, lm * .28, rm * .7, MAT.motor, rm * 1.05, y2 + lm * .42, 0)); yE = yr + .02; W0 = rr;
  }
  // el rotor: el eje, el acople y el impulsor
  const rot = new T.Group(); G.add(rot); const im = impulsor(R.imp.id, D, close ? { alto: (R.imp.id === 'ancla' ? Math.min(H * .82, C + .85 * H) : Math.min(H * .92, H - .06 * Rt)) - C, eli: g.eli, fondo: r => yf(r) } : {}); im.position.y = y0 + C + (0); parte(im, 'impulsor'); rot.add(im);
  const yi = y0 + C + (close ? (R.imp.id === 'ancla' ? .05 * D : 0) : -.06 * D), ej = cil(re, yE - yi, MAT.acero, 0, (yE + yi) / 2, 0, 24); parte(ej, 'eje'); rot.add(ej); if (!lab) { const c = cil(re * 2.4, .16 * s, MAT.oscuro, 0, yE - .14 * s, 0, 24); parte(c, 'eje'); rot.add(c); [0, 1].forEach(i => rot.add(caja(re * 5, .035, re * .9, MAT.acero, 0, yE - .22 * s + i * .15 * s, 0))); }
  const marca = caja(re * .5, .3 * s, re * .5, MAT.amarillo, re * .95, yT + .22 * s, 0); if (lab) marca.position.y = (yT + yE) / 2 - .02; marca.userData.fuera = true; rot.add(marca);
  return { G, k, s, lab, Rt, H, D, C, B, hb, yf, y0, yT, yE, ym, rot, re, disp, base, eli: g.eli, im, close, rr: W0, girar(a) { rot.rotation.y = -a; } };
}
/* La pantalla del agitador de cabeza: las revoluciones que fija el control */
let P1 = null;
function pantallita() {
  if (!P1) { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; P1 = { c, t, mat: new T.MeshBasicMaterial({ map: t, toneMapped: false }), v: null, poner(v) { if (v === this.v) return; this.v = v; const x = c.getContext('2d'); x.fillStyle = '#0d1a28'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#fff500'; x.font = '600 76px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(v, 128, 56); x.fillStyle = '#c9d8e6'; x.font = '28px sans-serif'; x.fillText('r/min', 128, 108); t.needsUpdate = true; } }; }
  return P1;
}

/* El líquido: un cuerpo de revolución cuya superficie sube y baja con el vórtice del modelo */
const NS = 26, NP = 14;
export function cuerpo(W, op = .2) {
  const m = liquido(0x5b9be0, op), ms = liquido(0x9fc8ee, Math.min(.5, op * 1.7)); m.depthWrite = ms.depthWrite = false; ms.side = T.DoubleSide; const seg = 56, R0 = W.Rt - .02, G = new T.Group();
  const geo = new T.LatheGeometry(Array.from({ length: NP + 2 }, (_, i) => new T.Vector2(1, i)), seg), sup = new T.LatheGeometry(Array.from({ length: NS + 1 }, (_, i) => new T.Vector2(i + .001, 0)), seg);
  const pinta = (g, P) => { const a = g.attributes.position, n = P.length; for (let s = 0; s <= seg; s++) { const t = s / seg * 2 * PI, si = Math.sin(t), co = Math.cos(t); for (let i = 0; i < n; i++) a.setXYZ(s * n + i, P[i][0] * si, P[i][1], P[i][0] * co); } a.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); g.boundingBox = null; };
  const b = malla(geo, m), t = malla(sup, ms); b.renderOrder = 1; t.renderOrder = 2; b.receiveShadow = t.receiveShadow = false; G.add(b, t); parte(G, 'liquido'); W.G.add(G); let prof = null;
  // la altura de la superficie en un radio y la de un punto a z sobre el fondo, en unidades
  W.sup = r => { const p = prof ? prof(r / W.k) * W.k : 0; return W.y0 + Math.max(W.yf(r) + .02, W.H + p); };
  W.y = (r, z) => { const f = W.yf(r); return W.y0 + f + z * (W.sup(r) - W.y0 - f) / W.H; };
  return { m, ms, poner(R, c, op2) {
    prof = R.vx.on ? R.vx.prof : null; const P = [], S = []; for (let i = 0; i <= NP; i++) { const r = R0 * Math.sin(i / NP * PI / 2); P.push([Math.max(.001, r), W.y0 + W.yf(r) + .012]); } P.push([R0, W.sup(R0)]); for (let i = 0; i <= NS; i++) { const r = R0 * i / NS; S.push([Math.max(.001, r), W.sup(r)]); }
    pinta(geo, P); pinta(sup, S); if (c) { tenir(m, c); tenir(ms, c.map(v => v + (255 - v) * .35)); } if (op2) m.opacity = op2;
  } };
}

/* Los granos que lleva el líquido. Cada uno guarda su radio, su ángulo y su altura en metros; las nubes siguen de una
   escena a otra y al mover un control, porque se guardan en fracción del tanque. */
const MEM = {}, U = [0, 0, 0, 0, 0], az = () => Math.random() - .5;
const nube = (id, n, f) => { let m = MEM[id]; if (!m || m.n < n) { m = MEM[id] = { n, r: new Float32Array(n), a: new Float32Array(n), z: new Float32Array(n), t: new Float32Array(n), q: new Uint8Array(n) }; for (let i = 0; i < n; i++) f(m, i); } return m; };
const suelto = (m, i) => { m.r[i] = Math.sqrt(Math.random()) * .985; m.a[i] = Math.random() * 2 * PI; m.z[i] = .015 + .97 * Math.random(); m.t[i] = Math.random(); };
/* Las estelas: cada una es un trazo en la dirección de la velocidad, más largo y más cálido cuanto más rápido va */
const BASE = new T.ConeGeometry(.5, 1, 6, 1); BASE.rotateX(PI);
export function estelas(W, n, id = 'flujo', o = {}) {
  const ms = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: o.op || .95, toneMapped: false, depthWrite: false }), g = granos(n, BASE.clone(), ms), P = g.userData, m = nube(id, n, suelto), an = (o.an || .034) * W.Rt / 1.4, la = (o.la || .42) * W.Rt / 1.4; g.renderOrder = 2; W.G.add(g);
  return { g, mover(dt, Q, ref) {      // dt en segundos del tanque; Q es el campo
    const Rr = Q.Rr, H = Q.H, d = dt, D2 = W.close ? -1 : .56 * W.D / W.k, zc = W.C / W.k, h2 = .15 * W.D / W.k; for (let i = 0; i < n; i++) {
      let r = m.r[i] * Rr, z = m.z[i] * H, a = m.a[i]; Q.en(r, z, U); if (d > 0) {
        const r1 = entre(r + U[0] * d / 2, 0, Rr), z1 = entre(z + U[1] * d / 2, 0, H); Q.en(r1, z1, U); const s = Math.sqrt(24 * U[4] * d); r += U[0] * d + s * az(); z += U[1] * d + s * az(); a += U[2] * d / Math.max(r1, .04 * Rr);
        if (r < 0) { r = -r; a += PI; } if (r > .985 * Rr) r = 1.97 * Rr - r; if (z < .012 * H) z = .024 * H - z; if (z > .988 * H) z = 1.976 * H - z; m.t[i] += dt / (o.vida || 7); m.a[i] = a;
        if (m.t[i] > 1) { suelto(m, i); m.t[i] = 0; r = m.r[i] * Rr; z = m.z[i] * H; a = m.a[i]; } else { m.r[i] = entre(r / Rr, 0, .985); m.z[i] = entre(z / H, .01, .99); r = m.r[i] * Rr; z = m.z[i] * H; }
      }
      if (r < D2 && Math.abs(z - zc) < h2) { P.quitar(i); continue; } const v = Math.hypot(U[0], U[1], U[2]) || 1e-9, x = Math.cos(a), y = Math.sin(a), ux = (U[0] * x - U[2] * y) / v, uy = U[1] / v, uz = (U[0] * y + U[2] * x) / v, q = entre(v / ref, 0, 1), w = Math.min(1, m.t[i] * 8, (1 - m.t[i]) * 8 + .02), L = (.07 + la * Math.sqrt(q)) * w, R1 = r * W.k, yy = W.y(R1, z * W.k), gr = an * (.62 + .5 * q) * w;
      P.poner(i, R1 * x - ux * L / 2, yy - uy * L / 2, R1 * y - uz * L / 2, [gr, L, gr], Math.atan2(uz, uy), 0, -Math.asin(entre(ux, -1, 1))); P.color(i, o.color || color(Math.pow(q, .7)));
    } P.listo();
  } };
}
/* El trazador: una inyección cerca de la superficie que el flujo medio y la dispersión turbulenta reparten */
export function trazador(W, n) {
  const g = granos(n, new T.OctahedronGeometry(.5, 1), new T.MeshBasicMaterial({ color: 0xff3d7f, toneMapped: false })), P = g.userData, m = nube('tinte', n, suelto); g.castShadow = false; W.G.add(g); const X = { g, a0: 2.35, t: 0 }, d0 = .042 * W.Rt / 1.4;
  X.inyectar = () => { X.t = 0; for (let i = 0; i < n; i++) { const q = .075 * Math.cbrt(Math.random()), b = Math.random() * 2 * PI, c = 2 * Math.random() - 1, s = Math.sqrt(1 - c * c); m.r[i] = .62 + q * s * Math.cos(b); m.a[i] = X.a0 + q * s * Math.sin(b) / .62; m.z[i] = .94 + q * c * .5; } };
  X.paso = (dt, Q) => { if (!(dt > 0)) return; const Rr = Q.Rr, H = Q.H; X.t += dt; for (let i = 0; i < n; i++) { let r = m.r[i] * Rr, z = m.z[i] * H, a = m.a[i]; Q.en(r, z, U); const r1 = entre(r + U[0] * dt / 2, 0, Rr), z1 = entre(z + U[1] * dt / 2, 0, H); Q.en(r1, z1, U); const s = Math.sqrt(24 * U[3] * dt), tr = r + U[0] * dt + s * az(), ta = U[2] * dt * r / Math.max(r1, .03 * Rr) + s * az(); r = Math.hypot(tr, ta); a += Math.atan2(ta, tr); z += U[1] * dt + s * az(); if (r > .985 * Rr) r = Math.max(0, 1.97 * Rr - r); if (z < .01 * H) z = .02 * H - z; if (z > .99 * H) z = 1.98 * H - z; m.r[i] = r / Rr; m.z[i] = entre(z / H, .008, .992); m.a[i] = a; } };
  X.pintar = () => { for (let i = 0; i < n; i++) { const r = m.r[i] * W.Rt, a = m.a[i]; P.poner(i, r * Math.cos(a), W.y(r, m.z[i] * W.H), r * Math.sin(a), d0 * (.7 + .6 * azar(i, 3))); } P.listo(); };
  return X;
}
/* Los sólidos: los que se hunden descansan en el fondo y los que flotan, en la superficie, hasta que el flujo los arranca.
   La fracción que se levanta crece con N frente a la velocidad que pide la correlación, como en el simulador. */
export function solidos(W, n, R) {
  const S = R.sol, flota = S.float, d = entre(S.dp * W.k, .036, .15) * Math.max(.75, W.Rt / 1.4), forma = flota || S.dp > .004 ? new T.BoxGeometry(1.15, .34, .85) : new T.IcosahedronGeometry(.5, 1), mt = new T.MeshStandardMaterial({ color: flota ? 0xf0a63c : 0xd9b98a, metalness: 0, roughness: .8, emissive: flota ? 0x7a4a10 : 0x4a3a22, emissiveIntensity: .35 }), g = granos(n, forma, mt), P = g.userData, X = { g, d };
  const m = nube(flota ? 'flota' : 'hunde', n, (m, i) => { suelto(m, i); m.z[i] = flota ? 1 : 0; m.q[i] = 1; }), ref = flota ? 1 : 0; W.G.add(g);
  X.mover = (dt, Q, R) => {
    const S = R.sol, rz = S.ratio || 0, lam = 3 * Math.pow(entre((rz - .5) / .5, 0, 2.4), 3), vt = (flota ? 1 : -1) * S.vt * entre(1.55 - rz, .2, 1), Rr = Q.Rr, H = Q.H; let q = 0; for (let i = 0; i < n; i++) {
      let r = m.r[i] * Rr, z = m.z[i] * H, a = m.a[i];
      if (dt > 0) {
        if (m.q[i]) { Q.en(r, flota ? H * .985 : H * .015, U); a += .6 * U[2] * dt / Math.max(r, .08 * Rr); r = entre(r + .35 * U[0] * dt + .02 * Rr * az() * Math.sqrt(dt), .03 * Rr, .95 * Rr); z = ref * H; if (Math.random() < lam * dt) { m.q[i] = 0; z = H * (flota ? .97 : .03); } }
        else { Q.en(r, z, U); const s = Math.sqrt(24 * U[3] * dt); r += U[0] * dt + s * az(); z += (U[1] + vt) * dt + s * az(); a += U[2] * dt / Math.max(r, .05 * Rr); if (r < 0) { r = -r; a += PI; } if (r > .96 * Rr) r = 1.92 * Rr - r; if (flota ? z > .985 * H : z < .015 * H) { m.q[i] = 1; z = ref * H; } z = entre(z, .01 * H, H); }
        m.r[i] = r / Rr; m.z[i] = z / H; m.a[i] = a;
      }
      q += m.q[i]; const u = r * W.k, c = azar(i, 5), h = m.q[i] ? (flota ? W.sup(u) - d * .12 + d * .25 * c : W.y0 + W.yf(u) + d * (.3 + 1.1 * c * c)) : W.y(u, z * W.k), gi = m.q[i] ? .35 : 3; P.poner(i, u * Math.cos(a), h, u * Math.sin(a), d * (.8 + .45 * azar(i, 7)), gi * (azar(i, 2) - .5) * (m.q[i] ? 1 : 1 + z / H), 6.28 * c + (m.q[i] ? 0 : a), gi * (azar(i, 4) - .5));
    } P.listo(); X.quietos = q / n;
  };
  if (!MEM['l' + flota]) { MEM['l' + flota] = 1; X.previo = 1; } return X;
}
/* Las gotas de aceite, que siguen el flujo; su tamaño en el tanque va ampliado y crece con el d₃₂ del modelo */
export function gotas(W, n) {
  const g = granos(n, new T.IcosahedronGeometry(.5, 1), new T.MeshStandardMaterial({ color: 0xffc83a, roughness: .25, metalness: 0, emissive: 0x8a5a00, emissiveIntensity: .45 })), P = g.userData, m = nube('gotas', n, suelto); W.G.add(g); const X = { g, n };
  X.mover = (dt, Q, d32) => { const Rr = Q.Rr, H = Q.H, d = (.02 + .075 * entre(Math.log10(d32 / 8e-6) / 2.2, 0, 1)) * W.Rt / 1.4; for (let i = 0; i < n; i++) { let r = m.r[i] * Rr, z = m.z[i] * H; if (dt > 0) { Q.en(r, z, U); const s = Math.sqrt(24 * U[3] * dt); r = Math.abs(r + U[0] * dt + s * az()); z += U[1] * dt + s * az(); m.a[i] += U[2] * dt / Math.max(r, .05 * Rr); if (r > .97 * Rr) r = 1.94 * Rr - r; if (z < .015 * H) z = .03 * H - z; if (z > .985 * H) z = 1.97 * H - z; m.r[i] = entre(r / Rr, 0, .97); m.z[i] = entre(z / H, .01, .99); } const u = r * W.k; P.poner(i, u * Math.cos(m.a[i]), W.y(u, z * W.k), u * Math.sin(m.a[i]), d * (.6 + .8 * azar(i, 3))); } P.listo(); }; return X;
}
/* El difusor de anillo con su tubería y las burbujas: suben solas si el impulsor está inundado; si no, el impulsor las
   reparte, y con todo el gas disperso también las lleva hacia abajo */
export function difusor(W, R) {
  const g = new T.Group(), ra = .375 * W.D, za = Math.max(.03 * 2 * W.Rt, .5 * W.C) + W.y0, a = PI * 1.25 + .32, x = Math.cos(a), z = Math.sin(a), rp = W.Rt - .16 * W.s, t = .035 * W.s; g.add(aro(ra, t, MAT.laton, 0, za, 0)); for (let i = 0; i < 16; i++) { const b = i / 16 * 2 * PI; g.add(cil(.012, .012, MAT.oscuro, ra * Math.cos(b), za + t, ra * Math.sin(b), 8)); }
  g.add(tuberia([[ra * x, za, ra * z], [rp * x, za, rp * z], [rp * x, W.yT + .34 * W.s, rp * z], [(W.Rt + .75 * W.s) * x, W.yT + .34 * W.s, (W.Rt + .75 * W.s) * z]], { r: t, codo: .1 * W.s, pared: MAT.laton }));
  const bri = brida(.11 * W.s, (W.Rt + .75 * W.s) * x, W.yT + .34 * W.s, (W.Rt + .75 * W.s) * z, 'x'); bri.rotation.y = -a; g.add(bri); parte(g, 'difusor'); W.G.add(g); W.gas = [ra, za, rp * x, rp * z]; return g;
}
export function burbujasGas(W, n) {
  const g = granos(n, new T.IcosahedronGeometry(.5, 1), new T.MeshStandardMaterial({ color: 0xe9f6ff, roughness: .1, metalness: .1, emissive: 0x7fb2dd, emissiveIntensity: .5, transparent: true, opacity: .85, depthWrite: false })), P = g.userData, m = nube('gas', n, (m, i) => { suelto(m, i); m.q[i] = 1; }); g.renderOrder = 2; W.G.add(g); const X = { g };
  X.mover = (dt, Q, R) => {
    const Rr = Q.Rr, H = Q.H, S = R.gas, reg = S.reg, f = reg === 'inundado' ? .18 : 1, ra = .375 * R.geo.D, za = Math.max(.03 * R.geo.T, .5 * R.geo.C), vivas = Math.round(n * entre(.14 + .5 * Math.sqrt((R.s.vvm || 0) / 1.2), 0, 1)), d = .045 * W.Rt / 1.4; for (let i = 0; i < n; i++) {
      if (i >= vivas) { P.quitar(i); continue; } let r = m.r[i] * Rr, z = m.z[i] * H;
      if (dt > 0) { Q.en(r, z, U); const bajo = z < R.geo.C && r > R.geo.D * .5, up = .23 + (reg === 'cargado' && bajo ? .18 : 0), s = Math.sqrt(24 * U[3] * f * dt); r = Math.abs(r + U[0] * f * dt + s * az()); z += (U[1] * f + up * (reg === 'disperso' ? .8 : 1)) * dt + s * az(); m.a[i] += U[2] * f * dt / Math.max(r, .05 * Rr); if (r > .97 * Rr) r = 1.94 * Rr - r; if (z < .02 * H) z = .04 * H - z; if (z >= H || r > Rr) { const b = Math.floor(Math.random() * 16) / 16 * 2 * PI; m.a[i] = b; r = ra; z = za + .01 * H * Math.random(); } m.r[i] = entre(r / Rr, 0, .97); m.z[i] = entre(z / H, 0, 1); }
      const u = m.r[i] * W.Rt; P.poner(i, u * Math.cos(m.a[i]), W.y(u, m.z[i] * W.H), u * Math.sin(m.a[i]), d * (.6 + .9 * azar(i, 3)));
    } P.listo();
  }; return X;
}
/* La camisa: una segunda pared alrededor del cuerpo, hasta el nivel del líquido, con el vapor que entra arriba por un lado y
   el condensado que baja por la pared del tanque y sale abajo por la trampa */
export function camisa(W, hueco) {
  const g = new T.Group(), s = W.s, r = W.Rt + .035 + hueco, ya = W.y0 + W.H - .03, yb = W.y0 + W.hb + .07, P = [[r, yb], [r, ya]], mv = new T.MeshStandardMaterial({ color: 0xffb27a, transparent: true, opacity: .13, emissive: 0xff8a4a, emissiveIntensity: .25, side: T.DoubleSide, depthWrite: false, roughness: 1 });
  const c = torno(P, MAT.vidrio); c.castShadow = false; c.renderOrder = 4; const v = torno(P.map(([a, b]) => [Math.max(.01, a - hueco * .35), b]), mv); v.castShadow = false; v.renderOrder = 3; g.add(c, v);
  const an = (y, q = 1) => torno([[W.Rt + .012, y], [r + .03, y], [r + .03, y + .07 * q], [W.Rt + .012, y + .07 * q]], MAT.lamina); g.add(an(ya), an(yb, -1)); const yd = yb - .05;
  // el vapor entra por la derecha con su válvula
  const xf = r + 1.75 * s + .2, yv = ya - .22 * s, t = .075 * Math.max(.8, s), tv = tuberia([[r - .02, yv, 0], [xf, yv, 0], [xf, yv + 1.05 * s, 0]], { r: t, max: 70, nube: 1, gota: t * .3, gotaColor: 0xffe3cc }); tv.userData.tuberia.poner({ color: [255, 178, 122], n: 9, vel: .9 });
  g.add(tv, brida(t * 1.9, r + .14 * s, yv, 0, 'x'), valvula(r + .82 * s, yv, 0, t * 1.15, 'x'), brida(t * 1.9, xf, yv + 1.05 * s, 0, 'y')); parte(tv, 'vapor');
  // el condensado sale por la izquierda, abajo, a la trampa y al desagüe del piso
  const xc = -(r + .95 * s), yc = Math.max(.2 * s + W.base, yd - (W.eli ? .7 : .34) * s), xs = -r + .06, tc = tuberia([[xs, yd + .02, 0], [xs, yc, 0], [xc, yc, 0], [xc - .55 * s, yc, 0], [xc - .55 * s, W.base + .05, 0]], { r: t * .7, max: 50, codo: .1 * s, gota: t * .25 }); tc.userData.tuberia.poner({ color: [140, 200, 245], n: 6, vel: .5 }); parte(tc, 'trampa');
  const tr = new T.Group(); tr.add(cil(.17 * s, .26 * s, MAT.oscuro, xc, yc + .04 * s, 0, 28), cil(.2 * s, .05 * s, MAT.acero, xc, yc + .18 * s, 0, 28), cil(.05 * s, .06 * s, MAT.acero, xc, yc + .23 * s, 0, 6), brida(t * 1.5, xc + .26 * s, yc, 0, 'x'), brida(t * 1.5, xc - .26 * s, yc, 0, 'x'), cil(.16 * s, .04, MAT.oscuro, xc - .55 * s, W.base + .02, 0, 24)); parte(tr, 'trampa'); g.add(tc, tr); parte(g, 'camisa'); W.G.add(g);
  const n = 420, go = granos(n, new T.SphereGeometry(.5, 8, 6), new T.MeshStandardMaterial({ color: 0xbfe2ff, roughness: .1, metalness: .1, emissive: 0x4f8fc4, emissiveIntensity: .5 })), G = go.userData, m = Array.from({ length: n }, (_, i) => [azar(i, 1) * 2 * PI, azar(i, 2), .5 + azar(i, 3)]); go.castShadow = false; W.G.add(go); let fr = 1;
  return { g, yv, yc, xc, xf, ya, r, tv, tc, enV: [r + .82 * s, yv - .1 * s, 0], enT: [xc, yc + .2 * s, 0], poner(q) { fr = q; tv.userData.tuberia.poner({ n: q > 0 ? 9 : 0, vel: .25 + .8 * q }); tc.userData.tuberia.poner({ n: q > 0 ? 6 : 0, vel: .12 + .5 * q }); mv.opacity = q > 0 ? .15 : .03; },
    mover(dt) { tv.userData.tuberia.mover(dt); tc.userData.tuberia.mover(dt); const v = Math.round(n * entre(fr, 0, 1)); m.forEach((o, i) => { if (i >= v) { G.quitar(i); return; } o[1] += dt * .22 * o[2] * (.35 + o[1]); if (o[1] > 1) o[1] = 0; const y = ya - o[1] * (ya - yb), d = .022 + .03 * o[1]; G.poner(i, (W.Rt + .03) * Math.cos(o[0]), y, (W.Rt + .03) * Math.sin(o[0]), [d, d * 1.9, d]); }); G.listo(); } };
}
/* Una cota: una línea con sus dos topes */
export function cota(a, b, tope = [0, 0, 1], l = .09) { const g = new T.Group(), v = (p, q, r) => { const m = varilla(p, q, r, COTA, 6); m.castShadow = false; return m; }; g.add(v(a, b, .009)); [a, b].forEach(p => g.add(v(p.map((x, i) => x - tope[i] * l), p.map((x, i) => x + tope[i] * l), .009))); return g; }
/* La flecha curva del par sobre el eje, en el sentido del giro */
export function arco(r, y, x0, x1, g = .03, mat = MAT.amarillo) {
  const G = new T.Group(), C = new T.CatmullRomCurve3(Array.from({ length: 24 }, (_, i) => new T.Vector3(...pol(r, x0 + (x1 - x0) * i / 23, y)))); G.add(malla(new T.TubeGeometry(C, 40, g, 10), mat)); const c = malla(new T.ConeGeometry(g * 3.2, g * 8, 18), mat, ...pol(r, x1, y)), t = Math.sign(x1 - x0); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(-Math.sin(x1) * t, 0, Math.cos(x1) * t)); G.add(c); return G;
}
export { Flujo };
