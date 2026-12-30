/* El simulador de operaciones unitarias: una sola página con un selector de la operación.
   Este archivo no sabe de ninguna operación. Cada carpeta (tuberia/, bombas/…) trae su modelo (modelo.js), sus escenas con
   los controles, las gráficas, las predicciones y el cálculo (escenas.js), su planta en 3D (planta.js) y lo que las une
   (operacion.js). El contrato de una operación está en LEEME.md. */
import { Visor } from './piezas3d.js';

const XL = window.XL, { NB, ico, K } = XL, P = XL.piezas, $ = id => document.getElementById(id);
const red = matchMedia('(prefers-reduced-motion: reduce)'), cel = () => innerWidth < 1100;

/* ── La paleta de las gráficas sobre el azul de la planta. Va antes de cargar cualquier escena ── */
Object.assign(XL.dib.C, { tinta: '#E6EDF3', sec: '#C6D3DF', guia: '#AEBDCB', eje: '#93A9BD', borde: '#5B7389', rej: '#456079', zona: '#2F475D', blanco: '#24384B',
  oliva: '#D6E08A', azul: '#8CC0FF', alerta: '#FF8A7A', naranja: '#FF9A6B', fuera: '#6B4636', agua: '#35597D', aguaM: '#4F7FAE', aguaO: '#8FB8DE', aceite: '#6B5F2C', aceiteM: '#A8923F', aceiteO: '#E3C25A',
  metal: '#8896A4', metalM: '#A9B5C0', metalO: '#6B7A88', metalC: '#5A6A79' });

const OPS = [['tuberia', 'Tubería'], ['bombas', 'Bombas'], ['agitacion', 'Agitación'], ['molienda', 'Molienda'], ['filtracion', 'Filtración'], ['intercambiadores', 'Intercambiadores'],
  ['flash', 'Equilibrio y flash'], ['continua', 'Destilación continua'], ['lotes', 'Destilación por lotes'], ['platos', 'Platos y empaques'], ['ecofiltro', 'Ecofiltro']];

const igual = (a, b) => typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 1e-9 : a === b;
const entre = (x, a, b) => Math.max(a, Math.min(b, x));
const valorDe = o => o !== null && typeof o === 'object' ? o.valor : o;
const textoDe = o => o !== null && typeof o === 'object' ? (o.texto != null ? o.texto : String(o.valor)) : String(o);
const esc = XL.esc;

/* ── Lo que hay en pantalla ── */
let op, def, M, CTRL, CFGS, PARTES, ESC = [], eq, ie = 0;      // la operación, su declaración, el equipo y la escena
let st, R, activa = [], preds = [], fijo = null;               // el estado, el resultado, el caso de cada parte y lo fijado
let modo = '3d', par = 0, foco = null, visor = null, A = null, plEq = null, plF = null;
let p = 0, q = null, anda = false, sentido = 1, abierto = false, RF = null, tm = null;   // el recorrido: el avance de un lote o de un control
const cargadas = {}, prefs = {}, espacio = $('figs');

/* ── La interfaz que reciben las figuras: la misma del explorador ── */
const api = {
  estado: () => ({ ...stFig() }), R: () => RF || R, instante: () => q, escena: () => ie, escenas: ESC,
  ir: x => irEscena(indice(x)), cambiar, ponerVarios, repintar, preferencia, volverAlCaso, cargarCfg, abrirCfg: () => $('casos').scrollIntoView({ block: 'nearest' }), cerrarCfg() {}, abrirCapa, cerrarCapa: () => $('capa').close(),
  figura(e, n) { const i = indice(e), r = i >= 0 && ranurasDe(i)[n || 0]; if (!r) return null; const f = r.actual(); return { estado: f.estado, activa: f.activa, pausada: f.pausada, velocidad: f.vel, X: f.X }; },
  _figLista: f => { if (f.ranura.escena === ESC[ie] && f.ranura.actual() === f) f.poner(api.R(), 'entrar'); }, _actividad() {}
};
window.Explorador = XL._app = api;
XL.preferencia = k => prefs[op.id] && prefs[op.id][k];
const indice = x => /^\d+$/.test(String(x)) ? +x : ESC.findIndex(e => e.id === String(x));

/* ════ La operación y el equipo ════ */
async function abrir(id, escena) {
  if (!OPS.some(o => o[0] === id)) id = OPS[0][0];
  if (op && op.id === id) { if (escena) irEscena(indice(escena)); return; }
  if (op) guardar();
  pintarOps(id); $('cuerpo').classList.add('cargando');
  // todo lo que espera va antes de cambiar de operación: después, el ciclo del dibujo ya no encuentra nada a medias
  const m = (await import('./' + id + '/operacion.js')).default; if (!cargadas[id] && m.hojas !== false) await hoja(id, m.hojas);
  if (pedida !== id) return;
  soltar();
  op = m; def = m.def; M = def.modelo; CTRL = def.controles || {}; CFGS = def.configuraciones; PARTES = def.partes; ESC.length = 0;
  PARTES.forEach(t => t.escenas.forEach(e => { e._parte = t; ESC.push(e); }));
  XL._id = def.id;
  if (!cargadas[id]) {
    P.limpiarViejo([].concat(def.limpiar || []));
    CFGS.forEach(c => { c._pi = parteIdx(c.parte); });
    prefs[id] = {}; (def.preferencias || []).forEach(x => { const g = XL.pref(x.clave), ok = x.opciones.some(o => igual(valorDe(o), g)); prefs[id][x.clave] = g !== undefined && ok ? g : x.inicial !== undefined ? x.inicial : valorDe(x.opciones[0]); });
    cargadas[id] = { st: { ...M.caso }, ie: 0, p: null, fijo: null, activa: PARTES.map((_, i) => { const c = casoDe(i); return { id: c.id, ref: { ...M.caso, ...c.cambios } }; }), preds: ESC.map(() => ({ elegida: null, revelada: false, P: null })) };
  }
  document.querySelectorAll('link[data-op]').forEach(l => { l.disabled = l.dataset.op !== id; });
  const g = cargadas[id]; ({ st, activa, preds, fijo } = g); R = M.calcular(st); ie = g.ie; eq = null; foco = null; p = g.p == null ? 0 : g.p; anda = false; modo = modo === 'comparar' ? '3d' : modo;
  document.title = m.nombre + ' · Simulador de operaciones unitarias';
  $('cuerpo').classList.remove('cargando'); pintarPrefs();
  const i = escena ? indice(escena) : ie; irEscena(i >= 0 ? i : 0, true);
  avisar();
}
function hoja(id, archivos) {
  return Promise.all((archivos || ['estilo.css']).map(a => new Promise(si => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.op = id; l.href = new URL('./' + id + '/' + a, import.meta.url); l.onload = l.onerror = si; document.head.appendChild(l); })));
}
function guardar() { Object.assign(cargadas[op.id], { st, ie, activa, preds, fijo, p }); }
function soltar() { ESC.forEach(e => { (e._ranuras || []).forEach(r => { r.figs.forEach(f => f.desmontar()); r.el.remove(); }); e._ranuras = null; }); vivos = []; A = null; plEq = null; RF = null; }
let pedida = null;
function pintarOps(id) { pedida = id; $('ops').innerHTML = OPS.map(([k, n]) => `<a href="#${k}"${k === id ? ' aria-current="page"' : ''}>${n}</a>`).join(''); const a = $('ops').querySelector('[aria-current]'); if (a && $('ops').scrollWidth > $('ops').clientWidth) $('ops').scrollLeft = a.offsetLeft - 60; }
addEventListener('hashchange', () => { const [a, b] = location.hash.slice(1).split('/'); if (a) abrir(a, b); });

