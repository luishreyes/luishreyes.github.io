/* La planta de la agitación: según la escena, el tanque del estado (tanque.js), los dos tamaños del escalado
   (escalado.js) o el tanque con su camisa de vapor (calor.js). */
import * as tanque from './tanque.js';
import * as escalado from './escalado.js';
import * as calor from './calor.js';
const de = e => e === 'escalado' ? escalado : e === 'calor' ? calor : tanque;
export const alt = 'El tanque agitado en tres dimensiones, a escala: el recipiente en vidrio, el impulsor en su eje, los bafles, el motor y el flujo del líquido.';
export const escenas = Object.fromEntries(['tanque', 'potencia', 'mezcla', 'solidos', 'gotas', 'gas', 'escalado', 'calor', 'hoja'].map(e => [e, e]));
export const focos = { ...tanque.focos, ...escalado.focos, ...calor.focos };
export const irA = { motor: 'potencia', par: 'potencia', tablero: 'potencia', liquido: 'mezcla', difusor: 'gas', monitor: 'gotas', cotas: 'hoja', camisa: 'calor', vapor: 'calor' };
export const nombres = { ...tanque.nombres, ...escalado.nombres, ...calor.nombres };
export const firma = (R, st, e) => de(e).firma(R, st, e), armar = (R, st, e) => de(e).armar(R, st, e);
export const rotulos = (f, R, st, q, A, e) => de(e).rotulos(f, R, st, q, A, e), leyenda = (R, st, f, q, e) => de(e).leyenda(R, st, f, q, e);
