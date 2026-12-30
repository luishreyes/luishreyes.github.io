/* Lo que comparten las tres plantas del equilibrio y el flash: los colores de cada mezcla, el recipiente en corte, el líquido
   que sigue su forma, la malla de niebla, el visor de nivel y la válvula de control. Las medidas las pone el modelo. */
import { T, MAT, liquido, tenir, malla, cil, caja, aro, torno, abierto, brida, granos, azar, rampa, degradado, varilla } from '../piezas3d.js';
const XL = window.XL, { num, un, NB } = XL;
export const entre = (x, a, b) => Math.max(a, Math.min(b, x)), parte = (g, n) => { g.userData.parte = n; return g; };
export const gC = (t, d = 1) => un(t, d, '°C'), kPa = p => un(p, p < 20 || Math.abs(p - Math.round(p)) > .05 ? 1 : 0, 'kPa'), kmol = n => un(n, n < 9.995 ? 2 : 1, 'kmol/h'), por = (v, d = 1) => num(100 * v, d) + NB + '%';

/* Una sola escala para toda la operación: del azul de lo menos volátil al naranja de lo más volátil. El agua con etanol va
   por el porcentaje en volumen, como en la destilación por lotes. */
export const RAMPA = [[0, [64, 128, 214]], [18, [122, 176, 232]], [40, [234, 216, 146]], [65, [255, 210, 74]], [95, [255, 150, 26]]];
const ramp = rampa(RAMPA), vol = x => { const e = x * 58.7; return 100 * e / (e + (1 - x) * 18.05); };
export const color = (m, x) => ramp(m === 'EA' ? vol(x) : 95 * x), claro = (c, f = .5) => c.map(q => q + (255 - q) * f);
export const ley = (a, b) => a + ' <i style="background:' + degradado(RAMPA) + '"></i> ' + b;

/* Un recipiente cilíndrico de pie, con cabezas elípticas, cortado por el plano de su eje: la mitad de atrás es de acero y la de
   adelante, de vidrio. y = 0 es la tangente de abajo; r y h, el radio y el largo entre tangentes. */
export function recipiente(r, h, b = r * .5) {
  const g = new T.Group(), P = [], n = 14; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI / 2; P.push([Math.max(.001, r * Math.cos(a)), b * Math.sin(a)]); } for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; P.push([Math.max(.001, r * Math.cos(a)), h + b * Math.sin(a)]); }
  const V = P.map(p => new T.Vector2(p[0], p[1])); g.add(malla(new T.LatheGeometry(V, 40, Math.PI / 2, Math.PI), MAT.lamina)); const f = malla(new T.LatheGeometry(V, 40, -Math.PI / 2, Math.PI), MAT.vidrio, 0, 0, 0, false); f.renderOrder = 6; g.add(f);
  // el borde del corte
  const t = Math.max(.028, r * .035), s = new T.Shape(), Q = []; P.forEach((p, i) => { const q = P[Math.min(P.length - 1, i + 1)], o = P[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], m = Math.hypot(dx, dy) || 1; Q.push([p[0] + dy / m * t, p[1] - dx / m * t]); });
  const L = [...Q.map(p => [p[0], p[1]]), ...Q.slice().reverse().map(p => [-p[0], p[1]])], I = [...P, ...P.slice().reverse().map(p => [-p[0], p[1]])]; L.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); const ho = new T.Path(); I.forEach((p, i) => i ? ho.lineTo(...p) : ho.moveTo(...p)); s.holes.push(ho);
  const e = malla(new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: false }), MAT.corte, 0, 0, -.015); g.add(e); return g;
}
export const radioEn = (r, h, b = r * .5) => y => y < 0 ? r * Math.sqrt(Math.max(0, 1 - (y / b) ** 2)) : y > h ? r * Math.sqrt(Math.max(0, 1 - ((y - h) / b) ** 2)) : r;