const equipoDe = i => { const e = ESC[i]; if (op.equipoDe) { const k = op.equipoDe(st, e.id); const x = op.equipos.find(z => z.id === k); if (x) return x; } return op.equipos.find(z => escenasDe(z).includes(i)) || op.equipos[0]; };
const escenasDe = z => z.escenas ? z.escenas.map(indice) : z.parte != null ? ESC.map((e, i) => PARTES.indexOf(e._parte) === parteIdx(z.parte) ? i : -1).filter(i => i >= 0) : ESC.map((_, i) => i);
function pintarEquipos() {
  const n = op.equipos.length; $('equipos').hidden = n < 2; if (n < 2) return;
  $('equipos').innerHTML = `<h2>${op.rotuloEquipos || 'Equipo'}</h2><div class="lista">` + op.equipos.map(z => `<button data-eq="${z.id}" aria-pressed="${z === eq}">${z.nombre}</button>`).join('') + '</div>';
}
$('equipos').addEventListener('click', ev => {
  const b = ev.target.closest('[data-eq]'); if (!b) return; const z = op.equipos.find(x => x.id === b.dataset.eq); if (z === eq) return;
  if (z.fija) ponerVarios(z.fija);
  const L = escenasDe(z), e = L.includes(ie) && z.fija ? ie : L[0]; foco = null; irEscena(e, true);
});

/* ════ Los casos (configuraciones), por parte, como en el explorador ════ */
function cfgDe(id) { return CFGS.find(c => c.id === id); }
function parteIdx(x) { return x == null ? -1 : typeof x === 'number' ? (x >= 0 && x < PARTES.length ? x : -1) : PARTES.findIndex(t => t.id === x || t.titulo === x); }
function casoDe(pi) { const t = PARTES[pi]; return (t && t.caso && cfgDe(t.caso)) || CFGS[0]; }
function clavesDe(pi) { const k = PARTES[pi] && PARTES[pi].claves; return !k ? null : typeof k === 'function' ? k : x => k.includes(x); }
function estadoCfg(c) { const e = { ...M.caso }; (c.conserva !== undefined ? c.conserva || [] : def.conserva || []).forEach(k => { if (k in st) e[k] = st[k]; }); return Object.assign(e, c.cambios); }
const pi = () => PARTES.indexOf(ESC[ie]._parte);
function refDe(k) { const v = activa[pi()].ref[k]; return v === undefined ? M.caso[k] : v; }
function casosDe(z) {
  if (z.casos) return z.casos.map(cfgDe); const L = escenasDe(z), ps = new Set(L.map(i => PARTES.indexOf(ESC[i]._parte)));
  return CFGS.filter(c => c.escena != null ? L.includes(indice(c.escena)) : c._pi >= 0 ? ps.has(c._pi) : true);
}
function pintarCasos() {
  const a = activa[pi()], cl = clavesDe(pi()), mod = Object.keys(a.ref).some(k => (!cl || cl(k)) && !igual(st[k], a.ref[k]));
  $('casos').innerHTML = casosDe(eq).map(c => `<button data-caso="${c.id}" aria-pressed="${c.id === a.id}"><b>${c.titulo}${c.id === a.id && mod ? ' <i>con cambios</i>' : ''}</b><span${c.id === a.id && c.fija ? ` title="${esc(plano(c.fija))}"` : ''}>${c.id === a.id && c.fija ? c.fija : c.ceja || ''}</span></button>`).join('');
  $('volver').hidden = !mod; const b = $('casos').querySelector('[aria-pressed=true]'), y = $('casos'); if (b && b.dataset.caso !== y._v) { y._v = b.dataset.caso; if (b.offsetTop < y.scrollTop + y.offsetTop || b.offsetTop + b.offsetHeight > y.scrollTop + y.offsetTop + y.clientHeight) y.scrollTop = b.offsetTop - y.offsetTop - 20; }
}
$('casos').addEventListener('click', e => { const b = e.target.closest('[data-caso]'); if (b) { anda = false; cargarCfg(b.dataset.caso); } });
function cargarCfg(id) {
  const c = cfgDe(id); if (!c) return;
  st = estadoCfg(c); const ref = { ...st };
  PARTES.forEach((t, i) => {
    if (c._pi === i) activa[i] = { id: c.id, ref };
    else if (c._pi >= 0 || (c === CFGS[0] && t.caso)) { const k = casoDe(i); activa[i] = { id: k.id, ref: k === c ? ref : estadoCfg(k) }; }
    else activa[i] = { id: c.id, ref };
  });
  let d = c.escena != null ? indice(c.escena) : -1;
  if (d < 0 && c._pi >= 0 && ESC[ie]._parte !== PARTES[c._pi]) d = ESC.findIndex(e => e._parte === PARTES[c._pi]);
  p = pInicial(); R = M.calcular(st);
  if (d >= 0 && d !== ie) irEscena(d); else if (equipoDe(ie) !== eq) irEscena(ie, true); else despues('entrar');
}
function volverAlCaso() {
  const i = pi(), a = activa[i], cl = clavesDe(i);
  Object.keys(a.ref).forEach(k => { if (!cl || cl(k)) st[k] = a.ref[k]; }); recalcular('cambio');
}
$('volver').addEventListener('click', volverAlCaso);

/* ════ La escena ════ */
function irEscena(i, fuerza) {
  if (i < 0 || i >= ESC.length || (i === ie && !fuerza && eq)) return;
  const antes = eq, e = ESC[i]; if (ie !== i) cerrarFigs(ie); ie = i; eq = equipoDe(i); tm = tiempoDe(); cr = corDe(); par = 0; { const c = e.capitulo || eq.capitulo || def.capitulo; $('capitulo').textContent = 'Capítulo ' + c[0] + ' del libro'; $('capitulo').href = XL.LIBRO + c[1]; } anda = cr ? cr.anda(st) : false; RF = null;
  if (antes !== eq) { p = pInicial(); foco = null; }
  $('titulo').textContent = e.titulo; $('sub').textContent = e.pregunta || '';
  pintarEquipos(); pintarCasos(); pintarPartes(); armarInstante(); armarControles(); armarPred();
  foco = focoDe(); const corte = planta(true); ver(antes === eq && !corte); pintarTodo('entrar'); mostrar(modo);
  try { history.replaceState(null, '', '#' + op.id + '/' + e.id); } catch { /* sin historial */ }
}
function pintarPartes() {
  const L = escenasDe(eq); $('partes').hidden = L.length < 2; $('partes').classList.toggle('muchas', L.length > 9);
  $('partes').innerHTML = L.map(i => `<button data-e="${i}" aria-pressed="${i === ie}">${ESC[i].corto || ESC[i].titulo}</button>`).join('');
  const b = $('partes').querySelector('[aria-pressed=true]'); if (b && $('partes').scrollWidth > $('partes').clientWidth + 2) $('partes').scrollLeft = b.offsetLeft - 60;
}
$('partes').addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (b) irEscena(+b.dataset.e); });

