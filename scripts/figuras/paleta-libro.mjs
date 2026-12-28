// La paleta de las figuras isométricas del libro de operaciones unitarias.
//
// La única fuente de los colores es la sección `isometricas` de libro/estilo/paleta.json, en el repositorio del
// libro (../libro-operaciones-unitarias, al lado de este). Aquí se lee esa paleta y se aplica a las vistas del
// libro: cada clase de material de cada figura (tl-ss, pb-cast, ml-conc…) toma los tonos de un material de la
// paleta, así el mismo material sale del mismo color en todos los capítulos. Los simuladores no cambian: esto
// solo toca lo que va al libro (las vistas .qmd, estilo/anatomia.css y estilo/anatomia-molienda.css).
//
//   import { aplicarPaleta, cssAnatomia, cssMolienda } from '../paleta-libro.mjs';   // en cada libro.mjs
//
//   node paleta-libro.mjs                 vuelve a pintar las vistas del libro y los dos CSS, sin rehacer los
//                                         dibujos (los rótulos y la geometría quedan como están)
//   node paleta-libro.mjs --revisar       solo dice qué colores de las vistas no están en paleta.json
//   node paleta-libro.mjs --libro RUTA    si el libro está en otra parte (también LIBRO_OU=RUTA)
//
// Si se cambia un color en paleta.json, basta con correr este script. La vista inglesa del separador
// (en/figuras/02/v102.svg) lleva los colores resueltos: esa se rehace con separador-v102/libro.mjs.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const argv = process.argv;
const argDe = (k) => { const i = argv.indexOf(k); return i > 0 ? argv[i + 1] : undefined; };
export const LIBRO = resolve(argDe('--libro') || process.env.LIBRO_OU || join(AQUI, '../../../libro-operaciones-unitarias/libro'));
export const RUTA_PALETA = join(LIBRO, 'estilo/paleta.json');

/* ── la paleta ─────────────────────────────────────────────────────────────────────────────────────────── */

const HEX = /^#[0-9A-Fa-f]{6}$/;
let CRUDO = null;
export function paleta() {
  if (!CRUDO) {
    if (!existsSync(RUTA_PALETA)) throw new Error(`paleta: no encuentro ${RUTA_PALETA} (¿está el repositorio del libro al lado de este?)`);
    CRUDO = JSON.parse(readFileSync(RUTA_PALETA, 'utf8'));
  }
  return CRUDO;
}

// Como color() de herramientas/paleta.mjs del libro: un hex se queda, «agua.relleno» va a materiales y «tinta», a base.
function colorBase(ref) {
  const P = paleta();
  if (HEX.test(ref)) return ref.toUpperCase();
  const [a, b] = ref.split('.');
  if (b !== undefined) { const m = P.materiales[a]; if (m && HEX.test(m[b] || '')) return m[b].toUpperCase(); }
  else if (HEX.test(P.base[a] || '')) return P.base[a].toUpperCase();
  throw new Error(`paleta: «${ref}» no es un color de paleta.json`);
}

// Un tono por su nombre: «acero.cara», «agua.sombras.0», «hueco.oscuro» van a la sección isometricas; lo demás, como
// colorBase («solido.oscuro» es el tono oscuro del material sólido de materiales; «azul», el de base).
export function tono(ref) {
  if (HEX.test(ref)) return ref.toUpperCase();
  const [a, b, c] = ref.split('.');
  const iso = paleta().isometricas[a];
  if (iso && typeof iso === 'object' && b !== undefined && b in iso) {
    const v = Array.isArray(iso[b]) ? iso[b][Number(c)] : iso[b];
    if (v === undefined) throw new Error(`paleta: «${ref}» no existe`);
    return colorBase(v);
  }
  return colorBase(ref);
}

// Los tonos de un material para las variables del kit: cara (las caras de frente), tapa y las cuatro sombras.
// Con «/corte», la cara cortada (todo en la sombra más oscura, plana: así se lee el corte en todas las figuras);
// «/corte1», el corte de una pieza que va dentro de otra cortada (la sombra siguiente, para separarlas); «/dentro», la
// cara de adentro de una envolvente abierta, detrás de un líquido (el mismo material, un paso más oscuro, porque la luz
// no le llega); «/fondo», el fondo seco de una envolvente abierta, que tiene que quedar atrás de lo que va adentro: los
// grises de la parte de atrás de una pieza en los cortes en 2D (cortes.pieza-atras, el borde), solo para el acero.
export function tonosDe(spec) {
  if (typeof spec === 'object' && spec.plano) { const t = tono(spec.plano); return { cara: t, tapa: t, s: [t, t, t, t] }; }
  const [nombre, modo] = spec.split('/');
  const m = paleta().isometricas[nombre];
  if (!m || !m.sombras) throw new Error(`paleta: «${nombre}» no es un material de isometricas`);
  const cara = colorBase(m.cara), tapa = colorBase(m.tapa), s = m.sombras.map(colorBase);
  if (!modo) return { cara, tapa, s };
  if (modo === 'corte') return { cara: s[0], tapa: s[0], s: [s[0], s[0], s[0], s[0]] };
  if (modo === 'corte1') return { cara: s[1], tapa: s[1], s: [s[1], s[1], s[1], s[1]] };
  if (modo === 'dentro') return { cara: s[2], tapa: s[3], s: [s[0], s[0], s[1], s[2]] };
  if (modo === 'claro') return { cara: tapa, tapa, s: [s[2], s[3], cara, tapa] };
  if (modo === 'fondo' && nombre === 'acero') { const [b, r, e, m] = ['borde', 'rejilla', 'eje', 'metal.relleno'].map(tono); return { cara: b, tapa: r, s: [e, m, m, b] }; }
  throw new Error(`paleta: modo «${modo}» desconocido`);
}

const ROL = {
  '--anatomy-paper': 'cara', '--anatomy-face': 'cara', '--anatomy-top': 'tapa', '--anatomy-lit-top': 'tapa',
  '--anatomy-shade-0': 0, '--anatomy-shade-1': 1, '--anatomy-shade-2': 2, '--anatomy-shade-3': 3, '--anatomy-lit-shade': 3,
};
const tonoDeRol = (t, rol) => (typeof rol === 'number' ? t.s[rol] : t[rol]);
export function variables(spec) {
  const t = tonosDe(spec);
  return Object.entries(ROL).filter(([v]) => !v.includes('lit')).map(([v, rol]) => `${v}:${tonoDeRol(t, rol)}`).join(';');
}

/* ── qué material lleva cada clase ─────────────────────────────────────────────────────────────────────────
   Una clase con un material («acero», «fundicion/corte»…) toma sus variables del kit; una con un objeto cambia cada
   propiedad por el tono que se nombra y, si se da un número, deja ese valor (una opacidad). Las reglas que no son de
   una sola clase van por su selector completo. Las clases de cada figura vienen de su build.mjs (o de pb.css y ml.css):
   si una cambia, revisar() lo dice al escribir la vista. */
