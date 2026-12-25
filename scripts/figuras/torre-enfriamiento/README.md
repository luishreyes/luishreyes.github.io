# La torre de enfriamiento en isométrico (skill `anatomy`)

Figura del capítulo 42 del libro de operaciones unitarias (humidificación y torres de enfriamiento): una torre de tiro
inducido a contracorriente, de una celda, con relleno celular y una persona de referencia de pie junto a la entrada de
aire (`../persona.mjs`, `personaDePie()`). Se quitó todo lo que queda delante de un plano vertical paralelo a la cara que
mira al lector, de la piscina al techo, y un bloque del relleno (las tres capas de arriba, adelante a la derecha). Un
círculo amplía dos láminas del relleno, con su propia cámara; el círculo no lleva la persona.

- **La piscina** de concreto sobre sus pilotes, cortada: el agua, el colador de la succión, el rebose con su sumidero y
  la entrada del agua de reposición, que termina en el aire, sobre el rebose.
- **La entrada de aire**: las persianas de los tres costados que quedan, vistas por dentro (atrás y a la izquierda) y por
  fuera (a la derecha), entre los ángulos de las esquinas.
- **El relleno**: cuatro capas de láminas corrugadas verticales sobre vigas en I, cada una girada 90° respecto de la de
  abajo (en cada cara se ve el rombo de los canales o la corrugación de una lámina), con un degradado del tono caliente
  al frío, como el agua que baja.
- **El distribuidor**: el cabezal, los ramales con sus boquillas y los conos de gotas; encima, los eliminadores de gotas.
- **El techo**: la chimenea, el ventilador axial con su puente, la malla, y el motor por fuera, con la correa en su guarda.
- **El costado de la derecha**: la puerta de inspección, la placa, la escalera, el tubo del agua tibia con la purga
  (válvula, embudo y desagüe), la reposición con su válvula, y la succión, la bomba y la línea del agua fría.
- **Las flechas**: el aire en blanco con borde de tinta; el agua, en el tono caliente la tibia y en el azul la fría.
- **El círculo** (`--detalle`): dos láminas cortadas, casi de frente, con la película de agua en sus dos caras y el aire
  entre ellas.

## Cómo se arma

```sh
node build.mjs --audit             # un minuto y medio; debe terminar en «audit passed»
node build.mjs --detalle --audit   # el círculo, unos segundos; también «audit passed»
node libro.mjs --salida ../../../../libro-operaciones-unitarias/libro [--anclas]
```

`--fast` no ordena la pintura: sirve para ver si arma, no para mirar la figura. `TE_ITEM="pieza"` lista lo que se cruza
con ella en pantalla y `TE_PER="x,y,rumbo"` prueba otro lugar para la persona. La vista escribe `out/fig.svg`,
`out/fig_data.json` y `out/preview.html`; el círculo, `out/detalle.svg`, `out/detalle_data.json` y
`out/preview-detalle.html`. El dibujo va en milímetros y el audit en centímetros (el círculo, en milímetros).

Del relleno se dibuja una de cada dos láminas. La pared del casco, la película y la lámina del círculo van más gruesas
que las reales, y el círculo chico que marca de dónde sale el detalle no va a escala.

`libro.mjs` junta la vista y el círculo (a la izquierda, unido por una línea al círculo chico), pasa todo por
`../paleta-libro.mjs` (las clases `te-*`) y escribe
`figuras/humidificacion-y-torres-de-enfriamiento/_torre-enfriamiento.qmd` del libro, y `out/libro-preview.html` y
`out/libro-preview-620.html` para revisarla (`--anclas`: una página con las anclas, para acomodar los rótulos de
`rotulos.mjs`). Con otra copia del libro se pasa también `LIBRO_OU`. Con `--lamina [salida.svg]` escribe la lámina de la
edición en inglés (`../lamina-libro.mjs`), `figuras/42/cooling-tower.svg` de la carpeta `en/` del libro.

Las medidas del caso, de dónde sale cada pieza y lo que va supuesto están en el repositorio del libro, en
`notas/figuras-isometricas.md`.
