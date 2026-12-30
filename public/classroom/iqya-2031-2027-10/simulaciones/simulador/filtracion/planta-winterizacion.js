/* La winterización del aceite: TK-201 A con su camisa de glicol y su agitador, la purga del agua del fondo, la bomba P-201, el
   filtro de placas F-201 en corte y el recipiente del aceite claro. Las gotas de agua, su caída, la carga de las placas y los
   niveles salen del modelo; las gotas y el paso entre placas van ampliados. */
import { tuberia, granos, azar, degradado, flecha } from '../piezas3d.js';
import { accesorio } from '../bombeo.js';
import { T, MAT, malla, cil, caja, aro, abierto, barra, varilla, brida, liquido, tenir, parte, fuera, entre, eje, mezcla, AGUA, GLICOL, CLARO, TURBIO, aceite, MATS, camisa, cabezal, reloj, tablero, centrifuga, cono, frasco } from './piezas.js';
import M from './modelo.js';
const XL = window.XL, { num, un, NB } = XL;
const N1 = 500, N2 = 180, ESC = { enfriado: 'tanque', reposo: 'gotas', filtro: 'filtro' };
// el tamaño dibujado sigue al del lote, suavizado para que quepan los tanques más grandes
const largo = v => 2.2 * Math.pow(v / .627, .6);
export const firma = (R, s) => [R.D.toFixed(3), R.H.toFixed(3), s.placas].join();

