/* Curso Semilla Nasa · comportamiento mínimo (el sitio funciona también sin JavaScript) */
(function () {
  "use strict";

  // Deja visible en la barra la página actual (útil en celular, donde la barra se desplaza)
  var cur = document.querySelector('.site-nav a[aria-current="page"]');
  if (cur && cur.scrollIntoView) {
    var nav = cur.closest("ul");
    if (nav) nav.scrollLeft = cur.offsetLeft - (nav.clientWidth - cur.clientWidth) / 2;
  }

  // En celular, la línea del proyecto integrador se desplaza hasta la fase actual
  var here = document.querySelector(".tk .here");
  if (here) { var tk = here.parentNode; tk.scrollLeft = here.offsetLeft - tk.offsetLeft - 8; }

  // Imprimir o guardar en PDF: abre los desplegables para que salga todo el contenido
  var opened = [];
  function openAll() {
    document.querySelectorAll("details:not([open])").forEach(function (d) {
      d.setAttribute("open", ""); opened.push(d);
    });
  }
  function restore() { opened.forEach(function (d) { d.removeAttribute("open"); }); opened = []; }
  window.addEventListener("beforeprint", openAll);
  window.addEventListener("afterprint", restore);
  document.querySelectorAll(".js-print").forEach(function (b) {
    b.addEventListener("click", function () { openAll(); window.print(); });
  });
  // Sin JavaScript el botón no hace nada, por eso solo se muestra si este archivo carga
  document.documentElement.classList.add("js");

  // Modo sin conexión: guarda el sitio en el navegador después de la primera visita
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();
