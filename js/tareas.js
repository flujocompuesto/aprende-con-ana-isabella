// Mis tareas — Aprende con Ana Isabella
// Las tareas del colegio como un camino con Capi (datos en js/tareas-datos.js).
// La del cuento de animales ("cuento-animal") NO le da el cuento hecho: en
// cada paso elige una de varias ideas (o escribe la suya) y al final ve su
// plan ordenado para copiarlo y escribirlo ella en el cuaderno, con una
// lista para revisar antes de entregar.
// Lo que elige queda en este navegador ("aprende:tarea:<id>"). Todo lo que
// ella escribe se muestra escapado (esc). Progreso "tareas" → id de la tarea:
// 3 ⭐ al marcar toda la lista final.

const pantallas = {
  lista: document.getElementById("pantalla-lista"),
  tarea: document.getElementById("pantalla-tarea"),
};
const tituloEl = document.getElementById("titulo-paso");
const textoEl = document.getElementById("texto-paso");
const contenidoEl = document.getElementById("contenido-paso");
const mensajeEl = document.getElementById("mensaje-tarea");
const puntosEl = document.getElementById("puntos-pasos");
const btnAtras = document.getElementById("btn-atras");
const btnSiguiente = document.getElementById("btn-siguiente");

let tarea = null;
let plan = {};
let k = 0;

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function mostrarPantalla(nombre) {
  callar();
  Object.entries(pantallas).forEach(([n, el]) => (el.hidden = n !== nombre));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---- Lo guardado ----

const clavePlan = () => `aprende:tarea:${tarea.id}`;
function cargarPlan() {
  try {
    return JSON.parse(localStorage.getItem(clavePlan())) || {};
  } catch (e) {
    return {};
  }
}
function guardar() {
  try {
    localStorage.setItem(clavePlan(), JSON.stringify(plan));
  } catch (e) {
    // Sin almacenamiento igual se puede hacer la tarea; solo no se recuerda.
  }
}

// ---- Voz en inglés (la del navegador) ----

const hayVoz = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
let vozIngles = null;
function buscarVoz() {
  const voces = window.speechSynthesis.getVoices();
  return (
    voces.find((v) => v.lang === "en-US" && /samantha|google us|aria|jenny/i.test(v.name)) ||
    voces.find((v) => v.lang === "en-US") ||
    voces.find((v) => v.lang && v.lang.toLowerCase().startsWith("en")) ||
    null
  );
}
if (hayVoz) {
  vozIngles = buscarVoz();
  window.speechSynthesis.onvoiceschanged = () => (vozIngles = buscarVoz());
}
function hablar(texto) {
  if (!hayVoz || Aprende.silenciado()) return;
  window.speechSynthesis.cancel();
  const frase = new SpeechSynthesisUtterance(texto.replace(/…/g, "").trim());
  frase.lang = "en-US";
  if (vozIngles) frase.voice = vozIngles;
  frase.rate = 0.85;
  window.speechSynthesis.speak(frase);
}
function callar() {
  if (hayVoz) window.speechSynthesis.cancel();
}
const botonOir = (texto) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "boton-oir chico";
  b.setAttribute("aria-label", "Escuchar en inglés");
  b.textContent = "🔊";
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    hablar(texto);
  });
  return b;
};

// ---- Lista de tareas ----

function pintarLista() {
  const cont = document.getElementById("tareas");
  cont.innerHTML = "";
  const progreso = Aprende.progreso().tareas || {};
  TAREAS.forEach((t) => {
    const b = document.createElement("button");
    b.className = "capitulo-card tarea-card";
    const hecha = progreso[t.id] > 0;
    b.innerHTML = `<span class="materia">${esc(t.materia)}</span>
      <span class="titulo">${esc(t.titulo)}</span>
      <span class="pista-suave">${esc(t.subtitulo)}</span>
      <span class="estrellas-cap">${hecha ? "⭐⭐⭐ ¡Lista!" : "Por hacer"}</span>`;
    b.addEventListener("click", () => abrirTarea(t));
    cont.appendChild(b);
  });
}

function abrirTarea(t) {
  tarea = t;
  plan = cargarPlan();
  // Si ya había empezado, sigue donde iba.
  k = Math.min(plan.paso || 0, PASOS_CUENTO.length - 1);
  mostrarPantalla("tarea");
  pintarPaso();
}

// ==== La tarea del cuento de animales ====

