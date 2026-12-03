/* Curso Semilla Nasa · trabajo sin conexión
   Guarda todas las páginas, estilos, fuentes y logos en la primera visita.
   Si cambia algún archivo del sitio, sube el número de VERSION para que los navegadores lo actualicen. */
var VERSION = "curso-semilla-nasa-v4";
var ARCHIVOS = [
  "./",
  "index.html",
  "ruta.html",
  "modulo-1.html",
  "modulo-2.html",
  "modulo-3.html",
  "modulo-4.html",
  "cierre.html",
  "evaluacion.html",
  "referencias.html",
  "actividad-palabras-nasa-yuwe.html",
  "css/estilos.css",
  "js/main.js",
  "css/actividad.css",
  "js/actividad.js",
  "assets/fonts/andika-latin-400-normal.woff2",
  "assets/fonts/andika-latin-700-normal.woff2",
  "assets/fonts/andika-latin-400-italic.woff2",
  "assets/logos/semilla-nasa-logo.png",
  "assets/logos/uniautonoma-del-cauca-logo.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(ARCHIVOS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  // Páginas: primero la red (para ver cambios), si no hay conexión, la copia guardada
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(function (r) {
      var copy = r.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); return r;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (r) { return r || caches.match("index.html"); });
    }));
    return;
  }
  // Estilos, fuentes y logos: primero la copia guardada
  e.respondWith(caches.match(req).then(function (r) {
    return r || fetch(req).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
      return res;
    });
  }));
});
