/* La interfaz única. No sabe de ninguna operación: pinta lo que declara cada módulo (lotes.js) y mueve su planta. */
import { Visor } from './piezas3d.js';
import lotes from './lotes.js';
const $ = id => document.getElementById(id), XL = window.XL, { num, NB } = XL, red = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOY = 'https://portfolio.luishreyes.com/classroom/iqya-2031-2027-10/simulaciones/Explorador_';
const OPS = [['Tubería', 'Bernoulli'], ['Bombas', 'Bombas_Centrifugas'], ['Agitación', 'Agitacion'], ['Molienda', 'Molienda'], ['Filtración', 'Filtracion'], ['Intercambiadores', 'Intercambiadores'], ['Destilación por lotes', null], ['Platos y empaques', 'Torre_de_Platos'], ['Ecofiltro', 'Ecofiltro']];
$('ops').innerHTML = OPS.map(([n, f]) => f ? `<a href="${HOY + f}.html" target="_blank" rel="noopener" title="Abre el simulador de hoy">${n}</a>` : `<a href="#lotes" aria-current="page">${n}</a>`).join('');

const op = lotes, clon = o => ({ ...o });
let cas = op.casos[0], st = clon(cas.estado), r = op.calcular(st), p = .6, q = op.en(r, p), vista = 'planta', modo = '3d', anda = false, fijo = null, A = null, visor = null, abierto = false;

/* ── La planta ── */
const cel = () => innerWidth < 1100;
function planta() { A = op.armar(st.N); visor.poner(A.G); A.poner(op.planta(r, q)); A.mover(0); }
try {
  visor = new Visor($('lienzo'), { dir: [-.36, .24, 1], margen: v => v === 'planta' ? { x: cel() ? 1.24 : 1.2, y: innerHeight < 820 || cel() ? 1.13 : 1.05 } : { x: v === 'columna' || v === 'calderin' ? 1.9 : 1.35, y: 1.22 },
    alSenalar(n, x, y) { const e = $('punta'); if (!n || !op.nombres[n]) { e.hidden = true; return; } const [a, b] = op.nombres[n](q); e.innerHTML = `<b>${a}</b>${b}`; e.hidden = false; const w = $('visor').clientWidth; e.style.left = Math.max(8, Math.min(w - e.offsetWidth - 8, x + 14)) + 'px'; e.style.top = Math.max(8, y - e.offsetHeight - 12) + 'px'; } });
  planta(); visor.medir(); visor.ver('planta', true, true);
} catch (e) { console.error(e); visor = null; modo = 'escalones'; }

function rotulos() {
  const L = $('rotulos'); if (!A || modo !== '3d') return;
  const R = op.rotulos(vista, r, q, A), w = $('visor').clientWidth;
  while (L.children.length < R.length) L.appendChild(document.createElement('div')); while (L.children.length > R.length) L.lastChild.remove();
  // en la planta completa cada rótulo va hacia afuera, así que cambia de lado cuando se mira desde atrás
  if (vista === 'planta') { const L = R.filter(e => e[1] !== 'a').map(e => [e, visor.pixel(e[0][0], e[0][1], e[0][2]).x]), m = (Math.min(...L.map(e => e[1])) + Math.max(...L.map(e => e[1]))) / 2; L.forEach(([e, x]) => { const s = x < m ? -1 : 1; e[1] = s < 0 ? 'i' : 'd'; e[0] = [...e[0].slice(0, 3), s * Math.abs(e[0][3])]; }); }
  R.forEach(([pt, lado, t], i) => { const e = L.children[i], z = visor.pixel(...pt), h = t[0] + '<b>' + t[1] + '</b>'; if (e._h !== h) e.innerHTML = e._h = h; e.className = 'rot ' + lado; e.style.transform = `translate(${z.x.toFixed(1)}px,${z.y.toFixed(1)}px)`; e.hidden = !z.v || z.x < 0 || z.x > w; });
}

