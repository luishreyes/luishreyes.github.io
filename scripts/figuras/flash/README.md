# Sistema de destilación flash en isométrico (skill `anatomy`)

Figura de la pestaña «Tambor» del Explorador de equilibrio y flash (POU 2026-20), con los equipos de las
diapositivas de la sesión de flash: la bomba centrífuga con su motor sobre la bancada, el intercambiador de
tubos y coraza calentado con vapor de servicio (válvula de globo, manómetro, trampa de condensado) sobre su
estructura, la válvula de expansión con actuador de diafragma, la mirilla de flujo y el tambor vertical. El
tambor va abierto por el plano de su eje que mira al lector: se ven el deflector contra el que choca la
entrada, la malla eliminadora de niebla sobre su anillo, el rompe-vórtice de la salida de líquido y el
termopozo. Afuera lleva la válvula de seguridad, el manómetro, el visor de nivel y las válvulas de control de
presión (vapor) y de nivel (líquido).

Lo mueve el modelo del explorador: `DScene.drawFig` le pasa a `FFlash.update` el estado ('2F', 'L' o 'V'),
Ψ, V, L, T y P del tambor, T_F y P₁ antes de la válvula y si hay calor. `drumLoad` (en `32_td` del explorador)
calcula, con el tambor de 64 cm del dibujo, la velocidad del vapor (gas ideal), su límite de Souders-Brown con
malla (K = 0,107 m/s) y el tiempo de residencia del líquido al nivel de control. Con eso:

- el nivel se sostiene en su punto (en 'V' el tambor se vacía) y el visor lo repite;
- en la mirilla de flujo se ven las burbujas que nacen al pasar la válvula, tantas como Ψ;
- las gotas nacen en el deflector con tamaños de 15 a 800 µm; cada una cae o sube según su velocidad terminal
  (Schiller-Naumann) frente a la del vapor. Las que llegan a la malla quedan atrapadas y escurren por debajo en
  gotas grandes; si el vapor pasa el límite, parte de las gotas atraviesa la malla (con borde rojo);
- los diales marcan T, P, P₁ y T_F en la escala comercial que les toca, y las válvulas de presión y de nivel
  abren con V y con L.

El dibujo corre en cámara lenta (×1/8). En pausa o con movimiento reducido todo queda quieto en su valor.

| Archivo | Qué es |
|---|---|
| `build.mjs` | Geometría, interior sombreado del corte, orden de pintura (`A.settle`) y audit. Escribe `flash_data.json`, `out/` y `preview.html`. |
| `geo.mjs` | Medidas (`FX`), el contorno del tambor en el plano de corte y el volumen de líquido. Sin imports: corre en el build y en la página. |
| `xprism.mjs` | Prismas de sección cóncava en cualquier marco (los mismos de las otras figuras). |
| `live.js` | `FFlash`: lo vivo dentro del explorador (líquido, niebla, gotas, gas, mirilla, diales y válvulas). |
| `drive_test.js` | Caso fijo para `preview.html` (`?st=2F`, `L` o `V`; `&over=1` pasa el límite de la malla; `&t=s` adelanta). |
| `fl.css` | Corte, malla, vidrio, diales y lo vivo. El tema blueprint va en el explorador. |
| `libro.mjs` | La vista quieta para el libro web, sin tocar el explorador: arma el isométrico con la persona de 1,75 m (solo con `--libro`), lo deja con dos fases en el tambor, el nivel en su punto de control y el vapor por debajo del límite de la malla, con los colores de `../paleta-libro.mjs` (las clases `fl-*` pasan a `sf-*`), le pone los nombres en español y escribe `figuras/destilacion-flash/_sistema-isometrico.qmd` del libro. |
| `rotulos.mjs` | Los nombres de las piezas (ancla, lado, texto, posición fija si hace falta). Lo que no está en el dibujo no se nombra. |
| `splice.mjs` | Reinserta `out/` en el HTML publicado, entre los marcadores `FLASH_*_START/END`. |

```sh
node build.mjs --audit     # settle + audit (medio minuto); debe terminar en «audit passed»
node build.mjs --js        # solo el código en vivo, el CSS y la vista previa (necesita un build previo)
node splice.mjs            # mete la figura nueva en public/.../Explorador_Equilibrio_Flash.html
```

**Vista para el libro.** `--libro` es aditivo: agrega la persona (de pie en el piso, a la derecha del tambor y delante de la válvula de nivel; `FL_PER="x,y,rumbo"` la mueve) y las anclas de los rótulos, y escribe aparte (`out/flash-libro.svg` y `.json`) sin tocar nada del explorador: sin la bandera, `out/`, `flash_data.json` y `preview.html` salen byte por byte iguales, y `splice.mjs` no cambia el HTML publicado.

```sh
node build.mjs --audit             # sin --libro: fig.js lleva el código vivo que usa libro.mjs
node build.mjs --libro --audit     # debe terminar en «audit passed»
node libro.mjs                     # escribe figuras/destilacion-flash/_sistema-isometrico.qmd del libro (--salida RUTA si el libro está en otra parte)
node libro.mjs --anclas            # solo una página con las anclas, para acomodar los rótulos
node libro.mjs --lamina            # la lámina en inglés, en/figuras/30/flash-system-isometric.svg (con ../lamina-libro.mjs; --lamina RUTA la escribe en otra parte)
```

Necesita Chromium: `CHROME_PATH=/opt/pw-browsers/chromium` en la nube.
