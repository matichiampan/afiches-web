# Borrador interactivo Afiches

Vista: http://127.0.0.1:3001/direccion-episto.html

Iniciar desde este proyecto:

```powershell
node tools/preview-clean.cjs --ai
```

Sin `--ai`, el diseño, el ejemplo de dashboard y los formularios locales funcionan, pero la entrevista indica que falta conectar la IA. El servidor escucha únicamente en 127.0.0.1.

## Integración de la demo

- Lee `OPENAI_API_KEY` de la configuración existente de AfiChesManager. Nunca la entrega al navegador ni la imprime. `AFICHES_MANAGER_PATH` permite cambiar la ubicación.
- Reutiliza el prompt base de `src/lib/aiInterviewPrompts.ts` del Manager. No modifica ese proyecto ni sus bases de datos.
- Dos preguntas fijas y una repregunta real. La repregunta y la codificación usan OpenAI (`gpt-4o-mini`; configurable con `AFICHES_DEMO_MODEL`).
- Sesiones en memoria por una hora, tamaño acotado de respuestas, límite de llamadas y protección contra envíos desde otros orígenes. Es un adaptador para esta demo, no el runner completo de encuestas.
- Los temas se muestran solamente si la cita devuelta por IA aparece literalmente en una respuesta del usuario. No se calculan porcentajes sobre una única entrevista.
- El ejemplo de coocurrencias usa seis entrevistas ficticias, señaladas en pantalla. Replica el criterio de entrevistas distintas por par de temas de `public/generador.html`, sin copiar datos de clientes.

## Contactos y estudios

- Catálogo leído de `src/data/reports.js`.
- Los mails y mensajes se guardan en `.local-preview/leads.jsonl`, fuera de la carpeta pública e ignorados por Git. No se mandan mails ni se escriben contactos de prueba en producción.
- Cada estudio exige registro de mail y genera acceso local por cookie HttpOnly. Las rutas directas al PDF del catálogo también exigen ese permiso.
- El flujo productivo de `functions/api/request-report.js` y los componentes React existentes quedan intactos.

## Antes de publicar

Este borrador no fue publicado. Para llevarlo al sitio se necesita integrar los nuevos componentes con la aplicación, conectar el formulario de contacto a su destino definitivo y desplegar la demo en un backend con gestión de secretos, límites de uso y política de conservación apropiados. No publicar este servidor de desarrollo.

## Verificado

- Entrevista real de tres respuestas: repregunta contextual, segunda pregunta, temas con citas y contacto después del resultado.
- Coocurrencias recalculadas al seleccionar cada tema del ejemplo.
- Mails inválidos rechazados; PDF habilitado después del registro; el acceso a un estudio no habilita otro.
- Escritorio, móvil de 390 px, tema oscuro y modal de descarga.

## Versión publicable (SEO / GEO, español e inglés)

`public/direccion-episto.html` es la plantilla bilingüe (sigue con `noindex`). Después de cada cambio:

```powershell
npm run build:landing
```

Genera `public/sitio/`:

- `index.html` (español, `/`), `en/index.html` (inglés, `/en/`), `pt/index.html` (portugués, `/pt/`) y `fr/index.html` (francés, `/fr/`): cada uno con un solo idioma, title, description, canonical, hreflang, Open Graph/Twitter, JSON-LD (Organization, WebSite, WebPage, Person, FAQPage, ItemList de estudios) y los estudios escritos en el HTML.
- Idiomas: español (`/`), inglés (`/en/`), portugués de Brasil (`/pt/`) y francés de Francia (`/fr/`). Cada página tiene su versión en los cuatro, cada una en su dirección. Un script en el `<head>` (`tools/lang-redirect.mjs`) lleva a la persona a la versión que corresponde: primero la que eligió con el selector ES / EN / PT / FR del encabezado (se guarda en el navegador), y si no eligió, el idioma principal del navegador (español → español; portugués → portugués; francés → francés; cualquier otro idioma → inglés). En pantallas de menos de 460 px el selector pasa a ser un menú desplegable. Los buscadores no se redirigen. `hreflang="x-default"` apunta al inglés.
- Dónde viven los textos en portugués y en francés: en la plantilla `public/direccion-episto.html` cada texto lleva `<span class="es">`, `<span class="en">`, `<span class="pt">` y `<span class="fr">`; los scripts usan `t('es','en','pt','fr')`; servicios, informes y preguntas frecuentes tienen un bloque `pt` y uno `fr` en `tools/content/`; los textos de interfaz de las páginas internas están en `tools/content/ui-pt.mjs` y `ui-fr.mjs` (clave = texto en español; el build avisa si falta alguno). El video del entrevistador de IA está en todos los idiomas (ver abajo).
- Textos de las páginas de servicios (`tools/content/services.mjs`): están en el orden y con los nombres de los círculos de la home. `related` define qué servicios se recomiendan al final de cada página ("También te puede servir"), de más a menos cercano; en cada informe, `services` de `studies.mjs` hace lo mismo. Reglas de redacción del equipo: nada de punto medio "·" (usar comas, paréntesis o dos líneas), plazos en días corridos, entregables uno por viñeta y sin formatos de archivo, sin adjetivos de relleno, la IA retoma lo que dijo la persona y "los porqués".
- `robots.txt`, `sitemap.xml`, `llms.txt` y las imágenes para compartir `og-afiches-es.png` / `og-afiches-en.png` / `og-afiches-pt.png` / `og-afiches-fr.png` (se generan desde `tools/og-image.html?lang=es|en|pt|fr`).

