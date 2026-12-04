// Página de inicio — «Sigue donde te quedaste», las estrellas ganadas en
// cada juego y el total.

// «Sigue donde te quedaste»: copias de las tarjetas de los últimos juegos que
// abrió en este aparato (lo anota js/comun.js al abrir cada juego). Va antes
// de pintar el progreso para que las copias también lo muestren. Mis tareas
// no entra: ya está arriba de todo.
(() => {
  const seccion = document.getElementById("sigue");
  if (!seccion) return;
  const MOSTRAR = 3;
  const porRuta = new Map();
  document.querySelectorAll(".materia:not(.sigue) .juego-card[data-juego]").forEach((tarjeta) => {
    if (tarjeta.dataset.juego === "tareas") return;
    porRuta.set(Aprende.ruta(tarjeta.getAttribute("href")), tarjeta);
  });
  const elegidas = Aprende.recientes()
    .map((r) => porRuta.get(r))
    .filter(Boolean)
    .slice(0, MOSTRAR);
  if (elegidas.length === 0) return;
  const hub = seccion.querySelector(".juegos-hub");
  elegidas.forEach((tarjeta) => {
    const copia = tarjeta.cloneNode(true);
    const boton = copia.querySelector(".jugar");
    if (boton) boton.textContent = "Seguir →";
    hub.appendChild(copia);
  });
  seccion.hidden = false;
})();

document.querySelectorAll(".juego-card[data-juego]").forEach((tarjeta) => {
  const ganadas = Aprende.estrellasDeJuego(tarjeta.dataset.juego);
  const maximo = Number(tarjeta.dataset.max);
  const etiqueta = tarjeta.querySelector(".progreso-card");
  if (!etiqueta) return;
  if (ganadas === 0) {
    etiqueta.textContent = "¡Nuevo!";
  } else if (ganadas >= maximo) {
    etiqueta.textContent = `🏆 ⭐ ${ganadas} / ${maximo} ¡Completo!`;
  } else {
    etiqueta.textContent = `⭐ ${ganadas} / ${maximo}`;
  }
});

const total = Aprende.totalEstrellas();
const totalEl = document.getElementById("total-estrellas");
if (totalEl && total > 0) {
  totalEl.hidden = false;
  totalEl.textContent = `⭐ Tienes ${total} ${total === 1 ? "estrella" : "estrellas"}`;
}

// Racha del problema del día de ajedrez (la guarda js/ajedrez.js): sigue
// viva si lo resolvió hoy o ayer. Puede haber dos tarjetas de ajedrez (la de
// su materia y la de «Sigue donde te quedaste»): se pinta en las dos.
(() => {
  const etiquetas = document.querySelectorAll('.juego-card[data-juego="ajedrez"] .progreso-card');
  if (etiquetas.length === 0) return;
  let diario = {};
  try {
    diario = JSON.parse(localStorage.getItem("aprende:ajedrez-diario")) || {};
  } catch {
    return;
  }
  const fecha = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const hoy = new Date();
  const ayer = new Date();
  ayer.setDate(ayer.getDate() - 1);
  const racha = diario.dia === fecha(hoy) || diario.dia === fecha(ayer) ? diario.racha || 0 : 0;
  etiquetas.forEach((etiqueta) => {
    if (racha > 0) etiqueta.textContent += ` · 🔥 ${racha}`;
    if (diario.dia !== fecha(hoy)) etiqueta.textContent += " · 🧩 ¡Problema del día!";
  });
})();

// «Pon a Capi en la pantalla de inicio»: instalar el sitio como app (sw.js +
// manifest.webmanifest). Chrome y Android avisan que se puede con el evento
// beforeinstallprompt y abren su ventana de instalar; el iPad y el iPhone no
// tienen botón, así que se muestran los pasos de Safari. Ya instalada (o en
// un navegador que no puede), no se muestra nada.
(() => {
  const caja = document.getElementById("instalar");
  const boton = document.getElementById("btn-instalar");
  const pasos = document.getElementById("instalar-pasos");
  if (!caja || !boton) return;
  const instalada =
    (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  if (instalada) return;
  // El iPad nuevo dice ser una Mac («Macintosh»): se reconoce porque tiene
  // pantalla táctil (las Mac no).
  const ua = navigator.userAgent;
  const esApple = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  let pedido = null;

  window.addEventListener("beforeinstallprompt", (evento) => {
    evento.preventDefault();
    pedido = evento;
    caja.hidden = false;
  });
  window.addEventListener("appinstalled", () => {
    caja.hidden = true;
  });
  if (esApple) caja.hidden = false;

  boton.addEventListener("click", async () => {
    if (pedido) {
      pedido.prompt();
      const { outcome } = await pedido.userChoice;
      if (outcome === "accepted") caja.hidden = true;
      pedido = null;
    } else if (pasos) {
      pasos.hidden = !pasos.hidden;
    }
  });
})();

// Tarjeta de la Misión del día: si ya la hizo hoy y cuántos días seguidos
// lleva (la cuenta la hace js/mision-motor.js con "aprende:mision").
(() => {
  const tarjeta = document.getElementById("tarjeta-mision");
  if (!tarjeta || typeof Mision === "undefined") return;
  let dias = {};
  try {
    dias = JSON.parse(localStorage.getItem("aprende:mision")) || {};
  } catch {
    dias = {};
  }
  const hoy = Mision.hoy();
  const racha = Mision.racha(dias, hoy);
  const seguidos = `🔥 ${racha} ${racha === 1 ? "día" : "días"} seguido${racha === 1 ? "" : "s"}`;
  const etiqueta = tarjeta.querySelector(".progreso-card");
  const boton = tarjeta.querySelector(".jugar");
  if (Mision.hecha(dias, hoy)) {
    const estrellas = Math.max(1, Math.min(3, Math.floor(Number(dias[hoy]) || 0)));
    etiqueta.textContent = `✅ ¡Cumplida! ${"⭐".repeat(estrellas)} · ${seguidos}`;
    boton.textContent = "Repetir →";
  } else if (racha > 0) {
    etiqueta.textContent = `${seguidos} · ¡Te falta la de hoy!`;
  } else {
    etiqueta.textContent = "¡Empieza hoy tu racha!";
  }
})();