/* ════ Los controles ════ */
let vivos = [];
const lim = (c, k) => typeof c[k] === 'function' ? c[k](st) : c[k];
function fmt(k, v) {
  const c = CTRL[k]; if (c.formato) return c.formato(v);
  if (c.tipo === 'opciones') { const o = (c.opciones || []).find(x => igual(valorDe(x), v)); return o != null ? textoDe(o) : String(v); }
  if (c.tipo === 'contador') return XL.num(v, c.decimales || 0) + (c.unidad ? NB + c.unidad : '');
  return c.unidad ? XL.un(v, c.decimales, c.unidad) : XL.num(v, c.decimales);
}
function control(k, cont, donde) {
  const c = CTRL[k], n = document.createElement('div'), id = 'c-' + donde + k; if (!c) throw new Error('No hay control para ' + k); n.className = 'ctl';
  const nota = `<small><span>${c.nota || ''}</span><button type="button" class="caso" data-caso></button></small>`;
  if (c.tipo === 'opciones') {
    n.innerHTML = `<div class="ct"><span id="${id}">${c.etiqueta}</span></div><div class="seg${c.columnas > 1 ? ' rej' : ''}" role="group" aria-labelledby="${id}"${c.columnas > 1 ? ` style="--cols:${c.columnas}"` : ''}>${c.opciones.map((o, i) => `<button type="button" data-i="${i}">${textoDe(o)}</button>`).join('')}</div>${nota}`;
    n.querySelector('.seg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) cambiar(k, valorDe(c.opciones[+b.dataset.i])); });
  } else if (c.tipo === 'contador') {
    n.innerHTML = `<div class="ct"><span id="${id}">${c.etiqueta}</span><span class="cuenta" role="group" aria-labelledby="${id}"><button type="button" data-d="-1" aria-label="${c.menos || 'Uno menos'}">−</button><output></output><button type="button" data-d="1" aria-label="${c.mas || 'Uno más'}">+</button></span></div><small class="sal"></small>${nota}`;
    n.querySelector('.cuenta').addEventListener('click', e => { const b = e.target.closest('button'); if (b) cambiar(k, entre(st[k] + +b.dataset.d * (c.paso || 1), lim(c, 'min'), lim(c, 'max'))); });
  } else {
    n.innerHTML = `<div class="ct"><label for="${id}">${c.etiqueta}</label><output for="${id}"></output></div><input type="range" id="${id}" step="${c.paso}">${nota}`;
    n.querySelector('input').addEventListener('input', e => { if (donde === '' && !tm) anda = false; pendiente(k, +e.target.value); });
  }
  n.querySelector('[data-caso]').addEventListener('click', () => cambiar(k, refDe(k)));
  cont.appendChild(n);
  const v = { cont, refrescar() {
    const vis = !c.ver || !!c.ver(st); if (n.hidden === vis) n.hidden = !vis;
    const x = st[k], ref = refDe(k), cb = n.querySelector('[data-caso]'), cam = !igual(x, ref); n.classList.toggle('cam', cam);
    const t = 'caso: ' + fmt(k, ref); if (cb.innerHTML !== t) cb.innerHTML = t; cb.hidden = !cam;
    if (c.tipo === 'opciones') n.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', igual(valorDe(c.opciones[+b.dataset.i]), x)));
    else if (c.tipo === 'contador') { n.querySelector('output').textContent = c.valor ? c.valor(x, R) : XL.num(x, c.decimales || 0); n.querySelector('.sal').innerHTML = c.salida ? c.salida(x) : ''; n.querySelector('[data-d="-1"]').disabled = x <= lim(c, 'min'); n.querySelector('[data-d="1"]').disabled = x >= lim(c, 'max'); }
    else { const i = n.querySelector('input'), a = lim(c, 'min'), b = lim(c, 'max'); if (+i.min !== a) i.min = a; if (+i.max !== b) i.max = b; if (document.activeElement !== i || Math.abs(+i.value - x) > c.paso / 2) i.value = x; i.style.setProperty('--f', 100 * (entre(x, a, b) - a) / (b - a || 1) + '%'); const f = fmt(k, x), o = n.querySelector('output'); if (o.innerHTML !== f) o.innerHTML = f; i.setAttribute('aria-valuetext', o.textContent); }
  } };
  vivos.push(v); v.refrescar(); return v;
}
function armarControles() {
  const e = ESC[ie], cj = $('controles'), r = clave(); vivos = vivos.filter(v => !cj.contains(v.cont)); cj.innerHTML = '';
  const ks = (e.controles || []).filter(k => k !== r), a = document.createElement('div'); cj.appendChild(a); ks.forEach(k => control(k, a, ''));
  if (e.info) { const i = document.createElement('p'); i.className = 'info'; i.id = 'info'; cj.appendChild(i); }
  const mas = (e.mas || []).filter(k => k !== r);
  if (mas.length) { const d = document.createElement('details'); d.open = abierto; d.innerHTML = '<summary>Más ajustes</summary>'; const b = document.createElement('div'); d.appendChild(b); cj.appendChild(d); mas.forEach(k => control(k, b, '')); d.addEventListener('toggle', () => { abierto = d.open; }); }
  visibles();
}
function visibles() { document.querySelectorAll('#controles details').forEach(d => { d.hidden = !d.querySelector('.ctl:not([hidden])'); }); }
$('controles').addEventListener('click', e => { const b = e.target.closest('[data-ir]'); if (b) irEscena(indice(b.dataset.ir)); });

/* Los deslizadores piden un cálculo por cuadro, no uno por cada evento */
let cola = null;
function pendiente(k, v) { if (!cola) requestAnimationFrame(() => { const c = cola; cola = null; for (const x in c) cambiar(x, c[x]); }); cola = cola || {}; cola[k] = v; }
function cambiar(k, v) { if (igual(st[k], v)) return; st[k] = v; if (M.ajustar) M.ajustar(st, k); recalcular('cambio'); }
function ponerVarios(c) { let hay = false; for (const k in c) if (!igual(st[k], c[k])) { st[k] = c[k]; hay = true; if (M.ajustar) M.ajustar(st, k); } if (hay) recalcular('cambio'); return hay; }
function recalcular(m) { R = M.calcular(st); if (op.equipoDe && equipoDe(ie) !== eq) { irEscena(ie, true); return; } despues(m); }
function despues(m) {
  if (cr && def.alCambiar) { def.alCambiar(R, st); anda = cr.anda(st); }   // la corrida toma el cambio antes de que la planta se pinte
  vivos.forEach(v => v.refrescar()); visibles(); if (!tm && rk !== clave()) { armarInstante(); armarControles(); }
  const s = preds[ie]; if (s.P && s.elegida !== null && !s.revelada && s.P.cumple(st)) s.revelada = true;
  armarPred(); pintarCasos(); planta(); pintarTodo(m); if ($('capa').open) pintarDoc();
  if (!cr && def.alCambiar) def.alCambiar(R, st);
}
function repintar() { pintarCifras(); if ($('capa').open) pintarDoc(); }

/* ════ El recorrido: el avance de un lote en el tiempo, o un control de extremo a extremo ════ */
// el avance propio del equipo, si lo tiene en esta escena; y el control que recorre la escena, con sus opciones si es un objeto
const tiempoDe = () => { const t = eq.tiempo; return t && (!t.escenas || t.escenas.includes(ESC[ie].id)) ? t : null; };
// una simulación en el tiempo que corre con su propio reloj: el equipo la lleva y aquí van sus mandos
const corDe = () => { const c = eq.corrida; return c && (!c.escenas || c.escenas.includes(ESC[ie].id)) ? c : null; };
let cr = null, tc = 0;
const recDe = () => { const r = eq.recorre && eq.recorre[ESC[ie].id]; return r && typeof r === 'object' ? r : null; };
const clave = () => {
  if (tm || cr) return null; const e = ESC[ie], r = eq.recorre && e.id in eq.recorre ? eq.recorre[e.id] : undefined;
  if (r !== undefined) return r && r.clave || r; return (e.controles || []).find(k => CTRL[k] && !CTRL[k].tipo && (!CTRL[k].ver || CTRL[k].ver(st))) || null;
};
const pInicial = () => { const z = eq || op.equipos[0]; return z.tiempo ? z.tiempo.inicial == null ? .6 : z.tiempo.inicial : 0; };
let rk = null;
function armarInstante() {
  rk = clave(); const c = rk && CTRL[rk]; $('instante').hidden = !tm && !rk && !cr; $('avance').classList.toggle('solo', !!cr); $('atras').hidden = !!cr;
  $('avance').setAttribute('aria-label', tm || cr ? (tm || cr).etiqueta || 'Avance' : c ? c.etiqueta.replace(/<[^>]*>/g, '') : ''); boton();
}
// un control que se recorre una sola vez (el avance de un lote): va del comienzo al fin y se detiene
const alFin = z => { const [a, b] = rango(); return z.inverso ? st[rk] <= a + 1e-9 : st[rk] >= b - 1e-9; };
function boton() {
  if (cr) { const z = cr.terminada(); $('play').textContent = anda ? 'Pausar' : z ? cr.repetirTexto || 'Volver a correr' : 'Correr'; ['play', 'avance'].forEach(k => { $(k).disabled = false; }); $('adelante').disabled = z; return; }
  const t = tm, z = rk && recDe(); $('play').textContent = anda ? 'Pausar' : t ? (p >= 1 && !t.vuelve ? t.repetir || 'Repetir' : t.boton || 'Correr') : z && z.una ? (alFin(z) ? z.repetir || 'Repetir' : z.boton || 'Correr') : 'Recorrer';
  const no = t && t.puede && !t.puede(R, st); ['play', 'avance', 'atras', 'adelante'].forEach(k => { $(k).disabled = !!no; });
}
function rango() { const c = CTRL[rk], z = recDe(); return [lim(c, 'min'), lim(c, 'max'), z && z.paso || c.paso]; }
function pintarInstante() {
  if (cr) {
    const [a, b] = cr.reloj(st), v = cr.vel(), i = $('avance'), f = 1000 * cr.fraccion(); $('reloj').innerHTML = a; $('relojde').innerHTML = ' ' + b;
    const h = `<span class="marcha"><span class="seg vel" role="group" aria-label="Velocidad de la corrida">${cr.velocidades.map(z => `<button type="button" data-vel="${z.valor}" aria-pressed="${z.valor === v}">${z.texto}</button>`).join('')}</span><button type="button" class="caso" id="recorrer">Reiniciar</button></span>`;
    if ($('momento')._h !== h || !$('recorrer')) $('momento').innerHTML = $('momento')._h = h; i.min = 0; i.max = 1000; i.step = 'any'; i.value = f; i.style.setProperty('--f', f / 10 + '%'); i.setAttribute('aria-valuetext', $('reloj').textContent); return;
  }
  if (tm) {
    const t = tm, [a, b] = t.reloj(R, q, st); $('reloj').innerHTML = a; $('relojde').innerHTML = b ? ' ' + String(b).trim() : ''; $('momento').innerHTML = t.momento ? t.momento(R, q, st) : '';
    $('avance').min = 0; $('avance').max = 1000; $('avance').step = 1; if (document.activeElement !== $('avance') || anda) $('avance').value = p * 1000; $('avance').style.setProperty('--f', p * 100 + '%'); $('avance').setAttribute('aria-valuetext', $('reloj').textContent);
  } else if (rk) {
    const [a, b, s] = rango(), c = CTRL[rk], i = $('avance'), x = st[rk], cam = !igual(x, refDe(rk)), z = recDe(), w = z && z.reloj ? z.reloj(R, st) : null, y = z && z.inverso ? a + b - x : x;
    $('reloj').innerHTML = w ? w[0] : fmt(rk, x); $('relojde').innerHTML = w ? (w[1] ? ' ' + String(w[1]).trim() : '') : ' ' + (c.etiqueta.charAt(0).toLowerCase() + c.etiqueta.slice(1));
    $('momento').innerHTML = z && z.momento ? z.momento(R, st) : cam ? `<button type="button" class="caso" id="recaso">caso: ${fmt(rk, refDe(rk))}</button>` : c.nota || '';
    if (+i.min !== a) i.min = a; if (+i.max !== b) i.max = b; i.step = z && z.paso ? z.paso : 'any'; if (document.activeElement !== i || anda) i.value = y; i.style.setProperty('--f', 100 * (y - a) / (b - a || 1) + '%'); i.setAttribute('aria-valuetext', $('reloj').textContent);
  }
}
$('momento').addEventListener('click', e => {
  if (cr) { const b = e.target.closest('[data-vel]'); if (b) { cr.ponerVel(+b.dataset.vel); pintarInstante(); } else if (e.target.id === 'recorrer') empezarCorrida(); return; }
  if (e.target.id === 'recaso') { anda = false; cambiar(rk, refDe(rk)); boton(); } });
// la corrida se adelanta arrastrando la barra; atrás no vuelve, porque lo que pasó ya pasó
$('avance').addEventListener('input', e => { if (cr) { cr.irA(e.target.value / 1000); tickCorrida(); return; } anda = false; boton(); if (tm) { p = e.target.value / 1000; instante(); } else { const [a, b, s] = rango(), z = recDe(), v = z && z.inverso ? a + b - e.target.value : +e.target.value; pendiente(rk, +entre(a + Math.round((v - a) / s) * s, a, b).toFixed(10)); } });
$('play').addEventListener('click', () => {
  if (cr) { if (cr.terminada()) { empezarCorrida(); return; } anda = !anda; cr.poner(anda); boton(); pintarInstante(); figuras('fijo'); return; }
  if (tm && p >= 1) p = 0; anda = !anda;
  if (anda && rk) { const [a, b] = rango(), z = recDe(); if (z && z.una) { sentido = z.inverso ? -1 : 1; if (alFin(z)) cambiar(rk, z.inverso ? b : a); vx = st[rk]; } else { vx = st[rk]; if (st[rk] >= b - 1e-9) sentido = -1; else if (st[rk] <= a + 1e-9) sentido = 1; } } boton();
});
const salto = d => { if (cr) { cr.irA(entre(cr.fraccion() + d * .1, 0, 1)); tickCorrida(); return; } anda = false; if (tm) { p = entre(Math.round(p * 10 + d) / 10, 0, 1); instante(); } else { const [a, b, s] = rango(), z = recDe(), n = Math.max(1, Math.round((b - a) / s / 10)); cambiar(rk, +entre(st[rk] + (z && z.inverso ? -d : d) * n * s, a, b).toFixed(10)); } boton(); };
$('atras').addEventListener('click', () => salto(-1)); $('adelante').addEventListener('click', () => salto(1));
function empezarCorrida() { cr.poner(true); cr.repetir(); anda = cr.anda(st); tickCorrida(); }
// lo que cambia mientras corre: los números, el reloj y la planta, unas cuatro veces por segundo
function tickCorrida() { rotK = ''; if (cr.terminada()) anda = false; boton(); if (A) ponerPlanta(); repintar(); pintarResultados(); pintarInstante(); }
let vx = 0;
function andar(dt) {
  if (cr) { if ($('capa').open) return; cr.avanzar(dt); if ((tc += dt) > .24 || cr.terminada()) { tc = 0; tickCorrida(); } return; }
  if (tm) {
    p += dt / (tm.seg || 18); if (p >= 1) { if (tm.vuelve) p -= 1; else { p = 1; anda = false; } }
    instante(); if (!anda) boton(); return;
  }
  const [a, b, s] = rango(), z = recDe(), una = z && z.una; vx += sentido * dt * (b - a) / (z && z.seg || 9);
  if (vx >= b) { vx = b; if (una) anda = false; else sentido = -1; } else if (vx <= a) { vx = a; if (una) anda = false; else sentido = 1; }
  const x = +(a + Math.round((vx - a) / s) * s).toFixed(10); if (!igual(x, st[rk])) cambiar(rk, entre(x, a, b)); if (!anda) boton();
}
// el estado que ven las gráficas: el de la pantalla o, en un lote, el de su instante
const stFig = () => RF ? RF._st : st;
function alInstante() {
  q = tm ? tm.en(R, p, st) : null; const c = tm && tm.parche && tm.parche(R, q, st, ESC[ie].id);
  if (c) { const s = { ...st, ...c }; RF = M.calcular(s); RF._st = s; } else RF = null;
}
function instante() { alInstante(); if (A) ponerPlanta(); pintarInstante(); pintarCifras(); figuras('fijo'); if ($('capa').open) pintarDoc(); }

/* ════ La planta en 3D ════ */
try {
  visor = new Visor($('lienzo'), { dir: [-.36, .24, 1], margen: () => ({ x: 1.2, y: 1.1 }), alSenalar: senalar, alPulsar(n) { const e = eq.planta.irA && eq.planta.irA[n]; if (e && escenasDe(eq).includes(indice(e))) irEscena(indice(e)); } });
} catch (e) { console.error(e); visor = null; modo = 'graficas'; }
function senalar(n, x, y) {
  const e = $('punta'), N = eq && eq.planta && eq.planta.nombres; if (!n || !N || !N[n] || !A) { e.hidden = true; return; }
  const [a, b] = N[n](R, st, q, A), i = eq.planta.irA && eq.planta.irA[n], s = i && indice(i) !== ie && indice(i) >= 0 ? `<i>Pulse para ver: ${ESC[indice(i)].corto || ESC[indice(i)].titulo}</i>` : ''; e.innerHTML = `<b>${a}</b>${b || ''}${s}`; e.hidden = false;
  const w = $('visor').clientWidth; e.style.left = entre(x + 14, 8, w - e.offsetWidth - 8) + 'px'; e.style.top = Math.max(8, y - e.offsetHeight - 12) + 'px';
}
const focoDe = () => { const P0 = eq.planta; return (P0 && P0.escenas && P0.escenas[ESC[ie].id]) || 'todo'; };
let tEnc = 0;
function planta(quieta) {
  if (!visor || !eq.planta) return false; const P0 = eq.planta, e = ESC[ie].id, f = P0.firma ? P0.firma(R, st, e) : '', nueva = plEq !== eq.id || plF !== f, otro = plEq !== eq.id;
  if (nueva) { A = P0.armar(R, st, e); visor.poner(A.G); plEq = eq.id; plF = f; $('espera').hidden = true; }
  alInstante(); ponerPlanta(); if (nueva && !otro && !quieta) { clearTimeout(tEnc); tEnc = setTimeout(() => ver(true), 180); } return nueva;
}
function ponerPlanta() { A.poner(R, st, q, ESC[ie].id); if (red.matches) A.mover(0); visor.sucio = true; const h = eq.planta.leyenda ? eq.planta.leyenda(R, st, foco, q, ESC[ie].id) : ''; $('ley').hidden = !h; if ($('ley')._h !== h) $('ley').innerHTML = $('ley')._h = h || ''; }
function ver(suave, frente) {
  if (!visor || !A) return; const P0 = eq.planta, k = foco === 'todo' ? 'todo' : focoDe(), F = P0.focos && P0.focos[k] || {};
  foco = k; visor.ver({ partes: F.partes || (k === 'todo' || (P0.focos && P0.focos[k]) ? null : [k]), dir: F.dir, margen: F.margen, alto: F.alto }, !suave, frente || !suave);
  $('lienzo').setAttribute('aria-label', P0.alt || eq.nombre || op.nombre);
}
$('mas').addEventListener('click', () => visor && visor.acercar(.78)); $('menos').addEventListener('click', () => visor && visor.acercar(1.28));
$('todo').addEventListener('click', () => { foco = foco === 'todo' && focoDe() !== 'todo' ? focoDe() : 'todo'; ver(true, true); });
/* Los rótulos siguen a su punto. Cada uno prefiere su lado; si ahí tapa a otro o se sale, prueba los demás y, si queda lejos,
   una línea lo une con lo que nombra. Conserva su sitio mientras le sirva, para no saltar al girar la planta. */
const SITIOS = { d: [['d', 0], ['d', -1], ['d', 1], ['a', 0], ['b', 0], ['i', 0], ['d', -2], ['d', 2], ['i', -1], ['i', 1], ['a', -1], ['b', 1], ['i', -2], ['i', 2], ['d', -3], ['d', 3], ['a', -2], ['b', 2]], a: [['a', 0], ['a', -1], ['b', 0], ['d', -1], ['i', -1], ['a', -2], ['b', 1], ['d', 0], ['i', 0], ['a', -3]], b: [['b', 0], ['b', 1], ['a', 0], ['d', 1], ['i', 1], ['a', -1], ['b', 2]] };
SITIOS.i = SITIOS.d.map(([l, k]) => [l === 'd' ? 'i' : l === 'i' ? 'd' : l, k]);
// al lado de una gráfica y en el celular van los primeros rótulos de la lista y los de alerta; por eso cada planta los da en orden de importancia
const caben = () => { let n = modo === 'ambas' ? 4 : $('visor').clientWidth < 480 ? 3 : cel() ? 5 : 99; return r => r.clase === 'mal' || n-- > 0; };
let rotK = '', rotL = [];   // mientras una corrida anda, los rótulos cambian con los números, no en cada cuadro
function rotulos() {
  const L = $('rotulos'), P0 = eq.planta, kr = cr && anda ? eq.id + ie + foco : '', L0 = kr && kr === rotK ? rotL : P0.rotulos ? P0.rotulos(foco, R, st, q, A, ESC[ie].id).filter(Boolean).filter(caben()) : [], w = $('visor').clientWidth, h = $('visor').clientHeight;
  rotK = kr; rotL = L0; let gu = L._g; if (!gu) { gu = L._g = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); L.appendChild(gu); L._r = []; }
  while (L._r.length < L0.length) { const e = document.createElement('div'); L.appendChild(e); L._r.push(e); } while (L._r.length > L0.length) L._r.pop().remove();
  // un rótulo con lado 'v' va hacia afuera de la planta: cambia de lado cuando se mira desde atrás
  const X = L0.filter(r => r.lado === 'v').map(r => visor.pixel(...r.en).x), m = X.length ? (Math.min(...X) + Math.max(...X)) / 2 : w / 2, puestos = [], fijos = [[w - 66, 0, 66, 158]]; if (!$('ley').hidden) fijos.push([w - $('ley').offsetWidth - 16, h - 42, $('ley').offsetWidth + 16, 42]); let lin = '';
  L0.forEach((r, i) => {
    const e = L._r[i], z = visor.pixel(...r.en), s = r.lado === 'v' ? (z.x < m ? 'i' : 'd') : r.lado || 'd', t = r.t + (r.v ? '<b>' + r.v + '</b>' : ''), c = 'rot' + (r.clase ? ' ' + r.clase : '') + (s === 'i' ? ' i' : s === 'd' ? '' : ' a');
    if (e._h !== t) { e.innerHTML = e._h = t; e._w = 0; } if (e.className !== c) e.className = c; if (!e._w) { e.hidden = false; e._w = e.offsetWidth; e._a = e.offsetHeight; }
    if (!z.v || z.x < -20 || z.x > w + 20 || z.y < -20 || z.y > h + 20) { e.hidden = true; return; }
    const W = e._w, H = e._a, dx = Math.abs(visor.pixel(...r.en, Math.abs(r.corre || 0)).x - z.x) + 7, dy = 8 + (r.sube ? Math.abs(visor.pixel(r.en[0], r.en[1] + r.sube, r.en[2]).y - z.y) : 0);
    const caja = ([l, k]) => l === 'd' ? [z.x + dx, z.y - H / 2 + k * (H + 3)] : l === 'i' ? [z.x - dx - W, z.y - H / 2 + k * (H + 3)] : l === 'a' ? [z.x - W / 2, z.y - dy - H + k * (H + 3)] : [z.x - W / 2, z.y + dy + k * (H + 3)];
    const choque = b => { let n = 0; if (b[0] < 3) n += 3 - b[0]; if (b[0] + W > w - 3) n += b[0] + W - w + 3; if (b[1] < 2) n += 2 - b[1]; if (b[1] + H > h - 2) n += b[1] + H - h + 2; for (const o of [...puestos, ...fijos]) { const a = Math.min(b[0] + W, o[0] + o[2]) - Math.max(b[0], o[0]), g = Math.min(b[1] + H, o[1] + o[3]) - Math.max(b[1], o[1]); if (a > 0 && g > 0) n += 30 + Math.min(a, g); } return n; };
    const S = SITIOS[s] || SITIOS.d; let mejor = null, nm = 1e9; const orden = e._s != null && e._l === s && e._s < S.length ? [S[e._s], ...S] : S;
    for (const x of orden) { const b = caja(x), n = choque(b); if (n < nm) { nm = n; mejor = [b, S.indexOf(x)]; if (!n) break; } }
    // si el sitio de siempre volvió a quedar libre, regresa a él
    if (mejor[1] > 0 && !choque(caja(S[0]))) mejor = [caja(S[0]), 0];
    const b = mejor[0]; b[0] = entre(b[0], 3, Math.max(3, w - W - 3)); b[1] = entre(b[1], 2, Math.max(2, h - H - 2)); e._s = mejor[1]; e._l = s; 
    // sin sitio libre, el rótulo que va después en la lista cede: encimado no se lee ninguno de los dos
    if (r.clase !== 'mal' && puestos.some(o => Math.min(b[0] + W, o[0] + o[2]) - Math.max(b[0], o[0]) > 2 && Math.min(b[1] + H, o[1] + o[3]) - Math.max(b[1], o[1]) > 2)) { e.hidden = true; return; }
    puestos.push([b[0], b[1], W, H]); e.hidden = false; e.style.transform = `translate(${b[0].toFixed(1)}px,${b[1].toFixed(1)}px)`;
    const px = entre(z.x, b[0], b[0] + W), py = entre(z.y, b[1], b[1] + H); if (Math.hypot(px - z.x, py - z.y) > 11) lin += `<path d="M${px.toFixed(1)} ${py.toFixed(1)}L${z.x.toFixed(1)} ${z.y.toFixed(1)}"/><circle cx="${z.x.toFixed(1)}" cy="${z.y.toFixed(1)}" r="2.5"/>`;
  });
  if (gu._h !== lin) gu.innerHTML = gu._h = lin;
}

