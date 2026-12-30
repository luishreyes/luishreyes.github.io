/* Los números de los rótulos, con los mismos decimales de las cifras, y el tiempo de la animación. */
import { entre } from './piezas.js';
const { num, un } = XL; export const NB = XL.NB || '\u00a0';
export const fW = P => P < 1000 ? un(P, P < 10 ? 2 : P < 100 ? 1 : 0, 'W') : un(P / 1000, P < 1e4 ? 2 : P < 1e5 ? 1 : 0, 'kW');
export const fV = V => V < 1 ? un(V * 1000, V < .01 ? 2 : V < .1 ? 1 : 0, 'L') : un(V, V < 10 ? 2 : 1, 'm³');
export const fL = m => m < 1 ? un(m * 1000, 0, 'mm') : un(m, 2, 'm'), rpm = r => un(r, r < 10 ? 1 : 0, 'r/min'), fMS = v => un(v, v < 1 ? 2 : 1, 'm/s');
export const fT = t => t == null || !isFinite(t) ? 'sin dato' : t < 60 ? un(t, t < 10 ? 1 : 0, 's') : t < 3600 ? un(t / 60, 1, 'min') : un(t / 3600, 1, 'h');
export const um = x => un(x * 1e6, x * 1e6 < 10 ? 1 : 0, 'µm'), pct = f => un(100 * f, f > 0 && f < .0995 ? 1 : 0, '%'), fPV = x => un(x, x < 1 ? 3 : x < 10 ? 2 : x < 100 ? 1 : 0, 'W/m³');
export const fNm = t => un(t, t < .1 ? 3 : t < 10 ? 2 : t < 100 ? 1 : 0, 'N·m'), kW = m => m ? num(m, m < 1 ? 2 : m % 1 ? 1 : 0) + NB + 'kW' : 'más de 315' + NB + 'kW', fQ = Q => un(Q * 1000, Q < .01 ? 2 : 1, 'L/s');
export const r3 = x => (+x).toPrecision(3), NOMBRE = { pbt: 'Palas inclinadas', helice: 'Hélice', hidro: 'Hidrofoil', rushton: 'Rushton', ancla: 'Ancla', cinta: 'Cinta' };
/* El impulsor gira a poco más de una vuelta por segundo, así que casi siempre va en cámara lenta. En la mezcla, t₉₅ del
   modelo dura unos segundos de pantalla. */
export const movil = () => innerWidth < 640;      // en el celular van menos rótulos y la leyenda, más corta
export const lento = N => entre(1.1 / Math.max(N, .05), .02, 1);
export const ritmoMezcla = R => R.th95 ? R.th95 / entre(R.N * R.th95 / 5, 8, 18) : entre(3 / R.N, .05, 6);
export const camara = f => f > .95 && f < 1.05 ? 'tiempo real' : (movil() ? '' : 'cámara ') + (f > 1 ? 'rápida, ' + num(f, f < 10 ? 1 : 0) + ' a 1' : 'lenta, 1 a ' + num(1 / f, 1 / f < 3 ? 1 : 0));
