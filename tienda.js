// Lo escribe .herramientas/generar_sitio.mjs. Manda a la tienda del teléfono que abre la página de una app.
// De la dirección solo se lee c (la campaña: letras, números y guion, hasta 40, y nada que parezca un teléfono).
// Sin c, alguien la escribió o la copió de un PDF: firma-pdf.
(function () {
  var apple = document.getElementById('apple');
  var google = document.getElementById('google');
  var c = new URLSearchParams(location.search).get('c');
  if (c === null) c = 'firma-pdf';
  if (/^[A-Za-z0-9-]{1,40}$/.test(c) && !/\d{7}/.test(c.replace(/-/g, ''))) {
    apple.href = apple.href + '?pt=129677144&ct=' + c + '&mt=8';
    google.href = google.href + '&referrer=utm_source%3D' + c;
  }
  var equipo = navigator.userAgent;
  // El iPad dice que es una Mac; se distingue porque se toca.
  var deApple = /iPhone|iPad|iPod/.test(equipo) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (deApple) location.replace(apple.href);
  else if (/Android/.test(equipo)) location.replace(google.href);
})();
