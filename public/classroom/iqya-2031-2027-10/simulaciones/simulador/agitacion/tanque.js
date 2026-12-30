/* El tanque agitado: las escenas del tanque, la potencia, la mezcla, los sólidos, las gotas, el gas y la hoja. Una sola
   figura a escala del estado: el recipiente, el impulsor, los bafles, el nivel, el difusor y el motor cambian con él. */
import { T, MAT, malla, cil, caja, varilla, caratula, degradado } from '../piezas3d.js';
import { PI, VELEY, entre, parte, rgb, campo, recipiente, cuerpo, estelas, trazador, solidos, gotas, difusor, burbujasGas, cota, arco } from './piezas.js';
import { fW, fV, fL, rpm, fMS, fT, um, pct, fPV, fNm, kW, fQ, r3, NOMBRE, lento, ritmoMezcla, camara, movil, NB } from './formatos.js';

const { num, un } = XL, ritmo = (R, e) => e === 'mezcla' ? ritmoMezcla(R) : lento(R.N);
export const refer = (R, Q) => Math.max(.15 * R.tip, .7 * Q.vmax, 1e-4);

/* El campo de flujo se rehace solo cuando cambia el resultado, y arranca del anterior */
const C0 = {}; export function campoDe(R, id = 'a') { let c = C0[id]; if (!c || c.R !== R) c = C0[id] = { R, Q: campo(R, c && c.Q) }; return c.Q; }
let giro = .5;
export const forma = R => { const g = R.geo; return [r3(g.T), r3(g.H / g.T), r3(g.D / g.T), r3(g.C / g.T), g.eli, R.baff, R.imp.id].join(); };
export const firma = (R, s, e) => [e, forma(R), R.motor, !!R.gas, R.sol ? r3(R.sol.dp) + R.sol.float : '', !!R.drops].join('|');

