# La columna Karr en isométrico (skill `anatomy`)

Figura del capítulo 40 del libro de operaciones unitarias (extracción líquido-líquido): una columna de platos que suben y
bajan, de 100 mm, cortada por el plano vertical que pasa por su eje, sin la mitad que mira al lector, con la persona de
referencia de pie en el piso, al lado de la pierna (`../persona.mjs`, `personaDePie()`). La pila de platos va
interrumpida por una rotura, que corta también los parales y la pierna. Un círculo amplía dos platos, con su propia
cámara; el círculo no lleva la persona.

- **El cuerpo** entre las dos zonas de decantación, con sus conos y sus bridas, y las abrazaderas que lo sujetan al
  bastidor. Las caras del corte van macizas.
- **Los platos y el vástago**, enteros: ocho platos abajo de la rotura y ocho arriba, con los 30 huecos de cada uno
  abiertos de verdad, el separador entre plato y plato y las dos tuercas.
- **La tapa** con su venteo, el prensaestopas en corte y la guía del vástago.
- **El accionamiento** en su placa: el motor, el reductor, la excéntrica, la biela y la cruceta, a media carrera.
- **Las líneas**: el anillo distribuidor con su entrada, la entrada del solvente, el rebose de la fase liviana y la
  pierna, con su te, su venteo y su rebose.
- **Los líquidos y las flechas**: la fase pesada en azul y la liviana en dorado, las gotas entre los platos, la capa de
  arriba con la interfase, y la carrera del vástago con una flecha de dos puntas.
- **El bastidor**: los parales con sus pies, las vigas de atrás y la placa del accionamiento.
- **El círculo** (`--detalle`): dos platos con el separador, la pared cortada del cuerpo, las gotas debajo de cada plato,
  en los huecos y sueltas entre los dos, y la carrera.

## Cómo se arma

```sh
node build.mjs --audit             # unos 10 segundos; debe terminar en «audit passed»
node build.mjs --detalle --audit   # el círculo, un segundo; también «audit passed»
node build.mjs --fast              # sin ordenar la pintura: solo para ver si arma
node libro.mjs --salida ../../../../libro-operaciones-unitarias/libro [--anclas]
```

La vista escribe `out/fig.svg`, `out/fig_data.json` y `out/preview.html`, y el círculo `out/detalle.svg`,
`out/detalle_data.json` y `out/preview-detalle.html`. Las medidas están en `geo.mjs`; el dibujo va en milímetros y el
audit en centímetros. Una pieza cortada (`cortado()`) son dos tramos, el que se ve por dentro y el que se ve por fuera a
la derecha, más las dos caras del corte; el líquido se pinta en el primero. Las gotas salen de un azar con semilla fija,
así que la figura es siempre la misma.

`libro.mjs` junta la vista y el círculo (arriba a la derecha, unido por una línea al círculo chico que marca de dónde
sale), pasa todo por `../paleta-libro.mjs` (las clases `kr-*`) y escribe
`figuras/extraccion-liquido-liquido/_karr.qmd` del libro, y `out/libro-preview.html` y `out/libro-preview-620.html` para
revisarla (`--anclas`: una página con las anclas, para acomodar los rótulos de `rotulos.mjs`). Sin `--salida`, la paleta
y el libro se buscan en `../../../../libro-operaciones-unitarias/libro`; con otra copia del libro, se pasa también
`LIBRO_OU`. `node libro.mjs --lamina` (con `CHROME_PATH`) escribe la lámina de la edición en inglés,
`en/figuras/40/karr-column.svg`, con `../lamina-libro.mjs`.

Las medidas del caso, de dónde sale cada pieza y lo que va supuesto están en el repositorio del libro, en
`notas/figuras-isometricas.md`.
