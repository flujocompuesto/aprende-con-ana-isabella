// Misión del día — la pantalla — Aprende con Ana Isabella
// Los retos los arma js/mision-motor.js con la fecha de hoy. Acá se juegan:
// 4 opciones, si se equivoca prueba otra (suma solo la del primer intento),
// y al final las estrellas, la racha y el chiste del día.
//
// Lo guardado: "aprende:mision" = { "AAAA-MM-DD": estrellas } (la mejor de
// cada día). La racha se calcula de ahí, no se guarda: así el traspaso de
// progreso.html, que junta los objetos, la lleva bien de un aparato a otro.
// No usa "aprende:progreso": la misión no suma a las estrellas de los juegos.

(() => {
  const CLAVE = "aprende:mision";
  const $ = (id) => document.getElementById(id);

  function leer(clave, porDefecto) {
    try {
      const valor = localStorage.getItem(clave);
      const datos = valor === null ? porDefecto : JSON.parse(valor);
      return datos && typeof datos === "object" ? datos : porDefecto;
    } catch {
      return porDefecto;
    }
  }
  function escribir(clave, valor) {
    try {
      localStorage.setItem(clave, JSON.stringify(valor));
    } catch {
      // Sin almacenamiento: la misión se juega igual, pero no se guarda.
    }
  }
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  // La fecha se toma al abrir: si pasa la medianoche jugando, cuenta para el
  // día en que empezó.
  const fecha = Mision.hoy();
  const mision = Mision.delDia(fecha, { tablas: leer("aprende:tablas", {}) });

  let k = 0; // reto actual
  let aciertos = 0;
  let primerIntento = true;
  let falladas = []; // etiquetas de los retos que no acertó al primer intento

  const capi = (el, cara) => {
    el.innerHTML = CapiRival.dibujo(cara, "tranquila");
  };

  function mostrar(pantalla) {
    for (const id of ["pantalla-inicio", "pantalla-reto", "pantalla-fin"]) $(id).hidden = id !== pantalla;
    window.scrollTo(0, 0);
  }

  // ---- Voz del navegador (inglés o portugués) ----

  const hayVoz = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  function hablar({ texto, idioma }) {
    if (!hayVoz || Aprende.silenciado()) return;
    window.speechSynthesis.cancel();
    const voz = window.speechSynthesis.getVoices().find((v) => v.lang && v.lang.toLowerCase().startsWith(idioma));
    const frase = new SpeechSynthesisUtterance(texto);
    frase.lang = voz ? voz.lang : idioma === "pt" ? "pt-BR" : "en-US";
    if (voz) frase.voice = voz;
    frase.rate = 0.9;
    window.speechSynthesis.speak(frase);
  }

  // ---- La semana y la racha ----

  function pintarSemana(el, dias) {
    el.innerHTML = Mision.semana(dias, fecha)
      .map(
        (d) =>
          `<span class="dia-semana${d.hecha ? " hecha" : ""}${d.esHoy ? " hoy" : ""}" title="${d.fecha}">` +
          `<span class="dia-letra">${d.letra}</span><span class="dia-marca">${d.hecha ? "✓" : ""}</span></span>`
      )
      .join("");
  }

  // Estrellas guardadas de un día, entre 0 y 3 (por si el dato vino roto).
  const estrellasDe = (dias, f) => Math.max(0, Math.min(3, Math.floor(Number(dias[f]) || 0)));

  const diasTexto = (n) => `${n} ${n === 1 ? "día" : "días"} seguido${n === 1 ? "" : "s"}`;

  // ---- Inicio ----

  function pintarInicio() {
    const dias = leer(CLAVE, {});
    const yaHecha = Mision.hecha(dias, fecha);
    const racha = Mision.racha(dias, fecha);
    const mejor = Mision.mejorRacha(dias);
    $("saludo-mision").innerHTML = yaHecha
      ? `¡Ya cumpliste la misión de hoy (${Aprende.textoEstrellas(estrellasDe(dias, fecha))})! Puedes repetirla para mejorar tus estrellas. <strong>Mañana hay otra.</strong>`
      : `Hoy tu misión tiene <strong>${mision.retos.length} retos</strong> cortitos de distintos juegos. Si la haces todos los días, tu racha crece. ¡Y al final te cuento el chiste del día!`;
    $("racha-inicio").textContent =
      racha > 0
        ? `🔥 Racha de misiones: ${diasTexto(racha)}${mejor > racha ? ` · Tu récord: ${mejor}` : ""}`
        : mejor > 0
          ? `Empieza una racha nueva hoy · Tu récord: ${mejor} ${mejor === 1 ? "día" : "días"}`
          : "¡Empieza hoy tu racha de misiones!";
    pintarSemana($("semana-inicio"), dias);
    $("lista-retos").innerHTML = mision.retos.map((r) => `<li>${esc(r.etiqueta)}</li>`).join("");
    $("btn-empezar").textContent = yaHecha ? "Repetir la misión" : "¡Empezar la misión!";
    mostrar("pantalla-inicio");
  }

  // ---- Un reto ----

  function dibujo(d) {
    if (d.color) return `<span class="muestra-color grande" style="background:${esc(d.color)}"></span>`;
    if (d.texto) return `<span class="visual-texto grande">${esc(d.texto)}</span>`;
    return `<span class="visual-emoji grande">${esc(d.emoji)}</span>`;
  }

  function versos(r, marcar) {
    const lineas = r.versos.map((linea) => {
      let html = esc(linea);
      if (marcar) for (const e of r.escondida) html = html.replace(esc(e), `<mark>${esc(e)}</mark>`);
      return `<span class="verso">${html}</span>`;
    });
    return `<div class="versos">${lineas.join("")}</div>`;
  }

  function enunciado(r) {
    if (r.tipo === "adivinanza") return versos(r, false);
    if (r.tipo === "ingles") return `${dibujo(r.dibujo)}<p class="pregunta-mision">${esc(r.pregunta)}</p>`;
    if (r.tipo === "portugues") return `<p class="pregunta-mision">${esc(r.pregunta)}</p>`;
    return `<p class="cuenta-mision">${esc(r.pregunta)}</p>`;
  }

  function pintarReto() {
    const r = mision.retos[k];
    primerIntento = true;
    $("contador-mision").textContent = `${k + 1}/${mision.retos.length}`;
    $("aciertos-mision").textContent = `Aciertos: ${aciertos}`;
    $("etiqueta-mision").textContent = r.etiqueta;
    capi($("capi-mision"), "pensando");
    $("enunciado-mision").innerHTML = enunciado(r);
    $("mensaje-mision").textContent = "";
    $("mensaje-mision").className = "mensaje-juego";
    // En portugués se puede escuchar la palabra antes de contestar.
    $("btn-oir").hidden = !(r.tipo === "portugues" && hayVoz);
    $("btn-siguiente").hidden = true;
    $("btn-siguiente").textContent = k === mision.retos.length - 1 ? "Ver cómo te fue →" : "Siguiente →";
    const cont = $("opciones-mision");
    cont.innerHTML = "";
    r.opciones.forEach((texto, i) => {
      const b = document.createElement("button");
      b.className = "opcion";
      b.textContent = texto;
      b.addEventListener("click", () => elegir(b, i));
      cont.appendChild(b);
    });
    mostrar("pantalla-reto");
  }

  function elegir(boton, i) {
    const r = mision.retos[k];
    if (i !== r.correcta) {
      if (primerIntento) falladas.push(r.etiqueta.replace(/^\S+\s/, ""));
      primerIntento = false;
      boton.disabled = true;
      boton.classList.add("incorrecta");
      Aprende.sonido.error();
      Aprende.efecto.sacudir(boton);
      capi($("capi-mision"), "lengua");
      $("mensaje-mision").textContent = "¡Casi! Prueba con otra.";
      $("mensaje-mision").className = "mensaje-juego error";
      return;
    }
    if (primerIntento) aciertos++;
    document.querySelectorAll("#opciones-mision .opcion").forEach((b) => (b.disabled = true));
    boton.classList.add("correcta");
    Aprende.sonido.acierto();
    capi($("capi-mision"), "feliz");
    Aprende.efecto.rebote($("capi-mision"));
    $("aciertos-mision").textContent = `Aciertos: ${aciertos}`;
    if (r.tipo === "adivinanza") {
      // Se marca dónde estaba escondida la respuesta, como en Adivinanzas.
      $("enunciado-mision").innerHTML = `${versos(r, true)}<div class="revelado"><span class="emoji-grande">${esc(r.emoji)}</span></div>`;
    }
    $("mensaje-mision").textContent = `${primerIntento ? "¡Bien! " : ""}${r.despues}`;
    $("mensaje-mision").className = "mensaje-juego exito";
    if (r.voz) {
      $("btn-oir").hidden = !hayVoz;
      hablar(r.voz);
    }
    $("btn-siguiente").hidden = false;
    $("btn-siguiente").focus();
  }

  // ---- Fin ----

  function pintarFin() {
    const estrellas = Mision.estrellas(aciertos, mision.retos.length);
    const dias = leer(CLAVE, {});
    const antes = estrellasDe(dias, fecha);
    if (estrellas > antes) {
      dias[fecha] = estrellas;
      escribir(CLAVE, dias);
    }
    // Para el resumen de papá (no suma a las estrellas de los juegos).
    Aprende.anotarPartida("mision", "dia", estrellas);
    Aprende.anotarFallos("mision", falladas);
    const racha = Mision.racha(dias, fecha);
    const mejor = Mision.mejorRacha(dias);

    $("fin-estrellas").textContent = Aprende.textoEstrellas(estrellas);
    $("fin-resumen").textContent =
      `Acertaste ${aciertos} de ${mision.retos.length} al primer intento.` +
      (antes > 0 && estrellas > antes ? " ¡Mejoraste tus estrellas de hoy!" : "");
    $("fin-racha").textContent =
      `🔥 Racha de misiones: ${diasTexto(racha)}` + (racha >= 2 && racha === mejor ? " · ¡Tu mejor racha!" : "");
    pintarSemana($("semana-fin"), dias);

    // El chiste del día, para reírse al final.
    capi($("capi-chiste"), "pensando");
    $("pregunta-chiste").textContent = mision.chiste.p;
    $("remate-chiste").hidden = true;
    $("btn-revelar").hidden = false;

    const ajedrez = leer("aprende:ajedrez-diario", {});
    $("extra-ajedrez").hidden = ajedrez.dia === fecha;

    mostrar("pantalla-fin");
    if (estrellas >= 2) {
      Aprende.sonido.victoria();
      Aprende.confeti();
    } else {
      Aprende.sonido.acierto();
    }
    Aprende.efecto.rebote(document.querySelector(".mascota-cabecera"));
  }

  function revelarChiste() {
    const c = mision.chiste;
    $("remate-chiste").innerHTML =
      `<p class="remate">${esc(c.r)}</p>` + (c.truco ? `<p class="truco">${esc(c.truco)}</p>` : "");
    $("remate-chiste").hidden = false;
    $("btn-revelar").hidden = true;
    capi($("capi-chiste"), "feliz");
    Aprende.efecto.rebote($("capi-chiste"));
    Aprende.sonido.gracioso();
  }

  // ---- Arranque ----

  function empezar() {
    k = 0;
    aciertos = 0;
    falladas = [];
    pintarReto();
  }

  $("btn-empezar").addEventListener("click", empezar);
  $("btn-otra-vez").addEventListener("click", empezar);
  $("btn-salir").addEventListener("click", pintarInicio);
  $("btn-inicio").addEventListener("click", () => {
    location.href = "../index.html";
  });
  $("btn-oir").addEventListener("click", () => hablar(mision.retos[k].voz));
  $("btn-siguiente").addEventListener("click", () => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    k++;
    if (k < mision.retos.length) pintarReto();
    else pintarFin();
  });
  $("btn-revelar").addEventListener("click", revelarChiste);
  $("pregunta-chiste").addEventListener("click", () => {
    if ($("remate-chiste").hidden) revelarChiste();
  });

  const legible = new Date().toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" });
  $("fecha-mision").textContent = `La de hoy: ${legible}`;
  pintarInicio();
})();
