/* La molienda: seis máquinas para el mismo material y la tamizadora que separa el producto. */
import escenas from './escenas.js';
import * as mand from './planta-mand.js';
import * as rod from './planta-rod.js';
import * as mart from './planta-mart.js';
import * as bolas from './planta-bolas.js';
import * as cuch from './planta-cuch.js';
import * as disc from './planta-disc.js';
import * as tamiz from './planta-tamiz.js';
/* La lista de equipos ya escoge la máquina: en esas escenas su control sobra. En las del tamizado dice de cuál viene la
   muestra y se llama «Máquina de la muestra». */
const sinMaquina = e => ['maquina', 'motor'].includes(e.id) ? Object.assign(Object.create(e), { controles: e.controles.filter(k => k !== 'mill') }) : e;
const def = { ...escenas, controles: { ...escenas.controles, mill: { ...escenas.controles.mill, etiqueta: 'Máquina de la muestra' } }, partes: escenas.partes.map(p => ({ ...p, escenas: p.escenas.map(sinMaquina) })) };
const COM = ['maquina', 'seleccion', 'bond', 'motor', 'calor'], maquina = (id, nombre, planta, L = COM) => ({ id, nombre, planta, escenas: L, fija: { mill: id }, recorre: { maquina: 'lP' } });
export default {
  id: 'molienda', nombre: 'Molienda', def,
  equipos: [
    maquina('mand', 'Mandíbulas', mand), maquina('rod', 'Rodillos', rod), maquina('mart', 'Martillos', mart), maquina('bolas', 'Bolas', bolas, ['maquina', 'seleccion', 'bolas', 'bond', 'motor', 'calor']), maquina('cuch', 'Cuchillas', cuch), maquina('disc', 'Discos', disc),
    { id: 'tamiz', nombre: 'Tamizadora', planta: tamiz, escenas: ['distribucion', 'tamizadora'] }
  ],
  equipoDe: (st, e) => e === 'distribucion' || e === 'tamizadora' ? 'tamiz' : e === 'bolas' ? 'bolas' : st.mill
};
