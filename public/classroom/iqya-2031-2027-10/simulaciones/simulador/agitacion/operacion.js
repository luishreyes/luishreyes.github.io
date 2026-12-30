/* La agitación: el tanque del estado, a escala; en el escalado, los dos tamaños, y en el calor, la camisa con el avance del
   lote. */
import def from './escenas.js';
import * as planta from './planta.js';
import { tiempo } from './calor.js';
export default { id: 'agitacion', nombre: 'Agitación', def, equipos: [{ id: 'agitacion', nombre: 'Agitación', planta, tiempo }] };
