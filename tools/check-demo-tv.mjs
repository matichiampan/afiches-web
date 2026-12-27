// Control de las traducciones del dashboard de muestra. Uso: node tools/check-demo-tv.mjs [idioma,idioma]
import fs from 'node:fs';
import { LANGS } from './i18n.mjs';
const dir = new URL('./content/demo-tv/', import.meta.url);
const textos = JSON.parse(fs.readFileSync(new URL('_textos.json', dir), 'utf8'));
const langs = process.argv[2] ? process.argv[2].split(',') : LANGS.filter(l => l !== 'es');
const LATIN = new Set('en pt fr af sq az ca ceb hr cs da nl et fil fi gl de ha hu ig id it jv rw ku lv lt mg ms pcm nb om pl ro sn sk sl so st su sw sv tr uz vi xh yo zu'.split(' '));
let mal = 0;
for (const l of langs) {
  const e = []; let d;
  try { d = JSON.parse(fs.readFileSync(new URL(`${l}.json`, dir), 'utf8')); } catch (x) { console.log(`${l}: ${x.message}`); mal++; continue; }
  let iguales = 0;
  for (const { clave: k, es, en } of textos) {
    const v = d[k];
    if (typeof v !== 'string' || !v.trim()) { e.push(`${k}: falta`); continue; }
    const nums = s => (s.replace(/(\d)[.,٫](\d)/g, '$1.$2').match(/\d+(\.\d+)?/g) || []).sort().join(' '), ph = s => (s.match(/\{\w\}/g) || []).sort().join('');
    if (ph(v) !== ph(en)) e.push(`${k}: cambian las llaves: ${v}`);
    if (nums(v.replace(/\{\w\}/g, '')) !== nums(en) && !(k === 'f_campo2' && /2026/.test(v))) e.push(`${k}: cambian los números: ${v}`);
    if (/[<>&\\\n"·⟦⟧]|\p{Nd}/u.test(v.replace(/[0-9]/g, ''))) e.push(`${k}: signo no permitido: ${v}`);
    const rotulo = !k.startsWith('q_') && !/[.,]/.test(es) && !/[.,]$/.test(en) && k !== 'a1';
    if (rotulo && /[,،、，]/.test(v)) e.push(`${k}: rótulo con coma: ${v}`);
    if (rotulo && v.length > Math.max(es.length, en.length) * 2 + 8) e.push(`${k}: muy largo: ${v}`);
    if (l !== 'en' && v === en && en.length > 14) iguales++;
    if (!LATIN.has(l) && l !== 'sr' && en.length > 8 && !/[^\x00-\u024F\u2000-\u25FF]/.test(v)) e.push(`${k}: no está en su alfabeto: ${v}`);
  }
  if (l !== 'pcm' && iguales > 2) e.push(`${iguales} textos quedaron en inglés`);
  const sobra = Object.keys(d).filter(k => !textos.some(t => t.clave === k)); if (sobra.length) e.push('sobran: ' + sobra.join(' '));
  const dup = {}; for (const { clave: k, es } of textos) if (/^(e\d|k_|c_|t_|s_|alto|medio|bajo|mujer|varon)/.test(k)) (dup[d[k]] = dup[d[k]] || []).push(k);
  for (const [v, ks] of Object.entries(dup)) if (ks.length > 1) e.push(`misma traducción para ${ks.join(' y ')}: ${v}`);
  if (e.length) { mal++; console.log(`${l}: ${e.length} problemas\n  ` + e.join('\n  ')); }
}
console.log(`${langs.length} idiomas controlados, ${mal} con problemas`); process.exit(mal ? 1 : 0);
