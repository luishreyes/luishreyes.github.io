/* Medidas del elemento de ósmosis inversa en espiral (capítulo 46). Unidades: 1 = 1 mm. El eje del elemento va a lo largo
   de x, con la cara de entrada en x = 0 y la de salida en x = L; z hacia arriba, con z = 0 en la mesa en que descansa.
   Los ángulos alrededor del eje (φ) se miden desde +y (el lado que mira al lector) hacia +z (arriba). La hoja se
   desenrolla hacia +y: sale del rollo por abajo (φ = 270°), tangente, y queda plana sobre la mesa.
   Las medidas del caso y la fuente de cada una están en notas/figuras-isometricas.md del libro; lo que no sale de una
   fuente es «medida del dibujo». */
export const ME = {
  AZ: 135, EL: 33,
  R: 101.5, L: 1016,                    // 203 mm de diámetro (8 in) y 1016 de largo (40 in)
  // el tubo de permeado: exterior, pared y lo que sobresale de la cara
  tubo: { ro: 15, t: 3, sale: 34 },
  // la envoltura, y la ventana que se le quita: de x0 a x1, de φ = a0 a φ = a1 (del lado del lector)
  envoltura: { t: 3.5, x0: 90, x1: 926, a0: -52, a1: 68 },
  // el dispositivo antitelescopio: el aro, el cubo, los radios; el de la entrada va corrido hacia afuera
  atd: { t: 20, ra: 87, rc: 27, rb: 16.5, n: 8, w: 7, corrido: 150 },
  // la espiral de la cara (medidas del dibujo): menos hojas y menos vueltas que las de verdad, para que se lean
  espiral: { hojas: 4, vueltas: 2.5, sobre: 3.6 },
  // la hoja desenrollada (los espesores van muy aumentados): hasta dónde llega cada capa en la mitad de la salida (x > xm)
  // y el ancho de la línea de pega
  hoja: { xm: 480, y: 620, membrana: 230, tejido: 360, membrana2: 490, e: 5, pega: 20 },
  // la malla de alimentación: el paso de sus hilos a 45° (medida del dibujo: el rombo de verdad mide de 3 a 4 mm)
  malla: { paso: 17 },
  // la mano de referencia (../persona.mjs, manoEnBorde): llega desde atrás y apoya las yemas en la envoltura
  mano: { x: 800, adentro: -34, alto: 30, inclina: 12, gira: 12 },
  /* el círculo de las capas: un corte perpendicular al eje, con su propia cámara, casi de frente. En unidades del
     dibujo: el canal, el soporte y el tejido guardan su proporción (150 por milímetro: 0,7, 0,125 y 0,2 mm); la capa densa
     y la película van mucho más gruesas que en esa escala. */
  detalle: { AZ: 152, EL: 17, RDET: 150, canal: 105, soporte: 19, tejido: 30, densa: 5, pelicula: 15, hilo: 40, fondo: 460,
    marca: [968, 230, 18], rmarca: 27 },
};
