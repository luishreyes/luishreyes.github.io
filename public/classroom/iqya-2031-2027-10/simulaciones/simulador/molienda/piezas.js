/* Las piezas que comparten las máquinas de la molienda: placas recortadas, chumaceras, poleas con correas, motores a su
   tamaño, tolvas, bandas, montones y los granos, que salen de las simulaciones de anima.js. Las medidas van en
   centímetros, dentro de un grupo a escala (taller). */
import { T, MAT, malla, caja, cil, torno, barra, motor, granos, azar, rampa, degradado } from '../piezas3d.js';
import { MillAnim } from './anima.js';
import Modelo from './modelo.js';
const XL = window.XL, { num, un, NB } = XL;
export const entre = (x, a, b) => Math.max(a, Math.min(b, x));

/* ════ Los materiales propios ════ */
const met = (color, metalness, roughness, o) => new T.MeshStandardMaterial({ color, metalness, roughness, ...o });
export const MM = {
  pintura: met(0x4f7391, .2, .55), pinturaOsc: met(0x36536d, .25, .55), fundido: met(0x59697a, .45, .6), desgaste: met(0x9aa5af, .8, .42), filo: met(0xdde5ec, .9, .22),
  rotor: met(0x7d8894, .7, .42), lona: met(0x2b343f, .02, .9), resorte: met(0xc2cbd3, .85, .3), corte: met(0xc4ced8, .1, .7), bola: met(0xc3ccd6, .75, .3), interior: met(0x3b4856, .45, .6, { side: T.DoubleSide }),
  puerta: new T.MeshPhysicalMaterial({ color: 0xdfeaf4, transparent: true, opacity: .06, roughness: .06, metalness: 0, envMapIntensity: .25, side: T.DoubleSide, depthWrite: false })
};

/* ════ El taller: un grupo en centímetros con sus partes ════ */
export function taller(k) {
  const G = new T.Group(), E = new T.Group(), P = {}; E.scale.setScalar(k); G.add(E);
  return { G, E, k, en: (x, y, z) => [x * k, y * k, z * k], parte(c, ...m) { if (!P[c]) { P[c] = new T.Group(); P[c].userData.parte = c; E.add(P[c]); } m.forEach(x => P[c].add(x)); return P[c]; } };
}

/* ════ Formas ════ */
// una placa recortada: el contorno en el plano x, y, con agujeros redondos [x, y, r], y de z0 a z1
export function prisma(pts, z0, z1, mat, hue = [], b = 0) {
  const s = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))); hue.forEach(([x, y, r]) => { const h = new T.Path(); h.absarc(x, y, r, 0, 2 * Math.PI, true); s.holes.push(h); });
  return malla(new T.ExtrudeGeometry(s, { depth: z1 - z0 - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 28 }), mat, 0, 0, z0 + b);
}
// un sector de anillo de a0 a a1 (radianes, contra las manecillas) alrededor de x, y
export function sector(ri, re, a0, a1, z0, z1, mat, x = 0, y = 0) {
  const s = new T.Shape(), n = Math.max(12, Math.round(72 * (a1 - a0) / (2 * Math.PI))), P = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P.push(new T.Vector2(re * Math.cos(a), re * Math.sin(a))); } for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; P.push(new T.Vector2(ri * Math.cos(a), ri * Math.sin(a))); }
  s.setFromPoints(P); return malla(new T.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false }), mat, x, y, z0);
}
export const cz = (r, h, mat, x, y, z, n) => { const m = cil(r, h, mat, x, y, z, n); m.rotation.x = Math.PI / 2; return m; };
export const cx = (r, h, mat, x, y, z, n) => { const m = cil(r, h, mat, x, y, z, n); m.rotation.z = Math.PI / 2; return m; };
// un torno con el eje en z: [radio, z]
export const tz = (pts, mat, x = 0, y = 0, z = 0) => { const m = torno(pts, mat, x, y, z); m.rotation.x = Math.PI / 2; return m; };
// una lámina de cuatro esquinas
export function lamina(a, b, c, d, mat) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); g.computeVertexNormals(); return malla(g, mat); }
// los pernos de una placa: [x, y] en la cara z
export const pernos = (L, z, r = 1.2, mat = MAT.acero) => { const m = granos(L.length, new T.CylinderGeometry(r, r, r * .9, 6), mat); L.forEach((p, i) => m.userData.poner(i, p[0], p[1], p[2] == null ? z : p[2], 1, Math.PI / 2)); m.userData.listo(); return m; };
export const vuelta = (n, r, x = 0, y = 0, a0 = 0) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(a0 + i / n * 2 * Math.PI), y + r * Math.sin(a0 + i / n * 2 * Math.PI)]);

