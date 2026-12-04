// Ortografía — Aprende con Ana Isabella
// 3 niveles con candado (b, v, h y mayúsculas → g, j, ll, y, c, s, z →
// tildes). Cada partida: 10 ejercicios del nivel, sin que se amontonen los de
// una misma regla. Si se equivoca, prueba otra; suma la del primer intento.
// Después de contestar se muestra el truco de la regla. Los datos están en
// js/ortografia-datos.js (revisados con herramientas/probar-ortografia.js).

(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const MAX_POR_REGLA = 3;

  let nivel = null;
  let ronda = [];
  let k = 0;
  let aciertos = 0;
  let primerIntento = true;
  let falladas = []; // ejercicios que no salieron al primer intento

  function mezclar(lista) {
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
  }

  function mostrar(id) {
    for (const p of ["pantalla-niveles", "pantalla-juego", "pantalla-fin"]) $(p).hidden = p !== id;
    window.scrollTo(0, 0);
  }

  // 10 del nivel, como mucho 3 de la misma regla (que se mezclen).
  function armarRonda() {
    const porRegla = {};
    const salida = [];
    for (const ej of mezclar(EJERCICIOS_ORTO.filter((x) => x.nivel === nivel))) {
      if ((porRegla[ej.regla] || 0) >= MAX_POR_REGLA) continue;
      porRegla[ej.regla] = (porRegla[ej.regla] || 0) + 1;
      salida.push(ej);
      if (salida.length === POR_PARTIDA_ORTO) break;
    }
    return salida;
  }

  // Lo que dice la etiqueta ANTES de contestar: la pregunta, no la regla
  // (si dijera «m antes de b», ya le estaría dando la respuesta).
  function etiqueta(ej) {
    if (ej.tipo === "hueco") {
      const l = ej.letras;
      return l.length === 2 ? `¿${l[0]} o ${l[1]}?` : `¿${l.slice(0, -1).join(", ")} o ${l[l.length - 1]}?`;
    }
    if (ej.acento) return "¿Dónde va la tilde?";
    if (ej.regla === "h") return "¿Con h o sin h?";
    return "¿Cuál está bien escrita?";
  }

  function palabraConHueco(ej, letra) {
    const [antes, despues] = ej.hueco.split("_");
    const centro = letra
      ? `<span class="hueco-letra lleno">${esc(letra)}</span>`
      : `<span class="hueco-letra">?</span>`;
    return `<p class="palabra-hueco">${esc(antes)}${centro}${esc(despues)}</p>`;
  }

  function pintar() {
    const ej = ronda[k];
    primerIntento = true;
    $("contador").textContent = `${k + 1}/${ronda.length}`;
    $("aciertos").textContent = `Aciertos: ${aciertos}`;
    $("etiqueta-regla").textContent = etiqueta(ej);
    $("pista-orto").textContent = ej.pista;
    $("enunciado-orto").innerHTML = ej.tipo === "hueco" ? palabraConHueco(ej) : "";
    $("enunciado-orto").hidden = ej.tipo !== "hueco";
    $("mensaje-orto").textContent = "";
    $("mensaje-orto").className = "mensaje-juego";
    $("truco-regla").hidden = true;
    $("btn-siguiente").hidden = true;
    $("btn-siguiente").textContent = k === ronda.length - 1 ? "Ver cómo te fue →" : "Siguiente →";

    const cont = $("opciones-orto");
    cont.innerHTML = "";
    cont.classList.toggle("opciones-letras", ej.tipo === "hueco");
    const opciones = mezclar(ej.tipo === "hueco" ? ej.letras : ej.opciones);
    for (const texto of opciones) {
      const b = document.createElement("button");
      b.className = ej.tipo === "hueco" ? "opcion opcion-letra" : "opcion";
      b.textContent = texto;
      b.addEventListener("click", () => elegir(b, texto));
      cont.appendChild(b);
    }
    mostrar("pantalla-juego");
  }

  function elegir(boton, texto) {
    const ej = ronda[k];
    const bien = ej.tipo === "hueco" ? ej.hueco.replace("_", texto) === ej.palabra : texto === ej.palabra;
    if (!bien) {
      if (primerIntento) falladas.push(ej);
      primerIntento = false;
      boton.disabled = true;
      boton.classList.add("incorrecta");
      Aprende.sonido.error();
      Aprende.efecto.sacudir(boton);
      $("mensaje-orto").textContent = "¡Casi! Prueba con otra.";
      $("mensaje-orto").className = "mensaje-juego error";
      return;
    }
    if (primerIntento) aciertos++;
    document.querySelectorAll("#opciones-orto .opcion").forEach((b) => (b.disabled = true));
    boton.classList.add("correcta");
    Aprende.sonido.acierto();
    $("aciertos").textContent = `Aciertos: ${aciertos}`;
    if (ej.tipo === "hueco") $("enunciado-orto").innerHTML = palabraConHueco(ej, texto);
    $("mensaje-orto").textContent = primerIntento ? `¡Bien! Se escribe «${ej.palabra}».` : `Eso es: «${ej.palabra}».`;
    $("mensaje-orto").className = "mensaje-juego exito";
    $("truco-regla").textContent = `📌 ${REGLAS_ORTO[ej.regla].truco}`;
    $("truco-regla").hidden = false;
    $("btn-siguiente").hidden = false;
  }

  function terminar() {
    const estrellas = Aprende.estrellasPorAciertos(aciertos, ronda.length);
    $("fin-estrellas").textContent = Aprende.textoEstrellas(estrellas);
    $("fin-felicitacion").textContent =
      estrellas === 3 ? "¡Escribes como una campeona!" : estrellas === 2 ? "¡Muy bien!" : "¡Buen intento! Cada vez mejor.";
    $("fin-resumen").textContent = `Acertaste ${aciertos} de ${ronda.length} al primer intento.`;
    mostrar("pantalla-fin");
    Aprende.finDePartida("ortografia", nivel, estrellas);

    // Para repasar: cada regla que costó, con sus palabras y el truco.
    const porRegla = new Map();
    for (const ej of falladas) {
      if (!porRegla.has(ej.regla)) porRegla.set(ej.regla, []);
      porRegla.get(ej.regla).push(ej.palabra);
    }
    Aprende.anotarFallos(
      "ortografia",
      falladas.map((ej) => REGLAS_ORTO[ej.regla].nombre)
    );
    const repaso = $("para-repasar");
    repaso.hidden = porRegla.size === 0;
    repaso.innerHTML =
      `<h3>Para repasar</h3>` +
      [...porRegla.entries()]
        .map(
          ([regla, palabras]) =>
            `<p><strong>${esc(palabras.join(", "))}</strong><br>📌 ${esc(REGLAS_ORTO[regla].truco)}</p>`
        )
        .join("");
  }

  function empezar(n) {
    nivel = n;
    ronda = armarRonda();
    k = 0;
    aciertos = 0;
    falladas = [];
    pintar();
  }

  document.querySelectorAll("[data-nivel]").forEach((b) => b.addEventListener("click", () => empezar(b.dataset.nivel)));
  $("btn-siguiente").addEventListener("click", () => {
    k++;
    if (k < ronda.length) pintar();
    else terminar();
  });
  $("btn-salir").addEventListener("click", () => mostrar("pantalla-niveles"));
  $("btn-otra-vez").addEventListener("click", () => empezar(nivel));
  $("btn-niveles").addEventListener("click", () => mostrar("pantalla-niveles"));
})();
