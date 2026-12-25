# El elemento de ósmosis inversa en espiral en isométrico (skill `anatomy`)

Figura del capítulo 46 del libro de operaciones unitarias (separación por membranas): un elemento en espiral de 8 × 40 in,
acostado y fuera de su carcasa, con una hoja desenrollada, y una mano de referencia apoyada en la envoltura
(`../persona.mjs`, `manoEnBorde()`). Un círculo amplía las capas de la hoja en un corte perpendicular al eje, con su
propia cámara; el círculo no lleva la mano.

- **El rollo**: la cara de entrada, con las hojas en espiral alrededor del tubo de permeado (menos hojas y menos vueltas
  que las de verdad) y, a trazos azules, el camino del agua por la hoja que se desenrolla; al costado, la malla de
  alimentación de la última vuelta.
- **La envoltura**, con una ventana del lado que mira al lector, y su canto.
- **Los dispositivos antitelescopio**: el de la entrada, corrido hacia afuera, con su aro, su cubo y sus ocho radios; el
  de la salida, en su lugar.
- **La hoja desenrollada**: sale del rollo por abajo y queda plana sobre la mesa. La mitad de la entrada va completa, con
  la línea de pega en sus bordes; la mitad de la salida, en escalera: membrana, tejido de permeado, membrana y malla de
  alimentación. Los espesores van muy aumentados.
- **Los recorridos**: el jugo en ocre, el concentrado en café y el agua en azul (a trazos, por dentro de la hoja).
- **El círculo** (`--detalle`): media hoja vecina arriba, el canal del jugo con dos hilos de la malla, la película
  concentrada, la capa densa, el soporte poroso, el tejido de permeado y lo mismo hacia abajo.

## Cómo se arma

```sh
node build.mjs --audit             # medio minuto; debe terminar en «audit passed»
node build.mjs --detalle --audit   # el círculo, unos segundos; también «audit passed»
node libro.mjs --salida ../../../../libro-operaciones-unitarias/libro [--anclas]
CHROME_PATH=/opt/pw-browsers/chromium node libro.mjs --lamina [salida.svg]
```

Sin `--audit` solo se ordena la pintura, para mirar la geometría; `--fast` tampoco la ordena y sirve para ver si arma.
El dibujo va en milímetros y el audit, en centímetros. `ME_ITEM=pieza` lista con qué se cruza una pieza en pantalla.

La vista escribe `out/fig.svg`, `out/fig_data.json` y `out/preview.html`, y el círculo `out/detalle.svg`,
`out/detalle_data.json` y `out/preview-detalle.html`. La envoltura entera va en el audit, pero en el orden de pintura
solo entra lo que de ella se dibuja, porque rodea al rollo por detrás y por delante.

`libro.mjs` junta la vista y el círculo (arriba a la derecha, unido por una línea al círculo chico que marca de dónde
sale), pasa todo por `../paleta-libro.mjs` (las clases `me-*`) y escribe
`figuras/separacion-por-membranas/_elemento-espiral.qmd` del libro, y `out/libro-preview.html` y
`out/libro-preview-620.html` para revisarla (`--anclas`: una página con las anclas, para acomodar los rótulos de
`rotulos.mjs`). Sin `--salida`, la paleta y el libro se buscan en `../../../../libro-operaciones-unitarias/libro`; con
otra copia del libro, se pasa también `LIBRO_OU`. Con `--lamina` escribe la lámina de la edición en inglés
(`../lamina-libro.mjs`): `figuras/46/spiral-element.svg` de la carpeta `en/` del libro.

Las medidas del caso, de dónde sale cada pieza y lo que va supuesto están en el repositorio del libro, en
`notas/figuras-isometricas.md`.