/* ════ Apoyos y transmisión ════ */
export const plinto = (x0, x1, z0, z1, h) => { const g = new T.Group(); g.add(caja(x1 - x0, h, z1 - z0, MAT.concreto, (x0 + x1) / 2, h / 2, (z0 + z1) / 2)); return g; };
// una chumacera de piso para un eje en z: apoya en y − alto
export function chumacera(x, y, z, r, alto = r * 2, w = r * 1.7, mat = MM.fundido) {
  const g = new T.Group(), R = r * 1.62, b = r * 2.5, P = [[-b, -alto], [b, -alto], [b, -alto + r * .55], [R, -alto + r * .8]]; for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14; P.push([R * Math.cos(a), R * Math.sin(a)]); } P.push([-R, -alto + r * .8], [-b, -alto + r * .55]);
  g.add(prisma(P, -w / 2, w / 2, mat, [], r * .08), cz(r * 1.28, w + r * .16, MAT.acero, 0, 0, 0, 32), cz(r * 1.1, w + r * .3, MAT.oscuro, 0, 0, 0, 32));
  [-1, 1].forEach(s => g.add(cil(r * .24, r * .5, MAT.acero, s * r * 2.05, -alto + r * .75, 0, 6))); g.position.set(x, y, z); return g;
}
// una polea acanalada con el eje en z; lleva una marca amarilla para que se vea girar
export function polea(x, y, z, r, w, o = {}) {
  const g = new T.Group(), n = o.n || 3, h = r * (o.h || .1) + .6, P = [[r - h - 1.6, -w / 2], [r, -w / 2]], p = w / n; for (let i = 0; i < n; i++) { const a = -w / 2 + p * i; P.push([r, a + p * .16], [r - h, a + p * .38], [r - h, a + p * .62], [r, a + p * .84]); } P.push([r, w / 2], [r - h - 1.6, w / 2], [r - h - 1.6, -w / 2]);
  const m = o.mat || MM.fundido; g.add(tz(P, m), cz(r * .24 + .8, w * 1.05, m, 0, 0, 0, 28)); const q = o.radios || 0;
  if (q) for (let i = 0; i < q; i++) { const a = i / q * 2 * Math.PI, L = r - h - 1.2, b = caja(L, r * .13, w * .5, m, L / 2 * Math.cos(a), L / 2 * Math.sin(a), 0); b.rotation.z = a; g.add(b); }
  else g.add(cz(r - h - 1, w * .3, m, 0, 0, 0, 40));
  const t = caja(r * .2, r * .07, .5, MAT.amarillo, r * .84, 0, w / 2 + .1); g.add(t); g.position.set(x, y, z); return g;
}
// las correas entre dos poleas: [x, y], radio y radio
export function correas([x1, y1], r1, [x2, y2], r2, z, w, n = 3) {
  const g = new T.Group(), d = Math.hypot(x2 - x1, y2 - y1), f = Math.atan2(y2 - y1, x2 - x1);
  const lazo = e => { const a = Math.acos(entre((r1 - r2) / d, -1, 1)), P = []; for (let i = 0; i <= 26; i++) { const t = f + a + (2 * Math.PI - 2 * a) * i / 26; P.push([x1 + (r1 + e) * Math.cos(t), y1 + (r1 + e) * Math.sin(t)]); } for (let i = 0; i <= 18; i++) { const t = f - a + 2 * a * i / 18; P.push([x2 + (r2 + e) * Math.cos(t), y2 + (r2 + e) * Math.sin(t)]); } return P; };
  for (let i = 0; i < n; i++) { const p = w / n, s = new T.Shape(lazo(.35).map(q => new T.Vector2(...q))); s.holes.push(new T.Path(lazo(-.9).reverse().map(q => new T.Vector2(...q)))); g.add(malla(new T.ExtrudeGeometry(s, { depth: p * .5, bevelEnabled: false }), MAT.caucho, 0, 0, z - w / 2 + p * (i + .25))); }
  return g;
}
// el motor a su tamaño: la altura de eje de los bastidores IEC crece con la potencia elevada a 0,28
export const rMotor = kW => 8 * Math.pow(entre(kW == null ? 300 : kW, .37, 300), .28);
// el eje sale hacia −z (lado −1) o hacia +z; apoya en y − r sobre su base
export function motorZ(x, y, z, r, lado = 1) { const g = new T.Group(), l = r * 3.1, m = motor(0, 0, 0, r, l); m.rotation.y = lado * Math.PI / 2; g.add(m, cz(r * .22, r * 1.1, MAT.acero, 0, 0, lado * (l / 2 + r * .4), 20)); g.position.set(x, y, z); g.userData.l = l; return g; }