/* ════ Las gráficas ════ */
function ranurasDe(i) {
  const e = ESC[i]; if (e._ranuras) return e._ranuras;
  let F = e.figuras || [];
  if (op.figuras && op.figuras[e.id]) F = op.figuras[e.id](F);
  e._ranuras = F.map((f, j) => { const r = new P.Ranura(f, j, e, api); r.el.hidden = true; espacio.appendChild(r.el); return r; }); return e._ranuras;
}
function cerrarFigs(i) { const e = ESC[i]; if (e && e._ranuras) e._ranuras.forEach(r => { r.el.hidden = true; r.figs.forEach(f => { f.activar(false); if (f.liberable()) f.desmontar(); }); }); }
const conFigs = () => modo === 'graficas' || modo === 'ambas';
function enPantalla() { return !conFigs() ? [] : modo === 'ambas' ? ranurasDe(ie).slice(par, par + 1) : ranurasDe(ie); }
function figuras(m) {
  if (modo === 'comparar') { comparar(); return; } if (!conFigs()) return;
  enPantalla().forEach(r => { const f = r.actual(); if (f.estado === 'lista') f.poner(api.R(), m); });
}
function mostrar(m) {
  const rs = ranurasDe(ie); if (!visor && (m === '3d' || m === 'ambas')) m = 'graficas'; if (!rs.length && (m === 'graficas' || m === 'ambas')) m = visor ? '3d' : 'graficas'; if (cel() && m === 'ambas') m = '3d';
  modo = m; if (par >= rs.length) par = 0;
  $('escena').className = 'escena m-' + m; $('visor').hidden = !(m === '3d' || m === 'ambas'); espacio.hidden = !conFigs(); $('hoja').hidden = m !== 'comparar';
  const ver1 = new Set(enPantalla()); rs.forEach(r => { r.el.hidden = !ver1.has(r); r.figs.forEach(f => f.activar(false)); });
  ver1.forEach(r => { const f = r.actual(); if (f.estado === 'vacia') f.montar(); if (f.estado === 'lista') f.poner(api.R(), 'entrar'); });
  if (m === 'comparar') comparar(); pintarVistas(); if (visor && !$('visor').hidden) visor.medir();
}
function pintarVistas() {
  const rs = ranurasDe(ie), V = []; if (visor) V.push(['3d', 'Planta 3D']); if (visor && rs.length && !cel()) V.push(['ambas', 'Planta y gráfica']); if (rs.length) V.push(['graficas', rs.length > 1 ? 'Gráficas' : 'Gráfica']); V.push(['comparar', 'Comparación']);
  $('vistas').innerHTML = V.map(([k, n]) => `<button data-m="${k}" aria-pressed="${k === modo}">${n}</button>`).join('') + (modo === 'ambas' && rs.length > 1 ? `<span class="cual" role="group" aria-label="Qué gráfica">${rs.map((r, i) => `<button data-par="${i}" aria-pressed="${i === par}" title="${esc(String(r.spec.titulo || '').replace(/<[^>]*>/g, ''))}" aria-label="Gráfica ${i + 1}">${i + 1}</button>`).join('')}</span>` : '');
}
$('vistas').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.par) { par = +b.dataset.par; mostrar('ambas'); } else mostrar(b.dataset.m); });

