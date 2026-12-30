/* Lo que comparten las plantas de platos y empaques: los colores, las láminas corrugadas, las piezas del relleno, el
   condensador de la cima y el rehervidor. Las medidas salen del modelo. */
import { T, MAT, liquido, tenir, malla, cil, caja, aro, torno, abierto, brida, valvula, flecha, caratula, tuberia, burbujas, barra, varilla, granos, azar, rampa, degradado } from '../piezas3d.js';
import M from './modelo.js';
const XL = window.XL, { num, un, NB } = XL;
export const entre = (x, a, b) => Math.max(a, Math.min(b, x));
export const parte = (g, n) => { g.userData.parte = n; return g; };
export const met = x => un(x, 2, 'm'), kPa = p => un(p, p < 10 ? 2 : 1, 'kPa'), gC = t => un(t, 1, '°C');
// del agua (azul) al etanol (ámbar), los mismos tonos de la destilación por lotes; x, la fracción molar de etanol del líquido
const RA = [[0, [64, 128, 214]], [18, [122, 176, 232]], [40, [234, 216, 146]], [65, [255, 210, 74]], [95, [255, 150, 26]]], ram = rampa(RA);
export const color = x => ram(100 * x * 58.4 / (x * 58.4 + (1 - x) * 18.05)), leyEtanol = `agua <i style="background:${degradado(RA)}"></i> etanol`;
export const claro = (c, f) => c.map(q => q + (255 - q) * f), gris = (c, f) => c.map((q, k) => q + ([176, 188, 198][k] - q) * f);

/* Una sección de empaque estructurado: láminas corrugadas a 45°, con el pliegue cruzado de una a la siguiente.
   R, el radio; h, la altura; per, el período de la corrugación; alto, el del pliegue. */
export function laminas(R, h, per, alto) {
  const P = [], N = [], n = Math.floor(2 * R / alto), corta = (Q, u0, dir, s) => { const o = []; for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length], da = dir * (a[0] + s * a[1] - u0), db = dir * (b[0] + s * b[1] - u0); if (da >= 0) o.push(a); if (da * db < 0) { const f = da / (da - db); o.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); } } return o; };
  for (let k = 0; k < n; k++) {
    const z0 = -R + alto * (k + .5), w = Math.sqrt(Math.max(0, R * R - z0 * z0)); if (w < per * .6) continue; const s = k % 2 ? 1 : -1, d = per / 2, u0 = -w - (s < 0 ? h : 0), u1 = w + (s > 0 ? h : 0), i0 = Math.floor(u0 / d), i1 = Math.ceil(u1 / d), am = alto * .46;
    for (let i = i0; i < i1; i++) {
      let Q = [[-w, 0], [w, 0], [w, h], [-w, h]]; Q = corta(Q, i * d, 1, s); if (Q.length > 2) Q = corta(Q, (i + 1) * d, -1, s); if (Q.length < 3) continue;
      const sg = i & 1 ? 1 : -1, z = q => z0 + sg * am * (1 - 2 * ((q[0] + s * q[1]) / d - i)), g = sg * am * 2 / d, m = Math.hypot(g, s * g, 1), nn = [g / m, s * g / m, 1 / m];
      for (let j = 1; j < Q.length - 1; j++) [Q[0], Q[j], Q[j + 1]].forEach(q => { P.push(q[0], q[1], z(q)); N.push(...nn); });
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3)); return g;
}
export const matLamina = () => new T.MeshStandardMaterial({ color: 0xb9c3cc, metalness: .35, roughness: .42, side: T.DoubleSide, envMapIntensity: .7 });
// el ancho del canal que corresponde al área del empaque, en metros
export const canal = a => 4 / a * 1.25;

