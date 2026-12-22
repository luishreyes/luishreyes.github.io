# La columna de pared mojada en isométrico (skill `anatomy`)

Figura del capítulo 38 del libro de operaciones unitarias (transferencia de masa entre fases): una columna de pared
mojada de laboratorio, entera, en su bastidor, con la persona de referencia de pie a su lado (`../persona.mjs`,
`personaDePie()`). El tubo no va en corte: es de vidrio, y la película se ve por él. Un círculo amplía la pared del
tubo a media altura, con su propia cámara; el círculo no lleva la persona.

- **El tubo de vidrio**, con la película de agua que baja por dentro, entre el vertedero biselado de arriba y el labio
  de abajo, y la abrazadera con su forro de caucho.
- **La cabeza**: un tramo de vidrio entre dos placas con sus tirantes, la entrada del agua por la placa de abajo, la
  placa perforada de calma, el agua que rebosa por el vertedero, y en la placa de arriba la salida del gas, un
  termómetro de carátula, una toma de muestra y la toma del manómetro.
- **El pie**: la cámara de acero con la boquilla y la cruz del gas, la placa distribuidora, el tramo de vidrio con el
  canal colector del agua y su drenaje, el termómetro, la toma de muestra y la toma del manómetro.
- **El agua**: el tanque de carga de acrílico con su rebose en el estante, la válvula de aguja, el rotámetro, el sello
  hidráulico en U con su te, su termómetro y su rebose, y la bandeja de goteo sobre la mesa.
- **El gas**: el soplador con su motor y su rotámetro, el cilindro con su regulador, y la salida a un lado.
- **El manómetro en U** en su tablero, con las mangueras al pie y a la cabeza.
- **El bastidor**: los parales con sus pies, los travesaños, la mesa y el estante. Las flechas naranjas son el gas;
  las azules, el agua.
- **El círculo** (`--detalle`): la pared cortada por un plano del eje, el vidrio, la película, la interfaz, la capa
  límite del gas y las flechas de la velocidad del gas y de la superficie de la película.

## Cómo se arma

```sh
node build.mjs --audit             # unos 10 segundos; debe terminar en «audit passed»
node build.mjs --detalle --audit   # el círculo, varios minutos; también «audit passed»
node build.mjs --fast              # sin ordenar la pintura: solo para ver si arma
node libro.mjs --salida ../../../../libro-operaciones-unitarias/libro [--anclas]
```

Las dos primeras pueden correr a la vez: la vista escribe `out/fig.svg`, `out/fig_data.json` y `out/preview.html`, y
el círculo `out/detalle.svg`, `out/detalle_data.json` y `out/preview-detalle.html`. Las medidas están en `geo.mjs`; el
dibujo va en milímetros y el audit en centímetros. Las flechas que van dentro del vidrio se registran corridas hacia el
lector por la visual (`shift`), para que se pinten encima del vidrio sin cambiar de lugar en pantalla.

`libro.mjs` junta la vista y el círculo (a la derecha, unido por una línea al círculo chico que marca de dónde sale),
pasa todo por `../paleta-libro.mjs` (las clases `pm-*`) y escribe
`figuras/transferencia-de-masa-entre-fases/_pared-mojada.qmd` del libro, y `out/libro-preview.html` y
`out/libro-preview-620.html` para revisarla (`--anclas`: una página con las anclas, para acomodar los rótulos de
`rotulos.mjs`). Sin `--salida`, la paleta y el libro se buscan en `../../../../libro-operaciones-unitarias/libro`; con
otra copia del libro, se pasa también `LIBRO_OU`. `node libro.mjs --lamina` (con `CHROME_PATH`) escribe la lámina de
la edición en inglés, `en/figuras/38/wetted-wall-column.svg`, con `../lamina-libro.mjs`.

Las medidas del caso, de dónde sale cada pieza y lo que va supuesto están en el repositorio del libro, en
`notas/figuras-isometricas.md`.