/* ── Lo que cambia en cada instante ── */
function pintarInstante() {
  q = op.en(r, p); if (A) { A.poner(op.planta(r, q)); if (visor) visor.sucio = true; }
  const [c, t] = op.insignia(r, q); $('insignia').className = 'insignia ' + c; $('insignia').textContent = t;
  $('cifras').innerHTML = op.valores(vista, r, q).map(([e, v, u, mal]) => `<div${mal ? ' class="mal"' : ''}><dt>${e}</dt><dd>${v}${u ? '<small>' + NB + u + '</small>' : ''}</dd></div>`).join('');
  $('reloj').textContent = op.horas(q.t); $('relojde').textContent = r.lote.T ? ' de ' + op.horas(r.lote.T) + ' de lote' : ''; $('momento').innerHTML = op.momento(r, q);
  const pa = q.ok ? p : 0; $('avance').value = Math.round(pa * 1000); $('avance').style.setProperty('--f', pa * 100 + '%'); $('avance').setAttribute('aria-valuetext', op.horas(q.t));
  if (modo === 'escalones') grafica();
}
function boton() { $('play').textContent = anda ? 'Pausar' : p >= 1 ? 'Repetir el lote' : 'Correr el lote'; ['play', 'avance', 'atras', 'adelante'].forEach(k => { $(k).disabled = !q.ok; }); }

/* ── Lo que cambia con las condiciones ── */
const f = (v, s) => typeof v === 'function' ? v(s) : v;
const val = (c, v) => c.formato ? c.formato(v) : num(v, c.decimales == null ? 0 : c.decimales) + (c.unidad ? NB + c.unidad : '');
function control(k) {
  const c = op.controles[k], v = st[k], base = cas.estado[k], cam = Math.abs((v - base) || 0) > 1e-9 || (typeof v === 'string' && v !== base);
  if (c.ver && !c.ver(st)) return '';
  const nota = !cam && c.nota && k !== op.claves[0] && !op.mas.includes(k) && c.tipo !== 'contador' ? '' : cam ? 'caso: ' + (c.opciones ? c.opciones.find(o => o.valor === base).texto.toLowerCase() : val(c, base)) : c.nota || '';
  let h = '', n = '';
  if (c.tipo === 'opciones') h = `<div class="seg" role="group" aria-label="${c.etiqueta}">${c.opciones.map(o => `<button data-k="${k}" data-v="${o.valor}" aria-pressed="${o.valor === v}">${o.texto}</button>`).join('')}</div>`;
  else if (c.tipo === 'contador') n = `<span class="cuenta"><button data-k="${k}" data-d="-1" aria-label="${c.menos}"${v <= c.min ? ' disabled' : ''}>−</button><output>${v}</output><button data-k="${k}" data-d="1" aria-label="${c.mas}"${v >= c.max ? ' disabled' : ''}>+</button></span>`;
  else { const a = f(c.min, st), b = f(c.max, st); n = `<output id="o-${k}">${val(c, v)}</output>`; h = `<input type="range" id="c-${k}" data-k="${k}" min="${a}" max="${b}" step="${c.paso}" value="${v}" style="--f:${(v - a) / (b - a) * 100}%" aria-labelledby="l-${k}">`; }
  return `<div class="ctl${cam ? ' cam' : ''}" id="d-${k}"><div class="ct"><span id="l-${k}">${c.etiqueta}</span>${n}</div>${h}<small>${nota}</small></div>`;
}
function pintarControles() {
  $('controles').innerHTML = op.claves.map(control).join('') + `<details${abierto ? ' open' : ''} id="mascond"><summary>Más condiciones</summary>${op.mas.map(control).join('')}</details>`;
  $('mascond').addEventListener('toggle', e => { abierto = e.target.open; });
  $('volver').hidden = [...op.claves, ...op.mas].every(k => st[k] === cas.estado[k]);
}
let tv = 0;
function pintarLote() {
  $('sub').textContent = op.subtitulo(r); const R0 = fijo && op.resultados(fijo.r);
  $('restit').textContent = fijo ? 'Resultado, frente al fijado' : 'Resultado del lote';
  $('resultados').innerHTML = op.resultados(r).map((x, i) => {
    let d = ''; if (R0 && isFinite(x.v) && isFinite(R0[i].v) && r.lote.q.cumple && fijo.r.lote.q.cumple) { const e = x.v - R0[i].v, c = Math.abs(e) < .5 * 10 ** -x.d; d = `<i class="${c ? '' : (e > 0) === x.mas ? 'mejor' : 'peor'}">${c ? 'igual' : (e > 0 ? '+' : '') + num(e, x.d) + (x.uD ? NB + x.uD : '')}</i>`; }
    return `<div><dt>${x.et}</dt><dd>${d}${x.t}${x.u && x.t !== 'no hay' ? NB + x.u : ''}</dd></div>`; }).join('');
  clearTimeout(tv); tv = setTimeout(() => { const v = op.veredicto(r); $('veredicto').innerHTML = v.html; $('veredicto').classList.toggle('mal', !!v.alerta); }, 90);
  $('casos').innerHTML = op.casos.map(c => `<button data-caso="${c.id}" aria-pressed="${c === cas}"><b>${c.titulo}</b><span>${c.ceja}</span></button>`).join('');
}
function cambiar(N0) {
  op.ajustar(st); r = op.calcular(st); if (visor && (N0 !== st.N || !A)) { q = op.en(r, p); planta(); visor.ver(vista); }
  if (!r.lote.q.cumple) anda = false; pintarLote(); pintarInstante(); boton(); if (modo !== '3d') hoja();
}
$('controles').addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; const c = op.controles[k], a = f(c.min, st), b = f(c.max, st); st[k] = +e.target.value; e.target.style.setProperty('--f', (st[k] - a) / (b - a) * 100 + '%'); $('o-' + k).innerHTML = val(c, st[k]); cambiar(st.N); });
$('controles').addEventListener('change', () => pintarControles());
$('controles').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k, N0 = st.N, id = [...$('controles').querySelectorAll('button')].indexOf(b); if (b.dataset.d) st[k] += +b.dataset.d; else st[k] = b.dataset.v; cambiar(N0); pintarControles(); const x = $('controles').querySelectorAll('button')[id]; if (x) x.focus(); });
function cargar(s, c) { const N0 = st.N; if (c) cas = c; st = clon(s); cambiar(N0); pintarControles(); }
$('casos').addEventListener('click', e => { const b = e.target.closest('[data-caso]'); if (b) { p = .6; anda = false; const c = op.casos.find(x => x.id === b.dataset.caso); cargar(c.estado, c); } });
$('volver').addEventListener('click', () => cargar(cas.estado));

