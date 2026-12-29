# Traducir los casos de éxito de Afiches

`_es.json` es una lista de 145 textos en español (rioplatense) de la sección "Casos de éxito" de afiches.net, una consultora de investigación de mercado y opinión pública.
Para cada idioma que te toque, escribí `<código>.json` en esta misma carpeta: un array JSON con las 145 traducciones **en el mismo orden**, una por línea, en UTF-8. Nada más.

Reglas:
- Traducción fiel y natural, sin agregar, sacar ni resumir. Tono sobrio, sin lenguaje publicitario.
- No usar el carácter `·`.
- Lo que está entre llaves se resalta en color: mantené exactamente un par de llaves alrededor de la palabra o nombre equivalente. `{0}` queda tal cual (es el nombre del medio).
- `[texto](url)`: traducí solo el texto, la url queda igual.
- No traducir nombres de marcas ni organizaciones: Afiches, UADE, Conciencia, Uniendo Metas, Conectados ISP, DEF, TAEDA, Infobae, iProfesional, La Política Online, Ueno Bank, Telefe, YouTube, LinkedIn. Los nombres de personas y países van como se escriben habitualmente en el idioma (con su alfabeto si corresponde). "Universidad Argentina de la Empresa" y "Asociación Conciencia" pueden quedar en español.
- "Francisco" y "León XIV" son los papas: usá la forma habitual del idioma.
- "IA" es inteligencia artificial: usá la sigla habitual del idioma.
- Índices útiles: 2 ("de éxito") es la segunda parte de un título partido en dos renglones: "Casos" (índice 1, también es el ítem del menú) + "de éxito". Si en tu idioma el orden es otro, poné en 1 la primera parte y en 2 la segunda.
- Las cifras y fechas tienen que coincidir exactamente con el original.

Cuando termines tus idiomas, corré `python tools/casos-i18n-check.py <códigos>` desde la raíz del repo y corregí lo que marque.
