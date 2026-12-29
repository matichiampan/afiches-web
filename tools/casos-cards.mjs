// Piezas de los casos de éxito que usan la home (build-landing.mjs) y las páginas (build-pages.mjs).
// Los textos en español están en content/casos.mjs y las traducciones en content/casos-i18n/ (ver content/casos-i18n.mjs).
import { CASOS } from './content/casos.mjs';
import { casoText as T, casoMenu } from './content/casos-i18n.mjs';
import { PORTADAS, portadaSrc } from './casos-portadas.mjs';
import { casosIndex, casoUrl } from './site-paths.mjs';

export { CASOS, T, casoMenu, casosIndex, casoUrl };

// un párrafo que es solo [texto](link) se traduce entero; la dirección no cambia
export const casosFor = lang => (lang === 'es' ? CASOS : CASOS.map(c => ({
  ...c,
  tipo: T(lang, c.tipo), title: T(lang, c.title), card: T(lang, c.card),
  medio: / (y|e) /.test(c.medio) ? T(lang, c.medio) : c.medio,
  sections: c.sections.map(([h, ps]) => [T(lang, h), ps.map(p => T(lang, p))]),
  ficha: c.ficha.map(([k, v]) => [T(lang, k), T(lang, v)]),
  links: c.links.map(([x, u]) => [T(lang, x), u]),
})));

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// descripción para buscadores: la primera oración del último párrafo del Objetivo
export const casoDesc = c => { const p = c.sections[0][1].at(-1); return (p.match(/^.+?(?:[.](?= |$)|[。！？।॥።؟])/) || [p])[0]; };
// párrafo del caso; si es solo [texto](link), sale como link
export const casoP = p => { const m = p.match(/^\[(.+?)\]\((.+)\)$/); return m ? `<p class="cs-p-link"><a href="${esc(m[2])}"${/^http/.test(m[2]) ? ' target="_blank" rel="noopener"' : ''}>${esc(m[1])} ↗</a></p>` : `<p>${esc(p)}</p>`; };
export const plainTitle = s => String(s).replace(/[{}]/g, '');
// la palabra entre {llaves} va en naranja
export const hl = s => esc(s).replace(/\{([^}]+)\}/g, '<span class="cs-hl">$1</span>');

// Logos: nombre de /logos/ sin extensión (png) o con .svg. Las banderas van a color.
const logoImg = (l, alt) => {
  const file = /\.\w+$/.test(l) ? l : `${l}.png`;
  const cls = /^bandera-/.test(l) ? ' class="cs-flag"' : '';
  return `<img src="/logos/${file}" alt="${esc(alt)}" loading="lazy"${cls}>`;
};
const PAIS = { venezuela: 'Venezuela', argentina: 'Argentina', mexico: 'México', honduras: 'Honduras', uruguay: 'Uruguay', paraguay: 'Paraguay' };
const logoAlt = (l, c, lang) => { const m = l.match(/^bandera-(\w+)/); return m ? T(lang, `Bandera de ${PAIS[m[1]]}`) : c.marca; };
// Medios: se dice que publicaron la encuesta, nunca que son clientes.
export const medioLine = (c, lang) => (c.medio ? T(lang, 'Encuesta publicada en {0}').replace('{0}', () => c.medio) : '');
export const casoBrand = (c, big, lang = 'es') => {
  // las banderas seguidas van juntas, en un solo grupo
  const imgs = (c.logos || []).reduce((acc, l) => {
    const img = logoImg(l, logoAlt(l, c, lang)), flag = /^bandera-/.test(l), last = acc[acc.length - 1];
    if (flag && last && last.flag) last.html.push(img); else acc.push({ flag, html: [img] });
    return acc;
  }, []).map(g => g.flag && g.html.length > 1 ? `<span class="cs-flags">${g.html.join('')}</span>` : g.html.join('')).join('');
  const own = imgs ? '' : `<span class="cs-own">${esc(c.marca)}</span>`;
  return `<div class="cs-brand${big ? ' cs-brand-big' : ''}">${imgs}${own}${c.medio ? `<small>${esc(medioLine(c, lang))}</small>` : ''}</div>`;
};
// Portada: foto de cada caso (tools/casos-portadas.mjs)
export const casoCover = (c, big) => `<span class="cs-cover${big ? ' cs-cover-big' : ''}"><img src="${portadaSrc(c.slug, big)}" alt="" width="900" height="600"${PORTADAS[c.slug].pos ? ` style="object-position:${PORTADAS[c.slug].pos}"` : ''}${big ? ' fetchpriority="high"' : ' loading="lazy"'}></span>`;
export const casoCard = (c, lang = 'es') => `<li><a class="cs-card" href="${casoUrl(c.slug, lang)}" style="--c:${c.color}">${casoCover(c)}${casoBrand(c, false, lang)}<b class="cs-card-title">${esc(c.card)}</b><i>${esc(c.tipo)} <span aria-hidden="true">→</span></i></a></li>`;
// todos los casos con el mismo peso: misma tarjeta, ninguno destacado
export const casosBlock = (lang, limit = Infinity) => `<ol class="cs-grid">${casosFor(lang).slice(0, limit).map(c => casoCard(c, lang)).join('')}</ol>`;
// sección de la home (reemplaza a la de estudios; el ancla #estudios queda para los links viejos)
export const casosHome = lang => `<section class="section cs-home" id="casos"><span id="estudios"></span><div class="wrap"><div class="center-title"><h2>${esc(T(lang, 'Casos'))}<br><span style="color:var(--type-orange)">${esc(T(lang, 'de éxito'))}</span></h2></div>${casosBlock(lang, 6)}<p class="sec-more"><a href="${casosIndex(lang)}">${esc(T(lang, 'Ver todos los casos →'))}</a></p></div></section>`;
