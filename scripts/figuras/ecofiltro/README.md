# El ecofiltro en isométrico (skill `anatomy`)

Figura de la pestaña «Por dentro» del Explorador del ecofiltro (POU 2026-20): el biopercolador E-101 de una central
hidroeléctrica colombiana con su tren de gas y su lazo de riego. La torre va abierta por el plano vertical de su eje
que mira al lector: se ven la entrada de gas que descarga hacia abajo, el fondo con el líquido de riego, las vigas y
la parrilla de soporte, los 6 m de empaque estructurado en doce capas (cada una girada 90° respecto a la de abajo), la
rejilla de sujeción, el cabezal de aspersores con sus ramales y el eliminador de niebla. Afuera van el demister D-101,
los ventiladores V-101 A (con la mitad de arriba de la tapa de adelante quitada, para ver el rotor) y B (de respaldo,
con su compuerta cerrada), los colectores de succión y de descarga, el D-102 sobre la salida, el sello hidráulico del
fondo, el TK-103 con la bomba sumergible PS-101, la compuerta, la retención y el rotámetro de la subida, la válvula de
control de la reposición, la purga y los analizadores de H₂S a la entrada y a la salida.

Lo mueve el modelo del explorador (`figState` en la página le pasa a `FEco.update` el caso de cada cuadro):

- el perfil de H₂S del lecho en 24 tramos: cada molécula que sube sobrevive un tramo con la probabilidad
  C_G(h + dh)/C_G(h); las que no, pasan a la película (se vuelven verdes y se apagan);
- el consumo de cada capa frente al de la operación de referencia, que tiñe de verde la cara del empaque;
- el riego: cuántas gotas caen, cuántos aspersores mojan (la fracción mojada) y la altura del flotador del rotámetro;
- la reposición, que abre la válvula de control; el pH de la purga, que da el color del fondo y la pantalla del
  TK-103; la frecuencia del variador, que hace girar el rotor del V-101 A en cámara lenta, y las lecturas de los
  analizadores.

El gas corre ocho veces más rápido que el real; el riego y el rotor, en cámara lenta. En pausa o con movimiento
reducido todo queda quieto en su valor.

| Archivo | Qué es |
|---|---|
| `build.mjs` | Geometría, interior sombreado del corte, orden de pintura (`A.settle`) y audit. Escribe `eco_data.json`, `out/`, `preview.html` y `preview_static.html` (sin animación, para `lines.mjs`); ninguno se versiona. |
| `geo.mjs` | Medidas (`FX`), los contornos de la torre en el plano de corte y la voluta del ventilador. Sin imports: corre en el build y en la página. |
| `xprism.mjs` | Prismas de sección cóncava en cualquier marco (los mismos de las otras figuras). |
| `live.js` | `FEco`: lo vivo dentro del explorador (gas, gotas, conos, fondo, biopelícula, rotor, rotámetro, válvula y pantallas). |
| `drive_test.js` | Caso fijo para `preview.html` (`?f=45&wet=1&t=s`). |
| `ec.css` | Corte, concreto, empaque, malla, vidrio, ventana del ventilador, pantallas y lo vivo. El tema blueprint va en el explorador. |
| `splice.mjs` | Reinserta `out/` en el HTML publicado, entre los marcadores `ECO_*_START/END`. |
| `detalle.mjs` | El círculo de detalle del libro (`--detalle`): la pared de un canal del empaque, ampliada. |
| `rotulos.mjs` | Los nombres de las piezas en la vista del libro y en el círculo, y el texto alternativo. |
| `libro.mjs` | Arma la vista del libro con los rótulos y el círculo, y escribe su `.qmd`. |

```sh
node build.mjs --audit     # settle + audit; debe terminar en «audit passed»
node build.mjs --fast      # sin ordenar ni auditar, para mirar la geometría
node build.mjs --js        # solo el código en vivo, el CSS y la vista previa (necesita un build previo)
node splice.mjs            # mete la figura nueva en public/.../Explorador_Ecofiltro.html
```

## La vista del libro

`node build.mjs --libro --audit` saca la figura quieta en el caso del curso (45 Hz, riego completo), con la persona
de referencia (`personaDePie()`, 1,75 m) de pie junto al TK-103, donde trabaja quien revisa la bomba. Escribe solo
`out/eco-libro.svg` y `out/eco-libro.json`: la proyección cambia porque el encuadre incluye a la persona, así que el
SVG del explorador, su código y lo que ve `splice.mjs` no cambian (`node build.mjs --audit` sin `--libro` da los
mismos archivos, byte por byte).

`node build.mjs --detalle --audit` arma el círculo: dos láminas corrugadas con la biopelícula (espesor ilustrativo,
con sus células), la película de agua, el gas que sale del canal y la flecha del H₂S que cruza las capas. Escribe
`out/detalle.svg` y `out/detalle.json`.

`node libro.mjs` abre la figura en Chromium con `live.js` en un estado fijo, quita las moléculas, las gotas y las
pantallas, pasa las clases `ec-*` a `ef-*`, la pinta con la paleta del libro (`paleta-libro.mjs`), pone los rótulos
de `rotulos.mjs` y el círculo a la derecha de la torre, y escribe
`figuras/absorcion-desorcion-y-biofiltracion-de-gases/_ecofiltro.qmd` del libro (`--salida` para otra carpeta del
libro, `--anclas` para ver dónde caen los puntos de los rótulos). Necesita `CHROME_PATH` en la nube.

El verde de cada capa del lecho es el consumo de H₂S de esa capa que da el modelo del capítulo: `libro.mjs` lo lee
de `figuras/absorcion-desorcion-y-biofiltracion-de-gases/caso.json` del libro (`consumo_capas`, modo libro) y lo
divide por el de la capa de abajo, la que más consume. Si el modelo cambia, basta con volver a correr `libro.mjs`.

Con `--lamina` escribe la lámina en inglés, `en/figuras/39/biotrickling-filter.svg` (con `../lamina-libro.mjs`; `--lamina RUTA` la escribe en otra parte), y no toca la vista del libro.

```sh
node build.mjs --libro --audit     # la vista del libro; debe terminar en «audit passed»
node build.mjs --detalle --audit   # el círculo; debe terminar en «audit passed»
CHROME_PATH=/opt/pw-browsers/chromium node libro.mjs --salida ../../../../libro-operaciones-unitarias/libro
CHROME_PATH=/opt/pw-browsers/chromium node libro.mjs --lamina   # la lámina en inglés
```