const CUANTAS = { tanque: 640, potencia: 560, mezcla: 90, solidos: 230, gotas: 130, gas: 200, hoja: 480 };
export function armar(R, st, e) {
  const W = recipiente(R), L = cuerpo(W, e === 'mezcla' ? .16 : .2), A = { G: W.G, W, e, t: 0 }, G = W.G, s = W.s, X = W.Rt, hoja = e === 'hoja';
  A.E = estelas(W, CUANTAS[e] || 400, 'flujo', { op: ['tanque', 'potencia', 'hoja'].includes(e) ? .95 : .5 });
  if (R.gas) { difusor(W, R); if (e !== 'mezcla' && e !== 'gotas') A.B = burbujasGas(W, 520); }
  if (R.sol && (e === 'solidos' || hoja)) A.S = solidos(W, hoja ? 260 : 520, R);
  if (R.drops && (e === 'gotas' || hoja)) A.D = gotas(W, hoja ? 160 : 620);
  // las cotas del tanque y del impulsor
  if (e === 'tanque' || hoja) { const x = -X - .3 * s, z = 0, c = [cota([x, W.y0, z], [x, W.y0 + W.H, z], [1, 0, 0]), cota([-X, W.y0 - .02, X + .22 * s], [X, W.y0 - .02, X + .22 * s], [0, 1, 0])]; c.forEach(q => G.add(parte(q, 'cotas'))); A.cH = [x, W.y0 + W.H * .5, z]; A.cT = [-X, W.y0 - .02, X + .22 * s]; }
  // el par sobre el eje y la carga del motor en un tablero de pie
  if (e === 'potencia') {
    const y = W.lab ? (W.yT + W.yE) / 2 : W.yE - .17 * s, r = W.lab ? .3 * s : W.rr * 2.05; A.par = arco(r, y, -.6, 3.9, W.lab ? .026 : .036); G.add(parte(A.par, 'par')); A.enPar = [r, y, 0];
    const p = new T.Group(), xp = X + 1.35, zp = .35; p.add(caja(.7, .06, .5, MAT.estructura, xp, .03, zp), varilla([xp, .05, zp], [xp, 1.7, zp], .05, MAT.estructura), caja(1.12, 1.12, .16, MAT.oscuro, xp, 2.15, zp)); A.aguja = caratula(xp, 2.15, zp + .1, .42); p.add(A.aguja); G.add(parte(p, 'tablero')); A.enTab = [xp, 2.71, zp];
  }
  if (e === 'mezcla') { A.M = trazador(W, 1700); const a = A.M.a0, x = .62 * X * Math.cos(a), z = .62 * X * Math.sin(a), y = W.y0 + W.H * .95, tapa = W.eli && !W.lab, y2 = W.yT + (tapa ? W.hb * .8 + .12 * s : .55 * s), p = new T.Group(), h = X + .06; p.add(varilla([x, y, z], [x, y2, z], .022, MAT.acero), cil(.075 * s, .34 * s, MAT.vidrio, x, y2 + .17 * s, z), cil(.06 * s, .2 * s, new T.MeshBasicMaterial({ color: 0xff3d7f, toneMapped: false }), x, y2 + .11 * s, z), varilla([x, y2 + .34 * s, z], [x, y2 + .5 * s, z], .014, MAT.oscuro), cil(.07 * s, .025, MAT.oscuro, x, y2 + .5 * s, z)); if (!tapa) p.add(varilla([x, W.yT + .1 * s, z], [h * Math.cos(a), W.yT + .1 * s, h * Math.sin(a)], .025, MAT.oscuro), varilla([h * Math.cos(a), W.yT - .12 * s, h * Math.sin(a)], [h * Math.cos(a), W.yT + .14 * s, h * Math.sin(a)], .035, MAT.oscuro)); G.add(parte(p, 'jeringa')); A.enJ = [x, y2 + .2 * s, z]; }
  if (e === 'gotas') { const p = new T.Group(), xp = X + 1.75, zp = .1, b = monitor(); p.add(caja(1.2, .06, .7, MAT.oscuro, xp, .03, zp), caja(.16, 1.2, .1, MAT.oscuro, xp, .62, zp - .1), caja(2.3, 1.76, .1, MAT.oscuro, xp, 1.98, zp), malla(new T.PlaneGeometry(2.16, 1.62), b.mat, xp, 1.98, zp + .056, false)); G.add(parte(p, 'monitor')); A.mon = b; A.enM = [xp, 2.86, zp]; }

  A.poner = (R, st) => {
    A.R = R; const Q = A.Q = campoDe(R); A.ref = refer(R, Q); A.f = ritmo(R, e); const op = R.fl.id === 'papilla' ? .34 : undefined; L.poner(R, rgb(R.fl.color), op); if (W.disp) W.disp.poner(num(R.N * 60, R.N * 60 < 10 ? 1 : 0));
    if (A.aguja) A.aguja.userData.aguja.rotation.z = -(entre(R.Pw / ((R.motor || 315) * 1000), 0, 1) - .5) * 1.5 * PI; if (A.mon) A.mon.poner(R);
    if (!A.ya) { A.ya = 1; if (A.M) { A.M.inyectar(); const d = (R.th95 || 12 / R.N) * .16 / 40; for (let i = 0; i < 40; i++) A.M.paso(d, Q); } if (A.S) for (let i = 0; i < 70; i++) A.S.mover(.06, Q, R); if (A.B) for (let i = 0; i < 50; i++) A.B.mover(.05, Q, R); }
    A.mover(0);
  };
  A.mover = dt => {
    const R = A.R, Q = A.Q; if (!R) return; const d = dt * A.f; giro += d * R.omega; W.girar(giro); A.E.mover(Math.min(d, .5 / Math.max(R.N, .1)), Q, A.ref);
    if (A.S) A.S.mover(d, Q, R); if (A.D) A.D.mover(d, Q, R.drops.d32); if (A.B) A.B.mover(d, Q, R);
    if (A.M) { const fin = R.th95 ? R.th95 * 1.55 : 140 / R.N; if (A.M.t > fin) { A.pausa = (A.pausa || 0) + dt; if (A.pausa > 1.2) { A.pausa = 0; A.M.inyectar(); } } let q = d; const h = Math.min(.09 / Math.max(R.N, .02), d || 1); for (let i = 0; q > 1e-9 && i < 4; i++) { const p = Math.min(q, Math.max(h, d / 4)); A.M.paso(p, Q); q -= p; } A.M.pintar(); }
    if (A.par) A.par.rotation.y = -giro;
  };
  return A;
}

