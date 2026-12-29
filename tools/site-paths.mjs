// Rutas públicas del sitio en cada idioma (es, en, pt, fr y los extra de tools/i18n.mjs). La plantilla usa las rutas en español;
// build-landing.mjs las traduce para /en/, /pt/ y /fr/ con toLang().
import { SERVICES } from './content/services.mjs';
import './content/fill-langs.mjs';
import { EXTRA } from './i18n.mjs';
import { LANGS } from './lang-redirect.mjs';

export { LANGS };
export const SITE = 'https://afiches.net';
const ROOT = { es: '/', en: '/en/', pt: '/pt/', fr: '/fr/', ...Object.fromEntries(EXTRA.map(l => [l, `/${l}/`])) };
const SECTION = {
  es: { services: 'servicios/', reports: 'informes/', faq: 'preguntas-frecuentes/', cases: 'casos-de-exito/' },
  en: { services: 'services/', reports: 'reports/', faq: 'faq/', cases: 'case-studies/' },
  pt: { services: 'servicos/', reports: 'relatorios/', faq: 'perguntas-frequentes/', cases: 'casos-de-sucesso/' },
  fr: { services: 'services/', reports: 'rapports/', faq: 'questions-frequentes/', cases: 'etudes-de-cas/' },
};
// los idiomas extra usan las secciones del inglés (/de/services/, /ja/reports/…)
for (const l of EXTRA) SECTION[l] = SECTION.en;
export const home = lang => ROOT[lang];
export const servicesIndex = lang => ROOT[lang] + SECTION[lang].services;
export const reportsIndex = lang => ROOT[lang] + SECTION[lang].reports;
export const serviceUrl = (key, lang) => { const s = SERVICES.find(x => x.key === key); return servicesIndex(lang) + s[lang].slug + '/'; };
export const faqUrl = lang => ROOT[lang] + SECTION[lang].faq;
export const casosIndex = lang => ROOT[lang] + SECTION[lang].cases;
export const casoUrl = (slug, lang) => casosIndex(lang) + slug + '/';
export const reportUrl = (slug, lang) => reportsIndex(lang) + slug + '/';
// la misma página en cada idioma: { es, en, pt }
export const urlsOf = fn => Object.fromEntries(LANGS.map(l => [l, fn(l)]));

export function toLang(html, lang) {
  if (lang === 'es') return html;
  for (const s of SERVICES) html = html.split(`href="/servicios/${s.es.slug}/"`).join(`href="${servicesIndex(lang)}${s[lang].slug}/"`);
  return html.split('href="/servicios/"').join(`href="${servicesIndex(lang)}"`).split('href="/preguntas-frecuentes/"').join(`href="${faqUrl(lang)}"`).replace(/href="\/informes\/([a-z0-9-]*\/?)"/g, (_, rest) => `href="${reportsIndex(lang)}${rest}"`);
}
export const toEnglish = html => toLang(html, 'en');
