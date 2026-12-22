# La columna empacada al vacío en isométrico (skill `anatomy`)

Figura del capítulo 35 del libro de operaciones unitarias (vacío, azeótropos y destilación especial): la rectificación
por lotes al vacío del aceite esencial, con la persona de referencia (`../persona.mjs`). El calderín y el cuerpo de la
columna van cortados por el plano que pasa por su eje, sin la mitad que mira al lector; lo demás va entero.

- **El calderín**: recipiente vertical con dos cabezas elípticas, la chaqueta del agua caliente en dos zonas, el residuo
  al final del lote dentro de la cabeza de abajo, la salida del residuo con su válvula, la mirilla, el rompedor de vacío
  con su línea de nitrógeno y el termopozo con su transmisor; las patas sobre la losa.
- **La columna**: el cuerpo bridado con su aislamiento (la lana en el corte), la rejilla de soporte, las cinco secciones
  de empaque estructurado de gasa (giradas 90° de una a la siguiente), el retenedor, el distribuidor de plato con
  chimeneas y su líquido, la entrada del reflujo y la cabeza con la boquilla del vapor.
- **Arriba**: la línea de vapor, ancha y corta, con el transmisor de presión en su tramo vertical, y el condensador
  horizontal de agua helada sobre su estructura (sillas, viga y postes), con las boquillas del agua, del condensado y del
  venteo.
- **El divisor de reflujo**, bajo el condensador, con su bobina y su mirilla; el reflujo vuelve por gravedad a la columna
  y el destilado baja al múltiple de los recibos.
- **Los tres recibos de los cortes**, con su visor de nivel y su válvula de vaciado; un múltiple del destilado y otro de
  vacío, con una válvula por recibo en cada uno, para cambiar de recibo sin romper el vacío.
- **La trampa fría**, con el glicol, que recibe el venteo del condensador y el múltiple de vacío, y la salida a la bomba
  de vacío (la bomba no se dibuja).

## Cómo se arma

```sh
CHROME_PATH=/opt/pw-browsers/chromium node build.mjs --audit   # unos 30 segundos; debe terminar en «audit passed»
node build.mjs --orden        # solo el orden de pintura, sin audit: para mirar la geometría
node libro.mjs --salida ../../../../libro-operaciones-unitarias/libro [--anclas]
CHROME_PATH=/opt/pw-browsers/chromium node libro.mjs --lamina   # la lámina en inglés, en/figuras/35/vacuum-column.svg (con ../lamina-libro.mjs)
```

`libro.mjs` pasa la vista por `../paleta-libro.mjs` y escribe `figuras/vacio-azeotropos/_columna-isometrica.qmd` del
libro, y `out/libro-preview.html` y `out/libro-preview-620.html` para revisarla (`--anclas`: una página con las anclas,
para acomodar los rótulos de `rotulos.mjs`). Los rótulos de la lámina son `ROTULOS_EN`, en el mismo archivo.

Las medidas del caso, de dónde sale cada pieza y lo que va supuesto están en el repositorio del libro, en
`notas/figuras-isometricas.md`.
