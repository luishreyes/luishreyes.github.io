// La prueba de una operación del simulador único contra su explorador anterior: en cada caso y en cada escena, los mismos
// números y el mismo dictamen; sin errores; la planta en 3D se arma; nada se desborda a 1440 × 900, 1366 × 768 y en un
// celular; los textos de las gráficas y de las tablas se leen sobre el azul (contraste de al menos 3,5) y no hay fondos claros.
//   node scripts/simulador/prueba.mjs bombas [--rapida 1 (solo números y errores)] [--guardar (escribe la referencia desde el explorador anterior)]
//   --actualizar 1: imprime lo que cambió frente a la referencia y la reescribe con los números de hoy (después de un cambio querido del modelo o de un texto)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { abrir, SIMS } from './comun.mjs';
const id = process.argv[2], rapida = process.argv.includes('--rapida');
const VIEJO = { tuberia: 'Bernoulli', bombas: 'Bombas_Centrifugas', agitacion: 'Agitacion', molienda: 'Molienda', filtracion: 'Filtracion', intercambiadores: 'Intercambiadores', lotes: 'Destilacion_por_Lotes', platos: 'Torre_de_Platos', ecofiltro: 'Ecofiltro' };
const { base, url, nav } = await abrir(), males = [], mal = m => { if (males.length < 60) males.push(m); };
const numeros = async p => p.evaluate(() => {
  const a = window.SIM ? SIM.api : window.Explorador, t = h => { const d = document.createElement('div'); d.innerHTML = h == null ? '' : h; return d.textContent.replace(/\s+/g, ' ').trim(); }, X = {}, cfgs = window.__cfgs;
  for (const c of cfgs) { a.cargarCfg(c); a.escenas.forEach((e, i) => { const R = window.SIM ? SIM.R : a.R(); const k = e.kpis ? e.kpis(R).map(x => t(x.etiqueta) + '=' + t(x.valor) + ' ' + t(x.unidad) + (x.alerta ? '!' : '')).join(' | ') : ''; const v = e.veredicto ? e.veredicto(R) : null; X[c + ' · ' + e.id] = k + ' || ' + (v ? t(v.html) : ''); }); }
  return X;
});
const p = await nav.pagina(1440, 900); await p.goto(url + '#' + id); await p.waitForFunction(i => document.body.dataset.op === i, id, { timeout: 40000 }).catch(() => mal('no cargó'));
const cfgs = await p.evaluate(() => SIM.op.def.configuraciones.map(c => c.id)), esc = await p.evaluate(() => SIM.api.escenas.map(e => e.id)); await p.evaluate(c => { window.__cfgs = c; }, cfgs);
// los números de referencia: los del explorador anterior, guardados en numeros/{operación}.json con --guardar antes de retirarlo
const REF = new URL('./numeros/' + id + '.json', import.meta.url); let n = 0, B = null;
if (process.argv.includes('--guardar') || !existsSync(REF)) {
  const v = await nav.pagina(1440, 900); await v.emulateMedia({ reducedMotion: 'reduce' });   // sin movimiento, el explorador anterior no echa a andar solo sus corridas
  await v.goto(base + SIMS + 'Explorador_' + VIEJO[id] + '.html'); if (await v.evaluate(() => !!window.Explorador && !window.SIM).catch(() => false)) { await v.evaluate(c => { window.__cfgs = c; }, cfgs); B = await numeros(v); for (const k in B) B[k] = B[k].replace('en la vista Lecturas', 'en «Lo que leería la planta»'); }
  if (B && process.argv.includes('--guardar')) { mkdirSync(new URL('./numeros/', import.meta.url), { recursive: true }); writeFileSync(REF, JSON.stringify(B, null, 1) + '\n'); console.log('referencia guardada'); }
} else B = JSON.parse(readFileSync(REF, 'utf8'));
if (B) { await p.emulateMedia({ reducedMotion: 'reduce' }); await p.evaluate(() => SIM.op.equipos.forEach(e => e.corrida && e.corrida.repetir()));   // una corrida se calcula entera
  const A = await numeros(p); await p.emulateMedia({ reducedMotion: null }); if (process.argv.includes('--actualizar')) { for (const k in B) if (A[k] !== B[k]) console.log('cambia ' + k + '\n   antes: ' + B[k].slice(0, 400) + '\n   ahora: ' + (A[k] || '').slice(0, 400)); writeFileSync(REF, JSON.stringify(A, null, 1) + '\n'); B = A; } for (const k in B) { n++; if (A[k] !== B[k]) mal('números distintos en ' + k + '\n   referencia: ' + B[k].slice(0, 260) + '\n   hoy:        ' + (A[k] || '').slice(0, 260)); } } else console.log('(no hay referencia: no se comparan los números)');
