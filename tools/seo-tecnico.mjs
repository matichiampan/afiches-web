// Ajustes técnicos de SEO, GEO y accesibilidad sobre las páginas ya armadas en dist/.
// No cambia textos ni títulos visibles. Corre después de publish-landing.mjs.
//   - hreflang: Google solo acepta códigos de dos letras (ISO 639-1). Filipino se declara "tl";
//     los idiomas sin código de dos letras quedan publicados pero sin hreflang.
//   - 404.html: sin este archivo, Cloudflare Pages responde 200 con la portada a cualquier dirección inexistente.
//   - Ancho y alto en las imágenes que no los declaran.
//   - Letra mínima de 12 px en celular y gris secundario con contraste suficiente.
//   - Para buscadores con IA: enlace a llms.txt, VideoObject y /ai/{summary,faq,service}.json.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SERVICES } from './content/services.mjs';

const SITE = 'https://afiches.net';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const SKIP = new Set(['dashboards', 'docs']);

async function pages(dir) {
  const found = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!(dir === dist && SKIP.has(e.name))) found.push(...await pages(p)); }
    else if (e.name === 'index.html') found.push(p);
  }
  return found;
}

const sizes = new Map();
async function size(src) {
  const file = src.split('?')[0];
  if (!sizes.has(file)) {
    let s = null;
    try {
      const b = await fs.readFile(path.join(dist, file));
      if (file.endsWith('.png')) s = [b.readUInt32BE(16), b.readUInt32BE(20)];
      else if (file.endsWith('.svg')) {
        const box = b.toString('utf8').match(/viewBox="\s*[\d.-]+[\s,]+[\d.-]+[\s,]+([\d.]+)[\s,]+([\d.]+)/);
        if (box) s = [Math.round(+box[1]), Math.round(+box[2])];
      }
    } catch { /* imagen externa o ausente: se deja como está */ }
    sizes.set(file, s);
  }
  return sizes.get(file);
}

function hreflang(html) {
  return html.replace(/<link rel="alternate" hreflang="([^"]+)"( href="[^"]*">)/g, (tag, code, rest) => {
    if (code === 'fil') return `<link rel="alternate" hreflang="tl"${rest}`;
    return code === 'x-default' || /^[a-z]{2}(-[A-Z]{2})?$/.test(code) ? tag : '';
  });
}

async function dimensions(html) {
  const tags = [...new Set(html.match(/<img\b[^>]*>/g) || [])];
  for (const tag of tags) {
    if (/\swidth=/.test(tag) || /\sheight=/.test(tag)) continue;
    const src = tag.match(/\ssrc="(\/[^"]+)"/)?.[1];
    const s = src && await size(src);
    if (s) html = html.split(tag).join(tag.replace('<img', `<img data-dim width="${s[0]}" height="${s[1]}"`));
  }
  return html;
}

const SMALL = ['.lang-menu>summary', '.lm-list>p.lm-other', '.nav-right>a.pill-button', '.pill-button>span', '.hero-actions>a', '.mq-row>p.mq-title',
  '.social-copy>p.msource', '.svc-ball>span.svc-name', '.md-kpis>li', '.md-top>span.md-sample', '.cf-form>label.form-label', '.cf-form>button.pill-button'];
const STYLE = `<style id="seo-a11y">:root:not([data-theme=dark]){--muted:#666b7a}:where(img[data-dim]){width:auto;height:auto}@media(max-width:640px){${SMALL.map(s => 'body ' + s).join(',')}{font-size:12px!important}body .hero-actions{flex-wrap:wrap;justify-content:center}body .hero-actions>a{white-space:nowrap}}</style>`;

function video(html, url) {
  const tag = html.match(/<video\b[^>]*\ssrc="(\/videos\/[^"]+)"[^>]*>/)?.[0];
  if (!tag) return '';
  const src = tag.match(/\ssrc="([^"]+)"/)[1], poster = tag.match(/\sposter="([^"]+)"/)?.[1];
  const name = tag.match(/\saria-label="([^"]+)"/)?.[1], description = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  if (!name || !poster || !description) return '';
  const plain = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
  const ld = { '@context': 'https://schema.org', '@type': 'VideoObject', '@id': `${url}#video`, name: plain(name), description: plain(description),
    thumbnailUrl: SITE + poster, contentUrl: SITE + src, uploadDate: '2026-12-28' };
  return `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
}

const list = await pages(dist);
for (const file of list) {
  let h = await fs.readFile(file, 'utf8');
  const url = h.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  h = await dimensions(hreflang(h));
  const extra = `<link rel="alternate" type="text/plain" href="/llms.txt" title="llms.txt">\n${url ? video(h, url) : ''}${STYLE}\n`;
  h = h.replace('</head>', () => extra + '</head>');
  await fs.writeFile(file, h);
}

// ---------- 404 (sin textos nuevos: logo, número y vuelta a la portada) ----------
await fs.writeFile(path.join(dist, '404.html'), `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>404 | Afiches</title><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>body{margin:0;min-height:100vh;display:grid;place-content:center;justify-items:center;gap:24px;font-family:Poppins,system-ui,sans-serif;background:#fff;color:#20232b}img{width:200px;height:auto}h1{margin:0;font-size:72px}a{color:#20232b;font-size:18px}</style></head>
<body><img src="/afiches-logo-color.svg" alt="Afiches"><h1>404</h1><a href="/">afiches.net →</a></body></html>
`);

// ---------- datos para buscadores con IA, tomados de textos que ya están en la web ----------
const home = await fs.readFile(path.join(dist, 'index.html'), 'utf8');
const description = home.match(/<meta name="description" content="([^"]*)"/)[1];
const graph = [...home.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(m => JSON.parse(m[1])['@graph'] || []);
let faq = graph.find(n => n['@type'] === 'FAQPage');
if (!faq) {
  const page = await fs.readFile(path.join(dist, 'preguntas-frecuentes', 'index.html'), 'utf8');
  faq = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(m => JSON.parse(m[1])['@graph'] || []).find(n => n['@type'] === 'FAQPage');
}
const services = SERVICES.map(s => ({ name: s.es.name, description: s.es.description, url: `${SITE}/servicios/${s.es.slug}/` }));
await fs.mkdir(path.join(dist, 'ai'), { recursive: true });
const json = (name, data) => fs.writeFile(path.join(dist, 'ai', name), JSON.stringify(data, null, 2) + '\n');
await json('summary.json', { name: 'Afiches', url: `${SITE}/`, description, language: 'es', contact: 'info@afiches.net' });
await json('faq.json', { faqs: (faq?.mainEntity || []).map(q => ({ question: q.name, answer: q.acceptedAnswer.text })) });
await json('service.json', { name: 'Afiches', url: `${SITE}/servicios/`, services, capabilities: services.map(s => s.name) });

console.log(`Ajustes SEO: ${list.length} páginas · 404.html · ai/*.json (${faq?.mainEntity?.length || 0} preguntas)`);
