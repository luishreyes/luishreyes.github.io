# La columna empacada en isométrico (skill `anatomy`)

Figura del capítulo 37 del libro de operaciones unitarias (columnas empacadas): un tramo de la columna con dos lechos
de empaque estructurado, cortado por el plano que pasa por su eje, sin la mitad que mira al lector, y una persona de
referencia de pie en la plataforma de la boca de inspección (`../persona.mjs`, `personaDePie()`). El lecho de arriba
lleva una rotura, como la columna de platos (`../columna-platos/`). Un círculo amplía los puntos de goteo del
distribuidor, con su propia cámara; el círculo no lleva la persona.

- **La pared de la columna**, con el corte arriba y a los lados, la rotura y, por fuera, la boca de inspección con su
  brida y su tapa ciega, frente al espacio entre los dos lechos.
- **La entrada del líquido**: el tubo que entra por la pared y baja al distribuidor.
- **El distribuidor de bandeja**: el anillo de apoyo, el piso con sus orificios, la pared, las chimeneas rectangulares
  del vapor (dos cortadas por el plano y una entera detrás), el líquido con su carga y los chorros que salen del piso.
- **Los lechos**: elementos de lámina corrugada, cada uno girado 90° respecto del de abajo (en el corte se ve la cara
  de una lámina, con la corrugación inclinada, o las láminas de canto, con el rombo de los canales); la cara de arriba
  del último elemento, con el borde de cada lámina; el anillo limpiador de pared de cada elemento, y el limitador de
  lecho, sujeto a la pared, sobre cada lecho.
- **El redistribuidor**: una bandeja como la del distribuidor, con sombreros sobre las chimeneas; encima, la rejilla
  soporte del lecho de arriba sobre su anillo soporte.
- **La plataforma**: la parrilla, las dos vigas a la columna, la baranda y la persona. Las flechas naranjas son el
  vapor; las líneas azules, el líquido que cae.
- **El círculo** (`--detalle`): el piso del distribuidor con sus orificios, los chorros en gotas y la cara de arriba del
  lecho entre las barras del limitador.

## Cómo se arma

```sh
node build.mjs --audit             # unos 20 segundos; debe terminar en «audit passed»
node build.mjs --detalle --audit   # el círculo, unos 30 segundos; también «audit passed»
node build.mjs --orden             # solo el orden de pintura, sin audit: para mirar la geometría
node libro.mjs --salida ../../../../libro-operaciones-unitarias/libro [--anclas]
```

`--fast` no ordena la pintura: sirve para ver si arma, no para mirar la figura.

Las dos primeras pueden correr a la vez: la vista escribe `out/fig.svg`, `out/fig_data.json` y `out/preview.html`, y
el círculo `out/detalle.svg`, `out/detalle_data.json` y `out/preview-detalle.html`. En el círculo la persona no se
dibuja, pero sus sólidos siguen en el audit; del distribuidor, el círculo solo lleva el piso y su anillo, porque lo de
encima taparía los chorros. Las piezas de arriba de la rotura van con `ground: true`, como en la columna de platos.

`libro.mjs` junta la vista y el círculo (arriba a la derecha, unido por una línea al círculo chico que marca de dónde
sale), pasa todo por `../paleta-libro.mjs` (las clases `cem-*`) y escribe
`figuras/columnas-empacadas/_columna-empacada.qmd` del libro, y `out/libro-preview.html` y `out/libro-preview-620.html`
para revisarla (`--anclas`: una página con las anclas, para acomodar los rótulos de `rotulos.mjs`). Sin `--salida`,
la paleta y el libro se buscan en `../../../../libro-operaciones-unitarias/libro`; con otra copia del libro, se pasa
también `LIBRO_OU`. Con `--lamina [salida.svg]` escribe la lámina de la edición en inglés (`../lamina-libro.mjs`).

Las medidas del caso, de dónde sale cada pieza y lo que va supuesto están en el repositorio del libro, en
`notas/figuras-isometricas.md`.
