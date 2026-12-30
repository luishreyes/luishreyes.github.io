/* Lo que comparten las dos plantas del ecofiltro: los colores del gas, de la presión y del pH, la torre E-101, el ventilador
   V-101 y los separadores de gotas. */
import { T, MAT, liquido, tenir, malla, cil, caja, aro, torno, abierto, brida, flecha, motor, barra, linea, granos, azar, rampa, degradado, laminas, matLamina } from '../piezas3d.js';
import M from './modelo.js';
const XL = window.XL, { num, un, NB } = XL;
export const entre = (x, a, b) => Math.max(a, Math.min(b, x));
export const parte = (g, n) => { g.userData.parte = n; return g; };
// el H₂S va en ocre, en escala logarítmica hasta 1800 ppm; la presión, de la succión (azul) a la descarga (naranja)
const RG = [[0, [134, 168, 196]], [.4, [186, 190, 170]], [.65, [232, 190, 104]], [1, [246, 148, 44]]], rg = rampa(RG);
export const deGas = ppm => rg(Math.log10(Math.max(ppm, 1)) / Math.log10(1800)), leyGas = `limpio <i style="background:${degradado(RG)}"></i> con H₂S`;
const RP = [[-1, [84, 142, 250]], [0, [222, 228, 234]], [1, [255, 146, 52]]], rp = rampa(RP);
export const dePresion = p => rp(p < 0 ? Math.max(-1, p / 900) : Math.min(1, p / 1500)), leyPresion = `succión <i style="background:${degradado(RP)}"></i> descarga`;
const RH = [[0, [238, 80, 56]], [2, [244, 134, 58]], [4, [240, 206, 92]], [6.5, [116, 196, 150]], [9, [90, 150, 226]]], rh = rampa(RH);
export const dePH = p => isFinite(p) ? rh(p) : [120, 160, 200];
export const leyPH = `pH 0 <i style="background:${degradado(RH.map(([a, c]) => [a / 9, c]))}"></i> pH 9`;
const mezcla = (a, b, f) => a.map((q, k) => q + (b[k] - q) * f), VERDE = [70, 190, 118], METAL = [172, 184, 194], SECO = [128, 134, 140];

/* La torre: base en y; r, el radio; s, unidades por metro; L, la altura del lecho en metros. Los niveles sobre el fondo son los
   de la isométrica del libro: el líquido, la entrada, la parrilla, el lecho, el riego, el eliminador de niebla y la cima. */
