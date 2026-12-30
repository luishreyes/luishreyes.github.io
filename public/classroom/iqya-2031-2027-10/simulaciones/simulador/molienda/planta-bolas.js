/* El molino de bolas: el tambor con sus levantadores y su carga, que sale de la simulación de elementos discretos con la
   fracción de la velocidad crítica y el llenado del estado. Atrás gira en un muñón y lo mueve la corona; adelante se apoya
   en una llanta con dos rodillos, y la tapa es de vidrio. Gira a su velocidad real. */
import { T, MAT, caja, cil, barra, malla, granos, azar } from '../piezas3d.js';
import { MM, taller, prisma, cz, cx, tz, pernos, vuelta, plinto, engranaje, rMotor, motorZ, tolva, banda, monton, lleno, geoMat, matGrano, tono, lluvia, px, entre, colorDe, rotulosDe, leyendaDe, nombresDe, tam } from './piezas.js';
import { MillAnim } from './anima.js';
import Modelo from './modelo.js';
const XL = window.XL, { un, num, NB } = XL, K = 1 / 92, PI = Math.PI, NL = 14;
// tablas para no calcular en cada cuadro: el descuadre de cada bola en su capa y 32 giros del mineral
const AZ = Float32Array.from({ length: 4096 }, (_, i) => azar(i, 3.3) - .5), GI = Array.from({ length: 32 }, (_, i) => new T.Matrix4().makeRotationFromEuler(new T.Euler(6.3 * azar(i, 1.7), 6.3 * azar(i, 2.9), 0)).elements);
// el tambor puede ser el de otro equipo escogido: la escena del molino de bolas lo calcula con la misma corriente
let mem = [null, null]; const con = R => { if (R.ball) return R; if (mem[0] !== R) mem = [R, Modelo.calcular({ ...R.s, mill: 'bolas' })]; return mem[1]; };
// el radio del dibujo crece con el diámetro, menos que el real; el largo guarda la razón L/D entre 0,4 y 2,2
const radio = b => 150 * Math.pow(b.D / 3, .6), largo = b => 2 * radio(b) * entre(b.LD || 1, .4, 2.2);
export const firma = R0 => { const R = con(R0), b = R.ball; return [b.D, (largo(b) / radio(b)).toFixed(1), R.motor, R.mat.id].join(); };

/* ════ La carga: una sola simulación, con los últimos cuadros guardados para que cada capa del fondo lleve el suyo. Las bolas
   miden en promedio 4,1 cm en un tambor de 2 m, la bola de reposición de la etapa 3 del libro ════ */
