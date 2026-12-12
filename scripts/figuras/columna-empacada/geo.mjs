/* Medidas del tramo de columna empacada (capítulo 37). Unidades: 1 = 1 mm. z hacia arriba, con z = 0 en la cara de
   arriba del lecho de abajo. El eje de la columna va en x = 0, y = 0, y el plano del corte es y = 0: se dibuja la mitad de
   atrás (y ≤ 0), sin la que mira al lector. Los ángulos alrededor del eje (φ) se miden desde +x hacia +y; la mitad que se
   dibuja es φ ∈ [180°, 360°].
   De abajo arriba: el lecho de abajo (cuatro elementos), su limitador, el redistribuidor de chimeneas con sombreros, la
   rejilla soporte del lecho de arriba sobre su anillo, el lecho de arriba (dos elementos, la rotura, el último elemento),
   su limitador, el distribuidor de bandeja con cuatro chimeneas y el tubo de entrada del líquido. Afuera, a la derecha,
   la plataforma de la boca de inspección con la persona. */
export const TS = {
  AZ: 60, EL: 24,
  // la carcasa: diámetro interior, pared, el tramo que se dibuja y la rotura del lecho de arriba (de z0 a z1 no se dibuja)
  col: { R: 250, t: 6, z0: -1068, z1: 2031, rotura: [1154, 1214] },
  // los elementos de empaque estructurado: alto, radio (el anillo limpiador va entre el elemento y la pared), el paso de
  // las láminas (la altura de la corrugación) y el de la onda a lo largo de la lámina, y la corrugación a 45°
  elem: { alto: 267, r: 244, paso: 12, onda: 26 },
  // el anillo limpiador de pared de cada elemento: la banda (alto y espesor) y la pestaña que toca la pared
  limpiador: { alto: 40, t: 3 },
  // los dos lechos: las caras de abajo de sus elementos (el de abajo sigue fuera del tramo)
  lechoAbajo: { elementos: [-1068, -801, -534, -267] },
  lechoArriba: { elementos: [620, 887, 1214] },
  // los limitadores de lecho: el aro contra la pared y las barras de canto, perpendiculares a las láminas de debajo
  limitador: { gap: 25, alto: 25, t: 5, aro: 5, barras: [0, 60, -60, 120, -120, 180, -180] },
  // las bandejas (el redistribuidor y el distribuidor): el anillo de apoyo, el piso, la pared, las chimeneas rectangulares
  // (A y B, cortadas por el plano; C entera, detrás), los orificios del piso y el nivel del líquido sobre el piso
  bandeja: { anillo: 25, anilloT: 10, piso: 3, pared: 200, t: 3, rp: 247,
    chim: [{ x0: -140, x1: -80, y0: -100, y1: 0 }, { x0: 80, x1: 140, y0: -100, y1: 0 }, { x0: -100, x1: 100, y0: -205, y1: -145 }],
    orificios: [[-200, -60], [-30, -60], [30, -60], [200, -60], [-95, -122], [95, -122]], dOrif: 6 },
  redistribuidor: { piso: 300, nivel: 70, sombrero: { gap: 30, t: 3, vuelo: 15 } },
  distribuidor: { piso: 1681, nivel: 130 },
  // la rejilla soporte del lecho de arriba y su anillo
  soporte: { anillo: 25, anilloT: 10, z: 560, alto: 50, t: 4, barras: [0, 90, -90, 180, -180] },
  // el tubo de entrada del líquido: NPS 1½, por la pared en φ = 290°, codo sobre el distribuidor y bajada que termina
  // sobre el nivel
  entrada: { phi: 290, z: 1951, ro: 24.15, r: 105, fin: 1831 },
  // la boca de inspección (NPS 8, con su cuello, su brida y la tapa ciega), debajo del redistribuidor
  boca: { phi: 340, z: 160, ro: 109.55, ri: 105.5, cuello: 100, bridaR: 171.5, bridaT: 29 },
  // la plataforma, afuera a la derecha: la parrilla, las dos vigas soldadas a la pared y la baranda
  plataforma: { z: -890, t: 32, x1: 1150, y0: -330, y1: 230, vigas: [-60, -200], viga: { alto: 100, ancho: 60 }, baranda: 1000 },
  persona: { x: 760, y: 40, rumbo: 196 },
  // el círculo de detalle: el centro sobre la cara de arriba del lecho de arriba, bajo el distribuidor; el radio que cubre,
  // en milímetros, y el del círculo en el dibujo
  detalle: { x: 0, y: -60, z: 1566, r: 130, RDET: 150, AZ: 60, EL: 30 },
};
