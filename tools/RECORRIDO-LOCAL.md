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

## Idiomas extra (alemán, italiano, neerlandés, polaco, japonés, coreano y chino)

- Además de los cuatro idiomas principales, el sitio está en `de`, `it`, `nl`, `pl`, `ja`, `ko` y `zh` (chino simplificado), en `/de/`, `/it/`, etc. Las secciones usan las direcciones del inglés (`/de/services/…`, `/ja/reports/…`). La lista y los nombres están en `tools/i18n.mjs`.
- No tienen texto propio en la plantilla: cada uno tiene un diccionario `tools/content/i18n/<idioma>.json` con la forma `{ "texto en inglés": "traducción" }`. El build toma el texto en inglés de cada lugar (spans de la plantilla, `t(...)` de los scripts, servicios, informes, preguntas frecuentes, interfaz) y lo traduce con ese diccionario.
- Al cambiar o sumar un texto en inglés hay que traducirlo en los siete diccionarios: el build falla y lista lo que falta en `tools/content/i18n/_faltan.json` (con `I18N_ALLOW_MISSING=1` deja el inglés y solo avisa). `tools/content/i18n/_source.json` es la lista completa de textos en inglés y `node tools/check-i18n.mjs <idioma>` revisa un diccionario (faltantes, etiquetas HTML, punto medio).
- Selector: globitos ES EN PT FR y el botón "Otros idiomas" con el resto. El texto de ese botón va en el idioma del navegador (si el sitio no lo tiene, en inglés). Si el idioma del navegador es uno de los extra, aparece como quinto globito en vez de estar dentro de "Otros idiomas". En pantallas de menos de 460 px todo va en un solo menú.
- Videos del entrevistador de IA: `public/videos/afiches-ia-<idioma>.mp4` y `.jpg` (el video en español es `afiches-ia.mp4`), 1280x720.
