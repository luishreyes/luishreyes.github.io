import def from './escenas.js';
import * as winterizacion from './planta-winterizacion.js';
import * as celda from './planta-celda.js';
import * as prensa from './planta-prensa.js';
import * as tambor from './planta-tambor.js';
/* Las gráficas del ensayo siguen el instante de la celda en 3D y no un reloj propio: dur es lo que duraba su animación. */
const avance = () => { const q = window.SIM && window.SIM.q; return q && q.p != null ? q.p : 1; };
const sigue = (f, reloj, dur) => Object.assign(Object.create(f), { repetir: null, repetirTexto: '', cuadro: null, poner(r, modo, X) { f.poner(r, modo, X); reloj.repetir(r); reloj.cuadro(avance() * dur, r); } });
/* El dibujo del tanque y el del filtro ahora son la planta. La barra de la carga la mueve el dibujo del filtro, que se arma aparte. */
const criterios = ([dibujo, f]) => [Object.assign(Object.create(f), { montar(g, X) { dibujo.montar(document.createElementNS('http://www.w3.org/2000/svg', 'g'), X); f.montar(g, X); }, poner(r, modo, X) { dibujo.poner(r, 'fijo', X); f.poner(r, modo, X); } })];
export default {
  id: 'filtracion', nombre: 'Filtración', def, equipos: [
    { id: 'winterizacion', nombre: 'Winterización', planta: winterizacion, escenas: ['enfriado', 'reposo', 'filtro'], casos: ['caso', 'sinreposo', 'reposo16', 'quince'], tiempo: winterizacion.tiempo },
    { id: 'celda', nombre: 'Celda de ensayo', planta: celda, escenas: ['ruth', 'compresible'], casos: ['caso', 'ruth46', 'mitad', 'doble', 'usada'], tiempo: celda.tiempo },
    { id: 'prensa', nombre: 'Prensa de cámaras', planta: prensa, escenas: ['prensa'], casos: ['caso', 'lluvia', 'crudo', 'tres', 'blanda'], tiempo: prensa.tiempo },
    { id: 'tambor', nombre: 'Tambor al vacío', planta: tambor, escenas: ['tambor'], casos: ['caso', 'tamborlodo'] }
  ],
  figuras: { enfriado: l => l.slice(1), reposo: l => l.slice(1), filtro: criterios, ruth: l => l.map(f => sigue(f, l[0], 6)), compresible: ([a, b]) => [sigue(a, a, 7), b] }
};
