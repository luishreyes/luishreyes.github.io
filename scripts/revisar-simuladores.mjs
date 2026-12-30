// Revisa que los simuladores del aula sigan la hoja común (public/classroom/simulador.css) y sus mínimos:
// carga sin errores, nada se sale a lo ancho, los controles miden al menos 24 px con mouse y 44 px con el dedo
// (el estado de la cabecera, 36 px) y ningún rótulo de su <style> baja de 10 px. Ver SIMULADORES.md.
// El simulador de una sola página (POU 2027-10, simulaciones/Simulador.html) se abre en cada una de sus operaciones; sus
// números, sus figuras y sus ecuaciones los prueba aparte `node scripts/simulador/prueba.mjs {operación}`. De las páginas
// que solo llevan a él se revisa que la operación y la escena existan.
//
//   node scripts/revisar-simuladores.mjs            todos los de public/classroom/*/simulaciones
//   node scripts/revisar-simuladores.mjs Bernoulli  solo los que contengan esa palabra en el nombre
//
// Sale con 1 si encuentra algo. Levanta su propio servidor estático sobre public/.
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
let chromium;
try { ({ chromium } = await import('playwright')); } catch { ({ chromium } = createRequire('/usr/lib/node_modules/')('playwright')); }

const filtro = process.argv[2] || '';
const archivos = [];
for (const curso of readdirSync(path.join(ROOT, 'classroom'))) {
  const dir = path.join(ROOT, 'classroom', curso, 'simulaciones');
  if (!existsSync(dir) || !statSync(dir).isDirectory()) continue;
  for (const f of readdirSync(dir)) if (f.endsWith('.html') && f.includes(filtro)) archivos.push(`classroom/${curso}/simulaciones/${f}`);
}

const TIPOS = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json', '.mjs': 'text/javascript' };
const server = createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TIPOS[path.extname(p)] || 'application/octet-stream' });
  res.end(readFileSync(p));
});
await new Promise((r) => server.listen(0, r));
const base = `http://localhost:${server.address().port}/`;

