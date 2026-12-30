/* La línea de bombeo en 3D que usan Tubería y Bombas: el tanque de succión, la tubería, una o dos bombas, la descarga con sus
   válvulas y la llegada. Las cotas de los niveles las da quien la llama con Y(z); el resto es un esquema sin escala. */
import { T, MAT, malla, cil, caja, aro, brida, tuberia, caratula, estructura, tanque, bomba, barra } from './piezas3d.js';

const parte = (g, n) => { g.userData.parte = n; return g; };
// una válvula en su tubo: globo, compuerta, bola, diafragma, retención, te o válvula de pie. dir: hacia dónde va el tubo; ab: apertura de 0 a 1
export function accesorio(tipo, p, dir, r, ab = 1) {
  const g = new T.Group(), k = Math.max(.75, r / .085), vert = Math.abs(dir[1]) > .5, R = .15 * k, eje = c => { c.rotation.z = Math.PI / 2; return c; };
  g.add(brida(r * 1.75, -R * 1.5, 0, 0, 'x', r * .7), brida(r * 1.75, R * 1.5, 0, 0, 'x', r * .7));
  const vol = (h, a, m) => { const v = new T.Group(); v.position.y = h; v.add(aro(a, a * .15, m, 0, 0, 0)); for (let i = 0; i < 3; i++) { const b = caja(a * 1.9, a * .11, a * .14, m, 0, 0, 0); b.rotation.y = i * Math.PI / 3; v.add(b); } return v; };
  if (tipo === 'globe' || tipo === 'gate' || tipo === 'diaph') {
    const b = tipo === 'gate' ? caja(R * 1.3, R * 2.6, R * 1.9, MAT.blanco, 0, R * .3, 0) : malla(new T.SphereGeometry(R * 1.3, 26, 18), MAT.blanco); if (tipo === 'diaph') b.scale.set(1, .75, 1);
    g.add(b, eje(cil(r * 1.1, R * 3, MAT.blanco, 0, 0, 0, 24)), cil(R * .75, R * .7, MAT.blanco, 0, R * 1.5, 0, 24)); const h = R * (2.3 + 1.5 * ab); g.add(cil(R * .2, h, MAT.acero, 0, R * .6 + h / 2, 0, 12), vol(R * .6 + h, R * 1.05, MAT.azul));
  } else if (tipo === 'ball') { g.add(malla(new T.SphereGeometry(R * 1.15, 26, 18), MAT.blanco), eje(cil(r * 1.1, R * 3, MAT.blanco, 0, 0, 0, 24)), cil(R * .2, R * 1.1, MAT.acero, 0, R * 1.5, 0, 12)); const m = new T.Group(); m.position.y = R * 2.05; m.add(caja(R * 3, R * .16, R * .5, MAT.azul, R * 1.1, 0, 0)); m.rotation.y = (1 - ab) * Math.PI / 2; g.add(m); }
  else if (tipo === 'check') { g.add(malla(new T.SphereGeometry(R * 1.2, 26, 18), MAT.blanco), eje(cil(r * 1.1, R * 3, MAT.blanco, 0, 0, 0, 24))); const t = cil(R * .95, R * .26, MAT.blanco, R * .15, R * 1.15, 0, 26); t.rotation.z = -.35; g.add(t); const c = eje(cil(R * .16, R * 2.6, MAT.acero, 0, 0, 0, 12)); c.rotation.set(Math.PI / 2, 0, 0); c.position.set(-R * .3, R * .75, 0); g.add(c); }
  else if (tipo === 'tee' || tipo === 'teeB') g.add(eje(cil(r * 1.35, R * 3, MAT.blanco, 0, 0, 0, 24)), cil(r * 1.35, R * 1.7, MAT.blanco, 0, R * .8, 0, 24), brida(r * 1.75, 0, R * 1.75, 0, 'y', 0));
  else if (tipo === 'foot') { for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * Math.PI; g.add(barra([-R * 3.2, Math.cos(a) * R, Math.sin(a) * R], [-R * 1.6, Math.cos(a) * R, Math.sin(a) * R], .012, MAT.acero)); } g.add(eje(cil(R * 1.1, .03, MAT.acero, -R * 3.2, 0, 0, 24))); }
  else g.add(eje(cil(r * 1.35, R * 2.2, MAT.blanco, 0, 0, 0, 24)));   // un codo contado en planta: un manguito
  if (vert) { g.rotation.z = dir[1] > 0 ? Math.PI / 2 : -Math.PI / 2; g.rotation.y = 0; if (dir[1] > 0) g.scale.y = -1; }   // el volante queda hacia +x
  g.position.set(...p); return g;
}