const LIQ = 0.45;          // el agua (y los demás líquidos) en corte: el tono más hondo del material con esta opacidad
const LIQ_SUP = 0.32;      // su superficie, vista desde arriba
const corte = (pref) => ({ [`${pref}-cut`]: 'acero/corte' });
export const CLASES = {
  // el extractor de percolación de banda y el círculo de sus hojuelas (capítulo 41): la miscela, en los tonos del aceite,
  // más hondos donde lleva más; cada línea va del color de la miscela que lleva
  'eb-ss': 'acero', 'eb-banda': 'fundicion', 'eb-cast': 'fundicion', 'eb-bomba': 'fundicion', 'eb-pint': 'pintado', 'eb-motor': 'pintado',
  'eb-casco': 'pintado', 'eb-conc': 'concreto',
  'eb-p1': 'aceite/dentro', 'eb-p2': 'aceite', 'eb-p3': 'aceite', 'eb-p6': 'aceite/claro',
  'eb-m1-f': { fill: 'aceite.sombras.0' }, 'eb-m1-t': { fill: 'aceite.sombras.1' }, 'eb-m2-f': { fill: 'aceite.sombras.1' }, 'eb-m2-t': { fill: 'aceite.sombras.2' },
  'eb-m3-f': { fill: 'aceite.sombras.2' }, 'eb-m3-t': { fill: 'aceite.sombras.3' }, 'eb-m5-f': { fill: 'aceite.sombras.3' }, 'eb-m5-t': { fill: 'aceite.cara' },
  'eb-m6-f': { fill: 'aceite.cara' }, 'eb-m6-t': { fill: 'aceite.tapa' },
  'eb-lecho-f': { fill: 'solido.sombras.2' }, 'eb-lecho-t': { fill: 'solido.cara' }, 'eb-lecho-x': { fill: 'solido.sombras.1' },
  'eb-h1': { fill: 'solido.tapa' }, 'eb-h2': { fill: 'solido.sombras.0' },
  'eb-ov0': { fill: 'aceite.oscuro' }, 'eb-ov1': { fill: 'aceite.oscuro' }, 'eb-ov2': { fill: 'aceite.oscuro' }, 'eb-ov3': { fill: 'aceite.oscuro' },
  'eb-ov4': { fill: 'aceite.oscuro' }, 'eb-ov5': { fill: 'aceite.oscuro' }, 'eb-ov6': { fill: 'aceite.oscuro' },
  'eb-mojado': { fill: 'aceite.oscuro' }, 'eb-mojado6': { fill: 'aceite.oscuro' }, 'eb-hilo': { stroke: 'aceite.oscuro' }, 'eb-hilo6': { stroke: 'aceite.oscuro' },
  'eb-chorro': { stroke: 'aceite.oscuro' }, 'eb-chorro6': { stroke: 'aceite.oscuro' }, 'eb-gota': { stroke: 'aceite.oscuro' }, 'eb-gota6': { stroke: 'aceite.oscuro' },
  'eb-marca': { fill: 'solido.sombras.3', stroke: 'solido.oscuro' }, 'eb-marca2': { fill: 'solido.sombras.1', stroke: 'solido.oscuro' }, 'eb-marca-t': { fill: 'solido.sombras.2' },
  'eb-hueco': { fill: 'hueco.medio' }, 'eb-malla': { fill: 'hueco.medio' }, 'eb-vidrio': { fill: 'vidrio.sombras.0' },
  'eb-fs': { stroke: 'solido.oscuro' }, 'eb-fs-p': { fill: 'solido.oscuro' }, 'eb-fm': { stroke: 'aceite.oscuro' }, 'eb-fm-p': { fill: 'aceite.oscuro' },
  'eb-fh': { stroke: 'tinta-2' }, 'eb-fh-p': { fill: 'tinta-2' }, 'eb-fv': { stroke: 'naranja' }, 'eb-fv-p': { fill: 'naranja' }, 'eb-fo': { stroke: 'blanco' },
  'eb-punta-m': { fill: 'aceite.oscuro', stroke: 'blanco' },
  'eb-d-hojuela': 'solido', 'eb-d-solucion': 'aceite', 'eb-d-pelicula': { stroke: 'aceite.sombras.0' }, 'eb-d-abierta': { fill: 'aceite.sombras.2' },
  'eb-d-muro': { stroke: 'solido.oscuro' }, 'eb-d-vacia': { fill: 'aceite.sombras.2', stroke: 'solido.sombras.0' },
  'eb-d-entera': { fill: 'solido.tapa', stroke: 'solido.oscuro' }, 'eb-d-gota': { fill: 'aceite.oscuro' },
  'eb-det-fondo': { fill: 'blanco' }, 'eb-det-marco': { stroke: 'tinta-2' }, 'eb-det-marca': { stroke: 'tinta' }, 'eb-det-linea': { stroke: 'tinta-2' },
  'eb-num-c': { fill: 'blanco', stroke: 'tinta-2' }, 'eb-num': { fill: 'tinta' },
  // tanque agitado (capítulo 14): la cáscara flota en el agua de la extracción
  ...corte('ta'), 'ta-ss': 'acero', 'ta-glass': 'vidrio', 'ta-trim': 'acero', 'ta-sub': 'agua', 'ta-drive': 'pintado', 'ta-cast': 'fundicion',
  'ta-lever': 'fundicion', 'ta-peel': 'cascara', 'ta-bore': { fill: 'hueco.claro' },
  'ta-liq': { fill: 'agua.sombras.0', 'fill-opacity': LIQ }, 'ta-flujo': { stroke: 'azul' }, 'ta-flecha': { fill: 'azul' },
  // tanque de llegada (capítulo 13)
  ...corte('tl'), 'tl-ss': 'acero', 'tl-pipe': 'acero', 'tl-sub': 'agua', 'tl-str': 'pintado', 'tl-cast': 'fundicion',
  'tl-yel': 'amarillo', 'tl-conc': 'concreto', 'tl-lever': 'fundicion', 'tl-bore': { fill: 'hueco.claro' },
  'tl-liq': { fill: 'agua.sombras.0', 'fill-opacity': LIQ }, 'tl-mesh': { stroke: 'guia' },
  // filtro de arena (capítulo 9): antracita sobre arena
  ...corte('fa'), 'fa-ss': 'acero', 'fa-pipe': 'acero', 'fa-trim': 'acero', 'fa-sub': 'agua', 'fa-noz': 'acero',
  'fa-cast': 'fundicion', 'fa-lever': 'fundicion', 'fa-gauge': 'pintado', 'fa-dial': { fill: 'acero.cara' },
  'fa-bore': { fill: 'hueco.claro' }, 'fa-bore-dk': { fill: 'hueco.oscuro' }, 'fa-hole': { fill: 'hueco.oscuro' },
  'fa-ant-top': { fill: 'antracita.tapa' }, 'fa-ant-y0': { fill: 'antracita.sombras.3' }, 'fa-ant-x0': { fill: 'antracita.sombras.1' },
  'fa-san-y0': { fill: 'solido.sombras.3' }, 'fa-san-x0': { fill: 'solido.sombras.1' },
  'fa-mixa': { fill: 'antracita.cara' }, 'fa-mixs': { fill: 'solido.sombras.3' },
  'fa-gl': { fill: 'blanco' }, 'fa-gh': { fill: 'blanco' }, 'fa-sl': { fill: 'blanco' }, 'fa-gd': { fill: 'tinta' },
  'fa-sd': { fill: 'solido.oscuro' }, 'fa-sk': { fill: 'antracita.cara' },
  '.fa-medio .iso-line[data-tone="mid"]': { stroke: 'tinta-2' }, '.fa-medio .iso-line[data-tone="lo"]': { stroke: 'guia' },
  'fa-flujo': { stroke: 'azul' }, 'fa-flecha': { fill: 'azul' },
  // el condensador del arrastre, el subenfriador y su estructura (capítulo 23); el florentino lleva sus fl-*
  ...corte('ca'), 'ca-ss': 'acero', 'ca-in': 'acero/dentro', 'ca-tubo': 'acero', 'ca-pipe': 'acero', 'ca-trim': 'acero',
  'ca-cast': 'fundicion', 'ca-lever': 'fundicion', 'ca-paint': 'pintado',
  'ca-bore': { fill: 'hueco.claro' }, 'ca-bore-dk': { fill: 'hueco.oscuro' }, 'ca-tubo-boca': { fill: 'acero.sombras.2', stroke: 'hueco.medio' },
  'ca-cut-face': { fill: 'acero.sombras.0' }, 'ca-agua-sec': { fill: 'agua.sombras.0', 'fill-opacity': 0.6 },
  'ca-cond-sec': { fill: 'agua.sombras.0', 'fill-opacity': 0.85 }, 'ca-agua-cara': { fill: 'agua.sombras.0', 'fill-opacity': LIQ },
  'ca-agua-sup': { fill: 'agua.sombras.0', 'fill-opacity': LIQ_SUP }, 'ca-gota-agua': { fill: 'agua.oscuro' },
  '.ca-agua .iso-line[data-tone="lo"]': { stroke: 'agua.oscuro' },
  'ca-vapor': { stroke: 'naranja' }, 'ca-vapor-p': { fill: 'naranja' }, 'ca-agua-flujo': { stroke: 'azul' }, 'ca-agua-flujo-p': { fill: 'azul' },
  // el círculo del detalle: la película de condensado, las gotas de aceite, el agua de la coraza de fondo y el marco
  'ca-pelicula': { fill: 'agua.sombras.0', 'fill-opacity': 0.55 }, 'ca-gota-aceite': { fill: 'aceite.oscuro' }, 'ca-brillo': { fill: 'aceite.tapa' },
  'ca-det-fondo': { fill: 'agua.cara' }, 'ca-det-marco': { stroke: 'tinta-2' }, 'ca-det-marca': { stroke: 'tinta-2' }, 'ca-det-linea': { stroke: 'tinta-2' },
  // una etapa del TASTE (capítulo 24): la calandria, el separador y las líneas de acero inoxidable (el corte en la
  // sombra más honda; los tubos cortados dentro de un corte, en la siguiente), las válvulas y la bomba de fundición, la
  // estructura y el motor pintados, la guarda del acople amarilla; el jugo en los tonos del aceite (no hay un material
  // «jugo»): la película translúcida, la niebla muy tenue, las gotas en el tono oscuro; el jugo y su vapor en el azul,
  // el vapor de calentamiento en el naranja; el fondo del círculo del detalle en la zona
  ...corte('ev'), 'ev-cut1': 'acero/corte1', 'ev-ss': 'acero', 'ev-in': 'acero/dentro', 'ev-tubo': 'acero', 'ev-pipe': 'acero',
  'ev-trim': 'acero', 'ev-cast': 'fundicion', 'ev-lever': 'fundicion', 'ev-paint': 'pintado', 'ev-motor': 'pintado', 'ev-yel': 'amarillo',
  'ev-bore': { fill: 'hueco.claro' }, 'ev-bore-dk': { fill: 'hueco.oscuro' }, 'ev-tubo-boca': { fill: 'acero.sombras.2', stroke: 'hueco.medio' },
  'ev-pelicula': { fill: 'aceite.sombras.0', 'fill-opacity': 0.5 }, 'ev-pelicula-sec': { fill: 'aceite.sombras.0', 'fill-opacity': 0.9 },
  'ev-niebla': { fill: 'aceite.sombras.0', 'fill-opacity': 0.2 }, 'ev-gota': { fill: 'aceite.oscuro' }, 'ev-brillo': { fill: 'aceite.tapa' },
  '.ev-jugo .iso-line[data-tone="lo"]': { stroke: 'aceite.oscuro' },
  'ev-vapor': { stroke: 'naranja' }, 'ev-vapor-p': { fill: 'naranja' }, 'ev-jugo-flujo': { stroke: 'azul' }, 'ev-jugo-flujo-p': { fill: 'azul' },
  'ev-det-fondo': { fill: 'zona' }, 'ev-det-marco': { stroke: 'tinta-2' }, 'ev-det-marca': { stroke: 'tinta-2' }, 'ev-det-linea': { stroke: 'tinta-2' },
  // termosifón vertical y fondo de la columna: los equipos y las líneas del proceso de acero inoxidable (el corte en la
  // sombra más honda); el vapor, el condensado, la trampa y las válvulas de fundición; el faldón, las patas y la palanca
  // pintados; los cimientos de concreto; las juntas de caucho; el líquido en el corte con la opacidad de siempre, la mezcla
  // de los tubos en bandas cada vez más claras hacia arriba, con burbujas blancas; la circulación en el azul, el vapor de
  // calentamiento en el naranja y la cota de la cabeza estática en la tinta
  'ts-cut': 'acero/corte', 'ts-cs-cut': 'fundicion/corte', 'ts-paint-cut': 'pintado/corte', 'ts-conc-cut': 'concreto/corte', 'ts-gasket-cut': 'caucho/corte',
  'ts-ss': 'acero', 'ts-bolt': 'acero', 'ts-cs': 'fundicion', 'ts-cast': 'fundicion', 'ts-paint': 'pintado', 'ts-conc': 'concreto', 'ts-gasket': 'caucho',
  'ts-liq': { fill: 'agua.sombras.0', 'fill-opacity': LIQ }, 'ts-liq-sup': { fill: 'agua.sombras.0', 'fill-opacity': LIQ_SUP },
  'ts-cond': { fill: 'agua.sombras.0', 'fill-opacity': 0.55 }, 'ts-espuma': { fill: 'agua.sombras.0', 'fill-opacity': 0.24 },
  'ts-mez-0': { fill: 'agua.sombras.0', 'fill-opacity': 0.5 }, 'ts-mez-1': { fill: 'agua.sombras.0', 'fill-opacity': 0.42 },
  'ts-mez-2': { fill: 'agua.sombras.0', 'fill-opacity': 0.34 }, 'ts-mez-3': { fill: 'agua.sombras.0', 'fill-opacity': 0.26 },
  'ts-mez-4': { fill: 'agua.sombras.0', 'fill-opacity': 0.18 }, 'ts-mez-5': { fill: 'agua.sombras.0', 'fill-opacity': 0.12 },
  'ts-burbuja': { fill: 'blanco' }, 'ts-gota': { fill: 'agua.oscuro' }, 'ts-onda': { stroke: 'agua.oscuro' },
  'ts-agujero': { fill: 'hueco.claro' }, 'ts-liq-agujero': { fill: 'agua.sombras.0', 'fill-opacity': LIQ }, 'ts-mez-agujero': { fill: 'agua.sombras.0', 'fill-opacity': 0.15 },
  'ts-boca-tubo': { fill: 'hueco.medio' }, 'ts-haz-fondo': { fill: 'hueco.claro' }, 'ts-afuera': { fill: 'blanco' }, 'ts-hueco': { fill: 'hueco.medio' },
  'ts-flujo': { stroke: 'azul' }, 'ts-flujo-v': { stroke: 'azul' }, 'ts-flecha': { fill: 'azul' }, 'ts-flecha-v': { fill: 'azul' },
  'ts-vapor': { stroke: 'naranja' }, 'ts-vapor-p': { fill: 'naranja' }, 'ts-cota': { stroke: 'tinta' }, 'ts-cota-p': { fill: 'tinta' }, 'ts-guia': { stroke: 'tinta-2' }, 'ts-ruptura': { stroke: 'tinta-2' }, 'ts-ruptura-marca': { stroke: 'tinta' },
  // la columna empacada de la rectificación al vacío (capítulo 35): el calderín, la columna, el condensador, el divisor,
  // los recibos, la trampa y las líneas de acero inoxidable (el corte en la sombra más honda), con la lámina del
  // aislamiento y la lana en el corte en el amarillo de los aislantes; el empaque de gasa por dentro (el corte un paso más
  // oscuro); las válvulas, las palancas y la cabeza del termopozo de fundición; las patas, la estructura y la caja del
  // transmisor pintadas; la losa de concreto y las juntas de caucho; el vidrio de las mirillas; el residuo, el líquido
  // del distribuidor y el de los visores en los tonos del aceite, el agua caliente de la chaqueta en el agua; el vapor en
  // el naranja y el líquido que baja y gotea en los tonos del aceite
  'cv-cut': 'acero/corte', 'cv-cs-cut': 'fundicion/corte', 'cv-paint-cut': 'pintado/corte', 'cv-conc-cut': 'concreto/corte', 'cv-gasket-cut': 'caucho/corte',
  'cv-wool-cut': 'amarillo/corte1', 'cv-ss': 'acero', 'cv-bolt': 'acero', 'cv-clad': 'acero', 'cv-cs': 'fundicion', 'cv-cast': 'fundicion',
  'cv-lever': 'fundicion', 'cv-paint': 'pintado', 'cv-conc': 'concreto', 'cv-gasket': 'caucho', 'cv-glass': 'vidrio',
  'cv-glass-hole': { fill: 'vidrio.sombras.0' }, 'cv-gasa': 'acero/dentro', 'cv-gasa-top': 'acero',
  'cv-aceite': { fill: 'aceite.sombras.0', 'fill-opacity': 0.7 }, 'cv-aceite-sup': { fill: 'aceite.sombras.0', 'fill-opacity': 0.5 },
  'cv-visor-liq': 'aceite', 'cv-agua': { fill: 'agua.sombras.0', 'fill-opacity': LIQ }, 'cv-boca': { fill: 'hueco.medio' },
  'cv-chorro': { stroke: 'aceite.oscuro' }, 'cv-flujo': { stroke: 'aceite.oscuro' }, 'cv-flecha': { fill: 'aceite.oscuro' },
  'cv-flujo-v': { stroke: 'naranja' }, 'cv-flecha-v': { fill: 'naranja' }, 'cv-vapor': { stroke: 'naranja' }, 'cv-vapor-p': { fill: 'naranja' },
  // los dos platos perforados en un tramo de la columna (capítulo 36): la carcasa, las cubiertas, los vertederos, los
  // faldones, los anillos y las grapas de acero inoxidable (el corte en la sombra más honda); los orificios y lo de
  // adentro de la boca de inspección en los huecos, la tapa ciega en el acero; el líquido claro y la espuma en los
  // tonos del agua, con las burbujas blancas; el vapor en el naranja y el líquido que cruza y baja en el azul; la cota
  // de la luz y el círculo del detalle en la tinta
  'pp-cut': 'acero/corte', 'pp-ss': 'acero', 'pp-bolt': 'acero',
  'pp-liq': { fill: 'agua.sombras.0', 'fill-opacity': 0.55 }, 'pp-espuma': { fill: 'agua.sombras.0', 'fill-opacity': 0.32 },
  'pp-burbuja': { fill: 'blanco', stroke: 'agua.oscuro' },
  'pp-orificio': { fill: 'hueco.oscuro' }, 'pp-boca-cuello': { fill: 'hueco.medio' }, 'pp-boca-tapa': { fill: 'acero.sombras.0' },
  'pp-flujo': { stroke: 'azul' }, 'pp-flecha': { fill: 'azul' }, 'pp-vapor': { stroke: 'naranja' }, 'pp-vapor-p': { fill: 'naranja' },
  'pp-cota': { stroke: 'tinta-2' }, 'pp-cota-p': { fill: 'tinta-2' },
  'pp-det-fondo': { fill: 'blanco' }, 'pp-det-marco': { stroke: 'tinta-2' }, 'pp-det-marca': { stroke: 'tinta-2' }, 'pp-det-linea': { stroke: 'tinta-2' },
  // el tramo de columna empacada (capítulo 37; «cem», porque «ce» es del condensador evaporativo): la carcasa, las
  // artesas, las chimeneas, los sombreros, el limitador, la rejilla, los anillos, los limpiadores, la plataforma y la
  // boca de acero inoxidable (el corte en la sombra más honda); el empaque, también de acero, con su corte en la sombra
  // siguiente para que se separe del de la carcasa; los orificios, los huecos de las chimeneas y lo de adentro de la boca
  // en los huecos; el líquido en los tonos del agua, que baja en el azul en chorros y gotas; el vapor en el naranja; la
  // rotura y el círculo del detalle en la tinta
  'cem-cut': 'acero/corte', 'cem-ss': 'acero', 'cem-paint': 'pintado', 'cem-emp-cut': 'acero/corte1', 'cem-emp-top': 'acero',
  'cem-liq': { fill: 'agua.sombras.0', 'fill-opacity': LIQ }, 'cem-liq-sup': { fill: 'agua.sombras.0', 'fill-opacity': LIQ_SUP },
  'cem-orificio': { fill: 'hueco.oscuro' }, 'cem-hueco': { fill: 'hueco.medio' }, 'cem-boca-cuello': { fill: 'hueco.medio' },
  'cem-boca-tapa': { fill: 'acero.sombras.0' },
  'cem-chorro': { stroke: 'azul' }, 'cem-gota': { stroke: 'azul' }, 'cem-gota-d': { fill: 'azul' },
  'cem-flujo': { stroke: 'azul' }, 'cem-flecha': { fill: 'azul' }, 'cem-vapor': { stroke: 'naranja' }, 'cem-vapor-p': { fill: 'naranja' },
  'cem-ruptura': { stroke: 'tinta-2' }, 'cem-ruptura-marca': { stroke: 'tinta' },
  'cem-det-fondo': { fill: 'blanco' }, 'cem-det-marco': { stroke: 'tinta-2' }, 'cem-det-marca': { stroke: 'tinta-2' }, 'cem-det-linea': { stroke: 'tinta-2' },
  // el cristalizador de circulación forzada y el círculo del borde de su faldón (capítulo 44): el cuerpo, la coraza, el
  // faldón y los tubos de acero (el corte en el gris más hondo del metal, porque las paredes y el faldón son delgados
  // y van contra el líquido; el faldón por los tonos de adentro); la bomba en la fundición, sus palas y la guarda en el amarillo, la estructura y el motor pintados; la suspensión y el
  // licor en los tonos del agua, la primera más honda; los cristales de sal en el blanco y los grises claros; la
  // suspensión y el licor circulan en el azul, el vapor en el naranja y la caída de los cristales en la tinta
  'cz-cut': { plano: 'metal.oscuro' }, 'cz-ss': 'acero', 'cz-in': 'acero/dentro', 'cz-fal': 'acero/dentro', 'cz-rompe': 'acero/fondo', 'cz-tubo': 'acero',
  'cz-pipe': 'acero', 'cz-trim': 'acero', 'cz-cast': 'fundicion', 'cz-pala': 'amarillo', 'cz-paint': 'pintado', 'cz-motor': 'pintado',
  'cz-concreto': 'concreto', 'cz-yel': 'amarillo', 'cz-hueco': { fill: 'hueco.medio' }, 'cz-boca': { fill: 'agua.oscuro' },
  'cz-susp': { fill: 'agua.oscuro', 'fill-opacity': 0.62 }, 'cz-sup': { fill: 'agua.oscuro', 'fill-opacity': 0.52, stroke: 'azul' },
  'cz-licor': { fill: 'agua.sombras.2', 'fill-opacity': 0.5 }, 'cz-licor2': { fill: 'agua.oscuro', 'fill-opacity': 0.55 }, 'cz-licor3': { fill: 'agua.oscuro', 'fill-opacity': 0.12 },
  'cz-sup-l': { fill: 'agua.sombras.2', 'fill-opacity': 0.6, stroke: 'azul' }, 'cz-remolino': { stroke: 'azul' }, 'cz-burbuja': { fill: 'blanco', stroke: 'azul' },
  'cz-sal-t': { fill: 'blanco' }, 'cz-sal-i': { fill: 'zona' }, 'cz-sal-d': { fill: 'borde' }, 'cz-sal-l': { stroke: 'tinta-2' },
  'cz-f-vapor': { stroke: 'naranja' }, 'cz-f-vapor-p': { fill: 'naranja' }, 'cz-f-susp': { stroke: 'azul' }, 'cz-f-susp-p': { fill: 'azul' },
  'cz-f-licor': { stroke: 'azul' }, 'cz-f-licor-p': { fill: 'azul' }, 'cz-f-cae': { stroke: 'tinta-2' }, 'cz-f-cae-p': { fill: 'tinta-2' },
  'cz-det-fondo': { fill: 'blanco' }, 'cz-det-marco': { stroke: 'tinta-2' }, 'cz-det-marca': { stroke: 'tinta-2' }, 'cz-det-linea': { stroke: 'tinta-2' },
  'cz-inst': { fill: 'blanco', stroke: 'tinta' }, 'cz-inst-l': { stroke: 'tinta' }, 'cz-inst-t': { fill: 'tinta' },
  // la columna de pared mojada del laboratorio (capítulo 38): el pie, la cabeza, las abrazaderas, las líneas, los
  // rotámetros por fuera y el tablero del manómetro de acero inoxidable; la cruz, la válvula, el soplador y los
  // reguladores en la fundición; el bastidor, la mesa, el estante y el motor pintados; el cilindro del gas amarillo; las
  // mangueras y las uniones en el caucho; el tubo, los tramos de la cabeza y del pie, el tanque, los rotámetros y las
  // piernas del manómetro en el vidrio, con su corte en la sombra más honda; la película, el agua, el sello y el líquido
  // del manómetro en el agua; las esferas blancas con su aguja en el rojo de alerta; el agua que baja en el azul y el
  // gas en el naranja (la interfaz y la capa límite del círculo también); el círculo del detalle en la tinta
  'pm-ss': 'acero', 'pm-tablero': 'acero', 'pm-cast': 'fundicion', 'pm-paint': 'pintado', 'pm-perfil': 'pintado',
  'pm-caucho': 'caucho', 'pm-cil': 'amarillo', 'pm-vidrio': 'vidrio', 'pm-vidrio-corte': 'vidrio/corte',
  'pm-pelicula': 'agua', 'pm-agua': 'agua', 'pm-sello': 'agua', 'pm-manom': 'agua',
  'pm-pelicula-corte': 'agua/corte', 'pm-liq-sup': { fill: 'agua.sombras.0', 'fill-opacity': 0.4 },
  'pm-boca': { fill: 'hueco.medio' }, 'pm-onda': { stroke: 'agua.oscuro' }, 'pm-brillo': { stroke: 'blanco' },
  'pm-escala': { stroke: 'tinta-2' }, 'pm-esfera': { fill: 'blanco', stroke: 'tinta-2' }, 'pm-aguja': { stroke: 'alerta' },
  'pm-flujo': { stroke: 'azul' }, 'pm-flecha': { fill: 'azul' }, 'pm-gas': { stroke: 'naranja' }, 'pm-gas-p': { fill: 'naranja' },
  'pm-interfaz': { stroke: 'azul' }, 'pm-capa': { stroke: 'naranja' },
  'pm-det-fondo': { fill: 'blanco' }, 'pm-det-marco': { stroke: 'tinta-2' }, 'pm-det-marca': { stroke: 'tinta-2' }, 'pm-det-linea': { stroke: 'tinta-2' },
  // la columna Karr de extracción (capítulo 40): el cuerpo, los platos y las líneas de acero (el corte en la sombra más
  // honda), el vástago, el prensaestopas, la guía y la biela de fundición, el accionamiento y el bastidor pintados, la
  // empaquetadura de caucho; la fase pesada en el azul del agua y la liviana en el dorado del aceite, translúcidas; las
  // gotas en el dorado, con el borde de su tono oscuro, y las flechas en los mismos dos colores; la carrera en la tinta
  'kr-cut': 'acero/corte', 'kr-ss': 'acero', 'kr-plato': 'acero', 'kr-sep': 'fundicion', 'kr-cast': 'fundicion', 'kr-cast-cut': 'fundicion/corte',
  'kr-paint': 'pintado', 'kr-perfil': 'pintado', 'kr-caucho': 'caucho',
  'kr-pared': { fill: 'acero.sombras.0' }, 'kr-hueco': { stroke: 'tinta-2' }, 'kr-boca': { fill: 'hueco.oscuro' },
  'kr-agua': { fill: 'agua.sombras.0', 'fill-opacity': 0.6 }, 'kr-aceite': { fill: 'aceite.sombras.0', 'fill-opacity': 0.7 },
  'kr-aceite-sup': { fill: 'aceite.sombras.0', 'fill-opacity': 0.55 }, 'kr-borde-ac': { stroke: 'aceite.oscuro' }, 'kr-interfase': { stroke: 'aceite.oscuro' },
  'kr-gota': { fill: 'aceite.sombras.0', stroke: 'aceite.oscuro' }, 'kr-halo': { stroke: 'blanco' },
  'kr-sube': { stroke: 'aceite.oscuro' }, 'kr-sube-p': { fill: 'aceite.oscuro' }, 'kr-baja': { stroke: 'azul' }, 'kr-baja-p': { fill: 'azul' },
  'kr-carrera': { stroke: 'tinta' }, 'kr-carrera-p': { fill: 'tinta' }, 'kr-carrera-o': { stroke: 'blanco' }, 'kr-carrera-po': { fill: 'blanco', stroke: 'blanco' },
  'kr-ruptura': { stroke: 'tinta-2' }, 'kr-ruptura-marca': { stroke: 'tinta' },
  'kr-det-fondo': { fill: 'blanco' }, 'kr-det-marco': { stroke: 'tinta-2' }, 'kr-det-marca': { stroke: 'tinta-2' }, 'kr-det-linea': { stroke: 'tinta-2' },
  // el extractor de vapor vivo del arrastre (capítulo 32): el recipiente, la canasta, las líneas y la chaqueta del
  // aislamiento de acero inoxidable (la pared por dentro, un paso más oscura; el corte en la sombra más honda); la lana
  // en el corte en el amarillo de los aislantes, como la línea de vapor; las válvulas, las abrazaderas, la trampa y las
  // cabezas de los termopares de fundición; el actuador y la caja del manómetro pintados, el indicador de posición
  // amarillo, las juntas de caucho; la cáscara en los tonos de la cáscara (el flavedo, el albedo y los huecos oscuros); el
  // vapor en flechas blancas con borde de tinta, que se leen sobre la cáscara naranja
  ...corte('ex'), 'ex-wool-cut': 'amarillo/corte1', 'ex-gasket-cut': 'caucho/corte', 'ex-ss': 'acero', 'ex-clad': 'acero',
  'ex-in': 'acero/dentro', 'ex-cast': 'fundicion', 'ex-lever': 'fundicion', 'ex-act': 'pintado', 'ex-gauge': 'pintado',
  'ex-ind': 'amarillo', 'ex-gasket': 'caucho', 'ex-dial': { fill: 'acero.cara' },
  'ex-bore': { fill: 'hueco.claro' }, 'ex-bore-dk': { fill: 'hueco.oscuro' }, 'ex-hole': { fill: 'hueco.oscuro' },
  'ex-pz-bg': { fill: 'cascara.oscuro' }, 'ex-pz-bgt': { fill: 'cascara.sombras.0' }, 'ex-pz-f': { fill: 'cascara.sombras.0' },
  'ex-pz-l': { fill: 'cascara.sombras.1' }, 'ex-pz-a': { fill: 'cascara.tapa' }, 'ex-pz-d': { fill: 'cascara.oscuro' },
  'ex-pz-top': { fill: 'blanco', 'fill-opacity': 0.16 }, 'ex-pz-side': { fill: 'tinta', 'fill-opacity': 0.14 },
  '.ex-carga .iso-line[data-tone="mid"]': { stroke: 'cascara.oscuro' }, '.ex-carga .iso-line[data-tone="lo"]': { stroke: 'cascara.oscuro' },
  'ex-vapor-o': { stroke: 'tinta-2' }, 'ex-vapor': { stroke: 'blanco' }, 'ex-vapor-p': { fill: 'blanco', stroke: 'tinta-2' },
  // el condensador evaporativo de la planta de frío (capítulo 26): la caja, las persianas, el distribuidor, la chimenea,
  // las aspas y el aro de la malla en el acero (la lámina galvanizada); el haz y los cabezales, las líneas del amoníaco,
  // las válvulas y el flotador en la fundición (acero al carbono galvanizado o pintado); la bomba, los motores, el puente,
  // los eliminadores y las boquillas pintados (los dos últimos son de PVC); la losa de concreto; la guarda de la correa
  // amarilla; la oscuridad de adentro, tras las persianas, en el gris medio de los huecos; el agua translúcida con la
  // opacidad de siempre y las gotas del rocío en el azul; los alambres de la malla en la tinta; el aire y el agua en
  // flechas blancas con borde de tinta, como el vapor del extractor
  'ce-gal': 'acero', 'ce-ss': 'acero', 'ce-pipe': 'acero', 'ce-blade': 'acero',
  'ce-tube': 'fundicion', 'ce-cast': 'fundicion', 'ce-lever': 'fundicion', 'ce-line': 'fundicion', 'ce-float': 'fundicion',
  'ce-paint': 'pintado', 'ce-motor': 'pintado', 'ce-pump': 'pintado', 'ce-pvc': 'pintado', 'ce-noz': 'pintado',
  'ce-conc': 'concreto', 'ce-yel': 'amarillo', 'ce-dark': { plano: 'hueco.medio' },
  'ce-bore': { fill: 'hueco.claro' }, 'ce-bore-dk': { fill: 'hueco.oscuro' },
  'ce-agua-cara': { fill: 'agua.sombras.0', 'fill-opacity': LIQ }, 'ce-agua-sup': { fill: 'agua.sombras.0', 'fill-opacity': LIQ_SUP },
  '.ce-agua .iso-line[data-tone="lo"]': { stroke: 'agua.oscuro' }, 'ce-gota': { fill: 'azul' }, '.ce-malla.iso-line': { stroke: 'tinta-2' },
  'ce-flujo-o': { stroke: 'tinta-2' }, 'ce-flujo': { stroke: 'blanco' }, 'ce-flujo-p': { fill: 'blanco', stroke: 'tinta-2' },
  // la torre de enfriamiento (torre-enfriamiento/, capítulo 42): el relleno lleva el degradado del agua, de caliente a fría
  'te-gal': 'acero', 'te-pipe': 'acero', 'te-line': 'acero', 'te-blade': 'acero', 'te-lam': 'acero', 'te-cut': 'acero/corte',
  'te-cast': 'fundicion', 'te-lever': 'fundicion', 'te-paint': 'pintado', 'te-motor': 'pintado', 'te-pump': 'pintado',
  'te-pvc': 'pintado', 'te-noz': 'pintado', 'te-conc': 'concreto', 'te-concut': 'concreto/corte', 'te-yel': 'amarillo',
  'te-dark': { plano: 'hueco.medio' }, 'te-bore': { fill: 'hueco.claro' }, 'te-bore-dk': { fill: 'hueco.oscuro' },
  'te-s0': { 'stop-color': 'caliente.medio' }, 'te-s1': { 'stop-color': 'caliente.relleno' }, 'te-s2': { 'stop-color': 'agua.relleno' }, 'te-s3': { 'stop-color': 'agua.oscuro' },
  'te-a0': { 'stop-color': 'acero.sombras.0' }, 'te-a1': { 'stop-color': 'acero.sombras.1' }, 'te-a2': { 'stop-color': 'acero.sombras.2' }, 'te-a3': { 'stop-color': 'acero.sombras.3' }, 'te-a4': { 'stop-color': 'acero.tapa' },
  'te-tinte': { 'fill-opacity': 0.8 }, 'te-tapa-w': { fill: 'caliente.medio', 'fill-opacity': 0.6 }, 'te-tapa-c': { fill: 'agua.sombras.0', 'fill-opacity': 0.7 },
  '.te-canto.iso-line': { stroke: 'tinta-2', 'stroke-opacity': 0.55 }, '.te-malla.iso-line': { stroke: 'tinta-2' },
  'te-agua-cara': { fill: 'agua.sombras.0', 'fill-opacity': LIQ }, 'te-agua-sup': { fill: 'agua.sombras.0', 'fill-opacity': LIQ_SUP },
  '.te-agua .iso-line[data-tone="lo"]': { stroke: 'agua.oscuro' }, 'te-onda': { stroke: 'agua.oscuro' }, 'te-gota': { fill: 'naranja' }, 'te-lluvia': { stroke: 'azul' },
  'te-flujo-o': { stroke: 'tinta-2' }, 'te-flujo': { stroke: 'blanco' }, 'te-flujo-p': { fill: 'blanco', stroke: 'tinta-2' },
  'te-tibia-o': { stroke: 'blanco' }, 'te-tibia': { stroke: 'naranja' }, 'te-tibia-p': { fill: 'naranja', stroke: 'blanco' },
  'te-fria-o': { stroke: 'blanco' }, 'te-fria': { stroke: 'azul' }, 'te-fria-p': { fill: 'azul', stroke: 'blanco' },
  'te-pel': 'agua', 'te-pel-sec': { fill: 'agua.oscuro' }, 'te-lam-sec': { fill: 'tinta-2' }, 'te-estela': { stroke: 'agua.oscuro' },
  'te-det-fondo': { fill: 'blanco' }, 'te-det-marco': { stroke: 'tinta-2' }, 'te-det-marca': { stroke: 'tinta-2' }, 'te-det-linea': { stroke: 'tinta-2' },
  // el elemento de ósmosis inversa en espiral (membrana-espiral/, capítulo 46): el jugo en los tonos del aceite y, ya
  // concentrado, en el café del sólido; el agua en azul; la membrana, gris, con la capa densa y la pega oscuras
  'me-malla': 'aceite', 'me-canal': { plano: 'aceite.cara' }, 'me-mem': 'pintado', 'me-tej': 'agua', 'me-pega': 'caucho',
  'me-env': 'vidrio', 'me-env-c': 'vidrio/corte', 'me-atd': 'acero', 'me-tubo': 'acero', 'me-densa': { plano: 'caucho.sombras.0' },
  'me-hebra-m': 'aceite', 'me-hebra-c': { plano: 'aceite.sombras.1' }, 'me-hebra': { fill: 'agua.tapa', stroke: 'agua.oscuro' },
  'me-hilo': { stroke: 'aceite.oscuro' }, 'me-surco': { stroke: 'agua.oscuro' }, 'me-poro': { stroke: 'tinta-2' },
  'me-sobre': { fill: 'pintado.sombras.0', stroke: 'guia' }, 'me-nucleo': { stroke: 'caucho.sombras.0' },
  'me-franja': { fill: 'caucho.cara', 'fill-opacity': 0.3 }, 'me-franja-l': { stroke: 'tinta-2' },
  'me-boca': { fill: 'agua.sombras.0' }, 'me-fibra': { stroke: 'vidrio.oscuro' }, 'me-corrido': { stroke: 'tinta-2' },
  'me-sombra': { fill: 'tinta', 'fill-opacity': 0.08 }, 'me-pel': { fill: 'solido.oscuro' },
  'me-orla': { stroke: 'blanco' }, 'me-orla-p': { fill: 'blanco', stroke: 'blanco' },
  'me-jugo-f': { stroke: 'aceite.oscuro' }, 'me-jugo-p': { fill: 'aceite.oscuro' }, 'me-conc-f': { stroke: 'solido.oscuro' },
  'me-conc-p': { fill: 'solido.oscuro' }, 'me-agua-f': { stroke: 'azul' }, 'me-agua-p': { fill: 'azul' },
  'me-det-fondo': { fill: 'aceite.cara' }, 'me-det-marco': { stroke: 'tinta-2' }, 'me-det-marca': { stroke: 'tinta-2' }, 'me-det-linea': { stroke: 'tinta-2' },
  // el secador de aire sin calor de dos torres (capítulo 45): las torres, la tubería, las tes y el silenciador de acero
  // inoxidable (la cara del corte en la sombra más honda); los accesorios, las válvulas abiertas y los cabezales de los
  // filtros de fundición; las válvulas cerradas y los tubos del aire de mando en el caucho; la base, las patas, los
  // actuadores, los vasos de los filtros y el tablero pintados; los indicadores en el amarillo; las bolas de cerámica en
  // el sólido y la alúmina en el blanco del concreto, con el agua encima; el aire con agua en el azul y el seco en blanco
  'sd2-cut': 'acero/corte', 'sd2-ss': 'acero', 'sd2-cast': 'fundicion', 'sd2-paint': 'pintado', 'sd2-cerrada': 'caucho', 'sd2-mando': 'caucho', 'sd2-yel': 'amarillo',
  'sd2-hueco': { fill: 'hueco.medio' }, 'sd2-malla': { fill: 'acero.cara', stroke: 'tinta-2' }, 'sd2-hilo': { stroke: 'tinta-2' },
  'sd2-bolas-f': { fill: 'solido.sombras.0' }, 'sd2-bola': { fill: 'solido.cara', stroke: 'solido.oscuro' }, 'sd2-bola-l': { fill: 'solido.tapa' },
  'sd2-alum': { fill: 'concreto.sombras.0' }, 'sd2-grano': { stroke: 'concreto.tapa' }, 'sd2-mojada': { fill: 'agua.oscuro' },
  'sd2-dial': { fill: 'blanco' }, 'sd2-placa': { fill: 'blanco' }, 'sd2-pantalla': { fill: 'hueco.oscuro' }, 'sd2-boca': { fill: 'hueco.oscuro' },
  'sd2-piloto': { fill: 'amarillo.sombras.0', stroke: 'tinta-2' }, 'sd2-piloto-o': { fill: 'blanco', stroke: 'tinta-2' },
  'sd2-aire-o': { stroke: 'tinta-2' }, 'sd2-aire': { stroke: 'blanco' }, 'sd2-aire-p': { fill: 'blanco', stroke: 'tinta-2' },
  'sd2-agua-o': { stroke: 'blanco' }, 'sd2-agua': { stroke: 'azul' }, 'sd2-agua-p': { fill: 'azul', stroke: 'blanco' },
  'sd2-det-fondo': { fill: 'blanco' }, 'sd2-det-marco': { stroke: 'tinta-2' }, 'sd2-det-marca': { stroke: 'tinta-2' }, 'sd2-det-linea': { stroke: 'tinta-2' },
  // la bomba de vacío de anillo líquido (capítulo 12): la tubería y el separador de acero, la bomba y los accesorios de
  // fundición, el rotor de bronce, el motor, el enfriador y el patín pintados, la guarda en el amarillo; el agua de sello y
  // su tubería en el agua (el anillo en su sombra más honda, plana), el gas en blanco y el agua de enfriamiento en la tinta
  'bal-ss': 'acero', 'bal-xcut': 'acero/corte', 'bal-cast': 'fundicion', 'bal-bomba': 'fundicion', 'bal-placa': 'fundicion', 'bal-xcast': 'fundicion/corte',
  'bal-rotor': 'cobre', 'bal-xrot': 'cobre/corte', 'bal-paint': 'pintado', 'bal-motor': 'pintado', 'bal-enf': 'pintado', 'bal-yel': 'amarillo', 'bal-cauc': 'caucho', 'bal-vidrio': 'vidrio',
  'bal-tagua': 'agua', 'bal-agua-x': { fill: 'agua.oscuro' }, 'bal-pagua': 'agua/corte', 'bal-pagua-f': { fill: 'agua.sombras.0', stroke: 'azul' }, 'bal-agua-v': { fill: 'agua.oscuro' }, 'bal-agua-s': { fill: 'agua.sombras.0' },
  'bal-superficie': { stroke: 'azul' }, 'bal-gota': { stroke: 'azul' }, 'bal-visor-agua': { fill: 'agua.oscuro' },
  'bal-lumbrera': { fill: 'hueco.oscuro' }, 'bal-boca': { fill: 'hueco.oscuro' }, 'bal-dial': { fill: 'blanco' },
  'bal-giro-o': { stroke: 'blanco' }, 'bal-giro': { stroke: 'naranja' }, 'bal-giro-p': { fill: 'naranja', stroke: 'blanco' },
  'bal-agua-o': { stroke: 'blanco' }, 'bal-agua': { stroke: 'azul' }, 'bal-agua-p': { fill: 'azul', stroke: 'blanco' },
  'bal-gas-o': { stroke: 'tinta-2' }, 'bal-gas': { stroke: 'blanco' }, 'bal-gas-p': { fill: 'blanco', stroke: 'tinta-2' },
  'bal-frio-o': { stroke: 'blanco' }, 'bal-frio': { stroke: 'tinta-2' }, 'bal-frio-p': { fill: 'tinta-2', stroke: 'blanco' },
  'bal-det-fondo': { fill: 'blanco' }, 'bal-det-marco': { stroke: 'tinta-2' }, 'bal-det-marca': { stroke: 'tinta-2' }, 'bal-det-linea': { stroke: 'tinta-2' },
  // el secador rotatorio de cascada (secador-rotatorio/, capítulo 43): la carcasa, los levantadores, las tolvas y los
  // ductos de los gases que salen en el acero (por dentro, un paso más oscuro; el corte en la sombra más honda); las
  // llantas, los rodillos, la corona, el piñón y los accesorios en la fundición; la cámara, los ductos con refractario, el
  // ventilador, las bases y los motores pintados; el refractario y el piso en el concreto; los sellos en el caucho; el
  // gas del quemador y los actuadores en el amarillo; la cáscara prensada en los tonos de la cáscara y la seca en los del
  // sólido; la llama y el gas caliente en el naranja; los gases que salen en flechas blancas con borde de tinta
  'sr-ss': 'acero', 'sr-in': 'acero/dentro', 'sr-lev': 'acero', 'sr-lev2': 'acero', 'sr-cut': 'acero/corte',
  'sr-cast': 'fundicion', 'sr-gear': 'fundicion', 'sr-paint': 'pintado', 'sr-motor': 'pintado', 'sr-burn': 'pintado',
  'sr-conc': 'concreto', 'sr-refr': 'concreto', 'sr-refr-cut': 'concreto/corte', 'sr-yel': 'amarillo', 'sr-rub': 'caucho',
  'sr-hu': 'cascara', 'sr-se': 'solido',
  'sr-hu-t0': { fill: 'cascara.tapa', stroke: 'cascara.oscuro' }, 'sr-hu-t1': { fill: 'cascara.sombras.0', stroke: 'cascara.oscuro' }, 'sr-hu-t2': { fill: 'cascara.cara', stroke: 'cascara.oscuro' },
  'sr-se-t0': { fill: 'solido.tapa', stroke: 'solido.oscuro' }, 'sr-se-t1': { fill: 'solido.sombras.0', stroke: 'solido.oscuro' }, 'sr-se-t2': { fill: 'solido.cara', stroke: 'solido.oscuro' },
  'sr-hu-e': { stroke: 'cascara.sombras.0' }, 'sr-se-e': { stroke: 'solido.sombras.0' },
  'sr-fondo': { fill: 'blanco' }, 'sr-hueco': { fill: 'hueco.oscuro' }, 'sr-boca': { fill: 'hueco.oscuro' },
  'sr-llama': { fill: 'caliente.medio', stroke: 'caliente.oscuro' }, 'sr-llama-n': { fill: 'caliente.relleno' },
  'sr-fl-o': { stroke: 'blanco' }, 'sr-fl': { stroke: 'naranja' }, 'sr-fl-p': { fill: 'naranja', stroke: 'blanco' },
  'sr-ff-o': { stroke: 'tinta-2' }, 'sr-ff': { stroke: 'blanco' }, 'sr-ff-p': { fill: 'blanco', stroke: 'tinta-2' },
  'sr-fg-o': { stroke: 'blanco' }, 'sr-fg': { stroke: 'tinta' }, 'sr-fg-p': { fill: 'tinta', stroke: 'blanco' },
  'sr-fs-o': { stroke: 'blanco' }, 'sr-fs': { stroke: 'cascara.oscuro' }, 'sr-fs-p': { fill: 'cascara.oscuro', stroke: 'blanco' },
  'sr-det-linea': { stroke: 'tinta-2' }, 'sr-inst': { fill: 'blanco', stroke: 'tinta' }, 'sr-inst-l': { stroke: 'tinta' }, 'sr-inst-t': { fill: 'tinta' },
  // el enfriador de glicol empacado de la winterización (capítulo 26): el gabinete, el serpentín aleteado, las aspas, el
  // evaporador de placas, el tanque y las líneas del glicol en el acero; las válvulas de bola, las uniones, las bisagras y
  // el marco del controlador en la fundición; la base, el recibidor, el filtro secador, la bomba, los motores, el tablero
  // y los presostatos pintados; la tubería del propano, la válvula de expansión, la mirilla y las juntas soldadas de las
  // placas en el cobre; el compresor hermético, el aislamiento de la succión, las gomas y los cables en el caucho; el
  // visor de nivel y un piloto en el vidrio, el glicol del visor en el agua, el interruptor y el otro piloto en el
  // amarillo, el botón de rearme en el rojo de alerta; las rejillas en el gris de los huecos; la pantalla del controlador
  // en la tinta, con los dígitos blancos; el aire en flechas blancas con borde de tinta, como en el condensador evaporativo
  'eg-gal': 'acero', 'eg-ss': 'acero', 'eg-fin': 'acero', 'eg-blade': 'acero', 'eg-pipe': 'acero',
  'eg-cast': 'fundicion', 'eg-lever': 'fundicion', 'eg-ctrl': 'fundicion',
  'eg-paint': 'pintado', 'eg-motor': 'pintado', 'eg-pump': 'pintado', 'eg-panel': 'pintado',
  'eg-cu': 'cobre', 'eg-brass': 'cobre', 'eg-comp': 'caucho', 'eg-ins': 'caucho', 'eg-rub': 'caucho', 'eg-cable': 'caucho', 'eg-knob': 'caucho',
  'eg-glass': 'vidrio', 'eg-lamp': 'vidrio', 'eg-gly': 'agua', 'eg-yel': 'amarillo', 'eg-lamp2': 'amarillo', 'eg-red': { plano: 'alerta' },
  'eg-conc': 'concreto', 'eg-slot': { fill: 'hueco.medio' }, 'eg-warn': { fill: 'amarillo.cara' }, 'eg-pantalla': { fill: 'tinta-2' },
  '.eg-digito.iso-line': { stroke: 'blanco' }, 'eg-vidrio-v': { fill: 'vidrio.sombras.0' }, 'eg-indicador': { fill: 'oliva' },
  '.eg-malla.iso-line': { stroke: 'tinta-2' }, '.eg-placa.iso-line': { stroke: 'cobre.sombras.0' },
  'eg-flujo-o': { stroke: 'tinta-2' }, 'eg-flujo': { stroke: 'blanco' }, 'eg-flujo-p': { fill: 'blanco', stroke: 'tinta-2' },
  // el banco de hielo de la planta de frío (capítulo 26): el forro del tanque, la tapa, los soportes del haz, las líneas
  // del agua y la chaqueta del aislamiento del separador en el acero; los serpentines desnudos, los cabezales, las
  // válvulas y las bridas en la fundición (acero galvanizado); la lámina de adentro del tanque, el soplador, su motor,
  // las vigas, el control del espesor y los tubos de aire de PVC pintados; el pedestal de concreto; el poliuretano de las
  // paredes y de la tapa, en el corte, en el amarillo de los aislantes, como el congelador; el hielo en los tonos del
  // vidrio, que el congelador usa para la escarcha, y el anillo de hielo cortado, en la sombra más honda; el agua
  // translúcida con la opacidad de siempre, sus anillos en el azul oscuro del agua, las burbujas del aire blancas con
  // la casa de calderas de la planta de aceite (capítulo 28): la carcasa, el hogar, la cámara y los tubos de acero, la
  // chaqueta de lámina, el corte en la sombra más honda y la lana del corte en el amarillo; las válvulas y los
  // accesorios de fundición, los equipos pintados, los volantes y las manijas en el amarillo; el agua en corte
  // translúcida, la llama en los naranjas de lo caliente, el humo y el vapor en flechas blancas
  ...corte('cc'), 'cc-lana-cut': 'amarillo/corte1', 'cc-ss': 'acero', 'cc-pipe': 'acero', 'cc-clad': 'acero', 'cc-tubo': 'acero',
  'cc-glass': 'vidrio', 'cc-cast': 'fundicion', 'cc-lever': 'fundicion', 'cc-line': 'fundicion',
  'cc-paint': 'pintado', 'cc-motor': 'pintado', 'cc-pump': 'pintado', 'cc-burn': 'pintado', 'cc-pe': 'pintado', 'cc-coil': 'pintado',
  'cc-conc': 'concreto', 'cc-yel': 'amarillo', 'cc-mando': 'amarillo', 'cc-rub': 'caucho',
  'cc-boca': { fill: 'hueco.oscuro' }, 'cc-bore': { fill: 'hueco.claro' }, 'cc-dial': { fill: 'blanco' }, 'cc-visor': { fill: 'agua.sombras.0' },
  'cc-agua-cara': { fill: 'agua.sombras.0', 'fill-opacity': LIQ }, 'cc-agua-sup': { fill: 'agua.sombras.0', 'fill-opacity': LIQ_SUP },
  '.cc-agua .iso-line[data-tone="lo"]': { stroke: 'agua.oscuro' },
  'cc-llama': { fill: 'caliente.medio', stroke: 'caliente.oscuro' }, 'cc-llama-n': { fill: 'caliente.relleno' },
  'cc-flujo-o': { stroke: 'tinta-2' }, 'cc-flujo': { stroke: 'blanco' }, 'cc-flujo-p': { fill: 'blanco', stroke: 'tinta-2' },
  // borde azul; el agua en flechas blancas con borde de tinta, como en el condensador evaporativo
  'bh-gal': 'acero', 'bh-ss': 'acero', 'bh-pipe': 'acero', 'bh-jk': 'acero', 'bh-panel': 'acero', 'bh-ins': 'acero',
  'bh-tube': 'fundicion', 'bh-cast': 'fundicion', 'bh-lever': 'fundicion',
  'bh-steel': 'pintado', 'bh-paint': 'pintado', 'bh-motor': 'pintado', 'bh-blower': 'pintado', 'bh-pvc': 'pintado',
  'bh-conc': 'concreto', 'bh-pu': 'amarillo/corte1', 'bh-ice': 'vidrio', 'bh-ice-cut': 'vidrio/corte',
  'bh-agua-cara': { fill: 'agua.sombras.0', 'fill-opacity': LIQ }, 'bh-agua-sup': { fill: 'agua.sombras.0', 'fill-opacity': LIQ_SUP },
  '.bh-agua .iso-line[data-tone="lo"]': { stroke: 'agua.oscuro' }, 'bh-anillo': { stroke: 'agua.oscuro' },
  'bh-burbuja': { fill: 'blanco', stroke: 'azul' }, 'bh-visor-agua': { fill: 'agua.sombras.0' }, 'bh-visor-aire': { fill: 'eje' },
  'bh-flujo-o': { stroke: 'tinta-2' }, 'bh-flujo': { stroke: 'blanco' }, 'bh-flujo-p': { fill: 'blanco', stroke: 'tinta-2' },
  // el paquete del compresor de tornillo C-401 (capítulo 26): los rotores, los vástagos, los ejes, el acople y los
  // volantes en el acero; la tubería del amoníaco y del aceite, las válvulas, la de seguridad, los botones y la carcasa
  // del compresor en la fundición (acero al carbono y hierro fundido, como las líneas del condensador evaporativo); el
  // separador, la base, el bastidor, los motores, la bomba y el tablero pintados; la cara del corte de la carcasa en la
  // sombra más honda de la fundición; la losa de concreto; la guarda del acople amarilla; la parada de emergencia en el
  // rojo de alerta; las esferas de los manómetros blancas y la pantalla en el gris oscuro de los huecos, con sus
  // renglones en el gris claro; el vidrio del visor y el aceite que se ve por él; el círculo del detalle y su línea en
  // la tinta; las flechas blancas con borde de tinta, como en el condensador evaporativo
  'ct-ss': 'acero', 'ct-rotor': 'acero', 'ct-wheel': 'acero',
  'ct-pipe': 'fundicion', 'ct-cast': 'fundicion', 'ct-lever': 'fundicion', 'ct-comp': 'fundicion', 'ct-psv': 'fundicion',
  'ct-boton': 'fundicion', 'ct-cut-c': 'fundicion/corte',
  'ct-vessel': 'pintado', 'ct-paint': 'pintado', 'ct-motor': 'pintado', 'ct-pump': 'pintado', 'ct-panel': 'pintado',
  'ct-conc': 'concreto', 'ct-yel': 'amarillo', 'ct-paro': { plano: 'alerta' },
  'ct-bore': { fill: 'hueco.claro' }, 'ct-dial': { fill: 'blanco' }, 'ct-screen': { fill: 'hueco.oscuro' },
  '.ct-pantalla.iso-line': { stroke: 'eje' }, 'ct-vidrio': { fill: 'vidrio.sombras.0', 'fill-opacity': 0.7 },
  'ct-aceite': { fill: 'aceite.sombras.0', 'fill-opacity': 0.85 },
  'ct-det-fondo': { fill: 'blanco' }, 'ct-det-marco': { stroke: 'tinta-2' }, 'ct-det-marca': { stroke: 'tinta-2' }, 'ct-det-linea': { stroke: 'tinta-2' },
  'ct-flujo-o': { stroke: 'tinta-2' }, 'ct-flujo': { stroke: 'blanco' }, 'ct-flujo-p': { fill: 'blanco', stroke: 'tinta-2' },
  // florentino (capítulo 10): agua abajo, aceite arriba
  ...corte('fl'), 'fl-ss': 'acero', 'fl-in': 'acero/dentro', 'fl-pipe': 'acero', 'fl-trim': 'acero', 'fl-cast': 'fundicion',
  'fl-lever': 'fundicion', 'fl-cu': 'cobre', 'fl-tierra': 'caucho', 'fl-glw': 'agua', 'fl-glo': 'aceite',
  'fl-bore': { fill: 'hueco.claro' }, 'fl-bore-dk': { fill: 'hueco.oscuro' }, 'fl-malla': { fill: 'hueco.medio' },
  'fl-agua-cara': { fill: 'agua.sombras.0', 'fill-opacity': LIQ }, 'fl-agua-sup': { fill: 'agua.sombras.0', 'fill-opacity': LIQ_SUP },
  'fl-inter': { fill: 'agua.sombras.0', 'fill-opacity': LIQ_SUP },
  'fl-aceite-cara': { fill: 'aceite.sombras.0', 'fill-opacity': 0.7 }, 'fl-aceite-sup': { fill: 'aceite.sombras.0', 'fill-opacity': 0.5 },
  'fl-gota': { fill: 'aceite.oscuro' }, 'fl-brillo': { fill: 'aceite.tapa' },
  '.fl-aceite .iso-line[data-tone="hi"],.fl-liq .iso-line[data-tone="hi"]': { stroke: 'aceite.oscuro' },
  '.fl-aceite .iso-line[data-tone="mid"],.fl-liq .iso-line[data-tone="mid"]': { stroke: 'aceite.medio' },
  '.fl-agua .iso-line[data-tone="lo"]': { stroke: 'agua.oscuro' },
  'fl-flujo': { stroke: 'azul' }, 'fl-flujo-p': { fill: 'azul' }, 'fl-flujo-ac': { stroke: 'aceite.oscuro' }, 'fl-flujo-ac-p': { fill: 'aceite.oscuro' },
  // la mezcladora de cintas de la premezcla (mezcladora-cintas/, capítulo 9): la artesa, la cinta exterior, el eje y las
  // conexiones en el acero (por dentro, un paso más oscuro; el corte en la sombra más honda); la cinta interior en el gris
  // más hondo de los metales, para no confundirla con la exterior; los soportes y las válvulas en la fundición; el bastidor,
  // la tarima, el reductor y el motor pintados; la guarda y el interruptor en el amarillo; el fuelle, los empaques y la
  // empaquetadura en el caucho, la bocina en el cobre y la grasa en el aceite; el lote en el sólido, y lo que queda hundido
  // detrás del corte, con su tono oscuro muy claro encima
  'mzc-ss': 'acero', 'mzc-ext': 'acero', 'mzc-eje': 'acero', 'mzc-in': 'acero/dentro', 'mzc-cut': 'acero/corte', 'mzc-cut1': 'acero/corte1',
  'mzc-int': { '--anatomy-paper': 'metal.medio', '--anatomy-face': 'metal.medio', '--anatomy-top': 'metal.relleno', '--anatomy-shade-0': 'metal.oscuro', '--anatomy-shade-1': 'metal.oscuro', '--anatomy-shade-2': 'metal.medio', '--anatomy-shade-3': 'metal.medio' },
  'mzc-cast': 'fundicion', 'mzc-cut-cast': 'fundicion/corte', 'mzc-paint': 'pintado', 'mzc-cut-p': 'pintado/corte', 'mzc-yel': 'amarillo', 'mzc-rub': 'caucho', 'mzc-tela': 'concreto/claro',
  'mzc-bron': 'cobre/corte', 'mzc-emp': { plano: 'caucho.cara' }, 'mzc-emp-l': { stroke: 'eje' }, 'mzc-grasa': 'aceite/corte1', 'mzc-aire': { plano: 'blanco' }, 'mzc-rodillo': { fill: 'acero.tapa', stroke: 'tinta' },
  'mzc-se-f': { fill: 'solido.sombras.2' }, 'mzc-se-t': { fill: 'solido.cara' }, 'mzc-se-x': { fill: 'solido.sombras.0' }, 'mzc-g0': { stroke: 'solido.sombras.0' }, 'mzc-g1': { stroke: 'solido.tapa' },
  'mzc-hund': { fill: 'solido.oscuro', 'fill-opacity': 0.26 }, 'mzc-hund-l': { stroke: 'solido.oscuro' },
  'mzc-hueco': { fill: 'hueco.oscuro' }, 'mzc-reja': { stroke: 'acero.sombras.2' }, 'mzc-trazos': { stroke: 'tinta' },
  'mzc-fs-o': { stroke: 'blanco' }, 'mzc-fs': { stroke: 'solido.oscuro' }, 'mzc-fs-p': { fill: 'solido.oscuro', stroke: 'blanco' },
  'mzc-ff-o': { stroke: 'tinta-2' }, 'mzc-ff': { stroke: 'blanco' }, 'mzc-ff-p': { fill: 'blanco', stroke: 'tinta-2' },
  'mzc-fg-o': { stroke: 'blanco' }, 'mzc-fg': { stroke: 'tinta' }, 'mzc-fg-p': { fill: 'tinta', stroke: 'blanco' },
  'mzc-det-fondo': { fill: 'blanco' }, 'mzc-det-marco': { stroke: 'tinta-2' }, 'mzc-det-marca': { stroke: 'tinta' }, 'mzc-det-linea': { stroke: 'tinta-2' },
  // mezclador estático (capítulo 15): el ácido entra al agua
  ...corte('mz'), 'mz-cut-w': 'fundicion/corte', 'mz-cut-gk': 'caucho/corte', 'mz-ss': 'acero', 'mz-weld': 'fundicion',
  'mz-trim': 'acero', 'mz-sub': 'agua', 'mz-el': 'acero', 'mz-gasket': 'caucho', 'mz-lance': 'acero', 'mz-lance-sub': 'agua',
  'mz-bore': { fill: 'hueco.claro' }, 'mz-bore-dark': { fill: 'hueco.oscuro' }, 'mz-flujo': { stroke: 'azul' }, 'mz-flecha': { fill: 'azul' },
  // homogeneizador (capítulo 15): el bloque y el cabezal de acero, sus piezas un paso más claras en el corte, el anillo
  // de impacto de metal duro (fundición), la leche que moja los conductos (agua) y el aceite de los actuadores
  'hm-cut': 'acero/corte', 'hm-cut1': 'acero/corte1', 'hm-cut-c': 'fundicion/corte', 'hm-cut-p': 'pintado/corte',
  'hm-cut-gk': 'caucho/corte', 'hm-ss': 'acero', 'hm-trim': 'acero', 'hm-plunger': 'acero', 'hm-rod': 'pintado',
  'hm-hard': 'fundicion', 'hm-cast': 'fundicion', 'hm-paint': 'pintado', 'hm-rubber': 'caucho', 'hm-sub': 'agua',
  'hm-oil': 'aceite', 'hm-spring': 'acero', 'hm-pipe': 'acero', 'hm-oil-liq': { fill: 'aceite.sombras.0', 'fill-opacity': 0.55 },
  'hm-flujo': { stroke: 'azul' }, 'hm-flecha': { fill: 'azul' }, 'hm-det-fondo': { fill: 'blanco' },
  'hm-det-marco': { stroke: 'tinta-2' }, 'hm-det-marca': { stroke: 'tinta-2' }, 'hm-det-linea': { stroke: 'tinta-2' },
  // congelador de lecho fluidizado (capítulo 16): paneles pintados con el poliuretano en el corte (amarillo), las arvejas
  // en los tonos del sólido, la escarcha en el del vidrio y la línea de succión aislada en el del caucho
  'cg-cut': 'acero/corte', 'cg-cut1': 'acero/corte1', 'cg-foam': 'amarillo/corte1', 'cg-ss': 'acero', 'cg-panel': 'pintado',
  'cg-motor': 'pintado', 'cg-cast': 'fundicion', 'cg-spring': 'fundicion', 'cg-tube': 'acero', 'cg-ins': 'caucho',
  'cg-bore': { fill: 'hueco.oscuro' }, 'cg-dark': { fill: 'hueco.oscuro' }, 'cg-gap': { fill: 'hueco.medio' },
  'cg-fin': { stroke: 'acero.sombras.1' }, 'cg-frost': { stroke: 'vidrio.cara' },
  'cg-bed-f': { fill: 'solido.sombras.0' }, 'cg-bed-t': { fill: 'solido.sombras.2' }, 'cg-pe': { fill: 'solido.cara' },
  'cg-ph': { fill: 'solido.tapa' }, 'cg-pe-c': { stroke: 'solido.sombras.1' },
  'cg-pea': { fill: 'solido.cara', stroke: 'solido.oscuro' }, 'cg-pea-t': { fill: 'solido.tapa', stroke: 'solido.oscuro' },
  'cg-pea-h': { fill: 'blanco' }, 'cg-burb': { fill: 'blanco', stroke: 'solido.sombras.1' },
  'cg-flujo': { stroke: 'azul' }, 'cg-flecha': { fill: 'azul' }, 'cg-det-fondo': { fill: 'blanco' },
  'cg-det-marco': { stroke: 'tinta-2' }, 'cg-det-marca': { stroke: 'tinta-2' }, 'cg-det-linea': { stroke: 'tinta-2' },
  // clarificador de placas (capítulo 17): tanque de concreto, placas y canaleta de acero inoxidable, barredor de
  // fundición con paletas pintadas y zapatas de caucho; el lodo y el flóculo en los tonos del sólido, el agua más clara
  // que en los demás cortes (es un tanque hondo y se mira a través de ella) y el detalle casi opaco, como un corte en 2D
  'cp-cut': 'acero/corte', 'cp-cut1': 'acero/corte1', 'cp-cut-c': 'concreto/corte', 'cp-conc': 'concreto', 'cp-ss': 'acero',
  'cp-pipe': 'acero', 'cp-paint': 'pintado', 'cp-frp': 'pintado', 'cp-cast': 'fundicion', 'cp-chain': 'fundicion',
  'cp-rubber': 'caucho', 'cp-lodo': 'solido', 'cp-lodo-c': 'solido/corte', 'cp-bore': { fill: 'hueco.oscuro' },
  'cp-agua-cara': { fill: 'agua.sombras.0', 'fill-opacity': 0.3 }, 'cp-agua-sup': { fill: 'agua.sombras.0', 'fill-opacity': LIQ_SUP },
  'cp-agua-det': { fill: 'agua.sombras.0', 'fill-opacity': 0.8 }, '.cp-agua .iso-line[data-tone="lo"]': { stroke: 'agua.oscuro' },
  'cp-lodo-pel': { fill: 'solido.sombras.0' }, 'cp-floc': { fill: 'solido.oscuro' },
  'cp-flujo': { stroke: 'azul' }, 'cp-flecha': { fill: 'azul' }, 'cp-flujo-l': { stroke: 'solido.oscuro' }, 'cp-flecha-l': { fill: 'solido.oscuro' },
  'cp-det-fondo': { fill: 'blanco' }, 'cp-det-marco': { stroke: 'tinta-2' }, 'cp-det-marca': { stroke: 'tinta-2' }, 'cp-det-linea': { stroke: 'tinta-2' },
  // válvula de control (capítulo 13)
  '.vc-cut,.vc-cut-tr,.vc-cut-gk,.vc-cut-pk,.vc-cut-rb': 'acero/corte', 'vc-cut-tr': 'acero/corte1', 'vc-cut-gk': 'caucho/corte',
  'vc-cut-pk': 'caucho/corte', 'vc-cut-rb': 'caucho/corte', 'vc-trim': 'acero', 'vc-paint': 'pintado', 'vc-pack': 'caucho',
  'vc-rubber': 'caucho', 'vc-copper-fit': 'cobre', 'vc-copper': 'cobre', 'vc-cast': 'fundicion', 'vc-gasket': 'caucho',
  // impulsores (capítulo 14)
  'im-ss': 'acero', 'im-sh': 'pintado', 'im-hw': 'fundicion', 'im-gh': { material: 'acero', opacity: 0.5 }, 'im-cut': 'acero/corte',
  'im-bore': { fill: 'hueco.medio', stroke: 'hueco.oscuro' }, 'im-sock': { fill: 'hueco.oscuro' },
  // impulsores de bomba (capítulo 11): el anillo de desgaste es de bronce; la carcasa del axial, de fundición
  'ib-ss': 'acero', 'ib-sh': 'pintado', 'ib-hw': 'fundicion', 'ib-ring': 'cobre', 'ib-cast': 'fundicion',
  'ib-cut': 'acero/corte', 'ib-cut-c': 'fundicion/corte', 'ib-bore': { fill: 'hueco.medio', stroke: 'hueco.oscuro' },
  // la figura humana de referencia (persona.mjs): la persona de 1,75 m o la mano, el corte del antebrazo y la sombra en
  // el piso; las usan la línea de vapor (capítulo 21) y los impulsores de bomba (capítulo 11)
  'ps-persona': 'persona', 'ps-persona-corte': 'persona/corte', 'ps-sombra': { fill: 'persona.sombras.0', 'fill-opacity': 0.35 },
  // filtro prensa (capítulo 18): la torta, la suspensión y el agua del lavado
  '.fp-cake .iso-fill,.fp-cake .iso-top': { fill: 'solido.cara' }, '.fp-cake .iso-top': { fill: 'solido.tapa' },
  '.fp-cake .iso-shade[data-shade="0"]': { fill: 'solido.sombras.0' }, '.fp-cake .iso-shade[data-shade="1"]': { fill: 'solido.sombras.1' },
  '.fp-cake .iso-shade[data-shade="2"]': { fill: 'solido.sombras.2' }, '.fp-cake .iso-shade[data-shade="3"]': { fill: 'solido.sombras.3' },
  '.fp-cake .iso-line': { stroke: 'solido.oscuro' }, '.fp-slurry .iso-fill,.fp-slurry .iso-shade': { fill: 'suspension.relleno' },
  '.fp-wash .iso-fill,.fp-wash .iso-shade': { fill: 'agua.sombras.0' }, 'fp-flow': { stroke: 'azul' }, 'fp-feed': { stroke: 'suspension.medio' },
  'fp-level': { stroke: 'azul' }, '.fp-over .fp-cake .iso-line': { stroke: 'alerta' }, 'fp-setpoint': { stroke: 'alerta' },
  // el silo del carbonato (silo/, capítulo 8): la envolvente, el tornillo, el canal y la tubería de acero (el corte en la
  // sombra más honda); las bridas menudas, los instrumentos y las válvulas en la fundición; las columnas, el motorreductor,
  // la compuerta y la baranda pintados; la celda de carga en el amarillo; la conexión a tierra en el cobre; los empaques,
  // el fuelle y las mangueras en el caucho; las mangas, de fieltro, en el tono claro del concreto; el carbonato en el
  // sólido, con las franjas un paso más oscuras; el aire en el azul
  'slo-cut': 'acero/corte', 'slo-cut-p': 'pintado/corte', 'slo-goma': 'caucho/corte', 'slo-ss': 'acero', 'slo-eje': 'acero', 'slo-cast': 'fundicion',
  'slo-paint': 'pintado', 'slo-conc': 'concreto', 'slo-celda': 'amarillo', 'slo-cobre': 'cobre', 'slo-goma3': 'caucho', 'slo-tela': 'concreto/claro', 'slo-polvo': 'solido',
  'slo-bore': { fill: 'hueco.oscuro' }, 'slo-alambre': { stroke: 'tinta-2' },
  'slo-polvo-c': { fill: 'solido.cara' }, 'slo-polvo-b': { fill: 'solido.sombras.2' }, 'slo-grano': { fill: 'solido.oscuro' }, 'slo-polvo-line': { stroke: 'solido.oscuro' },
  'slo-grueso': { fill: 'solido.oscuro' }, 'slo-fino': { fill: 'solido.sombras.0' },
  'slo-flujo': { stroke: 'azul' }, 'slo-flecha': { fill: 'azul' }, 'slo-flujo-s': { stroke: 'solido.oscuro' }, 'slo-flecha-s': { fill: 'solido.oscuro' },
  'slo-ruptura': { stroke: 'tinta' }, 'slo-det-fondo': { fill: 'blanco' }, 'slo-det-marco': { stroke: 'tinta-2' }, 'slo-det-marca': { stroke: 'tinta-2' }, 'slo-det-linea': { stroke: 'tinta-2' },
  // prensa de tornillo (capítulo 18): la jaula, el tornillo y la capota de acero; la caja de la entrada, los bastidores,
  // el anillo y el reductor de fundición; las hojuelas y la torta en los tonos del sólido (sueltas, con huecos, a la
  // entrada; cada vez más oscuras hacia la salida); el aceite en los del aceite; la tuerca del husillo, de bronce
  'pt-cut': 'acero/corte', 'pt-cut-c': 'fundicion/corte', 'pt-ss': 'acero', 'pt-bar': 'acero', 'pt-pipe': 'acero',
  'pt-cast': 'fundicion', 'pt-paint': 'pintado', 'pt-bronze': 'cobre',
  'pt-torta': 'solido', 'pt-torta-c': 'solido/corte', 'pt-heap': 'solido', 'pt-oil-slot': 'aceite', 'pt-bore': { fill: 'hueco.oscuro' },
  'pt-glass': { fill: 'vidrio.sombras.0' }, 'pt-void': { fill: 'hueco.medio' }, 'pt-mat2': { fill: 'solido.sombras.2' },
  'pt-mat1': { fill: 'solido.sombras.1' }, 'pt-mat0': { fill: 'solido.sombras.0' }, 'pt-lam': { fill: 'solido.sombras.2' },
  'pt-hoj': { fill: 'solido.cara', stroke: 'solido.oscuro' }, 'pt-hoj-s': { fill: 'solido.tapa', stroke: 'solido.sombras.0' },
  'pt-part': { fill: 'solido.cara', stroke: 'solido.oscuro' }, 'pt-mat-edge': { stroke: 'solido.oscuro' },
  'pt-oil': { fill: 'aceite.sombras.0' }, 'pt-oil-drop': { fill: 'aceite.sombras.0', stroke: 'aceite.oscuro' },
  'pt-oil-cara': { fill: 'aceite.sombras.0', 'fill-opacity': 0.7 }, 'pt-oil-sup': { fill: 'aceite.sombras.0', 'fill-opacity': 0.5 },
  'pt-oil-rip': { stroke: 'aceite.oscuro' }, 'pt-flujo': { stroke: 'solido.oscuro' }, 'pt-flecha': { fill: 'solido.oscuro' },
  'pt-flujo-a': { stroke: 'aceite.oscuro' }, 'pt-flecha-a': { fill: 'aceite.oscuro' }, 'pt-det-fondo': { fill: 'blanco' },
  'pt-det-marco': { stroke: 'tinta-2' }, 'pt-det-marca': { stroke: 'tinta-2' }, 'pt-det-linea': { stroke: 'tinta-2' },
  // separadora de discos (capítulo 19): el tazón, los discos y lo fijo de arriba de acero, el bastidor de fundición, el
  // motor pintado, la rueda de bronce (cobre) y el sello y los cojines de caucho; el liviano en los tonos del aceite y el
  // pesado y el agua de maniobra en los del agua, casi opacos (la parte de atrás de la pila queda tapada, como en un corte
  // en 2D); la mezcla en el tono claro del aceite con pintas de agua; el sólido en los tonos del sólido
  'sd-cut': 'acero/corte', 'sd-cut1': 'acero/corte1', 'sd-cut-c': 'fundicion/corte', 'sd-cut-r': 'caucho/corte',
  'sd-ss': 'acero', 'sd-pipe': 'acero', 'sd-cast': 'fundicion', 'sd-paint': 'pintado', 'sd-rubber': 'caucho', 'sd-bronze': 'cobre',
  'sd-bore': { fill: 'hueco.oscuro' },
  'sd-oil': { fill: 'aceite.sombras.0', 'fill-opacity': 0.85 }, 'sd-water': { fill: 'agua.sombras.0', 'fill-opacity': 0.85 },
  'sd-opw': { fill: 'agua.sombras.0', 'fill-opacity': 0.85 }, 'sd-mix': { fill: 'aceite.cara', 'fill-opacity': 0.9 },
  'sd-speck': { fill: 'agua.oscuro' }, 'sd-sed': { fill: 'solido.sombras.2' }, 'sd-grain': { fill: 'solido.oscuro' },
  'sd-sed-line': { stroke: 'solido.oscuro' },
  'sd-flujo-a': { stroke: 'aceite.oscuro' }, 'sd-flecha-a': { fill: 'aceite.oscuro' }, 'sd-flujo-w': { stroke: 'azul' }, 'sd-flecha-w': { fill: 'azul' },
  'sd-flujo-m': { stroke: 'tinta-2' }, 'sd-flecha-m': { fill: 'tinta-2' }, 'sd-flujo-s': { stroke: 'solido.oscuro' }, 'sd-flecha-s': { fill: 'solido.oscuro' },
  'sd-film-w': { fill: 'agua.oscuro' }, 'sd-film-w-line': { stroke: 'azul' }, 'sd-film-o': { fill: 'aceite.sombras.0' }, 'sd-film-o-line': { stroke: 'aceite.oscuro' },
  'sd-drop-w': { fill: 'agua.oscuro', stroke: 'azul' }, 'sd-drop-o': { fill: 'aceite.cara', stroke: 'aceite.oscuro' }, 'sd-drop-s': { fill: 'solido.oscuro' },
  'sd-det-fondo': { fill: 'blanco' }, 'sd-det-marco': { stroke: 'tinta-2' }, 'sd-det-marca': { stroke: 'tinta-2' }, 'sd-det-linea': { stroke: 'tinta-2' },
  // ciclón de Stairmand (capítulo 20): el ciclón, la tolva y los ductos de acero inoxidable, el adentro del ducto de
  // entrada (lo que se ve por la boca) con el fondo seco del acero, la válvula rotativa y su caja de fundición, el
  // motorreductor y las patas pintados, los pedestales de concreto; el polvo y las partículas en los tonos del sólido
  // (las gruesas, el oscuro; las finas, la sombra más honda); el gas en el azul y el polvo que baja en el sólido oscuro
  'ci-cut': 'acero/corte', 'ci-cut1': 'acero/corte1', 'ci-cut-c': 'fundicion/corte', 'ci-ss': 'acero', 'ci-plate': 'acero',
  'ci-in': 'acero/fondo', 'ci-cast': 'fundicion', 'ci-paint': 'pintado', 'ci-conc': 'concreto', 'ci-polvo': 'solido',
  'ci-bore': { fill: 'hueco.oscuro' }, 'ci-polvo-c': { fill: 'solido.sombras.2' }, 'ci-grano': { fill: 'solido.oscuro' },
  'ci-polvo-line': { stroke: 'solido.oscuro' }, 'ci-grueso': { fill: 'solido.oscuro' }, 'ci-fino': { fill: 'solido.sombras.0' },
  'ci-flujo': { stroke: 'azul' }, 'ci-flecha': { fill: 'azul' }, 'ci-flujo-s': { stroke: 'solido.oscuro' }, 'ci-flecha-s': { fill: 'solido.oscuro' },
  'ci-giro': { stroke: 'tinta-2' }, 'ci-giro-p': { fill: 'tinta-2' }, 'ci-det-fondo': { fill: 'blanco' },
  'ci-det-marco': { stroke: 'tinta-2' }, 'ci-det-marca': { stroke: 'tinta-2' }, 'ci-det-linea': { stroke: 'tinta-2' },
  // línea de vapor (capítulo 21): el tubo, las bridas, la zapata y la trampa de acero al carbono (fundición), el tubo por
  // dentro con el fondo seco del acero; la chaqueta de aluminio, sus bandas, los espárragos y el vástago en el acero; la
  // lana mineral (y el relleno de las chaquetas desmontables) en el amarillo de los aislantes, como el poliuretano del
  // congelador; las chaquetas desmontables de tela en el caucho; la viga, las guías, las correas y el volante pintados; el
  // condensado en el agua; el vapor y el condensado en el azul; el perfil de temperatura en el naranja del calor
  'lv-cs-cut': 'fundicion/corte', 'lv-al-cut': 'acero/corte', 'lv-wool-cut': 'amarillo/corte1', 'lv-fill-cut': 'amarillo/corte1',
  'lv-paint-cut': 'pintado/corte', 'lv-cs': 'fundicion', 'lv-cast': 'fundicion', 'lv-in': 'acero/fondo', 'lv-al': 'acero',
  'lv-band': 'acero', 'lv-bolt': 'acero', 'lv-stem': 'acero', 'lv-paint': 'pintado', 'lv-strap': 'pintado', 'lv-wool': 'amarillo',
  'lv-blanket': 'caucho', 'lv-gasket': 'caucho', 'lv-agua': 'agua',
  'lv-flujo': { stroke: 'azul' }, 'lv-flecha': { fill: 'azul' }, 'lv-cond': { stroke: 'azul' }, 'lv-cond-p': { fill: 'azul' },
  'lv-perfil': { stroke: 'naranja' }, 'lv-perfil-p': { fill: 'naranja' }, 'lv-eje': { stroke: 'tinta-2' }, 'lv-eje-p': { fill: 'tinta-2' },
  'lv-guia': { stroke: 'guia' }, 'lv-det-fondo': { fill: 'blanco' }, 'lv-det-marco': { stroke: 'tinta-2' },
  'lv-det-marca': { stroke: 'tinta-2' }, 'lv-det-linea': { stroke: 'tinta-2' },
  // tubo de retención de E-201 y su válvula de desvío (capítulo 25): el tubo, las líneas, las válvulas, el soporte y los
  // vástagos en el acero inoxidable, por dentro (en el corte) con la cara de adentro y el corte en la sombra más honda
  // (lo que va dentro de otra pieza cortada, en la siguiente); las cabezas de los instrumentos y de control y el
  // colector del aire en la fundición; el bastidor de E-201 pintado; sellos, mangueras y patas en el caucho; la mirilla
  // en el vidrio; el jugo en los tonos del aceite, como en el TASTE; el resorte en corte como un alambre de acero; el
  // jugo que fluye en el azul
  ...corte('tr'), 'tr-cut1': 'acero/corte1', 'tr-rubber-cut': 'caucho/corte', 'tr-ss': 'acero', 'tr-stem': 'acero', 'tr-spring': 'acero',
  'tr-plate': 'acero', 'tr-in': 'acero/dentro', 'tr-cast': 'fundicion', 'tr-paint': 'pintado', 'tr-rubber': 'caucho', 'tr-hose': 'caucho',
  'tr-glass': 'vidrio', 'tr-bore': { fill: 'hueco.oscuro' }, 'tr-disp': { fill: 'tinta', stroke: 'tinta-2' },
  'tr-jugo': { fill: 'aceite.sombras.0', 'fill-opacity': 0.5 }, 'tr-wire-e': { stroke: 'tinta-2' }, 'tr-wire': { stroke: 'acero.sombras.1' },
  'tr-wire-hi': { stroke: 'acero.tapa' }, 'tr-flujo': { stroke: 'azul' }, 'tr-flecha': { fill: 'azul' },
  'tr-det-fondo': { fill: 'blanco' }, 'tr-det-marco': { stroke: 'tinta-2' }, 'tr-det-marca': { stroke: 'tinta-2' }, 'tr-det-linea': { stroke: 'tinta-2' },
  // alambique de cobre, simple y con columna (capítulo 31): el cobre de la vasija, el capitel, el cuello, el serpentín, la
  // columna y el condensador; la camisa, el tanque, la tubería y las patas en el acero; el vidrio de la mirilla, del visor, de
  // la cabeza y del densímetro; el agua de enfriamiento en corte translúcida; el líquido que hierve y el destilado, con los
  // tonos que lleva cada recipiente, los pone libro.mjs (variables --st-*, de la rampa del agua al aceite: lo más rico en el
  // volátil, en el tono del aceite; lo más pobre, en el del agua); los rótulos de los recipientes (cabezas, corazón y colas)
  // llevan en la base el mismo tono que su líquido
  'cu': 'cobre', 'st-glass': 'vidrio',
  '.st-water .iso-fill,.st-water .iso-shade,.st-water .iso-top': { fill: 'agua.sombras.0' }, '.st-water .iso-line': { stroke: 'agua.oscuro' },
  'st-tag0': { '--anatomy-top': 'cascara.medio', '--anatomy-paper': 'cascara.medio' },
  'st-tag1': { '--anatomy-top': 'aceite.medio', '--anatomy-paper': 'aceite.medio' },
  'st-tag2': { '--anatomy-top': 'agua.oscuro', '--anatomy-paper': 'agua.oscuro' },
  'st-vap': { fill: 'gas.relleno' }, 'st-liq': { fill: 'agua.oscuro' }, 'st-surf': { stroke: 'azul' }, 'st-bub': { fill: 'blanco', stroke: 'azul' },
  'st-drop': { fill: 'agua.oscuro' }, 'st-col': { fill: 'agua.oscuro', stroke: 'azul' },
  'st-dist': { '--anatomy-paper': 'aceite.medio', '--anatomy-top': 'aceite.medio', '--anatomy-shade-0': 'aceite.oscuro', '--anatomy-shade-1': 'aceite.oscuro', '--anatomy-shade-2': 'aceite.oscuro', '--anatomy-shade-3': 'aceite.medio' },
  '.st-dist .iso-line': { stroke: 'tinta-2' }, 'st-stream': { stroke: 'aceite.oscuro' },
  'st-k0': { fill: 'cascara.oscuro' }, 'st-k1': { fill: 'aceite.oscuro' }, 'st-k2': { fill: 'azul' },
  'st-tbub': { fill: 'blanco', stroke: 'tinta-2' }, 'st-funnel': { fill: 'cobre.cara', stroke: 'guia' },
  'st-hole': { fill: 'hueco.oscuro', stroke: 'guia' }, 'st-drip': { fill: 'aceite.medio', stroke: 'aceite.oscuro' },
  'st-led': { fill: 'tinta-2', stroke: 'tinta' }, '.st-led.on': { fill: 'alerta' },
  ...Object.fromEntries(['j0', 'j1', 'j2', ...Array.from({ length: 12 }, (_, i) => `t${i}`)].map((c) => [`st-${c}`, c[0] === 'j'
    ? { '--st-jc': 'aceite.medio', '--st-jc0': 'aceite.oscuro', '--st-je': 'tinta-2' } : { '--st-tc': 'aceite.medio', '--st-tc0': 'aceite.oscuro', '--st-te': 'tinta-2' }])),
  // separador V-102 (edición inglesa, capítulo 2)
  'sv-cav': 'acero/fondo', 'sv-cutface': 'acero/corte', 'sv-mesh': 'acero', 'sv-concrete': 'concreto',
  'sv-tick': { stroke: 'guia' }, 'sv-needle': { stroke: 'tinta' }, 'sv-hub': { fill: 'tinta' },
  'sv-liqface': { fill: 'agua.sombras.0', 'fill-opacity': LIQ }, 'sv-liqtop': { fill: 'agua.sombras.0', 'fill-opacity': LIQ_SUP },
  'sv-nnl': { stroke: 'azul' }, 'sv-nnlmark': { fill: 'azul' }, 'sv-lgliq': { fill: 'agua.oscuro' }, 'sv-lgvap': { fill: 'vidrio.cara' },
  // instalación de bombeo (capítulo de bombas; estas van en estilo/anatomia.css)
  'pb-cast': 'fundicion', 'pb-conc': 'concreto', 'pb-motor': 'pintado', 'pb-glass': 'vidrio',
  'pb-imp-e': { fill: 'metal.medio', stroke: 'tinta' }, 'pb-imp-f': { fill: 'metal.relleno', stroke: 'tinta' },
  'pb-vane-s': { fill: 'metal.oscuro' }, 'pb-vane': { fill: 'acero.sombras.2', stroke: 'tinta' }, 'pb-hub': { fill: 'acero.sombras.1', stroke: 'tinta' },
  'pb-nut': { fill: 'metal.medio', stroke: 'tinta' }, 'pb-bub': { fill: 'blanco', stroke: 'azul' }, 'pb-col': { fill: 'agua.oscuro' },
  'pb-rod': { fill: 'acero.sombras.2', stroke: 'tinta' }, 'pb-wheel': { fill: 'acero.sombras.1', stroke: 'tinta' },
  'pb-spoke': { stroke: 'metal.oscuro' }, 'pb-bolt': { fill: 'tinta' },
  '.fl-dial .fl-tick': { stroke: 'guia' }, 'fl-needle': { stroke: 'alerta' }, 'fl-redarc': { stroke: 'alerta' }, 'fl-hub': { fill: 'tinta' },
  // sistema flash (capítulo 30; sus fl-* pasan a sf-* en flash/libro.mjs): la cavidad del tambor seca y su corte, la malla
  // en el acero, el vidrio del visor y de la mirilla; el líquido que se ve en el corte, en el visor y en la mirilla, en
  // el azul del agua; el vapor y sus burbujas en la mirilla, con el naranja del vapor; las gotas y la niebla en el agua
  'sf-cav': 'acero/fondo', 'sf-cutface': 'acero/corte', 'sf-mesh': 'acero', 'sf-glass': 'vidrio', 'sf-glint': { stroke: 'blanco' },
  'sf-liqface': { fill: 'agua.sombras.0', 'fill-opacity': LIQ }, 'sf-liqtop': { fill: 'agua.sombras.0', 'fill-opacity': LIQ_SUP },
  'sf-bub': { fill: 'blanco', stroke: 'azul' }, 'sf-col': { fill: 'agua.oscuro', stroke: 'azul' }, 'sf-ptr': { fill: 'tinta' },
  'sf-sg-l': { fill: 'agua.oscuro' }, 'sf-sg-v': { fill: 'blanco' }, 'sf-bubv': { fill: 'blanco', stroke: 'azul' },
  'sf-mistdot': { fill: 'agua.oscuro' }, 'sf-gas': { stroke: 'naranja' }, 'sf-sheet': { stroke: 'azul' },
  'sf-drop': { fill: 'agua.oscuro', stroke: 'azul' }, 'sf-esc': { stroke: 'alerta' },
  '.sf-dial .sf-tick': { stroke: 'guia' }, 'sf-needle': { stroke: 'alerta' }, 'sf-redarc': { stroke: 'alerta' }, 'sf-hub': { fill: 'tinta' },
  // el ecofiltro (capítulo 39; sus ec-* pasan a ef-* en ecofiltro/libro.mjs): la cavidad de la torre seca y su corte, el
  // empaque y la malla en el acero, el pedestal de concreto; la biopelícula, un velo oliva sobre cada capa del lecho (su
  // opacidad la da el consumo de la capa); el agua del fondo, las gotas y los conos del riego en el azul del agua; la
  // ventana del ventilador A en los grises de los huecos. En el círculo: la lámina, la biopelícula, la película de agua,
  // el gas en el naranja del vapor y la flecha del H₂S en la tinta
  'ef-cav': 'acero/fondo', 'ef-cutface': 'acero/corte', 'ef-concrete': 'concreto', 'ef-pack': 'acero', 'ef-mesh': 'acero',
  'ef-glass': 'vidrio', 'ef-scr': { fill: 'tinta', stroke: 'tinta' }, 'ef-bio': { fill: 'oliva' },
  'ef-liqface': { fill: 'agua.sombras.0', 'fill-opacity': LIQ }, 'ef-liqtop': { fill: 'agua.sombras.0', 'fill-opacity': LIQ_SUP },
  'ef-drop': { fill: 'azul' }, 'ef-cone': { fill: 'azul' }, 'ef-fanin': { fill: 'tinta' }, 'ef-shroud': { fill: 'tinta-2', stroke: 'guia' },
  'ef-blade': { stroke: 'eje' }, 'ef-hubd': { fill: 'guia', stroke: 'eje' }, 'ef-hubc': { fill: 'eje' }, 'ef-float': { fill: 'alerta', stroke: 'tinta' },
  'ef-lamina': 'acero', 'ef-biopel': 'biopelicula', 'ef-pelicula': 'agua', 'ef-celula': { fill: 'oliva' },
  'ef-h2s': { stroke: 'tinta' }, 'ef-h2s-p': { fill: 'tinta' }, 'ef-h2s-cola': { stroke: 'tinta' }, 'ef-gas': { stroke: 'naranja' }, 'ef-gas-p': { fill: 'naranja' },
  'ef-det-fondo': { fill: 'blanco' }, 'ef-det-marco': { stroke: 'tinta-2' }, 'ef-det-marca': { stroke: 'tinta-2' }, 'ef-det-linea': { stroke: 'tinta-2' },
  // equipos de molienda y tamizadora (estos van en estilo/anatomia-molienda.css)
  'ml-cast': 'fundicion', 'ml-steel': 'acero', 'ml-conc': 'concreto', 'ml-motor': 'pintado', 'ml-gear': 'fundicion', 'ml-screen': 'acero',
  'ml-inside': 'acero/fondo', 'ml-belt': 'caucho', 'ml-cutface': { fill: 'acero.sombras.0', stroke: 'guia' },
  'ml-liner': { fill: 'caucho.cara', stroke: 'guia' }, 'ml-dark': { fill: 'hueco.medio' },
  '.ml-dial .ml-tick': { stroke: 'guia' }, 'ml-needle': { stroke: 'alerta' }, 'ml-hub': { fill: 'tinta' }, 'ml-dot': { fill: 'guia' },
  'ml-teeth': { stroke: 'guia' }, 'ml-hole': { fill: 'hueco.oscuro', stroke: 'guia' }, 'ml-bush': { fill: 'cobre.sombras.0', stroke: 'guia' },
  'ml-journal': { fill: 'metal.medio', stroke: 'guia' }, 'ml-keyway': { fill: 'hueco.oscuro' }, 'ml-coil': { stroke: 'guia' },
  'ds-groove': { stroke: 'tinta' }, 'ds-grain': { stroke: 'solido.oscuro' }, 'ds-speck': { fill: 'solido.oscuro' },
  'tz-paint': 'pintado', 'tz-steel': 'acero', 'tz-rubber': 'caucho', 'tz-bezel': 'caucho', 'tz-knob': 'caucho',
  'tz-hammer': 'fundicion', 'tz-cork': 'solido', 'tz-green': 'caucho', 'tz-red': { plano: 'alerta' }, 'tz-cordc': 'caucho',
  'tz-slot': { fill: 'hueco.oscuro', stroke: 'guia' }, 'tz-lcdwin': { fill: 'tinta', stroke: 'tinta' }, 'tz-seg': { fill: 'blanco' },
  '.tz-seg.off': { fill: 'tinta-2' }, 'tz-runled': { fill: 'tinta-2', stroke: 'tinta' }, '.tz-runled.on': { fill: 'alerta' },
  'tz-wire': { stroke: 'tinta-2' }, 'tz-grain': { stroke: 'solido.oscuro' },
  // intercambiadores de calor (capítulo 22): los cuatro del explorador (tubos y coraza, placas, doble tubo y
  // aeroenfriador). La coraza y el tubo exterior por dentro con el fondo seco del acero y su corte en la sombra más
  // honda; los cabezales de retorno y los de tapones de fundición; el bastidor de las placas y la cámara del
  // aeroenfriador pintados; las juntas de caucho; los tubos, los canales y el tubo interior en la rampa de temperatura
  // (ic-s, trazo; ic-f, relleno; ic-c, parada de degradado; de 0, frío, a 4, caliente) y las aspas en los grises del acero
  'hx-cav': 'acero/fondo', 'hx-cutface': 'acero/corte', 'hx-tbo': { stroke: 'tinta' }, 'hx-tbs': { stroke: 'blanco' },
  'hx-flow': { stroke: 'blanco' }, 'hx-plate': { fill: 'acero.cara', stroke: 'tinta' }, 'hx-plate-e': { fill: 'acero.sombras.0', stroke: 'tinta' },
  'hx-sp': { stroke: 'tinta' },
  'pl-gasket': 'caucho', 'pl-frame': 'pintado', 'pl-plate': 'acero/corte', 'pl-dot': { stroke: 'tinta' }, 'pl-drop': { fill: 'agua.oscuro', stroke: 'azul' },
  'dp-cast': 'fundicion', 'dp-tbd': { stroke: 'tinta' }, 'dp-tbs': { stroke: 'blanco' }, 'dp-flow': { stroke: 'blanco' },
  'dp-dot': { stroke: 'tinta' }, 'dp-drop': { fill: 'agua.oscuro', stroke: 'azul' }, 'dp-film': { fill: 'agua.oscuro' },
  'ac-sheet': 'pintado', 'ac-hdr': 'fundicion', 'ac-to': { stroke: 'tinta' }, 'ac-tx': { stroke: 'tinta' }, 'ac-th': { stroke: 'blanco' },
  'ac-flow': { stroke: 'blanco' }, 'ac-bl': { stroke: 'tinta' },
  'ic-s0': { stroke: 'azul' }, 'ic-s1': { stroke: 'agua.oscuro' }, 'ic-s2': { stroke: 'caliente.relleno' }, 'ic-s3': { stroke: 'caliente.medio' }, 'ic-s4': { stroke: 'caliente.oscuro' },
  'ic-f0': { fill: 'azul' }, 'ic-f1': { fill: 'agua.oscuro' }, 'ic-f2': { fill: 'caliente.relleno' }, 'ic-f3': { fill: 'caliente.medio' }, 'ic-f4': { fill: 'caliente.oscuro' },
  'ic-c0': { 'stop-color': 'azul' }, 'ic-c1': { 'stop-color': 'agua.oscuro' }, 'ic-c2': { 'stop-color': 'caliente.relleno' }, 'ic-c3': { 'stop-color': 'caliente.medio' }, 'ic-c4': { 'stop-color': 'caliente.oscuro' },
  'ic-l0': { fill: 'acero.sombras.0' }, 'ic-l1': { fill: 'acero.sombras.2' }, 'ic-l2': { fill: 'acero.cara' },
  // las flechas del aire del aeroenfriador: el frío que entra en el azul y el caliente que sale en el naranja
  'ic-aire-f': { stroke: 'azul' }, 'ic-aire-f-p': { fill: 'azul' }, 'ic-aire-c': { stroke: 'naranja' }, 'ic-aire-c-p': { fill: 'naranja' },
};