// El animal elegido (de la lista o el suyo propio), con sus listas de ideas.
function animal() {
  if (plan.animal === "propio") {
    const p = plan.propio || {};
    const tipo = (p.animal || "animal").trim().toLowerCase();
    return {
      id: "propio",
      nombre: (p.nombre || "My animal").trim(),
      animal: tipo,
      a: (/^[aeiou]/.test(tipo) ? "an " : "a ") + tipo,
      ella: p.ella !== false,
      ...CUENTO_GENERICO,
      pregunta: "",
      porEso: "",
      dibujo: [
        "Empieza por las formas grandes: un óvalo o un círculo para el cuerpo y otro para la cabeza.",
        "Agrega lo que hace especial a tu animal (orejas, cola, alas, aletas…).",
        "Ojos expresivos: ¿está feliz, curioso o valiente?",
        "Dibuja dónde vive, para que se vea el lugar del cuento.",
      ],
    };
  }
  return ANIMALES_CUENTO.find((x) => x.id === plan.animal) || null;
}

// Rellena {N}, {A}, {a}, {S}… con lo que eligió.
function t(texto) {
  const x = animal();
  if (!x) return texto;
  const ella = x.ella;
  const amigo = (plan.amigos && plan.amigos[0] ? plan.amigos[0].split(",")[0] : "a friend").trim();
  return texto
    .replace(/\{N\}/g, x.nombre)
    .replace(/\{Acap\}/g, x.animal.replace(/\b\w/g, (c) => c.toUpperCase()))
    .replace(/\{A\}/g, x.animal)
    .replace(/\{a\}/g, x.a)
    .replace(/\{S\}/g, ella ? "She" : "He")
    .replace(/\{s\}/g, ella ? "she" : "he")
    .replace(/\{su\}/g, ella ? "her" : "his")
    .replace(/\{self\}/g, ella ? "herself" : "himself")
    .replace(/\{F\}/g, amigo);
}

// ¿Esta opción venía en su borrador? (las primeras n de cada lista de Daisy)
const deBorrador = (lista, i) => {
  const x = animal();
  return !!(x && x.deBorrador && i < (x.deBorrador[lista] || 0));
};

// Para elegirUno: ¿esta opción (ya con {N}… puestos) es de su borrador?
const ideaDe = (lista, base) => (op) => {
  const x = animal();
  const i = (base || (x && x[lista]) || []).map(t).indexOf(op);
  return i >= 0 && deBorrador(lista, i);
};

// La lección sin "The story teaches us that" (por si ella lo escribe) y,
// si es una de las nuestras, con minúscula para seguir la oración.
function leccion() {
  const m = (plan.mensaje || "").replace(/^\s*the story teaches us that\s*/i, "").replace(/\.\s*$/, "");
  return LECCIONES.map(t).some((l) => l.startsWith(m)) ? m.charAt(0).toLowerCase() + m.slice(1) : m;
}

// ---- Piezas para elegir ----

// Una tarjeta en inglés (con 🔊) que se elige tocándola.
function tarjetaOpcion(texto, elegida, alTocar, etiqueta) {
  const fila = document.createElement("div");
  fila.className = "fila-opcion";
  const b = document.createElement("button");
  b.type = "button";
  b.className = "opcion-tarea" + (elegida ? " elegida" : "");
  b.innerHTML = `${etiqueta ? `<span class="etiqueta-borrador">${etiqueta}</span>` : ""}<span lang="en">${esc(texto)}</span>`;
  b.addEventListener("click", () => {
    Aprende.sonido.clic();
    alTocar();
  });
  fila.appendChild(b);
  fila.appendChild(botonOir(texto));
  return fila;
}

// Elegir UNA de varias ideas, o escribir la propia.
function elegirUno(cont, { opciones, campo, idea, propia }) {
  const caja = document.createElement("div");
  caja.className = "lista-opciones";
  const pintar = () => {
    caja.innerHTML = "";
    opciones.forEach((op, i) => {
      caja.appendChild(
        tarjetaOpcion(op, plan[campo] === op, () => {
          plan[campo] = op;
          guardar();
          pintar();
          actualizarBotones();
        }, idea && idea(op) ? "Tu idea" : "")
      );
    });
    if (propia) {
      const propiaVal = plan[campo] && !opciones.includes(plan[campo]) ? plan[campo] : "";
      const campoEl = document.createElement("label");
      campoEl.className = "campo-plan propia";
      campoEl.innerHTML = `<span class="etiqueta-campo">…o escribe la tuya (en inglés)</span>
        <input class="entrada-plan" lang="en" maxlength="160" placeholder="${esc(propia)}" value="${esc(propiaVal)}" />`;
      const input = campoEl.querySelector("input");
      input.addEventListener("input", () => {
        plan[campo] = input.value.trim();
        guardar();
        caja.querySelectorAll(".opcion-tarea.elegida").forEach((x) => x.classList.remove("elegida"));
        actualizarBotones();
      });
      caja.appendChild(campoEl);
    }
  };
  pintar();
  cont.appendChild(caja);
}

