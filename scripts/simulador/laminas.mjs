// Una lámina con todas las escenas de una operación, para revisarla de un vistazo.
//   node scripts/simulador/laminas.mjs op [--m 3d|graficas|comparar] [--cfg caso] [--sal ruta.png] [--w 1440 --h 900] [--col 3] [--ancho 760] [--esc a,b,c]
import { abrir } from './comun.mjs';
const a = process.argv.slice(2), g = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const { url, nav } = await abrir(), p = await nav.pagina(+g('w', 1440), +g('h', 900)); await p.goto(url + '#' + a[0]); await p.waitForFunction(() => document.body.dataset.op, null, { timeout: 30000 });
if (g('cfg')) await p.evaluate(c => SIM.api.cargarCfg(c), g('cfg'));
const es = g('esc') ? g('esc').split(',') : await p.evaluate(() => { const z = SIM.eq, r = document.querySelectorAll('#partes button'); return r.length ? [...r].map(b => SIM.api.escenas[+b.dataset.e].id) : [SIM.escena.id]; }), F = [];
for (const e of es) { await p.evaluate(([e, m]) => { SIM.irEscena(e); SIM.mostrar(m); }, [e, g('m', '3d')]); await p.waitForTimeout(+g('t', 700)); F.push((await p.locator('.centro').screenshot()).toString('base64')); }
const q = await nav.pagina(100, 100), col = +g('col', 3), w = +g('ancho', 760); await q.setViewportSize({ width: col * w, height: 600 });
await q.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${col},1fr);gap:4px;background:#c33">${F.map(f => `<img style="width:100%;display:block" src="data:image/png;base64,${f}">`).join('')}`); await q.waitForTimeout(300); await q.screenshot({ path: g('sal', 'l.png'), fullPage: true });
p.errores.forEach(e => console.log('ERROR', e)); await nav.cerrar();