// Las piezas que los dibujos dejan en el tema del kit (el acero) y que son de otro material: el nombre de la pieza
// (data-name, como expresión regular) y su material. Van con las clases mat-* de estilo/anatomia.css.
const PIEZAS = {
  divisor: [[/^bandeja\d\.monton$/, 'solido']],
  planta: [
    [/^stand\.(c101[ab]\.block|e10[12]\.pier\d|cwpit|r101\.base|drain\.e101)$/, 'concreto'],
    [/^r101\.(post\d|rail[FB]|mid[FB]|lrail\d|lstand\d+)$/, 'amarillo'],
    [/^stand\.(rack\.|h101\.leg)/, 'pintado'],
    [/^c101[ab]\.(motor|tbox|skid|mfeet)$/, 'pintado'], [/^c101[ab]\.(casing|feet)$/, 'fundicion'],
  ],
};

// Las vistas del libro (sin .qmd), con lo propio de cada una: piezas (arriba), colores sueltos que el dibujo escribe
// en línea (style="fill:…", con el color tal como sale), granos (una rampa de tonos que se reparte por luminancia),
// degradados (el ácido del mezclador) y la capa de partículas de los molinos.
// el sistema flash: la bomba y las válvulas de fundición, el motor, las patas y la estructura pintados, la bancada de concreto
PIEZAS.flash = [
  [/^(stand\.base|stand\.cdrain)$/, 'concreto'],
  [/^stand\./, 'pintado'], [/^motor\./, 'pintado'], [/^pump\.guard$/, 'pintado'], [/^(pcv|lcv|fcv)\.(dia[LFU]|vent)$/, 'pintado'],
  [/^pump\.(casing|suction|sucfl|dneck|dfl|foot|frame|ffoot|sv\.(body|bonnet))$/, 'fundicion'],
  [/^(pcv|lcv|fcv)\.(body|bonnet|bflange|yoke\d|ytop)$/, 'fundicion'], [/^psv\.(pad|neck|body|bonnet|elbow)$/, 'fundicion'],
  [/^(steam\.valve\.(body|bonnet)|steam\.tee|sight\.(body|boss)|lg\.valve\d|p1\.tee|tf\.tee)$/, 'fundicion'],
];
// el ecofiltro: los ventiladores y sus motores pintados, las compuertas y las válvulas de fundición
PIEZAS.ecofiltro = [
  [/^fan[AB]\.(scroll|cradle|skid|bell|hub|mbell|mframe|mfan|tbox|mped|dflange)$/, 'pintado'], [/^(fcv\.(dia[LFU]|vent)|ps\.jbox|tk\.phbox|at[12]\.box)$/, 'pintado'],
  [/^(dmp[AB]\.body|fcv\.(body|bonnet|bflange|yoke\d|ytop)|ris\.(gv\.body|gv\.bonnet|cv|cv\.cap))$/, 'fundicion'],
];
const RAMPA_GRANO = ['solido.oscuro', 'solido.sombras.0', 'solido.sombras.1'];
export const VISTAS = {
  'almacenamiento-de-solidos/_silo': {},
  'separacion-por-membranas/_elemento-espiral': {},
  'lixiviacion-y-extraccion-solido-liquido/_extractor-banda': {},
  'agitacion/_impulsores': {},
  'agitacion/_tanque-agitado': {},
  'arrastre-de-vapor/_extractor': {},
  'bombas/_impulsores': {},
  'bombas/_instalacion': {},
  'bombas/_por-dentro': {},
  'calor-en-equipos/_linea-vapor': {},
  'condensacion-y-ebullicion/_condensador-arrastre': {},
  'condensacion-y-ebullicion/_termosifon': {},
  'destilacion-continua/_columna': {},
  'vacio-azeotropos/_columna-isometrica': {},
  'columnas-de-platos/_platos-isometrica': {},
  'columnas-empacadas/_columna-empacada': {},
  'transferencia-de-masa-entre-fases/_pared-mojada': {},
  'cristalizacion/_cristalizador': {},
  'extraccion-liquido-liquido/_karr': {},
  'refrigeracion-y-congelacion/_condensador-evaporativo': {},
  'humidificacion-y-torres-de-enfriamiento/_torre-enfriamiento': {},
  'adsorcion-e-intercambio-ionico/_secador-dos-torres': {},
  'secado/_secador-rotatorio': {},
  'refrigeracion-y-congelacion/_banco-hielo': {},
  'refrigeracion-y-congelacion/_compresor-tornillo': {},
  'refrigeracion-y-congelacion/_enfriador-glicol': {},
  'servicios-de-planta/_casa-calderas': {},
  'evaporacion/_taste': {},
  'caracterizacion-de-solidos-particulados/_divisor': { piezas: PIEZAS.divisor },
  'filtracion/_prensa-tornillo': {},
  'intercambiadores-de-calor/_aeroenfriador': {},
  'intercambiadores-de-calor/_doble-tubo': {},
  'intercambiadores-de-calor/_placas': {},
  'intercambiadores-de-calor/_tubos-coraza': {},
  'filtracion/_prensa': {
    variables: { '--fp-cake': 'solido.cara', '--fp-cake-0': 'solido.sombras.0', '--fp-cake-1': 'solido.sombras.1', '--fp-cake-2': 'solido.sombras.2',
      '--fp-cake-3': 'solido.sombras.3', '--fp-cake-top': 'solido.tapa', '--fp-cake-edge': 'solido.oscuro',
      '--fp-slurry': 'suspension.relleno', '--fp-slurry-edge': 'suspension.medio' },
  },
  'los-diagramas-de-ingenieria/_planta-iso': { piezas: PIEZAS.planta },
  'los-diagramas-de-ingenieria/_v102': {},
  'mezclado/_homogeneizador': {},
  'mezclado/_mezclador-estatico': {
    // build.mjs mezcla el color del ácido con el del agua a lo largo del chorro (grads: mzJ de 0 a 0,12 y mzS de
    // 0,14 a 0,92); aquí cada degradado va del ácido puro al agua, con sus extremos donde la mezcla vale 0 y 1. El
    // ácido lleva los tonos de la cáscara, como el ácido de materiales, y su naranja de borde.
    degradados: { mzJ: [0, 0.12], mzS: [0.14, 0.92] },
    roles: { B: ['cascara.sombras.2', 'agua.sombras.2'], T: ['cascara.tapa', 'agua.tapa'], S: ['cascara.sombras.0', 'agua.sombras.0'], E: ['acido.oscuro', 'agua.sombras.0'] },
  },
  'particulas-en-un-fluido/_congelador': {},
  'particulas-en-un-fluido/_filtro-arena': {},
  'particulas-y-gotas-en-gases/_ciclon': {},
  'reduccion-de-tamano/_molino-bolas': { capa: true },
  'reduccion-de-tamano/_molino-disc': { capa: true, granos: { 'ds-grain': RAMPA_GRANO }, colores: { '#e3b23c': 'solido.cara', 'rgb(152,159,166)': 'metal.oscuro' } },
  'reduccion-de-tamano/_molino-mand': { capa: true },
  'reduccion-de-tamano/_molino-mart': { capa: true },
  'reduccion-de-tamano/_molino-rod': { capa: true },
  'destilacion-flash/_sistema-isometrico': { piezas: PIEZAS.flash },
  'absorcion-desorcion-y-biofiltracion-de-gases/_ecofiltro': { piezas: PIEZAS.ecofiltro },
  'destilacion-por-lotes/_alambique': {},
  'destilacion-por-lotes/_alambique-columna': {},
  'sedimentacion-y-decantacion/_clarificador-placas': {},
  'separacion-centrifuga/_separadora': {},
  'sedimentacion-y-decantacion/_florentino': {},
  'tamizado-y-analisis-granulometrico/_tamizadora': { granos: { 'tz-grain': RAMPA_GRANO } },
  'transporte-y-mezclado-de-solidos/_mezcladora-isometrica': {},
  'tratamiento-termico/_tubo-retencion': {},
  'valvulas-tuberias-y-medicion-de-flujo/_tanque-llegada': {},
  'ventiladores-compresores-y-vacio/_anillo-liquido': {},
  'valvulas-tuberias-y-medicion-de-flujo/_valvula-control': {},
};

