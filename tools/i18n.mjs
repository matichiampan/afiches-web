// Idiomas del sitio.
// - MAIN: los cuatro idiomas principales (es, en, pt, fr). Sus textos viven en la plantilla y en tools/content/*.mjs
//   (<span class="es|en|pt|fr">, t('es','en','pt','fr'), bloques es/en/pt/fr).
// - EXTRA: los otros 107 idiomas (tabla TABLE más abajo), los mismos que tienen video del entrevistador de IA.
//   No tienen texto propio en la plantilla: cada uno tiene un diccionario tools/content/i18n/<idioma>.json
//   con la forma { "texto en inglés": "traducción" }. El build toma el texto en inglés de cada lugar y lo traduce
//   con ese diccionario (spans de la plantilla, textos de los scripts, servicios, informes, preguntas, interfaz).
//   Si falta una traducción, el build se frena (en Cloudflare solo avisa y deja el inglés) y lista los textos en
//   tools/content/i18n/_faltan.json.
import fs from 'node:fs';
import path from 'node:path';
import { casoText, casoMenu } from './content/casos-i18n.mjs';
import { fileURLToPath } from 'node:url';

// Tabla de idiomas: código (es también la carpeta de la URL), nombre en su idioma, nombre en inglés, locale de og:locale
// y si se escribe de derecha a izquierda. El orden de los extra es el del selector (por nombre en inglés).
const TABLE = [
  ['es', 'Español', 'Spanish', 'es_AR'], ['en', 'English', 'English', 'en_US'], ['pt', 'Português', 'Portuguese', 'pt_BR'], ['fr', 'Français', 'French', 'fr_FR'],
  ['af', 'Afrikaans', 'Afrikaans', 'af_ZA'], ['sq', 'Shqip', 'Albanian', 'sq_AL'], ['am', 'አማርኛ', 'Amharic', 'am_ET'], ['ar', 'العربية', 'Arabic', 'ar_AR', 1],
  ['hy', 'Հայերեն', 'Armenian', 'hy_AM'], ['as', 'অসমীয়া', 'Assamese', 'as_IN'], ['ay', 'Aymar aru', 'Aymara', 'ay_BO'], ['az', 'Azərbaycanca', 'Azerbaijani', 'az_AZ'], ['eu', 'Euskara', 'Basque', 'eu_ES'], ['be', 'Беларуская', 'Belarusian', 'be_BY'],
  ['bn', 'বাংলা', 'Bengali', 'bn_BD'], ['bho', 'भोजपुरी', 'Bhojpuri', 'bho_IN'], ['bs', 'Bosanski', 'Bosnian', 'bs_BA'], ['bg', 'Български', 'Bulgarian', 'bg_BG'], ['my', 'မြန်မာ', 'Burmese', 'my_MM'],
  ['zh-hk', '廣東話（香港）', 'Cantonese (Hong Kong)', 'zh_HK'], ['ca', 'Català', 'Catalan', 'ca_ES'], ['ceb', 'Cebuano', 'Cebuano', 'ceb_PH'], ['ny', 'Chichewa', 'Chichewa', 'ny_MW'], ['zh', '简体中文', 'Chinese (Simplified)', 'zh_CN'], ['zh-tw', '繁體中文', 'Chinese (Traditional)', 'zh_TW'],
  ['hr', 'Hrvatski', 'Croatian', 'hr_HR'], ['cs', 'Čeština', 'Czech', 'cs_CZ'], ['da', 'Dansk', 'Danish', 'da_DK'], ['nl', 'Nederlands', 'Dutch', 'nl_NL'],
  ['et', 'Eesti', 'Estonian', 'et_EE'], ['fil', 'Filipino', 'Filipino', 'tl_PH'], ['fi', 'Suomi', 'Finnish', 'fi_FI'], ['gl', 'Galego', 'Galician', 'gl_ES'],
  ['ka', 'ქართული', 'Georgian', 'ka_GE'], ['de', 'Deutsch', 'German', 'de_DE'], ['el', 'Ελληνικά', 'Greek', 'el_GR'], ['gn', 'Avañeʼẽ', 'Guarani', 'gn_PY'], ['gu', 'ગુજરાતી', 'Gujarati', 'gu_IN'],
  ['ht', 'Kreyòl ayisyen', 'Haitian Creole', 'ht_HT'], ['ha', 'Hausa', 'Hausa', 'ha_NG'], ['he', 'עברית', 'Hebrew', 'he_IL', 1], ['hi', 'हिन्दी', 'Hindi', 'hi_IN'], ['hu', 'Magyar', 'Hungarian', 'hu_HU'],
  ['is', 'Íslenska', 'Icelandic', 'is_IS'], ['ig', 'Igbo', 'Igbo', 'ig_NG'], ['id', 'Bahasa Indonesia', 'Indonesian', 'id_ID'], ['ga', 'Gaeilge', 'Irish', 'ga_IE'], ['it', 'Italiano', 'Italian', 'it_IT'], ['ja', '日本語', 'Japanese', 'ja_JP'],
  ['jv', 'Basa Jawa', 'Javanese', 'jv_ID'], ['kn', 'ಕನ್ನಡ', 'Kannada', 'kn_IN'], ['kk', 'Қазақ тілі', 'Kazakh', 'kk_KZ'], ['km', 'ខ្មែរ', 'Khmer', 'km_KH'],
  ['rw', 'Kinyarwanda', 'Kinyarwanda', 'rw_RW'], ['ko', '한국어', 'Korean', 'ko_KR'], ['ku', 'Kurdî', 'Kurdish (Kurmanji)', 'ku_TR'], ['ckb', 'کوردیی ناوەندی', 'Kurdish (Sorani)', 'ckb_IQ', 1], ['ky', 'Кыргызча', 'Kyrgyz', 'ky_KG'],
  ['lo', 'ລາວ', 'Lao', 'lo_LA'], ['lv', 'Latviešu', 'Latvian', 'lv_LV'], ['ln', 'Lingála', 'Lingala', 'ln_CD'], ['lt', 'Lietuvių', 'Lithuanian', 'lt_LT'], ['lb', 'Lëtzebuergesch', 'Luxembourgish', 'lb_LU'], ['mk', 'Македонски', 'Macedonian', 'mk_MK'],
  ['mai', 'मैथिली', 'Maithili', 'mai_IN'], ['mg', 'Malagasy', 'Malagasy', 'mg_MG'], ['ms', 'Bahasa Melayu', 'Malay', 'ms_MY'], ['ml', 'മലയാളം', 'Malayalam', 'ml_IN'],
  ['mt', 'Malti', 'Maltese', 'mt_MT'], ['mi', 'Māori', 'Maori', 'mi_NZ'], ['mr', 'मराठी', 'Marathi', 'mr_IN'], ['mn', 'Монгол', 'Mongolian', 'mn_MN'], ['ne', 'नेपाली', 'Nepali', 'ne_NP'], ['pcm', 'Naijá', 'Nigerian Pidgin', 'pcm_NG'],
  ['nb', 'Norsk', 'Norwegian', 'nb_NO'], ['or', 'ଓଡ଼ିଆ', 'Odia', 'or_IN'], ['om', 'Afaan Oromoo', 'Oromo', 'om_ET'], ['ps', 'پښتو', 'Pashto', 'ps_AF', 1],
  ['fa', 'فارسی', 'Persian', 'fa_IR', 1], ['pl', 'Polski', 'Polish', 'pl_PL'], ['pa', 'ਪੰਜਾਬੀ', 'Punjabi', 'pa_IN'], ['qu', 'Runa Simi', 'Quechua', 'qu_PE'], ['ro', 'Română', 'Romanian', 'ro_RO'],
  ['ru', 'Русский', 'Russian', 'ru_RU'], ['sr', 'Српски', 'Serbian', 'sr_RS'], ['sn', 'chiShona', 'Shona', 'sn_ZW'], ['sd', 'سنڌي', 'Sindhi', 'sd_PK', 1],
  ['si', 'සිංහල', 'Sinhala', 'si_LK'], ['sk', 'Slovenčina', 'Slovak', 'sk_SK'], ['sl', 'Slovenščina', 'Slovenian', 'sl_SI'], ['so', 'Soomaali', 'Somali', 'so_SO'],
  ['st', 'Sesotho', 'Sotho', 'st_ZA'], ['su', 'Basa Sunda', 'Sundanese', 'su_ID'], ['sw', 'Kiswahili', 'Swahili', 'sw_KE'], ['sv', 'Svenska', 'Swedish', 'sv_SE'],
  ['tg', 'Тоҷикӣ', 'Tajik', 'tg_TJ'], ['ta', 'தமிழ்', 'Tamil', 'ta_IN'], ['te', 'తెలుగు', 'Telugu', 'te_IN'], ['th', 'ไทย', 'Thai', 'th_TH'], ['ti', 'ትግርኛ', 'Tigrinya', 'ti_ER'], ['tr', 'Türkçe', 'Turkish', 'tr_TR'],
  ['tk', 'Türkmençe', 'Turkmen', 'tk_TM'], ['uk', 'Українська', 'Ukrainian', 'uk_UA'], ['ur', 'اردو', 'Urdu', 'ur_PK', 1], ['uz', 'Oʻzbekcha', 'Uzbek', 'uz_UZ'], ['vi', 'Tiếng Việt', 'Vietnamese', 'vi_VN'],
  ['cy', 'Cymraeg', 'Welsh', 'cy_GB'], ['wo', 'Wolof', 'Wolof', 'wo_SN'], ['xh', 'isiXhosa', 'Xhosa', 'xh_ZA'], ['yo', 'Yorùbá', 'Yoruba', 'yo_NG'], ['zu', 'isiZulu', 'Zulu', 'zu_ZA'],
];
export const MAIN = ['es', 'en', 'pt', 'fr'];
export const LANGS = TABLE.map(r => r[0]);
export const EXTRA = LANGS.filter(l => !MAIN.includes(l));
export const isExtra = l => EXTRA.includes(l);
// nombre de cada idioma en su propio idioma (selector) y en inglés (búsqueda del selector)
export const NAME = Object.fromEntries(TABLE.map(r => [r[0], r[1]]));
export const NAME_EN = Object.fromEntries(TABLE.map(r => [r[0], r[2]]));
export const LOCALE = Object.fromEntries(TABLE.map(r => [r[0], r[3]]));
export const RTL = TABLE.filter(r => r[4]).map(r => r[0]);
export const textDir = l => (RTL.includes(l) ? 'rtl' : 'ltr');
// código para lang="" y hreflang (zh-tw → zh-TW, zh-hk → zh-HK)
export const HL = l => (l === 'zh-tw' ? 'zh-TW' : l === 'zh-hk' ? 'zh-HK' : l);