// Elegir VARIAS (hasta "max"), y agregar las propias.
function elegirVarias(cont, { opciones, campo, max, borrador, propia }) {
  const caja = document.createElement("div");
  caja.className = "lista-opciones";
  const extras = (plan.extras ||= {});
  const pintar = () => {
    const todas = [...opciones, ...(extras[campo] || [])];
    // Lo elegido que ya no está en la lista (cambió She/He, por ejemplo) se suelta.
    plan[campo] = (plan[campo] || []).filter((x) => todas.includes(x));
    const elegidas = plan[campo];
    caja.innerHTML = `<p class="contador-elegidas">Elegiste <strong>${elegidas.length}</strong> de ${max}</p>`;
    todas.forEach((op, i) => {
      const esta = elegidas.includes(op);
      const etiqueta = i >= opciones.length ? "La tuya" : borrador && deBorrador(borrador, i) ? "Tu idea" : "";
      caja.appendChild(
        tarjetaOpcion(op, esta, () => {
          if (esta) plan[campo] = elegidas.filter((x) => x !== op);
          else if (elegidas.length < max) plan[campo] = [...elegidas, op];
          else {
            mensaje(`Ya elegiste ${max}. Toca una para quitarla y cambiarla.`, "error");
            return;
          }
          mensaje("");
          guardar();
          pintar();
          actualizarBotones();
        }, etiqueta)
      );
    });
    const campoEl = document.createElement("div");
    campoEl.className = "campo-plan propia";
    campoEl.innerHTML = `<span class="etiqueta-campo">…o agrega una tuya (en inglés)</span>
      <div class="fila-agregar"><input class="entrada-plan" lang="en" maxlength="160" placeholder="${esc(propia)}" />
      <button type="button" class="boton siguiente">Agregar</button></div>`;
    const input = campoEl.querySelector("input");
    const agregar = () => {
      const v = input.value.trim();
      if (!v) return;
      extras[campo] = [...(extras[campo] || []), v];
      const elegidasAhora = plan[campo] || [];
      if (elegidasAhora.length < max) plan[campo] = [...elegidasAhora, v];
      guardar();
      pintar();
      actualizarBotones();
    };
    campoEl.querySelector("button").addEventListener("click", agregar);
    input.addEventListener("keydown", (e) => e.key === "Enter" && agregar());
    caja.appendChild(campoEl);
  };
  pintar();
  cont.appendChild(caja);
}

const subtitulo = (cont, texto) => {
  const h = document.createElement("h3");
  h.className = "subtitulo-tarea";
  h.innerHTML = texto;
  cont.appendChild(h);
};

// Lo que tiene que tener el párrafo (de la tarea).
const recuadro = (cont, titulo, items) => {
  const d = document.createElement("div");
  d.className = "recuadro-tarea";
  d.innerHTML = `<strong>${titulo}</strong><ul>${items.map((x) => `<li>${x}</li>`).join("")}</ul>`;
  cont.appendChild(d);
};

// Palabras útiles para escribir (se tocan y se escuchan).
function palabrasUtiles(cont) {
  const d = document.createElement("details");
  d.className = "palabras-utiles";
  d.innerHTML = `<summary>Palabras que ayudan (tócalas para escucharlas)</summary>
    <p class="pista-suave">Para ordenar lo que pasa:</p><div class="chips-elige" data-g="orden"></div>
    <p class="pista-suave">Para decir cómo se sienten:</p><div class="chips-elige" data-g="sentimientos"></div>`;
  Object.entries(PALABRAS_CUENTO).forEach(([g, lista]) => {
    const caja = d.querySelector(`[data-g="${g}"]`);
    lista.forEach((p) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip-palabra";
      b.lang = "en";
      b.textContent = p;
      b.addEventListener("click", () => hablar(p));
      caja.appendChild(b);
    });
  });
  cont.appendChild(d);
}

