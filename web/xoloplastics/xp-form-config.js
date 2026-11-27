// Configuración de los formularios del sitio.
// Los mensajes se envían a un script de Google (cuenta de CoreLab) que los guarda en una hoja y los
// manda a xoloplastics@imaginalco.org. Código: build/formulario_google.gs
// enabled:false -> el formulario solo abre el correo del visitante.
window.XP_FORM = {
  enabled: true,
  to: ['xoloplastics@imaginalco.org'],
  // Dirección /exec de la app web de Google Apps Script (ver build/formulario_google.gs). Vacía = FormSubmit.
  endpoint: 'https://script.google.com/macros/s/AKfycbygpams32JjeiEEBQ_Cwt0DxBTQFHYFHaKBnUJPPGs9a5f5Ia9vwS1wU5BZ8njhvCkQ/exec'
};