export function armar(R, s) {
  const G = new T.Group(), A = { G }, r = largo(R.D) / 2, H = largo(R.H), hs = H * 1.24, xt = -1.75 - r, yb = 1.5, hc = .44, a0 = 1.25;
  /* TK-201 A: la pared de vidrio, la camisa abierta al frente con su glicol, la tapa, las patas y el agitador */
  const tq = parte(new T.Group(), 'tanque'), cam = parte(new T.Group(), 'camisa'), mG = liquido(0xffffff, 1); tenir(mG, GLICOL); G.add(tq, cam);
  tq.add(abierto(r, hs, MAT.vidrio, xt, yb + hs / 2, 0), aro(r, .03, MAT.acero, xt, yb, 0), aro(r + .02, .045, MAT.acero, xt, yb + hs, 0), cil(r + .06, .05, MAT.acero, xt, yb + hs + .05, 0, 64));
  const gj = .15, hj = H * .96; cam.add(camisa(r + .01, gj, hj, a0, xt, yb, 0, MAT.lamina, mG));
  for (let i = 1; i < 6; i++) [a0, -a0].forEach(a => { const c = caja(gj, .025, .05, MAT.acero, xt + Math.sin(a) * (r + gj / 2), yb + hj * i / 6, Math.cos(a) * (r + gj / 2)); c.rotation.y = a - Math.PI / 2; cam.add(c); });
  const co = malla(new T.LatheGeometry([[.07, 0], [r, hc]].map(p => new T.Vector2(...p)), 56), MAT.vidrio, xt, yb - hc, 0, false); co.renderOrder = 3; tq.add(co);
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, x = xt + Math.sin(a) * (r + .08), z = Math.cos(a) * (r + .08); tq.add(barra([x, 0, z], [x, yb + .25, z], .09, MAT.acero), cil(.1, .04, MAT.acero, x, .02, z, 20)); }
  for (let i = 0; i < 4; i++) { const p = k => { const a = Math.PI / 4 + k * Math.PI / 2; return [xt + Math.sin(a) * (r + .08), .5, Math.cos(a) * (r + .08)]; }; if (i !== 3) tq.add(barra(p(i), p(i + 1), .05, MAT.acero)); }
  const ag = parte(new T.Group(), 'agitador'), rot = new T.Group(); rot.position.set(xt, 0, 0); ag.add(cabezal(xt, yb + hs + .07, 0, .8), rot); G.add(ag);
  rot.add(cil(.035, hs - .15, MAT.acero, 0, yb + hs / 2 + .1, 0, 16)); [.22, .62].forEach(f => { const y = yb + H * f; rot.add(cil(.09, .14, MAT.acero, 0, y, 0, 20)); for (let k = 0; k < 4; k++) { const b = new T.Group(), p = caja(r * .5, .15, .025, MAT.acero, r * .29, 0, 0); p.rotation.x = -.78; b.add(p); b.position.y = y; b.rotation.y = k * Math.PI / 2; rot.add(b); } });
  /* el aceite, el agua del fondo, las gotas libres, las que salen de solución y la gota de corte */
  const mA = liquido(0xffffff, .46), mW = liquido(0xffffff, .92); mA.depthWrite = false; tenir(mW, AGUA); const ol = cil(r - .02, 1, mA, xt, yb, 0, 56), oc = cono(r - .02, hc, .06, mA, xt, yb - hc + .005, 0), wf = parte(cono(r - .008, hc, .068, mW, xt, yb - hc, 0), 'agua'); ol.renderOrder = 2; oc.renderOrder = 2; wf.renderOrder = 3; oc.userData.poner(1); parte(ol, 'aceite'); parte(oc, 'aceite'); G.add(ol, oc, wf);
  const mD = new T.MeshStandardMaterial({ color: 0x3f8cf0, roughness: .25, emissive: 0x1d56b0, emissiveIntensity: .5, transparent: true }), esf = new T.SphereGeometry(1, 10, 8), g1 = granos(N1, esf, mD), g2 = granos(N2, esf, mD); g1.renderOrder = g2.renderOrder = 3; const gc = malla(new T.SphereGeometry(.075, 20, 14), MAT.amarillo, 0, 0, 0, false); fuera(gc); gc.castShadow = false; G.add(g1, g2, gc);
  /* el termómetro, el enfriador de glicol con sus dos líneas y la válvula de la camisa */
  const tt = parte(reloj(xt + r * .55, yb + hs + .07, .35, .2, .24, 0), 'termometro'); tt.add(cil(.02, hs * .7, MAT.acero, 0, -.44 - hs * .35, -.02, 10)); G.add(tt);
  const xe = xt - r - 1.9, ze = -1.5, en = fuera(parte(new T.Group(), 'enfriador')); en.add(caja(1.7, 1.5, 1.2, MATS.tablero, xe, .9, ze), caja(1.8, .1, 1.3, MAT.estructura, xe, .05, ze), cil(.42, .16, MAT.oscuro, xe - .25, 1.72, ze, 36), aro(.42, .03, MAT.acero, xe - .25, 1.8, ze));
  for (let i = 0; i < 9; i++) en.add(caja(1.1, .035, .03, MAT.oscuro, xe - .2, .5 + i * .11, ze + .61)); for (let i = -3; i < 4; i++) en.add(caja(.84 * Math.cos(i * .22), .02, .02, MAT.acero, xe - .25, 1.81, ze + i * .11)); en.add(caja(.32, .22, .02, MATS.pantalla, xe + .6, 1.3, ze + .61)); G.add(en);
  const al = -2.15, px = xt + Math.sin(al) * (r + gj), pz = Math.cos(al) * (r + gj), lin = pts => fuera(parte(tuberia(pts, { r: .065, gota: .024, gotaColor: 0xffffff, op: .95, max: 60 }), 'glicol'));
  const frio = lin([[xe + .86, .5, ze - .1], [px - .45, .5, ze - .1], [px - .45, yb + .2, pz], [px, yb + .2, pz]]), cal = lin([[px, yb + hj - .2, pz], [px - .3, yb + hj - .2, pz], [px - .3, yb + hj - .2, ze + .2], [xe + .2, yb + hj - .2, ze + .2], [xe + .2, 1.66, ze + .2]]); G.add(frio, cal);
  const v1 = fuera(parte(accesorio('globe', [(xe + .86 + px - .45) / 2, .5, ze - .1], [1, 0, 0], .065), 'glicol')); G.add(v1);
  /* la purga del fondo con su frasco */
  const pu = parte(tuberia([[xt, yb - hc + .02, 0], [xt, .72, 0]], { r: .07, op: .95, max: 1 }), 'agua'), vp = parte(accesorio('ball', [xt, .88, 0], [0, -1, 0], .06), 'agua'), fr = parte(frasco(xt, .06, 0, .24, .46, liquido(0x4a90e8, .9)), 'agua'); pu.userData.tuberia.poner({ color: AGUA, n: 0 }); G.add(pu, vp, fr, caja(.7, .06, .7, MAT.estructura, xt, .03, 0));
  /* P-201 y su succión desde el costado del fondo, por encima del agua */
  const P = centrifuga(-.75, .56, .12, .18, 'bomba'), sx = P.succion, dx = P.descarga; G.add(P.g); A.P = P;
  const y1 = yb + .12, sale = [xt + r - .03, y1, 0], suc = parte(tuberia([sale, [-1.45, y1, 0], [-1.45, sx[1], sx[2]], sx], { r: .075, gota: .026, max: 70 }), 'linea'); G.add(suc, parte(brida(.15, xt + r + .1, y1, 0, 'x', .07), 'linea'), parte(accesorio('ball', [-1.45, 1.12, .06], [0, -1, 0], .07), 'linea'));
  /* F-201: el cabezal fijo, los marcos y las placas cortados por la mitad, el cabezal móvil con su tornillo y las dos barras */
  const n = s.placas, F = parte(new T.Group(), 'filtro'), sep = .24, esp = .13, Lp = n * (sep + esp) + sep, k = Math.min(1, 2.75 / Lp), se = sep * k, pl = esp * k, xf = 1.05, x0 = xf + .2, y0 = 1.12, y2 = 2.52, ym = (y0 + y2) / 2, zb = .78, zf = -.7, L = Lp * k, x9 = x0 + L; G.add(F);
  F.add(caja(.2, 1.72, 1.66, MATS.tablero, xf + .1, ym, 0), caja(.14, 1.66, 1.5, MATS.tablero, x9 + .07, ym, 0)); const xr = x9 + .95; F.add(caja(.14, .6, 1.66, MATS.tablero, xr, ym, 0));
  [-1, 1].forEach(z => { F.add(varilla([xf + .2, ym, z * zb], [xr, ym, z * zb], .045, MAT.acero), barra([xf + .1, 0, z * .6], [xf + .1, .9, z * .6], .1), barra([xr, 0, z * .6], [xr, ym - .3, z * .6], .1), barra([xf + .1, .12, z * .6], [xr, .12, z * .6], .07), caja(.24, .16, .1, MATS.tablero, x9 + .07, ym, z * .76)); }); [xf + .1, xr].forEach(x => F.add(barra([x, .12, -.6], [x, .12, .6], .07)));
  F.add(eje(cil(.055, xr - x9 + .25, MAT.acero, (x9 + xr) / 2 + .2, ym, 0, 20)), eje(cil(.12, .1, MAT.acero, xr + .12, ym, 0, 24))); const vol = new T.Group(); vol.add(aro(.27, .03, MAT.azul)); for (let i = 0; i < 3; i++) { const b = caja(.52, .03, .035, MAT.azul); b.rotation.y = i * Math.PI / 3; vol.add(b); } vol.position.set(xr + .34, ym, 0); vol.rotation.z = Math.PI / 2; F.add(vol);
  const mT = liquido(0xffffff, 1), mC = liquido(0xffffff, 1), moj = []; A.esp = [];
  for (let j = 0; j <= n; j++) {
    const x = x0 + j * (se + pl) + se / 2, llega = j % 2 === 0, m = llega ? mT : mC, w = se * .94;
    F.add(caja(w, .13, .72, MATS.poli, x, y0 - .005, -.36), caja(w, .13, .72, MATS.poli, x, y2 + .005, -.36), caja(w, y2 - y0, .1, MATS.poli, x, ym, zf + .02), caja(w * .98, y2 - y0 - .12, .62, m, x, ym, -.335));
    F.add(caja(w * .4, .12, .02, m, x, llega ? y0 + .03 : y2 - .03, .001)); A.esp.push({ x, llega });
    if (j === n) break; const xp = x + se / 2 + pl / 2, hp = y2 - y0 + .1, seca = parte(caja(pl * .92, hp, .73, MATS.placa, xp, ym, -.36), 'placas'), mo = parte(caja(1, hp - .12, .02, MATS.mojada, xp, ym, .002), 'placas'); F.add(seca, mo); moj.push({ mo, x: xp, d: llega ? 1 : -1 });
  }
  // los dos canales que recorren las placas, a ras del corte
  const canal = (y, m) => { const c = eje(cil(.042, L, m, x0 + L / 2, y, .003, 16)); F.add(c); }; canal(y0 - .02, mT); canal(y2 + .02, mC);
  /* la descarga de la bomba, la línea del aceite claro y el recipiente */
  const xc = x9 + 2.15, tr = parte(new T.Group(), 'claro'), mR = liquido(0xffffff, .82), rr = .72, hr = 1.75, yr = .32, li = cil(rr - .025, 1, mR, xc, yr, 0, 48); tr.add(cil(rr + .03, .06, MAT.acero, xc, yr - .03, 0), abierto(rr, hr, MAT.vidrio, xc, yr + hr / 2, 0), aro(rr, .03, MAT.acero, xc, yr, 0), aro(rr, .035, MAT.acero, xc, yr + hr, 0), li, caja(1.5, .08, 1.5, MAT.estructura, xc, .2, 0)); [-1, 1].forEach(a => [-1, 1].forEach(b => tr.add(caja(.1, .18, .1, MAT.estructura, xc + a * .62, .09, b * .62)))); G.add(tr);
  const y3 = y2 + .62, tT = parte(tuberia([dx, [dx[0], y0 - .02, dx[2]], [dx[0] + .35, y0 - .02, dx[2]], [xf - .3, y0 - .02, .003], [xf, y0 - .02, .003]], { r: .075, gota: .026, max: 70, codo: .16 }), 'linea'), tC = parte(tuberia([[xf, y2 + .02, .003], [xf - .32, y2 + .02, .003], [xf - .32, y3, -.0], [xc, y3, 0], [xc, yr + hr - .25, 0]], { r: .07, gota: .024, max: 120 }), 'claro'); G.add(tT, tC);
  [y0 - .02, y2 + .02].forEach(y => G.add(parte(brida(.15, xf - .06, y, .003, 'x', .07), 'linea')));
  // el transmisor de caída de presión, entre la línea que llega y la que sale
  const pd = parte(reloj(xf - .62, ym + .02, .1, .2, .1, 0), 'caida'); G.add(pd, parte(varilla([xf - .62, y0 - .02, .06], [xf - .62, ym + .2, .06], .016), 'caida'), parte(varilla([xf - .62, ym + .5, .06], [xf - .62, y2 + .02, .06], .016), 'caida'), parte(varilla([xf - .62, y2 + .02, .06], [xf - .32, y2 + .02, .02], .016), 'caida'));
  // el aceite que cruza las placas y las gotas de agua que se quedan en ellas
  const Nf = 150, gf = granos(Nf, new T.SphereGeometry(.02, 8, 6), new T.MeshBasicMaterial({ color: 0xfff6d8 })), gw = granos(Nf, new T.SphereGeometry(.028, 8, 6), mD); gf.renderOrder = gw.renderOrder = 5; F.add(gf, gw);
  G.add(tablero(-.35, -1.25, 1.35, .1));

  const v = Array.from({ length: N1 }, (_, i) => ({ u: azar(i, 1.3), a: azar(i, 2.7) * 6.283, q: Math.sqrt(azar(i, 4.1)) * .94, y: azar(i, 6.7) })), w2 = Array.from({ length: N2 }, (_, i) => ({ a: azar(i, 3.3) * 6.283, q: Math.sqrt(azar(i, 5.9)) * .95, y: azar(i, 8.3) }));
  Object.assign(A, { xt, r, H, hs, yb, hc, xf, x0, x9, L, y0, y2, ym, xc, y3, r0: rr, placas: moj, gc: [xt, yb, 0], tt: [xt + r * .55, yb + hs + .75, .35], pd: [xf - .62, ym + .32, .1], fr: [xt, .4, 0] });
  let q0 = {}, t = 0, giro = 0;
  const dibujar = () => {
    const { e, h, Hn, nl, ns, mezcla: mz } = q0, a = mz ? t * .9 : 0;
    for (let i = 0; i < N1; i++) {
      const d = v[i]; if (i >= nl) { g1.userData.quitar(i); continue; } const D = R.da * Math.pow(R.db / R.da, d.u), y = d.y * R.H - R.v(D) * h * 3600 - (e === 'filtro' ? q0.p * R.H : 0);
      if (y <= 0) { g1.userData.quitar(i); continue; } const an = d.a + a * (1.4 - d.q), yy = mz ? (((y / R.H + .12 * Math.sin(t * .7 + d.a * 3)) % 1) + 1) % 1 : y / R.H, k = entre(.05 * D / 16.4e-6, .013, .07);
      g1.userData.poner(i, xt + Math.sin(an) * d.q * (r - .09), yb + yy * H * .985, Math.cos(an) * d.q * (r - .09), k);
    }
    for (let i = 0; i < N2; i++) { const d = w2[i], y = d.y - (e === 'filtro' ? q0.p : 0); if (i >= ns || y <= 0) { g2.userData.quitar(i); continue; } const an = d.a + a * (1.4 - d.q), yy = mz ? (((y + .12 * Math.sin(t * .7 + d.a * 5)) % 1) + 1) % 1 : y; g2.userData.poner(i, xt + Math.sin(an) * d.q * (r - .07), yb + yy * H * .985, Math.cos(an) * d.q * (r - .07), .014); }
    g1.userData.listo(); g2.userData.listo();
    // cada traza sube por el canal, entra a un marco de aceite turbio, cruza una placa y sale por el canal de arriba
    const V = q0.vf, frac = entre(q0.agua / 900, .04, 1);
    for (let i = 0; i < Nf; i++) {
      const j = Math.floor(azar(i, 1.9) * n), P0 = moj[j], ent = A.esp[P0.d > 0 ? j : j + 1].x, sal = A.esp[P0.d > 0 ? j + 1 : j].x, u = (azar(i, 7.1) + t * V * .16) % 1, yc = y0 + .16 + azar(i, 3.7) * (y2 - y0 - .32), za = .03, c = [y0 - .02, y2 + .02], ag2 = azar(i, 9.3) < frac * .5;
      const S = [[x0, c[0]], [ent, c[0]], [ent, yc], [sal, yc], [sal, c[1]], [x0, c[1]]], Ls = S.slice(1).map((b, m) => Math.hypot(b[0] - S[m][0], b[1] - S[m][1])), T0 = Ls.reduce((x, y) => x + y, 0); let d = u * T0, m = 0; while (m < 4 && d > Ls[m]) d -= Ls[m++]; const f = Ls[m] ? Math.min(1, d / Ls[m]) : 0, x = S[m][0] + (S[m + 1][0] - S[m][0]) * f, y = S[m][1] + (S[m + 1][1] - S[m][1]) * f, tras = m > 3 || (m === 3 - 0 && P0.d * (x - P0.x) > 0) || m >= 4 || (m === 2 && P0.d * (x - P0.x) > -pl * .3) || m === 3;
      if (ag2 && (!tras || q0.pasa)) { gw.userData.poner(i, x, y, za); gf.userData.quitar(i); } else if (ag2) { gw.userData.quitar(i); gf.userData.quitar(i); } else { gf.userData.poner(i, x, y, za); gw.userData.quitar(i); }
    }
    gf.userData.listo(); gw.userData.listo();
  };
  A.poner = (R1, st, q, e) => {
    R = R1; const p = q ? q.p : 1, enf = e === 'enfriado', fil = e === 'filtro', Tn = enf ? st.Tllega + (Math.min(st.T, st.Tllega) - st.Tllega) * p : st.T, h = enf ? 0 : e === 'reposo' ? p * st.reposo : st.reposo;
    const sale = enf ? Math.max(0, R.wLl - M.disuelta(Tn)) : R.sale, caido = R.etaEn(h) * st.libre, queda = st.libre - caido, pf = fil ? p : 0, sat = R.carga > 0 ? 1 / R.carga : 9, pasa = fil && pf > sat;
    Object.assign(A, { T: Tn, h, sale, caido, queda, susp: queda + sale, p: pf, pasa, carga: Math.min(1, R.carga * pf), retenida: Math.min(1, R.carga * pf) * st.cap * R.A, V: R.V * pf });
    A.mgSale = pasa ? R.mgkg : 0; const mgMed = pasa ? R.mgkg * (1 - sat / pf) : 0;
    tenir(mA, aceite(A.susp)); tenir(mT, aceite(fil ? R.mgkg : A.susp)); tenir(mC, aceite(A.mgSale)); tenir(mR, aceite(mgMed)); const nivel = Math.max(.02, H * (1 - pf)); ol.scale.y = nivel; ol.position.y = yb + nivel / 2; A.sup = yb + nivel;
    const kw = g => Math.cbrt(entre(g / 500, 0, 1)); wf.userData.poner(fil ? 0 : kw(caido) * .98); fr.userData.poner(fil && caido > 0 ? .4 * kw(caido) : 0); A.yw = yb - hc + kw(caido) * hc;
    pu.userData.tuberia.poner({ vacio: false, color: caido > 0 && !fil ? AGUA : aceite(A.susp) });
    tt.userData.poner(Tn / 30); pd.userData.poner(R.dp / st.dpAdm * .8); const cor = !fil && isFinite(R.dc) && e === 'reposo' && p > 0 ? 1 - p : -1; gc.visible = cor >= 0 && cor < 1.01; gc.position.set(xt + r * .34, yb + Math.max(.0, cor) * H, r * .62); A.yc = gc.position.y;
    moj.forEach(o => { const f = Math.max(.001, A.carga); o.mo.scale.x = pl * .92 * f; o.mo.position.x = o.x - o.d * pl * .46 * (1 - f); o.mo.visible = A.carga > .005; });
    const vl = pf ? Math.max(.02, 1.5 * p) : .02; li.scale.y = entre(fil ? 1.5 * p : 0, .02, hr - .05); li.position.y = yr + li.scale.y / 2; li.visible = fil && p > .005; A.sr = yr + (li.visible ? vl : 0);
    const vq = entre(.75 * Math.sqrt(R.Q / 2.69e-5), .25, 1.7), nw = entre(R.mgkg / 900, 0, 1) * 5; q0 = { e, h, p: pf, mezcla: enf, nl: Math.round(st.libre / 2), ns: Math.round(sale / 2), agua: R.mgkg, pasa, vf: fil ? vq * entre(Math.sqrt(6 / st.placas), .7, 1.9) : 0 };
    [suc, tT].forEach(x => { x.children[2].material.color.setRGB(...AGUA.map(c => c / 255), T.SRGBColorSpace); x.userData.tuberia.poner({ color: aceite(fil ? R.mgkg : A.susp), n: fil ? nw : 0, vel: vq }); }); tC.children[2].material.color.set(pasa ? 0x4a90e8 : 0xffffff); tC.userData.tuberia.poner({ color: aceite(A.mgSale), n: fil ? 4 : 0, vel: vq, vacio: !fil });
    const ca = aceite(fil ? R.mgkg : A.susp); P.q.poner({ rel: 1, n: fil ? 1 : 0, vel: vq, giro: fil ? 5 : 0, cav: 0, colores: () => ca });
    const vg = enf ? 1 : .22; frio.userData.tuberia.poner({ color: GLICOL, n: 5, vel: vg }); cal.userData.tuberia.poner({ color: mezcla(GLICOL, [178, 226, 170], enf ? 1 - p * .6 : .2), n: 5, vel: vg }); A.mover(0);
  };
  A.mover = dt => { t += dt; if (q0.mezcla) { giro += dt * 2.4; rot.rotation.y = giro; } [frio, cal, suc, tT, tC].forEach(x => x.userData.tuberia.mover(dt)); if (q0.e === 'filtro') P.q.mover(dt); dibujar(); };
  return A;
}