/* ── colores en el texto ───────────────────────────────────────────────────────────────────────────────── */

const COLOR = /#[0-9A-Fa-f]{8}\b|#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b|rgba?\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*(?:,\s*[\d.]+\s*)?\)/g;
const hex2 = (n) => Math.round(n).toString(16).padStart(2, '0');
// un color a [r, g, b, alfa]
export function rgbDe(c) {
  c = c.replace(/\s/g, '');
  let m;
  if ((m = /^#([0-9a-f]{3})$/i.exec(c))) return [...m[1]].map((h) => parseInt(h + h, 16)).concat(1);
  if ((m = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(c))) return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)).concat(m[2] ? parseInt(m[2], 16) / 255 : 1);
  if ((m = /^rgba?\(([\d.]+),([\d.]+),([\d.]+)(?:,([\d.]+))?\)$/i.exec(c))) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]];
  throw new Error(`paleta: no entiendo el color «${c}»`);
}
const aHex = ([r, g, b]) => `#${hex2(r)}${hex2(g)}${hex2(b)}`.toUpperCase();
const luz = ([r, g, b]) => 0.299 * r + 0.587 * g + 0.114 * b;

// Todos los colores de paleta.json (para revisar)
export function coloresDePaleta() {
  const s = new Set();
  const ver = (v) => { if (typeof v === 'string') { if (HEX.test(v)) s.add(v.toUpperCase()); } else if (v && typeof v === 'object') Object.values(v).forEach(ver); };
  ver(paleta());
  return s;
}

