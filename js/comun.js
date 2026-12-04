// Utilidades compartidas por todos los juegos — Aprende con Ana Isabella
// Sonidos, confeti, animaciones de acierto/error y estrellas guardadas en el
// navegador. Se carga antes del script de cada juego.

const Aprende = (() => {
  const CLAVE_PROGRESO = "aprende:progreso";
  // Raíz del sitio, calculada desde la ubicación de este archivo (js/comun.js).
  const RAIZ = new URL("..", document.currentScript.src);
  const CLAVE_SILENCIO = "aprende:silencio";

  // ---- Guardado en el navegador (si no se puede, el juego sigue igual) ----

  function leer(clave, porDefecto) {
    try {
      const valor = localStorage.getItem(clave);
      return valor === null ? porDefecto : JSON.parse(valor);
    } catch {
      return porDefecto;
    }
  }

  function escribir(clave, valor) {
    try {
      localStorage.setItem(clave, JSON.stringify(valor));
    } catch {
      // Navegador privado o sin almacenamiento: simplemente no se guarda.
    }
  }

  // ---- Sonidos sintetizados (Web Audio, sin archivos) ----

  let contexto = null;
  let silencio = leer(CLAVE_SILENCIO, false) === true;

  function audio() {
    if (!contexto) {
      const Contexto = window.AudioContext || window.webkitAudioContext;
      if (!Contexto) return null;
      contexto = new Contexto();
    }
    if (contexto.state === "suspended") contexto.resume();
    return contexto;
  }

  function nota(frecuencia, inicio, duracion, tipo = "sine", volumen = 0.15) {
    const c = audio();
    if (!c) return;
    const t = c.currentTime + inicio;
    const oscilador = c.createOscillator();
    const ganancia = c.createGain();
    oscilador.type = tipo;
    oscilador.frequency.value = frecuencia;
    ganancia.gain.setValueAtTime(0.0001, t);
    ganancia.gain.exponentialRampToValueAtTime(volumen, t + 0.02);
    ganancia.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
    oscilador.connect(ganancia);
    ganancia.connect(c.destination);
    oscilador.start(t);
    oscilador.stop(t + duracion + 0.05);
  }

  // Una nota que se desliza de una frecuencia a otra (para sonidos chistosos).
  function deslizar(desde, hasta, inicio, duracion, tipo = "triangle", volumen = 0.12) {
    const c = audio();
    if (!c) return;
    const t = c.currentTime + inicio;
    const oscilador = c.createOscillator();
    const ganancia = c.createGain();
    oscilador.type = tipo;
    oscilador.frequency.setValueAtTime(desde, t);
    oscilador.frequency.exponentialRampToValueAtTime(hasta, t + duracion);
    ganancia.gain.setValueAtTime(0.0001, t);
    ganancia.gain.exponentialRampToValueAtTime(volumen, t + 0.02);
    ganancia.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
    oscilador.connect(ganancia);
    ganancia.connect(c.destination);
    oscilador.start(t);
    oscilador.stop(t + duracion + 0.05);
  }

  const sonido = {
    // ¡Boing! (sorpresa)
    boing() {
      if (silencio) return;
      deslizar(180, 620, 0, 0.18, "sine", 0.16);
      deslizar(620, 300, 0.18, 0.22, "sine", 0.1);
    },
    // Wah, wah, wah, waaah (la trompeta triste de las caricaturas).
    gracioso() {
      if (silencio) return;
      [392, 370, 349].forEach((f, i) => deslizar(f, f * 0.97, i * 0.28, 0.26, "triangle", 0.11));
      deslizar(330, 290, 0.84, 0.7, "triangle", 0.11);
    },
    acierto() {
      if (silencio) return;
      nota(660, 0, 0.15);
      nota(880, 0.1, 0.25);
    },
    error() {
      if (silencio) return;
      nota(240, 0, 0.22, "triangle", 0.12);
      nota(190, 0.12, 0.3, "triangle", 0.1);
    },
    clic() {
      if (silencio) return;
      nota(560, 0, 0.06, "square", 0.03);
    },
    paso() {
      if (silencio) return;
      nota(440, 0, 0.08, "triangle", 0.06);
    },
    victoria() {
      if (silencio) return;
      [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.12, 0.32));
    },
  };

  // Botón 🔊/🔇 en la esquina del encabezado.
  function ponerBotonSonido() {
    const encabezado = document.querySelector("header.hero");
    if (!encabezado) return;
    const boton = document.createElement("button");
    boton.className = "boton-sonido";
    const pintar = () => {
      boton.textContent = silencio ? "🔇" : "🔊";
      boton.setAttribute("aria-label", silencio ? "Activar sonido" : "Quitar sonido");
    };
    pintar();
    boton.addEventListener("click", () => {
      silencio = !silencio;
      escribir(CLAVE_SILENCIO, silencio);
      // Si se silencia, también se calla la voz que esté hablando.
      if (silencio && window.speechSynthesis) window.speechSynthesis.cancel();
      pintar();
      sonido.clic();
    });
    encabezado.appendChild(boton);
  }

  // Capi, la mascota, en el encabezado de cada juego.
  function ponerMascota() {
    const encabezado = document.querySelector("header.hero");
    if (!encabezado || encabezado.hasAttribute("data-sin-mascota")) return;
    const capi = document.createElement("img");
    capi.className = "mascota-cabecera";
    capi.src = new URL("img/capibara.svg", RAIZ).href;
    capi.alt = "";
    encabezado.prepend(capi);
  }

  // ---- Efectos visuales ----

  const reducirMovimiento = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function confeti(cantidad = 70) {
    if (reducirMovimiento()) return;
    const colores = ["#f0b93b", "#ef8a3c", "#2e7d8c", "#3f9a52", "#d65a46", "#e7889a"];
    const capa = document.createElement("div");
    capa.className = "confeti";
    for (let i = 0; i < cantidad; i++) {
      const pieza = document.createElement("span");
      pieza.style.left = `${Math.random() * 100}%`;
      pieza.style.background = colores[i % colores.length];
      pieza.style.setProperty("--x", `${Math.random() * 240 - 120}px`);
      pieza.style.setProperty("--giro", `${Math.random() * 720 - 360}deg`);
      pieza.style.animationDelay = `${Math.random() * 0.3}s`;
      pieza.style.animationDuration = `${1.6 + Math.random() * 1.2}s`;
      capa.appendChild(pieza);
    }
    document.body.appendChild(capa);
    setTimeout(() => capa.remove(), 3500);
  }

  // Reinicia una animación CSS aunque ya se haya usado en ese elemento.
  function animar(elemento, clase) {
    if (!elemento) return;
    elemento.classList.remove(clase);
    void elemento.offsetWidth;
    elemento.classList.add(clase);
    elemento.addEventListener("animationend", () => elemento.classList.remove(clase), { once: true });
  }

  const efecto = {
    rebote: (elemento) => animar(elemento, "rebote"),
    sacudir: (elemento) => animar(elemento, "sacudir"),
  };

  // ---- Progreso: mejores estrellas por juego y nivel ----

  function progreso() {
    const datos = leer(CLAVE_PROGRESO, {});
    return datos && typeof datos === "object" ? datos : {};
  }

  // Guarda solo si mejora el récord. Devuelve si fue récord nuevo.
  function guardarEstrellas(juego, nivel, estrellas) {
    const datos = progreso();
    const antes = (datos[juego] && datos[juego][nivel]) || 0;
    if (estrellas > antes) {
      datos[juego] = { ...(datos[juego] || {}), [nivel]: estrellas };
      escribir(CLAVE_PROGRESO, datos);
    }
    return estrellas > antes;
  }

  function estrellasDeJuego(juego) {
    const niveles = progreso()[juego] || {};
    return Object.values(niveles).reduce((suma, n) => suma + (Number(n) || 0), 0);
  }

  function totalEstrellas() {
    return Object.keys(progreso()).reduce((suma, juego) => suma + estrellasDeJuego(juego), 0);
  }

  // Estrellas según el porcentaje de aciertos (igual en todos los juegos).
  function estrellasPorAciertos(aciertos, total) {
    const porcentaje = aciertos / total;
    if (porcentaje >= 0.9) return 3;
    if (porcentaje >= 0.6) return 2;
    if (porcentaje >= 0.3) return 1;
    return 0;
  }

  function textoEstrellas(n) {
    return "⭐".repeat(n) + "☆".repeat(3 - n);
  }

  // Niveles con candado: <button data-requiere="dificil"> dentro de un
  // contenedor con data-juego. Se abren al ganar una estrella en ese nivel.
  function actualizarCandados() {
    document.querySelectorAll("[data-juego] [data-requiere]").forEach((boton) => {
      const juego = boton.closest("[data-juego]").dataset.juego;
      const abierto = ((progreso()[juego] || {})[boton.dataset.requiere] || 0) > 0;
      boton.disabled = !abierto;
      boton.classList.toggle("con-candado", !abierto);
      const aviso = boton.querySelector(".candado-nivel");
      if (aviso) aviso.hidden = abierto;
    });
  }

  // ---- Registro de actividad (lo lee el resumen para papá, resumen.html) ----
  // "aprende:actividad" = { "AAAA-MM-DD": { abiertas: { ruta: veces },
  //   juegos: { juego: { partidas, estrellas, bajas, niveles: { nivel:
  //   { partidas, bajas, mejor } }, fallos: { cosa: veces } } } } }
  // Solo las últimas 4 semanas (el código de progreso.html se copia a mano).
  // Todo con la fecha del aparato, nunca UTC. Si algo falla acá, el juego
  // sigue igual: por eso cada entrada va dentro de try/catch.

  const CLAVE_ACTIVIDAD = "aprende:actividad";
  const DIAS_ACTIVIDAD = 28;
  const MAX_FALLOS = 40; // cosas distintas por juego y por día

  const dosCifras = (n) => String(n).padStart(2, "0");
  const fechaLocal = (d = new Date()) => `${d.getFullYear()}-${dosCifras(d.getMonth() + 1)}-${dosCifras(d.getDate())}`;

  function conActividad(cambiar) {
    try {
      const todo = leer(CLAVE_ACTIVIDAD, {});
      const actividad = todo && typeof todo === "object" ? todo : {};
      const hoy = fechaLocal();
      actividad[hoy] = actividad[hoy] && typeof actividad[hoy] === "object" ? actividad[hoy] : {};
      cambiar(actividad[hoy]);
      const limite = new Date();
      limite.setDate(limite.getDate() - (DIAS_ACTIVIDAD - 1));
      const desde = fechaLocal(limite);
      for (const dia of Object.keys(actividad)) if (dia < desde) delete actividad[dia];
      escribir(CLAVE_ACTIVIDAD, actividad);
    } catch {
      // El registro es un extra: nunca debe romper un juego.
    }
  }

  function registroDe(dia, juego) {
    dia.juegos = dia.juegos || {};
    const r = (dia.juegos[juego] = dia.juegos[juego] || {});
    for (const k of ["partidas", "estrellas", "bajas"]) r[k] = Number(r[k]) || 0;
    r.niveles = r.niveles || {};
    r.fallos = r.fallos || {};
    return r;
  }

  // Una partida terminada (lo llama finDePartida; la Misión lo llama sola).
  // "bajas" = partidas de 1 estrella o menos: es lo que dice "le cuesta".
  function anotarPartida(juego, nivel, estrellas) {
    conActividad((dia) => {
      const r = registroDe(dia, juego);
      const baja = estrellas <= 1 ? 1 : 0;
      r.partidas++;
      r.estrellas += estrellas;
      r.bajas += baja;
      const n = (r.niveles[nivel] = r.niveles[nivel] || {});
      n.partidas = (Number(n.partidas) || 0) + 1;
      n.bajas = (Number(n.bajas) || 0) + baja;
      n.mejor = Math.max(Number(n.mejor) || 0, estrellas);
    });
  }

  // Lo que se equivocó (una multiplicación, una palabra, una regla…), con
  // un nombre corto que se entiende solo: "7 × 8", "rabbit", "b o v".
  function anotarFallos(juego, cosas) {
    const lista = (cosas || []).map(String).filter(Boolean);
    if (!lista.length) return;
    conActividad((dia) => {
      const r = registroDe(dia, juego);
      for (const cosa of lista) {
        if (!(cosa in r.fallos) && Object.keys(r.fallos).length >= MAX_FALLOS) continue;
        r.fallos[cosa] = (Number(r.fallos[cosa]) || 0) + 1;
      }
    });
  }

  // Cierre común de una partida: guarda, celebra y avisa si hubo récord.
  function finDePartida(juego, nivel, estrellas) {
    anotarPartida(juego, nivel, estrellas);
    const record = guardarEstrellas(juego, nivel, estrellas);
    if (estrellas >= 2) {
      sonido.victoria();
      confeti();
    } else {
      sonido.acierto();
    }
    // Capi salta de alegría.
    animar(document.querySelector(".mascota-cabecera"), "rebote");
    const aviso = document.getElementById("fin-record");
    if (aviso) {
      aviso.hidden = !record;
      aviso.textContent = "🏅 ¡Nuevo récord en este nivel!";
    }
    actualizarCandados();
    return record;
  }

  // ---- Lo último que abrió (para «Sigue donde te quedaste» del inicio) ----

  const CLAVE_RECIENTES = "aprende:recientes";
  const MAX_RECIENTES = 8;

  // Ruta de una página relativa a la raíz del sitio, sin ".html": en
  // producción Cloudflare quita la extensión (juegos/ajedrez.html →
  // /juegos/ajedrez) y en local no, así que las dos se comparan igual.
  function ruta(direccion) {
    const url = new URL(direccion, location.href);
    let r = url.pathname.startsWith(RAIZ.pathname) ? url.pathname.slice(RAIZ.pathname.length) : url.pathname;
    r = r.replace(/\.html$/, "").replace(/(^|\/)index$/, "$1");
    return r;
  }

  // Cada página de juego anota cuándo se abrió (solo juegos y lecciones;
  // el inicio y el progreso no cuentan). Es un objeto { ruta: fecha }.
  function anotarVisita() {
    const r = ruta(location.href);
    if (!/^(juegos|lecciones)\//.test(r)) return;
    const recientes = leer(CLAVE_RECIENTES, {});
    const lista = recientes && typeof recientes === "object" ? recientes : {};
    lista[r] = Date.now();
    const ultimas = Object.entries(lista)
      .sort((a, b) => b[1] - a[1])
      .slice(0, MAX_RECIENTES);
    escribir(CLAVE_RECIENTES, Object.fromEntries(ultimas));
    // Las páginas abiertas del día (así cuentan también los chistes o un
    // cuento que no terminó).
    conActividad((dia) => {
      dia.abiertas = dia.abiertas || {};
      dia.abiertas[r] = (Number(dia.abiertas[r]) || 0) + 1;
    });
  }

  // Rutas abiertas, de la más nueva a la más vieja.
  function recientes() {
    const lista = leer(CLAVE_RECIENTES, {});
    if (!lista || typeof lista !== "object") return [];
    return Object.entries(lista)
      .sort((a, b) => b[1] - a[1])
      .map(([r]) => r);
  }

  // ---- App instalable y sin internet (sw.js) ----
  // Solo en http(s): abriendo los archivos directo (file://) no hay service
  // worker y todo sigue funcionando igual.
  function registrarApp() {
    if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;
    window.addEventListener("load", () => {
      navigator.serviceWorker.register(new URL("sw.js", RAIZ).href).catch(() => {});
    });
  }
  registrarApp();

  const alCargar = () => {
    ponerMascota();
    ponerBotonSonido();
    actualizarCandados();
    anotarVisita();
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", alCargar);
  } else {
    alCargar();
  }

  return {
    silenciado: () => silencio,
    sonido,
    efecto,
    confeti,
    progreso,
    guardarEstrellas,
    estrellasDeJuego,
    totalEstrellas,
    estrellasPorAciertos,
    textoEstrellas,
    finDePartida,
    actualizarCandados,
    ruta,
    recientes,
    anotarPartida,
    anotarFallos,
    fechaLocal,
  };
})();