export function torre(o) {
  const g = parte(new T.Group(), 'torre'), { x = 0, y = .25, r, s, L } = o, N = { sup: y + .6 * s, ent: y + 1.3 * s, a: y + 2 * s, b: y + (2 + L) * s, riego: y + (2.8 + L) * s, nie: y + (3.5 + L) * s, tope: y + (4.2 + L) * s }, H = N.b - N.a;
  g.add(cil(r + .07, .1, MAT.concreto, x, y - .06, 0), abierto(r, N.tope - y, MAT.vidrio, x, (N.tope + y) / 2, 0), aro(r, .03, MAT.acero, x, y, 0), aro(r, .03, MAT.acero, x, N.tope, 0), torno([[r, 0], [r * .82, r * .2], [r * .45, r * .32], [o.rs || .13, r * .36], [o.rs || .13, r * .36 + .1]], MAT.acero, x, N.tope, 0)); N.sale = N.tope + r * .36 + .1;
  /* la parrilla, el lecho en capas de medio metro y la rejilla de arriba */
  const le = parte(new T.Group(), 'lecho'), n = Math.round(entre(L / .5, 2, 22)), hs = H / n, per = entre(r * .24, .09, .2), geo = laminas(r - .05, hs - Math.min(.02, hs * .15), per, per * .62), Mc = []; g.add(le);
  for (let i = -3; i <= 3; i++) { const z = i / 3.6 * r, w = Math.sqrt(r * r - z * z) * 1.94; g.add(caja(w, .045, .022, MAT.acero, x, N.a - .03, z), caja(w, .02, .012, MAT.acero, x, N.b + .02, z)); }
  for (let i = 0; i < n; i++) { const m = matLamina(), q = malla(geo, m, x, N.a + i * hs, 0, false); if (i % 2) q.rotation.y = Math.PI / 2; le.add(q); Mc.push(m); }
  /* el cabezal de riego con sus ramales y sus boquillas, y el eliminador de niebla */
  const ri = parte(new T.Group(), 'riego'); g.add(ri); const tb = (l, q, a, z, ex) => { const c = cil(q, l, MAT.azul, a, N.riego, z, 14); if (ex) c.rotation.z = Math.PI / 2; else c.rotation.x = Math.PI / 2; return c; }; ri.add(tb(1.8 * r, .038, x, 0, true)); const Bo = [];
  for (let i = -2; i <= 2; i++) { const a = i * r * .36, zm = Math.sqrt(r * r - a * a) * .8; ri.add(tb(2 * zm, .02, x + a, 0, false)); for (let j = -1; j <= 1; j++) { const z = j * zm * .8; ri.add(malla(new T.ConeGeometry(.045, .07, 14), MAT.acero, x + a, N.riego - .05, z)); Bo.push([a, z]); } }
  g.add(parte(cil(r - .03, .3 * s, MAT.tela, x, N.nie, 0), 'niebla'));
  const mf = liquido(0x78a0c8, .84), fo = parte(cil(r - .025, N.sup - y, mf, x, (N.sup + y) / 2, 0), 'fondo'); fo.renderOrder = 1; g.add(fo);
  /* las moléculas de H₂S, el agua y el azufre elemental */
  const bola = (k, m, p) => { const q = granos(k, new T.SphereGeometry(1, 10, 8), m); q.castShadow = false; q.renderOrder = 5; parte(q, p); q.userData.fuera = true; g.add(q); return q; }, NM = 300, NA = 170, NS = 110;
  const mo = bola(NM, new T.MeshBasicMaterial({ color: 0xffffff }), 'lecho'), ag = bola(NA, new T.MeshBasicMaterial({ color: 0x9fd0ff }), 'riego'), az = bola(NS, new T.MeshStandardMaterial({ color: 0xffe14a, roughness: .6 }), 'lecho'); for (let i = 0; i < NM; i++) mo.userData.color(i, [255, 176, 62]); let e = null, tt = 0, ta = 0; const esc = entre(r / .9, .5, 1.4);
  const T1 = { g, N, r, x,
    poner(q) {
      e = q; Mc.forEach((m, i) => { const b = q.bio[Math.min(11, Math.floor((i + .5) / n * 12))] || 0; m.color.setRGB(...mezcla(mezcla(METAL, SECO, 1 - q.wet), VERDE, entre(b / 1.15, 0, 1) * .85).map(v => v / 255), T.SRGBColorSpace); }); tenir(mf, dePH(q.pH));
      e.nm = q.mol === false ? 0 : entre(Math.log10(Math.max(1, q.cin)) / Math.log10(1000), .05, 1); e.na = q.qrec + q.qmu / 60 < 1 ? .04 : entre(.25 + .75 * q.qrec / 250, .1, 1);
      const ns = Math.round(NS * entre(q.azufre || 0, 0, 1)); for (let i = 0; i < NS; i++) { if (i >= ns) { az.userData.quitar(i); continue; } const a = 6.283 * azar(i, 2.3), y1 = N.a + H * azar(i, 5.7); az.userData.poner(i, x + (r - .035) * Math.cos(a), y1, (r - .035) * Math.sin(a), .026 * esc); } az.userData.listo();
    },
    mover(dt) {
      if (!e) return; tt += dt * entre(3.2 * e.u * s * 2.2, .12, 1.7); ta += dt; const alto = N.tope - N.ent, C = z => { const v = z * 24 - .5, i = Math.floor(v); return i < 0 ? 1 + (e.prof[0] - 1) * entre(z * 48, 0, 1) : i >= 23 ? e.prof[23] : e.prof[i] + (e.prof[i + 1] - e.prof[i]) * (v - i); };
      for (let i = 0; i < NM; i++) {
        if (i / NM >= e.nm) { mo.userData.quitar(i); continue; } const yy = N.ent + ((azar(i, 1.3) * alto + tt * (.75 + .5 * azar(i, 3.1))) % alto), z = (yy - N.a) / H, a = 6.283 * azar(i, 7.9) + .35 * Math.sin(yy * 3 + i), v = azar(i, 9.1), k = z < 0 ? 1 : C(Math.min(1, z)), antes = z < 0 ? 1 : C(Math.max(0, Math.min(1, z) - .1));
        if (v > antes) { mo.userData.quitar(i); continue; } const cae = v > k, rr = z > -.02 && z < 1.02 ? r - .03 : r * .92 * Math.sqrt(azar(i, 4.7)); mo.userData.color(i, cae ? [110, 236, 150] : [255, 176, 62]); mo.userData.poner(i, x + rr * Math.cos(a), yy, rr * Math.sin(a), .024 * esc * (cae ? 1.25 * (v - k) / Math.max(1e-6, antes - k) * -1 + 1.3 : 1));
      } mo.userData.listo(); if (mo.instanceColor) mo.instanceColor.needsUpdate = true;
      const rw = r * Math.sqrt(e.wet); for (let i = 0; i < NA; i++) {
        if (azar(i, 6.1) > e.na) { ag.userData.quitar(i); continue; } const q = i % 3, f = (azar(i, 2.9) + ta * (q === 1 ? .12 : .9) * (.8 + .4 * azar(i, 8.3))) % 1;
        if (q === 0) { const b = Bo[i % Bo.length], d = f * (N.riego - .08 - N.b), a = 6.283 * azar(i, 3.3); ag.userData.poner(i, x + entre(b[0] * Math.sqrt(e.wet) + Math.cos(a) * d * .32, -rw, rw), N.riego - .08 - d * (.4 + .6 * f), b[1] * Math.sqrt(e.wet) + Math.sin(a) * d * .32, [.014 * esc, .028 * esc, .014 * esc]); }
        else if (q === 1) { const a = 6.283 * azar(i, 3.3); if (azar(i, 5.5) > e.wet) { ag.userData.quitar(i); continue; } ag.userData.poner(i, x + (r - .035) * Math.cos(a), N.b - f * H, (r - .035) * Math.sin(a), [.015 * esc, .034 * esc, .015 * esc]); }
        else { const a = 6.283 * azar(i, 3.3), rr = rw * .94 * Math.sqrt(azar(i, 1.7)); ag.userData.poner(i, x + rr * Math.cos(a), N.a - .06 - f * f * (N.a - .06 - N.sup), rr * Math.sin(a), [.014 * esc, .03 * esc, .014 * esc]); }
      } ag.userData.listo();
    } };
  return T1;
}