// Cambia los colores de una declaración CSS (prop:valor;…) según el material o el objeto de la clase. Un color con
// alfa (rgba) pasa a hex con su opacidad aparte, en fill-opacity o stroke-opacity.
function declaraciones(cuerpo, spec, tubo, donde) {
  const decls = cuerpo.split(';').map((d) => d.trim()).filter(Boolean).map((d) => { const i = d.indexOf(':'); return [d.slice(0, i).trim(), d.slice(i + 1).trim()]; });
  const mat = typeof spec === 'string' || spec.plano ? spec : spec.material;
  const material = !!mat;
  const t = material ? tonosDe(mat) : null;
  const extra = [];
  for (const d of decls) {
    const [prop, valor] = d;
    if (!COLOR.test(valor)) { COLOR.lastIndex = 0; continue; }
    COLOR.lastIndex = 0;
    let nuevo;
    if (material && prop in ROL) nuevo = tonoDeRol(t, ROL[prop]);
    else if (material && tubo && (prop === 'fill' || prop === 'stroke')) nuevo = { body: t.s[2], shine: t.tapa, shade: t.s[0] }[tubo];
    else if (!material && spec[prop] !== undefined && typeof spec[prop] === 'string') nuevo = tono(spec[prop]);
    if (!nuevo) throw new Error(`paleta: en «${donde}» no sé qué tono va en ${prop}:${valor}`);
    d[1] = valor.replace(COLOR, (c) => {
      const a = rgbDe(c)[3];
      if (a < 1 && (prop === 'fill' || prop === 'stroke')) extra.push([`${prop}-opacity`, a]);
      return nuevo;
    });
  }
  // las opacidades: las que pide la clase, o las del alfa que tenía el color
  if (typeof spec === 'object') for (const [k, v] of Object.entries(spec)) if (typeof v === 'number') extra.push([k, v, true]);
  for (const [k, v, fija] of extra) {
    const d = decls.find((x) => x[0] === k);
    if (d) d[1] = String(fija ? v : Math.round(parseFloat(d[1]) * v * 1000) / 1000);
    else decls.push([k, String(v)]);
  }
  return decls.map(([p, v]) => `${p}:${v}`).join(';');
}

