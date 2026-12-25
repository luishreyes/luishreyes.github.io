# El extractor de percolación de banda en isométrico (skill `anatomy`)

Figura del capítulo 41 del libro de operaciones unitarias (lixiviación y extracción sólido-líquido): un extractor de
banda perforada horizontal para semillas en hojuelas, a contracorriente, sin la pared larga que mira al lector ni la
mitad de adelante del techo, cortado por un plano vertical a ras de la cara del lecho. La máquina va interrumpida entre
las secciones 2 y 6. Delante, una persona de 1,75 m (`../persona.mjs`, `personaDePie()`). Un círculo amplía unas
hojuelas del lecho escurrido, en corte y con su propia cámara; el círculo no lleva la persona.

- **La carcasa y sus apoyos**: patas con zapata, largueros, piso, la pared de atrás, las dos de los extremos (la de la
  descarga con su puerta de inspección y su mirilla) y la mitad de atrás del techo, con la salida de vapores.
- **La banda**: la cadena con sus paneles de malla, los dos tramos y las dos vueltas, las ruedas dentadas con sus ejes y
  cojinetes, los dos tubos que la lavan y el motorreductor en el eje de la descarga.
- **La alimentación**: la tolva llena de hojuela, cortada, y la compuerta de nivel con su tornillo y su volante.
- **El lecho**: cortado a ras de su cara, con las hojuelas de canto en el corte y de plano arriba, el montón que levanta
  cada rastrillo, la franja mojada debajo de cada distribuidor y el frente que desmorona el raspador. El tono se aclara
  hacia la derecha, porque a la hojuela le queda menos aceite.
- **Las secciones**: en cada una, el distribuidor con sus chorros, el rastrillo del final, la tolva de miscela entre los
  dos tramos de la banda, con lo que gotea, y su bomba de 2 in con la succión, la válvula y la línea que sube al
  distribuidor de la sección anterior. La del drenaje final descarga en la succión de la bomba de la sección 6.
- **La descarga**: el raspador rotatorio, la marca que cae, la tolva y la válvula rotativa.
- **El color de cada línea** es el de la miscela que lleva: más honda hacia la alimentación, casi blanca del lado del
  hexano limpio. Las flechas pardas son el sólido; las doradas, la miscela; la gris, el hexano, y la naranja, los vapores.
- **El círculo** (`detalle.mjs`): seis hojuelas onduladas de 0,30 mm, cada una apoyada en las de abajo, con las células
  rotas en sus caras, unas pocas enteras adentro con su gota, la película y los meniscos. Las células van más grandes
  que las reales.

## Cómo se arma

```sh
node build.mjs --audit      # unos 3 minutos; debe terminar en «audit passed»
node detalle.mjs --audit    # el círculo, unos segundos; también «audit passed»
node libro.mjs --salida ../../../../libro-operaciones-unitarias/libro [--anclas]
CHROME_PATH=/opt/pw-browsers/chromium node libro.mjs --lamina [salida.svg]
```

`--fast` ordena la pintura con un paso más grueso y no corre el audit: sirve para mirar la geometría. El dibujo va en
milímetros y el audit en centímetros (`cm()` pasa cada forma). Los cruces en pantalla que el audit deja pasar están en
la lista `crowd` del final de `build.mjs`, con su razón. Las vueltas de la banda, el larguero de adelante y la tolva de
descarga van partidos en dos trozos porque otra pieza queda en medio.

`build.mjs` escribe `out/fig.svg`, `out/fig.css`, `out/fig_data.json` y `preview.html`; `detalle.mjs`,
`out/detalle.svg`, `out/detalle_data.json` y `out/preview-detalle.html`. `libro.mjs` junta la vista, los números de las
secciones y el círculo (arriba a la derecha, unido por una línea al círculo chico que marca de dónde sale), pasa todo por
`../paleta-libro.mjs` (las clases `eb-*`) y escribe
`figuras/lixiviacion-y-extraccion-solido-liquido/_extractor-banda.qmd` del libro, y `out/libro-preview.html` y
`out/libro-preview-640.html` para revisarla (`--anclas`: una página con las anclas, para acomodar los rótulos de
`rotulos.mjs`). Sin `--salida`, la paleta y el libro se buscan en `../../../../libro-operaciones-unitarias/libro`; con
otra copia del libro, se pasa también `LIBRO_OU`. Con `--lamina` escribe la lámina de la edición en inglés
(`../lamina-libro.mjs`), `figuras/41/belt-extractor.svg` de la carpeta `en/` del libro. En ella las texturas del lecho y de
la banda van trazo por trazo y no como `<pattern>`, que Chromium convierte en imagen borrosa al pasar a PDF.

Las medidas del caso, de dónde sale cada pieza y lo que va supuesto están en el repositorio del libro, en
`notas/figuras-isometricas.md`.
