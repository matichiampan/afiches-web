// Traducciones de los casos de éxito: casos-i18n/_es.json es la lista de textos en español y casos-i18n/<idioma>.json
// las traducciones, en el mismo orden. Si cambia un texto en casos.mjs hay que actualizar la lista y cada idioma.
import fs from 'node:fs';
const read = f => { const u = new URL(`./casos-i18n/${f}.json`, import.meta.url); return fs.existsSync(u) ? JSON.parse(fs.readFileSync(u, 'utf8')) : null; };
const ES = read('_es'), INDEX = new Map(ES.map((s, i) => [s, i])), CACHE = {};
const load = l => (l in CACHE ? CACHE[l] : (CACHE[l] = read(l)));
// texto en español -> texto en el idioma pedido
export function casoText(lang, es) {
  if (lang === 'es') return es;
  const i = INDEX.get(es), v = i == null ? null : load(lang)?.[i];
  if (v) return v;
  // En la compu el build se frena; en Cloudflare solo avisa y deja el inglés.
  const msg = `Falta la traducción de los casos (${lang}): ${es.slice(0, 60)}`;
  if (!process.env.CF_PAGES && !process.env.I18N_ALLOW_MISSING) throw new Error(msg);
  console.warn('AVISO: ' + msg);
  return (i != null && load('en')?.[i]) || es;
}
// Nombre corto para el menú: la primera parte del título ("Casos"). En estos idiomas esa parte sola queda cortada
// (cambia el orden de las palabras), así que va el nombre entero.
const ENTERO = new Set('en am as bn bho sd hy hi kn de fi gu ka he tr ckb ku ur ta te kk ky tg ay'.split(' '));
export const casoMenu = lang => casoText(lang, ENTERO.has(lang) ? 'Casos de éxito' : 'Casos');