/* ════ Tolvas, bandas y montones ════ */
// una tolva de cuatro caras: abajo y arriba { x0, x1, z0, z1, y }; la cara de adelante es de vidrio si se pide
export function tolva(a, b, o = {}) {
  const g = new T.Group(), m = o.mat || MAT.lamina, A = [[a.x0, a.y, a.z0], [a.x1, a.y, a.z0], [a.x1, a.y, a.z1], [a.x0, a.y, a.z1]], B = [[b.x0, b.y, b.z0], [b.x1, b.y, b.z0], [b.x1, b.y, b.z1], [b.x0, b.y, b.z1]];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, q = lamina(A[i], A[j], B[j], B[i], i === 2 && o.vidrio ? MM.puerta : m); g.add(q); g.add(barra(B[i], B[j], o.g || 1.6, m), barra(A[i], B[i], (o.g || 1.6) * .7, m)); if (o.pie) g.add(barra(A[i], A[j], o.g || 1.6, m)); }
  return g;
}
/* Una banda transportadora con el eje en z o en x: de a hasta b, a la altura y, con sus rodillos, su bastidor y sus patas.
   poner(color, r, n) dice cómo van los granos encima; mover(dt) los lleva. */
export function banda(o) {
  const g = new T.Group(), { a, b, y, w, x = 0, r = 4, n = 70, geo, mat } = o, L = Math.abs(b - a), s = Math.sign(b - a), P = (u, v, t) => o.eje === 'x' ? [u, v, x + t] : [x + t, v, u], rod = (u, v, R, h, m) => o.eje === 'x' ? cz(R, h, m, u, v, x, 20) : cx(R, h, m, x, v, u, 20), cj = (l, h, t, m, u, v, d) => { const p = P(u, v, d); return o.eje === 'x' ? caja(l, h, t, m, ...p) : caja(t, h, l, m, ...p); };
  g.add(cj(L, .9, w, MM.lona, (a + b) / 2, y, 0), cj(L, .7, w, MM.lona, (a + b) / 2, y - 2 * r, 0), rod(a, y - r, r, w, MM.lona), rod(b, y - r, r, w, MM.lona), rod(a, y - r, r * .5, w + 5, MAT.acero), rod(b, y - r, r * .5, w + 5, MAT.acero));
  [-1, 1].forEach(d => g.add(cj(L, r * 1.3, 1.6, MM.pintura, (a + b) / 2, y - r, d * (w / 2 + 2.2)))); for (let u = a + s * L * .16; s * (b - u) > L * .1; u += s * L * .24) g.add(rod(u, y - r * .8, r * .45, w, MAT.acero));
  if (y > 4 * r) [.12, .88].forEach(f => [-1, 1].forEach(d => g.add(barra(P(a + (b - a) * f, 0, d * (w / 2 + 2.2)), P(a + (b - a) * f, y - r, d * (w / 2 + 2.2)), 3, MM.pintura))));
  const M = granos(n, geo, mat); g.add(M); let t = 0, q = { r: 1, u0: 0, v: 10 }; const nb = Math.max(1, Math.round(L / 1000));
  g.userData.banda = { M, poner(e) { Object.assign(q, e); this.mover(0); }, mover(dt) { t += dt; for (let i = 0; i < n; i++) { const e = q.r * (.55 + .8 * azar(i, 3.3)), f = (azar(i, 1.3) + t * q.v / L) % 1, u = a + s * L * (q.u0 + (1 - q.u0) * f), h = Math.max(0, 1 - Math.abs(2 * azar(i, 5.7) - 1) * 1.1); M.userData.poner(i, ...P(u, y + .45 + e * .8 + h * azar(i, 8.1) * q.r * 1.5, (azar(i, 5.7) - .5) * w * .72), e, azar(i, 2.1) * 6, azar(i, 4.1) * 6, azar(i, 6.1) * 6); if (q.color) M.userData.color(i, tono(q.color, i)); } M.userData.listo(); } };
  return g;
}
/* Un montón de granos: elipse de radios rx, rz y altura h, o una caja llena si o.caja. */
export function monton(n, geo, mat, o) {
  const M = granos(n, geo, mat), g = new T.Group(), nuc = met(0x888888, 0, .95), c = malla(o.caja ? new T.BoxGeometry(2, 1, 2) : new T.ConeGeometry(1, 1, 36), nuc, o.x, 0, o.z); g.add(c, M); M.receiveShadow = true;
  g.userData.monton = { poner({ r, color, h = o.h, y = o.y }) {
    const rr = Math.min(r, o.max || 99), k = tono(color, 0, .62); nuc.color.setRGB(k[0] / 255, k[1] / 255, k[2] / 255, T.SRGBColorSpace); c.scale.set(o.rx - rr * .3, Math.max(.01, h - (o.caja ? rr : 0)), o.rz - rr * .3); c.position.y = y + (h - (o.caja ? rr : 0)) / 2;
    for (let i = 0; i < n; i++) {
      const e = rr * (.6 + .7 * azar(i, 3.1)); let X, Y, Z;
      if (o.caja) { X = (2 * azar(i, 1.7) - 1) * (o.rx - e); Z = (2 * azar(i, 2.3) - 1) * (o.rz - e); Y = h - rr * .5 + azar(i, 9.1) * rr * .5; } else { const q = Math.sqrt((i + .5) / n), a = i * 2.39996; X = q * o.rx * Math.cos(a); Z = q * o.rz * Math.sin(a); Y = Math.max(e * .55, h * (1 - q) + e * .15); }
      M.userData.poner(i, o.x + X, y + Y, o.z + Z, e, azar(i, 4.1) * 6, azar(i, 5.3) * 6, azar(i, 6.7) * 6); M.userData.color(i, tono(color, i));
    } M.userData.listo();
  } };
  return g;
}

