// Idioma automático del sitio (lo usan build-landing.mjs y build-pages.mjs).
// Cada página publicada tiene su versión en cada idioma, cada una en su propia dirección
// (/ , /en/ , /pt/ , /fr/ y /<código>/ para los otros 107 idiomas), con hreflang para Google.
// Este script va en el <head> y:
//   1. Si la persona ya eligió idioma con el selector de arriba, se respeta esa elección.
//   2. Si no, se usa el idioma principal del navegador si el sitio lo tiene (español, inglés, portugués, francés,
//      o cualquiera de los otros 107 de tools/i18n.mjs); cualquier otro idioma → versión en inglés.
//   3. Si la página abierta no es la del idioma que corresponde, pasa a la versión equivalente
//      (misma ruta, conserva ?consulta y #ancla) con location.replace, así el botón "atrás" no rebota.
//   4. Arma el selector según el navegador: el botón "Otros idiomas" se escribe en el idioma del navegador (si el sitio
//      no lo tiene, en inglés) y, si el idioma del navegador es uno de los extra, aparece como un quinto globito al lado
//      de ES EN PT FR en vez de quedar dentro de "Otros idiomas".
// Los buscadores y las vistas previas de links no se redirigen: Google tiene que seguir viendo cada idioma en su dirección.
// El selector son links normales a cada versión; al tocar uno se guarda la elección (afiches-lang).
import { MAIN, EXTRA, LANGS, NAME, NAME_EN, OTHER, GROUP, HL, ui, isExtra } from './i18n.mjs';

export { LANGS };
export const BOT = '/bot|crawl|spider|slurp|facebookexternalhit|embedly|lighthouse|pagespeed|inspectiontool|yandex|baidu|duckduck/i';
// texto de cada globito (zh-tw → 繁中, zh-hk → 粵語)
export const BUBBLE = l => (l === 'zh-tw' ? '繁中' : l === 'zh-hk' ? '粵語' : l.toUpperCase());

// urls: { es, en, pt, fr, de, … } con la dirección de ESTA misma página en cada idioma (rutas desde la raíz)
export function langScript(lang, urls) {
  const O = Object.fromEntries(LANGS.map(l => [l, OTHER[l]]));
  return `<script>(()=>{var L=${JSON.stringify(lang)},U=${JSON.stringify(urls)},K=${JSON.stringify(LANGS)},X=${JSON.stringify(EXTRA)},O=${JSON.stringify(O)};` +
    // idioma del navegador → código del sitio (zh-HK/MO y yue → zh-hk; zh-TW/Hant → zh-tw; no/nn → nb; tl → fil; iw → he; in → id; jw → jv)
    `var n=(navigator.languages&&navigator.languages[0])||navigator.language||"",c=n.toLowerCase().replace("_","-"),B=c.split("-")[0];` +
    `if(B==="zh"&&/-(hk|mo)/.test(c)||B==="yue")B="zh-hk";else if(B==="zh"&&/-(tw|hant)/.test(c))B="zh-tw";B=({no:"nb",nn:"nb",tl:"fil",iw:"he","in":"id",jw:"jv"})[B]||B;if(K.indexOf(B)<0)B=null;` +
    `document.addEventListener("click",function(e){var t=e.target,a=t&&t.closest&&t.closest(".lang-toggle a,.lang-menu a,.lang-more a");if(a){var v=a.getAttribute("data-l");if(K.indexOf(v)>=0)try{localStorage.setItem("afiches-lang",v)}catch(x){}}var m=document.querySelectorAll?document.querySelectorAll(".lang-menu[open],.lang-more[open]"):[];for(var i=0;i<m.length;i++)if(!m[i].contains(t))m[i].removeAttribute("open")});` +
    // buscador del selector: filtra por nombre propio, nombre en inglés o código
    `var nz=function(s){return(s||"").toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"")};` +
    `document.addEventListener("input",function(e){var t=e.target;if(!t.classList||!t.classList.contains("lang-search"))return;var q=nz(t.value.trim()),b=t.closest(".lang-panel"),a=b.querySelectorAll("a[data-s]");for(var i=0;i<a.length;i++)a[i].hidden=!!q&&nz(a[i].getAttribute("data-s")).indexOf(q)<0});` +
    `document.addEventListener("toggle",function(e){var d=e.target;if(d.open&&d.querySelector){var s=d.querySelector(".lang-search");if(s&&matchMedia("(hover:hover)").matches)setTimeout(function(){s.focus()},30)}},true);` +
    `document.addEventListener("DOMContentLoaded",function(){var q=function(s){return document.querySelectorAll(s)},lab=O[B]||O.en,l=q(".lang-other-label");for(var i=0;i<l.length;i++)l[i].textContent=lab;` +
    `if(B&&X.indexOf(B)>=0&&X.indexOf(L)<0){var g=q(".lang-toggle")[0],a=q('.lang-more a[data-l="'+B+'"]')[0];if(g&&a){var b=document.createElement("a");b.className="lt";b.href=a.getAttribute("href");b.setAttribute("hreflang",a.getAttribute("hreflang"));b.setAttribute("lang",a.getAttribute("lang"));b.setAttribute("data-l",B);b.setAttribute("aria-label",a.textContent);b.textContent=B==="zh-tw"?"\u7e41\u4e2d":B.toUpperCase();g.appendChild(b);a.parentNode.removeChild(a)}` +
    `var m=q('.lang-menu a[data-l="'+B+'"]')[0],h=q(".lang-menu .lm-other")[0];if(m&&h)h.parentNode.insertBefore(m,h)}});` +
    `var s;try{s=localStorage.getItem("afiches-lang")}catch(x){}` +
    `if(K.indexOf(s)<0){if(${BOT}.test(navigator.userAgent||""))return;if(!n)return;s=B||"en"}` +
    `if(s!==L&&U[s])location.replace(U[s]+location.search+location.hash)})();</script>`;
}

