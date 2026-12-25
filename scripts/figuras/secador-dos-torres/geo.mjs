/* Medidas del secador de aire sin calor de dos torres V-401 A/B (capítulo 45 del libro de operaciones unitarias).
   Unidades: 1 = 1 mm. z hacia arriba, desde el piso; el eje x va de la torre A (x = −250) a la torre B (x = 250) y los dos
   ejes van en y = 0. El lector mira desde +x, +y: ve la torre A a la izquierda y la B a la derecha.
   El paso del ciclo que se dibuja: la torre A seca y la torre B se purga (PASO).
   Las medidas del caso y la fuente de cada pieza están en notas/figuras-isometricas.md del libro; lo que ninguna fuente da
   (la base, las patas, el orden de la tubería, las válvulas, los filtros, el silenciador, el tablero) es dibujo. */
export const SD = {
  AZ: 60, EL: 23, K: 0.3,                    // la cámara: acimut, elevación y escala (unidades del SVG por mm)
  /* la base: dos canales a lo largo, dos en los extremos y la lámina encima */
  base: { x0: -650, x1: 650, y: 275, h: 94, b: 45, tw: 6, tf: 8, lam: 6 },
  /* las torres: tubo de 6 in cédula 10S. La pared mide 3,4 mm; en el corte se dibuja de 6 para que se lea */
  torre: { x: 250, Ro: 84.15, Ri: 78.15, z0: 550, z1: 2140, ho: 44, hi: 38 },
  /* las patas: tres por torre, de ángulo de 40 × 40, de la base a la virola */
  pata: { phi: [90, 210, 330], w: 40, t: 5, z1: 700, pie: 74, pieT: 8 },
  /* el lecho, de abajo arriba: el anillo, la rejilla con su malla, las tres capas de bolas, la alúmina, la malla de
     retención y las bolas de arriba */
  lecho: {
    anillo: { z0: 543, z1: 550, r: 62, R: 76 }, rejilla: { z0: 550, z1: 556 }, malla: 3,
    bolas: [{ z0: 559, z1: 611, d: 20 }, { z0: 611, z1: 662, d: 12 }, { z0: 662, z1: 711, d: 6 }],
    alumina: { z0: 711, z1: 1980, d: 3.3, mojada: 200 },
    arriba: { z0: 1983, z1: 2140, d: 12 },
  },
  difusor: { r: 30, z0: 517, z1: 533 },
  /* la tubería: 1 in 10S (33,4 mm) y ½ in (21,3 mm) */
  r1: 16.7, r12: 10.65,
  /* abajo: las boquillas, el cabezal de entrada (zE) y el de escape (zX), los dos entre las torres, en y = 0 */
  zE: 410, zX: 195, tee: { R: 24, rc: 21.5, L: 36 },
  valv: { x: 124, half: 48, act: { r: 29, z0: 44, z1: 112 } },
  /* la línea del aire húmedo, por detrás */
  entrada: { y: -172, x0: -1010 },
  coal: { x: -600, zBot: 135 },
  /* el silenciador, hacia el lector */
  sil: { y0: 92, y1: 318, r: 35 },
  /* arriba: las uniones, la te de la purga, las retenciones y el cabezal del aire seco */
  zP: 2274, ret: { z0: 2314, z1: 2404 }, zS: 2475, xBaja: 545,
  polvo: { x: 655, z: 1500, zBot: 1215 }, salida: { x: 850, y1: -420 },
  /* los instrumentos de cada torre, en la virola, del lado de afuera: el manómetro y debajo la válvula de seguridad */
  inst: { man: 2116, psv: 1992 },
  /* el tablero, entre las torres, sobre dos platinas soldadas a las virolas */
  tablero: { x: 85, y0: -50, y1: 12, z0: 790, z1: 1020, plat: [830, 975] },
  persona: { x: 1220, y: 260, rumbo: 200 },
  /* el círculo de detalle: el pie del lecho de la torre A */
  detalle: { z: 630, r: 126, M: 3 },
};
export const PASO = { entradaA: true, escapeA: false, entradaB: false, escapeB: true, retA: true, retB: false };
