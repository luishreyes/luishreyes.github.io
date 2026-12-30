/* La instalación de bombeo de las Bombas: el nivel de cada tanque sale del estado, con una escala que se comprime hacia
   arriba; el color del líquido es su presión, de la succión a la descarga. */
import { T, rampa, degradado } from '../piezas3d.js';
import { armarLinea, accesorio, sobre } from '../bombeo.js';
const XL = window.XL, { num, un, NB } = XL;
const RP = [[0, [255, 138, 92]], [.14, [47, 107, 216]], [.45, [104, 172, 240]], [1, [222, 243, 255]]], col = rampa(RP);
const Y = z => .92 * Math.asinh(z / 2.4), entre = (x, a, b) => Math.max(a, Math.min(b, x));
const lado = R => R.arr === 'una' ? 1 : 2;
export const firma = R => [R.s.zs.toFixed(2), R.s.zd.toFixed(1), R.arr, R.cas.id, R.s.P1 !== 0, R.s.P2 !== 0, R.motor].join();
export function armar(R) {
  const lam = R.cas.lam, A = armarLinea({ Y, z1: R.s.zs, z2: R.s.zd, tapa1: R.s.P1 !== 0, tapa2: R.s.P2 !== 0, xS: 2.5, xD: 2.7 + .9 * lam, rs: .1 * Math.sqrt(lam), rd: .085 * Math.sqrt(lam), sc: .46 * Math.pow(lam, .6), n: lado(R), arr: R.arr, rm: .72 * Math.pow(R.motor / 3, .16) });
  // la válvula de regulación, la retención y los manómetros de las bridas
  const u = (A.yT - A.pd[0][1]) > 1.9 ? .5 : .32, d0 = A.pd[0], v = [d0[0], d0[1] + Math.min(1.6, (A.yT - d0[1]) * .7), A.zd], c = [d0[0], d0[1] + Math.min(.62, (A.yT - d0[1]) * .3), A.zd]; if (A.ramaD) { v[1] += .35; c[1] = v[1] + .7; }
  const alta = A.yT - d0[1] > 1.25; A.pv = alta ? v : [A.xs + 1.3, A.yT, A.zd]; A.pc = alta ? c : [A.xs + .7, A.yT, A.zd]; A.dv = alta ? [0, 1, 0] : [1, 0, 0];
  const ch = accesorio('check', A.pc, A.dv, .085 * Math.sqrt(lam)); ch.userData.parte = 'descarga'; A.G.add(ch); A.valv = null; A.ponerValvula = ab => { if (A.valv) A.G.remove(A.valv); A.valv = accesorio('globe', A.pv, A.dv, .085 * Math.sqrt(lam), ab); A.valv.userData.parte = 'valvula'; A.G.add(A.valv); };
  const s = A.bombas[0].en(A.bombas[0].succion); A.ms = A.manometro([s[0] - .32, s[1], s[2]], 'succion'); A.pms = [s[0] - .32, s[1] + .34, s[2]]; const D = A.bombas.at(-1).en(A.bombas.at(-1).descarga); A.md = A.manometro([D[0] - .0, D[1] + .02, D[2] + .1], 'descarga'); A.pmd = [D[0], D[1] + .36, D[2]]; A.ab = null;
  A.poner = (R, s0, q0, e) => {
    // de frente al ojo, el manómetro de la succión estorba: en esas dos escenas no va
    A.ms.parent.visible = escenas[e] !== 'ojo';
    const p0 = R.press, pts = p0 && p0.pts || [], hm = Math.max(R.op ? R.op.H : R.sys.Hst, 1), Q = R.op ? R.op.Q : 0, vs = p0 ? p0.vs : 0, pa = z => col(entre(z, 0, 1));
    // la presión de cada zona, de la presión de vapor (0) a la de la descarga (1)
    const T0 = R.npsha, tot = T0 + hm, c = h => pa(.14 + .86 * h / tot - (R.npsha < R.npsh3 ? .14 : 0)), cS = c(Math.max(0, R.npsha)), cE = c(Math.max(0, R.npsha - (R.npshi || 0) - (R.npsha < R.npsh3 ? 1 : 0))), cD = c(tot);
    A.succion.userData.tuberia.poner({ color: cS }); if (A.ramaS) A.ramaS.userData.tuberia.poner({ color: cS }); [A.descarga, A.ramaD].forEach(t => t && t.userData.tuberia.poner({ color: cD })); if (A.puente) A.puente.userData.tuberia.poner({ color: c(T0 + hm / 2) });
    const f = R.fl.color ? new T.Color(R.fl.color) : new T.Color(0x3f86d1), cf = [f.r, f.g, f.b].map(v => Math.pow(v, 1 / 2.2) * 255); A.t1.poner({ nivel: A.n1, color: cf }); A.t2.poner({ nivel: A.n2, color: cf });
    const cav = R.npsha < R.npsh3 ? 1 : R.npsha < 1.3 * R.npsh3 ? .35 : 0, w = R.N * 2 * Math.PI / 60 / 60, rel = R.D / R.Dmax;
    A.bombas.forEach((b, i) => { const h0 = R.arr === 'serie' && i ? hm / 2 : 0, h1 = R.arr === 'serie' ? hm / 2 : hm; b.poner({ rel, n: Q > 1e-6 ? 1 : 0, vel: .35 + .5 * entre(R.x || 0, 0, 1.6), giro: w, cav: i && h0 ? 0 : cav, colores: (r, vol) => r < .4 ? (i && h0 ? c(T0 + h0) : cE) : c(T0 + h0 + h1 * (vol ? 1 : .8 * (r / rel) ** 2)) }); });
    const v = vs * .5; A.correr(Q > 1e-6 ? entre(v, .12, 2.2) : 0, Q > 1e-6 ? entre(v * 1.4, .15, 2.6) : 0, 6);
    const hv = R.s.hv, ab = Math.round(entre(1 - hv / (hv + 6), .12, 1) * 20) / 20; if (ab !== A.ab) { A.ab = ab; A.ponerValvula(ab); }
    const pman = h => (h * R.rg / 1000 + (R.P.Pv - R.Patm)); A.pS = pman(R.npsha - (vs * vs) / 19.62); A.pD = A.pS + hm * R.rg / 1000; A.ms.rotation.z = -entre(A.pS / 200, -.5, .5) * 1.5 * Math.PI; A.md.rotation.z = -(entre(A.pD / Math.max(300, A.pD * 1.3), 0, 1) - .5) * 1.5 * Math.PI;
  };
  return A;
}
export const alt = 'La instalación de bombeo en tres dimensiones: el tanque de succión, la bomba con su motor, la válvula de regulación y el tanque de destino.';
const BOM = ['bomba', 'impulsor'];
export const focos = {
  todo: { dir: [-.42, .26, 1], margen: { x: 1.1, y: 1.1 } },
  bomba: { partes: ['bomba', 'impulsor', 'motor', 'succion'], dir: [-.62, .3, 1], margen: { x: 1.08, y: 1.18 } },
  ojo: { partes: BOM, dir: [-1, .22, .42], margen: { x: 1.3, y: 1.12 } },
  succion: { partes: ['tanque1', 'succion', 'motor', ...BOM], dir: [-.42, .22, 1], margen: { x: 1.12, y: 1.15 } },
  valvula: { partes: ['valvula', 'motor', 'descarga', ...BOM], dir: [-.4, .22, 1], margen: { x: 1.1, y: 1.1 } }
};
export const escenas = { instalacion: 'todo', impulsor: 'ojo', carta: 'bomba', regulacion: 'valvula', arreglos: 'todo', npsh: 'succion', cavitacion: 'ojo', viscoso: 'bomba', seleccion: 'bomba' };
export const irA = { tanque1: 'npsh', succion: 'npsh', impulsor: 'impulsor', bomba: 'carta', valvula: 'regulacion', motor: 'seleccion' };
const Hu = v => un(v, Math.abs(v) < 10 ? 2 : 1, 'm'), Qh = q => un(q * 3600, 1, 'm³/h'), kPa = v => num(v, Math.abs(v) < 100 ? 1 : 0) + NB + 'kPa';
export function rotulos(f, R, s, q, A) {
  const b = A.bombas[0], d = A.bombas.at(-1), Q = R.op ? R.op.Q : 0, H = R.op ? R.op.H : 0, e = [];
  const t1 = { en: [A.x1, A.t1.sup, 0], corre: .86, lado: 'i', t: 'Nivel de succión', v: (s.zs > 0 ? '+' : '') + un(s.zs, 1, 'm') }, t2 = { en: [A.x2, A.t2.sup, A.zd], corre: .8, lado: 'd', t: 'Nivel del destino', v: (s.zd > 0 ? '+' : '') + un(s.zd, 1, 'm') };
  const ms = { en: A.pms, corre: .16, lado: 'i', t: 'En la succión', v: kPa(A.pS) }, md = { en: A.pmd, corre: .18, lado: 'd', t: 'En la descarga', v: kPa(A.pD) }, va = { en: A.pv, corre: .45, lado: 'd', t: 'Válvula', v: s.hv > 0 ? 'quita ' + Hu(s.hv) : 'abierta' };
  const mo = { en: d.en([d.xm, .8, 0]), corre: 0, lado: 'a', t: 'Motor de ' + num(R.motor, R.motor < 10 ? 1 : 0) + NB + 'kW', v: un(R.Pshaft1, 2, 'kW') + ' al freno' };
  if (f === 'todo') { e.push(t1, t2, { en: [A.xs + (A.x2 - A.xs) * .45, A.yT, A.zd], lado: 'a', t: 'Caudal', v: Qh(Q) }, md); if (R.arr === 'una') e.push(va); }
  if (f === 'bomba') e.push(ms, md, mo, { en: b.en([.1, -1.3, 1.2]), corre: .1, lado: 'd', t: 'Impulsor', v: un(R.D * 1000, 0, 'mm') + ' a ' + num(R.N, 0) + NB + 'r/min' });
  if (f === 'ojo') { const n3 = R.npsh3; e.push({ en: b.en([-.2, .1, -.95]), corre: -.6, lado: 'i', t: 'En la punta', v: 'u<sub>2</sub> = ' + un(R.pf.pw.u2, 1, 'm/s') }, { en: b.en(b.descarga), corre: .25, lado: 'd', t: 'Cabeza', v: Hu(H) }, { en: b.en([-.4, 0, 0]), corre: -.0, lado: 'a', t: R.npsha < n3 ? 'Cavita en el ojo' : 'En el ojo', v: 'NPSH ' + Hu(R.npsha), clase: R.npsha < R.npshReq ? 'mal' : '' }); }
  if (f === 'succion') e.push(t1, ms, { en: b.en([-.2, -1.25, .6]), corre: .2, lado: 'd', t: 'NPSH disponible', v: Hu(R.npsha), clase: R.npsha < R.npshReq ? 'mal' : '' });
  if (f === 'valvula') e.push(va, md, mo);
  return e;
}
export const leyenda = (R, s, f) => `${kPa(Math.min(-R.Patm + R.P.Pv, 0))} <i style="background:${degradado(RP)}"></i> ${kPa((R.op ? R.op.H : 10) * R.rg / 1000 + (R.npsha * R.rg / 1000 + R.P.Pv - R.Patm))}`;
export const nombres = {
  tanque1: (R, s) => ['Tanque de succión', 'Su nivel está a ' + un(s.zs, 1, 'm') + ' del eje de la bomba'], tanque2: (R, s) => ['Tanque de destino', 'Su nivel está a ' + un(s.zd, 1, 'm') + ' del eje'],
  succion: R => ['Línea de succión', 'Llega con un NPSH de ' + Hu(R.npsha)], descarga: R => ['Línea de descarga', R.op ? Qh(R.op.Q) + ' a ' + Hu(R.op.H) : 'sin flujo'], valvula: (R, s) => ['Válvula de regulación', 'Disipa ' + Hu(s.hv) + ' al caudal de diseño'],
  bomba: R => ['Bomba ' + R.cas.name.replace('-', '‑'), 'Eficiencia del ' + num(R.eta * 100, 0) + NB + '%'], impulsor: R => ['Impulsor', un(R.D * 1000, 0, 'mm') + ' a ' + num(R.N, 0) + NB + 'r/min'], motor: R => ['Motor', num(R.motor, R.motor < 10 ? 1 : 0) + NB + 'kW de placa; la bomba pide ' + un(R.Pshaft1, 2, 'kW')]
};