// El material de una regla CSS, por su selector completo o por la última clase de cada selector de la lista.
function specDe(selector) {
  const limpio = selector.replace(/\/\*[\s\S]*?\*\//g, '').trim();
  if (CLASES[limpio] !== undefined) return { spec: CLASES[limpio] };
  let hallado = null;
  for (const parte of limpio.split(',').map((s) => s.trim())) {
    const comp = parte.split(/\s+/), ult = comp[comp.length - 1], ant = comp[comp.length - 2];
    let e = null;
    const m = /^\.([\w-]+)$/.exec(ult);
    if (m && CLASES[m[1]] !== undefined) e = { spec: CLASES[m[1]] };
    else if (CLASES[ult] !== undefined) e = { spec: CLASES[ult] };
    else if (/^\.tb-(body|shine|shade)$/.test(ult) && ant && /^\.[\w-]+$/.test(ant) && CLASES[ant.slice(1)] !== undefined) e = { spec: CLASES[ant.slice(1)], tubo: ult.slice(4) };
    if (!e) return null;
    if (hallado && JSON.stringify(hallado) !== JSON.stringify(e)) throw new Error(`paleta: «${limpio}» junta dos materiales`);
    hallado = e;
  }
  return hallado;
}

// Las variables y las reglas del kit (ISO_CSS y lo demás) que no son de un material: el tema claro del libro.
function tema() {
  const T = tonosDe('acero');
  return {
    '--anatomy-page': tono('papel'), '--anatomy-card': tono('blanco'), '--anatomy-text': tono('tinta-2'), '--anatomy-strong': tono('tinta'),
    '--anatomy-muted': tono('guia'), '--anatomy-paper': T.cara, '--anatomy-face': T.cara, '--anatomy-top': T.tapa,
    '--anatomy-shade-0': T.s[0], '--anatomy-shade-1': T.s[1], '--anatomy-shade-2': T.s[2], '--anatomy-shade-3': T.s[3],
    '--anatomy-lit-top': T.tapa, '--anatomy-lit-shade': T.s[3],
    '--anatomy-hi': tono('tinta'), '--anatomy-mid': tono('guia'), '--anatomy-lo': tono('eje'), '--anatomy-faint': tono('borde'), '--anatomy-lit': tono('tinta'),
    '--anatomy-halo': tono('guia'), '--anatomy-dot': tono('tinta'), '--anatomy-ink': tono('tinta'),
    '--anatomy-red': tono('alerta'), '--anatomy-green': tono('oliva'), '--anatomy-blue': tono('azul'),
  };
}

// Las reglas de un CSS con colores: cada una toma los tonos de su material. Las variables del kit con un color de
// respaldo, var(--anatomy-mid,#666), toman el del tema; una regla sin material que ya está en la paleta (los botones de
// los impulsores, el tema) se queda; las demás se cuentan en avisos.
export function reescribirCss(css, avisos = []) {
  const T = tema(), P = coloresDePaleta();
  return css.replace(/([^{}]+)\{([^{}]*)\}/g, (todo, sel, cuerpo) => {
    const c = cuerpo.replace(/var\((--anatomy-[\w-]+),\s*([^)]+)\)/g, (m, v) => (T[v] ? `var(${v},${T[v]})` : m))
      .replace(/var\(--redline,\s*[^)]+\)/g, `var(--redline,${tono('alerta')})`);
    const cols = c.match(COLOR) || [];
    if (!cols.length) return sel + '{' + c + '}';
    const e = specDe(sel);
    if (e) return sel + '{' + declaraciones(c, e.spec, e.tubo, sel.trim()) + '}';
    if (!cols.every((x) => rgbDe(x)[3] === 1 && P.has(aHex(rgbDe(x))))) avisos.push(sel.trim());
    return sel + '{' + c + '}';
  });
}