// Un borrador opcional para probar antes de pasarlo al cuaderno.
function borrador(cont, clave, inicio) {
  const d = document.createElement("label");
  d.className = "campo-plan";
  const guardado = (plan.borradores || {})[clave];
  d.innerHTML = `<span class="etiqueta-campo">Pruébalo aquí si quieres (opcional)</span>
    <textarea class="entrada-plan borrador" lang="en" rows="5" maxlength="1500" placeholder="Escribe tu párrafo en inglés…">${esc(guardado ?? "")}</textarea>
    <span class="pista-suave">Lo que escribes aquí solo es para practicar: el párrafo de verdad va en tu cuaderno.</span>`;
  const area = d.querySelector("textarea");
  if (!guardado && inicio) area.placeholder = inicio;
  area.addEventListener("input", () => {
    (plan.borradores ||= {})[clave] = area.value;
    guardar();
  });
  cont.appendChild(d);
}

// La oración que deja claro el mensaje al final.
function oracionMensaje() {
  const x = animal();
  if (!x || !plan.mensaje) return "";
  if (plan.tipoMensaje === "naturaleza") return plan.porEso || "";
  const m = leccion();
  // Con una de nuestras lecciones: "Daisy learned that…". Con la suya, tal cual la escribió.
  return LECCIONES.map(t).some((l) => l.toLowerCase().startsWith(m.toLowerCase()))
    ? `${x.nombre} learned that ${m}.`
    : `${m.charAt(0).toUpperCase()}${m.slice(1)}.`;
}

// ---- Los pasos ----
// Cada paso: titulo, texto (lo que dice Capi), pintar(cont) y listo().

