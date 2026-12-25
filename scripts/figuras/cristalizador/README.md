# El cristalizador de circulación forzada en isométrico (skill `anatomy`)

Figura del capítulo 44 del libro de operaciones unitarias (Cristalización): un cristalizador evaporativo completo, con
su lazo (el cuerpo, la tubería que baja, la bomba, el calentador y la entrada), sobre su estructura y con la persona de
referencia de 1,75 m de pie en el piso (`../persona.mjs`, `personaDePie()`). Un círculo amplía el borde de abajo del
faldón.

- **El cuerpo**, sin la mitad que mira al lector: la tapa 2:1 con la boquilla del vapor y su codo, el cilindro, el cono
  de 45° y su brida. Adentro, el faldón abierto arriba y abajo con sus cartelas, la entrada tangencial con su boca, la
  suspensión con los cristales, la superficie que hierve, el anillo de licor claro con los cristales pequeños y el
  rompevórtice en la garganta. Por fuera, la salida del licor de los finos, las conexiones de nivel y de presión y las
  dos orejas de atrás (las de adelante se van con la mitad quitada).
- **La tubería que baja**, con la salida del producto y la entrada de la salmuera, el codo sobre su pata y el tramo
  horizontal hasta la bomba.
- **La bomba axial**, en el codo: el tramo del impulsor sin su mitad de adelante, el cubo y las cuatro palas, la caja
  del sello en la espalda del codo, el eje, la guarda del acople, el reductor y el motor sobre la base de concreto.
- **El calentador**: la junta de expansión, el cono de abajo, la coraza con una ventana por la que se ven los tubos y
  una placa de soporte, el cinturón del vapor con su boquilla, el condensado, el venteo, el cono de arriba y el codo que
  vuelve al cuerpo.
- **La estructura**: cuatro columnas, las vigas de las orejas del cuerpo y el marco que lleva las del calentador.
- **Las flechas**: azules, la suspensión y los líquidos; naranjas, los vapores; en el círculo, la gris es la caída de los
  cristales gruesos.
- **El círculo** (`--detalle`): la pared, el cono y el borde del faldón, con los mismos sólidos y la misma dirección de
  la cámara, más de cerca. No lleva la persona.

## Cómo se arma

```sh
node build.mjs --audit             # un minuto; debe terminar en «audit passed»
node build.mjs --detalle --audit   # el círculo, medio minuto; también «audit passed»
CHROME_PATH=/opt/pw-browsers/chromium node libro.mjs --salida ../../../../libro-operaciones-unitarias/libro
CHROME_PATH=/opt/pw-browsers/chromium node libro.mjs --lamina
node geo.mjs --cuentas             # el volumen bajo el nivel, el área del anillo y el lugar del calentador
```

`--fast` no ordena la pintura ni corre el audit: sirve para ver si arma, no para mirar la figura. `CZ_STEP` cambia el paso
del audit y `CZ_ITEM=pieza` dice con qué se cruza una pieza en la pantalla.

El dibujo va en milímetros y el audit, en centímetros. La vista escribe `out/fig.svg`, `out/fig.css`, `out/fig_data.json`
(la cámara y las anclas de los rótulos) y `preview.html`; el círculo, `out/detalle.svg`, `out/detalle_data.json` y
`out/preview-detalle.html`. Usa los prismas de `../evaporador-taste/xprism.mjs`.

`libro.mjs` junta la vista y el círculo (a la izquierda del cuerpo, encima del calentador, unido por una línea al círculo
chico que marca de dónde sale), dibuja los dos instrumentos con su círculo, pasa todo por `../paleta-libro.mjs` (las clases
`cz-*`) y escribe `figuras/cristalizacion/_cristalizador.qmd` del libro, y `out/libro-preview.html` y
`out/libro-preview-620.html` para revisarla. Con `--anclas` escribe una página con las anclas, para acomodar los rótulos de
`rotulos.mjs`. Con `--lamina [salida.svg]` escribe la lámina de la edición en inglés (`../lamina-libro.mjs`),
`en/figuras/44/crystallizer.svg`, que `node herramientas/svg-a-pdf.mjs figuras/44/crystallizer.svg` pasa a PDF desde `en/`.
Si el libro no está al lado de este repositorio, se pasa `LIBRO_OU` con su carpeta `libro/`.

Las medidas del caso, de dónde sale cada pieza y lo que va supuesto están en el repositorio del libro, en
`notas/figuras-isometricas.md`.
