/* Las piezas de la filtración que usan varias plantas: recipientes con camisa, motores verticales, tableros, la bomba de
   diafragmas, los manómetros con su vástago y los colores del aceite, el agua, el lodo y el filtrado. */
import { T, MAT, malla, cil, caja, aro, torno, abierto, barra, varilla, brida, caratula, liquido, tenir, motor, bomba, rampa } from '../piezas3d.js';

export const parte = (g, n) => { g.userData.parte = n; return g; };
export const fuera = g => { g.userData.fuera = true; return g; };
export const entre = (x, a, b) => Math.max(a, Math.min(b, x));
export const eje = c => { c.rotation.z = Math.PI / 2; return c; };          // un cilindro acostado sobre x
export const fondo = c => { c.rotation.x = Math.PI / 2; return c; };        // un cilindro acostado sobre z
export const mezcla = (a, b, f) => a.map((v, i) => v + (b[i] - v) * entre(f, 0, 1));

export const AGUA = [74, 144, 232], GLICOL = [98, 214, 196], CLARO = [252, 190, 40], TURBIO = [226, 206, 158], FILTRADO = [120, 190, 240];
export const LODO = [168, 148, 100], CARBONATO = [208, 186, 138], SUSP = [112, 88, 54];
// el aceite, del claro al turbio según el agua que lleva en gotas (mg/kg); 900 mg/kg es el tope de la escala
export const aceite = mg => mezcla(CLARO, TURBIO, mg / 900);
const M3 = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .6, metalness: .05, ...o });
export const MATS = {
  placa: M3(0xe9dfc3, { roughness: .95 }), mojada: M3(0x4a90e8, { roughness: .8 }), poli: M3(0x5f7f9c, { roughness: .55 }), poliOsc: M3(0x46627c, { roughness: .6 }),
  verde: M3(0x3d8a72, { roughness: .5 }), tablero: M3(0x55687c, { roughness: .5 }), pantalla: new T.MeshBasicMaterial({ color: 0x9fe0c0 }),
  goma: M3(0x20272f, { roughness: .9 }), hueco: M3(0x141c26, { roughness: 1 }), corte: M3(0xd98a4a, { roughness: .7 })
};

/* Una pared con un gajo abierto hacia quien mira: el cilindro va de a0 a 2π − a0, con el ángulo medido desde +z. Con g, lleva
   además los dos cantos del corte, de espesor g. */
export function camisa(r, g, h, a0, x, y, z, mat, dentro) {
  const G = new T.Group(), arco = 2 * Math.PI - 2 * a0, m = malla(new T.CylinderGeometry(r + g, r + g, h, 60, 1, true, a0, arco), mat, x, y + h / 2, z); m.material.side = T.DoubleSide; G.add(m);
  [0, h].forEach(k => { const t = malla(new T.RingGeometry(r, r + g, 60, 1, 0, arco), mat, x, y + k, z); t.rotation.set(-Math.PI / 2, 0, a0 - Math.PI / 2); G.add(t); });
  if (dentro) [a0, -a0].forEach(a => { const c = caja(g * .96, h * .985, .012, dentro, x + Math.sin(a) * (r + g / 2), y + h / 2, z + Math.cos(a) * (r + g / 2)); c.rotation.y = a - Math.PI / 2; G.add(c); });
  return G;
}
// un motor con su reductor, parado sobre una tapa: el eje baja por x, z
export function cabezal(x, y, z, s = 1) {
  const g = new T.Group(), m = motor(0, 0, 0, .24 * s, .62 * s); m.rotation.z = -Math.PI / 2; m.position.set(x, y + .98 * s, z);
  g.add(cil(.2 * s, .05 * s, MAT.acero, x, y + .025 * s, z, 28), cil(.13 * s, .34 * s, MAT.motor, x, y + .2 * s, z, 24), cil(.21 * s, .28 * s, MAT.motor, x, y + .5 * s, z, 28), cil(.25 * s, .05 * s, MAT.acero, x, y + .65 * s, z, 28), m); return g;
}
// un manómetro o un termómetro con su vástago; poner(f) lleva la aguja de 0 a 1
export function reloj(x, y, z, r = .17, alto = .22, giro = 0) {
  const g = caratula(x, y + alto + r, z, r, giro), ag = g.userData.aguja; g.add(cil(.022, alto + r * .3, MAT.acero, 0, -r - alto / 2, -.02, 10));
  g.userData.poner = f => { ag.rotation.z = -(entre(f, 0, 1) - .5) * 1.5 * Math.PI; }; g.userData.poner(0); return g;
}
// un tablero de control sobre su poste, con la pantalla hacia quien mira
export function tablero(x, z, h = 1.5, giro = .25) {
  const g = new T.Group(); g.add(cil(.045, h, MAT.estructura, 0, h / 2, -.06, 12), caja(.4, .04, .34, MAT.estructura, 0, .02, -.04), caja(.52, .64, .2, MATS.tablero, 0, h + .2, 0), caja(.36, .2, .02, MATS.pantalla, 0, h + .32, .105));
  [[-.14, MAT.amarillo], [0, MATS.verde], [.14, MAT.rojo]].forEach(([k, m]) => { const b = cil(.035, .04, m, k, h + .06, .11, 16); b.rotation.x = Math.PI / 2; g.add(b); }); g.position.set(x, 0, z); g.rotation.y = giro; return g;
}
// una bomba centrífuga pequeña sobre su dado: da los puntos de succión y de descarga
export function centrifuga(x, y, z, s, n) {
  const g = new T.Group(), b = bomba({ parte: n, impulsor: n, motor: n, gotas: 60 }), q = b.userData.bomba; b.scale.setScalar(s); b.position.set(x, y, z); const h = y - q.base * s;
  g.add(b); if (h > .03) g.add(caja((q.xm + 1.7) * s, h, 2.4 * s, MAT.concreto, x + (q.xm / 2 - .15) * s, h / 2, z + .15 * s));
  const en = v => [x + v[0] * s, y + v[1] * s, z + v[2] * s]; parte(g, n); return { g, q, succion: en(q.succion), descarga: en(q.descarga), eje: en([q.xm, 1, 0]) };
}
/* La bomba neumática de doble diafragma, con las cámaras a los lados: succión por abajo, descarga por arriba y el aire por el
   bloque del centro. mover(dt, v) hace vibrar los diafragmas al ritmo de la bomba. */
