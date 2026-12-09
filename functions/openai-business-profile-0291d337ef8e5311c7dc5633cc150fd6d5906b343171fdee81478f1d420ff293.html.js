// Verificación del perfil de empresa de OpenAI (ChatGPT).
// Se sirve desde una función para que la dirección termine en .html sin la redirección
// automática de Cloudflare Pages (que saca el .html). no-transform evita que Cloudflare le inyecte el script de
// Web Analytics: OpenAI exige el contenido idéntico al archivo. El contenido es el archivo que dio OpenAI, sin cambios.
const BODY = "<!doctype html>\n<html><head><meta charset=\"utf-8\"><title>Business profile verification</title></head><body>openai-business-profile-html-file-v1:0291d337ef8e5311c7dc5633cc150fd6d5906b343171fdee81478f1d420ff293:2DQ-nffZyVPG6_21qbM1OSF3JtxUQG2wyg9Px6yHHVE</body></html>\n";

export function onRequestGet() {
  return new Response(BODY, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache, no-transform' } });
}
