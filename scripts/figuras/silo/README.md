# El silo del carbonato en isométrico (skill `anatomy`)

Figura del capítulo 8 del libro de operaciones unitarias (almacenamiento de sólidos): un silo cilíndrico de fondo cónico
que guarda un polvo, cortado por el plano vertical de su eje, sin la mitad que mira al lector, y una persona de
referencia junto a la conexión del camión (`../persona.mjs`, `personaDePie()`). Un círculo amplía el pie de la tolva; el
círculo no lleva la persona. Va a escala real, en milímetros (`geo.mjs`), salvo los espesores de pared, los granos y el
largo del tornillo, que se interrumpe. Sin nombres de fabricante.

- **El cuerpo**: el cilindro, el cono, el techo cónico con su placa de corona y el polvo, con franjas planas en el
  cilindro que se hunden en el centro del cono.
- **El apoyo**: la viga anular en I de la unión del cilindro con el cono y dos de las cuatro columnas, cada una con su
  celda de carga, unidas por un puntal y dos tirantes en X.
- **La salida**: la compuerta de corredera con sus empaques y su tirador, la boca, el canal en U con su tapa, el tornillo
  de paso creciente sobre su tubo, el sello, el motorreductor, los soportes y, después de la rotura, la descarga con su
  manga.
- **El llenado**: la conexión del camión con sus palancas, la válvula de mariposa, el cable de tierra, el tubo que sube con
  sus abrazaderas y entra por el centro del techo, y el polvo que cae.
- **El techo**: el filtro de mangas, también cortado, con sus canastillas (una manga va sin su tela), los venturis, los
  tubos de soplado, el cabezal del aire con sus válvulas y la salida del aire limpio; la válvula de presión y vacío, el
  radar con su antena, la boca de inspección y la baranda. En la pared, el interruptor de muy alto nivel, de paleta.
- **La aireación**: dos boquillas en el cono con sus mangueras, sus válvulas solenoides y la línea de aire.
- **Las flechas**: el polvo en el café del sólido y el aire en azul.
- **El círculo** (`--detalle`): la salida del cono, la compuerta y el tornillo con el paso que crece.

Las medidas del caso, de dónde sale cada pieza y lo que va exagerado están en el repositorio del libro, en
`notas/figuras-isometricas.md`.

## Cómo se arma

```sh
node build.mjs --audit                 # la vista entera, cerca de un minuto; debe terminar en «audit passed»
node build.mjs --detalle --audit       # el círculo, medio minuto; también «audit passed»
node build.mjs --fast                  # sin orden ni audit: para mirar la geometría
node build.mjs --check                 # ninguna cara del corte se monta sobre otra: «sin cruces»
node libro.mjs                         # --salida ../../../../libro-operaciones-unitarias/libro (por defecto)
CHROME_PATH=/opt/pw-browsers/chromium node libro.mjs --lamina   # en/figuras/08/silo.svg (por defecto)
(cd ../../../../libro-operaciones-unitarias/en && node herramientas/svg-a-pdf.mjs figuras/08/silo.svg)
CHROME_PATH=/opt/pw-browsers/chromium node ../../../.claude/skills/anatomy/scripts/lines.mjs out/preview.html --select svg
```

El dibujo va en milímetros y el audit en centímetros. Para depurar una pieza, `SLO_ITEM="pieza" node build.mjs` lista lo
que se cruza con ella en pantalla y quién va delante. La posición y el tamaño del círculo se cambian con `SLO_DX`,
`SLO_DY` y `SLO_ED` al correr `libro.mjs`. Con otra copia del libro se pasa `LIBRO_OU`.

| Archivo | Qué es |
|---|---|
| `geo.mjs` | Las medidas (`SI`), lo que sale de ellas (`G0`, `rIn`, `zTecho`, `MANGAS`) y las cuentas del dibujo (`cuentas()`). |
| `build.mjs` | Geometría, orden de pintura (`A.settle`) y audit. Escribe `out/fig.svg`, `out/fig.css`, `out/fig_data.json` y `out/preview.html`; con `--detalle`, `out/detalle.svg`, `out/detalle_data.json` y `out/preview-detalle.html`. |
| `xprism.mjs` | Prismas de sección cualquiera en cualquier marco (el mismo de las otras figuras). |
| `rotulos.mjs` | Los rótulos en español y en inglés, y lo que lee un lector de pantalla en cada idioma. |
| `libro.mjs` | Junta la vista y el círculo, pasa los colores por `../paleta-libro.mjs` (las clases `slo-*`) y escribe la vista del libro y la lámina. |

## Qué escribe

`node libro.mjs` escribe `figuras/almacenamiento-de-solidos/_silo.qmd` en el libro, y `out/libro-preview.html` y
`out/libro-preview-620.html` para revisarla; con `--anclas`, `out/anclas.html`, que muestra dónde cae cada ancla. Con
`--lamina`, la lámina de la edición en inglés, `en/figuras/08/silo.svg` (`../lamina-libro.mjs`), que después se pasa a PDF.
