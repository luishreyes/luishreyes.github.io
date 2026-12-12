# Los platos perforados en isométrico (skill `anatomy`)

Figura del capítulo 36 del libro de operaciones unitarias (columnas de platos): un tramo de la columna con dos platos
perforados de un paso, cortado por el plano que pasa por su eje, sin la mitad que mira al lector, y una mano de
referencia apoyada en el borde de arriba (`../persona.mjs`, `manoEnBorde()`).

- **La carcasa**, con el corte arriba y a los lados, y la boca de inspección entre los dos platos, con la tapa ciega
  puesta.
- **Cada plato**: la cubierta perforada en paneles, con los orificios en paso triangular, la tira ciega de la costura,
  las zonas de calma de entrada y de salida y el borde sin perforar; el panel de registro con sus pernos; el anillo
  soporte soldado a la carcasa, que no entra al bajante, y las grapas que sujetan la cubierta.
- **El vertedero de salida y el bajante segmentado**, con su faldón y la holgura sobre el área de sello del plato de
  abajo; arriba asoma el faldón del bajante del plato de encima.
- **El líquido**: el claro sobre el área de sello y en el bajante, la espuma sobre el área activa, la lámina que cae
  sobre el vertedero y la capa aireada arriba del líquido del bajante. Las flechas naranjas son el vapor y las azules el
  líquido que cruza el plato y baja.

## Cómo se arma

```sh
CHROME_PATH=/opt/pw-browsers/chromium node build.mjs --audit   # medio minuto; debe terminar en «audit passed»
node build.mjs --orden        # solo el orden de pintura, sin audit: para mirar la geometría
node libro.mjs --salida ../../../../libro-operaciones-unitarias/libro [--anclas]
```

`--fast` no ordena la pintura: sirve para ver si arma, no para mirar la figura.

`libro.mjs` pasa la vista por `../paleta-libro.mjs` y escribe `figuras/columnas-de-platos/_platos-isometrica.qmd` del
libro, y `out/libro-preview.html` y `out/libro-preview-620.html` para revisarla (`--anclas`: una página con las anclas,
para acomodar los rótulos de `rotulos.mjs`). No hay lámina en inglés todavía.

Las medidas del caso, de dónde sale cada pieza y lo que va supuesto están en el repositorio del libro, en
`notas/figuras-isometricas.md`.
