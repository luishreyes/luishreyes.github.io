# La mezcladora de cintas en isométrico (skill `anatomy`)

Figura del capítulo 9 del libro de operaciones unitarias (transporte y mezclado de sólidos): una mezcladora de cintas por
lotes, cortada por el plano vertical de su eje y sin la mitad que mira al lector de la artesa, las tapas, la cubierta y la
descarga. El rotor, los sellos, los rodamientos, el motorreductor y el bastidor van enteros. A la izquierda, en una tarima
junto a la puerta de carga, una persona de 1,75 m (`../persona.mjs`, `personaDePie()`). Un círculo muestra el extremo del
eje en corte, con su propia cámara; el círculo no lleva la persona.

- **La artesa**: un medio cilindro con paredes rectas encima, sus cinchos de refuerzo, las tapas de los extremos y la
  cubierta, una campana baja que deja pasar la cinta exterior por encima del borde.
- **El rotor**: el eje con sus cubos, los brazos cada media vuelta y dos cintas helicoidales, la exterior junto a la pared
  y la interior más angosta y más oscura. Cada una cambia de mano en el centro y las dos son siempre de manos contrarias.
  Lo que queda hundido en el lote, detrás del corte, se ve apagado a través del polvo.
- **El lote**: cortado por el mismo plano, con su superficie. Las flechas pardas largas muestran el camino del polvo: la
  de abajo, el de la cinta exterior, hacia el centro; la de arriba, el de la interior, hacia los extremos. La negra es el
  giro.
- **Lo que va sobre la cubierta**: la entrada de la tolva báscula con su válvula de mariposa y su fuelle, la puerta de
  carga con rejilla e interruptor de enclavamiento, y el filtro de venteo.
- **La descarga**: la compuerta con la curva de la artesa, cerrada, con su posición abierta a trazos, el pasador, la
  palanca, el cilindro neumático y el chute.
- **Los extremos del eje**: el sello con su purga de aire, el rodamiento por fuera sobre su pedestal y, a la derecha, el
  acople con su guarda y el motorreductor.
- **El círculo** (`--detalle`): la tapa, la bocina, el anillo por donde entra el aire, la empaquetadura con su
  prensaestopas, el espacio abierto y el rodamiento de rodillos en su soporte con grasa.

## Cómo se arma

```sh
node geo.mjs                        # las cuentas del lote, de la punta de la cinta y de la mano de cada hélice
node build.mjs --audit              # medio minuto; debe terminar en «audit passed»
node build.mjs --detalle --audit    # el círculo, unos segundos; también «audit passed»
node libro.mjs --salida ../../../../libro-operaciones-unitarias/libro [--anclas]
CHROME_PATH=/opt/pw-browsers/chromium node libro.mjs --lamina [salida.svg]
```

`--fast` ordena la pintura con un paso más grueso y no corre el audit: sirve para mirar la geometría. El dibujo va en
milímetros y el audit en centímetros. `MZ_ITEM="pieza"` lista lo que se cruza con una pieza en pantalla. Las piezas salen
del banco del secador rotatorio (`../secador-rotatorio/banco.mjs`).

**La mano de las cintas se comprueba dos veces.** `node geo.mjs` sigue cada cinta un instante, en un punto fijo de la
artesa, y dice hacia dónde avanza su frente. `build.mjs` revisa además los tramos ya dibujados (`revisarMano`): con el
giro de la flecha, la cara que empuja el polvo tiene que mirar hacia donde va la flecha de su mitad; si no, termina con
error. Quien cambie el giro (`MZ.rotor.sentido`), cambia con él la mano de las cuatro mitades.

Para el orden de pintura, las piezas del rotor llevan de forma solo su mitad de adelante (`delante`), que es lo que se ve
contra la cara cortada del lote, y el eje se dibuja solo entre los sellos y los rodamientos que lo rodean.

| Archivo | Qué es |
|---|---|
| `geo.mjs` | Las medidas (`MZ`), el ángulo y la mano de cada cinta (`angulo`, `mano`) y la cuenta de su avance. |
| `estilo.mjs` | Los colores del dibujo antes de la paleta del libro (clases `mzc-*`). |
| `build.mjs` | Geometría, orden de pintura (`A.settle`) y audit. Escribe `out/fig.svg`, `out/fig.css`, `out/fig_data.json` y `preview.html`; con `--detalle`, `out/detalle.svg`, `out/detalle_data.json` y `out/preview-detalle.html`. |
| `rotulos.mjs` | Los nombres de las piezas y su lugar en las dos ediciones, el lugar del círculo y las dos descripciones. |
| `libro.mjs` | La vista del libro web y, con `--lamina`, la lámina de la edición en inglés. |

## Qué escribe

`libro.mjs` junta la vista, el círculo (arriba a la derecha, unido por una línea al que marca de dónde sale) y los rótulos,
pasa todo por `../paleta-libro.mjs` y escribe
`figuras/transporte-y-mezclado-de-solidos/_mezcladora-isometrica.qmd` del libro, y `out/libro-preview.html` y
`out/libro-preview-390.html` para revisarla. Con `--lamina` escribe `figuras/09/ribbon-blender.svg` de la carpeta `en/`
del libro (`../lamina-libro.mjs`), con las mismas piezas nombradas en inglés; `node herramientas/svg-a-pdf.mjs
figuras/09/ribbon-blender.svg`, desde `en/`, la pasa a PDF.

Las medidas del caso, de dónde sale cada pieza y lo que va supuesto están en el repositorio del libro, en
`notas/figuras-isometricas.md`.