/* ── las vistas ────────────────────────────────────────────────────────────────────────────────────────── */

// Los degradados del ácido del mezclador: cada uno pasa a dos paradas, del ácido puro (mezcla 0) al agua (mezcla 1),
// con el vector alargado para que esas dos mezclas caigan en sus extremos. El color de cada punto es el mismo de antes.
function degradados(texto, op) {
  return texto.replace(/<linearGradient id="([A-Za-z]+)([BTSE])"([^>]*)>((?:<stop[^>]*\/>)+)<\/linearGradient>/g, (todo, id, rol, attrs, paradas) => {
    const m = op.degradados[id];
    if (!m || /data-paleta/.test(attrs)) return todo;   // los que ya se pintaron se quedan
    const num = (k) => Number(new RegExp(`${k}="([-\\d.]+)"`).exec(attrs)[1]);
    const [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map(num), [m0, m1] = m;
    const en = (q) => [x1 + ((q - m0) / (m1 - m0)) * (x2 - x1), y1 + ((q - m0) / (m1 - m0)) * (y2 - y1)];
    const [a, b] = [en(0), en(1)], r = (v) => Math.round(v * 10) / 10;
    const nuevos = attrs.replace(/x1="[^"]*"/, `x1="${r(a[0])}"`).replace(/y1="[^"]*"/, `y1="${r(a[1])}"`).replace(/x2="[^"]*"/, `x2="${r(b[0])}"`).replace(/y2="[^"]*"/, `y2="${r(b[1])}"`);
    const [de, a_] = op.roles[rol];
    return `<linearGradient id="${id}${rol}" data-paleta="1"${nuevos}><stop offset="0" stop-color="${tono(de)}"/><stop offset="1" stop-color="${tono(a_)}"/></linearGradient>`;
  });
}

// Los colores en línea (style="…" de cada elemento): por la clase del elemento, por la variable o por el color mismo.
function enLinea(texto, op, avisos) {
  // las rampas de granos: los colores distintos de cada clase, ordenados por luminancia
  const rampas = {};
  for (const [cls, rampa] of Object.entries(op.granos || {})) {
    const vistos = new Set();
    for (const m of texto.matchAll(new RegExp(`<[a-z]+[^>]*class="[^"]*\\b${cls}\\b[^"]*"[^>]*>`, 'g'))) {
      const st = /style="([^"]*)"/.exec(m[0]);
      if (st) for (const c of st[1].match(COLOR) || []) if (!coloresDePaleta().has(aHex(rgbDe(c)))) vistos.add(c.replace(/\s/g, ''));
    }
    const ls = [...vistos].map((c) => [c, luz(rgbDe(c))]), lo = Math.min(...ls.map((x) => x[1])), hi = Math.max(...ls.map((x) => x[1]));
    rampas[cls] = new Map(ls.map(([c, l]) => [c, tono(rampa[Math.round(((l - lo) / (hi - lo || 1)) * (rampa.length - 1))])]));
  }
  const colores = new Map(Object.entries(op.colores || {}).map(([c, ref]) => [c.replace(/\s/g, '').toLowerCase(), ref]));
  const PAL = coloresDePaleta();
  return texto.replace(/<([a-zA-Z]+)((?:\s+[\w:-]+="[^"]*")*)\s*(\/?)>/g, (todo, tag, attrs, cierre) => {
    if (!/style="[^"]*(#[0-9A-Fa-f]{3}|rgb)/.test(attrs) && !/\s(fill|stroke|stop-color)="(#|rgb)/.test(attrs)) return todo;
    const cls = (/class="([^"]*)"/.exec(attrs) || [, ''])[1].split(/\s+/).filter(Boolean);
    const nuevo = attrs.replace(/style="([^"]*)"/, (s, st) => 'style="' + st.split(';').map((d) => {
      const i = d.indexOf(':'); if (i < 0) return d;
      const prop = d.slice(0, i).trim(), valor = d.slice(i + 1);
      if (!COLOR.test(valor)) { COLOR.lastIndex = 0; return d; }
      COLOR.lastIndex = 0;
      return d.slice(0, i + 1) + valor.replace(COLOR, (c) => {
        const k = c.replace(/\s/g, '');
        if (rgbDe(k)[3] === 1 && PAL.has(aHex(rgbDe(k)))) return c;   // ya está en la paleta (otra pasada)
        const g = cls.find((x) => rampas[x]);
        if (g && rampas[g].has(k)) return rampas[g].get(k);
        if (op.variables && op.variables[prop]) return tono(op.variables[prop]);
        if (colores.has(k.toLowerCase())) return tono(colores.get(k.toLowerCase()));
        const e = cls.map((x) => CLASES[x]).find((x) => x && typeof x === 'object' && x[prop]);
        if (e) return tono(e[prop]);
        avisos.push(`${tag}.${cls.join('.')} ${prop}:${c}`);
        return c;
      });
    }).join(';') + '"');
    return `<${tag}${nuevo}${cierre ? '/' : ''}>`;
  });
}

