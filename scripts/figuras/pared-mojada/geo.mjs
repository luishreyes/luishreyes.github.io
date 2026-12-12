/* Medidas de la columna de pared mojada de laboratorio (capítulo 38). Unidades: 1 = 1 mm. z hacia arriba, con z = 0 en
   el piso; el eje de la columna en x = 0, y = 0. El bastidor queda detrás (y < 0) y el lector mira desde +x, +y.
   De abajo arriba: el pie (la cámara de distribución del gas, de acero, con la boquilla de entrada, la placa
   distribuidora, el tramo de vidrio con el anillo colector del agua y la placa de arriba con su prensaestopas), el tubo
   de vidrio con la película, la cabeza (la placa de abajo con su prensaestopas y la entrada del agua, la cámara de
   calma de vidrio con el vertedero, la placa de arriba con la salida del gas) y, en el estante de arriba, el tanque de
   carga. A la izquierda, la línea del agua con la válvula de aguja y el rotámetro; a la derecha, la del gas, con el
   soplador, el rotámetro del gas, el cilindro y el manómetro en U. */
export const TS = {
  AZ: 60, EL: 22,
  // el tubo de vidrio: radio interno (50,8 mm de diámetro), pared, el borde de abajo (sobre el anillo colector) y el
  // vertedero (el borde de arriba, biselado por fuera): entre los dos, el largo mojado de 1,0 m
  tubo: { ri: 25.4, t: 3, labio: 940, vertedero: 1940, bisel: 6 },
  // la película de agua: espesor (el del caso, con 1,0 L/min a 20 °C)
  pelicula: { e: 0.32 },
  // el pie: la placa de fondo, la cámara de distribución de acero, la placa distribuidora perforada, el tramo de vidrio,
  // la placa de arriba y el prensaestopas; el anillo colector bajo el labio y su drenaje
  pie: {
    fondo: [730, 745], R: 88,
    camara: { ri: 70, t: 3, z: [745, 875] },
    distribuidora: [875, 879],
    vidrio: { ri: 62, t: 4, z: [879, 990] },
    tapa: [990, 1005], prensa: { ro: 36, z: [1005, 1030] },
    tirantes: { r: 78, ro: 3, phi: [100, 220, 340] },
    colector: { ri: 14, ro: 40, t: 2, fondo: 905, borde: 932 },
    drenaje: { x: 8, y: -27, ro: 5 },
    // la boquilla del gas, radial en φ = 0, y la cruz donde llegan el aire y el gas del cilindro
    boquilla: { z: 810, ro: 13.35, cruz: 130 },
    toma: { phi: 40, z: 780, ro: 4, largo: 30 },
  },
  // la cabeza: la placa de abajo con su prensaestopas, la cámara de calma de vidrio, la placa de arriba
  cabeza: {
    R: 72, prensa: { ro: 36, z: [1850, 1875] }, fondo: [1875, 1890],
    vidrio: { ri: 55, t: 3.5, z: [1890, 2025] }, tapa: [2025, 2040],
    tirantes: { r: 64, ro: 3, phi: [80, 200, 320] },
    calma: { z: 1906, ri: 30.5 },           // la placa perforada de calma, en el anillo
    nivel: 1943,                             // el agua de la cámara, 3 mm sobre el vertedero
    entrada: { r: 47, phi: 200, ro: 6 },     // el agua entra por la placa de abajo
    salida: { ro: 13.35, sube: 2160, lado: 500 },
    termometro: { x: -40, y: -32 }, toma: { x: 36, y: 34 }, manometro: { x: 42, y: -38 },
  },
  // el bastidor: dos parales de perfil de 40 mm, sus pies, los travesaños de atrás, la mesa y el estante del tanque
  bastidor: {
    x: 300, y: -160, a: 40, alto: 2300, pie: [-420, 140],
    travesanos: [[300, 330], [748, 778], [1430, 1460], [1865, 1895], [2260, 2300]],
    mesa: { z: 330, t: 12, y1: 200, patas: 260 },
    estante: { y1: 80, t: 10 },
  },
  // la abrazadera del tubo, a media altura
  abrazadera: { z: [1430, 1460], caucho: 3, banda: 5 },
  // el tanque de carga, de acrílico, con su tapa, el tubo de rebose por dentro y el agua
  tanque: { x: -170, y: -50, ri: 117, t: 3, fondo: 12, z0: 2310, alto: 250, nivel: 2540, rebose: { dx: -75, dy: -70, ro: 10 }, salida: { x: -130, y: -95 } },
  // los rotámetros: el del agua en el paral izquierdo, el del gas en el derecho (vidrio, flotador y cabezales)
  rotAgua: { x: -300, y: -95, z: [1420, 1450, 1700, 1730], ri: 9, ro: 12 },
  rotGas: { x: 300, y: -95, z: [680, 710, 960, 990], ri: 9, ro: 12 },
  valvula: { x: -215, z: 1340 },
  // el sello hidráulico en U: de la placa de fondo baja al codo y sube a la te del rebose (0,3 m de agua)
  sello: { ro: 6, fondo: 470, x: -110, tope: 780, rebose: -150 },
  // la bandeja de goteo sobre la mesa
  bandeja: { x: [-260, 60], y: [-135, 70], alto: 50 },
  soplador: { x: 200, y: 60, z: 430, r: 70, ancho: 50, salida: { x: 235, ro: 13 } },
  cilindro: { x: 470, y: -250, r: 90, alto: 760 },
  manometro: { x: [250, 350], y: -140, z: [1250, 1760], piernas: [275, 325], ro: 5, ri: 3.5, fondo: 1290, tope: 1720, niveles: [1470, 1560] },
  persona: { x: -580, y: 190, rumbo: 300 },
  // el círculo de detalle: el centro en la pared del tubo, a media altura de la mitad de abajo; el radio que cubre, en mm
  detalle: { x: 25.4, y: 0, z: 1250, r: 3.6, RDET: 150, AZ: 90, EL: 10 },
};
