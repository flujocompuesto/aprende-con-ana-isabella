// Ciencias naturales — Aprende con Ana Isabella
// 5 temas (sin candado, en cualquier orden). Cada partida: 8 retos del tema,
// de cuatro tipos: pregunta, verdadero o falso, clasificar (una cosa por vez
// a su grupo) y ordenar (tocar los pasos en orden). Si se equivoca, prueba
// de nuevo; suma el reto que sale sin ningún error. Después de cada uno, un
// «¿Sabías que…?». Los datos están en js/ciencias-datos.js.

(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  const ETIQUETAS = {
    quiz: "🔬 Pregunta",
    vf: "¿Verdadero o falso?",
    clasifica: "📦 Clasifica",
    ordena: "🔢 Ordena",
  };

  let tema = null;
  let ronda = [];
  let k = 0;
  let aciertos = 0;
  let errores = 0; // errores en el reto actual
  let falladas = [];
  // Avance dentro de clasifica y ordena.
  let paso = 0;
  let orden = [];
  let cosas = []; // clasifica: las cosas en el orden en que salen

  function mezclar(lista) {
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
  }

  function mostrar(id) {
    for (const p of ["pantalla-temas", "pantalla-juego", "pantalla-fin"]) $(p).hidden = p !== id;
    window.scrollTo(0, 0);
  }

  // 3 estrellas permiten un error (como la Misión y las Adivinanzas).
  function estrellas() {
    const fallos = ronda.length - aciertos;
    if (fallos <= 1) return 3;
    if (fallos <= 3) return 2;
    if (fallos <= 6) return 1;
    return 0;
  }

  // ---- Temas ----

  function pintarTemas() {
    const guardado = Aprende.progreso().ciencias || {};
    $("temas-ciencias").innerHTML = Object.entries(TEMAS_CIENCIAS)
      .map(
        ([id, t]) => `
        <button class="tema-ciencias ${esc(t.color)}" data-tema="${esc(id)}">
          <span class="icono-tema" aria-hidden="true">${esc(t.icono)}</span>
          <span class="nombre">${esc(t.nombre)}</span>
          <span class="detalle">${esc(t.detalle)}</span>
          <span class="estrellas-tema">${Aprende.textoEstrellas(Number(guardado[id]) || 0)}</span>
        </button>`
      )
      .join("");
    document.querySelectorAll("[data-tema]").forEach((b) => b.addEventListener("click", () => empezar(b.dataset.tema)));
    mostrar("pantalla-temas");
  }

  // ---- Un reto ----

  function mensaje(texto, tipo = "") {
    $("mensaje-ciencias").textContent = texto;
    $("mensaje-ciencias").className = "mensaje-juego " + tipo;
  }

  function fallo(boton) {
    errores++;
    Aprende.sonido.error();
    if (boton) Aprende.efecto.sacudir(boton);
    mensaje("¡Casi! Prueba otra vez.", "error");
  }

  function botones(textos, alElegir, clase = "opcion") {
    const cont = document.createElement("div");
    cont.className = "opciones";
    for (const texto of textos) {
      const b = document.createElement("button");
      b.className = clase;
      b.textContent = texto;
      b.addEventListener("click", () => alElegir(b, texto));
      cont.appendChild(b);
    }
    return cont;
  }

  function pintar() {
    const r = ronda[k];
    errores = 0;
    paso = 0;
    orden = [];
    $("contador").textContent = `${k + 1}/${ronda.length}`;
    $("aciertos").textContent = `Aciertos: ${aciertos}`;
    $("etiqueta-ciencias").textContent = ETIQUETAS[r.tipo];
    $("pregunta-ciencias").textContent = r.pregunta;
    $("dato-ciencias").hidden = true;
    $("btn-siguiente").hidden = true;
    $("btn-siguiente").textContent = k === ronda.length - 1 ? "Ver cómo te fue →" : "Siguiente →";
    mensaje("");
    const zona = $("zona-reto");
    zona.innerHTML = "";

    if (r.tipo === "quiz") {
      zona.appendChild(
        botones(mezclar(r.opciones), (b, texto) => {
          if (texto !== r.opciones[0]) {
            b.disabled = true;
            b.classList.add("incorrecta");
            return fallo(b);
          }
          b.classList.add("correcta");
          listo();
        })
      );
    } else if (r.tipo === "vf") {
      const cont = botones(["Verdadero", "Falso"], (b, texto) => {
        if ((texto === "Verdadero") !== r.verdad) {
          b.disabled = true;
          b.classList.add("incorrecta");
          return fallo(b);
        }
        b.classList.add("correcta");
        listo();
      });
      cont.classList.add("opciones-vf");
      zona.appendChild(cont);
    } else if (r.tipo === "clasifica") {
      cosas = mezclar(r.items);
      zona.innerHTML = `<p id="cosa-clasifica" class="cosa-clasifica"></p>`;
      const cont = botones(r.grupos, (b, grupo) => {
        const [cosa, correcto] = cosas[paso];
        if (grupo !== correcto) {
          b.classList.add("incorrecta");
          setTimeout(() => b.classList.remove("incorrecta"), 500);
          return fallo(b);
        }
        Aprende.sonido.clic();
        b.querySelector(".chips-grupo").insertAdjacentHTML("beforeend", `<span>${esc(cosa)}</span>`);
        paso++;
        mensaje("");
        if (paso < cosas.length) pintarCosa();
        else {
          $("cosa-clasifica").hidden = true;
          listo();
        }
      });
      cont.querySelectorAll(".opcion").forEach((b) => {
        b.insertAdjacentHTML("beforeend", `<span class="chips-grupo"></span>`);
      });
      zona.appendChild(cont);
      pintarCosa();
    } else if (r.tipo === "ordena") {
      zona.innerHTML = `<ol id="orden-elegido" class="orden-elegido"></ol>`;
      const cont = botones(mezclar(r.pasos), (b, texto) => {
        if (texto !== r.pasos[orden.length]) return fallo(b);
        Aprende.sonido.clic();
        orden.push(texto);
        $("orden-elegido").insertAdjacentHTML("beforeend", `<li>${esc(texto)}</li>`);
        b.remove();
        mensaje("");
        if (orden.length === r.pasos.length) listo();
      });
      zona.appendChild(cont);
    }
    mostrar("pantalla-juego");
  }

  // En clasifica: la cosa que toca ahora (con su número).
  function pintarCosa() {
    $("cosa-clasifica").innerHTML = `<span class="cuenta">${paso + 1} de ${cosas.length}</span>${esc(cosas[paso][0])}`;
  }

  function listo() {
    const r = ronda[k];
    const bien = errores === 0;
    if (bien) aciertos++;
    else falladas.push(r);
    document.querySelectorAll("#zona-reto .opcion").forEach((b) => (b.disabled = true));
    Aprende.sonido.acierto();
    $("aciertos").textContent = `Aciertos: ${aciertos}`;
    mensaje(bien ? "¡Excelente, sin errores!" : "¡Lo lograste!", "exito");
    $("dato-ciencias").textContent = `💡 ¿Sabías que…? ${r.dato}`;
    $("dato-ciencias").hidden = false;
    $("btn-siguiente").hidden = false;
  }

  function terminar() {
    const n = estrellas();
    $("fin-estrellas").textContent = Aprende.textoEstrellas(n);
    $("fin-felicitacion").textContent =
      n === 3 ? "¡Eres toda una científica!" : n === 2 ? "¡Muy bien!" : "¡Buen intento! Cada vez sabes más.";
    $("fin-resumen").textContent = `${TEMAS_CIENCIAS[tema].nombre}: ${aciertos} de ${ronda.length} sin errores.`;
    mostrar("pantalla-fin");
    Aprende.finDePartida("ciencias", tema, n);
    Aprende.anotarFallos(
      "ciencias",
      falladas.map((r) => `${TEMAS_CIENCIAS[r.tema].nombre}: ${r.pregunta.length > 60 ? r.pregunta.slice(0, 57) + "…" : r.pregunta}`)
    );
  }

  function empezar(id) {
    tema = id;
    ronda = mezclar(RETOS_CIENCIAS.filter((r) => r.tema === id)).slice(0, POR_PARTIDA_CIENCIAS);
    k = 0;
    aciertos = 0;
    falladas = [];
    pintar();
  }

  $("btn-siguiente").addEventListener("click", () => {
    k++;
    if (k < ronda.length) pintar();
    else terminar();
  });
  $("btn-salir").addEventListener("click", pintarTemas);
  $("btn-otra-vez").addEventListener("click", () => empezar(tema));
  $("btn-temas").addEventListener("click", pintarTemas);
  pintarTemas();
})();