Vista local: http://127.0.0.1:3001/sitio/ y http://127.0.0.1:3001/sitio/en/

Al publicar, el contenido de `sitio/` va a la raíz del dominio (los recursos como logos, fotos y CSS ya están en `public/`).

## Idiomas extra (107 idiomas además de los cuatro principales)

- Además de los cuatro idiomas principales, el sitio está en 107 idiomas más (111 en total, uno por cada idioma con video del entrevistador; las variantes regionales solo cambian el video, ver más abajo). El 28/12/2026 se sumaron cantonés de Hong Kong `zh-hk`, kurdo sorani `ckb`, tayiko `tg`, bosnio `bs`, criollo haitiano `ht`, aimara `ay`, galés `cy`, euskera `eu`, irlandés `ga`, guaraní `gn`, islandés `is`, luxemburgués `lb`, lingala `ln`, maorí `mi`, maltés `mt`, chichewa `ny`, quechua `qu`, tigriña `ti`, turcomano `tk` y wolof `wo`, cada uno en `/<código>/` (`/de/`, `/ja/`, `/ar/`, `/zh-tw/`…). Las secciones usan las direcciones del inglés (`/de/services/…`, `/ja/reports/…`). La lista (código, nombre propio, nombre en inglés, locale y si se escribe de derecha a izquierda) está en la tabla de `tools/i18n.mjs`.
- Árabe, hebreo, persa, urdu, pastún, sindhi y kurdo sorani llevan `dir="rtl"`; el chino tradicional usa `lang="zh-TW"` y su globito dice 繁中; el cantonés de Hong Kong usa `lang="zh-HK"` (chino tradicional escrito formal de Hong Kong), su globito dice 粵語 y recibe a los navegadores zh-HK, zh-MO y yue. El sitemap ya no lista las versiones alternativas (con 91 idiomas pesaba ~12 MB): el hreflang de cada idioma queda en el `<head>` de cada página.
- No tienen texto propio en la plantilla: cada uno tiene un diccionario `tools/content/i18n/<idioma>.json` con la forma `{ "texto en inglés": "traducción" }`. El build toma el texto en inglés de cada lugar (spans de la plantilla, `t(...)` de los scripts, servicios, informes, preguntas frecuentes, interfaz) y lo traduce con ese diccionario.
- Al cambiar o sumar un texto en inglés hay que traducirlo en los 107 diccionarios (se puede repartir entre agentes): el build falla y lista lo que falta en `tools/content/i18n/_faltan.json` (con `I18N_ALLOW_MISSING=1` deja el inglés y solo avisa). `tools/content/i18n/_source.json` es la lista completa de textos en inglés y `node tools/check-i18n.mjs <idioma>` revisa un diccionario (faltantes, etiquetas HTML, punto medio).
- Selector: globitos ES EN PT FR y el botón "Otros idiomas", que abre un panel con buscador (por nombre propio, nombre en inglés o código) y la grilla del resto. El texto de ese botón va en el idioma del navegador (si el sitio no lo tiene, en inglés). Si el idioma del navegador es uno de los extra, aparece como quinto globito en vez de estar dentro de "Otros idiomas". En pantallas de menos de 460 px todo va en un solo menú.
- Videos del entrevistador de IA: `public/videos/afiches-ia-<idioma>.mp4` (1280x720, H.264 crf 27, faststart; el video en español es `afiches-ia.mp4`) y la portada `afiches-ia-<idioma>.webp` (1920x1080, calidad 86, sale del cuadro del segundo 5 del video original). Variantes regionales del video (mismo texto de la página, cambia solo el video y la portada): es-mx, es-es, es-419, pt-pt, en-gb, fr-ca, ar-eg, ar-ma, sr-latn y pa-pk. Las elige un script que está justo después del `<video>` en `direccion-episto.html`: usa el país desde donde se conecta la persona (`/cdn-cgi/trace` de Cloudflare, guardado un día en `afiches-cc`) y, si no se sabe, la región del idioma del navegador; si el país no tiene variante queda el video genérico del idioma. México → es-mx, España → es-es, resto de Latinoamérica y EE.UU. → es-419 (Argentina, Uruguay y Paraguay ven el genérico); Portugal y África lusófona → pt-pt; Reino Unido, Irlanda, Australia y Nueva Zelanda → en-gb; Canadá → fr-ca; Egipto → ar-eg; Marruecos, Argelia y Túnez → ar-ma; serbio con navegador en latino o Montenegro → sr-latn; Pakistán o navegador pa-Arab → pa-pk. En local no existe `/cdn-cgi/trace`: para probar un país, `localStorage.setItem("afiches-cc",JSON.stringify({cc:"MX",t:Date.now()}))`. Encima del video va un play grande naranja con anillos (`.play-big`, centrado en la esfera de la portada) además de la pastilla "Mirá cómo funciona 1:24"; los dos se esconden mientras corre el video.
