# La columna de platos en isométrico (skill `anatomy`)

Figura del capítulo 33 del libro de operaciones unitarias (destilación continua): una columna de platos completa, con su
condensador, su tambor de reflujo, la bomba de reflujo, el rehervidor de termosifón vertical y la persona de referencia
(`../persona.mjs`). Va cortada por el plano que pasa por su eje, sin la mitad que mira al lector, con los equipos de la
cabeza al pie de la columna (a la izquierda) y el rehervidor a la derecha. Se dibuja a escala, con el caso de la
columna del libro (43 platos reales, alimentación en el 40 contado desde arriba, con tres platos debajo, 0,61 m entre platos, 29,9 m en total).

- **Ruptura del cuerpo**: el dibujo es alto, así que se muestra el tramo de abajo (los cinco platos de abajo, con el de
  alimentación) y el de arriba (los cuatro platos de arriba), y entre los dos el cuerpo y las dos subidas se interrumpen
  con líneas de trazos y su marca de corte. Las alturas, el tamaño de las piezas y la persona siguen a escala.
- **Los platos**: cada uno con su bajante, de lados alternos, su vertedero y la espuma; el nivel de líquido en cada bajante.
- **La alimentación**: boquilla y línea de alimentación en el plato 40.
- **La cabeza**: cabeza elíptica con las boquillas del vapor de cabeza y del reflujo; el vapor sube, pasa a la izquierda
  y baja hasta el condensador; el reflujo vuelve de la bomba por una subida aparte.
- **Al nivel del piso**: condensador horizontal de tubos y coraza, tambor de reflujo, bomba centrífuga con su motor y el
  producto, que sale por el fondo del tambor.
- **El rehervidor y el pie**: el dibujo del termosifón del capítulo 23 (`../termosifon/`), con el faldón, la línea de
  entrada, la trampa y la salida de fondos.
- No lleva plataformas ni escalera: taparían el corte.

## Cómo se arma

```sh
node build.mjs --audit        # unos 40 segundos; debe terminar en «audit passed»
node build.mjs --orden        # solo el orden de pintura, sin audit: para mirar la geometría
node libro.mjs --salida ../../../../Libro-operaciones-unitarias/libro [--anclas]
CHROME_PATH=/opt/pw-browsers/chromium node libro.mjs --lamina   # la lámina en inglés, en/figuras/33/tray-column.svg (con ../lamina-libro.mjs)
```

`libro.mjs` pasa la vista por `../paleta-libro.mjs` y escribe `figuras/destilacion-continua/_columna.qmd` del libro, y
`out/libro-preview.html` y `out/libro-preview-620.html` para revisarla (`--anclas`: una página con las anclas, para
acomodar los rótulos de `rotulos.mjs`).

Las medidas del caso, de dónde sale cada pieza y lo que va supuesto están en el repositorio del libro, en
`notas/figuras-isometricas.md`.
