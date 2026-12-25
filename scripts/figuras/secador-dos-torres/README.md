# Secador de aire sin calor de dos torres en isométrico (skill `anatomy`)

Figura del capítulo 45 del libro de operaciones unitarias: el secador de aire de instrumentos V-401 A/B, de adsorción
sin calor, sobre una base de perfiles en C. Son dos torres iguales de tubo de 6 in, sobre patas de ángulo. La torre A, a
la izquierda, está secando y va cortada por el plano vertical de los dos ejes (y = 0): se le quitó la mitad que mira al
lector, de la tapa de abajo a la de arriba, con la pata de ese lado. Adentro se ven el difusor sobre la boquilla, la
rejilla con su malla sobre un anillo, tres capas de bolas de cerámica, la alúmina con el pie teñido del azul del agua,
la malla de retención y las bolas de arriba. La torre B, a la derecha, está en purga y va entera.

Abajo, el aire húmedo llega por la izquierda, pasa el filtro coalescente, corre por detrás de la torre A y entra por el
centro a un cabezal con las dos válvulas de entrada; el cabezal de más abajo, con las dos de escape, termina en el
silenciador, que descarga hacia el lector. Las cuatro son de todo o nada, con actuador neumático y su tubo desde el
tablero. Arriba van la línea de purga, con su válvula de aguja, las dos retenciones y el cabezal del aire seco, que baja
por la derecha al filtro de polvo, al indicador del punto de rocío y a la salida. Cada torre lleva en la virola un
manómetro y una válvula de seguridad.

El paso del ciclo está en `PASO` de `geo.mjs`: la válvula abierta va con el cuerpo claro y el indicador del actuador
arriba, en amarillo; la cerrada, con el cuerpo oscuro y el indicador adentro. Las flechas azules son aire con agua y las
blancas, aire seco. Va a escala real, en milímetros, sin interrumpir las torres; solo la pared del corte va más gruesa
(6 mm en vez de 3,4) y las bolitas de la alúmina de la vista entera, más grandes (en el círculo van de su tamaño). La
persona de referencia (`personaDePie()` de `../persona.mjs`) está de pie en el piso, a la derecha.

El círculo de detalle (`--detalle`) amplía el pie del lecho de la torre A con la misma cámara, tres veces más grande. No
lleva las patas ni la tubería de atrás.

Las medidas del caso y de qué fuente sale cada pieza están en el repositorio del libro, en
`notas/figuras-isometricas.md`.

## Cómo se arma

```sh
export LIBRO_OU=/ruta/al/libro-operaciones-unitarias/libro   # si el repositorio del libro no está al lado con ese nombre
node build.mjs --audit             # unos 15 s; debe terminar en «audit passed»
node build.mjs --detalle --audit   # el círculo, unos 30 s
node build.mjs --fast              # sin orden ni audit: para mirar la geometría (no deja el SVG en orden)
node libro.mjs                     # --salida ../../../../libro-operaciones-unitarias/libro (por defecto)
node libro.mjs --anclas            # imprime dónde cae cada ancla, para acomodar los rótulos
CHROME_PATH=/opt/pw-browsers/chromium node libro.mjs --lamina   # la lámina en inglés, en/figuras/45/twin-tower-dryer.svg (con ../lamina-libro.mjs)
SD_ITEM="pieza" node build.mjs     # lista lo que se cruza con una pieza en pantalla
SD_PER="x,y,rumbo" node build.mjs  # prueba otro lugar para la persona
CHROME_PATH=/opt/pw-browsers/chromium node ../../../.claude/skills/anatomy/scripts/lines.mjs preview.html --select svg
```

El dibujo va en milímetros y el audit en centímetros (`cm()`). Cada te es una sola pieza con sus tres bocas ordenadas
por su cara; si se dibuja con tres tubos sueltos, el orden de pintura se vuelve un ciclo. La bajada del aire seco va en
tres tramos, partida en las dos abrazaderas que la sujetan a la torre B, por la misma razón. Los tubos de mando pasan a
propósito por delante de las flechas del aire, y ese cruce es el único que el audit tiene exceptuado.

Los rótulos de las válvulas que van en pareja (retenciones, entrada y escape) llevan dos líneas: la segunda es el último
dato de su fila en `rotulos.mjs`, `[ancla, vista, x]`.

| Archivo | Qué es |
|---|---|
| `geo.mjs` | Las medidas (`SD`) y el paso del ciclo que se dibuja (`PASO`). |
| `build.mjs` | Geometría, orden de pintura (`A.settle`) y audit. Escribe `out/fig.svg`, `out/fig.css`, `out/fig_data.json` (cámara y puntos de los rótulos) y `preview.html`; con `--detalle`, `out/detalle.svg`, `out/detalle_data.json` y `out/preview-detalle.html`. |
| `rotulos.mjs` | Los rótulos en español y en inglés, con su lugar, y la descripción de la figura en los dos idiomas. |
| `libro.mjs` | Escribe el `.qmd` del libro, con el SVG, el círculo y los rótulos, y `out/libro-preview.html` y `out/libro-preview-620.html`; con `--lamina`, la lámina de la edición en inglés. |

## Qué escribe

`node libro.mjs` escribe `figuras/adsorcion-e-intercambio-ionico/_secador-dos-torres.qmd` en el libro, que el capítulo
incluye con `{{< include … >}}` dentro de un bloque `::: {#fig-…}`, con el pie debajo. `node libro.mjs --lamina` escribe
`en/figuras/45/twin-tower-dryer.svg`, que `node herramientas/svg-a-pdf.mjs figuras/45/twin-tower-dryer.svg` pasa a PDF
desde `en/`. Los colores salen de la paleta del libro (`estilo/paleta.json`, sección `isometricas`) por
`../paleta-libro.mjs`, con las clases `sd2-*` (las `sd-*` son de la separadora de discos): si cambia un color,
`node ../paleta-libro.mjs` vuelve a pintar la vista sin rehacer el dibujo.
