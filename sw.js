// Service worker de Aprende con Ana Isabella: deja instalar el sitio como app
// (ícono en la tablet) y jugar sin internet. Lo registra js/comun.js.
//
// Estrategia: PRIMERO LA RED. Con internet siempre se ve lo último que se
// publicó (cada push a main se ve al recargar, como antes) y cada respuesta
// se guarda en el caché. Sin internet, o si la red tarda más de PLAZO_MS, se
// usa la copia guardada.
//
// Al instalarse baja todas las páginas, estilos, scripts e imágenes del sitio
// (ARCHIVOS) y las letras de Google Fonts, así funciona sin internet
// cualquier juego, aunque nunca se haya abierto. Siguen pidiendo internet:
// las banderas (imágenes de flagcdn.com) y el ajedrez en línea (/api/).
//
// Ojo con las direcciones: Cloudflare Pages redirige /juegos/ajedrez.html a
// /juegos/ajedrez (308). Por eso las páginas se guardan con la ruta sin
// ".html" (clave), y una respuesta que llegó por una redirección se guarda
// limpia (limpia): el navegador no acepta una respuesta "redirigida" para
// abrir una página.

const CACHE = "aprende-sitio";
const CACHE_LETRAS = "aprende-letras";
const PLAZO_MS = 4000;
const HOSTS_LETRAS = ["fonts.googleapis.com", "fonts.gstatic.com"];

// VERSION cambia cuando cambia la lista: así el navegador nota que hay un
// sw.js nuevo y lo vuelve a instalar (los archivos se refrescan solos al
// usarlos con internet; la lista solo dice qué se baja de una).
// <generado por herramientas/generar-sw.js: no editar a mano>
const VERSION = "696065e98c";
const LETRAS_CSS = "https://fonts.googleapis.com/css2?family=Andika:wght@400;700&family=Grandstander:wght@500;700;800&display=swap";
const ARCHIVOS = [
  "index.html",
  "progreso.html",
  "resumen.html",
  "juegos/ajedrez.html",
  "juegos/alcancia.html",
  "juegos/aventura-lectura.html",
  "juegos/banderas-del-mundo.html",
  "juegos/chistes.html",
  "juegos/ciencias.html",
  "juegos/cuentos.html",
  "juegos/fracciones-divertidas.html",
  "juegos/geografia.html",
  "juegos/ingles-divertido.html",
  "juegos/memoria-perritos.html",
  "juegos/mision.html",
  "juegos/numeros-magicos.html",
  "juegos/ortografia.html",
  "juegos/portugues.html",
  "juegos/robotica.html",
  "juegos/tablas.html",
  "juegos/tareas.html",
  "juegos/videos.html",
  "lecciones/leccion-01-que-es-programar.html",
  "manifest.webmanifest",
  "css/style.css",
  "js/ajedrez-busqueda.js",
  "js/ajedrez-centro.js",
  "js/ajedrez-duo.js",
  "js/ajedrez-finales.js",
  "js/ajedrez-motor.js",
  "js/ajedrez-problemas.js",
  "js/ajedrez.js",
  "js/alcancia.js",
  "js/banderas.js",
  "js/capi-rival.js",
  "js/chistes-datos.js",
  "js/chistes.js",
  "js/ciencias-datos.js",
  "js/ciencias.js",
  "js/comun.js",
  "js/cuentos-datos.js",
  "js/cuentos.js",
  "js/fracciones.js",
  "js/geografia.js",
  "js/ingles-datos.js",
  "js/ingles.js",
  "js/inicio.js",
  "js/leccion-01.js",
  "js/lectura.js",
  "js/mapa-mundo.js",
  "js/memoria.js",
  "js/mision-motor.js",
  "js/mision.js",
  "js/numeros.js",
  "js/ortografia-datos.js",
  "js/ortografia.js",
  "js/portugues-unidades.js",
  "js/portugues.js",
  "js/progreso.js",
  "js/resumen-motor.js",
  "js/resumen.js",
  "js/robotica-motor.js",
  "js/robotica-niveles.js",
  "js/robotica.js",
  "js/tablas.js",
  "js/tareas-datos.js",
  "js/tareas.js",
  "js/videos-unidades.js",
  "js/videos.js",
  "img/app/icono-192.png",
  "img/app/icono-512.png",
  "img/app/icono-apple.png",
  "img/app/icono.svg",
  "img/capibara-ingeniera.svg",
  "img/capibara.svg",
  "img/iconos/abaco.svg",
  "img/iconos/alcancia.svg",
  "img/iconos/bandera.svg",
  "img/iconos/camara.svg",
  "img/iconos/ciencias.svg",
  "img/iconos/cuento.svg",
  "img/iconos/foco.svg",
  "img/iconos/ingles.svg",
  "img/iconos/libro.svg",
  "img/iconos/mision.svg",
  "img/iconos/mundo.svg",
  "img/iconos/ortografia.svg",
  "img/iconos/peon.svg",
  "img/iconos/perro.svg",
  "img/iconos/pizza.svg",
  "img/iconos/portugues.svg",
  "img/iconos/risa.svg",
  "img/iconos/robot.svg",
  "img/iconos/robotica.svg",
  "img/iconos/tablas.svg",
  "img/iconos/tarea.svg",
  "img/robotica/estrella.svg",
  "img/robotica/roca.svg",
  "img/robotica/rover.svg",
];
// </generado>

const RAIZ = self.registration.scope;