/* ── El tiempo ── */
$('avance').addEventListener('input', e => { p = e.target.value / 1000; anda = false; pintarInstante(); boton(); });
$('play').addEventListener('click', () => { if (p >= 1) p = 0; anda = !anda; boton(); });
const salto = d => { p = Math.max(0, Math.min(1, Math.round(p * 10 + d) / 10)); anda = false; pintarInstante(); boton(); };
$('atras').addEventListener('click', () => salto(-1)); $('adelante').addEventListener('click', () => salto(1));
let t0 = performance.now(), acum = 0;
requestAnimationFrame(function paso(t) {
  const dt = Math.max(0, Math.min(.06, (t - t0) / 1000)); t0 = t;
  if (anda) { p = Math.min(1, p + dt / 18); acum += dt; if (acum > .05 || p >= 1) { acum = 0; if (p >= 1) anda = false; pintarInstante(); if (!anda) boton(); } }
  if (visor && modo === '3d' && !document.hidden) { if (!red) { A.mover(dt); visor.sucio = true; } if (visor.cuadro(dt)) rotulos(); }
  requestAnimationFrame(paso);
});

/* ── Las vistas del centro ── */
const VISTAS = [['3d', 'Planta 3D'], ['escalones', 'Escalones'], ['tiempo', 'En el tiempo'], ['comparar', 'Comparación']];
function pintarVistas() {
  $('vistas').innerHTML = VISTAS.map(([k, n]) => `<button data-m="${k}" aria-pressed="${k === modo}"${k === '3d' && !visor ? ' disabled' : ''}>${n}</button>`).join('');
  $('partes').innerHTML = op.partes.map(([k, n]) => `<button data-p="${k}" aria-pressed="${k === vista}">${n}</button>`).join('');
}
function ir(m) { modo = m; $('visor').hidden = m !== '3d'; $('hoja').hidden = m === '3d'; pintarVistas(); if (m !== '3d') hoja(); else if (visor) visor.medir(); }
$('vistas').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) ir(b.dataset.m); });
$('partes').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; vista = b.dataset.p; if (modo !== '3d' && visor) ir('3d'); pintarVistas(); if (visor) visor.ver(vista, false, vista === 'planta'); pintarInstante(); });
$('mas').addEventListener('click', () => visor && visor.acercar(.8)); $('menos').addEventListener('click', () => visor && visor.acercar(1.25));
$('ley').innerHTML = `${op.leyenda.a}<i style="background:${op.leyenda.fondo}"></i>${op.leyenda.b}`;
let fig = null;
function hoja() {
  if (modo === 'comparar') { fig = null; return comparar(); }
  const g = op.graficas[modo]; if (!fig || fig.modo !== modo) {
    const v = g.spec.vista; $('hoja').innerHTML = `<figure class="lamina"><svg viewBox="0 0 ${v[0]} ${v[1]}" role="img" aria-label="${g.spec.alt}"></svg><figcaption>${g.pie}</figcaption></figure>`;
    fig = { modo, spec: Object.create(g.spec) }; fig.spec.montar($('hoja').querySelector('svg'), {});
  }
  grafica();
}
function grafica() { if (fig && modo !== '3d') fig.spec.poner(op.calcular(op.instante(st, q)), 'fijo', {}); }

