/* Medidas del secador rotatorio de cascada D-501, en milímetros. El piso va en z = 0; el eje del tambor corre a lo largo
   de x y baja hacia la descarga; el corte es el plano y = 0; +y es el lado del lector. Las cotas «s» van a lo largo del
   eje del tambor, desde la boca de la entrada. El cuerpo está interrumpido en tres lugares: `s` es la cota dibujada. */
const PI = Math.PI, D2R = PI / 180;
export const SR = {
  AZ: 64, EL: 25,
  tambor: { R: 1600, t: 45, ZA: 4000, pend: 0.009 },
  // el cuerpo dibujado: la boca, la ventana de las espirales, el tramo de la llanta y la corona, la ventana, el tramo de
  // la segunda llanta y el de la salida, con tres interrupciones entre ellos
  s: { boca: -100, win0: 260, r1a: 2250, r1b: 2430, winA: 5700, r2a: 8700, r2b: 8940, winB: 12250, r3a: 13730, r3b: 13880, fin: 14560 },
  esp: { h: 250, n: 9, largo: 1000, giro: 48 * D2R, s0: 60 },
  lev: { h: 320, t: 26, lip: 170, paso: 15 * D2R, L: 1200 },
  carga: { mitad: 0.7, centro: 1.5 * PI - 36 * D2R },     // media abertura del segmento (7 % de la sección) y su centro
  psi: { humeda: 50 * D2R, seca: 40 * D2R },
  llantas: { s: [3200, 12900], r: 1825, w: 340, rRef: 1660, wRef: 1000 },
  rod: { r: 400, w: 420, ang: 30 * D2R, eje: 90, chum: 420 },
  corona: { s: 5230, r: 2150, w: 240, z: 96 },
  pinon: { r: 330, ang: 47 * D2R, z: 15 },
  cabeza: { x0: -1950, x1: -330, y: 1900, z0: 2050, z1: 6000, collar: 1790 },
  conducto: { a: 350, ang: 60 * D2R, xf: 270, zf: 3420, zt: 7650 },
  horno: { y: 4000, z: 1900, ri: 1150, ro: 1400, x0: -2700, xw: -1350, xw1: 2650, x1: 2900, llama: 3000 },
  ducto: { r: 850, xc: -4330, bend: 1480 },
  caja: { x0: 14900, x1: 16150, y: 1900, z1: 5950, zq: 3300, zb: 1100, yb: 270 },
  transp: { x0: 14450, x1: 19000, w: 260, z0: 620, z1: 1100 },
  ciclon: { x: 17620, y: 0, R: 930, zT: 9200, hc: 2790, hk: 4650, rB: 350, De: 695, a: 1390, b: 700, S: 0 },
  gasd: { r: 560, y: 580, x: 15500, z: 8505, bend: 860 },
  vent: { x: 19700, y: 6450, z: 1450, w: 900, r0: 720, r1: 1130 },
  rec: { r: 420, y: 6450, z: 760, xin: -2050, bend: 760 },
  persona: { x: 9100, y: 3500, rumbo: 200 },
};
export const Ri = SR.tambor.R - SR.tambor.t;
export const area = (p) => { let s = 0; for (let i = 0; i < p.length; i++) { const [a, b] = p[i], [c, d] = p[(i + 1) % p.length]; s += a * d - c * b; } return Math.abs(s) / 2; };
// la parte de un polígono que cumple n·p <= c
export function clip(poly, n, c) {
  const out = [], v = (p) => n[0] * p[0] + n[1] * p[1] - c;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length], a = v(p), b = v(q);
    if (a <= 0) out.push(p);
    if ((a < 0 && b > 0) || (a > 0 && b < 0)) { const t = a / (a - b); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  }
  return out;
}
const e = (f) => [Math.cos(f), Math.sin(f)];
// el lado que va adelante: el tambor gira de modo que la pared de atrás (y < 0) sube, y f va de 270° a 180° y a 90°
const lead = (f) => [Math.sin(f), -Math.cos(f)];
const pt = (r, f, l) => [r * e(f)[0] + l * lead(f)[0], r * e(f)[1] + l * lead(f)[1]];
// la sección de un levantador: radial, o doblado en el borde, con un labio de `lip` grados (45 o 90) hacia donde gira
const dirLip = (f, b) => { const u = e(f), v = lead(f), c = Math.cos(b * D2R), q = Math.sin(b * D2R); return [-u[0] * c + v[0] * q, -u[1] * c + v[1] * q]; };
const codo = (lip) => Ri - SR.lev.h + (lip ? SR.lev.lip * Math.cos(lip * D2R) : 0);     // el radio donde se dobla
export function borde(f, lip) { const { t, lip: L } = SR.lev, p = pt(codo(lip), f, t / 2); if (!lip) return p; const d = dirLip(f, lip); return [p[0] + d[0] * L, p[1] + d[1] * L]; }
export function levantador(f, lip) {
  const { t, lip: L } = SR.lev, r1 = Ri + 6, a = t / 2, rk = codo(lip);
  if (!lip) return [pt(r1, f, -a), pt(rk, f, -a), pt(rk, f, a), pt(r1, f, a)];
  const d = dirLip(f, lip), b = lip * D2R, m = t * Math.tan(b / 2);          // el inglete del doblez
  const o = pt(rk - m / 2, f, -a), i = pt(rk + m / 2, f, a), n = [lead(f)[0] * Math.cos(b) + e(f)[0] * Math.sin(b), lead(f)[1] * Math.cos(b) + e(f)[1] * Math.sin(b)];
  const q = (l, w) => [pt(rk, f, 0)[0] + d[0] * l + n[0] * w, pt(rk, f, 0)[1] + d[1] * l + n[1] * w];
  return [pt(r1, f, -a), o, q(L, -a), q(L, a), i, pt(r1, f, a)];
}
// lo que lleva un levantador: lo que queda por debajo de la superficie que pasa por el borde y sube hacia la pared con el
// ángulo de reposo psi, entre este levantador y el que va adelante
export function lleva(f, lip, psi) {
  const { t } = SR.lev, a = t / 2, w = SR.lev.paso - 1.5 * D2R, r0 = lip === 90 ? codo(lip) + t / 2 : Ri - SR.lev.h, S = borde(f, lip);
  const Q = [pt(lip ? codo(lip) : r0, f, a)], n = 10;
  if (lip) Q.push(S);
  const fS = lip ? Math.atan2(S[1], S[0]) : f;
  for (let i = 1; i <= n; i++) { const g = f - w * (i / n), p = [r0 * Math.cos(g), r0 * Math.sin(g)]; const ds = Math.atan2(Math.sin(f - fS), Math.cos(f - fS)); if (!lip || f - g > ds + 0.01) Q.push(p); }
  for (let i = 0; i <= n; i++) { const g = f - w + w * (i / n); Q.push(i === n ? pt(Ri, f, a) : [Ri * Math.cos(g), Ri * Math.sin(g)]); }
  // por debajo de la recta que pasa por el borde con dirección (−cos ψ, sin ψ): normal (sin ψ, cos ψ)
  const N = [Math.sin(psi), Math.cos(psi)], out = clip(Q, N, N[0] * S[0] + N[1] * S[1] + 0.5);
  return out.length > 2 && area(out) > 3500 ? out : null;
}
// la carga del fondo: un segmento de círculo corrido hacia el lado que sube
export const CARGA = { d: Ri * Math.cos(SR.carga.mitad), n: e(SR.carga.centro) };
export function carga(r = Ri - 2, n = 28) {
  const { mitad, centro } = SR.carga, out = [];
  for (let i = 0; i <= n; i++) { const f = centro - mitad + (2 * mitad * i) / n; out.push([r * Math.cos(f), r * Math.sin(f)]); }
  return out;
}
// las semillas al azar, siempre iguales
export function azar(seed) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/* la cortina: los trozos que caen del borde de un levantador que está en f. Sale lo que el levantador pierde entre f y
   medio paso más arriba. Cada trozo: [y, z, caída] en la sección. zmin(y) es dónde termina de caer. */
export function cae(f, lip, psi, rnd, porArea) {
  const A0 = lleva(f, lip, psi), A1 = lleva(f - SR.lev.paso * 0.9, lip, psi);
  const dA = Math.max(0, (A0 ? area(A0) : 0) - (A1 ? area(A1) : 0));
  if (!A0 || !dA) return [];
  const tip = borde(f, lip);
  const n = Math.round(dA * porArea), out = [];
  for (let i = 0; i < n; i++) {
    const y = tip[0] + rnd() * 70, zf = piso(y);
    // la densidad baja con la velocidad de la caída: el lugar sale de la raíz
    const u = rnd(), z = tip[1] - 40 - (tip[1] - 40 - zf) * Math.pow(u, 1.35);
    if (z > zf + 30) out.push([y, z, tip[1] - z]);
  }
  return out;
}
// dónde termina la caída: la superficie de la carga o la pared
export function piso(y) {
  const wall = -Math.sqrt(Math.max(0, Ri * Ri - y * y));
  const { d, n } = CARGA; // n·p = d
  const zc = (d - n[0] * y) / n[1];
  return Math.max(wall, zc > 0 ? wall : zc);
}