/* El ventilador centrífugo, con el eje hacia quien mira: la voluta abierta por delante, el rotor y el motor detrás. */
export function ventilador(x, y, z, R) {
  const g = parte(new T.Group(), 'ventilador'), d = R * .72, P = []; for (let k = 0; k <= 80; k++) { const f = k / 80, a = Math.PI / 3 - f * 11 * Math.PI / 6, q = R * (1.14 + .5 * f); P.push([q * Math.cos(a), q * Math.sin(a)]); } P.push([1.95 * R, 1.64 * R], [1.95 * R, .98 * R]);
  const sh = k => { const s = new T.Shape(); P.forEach((p, i) => i ? s.lineTo(p[0] * k, p[1] * k) : s.moveTo(p[0] * k, p[1] * k)); return s; }, ext = (k, h, m, w) => { const q = malla(new T.ExtrudeGeometry(sh(k), { depth: h, bevelEnabled: false }), m, 0, 0, w); return q; }, gas = liquido(0xdda655, .34); gas.depthWrite = false;
  const cu = ext(.97, d * .8, gas, -d * .4), fr = ext(1, .012, MAT.vidrio, d / 2); cu.castShadow = fr.castShadow = false; cu.renderOrder = 1; fr.renderOrder = 4; g.add(ext(1.02, .05, MAT.motor, -d / 2 - .05), cu, fr); const V3 = w => [...P, P[0]].map(p => [p[0], p[1], w]); g.add(linea(V3(-d / 2), .022, MAT.motor), linea(V3(d / 2), .022, MAT.motor)); P.filter((p, i) => i % 5 === 0 || i > 80).forEach(p => g.add(barra([p[0], p[1], -d / 2], [p[0], p[1], d / 2], .022, MAT.motor)));
  const ro = parte(new T.Group(), 'ventilador'), di = cil(R, .03, MAT.laton, 0, 0, -d * .32, 48); di.rotation.x = Math.PI / 2; ro.add(di); const cu2 = cil(R * .16, d * .7, MAT.acero, 0, 0, 0, 20); cu2.rotation.x = Math.PI / 2; ro.add(cu2);
  for (let i = 0; i < 10; i++) { const b = new T.Group(), q = caja(R * .56, R * .045, d * .62, MAT.laton, R * .7, 0, 0); q.rotation.z = .62; b.add(q); b.rotation.z = i * Math.PI / 5; ro.add(b); } g.add(ro);
  const mt = motor(0, 0, 0, R * .5, R * 1.35); mt.rotation.y = Math.PI / 2; mt.position.set(0, 0, -d / 2 - R * .95); g.add(mt, brida(R * .62, 0, 0, d / 2 + .02, 'z', R * .46)); g.position.set(x, y, z);
  const pie = parte(new T.Group(), 'ventilador'), by = y - 1.66 * R; pie.add(caja(R * 2.6, Math.max(.05, by), d + R * 2.2, MAT.concreto, x, Math.max(.05, by) / 2, z - R * .75), caja(R * .5, y - by - R * .1, .1, MAT.estructura, x, (y + by) / 2 - R * .05, z - d / 2 - .1));
  return { g, pie, sale: [x + 1.95 * R, y + 1.31 * R, z], ojo: [x, y, z + d / 2 + .04], poner(q) { this.f = q.f; tenir(gas, q.color); }, mover(dt) { ro.rotation.z -= dt * (this.f || 0) / 60 * 5.2; } };
}
/* Un separador de gotas vertical: un recipiente de vidrio con sus láminas en zigzag */
export function separador(x, y, r, h, nombre, patas = true) {
  const g = parte(new T.Group(), nombre), cab = k => torno([[r, 0], [r * .8, k * r * .24], [r * .4, k * r * .36], [.001, k * r * .4]], MAT.acero, x, k > 0 ? y + h : y, 0); g.add(abierto(r, h, MAT.vidrio, x, y + h / 2, 0), cab(1), cab(-1), aro(r, .022, MAT.acero, x, y, 0), aro(r, .022, MAT.acero, x, y + h, 0));
  for (let i = -2; i <= 2; i++) for (let j = 0; j < 4; j++) { const w = 2 * Math.sqrt(Math.max(.01, r * r - (i * r * .36) ** 2)) * .86, q = caja(.014, h * .2, w, MAT.lamina, x + i * r * .36, y + h * (.2 + .2 * j), 0); q.rotation.z = j % 2 ? .5 : -.5; g.add(q); }
  if (patas) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => g.add(barra([x + a * r * .66, 0, b * r * .66], [x + a * r * .66, y + .04, b * r * .66], .05))); return g;
}
/* Un transmisor con su pantalla */
export function transmisor(x, y, z, nombre) { const g = parte(new T.Group(), nombre), m = new T.MeshBasicMaterial({ color: 0x8cf0b4 }); g.add(caja(.2, .24, .09, MAT.blanco, x, y, z), caja(.14, .09, .012, m, x, y + .04, z + .05), cil(.016, .2, MAT.acero, x, y - .2, z, 8)); g.userData.m = m; return g; }
export { M, T, MAT };