/* ════ El material: su forma, su color y su temperatura ════ */
const FORMA = { cascarah: 'cascara', cascara: 'cascara', maiz: 'grano', azucar: 'cristal' };
export function geoMat(id) {
  const f = FORMA[id] || 'roca'; let g;
  if (f === 'cristal') { g = new T.BoxGeometry(1.5, 1.25, 1.35); return g; }
  if (f === 'cascara') { g = new T.SphereGeometry(1.5, 9, 4, 0, 2 * Math.PI, 0, .82); const p = g.attributes.position, i = [...g.index.array], n = p.count, P = [...p.array], I = [...i]; for (let k = 0; k < n; k++) P.push(p.getX(k) * .86, p.getY(k) * .86 - .02, p.getZ(k) * .86); for (let k = 0; k < i.length; k += 3) I.push(i[k] + n, i[k + 2] + n, i[k + 1] + n); const q = new T.BufferGeometry(); for (let k = 0; k < P.length; k += 3) { P[k] *= 1 + .22 * Math.sin(P[k + 2] * 3); P[k + 1] = (P[k + 1] - 1.22) * 1.5; } q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); return q; }
  g = new T.IcosahedronGeometry(1, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = f === 'grano' ? 1 : .8 + .38 * azar(Math.round(x * 50) + 101 * Math.round(y * 50) + 9973 * Math.round(z * 50) & 4095, 1.9); p.setXYZ(i, x * k * (f === 'grano' ? .78 : 1.06), y * k * (f === 'grano' ? 1.2 : .94), z * k * (f === 'grano' ? .6 : 1)); } g.computeVertexNormals(); return g;
}
export const matGrano = () => new T.MeshStandardMaterial({ color: 0xffffff, roughness: .82, metalness: 0, envMapIntensity: .55, flatShading: true });
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// el carbón se aclara para que se vea contra el fondo
export const colorMat = R => R.mat.id === 'carbon' ? [92, 99, 108] : hex(R.mat.color);
export function tono(c, i, k = 1) { const f = k * (.74 + .26 * azar(i, 12.7)); return c.map(v => Math.min(255, v * f)); }
// la temperatura, de 0 a 150 °C
export const RT = [[0, [92, 160, 238]], [.28, [150, 206, 196]], [.52, [255, 214, 92]], [1, [234, 72, 46]]], colT = T0 => rampa(RT)(T0 / 150);