// La llave con la que se guarda cada dirección: sin ?…, sin #…, y las
// páginas sin ".html" (index.html → la raíz).
function clave(direccion) {
  const url = new URL(direccion, RAIZ);
  url.search = "";
  url.hash = "";
  if (url.origin === self.location.origin) {
    url.pathname = url.pathname.replace(/\.html$/, "").replace(/\/index$/, "/");
  }
  return url.href;
}

// Copia una respuesta que vino de una redirección como si fuera directa.
async function limpia(respuesta) {
  if (!respuesta.redirected) return respuesta;
  return new Response(await respuesta.blob(), {
    status: respuesta.status,
    statusText: respuesta.statusText,
    headers: respuesta.headers,
  });
}

// Baja la hoja de Google Fonts y sus letras (solo los alfabetos latinos: el
// español y el portugués no usan otros; el navegador pide solo esos).
async function guardarLetras() {
  if (!LETRAS_CSS) return;
  const cache = await caches.open(CACHE_LETRAS);
  const hoja = await fetch(LETRAS_CSS, { mode: "cors", cache: "no-cache" });
  if (!hoja.ok) return;
  const css = await hoja.clone().text();
  await cache.put(LETRAS_CSS, hoja);
  const letras = [];
  for (const bloque of css.matchAll(/\/\*\s*([a-z-]+)\s*\*\/\s*@font-face\s*{[^}]*}/g)) {
    if (bloque[1] !== "latin" && bloque[1] !== "latin-ext") continue;
    const url = bloque[0].match(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/);
    if (url) letras.push(url[1]);
  }
  await Promise.allSettled(
    letras.map(async (url) => {
      if (await cache.match(url)) return;
      const respuesta = await fetch(url, { mode: "cors" });
      if (respuesta.ok) await cache.put(url, respuesta);
    })
  );
}

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      // Uno por uno: si un archivo falla, los demás igual quedan guardados.
      await Promise.allSettled(
        ARCHIVOS.map(async (archivo) => {
          const url = new URL(archivo, RAIZ).href;
          const respuesta = await fetch(url, { cache: "no-cache" });
          if (respuesta.ok) await cache.put(clave(url), await limpia(respuesta));
        })
      );
      await guardarLetras().catch(() => {});
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    (async () => {
      // Cachés de otro nombre (versiones viejas) y archivos que ya no existen.
      for (const nombre of await caches.keys()) {
        if (nombre !== CACHE && nombre !== CACHE_LETRAS) await caches.delete(nombre);
      }
      const validas = new Set(ARCHIVOS.map((archivo) => clave(archivo)));
      const cache = await caches.open(CACHE);
      for (const pedido of await cache.keys()) {
        if (!validas.has(pedido.url)) await cache.delete(pedido);
      }
      await self.clients.claim();
    })()
  );
});

// Rechaza si la red no contesta en `ms` (para no dejar esperando con wifi malo).
function conPlazo(promesa, ms) {
  let reloj;
  const plazo = new Promise((_, rechazar) => {
    reloj = setTimeout(() => rechazar(new Error("plazo")), ms);
  });
  return Promise.race([promesa, plazo]).finally(() => clearTimeout(reloj));
}

function redPrimero(evento) {
  const pedido = evento.request;
  const llave = clave(pedido.url);
  let guardado = Promise.resolve();
  const red = fetch(pedido).then((respuesta) => {
    // Solo respuestas buenas del propio sitio (no la redirección de .html,
    // que llega como "opaqueredirect": el navegador la sigue y la página de
    // destino es la que se guarda).
    if (respuesta.ok && respuesta.type === "basic") {
      const copia = respuesta.clone();
      guardado = caches.open(CACHE).then(async (cache) => cache.put(llave, await limpia(copia)));
    }
    return respuesta;
  });
  // Que el service worker siga vivo hasta terminar de guardar la copia,
  // aunque ya haya contestado con la del caché.
  evento.waitUntil(red.then(() => guardado).catch(() => {}));

  return (async () => {
    try {
      return await conPlazo(red, PLAZO_MS);
    } catch {
      const cache = await caches.open(CACHE);
      const guardada =
        (await cache.match(llave)) ||
        (pedido.mode === "navigate" ? await cache.match(clave(RAIZ)) : undefined);
      // Sin copia: seguir esperando a la red (o devolver su error).
      return guardada || red;
    }
  })();
}

// Las letras no cambian (cada versión tiene otra dirección): primero el caché.
// ignoreVary porque Google varía la respuesta por encabezados que el
// navegador manda distinto que el service worker.
async function deCacheLetras(pedido) {
  const cache = await caches.open(CACHE_LETRAS);
  const guardada = await cache.match(pedido, { ignoreVary: true });
  if (guardada) return guardada;
  const respuesta = await fetch(pedido);
  if (respuesta.ok || respuesta.type === "opaque") {
    cache.put(pedido, respuesta.clone()).catch(() => {});
  }
  return respuesta;
}

self.addEventListener("fetch", (evento) => {
  const pedido = evento.request;
  if (pedido.method !== "GET") return;
  const url = new URL(pedido.url);
  if (HOSTS_LETRAS.includes(url.hostname)) {
    evento.respondWith(deCacheLetras(pedido));
    return;
  }
  // Las banderas y cualquier otro sitio van directo, sin pasar por acá.
  if (url.origin !== self.location.origin) return;
  // El ajedrez en línea siempre a la red (y nunca se guarda), y este mismo
  // archivo tampoco.
  if (url.pathname.startsWith(new URL("api/", RAIZ).pathname)) return;
  if (url.pathname === new URL("sw.js", RAIZ).pathname) return;
  evento.respondWith(redPrimero(evento));
});
