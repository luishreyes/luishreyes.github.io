/* Junta la prueba en una carpeta que se abre sola: node armar.mjs CARPETA
   El modelo y la declaración de la operación se sacan del explorador de hoy, sin copiarlos aquí. */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, cpSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const aqui = dirname(fileURLToPath(import.meta.url)), pub = join(aqui, '../../../public/classroom'), out = process.argv[2];
if (!out) throw new Error('Falta la carpeta de salida');
mkdirSync(join(out, 'katex/fonts'), { recursive: true }); mkdirSync(join(out, 'fuentes'), { recursive: true });
['index.html', 'estilo.css', 'simulador.js', 'lotes.js', 'planta-lotes.js', 'piezas3d.js'].forEach(f => copyFileSync(join(aqui, f), join(out, f)));
['three.module.min.js', 'OrbitControls.js'].forEach(f => copyFileSync(join(pub, 'vendor/three', f), join(out, f)));
copyFileSync(join(pub, 'explorador-libro.js'), join(out, 'explorador-libro.js'));
['katex.min.css', 'katex.min.js'].forEach(f => copyFileSync(join(pub, 'vendor/katex', f), join(out, 'katex', f)));
readdirSync(join(pub, 'vendor/katex/fonts')).filter(f => /Main|Math|Size|AMS/.test(f)).forEach(f => copyFileSync(join(pub, 'vendor/katex/fonts', f), join(out, 'katex/fonts', f)));
['archivo-latin-wght-normal.woff2', 'archivo-latin-ext-wght-normal.woff2'].forEach(f => copyFileSync(join(pub, 'estilo-libro/fuentes', f), join(out, 'fuentes', f)));
const h = readFileSync(join(pub, 'iqya-2031-2027-10/simulaciones/Explorador_Destilacion_por_Lotes.html'), 'utf8'), S = [...h.matchAll(/<script(?: id="modelo")?>([\s\S]*?)<\/script>/g)].map(m => m[1]);
writeFileSync(join(out, 'lotes-modelo.js'), S.find(s => /window\.Modelo = /.test(s))); writeFileSync(join(out, 'lotes-explorador.js'), S.find(s => /XL\.explorador\(\{/.test(s)));
console.log('listo:', out);
