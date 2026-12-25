// Completa servicios, informes y preguntas frecuentes en los idiomas extra (de, it, nl, pl, ja, ko, zh)
// traduciendo el bloque en inglés con los diccionarios de tools/content/i18n/ (ver tools/i18n.mjs).
// Las direcciones (slug) de los idiomas extra son las del inglés: /de/services/<slug-en>/.
import { SERVICES } from './services.mjs';
import { STUDY_PAGES } from './studies.mjs';
import { FAQ } from './faq.mjs';
import { EXTRA, deepTr } from '../i18n.mjs';

for (const lang of EXTRA) {
  for (const sv of SERVICES) if (!sv[lang]) sv[lang] = deepTr(lang, sv.en);
  for (const st of STUDY_PAGES) if (!st[lang]) st[lang] = deepTr(lang, st.en);
  for (const f of FAQ) if (!f[lang]) f[lang] = deepTr(lang, f.en);
}