const GLOBE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.6 5.6 3.6 9s-1.1 6.4-3.6 9c-2.5-2.6-3.6-5.6-3.6-9S9.5 5.6 12 3"/></svg>';
const SEARCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>';

// Selector de idioma del encabezado.
// En pantallas anchas: los globitos ES EN PT FR (más el idioma actual si es uno de los extra) y al lado el botón
// "Otros idiomas", que abre un panel con buscador y la lista del resto. En pantallas chicas (menos de 460 px) todo
// pasa a un solo menú desplegable, también con buscador.
// El script del <head> (langScript) suma el quinto globito del idioma del navegador y traduce "Otros idiomas".
// Los comentarios <!--lang--> delimitan el bloque para que build-pages.mjs lo reemplace entero en cada página.
export function langSwitch(lang, urls) {
  const shown = isExtra(lang) ? [...MAIN, lang] : MAIN;
  const rest = EXTRA.filter(l => l !== lang);
  const cur = l => (l === lang ? ' aria-current="true"' : '');
  const att = l => `href="${urls[l]}" hreflang="${HL(l)}" lang="${HL(l)}" data-l="${l}"`;
  const ds = l => ` data-s="${NAME[l]} ${NAME_EN[l]} ${l}"`;
  const search = `<label class="lang-find">${SEARCH}<input class="lang-search" type="search" autocomplete="off" spellcheck="false" placeholder="${ui(lang, 'Search language')}" aria-label="${ui(lang, 'Search language')}"></label>`;
  const inline = `<div class="lang-toggle" role="group" aria-label="${GROUP[lang]}">` +
    shown.map(l => `<a class="lt" ${att(l)} aria-label="${NAME[l]}"${cur(l)}>${BUBBLE(l)}</a>`).join('') + '</div>';
  const more = `<details class="lang-more"><summary>${GLOBE}<span class="lang-other-label">${OTHER[lang]}</span></summary><div class="lang-panel lmo-panel">${search}<div class="lmo-list" role="group">` +
    rest.map(l => `<a ${att(l)}${ds(l)} title="${NAME_EN[l]}">${NAME[l]}</a>`).join('') + '</div></div></details>';
  const item = l => `<a class="lm" ${att(l)}${ds(l)}${cur(l)}>${NAME[l]}</a>`;
  const menu = `<details class="lang-menu"><summary aria-label="${GROUP[lang]}: ${NAME[lang]}">${BUBBLE(lang)}</summary><div class="lm-list lang-panel" role="group" aria-label="${GROUP[lang]}">` +
    shown.map(l => `<a class="lm" ${att(l)}${cur(l)}>${NAME[l]}</a>`).join('') + `<p class="lm-other lang-other-label">${OTHER[lang]}</p>${search}` + rest.map(item).join('') + '</div></details>';
  return `<!--lang-->${inline}${more}${menu}<!--/lang-->`;
}
