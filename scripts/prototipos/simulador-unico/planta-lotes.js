/* La planta de la destilación por lotes: el calderín, la columna de platos, el condensador, el divisor de reflujo y el
   recibo, armados con las piezas de piezas3d.js. No calcula nada: poner(q) recibe el instante del modelo. */
import { T, MAT, liquido, tenir, malla, cil, caja, aro, torno, abierto, brida, valvula, flecha, caratula, tuberia, burbujas } from './piezas3d.js';

const PASO = .56, CX = 3.75;                    // la separación de los platos y el eje del condensador
const parte = (g, n) => { g.userData.parte = n; return g; };

export function armar(N) {
  const G = new T.Group(), np = N - 1, A = { G, np, tubos: [], anclas: {} };
  /* ── El calderín ── */
  const cal = parte(new T.Group(), 'calderin'), y0 = .95, hv = 1.45, rp = 1.25; G.add(cal);
  for (let i = 0; i < 3; i++) { const a = i * 2 * Math.PI / 3 + .5; cal.add(cil(.06, .72, MAT.estructura, Math.cos(a) * 1.02, .36, Math.sin(a) * 1.02, 16), cil(.12, .05, MAT.estructura, Math.cos(a) * 1.02, .025, Math.sin(a) * 1.02, 24)); }
  cal.add(cil(1.2, .16, MAT.oscuro, 0, .72, 0));
  A.placa = new T.MeshStandardMaterial({ color: 0x5a1c10, emissive: 0xff4a1c, emissiveIntensity: .8, roughness: .6 });
  [.35, .65, .95].forEach(r => cal.add(aro(r, .045, A.placa, 0, .82, 0)));
  cal.add(cil(rp + .03, .1, MAT.cobre, 0, y0 - .05, 0), abierto(rp, hv, MAT.vidrio, 0, y0 + hv / 2, 0), aro(rp, .05, MAT.cobre, 0, y0, 0), aro(rp, .05, MAT.cobre, 0, y0 + hv, 0));
  const domo = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI / 2; domo.push([.42 + (rp - .42) * Math.cos(a), .62 * Math.sin(a)]); } domo.push([.42, .74]);
  cal.add(torno(domo, MAT.cobre, 0, y0 + hv, 0));
  A.liq = liquido(0x5b9be0, .82); A.masa = cil(rp - .03, 1, A.liq, 0, 0, 0); A.masa.renderOrder = 1; cal.add(A.masa);
  A.hervor = burbujas(90, .034, 0xffffff, .75); cal.add(A.hervor);
  A.marca = aro(rp + .015, .014, MAT.amarillo, 0, 0, 0); cal.add(A.marca);
  for (let i = 0; i <= 4; i++) cal.add(caja(.16, .012, .012, MAT.blanco, -.2, y0 + .06 + i * .3, rp + .01));
  A.termo = caratula(-.86, y0 + hv + .42, 1.0, .21, -.6); const vas = cil(.03, .5, MAT.acero, -.74, y0 + hv + .42, .84, 12); vas.rotation.set(Math.PI / 2, 0, .7); cal.add(A.termo, vas);
 
  /* ── La columna ── */
  const col = parte(new T.Group(), 'columna'), yb = y0 + hv + .74, rc = .5, yt = yb + .2 + np * PASO + .25; G.add(col);
  col.add(brida(.62, 0, yb + .02, 0), brida(.62, 0, yt, 0), abierto(rc, yt - yb, MAT.vidrio, 0, (yt + yb) / 2, 0));
  A.platos = [];
  for (let k = 0; k < np; k++) {                // k = 0 es el plato de arriba
    const y = yb + .2 + (np - 1 - k) * PASO + .12, m = liquido(0xffb02e, .92), s = k % 2 ? 1 : -1;
    col.add(cil(rc - .015, .035, MAT.cobreOsc, 0, y, 0), aro(rc + .01, .032, MAT.cobre, 0, y, 0));
    const l = cil(rc - .03, .13, m, 0, y + .085, 0); l.renderOrder = 1; col.add(l);
    const b = cil(.065, k === np - 1 ? .5 : PASO - .1, m, s * .33, y - (k === np - 1 ? .16 : PASO / 2 - .1), 0, 16); b.renderOrder = 1; col.add(b, cil(.075, .2, MAT.cobre, s * .33, y + .09, 0, 16));
    A.platos.push({ m, y: y + .09, s });
  }
  A.vapor = burbujas(150, .02, 0xffffff, .9); col.add(A.vapor); A.col = { y0: yb + .05, y1: yt };
  col.add(torno([[.5, 0], [.48, .16], [.36, .34], [.2, .44], [.2, .62]], MAT.cobre, 0, yt + .03, 0));
  A.termoT = caratula(.02, yt + .3, .52, .19, 0); col.add(A.termoT);
  /* ── El condensador, el divisor y su estructura ── */
  const yr = A.platos[0].y + .2, yd = yr + .22, yk = yd + 1.18, yv = yk + 1.02;
  const con = parte(new T.Group(), 'condensador'), rk = .5; G.add(con);
  const casco = abierto(rk, 2, MAT.vidrio, CX, yk, 0); casco.rotation.z = Math.PI / 2; con.add(casco);
  [-1, 1].forEach(s => { const t = malla(new T.SphereGeometry(rk, 40, 20, 0, 2 * Math.PI, 0, Math.PI / 2), MAT.acero, CX + s, yk, 0); t.scale.y = .5; t.rotation.z = -s * Math.PI / 2; con.add(t); const a = malla(new T.TorusGeometry(rk + .03, .055, 12, 48), MAT.blanco, CX + s * .98, yk, 0); a.rotation.y = Math.PI / 2; con.add(a); });
  class Helice extends T.Curve { getPoint(t, v = new T.Vector3()) { const a = t * 2 * Math.PI * 9; return v.set(CX - .82 + 1.64 * t, yk + .3 * Math.cos(a), .3 * Math.sin(a)); } }
  con.add(malla(new T.TubeGeometry(new Helice(), 420, .05, 10), MAT.cobre));
  A.niebla = burbujas(70, .02, 0xffffff, .8); con.add(A.niebla); A.zc = { y0: yk - .42, y1: yk + .42 };
  A.poso = liquido(0xffb02e, .85); const poso = malla(new T.CylinderGeometry(rk - .03, rk - .03, 1.94, 40, 1, false, -.62, 1.24), A.poso, CX, yk, 0); poso.rotation.z = Math.PI / 2; poso.rotation.y = 0; poso.visible = false; con.add(poso);
  // el agua de enfriamiento entra por abajo y sale por arriba
  con.add(tuberia([[CX + 1.72, yk - 1.05, 0], [CX + 1.72, yk - .22, 0], [CX + 1.2, yk - .22, 0]], { r: .07, pared: MAT.azul, op: 1 }), flecha(MAT.azul, CX + 1.72, yk - .68, 0, [0, 1, 0], 1.1), cil(.12, .05, MAT.blanco, CX + 1.72, yk - 1.05, 0, 24));
  con.add(tuberia([[CX + 1.2, yk + .22, 0], [CX + 1.72, yk + .22, 0], [CX + 1.72, yk + .8, 0]], { r: .07, pared: MAT.azul, op: 1 }), flecha(MAT.azul, CX + 1.72, yk + .9, 0, [0, 1, 0], 1.1));
  const est = new T.Group(); G.add(est);
  const xs = [CX - 1.05, CX + 1.05], zs = [-.55, .55], ye = yk - .56;
  xs.forEach(x => zs.forEach(z => est.add(caja(.09, ye, .09, MAT.estructura, x, ye / 2, z), caja(.22, .04, .22, MAT.estructura, x, .02, z))));
  const viga = (x1, y1, z1, x2, y2, z2, g = .06) => { const a = new T.Vector3(x1, y1, z1), b = new T.Vector3(x2, y2, z2), m = caja(g, a.distanceTo(b), g, MAT.estructura); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize()); est.add(m); };
  zs.forEach(z => { viga(xs[0], ye, z, xs[1], ye, z, .09); viga(xs[0], 1.2, z, xs[1], 1.2, z); }); xs.forEach(x => { viga(x, ye, zs[0], x, ye, zs[1], .09); viga(x, 1.2, zs[0], x, 1.2, zs[1]); });
  viga(xs[0], 1.2, zs[0], xs[1], ye, zs[0], .045); viga(xs[1], 1.2, zs[0], xs[0], ye, zs[0], .045);
  [-.6, .6].forEach(d => { est.add(caja(.14, .16, 1.1, MAT.estructura, CX + d, ye + .06, 0)); });
  /* el divisor: una ampolla con el embudo que se mece entre la columna y el recibo */
  const div = parte(new T.Group(), 'divisor'), xd = CX - .3; G.add(div);
  const amp = [[.09, .42]]; for (let i = 0; i <= 20; i++) { const a = (1 - i / 10) * 1.29; amp.push([.33 * Math.cos(a), .04 + .33 * Math.sin(a)]); } amp.push([.09, -.36]);
  div.add(torno(amp, MAT.vidrio, xd, yd, 0));
  div.children[0].renderOrder = 3; div.children[0].castShadow = false;
  A.mezq = liquido(0xffb02e, .9); A.embudo = new T.Group(); A.embudo.position.set(xd, yd + .24, 0); A.embudo.add(malla(new T.ConeGeometry(.12, .16, 24, 1, true), MAT.cobre, 0, -.02, 0)); A.embudo.children[0].rotation.x = Math.PI; A.embudo.children[0].material = MAT.cobre.clone(); A.embudo.children[0].material.side = T.DoubleSide; A.embudo.add(cil(.03, .26, A.mezq, 0, -.2, 0, 12)); div.add(A.embudo);
  div.add(aro(.31, .02, MAT.cobre, xd, yd - .1, 0));
  /* ── El recibo ── */
  const rec = parte(new T.Group(), 'recibo'), xr = xd, zr = 1.6, hr = 1.25, rr = .46, yr0 = .5; G.add(rec);
  rec.add(caja(1.2, .08, 1.2, MAT.estructura, xr, .42, zr)); [-.5, .5].forEach(a => [-.5, .5].forEach(b => rec.add(caja(.07, .4, .07, MAT.estructura, xr + a, .2, zr + b))));
  rec.add(abierto(rr, hr, MAT.vidrio, xr, yr0 + hr / 2, zr), cil(rr + .02, .05, MAT.blanco, xr, yr0, zr), aro(rr, .03, MAT.acero, xr, yr0 + hr, zr));
  for (let i = 1; i <= 5; i++) rec.add(caja(i % 5 ? .14 : .22, .012, .012, MAT.blanco, xr - .1, yr0 + .03 + i * (hr - .15) / 5, zr + rr + .005));
  A.prod = liquido(0xffb02e, .88); A.vol = cil(rr - .025, 1, A.prod, xr, 0, zr); A.vol.renderOrder = 1; rec.add(A.vol); A.rec = { y0: yr0 + .03, h: hr - .15 };
  A.anclas.recibo = [xr, yr0 + .7, zr, rr];
  /* ── Las líneas ── */
  const linea = (n, pts, o) => { const t = parte(tuberia(pts, o), n); G.add(t); A[n] = t.userData.tuberia; A.tubos.push(t.userData.tuberia); return t; };
  linea('lvapor', [[0, yt + .62, 0], [0, yv, 0], [xd, yv, 0], [xd, yk + .46, 0]], { r: .17, codo: .42, lleno: .8, op: .26, nube: true, gota: .024, max: 90 });
  G.add(parte(brida(.27, 0, yt + .72, 0), 'lvapor'), parte(brida(.27, xd, yk + .6, 0), 'lvapor'));
  linea('lcond', [[xd, yk - .48, 0], [xd, yd + .4, 0]], { r: .08, gota: .024 });
  linea('lreflujo', [[xd - .3, yd - .04, 0], [.2, yr, 0]], { r: .075, gota: .026, codo: .16 });
  G.add(parte(brida(.17, .66, yr + (yd - .04 - yr) * .46 / (xd - .5), 0, 'x'), 'lreflujo'));
  linea('ldestilado', [[xd, yd - .32, 0], [xd, 2.35, 0], [xd, 2.35, zr], [xr, yr0 + hr + .02, zr]], { r: .06, gota: .024, codo: .3 });
  G.add(parte(valvula(xd, 2.75, 0, .13, 'y', 1), 'ldestilado'));
  A.anclas.lvapor = [xd * .5, yv + .2, 0]; A.anclas.lreflujo = [xd * .5, yr + .2, 0]; A.anclas.ldestilado = [xd, 2.35, zr * .6];
  A.yt = yt; A.rp = rp; A.y0 = y0; A.hv = hv; A.xd = xd; A.yk = yk;

  /* El instante: { nivel, wr0, cW, platos:[color], cD, cRec, llenado, kW, T, Ttop, vapor, reflujo, destilado, R } */
  A.poner = q => {
    const h = Math.max(.02, 1.2 * q.nivel); A.masa.scale.y = h; A.masa.position.y = y0 + .02 + h / 2; tenir(A.liq, q.cW); A.marca.position.y = y0 + .02 + 1.2; A.sup = y0 + .02 + h;
    A.placa.emissiveIntensity = .25 + .9 * q.kW; A.boil = Math.min(1, .3 + .45 * q.kW);
    q.platos.forEach((c, i) => tenir(A.platos[i].m, c));
    [A.poso, A.mezq].forEach(m => tenir(m, q.cD)); tenir(A.prod, q.cRec);
    const v = Math.max(.004, A.rec.h * q.llenado); A.vol.scale.y = v; A.vol.position.y = A.rec.y0 + v / 2; A.vol.visible = q.llenado > .002;
    A.termo.userData.aguja.rotation.z = -((q.T - 85) / 30) * .75 * Math.PI; A.termoT.userData.aguja.rotation.z = -((q.Ttop - 85) / 30) * .75 * Math.PI;
    // las gotas de cada línea van en proporción a sus moles: el vapor es la suma del reflujo y el destilado
    const k = 9 * Math.min(1.6, q.kW), f = q.R / (q.R + 1);
    A.lvapor.poner({ color: q.cD.map(c => c + (255 - c) * .55), n: 7 * Math.min(1.5, .4 + .6 * q.kW), vel: 1.7 }); A.lcond.poner({ color: q.cD, n: k, vel: .8 });
    A.lreflujo.poner({ color: q.cD, n: k * f, vel: .8 }); A.ldestilado.poner({ color: q.cD, n: q.para ? 0 : k * (1 - f), vel: .8 }); A.f = f;
  };
  let tt = 0;
  A.mover = dt => {
    tt += dt; A.tubos.forEach(t => t.mover(dt));
    A.hervor.userData.mover(dt, { x: 0, z: 0, r: rp - .14, y0: y0 + .06, y1: A.sup, vel: .75 }, A.boil);
    A.vapor.userData.mover(dt, { x: 0, z: 0, r: .4, y0: A.col.y0, y1: A.col.y1, vel: .85 }, A.boil);
    A.niebla.userData.mover(-0 + dt, { x: CX, z: 0, r: .42, y0: A.zc.y0, y1: A.zc.y1, vel: -.0 + .35 }, .8);
    // de cada diez segundos, el embudo pasa sobre la línea del recibo la parte 1/(R + 1)
    const c = (tt % 5) / 5, s = c > A.f ? 1 : -1; A.giro = (A.giro || 0) + (s * .42 - (A.giro || 0)) * Math.min(1, dt * 9); A.embudo.rotation.z = A.giro;
  };
  return A;
}
