/* Las piezas de la columna de destilación continua: el casco cortado por su eje, la pila de platos con su líquido, su vapor y
   sus bajantes, el condensador, el tambor de reflujo, la bomba, el rehervidor de termosifón y las plataformas. */
import { T, MAT, liquido, malla, cil, caja, aro, torno, abierto, brida, flecha, tuberia, burbujas, barra, varilla, motor, granos, azar, rampa, degradado } from '../piezas3d.js';
export const entre = (x, a, b) => Math.max(a, Math.min(b, x));
export const parte = (g, n) => { g.userData.parte = n; return g; };
// del agua (azul) al etanol (ámbar), los mismos tonos de la destilación por lotes y de los platos; x, la fracción molar
const RA = [[0, [64, 128, 214]], [18, [122, 176, 232]], [40, [234, 216, 146]], [65, [255, 210, 74]], [95, [255, 150, 26]]], ram = rampa(RA);
export const color = x => ram(100 * x * 58.4 / (x * 58.4 + (1 - x) * 18.05)), leyEtanol = `agua <i style="background:${degradado(RA)}"></i> etanol`;
// del tolueno (violeta) al benceno (verde)
const RB = [[0, [150, 118, 214]], [50, [128, 164, 210]], [100, [104, 222, 158]]], ramB = rampa(RB);
export const colorB = x => ramB(100 * x), leyBenceno = `tolueno <i style="background:${degradado(RB)}"></i> benceno`;
export const claro = (c, f) => c.map(q => q + (255 - q) * f);
const ACERO = [176, 188, 198], GRIS = [104, 120, 136], AMAR = [255, 245, 0];
export { ACERO, GRIS, AMAR };

/* El contorno del casco: del centro del fondo al centro de la tapa, con las dos cabezas elípticas de fondo a */
function perfil(r, y0, y1, a) { const P = []; for (let i = 0; i <= 14; i++) { const t = -Math.PI / 2 + i / 14 * Math.PI / 2; P.push([r * Math.cos(t), y0 + a * Math.sin(t)]); } for (let i = 0; i <= 14; i++) { const t = i / 14 * Math.PI / 2; P.push([Math.max(1e-4, r * Math.cos(t)), y1 + a * Math.sin(t)]); } P[0][0] = 1e-4; return P; }
// la mitad de atrás de un casco de radio r entre las tangentes y0 e y1, con la cara cortada en claro
export function casco(r, y0, y1, a = r * .36, e = .055) {
  const g = new T.Group(), medio = P => new T.LatheGeometry(P.map(p => new T.Vector2(...p)), 40, Math.PI / 2, Math.PI), In = perfil(r, y0, y1, a), Ex = perfil(r + e, y0, y1, a + e);
  const f = malla(medio(Ex), MAT.lamina), d = malla(medio(In), INTERIOR); d.castShadow = false; g.add(f, d);
  const s = new T.Shape(); Ex.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(0, p[1])); [...In].reverse().forEach((p, i, L) => s.lineTo(i === 0 || i === L.length - 1 ? 0 : p[0], p[1])); s.closePath();
  const cd = new T.ShapeGeometry(s), c1 = malla(cd, CARA, 0, 0, .002, false), c2 = malla(cd, CARA, 0, 0, .002, false); c2.scale.x = -1; g.add(c1, c2); return g;
}
const INTERIOR = new T.MeshStandardMaterial({ color: 0x7e8d9b, metalness: .35, roughness: .62, side: T.DoubleSide, envMapIntensity: .55 }), CARA = new T.MeshStandardMaterial({ color: 0xdfe6ec, roughness: .8, side: T.DoubleSide });
// el líquido del fondo, hasta la altura yl
export function fondo(r, y0, yl, m, a = r * .36) {
  const g = new T.Group(), P = perfil(r - .012, y0, yl, a).filter(p => p[1] <= y0 + 1e-6), s = new T.Shape(); s.moveTo(0, y0 - a); P.forEach(p => s.lineTo(p[0], p[1])); s.lineTo(r - .012, yl); s.lineTo(-r + .012, yl); [...P].reverse().forEach(p => s.lineTo(-p[0], p[1]));
  const c = malla(new T.ShapeGeometry(s), m, 0, 0, -.012, false); c.renderOrder = 1; const t = malla(medioDisco(r - .012, -r + .012, r - .012), m, 0, yl - .012, -.012, false); t.scale.y = .012; t.renderOrder = 1; g.add(c, t); m.side = T.DoubleSide; return g;
}
/* La parte de atrás de un disco de radio r entre x0 y x1, de altura 1: la cubierta de un plato, su líquido o su bajante */
function medioDisco(r, x0, x1, n = 28) {
  const s = new T.Shape(), z = x => Math.sqrt(Math.max(0, r * r - x * x)); s.moveTo(x0, 0); for (let i = 0; i <= n; i++) { const a0 = Math.acos(entre(x0 / r, -1, 1)), a1 = Math.acos(entre(x1 / r, -1, 1)), x = r * Math.cos(a0 + (a1 - a0) * i / n); s.lineTo(x, z(x)); } s.lineTo(x1, 0); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g;
}
const metal = () => new T.MeshStandardMaterial({ color: 0xffffff, metalness: .45, roughness: .42, envMapIntensity: .8 }), agua = (op = .94) => new T.MeshStandardMaterial({ color: 0xffffff, transparent: op < 1, opacity: op, roughness: .32, metalness: 0, envMapIntensity: .25, toneMapped: false });

