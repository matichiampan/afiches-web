// Dashboard de muestra de la home en todos los idiomas.
// - El español es public/dashboards/demo-television.html (sale del script del estudio, ya completo).
// - Los demás se arman acá: tools/content/demo-tv/_plantilla.html (marcas ⟦clave⟧) + tools/content/demo-tv/<idioma>.json
//   -> dist/dashboards/demo-television-<idioma>.html
// La plantilla y _textos.json los genera el estudio "Streaming y TV 2026" (dashboard web/2_dashboard.js). No editar a mano.
// Si falta una traducción el build se frena (en Cloudflare solo avisa y ese texto sale en inglés).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LANGS, HL, RTL } from './i18n.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'tools', 'content', 'demo-tv');
const out = path.join(root, 'dist', 'dashboards');
const tpl = fs.readFileSync(path.join(dir, '_plantilla.html'), 'utf8');
const textos = JSON.parse(fs.readFileSync(path.join(dir, '_textos.json'), 'utf8'));
// los textos van dentro de comillas y de etiquetas: sin comillas rectas ni signos de HTML
const limpio = s => s.replace(/(^|[\s(])"/g, '$1“').replace(/"/g, '”').replace(/'/g, '’').replace(/[<>&\\\n]/g, ' ').trim();
const BASE_CSS = '[class~="vz-search"],.quali-search-row{display:none!important}';
// de derecha a izquierda: se da vuelta el texto, no la disposición del mapa ni de las barras
const RTL_CSS = '.tabs,.chart-card-header,.chart-base,.vz-ttl,.vz-side,.ft-panel,#modalInstrucciones,#fpop,#fbar,.demo-box-wrap,.vz-tip,.vz-vs{direction:rtl;text-align:right}.vz-side svg,.chart-canvas svg,.vz-fig svg{direction:ltr}.vz-side .v,.pcd-age{direction:ltr}.vz-big b{margin:0 0 0 .3em!important}';

export function armar(lang) {
  const dic = lang === 'xx' ? Object.fromEntries(textos.map(t => [t.clave, '§' + t.en.replace(/ (?=\S)/g, ' §')])) : JSON.parse(fs.readFileSync(path.join(dir, `${lang}.json`), 'utf8'));
  const faltan = [];
  const d = { '#dir': RTL.includes(lang) ? '\u200E' : '', '#lang': HL(lang), '#loc': `${HL(lang)}-u-nu-latn`, '#css': `<style>${BASE_CSS}${RTL.includes(lang) ? RTL_CSS : ''}</style>` };
  for (const { clave, en } of textos) { if (!dic[clave]) faltan.push(clave); d[clave] = limpio(dic[clave] || en); }
  return { html: tpl.replace(/⟦([#\w]+)⟧/g, (m, k) => { if (d[k] == null) throw new Error(`Marca sin texto: ${k}`); return d[k]; }), faltan };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  fs.mkdirSync(out, { recursive: true });
  const avisos = [];
  const langs = process.argv[2] ? process.argv[2].split(',') : LANGS.filter(l => l !== 'es');
  for (const l of langs) {
    if (l !== 'xx' && !fs.existsSync(path.join(dir, `${l}.json`))) { avisos.push(`${l}: falta el archivo`); if (!process.env.CF_PAGES) continue; fs.writeFileSync(path.join(dir, `${l}.json`), '{}'); }
    const r = armar(l);
    if (r.faltan.length) avisos.push(`${l}: ${r.faltan.join(' ')}`);
    fs.writeFileSync(path.join(out, `demo-television-${l}.html`), r.html);
  }
  console.log(`Dashboard de muestra: ${langs.length} idiomas además del español`);
  if (avisos.length) { const m = 'Faltan traducciones del dashboard de muestra\n' + avisos.join('\n'); if (process.env.CF_PAGES || process.env.I18N_ALLOW_MISSING) console.warn('AVISO: ' + m); else throw new Error(m); }
}