export function diafragmas(x, y, z, s, n) {
  const g = new T.Group(), D = []; g.position.set(x, y, z); g.scale.setScalar(s);
  [-1, 1].forEach(k => { const c = eje(torno([[.001, .2], [.3, .17], [.52, .08], [.56, .08], [.56, -.02], [.5, -.02], [.42, -.14], [.001, -.16]], MAT.motor, k * .42, 0, 0)); if (k > 0) c.rotation.z = -Math.PI / 2; g.add(c, eje(cil(.58, .04, MAT.acero, k * .4, 0, 0, 36))); D.push(c);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.add(eje(cil(.028, .14, MAT.acero, k * .42, Math.cos(a) * .53, Math.sin(a) * .53, 8))); }
    [-1, 1].forEach(j => g.add(cil(.1, .34, MAT.motor, k * .42, j * .62, 0, 18), malla(new T.SphereGeometry(.13, 18, 12), MAT.motor, k * .42, j * .78, 0))); });
  g.add(caja(.44, .5, .46, MATS.tablero, 0, 0, 0), eje(cil(.1, .84, MAT.motor, 0, .78, 0, 18)), eje(cil(.1, .84, MAT.motor, 0, -.78, 0, 18)), cil(.1, .2, MAT.motor, 0, .92, 0, 18), brida(.17, 0, 1.03, 0, 'y', .07));
  [-1, 1].forEach(k => g.add(caja(.16, .2, .5, MAT.estructura, k * .42, -.98, 0))); parte(g, n); let t = 0;
  g.userData.mover = (dt, v) => { t += dt * v; const d = .035 * Math.sin(t * 6.3) * (v > 0 ? 1 : 0); D[0].position.x = -.42 + d; D[1].position.x = .42 + d; };
  g.userData.puntos = { succion: [x + .5 * s, y - .78 * s, z], descarga: [x, y + 1.06 * s, z], aire: [x, y, z - .24 * s], base: 1.08 * s }; return g;
}
// un líquido en un recipiente cónico: la punta queda en el origen y poner(f) lo llena hasta esa fracción de su altura
export function cono(r, h, r0, mat, x, y, z) {
  const m = malla(new T.LatheGeometry([[.001, 0], [r0, 0], [r, h], [.001, h]].map(p => new T.Vector2(...p)), 48), mat, x, y, z, false);
  m.userData.poner = f => { m.visible = f > .01; m.scale.setScalar(Math.max(.01, f)); }; return m;
}
// una mirilla o un frasco de vidrio con su líquido, de fondo plano
export function frasco(x, y, z, r, h, mat, base = MAT.acero) {
  const g = new T.Group(), l = cil(r * .93, 1, mat, x, y, z, 36); l.renderOrder = 1; g.add(abierto(r, h, MAT.vidrio, x, y + h / 2, z), cil(r, .03, base, x, y + .015, z, 36), aro(r, .012, base, x, y + h, z), l);
  g.userData.poner = (n, c) => { const v = entre(n, .004, h); l.visible = n > .006; l.scale.y = v; l.position.y = y + .03 + v / 2; if (c) tenir(l.material, c); g.userData.sup = y + .03 + v; }; g.userData.poner(0); return g;
}
export { T, MAT, malla, cil, caja, aro, torno, abierto, barra, varilla, brida, liquido, tenir, motor, rampa };