// Pone las clases mat-* a las piezas que el dibujo dejó en el tema del kit.
function piezas(texto, lista) {
  return texto.replace(/<g class="it" data-name="([^"]*)"([^>]*)>/g, (todo, nombre, resto) => {
    const p = lista.find(([re]) => re.test(nombre));
    return p ? `<g class="it mat-${p[1]}" data-name="${nombre}"${resto}>` : todo;
  });
}

// Una vista (el texto del .qmd o del SVG) con los colores de la paleta. Lanza un error si queda un color que no sabe
// de qué material es; revisar() dice si queda alguno fuera de paleta.json.
export function aplicarPaleta(texto, vista = null) {
  const op = (vista && VISTAS[vista]) || {};
  const avisos = [];
  let t = texto.replace(/<style>([\s\S]*?)<\/style>/g, (m, css) => `<style>${reescribirCss(css, avisos)}</style>`);
  if (op.degradados) t = degradados(t, op);
  t = enLinea(t, op, avisos);
  if (op.piezas) t = piezas(t, op.piezas);
  if (avisos.length) throw new Error(`paleta: ${vista || 'la vista'} tiene colores sin material:\n  ${[...new Set(avisos)].join('\n  ')}`);
  return t;
}

// Los colores de un texto que no están en paleta.json (sin contar las imágenes en data:).
export function revisar(texto) {
  const P = coloresDePaleta(), fuera = new Map();
  const limpio = texto.replace(/data:[a-z]+\/[a-z+]+;base64,[A-Za-z0-9+/=]+/g, '');
  for (const c of limpio.match(COLOR) || []) {
    const h = aHex(rgbDe(c));
    if (!P.has(h)) fuera.set(c, (fuera.get(c) || 0) + 1);
  }
  return fuera;
}

/* ── los dos CSS del libro ─────────────────────────────────────────────────────────────────────────────── */

const MATERIALES = () => Object.entries(paleta().isometricas).filter(([, v]) => v && typeof v === 'object' && v.sombras).map(([k]) => k);
const CABECERA_CSS = (quien) => `/* Las piezas de las figuras isométricas (skill anatomy) del libro, con los colores de estilo/paleta.json (sección
   isometricas). Lo escriben scripts/figuras/paleta-libro.mjs${quien} del repositorio público: no se edita a mano. */\n`;

// estilo/anatomia.css: el CSS del kit (ISO_CSS) con el tema claro del libro, las clases mat-* de cada material y las
// de la instalación de bombeo (pb.css), todo con los tonos de la paleta.
export function cssAnatomia(isoCss, pbCss, quien = ' y bomba/libro.mjs') {
  const T = tema();
  // el tema: el bloque oscuro del kit se va (el libro solo usa el claro) y el claro toma los tonos de la paleta
  let kit = isoCss.replace(/\.iso\{[^}]*\}\s*\.iso\[data-theme="light"\]\{[^}]*\}/, () => {
    const vars = Object.entries(T).map(([k, v]) => `${k}:${v}`).join(';');
    return `.iso,.iso[data-theme="light"]{\n  ${vars};\n  --anatomy-halo-opacity:.32;--anatomy-weight:.6px;--anatomy-ease:cubic-bezier(.32,.72,0,1);\n  --anatomy-mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace;--anatomy-lift:none;\n}`;
  });
  if (kit === isoCss) throw new Error('paleta: no encontré los temas en ISO_CSS');
  const avisos = [];
  kit = reescribirCss(kit, avisos);
  const mats = MATERIALES().map((m) => `.iso .mat-${m}{${variables(m)}}`).join('\n');
  const pb = reescribirCss(pbCss, avisos);
  if (avisos.length) throw new Error(`paleta: anatomia.css tiene reglas sin material:\n  ${avisos.join('\n  ')}`);
  return CABECERA_CSS(quien) + kit.trim() + '\n\n/* los materiales de la paleta, para las piezas que el dibujo deja en el tema del kit */\n' + mats + '\n\n' + pb.trim() + '\n';
}

// estilo/anatomia-molienda.css: las reglas ml-, ds- y tz- de ml.css (sin el lienzo vivo ni el tema azul de planos).
export function cssMolienda(mlCss, quien = ', molienda/libro-molinos.mjs y molienda/libro-tamiz.mjs') {
  const reglas = mlCss.match(/[^{}]+\{[^{}]*\}/g).filter((r) => !/blueprint|canvas/.test(r)).map((r) => r.trim().replace(/^\/\*[\s\S]*?\*\/\s*/, ''));
  const avisos = [];
  const css = reescribirCss(reglas.join('\n'), avisos);
  if (avisos.length) throw new Error(`paleta: anatomia-molienda.css tiene reglas sin material:\n  ${avisos.join('\n  ')}`);
  return CABECERA_CSS(quien) + css + '\n';
}

/* ── la capa de partículas de los molinos ────────────────────────────────────────────────────────────────
   El explorador pinta las partículas en un lienzo, con sus colores; el libro las guarda como una imagen WebP dentro
   del SVG. Esta función, que corre en el navegador, cambia cada píxel por el tono de la paleta que le toca: el mineral
   (cálido) va en la rampa del sólido y las bolas de acero (frías), en la del metal oscuro, por su luminancia. */
export function rampasCapa() {
  const r = (lista) => lista.map(([l, ref]) => [l, rgbDe(tono(ref)).slice(0, 3)]);
  return {
    mineral: r([[40, 'tinta'], [70, 'solido.oscuro'], [178, 'solido.sombras.1'], [215, 'solido.cara'], [250, 'solido.tapa']]),
    acero: r([[40, 'tinta'], [95, 'tinta-2'], [150, 'metal.oscuro'], [235, 'metal.relleno']]),
  };
}
// (en el navegador) recolorear(imageData.data, rampas)
export const RECOLOREAR_JS = `function recolorear(px, R) {
  var en = function (rampa, l) {
    if (l <= rampa[0][0]) return rampa[0][1];
    for (var i = 1; i < rampa.length; i++) if (l <= rampa[i][0]) {
      var a = rampa[i - 1], b = rampa[i], t = (l - a[0]) / (b[0] - a[0]);
      return [a[1][0] + (b[1][0] - a[1][0]) * t, a[1][1] + (b[1][1] - a[1][1]) * t, a[1][2] + (b[1][2] - a[1][2]) * t];
    }
    return rampa[rampa.length - 1][1];
  };
  for (var i = 0; i < px.length; i += 4) {
    if (!px[i + 3]) continue;
    var r = px[i], g = px[i + 1], b = px[i + 2], l = 0.299 * r + 0.587 * g + 0.114 * b;
    var c = en(r - b > 12 ? R.mineral : R.acero, l);
    px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
  }
}`;

// Vuelve a pintar las capas de partículas de una vista (las que aún no tienen data-paleta), en Chromium.
async function capas(texto, pagina) {
  const R = rampasCapa();
  const re = /<image class="ml-capa"( data-paleta="1")? href="(data:image\/webp;base64,[A-Za-z0-9+/=]+)"/g;
  let salida = texto;
  for (const m of [...texto.matchAll(re)]) {
    if (m[1]) continue;
    const url = await pagina.evaluate(async ({ url, R, fn }) => {
      const recolorear = new Function(`${fn}; return recolorear;`)();
      const img = new Image(); img.src = url; await img.decode();
      const cv = document.createElement('canvas'); cv.width = img.naturalWidth; cv.height = img.naturalHeight;
      const c = cv.getContext('2d'); c.drawImage(img, 0, 0);
      const d = c.getImageData(0, 0, cv.width, cv.height); recolorear(d.data, R); c.putImageData(d, 0, 0);
      return cv.toDataURL('image/webp', 0.86);
    }, { url: m[2], R, fn: RECOLOREAR_JS });
    salida = salida.replace(m[0], `<image class="ml-capa" data-paleta="1" href="${url}"`);
  }
  return salida;
}

/* ── el script ─────────────────────────────────────────────────────────────────────────────────────────── */

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const soloRevisar = argv.includes('--revisar');
  const k = await import(join(AQUI, '../../.claude/skills/anatomy/kit/iso-kit.mjs'));
  let pagina = null, navegador = null;
  let malos = 0;
  for (const vista of Object.keys(VISTAS)) {
    const ruta = join(LIBRO, 'figuras', vista + '.qmd');
    let texto = readFileSync(ruta, 'utf8');
    if (!soloRevisar) {
      texto = aplicarPaleta(texto, vista);
      if (VISTAS[vista].capa) {
        if (!pagina) {
          const { chromium } = await import('playwright');
          navegador = await chromium.launch({ args: ['--no-sandbox'] });
          pagina = await navegador.newPage();
        }
        texto = await capas(texto, pagina);
      }
      writeFileSync(ruta, texto);
    }
    const fuera = revisar(texto);
    malos += fuera.size;
    console.log(`${fuera.size ? '✗' : '✓'} ${vista}.qmd${fuera.size ? '  fuera de la paleta: ' + [...fuera].map(([c, n]) => `${c}×${n}`).join(' ') : ''}`);
  }
  if (navegador) await navegador.close();
  if (!soloRevisar) {
    writeFileSync(join(LIBRO, 'estilo/anatomia.css'), cssAnatomia(k.ISO_CSS, readFileSync(join(AQUI, 'bomba/pb.css'), 'utf8')));
    writeFileSync(join(LIBRO, 'estilo/anatomia-molienda.css'), cssMolienda(readFileSync(join(AQUI, 'molienda/ml.css'), 'utf8')));
  }
  for (const f of ['anatomia.css', 'anatomia-molienda.css']) {
    const fuera = revisar(readFileSync(join(LIBRO, 'estilo', f), 'utf8'));
    malos += fuera.size;
    console.log(`${fuera.size ? '✗' : '✓'} estilo/${f}${fuera.size ? '  fuera de la paleta: ' + [...fuera].map(([c, n]) => `${c}×${n}`).join(' ') : ''}`);
  }
  if (malos) process.exitCode = 1;
}