/* El líquido que llena un recipiente de revolución entre dos alturas. radio(y) es el del recipiente; poner(y0, y1, color). */
export function masa(radio, op = .84, holgura = .02) {
  const g = new T.Group(), n = 22, S = 48, m = liquido(0x5b9be0, op), geo = new T.BufferGeometry(), P = new Float32Array((n + 1) * (S + 1) * 3), N = new Float32Array(P.length), I = [];
  for (let i = 0; i < n; i++) for (let k = 0; k < S; k++) { const a = i * (S + 1) + k, b = a + S + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  geo.setAttribute('position', new T.BufferAttribute(P, 3)); geo.setAttribute('normal', new T.BufferAttribute(N, 3)); geo.setIndex(I); const lado = malla(geo, m, 0, 0, 0, false), tapa = malla(new T.CircleGeometry(1, S), m, 0, 0, 0, false), pie = malla(new T.CircleGeometry(1, S), m, 0, 0, 0, false); tapa.rotation.x = -Math.PI / 2; pie.rotation.x = Math.PI / 2;
  [lado, tapa, pie].forEach(q => { q.renderOrder = 1; g.add(q); }); let A = NaN, B = NaN;
  g.userData.poner = (a, b, c) => {
    if (c) tenir(m, c); g.visible = b > a + .004; if (!g.visible || (Math.abs(a - A) < 1e-4 && Math.abs(b - B) < 1e-4)) return; A = a; B = b; const R = y => Math.max(.001, radio(y) - holgura);
    for (let i = 0; i <= n; i++) { const y = a + (b - a) * (1 - Math.cos(Math.PI * i / n)) / 2, r = R(y), d = (R(y + .004) - R(y - .004)) / .008, w = Math.hypot(1, d); for (let k = 0; k <= S; k++) { const f = k / S * 2 * Math.PI, j = 3 * (i * (S + 1) + k); P[j] = r * Math.sin(f); P[j + 1] = y; P[j + 2] = r * Math.cos(f); N[j] = Math.sin(f) / w; N[j + 1] = -d / w; N[j + 2] = Math.cos(f) / w; } }
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true; geo.computeBoundingSphere(); geo.computeBoundingBox(); const rt = R(b), rp = R(a); tapa.scale.set(rt, rt, 1); tapa.position.y = b; pie.scale.set(rp, rp, 1); pie.position.y = a;
  };
  return g;
}
/* El líquido de un tambor horizontal lleno hasta la mitad: medio cilindro con sus dos medias cabezas, el eje en x y la superficie en y = 0 */
export function mediaCarga(r, L, op = .84) {
  const g = new T.Group(), m = liquido(0x5b9be0, op), q = r - .02, c = malla(new T.CylinderGeometry(q, q, L, 48, 1, true, Math.PI, Math.PI), m, 0, 0, 0, false); c.rotation.z = Math.PI / 2; g.add(c);
  const s = new T.Shape(), n = 20; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI; const p = [L / 2 + q * .5 * Math.cos(a), q * Math.sin(a)]; i ? s.lineTo(...p) : s.moveTo(...p); } for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + i / n * Math.PI; s.lineTo(-L / 2 + q * .5 * Math.cos(a), q * Math.sin(a)); }
  const t = malla(new T.ShapeGeometry(s), m, 0, 0, 0, false); t.rotation.x = -Math.PI / 2; g.add(t);
  [-1, 1].forEach(k => { const e = malla(new T.SphereGeometry(q, 24, 16, k > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI, Math.PI / 2, Math.PI / 2), m, k * L / 2, 0, 0, false); e.scale.x = .5; g.add(e); }); g.children.forEach(z => { z.renderOrder = 1; }); g.userData.color = z => tenir(m, z); return g;
}

/* La malla eliminadora de niebla: alambre enredado entre dos parrillas, en un disco de radio r y altura h */
const ALAMBRE = new T.MeshStandardMaterial({ color: 0xd5dee6, metalness: .75, roughness: .35 });
export function niebla(r, h, o = {}) {
  const g = new T.Group(), n = o.n || 620, w = granos(n, new T.CylinderGeometry(.009, .009, 1, 5), ALAMBRE), q = o.caja; w.castShadow = false; w.frustumCulled = false;
  for (let i = 0; i < n; i++) { const a = azar(i, 1.3) * 2 * Math.PI, s = (.22 + .22 * azar(i, 4.1)) * Math.min(1, r * (q ? 3 : 2)); let x, z; if (q) { x = (azar(i, 2.1) - .5) * (2 * r - s * .8); z = (azar(i, 3.3) - .5) * (q - s * .8); } else { const d = Math.sqrt(azar(i, 2.1)) * Math.max(.01, r - .14 * Math.min(1, 2 * r)), b = azar(i, 3.3) * 2 * Math.PI; x = d * Math.cos(b); z = d * Math.sin(b); } w.userData.poner(i, x, (azar(i, 5.7) - .5) * h * .86, z, [1, s, 1], Math.PI / 2 + (azar(i, 6.1) - .5) * .5, 0, a); }
  w.userData.listo(); g.add(w);
  [-1, 1].forEach(k => { const y = k * h / 2, m = q ? 4 : 5; if (q) { [-1, 1].forEach(j => { g.add(caja(2 * r, .025, .025, MAT.acero, 0, y, j * q / 2), caja(.025, .025, q, MAT.acero, j * r, y, 0)); }); } else g.add(aro(r - .015, .016, MAT.acero, 0, y, 0)); for (let i = 1; i < m; i++) { const x = -r + 2 * r * i / m, l = q ? q : 2 * Math.sqrt(Math.max(0, r * r - x * x)) - .04; g.add(caja(.022, .022, l, MAT.acero, x, y, 0)); } }); return g;
}

