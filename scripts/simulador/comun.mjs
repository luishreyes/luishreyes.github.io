import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFileSync, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'public');
const TIPOS = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json' };
export const SIMS = 'classroom/iqya-2031-2027-10/simulaciones/';
export async function abrir() {
  let chromium; try { ({ chromium } = await import('playwright')); } catch { ({ chromium } = createRequire('/usr/lib/node_modules/')('playwright')); }
  const s = createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(ROOT) || !existsSync(p) || statSync(p).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TIPOS[path.extname(p)] || 'application/octet-stream' }); r.end(readFileSync(p)); });
  await new Promise(r => s.listen(0, r)); const base = `http://localhost:${s.address().port}/`;
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  return { base, url: base + SIMS + 'Simulador.html', nav: { async pagina(w, h) {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 1000, isMobile: w < 1000 }), p = await c.newPage(); p.errores = [];
    p.on('pageerror', e => p.errores.push((e.stack || e.message).slice(0, 500))); p.on('console', m => { if (m.type() === 'error' && !/net::|ERR_|Failed to load/.test(m.text())) p.errores.push(m.text().slice(0, 300)); });
    p.on('response', r => { if (r.status() >= 400) p.errores.push(r.status() + ' ' + r.url()); }); await c.route('https://use.typekit.net/**', r => r.fulfill({ status: 200, contentType: 'text/css', body: '' })); return p; }, async cerrar() { await b.close(); s.close(); } } };
}