/* ── La comparación ── */
function comparar() {
  if (!fijo) { const e = clon(op.casos[JSON.stringify(st) === JSON.stringify(op.casos[0].estado) ? 1 : 0].estado); fijo = { r: op.calcular(e), st: e }; } pintarLote();   // sin nada fijado, se compara con un caso del libro
  const S = [[fijo, 'Fijado', 'var(--gris)'], [{ r, st }, 'En pantalla', 'var(--amarillo)']].map(([z, n, c]) => ({ ...z, n, c, s: op.serie(z.r), R: op.resultados(z.r) }));
  const W = Math.max(300, $('hoja').clientWidth - 40), H = 190, tm = Math.max(...S.map(z => z.s.vol.at(-1)[0]), .1) * 1.03, vm = Math.floor(Math.min(80, ...S.flatMap(z => z.s.vol.map(a => a[1]))) / 10) * 10, X = t => 44 + t / tm * (W - 60), Y = v => H - 34 - (v - vm) / (100 - vm) * (H - 52);
  const paso = tm > 6 ? 2 : tm > 3 ? 1 : .5, ej = []; for (let t = 0; t <= tm; t += paso) ej.push(`<text x="${X(t)}" y="${H - 14}" text-anchor="middle">${num(t, paso < 1 ? 1 : 0)}</text>`); for (let v = vm; v <= 100; v += (100 - vm) / 4 <= 10 ? 10 : 20) ej.push(`<line x1="44" x2="${W - 16}" y1="${Y(v)}" y2="${Y(v)}"/><text x="36" y="${Y(v) + 5}" text-anchor="end">${v}</text>`);
  $('hoja').innerHTML = `<div class="cmp">${S.map(z => `<article><h3><i style="background:${z.c}"></i>${z.n}</h3><p>${op.resumen(z.st)}</p><div class="cmpdos"><div class="perfil" title="El líquido de cada etapa al terminar el lote">${z.s.perfil.map(e => `<span style="background:rgb(${e.c.map(Math.round)})">${num(e.v, 0)}</span>`).join('')}</div><dl>${z.R.map(x => `<div><dt>${x.et}</dt><dd>${x.t}${x.u && x.t !== 'no hay' ? NB + x.u : ''}</dd></div>`).join('')}</dl></div></article>`).join('')}</div>
  <figure class="curva"><figcaption>Grado de lo que gotea, % vol, contra las horas desde que hierve</figcaption><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Grado de lo que gotea contra el tiempo en los dos lotes">${ej.join('')}${S.map(z => `<path d="M${z.s.vol.map(a => X(a[0]).toFixed(1) + ' ' + Y(a[1]).toFixed(1)).join('L')}" style="stroke:${z.c}"/><circle cx="${X(z.s.vol.at(-1)[0])}" cy="${Y(z.s.vol.at(-1)[1])}" r="5" style="fill:${z.c}"/>`).join('')}</svg></figure>`;
}
$('fijar').addEventListener('click', () => { fijo = { r, st: clon(st) }; pintarLote(); $('fijar').textContent = 'Fijado'; setTimeout(() => { $('fijar').textContent = 'Fijar para comparar'; }, 1400); if (modo === 'comparar') comparar(); });
$('comparar').addEventListener('click', () => ir('comparar'));

