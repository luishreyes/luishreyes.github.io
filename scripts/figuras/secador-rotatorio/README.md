# El secador rotatorio de cascada en isométrico (skill `anatomy`)

Figura del capítulo 43 del libro de operaciones unitarias (Secado): un secador rotatorio de calor directo y corrientes
paralelas con todo su tren, abierto por el plano vertical del eje en dos ventanas, y la persona de referencia de 1,75 m
de pie en el piso (`../persona.mjs`, `personaDePie()`). El cuerpo va interrumpido en tres lugares, con el borde
ondulado. Encima del tambor, más grande, va su sección, vista desde la descarga.

- **El tambor**, sin la mitad que mira al lector en las dos ventanas: en la de la entrada, los levantadores en espiral y
  la punta del conducto por donde cae la cáscara; en la del medio, los levantadores (planos, con el borde doblado a 45°
  y, después de la interrupción, a 90°), en tramos corridos medio paso, la cáscara que cada uno lleva, la cortina que
  suelta y la carga del fondo. Lo que lleva un levantador y lo que cae sale de su posición y de su forma (`geo.mjs`).
- **Lo que lo sostiene y lo mueve**: las dos llantas sobre la carcasa reforzada, los cuatro rodillos con sus chumaceras,
  el rodillo de empuje de la primera llanta, la corona con sus dientes, el piñón, el reductor, el motor y las bases.
- **Los extremos fijos**: la caja de la entrada con el tornillo y el conducto de la cáscara, la caja de la descarga con su
  tolva y el tornillo de la cáscara seca, y los dos sellos.
- **Los gases**: la cámara de combustión, abierta por el plano de su eje entre la tapa del quemador y la entrada de los
  gases que vuelven, con el refractario y la llama; el ducto con sus dos codos; el ciclón sobre su estructura, con la
  válvula rotatoria; el ventilador, y la te con una mariposa en cada rama, la que sigue y la que vuelve por el piso.
- **Las flechas**: naranjas, el gas caliente; blancas, los gases que salen del tambor; oscuras, el giro. Los trozos son
  naranjas en la cáscara húmeda y pardos en la seca.
- **La sección** (`--detalle`): los 24 levantadores con su borde doblado, la cáscara que llevan, la cortina, la carga, el
  camino de un trozo y el sentido del giro, con su propia cámara. No lleva la persona.

## Cómo se arma

```sh
node build.mjs --audit             # unos 2 minutos y medio; debe terminar en «audit passed»
node build.mjs --detalle --audit   # la sección, medio minuto; también «audit passed»
CHROME_PATH=/opt/pw-browsers/chromium node libro.mjs --salida ../../../../libro-operaciones-unitarias/libro
CHROME_PATH=/opt/pw-browsers/chromium node libro.mjs --lamina
```

`--fast` ordena la pintura con menos puntos y no corre el audit: sirve mientras se mueve la geometría.

El dibujo va en milímetros; las cotas `s` de `geo.mjs` son las dibujadas, con el cuerpo ya interrumpido. `banco.mjs`
tiene la cámara y las piezas que se repiten (ductos, bridas, bases, trozos), y `estilo.mjs`, los colores del dibujo antes
de la paleta. La vista escribe `out/fig.svg`, `out/fig.css`, `out/fig_data.json` (la cámara y las anclas de los rótulos)
y `preview.html`; la sección, `out/detalle.svg` y `out/detalle_data.json`. Cada levantador es una sola pieza con su alma,
su borde y su cáscara, en el orden en que se ven, para que el pintor no se enrede.

`libro.mjs` junta la vista y la sección (unidas por una línea a la media vuelta que marca de dónde sale), dibuja los dos
instrumentos con su círculo, pasa todo por `../paleta-libro.mjs` (las clases `sr-*`) y escribe
`figuras/secado/_secador-rotatorio.qmd` del libro, y `out/libro-preview.html` y `out/libro-preview-620.html` para
revisarla. Con `--anclas` escribe una página con las anclas, para acomodar los rótulos de `rotulos.mjs`. Con
`--lamina [salida.svg]` escribe la lámina de la edición en inglés (`../lamina-libro.mjs`), de 570 pt de ancho porque va en
página girada: `en/figuras/43/rotary-dryer.svg`, que `node herramientas/svg-a-pdf.mjs figuras/43/rotary-dryer.svg` pasa a
PDF desde `en/`. Si el libro no está al lado de este repositorio, se pasa `LIBRO_OU` con su carpeta `libro/`.

Las medidas del caso, de dónde sale cada pieza y lo que va supuesto están en el repositorio del libro, en
`notas/figuras-isometricas.md`.