const browser = await chromium.launch({ args: process.getuid && process.getuid() === 0 ? ['--no-sandbox'] : [] });
const mouse = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const dedo = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
// el kit de Dax del curso responde vacío: la revisión no depende de la red y mira la página con la letra de respaldo
const KIT = 'https://use.typekit.net/zyg3ceo.css';
const sinKit = (c) => c.route('https://use.typekit.net/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
for (const c of [mouse, dedo]) await sinKit(c);
let malos = 0;

const medir = (min) => {
  const malos = {};
  for (const e of document.querySelectorAll('button, select, input:not([type=checkbox]):not([type=radio])')) {
    if (!e.offsetParent && getComputedStyle(e).position !== 'fixed') continue;
    const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
    const piso = e.classList.contains('status') ? Math.min(min, 36) : min;
    if (r.height < piso - 0.5) { const k = `${e.tagName.toLowerCase()}${e.className ? '.' + String(e.className).split(' ')[0] : ''} ${Math.round(r.width)}×${Math.round(r.height)}`; malos[k] = (malos[k] || 0) + 1; }
  }
  return { malos, ancho: document.documentElement.scrollWidth > document.documentElement.clientWidth };
};

for (const f of archivos) {
  const html = readFileSync(path.join(ROOT, f), 'utf8');
  const notas = [];
  const lleva = html.match(/data-lleva="([^"]+)"/);
  if (lleva) {
    // una dirección anterior: carga el simulador en su operación, sin errores
    const p = await mouse.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(base + f, { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.SIM && window.SIM.op, null, { timeout: 15000 }).catch(() => notas.push('no llega al simulador'));
    const op = await p.evaluate(() => window.SIM && window.SIM.op && window.SIM.op.id);
    if (!notas.length && op !== lleva[1].split('/')[0]) notas.push(`abre ${op} en lugar de ${lleva[1]}`);
    if (errs.length) notas.push(`error de JavaScript: ${errs[0]}`);
    await p.close();
    console.log(`${notas.length ? '✗' : '✓'} ${f} → ${lleva[1]}${notas.length ? '\n    ' + notas.join('\n    ') : ''}`); malos += notas.length ? 1 : 0; continue;
  }
  const usaHoja = html.includes('href="/classroom/simulador.css"');
  const propio = (html.match(/<style>([\s\S]*?)<\/style>/) || [, ''])[1].replace(/\/\*[A-Z]+_CSS_START\*\/[\s\S]*?\/\*[A-Z]+_CSS_END\*\//g, '');
  const chicos = [...propio.matchAll(/([^{}]*)\{[^}]*font-size:\s*([0-9.]+)px/g)].filter((m) => +m[2] < 10 && !/svg|text|\.iso/.test(m[1]));
  if (chicos.length) notas.push(`letra de menos de 10 px en ${chicos.map((m) => m[1].trim()).join(', ')}`);
  if (/--accent:\s*#(?!4A6F94)/i.test(propio)) notas.push('redefine --accent: los simuladores no llevan identidad propia');
  const unico = /\/Simulador\.html$/.test(f);
  // la única letra de afuera admitida: el kit de Dax del curso, en el simulador de una sola página
  const afuera = (html.match(/https?:\/\/(use\.typekit\.net|fonts\.googleapis\.com)[^"' )]*/g) || []).filter((u) => !(unico && u === KIT) && u !== 'https://use.typekit.net');
  if (afuera.length) notas.push(`carga letras de afuera: ${[...new Set(afuera)].join(', ')}`);
  await Promise.all([[mouse, 24, 'mouse'], [dedo, 44, 'dedo']].map(async ([ctx, min, nombre]) => {
    const p = await ctx.newPage();
    const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(base + f, { waitUntil: 'networkidle' }); await p.waitForTimeout(700);
    if (unico) {
      for (const op of await p.evaluate(() => [...document.querySelectorAll('.ops a')].map((a) => a.getAttribute('href').slice(1).split('/')[0]))) {
        await p.evaluate((op) => window.SIM.abrir(op), op); await p.waitForFunction((op) => window.SIM.op && window.SIM.op.id === op, op, { timeout: 15000 }); await p.waitForTimeout(500);
        const r = await p.evaluate(medir, min), k = Object.entries(r.malos);
        if (r.ancho) notas.push(`${nombre}: ${op} se sale a lo ancho`);
        if (k.length) notas.push(`${nombre}: ${op}, controles de menos de ${min} px: ${k.map(([a, n]) => n > 1 ? `${a} (${n})` : a).join(', ')}`);
      }
    }
    if (nombre === 'dedo') await p.evaluate(() => { document.querySelectorAll('.ctl').forEach((c) => c.classList.add('open')); document.body.classList.add('hoja-abierta'); });
    const r = await p.evaluate(medir, min);
    if (errs.length) notas.push(`${nombre}: error de JavaScript: ${errs[0]}`);
    if (r.ancho) notas.push(`${nombre}: la página se sale a lo ancho`);
    const k = Object.entries(r.malos);
    if (k.length) notas.push(`${nombre}: controles de menos de ${min} px: ${k.map(([a, n]) => n > 1 ? `${a} (${n})` : a).join(', ')}`);
    await p.close();
  }).concat(unico ? [revisarUnico(f).then((n) => notas.push(...n))] : []));
  const sinHoja = !usaHoja && /Explorador_/.test(f) && !/Graficos/i.test(f);
  if (sinHoja) notas.push('no carga /classroom/simulador.css');
  console.log(`${notas.length ? '✗' : '✓'} ${f}${notas.length ? '\n    ' + notas.join('\n    ') : ''}`);
  malos += notas.length ? 1 : 0;
}
// Lo propio del simulador de una sola página: cada escena de cada operación en una pantalla, y nada guardado entre visitas.
async function revisarUnico(f) {
  return [...new Set((await Promise.all([[1440, 900], [1366, 768]].map(async ([w, h]) => {
    const notas = [], nombre = `${w} × ${h}`, ctx = await browser.newContext({ viewport: { width: w, height: h } }); await sinKit(ctx);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(base + f, { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.SIM && window.SIM.op);
    for (const op of await p.evaluate(() => [...document.querySelectorAll('.ops a')].map((a) => a.getAttribute('href').slice(1).split('/')[0]))) {
      await p.evaluate((op) => window.SIM.abrir(op), op); await p.waitForFunction((op) => window.SIM.op && window.SIM.op.id === op, op, { timeout: 15000 });
      for (const e of await p.evaluate(() => window.SIM.api.escenas.map((e) => e.id))) {
        await p.evaluate((e) => window.SIM.irEscena(e), e); await p.waitForTimeout(60);
        const m = await p.evaluate(() => { const d = document.documentElement; return [d.scrollWidth - d.clientWidth, d.scrollHeight - d.clientHeight]; });
        if (m[0] > 1 || m[1] > 1) notas.push(`${nombre}: ${op}/${e} desplaza la página (${m[0]} px de más a lo ancho, ${m[1]} a lo alto)`);
      }
    }
    const guardado = await p.evaluate(() => Object.keys(localStorage).filter((x) => !x.startsWith('xl:')));
    if (guardado.length) notas.push(`${nombre}: guarda en localStorage lo que no es una preferencia de vista: ${guardado.join(', ')}`);
    if (errs.length) notas.push(`${nombre}: error de JavaScript al recorrer las escenas: ${errs[0]}`);
    await ctx.close(); return notas;
  }))).flat())];
}
await browser.close(); server.close();
console.log(malos ? `\n${malos} de ${archivos.length} con algo por revisar.` : (archivos.length === 1 ? '\nPasa la revisión.' : `\nLos ${archivos.length} pasan la revisión.`));
process.exit(malos ? 1 : 0);
