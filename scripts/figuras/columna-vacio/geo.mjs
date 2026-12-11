/* Medidas de la columna empacada de rectificación por lotes al vacío (capítulo 35). Unidades: 1 = 1 mm. z hacia
   arriba desde el piso (z = 0). El eje del calderín y de la columna va en x = 0, y = 0, y el plano del corte es y = 0:
   el calderín y el cuerpo de la columna van abiertos por ese plano, sin la mitad que mira al lector (y > 0); la cabeza de
   arriba de la columna, el condensador, el divisor, los recibidores y la trampa fría van enteros. Los ángulos alrededor
   de un eje vertical (φ) se miden desde +x hacia +y; la mitad que se dibuja es la de atrás, φ ∈ [180°, 360°]. */
export const TS = {
  AZ: 60, EL: 20,
  // el calderín: cuerpo con dos cabezas 2:1, la chaqueta en dos zonas (la cabeza con un tramo corto y la zona del cuerpo)
  cal: { R: 500, t: 8, z0: 1000, z1: 2200, nivel: 900 },   // nivel: el residuo al final del lote, dentro de la cabeza de abajo
  chaqueta: { R: 560, t: 6, hIn: 312, zA: 1100, zB: 1550, sep: 6 },
  patas: { phi: [210, 270, 330], lado: 110, zTop: 1500, losa: 150 },
  // la boquilla del fondo (el residuo), fuera del eje y atrás, con su válvula
  fondo: { x: 0, y: -200, ro: 30.15, ri: 26.6, zBrida: 560, bridaR: 76, bridaT: 18 },
  // la mirilla, el rompe-vacío y el termopozo, sobre la cabeza de arriba
  mirilla: { x: -344, y: -161, ro: 60, z: 2440, bridaR: 105, bridaT: 18 },
  rompe: { x: 340, y: -230, ro: 16.7, z: 2440, bridaR: 52, bridaT: 14 },
  termo: { x: -130, y: -357, ro: 26.7, z: 2440, bridaR: 66, bridaT: 16, pozo: 13.4, punta: 855 },
  // la columna: cuerpo de DN 400 (0,39 m por dentro), las bridas de abajo y de arriba y la cabeza 2:1 de arriba
  col: { R: 195, t: 6, bridaR: 290, bridaT: 30, cuello: 2530, z0: 2593, z1: 4287, recto: 50 },
  aisl: { t: 50, z0: 2640, z1: 4247 },
  // el empaque: la rejilla de soporte, cinco secciones de gasa de 0,2032 m (una etapa cada una), el retenedor y el distribuidor de plato con chimeneas
  emp: { soporte: 2760, alto: 1016, n: 5, rejilla: 40, anillo: 20 },
  dist: { piso: 3887, borde: 150, r: 178, chim: { r: 40, alto: 4087, en: [[-92, -92], [92, -92]] }, liq: 3952 },
  reflujo: { y: -110, z: 4137, ro: 16.7, ri: 14, x1: 330, bridaR: 52, bridaT: 14 },
  // la boquilla del vapor (DN 250), la línea que sube y el transmisor de presión en su tramo vertical
  vapor: { ro: 136.5, ri: 128.2, z: 4637, bridaR: 200, bridaT: 30, sube: 6287 },
  pt: { ro: 16.7, bridaR: 50, bridaT: 14 },
  // el condensador horizontal (agua helada por los tubos, el vapor por la coraza) sobre su estructura
  cond: { x0: 800, x1: 3200, y: -750, z: 5387, R: 300, t: 8, bridaR: 370, bridaT: 36, canal: 220,
    vapor: { x: 1300, alto: 150 }, liquido: { x: 3000, ro: 30.15, baja: 150 }, venteo: { x: 3080, ro: 44.45, alto: 130 },
    agua: { ro: 44.45, cuello: 160, bridaR: 100, bridaT: 20 }, silla: [1300, 2350] },
  estr: { x: [1400, 2250], y: -750, lado: 150, viga: 150 },
  divisor: { x: 3000, y: -750, ro: 80, z0: 4437, z1: 4737, tapaR: 112, salidas: [-40, 40] },
  // los recibidores de los cortes, el múltiple del destilado y el del vacío
  rec: { x: [1300, 2100, 2900], y: -250, R: 320, t: 6, z0: 750, z1: 1650, dest: 2560, vac: { dy: -220, z: 2300 } },
  trampa: { x: 3750, y: -470, R: 230, t: 6, z0: 1250, z1: 2500 },
  persona: { x: -1900, y: 500, rumbo: -20 },
};
