/* Medidas del silo del capítulo 8 del libro de operaciones unitarias: un silo cilíndrico de fondo cónico que guarda un
   polvo, con su tubo de llenado, su filtro de venteo en el techo, su compuerta y su tornillo alimentador.
   Unidades: 1 = 1 mm. El eje del silo va en x = 0, y = 0; z hacia arriba, desde el piso. El corte: el plano y = 0; se
   quita la mitad que mira al lector (y > 0). x crece hacia la derecha del dibujo, hacia donde lleva el tornillo.
   Las medidas del caso y la fuente de cada una están en notas/figuras-isometricas.md del libro; lo que no sale de una
   fuente es «medida del dibujo», escogida para la figura. */
const D2R = Math.PI / 180;
export const SI = {
  AZ: 60, EL: 22,
  R: 1500, t: 26,                 // el cilindro, de 3,0 m; la pared va exagerada (la de verdad es de unos milímetros)
  zo: 1300,                       // la salida del cono sobre el piso
  ro: 150, ang: 24,               // la salida de 300 mm y el semiángulo del cono con la vertical
  hCil: 4770,                     // el alto del cilindro
  nivel: { h: 1826, beta: 10 },   // el polvo en el cilindro (25 t), nivel medio, y la pendiente de la superficie
  techo: { ang: 10, t: 24, r: 1590, boq: 104 },   // el techo cónico, su borde y la boca del tubo de llenado
  remate: { z: 9035, r: 1590 },   // el ángulo de remate del cilindro, debajo del techo
  /* la viga anular de la unión, los faldones, las celdas y las columnas */
  viga: { z0: 4060, z1: 4430, r: 1726, ala: 26, alma: 18, rAlma: 1650 },
  col: { r: 1650, angs: [190, 280], w: 150, z0: 60, top: 3800, base: 330, placa: 20, celda: [3820, 4040] },
  puntal: { z: 2350, w: 90, zt: 3700, r: 16 },
  /* la compuerta de corredera, entre la brida del cono y la boca del canal */
  brida: { z0: 1284, r: 226 },
  comp: { z0: 1192, z1: 1284, x: 236, cola: -600, y: 236, pl: 15, hoja: [1230, 1246], hojaX: [-690, -164] },
  /* el tornillo: 9 in de diámetro, tubo central de 73 mm; el paso crece bajo la salida, sigue creciendo un paso más y
     queda en un diámetro */
  tor: { z: 940, r: 114.5, rs: 36.5, x0: -156, pasos: [28, 38, 48, 57, 66, 75, 115], paso: 229, canal: 127, pared: 11,
    tapa: 1067, tt: 13, xA: -232, rot: [2060, 2250], xB: 2830, desc: [2520, 2740] },
  mot: { sello: [-300, -246], caja: [-520, -300], motor: [-860, -520], vent: -912, rCaja: 112, rMot: 92 },
  /* el tubo de llenado, de 6 in (168 mm por fuera), con curvas de radio largo */
  tubo: { x: -1945, y: -136, r: 84.1, Rc: 900, Rb: 620, top: 9700, zc: 1100, xEnd: -2850, zin: 9225, brz: [5350, 7250, 8800] },
  /* el filtro de venteo: 21 mangas de 150 mm × 2,1 m */
  filt: { x: 880, r: 560, t: 16, z0: 9060, fl: 9440, zm: 9690, zp: 11790, zt: 12190, rFl: 640, rm: 75, lm: 2100, paso: 200,
    sal: { z: 11990, r: 125, x: 240, Rc: 210 } },
  pv: { x: -1330, y: -110 }, radar: { x: -940, y: -120 }, boca: { x: -800, y: -700, r: 240 },
  lshh: { th: 344, z: 8980 },
  aire: { th: 338, zs: [1800, 2420] },
  baranda: { r: 1545, z: 10150, zm: 9640 },
  persona: { x: -3420, y: 60, piso: 0, rumbo: 0 },
  detalle: { c: [95, 0, 1130], r: 420, RDET: 150 },
};
/* lo que sale de esas medidas */
export const G0 = (() => {
  const { R, t, ro, zo, ang, hCil, nivel, techo } = SI;
  const T = Math.tan(ang * D2R), hCono = (R - ro) / T, zj = zo + hCono, zt = zj + hCil;
  const tc = t / Math.cos(ang * D2R);
  const tb = Math.tan(nivel.beta * D2R), zN = zj + nivel.h, zPico = zN + (2 / 3) * R * tb, zPared = zPico - R * tb;
  return { T, hCono, zj, zt, RO: R + t, tc, zN, zPico, zPared, tr: Math.tan(techo.ang * D2R) };
})();
export const rIn = (z) => (z >= G0.zj ? SI.R : SI.ro + (z - SI.zo) * G0.T);
export const zTecho = (r) => G0.zt + (SI.techo.r - r) * G0.tr;
/* Las cuentas del dibujo: masa, volumen, tela del filtro, llenado del canal */
export function cuentas(rho = 1200) {
  const V = (Math.PI / 3) * (G0.hCono / 1000) * (1.5 ** 2 + 1.5 * 0.15 + 0.15 ** 2), A = Math.PI * 1.5 ** 2;
  const mangas = MANGAS.length, tela = mangas * Math.PI * 0.15 * (SI.filt.lm / 1000);
  const T = SI.tor, sB = T.pasos[5];
  return { cono: V, masa: ((V + (A * SI.nivel.h) / 1000) * rho) / 1000, llena: ((V + (A * SI.hCil) / 1000) * rho) / 1000, mangas, tela, zj: G0.zj, zt: G0.zt, llenado: sB / T.paso };
}
/* las mangas: una cuadrícula de 200 mm sin las cuatro esquinas; al dibujo van las de y ≤ 0 */
export const MANGAS = (() => { const out = []; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (!(Math.abs(i) === 2 && Math.abs(j) === 2)) out.push([i * SI.filt.paso, j * SI.filt.paso]); return out; })();
