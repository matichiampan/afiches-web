// Piezas de los casos de éxito que usan la home (build-landing.mjs) y las páginas (build-pages.mjs).
// Los textos están en content/casos.mjs. Por ahora los casos se publican solo en español: la home en español muestra
// "Casos de éxito" en lugar de "Algunos de nuestros estudios"; los demás idiomas siguen como estaban.
import { CASOS } from './content/casos.mjs';
import { PORTADAS, portadaSrc } from './casos-portadas.mjs';

export { CASOS };
export const casosIndex = '/casos-de-exito/';
export const casoUrl = slug => `${casosIndex}${slug}/`;

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// descripción para buscadores: la primera oración del último párrafo del Objetivo
export const casoDesc = c => c.sections[0][1].at(-1).match(/^.+?[.](?= |$)/)[0];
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
const logoAlt = (l, c) => { const m = l.match(/^bandera-(\w+)/); return m ? `Bandera de ${PAIS[m[1]]}` : c.marca; };
// Medios: se dice que publicaron la encuesta, nunca que son clientes.
export const medioLine = c => (c.medio ? `Encuesta publicada en ${c.medio}` : '');
export const casoBrand = (c, big) => {
  // las banderas seguidas van juntas, en un solo grupo
  const imgs = (c.logos || []).reduce((acc, l) => {
    const img = logoImg(l, logoAlt(l, c)), flag = /^bandera-/.test(l), last = acc[acc.length - 1];
    if (flag && last && last.flag) last.html.push(img); else acc.push({ flag, html: [img] });
    return acc;
  }, []).map(g => g.flag && g.html.length > 1 ? `<span class="cs-flags">${g.html.join('')}</span>` : g.html.join('')).join('');
  const own = imgs ? '' : `<span class="cs-own">${esc(c.marca)}</span>`;
  return `<div class="cs-brand${big ? ' cs-brand-big' : ''}">${imgs}${own}${c.medio ? `<small>${esc(medioLine(c))}</small>` : ''}</div>`;
};
// Portada: foto de cada caso (tools/casos-portadas.mjs)
export const casoCover = (c, big) => `<span class="cs-cover${big ? ' cs-cover-big' : ''}"><img src="${portadaSrc(c.slug, big)}" alt="" width="900" height="600"${PORTADAS[c.slug].pos ? ` style="object-position:${PORTADAS[c.slug].pos}"` : ''}${big ? ' fetchpriority="high"' : ' loading="lazy"'}></span>`;
export const casoCard = c => `<li><a class="cs-card" href="${casoUrl(c.slug)}" style="--c:${c.color}">${casoCover(c)}${casoBrand(c)}<b class="cs-card-title">${esc(c.card)}</b><i>${esc(c.tipo)} <span aria-hidden="true">→</span></i></a></li>`;
// todos los casos con el mismo peso: misma tarjeta, ninguno destacado
export const casosBlock = (limit = Infinity) => `<ol class="cs-grid">${CASOS.slice(0, limit).map(casoCard).join('')}</ol>`;
// sección de la home (reemplaza a la de estudios; el ancla #estudios queda para los links viejos)
export const casosHome = () => `<section class="section cs-home" id="casos"><span id="estudios"></span><div class="wrap"><div class="center-title"><h2>Casos<br><span style="color:var(--type-orange)">de éxito</span></h2></div>${casosBlock(6)}<p class="sec-more"><a href="${casosIndex}">Ver todos los casos →</a></p></div></section>`;