const here = path.dirname(fileURLToPath(import.meta.url));
const i18nDir = path.join(here, 'content', 'i18n');
const DICT = {};
// cada diccionario se lee recién cuando se lo necesita (así un archivo a medio escribir de otro idioma no frena nada)
function dict(l) {
  if (l in DICT) return DICT[l];
  const f = path.join(i18nDir, `${l}.json`);
  try { DICT[l] = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}; }
  catch (e) { if (!process.env.I18N_ALLOW_MISSING && !process.env.CF_PAGES) throw new Error(`${f} no es un JSON válido: ${e.message}`); DICT[l] = {}; }
  // el menú de casos y el título del informe que se abre desde un caso salen de las traducciones de los casos
  try { DICT[l]['Success stories'] ||= casoMenu(l); DICT[l]['Leo XIV’s visit'] ||= casoText(l, 'La visita de León XIV'); } catch {}
  return DICT[l];
}

const missing = new Map(); // texto en inglés -> Set(idiomas)
// traduce un texto en inglés (o una lista) al idioma extra; si falta, lo anota y deja el inglés
export function tr(lang, en) {
  if (Array.isArray(en)) return en.map(x => tr(lang, x));
  if (en == null || typeof en !== 'string' || en.trim() === '') return en;
  const v = dict(lang)[en];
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

// "Otros idiomas", "Idioma" y "Buscar idioma" en cada idioma (los extra salen de su diccionario)
const UI3 = { 'Other languages': { es: 'Otros idiomas', pt: 'Outros idiomas', fr: 'Autres langues' }, Language: { es: 'Idioma', pt: 'Idioma', fr: 'Langue' }, 'Search language': { es: 'Buscar idioma', pt: 'Buscar idioma', fr: 'Rechercher une langue' } };
export const ui = (lang, en) => (lang === 'en' ? en : isExtra(lang) ? tr(lang, en) : UI3[en][lang]);
export const OTHER = new Proxy({}, { get: (_, l) => ui(l, 'Other languages') });
export const GROUP = new Proxy({}, { get: (_, l) => ui(l, 'Language') });

// diccionario que se manda al navegador (solo los textos de los scripts)
export function clientDict(lang, keys) {
  return Object.fromEntries(keys.filter(k => k && k.trim()).map(k => [k, tr(lang, k)]).filter(([k, v]) => v !== k));
}

// al final de cada build: si faltan traducciones, se listan en _faltan.json (sumando lo que haya de otro build)
export function checkMissing(where) {
  const f = path.join(i18nDir, '_faltan.json');
  let prev = {};
  if (fs.existsSync(f)) { try { prev = JSON.parse(fs.readFileSync(f, 'utf8')); } catch {} }
  if (where === 'build-landing') prev = {};
  for (const [en, ls] of missing) prev[en] = [...new Set([...(prev[en] || []), ...ls])];
  if (!Object.keys(prev).length) { if (fs.existsSync(f)) fs.rmSync(f); return; }
  fs.mkdirSync(i18nDir, { recursive: true });
  fs.writeFileSync(f, JSON.stringify(prev, null, 1));
  const msg = `Faltan ${missing.size} traducciones (${where}); ver tools/content/i18n/_faltan.json`;
  // En la compu el build se frena para que no se publique un texto sin traducir. En Cloudflare (CF_PAGES) no se frena
  // la publicación: esos textos salen en inglés hasta que se traduzcan.
  if (process.env.I18N_ALLOW_MISSING || process.env.CF_PAGES) console.warn('AVISO: ' + msg); else throw new Error(msg);
}