/* Las piezas del aleatorio: el anillo Pall con sus ventanas y la silla IMTP, de tamaño 1 */
function juntar(L) { const P = [], N = [], U = []; L.forEach(g => { const q = g.index ? g.toNonIndexed() : g; P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); U.push(...q.attributes.uv.array); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(U), 2)); return g; }
let VEN = null; function ventanas() { if (VEN) return VEN; const c = document.createElement('canvas'); c.width = 160; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 160, 64); x.fillStyle = '#000'; for (let i = 0; i < 5; i++) { x.fillRect(5 + 32 * i, 10, 20, 17); x.fillRect(21 + 32 * i, 37, 20, 17); } x.fillRect(0, 37, 9, 17); VEN = new T.CanvasTexture(c); return VEN; }
export function pieza(k) {
  if (k.startsWith('Pall')) { const lg = (a) => { const g = new T.PlaneGeometry(.42, .3); g.translate(.22, .16, 0); g.rotateY(a); return g; }; return { geo: juntar([new T.CylinderGeometry(.48, .48, .96, 14, 1, true), lg(.4), lg(2.5), lg(4.6)]), mat: new T.MeshStandardMaterial({ color: 0xffffff, metalness: .5, roughness: .4, side: T.DoubleSide, alphaMap: ventanas(), alphaTest: .5, envMapIntensity: .8 }) }; }
  const a = new T.CylinderGeometry(.5, .5, .42, 12, 1, true, 0, Math.PI), b = new T.CylinderGeometry(.27, .27, .2, 8, 1, true, 0, Math.PI), c = new T.CylinderGeometry(.42, .5, .1, 12, 1, true, 0, Math.PI); c.translate(0, .24, 0);
  return { geo: juntar([a, b, c]), mat: new T.MeshStandardMaterial({ color: 0xffffff, metalness: .5, roughness: .4, side: T.DoubleSide, envMapIntensity: .8 }) };
}
/* El relleno de un lecho de radio R entre y0 e y1: dos capas contra la pared, la superficie de arriba y un núcleo oscuro. */
export function relleno(k, d, R, y0, y1) {
  const g = new T.Group(), L = [], h = y1 - y0; let s = 0; const az = () => azar(++s, 1.7);
  [.52, 1.35].forEach((q, c) => { const r = R - q * d; if (r < d * .3) return; const nt = Math.max(5, Math.round(2 * Math.PI * r / (d * .92))), ny = Math.max(1, Math.round(h / (d * .86))); for (let j = 0; j < ny; j++) for (let i = 0; i < nt; i++) { const a = 2 * Math.PI * (i + (j % 2) / 2 + .35 * (az() - .5) + c * .3) / nt, u = r + (az() - .5) * .16 * d; L.push([u * Math.cos(a), y0 + (j + .5 + .3 * (az() - .5)) * h / ny, u * Math.sin(a)]); } });
  for (let r = R - 2.1 * d; r > 0; r -= d * .9) { const n = Math.max(1, Math.round(2 * Math.PI * r / (d * .92))); for (let i = 0; i < n; i++) { const a = 2 * Math.PI * (i + az() * .5) / n; L.push([r * Math.cos(a), y1 - d * (.5 + .4 * az()), r * Math.sin(a)]); } }
  const { geo, mat } = pieza(k), I = granos(L.length, geo, mat); L.forEach((p, i) => { I.userData.poner(i, ...p, d, az() * 6.3, az() * 6.3, az() * 6.3); I.userData.color(i, [196 + 40 * az(), 204 + 36 * az(), 212 + 34 * az()]); }); I.userData.listo(); g.add(I);
  const rn = R - 1.95 * d; if (rn > .05) g.add(cil(rn, h - 1.1 * d, new T.MeshStandardMaterial({ color: 0x3c4852, roughness: 1 }), 0, y0 + (h - 1.1 * d) / 2, 0, 40)); g.userData.mat = mat; return g;
}
// la textura de un lecho visto de lejos: rayas cruzadas en el estructurado, puntos en el aleatorio
export function tejido(est, rx, ry) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#e9edf0'; x.fillRect(0, 0, 128, 128);
  if (est) { x.lineWidth = 7; for (let i = -128; i < 256; i += 32) { x.strokeStyle = '#8b98a3'; x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 128, 128); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.moveTo(i + 14, 0); x.lineTo(i + 142, 128); x.stroke(); } }
  else for (let i = 0; i < 90; i++) { const a = azar(i, 2.3) * 128, b = azar(i, 4.1) * 128, r = 8; x.fillStyle = i % 3 ? '#9aa6b0' : '#ffffff'; x.beginPath(); x.ellipse(a, b, r, r * .6, azar(i, 6.7) * 3, 0, 7); x.fill(); x.strokeStyle = '#66727c'; x.lineWidth = 1.5; x.stroke(); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = T.SRGBColorSpace; return t;
}

