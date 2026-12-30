/* Los intercambiadores: cinco equipos, cada uno con sus escenas, sus casos y su planta. */
import def from './escenas.js';
import * as condensador from './planta-condensador.js';
import * as coraza from './planta-coraza.js';
import * as placas from './planta-placas.js';
import * as doble from './planta-doble.js';
import * as aero from './planta-aero.js';
export default {
  id: 'intercambiadores', nombre: 'Intercambiadores', def,
  equipos: [
    { id: 'cd', nombre: 'Condensador del arrastre', parte: 'cd', planta: condensador, capitulo: ['23', 'condensacion-y-ebullicion.html'] },
    { id: 'st', nombre: 'Tubos y coraza', parte: 'st', planta: coraza, tiempo: coraza.tiempo },
    { id: 'pl', nombre: 'Placas con empaques', parte: 'pl', planta: placas, tiempo: placas.tiempo },
    { id: 'dp', nombre: 'Doble tubo', parte: 'dp', planta: doble, tiempo: doble.tiempo },
    { id: 'ac', nombre: 'Aeroenfriador', parte: 'ac', planta: aero, tiempo: aero.tiempo }
  ]
};
