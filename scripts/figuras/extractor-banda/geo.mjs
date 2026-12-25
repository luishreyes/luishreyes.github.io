/* Medidas del extractor de percolación de banda (capítulo 41 del libro de operaciones unitarias). Unidades: 1 = 1 mm.
   x va con la banda: la hojuela entra en x chico y la marca sale en x grande; y, a lo ancho del lecho; z, desde el piso.
   El lector mira desde +x, +y: ve el costado largo de +y, que se quitó en el plano y = 0, y el extremo de la descarga.
   La máquina va interrumpida entre las secciones 2 y 6: a la izquierda se dibuja de x = −600 a 5400 y a la derecha, de
   11 350 a 17 400, corrida SHIFT hacia la izquierda, con 0,85 m de separación. Los espesores de lámina van exagerados para que el corte se lea. */
export const SHIFT = 5100;
export const RX = (x) => x - SHIFT;           // de la máquina entera al dibujo, a la derecha de la interrupción
export const EB = {
  AZ: 61, EL: 24,
  W: 1180, H: 760,
  L: { x0: -600, x1: 5400 },              // lo que se dibuja a la izquierda de la interrupción
  R: { x0: 11350 - SHIFT, x1: 17400 - SHIFT }, // y a la derecha, ya corrido
  yb: -1200,                              // el lecho va de y = −1200 a 0; el plano del corte es y = 0
  yw: -1260, t: 25,                       // la cara de adentro de la pared de atrás y el espesor de las láminas
  zf: 1100, zr: 3850,                     // la cara de arriba del piso de la carcasa y la de abajo del techo
  yr: -640,                               // hasta dónde llega el techo que queda (la mitad de atrás)
  belt: { z: 2300, zRet: 1350, t: 50, R: 450, zc: 1800, teeth: 18 },
  bed: { z0: 2300, z1: 3100 },
  sec: { L: 2170, x1: 900, spray: 870 },  // seis secciones de 2,17 m: 0,87 m bajo el distribuidor y 1,30 m de escurrido
  feed: { x0: 0, x1: 900, zTop: 5000, zLevel: 4640 },
  sprL: 0, sprR: 16100 - SHIFT,           // los ejes de las ruedas dentadas
  scr: { x: 16450 - SHIFT, z: 2750, r: 450 },
  hop: { zTop: 2180, zLow: 1500, zBack: 1830, zLiq: 1735, zLip: 1650, zN: 1575, t: 16 },
  drain: { x0: 13920 - SHIFT, x1: 15560 - SHIFT },
  dist: { z: 3400, r: 44.45, dx: 435 },
  pipe: { ro: 30.15, y: 330, zRun: 4060, zLow: 860 },
  pump: { y: 330, z: 400, dv: 900, dn: 1300, plinth: 170 },
  rake: { dx: -330, z: 3440 },
  legsL: [-430, 1500, 3400, 5200], legsR: [11620, 13850, 16480].map(RX),
  beam: { z0: 960, z1: 1075 },
  dis: { x0: RX(16570), x1: RX(17375), zTop: 1520, zBot: 950, xb0: RX(16760), xb1: RX(17160), yb0: -590, yb1: -190 },
  vapor: { x: RX(14700), y: -950, ro: 84.15 },
  persona: { x: 5650, y: 900, rumbo: 200 },
};
// el arranque de cada sección, en las coordenadas del dibujo
export const x0Sec = (k) => EB.sec.x1 + EB.sec.L * (k - 1) - (k >= 5 ? SHIFT : 0);
// tuberías (ASME B36.10M) y bridas (ASME B16.5, clase 150)
export const DN = {
  25: { ro: 16.7, fl: 54, ft: 14, bc: 39.7, nb: 4 },
  50: { ro: 30.15, fl: 76, ft: 19, bc: 60.3, nb: 4 },
  80: { ro: 44.45, fl: 95, ft: 24, bc: 76.2, nb: 4 },
  150: { ro: 84.15, fl: 140, ft: 25, bc: 120.7, nb: 8 },
};