/* La pila de platos cortada por el eje. El plato 1 va arriba, en yt; dy, la distancia entre platos; w, dónde queda el
   vertedero en radios. poner({ cols, alim, L, Lp, V, Vp, ref, k, gris }): el color del líquido de cada plato, el plato de la
   alimentación, los flujos de cada sección y el plato que se resalta. Las gotas y las burbujas van en proporción a los flujos. */
export function pila(o) {
  const { n, yt, dy, r, ys } = o, w = .7, ns = n > 40 ? 14 : 24, g = new T.Group(), th = Math.min(.035, dy * .1), hw = dy * .17, zb = r * Math.sqrt(1 - w * w), nd = Math.ceil(n / 2), ni = Math.floor(n / 2), y = i => yt - i * dy, s0 = o.lado || 1, lado = i => i % 2 ? -s0 : s0, bajo = i => i < n - 1 ? y(i + 1) + th : ys;
  // los platos bajan por un lado y por el otro, alternados; lado dice por dónde baja el primero. Cada forma va una vez por lado
  const dos = (f, mat) => [s0, -s0].map((s, j) => { const c = j ? ni : nd; if (!c) return null; const q = granos(c, f(s), mat); g.add(q); return q; }), cual = (P, i) => [P[i % 2], i >> 1];
  const plato = dos(s => s > 0 ? medioDisco(r - .004, -r + .004, w * r, ns) : medioDisco(r - .004, -w * r, r - .004, ns), metal());
  const liq = dos(s => s > 0 ? medioDisco(r - .012, -r + .012, w * r - .012, ns) : medioDisco(r - .012, -w * r + .012, r - .012, ns), agua()), baj = dos(s => s > 0 ? medioDisco(r - .012, w * r + .01, r - .012, ns) : medioDisco(r - .012, -r + .012, -w * r - .01, ns), agua());
  [...liq, ...baj].forEach(q => { if (q) { q.renderOrder = 1; q.castShadow = false; } });
  const chapa = granos(n, new T.BoxGeometry(1, 1, 1), metal()); g.add(chapa); for (let i = 0; i < n; i++) { const a = y(i) + th + hw, b = Math.min(a - .02, bajo(i) + dy * (i < n - 1 ? .1 : -.25)); chapa.userData.poner(i, lado(i) * w * r, (a + b) / 2, -zb / 2, [Math.min(.03, r * .022), a - b, zb]); chapa.userData.color(i, ACERO); } chapa.userData.listo();
  // la grapa amarilla que marca el plato escogido, sobre la cara cortada
  const marca = new T.Group(), ma = MAT.amarillo; [-1, 1].forEach(s => marca.add(caja(.1, Math.max(.06, dy * .34), .06, ma, s * (r + .03), 0, .02))); marca.add(caja(2 * r, Math.max(.022, th), .02, ma, 0, 0, .012)); marca.visible = false; g.add(marca);
  const NB = o.nb || 900, NG = o.ng || 420, tb = o.tb || Math.min(.024, dy * .085), bu = new T.InstancedMesh(new T.SphereGeometry(tb, 6, 4), new T.MeshBasicMaterial({ color: 0xf2f8ff, transparent: true, opacity: .82 }), NB), go = new T.InstancedMesh(new T.SphereGeometry(tb * .8, 6, 4), new T.MeshBasicMaterial({ color: 0xffffff }), NG); [bu, go].forEach(q => { q.frustumCulled = false; q.renderOrder = 4; g.add(q); });
  const B = [], D = [], MM = new T.Matrix4(), topeB = Math.floor(NB / (n + 1)), topeG = Math.floor(NG / (n + 1)); let alto = [], t = 0;
  g.userData = {
    y, th, hw, bajo, lado, w,
    poner(q) {
      const f = (x, c, m) => Math.round(entre(x / q.ref * c, 0, m)); B.length = D.length = 0; alto = [];
      const altura = i => dy * (.2 + .13 * entre((i + 1 >= q.alim ? q.Lp : q.L) / q.ref, 0, 1.6));
      for (let i = 0; i < n; i++) {
        const ab = i + 1 >= q.alim, Li = (ab ? q.Lp : q.L) / q.ref, h = altura(i), hs = i < n - 1 ? altura(i + 1) + .004 : .002, c = q.cols[i] || GRIS, [P, a] = cual(plato, i), [Q, b] = cual(liq, i), [Z, e] = cual(baj, i), hb = Math.max(dy * .06, (y(i) - bajo(i)) * entre(.42 + .2 * Li, .4, .8) - hs);
        P.userData.poner(a, 0, y(i), 0, [1, th, 1]); P.userData.color(a, ACERO); Q.userData.poner(b, 0, y(i) + th, -.004, [1, h, 1]); Q.userData.color(b, c); Z.userData.poner(e, 0, bajo(i) + hs, -.004, [1, hb, 1]); Z.userData.color(e, c); alto.push(h);
        const nv = f(i + 1 >= q.alim ? q.Vp : q.V, topeB * .5, topeB), nl = f(ab ? q.Lp : q.L, topeG * .36, topeG); for (let j = 0; j < nv; j++) B.push([i, j]); for (let j = 0; j < nl; j++) D.push([i, j]);
      }
      [...plato, ...liq, ...baj].forEach(p => p && p.userData.listo()); const k = q.k; marca.visible = !!k && k <= n; if (marca.visible) marca.position.y = y(k - 1) + th / 2; this.vel = q.vel == null ? 1 : q.vel; this.mover(0);
    },
    // el vapor sube del plato de abajo al de arriba; el líquido cruza el plato y baja por su bajante
    mover(dt) {
      t += dt * (this.vel || 0); const zr = r * .62;
      for (let m = 0; m < NB; m++) { const p = B[m]; if (!p) { MM.makeScale(0, 0, 0); bu.setMatrixAt(m, MM); continue; } const [i, j] = p, s = i * 53 + j, y0 = i < n - 1 ? y(i + 1) + th : ys, y1 = y(i) + th + alto[i], u = (azar(s, 1.3) + t * .55 * (.8 + .4 * azar(s, 2.1)) / Math.max(.5, dy * 1.6)) % 1, a = i < n - 1 ? -lado(i + 1) : 0, x = (azar(s, 3.7) * 2 - 1) * r * (w - .1) + a * .08 * r; MM.makeTranslation(x, y0 + u * (y1 - y0), -.03 - azar(s, 5.3) * zr); bu.setMatrixAt(m, MM); }
      for (let m = 0; m < NG; m++) {
        const p = D[m]; if (!p) { MM.makeScale(0, 0, 0); go.setMatrixAt(m, MM); continue; } const [i, j] = p, s = i * 71 + j + 9, d = lado(i), c = (y(i) - bajo(i)) * .92, L = 2 * w * r + c, u = (azar(s, 1.9) + t * .5 / L) % 1 * L, z = -.02 - azar(s, 4.7) * r * .4; let x, yy; if (u < 2 * w * r) { x = -d * w * r + d * u; yy = y(i) + th + alto[i] * (.35 + .5 * azar(s, 2.7)); } else { x = d * r * (w + (1 - w) * (.25 + .5 * azar(s, 6.1))); yy = y(i) + th + alto[i] * .7 - (u - 2 * w * r); }
        MM.makeTranslation(x, yy, u < 2 * w * r ? z : Math.max(z, -.1)); go.setMatrixAt(m, MM);
      }
      bu.instanceMatrix.needsUpdate = go.instanceMatrix.needsUpdate = true;
    }
  };
  return g;
}

