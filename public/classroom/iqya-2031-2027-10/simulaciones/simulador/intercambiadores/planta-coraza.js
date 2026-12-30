/* El intercambiador de tubos y coraza. La coraza va de acero por detrás y de vidrio por delante; los tubos del haz van uno a
   uno en su sitio, con el color del perfil del modelo en cada paso. Las corazas en serie se apilan, la primera arriba. */
import { T, MAT, malla, cil, caja, torno, brida, estructura, aro } from '../piezas3d.js';
import { V, en, entre, claro, datos, comun, conducto, geoCano, eje, tubo, gotas, boquilla, termo, silla, bombaMotor, rebanada, muestra, ponerMuestra, mostrar, potencias, matFluido, pinta, may } from './piezas.js';
const XL = window.XL, { num, un, NB } = XL, G0 = comun('st'), TAU = 2 * Math.PI;
export const firma = R => { const r = R.st, g = r.geo; return [g.Ds.toFixed(4), g.L.toFixed(2), g.Nb, g.Nt, g.Np, r.Ns, g.head.id, g.layout, g.d, r.hotShell, r.steam].join(); };
export function armar(R0) {
  const R = R0.st, g = R.geo, Ns = R.Ns, Np = g.Np, G = new T.Group(), AES = g.head.id === 'AES', BEU = g.head.id === 'BEU';
  const LV = 5 * Math.pow(g.L / 3, .38), RV = .53 * Math.pow(g.Ds / .34, .5) * [1, 1, .84, .74][Ns], k = 2 * RV / g.Ds, xa = -LV / 2, xb = LV / 2, rt = Math.min(g.d / 2 * k, .05), dy = 2 * RV + .62, y0 = RV + .92;
  const Y = Array.from({ length: Ns }, (_, i) => y0 + (Ns - 1 - i) * dy), X = (i, x) => i % 2 ? xb - x * LV : xa + x * LV, partes = {}, P = n => partes[n] || (partes[n] = Object.assign(new T.Group(), { userData: { parte: n } }), G.add(partes[n]), partes[n]);
  const A = { G, an: {}, haces: [], fondos: [], gotas: [], camaras: [] }, lanes = [-g.Ds / 2, ...g.lay.lanes.slice().sort((a, b) => a - b), g.Ds / 2].map(v => v * k), lad = g.Nt * Ns > 1400 ? 5 : g.Nt * Ns > 500 ? 6 : 9;
  const cara = new T.MeshStandardMaterial({ color: 0xdfe7ee, transparent: true, opacity: g.Nb > 40 ? .3 : .42, roughness: .5, metalness: .2, side: T.DoubleSide, depthWrite: false });
  for (let i = 0; i < Ns; i++) {
    const y = Y[i], C = P('coraza'), H = P('haz'), xf = AES ? xb - .12 : xb;
    // la coraza: el acero de atrás, el fluido que la llena y el vidrio de adelante
    const medio = (r, m, a, b, l0 = xa, l1 = xb) => { const c = malla(new T.CylinderGeometry(r, r, l1 - l0, 40, 1, true, a, b), m, (l0 + l1) / 2, y, 0); c.rotation.z = Math.PI / 2; return c; };
    C.add(medio(RV + .035, MAT.lamina, 2, Math.PI)); const v = medio(RV + .03, MAT.vidrio, 2 + Math.PI, Math.PI); v.renderOrder = 6; C.add(v);
    [2, 2 + Math.PI].forEach(a => { const c = caja(LV, .05, .05, MAT.blanco, 0, y + Math.sin(a) * (RV + .02), Math.cos(a) * (RV + .02)); c.rotation.x = -a; C.add(c); });
    const F = conducto(eje([[xa + .02, y, 0], [xb - .02, y, 0]], .1, LV / 40), RV - .005, { n: 40, lado: T.BackSide, raya: 0 }); C.add(F.m); A.fondos.push(F);
    // los tubos, por paso: cada uno en su sitio de la placa
    const pasos = []; for (let p = 0; p < Np; p++) { const s = g.lay.pts.filter(q => q[2] === p).map(q => [0, q[1] * k, q[0] * k]); if (!s.length) { pasos.push(null); continue; } const c = conducto(eje([[xa, y, 0], [xf, y, 0]], .1, LV / 20), rt, { n: lad, en: s, raya: .8 }); H.add(c.m); pasos.push({ c, s }); } A.haces.push(pasos);
    // los bafles segmentados, con el corte del 25 % arriba y abajo por turnos, y sus varillas
    const B = P('bafles'), nb = g.Nb; for (const s of [1, -1]) { const h = rebanada(RV - .012, s > 0 ? -RV * .5 : -RV + .012, s > 0 ? RV - .012 : RV * .5, .014, cara, 12), L = []; for (let j = 0; j < nb; j++) if ((j % 2 ? -1 : 1) === s) L.push(xa + LV * (j + 1) / (nb + 1)); const I = new T.InstancedMesh(h.geometry, cara, L.length), Q = new T.Matrix4(); L.forEach((x, j) => I.setMatrixAt(j, Q.makeTranslation(x, y, 0))); I.renderOrder = 3; I.frustumCulled = false; B.add(I); }
    // el canal de adelante con sus cámaras, una por cada vuelta, y el cabezal de atrás
    const lc = .34 + .22 * RV, K = P('canal'), D = P('cabezal'), placa = (x, r, w = .07) => { const m = malla(new T.CylinderGeometry(r, r, w, 48), MAT.blanco, x, y, 0); m.rotation.z = Math.PI / 2; return m; }, pernos = (x, r, w) => { const n = 16, I = new T.InstancedMesh(new T.CylinderGeometry(.017, .017, w, 7).rotateZ(Math.PI / 2), MAT.acero, n), Q = new T.Matrix4(); for (let j = 0; j < n; j++) I.setMatrixAt(j, Q.makeTranslation(x, y + r * Math.cos(j / n * TAU), r * Math.sin(j / n * TAU))); I.frustumCulled = false; return I; };
    const cam = (a, b, x, l, donde) => { const m = new T.MeshStandardMaterial({ roughness: .4, toneMapped: false, transparent: true, opacity: .82, emissive: 0x1d242c }), c = rebanada(RV - .03, lanes[a] + (a ? .012 : .03), lanes[b + 1] - (b === Np - 1 ? .03 : .012), l, m, 10); c.position.set(x, y, 0); c.castShadow = false; donde.add(c); return m; };
    const pares = []; for (let p = 1; p < Np - 1; p += 2) pares.push([p, p + 1]); const front = [[0, 0], ...pares, [Np - 1, Np - 1]].filter(([a, b], j, l) => j === l.findIndex(z => z[0] === a)), atras = []; for (let p = 0; p < Np; p += 2) atras.push([p, Math.min(p + 1, Np - 1)]);
    const cs = front.map(([a, b]) => ({ m: cam(a, b, xa - .06 - lc, lc, K), p: a, u: a ? 1 : 0 })); for (let p = 2; p < Np; p += 2) K.add(caja(lc, .02, 2 * Math.sqrt(Math.max(.01, RV * RV - lanes[p - 1] ** 2)) - .05, MAT.acero, xa - .06 - lc / 2, y + lanes[p - 1], 0)); if (Np > 1 && Np % 2 === 0) K.add(caja(lc, .02, 2 * Math.sqrt(Math.max(.01, RV * RV - lanes[Np - 1] ** 2)) - .05, MAT.acero, xa - .06 - lc / 2, y + lanes[Np - 1], 0));
    const cuerpo = (x0, l, r, d) => { const c = malla(new T.CylinderGeometry(r, r, l, 48, 1, true), MAT.vidrio, x0 + l / 2, y, 0, false); c.rotation.z = Math.PI / 2; c.renderOrder = 7; d.add(c); }, domo = (x, s, r, d, m = MAT.vidrio) => { const n = 10, p = []; for (let j = 0; j <= n; j++) p.push([Math.max(.001, r * Math.cos(j / n * Math.PI / 2)), r * .5 * Math.sin(j / n * Math.PI / 2)]); const c = torno(p, m, x, y, 0); c.rotation.z = -s * Math.PI / 2; c.renderOrder = 7; d.add(c); };
    K.add(placa(xa - .03, RV + .13), placa(xa + .05, RV + .13, .05), pernos(xa + .01, RV + .085, .24)); cuerpo(xa - .06 - lc, lc, RV, K); if (AES) K.add(placa(xa - .06 - lc - .035, RV + .13), pernos(xa - .06 - lc, RV + .085, .16), placa(xa - .06 - lc + .03, RV + .13, .05)); else domo(xa - .06 - lc, -1, RV, K);
    const ct = []; if (BEU) {
      // los tubos en U: cada uno une su sitio en dos pasos vecinos
      const gs = atras.map(([a, b]) => { const s1 = pasos[a].s.slice().sort((m, n) => n[1] - m[1]), s2 = pasos[b].s.slice().sort((m, n) => m[1] - n[1]), n = Math.min(s1.length, s2.length), L = []; for (let j = 0; j < n; j++) { const h = (s2[j][1] - s1[j][1]) / 2, c = []; for (let w = 0; w <= 8; w++) { const z = w / 8; c.push(new T.Vector3(xb - .01 + Math.abs(h) * Math.sin(Math.PI * z), y + s1[j][1] + h * (1 - Math.cos(Math.PI * z)), s1[j][2] + (s2[j][2] - s1[j][2]) * z)); } L.push(c); } return { L, a, b }; });
      gs.forEach(({ L, a }) => { const m = matFluido({ raya: 0 }), geos = L.map(c => geoCano(c, rt, 6)); geos.forEach(q => { const e = new T.Mesh(q, m); e.castShadow = true; H.add(e); }); ct.push({ geos, p: a }); });
      cuerpo(xb, RV * .5, RV + .03, C); domo(xb + RV * .5, 1, RV + .03, C); const aa = aro(RV + .035, .02, MAT.acero, xb, y, 0); aa.rotation.set(0, Math.PI / 2, 0); C.add(aa);
    } else {
      atras.forEach(([a, b]) => ct.push({ m: cam(a, b, xf + .06, lc * (AES ? .5 : .8), D), p: a })); D.add(placa(xf + .03, AES ? RV - .01 : RV + .13)); if (!AES) { D.add(placa(xf - .05, RV + .13, .05), pernos(xf - .01, RV + .085, .24)); cuerpo(xf + .06, lc * .8, RV, D); domo(xf + .06 + lc * .8, 1, RV, D); }
      else { domo(xf + .06 + lc * .5, 1, RV - .02, D, MAT.vidrio); D.add(placa(xf + .11, RV + .04, .05)); cuerpo(xb + .02, lc * 1.25, RV * 1.2, D); domo(xb + .02 + lc * 1.25, 1, RV * 1.2, D); D.add(placa(xb - .02, RV * 1.2 + .13, .05), pernos(xb + .02, RV * 1.2 + .085, .2)); const an = malla(new T.RingGeometry(RV, RV * 1.2 + .13, 48), MAT.lamina, xb + .02, y, 0); an.rotation.y = Math.PI / 2; D.add(an, aroX(xb + .04, y, RV * 1.2 + .1)); }
    } A.camaras.push({ cs, ct });
    // los apoyos: sillas al piso para la de abajo y vigas cortas entre una coraza y la siguiente
    const S = P('apoyos'); [xa + LV * .17, xb - LV * .17].forEach(x => { if (i === Ns - 1) S.add(silla(x, 0, y, RV + .035, .15)); else { const h = dy - 2 * RV - .07; [-1, 1].forEach(z => S.add(caja(.09, h + .3, .07, MAT.estructura, x, y - RV - .035 - h / 2, z * RV * .55))); S.add(caja(.26, .05, RV * 1.5, MAT.estructura, x, y - RV - .035 - h / 2, 0)); } });
    A['g' + i] = null; camino(i);
  }
  function aroX(x, y, r) { const m = malla(new T.TorusGeometry(r, .02, 8, 48), MAT.acero, x, y, 0); m.rotation.y = Math.PI / 2; return m; }
  /* Las gotas de la coraza cruzan el haz entre los bafles y pasan por su ventana. El vapor entra arriba, se reparte y baja
     como condensado hasta el fondo. */
  function camino(i) {
    const y = Y[i], nb = g.Nb, N = R.steam ? 170 : Math.round(entre(420 / Ns, 150, 280)), B = 1 / (nb + 1), al = .78 * RV;
    const liq = (u, j) => { const w = 2 * j * .618 % 1 * 2 - 1, f = .72 + .22 * ((j * .377) % 1), h = al * f * Math.cos(Math.PI * (u / B)) , z = w * Math.sqrt(Math.max(0, .9 * RV * RV - h * h)) * .95; return [X(i, .02 + .96 * u), y + h * (i % 2 && nb % 2 === 0 ? -1 : 1), z]; };
    const vap = (u, j) => { const x = .06 + ((j * .618) % 1 - .06) * Math.min(1, u * 2.2) * .97, w = ((j * .377) % 1) * 2 - 1, h = RV * (.86 - 1.72 * Math.pow(u, 1.4)), z = w * Math.sqrt(Math.max(0, .85 * RV * RV - h * h)); return [X(i, x), y + h, z, u < .45 ? 1.35 : .75]; };
    const q = gotas(N, .046, R.steam ? vap : liq); P('coraza').add(q.m); A.gotas.push(q);
    if (R.steam) { const z = rebanada(RV - .02, -RV + .02, -RV * .72, LV - .06, new T.MeshStandardMaterial({ color: 0x9fd0f5, transparent: true, opacity: .75, roughness: .2, toneMapped: false })); z.position.set(xa + .03, y, 0); P('coraza').add(z); }
  }
  // las boquillas: la coraza entra arriba y sale abajo por el otro extremo; los tubos entran por abajo del canal y salen arriba
  const rs = .1 + .05 * RV, rn = .085 + .05 * RV, lc = .34 + .22 * RV, xc = xa - .06 - lc * .55, N = P('boquillas'), xs = [];
  for (let i = 0; i < Ns; i++) { xs.push([X(i, .06), X(i, .94)]); if (i) { const p = [[xs[i - 1][1], Y[i - 1] - RV, 0], [xs[i - 1][1], Y[i] + RV, 0]]; const t = tubo(p, rs, {}); N.add(t.g); A['u' + i] = t; [.12, -.12].forEach(d => N.add(brida(rs * 1.6, p[0][0], (p[0][1] + p[1][1]) / 2 + d * .001, 0, 'y', rs * .8))); const w = tubo([[xc, Y[i] + RV - .03, 0], [xc, Y[i - 1] - RV + .03, 0]], rn, {}); N.add(w.g, brida(rn * 1.6, xc, (Y[i] + Y[i - 1]) / 2, 0, 'y', rn * .8)); A['w' + i] = w; } }
  const s0 = [xs[0][0], Y[0] + RV, 0], s1 = [xs[Ns - 1][1], Y[Ns - 1] - RV, 0], t0 = [xc, Y[Ns - 1] - RV + .02, 0], t1 = [xc, Y[0] + RV - .02, 0];
  // las líneas de llegada, cada una con su bomba; el vapor llega por una línea alta con su válvula
  const w = potencias(R, G0.est(R0)), pt = bombaMotor(xa - lc - 1.15, .95, w.st, -1), pB = P('bombas'); pB.add(pt); const a = pt.userData.sal, yt = Y[0] + RV + .62;
  const LI = P('lineas'), EN = P('entradas'); A.lt = tubo([a, [a[0], t0[1] - .36, a[2]], [xc, t0[1] - .36, a[2]], [xc, t0[1] - .36, 0], t0], rn * .8, { codo: .2 }); LI.add(A.lt.g, brida(rn * 1.5, xc, t0[1] - .06, 0, 'y', rn * .7));
  if (R.steam) { A.ls = tubo([[s0[0] - 2.1, yt, 0], [s0[0], yt, 0], s0], rs, { codo: .25 }); A.pvap = [s0[0] - 2.1, yt, 0]; LI.add(boquilla([s0[0] - 2.05, yt, 0], [-1, 0, 0], rs, .06)); }
  else { const ps = bombaMotor(xa - lc - 1.15, -1.0, w.ss, -1), b = ps.userData.sal; pB.add(ps); A.ls = tubo([b, [b[0], yt, b[2]], [s0[0], yt, b[2]], [s0[0], yt, 0], s0], rs * .8, { codo: .25 }); A.bs = ps; }
  LI.add(A.ls.g, brida(rs * 1.6, s0[0], s0[1] + .1, 0, 'y', rs * .7));
  A.ent = [boquilla(s0, [0, 1, 0], rs, .16, { flecha: -1, s: .5 }), boquilla([xc, t0[1], 0], [0, -1, 0], rn, .16, { flecha: -1, s: .5 })]; EN.add(...A.ent); A.lineas = [LI, pB]; A.entradas = [EN];
  A.sal = [boquilla(s1, [0, -1, 0], rs, .16), boquilla(t1, [0, 1, 0], rn, .2, { flecha: 1, s: .5 })]; const fs = s1[0] < 0 ? -1 : 1, bs = boquilla([s1[0], s1[1] - .28, 0], [0, 0, 1], rs * .9, RV + .3, { flecha: 1, s: .5 }), cd = malla(new T.SphereGeometry(rs * 1.25, 20, 14), MAT.acero, s1[0], s1[1] - .28, 0); N.add(...A.sal, bs, cd); A.sale = bs;
  A.te = [termo([a[0] + .5, t0[1] - .36, a[2]], [0, 1, 0], .13), termo(R.steam ? [s0[0] - 1.2, yt, 0] : [s0[0] - .7, yt, -1.0], [0, 1, 0], .13), termo([s1[0], s1[1] - .28, RV * .55 + .1], [fs, .2, 0], .12), termo([xc, t1[1] + .1, 0], [-1, .3, 0], .12)]; LI.add(A.te[0], A.te[1]); N.add(A.te[2], A.te[3]);
  // el corte ampliado de la pared
  A.muestra = muestra(xb + (AES ? 2.3 : 2), 1.35, .75, { giro: -.42 }); G.add(A.muestra.g);
  // los puntos de los rótulos
  const hs = R.hotShell, in_s = R.steam ? [s0[0] - 1.6, yt, 0] : [A.bs.userData.sal[0], yt * .62, -1], in_t = [a[0] + .35, t0[1] - .36, a[2]], ou_s = bs.userData.punta, ou_t = A.sal[1].userData.punta; const o = A.an;
  Object.assign(o, hs ? { hi: in_s, lhi: R.steam ? 'a' : 'i', ho: ou_s, lho: 'd', ci: in_t, lci: 'b', co: ou_t, lco: 'a' } : { hi: in_t, lhi: 'b', ho: ou_t, lho: 'a', ci: in_s, lci: 'i', co: ou_s, lco: 'd' });
  o.medio = [LV * .24, Y[0] + RV + .04, 0]; o.f1 = [-LV * .16, Y[0] + RV + .04, 0]; o.f2 = [LV * .3, Y[Ns - 1] - RV * .6, RV * .7]; o.lf2 = 'b'; o.f3 = [xb + lc * .9, Y[0], 0]; o.lf3 = 'd'; o.f4 = [xb + lc * .6, Y[Ns - 1] - RV * .4, .1]; o.lf4 = 'd';
  o.dt = ou_t; o.ldt = 'i'; o.ds = [LV * .1, Y[0] - RV * .4, RV]; o.lds = 'b'; o.ut = [LV * .3, Y[0] + RV, 0]; o.lut = 'a'; o.bt = pt.userData.eje; o.lbt = 'd'; o.es = A.ent[0].userData.punta; o.et = A.ent[1].userData.punta; if (A.bs) { o.bs = A.bs.userData.eje; o.lbs = 'i'; }
  A.an0 = { hi: o.hi, lhi: o.lhi, ci: o.ci, lci: o.lci }; A.an1 = hs ? { hi: o.es, lhi: 'd', ci: o.et, lci: 'i' } : { hi: o.et, lhi: 'i', ci: o.es, lci: 'd' };
  A.detalle = r => [[0, Y[Ns - 1] - RV * .8, RV * .5], 'b', 'Tubos de ' + un(g.d * 1000, 2, 'mm'), num(g.Nt, 0) + (Ns > 1 ? ' por coraza, ' : ', ') + Np + ' pasos'];
  A.poner = (R1, st, q, e) => {
    const R = R1.st, D = datos(R, q, e); A.R0 = R1; const { P: Pf, tono } = D, met = D.metal;
    Pf.units.forEach((u, i) => {
      A.fondos[i].poner(x => claro(tono(en(u.shell, i % 2 ? 1 - x : x)), -.12)); A.gotas[i].poner({ tono: (x, j) => claro(tono(en(u.shell, R.steam ? 0 : x)), R.steam ? .5 : .18), vel: D.vs * .16 / Math.sqrt(LV / 5) });
      const Tp = p => x => en(u.tubes[p], i % 2 ? 1 - x : x), cabo = (p, f) => { const y = u.dirs[p] > 0 === (f === 0); return u.tubes[p][y ? 0 : u.tubes[p].length - 1]; };
      A.haces[i].forEach((h, p) => { if (!h || !u.tubes[p]) return; const f = Tp(p); h.c.poner(met ? () => met : x => tono(f(x)), D.vt * (i % 2 ? -1 : 1) * u.dirs[p]); });
      const pone = (c, x) => { const z = tono(Tp(c.p)(x)); if (c.m) c.m.color.setRGB(z[0] / 255, z[1] / 255, z[2] / 255, T.SRGBColorSpace); else c.geos.forEach(g => pinta(g, () => met || z)); };
      A.camaras[i].cs.forEach(c => pone(c, 0)); A.camaras[i].ct.forEach(c => pone(c, 1));
    });
    const m = Pf.mids || []; for (let i = 1; i < Ns; i++) { const s = tono(en(Pf.units[i].shell, 0)), u = Pf.units[i], t = tono(en(u.tubes[Np - 1], i % 2 ? 1 : 0)); A['u' + i].poner(() => s, D.vs); A['w' + i].poner(() => t, D.vt); }
    const cs = tono(D.Tsi), ct = tono(D.Tti); A.ls.poner(() => cs, D.vs); A.lt.poner(() => ct, D.vt); A.sale.userData.tono(tono(D.Tso)); A.sal[1].userData.tono(tono(D.Tto));
    const f = x => (x - D.lo) / Math.max(D.hi - D.lo, .1); [D.Tti, D.Tsi, D.Tso, D.Tto].forEach((x, i) => A.te[i].userData.poner(f(x))); ponerMuestra(A, R, D, q);
    const l = ['dentro', 'balance', 'costo'].includes(D.c); A.lineas.forEach(g => mostrar(g, l)); A.entradas.forEach(g => mostrar(g, !l)); A.ent[0].userData.tono(cs); A.ent[1].userData.tono(ct); Object.assign(A.an, l ? A.an0 : A.an1);
  };
  A.mover = dt => { A.haces.forEach(h => h.forEach(p => p && p.c.mover(dt))); A.gotas.forEach(q => q.mover(dt)); A.ls.mover(dt); A.lt.mover(dt); for (let i = 1; i < Ns; i++) { A['u' + i].mover(dt); A['w' + i].mover(dt); } };
  return A;
}
export const alt = 'El intercambiador de tubos y coraza en tres dimensiones, con la coraza abierta: el haz con sus pasos, los bafles, el canal, el cabezal de atrás, las boquillas, los apoyos y las bombas que alimentan cada lado.';
const EQ = ['coraza', 'haz', 'bafles', 'canal', 'cabezal', 'boquillas', 'apoyos'], LIN = ['lineas', 'bombas'];
export const focos = {
  dentro: { partes: [...EQ, ...LIN], dir: [-.3, .3, 1], margen: { x: 1.02, y: 1.04 } },
  balance: { partes: [...EQ, ...LIN], dir: [-.85, .3, 1], margen: { x: 1.08, y: 1.06 } },
  mldt: { partes: [...EQ, 'entradas'], dir: [.04, .14, 1], margen: { x: 1.06, y: 1.08 } },
  coef: { partes: ['muestra', ...EQ, 'entradas'], dir: [-.05, .2, 1], margen: { x: 1.03, y: 1.06 }, alto: -.3 },
  ensuciamiento: { partes: ['muestra', ...EQ, 'entradas'], dir: [.3, .26, 1], margen: { x: 1.03, y: 1.06 } },
  costo: { partes: [...EQ, ...LIN], dir: [-.52, .42, 1], margen: { x: 1.03, y: 1.05 } }
};
export const { escenas, rotulos, leyenda, tiempo } = G0;
export const irA = { coraza: 'st-dentro', haz: 'st-coef', bafles: 'st-coef', canal: 'st-balance', cabezal: 'st-mldt', muestra: 'st-ensuciamiento', bombas: 'st-costo', boquillas: 'st-balance' };
const vel = u => u == null ? '' : ', a ' + un(u, 2, 'm/s') + '. Se ve en cámara lenta';
export const nombres = {
  coraza: R => ['Coraza', un(R.st.geo.Ds * 1000, 0, 'mm') + ' por ' + un(R.st.geo.L, 2, 'm') + '; el diámetro va ampliado'], haz: R => ['Haz de tubos', num(R.st.geo.Nt, 0) + ' tubos en ' + R.st.geo.Np + ' pasos' + vel(R.st.tube.u)],
  bafles: R => ['Bafles segmentados', num(R.st.geo.Nb, 0) + ', cada ' + un(R.st.geo.B * 1000, 0, 'mm') + ', con el corte del 25' + NB + '%'], canal: R => ['Canal', R.st.geo.Np + ' pasos por tubos; el tipo es ' + R.st.geo.head.id], cabezal: R => [R.st.geo.head.id === 'AES' ? 'Cabezal flotante' : 'Cabezal de atrás', R.st.geo.head.long],
  boquillas: R => ['Boquillas y líneas', may(R.st.hf.short) + ' y ' + R.st.cf.short], apoyos: () => ['Sillas de apoyo', 'Llevan el peso al piso'], lineas: R => ['Líneas de llegada', may(R.st.hf.short) + ' y ' + R.st.cf.short], entradas: () => ['Boquillas de entrada', ''], muestra: () => ['Pared del tubo, ampliada', 'El grueso de cada capa es su parte de 1/U'], bombas: () => ['Bombas de alimentación', 'Pagan la caída de presión de cada lado; no van a escala']
};