console.log(id + ': ' + n + ' combinaciones de caso y escena comparadas');
const espera = ms => p.waitForTimeout(ms);
/* cada escena en cada caso: que la planta se arme sin errores y con algo a la vista */
for (const c of cfgs) { await p.evaluate(c => SIM.api.cargarCfg(c), c); const L = await p.evaluate(() => { const r = []; for (const e of SIM.api.escenas) { if (SIM.op.equipoDe && SIM.op.equipoDe(SIM.st, e.id) == null) continue; SIM.irEscena(e.id); const A = SIM.A; r.push([e.id, !!(A && A.G && A.G.children.length)]); } return r; }); L.forEach(([e, ok]) => { if (!ok) mal('sin planta en ' + c + ' · ' + e); }); await espera(120); }
/* el peso de la planta: triángulos de cada escena y lo que tarda en acomodarse a un resultado y en cada cuadro */
const peso = await p.evaluate(async cfgs => {
  const o = []; for (const c of cfgs) { SIM.api.cargarCfg(c); for (const e of SIM.api.escenas) { if (SIM.op.equipoDe && SIM.op.equipoDe(SIM.st, e.id) == null) continue; SIM.irEscena(e.id); const A = SIM.A; if (!A) continue; let n = 0; A.G.traverse(m => { if (m.isMesh && m.visible) { const g = m.geometry; n += (g.index ? g.index.count : g.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); } });
    let t = performance.now(); for (let i = 0; i < 5; i++) A.poner(SIM.R, SIM.st, SIM.q, e.id); const tp = (performance.now() - t) / 5; t = performance.now(); for (let i = 0; i < 10; i++) A.mover(.016, true); o.push([c + ' · ' + e.id, Math.round(n), tp, (performance.now() - t) / 10]); } } return o; }, cfgs);
