# Curso Semilla Nasa

Sitio web del curso virtual **«Docentes conectados con el territorio: aprendiendo a utilizar la plataforma Semilla Nasa»** (Uniautónoma del Cauca).

Es un sitio estático: HTML, CSS y un poco de JavaScript, sin librerías externas. Se puede publicar gratis con GitHub Pages y, después de la primera visita, se puede consultar sin conexión.

## Contenido

```
index.html          Inicio: presentación, resultado de aprendizaje, metodología, duración y modalidad
ruta.html           Ruta del curso: módulos, contenidos, horas y semanas
modulo-1.html       Módulo 1. La lengua Nasa Yuwe
modulo-2.html       Módulo 2. Uso pedagógico de las tecnologías (en construcción)
modulo-3.html       Módulo 3. Conocimiento y manejo de Semilla Nasa
modulo-4.html       Módulo 4. Generación de contenido didáctico (en construcción)
cierre.html         Cierre: sustentación y evaluación
evaluacion.html     Distribución de la calificación y condiciones de los cuestionarios
referencias.html    Referencias en formato APA y licencia
actividad-palabras-nasa-yuwe.html   Actividad en clase «Aprendamos palabras en nasa yuwe» (apartado propio del menú)
sw.js               Permite usar el sitio sin conexión (va en la raíz para que cubra todas las páginas)
css/estilos.css     Estilos con la identidad de Semilla Nasa
js/main.js          Botón de imprimir, barra de navegación y modo sin conexión
css/actividad.css   Estilos de la actividad interactiva
js/actividad.js     Juegos de la actividad interactiva (sin librerías)
assets/fonts/       Tipografía Andika (licencia SIL Open Font License)
assets/logos/       Logos de Semilla Nasa y de la Uniautónoma del Cauca
assets/tarjetas/    Ocho tarjetas de Semilla Nasa (copiadas sin cambios de Jondelk/NasaYuweIA)
```

## Publicarlo en GitHub Pages

1. Entre a su repositorio `curso-semilla-nasa` en GitHub (tiene que ser **público** para usar Pages gratis).
2. Descomprima `curso-semilla-nasa.zip` en su computador.
3. En GitHub, toque **Add file → Upload files**.
4. Arrastre **el contenido** de la carpeta (los archivos `.html`, `sw.js`, `README.md` y las carpetas `css`, `js` y `assets`), no la carpeta completa. `index.html` tiene que quedar en la raíz del repositorio.
5. Escriba un mensaje como «Primera versión del sitio» y toque **Commit changes**.
6. Vaya a **Settings → Pages**.
7. En **Build and deployment**, en *Source* elija **Deploy from a branch**; en *Branch* elija **main** y la carpeta **/ (root)**. Toque **Save**.
8. Espere uno o dos minutos y recargue la página de Settings → Pages. Ahí aparece el enlace del sitio, que queda así:

   `https://SU-USUARIO.github.io/curso-semilla-nasa/`

## Cambios frecuentes

**Actividad interactiva.** Las ocho palabras están en el bloque `<script id="palabras">` de `actividad-palabras-nasa-yuwe.html`. Para el modo proyección en el salón, use el botón «Modo proyección»; con un control de presentaciones, Av Pág y Re Pág cambian de parte.

**Agregar el enlace de un video.** En `modulo-1.html` o `modulo-3.html`, busque el texto `Video en preparación` y reemplace ese párrafo completo (`<p class="video-pending">…</p>`) por:

```html
<a class="btn btn-primary" href="PEGUE-AQUÍ-EL-ENLACE" target="_blank" rel="noopener noreferrer"><span>Ver el video</span></a>
```

**Después de cualquier cambio**, abra `sw.js` y suba el número de versión de la primera línea útil (por ejemplo, de `curso-semilla-nasa-v4` a `curso-semilla-nasa-v5`). Así los navegadores que ya guardaron el sitio descargan la versión nueva.

**Módulos 2 y 4.** Hoy muestran los contenidos de la tabla general y el aviso «En construcción». Cuando estén listos en el diseño instruccional, se arman con la misma estructura de los módulos 1 y 3.

## Notas

- Todos los enlaces externos abren en una pestaña nueva.
- Cada página de módulo tiene el botón **Imprimir o guardar en PDF**, que abre los desplegables (guion del video, banco de preguntas y clave) para que salgan completos.
- El modo sin conexión funciona con el sitio publicado en `https://` (GitHub Pages) y no al abrir los archivos con doble clic.