const PASOS_CUENTO = [
  {
    titulo: "Tu tarea: Write a Tale",
    texto: () =>
      `Esta tarea tiene <strong>dos partes</strong>. Yo te voy a dar ideas en cada paso: puedes seguir con <strong>Daisy, la delfín</strong> que ya habías pensado, o elegir otro animal. ¡O inventar todo tú! ${esc(tarea.libro)}`,
    pintar(cont) {
      recuadro(cont, "Lo que pide tu tarea", tarea.pide);
      const p = document.createElement("p");
      p.className = "pista-suave centro";
      p.textContent = "Las ideas están en inglés. Toca 🔊 para escucharlas.";
      cont.appendChild(p);
    },
    listo: () => true,
  },
  {
    titulo: "Parte 1 · Tu animal",
    texto: () => "¿Quién es el <strong>personaje principal</strong> de tu cuento? Elige un animal (o inventa el tuyo). Toca 🔊 para escuchar cómo se dice.",
    pintar(cont) {
      const caja = document.createElement("div");
      caja.className = "animales-cuento";
      const pintar = () => {
        caja.innerHTML = "";
        ANIMALES_CUENTO.forEach((x) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "animal-cuento" + (plan.animal === x.id ? " elegida" : "");
          b.innerHTML = `${x.borrador ? '<span class="etiqueta-borrador">Tu idea</span>' : ""}<span class="emoji-animal">${x.emoji}</span>
            <span lang="en"><strong>${x.nombre}</strong> the ${x.animal}</span>`;
          b.addEventListener("click", () => {
            elegirAnimal(x.id);
            hablar(`${x.nombre} the ${x.animal}`);
            pintar();
          });
          caja.appendChild(b);
        });
        const propio = document.createElement("button");
        propio.type = "button";
        propio.className = "animal-cuento" + (plan.animal === "propio" ? " elegida" : "");
        propio.innerHTML = `<span class="emoji-animal">✏️</span><span>Invento el mío</span>`;
        propio.addEventListener("click", () => {
          elegirAnimal("propio");
          pintar();
        });
        caja.appendChild(propio);
        if (plan.animal === "propio") caja.appendChild(formularioPropio());
      };
      pintar();
      cont.appendChild(caja);
    },
    listo: () => !!animal() && (plan.animal !== "propio" || !!(plan.propio?.nombre?.trim() && plan.propio?.animal?.trim())),
  },
  {
    titulo: "Parte 1 · 3 cosas especiales",
    texto: () => `¿Qué hace especial a <strong>${esc(animal().nombre)}</strong>? Elige <strong>3</strong>. Pueden ser cosas que el animal hace de verdad… ¡o algo mágico!`,
    pintar(cont) {
      elegirVarias(cont, {
        opciones: animal().especiales.map(t),
        campo: "especiales",
        max: 3,
        borrador: "especiales",
        propia: t("{S} can …"),
      });
    },
    listo: () => (plan.especiales || []).length === 3,
  },
  {
    titulo: "Parte 1 · Dibújalo",
    texto: () => `Ahora <strong>dibuja a ${esc(animal().nombre)}</strong> en tu cuaderno. El dibujo lo haces tú: aquí van unos pasos para que te salga fácil.`,
    pintar(cont) {
      const ol = document.createElement("ol");
      ol.className = "pasos-dibujo";
      animal().dibujo.forEach((d) => {
        const li = document.createElement("li");
        li.textContent = d;
        ol.appendChild(li);
      });
      cont.appendChild(ol);
      const especiales = plan.especiales || [];
      if (especiales.length) {
        recuadro(cont, "Truco: que el dibujo muestre algo de lo especial", especiales.map((e) => `<span lang="en">${esc(e)}</span>`));
      }
      const marca = document.createElement("label");
      marca.className = "marca-hecho";
      marca.innerHTML = `<input type="checkbox" ${plan.dibujado ? "checked" : ""} /> Ya lo dibujé`;
      marca.querySelector("input").addEventListener("change", (e) => {
        plan.dibujado = e.target.checked;
        guardar();
        if (plan.dibujado) Aprende.sonido.acierto();
      });
      cont.appendChild(marca);
    },
    listo: () => true,
  },
  {
    titulo: "Parte 1 · Los otros personajes",
    texto: () => `¿Quiénes más aparecen? Elige <strong>1 o 2 amigos</strong> para ${esc(animal().nombre)}. Después decide: <strong>¿se llevan bien?</strong> Si no se llevan bien, ¡ya tienes un problema para el cuento!`,
    pintar(cont) {
      subtitulo(cont, "Los personajes");
      elegirVarias(cont, {
        opciones: animal().amigos.map(t),
        campo: "amigos",
        max: 2,
        borrador: "amigos",
        propia: "Name, a …",
      });
      subtitulo(cont, "¿Se llevan bien?");
      elegirUno(cont, { opciones: SE_LLEVAN, campo: "seLlevan", propia: "They …" });
    },
    listo: () => (plan.amigos || []).length >= 1 && !!plan.seLlevan,
  },
  {
    titulo: "Parte 1 · Dónde y cuándo",
    texto: () => "¿<strong>Dónde</strong> pasa tu cuento y <strong>cuándo</strong>? Elige uno de cada uno.",
    pintar(cont) {
      subtitulo(cont, "¿Dónde? <span class='pista-suave'>(where)</span>");
      elegirUno(cont, { opciones: animal().donde.map(t), campo: "donde", idea: ideaDe("donde"), propia: "in …" });
      subtitulo(cont, "¿Cuándo? <span class='pista-suave'>(when)</span>");
      elegirUno(cont, { opciones: animal().cuando.map(t), campo: "cuando", idea: ideaDe("cuando"), propia: "on …" });
    },
    listo: () => !!plan.donde && !!plan.cuando,
  },
  {
    titulo: "Parte 1 · ¿Lección o explicación?",
    texto: () =>
      "Tu cuento puede <strong>enseñar una lección</strong> (como las fábulas) o dar una <strong>explicación imaginaria de algo de la naturaleza</strong> (por ejemplo, ¡por qué los delfines saltan!). Elige un camino.",
    pintar(cont) {
      const x = animal();
      const caminos = document.createElement("div");
      caminos.className = "caminos";
      [
        ["leccion", "Una lección", "Lo que aprenden los personajes."],
        ["naturaleza", "Una explicación de la naturaleza", "Por qué un animal es como es."],
      ].forEach(([id, nombre, detalle]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "camino" + (plan.tipoMensaje === id ? " elegida" : "");
        b.innerHTML = `<strong>${nombre}</strong><span class="pista-suave">${detalle}</span>`;
        b.addEventListener("click", () => {
          if (plan.tipoMensaje !== id) {
            plan.tipoMensaje = id;
            plan.mensaje = "";
            plan.porEso = "";
            guardar();
          }
          pintarPaso();
        });
        caminos.appendChild(b);
      });
      cont.appendChild(caminos);
      if (plan.tipoMensaje === "leccion") {
        subtitulo(cont, "La lección");
        elegirUno(cont, { opciones: LECCIONES.map(t), campo: "mensaje", idea: ideaDe("lecciones", LECCIONES), propia: "Friends should …" });
      } else if (plan.tipoMensaje === "naturaleza") {
        // Dos cosas: la pregunta y la oración que la contesta al final.
        subtitulo(cont, "La pregunta que responde tu cuento");
        elegirUno(cont, { opciones: x.pregunta ? [x.pregunta] : [], campo: "mensaje", propia: t("Why does {a} …?") });
        subtitulo(cont, "Y la última oración del cuento");
        elegirUno(cont, { opciones: x.porEso ? [x.porEso] : [], campo: "porEso", propia: t("And that is why every {A} … today.") });
      }
    },
    listo: () => !!plan.tipoMensaje && !!plan.mensaje && (plan.tipoMensaje === "leccion" || !!plan.porEso),
  },
  {
    titulo: "Parte 2 · El título",
    texto: () => "¡Empieza la <strong>Parte 2</strong>! Primero, el <strong>título</strong>. En inglés, las palabras importantes del título van con mayúscula.",
    pintar(cont) {
      const x = animal();
      const titulos = x.titulos.map(t);
      // Si el cuento explica la naturaleza, el título con "Why" va primero.
      if (plan.tipoMensaje === "naturaleza") titulos.sort((a, b) => (b.startsWith("Why") ? 1 : 0) - (a.startsWith("Why") ? 1 : 0));
      elegirUno(cont, { opciones: titulos, campo: "titulo", idea: ideaDe("titulos"), propia: "My Title" });
    },
    listo: () => !!plan.titulo,
  },
  {
    titulo: "Parte 2 · Beginning",
    texto: () => "El <strong>comienzo</strong>: presenta a tus personajes y dónde están. Empieza con algo que dé <strong>curiosidad</strong>, ¡que quieran seguir leyendo! Elige cómo empezar y sigue tú.",
    pintar(cont) {
      const x = animal();
      recuadro(cont, "Tu primer párrafo tiene que tener", [
        `Los personajes: <span lang="en">${esc(t("{N} the {A}"))}${(plan.amigos || []).length ? ", " + plan.amigos.map((a) => esc(a.split(",")[0])).join(" and ") : ""}</span>`,
        `Dónde y cuándo: <span lang="en">${esc(plan.donde)}, ${esc(plan.cuando)}</span>`,
        "Algo que dé curiosidad (un ruido, un secreto, una pregunta…)",
      ]);
      subtitulo(cont, "Empieza así…");
      const inicios = INICIOS.map(t);
      if (x.inicioBorrador) inicios.unshift(x.inicioBorrador);
      elegirUno(cont, { opciones: inicios, campo: "inicio", propia: "Once upon a time, …" });
      palabrasUtiles(cont);
      borrador(cont, "beginning", plan.inicio);
    },
    listo: () => !!plan.inicio,
  },
  {
    titulo: "Parte 2 · Middle",
    texto: () => "El <strong>medio</strong>: aquí aparece un <strong>problema</strong>, una pelea o una pregunta que tienen que resolver. ¿Qué pasa?",
    pintar(cont) {
      const x = animal();
      subtitulo(cont, "El problema");
      const problemas = x.problemas.map(t);
      if (plan.tipoMensaje === "naturaleza" && plan.mensaje) problemas.unshift(`${x.nombre} wonders: “${plan.mensaje}”`);
      elegirUno(cont, { opciones: problemas, campo: "problema", idea: ideaDe("problemas"), propia: "The problem is that …" });
      subtitulo(cont, "Empieza el párrafo así…");
      elegirUno(cont, { opciones: MEDIOS.map(t), campo: "medio", propia: "Then …" });
      palabrasUtiles(cont);
      borrador(cont, "middle", plan.medio);
    },
    listo: () => !!plan.problema && !!plan.medio,
  },
  {
    titulo: "Parte 2 · Ending",
    texto: () => "El <strong>final</strong>: cuenta cómo <strong>resuelven el problema</strong> (o responden la pregunta) y deja <strong>claro el mensaje</strong>. ¿Quién tiene la idea? ¿Cómo se sienten al final?",
    pintar(cont) {
      recuadro(cont, "Tu último párrafo tiene que tener", [
        `Cómo se resuelve: <span lang="en">${esc(plan.problema)}</span>`,
        `El mensaje bien claro. Puedes terminar con: <strong lang="en">${esc(oracionMensaje())}</strong>`,
      ]);
      subtitulo(cont, "Empieza el párrafo así…");
      elegirUno(cont, { opciones: FINALES.map(t), campo: "fin", propia: "At last, …" });
      palabrasUtiles(cont);
      borrador(cont, "ending", plan.fin);
    },
    listo: () => !!plan.fin,
  },
  {
    titulo: "Tu plan para el cuaderno",
    texto: () => "¡Listo tu plan! Ahora <strong>cópialo en tu cuaderno de inglés</strong> y escribe los 3 párrafos con tus palabras. Al terminar, marca la lista de abajo.",
    pintar(cont) {
      cont.appendChild(hojaPlan());
      const acciones = document.createElement("div");
      acciones.className = "acciones";
      const oir = document.createElement("button");
      oir.className = "boton siguiente";
      oir.textContent = "🔊 Escuchar mi plan";
      oir.addEventListener("click", () => hablar(textoPlan()));
      const imprimir = document.createElement("button");
      imprimir.className = "boton quitar";
      imprimir.textContent = "Imprimir";
      imprimir.addEventListener("click", () => window.print());
      acciones.append(oir, imprimir);
      cont.appendChild(acciones);
      cont.appendChild(listaFinal());
      const reinicio = document.createElement("p");
      reinicio.className = "pista-suave centro";
      reinicio.innerHTML = '<button type="button" class="enlace-boton">Empezar otro cuento desde cero</button>';
      reinicio.querySelector("button").addEventListener("click", () => {
        if (!confirm("¿Borrar este plan y empezar otro cuento?")) return;
        plan = {};
        guardar();
        k = 0;
        pintarPaso();
      });
      cont.appendChild(reinicio);
    },
    listo: () => true,
  },
];