const mx = i => peso.reduce((a, b) => b[i] > a[i] ? b : a, ['', 0, 0, 0]); { const [a, b, c] = [mx(1), mx(2), mx(3)]; console.log(`lo más pesado: ${(a[1] / 1000).toFixed(0)} mil triángulos (${a[0]}), poner ${b[2].toFixed(1)} ms (${b[0]}), mover ${c[3].toFixed(1)} ms (${c[0]})`); if (a[1] > 600000) mal('la planta pesa demasiado: ' + a[1] + ' triángulos en ' + a[0] + ' (máximo 600 000)'); if (b[2] > 40) mal('poner tarda ' + b[2].toFixed(0) + ' ms en ' + b[0]); if (c[3] > 12) mal('mover tarda ' + c[3].toFixed(0) + ' ms por cuadro en ' + c[0]); }
if (!rapida) {
  await p.evaluate(c => { SIM.api.cargarCfg(c); }, cfgs[0]);
  for (const [w, h] of [[1440, 900], [1366, 768]]) { await p.setViewportSize({ width: w, height: h }); await espera(250);
    for (const e of esc) { await p.evaluate(e => { SIM.irEscena(e); SIM.mostrar('3d'); }, e); await espera(60); const m = await p.evaluate(() => { const o = [], q = s => document.querySelector(s); [['.centro', 2], ['.der', 40]].forEach(([s, t]) => { const x = q(s); if (x.scrollHeight - x.clientHeight > t) o.push(s + ' se pasa ' + (x.scrollHeight - x.clientHeight) + ' px de alto'); if (x.scrollWidth - x.clientWidth > 1) o.push(s + ' se pasa de ancho'); }); if (q('#escena').clientHeight < 300) o.push('la planta queda de ' + q('#escena').clientHeight + ' px de alto'); if (document.documentElement.scrollWidth > innerWidth) o.push('la página se pasa de ancho'); return o; }); m.forEach(x => mal(w + '×' + h + ' ' + e + ': ' + x)); } }
  await p.setViewportSize({ width: 1440, height: 900 }); await espera(250);
  for (const e of esc) {
    await p.evaluate(e => { SIM.irEscena(e); SIM.mostrar('graficas'); }, e); await espera(350);
    const nv = await p.evaluate(() => Math.max(1, ...SIM.api.escenas.map((x, i) => i === SIM.api.escena() && x._ranuras ? Math.max(1, ...x._ranuras.map(r => r.figs.length)) : 1)));
    for (let k = 0; k < nv; k++) {
      if (k) { await p.evaluate(k => { const x = SIM.api.escenas[SIM.api.escena()]; x._ranuras.forEach(r => { if (r.figs[k]) r.escoger(k); }); }, k); await espera(350); }
      await p.addStyleTag({ content: '.sin-texto #figs text, .sin-texto #figs text * { visibility: hidden !important } .sin-texto #figs .xl-html, .sin-texto #figs .xl-html * { color: transparent !important }' }).catch(() => {});
      await p.evaluate(() => document.body.classList.add('sin-texto')); const caja = await p.locator('#escena').boundingBox(), png = (await p.screenshot({ clip: caja })).toString('base64'); await p.evaluate(() => document.body.classList.remove('sin-texto'));
      const r = await p.evaluate(async ([b64, c]) => {
        const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const D = x.getImageData(0, 0, cv.width, cv.height).data;
        const px = (a, b) => { a = Math.round(a - c.x); b = Math.round(b - c.y); if (a < 0 || b < 0 || a >= cv.width || b >= cv.height) return null; const i = 4 * (b * cv.width + a); return [D[i], D[i + 1], D[i + 2]]; }, lum = q => { const f = q.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; }, con = (a, b) => { const l = [lum(a), lum(b)].sort((m, n) => n - m); return (l[0] + .05) / (l[1] + .05); };
        const out = [], rgb = s => { const m = s.match(/[\d.]+/g); return m ? m.map(Number) : null; }, vis = e => { const s = getComputedStyle(e); return s.visibility !== 'hidden' && +s.opacity > .3; };
        const mira = (e, col, txt, caj) => { if (!col || (col[3] != null && col[3] < .4) || !caj.width) return; const F = []; for (let i = 1; i < 6; i++) for (let j = 1; j < 4; j++) { const q = px(caj.left + caj.width * i / 6, caj.top + caj.height * j / 4); if (q) F.push(q); } if (F.length < 8) return; const k = F.map(q => con(col.slice(0, 3), q)).sort((a, b) => a - b)[Math.floor(F.length / 2)]; if (k < 3.5) out.push('«' + txt.trim().slice(0, 40) + '» contraste ' + k.toFixed(1)); };
        document.querySelectorAll('#figs svg text').forEach(e => { if (!e.textContent.trim() || !vis(e) || !e.getClientRects().length) return; const s = getComputedStyle(e); mira(e, rgb(s.fill), e.textContent, e.getBoundingClientRect()); });
        const w = document.createTreeWalker(document.querySelector('#figs'), NodeFilter.SHOW_TEXT); while (w.nextNode()) { const t = w.currentNode, e = t.parentElement; if (!t.data.trim() || !e.closest('.xl-html') || e.closest('svg') || !e.getClientRects().length || !vis(e)) continue; const g = document.createRange(); g.selectNode(t); const b = g.getBoundingClientRect(), y = e.closest('.xl-html').getBoundingClientRect(); if (b.top < y.top || b.bottom > y.bottom) continue; mira(e, rgb(getComputedStyle(e).color), t.data, b); }
        let claro = 0, tot = 0; for (let i = 0; i < D.length; i += 4 * 37) { tot++; if (Math.min(D[i], D[i + 1], D[i + 2]) > 225) claro++; } if (claro / tot > .06) out.push('el ' + Math.round(100 * claro / tot) + ' % del recuadro es casi blanco');
        document.querySelectorAll('#figs .xl-html').forEach(e => { if (e.offsetParent && e.scrollWidth > e.clientWidth + 2) out.push('una tabla se pasa de ancho'); }); return [...new Set(out)];
      }, [png, caja]);
      r.forEach(x => mal('gráfica de ' + e + (k ? ' (vista ' + (k + 1) + ')' : '') + ': ' + x));
    }
    await p.evaluate(() => SIM.mostrar('comparar')); await espera(120);
  }
  await p.evaluate(() => document.querySelector('#calculo').click()); for (const e of esc) { const k = await p.evaluate(e => { SIM.irEscena(e); return null; }, e); }
  const c = await nav.pagina(390, 844); await c.goto(url + '#' + id); await c.waitForFunction(() => document.body.dataset.op, null, { timeout: 40000 }).catch(() => mal('no cargó en el celular'));
  for (const e of esc) { await c.evaluate(e => SIM.irEscena(e), e); await c.waitForTimeout(80); const x = await c.evaluate(() => { const w = innerWidth, o = []; if (document.documentElement.scrollWidth > w + 1) { const m = [...document.querySelectorAll('.cuerpo *')].filter(q => q.getBoundingClientRect().right > w + 2 && !q.closest('.partes,.vistas,.xl-html,#rotulos,.hoja')).slice(0, 2).map(q => q.tagName + '.' + (q.className.baseVal ?? q.className)); o.push('la página se pasa ' + (document.documentElement.scrollWidth - w) + ' px de ancho: ' + m); } return o; }); x.forEach(m => mal('celular ' + e + ': ' + m)); }
  c.errores.forEach(e => mal('celular, error: ' + e));
}
const kx = await p.evaluate(async () => { document.querySelector('#capa').open || document.querySelector('#calculo').click(); let n = 0; const T = [...document.querySelectorAll('#capatabs button')].length; for (let i = 0; i < T; i++) { document.querySelectorAll('#capatabs button')[i].click(); n += document.querySelectorAll('.katex-error').length; } return n; }); if (kx) mal(kx + ' ecuaciones con error');
p.errores.forEach(e => mal('error: ' + e)); await nav.cerrar();
console.log(males.length ? males.map(m => '✗ ' + m).join('\n') + '\n' + males.length + ' problemas' : 'todo bien'); process.exit(males.length ? 1 : 0);