/* ════ Los números ════ */
function pintarCifras() {
  const e = ESC[ie], r = api.R(); let ks = eq.cifras ? eq.cifras(e.id, R, st, q) : null; if (!ks) ks = e.kpis ? e.kpis(r) : [];
  $('cifras').style.setProperty('--n', ks.length || 1); $('cifras').hidden = !ks.length;
  $('cifras').innerHTML = ks.map(x => `<div${x.alerta ? ' class="mal"' : ''}><dt>${x.etiqueta}</dt><dd>${x.valor}${x.unidad ? `<small>${NB}${x.unidad}</small>` : ''}</dd>${x.nota ? `<dd class="n">${x.nota}</dd>` : ''}</div>`).join('');
  const v = e.veredicto ? e.veredicto(R) : null; $('dictamen').hidden = !v || !v.html; if (v) { $('dictamen').className = 'dictamen' + (v.alerta ? ' mal' : ''); $('dictamen').innerHTML = ico(v.alerta ? 'alerta' : 'ok') + '<span>' + v.html + '</span>'; }
  if (e.info && $('info')) $('info').innerHTML = e.info(R);
  const s = op.insignia ? op.insignia(R, st, q, eq.id, ESC[ie].id) : null; $('insignia').hidden = !s; if (s) { $('insignia').className = 'insignia ' + s[0]; $('insignia').innerHTML = s[1]; }
}
const resumen = (r, s) => eq.resumen ? eq.resumen(r, s) : (ESC[ie].kpis ? ESC[ie].kpis(r) : []).map(x => ({ et: x.etiqueta, t: x.valor, u: x.unidad }));
function pintarResultados() {
  const a = resumen(R, st), f = fijo && fijo.eq === eq.id ? resumen(fijo.R, fijo.st) : null; $('restit').textContent = f ? 'Resultados, frente a lo fijado' : 'Resultados';
  $('resultados').innerHTML = a.map((x, i) => {
    let d = ''; const y = f && f.find(z => z.et === x.et);
    if (y) { if (isFinite(x.v) && isFinite(y.v) && x.v != null && y.v != null) { const e = x.v - y.v, c = Math.abs(e) < .5 * 10 ** -(x.d || 0); d = `<i class="${c || x.mas == null ? '' : (e > 0) === x.mas ? 'mejor' : 'peor'}">${c ? 'igual' : (e > 0 ? '+' : '') + XL.num(e, x.d || 0) + (x.uD ? NB + x.uD : '')}</i>`; } else if (y.t !== x.t) d = `<i>${y.t}</i>`; }
    return `<div${x.alerta ? ' class="mal"' : ''}><dt>${x.et}</dt><dd>${d}${x.t}${x.u ? NB + x.u : ''}</dd></div>`;
  }).join('');
}
function pintarTodo(m) { alInstante(); pintarInstante(); pintarCifras(); pintarResultados(); figuras(m); boton(); }

