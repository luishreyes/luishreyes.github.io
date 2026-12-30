import def from './escenas.js';
import * as platos from './planta-platos.js';
import * as empaque from './planta-empaque.js';
import * as vacio from './planta-vacio.js';
import { met, kPa, gC, M } from './piezas.js';
const XL = window.XL, { num, un, pct, NB } = XL;
const sinDibujo = L => L.filter(f => f.tipo !== 'canvas');   // el corte en dos dimensiones, que ahora es la planta
export default {
  id: 'platos', nombre: 'Platos y empaques', def, rotuloEquipos: 'Columna', hojas: false, figuras: { plato: sinDibujo, lecho: sinDibujo },
  equipos: [
    { id: 'platos', nombre: 'De platos', planta: platos, parte: 'platos', recorre: { ventana: 'carga', diametro: 'D', caida: 'carga' } },
    { id: 'empaque', nombre: 'Empacada', planta: empaque, parte: 'empaque', capitulo: ['37', 'columnas-empacadas.html'], recorre: { 'diametro-lecho': 'De', altura: 'De' } },
    { id: 'vacio', nombre: 'Del aceite, al vacío', planta: vacio, parte: 'vacio', capitulo: ['35', 'vacio-azeotropos-y-destilacion-especial.html'], recorre: { 'fondo-vacio': 'pc', internos: 'Vk' } }
  ],
  insignia(R, st, q, eq, e) {
    if (eq === 'platos') { const h = R.h, m = h.inund > 1 ? 'Inundado' : h.colma > 1 ? 'Bajante colmado' : h.sost < 1 ? 'Lloriquea' : h.psi > .1 ? 'Arrastra demasiado' : ''; return /reales|caida/.test(e || '') ? null : m ? ['mal', m] : ['bien', 'El plato trabaja bien']; }
    if (eq === 'empaque') return e === 'altura' ? null : R.fe >= 1 ? ['mal', 'Lecho inundado'] : R.le.carga < M.mojado(st.emp, st.mat) ? ['mal', 'Mal mojado'] : R.fe > .7 ? ['ojo', 'El líquido se acumula'] : ['bien', 'El lecho trabaja bien'];
    return null;
  }
};