function elegirAnimal(id) {
  if (plan.animal === id) return;
  // Otro animal: las ideas de antes eran del animal anterior.
  const quedan = { animal: id, propio: plan.propio, seLlevan: plan.seLlevan, tipoMensaje: plan.tipoMensaje, paso: plan.paso };
  if (plan.tipoMensaje === "leccion") quedan.mensaje = plan.mensaje;
  plan = quedan;
  guardar();
  actualizarBotones();
}

function formularioPropio() {
  const p = (plan.propio ||= { ella: true });
  const f = document.createElement("div");
  f.className = "formulario-propio";
  f.innerHTML = `
    <label class="campo-plan"><span class="etiqueta-campo">¿Cómo se llama?</span>
      <input class="entrada-plan" data-c="nombre" maxlength="30" placeholder="Ej.: Lulu" value="${esc(p.nombre || "")}" /></label>
    <label class="campo-plan"><span class="etiqueta-campo">¿Qué animal es? (en inglés)</span>
      <input class="entrada-plan" data-c="animal" lang="en" maxlength="30" placeholder="Ej.: bear, rabbit, whale…" value="${esc(p.animal || "")}" /></label>
    <div class="campo-plan"><span class="etiqueta-campo">¿Es niña o niño?</span>
      <div class="chips-elige">
        <button type="button" class="chip-palabra ${p.ella !== false ? "elegida" : ""}" data-ella="1">She (ella)</button>
        <button type="button" class="chip-palabra ${p.ella === false ? "elegida" : ""}" data-ella="0">He (él)</button>
      </div></div>`;
  f.querySelectorAll("input").forEach((input) =>
    input.addEventListener("input", () => {
      p[input.dataset.c] = input.value;
      guardar();
      actualizarBotones();
    })
  );
  f.querySelectorAll("[data-ella]").forEach((b) =>
    b.addEventListener("click", () => {
      p.ella = b.dataset.ella === "1";
      guardar();
      f.querySelectorAll("[data-ella]").forEach((x) => x.classList.toggle("elegida", x === b));
    })
  );
  return f;
}

