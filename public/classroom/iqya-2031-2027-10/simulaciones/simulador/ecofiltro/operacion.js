import def from './escenas.js';
import { viva } from './escenas.js';
import * as planta from './planta-planta.js';
import * as torre from './planta-torre.js';
import M from './modelo.js';
const XL = window.XL, { num, un, NB } = XL;
const ent = (R, v, d, u) => ({ v, t: num(v, d), u, d });
export default {
  id: 'ecofiltro', nombre: 'Ecofiltro', def, rotuloEquipos: 'Sistema',
  equipos: [
    { id: 'planta', nombre: 'La planta', planta, parte: 'planta', capitulo: ['12', 'ventiladores-compresores-y-vacio.html'], corrida: viva.mandos },
    { id: 'torre', nombre: 'La torre', planta: torre, parte: 'ecofiltro', capitulo: ['39', 'absorcion-desorcion-y-biofiltracion-de-gases.html'], recorre: { equipo: 'cin', perfiles: 'qrec', ventilador: 'f', azufre: 'qmu', diseno: 'L' },
      resumen: R => [{ et: 'H₂S a la salida', ...ent(R, R.cout, R.cout < 100 ? 1 : 0, 'ppm'), mas: false, alerta: R.cout > M.CRIT }, { et: 'Remoción', ...ent(R, 100 * R.eff, 1, '%'), mas: true }, { et: 'H₂S retirado', ...ent(R, R.Jgh, 0, 'g/h'), mas: true }, { et: 'Caudal de gas', ...ent(R, R.Q, 2, 'm³/s') }, { et: 'Potencia del ventilador', ...ent(R, R.power, 1, 'kW'), mas: false }, isFinite(R.S.pH) ? { et: 'pH de la purga', ...ent(R, R.S.pH, 1, ''), alerta: R.S.pH < 2 } : { et: 'pH de la purga', t: 'sin purga', u: '' }] }
  ],
  insignia(R, st, q, eq) {
    if (eq === 'planta') { const c = viva.corrida(st); return c.leakGh > .05 ? ['mal', 'El tanque bota gas'] : c.yOut > M.CRIT ? ['ojo', 'Salen ' + viva.ppm(c.yOut) + NB + 'ppm'] : ['bien', 'Tanque en succión']; }
    return R.cout > M.CRIT ? ['ojo', 'Salen ' + viva.ppm(R.cout) + NB + 'ppm'] : ['bien', 'Cumple los 20' + NB + 'ppm'];
  }
};