/* La muestra en el monitor del microscopio: las gotas, el remolino de Kolmogorov y la barra, los tres a la misma escala */
let P2 = null;
function monitor() {
  if (P2) return P2; const c = document.createElement('canvas'); c.width = 768; c.height = 576; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  P2 = { mat: new T.MeshBasicMaterial({ map: t, toneMapped: false }), v: null, poner(R) {
    const d = R.drops ? R.drops.d32 * 1e6 : 0, eta = R.etaK * 1e6, v = r3(d) + '|' + r3(eta); if (v === this.v) return; this.v = v; const x = c.getContext('2d'); x.fillStyle = '#10253a'; x.fillRect(0, 0, 768, 576); if (!d) { x.fillStyle = '#c9d8e6'; x.font = '64px sans-serif'; x.textAlign = 'center'; x.fillText('Sin gotas', 384, 296); t.needsUpdate = true; return; }
    const an = [50, 100, 200, 500, 1000, 2000, 5000, 1e4, 2e4].find(a => a > 7 * d) || 5e4, u = 768 / an, P = [], az = (i, k) => { const s = Math.sin(i * 127.1 * k + 311.7 * k) * 43758.5453; return s - Math.floor(s); };
    // diámetros de una distribución logarítmica cuyo promedio de Sauter es el d₃₂ del modelo
    const D = Array.from({ length: 64 }, (_, i) => Math.exp(.34 * (az(i, 1) + az(i, 2) + az(i, 3) + az(i, 4) - 2) * 1.73)).sort((a, b) => b - a), m3 = D.reduce((a, q) => a + q ** 3, 0), m2 = D.reduce((a, q) => a + q * q, 0), z = d / (m3 / m2);
    D.forEach((q, i) => { const r = q * z * u / 2; for (let k = 0; k < 40; k++) { const px = r + (768 - 2 * r) * az(i + 1, 5 + k * 1.7), py = r + (576 - 2 * r) * az(i + 1, 9 + k * 2.3); if (py + r > 476 && (px - r < 330 || px + r > 440)) continue; if (P.some(o => Math.hypot(o[0] - px, o[1] - py) < o[2] + r + 3)) continue; P.push([px, py, r]); break; } });
    P.forEach(([a, b, r]) => { const g = x.createRadialGradient(a - r * .3, b - r * .35, r * .1, a, b, r); g.addColorStop(0, '#fff0b8'); g.addColorStop(.6, '#ffc83a'); g.addColorStop(1, '#a86a08'); x.fillStyle = g; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); });
    const bar = [5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 1e4].filter(b => b * u < 300).at(-1); x.fillStyle = '#ffffff'; x.fillRect(28, 536, bar * u, 8); x.font = '600 32px sans-serif'; x.textAlign = 'left'; x.fillText(num(bar, 0) + ' µm', 28, 520);
    const re = eta * u / 2; if (re < 260) { x.strokeStyle = '#8fd0ff'; x.lineWidth = 4; x.setLineDash([9, 7]); x.beginPath(); x.arc(740 - Math.max(re, 3), 548 - Math.max(re, 3), Math.max(re, 3), 0, 7); x.stroke(); x.setLineDash([]); x.fillStyle = '#8fd0ff'; x.font = '30px sans-serif'; x.textAlign = 'right'; x.fillText('η', 730 - 2 * Math.max(re, 3), 548); } t.needsUpdate = true;
  } }; return P2;
}

