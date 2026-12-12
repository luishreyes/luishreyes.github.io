/* Medidas del tramo de columna con dos platos perforados de un paso (capítulo 36). Unidades: 1 = 1 mm. z hacia arriba,
   con z = 0 en la cara de arriba de la cubierta del plato de abajo. El eje de la columna va en x = 0, y = 0; el líquido
   cruza los platos a lo largo de x, y el plano del corte es y = 0 (paralelo al recorrido del líquido): se dibuja la mitad
   de atrás (y ≤ 0), sin la que mira al lector. Los ángulos alrededor del eje (φ) se miden desde +x hacia +y; la mitad
   que se dibuja es φ ∈ [180°, 360°].
   El plato de arriba (z = espacio) descarga por el bajante de la derecha (+x) al de abajo; el de abajo, por el de la
   izquierda (−x), al plato que sigue, fuera del tramo. Por arriba, el bajante del plato de encima llega por la izquierda. */
export const TS = {
  AZ: 60, EL: 28,
  // la carcasa: diámetro interior, pared y el tramo que se dibuja
  col: { R: 400, t: 6, z0: -260, z1: 920 },
  // los platos: espaciamiento, espesor de la cubierta y del bajante, la cuerda del vertedero, el vertedero y la holgura
  // bajo el faldón, las zonas de calma, el borde ciego, los orificios en paso triangular
  plato: { espacio: 609.6, t: 3, lw: 611, hw: 50, hap: 40, calma: 50, borde: 50, dh: 5, paso: 14 },
  // los paneles: la costura a lo largo del recorrido (y = costura) con su tira ciega, y el panel de registro de
  // 16 × 20 in (406 × 508 mm), con el lado de 508 mm a lo largo del recorrido
  paneles: { costura: -250, tira: 25, registro: { largo: 508, ancho: 406 }, pernos: 4 },
  // el anillo soporte soldado a la carcasa y las grapas
  anillo: { ancho: 50, t: 10 },
  grapas: { r0: 326, r1: 385, ancho: 25, t: 6, cabeza: 8, alto: 5, cada: 17 },
  // el líquido: el claro equivalente sobre el área activa, la espuma, la cresta sobre el vertedero y el colmado del bajante
  liquido: { claro: 26, espuma: 100, cresta: 6, hb: 160, aireado: 70 },
  // la boca de inspección del cuerpo: NPS 16 (406,4 mm por fuera), con su cuello, su brida y la tapa ciega cerrada
  boca: { phi: 236, z: 300, ro: 203.2, ri: 193.7, cuello: 200, bridaR: 298.5, bridaT: 36 },
  // la mano de referencia, apoyada en el canto de arriba de la carcasa
  mano: { phi: 290, alto: 45, adentro: 40, gira: 20 },
  // el círculo de detalle: el centro (x, z) en el plano del corte, sobre el plato de abajo, entre el borde del área
  // perforada y el área de sello; el radio que cubre, en milímetros, y el del círculo en el dibujo
  detalle: { x: 232, z: 30, r: 75, RDET: 150, AZ: 70, EL: 22 },
};