export const alt = 'La winterización en tres dimensiones: el tanque TK-201 A con su camisa de glicol y su agitador, la purga del agua, la bomba P-201, el filtro de placas F-201 en corte y el recipiente del aceite claro.';
export const escenas = ESC;
export const focos = {
  todo: { dir: [-.3, .26, 1], margen: { x: 1.06, y: 1.1 } },
  tanque: { partes: ['tanque', 'camisa', 'agitador', 'aceite', 'agua', 'termometro'], dir: [-.3, .24, 1], margen: { x: 1.2, y: 1.06 } },
  gotas: { partes: ['aceite', 'agua', 'camisa'], dir: [-.2, .16, 1], margen: { x: 1.2, y: 1.22 } },
  filtro: { partes: ['filtro', 'placas', 'caida', 'claro'], dir: [-.1, .2, 1], margen: { x: 1.08, y: 1.1 } }
};
export const irA = { tanque: 'enfriado', camisa: 'enfriado', termometro: 'enfriado', agitador: 'enfriado', aceite: 'reposo', agua: 'reposo', filtro: 'filtro', placas: 'filtro', caida: 'filtro', bomba: 'filtro', claro: 'filtro' };
const mg = v => un(v, 0, 'mg/kg'), C = v => un(v, 1, '°C'), mbar = b => un(b * 1000, b * 1000 < 10 ? 1 : 0, 'mbar'), gr = v => un(v, v < 100 ? 1 : 0, 'g'), litros = v => un(v * 1000, 0, 'L'), hor = h => un(h, 1, 'h');
const placasTxt = n => n + NB + (n === 1 ? 'placa' : 'placas');
export function rotulos(f, R, s, q, A, e) {
  const { xt, yb, H, r } = A, kg = R.kg / 1000, enf = e === 'enfriado', L = [];
  const temp = { en: A.tt, corre: .2, lado: 'd', t: 'Aceite', v: C(A.T) }, lote = { en: [xt - r * .97, A.sup, 0], corre: .3, lado: 'i', t: 'Lote', v: un(R.kg, 0, 'kg') + ' · ' + litros(R.V) };
  if (f === 'todo') return [temp, lote, { en: [xt + .1, A.yw * .5 + (yb - A.hc) * .5, .1], corre: r, lado: 'i', t: 'Agua del fondo', v: gr(A.caido * kg) }, { en: A.pd, lado: 'i', corre: .22, t: 'Caída en las placas', v: mbar(R.dp) }, { en: [(A.x0 + A.x9) / 2, A.y2 + .1, 0], lado: 'b', sube: 0, t: placasTxt(s.placas), v: un(R.A, 2, 'm²') }, { en: [A.xc, A.sr, .7], corre: .75, lado: 'd', t: 'Aceite claro', v: litros(A.V) }];
  if (f === 'tanque') L.push(temp, lote, { en: [xt + Math.sin(1.25) * (r + .1), yb + H * .72, Math.cos(1.25) * (r + .1)], corre: .12, lado: 'd', t: 'Camisa de glicol', v: 'enfría hasta ' + C(s.T) }, { en: [xt + r * .45, yb + H * .42, r * .8], corre: r * .72, lado: 'd', t: enf ? 'Sale de solución' : 'Salió de solución', v: mg(A.sale) }, { en: [xt - r * .45, yb + H * .5, r * .8], corre: r * .72, lado: 'i', t: 'Agua libre que trae', v: mg(s.libre) }, { en: [xt - r * .4, yb + H * .2, r * .8], corre: r * .75, lado: 'i', t: 'Sigue disuelta', v: mg(Math.min(R.wLl, M.disuelta(A.T))) });
  if (f === 'gotas') {
    L.push({ en: [xt - r * .97, yb + H, 0], corre: .3, lado: 'i', t: 'Nivel del aceite', v: un(R.H, 2, 'm') }, { en: [xt - r * .3, yb + H * .45, r * .8], corre: r * .85, lado: 'i', t: 'Sigue en el aceite', v: mg(A.queda) + ' libres' }, { en: [xt + .12, (A.yw + yb - A.hc) / 2, .1], corre: r * .9, lado: 'd', t: 'Agua en el fondo', v: gr(A.caido * kg) + ' · ' + mg(A.caido) }, { en: [xt - .25, yb + H * .2, r * .85], corre: r * .85, lado: 'i', t: 'Salió de solución', v: mg(R.sale) + ', en gotas finas' });
    if (isFinite(R.dc)) L.push({ en: [xt + r * .34, A.yc, r * .62], corre: r * .72, lado: 'd', t: 'Gota de corte, ' + un(R.dc * 1e6, 2, 'µm'), v: 'baja ' + un(R.v(R.dc) * 3.6e6, 0, 'mm/h') });
  }
  if (f === 'filtro') {
    const n = s.placas, P = A.placas[0], P2 = A.placas[n - 1];
    L.push({ en: [A.xf - .45, A.y0 - .02, .08], lado: 'b', corre: 0, sube: .1, t: 'Llega turbio', v: mg(R.mgkg) }, { en: A.pd, corre: .24, lado: 'i', t: 'Caída en las placas', v: mbar(R.dp) }, { en: [P2.x, A.y0 + .12, .02], corre: 0, lado: 'b', sube: .52, t: placasTxt(s.placas) + ' de ' + s.grado.replace(' ', NB), v: un(R.A, 2, 'm²') + ' al ' + num(100 * A.carga, 0) + NB + '%', clase: R.carga * q.p > 1 ? 'mal' : '' }, { en: [A.x9 - .3, A.y3, 0], corre: 0, lado: 'a', t: 'Caudal', v: un(R.Q * 3.6e6, 0, 'L/h') });
    L.push({ en: [A.xc - .5, .82, .5], corre: .28, lado: 'i', t: A.pasa ? 'Aceite con agua' : 'Aceite claro', v: litros(A.V) + ' de ' + litros(R.V), clase: A.pasa ? 'mal' : '' }, { en: [P.x - P.d * .03, A.y0 + .2, .02], corre: 0, lado: 'b', sube: .6, t: 'Agua retenida', v: gr(A.retenida) });
  }
  return L;
}
export const leyenda = () => `Aceite claro <i style="background:${degradado([[0, CLARO], [1, TURBIO]])}"></i> turbio <i class="c" style="background:rgb(${AGUA})"></i> agua, ampliada <i class="c" style="background:rgb(${GLICOL})"></i> glicol`;
export const nombres = {
  tanque: R => ['Tanque TK‑201 A', un(R.D, 2, 'm') + ' de diámetro y ' + un(R.H, 2, 'm') + ' de aceite'], camisa: (R, s) => ['Camisa de glicol', 'Abierta al frente para ver el lote. Enfría de ' + C(s.Tllega) + ' a ' + C(s.T)],
  agitador: () => ['Agitador', 'Gira en el enfriado y se para en el reposo'], aceite: (R, s, q, A) => ['Aceite', 'Lleva ' + mg(A.susp) + ' de agua en gotas y ' + mg(Math.min(R.wLl, M.disuelta(A.T))) + ' disueltos'],
  agua: (R, s, q, A) => ['Agua del fondo', gr(A.caido * R.kg / 1000) + ' que se purgan antes de filtrar. El cono del fondo no va a escala'], termometro: (R, s, q, A) => ['Temperatura del aceite', C(A.T)],
  enfriador: () => ['Enfriador de glicol', 'Un equipo empacado que enfría el glicol de la camisa'], glicol: () => ['Líneas del glicol', 'La válvula abre según la temperatura del aceite'],
  bomba: R => ['Bomba P‑201', 'Pasa el lote en ' + hor(R.s.tf) + ', a ' + un(R.Q * 3.6e6, 0, 'L/h')], linea: () => ['Línea del aceite turbio', 'Sale del costado, por encima del agua del fondo'],
  filtro: (R, s) => ['Filtro de placas F‑201', 'Cortado por la mitad. El paso entre placas va ampliado'], placas: (R, s, q, A) => ['Placas de celulosa ' + s.grado.replace(' ', NB), 'El azul es la parte de su capacidad que ya ocupó el agua: ' + num(100 * A.carga, 0) + NB + '%'],
  caida: (R, s) => ['Caída con las placas limpias', mbar(R.dp) + '; se admiten ' + mbar(s.dpAdm)], claro: (R, s, q, A) => ['Aceite claro', A.pasa ? 'Las placas se saturaron y el agua pasa con el aceite' : 'Sale sin gotas, con ' + mg(R.queda) + ' de agua disuelta']
};
/* El avance del lote: qué parte del enfriado, del reposo o de la filtración va. La escena la dice parche, que no cambia el estado. */
export const tiempo = {
  inicial: 1, seg: 16, etiqueta: 'Avance del lote', repetir: 'Repetir', en: (R, p) => ({ p, e: 'enfriado' }), parche: (R, q, s, e) => { q.e = e; return null; },
  reloj(R, q, s) { if (q.e === 'enfriado') return [C(s.Tllega + (Math.min(s.T, s.Tllega) - s.Tllega) * q.p), 'de ' + C(s.Tllega) + ' a ' + C(Math.min(s.T, s.Tllega))]; const t = q.e === 'reposo' ? s.reposo : s.tf; return [hor(q.p * t), 'de ' + hor(t)]; },
  momento(R, q, s) { if (q.e === 'enfriado') return 'El agitador mueve el aceite y el agua sale de solución.'; if (q.e === 'reposo') return s.reposo > 0 ? 'Las gotas más grandes llegan primero al fondo.' : 'Sin reposo, el lote pasa directo al filtro.'; return R.carga * q.p > 1 ? 'Las placas ya se saturaron.' : 'Las gotas se quedan en las placas.'; }
};
