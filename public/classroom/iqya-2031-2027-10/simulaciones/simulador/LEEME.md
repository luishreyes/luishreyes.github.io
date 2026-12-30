# El simulador de operaciones unitarias

Una sola página, `Simulador.html`, con un selector de la operación. En el centro va la planta en tres dimensiones; al lado,
las condiciones, el recorrido y los resultados; y en otra vista, las gráficas, la comparación y «¿Cómo se calcula?».

| Archivo | Qué hace |
|---|---|
| `simulador.js` | La página: el selector, los casos, los controles, la predicción, las gráficas, los rótulos y el cálculo. No sabe de ninguna operación. |
| `estilo.css` | La apariencia. Todo va sobre el azul de la planta: nada de fondos blancos. |
| `figuras.js` | Lo que usan las gráficas y el cálculo (`window.XL`): los números, el dibujo en SVG, KaTeX, las ranuras y su ciclo de vida. |
| `piezas3d.js` | Los materiales, las piezas (tuberías con su líquido en marcha, bridas, válvulas, tanques, motores, la bomba) y el visor con su cámara. |
| `bombeo.js` | La línea completa de bombeo, que comparten Tubería y Bombas. |
| `{operación}/modelo.js` | El modelo, que es el del capítulo del libro. `calcular(estado)` devuelve los resultados. |
| `{operación}/escenas.js` | Los controles, los casos, las escenas con sus gráficas, predicciones, cifras y dictamen, y los pasos del cálculo. Su declaración está en `SIMULADORES.md`, en la raíz del repositorio. |
| `{operación}/planta.js` | La planta en tres dimensiones (una por equipo; si hay varias, `planta-{equipo}.js`). |
| `{operación}/operacion.js` | Lo que une lo anterior. |

## `operacion.js`

```js
export default {
  id, nombre, def,                      // def: el export de escenas.js
  equipos: [{
    id, nombre, planta,                 // planta: el módulo (import * as planta)
    parte | escenas,                    // las escenas del equipo: el id de una parte de def.partes, o una lista de ids; sin nada, todas
    casos,                              // ids de los casos que se ofrecen; sin nada, los de su parte
    fija,                               // { clave: valor } que se pone en el estado al escoger el equipo en la lista
    recorre: { escena: 'control' | null },  // qué control mueve el botón Recorrer; sin nada, el primer deslizador de la escena
    resumen(R, st),                     // los resultados de la derecha: [{ et, t, u, v, d, mas, alerta }]; sin nada, las cifras de la escena
    cifras(escena, R, st, q),           // las tres cifras bajo la planta; sin nada, las de la escena
    tiempo: { … }                       // si el equipo tiene un avance propio (un lote, un ciclo): ver abajo
  }],
  equipoDe(st, escena),                 // si el equipo depende del estado (el tipo de molino): devuelve su id
  rotuloEquipos,                        // el título de la lista de equipos («Equipo» si falta)
  insignia(R, st, q, equipo, escena),   // → ['bien' | 'ojo' | 'mal', texto] sobre la planta, si hace falta
  hojas,                                // las hojas de estilo de la carpeta: ['estilo.css'] si falta; false, ninguna
  figuras: { escena: lista => lista },  // para quitar o cambiar gráficas de una escena
  siempre(dt, api)                      // algo que corre en cada cuadro, aunque no se vea la planta (una simulación dinámica)
}
```

`tiempo: { en(R, p, st), parche?(R, q, st, escena), reloj(R, q, st), momento?, inicial, seg, vuelve?, boton?, repetir?, puede?(R, st), etiqueta? }`
- `en` devuelve el instante `q` para el avance `p` (de 0 a 1). Es lo que recibe la planta.
- `parche` devuelve los cambios del estado con los que se dibujan las gráficas de ese instante.
- `escenas: ['politicas', 'costo']` (opcional) limita el avance a esas escenas; en las demás del mismo equipo el botón mueve un control.

Una simulación en el tiempo que corre con su propio reloj (la planta del ecofiltro) va en `corrida`, y la página pone sus mandos (Correr, Pausar, la velocidad, el avance y Reiniciar) y la hace avanzar: `corrida: { escenas, etiqueta, repetirTexto, velocidades: [{ valor, texto }], anda(st), poner(anda), terminada(), avanzar(dt), fraccion(), irA(f), reloj(st) → [hora, 'de 7 días'], vel(), ponerVel(v), repetir() }`. Los números, el reloj y la planta se repintan unas cuatro veces por segundo; `def.alCambiar` se llama antes de pintar la planta. Con movimiento reducido, la operación calcula la corrida entera.

Si el capítulo del libro cambia con el equipo, va en `capitulo: ['39', 'archivo-del-capitulo.html']` del equipo; si cambia con la escena, en la escena. Sin ellos se usa el de la declaración.