/* ════ Los granos de las simulaciones ════ */
const SIM = {}, quieto = matchMedia('(prefers-reduced-motion: reduce)');
/* n simulaciones de la misma máquina, una por tajada de su fondo; ajustar(a) les pone las medidas del resultado. Se guardan
   entre armadas, para que la máquina no arranque vacía. Sin movimiento, el material nuevo pasa de una vez. */
export function simular(id, n, R, st, ajustar, previo = 150, propia) {
  const nueva = !SIM[id], L = SIM[id] = SIM[id] || Array.from({ length: n }, () => { if (propia) return propia(); const a = new MillAnim({ getContext: () => null }); a.resize = function () { this.W = 900; this.H = 490; }; return a; });
  L.forEach((a, i) => { a.configure(R, { J: st.J }); ajustar(a); const s = [R.F80, R.P80, R.mat.id].join(), pasa = quieto.matches && a.serie !== s; a.serie = s; for (let k = nueva ? previo + 17 * i : pasa ? 90 : 0; k > 0; k--) a.step(1 / 60); }); return L;
}
// los granos de esas simulaciones en 3D: aPunto(p) da x, y en centímetros; la tajada i va de −W a W
export function granosSim(L, W, esc, aPunto, geo, mat, max = 130, fuera = () => false) {
  const M = granos(max * L.length, geo, mat), D = 2 * W / L.length; let C = null, rF = 1, rP = .1;
  M.userData.sim = { M, poner(e) { C = e.color; rF = e.rF; rP = e.rP; this.mover(); }, mover() {
    let k = 0; L.forEach((a, j) => { for (let i = 0; i < a.P.length && i < max; i++) { const p = a.P[i]; if (p._a === undefined) { p._a = Math.random() * 6.3; p._z = Math.random(); p._i = Math.floor(Math.random() * 4096); } const r = p.r * esc, q = aPunto(p); if (fuera(q, r)) continue; const z = entre(-W + D * (j + .5 + (p._z - .5) * .9), -W + r, W - r), f = entre(Math.log(rF / p.r) / Math.log(rF / rP || 2), 0, 1), g = p._a + (p.x + p.y) * .5 / Math.max(p.r, 3);
      M.userData.poner(k, q[0], q[1], z, r, p._a, g * .6, g); M.userData.color(k++, tono(C(f), p._i)); } }); M.count = k; M.userData.listo();
  } };
  return M;
}