export const focos = {
  tanque: { dir: [.1, .22, 1], margen: { x: 1.2, y: .95 } }, potencia: { dir: [.1, .17, 1], margen: { x: 1.1, y: .95 } }, mezcla: { dir: [.1, .24, 1], margen: { x: 1.2, y: .95 } },
  solidos: { dir: [.1, .24, 1], margen: { x: 1.2, y: .95 } }, gotas: { dir: [.08, .16, 1], margen: { x: 1.05, y: .95 } }, gas: { dir: [.1, .18, 1], margen: { x: 1.2, y: .95 } }, hoja: { dir: [-.12, .22, 1], margen: { x: 1.2, y: .95 } }
};

export function rotulos(f, R, st, q, A, e) {
  const W = A.W, g = R.geo, X = W.Rt, s = W.s, yi = W.y0 + W.C, S = W.y0 + W.H, im = NOMBRE[R.imp.id], E = [], D = W.D / 2;
  const pala = { en: [D * .6, yi, D * .5], corre: X - D * .4, lado: 'd', t: im, v: 'D = ' + fL(g.D) }, mot = { en: [0, W.ym, 0], corre: .55 * s, lado: 'd', t: 'Motor normalizado', v: kW(R.motor) }, gira = { en: [0, W.lab ? (W.yT + W.yE) / 2 : W.yE, 0], corre: .45 * s, lado: W.gas ? 'd' : 'i', t: 'Giro', v: rpm(R.N * 60) };
  const nivel = { en: [-X, S, 0], corre: -.05, lado: 'i', t: 'Líquido', v: fV(g.V) };
  if (e === 'tanque') E.push(gira, { en: A.cH, lado: 'i', t: 'Altura del líquido', v: fL(g.H) }, { en: A.cT, corre: -.05, lado: 'i', t: 'Diámetro', v: fL(g.T) }, pala, { en: [X, S + .06, 0], corre: .05, lado: 'd', t: 'Velocidad de la punta', v: fMS(R.tip) }, { en: [X * .7, W.y0 + W.H * .76, X * .7], corre: X * .4, lado: 'd', t: 'Caudal de bombeo', v: fQ(R.Q) }, R.vx.on && { en: [0, W.sup(0), 0], corre: -.1, lado: 'i', t: 'Vórtice', v: fL(R.vx.depth), clase: R.airEntr ? 'mal' : '' });
  if (e === 'potencia') E.push({ en: A.enPar, corre: .06, lado: 'd', t: 'Par en el eje', v: fNm(R.scale.tq) }, { ...mot, lado: 'i', corre: -.4 * s }, { en: A.enTab, lado: 'a', t: 'Potencia al eje', v: fW(R.Pw) + (R.motor ? ', ' + pct(R.Pw / (R.motor * 1000)) + ' del motor' : '') }, { ...pala, en: [-D * .7, yi, D * .5], corre: -(X - D * .4), lado: 'i', t: 'Número de potencia', v: num(R.NpG, R.NpG < 10 ? 2 : 1) }, { en: [-X, W.y0 + W.H * .66, 0], corre: -.05, lado: 'i', t: 'Potencia por volumen', v: fPV(R.PV) }, { ...gira, lado: 'i', corre: -.05, en: [-X, W.yT, 0] });
  if (e === 'mezcla') { const t = A.M.t, h = R.th95 ? 1 - Math.pow(.05, t / R.th95) : 0; E.push({ en: A.enJ, corre: -.12, lado: 'i', t: 'Inyección del trazador', v: 'hace ' + un(t, t < 10 ? 1 : 0, 's') }, R.th95 ? { en: [X, W.y0 + W.H * .72, 0], corre: .05, lado: 'd', t: 'Homogeneidad', v: pct(h), clase: h >= .95 ? 'bien' : '' } : { en: [X, W.y0 + W.H * .72, 0], corre: .05, lado: 'd', t: 'Tiempo de mezcla', v: 'sin correlación en el libro' }, R.th95 && { en: [X, W.y0 + W.H * .36, 0], corre: .05, lado: 'd', t: 't₉₅', v: fT(R.th95) }, R.th95 && { en: [-X, W.y0 + W.H * .3, 0], corre: -.05, lado: 'i', t: 'Vueltas del impulsor en t₉₅', v: num(R.N * R.th95, 0) }, { en: [-X, W.y0 + W.H * .66, 0], corre: -.05, lado: 'i', t: 'Giro', v: rpm(R.N * 60) }); }
  if (e === 'solidos') { const o = R.sol; if (!o) E.push({ en: [X, S, 0], corre: .05, lado: 'd', t: 'Sólidos', v: 'sin sólidos en este caso' }, pala); else { const p = o.float ? o.NJ : o.Njs, bien = (o.ratio || 0) >= 1; E.push({ en: [X * .8, o.float ? S : W.y0 + W.yf(X * .8), X * .5], corre: X * .3, lado: 'd', t: 'Partículas de ' + un(o.dp * 1000, o.dp < .001 ? 2 : o.dp < .01 ? 1 : 0, 'mm'), v: num(R.s.rhoS, 0) + NB + 'kg/m³, ' + (o.float ? 'flotan' : 'se hunden') }, { en: [-X, W.y0 + W.H * .62, 0], corre: -.05, lado: 'i', t: 'Giro', v: rpm(R.N * 60) }, p && { en: [-X, W.y0 + W.H * .34, 0], corre: -.05, lado: 'i', t: o.float ? 'Pide Joosten' : 'Pide Zwietering', v: rpm(p * 60), clase: bien ? 'bien' : 'mal' }, p && { en: [X, W.y0 + W.H * .5, 0], corre: .05, lado: 'd', t: o.float ? 'Arrastre, N/N de Joosten' : 'Suspensión, N/Nⱼₛ', v: num(o.ratio, 2), clase: bien ? 'bien' : 'mal' }, pala); } }
  if (e === 'gotas') { const o = R.drops; E.push(o ? { en: A.enM, lado: 'a', t: 'Muestra al microscopio', v: 'd₃₂ = ' + um(o.d32) } : { en: A.enM, lado: 'a', t: 'Muestra al microscopio', v: 'sin gotas en este caso' }, o && { en: [-X, W.y0 + W.H * .78, 0], corre: -.05, lado: 'i', t: 'Aceite', v: pct(R.s.phi) + ' del volumen' }, o && { en: [-X, W.y0 + W.H * .56, 0], corre: -.05, lado: 'i', t: 'Weber', v: num(o.We, 0) }, { en: [A.enM[0] + .8, 1.2, A.enM[2]], corre: 0, lado: 'b', t: 'Remolino de Kolmogorov, η', v: um(R.etaK) }, { en: [-X, S + .1, 0], corre: -.05, lado: 'i', t: 'Giro', v: rpm(R.N * 60) }, { ...pala, en: [-D * .7, yi, D * .5], corre: -(X - D * .4), lado: 'i' }); }
  if (e === 'gas') { const o = R.gas; if (!o) E.push({ en: [X, S, 0], corre: .05, lado: 'd', t: 'Aire', v: 'sin aire en este caso' }, pala); else E.push({ en: [W.gas[2], W.yT + .2 * s, W.gas[3]], corre: -.1, lado: 'i', t: 'Aire', v: un(R.s.vvm, 2, 'vvm') + ', ' + un(o.Qg * 1000, o.Qg < .01 ? 2 : 1, 'L/s') }, { en: [D, yi, 0], corre: X - D + .05, lado: 'd', t: 'Impulsor', v: o.reg || 'flujo axial, sin mapa', clase: o.reg === 'inundado' ? 'mal' : o.reg === 'disperso' ? 'bien' : '' }, { en: [X, W.y0 + W.H * .7, 0], corre: .05, lado: 'd', t: 'kLa', v: un(o.kLa * 3600, 0, 'h⁻¹') }, { en: [-X, W.y0 + W.H * .6, 0], corre: -.05, lado: 'i', t: 'Potencia con aire', v: fW(R.Pw) + ', ' + pct(o.ratio) + ' de la del líquido solo' }, { en: [-W.gas[0], W.gas[1], 0], corre: -(X - W.gas[0]) - .05, lado: 'i', t: 'Difusor de anillo', v: 'gas a ' + un(o.vs * 1000, 1, 'mm/s') }); }
  if (e === 'hoja') E.push({ en: A.cH, lado: 'i', t: 'Altura del líquido', v: fL(g.H) }, { en: A.cT, corre: -.05, lado: 'i', t: 'Diámetro', v: fL(g.T) + ', fondo ' + (g.eli ? 'elíptico' : 'plano') }, { ...pala, v: fL(g.D) + ', a ' + fL(g.C) + ' del fondo' }, { ...mot, v: kW(R.motor) }, { ...gira, corre: .5 * s, v: rpm(R.N * 60) + ', ' + fW(R.Pw) }, { en: [X, S + .06, 0], corre: .05, lado: 'd', t: 'Volumen', v: fV(g.V) }, R.baff && !R.imp.close && { en: [X * .7, W.y0 + W.H * .76, X * .7], corre: X * .4, lado: 'd', t: 'Cuatro bafles', v: 'de ' + fL(g.B || g.T / 10) });
  return E.filter(Boolean);
}
export const nombres = {
  vaso: R => ['El recipiente', fL(R.geo.T) + ' de diámetro, con fondo ' + (R.geo.eli ? 'elíptico' : 'plano') + '. La pared va en vidrio para ver adentro.'],
  liquido: R => [R.fl.name || 'El líquido', fV(R.geo.V) + ', Re = ' + (R.Re < 1e4 ? num(R.Re, R.Re < 100 ? 1 : 0) : XL.hc(R.Re, 2))],
  bafles: R => ['Los bafles', 'Cuatro láminas de ' + fL(R.geo.B || R.geo.T / 10) + ', un décimo del diámetro del tanque'],
  impulsor: R => [NOMBRE[R.imp.id], fL(R.geo.D) + ' de diámetro, N<sub>P</sub> = ' + num(R.Np, R.Np < 10 ? 2 : 1)],
  eje: R => ['El eje', rpm(R.N * 60) + ', con un par de ' + fNm(R.scale.tq) + '. La marca amarilla deja ver el giro.'],
  motor: (R, s, q, A) => A.W.lab ? ['El agitador de cabeza', 'Dibujado más pequeño de lo que es frente al vaso'] : ['El motorreductor', 'Motor normalizado de ' + kW(R.motor)],
  soporte: (R, s, q, A) => A.W.lab ? ['El soporte', 'La base, la varilla y la pinza del agitador'] : ['La estructura', 'Sostiene el tanque y el agitador'],
  par: R => ['El par', 'P/(2πN) = ' + fNm(R.scale.tq)], tablero: R => ['La carga del motor', fW(R.Pw) + ' de ' + kW(R.motor)], jeringa: () => ['La jeringa del trazador', 'Inyecta cerca de la superficie, a 0,31 D<sub>t</sub> del eje'],
  difusor: R => ['El difusor de anillo', R.gas ? un(R.gas.Qg * 1000, R.gas.Qg < .01 ? 2 : 1, 'L/s') + ' de aire por debajo del impulsor' : ''], monitor: R => ['La muestra', R.drops ? 'Gotas de d₃₂ = ' + um(R.drops.d32) + ', a la escala de la barra' : 'Sin gotas'], cotas: R => ['Las medidas', 'H/D<sub>t</sub> = ' + num(R.geo.HT, 2)]
};
export const leyenda = (R, st, f, q, e) => { const Q = campoDe(R), k = camara(ritmo(R, e)), P = e === 'solidos' && R.sol ? (R.sol.dp * 1000 < 12 ? 'partículas ampliadas &nbsp; ' : '') : e === 'gotas' && R.drops ? 'gotas del tanque ampliadas &nbsp; ' : ''; return `${P && movil() ? 'ampliadas &nbsp; ' : P}0 <i style="background:${degradado(VELEY)}"></i> ${fMS(refer(R, Q))} &nbsp; ${k}`; };
