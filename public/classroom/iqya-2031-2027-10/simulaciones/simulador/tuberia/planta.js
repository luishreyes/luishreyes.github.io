/* La línea de la Tubería: la planta con sus cotas a escala vertical, sus accesorios en su lugar, la presión en el color del
   líquido y, encima, la línea de energía y la piezométrica. En «Régimen» y «Fricción» la planta es un tramo de tubo ampliado. */
import { T, MAT, malla, cil, caja, brida, abierto, rampa, degradado, pintarTubo, linea, granos, azar, liquido, tenir } from '../piezas3d.js';
import { armarLinea, accesorio, sobre } from '../bombeo.js';
const XL = window.XL, { num, un, pct, NB } = XL, entre = (x, a, b) => Math.max(a, Math.min(b, x));
const VACIO = [255, 138, 92], RP = [[0, [47, 107, 216]], [.5, [104, 172, 240]], [1, [226, 245, 255]]], azul = rampa(RP);
const TRAMO = { regimen: 1, friccion: 1 }, radio = D => entre(.085 * Math.pow(D / .0779, .5), .04, .19);
const sin = t => String(t).replace(/^Codo de 90° estándar$/, 'Codo').replace('Válvula de ', '').replace(/^./, c => c.toUpperCase());

export const firma = (R, s, e) => TRAMO[e] ? 'tramo' + [R.pS.nps, R.pD.nps, R.mat.id, s.sch, R.sc.ts.reg, R.sc.td.reg, e].join() : 'linea' + JSON.stringify([s.z1, s.z2, s.zA, s.alto, s.dest, s.P1 !== 0, s.P2 !== 0, s.nS, s.nD, s.sch, s.mode, s.pArr, Math.round(6 * Math.log(s.Ls)), Math.round(6 * Math.log(s.Ld)), R.C.fitS.map(f => f.ft.id + f.op), R.C.fitD.map(f => f.ft.id + f.op), e === 'balance' || e === 'sistema' ? [Math.round(R.hA * 20), Math.round(R.sc.hL * 20), e] : 0]);
export const armar = (R, s, e) => TRAMO[e] ? tramo(R, e) : lineaDe(R, s, e);