/* El condensador horizontal de tubos y coraza: vapor por arriba, condensado por abajo y agua de torre por la derecha */
export function condensador(x, y, o = {}) {
  const g = new T.Group(), rk = .42, L = 1.9, nieblas = [-.62, 0, .62].map(d => [d, burbujas(18, .02, 0xffffff, .8)]); const c = abierto(rk, L, MAT.vidrio, x, y, 0); c.rotation.z = Math.PI / 2; g.add(c);
  [-1, 1].forEach(s => { const t = malla(new T.SphereGeometry(rk, 32, 16, 0, 2 * Math.PI, 0, Math.PI / 2), MAT.acero, x + s * (L / 2 + .06), y, 0); t.scale.y = .55; t.rotation.z = -s * Math.PI / 2; const a = malla(new T.TorusGeometry(rk + .02, .05, 10, 44), MAT.blanco, x + s * L / 2, y, 0); a.rotation.y = Math.PI / 2; g.add(t, a); });
  const tub = granos(19, new T.CylinderGeometry(.03, .03, L, 10), MAT.azul); let k = 0; [[0, 0], ...Array.from({ length: 6 }, (_, i) => [.13, i * Math.PI / 3]), ...Array.from({ length: 12 }, (_, i) => [.26, i * Math.PI / 6 + .26])].forEach(([q, a]) => tub.userData.poner(k++, x, y + q * Math.cos(a), q * Math.sin(a), 1, 0, 0, Math.PI / 2)); tub.userData.listo(); g.add(tub, ...nieblas.map(q => q[1]));
  const xa = x - L / 2 - .2, fl = [flecha(MAT.azul, xa - .42, y - .66, 0, [0, 1, 0], 1), flecha(MAT.azul, xa - .42, y + .74, 0, [0, 1, 0], 1)];
  g.add(tuberia([[xa - .42, y - 1.02, 0], [xa - .42, y - .2, 0], [xa + .06, y - .2, 0]], { r: .065, pared: MAT.azul, op: 1, max: 2 }), tuberia([[xa + .06, y + .2, 0], [xa - .42, y + .2, 0], [xa - .42, y + .62, 0]], { r: .065, pared: MAT.azul, op: 1, max: 2 }), ...fl);
  [-.6, .6].forEach(d => g.add(caja(.12, .16, .62, MAT.estructura, x + d, y - rk - .06, 0)));
  g.userData = { rk, L, xa: xa - .42, poner(q) { this.f = entre(q, .15, 1); fl.forEach(m => m.scale.setScalar(.75 + .55 * this.f)); }, mover(dt) { nieblas.forEach(([d, q]) => q.userData.mover(dt, { x: x + d, z: 0, r: .33, y0: y - .05, y1: y + .36, vel: .3 }, this.f)); } }; return g;
}
/* El tambor de reflujo, horizontal, con su nivel */
export function tambor(x, y, L = 1.7, r = .34) {
  const g = new T.Group(), m = liquido(0xffb02e, .9), c = abierto(r, L, MAT.vidrio, x, y, 0); c.rotation.z = Math.PI / 2; g.add(c); [-1, 1].forEach(s => { const t = malla(new T.SphereGeometry(r, 32, 16, 0, 2 * Math.PI, 0, Math.PI / 2), MAT.acero, x + s * L / 2, y, 0); t.scale.y = .5; t.rotation.z = -s * Math.PI / 2; const a = malla(new T.TorusGeometry(r + .01, .035, 10, 40), MAT.acero, x + s * L / 2, y, 0); a.rotation.y = Math.PI / 2; g.add(t, a); });
  const s = new T.Shape(); s.absarc(0, 0, r - .02, Math.PI + .12, 2 * Math.PI - .12, false); s.closePath(); const ge = new T.ExtrudeGeometry(s, { depth: L - .02, bevelEnabled: false, curveSegments: 24 }); ge.translate(0, 0, -L / 2 + .01); ge.rotateY(Math.PI / 2); const l = malla(ge, m, x, y, 0, false); l.renderOrder = 1; g.add(l);
  [-.5, .5].forEach(d => g.add(caja(.1, .14, .5, MAT.estructura, x + d, y - r - .04, 0))); g.userData = { m, r, L }; return g;
}
/* Una bomba chica: succión por la izquierda, descarga hacia arriba y el motor a la derecha, sobre su base */
export function bombita(x, z) { const g = new T.Group(), v = cil(.2, .16, MAT.azul, x, .36, z, 36); v.rotation.z = Math.PI / 2; const s = cil(.075, .16, MAT.azul, x - .15, .36, z, 20); s.rotation.z = Math.PI / 2; const e = cil(.035, .2, MAT.acero, x + .17, .36, z, 12); e.rotation.z = Math.PI / 2; g.add(v, s, e, cil(.065, .2, MAT.azul, x, .6, z, 20), motor(x + .52, .36, z, .16, .48), caja(1.2, .09, .5, MAT.concreto, x + .28, .045, z), caja(.1, .14, .26, MAT.azul, x, .15, z)); return g; }
/* El rehervidor vertical de termosifón, entre yb e yt: el líquido sube por los tubos y el vapor de calefacción los rodea */
export function rehervidor(x, yb, yt) {
  const g = new T.Group(), h = yt - yb, r = .33, ro = new T.MeshStandardMaterial({ color: 0xffb08a, emissive: 0xff5a24, emissiveIntensity: .5, roughness: .5 }); g.add(abierto(r, h, MAT.vidrio, x, (yb + yt) / 2, 0), brida(r + .09, x, yb, 0), brida(r + .09, x, yt, 0), torno([[r, 0], [r, .06], [r * .75, .16], [.1, .25]], MAT.acero, x, yt + .05, 0), torno([[.1, -.25], [r * .75, -.16], [r, -.06], [r, 0]], MAT.acero, x, yb - .05, 0));
  const tub = granos(13, new T.CylinderGeometry(.036, .036, h, 10), ro); let k = 0; [[0, 0], ...Array.from({ length: 4 }, (_, i) => [.1, i * Math.PI / 2 + .4]), ...Array.from({ length: 8 }, (_, i) => [.22, i * Math.PI / 4])].forEach(([q, a]) => tub.userData.poner(k++, x + q * Math.cos(a), (yb + yt) / 2, q * Math.sin(a))); tub.userData.listo(); g.add(tub);
  const fv = flecha(MAT.rojo, x + .74, yt - .2, 0, [-1, 0, 0], 1); g.add(tuberia([[x + 1.02, yt - .2, 0], [x + r, yt - .2, 0]], { r: .07, pared: MAT.rojo, op: 1, max: 2 }), fv, tuberia([[x + r, yb + .16, 0], [x + .62, yb + .16, 0], [x + .62, yb - .32, 0]], { r: .04, pared: MAT.azul, op: 1, max: 2 }), malla(new T.SphereGeometry(.085, 20, 14), MAT.laton, x + .62, yb - .02, 0));
  const mk = new T.Group(); [yb + .14, yt - .06].forEach(y => { const a = malla(new T.TorusGeometry(r + .03, .035, 10, 44), MAT.amarillo, x, y, 0); a.rotation.x = Math.PI / 2; mk.add(a); }); mk.visible = false; g.add(mk);
  g.userData = { r, ro, x, marca: mk, en: [x + 1.02, yt - .2, 0], poner(q) { ro.emissiveIntensity = .15 + .55 * entre(q, 0, 1.6); fv.scale.setScalar(.7 + .45 * entre(q, .1, 1.6)); } }; return g;
}
/* El calentador de la alimentación, horizontal, a ras de piso */
export function calentador(x, y, z) {
  const g = new T.Group(), ro = new T.MeshStandardMaterial({ color: 0xffb08a, emissive: 0xff5a24, emissiveIntensity: .4, roughness: .5 }), c = abierto(.2, .95, MAT.vidrio, x, y, z); c.rotation.z = Math.PI / 2; g.add(c); [-1, 1].forEach(s => { const a = malla(new T.TorusGeometry(.21, .035, 10, 36), MAT.acero, x + s * .475, y, z), t = malla(new T.SphereGeometry(.2, 24, 12, 0, 2 * Math.PI, 0, Math.PI / 2), MAT.acero, x + s * .5, y, z); a.rotation.y = Math.PI / 2; t.scale.y = .5; t.rotation.z = -s * Math.PI / 2; g.add(a, t, caja(.07, y - .24, .3, MAT.estructura, x + s * .3, (y - .24) / 2, z)); });
  for (let i = 0; i < 5; i++) { const a = i * 2 * Math.PI / 5, t = cil(.028, .95, ro, x, y + .1 * Math.cos(a), z + .1 * Math.sin(a), 10); t.rotation.z = Math.PI / 2; g.add(t); }
  g.add(tuberia([[x + .2, y + .72, z], [x + .2, y + .18, z]], { r: .045, pared: MAT.rojo, op: 1, max: 2 })); const f = flecha(MAT.rojo, x + .2, y + .46, z, [0, -1, 0], .75); g.add(f); g.userData = { ro, poner(q) { ro.emissiveIntensity = .7 * entre(q, 0, 1.4); ro.color.set(q > 0 ? 0xffb08a : 0xb9c3cc); f.visible = q > 0; } }; return g;
}
/* La escalera con su jaula y las plataformas, por la izquierda y atrás; ys, las alturas de las plataformas */
export function accesos(r, y0, y1, ys, paso = .1) {
  const g = new T.Group(), R = r + .13, x = -Math.sqrt(R * R - .34 * .34), z = -.34, n = Math.max(2, Math.floor((y1 - y0) / paso)), pel = granos(n, new T.CylinderGeometry(.009, .009, .2, 6), MAT.estructura);
  g.add(barra([x - .03, y0, z - .1], [x - .03, y1, z - .1], .024), barra([x - .03, y0, z + .1], [x - .03, y1, z + .1], .024)); for (let i = 0; i < n; i++) pel.userData.poner(i, x - .03, y0 + (i + .5) * (y1 - y0) / n, z, 1, Math.PI / 2, 0, 0); pel.userData.listo(); g.add(pel);
  ys.forEach(y => {
    const a0 = Math.PI * .62, a1 = Math.PI * 1.02, s = new T.Shape(), Ri = r + .06, Re = r + .42; s.absarc(0, 0, Re, a0, a1, false); s.absarc(0, 0, Ri, a1, a0, true); s.closePath(); const e = new T.ExtrudeGeometry(s, { depth: .035, bevelEnabled: false, curveSegments: 20 }); e.rotateX(-Math.PI / 2); g.add(malla(e, MAT.estructura, 0, y, 0));
    [.16, .32].forEach(h => { class Arco extends T.Curve { getPoint(t, v = new T.Vector3()) { const q = a0 + (a1 - a0) * t; return v.set(Re * Math.cos(q), y + h, -Re * Math.sin(q)); } } g.add(malla(new T.TubeGeometry(new Arco(), 24, .011, 6), MAT.amarillo)); }); for (let i = 0; i <= 5; i++) { const q = a0 + (a1 - a0) * i / 5; g.add(varilla([Re * Math.cos(q), y, -Re * Math.sin(q)], [Re * Math.cos(q), y + .32, -Re * Math.sin(q)], .011, MAT.amarillo, 6)); }
  });
  return g;
}
/* Un tramo recto del casco, cortado por el eje, sin tapas */
export function tramoCasco(r, y0, y1, e = .07) {
  const g = new T.Group(), h = y1 - y0, f = (q, m) => malla(new T.CylinderGeometry(q, q, h, 48, 1, true, Math.PI / 2, Math.PI), m, 0, (y0 + y1) / 2, 0); const d = f(r, INTERIOR); d.castShadow = false; g.add(f(r + e, MAT.lamina), d); [-1, 1].forEach(s => g.add(caja(e, h, .012, CARA, s * (r + e / 2), (y0 + y1) / 2, 0)));
  [y0, y1].forEach(y => { const s = new T.Shape(); s.absarc(0, 0, r + e, 0, Math.PI, false); s.absarc(0, 0, r, Math.PI, 0, true); s.closePath(); const c = malla(new T.ShapeGeometry(s, 40), CARA, 0, y, 0, false); c.rotation.x = -Math.PI / 2; g.add(c); }); return g;
}
/* Una flecha gruesa vertical cuyo ancho va con el flujo. poner(f, color): f, de 0 a 1 */
export function caudal(x, y0, y1, z, sube) {
  const g = new T.Group(), m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .55, metalness: 0, envMapIntensity: .35, toneMapped: false }), h = y1 - y0, cu = cil(1, 1, m, x, 0, z, 28), co = malla(new T.ConeGeometry(1, 1, 28), m, x, 0, z); if (!sube) co.rotation.x = Math.PI; g.add(cu, co);
  g.userData = { x, y: (y0 + y1) / 2, poner(f, c) { const r = .025 + .2 * entre(f, 0, 1.35), p = Math.min(h * .4, .16 + r * 1.1); g.visible = f > .001; cu.scale.set(r, h - p, r); cu.position.y = sube ? y0 + (h - p) / 2 : y1 - (h - p) / 2; co.scale.set(r * 1.75, p, r * 1.75); co.position.y = sube ? y1 - p / 2 : y0 + p / 2; m.color.setRGB(c[0] / 255, c[1] / 255, c[2] / 255, T.SRGBColorSpace); this.r = r; } }; return g;
}
export { INTERIOR, CARA };