// ---- El plan final ----

function lineasPlan() {
  const x = animal();
  return {
    parte1: [
      ["Main Animal Character", t("{N} the {A}")],
      ["Three things that make " + x.nombre + " special", (plan.especiales || []).map((e, i) => `${i + 1}. ${e}`).join("\n")],
      ["Other Characters", (plan.amigos || []).join("\n")],
      ["Do they get along?", plan.seLlevan],
      ["Setting (Where and When)", `The story happens ${plan.donde}, ${plan.cuando}.`],
      plan.tipoMensaje === "naturaleza"
        ? ["Imaginary Explanation", `${plan.mensaje}\n${plan.porEso}`]
        : ["Lesson", `The story teaches us that ${leccion()}.`],
    ],
    parte2: [
      ["Beginning", `Start with: ${plan.inicio}`, "Introduce your characters and the setting. Add something curious."],
      ["Middle", `Start with: ${plan.medio}\nThe problem: ${plan.problema}`, "Show the problem, the disagreement or the question."],
      ["Ending", `Start with: ${plan.fin}\nEnd with: ${oracionMensaje()}`, "Show how they solve it. Make your message clear."],
    ],
  };
}

function hojaPlan() {
  const { parte1, parte2 } = lineasPlan();
  const hoja = document.createElement("div");
  hoja.className = "hoja-cuaderno";
  hoja.lang = "en";
  const bloque = ([titulo, valor, ayuda]) =>
    `<div class="linea-plan"><span class="rotulo">${esc(titulo)}${titulo.endsWith("?") ? "" : ":"}</span> ${esc(valor).replace(/\n/g, "<br>")}${ayuda ? `<span class="ayuda-plan">${esc(ayuda)}</span>` : ""}</div>`;
  hoja.innerHTML = `
    <h3>Part 1: Plan Your Tale</h3>
    ${parte1.map(bloque).join("")}
    <p class="linea-plan rotulo">+ My drawing of ${esc(animal().nombre)}</p>
    <h3>Part 2: Write Your Tale</h3>
    <p class="titulo-cuento-plan">${esc(plan.titulo)}</p>
    ${parte2.map(bloque).join("")}`;
  return hoja;
}

