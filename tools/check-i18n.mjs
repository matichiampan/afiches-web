// Revisa el diccionario de un idioma extra contra la lista de textos en inglés del sitio.
// Uso: node tools/check-i18n.mjs de   (o sin idioma, para revisar todos)
// La lista sale del build: con I18N_ALLOW_MISSING=1, build-landing y build-pages anotan en
// tools/content/i18n/_faltan.json los textos sin traducir. tools/content/i18n/_source.json es la lista completa.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EXTRA } from './i18n.mjs';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'content', 'i18n');
const source = JSON.parse(fs.readFileSync(path.join(dir, '_source.json'), 'utf8'));
const tags = s => (s.match(/<[^>]+>/g) || []).slice().sort().join('');
const ents = s => (s.match(/&[a-z#0-9]+;/gi) || []).sort().join('');
let bad = 0;
for (const lang of process.argv[2] ? [process.argv[2]] : EXTRA) {
  const f = path.join(dir, `${lang}.json`);
  if (!fs.existsSync(f)) { console.log(`${lang}: falta el archivo`); bad++; continue; }
  const d = JSON.parse(fs.readFileSync(f, 'utf8'));
  const errs = [], warns = [];
  for (const k of source) {
    if (!(k in d)) { errs.push(`falta: ${JSON.stringify(k).slice(0, 90)}`); continue; }
    const v = d[k];
    if (typeof v !== 'string' || (!v.trim() && k.trim())) { errs.push(`vacío: ${JSON.stringify(k).slice(0, 90)}`); continue; }
    if (tags(k) !== tags(v)) errs.push(`etiquetas HTML distintas: ${JSON.stringify(k).slice(0, 90)}`);
    if (ents(k) !== ents(v)) warns.push(`entidades distintas: ${JSON.stringify(k).slice(0, 90)}`);
    if (/·/.test(v) && !/·/.test(k)) errs.push(`usa punto medio: ${JSON.stringify(v).slice(0, 90)}`);
    if (/^\s/.test(k) !== /^\s/.test(v) || /\s$/.test(k) !== /\s$/.test(v)) warns.push(`espacios al principio/final distintos: ${JSON.stringify(k).slice(0, 60)} -> ${JSON.stringify(v).slice(0, 60)}`);
  }
  const extra = Object.keys(d).filter(k => !source.includes(k));
  console.log(`${lang}: ${Object.keys(d).length} textos, ${errs.length} errores, ${warns.length} avisos, ${extra.length} claves que no están en la lista`);
  for (const e of errs.slice(0, 40)) console.log('  ERROR ' + e);
  for (const w of warns.slice(0, 15)) console.log('  aviso ' + w);
  if (errs.length) bad++;
}
process.exit(bad ? 1 : 0);