/* ════ Los textos ════ */
export const tam = um => Modelo.fmtSize(um).replace(' ', NB), cap = c => un(c, c < 10 ? 1 : 0, 't/h'), kw = v => v == null ? 'más de 20 MW' : un(v, v < 10 ? 2 : v < 100 ? 1 : 0, 'kW');
export const kwMot = v => { if (v == null) return 'más de 20 MW'; return un(v, Math.round(v * 100) % 10 ? 2 : Math.round(v * 10) % 10 ? 1 : 0, 'kW'); }, gr = v => un(v, 0, '°C');
const mm = v => un(v, v < 1 ? 3 : 0, 'mm'), kWh = (v, m = 2) => un(v, v < 1 ? m : v < 10 ? 2 : 1, 'kWh/t');
/* Los rótulos de las escenas que comparten todas las máquinas. Q trae los puntos de la planta: ent (alimentación), sal
   (producto), cam (donde se rompe), mot (motor), cada uno con su lado y su corrimiento. */
export function rotulosDe(e, R, st, Q) {
  const m = R.mill, F = R.F80 / 1000, ent = { ...Q.ent, t: 'Alimentación, F₈₀', v: tam(R.F80) }, sal = { ...Q.sal, t: 'Producto, P₈₀', v: tam(R.P80) }, mot = { ...Q.mot, t: 'Motor de ' + kwMot(R.motor), v: kw(R.Peje) + ' en el eje' };
  if (e === 'seleccion') { if (F > m.fmax) ent.clase = 'mal'; if (R.clamped) sal.clase = 'mal'; const c = R.cap < m.capMin || R.cap > m.capMax; return [ent, { ...(Q.boca || Q.ent), t: 'La boca recibe', v: 'hasta ' + mm(m.fmax), clase: F > m.fmax ? 'mal' : '' }, { ...Q.cam, t: 'Razón de reducción', v: num(R.rr, R.rr < 10 ? 1 : 0) + NB + ': 1, de hasta ' + num(m.rrMax, 0), clase: R.rr > m.rrMax ? 'mal' : '' }, sal, { ...(Q.cap || Q.mot), t: 'Capacidad', v: cap(R.cap) + ', de ' + num(m.capMin, m.capMin % 1 ? 1 : 0) + ' a ' + num(m.capMax, 0), clase: c ? 'mal' : '' }]; }
  if (e === 'bond') return [ent, { ...Q.cam, t: 'Energía del equipo', v: kWh(R.Eeq) }, { ...(Q.boca || Q.cam), t: 'Índice de Bond, W<sub>i</sub>', v: R.mat.noBond ? 'no tiene' : un(R.mat.Wi, 1, 'kWh/t') }, sal];
  if (e === 'motor') return [{ ...(Q.entA || Q.ent), t: 'Capacidad', v: cap(R.cap) }, { ...(Q.camA || Q.cam), t: 'Energía del equipo', v: kWh(R.Eeq, 3) }, { ...mot, ...(Q.motA || {}) }, { ...(Q.tra || Q.sal), t: 'Pérdida en la transmisión', v: kw(R.Ploss) }];
  if (e === 'calor') { const L = [{ ...Q.ent, t: 'Entra a', v: gr(R.Tamb) }, { ...Q.cam, t: 'Calor en el producto', v: kw(R.Q) }, { ...Q.sal, t: 'Sale a', v: gr(R.Tout), clase: R.mat.tmax && R.Tout > R.mat.tmax ? 'mal' : '' }]; L.push({ ...(Q.boca || Q.mot), t: 'Subida de temperatura', v: un(R.dT, 1, '°C') }); if (R.mat.tmax) L.push({ ...(Q.cap || Q.mot), t: 'Límite del material', v: gr(R.mat.tmax) }); return L; }
  return [];
}
// abajo a la derecha: la escala de la temperatura en la escena del calor; en las demás, qué va fuera de escala
export const leyendaDe = (e, txt) => e === 'calor' ? `0${NB}°C <i style="background:${degradado(RT)}"></i> 150${NB}°C` : txt;
// el color de un grano según su avance de la alimentación (0) al producto (1)
export const colorDe = (R, e) => { if (e !== 'calor') { const c = colorMat(R); return () => c; } return f => colT(R.Tamb + (R.Tout - R.Tamb) * f); };
export const nombresDe = {
  motor: R => ['Motor de ' + kwMot(R.motor), 'La máquina pide ' + kw(R.Peje) + ' en el eje'], tolva: R => ['Tolva', cap(R.cap) + ' de ' + R.mat.name.toLowerCase() + ', con F₈₀ de ' + tam(R.F80)],
  producto: R => ['Producto', 'P₈₀ de ' + tam(R.P80) + ', a ' + gr(R.Tout)]
};