/* El condensador de la cima, colgado de la columna, con su línea de vapor y la del reflujo. Devuelve el grupo y sus tubos. */
export function cabeza(o) {
  const g = new T.Group(), { r, yt, yr, x = r + 1.75, col = 'Condensador' } = o, y = yt + .1, rk = .26, L = 1.25, tubos = [], h = parte(new T.Group(), 'condensador'); g.add(h);
  const c = abierto(rk, L, MAT.vidrio, x, y, 0); c.rotation.z = Math.PI / 2; h.add(c); [-1, 1].forEach(s => { const t = malla(new T.SphereGeometry(rk, 32, 16, 0, 2 * Math.PI, 0, Math.PI / 2), MAT.azul, x + s * L / 2, y, 0); t.scale.y = .55; t.rotation.z = -s * Math.PI / 2; const a = malla(new T.TorusGeometry(rk + .02, .032, 10, 40), MAT.blanco, x + s * L / 2, y, 0); a.rotation.y = Math.PI / 2; h.add(t, a); });
  for (let i = 0; i < 7; i++) { const a = i * Math.PI / 3, t = cil(.028, L, MAT.acero, x, y + (i ? .13 * Math.cos(a) : 0), i ? .13 * Math.sin(a) : 0, 10); t.rotation.z = Math.PI / 2; h.add(t); }
  const nie = burbujas(36, .014, 0xffffff, .8); h.add(nie); h.add(barra([r, y - 1.1, 0], [x + .35, y - rk - .04, 0], .06), barra([r, y - rk - .07, .16], [x + .5, y - rk - .07, .16], .06), barra([r, y - rk - .07, -.16], [x + .5, y - rk - .07, -.16], .06));
  const v = parte(tuberia([[0, o.ys, 0], [0, y + .78, 0], [x - .2, y + .78, 0], [x - .2, y + rk, 0]], { r: .11, codo: .26, lleno: .8, op: .24, nube: true, gota: .016, max: 80 }), 'lvapor'); const l = parte(tuberia([[x - .3, y - rk, 0], [x - .3, yr, 0], [r * .4, yr, 0]], { r: .045, codo: .12, gota: .016 }), 'lreflujo'), d = parte(tuberia([[x - .3, yr + .01, 0], [x + 1, yr + .01, 0], [x + 1, yr - .35, 0]], { r: .04, codo: .12, gota: .016 }), 'ldestilado'); g.add(v, l, d);
  const man = caratula(x * .45, y + 1.08, .04, .15, 0); g.add(parte(man, 'lvapor'), cil(.02, .2, MAT.acero, x * .45, y + .9, 0, 8)); tubos.push(v, l, d);
  g.userData = { man, x, y, yv: y + .78, poner(q) { v.userData.tuberia.poner({ color: claro(q.color, .5), n: 7 * entre(.5 + .5 * q.f, .3, 1.5), vel: .6 + .9 * q.f }); l.userData.tuberia.poner({ color: q.color, n: 6 * entre(q.f, .2, 1.6), vel: .6 }); d.userData.tuberia.poner({ color: q.color, n: 4 * entre(q.f, .2, 1.6), vel: .5 }); }, mover(dt) { tubos.forEach(t => t.userData.tuberia.mover(dt)); nie.userData.mover(dt, { x, z: 0, r: .2, y0: y - .2, y1: y + .2, vel: .25 }, .8); } };
  return g;
}
/* El rehervidor de termosifón al pie: el líquido baja por el fondo, sube por los tubos y vuelve con vapor. */
export function rehervidor(o) {
  const g = new T.Group(), { r, y0, yl } = o, x = r + 1.15, h = 1.15, yb = y0 + .1, k = parte(new T.Group(), 'rehervidor'); g.add(k); k.add(abierto(.24, h, MAT.vidrio, x, yb + h / 2, 0), brida(.3, x, yb, 0), brida(.3, x, yb + h, 0), cil(.24, .16, MAT.acero, x, yb - .1, 0), torno([[.24, 0], [.2, .1], [.09, .17]], MAT.acero, x, yb + h + .03, 0));
  const rojo = new T.MeshStandardMaterial({ color: 0xffb08a, emissive: 0xff5a24, emissiveIntensity: .55, roughness: .5 }); for (let i = 0; i < 7; i++) { const a = i * Math.PI / 3; k.add(cil(.032, h, rojo, x + (i ? .13 * Math.cos(a) : 0), yb + h / 2, i ? .13 * Math.sin(a) : 0, 10)); }
  k.add(tuberia([[x + .85, yb + h - .2, 0], [x + .22, yb + h - .2, 0]], { r: .045, pared: MAT.rojo, op: 1 }), flecha(MAT.rojo, x + .5, yb + h - .2, 0, [-1, 0, 0], .7)); [-1, 1].forEach(s => k.add(barra([x + s * .2, 0, 0], [x + s * .2, yb - .15, 0], .05)));
  const a = parte(tuberia([[0, y0 - .1, 0], [0, .16, 0], [x, .16, 0], [x, yb - .16, 0]], { r: .05, codo: .1, gota: .018 }), 'rehervidor'), b = parte(tuberia([[x, yb + h + .18, 0], [x, yl, 0], [r - .02, yl, 0]], { r: .09, codo: .16, lleno: .8, nube: true, gota: .018, max: 50 }), 'rehervidor'); g.add(a, b);
  g.userData = { x, poner(q) { a.userData.tuberia.poner({ color: q.color, n: 5, vel: .6 * entre(q.f, .3, 1.6) }); b.userData.tuberia.poner({ color: claro(q.color, .3), n: 7, vel: .9 * entre(q.f, .3, 1.6) }); }, mover(dt) { a.userData.tuberia.mover(dt); b.userData.tuberia.mover(dt); } }; return g;
}
/* Los platos de una columna completa: discos con su líquido y el bajante alternado. cols, el color de cada uno, de arriba abajo */
export function pilaPlatos(n, yt, dy, r) {
  const g = new T.Group(), L = [], d = cil(1, 1, MAT.acero).geometry, th = Math.min(.03, dy * .16), a = Math.min(.12, dy * .4); for (let i = 0; i < n; i++) { const y = yt - i * dy, m = liquido(0xffb02e, .92), s = i % 2 ? 1 : -1, t = malla(d, MAT.acero, 0, y, 0, false); t.scale.set(r - .015, th, r - .015); const l = malla(d, m, 0, y + th / 2 + a / 2, 0, false); l.scale.set(r - .03, a, r - .03); l.renderOrder = 1; g.add(t, l, caja(.02, dy * .72, r * 1.05, MAT.lamina, s * r * .78, y - dy * .2, 0)); L.push({ m, y }); }
  g.userData.L = L; return g;
}
export { M, T, MAT };
