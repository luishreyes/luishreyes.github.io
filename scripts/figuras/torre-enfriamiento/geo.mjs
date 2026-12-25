/* Medidas de la torre de enfriamiento (capítulo 42 del libro de operaciones unitarias). Unidades: 1 = 1 mm. z hacia
   arriba, desde el piso; el centro de la planta en x = y = 0. El lector mira desde +x, +y: ve el costado de +y, que se
   quitó (todo lo que queda delante del plano y = 1500, de la piscina al techo), y el costado de +x, entero, con las
   persianas, la escalera, las líneas del agua y la bomba.
   Las medidas del caso y la fuente de cada pieza están en notas/figuras-isometricas.md del libro. Lo demás (espesores,
   separaciones, la estructura, la forma de la bomba y de las válvulas) es dibujo: una elección plausible, no un dato. Las
   bridas siguen ASME B16.5, clase 150, como en las demás figuras. */
export const TE = {
  AZ: 58, EL: 22,
  B: 1500,                                  // media sección por dentro (3,0 m × 3,0 m)
  yC: 1500,                                 // el plano del corte
  t: 40,                                    // la pared del casco y el techo (dibujados de 40 mm)
  pad: { h: 100, r: 1750 },                 // la losa
  pier: { a: 250, x: [-1375, 0, 1375], y: [-1375, 0, 1375] },
  /* la piscina de concreto: por fuera, 0,15 m más ancha que la torre por cada lado */
  pool: { x: 1650, z0: 600, zf: 750, z1: 1500, zw: 1350 },
  zIn: 2250,                                // el borde de abajo del casco: hasta ahí llega la entrada de aire
  louv: { n: 9, d: 62, t: 4 },              // persianas
  col: { a: 110, t: 12 },                   // los ángulos de las esquinas, sobre el muro de la piscina
  /* el relleno: cuatro capas de paquetes de láminas verticales; las capas 1 y 3 (contando desde arriba) con las láminas
     en planos x = constante y las 2 y 4 en planos y = constante; pitch, las láminas que se dibujan (una de cada dos) */
  beam: { z0: 2250, z1: 2350, x: [-1440, -480, 480, 1440], b: 70, tf: 9, tw: 7 },
  fill: { z0: 2350, h: 350, n: 4, x: 1492, y: 1494, pitch: 40, pack: 600, notch: { x: 0, y: 600 } },
  /* el distribuidor: el cabezal de 6 in a lo largo de x por el centro y cuatro ramales de 2 in a cada lado, con dos
     boquillas cada uno (4 × 4 en malla de 0,75 m) */
  dist: { z: 4300, xEnd: -1400, xs: [-1125, -375, 375, 1125], ys: [375, 1125], yEnd: 1400, zTip: 4232, rCono: 368 },
  elim: { z0: 4500, z1: 4700, pitch: 46 },
  zDeck: 5500,
  stack: { r: 900, tw: 4, z1: 6100, fl: 55, ft: 10 },
  fan: { z: 5800, hub: 170, hubH: 80, tip: 872, chord: 330, t: 8, pitch: 17, n: 4 },
  motor: { deg: 20, r: 1130, R: 125, L: 380, zBelt: 5650 },
  // la bomba P-601 A: el eje a lo largo de x, debajo del nivel de la piscina
  suc: { x: 420, y: 1100, z: 350, R: 229 },
  pump: { y: 1100, z: 350, R: 185, W: 140 },
  over: { x: 960, y: 1300, lip: 1360 },
  make: { y: 1300, z: 1462, x: 1130, zOut: 1414 },
  ret: { y: 0, xEnd: 2960 },
  purge: { x: 2080 },
  lad: { x: 1830, y0: -1080, y1: -680, z0: 14, z1: 6450 },
  persona: { x: -2560, y: 900, rumbo: -8 },
  marca: { x: -1330, z: 2875 },              // el centro del círculo chico, en la cara de adelante del relleno
  RDET: 104,                                // el radio del círculo, en unidades del dibujo
};
/* tubo cédula 40 y bridas deslizantes ASME B16.5 clase 150: radio exterior e interior del tubo, radio y espesor de la
   brida, radio del círculo de pernos y número de pernos */
export const DN = {
  25: { ro: 16.7, ri: 13.3, fl: 54, ft: 14.2, bc: 39.7, nb: 4 },
  50: { ro: 30.15, ri: 26.25, fl: 76.2, ft: 19.1, bc: 60.35, nb: 4 },
  100: { ro: 57.15, ri: 51.15, fl: 114.3, ft: 23.9, bc: 95.25, nb: 8 },
  150: { ro: 84.15, ri: 77.05, fl: 139.7, ft: 25.4, bc: 120.65, nb: 8 },
};
/* El círculo del detalle, aparte: dos láminas del relleno cortadas por un plano vertical, con la película de agua en sus
   dos caras y el aire entre ellas. En milímetros; la película y la lámina van exageradas (ver el README). */
export const DT = {
  AZ: 74, EL: 9,
  gap: 20,                                  // la separación entre láminas
  lam: 1.0, film: 1.9,                      // el espesor dibujado de la lámina y de la película
  amp: 3.2, onda: 34,                       // la corrugación
  prof: 17,                                 // lo que se ve hacia atrás
  xAire: 2.6,                               // la flecha del aire, en medio de lo que se ve del canal
  r: 22,                                    // el radio que cubre el círculo
};
