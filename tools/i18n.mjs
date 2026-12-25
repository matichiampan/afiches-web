// Idiomas del sitio.
// - MAIN: los cuatro idiomas principales (es, en, pt, fr). Sus textos viven en la plantilla y en tools/content/*.mjs
//   (<span class="es|en|pt|fr">, t('es','en','pt','fr'), bloques es/en/pt/fr).
// - EXTRA: idiomas sumados después (alemán, italiano, neerlandés, polaco, japonés, coreano y chino simplificado).
//   No tienen texto propio en la plantilla: cada uno tiene un diccionario tools/content/i18n/<idioma>.json
//   con la forma { "texto en inglés": "traducción" }. El build toma el texto en inglés de cada lugar y lo traduce
//   con ese diccionario (spans de la plantilla, textos de los scripts, servicios, informes, preguntas, interfaz).
//   Si falta una traducción, el build se frena (en Cloudflare solo avisa y deja el inglés) y lista los textos en
//   tools/content/i18n/_faltan.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const MAIN = ['es', 'en', 'pt', 'fr'];
export const EXTRA = ['de', 'it', 'nl', 'pl', 'ja', 'ko', 'zh'];
export const LANGS = [...MAIN, ...EXTRA];
export const isExtra = l => EXTRA.includes(l);

// nombre de cada idioma en su propio idioma (selector)
export const NAME = { es: 'Español', en: 'English', pt: 'Português', fr: 'Français', de: 'Deutsch', it: 'Italiano', nl: 'Nederlands', pl: 'Polski', ja: '日本語', ko: '한국어', zh: '简体中文' };
export const LOCALE = { es: 'es_AR', en: 'en_US', pt: 'pt_BR', fr: 'fr_FR', de: 'de_DE', it: 'it_IT', nl: 'nl_NL', pl: 'pl_PL', ja: 'ja_JP', ko: 'ko_KR', zh: 'zh_CN' };
// "Otros idiomas" en cada idioma (el selector lo muestra en el idioma del navegador; si no está, en inglés)
export const OTHER = { es: 'Otros idiomas', en: 'Other languages', pt: 'Outros idiomas', fr: 'Autres langues', de: 'Weitere Sprachen', it: 'Altre lingue', nl: 'Andere talen', pl: 'Inne języki', ja: 'その他の言語', ko: '다른 언어', zh: '其他语言' };
// "Idioma" (etiqueta accesible del grupo)
export const GROUP = { es: 'Idioma', en: 'Language', pt: 'Idioma', fr: 'Langue', de: 'Sprache', it: 'Lingua', nl: 'Taal', pl: 'Język', ja: '言語', ko: '언어', zh: '语言' };

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = path.join(here, 'content', 'i18n');
const DICT = {};
for (const l of EXTRA) {
  const f = path.join(dir, `${l}.json`);
  try { DICT[l] = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}; }
  catch (e) { if (!process.env.I18N_ALLOW_MISSING) throw new Error(`${f} no es un JSON válido: ${e.message}`); DICT[l] = {}; }
}

const missing = new Map(); // texto en inglés -> Set(idiomas)
// traduce un texto en inglés (o una lista) al idioma extra; si falta, lo anota y deja el inglés
export function tr(lang, en) {
  if (Array.isArray(en)) return en.map(x => tr(lang, x));
  if (en == null || typeof en !== 'string' || en.trim() === '') return en;
  const v = DICT[lang]?.[en];
  if (v == null) {
    if (!missing.has(en)) missing.set(en, new Set());
    missing.get(en).add(lang);
    return en;
  }
  return v;
}
// traduce todos los textos de un objeto (deja igual las claves indicadas, como slug)
export function deepTr(lang, v, keep = ['slug']) {
  if (typeof v === 'string') return tr(lang, v);
  if (Array.isArray(v)) return v.map(x => deepTr(lang, x, keep));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, keep.includes(k) ? x : deepTr(lang, x, keep)]));
  return v;
}

// Textos en inglés que usan los scripts del navegador: el segundo elemento de cada grupo de cuatro textos seguidos
// ('es','en','pt','fr'), sea en t(...) o en una lista [...]. Así window.t puede traducirlos en los idiomas extra.
export function scriptStrings(js) {
  const toks = [];
  const re = /'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"|(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|([()[\],])|\s+|[^'"()[\],\s/]+|\//g;
  let m;
  while ((m = re.exec(js))) {
    if (m[3]) continue;
    if (m[1] != null || m[2] != null) {
      const raw = m[1] != null ? m[1] : m[2];
      let val;
      try { val = JSON.parse('"' + raw.replace(/\\'/g, "'").replace(/(^|[^\\])"/g, '$1\\"') + '"'); } catch { val = raw; }
      toks.push({ s: val });
    } else if (m[4]) toks.push({ p: m[4] });
    else if (m[0].trim()) toks.push({ w: m[0] });
  }
  const out = new Set();
  for (let i = 0; i + 7 < toks.length; i++) {
    const a = toks.slice(i, i + 8);
    if (a[0].s != null && a[1].p === ',' && a[2].s != null && a[3].p === ',' && a[4].s != null && a[5].p === ',' && a[6].s != null && (a[7].p === ')' || a[7].p === ']')) {
      const prev = toks[i - 1];
      if (prev && (prev.p === '(' || prev.p === '[')) out.add(a[2].s);
    }
  }
  return [...out];
}

// diccionario que se manda al navegador (solo los textos de los scripts)
export function clientDict(lang, keys) {
  return Object.fromEntries(keys.filter(k => k && k.trim()).map(k => [k, tr(lang, k)]).filter(([k, v]) => v !== k));
}

// al final de cada build: si faltan traducciones, se listan en _faltan.json (sumando lo que haya de otro build)
export function checkMissing(where) {
  const f = path.join(dir, '_faltan.json');
  let prev = {};
  if (fs.existsSync(f)) { try { prev = JSON.parse(fs.readFileSync(f, 'utf8')); } catch {} }
  if (where === 'build-landing') prev = {};
  for (const [en, ls] of missing) prev[en] = [...new Set([...(prev[en] || []), ...ls])];
  if (!Object.keys(prev).length) { if (fs.existsSync(f)) fs.rmSync(f); return; }
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(f, JSON.stringify(prev, null, 1));
  const msg = `Faltan ${missing.size} traducciones (${where}); ver tools/content/i18n/_faltan.json`;
  // En la compu el build se frena para que no se publique un texto sin traducir. En Cloudflare (CF_PAGES) no se frena
  // la publicación: esos textos salen en inglés hasta que se traduzcan.
  if (process.env.I18N_ALLOW_MISSING || process.env.CF_PAGES) console.warn('AVISO: ' + msg); else throw new Error(msg);
}