/* o: { Y, z1, z2, zA, chorro, tapa1, tapa2, xS, xD, rs, rd, sc, n: bombas, arr, rm, gravedad, jog } → la planta con sus tubos y sus anclas */
export function armarLinea(o) {
  const G = new T.Group(), { rs = .085, rd = .08, sc = .42, n = 1 } = o, h1 = 1.55, n1 = .95, h2 = 1.45, n2 = .85, alto = o.zA != null;
  // las cotas: primero con el eje de la bomba en cero y después todo sube hasta que lo más bajo toque el piso
  const Y0 = o.Y, bs = 1.95 * sc, y1 = Y0(o.z1) - n1, y2 = o.chorro ? 0 : Y0(o.z2) - n2, sube = Math.max(bs, -y1 + .32, o.chorro ? -Y0(o.z2) + .3 : -y2 + .3), Y = z => Y0(z) + sube, ye = sube;
  const A = { G, Y, ye, tubos: [], sc }, xS = o.xS || 2.4, xD = o.xD || 2.9, tAdd = (nom, pts, op) => { const t = parte(tuberia(pts, op), nom); G.add(t); A.tubos.push(t.userData.tuberia); return t; };
  /* las bombas: en paralelo, una al lado de la otra; en serie, la descarga de la primera alimenta la segunda */
  const B = [], pares = n > 1 && o.arr !== 'serie', dz = 3.1 * sc + .5, dx = 5.6 * sc;
  if (!o.gravedad) for (let i = 0; i < n; i++) {
    const b = bomba({ rm: o.rm, gotas: n > 1 ? 80 : 130 }); b.scale.setScalar(sc); b.position.set(o.arr === 'serie' ? i * dx : 0, ye, pares ? -i * dz : 0); G.add(b); const q = b.userData.bomba; B.push(q);
    q.en = v => [b.position.x + v[0] * sc, b.position.y + v[1] * sc, b.position.z + v[2] * sc]; const hp = ye - bs; if (hp > .06) G.add(caja((q.xm + 1.7) * sc, hp, 2.3 * sc, MAT.concreto, b.position.x + (q.xm / 2 - .15) * sc, hp / 2, b.position.z + .15 * sc));
  }
  A.bombas = B; const suc = B[0] ? B[0].en(B[0].succion) : [-.3, ye, 0], des = B[0] ? B[B.length - 1].en(B[B.length - 1].descarga) : [-.1, ye, 0], zd = des[2];
  /* el tanque de succión y su línea */
  const x1 = suc[0] - xS - .85, t1 = parte(tanque({ x: x1, y: Y(o.z1) - n1, r: .82, h: h1, tapa: o.tapa1 }), 'tanque1'); G.add(t1, estructura(x1, 0, 1.35, 1.35, 0, Y(o.z1) - n1 - .07)); A.t1 = t1.userData.tanque; A.n1 = n1; A.x1 = x1;
  const yo = Y(o.z1) - n1 + .17, xb = x1 + .82 + Math.min(.55, xS * .3); A.ps = Math.abs(yo - ye) < .02 ? [[x1 + .78, ye, 0], [xb, ye, 0], suc] : [[x1 + .78, yo, 0], [xb, yo, 0], [xb, ye, 0], suc];
  A.succion = tAdd('succion', A.ps, { r: rs, gota: rs * .3, max: 80 }); G.add(parte(brida(rs * 2, x1 + .88, A.ps[0][1], 0, 'x', rs * .8), 'succion'));
  if (pares) { const z2 = -dz, xm = suc[0] - .7; A.ramaS = tAdd('succion', [[xm, ye, 0], [xm, ye, z2], [suc[0], ye, z2]], { r: rs * .9, gota: rs * .3, codo: .2 }); }
  /* la descarga: sale hacia arriba, corre si la geometría lo pide, sube y llega */
  const xs = o.jog ? des[0] + o.jog : des[0], yj = des[1] + .32, yT = alto ? Y(o.zA) : o.chorro ? Y(o.z2) : Y(o.z2) - n2 + .3, x2 = xs + xD + .75, P = [des];
  if (o.gravedad) P[0] = [suc[0] + .0, ye, 0]; else if (o.jog) P.push([des[0], yj, zd]); if (o.jog) P.push([xs, o.gravedad ? ye : yj, zd]);
  if (Math.abs(yT - P.at(-1)[1]) > .02 || !o.jog) P.push([xs, yT, zd]);
  if (alto) P.push([x2, yT, zd], [x2, Math.min(yT - .1, Y(o.z2) - .5), zd]); else P.push([o.chorro ? x2 - .5 : x2 - .72, yT, zd]);
  A.pd = P; A.yT = yT; A.x2 = x2; A.zd = zd; A.xs = xs; A.descarga = tAdd('descarga', P, { r: rd, gota: rd * .32, max: 120 });
  if (B[0]) G.add(parte(brida(rd * 2, des[0], des[1] + .04, zd, 'y', rd * .8), 'descarga'));
  if (o.gravedad) G.add(caja(.5, ye - rs, .5, MAT.concreto, -.2, (ye - rs) / 2, 0));
  if (o.arr === 'serie' && n > 1) { const a = B[0].en(B[0].descarga), b = B[1].en(B[1].succion), xm = b[0] - .42; A.puente = tAdd('descarga', [a, [a[0], a[1] + .45, a[2]], [xm, a[1] + .45, a[2]], [xm, ye, 0], b], { r: rs * .95, gota: rs * .3, codo: .2 }); }
  if (pares) { const c = B[0].en(B[0].descarga), d = des; const yq = c[1] + .55; A.ramaD = tAdd('descarga', [d, [d[0], yq, d[2]], [c[0], yq, c[2]]], { r: rd * .9, gota: rd * .32, codo: .2 }); }
  if (pares) {   // la línea principal sale de la primera bomba; la segunda se le une
    const c = B[0].en(B[0].descarga); G.remove(A.descarga); A.tubos.splice(A.tubos.indexOf(A.descarga.userData.tuberia), 1); const Q = P.map(p => [p[0], p[1], c[2]]); A.pd = Q; A.zd = c[2]; A.descarga = tAdd('descarga', Q, { r: rd, gota: rd * .32, max: 120 }); }
  /* la llegada */
  if (o.chorro) { A.boq = [x2 - .5, yT, A.zd]; A.chorro = []; const m = new T.MeshBasicMaterial({ color: 0xffffff }); for (let i = 0; i < 26; i++) { const q = malla(new T.SphereGeometry(rd * .42, 10, 8), m, 0, 0, 0, false); q.userData.fuera = true; G.add(q); A.chorro.push(q); } }
  else { const t2 = parte(tanque({ x: x2, z: A.zd, y: Y(o.z2) - n2, r: .75, h: h2, tapa: o.tapa2 }), 'tanque2'); G.add(t2, estructura(x2, A.zd, 1.25, 1.25, 0, Y(o.z2) - n2 - .07, { piso: 1.7 })); A.t2 = t2.userData.tanque; A.n2 = n2; }
  // la vida de la línea: caudal y velocidad de cada tramo
  A.correr = (vs, vd, dens = 5) => { const nq = v => v > 1e-6 ? dens : 0; [[A.succion, vs], [A.descarga, vd], [A.ramaS, vs * .7], [A.ramaD, vd * .7], [A.puente, vs]].forEach(([t, v]) => t && t.userData.tuberia.poner({ n: nq(v), vel: v })); A.vc = vd; };
  let tt = 0; A.mover = dt => { tt += dt; A.tubos.forEach(t => t.mover(dt)); B.forEach(b => b.mover(dt)); if (A.chorro) A.chorro.forEach((q, i) => { const u = ((i / 26 + tt * .45) % 1), v = Math.max(.25, Math.min(2.4, A.vc * .7)), tf = Math.sqrt(2 * Math.max(.2, A.boq[1]) / 3.2) * u; q.visible = A.vc > 1e-6; q.position.set(A.boq[0] + v * tf, A.boq[1] - 1.6 * tf * tf, A.boq[2]); }); };
  A.manometro = (p, n, giro = 0) => { const c = parte(caratula(p[0], p[1] + .34, p[2] + .05, .15, giro), n); c.add(cil(.018, .26, MAT.acero, 0, -.2, -.03, 10)); G.add(c); return c.userData.aguja; };
  return A;
}
// el punto de una polilínea a la fracción u de su largo, con su dirección
export function sobre(P, u) { const L = P.slice(1).map((b, i) => Math.hypot(b[0] - P[i][0], b[1] - P[i][1], b[2] - P[i][2])), S = L.reduce((a, b) => a + b, 0); let s = Math.max(0, Math.min(1, u)) * S; for (let i = 0; i < L.length; i++) { if (s <= L[i] || i === L.length - 1) { const f = L[i] ? s / L[i] : 0, a = P[i], b = P[i + 1]; return { p: a.map((q, k) => q + (b[k] - q) * f), d: b.map((q, k) => (q - a[k]) / (L[i] || 1)), i }; } s -= L[i]; } }
