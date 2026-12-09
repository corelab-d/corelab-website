/* =========================================================
   CIMAC · Configuración de envío de leads (landings)
   Edita SOLO este archivo para conectar el CRM y el correo.
   ========================================================= */
window.CIMAC_LP = {
  // 1) CRM (destino principal). Pega aquí el endpoint/webhook del CRM.
  //    Mientras esté vacío, el formulario NO envía nada: solo lo registra en consola
  //    y lleva a la página de gracias (modo vista previa).
  crm: {
    endpoint: '',            // ej. 'https://api.tu-crm.com/webhooks/leads'
    format: 'json',          // 'json' (application/json) o 'form' (x-www-form-urlencoded)
    headers: {}              // ej. { 'X-Api-Key': '...' } — solo si el CRM lo permite desde el navegador
  },

  // 2) Copia por correo (DESACTIVADA por ahora, a petición de Omar).
  //    Para activarla: enabled:true y el correo destino. Usa FormSubmit;
  //    el primer envío manda un correo de activación que hay que confirmar una vez.
  emailCopy: {
    enabled: false,
    to: '',                  // ej. 'leads@cimaccarterainmobiliaria.com'
    cc: ''
  },

  whatsapp: 'https://wa.link/ek17t0',
  telefono: '5597243090'
};
