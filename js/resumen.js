// Resumen para papá — la pantalla — Aprende con Ana Isabella
// Lee lo guardado en ESTE aparato (nada sale de acá: no hay servidor) y lo
// muestra con el motor de js/resumen-motor.js. Los nombres, íconos y estrellas
// máximas de cada juego salen de las tarjetas de index.html, así no hay una
// segunda lista que se desactualice (herramientas/probar-resumen.js revisa
// esas tarjetas).

(async () => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const leer = (clave) => {
    try {
      const v = JSON.parse(localStorage.getItem(clave));
      return v && typeof v === "object" ? v : {};
    } catch {
      return {};
    }
  };
  const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

  // ---- El catálogo, de las tarjetas de la portada ----
  async function catalogo() {
    try {
      const url = new URL("index.html", location.href);
      const html = await (await fetch(url)).text();
      const doc = new DOMParser().parseFromString(html, "text/html");
      return [...doc.querySelectorAll(".materia:not(.sigue) .juego-card")]
        .map((a) => {
          const juego = a.dataset.juego || (a.id === "tarjeta-mision" ? "mision" : null);
          const img = a.querySelector("img");
          return {
            juego,
            nombre: (a.querySelector("h3") || {}).textContent || juego,
            icono: img ? new URL(img.getAttribute("src"), url).href : "",
            href: new URL(a.getAttribute("href"), url).href,
            ruta: Aprende.ruta(new URL(a.getAttribute("href"), url).href),
            max: Number(a.dataset.max) || 0,
          };
        })
        .filter((c) => c.juego);
    } catch {
      return []; // abierto como archivo (file://): sin nombres, pero igual funciona
    }
  }

  const cat = await catalogo();
  const porJuego = new Map(cat.map((c) => [c.juego, c]));
  const hoy = Aprende.fechaLocal();
  const r = Resumen.calcular({
    actividad: leer("aprende:actividad"),
    progreso: leer("aprende:progreso"),
    tablas: leer("aprende:tablas"),
    mision: leer("aprende:mision"),
    ajedrez: leer("aprende:ajedrez-diario"),
    catalogo: cat,
    hoy,
  });

  const icono = (juego) => {
    const c = porJuego.get(juego);
    return c && c.icono ? `<img class="icono-resumen" src="${esc(c.icono)}" alt="" />` : "";
  };
  const fechaLarga = (f) => {
    const [a, m, d] = f.split("-").map(Number);
    return new Date(a, m - 1, d, 12).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" });
  };

  // ---- Aviso: desde cuándo hay registro ----
  $("aviso-registro").innerHTML = r.registroDesde
    ? `Se arma con lo que se guarda en <strong>este aparato</strong> (nada sale de aquí). Lo de cada día se anota desde el ${esc(fechaLarga(r.registroDesde))} y se guardan las últimas 4 semanas; las estrellas y las tablas son de siempre.`
    : `Se arma con lo que se guarda en <strong>este aparato</strong> (nada sale de aquí). Lo de cada día se empieza a anotar desde ahora: cuando juegue, aparece acá. Por ahora se ven las estrellas y las tablas de siempre.`;

  // ---- Esta semana ----
  const cifra = (valor, texto, extra = "") =>
    `<div class="cifra"><span class="valor">${valor}</span><span class="texto">${texto}</span>${extra ? `<span class="extra">${extra}</span>` : ""}</div>`;
  const antes =
    r.registroDesde && r.registroDesde <= Resumen.sumarDias(hoy, -13) ? `La semana anterior: ${r.partidasAntes}` : "";
  $("cifras").innerHTML = [
    cifra(`${r.diasJugados} de 7`, "días que jugó"),
    cifra(r.partidas, "partidas terminadas", antes),
    cifra(`${r.mision.semana} de 7`, "misiones del día", r.mision.racha ? `🔥 ${plural(r.mision.racha, "día seguido", "días seguidos")}` : ""),
    cifra(r.ajedrez.racha ? `🔥 ${r.ajedrez.racha}` : "—", "racha del problema de ajedrez", r.ajedrez.hoy ? "Hoy ya lo hizo" : ""),
  ].join("");
  const maximo = Math.max(1, ...r.dias.map((d) => d.partidas));
  $("barras").innerHTML = r.dias
    .map((d) => {
      const alto = d.partidas ? Math.max(12, Math.round((d.partidas / maximo) * 100)) : 0;
      const titulo = `${fechaLarga(d.fecha)}: ${plural(d.partidas, "partida", "partidas")}, abrió ${plural(d.abiertas, "juego", "juegos")}`;
      return `<div class="barra-dia${d.esHoy ? " hoy" : ""}" title="${esc(titulo)}">
        <span class="numero">${d.partidas || (d.abiertas ? "·" : "")}</span>
        <span class="columna"><span class="relleno" style="height:${alto}%"></span></span>
        <span class="letra-dia">${d.letra}</span>
      </div>`;
    })
    .join("");

  // ---- A qué jugó ----
  $("jugados").innerHTML = r.jugados.length
    ? `<ul class="lista-resumen">${r.jugados
        .map((j) => {
          const partes = [];
          if (j.partidas) partes.push(`${plural(j.partidas, "partida", "partidas")} · ${j.estrellas} ⭐`);
          if (j.abiertas) partes.push(`lo abrió ${plural(j.abiertas, "vez", "veces")}`);
          return `<li>${icono(j.juego)}<span><strong>${esc(j.nombre)}</strong><br><small>${esc(partes.join(" · "))}</small></span></li>`;
        })
        .join("")}</ul>`
    : `<p class="vacio">Esta semana no jugó en este aparato.</p>`;

  // ---- Dónde le cuesta ----
  $("le-cuesta").innerHTML = r.leCuesta.length
    ? `<ul class="lista-resumen">${r.leCuesta
        .map((x) => {
          const detalle = x.niveles.length
            ? x.niveles
                .map((n) => `${n.nivel ? `${esc(n.nivel)}: ` : ""}${n.bajas} de ${n.partidas} partidas con 1 estrella o menos`)
                .join("<br>")
            : `${x.bajas} de ${x.partidas} partidas con 1 estrella o menos`;
          return `<li>${icono(x.juego)}<span><strong>${esc(x.nombre)}</strong><br><small>${detalle}</small></span></li>`;
        })
        .join("")}</ul><p class="consejo">Vale la pena jugarlo juntos un rato, o volver al nivel anterior hasta que le salga con 2 o 3 estrellas.</p>`
    : `<p class="vacio">${
        r.partidas >= 3
          ? "Nada que preocupe: no hay un juego o nivel donde le vaya mal varias veces."
          : "Todavía hay pocas partidas esta semana para saberlo."
      }</p>`;

  // ---- Tablas ----
  const tablasGuardadas = Object.keys(leer("aprende:tablas")).length;
  $("tablas-flojas").innerHTML = r.tablasFlojas.length
    ? `<div class="chips-resumen">${r.tablasFlojas
        .map((t) => `<span>${esc(t.multiplicacion)} <small>· falló ${plural(t.fallos, "vez", "veces")}</small></span>`)
        .join("")}</div><p class="consejo">Ya domina ${r.tablasDominadas} de ${r.totalTablas}. En <a href="juegos/tablas.html">Tablas</a>, el repaso le pregunta más las que le cuestan.</p>`
    : `<p class="vacio">${
        tablasGuardadas ? `¡Ninguna! Ya domina ${r.tablasDominadas} de ${r.totalTablas}.` : "Todavía no jugó Tablas de multiplicar."
      }</p>`;

  // ---- Equivocaciones ----
  $("equivocaciones").innerHTML = r.equivocaciones.length
    ? r.equivocaciones
        .map(
          (x) =>
            `<div class="equivocacion">${icono(x.juego)}<div><strong>${esc(x.nombre)}</strong><div class="chips-resumen">${x.cosas
              .map(([cosa, veces]) => `<span>${esc(cosa)}${veces > 1 ? ` <small>×${veces}</small>` : ""}</span>`)
              .join("")}</div></div></div>`
        )
        .join("")
    : `<p class="vacio">Sin errores anotados esta semana. (Se anotan en Tablas, Inglés, Ortografía, Ciencias y la Misión del día.)</p>`;

  // ---- Lo que va bien ----
  const bien = [];
  if (r.completos.length) bien.push(`<p>🏆 <strong>Completos:</strong> ${esc(r.completos.join(", "))}.</p>`);
  if (r.tresEstrellas.length) bien.push(`<p>⭐⭐⭐ <strong>Esta semana:</strong> ${esc(r.tresEstrellas.join(", "))}.</p>`);
  bien.push(`<p>En total tiene <strong>${r.totalEstrellas} ⭐</strong> en este aparato.</p>`);
  $("va-bien").innerHTML = bien.join("");

  // ---- Sin probar ----
  $("sin-probar").innerHTML = r.sinProbar.length
    ? `<div class="chips-resumen">${r.sinProbar
        .map((x) => {
          const c = porJuego.get(x.juego);
          return `<a href="${esc(c ? c.href : "#")}">${esc(x.nombre)}</a>`;
        })
        .join("")}</div><p class="consejo">Una buena idea para proponerle.</p>`
    : `<p class="vacio">¡Ya probó todos los juegos!</p>`;
})();
