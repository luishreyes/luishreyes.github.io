import def from './escenas.js';
import * as columna from './planta-columna.js';
import * as alimentacion from './planta-alimentacion.js';
const XL = window.XL, { num, un, NB } = XL;
const no = (ok, v, d) => ok ? num(v, d) : 'no hay';
// la escena de la alimentación muestra su tramo de cerca; las demás, la columna completa
const planta = { ...columna, escenas: { ...columna.escenas, ...alimentacion.escenas }, focos: { ...columna.focos, tramo: alimentacion.focos.tramo }, nombres: { ...columna.nombres }, firma: (R, st, e) => e === 'alimentacion' ? alimentacion.firma() : columna.firma(R, st, e), armar(R, st, e) { const c = e === 'alimentacion', A = (c ? alimentacion : columna).armar(R, st, e); A.cerca = c; return A; }, rotulos: (f, R, st, q, A, e) => (A.cerca ? alimentacion : columna).rotulos(f, R, st, q, A, e) };
for (const k of Object.keys({ ...columna.nombres, ...alimentacion.nombres })) planta.nombres[k] = (R, st, q, A) => ((A.cerca ? alimentacion : columna).nombres[k] || (() => ['', '']))(R, st, q, A);
export default {
  id: 'continua', nombre: 'Destilación continua', def, rotuloEquipos: 'Columna',
  equipos: [
    { id: 'etanol', nombre: 'De etanol y agua', planta, parte: 'etanol',
      tiempo: { escenas: ['escalones'], inicial: 1, seg: 16, boton: 'Bajar etapa por etapa', repetir: 'Bajar etapa por etapa', etiqueta: 'Etapa del recorrido', puede: R => !!(R.et.esc && R.et.esc.xs.length),
        en(R, p) { const e = R.et.esc; if (!e || !e.xs.length) return null; const n = Math.min(e.xs.length, e.Nent || 30); return { n, k: Math.min(n, 1 + Math.floor(p * n * .99999)) }; },
        reloj: (R, q) => q ? ['Etapa ' + q.k, ' de ' + (R.et.ok ? q.n : 'las que se dibujan')] : ['Sin etapas', ''],
        momento(R, q) { const e = R.et.esc; if (!q) return ''; const x = 'Su líquido lleva ' + num(e.xs[q.k - 1], 3) + ' de etanol y hierve a ' + un(R.et.tab.T(e.xs[q.k - 1]), 1, '°C') + '.'; return q.k === e.Nent ? 'El último escalón es el rehervidor. ' + x : q.k === e.alim ? 'Aquí entra la alimentación y se cambia de recta. ' + x : x; } },
      recorre: { columna: 'zF', reflujo: 'f', minimo: 'f' },
      resumen(R, st) { const c = R.et, k = c.ok, K = c.K || {}, p = c.pl || {}; return [{ et: 'Etapas', v: c.ok ? c.esc.N : NaN, t: no(k, k && c.esc.N, 1), u: '', d: 1, mas: false, alerta: !k }, { et: 'Reflujo, ' + 'R<sub>D</sub>', v: c.R, t: no(c.Rmin > 0, c.R, 2), u: '', d: 2 }, { et: 'Calor total', v: K.total, t: no(k, K.total, 0), u: k ? 'kW' : '', d: 0, mas: false }, { et: 'Platos reales', v: p.n, t: no(k, p.n, 0), u: '', d: 0, mas: false }, { et: 'Etanol recuperado', v: 100 * c.rec, t: no(c.D > 0 && c.rec <= 1, 100 * c.rec, 1), u: c.D > 0 && c.rec <= 1 ? '%' : '', d: 1, mas: true }]; } },
    { id: 'mosto', nombre: 'De mosto', planta, parte: 'mosto', capitulo: ['33', 'destilacion-continua.html#sec-dc-variantes'], recorre: { 'vapor-vivo': 'mw' } },
    { id: 'benceno', nombre: 'De benceno y tolueno', planta, parte: 'benceno', capitulo: ['33', 'destilacion-continua.html#sec-dc-t101'], recorre: { benceno: 'bR' } }
  ],
  insignia(R, st, q, eq, e) {
    const c = eq === 'mosto' ? R.mo : eq === 'benceno' ? R.bt : R.et; if (!c.ok) return ['mal', c.por === 'azeotropo' ? 'Pasa del azeótropo' : c.por === 'pobre' ? 'No necesita reflujo' : c.por === 'reflujo' ? 'Menos del reflujo mínimo' : c.por === 'alimento' ? 'La alimentación entra antes de tiempo' : 'Así no hay columna'];
    if (e === 'minimo') return c.f < 1.05 ? ['ojo', 'Casi en el mínimo'] : null; if (eq === 'etanol' && st.da && e === 'escalones') return ['ojo', 'La alimentación entra ' + (st.da > 0 ? 'tarde' : 'temprano')]; return null;
  }
};