function textoPlan() {
  const { parte1, parte2 } = lineasPlan();
  return [
    "Part 1. Plan your tale.",
    ...parte1.map(([a, b]) => `${a}. ${b.replace(/\n/g, ". ")}`),
    "Part 2. Write your tale.",
    `Title: ${plan.titulo}.`,
    ...parte2.map(([a, b]) => `${a}. ${b.replace(/\n/g, ". ")}`),
  ].join(" ");
}

function listaFinal() {
  const caja = document.createElement("div");
  caja.className = "lista-check";
  const marcas = (plan.check ||= {});
  caja.innerHTML = "<h3>Antes de entregar, revisa:</h3>";
  CHECKLIST_CUENTO.forEach((texto, i) => {
    const l = document.createElement("label");
    l.innerHTML = `<input type="checkbox" ${marcas[i] ? "checked" : ""} /> <span>${esc(texto)}</span>`;
    l.querySelector("input").addEventListener("change", (e) => {
      marcas[i] = e.target.checked;
      guardar();
      if (e.target.checked) Aprende.sonido.acierto();
      if (CHECKLIST_CUENTO.every((_, j) => marcas[j])) {
        mensaje("¡Tarea terminada! ¡Eres una escritora de verdad! ⭐⭐⭐", "exito");
        Aprende.finDePartida("tareas", tarea.id, 3);
      } else mensaje("");
    });
    caja.appendChild(l);
  });
  return caja;
}

// ---- Pintar el paso y los botones ----

function mensaje(texto, tipo = "") {
  mensajeEl.innerHTML = texto;
  mensajeEl.className = "mensaje-juego " + tipo;
}

function actualizarBotones() {
  const paso = PASOS_CUENTO[k];
  btnAtras.hidden = k === 0;
  btnSiguiente.hidden = k === PASOS_CUENTO.length - 1;
  btnSiguiente.disabled = !paso.listo();
  btnSiguiente.textContent = k === 0 ? "¡Empecemos! →" : k === PASOS_CUENTO.length - 2 ? "Ver mi plan →" : "Siguiente →";
}

function pintarPuntos() {
  puntosEl.innerHTML = "";
  PASOS_CUENTO.forEach((_, i) => {
    const d = document.createElement("span");
    d.className = "chip" + (i === k ? " activa" : i < k ? " hecha" : "");
    d.textContent = i === 0 ? "★" : i === PASOS_CUENTO.length - 1 ? "✓" : i;
    puntosEl.appendChild(d);
  });
}

function pintarPaso() {
  callar();
  // Si falta algo de un paso anterior (por ejemplo, cambió de animal), vuelve ahí.
  const falta = PASOS_CUENTO.findIndex((p, i) => i < k && !p.listo());
  if (falta >= 0) k = falta;
  plan.paso = k;
  guardar();
  const paso = PASOS_CUENTO[k];
  tituloEl.textContent = paso.titulo;
  textoEl.innerHTML = paso.texto();
  contenidoEl.innerHTML = "";
  mensaje("");
  paso.pintar(contenidoEl);
  pintarPuntos();
  actualizarBotones();
}

btnSiguiente.addEventListener("click", () => {
  if (!PASOS_CUENTO[k].listo()) return;
  Aprende.sonido.paso();
  k = Math.min(k + 1, PASOS_CUENTO.length - 1);
  pintarPaso();
  window.scrollTo({ top: 0, behavior: "smooth" });
});
btnAtras.addEventListener("click", () => {
  k = Math.max(k - 1, 0);
  pintarPaso();
  window.scrollTo({ top: 0, behavior: "smooth" });
});
document.getElementById("btn-lista").addEventListener("click", () => {
  pintarLista();
  mostrarPantalla("lista");
});

pintarLista();