/* Una válvula de control con el actuador de diafragma arriba y la tubería en x. poner(abertura), de 0 a 1, sube el vástago. */
export function valvulaControl(x, y, z, r = .13) {
  const g = new T.Group(), e = r / .13, d = (h, a, b, m) => torno([[.001, -h / 2], [a, -h / 2], [b, h / 2], [.001, h / 2]], m, 0, 0, 0);
  const cuerpo = malla(new T.SphereGeometry(r * 1.35, 28, 18), MAT.blanco); cuerpo.scale.set(1.15, 1, 1); g.add(cuerpo, cil(r * .62, r * .9, MAT.blanco, 0, r * 1.35, 0, 24), cil(r * .95, r * .22, MAT.acero, 0, r * 1.85, 0, 24)); [-1, 1].forEach(s => { const b = brida(r * 1.5, s * r * 1.75, 0, 0, 'x', r * .8); g.add(b); });
  [-1, 1].forEach(s => g.add(varilla([s * r * .6, r * 1.9, 0], [s * r * .85, r * 4.2, 0], r * .13, MAT.estructura, 8))); const vas = new T.Group(); vas.add(cil(r * .13, r * 2.2, MAT.acero, 0, 0, 0, 12), cil(r * .34, r * .16, MAT.amarillo, 0, -r * .3, 0, 20)); g.add(vas);
  g.add(torno([[.001, 0], [r * 1.7, 0], [r * 1.95, r * .35], [r * 1.95, r * .5]], MAT.motor, 0, r * 4.2, 0), torno([[r * 1.95, 0], [r * 1.95, r * .15], [r * 1.5, r * .62], [r * .5, r * .8], [.001, r * .82]], MAT.motor, 0, r * 4.7, 0), aro(r * 1.98, r * .09, MAT.acero, 0, r * 4.7, 0), cil(r * .16, r * .3, MAT.acero, 0, r * 5.6, 0, 12));
  g.position.set(x, y, z); g.userData.poner = a => { vas.position.y = r * (2.75 + .85 * entre(a, 0, 1)); }; g.userData.poner(.5); return g;
}
/* El visor de nivel: un tubo de vidrio al costado con sus dos conexiones. poner(altura del líquido, color) */
export function visor(x, y0, y1, z, xp) {
  const g = new T.Group(), m = liquido(0x5b9be0, .95), l = cil(.028, 1, m, x, y0, z, 16); g.add(abierto(.048, y1 - y0, MAT.vidrio, x, (y0 + y1) / 2, z), l); [y0, y1].forEach(y => g.add(varilla([xp, y, z], [x, y, z], .025, MAT.acero, 10), cil(.075, .09, MAT.acero, x, y, z, 18), cil(.03, .12, MAT.azul, x, y + (y === y1 ? .1 : -.1), z, 10)));
  [-1, 1].forEach(s => g.add(cil(.009, y1 - y0, MAT.acero, x + s * .07, (y0 + y1) / 2, z, 6))); g.userData.poner = (y, c) => { const h = entre(y - y0, .004, y1 - y0); l.scale.y = h; l.position.y = y0 + h / 2; if (c) tenir(m, c); }; return g;
}
// el rompevórtice: dos placas en cruz bajo una tapa, sobre la boquilla de salida
export function rompevortice(x, y, z, s = .17) { const g = new T.Group(), a = caja(2 * s, s * .8, .022, MAT.acero, 0, s * .4, 0), b = caja(.022, s * .8, 2 * s, MAT.acero, 0, s * .4, 0); g.add(a, b, cil(s * 1.05, .02, MAT.acero, 0, s * .82, 0, 28)); g.position.set(x, y, z); return g; }
// una válvula de alivio: el cuerpo en ángulo con su resorte dentro del bonete
export function alivio(x, y, z, s = 1) { const g = new T.Group(); g.add(cil(.045, .16, MAT.acero, 0, .08, 0, 16), cil(.085, .04, MAT.blanco, 0, .17, 0, 20), cil(.075, .17, MAT.rojo, 0, .27, 0, 20), cil(.055, .26, MAT.rojo, 0, .47, 0, 20), cil(.03, .07, MAT.acero, 0, .63, 0, 12)); const t = cil(.045, .2, MAT.acero, -.14, .27, 0, 16); t.rotation.z = Math.PI / 2; const f = cil(.08, .035, MAT.blanco, -.25, .27, 0, 20); f.rotation.z = Math.PI / 2; g.add(t, f); g.scale.setScalar(s); g.position.set(x, y, z); return g; }
export { num, un, NB };
