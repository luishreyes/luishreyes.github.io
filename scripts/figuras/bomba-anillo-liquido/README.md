# Bomba de vacío de anillo líquido en isométrico (skill `anatomy`)

Figura del capítulo 12 del libro de operaciones unitarias: una bomba de vacío de anillo líquido de una etapa, con su
separador y el enfriador del agua de sello en circuito cerrado, sobre un patín de perfiles en C.

El eje de la bomba va en x, con el extremo libre hacia el lector y el motor detrás, unido por un acople con guarda. Un
solo plano perpendicular al eje (`xCorte`) corta la bomba y el separador: a la bomba se le quitó el extremo que mira al
lector, con la tapa y el cojinete de ese lado, y al separador, la mitad de adelante con su pata. En el corte se ven el
rotor fuera del centro, el anillo de agua contra la carcasa, las celdas del gas y, detrás, la placa con las dos lumbreras.

El gas llega por la izquierda, pasa la válvula de retención y el codo del vacuómetro y baja a la bomba; sale con agua por
la otra boquilla hacia el separador, donde el agua cae y el gas sigue por el venteo. El nivel lo fija un tubo parado, el
rebose, que sale por el fondo y hace un sifón. Del fondo sale también el agua de sello: recibe la reposición por una te con
válvula de bola, cruza por delante de la bomba, pasa por los tubos del enfriador y sube al cabezal de la bomba. Las flechas
blancas son el gas, las azules el agua de sello y las grises el agua de enfriamiento, que va por la coraza.

La geometría del anillo sale de `geo.mjs`: con el rotor, la carcasa y la superficie del agua, `celda(φ)` da el área de gas
de cada celda según el ángulo, y `node geo.mjs` imprime la tabla, el volumen por vuelta y las celdas que abren y cierran
cada lumbrera. La superficie del agua se toma como un cilindro concéntrico con la carcasa.

El círculo de detalle (`--detalle`) amplía el corte de la bomba con su propia cámara, casi de frente. La persona de
referencia (`personaDePie()` de `../persona.mjs`) está de pie en el piso, a la derecha del patín. Todo va a escala real, en
milímetros.

Las medidas del caso y de qué fuente sale cada pieza están en el repositorio del libro, en
`notas/figuras-isometricas.md`.

## Cómo se arma

```sh
export LIBRO_OU=/ruta/al/libro-operaciones-unitarias/libro   # si el repositorio del libro no está al lado con ese nombre
node geo.mjs                       # la tabla del anillo
node build.mjs --audit             # unos 10 s; debe terminar en «audit passed»
node build.mjs --detalle --audit   # el círculo, un segundo
node build.mjs --fast              # sin orden ni audit: para mirar la geometría (no deja el SVG en orden)
node libro.mjs                     # --salida ../../../../libro-operaciones-unitarias/libro (por defecto)
node libro.mjs --anclas            # imprime dónde cae cada ancla, para acomodar los rótulos
CHROME_PATH=/opt/pw-browsers/chromium node libro.mjs --lamina   # la lámina en inglés, en/figuras/12/liquid-ring-package.svg (con ../lamina-libro.mjs)
BAL_ITEM="pieza" node build.mjs    # lista lo que se cruza con una pieza en pantalla
BAL_PER="x,y,rumbo" node build.mjs # prueba otro lugar para la persona
```

El dibujo va en milímetros y el audit en centímetros (`cm()`). El cabezal de la bomba y la boquilla de la descarga van en
una sola pieza, porque la cresta del cabezal tapa el borde de atrás de la boquilla; la guarda del acople va en dos mitades,
una antes y otra después del acople. El audit tiene exceptuados tres cruces en pantalla: el extremo del codo de la succión
con el poste que lo carga y con el tubo del vacuómetro, y el sifón del rebose con el pie de una pata del separador.

| Archivo | Qué es |
|---|---|
| `geo.mjs` | Las medidas (`BAL`) y la geometría del anillo (`rg`, `area`, `curva`, `celda`, `anillo`). |
| `build.mjs` | Geometría, orden de pintura (`A.settle`) y audit. Escribe `out/fig.svg`, `out/fig.css`, `out/fig_data.json` (cámara y puntos de los rótulos) y `preview.html`; con `--detalle`, `out/detalle.svg`, `out/detalle_data.json` y `out/preview-detalle.html`. |
| `rotulos.mjs` | Los rótulos en español y en inglés, con su lugar, y la descripción de la figura en los dos idiomas. |
| `libro.mjs` | Escribe el `.qmd` del libro, con el SVG, el círculo y los rótulos, y `out/libro-preview.html` y `out/libro-preview-620.html`; con `--lamina`, la lámina de la edición en inglés. |

## Qué escribe

`node libro.mjs` escribe `figuras/ventiladores-compresores-y-vacio/_anillo-liquido.qmd` en el libro, que el capítulo incluye
con `{{< include … >}}` dentro de un bloque `::: {#fig-…}`, con el pie debajo. `node libro.mjs --lamina` escribe
`en/figuras/12/liquid-ring-package.svg`, que `node herramientas/svg-a-pdf.mjs figuras/12/liquid-ring-package.svg` pasa a PDF
desde `en/`. Los colores salen de la paleta del libro (`estilo/paleta.json`, sección `isometricas`) por
`../paleta-libro.mjs`, con las clases `bal-*`: si cambia un color, `node ../paleta-libro.mjs` vuelve a pintar la vista sin
rehacer el dibujo.