/* ════ Lo que cae, lo que se mueve y la criba ════ */
// granos que caen de desde(i) a hasta(i), cada uno en su momento
export function lluvia(n, geo, mat) {
  const M = granos(n, geo, mat); let t = 0, q = null;
  M.userData.lluvia = { poner(e) { q = { v: .9, n: 1, ...e }; this.mover(0); }, mover(dt) { t += dt; if (!q) return; for (let i = 0; i < n; i++) { if (i >= n * q.n) { M.userData.quitar(i); continue; } const f = (azar(i, 1.9) + t * q.v) % 1, a = q.desde(i), b = q.hasta(i), g = f * f, e = q.r * (.6 + .6 * azar(i, 3.7)); M.userData.poner(i, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * g, a[2] + (b[2] - a[2]) * f, e, 6 * azar(i, 2.9) + 5 * f, 6 * azar(i, 4.3) + 3 * f, 0); if (q.color) M.userData.color(i, tono(q.color, i)); } M.userData.listo(); } };
  return M;
}
// una lámina perforada en arco, con agujeros de verdad (un mapa que deja ver al otro lado)
let perf = null;
export function criba(r, a0, a1, z0, z1, x, y, paso) {
  if (!perf) { const c = document.createElement('canvas'); c.width = c.height = 128; const k = c.getContext('2d'); k.fillStyle = '#fff'; k.fillRect(0, 0, 128, 128); k.fillStyle = '#000'; [[32, 32], [96, 96]].forEach(([u, v]) => { k.beginPath(); k.arc(u, v, 23, 0, 7); k.fill(); }); perf = new T.CanvasTexture(c); perf.wrapS = perf.wrapT = T.RepeatWrapping; perf.anisotropy = 4; }
  const mapa = perf.clone(); mapa.needsUpdate = true; mapa.repeat.set(r * (a1 - a0) / paso, (z1 - z0) / paso); const m = new T.MeshStandardMaterial({ color: 0xc6cfd8, metalness: .8, roughness: .35, side: T.DoubleSide, alphaMap: mapa, alphaTest: .5 });
  const g = new T.CylinderGeometry(r, r, z1 - z0, 60, 1, true, Math.PI / 2 - a1, a1 - a0), q = malla(g, m, x, y, (z0 + z1) / 2); q.rotation.x = Math.PI / 2; q.scale.z = 1; q.userData.paso = p => { mapa.repeat.set(r * (a1 - a0) / p, (z1 - z0) / p); }; return q;
}
// la radial de un grano del plano de la simulación (en pixeles) al de la máquina
export const plano = (x0, y0, k, cx0, cy0) => p => [cx0 + (p.x - x0) * k, cy0 - (p.y - y0) * k];
export const px = (um, k) => um / 1e4 / 2 / k;   // el radio en pixeles de la simulación de un tamaño en µm, con k cm por pixel
/* El material dentro de una tolva: la llena hasta la fracción f, con un copete encima; se ven los granos contra la cara de
   adelante y los de arriba. a y b son los de la tolva. */
