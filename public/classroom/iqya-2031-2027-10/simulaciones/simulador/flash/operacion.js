/* El equilibrio entre un líquido y su vapor, y el flash. El equilibrio es el del capítulo 29 y los dos tambores, los del 30. */
import def from './escenas.js';
import * as equilibrio from './planta-equilibrio.js';
import * as licor from './planta-licor.js';
import * as tambor from './planta-tambor.js';
const XL = window.XL, { num, NB } = XL;
export default {
  id: 'flash', nombre: 'Equilibrio y flash', def, rotuloEquipos: 'Equipo', hojas: false,
  equipos: [
    { id: 'equilibrio', nombre: 'El equilibrio', planta: equilibrio, escenas: ['diagrama', 'azeotropo', 'inmiscibles', 'volatilidad'], capitulo: ['29', 'equilibrio-de-fases.html'] },
    { id: 'licor', nombre: 'El preflash del licor', planta: licor, parte: 'licor' },
    { id: 'tambor', nombre: 'El tambor de baja presión', planta: tambor, escenas: ['rachford', 'tambor'] }
  ]
};