const HI = 40, BOLA = .0205, sim = { a: null, H: [], i: 0, J: 0 };
function guardar() {
  const a = sim.a, P = a.P, n = P.length, g = a.geo, c = 2.3 * g.rb, m = Math.ceil(2 * g.R / c) + 6, oc = guardar.oc && guardar.oc.length === m * m ? guardar.oc.fill(0) : (guardar.oc = new Uint8Array(m * m)), q = sim.H[sim.i = (sim.i + 1) % HI] || (sim.H[sim.i] = { n: 0, x: new Float32Array(1700), y: new Float32Array(1700), r: new Float32Array(1700), s: new Uint8Array(1700) }); q.n = Math.min(n, 1700);
  const X = p => Math.floor((p.x - g.cx + g.R) / c) + 2, Y = p => Math.floor((p.y - g.cy + g.R) / c) + 2; for (let i = 0; i < q.n; i++) oc[Y(P[i]) * m + X(P[i])] = 1;
  // la de encima: la que tiene un hueco arriba o a un lado de arriba
  for (let i = 0; i < q.n; i++) { const p = P[i], k = Y(p) * m + X(p); q.x[i] = (p.x - g.cx) / g.R; q.y[i] = -(p.y - g.cy) / g.R; q.r[i] = (p.k === 'ore' ? -1 : 1) * p.r / g.R; q.s[i] = oc[k - m] && oc[k - 2 * m] && oc[k - m - 1] && oc[k - m + 1] ? 0 : 1; }
}
// el llenado cambia sin volver a empezar: entran o salen bolas
function llenar(J) {
  const a = sim.a, g = a.geo; if (sim.J === J) return; sim.J = J; a.prm.J = J; const nb = Math.round(.8 * J / 100 * PI * g.R * g.R / (PI * g.rb * g.rb)); g.nOre = Math.round(nb * .15); let hay = a.P.reduce((n, p) => n + (p.k === 'ball'), 0);
  for (let i = a.P.length - 1; i >= 0 && hay > nb; i--) if (a.P[i].k === 'ball' && Math.random() < .5) { a.P.splice(i, 1); hay--; }
  const c = 2.5 * g.rb, m = Math.ceil(2 * g.R / c) + 4, oc = new Uint8Array(m * m), k = (x, y) => Math.floor((y - g.cy + g.R) / c + 2) * m + Math.floor((x - g.cx + g.R) / c + 2); a.P.forEach(p => { oc[k(p.x, p.y)] = 1; });
  for (let t = 0; t < 9000 && hay < nb; t++) { const u = Math.random() * 2 * PI, r = Math.sqrt(Math.random()) * (g.R * .93 - g.rb), x = g.cx + r * Math.cos(u), y = g.cy + r * Math.sin(u), q = k(x, y); if (oc[q]) continue; oc[q] = 1; a.P.push({ x, y, vx: 0, vy: 0, r: g.rb * (.8 + .4 * Math.random()), m: 1, k: 'ball', life: 0, hit: 0, cr: 0, sq: 0, jit: null }); hay++; }
}
function correr(n) { for (; n > 0; n--) { sim.a.step(1 / 60); guardar(); } }
// al cambiar la velocidad o el llenado, la carga llega a su régimen en unos 80 pasos: se adelantan sin detener la página
let deuda = 0; const quieto = matchMedia('(prefers-reduced-motion: reduce)'), saldar = ms => { for (const t = performance.now(); deuda > 0 && performance.now() - t < ms; deuda--) correr(1); };
export function armar(R0, st) {
  const R = con(R0), b = R.ball, Q = taller(K), P = Q.parte, geo = geoMat(R.mat.id), mg = matGrano(), r = radio(b), L = largo(b), z0 = -L / 2, z1 = L / 2, yc = 1.42 * r + 22, f = r / 150;
  /* el tambor, abierto por la tapa de vidrio: el casco, el blindaje y los levantadores */
  const tam0 = new T.Group(); tam0.position.y = yc; P('tambor', tam0); const tubo = (ra, m, s) => { const q = malla(new T.CylinderGeometry(ra, ra, L, 84, 1, true), m, 0, 0, 0, s); q.rotation.x = PI / 2; return q; }; const cas = MM.pintura.clone(); cas.side = T.DoubleSide;
  tam0.add(tubo(1.055 * r, cas, true), tubo(r, MM.interior, false), tz([[r, z1 - 3], [1.13 * r, z1 - 3], [1.13 * r, z1 + 3], [r, z1 + 3], [r, z1 - 3]], MM.desgaste), tz([[1.055 * r, z0 + 5], [1.13 * r, z0 + 5], [1.13 * r, z0 - 4], [.4 * r, z0 - .3 * r], [.4 * r, z0 - .85 * r], [.33 * r, z0 - .85 * r], [.33 * r, z0 - .28 * r], [r * .98, z0 + 1]], MM.pintura), tz([[.33 * r, z0 + 1.5], [r, z0 + 1.5]], MM.interior));
  tam0.add(pernos(vuelta(28, 1.09 * r), z1 + 3.8, 2.2 * f + .6)); const lev = granos(NL, new T.BoxGeometry(.055 * r, .07 * r, L - 2), MM.desgaste); for (let i = 0; i < NL; i++) { const a = i / NL * 2 * PI; lev.userData.poner(i, .974 * r * Math.cos(a), .974 * r * Math.sin(a), 0, 1, 0, 0, a); } lev.userData.listo(); tam0.add(lev); const lp = granos(NL * 3, new T.CylinderGeometry(.02 * r, .02 * r, .02 * r, 8), MAT.oscuro); for (let i = 0; i < NL * 3; i++) { const a = Math.floor(i / 3) / NL * 2 * PI + .224; lp.userData.poner(i, 1.06 * r * Math.cos(a), 1.06 * r * Math.sin(a), L * (i % 3 - 1) * .24, 1, 0, 0, a - PI / 2); } lp.userData.listo(); tam0.add(lp);
  const tapa = cz(r, 1.2, MM.puerta, 0, 0, z1 + 1, 72); tapa.renderOrder = 6; tam0.add(tapa, tz([[.1 * r, z1 - 1], [.19 * r, z1 - 1], [.19 * r, z1 + 4], [.1 * r, z1 + 4], [.1 * r, z1 - 1]], MM.desgaste), pernos(vuelta(8, .145 * r), z1 + 4.6, 2.2 * f)); for (let i = 0; i < 4; i++) { const a = i / 4 * 2 * PI + .22, q = caja(.83 * r, .035 * r, 3, MM.desgaste, .59 * r * Math.cos(a), .59 * r * Math.sin(a), z1 + 2); q.rotation.z = a; tam0.add(q); }
  tam0.add(caja(.05 * r, .05 * r, 1.4, MAT.amarillo, 1.09 * r, 0, z1 + 4.4));
  /* la llanta de adelante con sus dos rodillos */
  const wl = 26 * f, zl = z1 - Math.min(.34 * L, .3 * r) - wl / 2, rl = 1.17 * r, rr = .17 * r; tam0.add(tz([[1.05 * r, -wl / 2], [rl, -wl / 2], [rl, wl / 2], [1.05 * r, wl / 2]], MM.filo, 0, 0, zl)); const rod = [-1, 1].map(s => { const g = new T.Group(), a = .62; g.position.set(s * (rl + rr) * Math.sin(a), yc - (rl + rr) * Math.cos(a), zl); g.add(cz(rr, wl * 1.15, MM.desgaste, 0, 0, 0, 40), cz(rr * .4, wl * 2.4, MAT.acero, 0, 0, 0, 24), caja(rr * .5, rr * .16, .8, MAT.amarillo, rr * .68, 0, wl * .58)); P('apoyos', g); [-1, 1].forEach(k => P('apoyos', prisma([[-rr * .8, -g.position.y + 14], [rr * .8, -g.position.y + 14], [rr * .62, rr * .5], [-rr * .62, rr * .5]].map(([x, y]) => [x + g.position.x, y + g.position.y]), zl + k * wl * .95 - 4 * f, zl + k * wl * .95 + 4 * f, MM.fundido, [], .8))); return g; }); P('apoyos', plinto(-1.15 * r, 1.15 * r, zl - wl * 1.35, zl + wl * 1.35, 14));
  /* el muñón de atrás en su chumacera, sobre un pilar */
  const zm = z0 - .62 * r; P('apoyos', caja(1.3 * r, yc - .62 * r, .34 * r, MAT.concreto, 0, (yc - .62 * r) / 2, zm), prisma([[-.62 * r, yc - .62 * r], [.62 * r, yc - .62 * r], [.62 * r, yc - .5 * r], [.5 * r, yc - .1 * r], ...Array.from({ length: 13 }, (_, i) => [.5 * r * Math.cos(PI * i / 12), yc + .5 * r * Math.sin(PI * i / 12)]), [-.5 * r, yc - .1 * r], [-.62 * r, yc - .5 * r]], zm - .13 * r, zm + .13 * r, MM.fundido, [[0, yc, .405 * r]], 1));
  /* la corona, el piñón, el reductor y el motor */
  const wc = 24 * f, zc = z0 + wc / 2 + 8 * f, co = engranaje(1.27 * r, 1.22 * r, 96, wc, MM.desgaste, 1.05 * r); co.position.z += zc; tam0.add(co); const rp = .2 * r, ap = -.62, dp = 1.245 * r + rp, xp = dp * Math.cos(ap), yp = yc + dp * Math.sin(ap), pi0 = new T.Group(); pi0.position.set(xp, yp, 0); const pn = engranaje(rp * 1.12, rp * .88, 15, wc * 1.1, MM.fundido, rp * .2); pn.position.z += zc; const zr = zc - wc - 34 * f - 16; pi0.add(pn, cz(rp * .36, zc + wc - zr, MAT.acero, 0, 0, (zc + wc + zr) / 2, 24)); P('corona', pi0);
  const rm = Math.min(40, rMotor(R.motor) * 1.15), lr = 38 + rm * .4; P('corona', caja(rm * 2.3, rm * 2.2 + 14, lr, MM.pinturaOsc, xp, yp, zr - lr / 2), cz(rp * .5, lr + 6, MM.fundido, xp, yp, zr - lr / 2, 28)); const mo = motorZ(xp, yp, 0, rm, 1); mo.position.z = zr - lr - rm * .9 - mo.userData.l / 2; P('motor', mo); const hp = yp - rm * 1.13; P('apoyos', plinto(xp - rm * 1.35, xp + rm * 1.35, mo.position.z - rm * 1.7, zr + 4, hp), caja(rp * 1.4, yp - rp * .4, 14, MM.fundido, xp, (yp - rp * .4) / 2, zc + wc * 1.05 + 5));
  /* la alimentación: la tolva de atrás y el tubo que entra al muñón */
  const za = z0 - 1.02 * r, rt = .17 * r, yt = yc + 1.36 * r, g0 = { x0: -rt, x1: rt, z0: za - rt, z1: za + rt }, gA = { x0: -.62 * r, x1: .62 * r, z0: za - .5 * r, z1: za + .5 * r, y: yt + .5 * r }; P('tolva', tolva({ ...g0, y: yt }, gA, { vidrio: 1, g: 2.6 * f }), cil(rt, yt - yc + .1 * r, MAT.acero, 0, (yt + yc - .1 * r) / 2, za, 28), cz(rt * 1.05, .46 * r, MAT.acero, 0, yc, za + .2 * r, 28));
  [-1, 1].forEach(s => [-1, 1].forEach(k => P('tolva', barra([s * .64 * r, 0, za + k * .52 * r - .1 * r], [s * .6 * r, yt + .46 * r, za + k * .48 * r], 7 * f, MM.pintura)))); [.5, 1.35].forEach(u => [-1, 1].forEach(s => P('tolva', barra([s * .63 * r, yc + (u - 1) * r, za - .58 * r], [s * .63 * r, yc + (u - 1) * r, za + .42 * r], 5 * f, MM.pintura)))); P('tolva', barra([-.63 * r, yc + .35 * r, za - .58 * r], [.63 * r, yc + .35 * r, za - .58 * r], 5 * f, MM.pintura));
  const he = lleno(240, geo, mg, { ...g0, y: yt }, gA, .72, .16 * r); P('tolva', he);
  /* la descarga: los finos salen por el borde de la tapa y caen a la banda */
  const zb = z1 + 20 * f + 6, xb = -1.95 * r, bd = banda({ eje: 'x', a: .75 * r, b: xb, x: zb, y: .2 * r + 12, w: .26 * r, r: .03 * r + 1.6, n: 260, geo, mat: mg }), mt = monton(300, geo, mg, { x: xb - .26 * r, z: zb, rx: .36 * r, rz: .32 * r, y: 0, h: .24 * r, max: 3 }), ll = lluvia(130, geo, mg), fin = lluvia(26, geo, mg); P('producto', bd, mt, ll, fin); [-1, 1].forEach(s => P('producto', prisma([[s * .78 * r, .24 * r + 14], [s * .8 * r, .24 * r + 14], [s * .74 * r, yc - 1.02 * r], [s * .72 * r, yc - 1.02 * r]], zb - .13 * r, zb + .13 * r, MM.puerta)));
  /* las bolas y el mineral, por capas */
  const rb = r * BOLA, esf = d => { const g = new T.IcosahedronGeometry(1, d); g.setAttribute('normal', g.attributes.position.clone()); return g; }, M1 = granos(1700, esf(1), MM.bola), M2 = granos(15000, esf(0), MM.bola), M3 = granos(5200, esf(0), new T.MeshStandardMaterial({ color: 0xffffff, roughness: .8, metalness: 0 })), Z = []; { let z = z1 - rb * 1.2, d = 2 * rb; for (let l = 0; z > z0 + 3 && l < 26; l++) { Z.push([z, d / 2 / rb]); if (l > 6) d *= 1.17; z -= d; } } [M1, M2, M3].forEach(m => { m.frustumCulled = false; P('carga', m); }); M2.castShadow = M3.castShadow = false;
  if (!sim.a) { const a = sim.a = new MillAnim({ getContext: () => null }); a.resize = function () { this.W = 900; this.H = 490; }; a.configure(R, { J: st.J }); const g = a.geo; g.rb = BOLA * g.R; g.cs = 2.5 * g.rb; g.gnx = Math.ceil(2 * g.R / g.cs) + 3; a.P = []; llenar(b.J); sim.phi = b.phi; correr(220); }
  M3.userData.color(0, [255, 255, 255]); let C = null, PC = null; const paleta = () => { const c = new T.Color(); PC = Array.from({ length: 144 }, (_, i) => { const v = tono(C((i >> 4) / 8), i); c.setRGB(v[0] / 255, v[1] / 255, v[2] / 255, T.SRGBColorSpace); return [c.r, c.g, c.b]; }); };
  const A = { G: Q.G, Q, r, L, p: { ent: { en: Q.en(-.4 * r, yt + .4 * r, za + .3 * r), lado: 'i', corre: .6 }, sal: { en: Q.en(-1.35 * r, .2 * r + 14, zb), lado: 'i', corre: .5 }, cam: { en: Q.en(-.42 * r, yc - .5 * r, z1), lado: 'i', corre: 1.4 * f + .2 }, mot: { en: Q.en(xp + rm, yp + rm, mo.position.z + rm), lado: 'd', corre: .3 }, motA: { en: Q.en(xp + rm * .3, yp + rm * .9, mo.position.z - mo.userData.l / 2), lado: 'd', corre: .4 }, camA: { en: Q.en(.3 * r, yc + .98 * r, z1), lado: 'i', corre: .8 }, boca: { en: Q.en(.3 * r, yc - .1 * r, z1), lado: 'd', corre: 1.4 * f + .1 }, cap: { en: Q.en(.55 * r, yt + .4 * r, za + .4 * r), lado: 'd', corre: .5 }, tra: { en: Q.en(xp + rp, yp - rp * .3, zc), lado: 'b', corre: .9 }, giro: { en: Q.en(1.12 * r * Math.cos(.42), yc + 1.12 * r * Math.sin(.42), z1), lado: 'd', corre: .5 }, carga: { en: Q.en(.35 * r, yc - .8 * r, z1), lado: 'd', corre: 1.3 * f + .1 }, largo: { en: Q.en(-1.0 * r, yc + .5 * r, 0), lado: 'i', corre: .5 } } };
  const pinta = () => {
    const E1 = M1.instanceMatrix.array, E2 = M2.instanceMatrix.array, E3 = M3.instanceMatrix.array, F3 = M3.instanceColor.array; let k1 = 0, k2 = 0, k3 = 0; const pon = (E, k, x, y, z, s, e) => { k *= 16; E[k] = E[k + 5] = s; E[k + 10] = s * e; E[k + 12] = x; E[k + 13] = y; E[k + 14] = z; E[k + 15] = 1; };
    Z.forEach(([z, e], l) => { const q = sim.H[(sim.i - l + HI * 2) % HI] || sim.H[sim.i]; for (let i = 0; i < q.n; i++) { if (l > 2 && !q.s[i]) continue; const s = q.r[i], x = q.x[i] * r, y = yc + q.y[i] * r, zz = z + AZ[(i * 7 + l * 619) & 4095] * rb * (l ? 1.1 : .6); if (s > 0) { if (l === 0) pon(E1, k1++, x, y, zz, s * r, 1); else if (k2 < 15000) pon(E2, k2++, x, y, zz, s * r, e); } else if (k3 < 5200) { const o = k3 * 16, t = -s * r * 1.5, g = GI[i & 31], c = PC[(entre(Math.round(16 * (.6 + s * r / rb)), 0, 8) << 4) + (i & 15)]; for (let j = 0; j < 12; j++) E3[o + j] = g[j] * t; E3[o + 12] = x; E3[o + 13] = y; E3[o + 14] = zz; E3[o + 15] = 1; F3[k3 * 3] = c[0]; F3[k3 * 3 + 1] = c[1]; F3[k3 * 3 + 2] = c[2]; k3++; } } });
    M1.count = k1; M2.count = k2; M3.count = k3; M1.instanceMatrix.needsUpdate = M2.instanceMatrix.needsUpdate = true; M3.userData.listo();
  };
  A.poner = (R0, st, q, e) => {
    const R = con(R0), b = R.ball, a = sim.a; C = colorDe(R, e); paleta(); a.prm.phi = b.phi / 100; a.speed = entre(b.N * 2 * PI / 60 / (a.prm.phi * Math.sqrt(1700 / (a.geo.R - a.geo.rb))), .5, 2); if (sim.J !== b.J || sim.phi !== b.phi) { llenar(b.J); sim.phi = b.phi; deuda = 80; } saldar(quieto.matches ? 900 : 16);
    const rf = entre(R.F80 / 2e4, .02 * r, .06 * r), rp = entre(R.P80 / 2e4, .0075 * r, .03 * r); he.userData.monton.poner({ r: rf, color: C(0) });
    const an = i => (1.3 + .4 * azar(i, 4.7)) * PI; ll.userData.lluvia.poner({ r: rp, color: C(1), v: 1.1, desde: i => [1.02 * r * Math.cos(an(i)), yc + 1.02 * r * Math.sin(an(i)), zb - 6 * f + 5 * f * azar(i, 7.3)], hasta: i => [.98 * r * Math.cos(an(i)), .2 * r + 14, zb + .16 * r * (azar(i, 7.3) - .5)] });
    fin.userData.lluvia.poner({ r: rp, color: C(1), v: 1, desde: i => [xb - 2, .2 * r + 12, zb + .16 * r * (azar(i, 5.9) - .5)], hasta: i => [xb - (.16 + .12 * azar(i, 2.7)) * r, .16 * r, zb + .16 * r * (azar(i, 5.9) - .5)] }); bd.userData.banda.poner({ r: rp, color: C(1), u0: .1, v: 22 }); mt.userData.monton.poner({ r: rp, color: C(1) }); A.gira(); pinta();
  };
  A.gira = () => { const a = sim.a.ang; tam0.rotation.z = -a; pi0.rotation.z = a * 96 / 15; rod.forEach(g => { g.rotation.z = a * rl / rr; }); };
  A.mover = dt => { if (dt > 0) { const t = performance.now(); sim.a.step(dt); guardar(); saldar(4 - performance.now() + t); } A.gira(); pinta(); [ll, fin].forEach(m => m.userData.lluvia.mover(dt)); bd.userData.banda.mover(dt); };
  return A;
}
export const alt = 'El molino de bolas en tres dimensiones, con la tapa de adelante de vidrio: el tambor con sus levantadores y la carga de bolas, la corona con su piñón, el motor, la tolva de alimentación y la banda del producto.';
export const focos = {
  todo: { dir: [-.5, .24, 1], margen: { x: 1.06, y: 1.04 } }, frente: { partes: ['tambor', 'apoyos'], dir: [-.3, .13, 1], margen: { x: 1.1, y: 1.14 }, alto: -.12 }, atras: { partes: ['motor', 'corona', 'tambor', 'apoyos'], dir: [1, .36, -.75], margen: { x: 1.1, y: 1.04 } }
};
export const escenas = { maquina: 'todo', seleccion: 'todo', bolas: 'frente', bond: 'frente', motor: 'atras', calor: 'todo' };
export const irA = { motor: 'motor', corona: 'motor', tambor: 'bolas', apoyos: 'maquina', tolva: 'seleccion', producto: 'calor' };
export function rotulos(f, R0, st, q, A, e) {
  const R = con(R0), b = R.ball, p = A.p, giro = { ...p.giro, t: 'Velocidad del tambor', v: un(b.N, 1, 'r/min') };
  if (e === 'bolas') return [giro, { ...p.boca, en: p.boca.en, t: b.reg, v: 'φ = ' + un(b.phi, 0, '%'), clase: b.phi >= 100 ? 'mal' : '' }, { ...p.carga, t: 'Carga de bolas', v: 'J = ' + un(b.J, 0, '%') }, { ...p.largo, t: 'Diámetro y largo', v: un(b.D, 1, 'm') + ' × ' + un(b.L, 2, 'm') }, { ...p.cam, t: 'Bolas', v: un(b.mb, b.mb < 10 ? 2 : 1, 't') }];
  if (e !== 'maquina') return rotulosDe(e, R, st, p);
  return [{ ...p.ent, t: 'Alimentación, F₈₀', v: tam(R.F80) }, giro, { ...p.cam, t: 'Carga de bolas', v: b.reg.toLowerCase() }, { ...p.sal, t: 'Producto, P₈₀', v: tam(R.P80) }];
}
// lo que el dibujo amplía o reduce: el mineral siempre; las bolas y el largo, según lo que pida el cálculo
export const leyenda = (R0, st, f, q, e) => {
  const b = con(R0).ball, v = b.bola ? 1000 * BOLA * b.D / b.bola : 1, am = ['mineral'], re = []; if (v > 1.3) am.push('bolas'); if (v < .77) re.push('bolas'); if (b.LD < .4) am.push('largo'); if (b.LD > 2.2) re.push('largo');
  const di = (l, w) => l.length ? '; ' + l.join(', ').replace(/, (\w+)$/, ' y $1') + ' ' + w + (l.length > 1 ? 'os' : l[0] === 'bolas' ? 'as' : 'o') : ''; return leyendaDe(e, 'Tambor a su velocidad real' + di(am, 'ampliad') + di(re, 'reducid'));
};
const N0 = f => (R, ...x) => f(con(R), ...x);
export const nombres = {
  motor: N0(nombresDe.motor), tolva: N0(nombresDe.tolva), producto: N0(nombresDe.producto), tambor: N0(R => ['Tambor', un(R.ball.D, 1, 'm') + ' de diámetro y ' + un(R.ball.L, 2, 'm') + ' de largo, a ' + un(R.ball.N, 1, 'r/min')]), corona: () => ['Corona, piñón y reductor', 'Llevan la potencia del motor al tambor'],
  apoyos: () => ['Apoyos', 'Adelante, una llanta sobre dos rodillos; atrás, el muñón en su chumacera'], carga: N0(R => ['Carga', 'Bolas de acero, ' + un(R.ball.J, 0, '%') + ' del volumen'])
};