function lineaDe(R, s, e) {
  const g = R.geo, graf = e === 'balance' || e === 'sistema', E = R.prof.pts.map(p => p.egl), alto = Math.max(g.zA || 0, s.z2, s.z1, .5, graf ? Math.max(...E) : 0), bajo = Math.min(0, s.z1 - 1, s.dest === 'chorro' ? s.z2 : s.z2 - 1), k = entre((graf ? 5.4 : 4.4) / (alto - bajo), .02, .62);
  const nb = s.mode === 'operacion' && s.pArr !== '1' ? 2 : 1, Y = z => k * z;
  const A = armarLinea({ Y, z1: s.z1, z2: s.z2, zA: g.zA, chorro: s.dest === 'chorro', tapa1: s.P1 !== 0, tapa2: s.P2 !== 0, xS: 1.5 + .75 * Math.log10(1 + g.LsE / 2), xD: 1.7 + 1.05 * Math.log10(1 + g.LdE / 4), rs: radio(R.pS.D), rd: radio(R.pD.D), sc: .33, n: nb, arr: s.pArr, gravedad: s.mode === 'gravedad', jog: g.hD1 > 0 ? 1.75 : 0 });
  A.k = k; A.esc = e;
  /* de la distancia s de la línea al punto del dibujo: tramo a tramo */
  const ss = g.segs.filter(q => q.t === 's'), sd = g.segs.filter(q => q.t === 'd'), pts = (S, P, ini) => { const K = [ini]; S.forEach(q => K.push(q.s0 + q.len)); while (K.length < P.length) K.splice(1, 0, K[0]); while (K.length > P.length) K.splice(1, 1); return K; };
  const KS = pts(ss, A.ps, 0), KD = pts(sd, A.pd, g.LsE), en1 = (K, P, v) => { let i = 1; while (i < K.length - 1 && v > K[i]) i++; const f = K[i] > K[i - 1] ? entre((v - K[i - 1]) / (K[i] - K[i - 1]), 0, 1) : 1, a = P[i - 1], b = P[i], L = Math.hypot(...b.map((q, j) => q - a[j])) || 1; return { p: a.map((q, j) => q + (b[j] - q) * f), d: b.map((q, j) => (q - a[j]) / L), i, f, L }; };
  A.en = (v, t) => (t || (v <= g.LsE ? 's' : 'd')) === 's' ? en1(KS, A.ps, v) : en1(KD, A.pd, v); A.K = { s: KS, d: KD };
  /* los accesorios, repartidos en su tramo sin que se monten */
  A.fits = []; [['s', R.C.fitS, KS, A.ps], ['d', R.C.fitD, KD, A.pd]].forEach(([t, F, K, P]) => {
    const por = {}; F.forEach(f => { if (f.corner) return; const q = A.en(f.s, t); (por[q.i] = por[q.i] || []).push({ f, q }); });
    for (const i in por) { const L = por[i].sort((a, b) => a.f.s - b.f.s), a = P[i - 1], b = P[i], largo = Math.hypot(...b.map((q, j) => q - a[j])), m0 = .3, sep = Math.min(.62, (largo - 2 * m0) / Math.max(1, L.length - 1 + .001)); let u = m0 - sep;
      const d = L.map((x, n) => { u = Math.max(u + sep, entre(x.q.f * largo, m0, largo - m0 - sep * (L.length - 1 - n))); return u; });
      L.forEach((x, n) => { const v = d[n] / largo, p = a.map((q, j) => q + (b[j] - q) * v), o = accesorio(x.f.ft.kind, p, x.q.d, t === 's' ? radio(R.pS.D) : radio(R.pD.D), x.f.op == null ? 1 : x.f.op / 100); o.userData.parte = 'acc-' + A.fits.length; o.userData.parte = t === 's' ? 'accs' : 'accd'; A.G.add(o); A.fits.push({ p, d: x.q.d, f: x.f, t }); }); }
    F.filter(f => f.corner).forEach(f => { const q = A.en(f.s, t); A.fits.push({ p: q.f > .5 ? P[q.i] : P[q.i - 1], d: [0, 0, 0], f, t, codo: true }); });
  });
  /* las dos líneas: la de energía, sólida; la piezométrica, a trazos; entre ella y el tubo, la cabeza de presión */
  if (graf && !R.noFlow) {
    const P = R.prof.pts.filter(p => p.egl != null), x = p => p.s <= g.LsE && p.kind !== 'pout' ? A.en(Math.min(p.s, g.LsE), 's').p[0] : A.en(p.s, 'd').p[0], zf = -.0, z = p => .0, le = P.map(p => [x(p), A.Y(p.egl), -.55]), lp = P.map(p => [x(p), A.Y(p.hgl), -.55]);
    const lin = (L, r, m, t) => { const o = linea(L, r, m, t); o.userData.parte = 'energia'; o.userData.fuera = false; A.G.add(o); }; lin(le, .026, new T.MeshBasicMaterial({ color: 0xfff500 })); lin(lp, .022, new T.MeshBasicMaterial({ color: 0x9cd2ff }), .11);
    [[A.x1, le[0]], [A.x2 || le.at(-1)[0], le.at(-1)]].forEach(([a, b]) => { if (Math.abs(a - b[0]) > .05) { const o = linea([[a, b[1], b[2]], b], .02, new T.MeshBasicMaterial({ color: 0xfff500 })); o.userData.parte = 'energia'; A.G.add(o); } });
    const pos = [], col = [], idx = [], C = new T.Color(); P.forEach((p, i) => { const y0 = A.Y(p.z), y1 = A.Y(p.hgl), c = p.pg < 0 ? VACIO : [104, 172, 240]; C.setRGB(c[0] / 255, c[1] / 255, c[2] / 255, T.SRGBColorSpace); pos.push(x(p), y0, -.55, x(p), y1, -.55); for (let j = 0; j < 2; j++) col.push(C.r, C.g, C.b); if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i); });
    const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); b.setAttribute('color', new T.Float32BufferAttribute(col, 3)); b.setIndex(idx); const m = malla(b, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .2, side: T.DoubleSide, depthWrite: false }), 0, 0, 0, false); m.userData.parte = 'energia'; m.renderOrder = 1; A.G.add(m); A.le = le; A.lp = lp;
    const pi = P.findIndex(p => p.kind === 'pin'), po = P.findIndex(p => p.kind === 'pout'); if (pi >= 0 && po > 0) { A.salto = [le[pi], le[po]]; }
  }
  const pin = A.bombas[0] ? A.bombas[0].en(A.bombas[0].succion) : null; if (pin) { A.ms = A.manometro([pin[0] - .2, pin[1], pin[2]], 'succion'); A.pms = [pin[0] - .2, pin[1] + .34, pin[2]]; }
  A.poner = R => {
    const P = R.prof.pts, mx = Math.max(20, ...P.map(p => p.pg)), pg = v => { let i = 1; while (i < P.length - 1 && P[i].s < v) i++; const a = P[i - 1], b = P[i], f = b.s > a.s ? (v - a.s) / (b.s - a.s) : 1; return a.pg + (b.pg - a.pg) * entre(f, 0, 1); }, c = v => { const p = R.noFlow ? 0 : pg(v); return p < -.5 ? VACIO : azul(p / mx); }; A.mx = mx; A.mn = Math.min(0, ...P.map(p => p.pg)); A.hay = A.mn < -.5;
    const de = (K, P) => { const L = P.slice(1).map((b, i) => Math.hypot(...b.map((q, j) => q - P[i][j]))), S = L.reduce((a, b) => a + b, 0); return u => { let v = u * S, i = 0; while (i < L.length - 1 && v > L[i]) v -= L[i++]; return K[i] + (K[i + 1] - K[i]) * entre(v / (L[i] || 1), 0, 1); }; };
    const fs = de(A.K.s, A.ps), fd = de(A.K.d, A.pd); pintarTubo(A.succion, u => c(Math.min(fs(u), g.LsE - 1e-6))); pintarTubo(A.descarga, u => c(Math.max(fd(u), g.LsE + 1e-3)));
    const cp = c(g.LsE - .01), cd = c(g.LsE + .05); [A.ramaS].forEach(t => t && t.userData.tuberia.poner({ color: cp })); [A.ramaD, A.puente].forEach(t => t && t.userData.tuberia.poner({ color: cd }));
    const f = new T.Color(R.fl.color || 0x3f86d1), cf = [f.r, f.g, f.b].map(v => Math.pow(v, 1 / 2.2) * 255); A.t1.poner({ nivel: A.n1, color: cf }); if (A.t2) A.t2.poner({ nivel: A.n2, color: cf });
    const v = q => R.noFlow ? 0 : entre(q * .48, .06, 3); A.correr(v(R.sc.ts.v), v(R.sc.td.v), 7);
    const cav = R.npsh3 != null && R.npsha != null ? (R.npsha < R.npsh3 ? 1 : R.npsha < R.npshReq ? .35 : 0) : R.pin && R.pin.pabs < R.P.Pv + 3 ? 1 : 0;
    A.bombas.forEach((b, i) => b.poner({ rel: s.mode === 'operacion' && s.bomba === 'carta' ? s.D / 203 : .93, n: R.noFlow ? 0 : 1, vel: .75, giro: R.noFlow ? 0 : 3 * (R.pm && R.mode === 'operacion' ? R.pm.n : 1), cav: i ? 0 : cav, colores: (r, vol) => { const a = r < .4 ? 0 : vol ? 1 : Math.min(1, r * r); return cp.map((q, j) => q + (cd[j] - q) * a); } }));
    if (A.ms && R.pin) A.ms.rotation.z = -entre(R.pin.pg / 200, -.5, .5) * 1.5 * Math.PI;
  };
  return A;
}

