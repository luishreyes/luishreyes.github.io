/* El intercambiador de placas con empaques. Unas placas del comienzo van separadas para ver los canales que se alternan; el
   resto del paquete va apretado y en corte. El alto, el ancho, el número de placas y las secciones salen del estado. */
import { T, MAT, malla, cil, caja, brida, varilla } from '../piezas3d.js';
import { en, entre, claro, datos, comun, conducto, geoLamina, tubo, gotas, boquilla, termo, bombaMotor, muestra, ponerMuestra, mostrar, potencias, may } from './piezas.js';
const XL = window.XL, { num, un, NB } = XL, G0 = comun('pl');
export const firma = R => { const r = R.pl, g = r.geo; return [g.w, g.Lp, g.b, g.tp, g.Npl, g.nSec, r.steam].join(); };
let CHE = null;
function espina() { if (CHE) return CHE; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#d5dde4'; x.fillRect(0, 0, 128, 128); x.lineWidth = 11; for (let i = -3; i < 6; i++) { x.strokeStyle = '#9fadba'; x.beginPath(); x.moveTo(-6, i * 32 + 38); x.lineTo(64, i * 32); x.lineTo(134, i * 32 + 38); x.stroke(); x.strokeStyle = '#f6fafc'; x.lineWidth = 5; x.beginPath(); x.moveTo(-6, i * 32 + 49); x.lineTo(64, i * 32 + 11); x.lineTo(134, i * 32 + 49); x.stroke(); x.lineWidth = 11; } CHE = new T.CanvasTexture(c); CHE.wrapS = CHE.wrapT = T.RepeatWrapping; CHE.colorSpace = T.SRGBColorSpace; return CHE; }
export function armar(R0) {
  const R = R0.pl, g = R.geo, G = new T.Group(), A = { G, an: {}, plano: true, cinta: [] }, S = g.nSec, partes = {}, P = n => partes[n] || (partes[n] = Object.assign(new T.Group(), { userData: { parte: n } }), G.add(partes[n]), partes[n]);
  const HV = 2.5 * Math.pow(g.H / 2.45, .4), k = HV / g.H, W = entre(g.w * k, .5, 1.5), lp = entre(g.Npl * (g.b + g.tp) * k, .22, 2.4 / Math.pow(S, .4)), nE = Math.min(g.Npl - 1, 6), dE = .27, yb = .5, ym = yb + HV / 2, nF = 2 * Math.max(2, Math.floor(entre(Math.round(lp / .075), 4, 30) / 2)), nC = Array.from({ length: S }, (_, s) => s ? g.Nch : g.Nch - nE), par = nC.map(c => Math.min(nF, 2 * Math.ceil(Math.max(0, c) / 2))), ls = par.map(p => lp * p / nF), La = ls.reduce((a, b) => a + b, 0), tot = nE * dE + La + (S - 1) * .12, x0 = -tot / 2 - .5, xe = x0 + .12 + nE * dE, xR = xe + La + (S - 1) * .12;
  const rp = entre(.1 * W + .03, .07, .16), zp = W / 2 - rp * 1.55, yp = HV / 2 - rp * 1.7, puerto = [[1, -1], [-1, -1], [-1, 1], [1, 1]].map(([a, b]) => [ym + a * yp, b * zp]);   // caliente entra y sale; frío entra y sale
  // las placas: una lámina con sus cuatro puertos, corrugada en espina de pescado
  const chapa = (w, h, e, m) => { const s = new T.Shape(), r = .05; s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); puerto.forEach(([y, z]) => { const p = new T.Path(); p.absarc(-z, y - ym, rp, 0, 2 * Math.PI, true); s.holes.push(p); }); const q = new T.ExtrudeGeometry(s, { depth: e, bevelEnabled: false, curveSegments: 18 }); q.rotateY(Math.PI / 2); return malla(q, m); };
  const tex = espina(); tex.repeat.set(1 / W, 2.2 / W); tex.offset.x = .5; const mp = new T.MeshStandardMaterial({ map: tex, metalness: .35, roughness: .45, side: T.DoubleSide }); A.mp = mp;
  const PL = P('placas'), ch = chapa(W, HV, .012, mp), xs = Array.from({ length: nE + 1 }, (_, i) => x0 + .12 + i * dE); const caras = [];
  xs.forEach(x => { const m = new T.Mesh(ch.geometry, mp); m.position.set(x, ym, 0); m.castShadow = m.receiveShadow = true; PL.add(m); caras.push(m);
    [[0, HV / 2 - .02, .03, W - .04], [0, -HV / 2 + .02, .03, W - .04]].forEach(([, y, a, b]) => PL.add(caja(.03, a, b, MAT.caucho, x + .022, ym + y, 0))); [-1, 1].forEach(z => PL.add(caja(.03, HV - .04, .03, MAT.caucho, x + .022, ym, z * (W / 2 - .02)))); });
  // los canales abiertos: el caliente baja y el frío sube, uno sí y uno no
  const al = HV - rp * 1.6, y0 = ym - al / 2, sec = (i, o) => conducto(null, 0, { geo: geoLamina(al, o.w, o.lado), raya: .5, brillo: .34, lado: T.DoubleSide, en: o.en, sombra: false });
  const abre = [0, 1].map(f => { const L = []; for (let i = f; i < nE; i += 2) L.push([xs[i] + dE / 2 + .006, y0, 0]); return L.length ? sec(0, { w: W - .16, lado: 1, en: L }) : null; }); abre.forEach(c => c && P('canales').add(c.m)); A.abre = abre;
  A.gC = [0, 1].map(f => { const L = []; for (let i = f; i < nE; i += 2) L.push(xs[i] + dE / 2); const q = gotas(L.length ? 36 * L.length : 1, .03, (u, i) => L.length ? [L[i % L.length] + .06 * ((i % 7) / 3 - 1), y0 + al * (f ? u : 1 - u), (((i * .618) % 1) - .5) * (W - .22)] : null); P('canales').add(q.m); return q; });
  // el paquete apretado de cada sección, en corte por delante: cada franja junta varios canales
  A.rep = par[0] || S > 1 ? Math.max(1, Math.round(nC.at(-1) / par.at(-1))) : 0; A.pq = []; let ax = xe;
  for (let s = 0; s < S; s++) {
    const a = ax, l = ls[s], n = par[s], d = l / n, B = P('placas'); ax += l + .12; if (s < S - 1) B.add(caja(.1, HV + .06, W + .06, MAT.estructura, a + l + .06, ym, 0)); if (!n) continue; B.add(caja(l, HV, W - .02, MAT.lamina, a + l / 2, ym, -.012)); const T0 = new T.InstancedMesh(new T.BoxGeometry(.008, HV + .012, W + .02), MAT.acero, n + 1), Q = new T.Matrix4(); for (let i = 0; i <= n; i++) T0.setMatrixAt(i, Q.makeTranslation(a + i * d, ym, 0)); T0.frustumCulled = false; T0.castShadow = true; B.add(T0);
    const f = [0, 1].map(c => { const L = []; for (let i = c; i < n; i += 2) L.push([a + (i + .5) * d, y0, W / 2 + .004]); const m = sec(s, { w: d * .8, lado: 0, en: L }); P('canales').add(m.m); return m; }); B.add(caja(l, rp * .8, .02, MAT.caucho, a + l / 2, ym + HV / 2 - rp * .4, W / 2 - .002), caja(l, rp * .8, .02, MAT.caucho, a + l / 2, ym - HV / 2 + rp * .4, W / 2 - .002)); A.pq.push([f, s]);
  }
  // el bastidor: la placa fija, la placa de presión, las barras, la columna de apoyo y los tornillos tensores
  const F = P('bastidor'), mF = MAT.motor, hF = HV + .42, wF = W + .42, xP = xR + .1, xC = xP + .95, yB = yb + HV + .1; F.add(caja(.14, hF, wF, mF, x0, yb - .14 + hF / 2, 0), caja(.12, hF - .06, wF, mF, xP, yb - .12 + hF / 2, 0));
  [-1, 1].forEach(z => F.add(caja(.34, yb - .1, .12, MAT.estructura, x0, (yb - .1) / 2, z * wF * .38), caja(.1, yb - .1, .1, MAT.estructura, xC, (yb - .1) / 2 + .02, z * .0001)));
  F.add(caja(.16, yB + .2, .2, MAT.estructura, xC, (yB + .2) / 2, 0), caja(.4, .05, .5, MAT.estructura, xC, .025, 0), caja(xC - x0, .15, .1, MAT.estructura, (xC + x0) / 2, yB + .09, 0), caja(xC - x0, .09, .08, MAT.estructura, (xC + x0) / 2, yb - .06, 0), caja(.2, .16, .16, MAT.blanco, xP, yB + .02, 0));
  [-1, 1].forEach(z => [.12, .5, .88].forEach(f => { const y = yb + HV * f, zz = z * (wF / 2 - .07); F.add(varilla([x0 - .2, y, zz], [xP + .22, y, zz], .024, MAT.acero)); [x0 - .11, xP + .1].forEach(x => { const t = cil(.05, .06, MAT.acero, x, y, zz, 6); t.rotation.z = Math.PI / 2; F.add(t); }); }));
  // las cuatro corrientes: los puertos corren por dentro; con varias secciones, dos salen por la placa de presión
  const rn = rp * .82, B = P('boquillas'), der = S > 1, fin = [x0 - .07, xP + .06], nz = [[0, -1], [der ? 1 : 0, 1], [der ? 1 : 0, -1], [0, 1]]; A.port = puerto.map(([y, z], i) => { const c = tubo([[x0 - .06, y, z], [xe, y, z]], rn, { raya: .4 }); P('canales').add(c.g); return c; });
  A.bq = nz.map(([l, s], i) => { const [y, z] = puerto[i], b = boquilla([fin[l], y, z], [l ? 1 : -1, 0, 0], rn, .2, s > 0 ? { flecha: 1, s: .5 } : {}); B.add(b); return b; });
  // las líneas de llegada con sus bombas
  const w = potencias(R, G0.est(R0)), pB = P('bombas'), LI = P('lineas'), EN = P('entradas'), xi = x0 - 1.55, [yh, zh] = puerto[0], [yc, zc] = puerto[2], zH = -Math.max(1.05, W / 2 + .5), zF = W / 2 + .75;
  if (R.steam) { A.lh = tubo([[x0 - 1.7, yh, zh], [fin[0] - .2, yh, zh]], rn); LI.add(boquilla([x0 - 1.66, yh, zh], [-1, 0, 0], rn, .05)); } else { const b = bombaMotor(xi, zH, w.ss, -1), a = b.userData.sal; pB.add(b); A.bs = b; A.lh = tubo([a, [a[0], yh, a[2]], [a[0] + .4, yh, zh], [fin[0] - .2, yh, zh]], rn * .85, { codo: .25 }); }
  const xf = der ? xC + .75 : x0 - 1.2, bf = bombaMotor(xf, zF, w.st, der ? 1 : -1), a = bf.userData.sal; pB.add(bf); A.lc = tubo([a, [a[0], yc, a[2]], [a[0], yc, zc], [der ? fin[1] + .2 : fin[0] - .2, yc, zc]], rn * .85, { codo: .2 }); LI.add(A.lh.g, A.lc.g);
  A.ent = [[0, 0], [2, der ? 1 : 0]].map(([i, l]) => { const b = boquilla([fin[l] + (l ? .2 : -.2), ...puerto[i]], [l ? 1 : -1, 0, 0], rn, .04, { flecha: -1, s: .5 }); EN.add(b); return b; });
  A.te = [termo([x0 - .75, yh, zh], [0, 1, 0], .12), termo([der ? fin[1] + .5 : x0 - .6, yc, zc], [0, 1, 0], .12)]; LI.add(...A.te);
  A.muestra = muestra(xC + 2.1, 1.75, .7, { plano: true, s: 1.45, giro: -.3 }); G.add(A.muestra.g);
  const p = i => A.bq[i].userData.punta, o = A.an, e = i => A.ent[i].userData.punta; Object.assign(o, { hi: [xi + .1, R.steam ? yh : yh * .62, R.steam ? zh : zH], lhi: R.steam ? 'a' : 'i', ho: p(1), lho: der ? 'd' : 'i', ci: [a[0], yc * .7, a[2]], lci: der ? 'd' : 'i', co: p(3), lco: 'i', medio: [xe + La / 2, yB + .2, 0], f1: [x0 + nE * dE * .35, yB + .2, 0], f2: [xe + ls[0] / 2, yb + .1, W / 2], lf2: 'b', f3: [xC, yB, 0], lf3: 'd', f4: [xC, yB * .55, 0], lf4: 'd', ut: [xe + La / 2, yB + .2, 0], lut: 'a', dt: p(3), ldt: 'i', ds: p(1), lds: der ? 'b' : 'i', bt: bf.userData.eje, lbt: der ? 'd' : 'b' }); if (A.bs) { o.bs = A.bs.userData.eje; o.lbs = 'i'; }
  A.an0 = { hi: o.hi, lhi: o.lhi, ci: o.ci, lci: o.lci }; A.an1 = { hi: e(0), lhi: 'i', ci: e(1), lci: der ? 'd' : 'i', lho: der ? 'b' : 'i' }; A.an0.lho = o.lho;
  A.detalle = () => [[xe + ls[0] / 2, yb + .05, W / 2], 'b', num(g.Npl, 0) + ' placas' + (S > 1 ? ' por sección' : ''), 'canales de ' + un(g.b * 1000, 0, 'mm') + (S > 1 ? ', ' + S + ' secciones' : '')];
  focos.balance.dir = der ? [.62, .26, 1] : [-1.05, .28, 1];
  A.poner = (R1, st, q, e) => {
    const R = R1.pl, D = datos(R, q, e), u = D.P.units[0], t = D.tono; A.R0 = R1; const vh = D.vs * .9, vc = D.vt * .9, Th = x => en(u.shell, x), Tc = x => en(u.tubes[0], x), x = (y, s) => (s + 1 - y) / S;
    mp.map = D.metal ? null : tex; mp.color.set(0xffffff); if (D.metal) mp.color.setRGB(...D.metal.map(v => v / 255), T.SRGBColorSpace); if (mp._m !== !!D.metal) { mp._m = !!D.metal; mp.needsUpdate = true; }
    if (abre[0]) abre[0].poner(y => t(Th(x(y, 0))), -vh); if (abre[1]) abre[1].poner(y => t(Tc(x(y, 0))), vc);
    A.gC[0].poner({ tono: y => claro(t(Th(y / S)), .55), vel: vh / al }); A.gC[1].poner({ tono: y => claro(t(Tc(x(y, 0))), .55), vel: vc / al });
    A.pq.forEach(([f, s]) => { f[0].poner(y => t(Th(x(y, s))), -vh); f[1].poner(y => t(Tc(x(y, s))), vc); });
    const c = [t(D.Tsi), t(Th(1 / S)), t(Tc(1 / S)), t(D.Tto)]; A.port.forEach((p, i) => p.poner(() => c[i], [vh, der ? vh : -vh, der ? -vc : vc, -vc][i])); A.lh.poner(() => c[0], vh); A.lc.poner(() => t(D.Tti), vc); A.bq[1].userData.tono(t(D.Tso)); A.bq[3].userData.tono(t(D.Tto)); A.ent[0].userData.tono(c[0]); A.ent[1].userData.tono(t(D.Tti));
    const f = v => (v - D.lo) / Math.max(D.hi - D.lo, .1); A.te[0].userData.poner(f(D.Tsi)); A.te[1].userData.poner(f(D.Tti)); ponerMuestra(A, R, D, q);
    const l = ['dentro', 'balance', 'costo'].includes(D.c); [LI, pB].forEach(g => mostrar(g, l)); mostrar(EN, !l); Object.assign(A.an, l ? A.an0 : A.an1);
  };
  A.mover = dt => { [...abre, ...A.pq.flatMap(z => z[0]), ...A.port, A.lh, A.lc].forEach(c => c && c.mover(dt)); A.gC.forEach(q => q.mover(dt)); };
  return A;
}
export const alt = 'El intercambiador de placas con empaques en tres dimensiones: el bastidor con sus tornillos, unas placas separadas con los canales que se alternan, el paquete apretado en corte, las cuatro boquillas y las bombas que alimentan cada lado.';
const EQ = ['placas', 'canales', 'bastidor', 'boquillas'], LIN = ['lineas', 'bombas'];
export const focos = {
  dentro: { partes: [...EQ, ...LIN], dir: [-.62, .3, 1], margen: { x: 1.03, y: 1.06 } },
  balance: { partes: [...EQ, ...LIN], dir: [-1.1, .3, 1], margen: { x: 1.05, y: 1.05 } },
  mldt: { partes: ['placas', 'canales', 'boquillas', 'entradas'], dir: [-.62, .2, 1], margen: { x: 1.36, y: 1.16 } },
  coef: { partes: ['muestra', ...EQ, 'entradas'], dir: [-.34, .2, 1], margen: { x: 1.1, y: 1.08 } },
  ensuciamiento: { partes: ['muestra', ...EQ, 'entradas'], dir: [-.2, .28, 1], margen: { x: 1.02, y: 1.08 } },
  costo: { partes: [...EQ, ...LIN], dir: [-.45, .42, 1], margen: { x: 1.03, y: 1.05 } }
};
export const { escenas, rotulos, leyenda, tiempo } = G0;
export const irA = { placas: 'pl-dentro', canales: 'pl-coef', bastidor: 'pl-costo', boquillas: 'pl-balance', lineas: 'pl-balance', bombas: 'pl-costo', muestra: 'pl-ensuciamiento' };
export const nombres = {
  placas: R => ['Placas', num(R.pl.geo.Npl, 0) + ' de ' + un(R.pl.geo.w, 2, 'm') + ' por ' + un(R.pl.geo.Lp, 1, 'm') + ' entre puertos' + (R.pl.geo.nSec > 1 ? ', en ' + R.pl.geo.nSec + ' secciones' : '')], canales: (R, s, q, A) => ['Canales', 'El caliente baja y el frío sube, en cámara lenta; ' + (!A.rep ? 'las placas van separadas para verlos' : 'las primeras placas van separadas y cada franja del paquete ' + (A.rep > 1 ? 'junta ' + num(A.rep, 0) + ' canales' : 'es un canal'))], bastidor: () => ['Bastidor', 'Los tornillos aprietan el paquete entre la placa fija y la de presión'],
  boquillas: R => ['Boquillas', may(R.pl.hf.short) + ' y ' + R.pl.cf.short], lineas: R => ['Líneas de llegada', may(R.pl.hf.short) + ' y ' + R.pl.cf.short], entradas: () => ['Boquillas de entrada', ''], bombas: () => ['Bombas de alimentación', 'Pagan la caída de presión de cada lado; no van a escala'], muestra: () => ['Placa ampliada, con sus dos lados', 'El grueso de cada capa es su parte de 1/U']
};