Un control que se recorre una sola vez (el avance de un lote, el calderín que se agota) va en `recorre` como objeto: `recorre: { lote: { clave: 'av', una: true, paso, seg, inverso?, boton?, repetir?, reloj?(R, st), momento?(R, st) } }`. Va del comienzo al fin y se detiene; con `inverso` baja, y el deslizador se dibuja al revés. `reloj` devuelve dos textos y `momento`, una frase.

Una gráfica que quiera marcar el instante que muestra la planta lo pide con `window.Explorador.instante()`, que devuelve el `q` de `en` o `null` si no hay avance.
- `reloj` devuelve `[valor, resto]` («1,2 h», «de 3,4 h»); `momento`, una frase corta con lo que pasa ahí.
- `seg`: cuántos segundos dura el recorrido completo; `vuelve`: empieza otra vez al terminar (un ciclo).

## `planta.js`

```js
export function firma(R, st, escena)      // un texto con lo que cambia la geometría: cuando cambia, la planta se vuelve a armar
export function armar(R, st, escena)      // → A = { G, poner(R, st, q, escena), mover(dt, anda), … }
export const escenas = { escena: foco }   // qué se mira en cada escena
export const focos = { foco: { partes?: [claves], dir: [x, y, z], margen: { x, y }, alto? } }
export function rotulos(foco, R, st, q, A, escena)   // → [{ en: [x, y, z], corre, lado: 'i' | 'd' | 'a' | 'b' | 'v', t, v, clase }]
export const nombres = { parte: (R, st, q, A) => [título, texto] }   // al señalar una pieza
export const irA = { parte: escena }      // al pulsar una pieza
export const leyenda = (R, st, foco, q, escena) => html              // la escala de color, abajo a la derecha
export const alt = '…'
```

- **`armar` hace la geometría una vez; `poner` la acomoda** al resultado (niveles, colores, velocidades, agujas) y se llama en
  cada cambio de un control, así que no crea ni destruye mallas salvo que haga falta. `mover(dt)` corre en cada cuadro.
- Cada grupo que se pueda señalar lleva `userData.parte = 'clave'`. Lo que no debe contar para el encuadre lleva
  `userData.fuera = true`.
- La unidad es libre: la planta mide unas 4 a 8 unidades. El piso está en `y = 0`. El eje `y` va hacia arriba y quien mira
  está hacia `+z`.
- **El modelo manda.** Todo lo que se mueve o cambia de color sale de `R` y de `st`: el nivel, el número de placas, el giro,
  la velocidad. Lo que no va a escala (una velocidad más lenta que la real, una pared engrosada) se dice en el rótulo o en
  el nombre de la pieza.
- **Los rótulos** se acomodan solos para no taparse: basta dar el punto, el lado preferido y cuánto se corre (`corre`, en
  unidades de la planta) para salir del equipo. Entre tres y siete por escena, con el valor en `v` y su unidad. **Van en
  orden de importancia:** en «Planta y gráfica» se ven los cuatro primeros (tres si la planta mide menos de 480 px) y en el
  celular, cinco. Los que llevan `clase: 'mal'`, lo que pasa de un límite, se ven siempre. El que no encuentra un lugar libre
  se esconde.
- El fondo es transparente: se ve el azul de la página. Ningún material grande va blanco puro.

## Cómo se prueba

```bash
node scripts/simulador/ver.mjs bombas/npsh --sal b.png           # una captura (--m, --cfg, --js, --p, --foco, --w, --h, --solo 1)
node scripts/simulador/laminas.mjs bombas --sal l.png            # todas las escenas en una lámina (--m 3d | graficas | comparar)
node scripts/simulador/prueba.mjs bombas                         # números, errores, desbordes, contraste, celular y ecuaciones
node scripts/simulador/miniatura.mjs bombas/instalacion m.jpg    # la foto de una escena, para la tarjeta del aula y el libro
python3 scripts/simulador/vocabulario.py bombas                  # palabras que ya no se usan en la página
```

En la página, `window.SIM` da el estado (`SIM.st`), el resultado (`SIM.R`), la planta (`SIM.A`), el instante (`SIM.q`) y
las órdenes (`SIM.irEscena(id)`, `SIM.mostrar(modo)`, `SIM.poner(p)`, `SIM.foco(k)`, `SIM.api.cambiar(clave, valor)`,
`SIM.api.cargarCfg(id)`).

`prueba.mjs` compara las cifras de cada caso en cada escena con `scripts/simulador/numeros/{op}.json`. Si un número cambia
porque el modelo cambió a propósito, se comprueba contra el capítulo del libro y la referencia se rehace con
`--actualizar 1`. Los modelos son los del libro: si el capítulo cambia una correlación o un dato, cambia aquí también.

**Las gráficas angostas:** en «Planta y gráfica» y en el celular una gráfica puede medir la mitad. La que no quepa mira su ancho
al dibujarse y pone menos rótulos (el croquis de la línea, en `tuberia/escenas.js`, quita un manómetro).

**Arranque limpio:** el simulador abre siempre en el caso del curso. Lo único que recuerda son las preferencias de vista.
