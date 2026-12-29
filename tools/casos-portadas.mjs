// Fotos de portada de los casos (licencia Unsplash: uso comercial libre, crédito no obligatorio).
// id: página de la foto (https://unsplash.com/photos/<id>).
// fuente: fotos reales de la institución, no son de Unsplash.
// Cada foto está en public/casos/<slug>.jpg y su recorte para compartir (1200x630) en public/casos/og/<slug>.jpg.
// pos: punto de la foto que se conserva al recortar.
export const PORTADAS = {
  'uniendo-metas-2026-asociacion-conciencia': { fuente: 'Asociación Conciencia, conciencia.org/resumen-ejecutivo-uniendo-metas-2026', pos: '50% 60%' },
  'conectados-isp-encuesta-a-clientes': { id: 'JyRTi3LoQnc' },
  'uade-ia-aplicada-a-la-investigacion': { fuente: 'UADE, uade.edu.ar (aula de maestrías)', pos: '50% 55%' },
  'seguridad-en-cuatro-paises': { id: 'ffH_GkINfyY' },
  'venezuela-encuesta-exclusiva-def': { id: '8Pm2WioMBBQ', pos: '50% 70%' },
  'tele-y-plataformas-iprofesional': { id: 'EOQhsfFBhRk' },
  'leon-xiv-encuesta-infobae': { id: 'LngfycTL3oQ' },
  'osrja-entrevistas-con-ia-a-afiliados': { id: 'QxkvMblcaJ0' },
  'paraguay-despues-de-ueno-bank': { id: 'oDyNiheZ41U' },
};
// tarjeta: versión liviana (900 px) para las grillas
export const portadaSrc = (slug, big) => `/casos/${big ? "" : "tarjeta/"}${slug}.jpg`;