export function lleno(n, geo, mat, a, b, f, copete = 8) {
  const M = granos(n, geo, mat), g = new T.Group(), nuc = met(0x888888, 0, .95), en = (u, k) => a[k] + (b[k] - a[k]) * u; let N = null; g.add(M);
  g.userData.monton = { poner({ r, color }) {
    const rr = Math.min(r, (a.x1 - a.x0) * .22), k = tono(color, 0, .8); nuc.color.setRGB(k[0] / 255, k[1] / 255, k[2] / 255, T.SRGBColorSpace);
    if (N) { g.remove(N); N.geometry.dispose(); } const d = rr * 1.2, q = u => [en(u, 'x0') + d, en(u, 'x1') - d, en(u, 'z0') + d, en(u, 'z1') - d, en(u, 'y')], A = q(.02), B = q(f), V = [A, B].flatMap(([x0, x1, z0, z1, y]) => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]]);
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(V.flat(), 3)); G.setIndex([0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6, 0, 5, 1, 0, 4, 5, 1, 6, 2, 1, 5, 6, 2, 7, 3, 2, 6, 7, 3, 4, 0, 3, 7, 4]); N = malla(G.toNonIndexed(), nuc); N.geometry.computeVertexNormals(); g.add(N);
    for (let i = 0; i < n; i++) {
      const e = rr * (.65 + .5 * azar(i, 3.1)), s = i % 5; let u, x, y, z;
      if (s < 2) { u = .03 + (f - .03) * azar(i, 1.7); z = en(u, 'z1') - e; x = en(u, 'x0') + e + (en(u, 'x1') - en(u, 'x0') - 2 * e) * azar(i, 2.3); y = en(u, 'y'); }
      else { u = f; const h = Math.sqrt((i + .5) / n), t = i * 2.39996, cx0 = (en(u, 'x0') + en(u, 'x1')) / 2, cz0 = (en(u, 'z0') + en(u, 'z1')) / 2; x = cx0 + h * Math.cos(t) * ((en(u, 'x1') - en(u, 'x0')) / 2 - e) * 1.05; z = cz0 + h * Math.sin(t) * ((en(u, 'z1') - en(u, 'z0')) / 2 - e) * 1.05; y = en(u, 'y') + copete * (1 - h) * azar(i, 5.9) ** .4; }
      M.userData.poner(i, x, y, z, e, azar(i, 4.1) * 6, azar(i, 5.3) * 6, azar(i, 6.7) * 6); M.userData.color(i, tono(color, i));
    } M.userData.listo();
  } };
  return g;
}
// un resorte con el eje en x, de x = 0 a L; poner(L) lo comprime sin deformar el alambre más de lo que se nota
export function resorte(L, R, r, n = 7) { const p = []; for (let i = 0; i <= n * 16; i++) { const a = i / 16 * 2 * Math.PI; p.push(new T.Vector3(L * i / n / 16, R * Math.cos(a), R * Math.sin(a))); } const m = malla(new T.TubeGeometry(new T.CatmullRomCurve3(p), n * 26, r, 8), MM.resorte); m.userData.largo = l => { m.scale.x = l / L; }; return m; }
// una rueda dentada con el eje en z
export function engranaje(re, rp, n, w, mat, ri = re * .3) { const P = []; for (let i = 0; i < n; i++) [[rp, 0], [rp, .28], [re, .4], [re, .72], [rp, .84]].forEach(([r, f]) => { const a = (i + f) / n * 2 * Math.PI; P.push([r * Math.cos(a), r * Math.sin(a)]); }); const g = prisma(P, -w / 2, w / 2, mat, [[0, 0, ri]]); return g; }
// un punto sobre el tramo de encima de una transmisión por correas, para su rótulo
export function enCorrea([x1, y1], r1, [x2, y2], r2, f = .5) { const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), s = dx > 0 ? 1 : -1, r = (r1 + (r2 - r1) * f) * s; return [x1 + dx * f - dy / L * r, y1 + dy * f + dx / L * r]; }