/* Un tramo de la succión y uno de la descarga, ampliados: las gotas viajan con el perfil de velocidad de su régimen. */
const perfil = (reg, a, Re) => { if (reg === 'laminar') return 2 * (1 - a * a); const n = entre(-1.7 + 1.8 * Math.log10(Math.max(Re, 4000)), 5, 11); return (n + 1) * (2 * n + 1) / (2 * n * n) * Math.pow(Math.max(0, 1 - a), 1 / n); };
function tramo(R, e) {
  const G = new T.Group(), A = { G, tubos: [] }, Dm = Math.max(R.pS.D, R.pD.D), L = 7.4, f = x => entre(1.02 * Math.pow(x / Dm, .8), .3, 1.02), solo = e === 'friccion';
  const uno = (id, D, y, t) => {
    const r = f(D) * (solo ? 1.2 : 1), g = new T.Group(); g.userData.parte = id; G.add(g); const tubo = abierto(r + .05, L, MAT.vidrio, 0, y, 0), m = liquido(0x4f8fdc, .34); tubo.rotation.z = Math.PI / 2; const l = cil(r, L, m, 0, y, 0, 60); l.rotation.z = Math.PI / 2; l.renderOrder = 1; g.add(tubo, l, brida(r + .32, -L / 2, y, 0, 'x', r), brida(r + .32, L / 2, y, 0, 'x', r));
    [-2.3, 2.3].forEach(x => g.add(caja(.22, y - r - .06, .5, MAT.estructura, x, (y - r - .06) / 2, 0), caja(.5, .05, 1.1, MAT.estructura, x, .03, 0)));
    // la rugosidad del material, exagerada: granos en la pared de abajo y de atrás
    const eps = R.mat.eps / 1000 / D, h = solo ? entre(.012 + .06 * Math.log10(1 + eps * 4e3), .0, .2) : 0; if (h > .013) { const n = 520, q = granos(n, new T.ConeGeometry(.045, 1, 5), MAT.estructura); for (let i = 0; i < n; i++) { const a = Math.PI * (1.02 + .96 * azar(i, 1.3)), x = (azar(i, 2.9) - .5) * L * .97, k = h * (.45 + .9 * azar(i, 4.1)), rr = r + .02 - k / 2; q.userData.poner(i, x, y + rr * Math.sin(a) * (1), rr * Math.cos(a), [1 + h * 2, k, 1 + h * 2], 0, 0, 0); const M = new T.Matrix4().compose(new T.Vector3(x, y + rr * Math.sin(a), rr * Math.cos(a)), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(0, -Math.sin(a), -Math.cos(a))), new T.Vector3(1 + h * 2, k, 1 + h * 2)); q.setMatrixAt(i, M); } q.userData.listo(); g.add(q); }
    const N = 420, got = granos(N, new T.SphereGeometry(.036, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff })), P = []; got.renderOrder = 3; for (let i = 0; i < N; i++) { const a = azar(i, 1.1) * 2 * Math.PI, q = Math.sqrt(azar(i, 2.3)) * .97; P.push([(azar(i, 3.7) - .5) * L, q, a]); } g.add(got);
    // el perfil: una flecha por radio, en el plano del eje
    const FL = []; for (let i = -6; i <= 6; i++) { const q = i / 6.4, w = new T.Group(), m1 = new T.MeshBasicMaterial({ color: 0xfff500 }), v = cil(.017, 1, m1, 0, 0, 0, 8), c = malla(new T.ConeGeometry(.05, .16, 12), m1); v.rotation.z = c.rotation.z = -Math.PI / 2; w.add(v, c); w.position.set(-L * .2, y + q * r, 0); v.castShadow = c.castShadow = false; v.renderOrder = c.renderOrder = 6; g.add(w); FL.push({ q: Math.abs(q), v, c }); }
    return { r, y, m, id, mover(dt, k, v) { for (let i = 0; i < N; i++) { const p = P[i]; p[0] += dt * this.u * perfil(this.reg, p[1], this.Re); if (p[0] > L / 2) p[0] -= L; let yy = p[1] * Math.sin(p[2]), zz = p[1] * Math.cos(p[2]); if (this.reg !== 'laminar' && this.u) { const w = (this.reg === 'turbulento' ? .1 : .05) * (1 - p[1] ** 6), h = A.t * 3; yy += w * (Math.sin(h * 1.7 + i * 1.3) + Math.sin(h * 2.9 + i * 2.1) * .6); zz += w * Math.cos(h * 2.1 + i * .7); const n = Math.hypot(yy, zz); if (n > .97) { yy *= .97 / n; zz *= .97 / n; } } got.userData.poner(i, p[0], y + yy * r, zz * r); } got.userData.listo(); },
      poner(t, co) { this.u = entre(t.v * .55, 0, 3); this.reg = t.reg; this.Re = t.Re; tenir(m, co); const s = entre(.42 * t.v ** .6 + .25, .3, 1.35); FL.forEach(({ q, v, c }) => { const l = Math.max(.05, s * perfil(t.reg, q, t.Re)); v.scale.y = l; v.position.x = l / 2; c.position.x = l + .05; }); } };
  };
  A.t = 0; if (!solo) A.S = uno('succion', R.pS.D, 3.9, R.sc.ts); A.D = uno('descarga', R.pD.D, solo ? 1.75 : 1.45, R.sc.td);
  A.poner = R => { const f = new T.Color(R.fl.color || 0x3f86d1), c = [f.r, f.g, f.b].map(v => Math.pow(v, 1 / 2.2) * 255), z = { v: 0, reg: 'laminar', Re: 1 }; if (A.S) A.S.poner(R.noFlow ? z : R.sc.ts, c); A.D.poner(R.noFlow ? z : R.sc.td, c); };
  A.mover = dt => { A.t += dt; if (A.S) A.S.mover(dt); A.D.mover(dt); }; return A;
}
export const alt = 'La línea de tubería en tres dimensiones: el tanque de succión, la bomba, la descarga con sus accesorios y la llegada.';
const BOM = ['bomba', 'impulsor'], FR = [-.34, .2, 1];
export const focos = {
  todo: { dir: FR, margen: { x: 1.08, y: 1.08 } }, acc: { dir: [-.3, .26, 1], margen: { x: 1.06, y: 1.06 } }, bomba: { partes: [...BOM, 'motor', 'accd'], dir: [-.55, .28, 1], margen: { x: 1.2, y: 1.2 } },
  succion: { partes: ['tanque1', 'succion', 'accs', 'motor', ...BOM], dir: [-.4, .22, 1], margen: { x: 1.12, y: 1.2 } }, tramo: { dir: [-.16, .2, 1], margen: { x: 1.06, y: 1.08 } }
};
export const escenas = { sistema: 'todo', balance: 'todo', regimen: 'tramo', friccion: 'tramo', accesorios: 'acc', diametro: 'todo', curva: 'todo', arreglos: 'bomba', regulacion: 'acc', npsh: 'succion', revision: 'todo' };
export const irA = { tanque1: 'npsh', succion: 'npsh', accs: 'accesorios', accd: 'accesorios', bomba: 'curva', impulsor: 'curva', energia: 'balance', descarga: 'diametro' };
const m2 = v => un(v, Math.abs(v) < 10 ? 2 : 1, 'm'), Qh = q => un(q * 3600, q * 3600 < 10 ? 2 : 1, 'm³/h'), kPa = v => num(v, Math.abs(v) < 100 ? 1 : 0) + NB + 'kPa', vel = v => un(v, 2, 'm/s'), Re = v => num(+v.toPrecision(3), 0);
export function rotulos(f, R, s, q, A, e) {
  if (A.D) return [A.S, A.D].filter(Boolean).flatMap(t => { const x = t.id === 'succion' ? R.sc.ts : R.sc.td, p = t.id === 'succion' ? R.pS : R.pD, n = t.id === 'succion' ? 'Succión' : 'Descarga'; return [{ en: [-1.5, t.y + t.r + .16, 0], lado: 'a', t: `${n} de ${p.nps}${NB}in · ${vel(x.v)}`, v: e === 'friccion' ? 'f = ' + num(x.f, 4) : x.reg.replace(/^./, c => c.toUpperCase()) + ', Re = ' + Re(x.Re) }, ...(e === 'friccion' ? [{ en: [1.7, t.y - t.r, .2], corre: 0, lado: 'd', t: R.mat.name || R.mat.id, v: 'ε/D = ' + num(R.pD.rr, 5) }] : [{ en: [1.4, t.y, t.r], corre: .1, lado: 'd', t: 'El centro va a', v: vel(x.v * perfil(x.reg, 0, x.Re)) }])]; });
  const L = [], b = A.bombas[0], t1 = { en: [A.x1, A.t1.sup, 0], corre: .86, lado: 'i', t: 'Nivel', v: un(s.z1, 1, 'm') }, t2 = A.t2 ? { en: [A.x2, A.t2.sup, A.zd], corre: .78, lado: 'd', t: 'Nivel', v: un(s.z2, 1, 'm') } : { en: A.boq, corre: .2, lado: 'd', t: 'Chorro libre', v: un(s.z2, 1, 'm') };
  const tS = (t, v) => ({ en: sobreP(A.ps, .45), corre: 0, lado: 'a', t, v }), tD = (t, v) => ({ en: sobreP(A.pd, .72), corre: 0, lado: 'a', t, v });
  if (f === 'todo' && e !== 'balance') L.push(t1, t2); if (f === 'todo' && e === 'npsh') f = 'succion-lejos';
  if (e === 'sistema') { L.push(tD('Descarga', vel(R.sc.td.v))); if (A.salto && R.hA > 0) L.push({ en: mitad(A.salto), corre: -.08, lado: 'i', t: 'La bomba agrega', v: m2(R.hA) }); else if (b) L.push({ en: b.en([b.xm, .8, 0]), lado: 'a', t: 'Bomba', v: m2(R.hA) }); if (A.le) L.push({ en: A.le.at(-1), corre: .05, lado: 'd', t: 'Línea de energía', v: '' }); }
  if (e === 'balance') { L.push(t1, t2); if (A.salto && R.hA > 0) L.push({ en: mitad(A.salto), corre: -.08, lado: 'i', t: 'La bomba agrega', v: m2(R.hA) }); if (A.le) { const i = Math.floor(A.le.length * .72); L.push({ en: A.le[i], lado: 'a', t: 'Línea de energía', v: 'pierde ' + m2(R.sc.hL) }); } }
  if (e === 'accesorios' || (f === 'acc' && e !== 'regulacion')) { const ev = R.prof.evs.filter(x => x.dh > 0); A.fits.filter(x => x.t === 'd').map(x => ({ x, h: (ev.find(v => Math.abs(v.s - x.f.s) < 1e-6 && v.lab === x.f.ft.name) || {}).dh || 0 })).sort((a, b) => b.h - a.h).slice(0, 7).forEach(({ x, h }) => L.push({ en: x.p, corre: x.codo ? .16 : .3, lado: Math.abs(x.d[0]) > .5 ? 'a' : 'd', t: sin(x.f.ft.name) + (x.f.op != null && x.f.op < 100 ? ' al ' + num(x.f.op, 0) + NB + '%' : ''), v: m2(h) })); }
  if (e === 'diametro' || e === 'revision') { const n = (p, t) => `${p.nps}${NB}in, ${vel(t.v)}`; L.push({ en: sobreP(A.ps, .6), lado: 'a', t: 'Succión de', v: n(R.pS, R.sc.ts) }, { en: sobreP(A.pd, .72), lado: 'a', t: 'Descarga de', v: n(R.pD, R.sc.td) }); }
  if (e === 'curva' || e === 'arreglos' || e === 'regulacion') { if (b) L.push({ en: b.en(e === 'arreglos' ? [b.xm, .8, 0] : [b.xm, .8, 0]), lado: 'a', t: A.bombas.length > 1 ? 'Cada bomba' : 'La bomba', v: (A.bombas.length > 1 && s.pArr === 'paralelo' ? Qh(R.Q / 2) : Qh(R.Q)) + ' a ' + m2(A.bombas.length > 1 && s.pArr === 'serie' ? R.hA / 2 : R.hA) }); if (e === 'regulacion') { const g = A.fits.find(x => x.f.ft.id === 'globo' && x.t === 'd'); if (g) L.push({ en: g.p, corre: .3, lado: Math.abs(g.d[0]) > .5 ? 'a' : 'd', t: 'Globo al ' + num(g.f.op == null ? 100 : g.f.op, 0) + NB + '%', v: m2((R.prof.evs.find(v => v.kind === 'globe' && Math.abs(v.s - g.f.s) < 1e-6) || {}).dh || 0) }); } }
  if (f === 'succion' || f === 'succion-lejos') { if (f === 'succion') L.push(t1); if (A.pms) L.push({ en: A.pms, corre: -.16, lado: 'i', t: 'Entrada de la bomba', v: kPa(R.pin.pg), clase: R.pin.pg < 0 ? 'mal' : '' }); if (b && R.npsha != null) L.push({ en: b.en([-.2, -1.2, .8]), corre: .3, lado: 'd', t: 'NPSH disponible', v: m2(R.npsha), clase: R.npshReq != null && R.npsha < R.npshReq ? 'mal' : '' }); L.push({ en: sobreP(A.ps, .35), corre: 0, lado: 'a', t: 'Succión', v: vel(R.sc.ts.v) }); }
  return L;
}
const mitad = ([a, b]) => a.map((q, i) => (q + b[i]) / 2), sobreP = (P, u) => sobre(P, u).p;
export const leyenda = (R, s, f, q, e) => TRAMO[e] ? '' : `${R.prof.pts.some(p => p.pg < -.5) ? `<i class="c" style="background:rgb(${VACIO})"></i> bajo la atmosférica &nbsp; ` : ''}0 <i style="background:${degradado(RP)}"></i> ${kPa(Math.max(20, ...R.prof.pts.map(p => p.pg)))}`;
export const nombres = {
  tanque1: (R, s) => ['Tanque de succión', 'Nivel a ' + un(s.z1, 1, 'm') + ' del eje de la bomba'], tanque2: (R, s) => ['Tanque de llegada', 'Nivel a ' + un(s.z2, 1, 'm') + ' del eje de la bomba'],
  succion: R => ['Succión de ' + R.pS.nps + NB + 'in', vel(R.sc.ts.v) + ', ' + R.sc.ts.reg], descarga: R => ['Descarga de ' + R.pD.nps + NB + 'in', vel(R.sc.td.v) + ', ' + R.sc.td.reg],
  accs: R => ['Accesorios de la succión', 'Pierden ' + m2(R.sc.hmS)], accd: R => ['Accesorios de la descarga', 'Pierden ' + m2(R.sc.hmD)],
  bomba: R => ['Bomba', Qh(R.Q) + ' a ' + m2(R.hA)], impulsor: R => ['Bomba', Qh(R.Q) + ' a ' + m2(R.hA)], motor: R => ['Motor', R.motor ? num(R.motor.kW, 1) + NB + 'kW de placa; la bomba pide ' + un(R.Pshaft, 2, 'kW') : ''], energia: R => ['Líneas de energía', 'Entre las dos va la cabeza de velocidad; entre la de abajo y el tubo, la de presión']
};
