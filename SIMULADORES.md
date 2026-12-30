# Simuladores del aula

Los simuladores, exploradores y manuales del aula (`public/classroom/*/simulaciones/`) se ven y se manejan igual,
sin importar el curso. No llevan la identidad gráfica de ningún curso ni la del portafolio: tienen una apariencia
neutra y común (pedido del profesor, 20 oct 2026). Cada uno sigue siendo un HTML autocontenido que abre en una
pestaña nueva, con su modelo, sus figuras y sus textos; lo que comparten vive en una sola hoja.

Proyecto de Operaciones Unitarias tiene desde 2027-10 otra cosa: una sola página con un selector de la operación y la
planta en tres dimensiones. Ver [El simulador de operaciones unitarias (2027-10)](#el-simulador-de-operaciones-unitarias-2027-10),
al final. Lo que sigue hasta allá vale para los simuladores de 2026-20 y de los demás cursos.

## La hoja común: `public/classroom/simulador.css`

Cada simulador la carga antes de su propio `<style>`:

```html
<link rel="stylesheet" href="/classroom-fonts.css">
<link rel="stylesheet" href="/classroom/vendor/katex/katex.min.css">
<script defer src="/classroom/vendor/katex/katex.min.js"></script>
<link rel="stylesheet" href="/classroom/simulador.css">
<style>
/* solo lo propio de este simulador */
</style>
```

- **Trae** los tokens (`:root`), la cabecera fija con sus indicadores, la barra lateral de controles, las pestañas,
  los paneles y tarjetas, los controles (`.seg`, `.opt`, `.mill`, `.sl`, `.toggle`, `.btnw`), el escenario con sus
  indicadores (`.stage`, `.hud`, `.chip`, `.play`), las gráficas (`svg.ch`, `.legend`, `.readout`), las ecuaciones
  (`.eqs`), las configuraciones (`.cfgnow`, `.cfgs`, `.cfg`), el panel móvil (`.mobile-ctl`) y las piezas que se
  repiten entre simuladores (`.stack`, `.pill`, `.sub`, `.crit`, `.terms`, `.stp`, `.fitrow`, `.cmp`…).
- **El `<style>` de cada simulador** solo trae lo suyo: su figura, sus tablas, sus ajustes de tamaño. No repite
  reglas de la hoja común ni redefine sus tokens. Si algo debe cambiar en todos, se cambia en la hoja.
- **Las figuras generadas** (los bloques entre marcadores `*_CSS_START` / `*_CSS_END` que escriben los `splice.mjs`
  de `scripts/figuras/`) se quedan en el `<style>` de cada simulador.
- El **Explorador de gráficos** de Proyecto de Operaciones Unitarias, el de **Narrativas Visuales** y el **Manual de
  diagramas** son catálogos y un manual, con su propia estructura: no cargan la hoja, pero usan los mismos tokens, las
  mismas letras, la misma paleta en sus gráficas (gris de contexto, azul de foco, ladrillo de negativo) y los mismos
  mínimos de tamaño.

## La apariencia

- **Color.** Tinta casi negra (`--text` #1c1b1a) sobre blanco, grises cálidos (`--n50` a `--n800`) y un azul acero,
  `--accent` #4A6F94, para lo que se toca, lo seleccionado y la curva principal de cada gráfica. Tres colores con un
  solo significado: `--ok` verde (dentro de lo esperado), `--warn` ámbar (advertencia) y `--redline` rojo (por fuera
  de un límite: fugas, criterios incumplidos, la zona prohibida de una curva). Un color de dominio, como el ocre del
  H₂S en el ecofiltro, se usa solo para eso.
- **Letra.** Manrope para leer y JetBrains Mono para cifras y rótulos, autoalojadas (`/classroom-fonts.css`). Nada
  de Typekit ni de Google Fonts.
- **Lienzo.** Papel o blueprint (`data-canvas`), el único valor que se guarda entre visitas.

## La estructura

Referencia: el Explorador de Bernoulli.

1. **Cabecera fija:** el rótulo del curso (`.kick`), el nombre (`h1`), una línea de contexto (`.ctx`) y el estado
   (`.status`: verde, ámbar o rojo, y lleva al diagnóstico). Debajo, hasta seis indicadores (`.kpis`).
2. **Barra lateral a la izquierda** (`.ctl`): abre con «Sistema en pantalla» (`.cfgnow`) cuando el simulador tiene
   configuraciones, y sigue con secciones numeradas (`01`, `02`…). En celular es un panel que sube desde abajo con el
   botón «Controles» (`.mobile-ctl`).
3. **Pestañas numeradas** (`.tabs`), que también se abren con las teclas 1, 2, 3…, y a la derecha papel o blueprint.
4. **Cada pestaña** abre con un título, un rótulo y un párrafo (`.ph`), y sigue con tarjetas (`.card`).
5. **El escenario** (`.stage`) lleva arriba a la izquierda los indicadores del instante (`.hud`) y arriba a la derecha
   los botones de la animación o de la corrida (`.play`: pausa, velocidades, reinicio); debajo, una frase que explica
   lo que se ve (`.caption`).
6. **Las configuraciones** del curso van en su pestaña, como tarjetas, nunca en la barra lateral (ver CLAUDE.md,
   «Un solo sistema y las configuraciones aparte»).

## Los mínimos

- **Contraste:** el acento, el rojo, el verde y el ámbar pasan 4,5:1 sobre blanco; el blanco sobre el acento, también.
- **Letra:** ningún rótulo de la hoja ni del `<style>` de un simulador baja de 10 px. (Las gráficas en SVG escalan con
  su `viewBox`; cuando se dibujan al ancho real de la tarjeta, su letra tampoco baja de 10.)
- **Tamaño de los controles:** al menos 26 px de alto con mouse y 44 px con
  el dedo (`pointer: coarse`, un piso con `!important` en la hoja común); el estado de la cabecera, 36 px.
- **Movimiento:** con `prefers-reduced-motion` no hay animaciones de interfaz, y las corridas arrancan en pausa.
- **Foco visible** en todo lo que se toca.

## Revisarlos

```
node scripts/revisar-simuladores.mjs            # todos
node scripts/revisar-simuladores.mjs Ecofiltro  # uno
```

Levanta un servidor sobre `public/`, abre cada simulador con mouse (1440 px) y con el dedo (390 px) y dice si hay
errores de JavaScript, si algo se sale a lo ancho, si algún control queda por debajo del mínimo, si un `<style>` trae
letra de menos de 10 px, redefine el acento o carga letras de afuera, y si un explorador no carga la hoja común. Se
corre antes de publicar cualquier cambio en un simulador.

## El simulador de operaciones unitarias (2027-10)

Decisión del profesor, 30 dic 2026: los exploradores de operaciones de POU pasan a una sola página, con un selector
de la operación y la planta en tres dimensiones en el centro, y todo va sobre el azul de la planta, sin fondos blancos
(«creo que los fondos podrían ser de color idéntico al del simulador, al de la planta 3D y no blanco»; «Pase todos»).
Reemplaza la imagen de los exploradores del 28 nov 2026. En las nueve operaciones que ya
tenían la versión de 2027-10, los modelos, los casos, las escenas, las predicciones y los pasos del cálculo son los mismos.
La destilación continua y el equilibrio y flash se escribieron de nuevo, con el modelo de los capítulos 33, 29 y 30 del libro.

- **La página:** `public/classroom/iqya-2031-2027-10/simulaciones/Simulador.html`. Cada escena tiene su dirección,
  `Simulador.html#operación/escena` (`#bombas/npsh`).
- **Las operaciones:** `tuberia`, `bombas`, `agitacion`, `molienda`, `filtracion`, `intercambiadores`, `flash`, `continua`,
  `lotes`, `platos` y `ecofiltro`, cada una en su carpeta de `simulaciones/simulador/`, que se carga solo al escogerla.
- **Las direcciones de antes siguen vivas:** los nueve `Explorador_*.html` de 2027-10 son páginas de unas líneas que llevan
  a su operación (`data-lleva="bombas"`), porque el libro, las guías y las presentaciones enlazan a ellas.
- **Los que se quedan aparte:** el Explorador de gráficos y el Manual de diagramas, que no son operaciones. Una operación
  nueva entra solo cuando su tema ya tiene capítulo (decisión del profesor, 28 nov 2026).

Cómo se arma una operación (`operacion.js`, `planta.js`, los rótulos, el avance en el tiempo) está en
[`simulador/LEEME.md`](public/classroom/iqya-2031-2027-10/simulaciones/simulador/LEEME.md). Aquí va la declaración de
`escenas.js`, que es la de los exploradores anteriores. Siguen vigentes el arranque limpio, un solo sistema y los casos
aparte (CLAUDE.md, «Simuladores de POU»), los colores con un solo significado y los mínimos de contraste, de tamaño
de los controles, de movimiento y de foco.

### La pantalla

En el computador, todo cabe en una pantalla sin desplazar la página, a 1440 × 900 y a 1366 × 768. Arriba, el nombre, el
capítulo del libro, «¿Cómo se calcula?» y las once operaciones. A la izquierda, el equipo (si la operación tiene varios), los
casos y la predicción. En el centro, el título de la escena y su pregunta de diseño, cuatro vistas (Planta 3D, Planta y
gráfica, Gráfica y Comparación), los botones de las escenas, tres cifras y el dictamen en una línea. A la derecha, el
control que se recorre con su botón «Recorrer», las condiciones, los resultados y los botones para comparar con otro estado.

En el celular (y en cualquier pantalla de menos de 1100 px de ancho) la página es una columna: la planta primero, y después
las cifras, los controles, los resultados, el equipo, los casos y la predicción.

La letra es la Dax del curso, con Archivo de respaldo. KaTeX y three.js salen de `/classroom/vendor/`.

### Los archivos comunes

| Archivo de `simulaciones/simulador/` | Qué trae |
|---|---|
| `simulador.js` y `estilo.css` | La página y su apariencia: el azul de la planta, el amarillo para lo escogido y la acción principal, y el rojo claro solo para lo que pasa de un límite. |
| `figuras.js` | Lo que usan las gráficas y el cálculo (`window.XL`): los números, el dibujo en SVG con la paleta sobre azul, KaTeX, las ranuras de las figuras y su ciclo de vida. |
| `piezas3d.js` y `bombeo.js` | Las piezas de las plantas y el visor; la línea de bombeo que comparten Tubería y Bombas. |

Un cambio en ellos vale para las once operaciones, así que después se prueban las once.

### Una operación nueva

1. El modelo en `{op}/modelo.js`, sin una línea que toque la página, con los números del capítulo del libro.
2. `{op}/escenas.js`, con la declaración de abajo.
3. La planta en `{op}/planta.js` y lo que la une en `{op}/operacion.js` (ver `LEEME.md`).
4. Su línea en la lista `OPS` de `simulador.js` y su miniatura con `node scripts/simulador/miniatura.mjs {op}/{escena} salida.jpg`.
5. Su entrada en los datos del curso (`pou-2027-10.ts`), con la dirección `Simulador.html#{op}`.
6. Las pruebas de «La verificación».

### La declaración

`{op}/escenas.js` exporta la declaración. Una mínima, con una escena y una figura en SVG:

```js
import M from './modelo.js';
let def; const XL = Object.create(window.XL); XL.explorador = d => { def = d; };
(function () {
  var D = XL.dib, C = D.C, num = XL.num, un = XL.un, kn = XL.kn;
  var S = {};   // lo que la figura guarda entre montar y poner

  XL.explorador({
    id: 'bombas',                                    // para las preferencias de vista
    capitulo: ['11', 'bombas.html'],                 // el botón «Capítulo 11 del libro»
    modelo: { caso: M.CASO, calcular: M.calcular },
    controles: {
      Q: { etiqueta: 'Caudal', min: 5, max: 60, paso: 0.5, decimales: 1, unidad: 'm³/h' },
      imp: { etiqueta: 'Impulsor', tipo: 'opciones', opciones: [{ valor: 0.2, texto: '200 mm' }, { valor: 0.25, texto: '250 mm' }] }
    },
    configuraciones: [
      { id: 'caso', ceja: 'Ejemplo 11.2 del libro', titulo: 'El caso del libro', cambios: {},
        fija: 'La línea de agua de servicios a 30 m³/h.', resultado: function (r) { return un(r.H, 1, 'm') + ' de cabeza.'; } }
    ],
    partes: [{ titulo: 'La bomba', escenas: [{
      id: 'punto', titulo: 'El punto de operación', corto: 'Punto',
      pregunta: '¿Dónde se cruzan la curva de la bomba y la del sistema?',
      controles: ['Q'], mas: ['imp'], datos: ['Q'],
      kpis: function (r) { return [
        { etiqueta: 'Cabeza', valor: num(r.H, 1), unidad: 'm', nota: 'a ' + un(r.s.Q, 1, 'm³/h') },
        { etiqueta: 'Eficiencia', valor: num(100 * r.eta, 0), unidad: '%' },
        { etiqueta: 'Potencia', valor: num(r.P, 2), unidad: 'kW', alerta: r.P > r.motor } ]; },
      veredicto: function (r) { return { alerta: r.P > r.motor, html: 'La bomba entrega <b>' + un(r.H, 1, 'm') + '</b> a ese caudal.' }; },
      figuras: [{
        titulo: 'Las dos curvas', tipo: 'svg', vista: [400, 400],
        alt: 'La curva de la bomba y la curva del sistema contra el caudal, con el punto donde se cruzan.',
        montar: function (g) { S.p = D.el('circle', { r: 7, fill: C.amarillo, stroke: C.tinta }, g); },
        poner: function (r) { D.attrs(S.p, { cx: 40 + 5 * r.s.Q, cy: 360 - 6 * r.H }); }
      }],
      calculo: function (r) { return {
        intro: 'El punto de operación es donde la bomba da la cabeza que pide el sistema.',
        pasos: [{ titulo: 'La curva del sistema', texto: 'La cabeza que pide la línea crece con el cuadrado del caudal.',
          ec: 'H = \\Delta z + k\\,Q^2', num: 'H = 12 + ' + kn(r.k, 4) + ' \\times ' + kn(r.s.Q, 1) + '^2 = ' + kn(r.H, 1) + '\\ \\mathrm{m}',
          fuente: 'Las pérdidas de la línea salen del ejemplo 11.4.', libro: ['bombas.html#exm-punto', 'Libro, ejemplo 11.4'] }],
        libro: [['bombas.html#sec-bombas-curva-sistema', 'Sección 11.6, La curva del sistema y el punto de operación']] }; }
    }] }]
  });
})();
export default def;
```

| Clave | Qué es |
|---|---|
| `id` | El nombre corto con que se guardan las preferencias de vista (`XL.pref`). |
| `capitulo` | `[número, archivo]` del capítulo que abre el botón de arriba. Si cambia con el equipo, va también en el equipo (`operacion.js`), y si cambia con la escena, en la escena: gana la escena, después el equipo y después la declaración. Las rutas del libro se escriben sin el dominio (`filtracion.html#exm-fil-winter`). |
| `modelo` | `{ caso, calcular(estado), ajustar(estado, clave) }`. `caso` es el estado del caso del curso y `calcular` devuelve el resultado `r` que reciben todas las funciones. `ajustar`, opcional, corre después de cada cambio y es lo único que puede tocar otra clave: lo físicamente necesario de la misma magnitud, como recortar una temperatura al rango del fluido nuevo. |
| `controles` | Un objeto con un control por clave del estado (ver «Los controles»). |
| `configuraciones` | Los casos de la izquierda; el primero es el del curso (ver «Los casos»). |
| `partes` | `[{ id, titulo, escenas: [escena, …], caso, claves }, …]`. Cada equipo de `operacion.js` toma las escenas de una parte. `id`, `caso` y `claves` son opcionales (ver «Los casos»). |
| `conserva` | Opcional: las claves del estado que todos los casos conservan del estudiante al cargarse (`['fluido']`), salvo que el caso las cambie o declare su propio `conserva`. |
| `preferencias` | Opcional: las preferencias de vista, `[{ clave, etiqueta, opciones: [valor | { valor, texto }], inicial }]` (`{ clave: 'unidades', etiqueta: 'Unidades', opciones: [{ valor: 'si', texto: 'm³/h · m' }, { valor: 'us', texto: 'gpm · pie' }] }`). Se recuerdan entre visitas con `XL.pref`, nunca entran al modelo y se leen con `XL.preferencia(clave)` o `X.preferencia(clave)`. Al cambiar una, la página vuelve a pintar los controles, los números, la predicción y las figuras (con `'fijo'`), sin tocar el estado. |
| `alPreferencia(clave, valor)` | Opcional: corre al cambiar una preferencia, antes de volver a pintar. |
| `alCambiar(r, estado)` | Opcional: corre después de cada cálculo. |
| `limpiar` | Opcional: los prefijos de `localStorage` que dejaron las versiones anteriores y que la página borra (`['pou-bombas:']`). |

### Los controles

Cada control cambia solo su clave. Hay tres tipos:

| Clave | Deslizador (sin `tipo`) | `tipo: 'opciones'` | `tipo: 'contador'` |
|---|---|---|---|
| `etiqueta` | sí | sí | sí |
| `min`, `max` | sí (un número, o una función del estado) | | sí |
| `paso` | sí | | opcional (1) |
| `decimales`, `unidad` | sí | | opcional |
| `opciones` | | `['K 250', 'EKS']` o `[{ valor, texto }, …]`; el valor puede ser número, texto o booleano | |
| `menos`, `mas` | | | lo que dicen los botones a un lector de pantalla («Una placa menos») |
| `salida(v)` | | | el texto a la derecha de la etiqueta (el área de las placas, por ejemplo) |
| `valor(v, r)` | | | opcional: lo que se lee entre los botones, si no es el número que se guarda (la etapa de la alimentación guarda lo que se corre de la que conviene) |
| `formato(v)` | opcional | opcional | opcional: el texto del valor y de «caso: …» |
| `nota` | opcional: una nota corta bajo el control («ilustrativa», «la del florentino») | opcional | opcional |
| `columnas` | | opcional: 2 o 3; las opciones van en una rejilla en vez de una fila, y la última ocupa lo que sobra de su fila | |
| `ver(estado)` | opcional | opcional | opcional: el control solo se muestra cuando devuelve verdadero (el U dado solo cuando U es un dato) |

Al lado de un control que cambió, la página pone el botón «caso: …», que lo devuelve al valor del caso en pantalla. El
primer deslizador de `controles` es el que mueve «Recorrer», arriba a la derecha, salvo que `operacion.js` diga otro; los
demás van debajo, y los de `mas`, dentro de «Más ajustes», que se esconde cuando `ver` no le deja ninguno.

### Los casos

En la declaración se llaman `configuraciones`; la página los muestra como «Casos», a la izquierda.

`{ id, ceja, titulo, cambios, fija, conserva, parte, escena }`. `cambios` son las claves que cambia sobre el caso del curso;
`ceja` dice de dónde sale («Ejemplo 11.2 del libro») y `fija`, en una frase, qué fija: es lo que se lee cuando está
escogido. Al cargar uno, el estado vuelve al caso con esos cambios. Si después el estudiante mueve un control, el caso queda
«con cambios» y aparece el botón para volver. (`resultado` y `alerta`, que algunos traen de los exploradores anteriores, ya
no se muestran.)

- `conserva`, opcional: las claves que el caso conserva del estado del estudiante (el líquido, por ejemplo), en lugar de las
  de la declaración; `[]` no conserva nada. Lo que pone en `cambios` gana, y entonces su `fija` lo dice.
- `escena`, opcional: el `id` de la escena que abre al cargarse. `parte`, opcional: el `id` de una parte; el caso se ofrece
  con el equipo de esa parte y, si el estudiante está en otra, la página abre en la primera escena de la suya.
- Un caso por parte: cuando las partes son equipos distintos, cada una puede declarar `caso`, el `id` del que es su caso, y
  `claves`, las del estado que mueven sus controles (una lista o una función de la clave). «Con cambios» mira solo esas
  claves y volver al caso devuelve solo esas, así que un equipo conserva lo que el estudiante dejó en el otro.

### Las escenas

| Clave | Qué es |
|---|---|
| `id` | El nombre de la escena en la dirección (`#filtracion/reposo`). |
| `titulo`, `corto` | El título, sobre la planta, y el corto del botón de la escena. |
| `pregunta` | La pregunta de diseño que la escena responde, en una línea. |
| `controles`, `mas`, `datos` | Las claves de los controles a la vista, de los de «Más ajustes» y de «Sus datos», al lado del cálculo. |
| `capitulo` | Opcional: `[número, archivo]`, si el capítulo de la escena no es el de la operación. |
| `info(r)` | Opcional: una nota bajo los controles con lo que llega de una escena anterior; un `<button type="button" data-ir="enfriado">` lleva a esa escena. |
| `kpis(r)` | Las tres cifras bajo la planta: `[{ etiqueta, valor, unidad, nota, alerta }]`. `valor` va ya formateado (`XL.num`); `alerta` lo pinta en rojo. |
| `veredicto(r)` | `{ alerta, html }`: una línea que dice qué significa lo que se ve; la cifra que importa en `<b>`. |
| `prediccion` | La tarjeta para predecir (ver abajo). Opcional. |
| `figuras` | Una o dos gráficas (ver «Las gráficas»); la primera es la que acompaña a la planta en «Planta y gráfica». |
| `calculo(r)` | Los pasos de «¿Cómo se calcula?» (ver abajo). |

Las teclas 1 a 9 abren las escenas del equipo en pantalla.

### Las gráficas

En la declaración se llaman `figuras`; la planta va aparte, en `planta.js`. Cada figura declara su tipo y las funciones de su ciclo de vida. La página le crea el cuerpo (un `<svg>`, un
`<canvas>`, un `<div>`), la monta la primera vez que su escena se abre y la anima solo mientras está a la vista.

| Clave | Qué es |
|---|---|
| `titulo` | El rótulo de la cabecera de la figura. |
| `tipo` | `'svg'` (por defecto), `'canvas'` o `'html'`. |
| `alt` | La descripción para un lector de pantalla: qué se ve y qué cambia. Obligatoria. |
| `ancha` | La figura grande de la escena (más ancha que la otra). `peso`, opcional, da otra proporción. |
| `vista` | `[ancho, alto]` en las unidades del dibujo: el `viewBox` del SVG, o las unidades del lienzo. Da también la proporción en el celular. |
| `repetir(r)`, `repetirTexto` | Si la figura tiene una animación que se puede volver a ver, el botón de la cabecera («Repetir el reposo») la llama. Con movimiento reducido el botón no aparece. |
| `repetirReducido` | `true` deja el botón de repetir con movimiento reducido, cuando repetir da otra cosa y no solo la animación («Otra muestra»). |
| `pausa`, `velocidades`, `velocidad` | Para una figura que se anima sola: `pausa: true` pone en su cabecera el botón de pausar y seguir; `velocidades: [0.5, 1, 3]`, los botones de la velocidad (un número multiplica el tiempo; `{ valor, texto }` lleva otro rótulo y deja el tiempo como está, para que la figura lo interprete); `velocidad`, la de arranque (1 si está en la lista). En pausa, `cuadro` llega con `dt = 0` (la figura no se mueve, pero puede volver a dibujarse, por ejemplo si se acerca); con otra velocidad, `dt` llega multiplicado. Con movimiento reducido no aparecen. |
| `proporcionCel`, `altoCel` | La forma de la figura en el celular, `[ancho, alto]`, o su alto fijo en px, cuando no debe ser la de `vista` (una barra angosta y alta en el computador, por ejemplo). |
| `liberar` | `true` desmonta la figura cada vez que el estudiante sale de su escena. |

El ciclo de vida, igual para todos los tipos:

| Función | Cuándo corre |
|---|---|
| `montar(cuerpo, X)` | Una vez, la primera vez que la escena se abre. Dibuja lo fijo y guarda los elementos que va a mover. |
| `poner(r, modo, X)` | Con cada resultado del modelo mientras la escena está en pantalla. `modo` es `'entrar'` (la escena se acaba de abrir: puede arrancar su animación de entrada), `'cambio'` (el estudiante movió algo: puede animar el paso) o `'fijo'` (solo hay que volver a dibujar, como al cambiar de tamaño). Las escenas que no están en pantalla no reciben `poner`; al abrirse, reciben `'entrar'` con el estado de ese momento. |
| `cuadro(dt, r, X)` | Cada cuadro de animación mientras la figura está activa, con `dt` en segundos (a lo sumo 0,05). |
| `pausar(X)`, `reanudar(X)` | Cuando la figura deja de estar activa y cuando vuelve: otra escena, la pestaña oculta, «¿Cómo se calcula?» abierto, otra vista de la ranura o, en el celular, la figura fuera de la pantalla. Mientras está en pausa no recibe cuadros. |
| `redimensionar(ancho, alto, X)` | Canvas: cuando cambia el tamaño del recuadro (después viene un `poner` con `'fijo'`). |
| `desmontar(X)` | Al salir de la escena si la figura declara `liberar`, y al cerrar la página. La figura suelta lo suyo; la próxima vez se monta otra vez. |

`X` es el contexto de la figura: `X.reducido()` (movimiento reducido: la figura no se mueve y va derecho al estado
final), `X.R()` y `X.estado()`, `X.pausada()` y `X.velocidad()` (la pausa y la velocidad que escogió el estudiante),
`X.preferencia(clave)`, `X.leyenda(html, lado)` (lienzos: un recuadro arriba a la izquierda, o abajo
con `'abajo'`; en un celular de menos de 600 px se esconde, así que el `alt` de la figura
dice lo que significan sus colores; sin `html` se quita; sus piezas, `XL.gradiente([colores])` y
`XL.muestra(color)`, con el texto en `<em>`) y lo propio de cada tipo. `X.app` es la interfaz de la página:
`X.app.repintar()` vuelve a pintar los números, el veredicto y el cálculo sin cambiar el estado, para lo que llega de la
figura (una medición del trazador, por ejemplo). El título de la cabecera admite un símbolo con su caja (`XL.nt('t₉₅')`). Todas las funciones corren con la figura como `this`, así
que pueden guardar ahí lo suyo, o en un objeto de la escena si las dos figuras comparten estado. La página monta todas
las figuras sincrónicas de la escena antes del primer `poner`, en orden, así que una figura puede mover elementos que
montó la otra (en Filtración, el avance del filtrado llena las placas de una figura y la barra de la carga de la otra).

Lo que una figura no hace: tener su propio `requestAnimationFrame`, escuchar `resize`, `visibilitychange` o
`IntersectionObserver`, guardar en `localStorage`, ni poner en su
cabecera botones de pausa, de velocidad o de unidades. Todo eso lo hace la página.

#### `tipo: 'svg'`, un dibujo propio

La página crea el `<svg>` con su `viewBox` (`vista`, por defecto 400 × 400) y lo pasa a `montar`. Las letras se dibujan
con las clases de la hoja (`f-t` para los rótulos de eje, `f-ts` para las notas, `f-v` para las lecturas, `f-vg` para
la lectura grande, `f-tag` para los rótulos de instrumentos) y los colores con `XL.dib.C`, la paleta sobre
azul. `XL.dib` trae lo que se repite: `el` (crea un elemento SVG), `texto`, `attrs`, `mezcla`, `entre`, `azar` (con
semilla), `suave`, `flecha`, `burbuja` (un instrumento ISA), `valvula` y `tangentes` (para una lupa). El dibujo cabe en
su vista y se ve a una escala entre 0,9 y 1,05 en el computador, así que las letras de la hoja quedan en 13 px o más en pantalla.

#### `tipo: 'canvas'`, un lienzo

La página crea el `<canvas>`, lo mide con la densidad de la pantalla y lo vuelve a medir cuando cambia el recuadro.
Con `vista: [ancho, alto]` la figura dibuja en esas unidades, centradas y a escala, como en un `viewBox` (es lo que
conviene para una simulación que ya corre en un lienzo de tamaño fijo, como la de molienda de 900 × 490); sin `vista`,
dibuja en píxeles CSS del recuadro, y `proporcion: [4, 3]` da la forma en el celular. `X.ctx` es el contexto 2D, ya
escalado; `X.ancho` y `X.alto`, las unidades; `X.limpiar()` borra el lienzo entero, márgenes incluidos. Las letras se
escriben con `X.fuente(15, 600)` (la fuente completa para `ctx.font`, con la letra de la página) o `X.letra(15)` (el
tamaño en unidades del lienzo): dan el tamaño pedido salvo que en pantalla quede por debajo de 13 px, y entonces el que
da 13 px. Cada vez que el lienzo se vuelve a montar, la página lo mide de nuevo.

```js
var CORTE = {
  titulo: 'El molino en corte', ancha: true, tipo: 'canvas', vista: [900, 490],
  alt: 'El molino de bolas en corte, con la carga que sube con los levantadores y cae en cascada.',
  montar: function (cv, X) { this.sim = new MillAnim(); },                       // la simulación de siempre, sin su propio reloj
  poner: function (r, modo, X) { this.sim.configurar(r); this.dibujar(X); },
  cuadro: function (dt, r, X) { if (!X.reducido()) this.sim.paso(dt); this.dibujar(X); },
  dibujar: function (X) { X.limpiar(); this.sim.dibujar(X.ctx, X.ancho, X.alto); }
};
```

#### `tipo: 'html'`, un bloque de HTML

Para una tabla, un catálogo de gráficas o una tarjeta: `montar(div, X)` recibe un `<div>` con desplazamiento propio.

#### Las vistas de una figura

Cuando una figura tiene dos maneras de verse (el perfil y la tabla, por ejemplo), se declara una ranura con `vistas`, y la cabecera lleva los botones para escoger. Cada vista es una figura completa,
con su `etiqueta`, su tipo y su ciclo de vida, y hereda de la ranura el `titulo` y el `alt` que no declare. Solo la
vista escogida está montada y activa; la otra queda en pausa (o se desmonta, si declara `liberar`).

```js
{ titulo: 'La mezcla', alt: 'El tiempo de mezcla.', vistas: [
  { etiqueta: 'Sondas', tipo: 'canvas', vista: [560, 420], montar: …, poner: …, cuadro: … },
  { etiqueta: 'Curva', tipo: 'svg', montar: …, poner: … }
] }
```

### La predicción

```js
prediccion: {
  base: { reposo: 8 }, llevar: { reposo: 16 },
  pregunta: function (rb) { return 'Con 8 h de reposo se purga el ' + XL.pct(rb.eta) + ' del agua libre. Si el reposo dura 16 h, ¿cuánto se purga?'; },
  opciones: ['El doble', 'Más, pero menos del doble', 'Lo mismo'],
  instruccion: 'Lleve las horas de reposo a 16 y mire el número del centro.',
  cumple: function (estado) { return Math.abs(estado.reposo - 16) < 0.001; },
  correcta: function (rn, rb) { var q = rn.eta / rb.eta; return q > 1.97 ? 0 : q < 1.03 ? 2 : 1; },
  explica: function (rn, rb) { return 'Con 16 h cada gota baja el doble…'; }
}
```

`rb` es el resultado con el estado del estudiante y los cambios de `base`; `rn`, con los de `llevar` (si los cambios no
cambian nada, es el resultado en pantalla, sin calcular otra vez). La respuesta correcta sale del modelo (`correcta`
devuelve el número de la opción), nunca se escribe a mano, y `explica` usa los números de los dos resultados; `rn` y
`correcta` se calculan solo al revelar. Si la pregunta depende del estado (el vapor en lugar de un líquido, por ejemplo),
`prediccion` es una función `(estado, r)` que devuelve la tarjeta, o nada para no mostrarla; cuando el estado cambia de
pregunta, la tarjeta vuelve a empezar. Si la función arma el objeto cada vez, el objeto lleva un `id`. El estudiante escoge una opción, la tarjeta le pide mover el control (o «Llevarlo ahí»
lo hace por él) y, cuando el estado cumple, se revela. No hay puntaje y no se guarda nada. Hasta cuatro opciones.

### «¿Cómo se calcula?»

```js
calculo: function (r) { return {
  intro: 'Lo que el cálculo de la escena responde, en dos frases.',
  pasos: [
    { titulo: 'La gota de corte',
      texto: 'Lo que dice el paso, en prosa, con la voz del libro y sin copiarlo.',
      ec: 'd_c = \\left(\\frac{18\\,\\mu\\,H}{g\\,\\Delta\\rho\\,t_r}\\right)^{1/2}',
      num: 'd_c = … = ' + XL.kn(r.dc * 1e6, 2) + '\\ \\mathrm{\\mu m}',
      res: 'Una frase con el resultado, si hace falta.',
      fuente: 'De dónde sale cada dato que no es del estudiante.',
      libro: ['sedimentacion-y-decantacion.html#eq-sed-arrastre', 'Libro, ecuación 17.14'] }
  ],
  libro: [['filtracion.html#exm-fil-winter', 'Ejemplo 18.5, la winterización del aceite']]
}; }
```

- `ec` es la ecuación en LaTeX; `num`, la misma con los números en pantalla, en renglones separados con `\\`. Los
  números van con `XL.kn` (coma decimal y espacio de miles para KaTeX) y `XL.kc` (notación científica; el cero es 0 y
  lo que no es un número sale «sin dato»). En el celular, la página parte la ecuación que no cabe: primero en sus
  separadores (`\\`, `\qquad`, `\quad` y `\Rightarrow`), después antes de un «=», ≥, ≤ o ≈ y, si todavía no cabe, antes
  de un + o un −, siempre fuera de llaves, paréntesis, `\left…\right` y `\begin…\end` (un `cases` queda entero). Lo
  que aun así no cabe se encoge hasta el 82 %, y solo entonces su recuadro se desliza de lado. Una fracción ancha no se
  parte: si su denominador es largo, conviene escribir el número en dos renglones.
- El cálculo se abre con todos sus pasos y, al final, la lista «En el libro» con los enlaces de `libro`.
- Cada paso con una ecuación lleva su `libro`, el ancla de la ecuación, la sección o el ejemplo en el libro en línea,
  y su `fuente` cuando el dato no es del estudiante. La ecuación y los números deben ser los del libro; lo que el libro
  no trae se marca como del simulador.

### La redacción

- Español con tildes y trato de usted. Nada de rayas para incisos, ni «de X a Y», ni «no solo… sino».
- Los títulos (de la escena, de la gráfica, del caso, del paso) nombran el tema con un sustantivo o una frase
  nominal corta («El reposo», «La gota de corte», «Sin reposo»), nunca la conclusión. La pregunta de la escena es una
  pregunta de diseño, y la respuesta va en los números y en el veredicto.
- Ningún párrafo empieza con un rótulo en negrita; la negrita queda para la cifra que importa en el veredicto.
- Los rótulos de los números y las cabeceras de las figuras van en versalitas: un símbolo o una unidad que no debe pasar
  a mayúsculas (t₉₅, ρ, σ, µm, r/min) va con `XL.nt('t₉₅')`.
- El veredicto es una sola línea que dice qué significa lo que se ve, con el número; el texto de los pasos es prosa con
  la voz del profesor. No se copia texto del libro al sitio: se escribe de nuevo y se remite a su sección.
- Velocidad de giro en r/min, miles con espacio (14 264), coma decimal, «estado estacionario» y «cantidad de
  movimiento», como en el libro.
- Los colores tienen un solo significado: rojo solo para lo que pasa de un límite (`alerta` en un número, en un
  veredicto o en un rótulo de la planta), amarillo para lo escogido y la acción principal.

### Las herramientas de `figuras.js`

| Nombre | Qué hace |
|---|---|
| `XL.num(x, d)`, `XL.un(x, d, u)`, `XL.pct(f, d)` | Números con coma decimal, espacio de miles desde 10 000 y signo menos tipográfico; con unidad; en porcentaje. |
| `XL.kn(x, d)`, `XL.kc(x, d)`, `XL.hc(x, d)` | El número para KaTeX; en notación científica para KaTeX; en notación científica para HTML. El cero es 0 y lo que no es un número, «sin dato» (en KaTeX, como texto). |
| `XL.nt(texto)` | Un símbolo o una unidad que conserva su caja dentro de un rótulo en versalitas. |
| `XL.gradiente([colores])`, `XL.muestra(color)` | Las piezas de una leyenda (`X.leyenda`): una franja de color y una muestra. |
| `XL.preferencia(clave)`, `XL.celular()` | El valor de una preferencia de vista; si la pantalla es la del celular. |
| `XL.K(tex)`, `XL.Ki(tex)`, `XL.enlace(ruta, texto)` | KaTeX en bloque y en línea; un enlace al libro en línea que abre en otra pestaña. |
| `XL.ico(id)`, `XL.simbolos({ id: '<path …/>' })` | Un ícono Lucide del sprite; agrega íconos al sprite. |
| `XL.dib` | Las piezas de dibujo en SVG y la paleta `XL.dib.C` (ver `tipo: 'svg'`). |
| `XL.pref(clave[, valor])` | Una preferencia de vista que se recuerda entre visitas. Nunca un valor del modelo: el simulador arranca siempre en el caso. |
| `XL.reducido()` | Si el estudiante pidió movimiento reducido. |

### La verificación

```bash
node scripts/simulador/prueba.mjs bombas                    # una operación: 1 a 5 min
node scripts/simulador/laminas.mjs bombas --sal l.png       # todas sus escenas en una lámina (--m 3d | ambas | graficas | comparar)
node scripts/simulador/ver.mjs bombas/npsh --sal b.png      # una captura (--w 390 --h 844 para el celular)
node scripts/simulador/vocabulario.py bombas                # palabras que ya no se usan en la página
node scripts/revisar-simuladores.mjs                        # todos los simuladores del aula, con las páginas que llevan al nuevo
```

`prueba.mjs` recorre cada caso en cada escena y compara los números en pantalla con `scripts/simulador/numeros/{op}.json`, que
salió de los exploradores comprobados contra el libro; revisa además que no haya errores, desbordes, textos con poco contraste
ni ecuaciones cortadas en el celular, y que la planta no pase de 600 000 triángulos, 40 ms al cambiar un control y 12 ms por
cuadro. Si un número cambia porque el modelo cambió a propósito, se comprueba contra el libro y la referencia se rehace con
`--actualizar 1`. Después se miran las láminas, una por una: nada encima de otra cosa y nada cortado.

### Los marcadores de las figuras isométricas

Los `splice.mjs` de `scripts/figuras/*/` reemplazan lo que hay entre dos marcadores. Solo escriben en los
exploradores de 2026-20; el simulador de 2027-10 dibuja sus plantas en tres dimensiones, y las vistas del libro salen de los
`libro.mjs` de las mismas carpetas:

| Script | Marcadores | Escribe en (por defecto) | Ruta como argumento | Archivos aparte |
|---|---|---|---|---|
| `filtro-prensa/splice.mjs` | `/*FPRESS_CSS_START*/`, `<!--FPRESS_SVG_START-->`, `/*FPRESS_JS_START*/` (y sus `_END`) | `iqya-2031-2026-20/simulaciones/Explorador_Filtracion.html` | sí | |
| `filtro-tambor/splice.mjs` | `FDRUM_CSS`, `FDRUM_SVG`, `FDRUM_JS` | el mismo | sí | |
| `flash/splice.mjs` | `FLASH_CSS`, `FLASH_SVG`, `FLASH_JS` | `iqya-2031-2026-20/simulaciones/Explorador_Equilibrio_Flash.html` | sí | |
| `alambique/splice.mjs` | `STILL_CSS`, `STILL_SVG`, `STILL_JS` | `iqya-2031-2026-20/simulaciones/Explorador_Destilacion_por_Lotes.html` | sí | `fig/alambique/columna.svg`, junto a la página que recibe |
| `ecofiltro/splice.mjs` | `ECO_CSS`, `ECO_SVG`, `ECO_JS` | `iqya-2031-2026-20/simulaciones/Explorador_Ecofiltro.html` | sí | |
| `bomba/splice.mjs` | `/*PBFIG_START*/`, `/*PBFIG_CSS_START*/` (y sus `_END`) | `iqya-2031-2026-20/simulaciones/Explorador_Bombas_Centrifugas.html` | sí, y la carpeta de los SVG | `fig/bomba/bomba-inundada.svg` y `bomba-elevacion.svg`, junto a la página que recibe |
| `intercambiador/splice.mjs` | `HXFIG`, `HXFIG_CSS`, `PLFIG`, `PLFIG_CSS`, `DPFIG`, `DPFIG_CSS`, `ACFIG`, `ACFIG_CSS` | `iqya-2031-2026-20/simulaciones/Explorador_Intercambiadores.html` | sí, y la carpeta de los SVG | `fig/intercambiador/` junto a la página que recibe (`tc-*.svg`, `placas.svg`, `doble.svg`, `aero-par.svg`, `aero-impar.svg`) |
| `molienda/splice.mjs` | `MLFIG`, `MLFIG_CSS` | `iqya-2031-2026-20/simulaciones/Explorador_Molienda.html` | sí, y la carpeta de los SVG | `fig/molienda/` junto a la página que recibe (`molino-*.svg` y un `tamiz-N.svg` por cada número de tamices) |

Los marcadores `_CSS` y `_JS` son comentarios de CSS y de JavaScript (`/*X_START*/ … /*X_END*/`); los `_SVG`, comentarios
de HTML (`<!--X_SVG_START--> … <!--X_SVG_END-->`). Los de bombas, intercambiadores y molienda no tienen `_SVG`: sus SVG
van en archivos aparte, en `simulaciones/fig/{equipo}/`, y la página los pide cuando hacen falta.

`scripts/revisar-simuladores.mjs` quita los bloques `*_CSS_START … *_CSS_END` antes de revisar el `<style>` propio: el CSS
generado no cuenta para los mínimos.
