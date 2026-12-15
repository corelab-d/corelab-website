/* =========================================================
   CIMAC · Configuración de envío de leads (landings)
   Edita SOLO este archivo para conectar el CRM y el correo.
   ========================================================= */
window.CIMAC_LP = {
  // 1) CRM (destino principal). Pega aquí el endpoint/webhook del CRM.
  //    Mientras esté vacío, los leads llegan solo por correo (punto 2).
  crm: {
    endpoint: '',            // ej. 'https://api.tu-crm.com/webhooks/leads'
    format: 'json',          // 'json' (application/json) o 'form' (x-www-form-urlencoded)
    headers: {}              // ej. { 'X-Api-Key': '...' } — solo si el CRM lo permite desde el navegador
  },

  // 2) Envío por correo (ACTIVO desde 2026-12-15, a petición de Omar). Usa FormSubmit;
  //    el primer envío manda un correo de activación a `to` que hay que confirmar.
  //    Sin CRM, el correo es el destino principal: si falla, la persona ve el error.
  emailCopy: {
    enabled: true,
    to: 'leads.corelab@gmail.com',
    cc: 'rjennifer@cimaccarterainmobiliaria.com'
  },

  whatsapp: 'https://wa.link/ek17t0',
  telefono: '5597243090'
};
