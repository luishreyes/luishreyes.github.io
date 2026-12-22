# Casa de calderas en isométrico (skill `anatomy`)

Figura del capítulo 28 del libro de operaciones unitarias: la casa de calderas del área 300 de la planta de aceite
esencial, la que da el vapor vivo de la batería de arrastre. En el centro va H-301, una caldera pirotubular de paquete
de tres pasos y de espalda húmeda, a gas, sobre su base y sus sillas en una losa. Se le quitó la mitad que mira al
lector entre la placa de atrás y el anillo de adelante, y por ahí se ve adentro: el hogar y la cámara de inversión,
cortados por el plano del eje, con la llama del quemador en el hogar; los tubos del segundo y del tercer paso de la
mitad de atrás; el agua, cortada en el mismo plano (translúcida), con su nivel; el espacio del vapor con sus tirantes y
la carcasa por dentro, con los agujeros de los tubos que se quitaron en la placa de atrás. Adelante quedan la cámara de
humos, la puerta y el quemador con su motor, su caja de control y su tren de gas; atrás, la caja de humos y la chimenea
aislada, cortada arriba. Encima van la válvula principal del vapor, dos de seguridad, el manómetro y la toma de la purga
continua con su tubo de inmersión; en el anillo de adelante, la columna de nivel con sus electrodos, el visor de nivel y
la alimentación con su válvula y su retención.

El vapor sube de la válvula principal al cabezal, detrás de la caldera sobre dos postes, y sale por la válvula de la
línea a la línea que va a la batería (cortada), con su caída hacia la primera bota, de la que sale la trampa
termodinámica con su colador y su mirilla, que descarga en un embudo. A la izquierda, sobre un soporte alto, el tanque
de alimentación TK-301 con la cabeza desaireadora V-301, su venteo, la llegada del hidrolato y de la reposición, el
vapor que lo calienta, la boca de visita, el visor de nivel, el termómetro y el rebose con su sello; bajo el tanque, las
bombas P-301 A/B con su succión, sus retenciones y sus válvulas, y la línea de alimentación, que corre por el piso hasta
la caldera. Más a la izquierda, el ablandador con su tanque de salmuera y el tanque de dosificación con su bomba; y el
tanque de purga, que recibe la purga de fondo, por su válvula de purga rápida, y la continua, por su sensor y su válvula
automática, y la enfría con agua antes del drenaje. Las flechas blancas siguen los humos por los tres pasos y la
chimenea, el vapor que va a la batería y el hidrolato que llega. Va a escala real, en milímetros (`geo.mjs`), salvo la
llama y las flechas, que son un esquema.

Las medidas del caso y de qué fuente sale cada pieza están en el repositorio del libro, en
`notas/figuras-isometricas.md`.

## Cómo se arma

```sh
node build.mjs --audit        # menos de un minuto (el orden, unos 25 s); debe terminar en «audit passed»
node build.mjs --fast         # sin orden ni audit: para mirar la geometría (no deja el SVG en orden)
node libro.mjs                # --salida ../../../../libro-operaciones-unitarias/libro (por defecto)
node libro.mjs --anclas       # imprime dónde cae cada ancla, para acomodar los rótulos
CHROME_PATH=/opt/pw-browsers/chromium node libro.mjs --lamina   # la lámina en inglés, en/figuras/28/boiler-house.svg (con ../lamina-libro.mjs)
CC_ITEM="pieza" node build.mjs     # lista todo lo que se cruza con una pieza en pantalla (lento)
CC_PAIRS="pieza" node build.mjs    # los pares del orden de una pieza, con el área en que va delante cada una
CC_PER="x,y,rumbo" node build.mjs  # prueba otro lugar para la persona de referencia
CHROME_PATH=/opt/pw-browsers/chromium node ../../../.claude/skills/anatomy/scripts/lines.mjs preview.html --select svg
```

El dibujo va en milímetros y el audit en centímetros (`cm()`), como el extractor y las figuras del capítulo 26. Lleva la
persona de referencia de 1,75 m (`../persona.mjs`), siempre: el dibujo solo lo usa el libro (su lugar, en `CC.persona`
de `geo.mjs`). Usa los prismas de `../extractor-arrastre/xprism.mjs`, también para las secciones cóncavas (las mitades
de anillo del hogar, de la cámara y de la carcasa).

Para el orden de pintura van partidas las piezas que quedan a los dos lados de algo: la carcasa por dentro (de la silueta
de arriba al fondo), la franja de arriba por fuera y el anillo de adelante; la pared de la cámara de inversión, en lo de
arriba (delante de sus placas) y el resto; el tubo de inmersión de la purga continua, en el nivel del agua; cada silla
de TK-301, en la mitad de atrás, la cuna de adelante (bajo el tanque) y el cuerno. Los tubos de la caldera, el hogar y
los tirantes se dibujan hasta el borde de la ventana; lo que sigue dentro del anillo de adelante solo se registra. El
agua es una lámina de 1 mm en el plano del corte, con el hueco del hogar y de la cámara, y otra en la superficie.

Toda la tubería va en tramos rectos (`run()`) con codos y tes de bola, cortados por los tubos que llegan, y los
componentes en línea (`inline()`: bridas, válvulas de bola, de globo, retenciones, colador, trampa, mirilla, válvula
doble, regulador, filtro, mariposa) se tocan uno con otro. Las boquillas que nacen en una superficie curva son asientos
(`saddle`) cortados por su anfitrión; la te de la bota va con la línea en una sola pieza, debajo de ella.

| Archivo | Qué es |
|---|---|
| `build.mjs` | Geometría, orden de pintura (`A.settle`) y audit. Escribe `out/fig.svg`, `out/fig.css`, `out/fig_data.json` (cámara y puntos de los rótulos) y `preview.html`. |
| `geo.mjs` | Las medidas (`CC`), los tubos y bridas (`DN`), el arreglo de los tubos del segundo y del tercer paso (`tubos()`) y las cuentas de la nota (`cuentas()`: las superficies, el espejo del agua, la tasa con que sale el vapor, el volumen de TK-301). |
| `libro.mjs` | Escribe el `.qmd` del libro, con el SVG y los rótulos, y `out/libro-preview.html` y `out/libro-preview-620.html` (con `estilo/anatomia.css` del libro y el ancho mínimo de 640 px del teléfono). Acomoda los rótulos en dos columnas (en el orden de sus anclas, y cambia de lugar dos vecinos si sus líneas se cruzan) y en dos filas, arriba y abajo, con el nivel y la x de cada uno escogidos para que ninguna línea cruce un texto. Tres rótulos (el agua, el vapor al tanque y el soporte) no van en su ancla sino en un punto del dibujo, donde la pieza se ve. |

## Qué escribe

`node libro.mjs` escribe `figuras/servicios-de-planta/_casa-calderas.qmd` en el libro (la vista y los rótulos en
español, con la persona y su rótulo), que el capítulo incluirá con `{{< include … >}}` dentro de un bloque
`::: {#fig-…}`, con el pie debajo. Los colores salen de la paleta del libro (`estilo/paleta.json`, sección
`isometricas`) por `../paleta-libro.mjs`, con las clases `cc-*`: si cambia un color, `node ../paleta-libro.mjs` vuelve a
pintar la vista sin rehacer el dibujo.