/* ── La predicción: la pregunta, las tres respuestas y la comprobación con el modelo ── */
let ip = 0, resp = null;
function predice() {
  const e = op.predicciones[ip], b0 = { ...op.casos[0].estado, ...e.base }, rb = op.calcular(b0);
  let h = `<h2>Prediga antes de mover</h2><p>${e.pregunta(rb)}</p>`;
  if (resp == null) h += e.opciones.map((o, i) => `<button data-r="${i}">${o}</button>`).join('');
  else { const rn = op.calcular({ ...b0, ...e.llevar }), ok = e.correcta(rn, rb); h += `<p class="dice"><b>${resp === ok ? 'Acertó.' : 'Era «' + e.opciones[ok] + '».'}</b> ${e.explica(rn, rb)}</p><button data-ver>Ver ese lote en la planta</button><button data-otra>Otra pregunta</button>`; }
  $('predice').innerHTML = h;
}
$('predice').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.r) resp = +b.dataset.r; else if ('otra' in b.dataset) { ip = (ip + 1) % op.predicciones.length; resp = null; } else { const e = op.predicciones[ip], s = { ...op.casos[0].estado, ...e.base, ...e.llevar }; s.xw = op.casos[0].estado.xw; if (ip === 1) s.pol = 'comp'; cargar(s, op.casos[0]); return; } predice(); });

/* ── El cálculo ── */
let ic = 0;
function capa() {
  const c = op.calculos[ic][1](op.calcular(op.instante(st, q)));
  $('capatabs').innerHTML = op.calculos.map((x, i) => `<button data-i="${i}" aria-pressed="${i === ic}">${x[0]}</button>`).join('');
  $('capatxt').innerHTML = `<p class="intro">${c.intro}</p><ol>${c.pasos.map(z => `<li><h3>${z.titulo}</h3>${z.texto ? `<p>${z.texto}</p>` : ''}${z.ec ? `<div class="ec">${XL.K(z.ec)}</div>` : ''}${z.num ? `<div class="ec num">${z.num.split(/\s*\\\\\s*/).map(XL.K).join('')}</div>` : ''}${z.res ? `<p>${z.res}</p>` : ''}${z.libro ? `<p>${XL.enlace(z.libro[0], z.libro[1])}</p>` : ''}</li>`).join('')}</ol>`; $('capatxt').scrollTop = 0;
}
$('calculo').addEventListener('click', () => { anda = false; boton(); capa(); $('capa').showModal(); }); $('cerrar').addEventListener('click', () => $('capa').close());
$('capatabs').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { ic = +b.dataset.i; capa(); } });
$('capa').addEventListener('click', e => { if (e.target === $('capa')) $('capa').close(); });
let tr = 0; addEventListener('resize', () => { clearTimeout(tr); tr = setTimeout(() => { if (modo === 'comparar') comparar(); }, 150); });

$('titulo').textContent = op.titulo; pintarVistas(); pintarControles(); pintarLote(); pintarInstante(); boton(); predice(); if (!visor) ir('escalones');
window.SIM = { get q() { return q; }, get r() { return r; }, get st() { return st; }, visor, get A() { return A; } };
