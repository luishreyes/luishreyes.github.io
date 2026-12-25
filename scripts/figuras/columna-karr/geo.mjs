/* Medidas de la columna Karr (capítulo 40). Unidades: 1 = 1 mm. z hacia arriba, con z = 0 en el piso; el eje de la
   columna en x = 0, y = 0. El plano del corte es y = 0: del cuerpo y de las dos zonas de decantación se dibuja la mitad de
   atrás (y ≤ 0), sin la que mira al lector; los platos, el vástago, el distribuidor y las líneas van enteros. El bastidor
   queda detrás (y < 0). Los ángulos alrededor del eje (φ) se miden desde +x hacia +y.
   De abajo arriba: la salida del extracto y la pierna, la zona de decantación de abajo, el distribuidor de la fase
   liviana, la pila de platos (interrumpida por la rotura, que corta también los parales y la pierna), la entrada del
   solvente, la zona de decantación de arriba con la interfase y el rebose, la tapa con su prensaestopas y, sobre el
   bastidor, el accionamiento. Las alturas son las del dibujo, sin el tramo que quita la rotura. */
export const TS = {
  AZ: 68, EL: 22,
  // el cuerpo: radio interno y pared (en el dibujo; la de verdad, tReal), y la rotura (de z0 a z1 no se dibuja)
  cuerpo: { R: 50, t: 5, tReal: 3, z0: 960, z1: 2000, rotura: [1435, 1495] },
  // las zonas de decantación: radio interno, el cilindro (z0 a z1), el cono y el cuello con su brida
  abajo: { R: 125, z0: 500, z1: 900, cono: 948, fondo: 466, boca: 440 },
  arriba: { R: 125, z0: 2060, z1: 2460, cono: 2012, interfase: 2210, nivel: 2390 },
  brida: { r: 84, t: 8, pernos: 72, n: 6 },
  tapa: { r: 156, t: 10, pernos: 143, n: 12, ri: 6 },
  // los platos: radio, espesor, los huecos (radio y paso de la malla triangular) y las dos series, a un lado y otro de la
  // rotura
  plato: { r: 49, t: 2, hueco: 7, paso: 15.5, sep: 50, abajo: { z: 1060, n: 8 }, arriba: { z: 1520, n: 8 } },
  // el vástago con su separador entre plato y plato, las tuercas, y la carrera
  vastago: { r: 5, separador: 7.8, tuerca: 9.5, carrera: 20 },
  // el distribuidor de la fase liviana: el anillo, su tubo y la entrada
  anillo: { z: 1000, R: 30, r: 5, phi: 190, orificios: 16 },
  // la entrada del solvente: el tubo radial y la bajada cerca del eje
  solvente: { z: 1950, phi: 190, r: 25, boca: 1930 },
  rebose: { phi: 190, codo: 206, fin: 2300 },
  tubo: 10.65,                                  // DN 15, 21,3 mm por fuera
  linea: { union: 150, fin: 205 },
  // la pierna: el tramo de abajo, la vertical, la te con el rebose y el venteo
  pierna: { x: 215, zb: 330, te: 2360, lado: 292, baja: 2110, venteo: 2540, codo: 45 },
  prensa: { r: 24, z: [2470, 2500], collar: 2514 },
  guia: { z: [2522, 2542] },
  cruceta: { z: [2556, 2567], pasador: 2584, alto: 2596 },
  accion: { z: 2720, e: 10, ecc: 23, aro: 34, caja: { x: 46, y: [-166, -62], h: 55 }, motor: { r: 48, x: [58, 236] } },
  bastidor: { x: 340, y: -190, a: 40, pie: [-430, 170], vigas: [[280, 320], [680, 720], [2230, 2270], [2615, 2655]], placa: { x: [-80, 285], y: [-212, -52], z: 2655, t: 10 } },
  persona: { x: 735, y: 90, rumbo: 205 },
  // el círculo: dos platos de la serie de arriba, el radio que cubre, en milímetros, y el del círculo en el dibujo
  detalle: { plato: 1, r: 57, RDET: 200, AZ: 68, EL: 17, gota: [0.5, 1.0] },
};