/* ════ La comparación ════ */
$('fijar').addEventListener('click', () => { fijo = { R, st: { ...st }, eq: eq.id, q, nombre: nombreCaso() }; pintarResultados(); $('fijar').textContent = 'Fijado'; setTimeout(() => { $('fijar').textContent = 'Fijar para comparar'; }, 1400); if (modo === 'comparar') comparar(); });
$('comparar').addEventListener('click', () => mostrar('comparar'));
const nombreCaso = () => { const c = cfgDe(activa[pi()].id); return c ? c.titulo : ''; };
const plano = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent; };
let nFoto = 0;
function foto(r, R0, s0) {   // la primera gráfica de la escena con otro estado, como un dibujo quieto
  const f = r.actual(); if (f.estado === 'vacia') f.montar(); if (f.estado !== 'lista') return null;
  const g = [R, st, RF, q]; R = R0; st = s0; try { alInstante(); f.poner(RF || R0, 'fijo'); } finally { [R, st, RF, q] = g; }   // con su propio instante, no con el de la pantalla
  // los recortes llevan identificador, y la copia necesita los suyos: si no, usaría los de la gráfica original
  const c = f.cuerpo.cloneNode(true), n = ++nFoto, ids = new Set(); c.removeAttribute('hidden'); c.querySelectorAll('[id]').forEach(x => { ids.add(x.id); x.id += '-f' + n; });
  if (ids.size) [c, ...c.querySelectorAll('*')].forEach(x => { for (const a of [...x.attributes]) { const v = a.value.replace(/url\((["']?)#([^)"']+)\1\)/g, (t, q, id) => ids.has(id) ? `url(#${id}-f${n})` : t); if (v !== a.value) x.setAttribute(a.name, v); } });
  return c;
}
// si la escena no tiene una gráfica quieta (son animaciones), la planta de cada lado; la del estado fijado se guarda mientras sirva
let retK = '', retC = null;
function retrato(z, guardar) {
  const P0 = eq.planta; if (!visor || !P0 || !A) return null; const e = ESC[ie].id, k = guardar ? [eq.id, e, p, JSON.stringify(z.st)].join('|') : ''; if (k && k === retK) return retC;
  const fr = x => P0.firma ? P0.firma(x.R, x.st, e) : '', otra = fr(z) !== plF ? P0.armar(z.R, z.st, e) : null, B = otra || A, F = P0.focos && P0.focos[focoDe()] || {}, qz = tm ? tm.en(z.R, p, z.st) : null;
  const c = visor.retrato(560, 420, { partes: F.partes || null, dir: F.dir, margen: F.margen, alto: F.alto }, () => { B.poner(z.R, z.st, qz, e); B.mover(0); }, otra && otra.G); if (!otra) ponerPlanta(); if (k) { retK = k; retC = c; } return c;
}
// cinco renglones por lado (tres en una pantalla baja, en estilo.css), para que el dibujo quepa: los demás resultados, con su diferencia, están en el panel de la derecha
function comparar() {
  if (!fijo || fijo.eq !== eq.id || (fijo.auto && fijo.auto !== ESC[ie].id)) {      // sin nada fijado, se compara con el caso; si está en pantalla, con otro
    const a = activa[pi()], cl = clavesDe(pi()), mod = Object.keys(a.ref).some(k => (!cl || cl(k)) && !igual(st[k], a.ref[k])); let c = cfgDe(a.id), s = a.ref;
    if (!mod) {                           // con el primero que cambie algo en esta escena
      const K = ESC[ie].kpis, ver = z => K ? K(z).map(x => x.valor).join() : '', ya = ver(R), L = casosDe(eq).filter(x => x.id !== a.id && (!op.equipoDe || op.equipoDe({ ...M.caso, ...x.cambios }, ESC[ie].id) === eq.id)).sort((x, y) => (y.escena === ESC[ie].id) - (x.escena === ESC[ie].id));
      const o = L.find(x => ver(M.calcular(estadoCfg(x))) !== ya) || L[0]; if (o) { c = o; s = estadoCfg(o); }
    }
    fijo = { R: M.calcular(s), st: { ...s }, eq: eq.id, nombre: c.titulo, auto: ESC[ie].id }; pintarResultados();
  }
  const e = ESC[ie], r = ranurasDe(ie).find(x => /^(svg|html)$/.test(x.actual().spec.tipo || 'svg')), dif = Object.keys(CTRL).filter(k => k in st && !igual(st[k], fijo.st[k]) && (!CTRL[k].ver || CTRL[k].ver(st) || CTRL[k].ver(fijo.st)));
  const lado = (z, n, cls) => { const s = document.createElement('article'); s.className = cls; const L = resumen(z.R, z.st), ks = e.kpis ? e.kpis(z.R) : [], ya = new Set(L.map(x => x.et));
    s.innerHTML = `<h3><i></i>${n}<span>${z.nombre}</span></h3><ul>${dif.length ? dif.slice(0, 6).map(k => `<li>${CTRL[k].etiqueta}: <b>${fmt(k, z.st[k])}</b></li>`).join(' ') + (dif.length > 6 ? ` <li>y ${dif.length - 6} más</li>` : '') : '<li>Las dos tienen las mismas condiciones. Mueva un control para ver qué cambia.</li>'}</ul><div class="dibujo"></div><dl>${ks.filter(x => !ya.has(x.etiqueta)).map(x => [x.etiqueta, x.valor, x.unidad, x.alerta]).concat(L.map(x => [x.et, x.t, x.u, x.alerta])).slice(0, 5).map(([a, b, u, m]) => `<div${m ? ' class="mal"' : ''}><dt>${a}</dt><dd>${b}${u ? NB + u : ''}</dd></div>`).join('')}</dl>`;
    const c = r ? foto(r, z.R, z.st) : retrato(z, cls === 'a'); if (c) s.querySelector('.dibujo').appendChild(c); return s; };
  const caja = document.createElement('div'); caja.className = 'cmp'; caja.append(lado(fijo, 'Fijado', 'a'), lado({ R, st, nombre: nombreCaso() }, 'En pantalla', 'b')); const y = $('hoja').scrollTop; $('hoja').replaceChildren(caja); $('hoja').scrollTop = y;
}

/* ════ La predicción ════ */
const predDe = () => { const x = ESC[ie].prediccion; return typeof x === 'function' ? x(st, R) : x; };
const conCambios = c => { for (const k in c) if (!igual(st[k], c[k])) return M.calcular({ ...st, ...c }); return R; };
function armarPred() {
  const s = preds[ie], P0 = predDe() || null, b = $('predice'); if (!(P0 === s.P || (P0 && s.P && P0.id != null && P0.id === s.P.id))) { s.elegida = null; s.revelada = false; } s.P = P0; b.hidden = !P0; if (!P0) { b.innerHTML = b._h = ''; return; }
  const rb = conCambios(P0.base || {}); let rn = null, ok = -1; if (s.revelada) { rn = conCambios(P0.llevar || {}); ok = P0.correcta(rn, rb); }
  let h = `<h2>Prediga antes de mover</h2><p>${P0.pregunta(rb)}</p>`;
  h += P0.opciones.map((o, i) => s.elegida !== null && i !== s.elegida && i !== ok ? '' : `<button data-r="${i}" class="${s.elegida === i ? 'elegida' : ''}${s.revelada && i === ok ? ' correcta' : ''}"${s.elegida !== null ? ' disabled' : ''}>${o}</button>`).join('');
  if (s.elegida !== null && !s.revelada) h += `<p class="dice">${P0.instruccion}</p><button data-llevar class="si">Llevarlo ahí</button>`;
  if (s.revelada) h += `<p class="dice"><b>${s.elegida === ok ? 'Acertó.' : 'La respuesta es la otra.'}</b> ${P0.explica(rn, rb)}</p><button data-otra>Volver a intentarlo</button>`;
  if (b._h !== h) b.innerHTML = b._h = h;
}
$('predice').addEventListener('click', e => {
  const s = preds[ie], P0 = s.P, b = e.target.closest('button'); if (!P0 || !b) return;
  if (b.dataset.r && s.elegida === null) { s.elegida = +b.dataset.r; if (P0.cumple(st)) s.revelada = true; } else if ('llevar' in b.dataset) { anda = false; ponerVarios(P0.llevar); boton(); } else if ('otra' in b.dataset) { s.elegida = null; s.revelada = false; }
  armarPred();
});

/* ════ Las preferencias de vista (las unidades) ════ */
function pintarPrefs() {
  $('prefs').innerHTML = (def.preferencias || []).map(x => `<span id="pf-${x.clave}">${x.etiqueta}</span><div class="seg" role="group" aria-labelledby="pf-${x.clave}">${x.opciones.map((o, i) => `<button data-pf="${x.clave}" data-i="${i}" aria-pressed="${igual(valorDe(o), prefs[op.id][x.clave])}">${textoDe(o)}</button>`).join('')}</div>`).join('');
}
$('prefs').addEventListener('click', e => { const b = e.target.closest('[data-pf]'); if (b) { const x = def.preferencias.find(z => z.clave === b.dataset.pf); preferencia(x.clave, valorDe(x.opciones[+b.dataset.i])); } });
function preferencia(k, v) {
  if (arguments.length < 2) return prefs[op.id][k]; const x = (def.preferencias || []).find(z => z.clave === k); if (!x || igual(prefs[op.id][k], v)) return v; prefs[op.id][k] = v;
  XL.pref(k, igual(v, x.inicial !== undefined ? x.inicial : valorDe(x.opciones[0])) ? undefined : v); if (def.alPreferencia) def.alPreferencia(k, v);
  pintarPrefs(); armarControles(); $('predice')._h = ''; armarPred(); pintarCasos(); pintarTodo('fijo'); if (A) ponerPlanta(); if ($('capa').open) irCapa(ic); return v;
}

/* ════ El cálculo ════ */
let ic = 0;
function abrirCapa() { anda = false; boton(); $('capa').showModal(); irCapa(ie); }
function irCapa(i) {
  ic = i; const L = escenasDe(eq).filter(j => ESC[j].calculo); if (!L.includes(ic)) ic = L[0];
  $('capatabs').innerHTML = L.map(j => `<button data-i="${j}" aria-pressed="${j === ic}">${ESC[j].corto || ESC[j].titulo}</button>`).join('');
  const d = $('capadatos'), ks = ESC[ic].datos || []; vivos = vivos.filter(v => v.cont !== d); d.innerHTML = ks.length ? '<h3>Sus datos</h3>' : ''; ks.forEach(k => control(k, d, 'd-')); pintarDoc(); $('capatxt').scrollTop = 0;
}
function pintarDoc() {
  const e = ESC[ic], t = $('capatxt'); if (!e || !e.calculo) { t.innerHTML = ''; return; } const c = e.calculo(api.R()), y = t.scrollTop;
  const numero = z => { const n = P.partir(z.num); return K(n.includes('\\\\') && !n.includes('gathered') ? '\\begin{gathered}' + n + '\\end{gathered}' : n); };
  t.innerHTML = `<h3 class="tt">${e.titulo}</h3><p class="intro">${c.intro}</p><ol>${c.pasos.map(z => `<li><h4>${z.titulo}</h4>${z.texto ? `<p>${z.texto}</p>` : ''}${z.ec ? `<div class="xl-ec">${K(P.partir(z.ec))}</div>` : ''}${z.num || z.res ? `<div class="xl-num"><span class="k">Con sus números</span>${z.num ? numero(z) : ''}${z.res ? `<p>${z.res}</p>` : ''}</div>` : ''}${z.fuente || z.libro ? `<p class="fuente">${z.fuente ? z.fuente + ' ' : ''}${z.libro ? XL.enlace(z.libro[0], z.libro[1]) : ''}</p>` : ''}</li>`).join('')}</ol>${c.libro && c.libro.length ? `<div class="enlibro"><h4>En el libro</h4><ul>${c.libro.map(l => `<li>${XL.enlace(l[0], l[1])}</li>`).join('')}</ul></div>` : ''}`;
  P.ajustarEcuaciones(t); t.scrollTop = y;
}
$('calculo').addEventListener('click', abrirCapa); $('cerrar').addEventListener('click', () => $('capa').close());
$('capa').addEventListener('close', () => { vivos = vivos.filter(v => v.cont !== $('capadatos')); $('capadatos').innerHTML = ''; });
$('capatabs').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) irCapa(+b.dataset.i); });
$('capa').addEventListener('click', e => { if (e.target === $('capa')) $('capa').close(); });

/* ════ Un solo reloj ════ */
let t0 = performance.now();
function paso(t) {
  requestAnimationFrame(paso); const dt = entre((t - t0) / 1000, 0, .06); t0 = t; if (!op || !eq || document.hidden) return;
  if (anda) andar(dt);
  const abiertaCapa = $('capa').open;
  if (visor && A && (modo === '3d' || modo === 'ambas') && !abiertaCapa) { if (!red.matches) { A.mover(dt, anda); visor.sucio = true; } else if (A.mover && A.siempre) A.mover(0); if (visor.cuadro(dt)) rotulos(); }
  if (op.siempre) op.siempre(dt, api);
  const V = abiertaCapa ? [] : enPantalla().map(r => r.actual()); ranurasDe(ie).forEach(r => r.figs.forEach(f => { const on = V.includes(f) && f.estado === 'lista'; f.activar(on); if (on && f.anima()) f.cuadro(dt); }));
}
let tr = 0, cAntes = cel(); addEventListener('resize', () => { clearTimeout(tr); tr = setTimeout(() => { if (cel() !== cAntes) { cAntes = cel(); mostrar(modo); } }, 150); });
document.addEventListener('keydown', e => {
  if ($('capa').open || e.altKey || e.ctrlKey || e.metaKey || !op || /^(input|textarea|select)$/i.test(e.target.tagName)) return; const L = escenasDe(eq), n = parseInt(e.key, 10);
  if (n >= 1 && n <= L.length) irEscena(L[n - 1]);
});
// la señal para las pruebas y para quien quiera saber que la operación ya está en pantalla
function avisar() { document.body.dataset.op = op.id; dispatchEvent(new CustomEvent('operacion', { detail: op.id })); }

document.body.insertBefore(P.sprite(), document.body.firstChild);
window.SIM = { api, abrir, irEscena: x => irEscena(indice(x), true), mostrar, visor, get R() { return R; }, get st() { return st; }, get A() { return A; }, get q() { return q; }, get op() { return op; }, get eq() { return eq; }, get escena() { return ESC[ie]; }, get modo() { return modo; }, foto: v => ver(!v), poner(x) { p = x; instante(); }, foco(k) { foco = k; ver(false); } };
{ const [a, b] = location.hash.slice(1).split('/'); abrir(a || OPS[0][0], b).then(() => requestAnimationFrame(paso)); }
