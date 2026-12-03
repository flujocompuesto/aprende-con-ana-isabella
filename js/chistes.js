// Chistes y adivinanzas — Aprende con Ana Isabella
// Dos pestañas (la de adivinanzas se abre directo con #adivinanzas):
// - Chistes: por categoría, sin repetir hasta ver todos; se revela el
//   remate tocando, Capi se ríe, y se pueden guardar favoritos e inventar
//   chistes propios. No dan estrellas.
// - Adivinanzas: 3 niveles de 10 al azar (de 12), 4 opciones. Suma la que adivina al
//   primer intento y sin pista. Al adivinar se marca dónde estaba escondida
//   la respuesta, si la adivinanza la escondía. Progreso "chistes" → nivel.
// Datos en js/chistes-datos.js. Favoritos y chistes propios quedan en este
// navegador como objetos (así el traspaso de progreso.html los combina).
// Lo que ella escribe se muestra escapado.

const CLAVE_FAVORITOS = "aprende:chistes-favoritos";
const CLAVE_MIOS = "aprende:chistes-mios";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function mezclar(lista) {
  const c = [...lista];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

function leer(clave) {
  try {
    const v = JSON.parse(localStorage.getItem(clave));
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch (e) {
    return {};
  }
}
function escribir(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch (e) {
    // Sin almacenamiento se puede jugar igual; solo no se recuerda.
  }
}

const pantallas = {
  chistes: $("pantalla-chistes"),
  adivinanzas: $("pantalla-adivinanzas"),
  adivinar: $("pantalla-adivinar"),
  fin: $("pantalla-fin"),
};
function mostrar(nombre) {
  callar();
  Object.entries(pantallas).forEach(([n, el]) => (el.hidden = n !== nombre));
  const pestana = nombre === "chistes" ? "chistes" : "adivinanzas";
  document.querySelectorAll(".pestana").forEach((b) => {
    b.classList.toggle("activa", b.dataset.pestana === pestana);
    b.setAttribute("aria-selected", b.dataset.pestana === pestana);
  });
}

// Capi dibujada (las mismas caras que en el ajedrez).
const capi = (el, cara) => {
  el.innerHTML = CapiRival.dibujo(cara, "tranquila");
};

// ---- Voz del navegador (español, o inglés para los chistes en inglés) ----

const hayVoz = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
function buscarVoz(prefijo) {
  if (!hayVoz) return null;
  const voces = window.speechSynthesis.getVoices();
  return voces.find((v) => v.lang && v.lang.toLowerCase().startsWith(prefijo)) || null;
}
function hablar(textos, ingles) {
  if (!hayVoz || Aprende.silenciado()) {
    mensajeChistes(Aprende.silenciado() ? "El sonido está apagado (🔇). Tócalo arriba para prenderlo… ¡o cuéntalo tú en voz alta!" : "Este aparato no tiene voz. ¡Cuéntalo tú en voz alta!");
    return;
  }
  window.speechSynthesis.cancel();
  const voz = buscarVoz(ingles ? "en" : "es");
  textos.forEach((t) => {
    const frase = new SpeechSynthesisUtterance(t.replace(/—/g, ", ").replace(/«|»/g, ""));
    frase.lang = voz ? voz.lang : ingles ? "en-US" : "es-MX";
    if (voz) frase.voice = voz;
    frase.rate = 0.9;
    window.speechSynthesis.speak(frase);
  });
}
function callar() {
  if (hayVoz) window.speechSynthesis.cancel();
}

// ==== Chistes ====

let categoria = "todos";
let mazo = [];
let actual = null;
let revelado = false;

const favoritos = () => leer(CLAVE_FAVORITOS);
const mios = () =>
  Object.entries(leer(CLAVE_MIOS))
    .filter(([, c]) => c && c.p && c.r)
    .map(([id, c]) => ({ id, cat: "mios", p: c.p, r: c.r, mio: true }));

function chistesDe(cat) {
  if (cat === "todos") return CHISTES;
  if (cat === "favoritos") {
    const f = favoritos();
    return [...CHISTES, ...mios()].filter((c) => f[c.id]);
  }
  if (cat === "mios") return mios();
  return CHISTES.filter((c) => c.cat === cat);
}

function mensajeChistes(texto, tipo = "") {
  $("mensaje-chistes").innerHTML = texto;
  $("mensaje-chistes").className = "mensaje-juego " + tipo;
}

function pintarCategorias() {
  const cont = $("categorias");
  cont.innerHTML = "";
  const nFav = Object.values(favoritos()).filter(Boolean).length;
  const nMios = mios().length;
  [
    { id: "todos", nombre: "Todos" },
    ...CATEGORIAS_CHISTES,
    { id: "favoritos", nombre: `Mis favoritos (${nFav})` },
    { id: "mios", nombre: `Los míos (${nMios})` },
  ].forEach((c) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip-categoria" + (c.id === categoria ? " activa" : "");
    b.textContent = c.nombre;
    b.addEventListener("click", () => {
      categoria = c.id;
      mazo = [];
      pintarCategorias();
      otroChiste();
    });
    cont.appendChild(b);
  });
}

function otroChiste() {
  callar();
  mensajeChistes("");
  const lista = chistesDe(categoria);
  if (!lista.length) {
    actual = null;
    $("contador-chiste").textContent = "";
    $("pregunta-chiste").textContent =
      categoria === "favoritos" ? "Todavía no tienes favoritos. Cuando un chiste te encante, toca «☆ Me encantó»." : "Todavía no inventaste ninguno. ¡Abre «Inventa tu propio chiste» aquí abajo!";
    $("remate-chiste").hidden = true;
    ["btn-revelar", "btn-oir-chiste", "btn-favorito", "btn-borrar-mio", "btn-otro"].forEach((id) => ($(id).hidden = true));
    capi($("capi-chiste"), "pensando");
    return;
  }
  // Sin repetir hasta ver todos los de la categoría.
  if (!mazo.length) {
    if (actual) mensajeChistes("¡Ya los viste todos! Vuelven a empezar, en otro orden.");
    mazo = mezclar(lista);
    if (actual && mazo.length > 1 && mazo[0].id === actual.id) mazo.push(mazo.shift());
  }
  actual = mazo.shift();
  revelado = false;
  const visto = lista.length - mazo.length;
  $("contador-chiste").textContent = `Chiste ${visto} de ${lista.length}`;
  const ingles = actual.cat === "ingles";
  $("pregunta-chiste").lang = ingles ? "en" : "es";
  $("pregunta-chiste").textContent = actual.p;
  $("remate-chiste").hidden = true;
  $("btn-revelar").hidden = false;
  $("btn-oir-chiste").hidden = false;
  $("btn-favorito").hidden = true;
  $("btn-borrar-mio").hidden = true;
  $("btn-otro").hidden = false;
  capi($("capi-chiste"), "pensando");
}

function revelar() {
  if (!actual || revelado) return;
  revelado = true;
  const ingles = actual.cat === "ingles";
  $("remate-chiste").innerHTML = `<p class="remate" lang="${ingles ? "en" : "es"}">${esc(actual.r)}</p>${actual.truco ? `<p class="truco">${esc(actual.truco)}</p>` : ""}`;
  $("remate-chiste").hidden = false;
  $("btn-revelar").hidden = true;
  $("btn-favorito").hidden = false;
  $("btn-borrar-mio").hidden = !actual.mio;
  pintarFavorito();
  capi($("capi-chiste"), "feliz");
  Aprende.efecto.rebote($("capi-chiste"));
  Aprende.sonido.gracioso();
}

function pintarFavorito() {
  const es = !!(actual && favoritos()[actual.id]);
  $("btn-favorito").textContent = es ? "★ En mis favoritos" : "☆ Me encantó";
  $("btn-favorito").classList.toggle("marcado", es);
}

$("btn-revelar").addEventListener("click", revelar);
$("pregunta-chiste").addEventListener("click", revelar);
$("btn-otro").addEventListener("click", () => {
  Aprende.sonido.clic();
  otroChiste();
});
$("btn-oir-chiste").addEventListener("click", () => {
  if (!actual) return;
  const ingles = actual.cat === "ingles";
  // Antes de revelar lee solo la pregunta: el remate lo dices tú… o lo ves.
  hablar(revelado ? [actual.p, actual.r] : [actual.p], ingles);
});
$("btn-favorito").addEventListener("click", () => {
  const f = favoritos();
  if (f[actual.id]) delete f[actual.id];
  else {
    f[actual.id] = true;
    Aprende.sonido.acierto();
  }
  escribir(CLAVE_FAVORITOS, f);
  pintarFavorito();
  pintarCategorias();
});
$("btn-borrar-mio").addEventListener("click", () => {
  if (!actual || !actual.mio || !confirm("¿Borrar este chiste tuyo?")) return;
  const m = leer(CLAVE_MIOS);
  delete m[actual.id];
  escribir(CLAVE_MIOS, m);
  const f = favoritos();
  delete f[actual.id];
  escribir(CLAVE_FAVORITOS, f);
  mazo = mazo.filter((c) => c.id !== actual.id);
  actual = null;
  pintarCategorias();
  otroChiste();
});
$("btn-guardar-mio").addEventListener("click", () => {
  const p = $("mio-p").value.trim();
  const r = $("mio-r").value.trim();
  if (!p || !r) {
    mensajeChistes("Escribe la pregunta y también la respuesta. 😉", "error");
    return;
  }
  const m = leer(CLAVE_MIOS);
  const id = "mio-" + Date.now().toString(36);
  m[id] = { p, r };
  escribir(CLAVE_MIOS, m);
  $("mio-p").value = "";
  $("mio-r").value = "";
  Aprende.sonido.acierto();
  categoria = "mios";
  // El recién inventado sale primero.
  const nuevo = mios().find((c) => c.id === id);
  mazo = [nuevo, ...mezclar(mios().filter((c) => c.id !== id))];
  actual = null;
  pintarCategorias();
  otroChiste();
  mensajeChistes("¡Guardado! Ya está en «Los míos». ¡Cuéntaselo a papá!", "exito");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// ==== Adivinanzas ====

let nivel = "facil";
let ronda = [];
let k = 0;
let aciertos = 0;
let primerIntento = true;
let usoPista = false;

function empezarAdivinanzas(n) {
  nivel = n;
  ronda = mezclar(ADIVINANZAS.filter((a) => a.nivel === n)).slice(0, POR_PARTIDA_ADIVINANZAS);
  k = 0;
  aciertos = 0;
  mostrar("adivinar");
  pintarAdivinanza();
}

// Los versos, con las partes escondidas marcadas (solo al revelar).
function versosHTML(a, marcar) {
  return a.texto
    .map((linea) => {
      let html = esc(linea);
      if (marcar) for (const e of a.escondida || []) html = html.replace(esc(e), `<mark>${esc(e)}</mark>`);
      return `<span class="verso">${html}</span>`;
    })
    .join("");
}

function pintarAdivinanza() {
  const a = ronda[k];
  primerIntento = true;
  usoPista = false;
  $("contador-adivinar").textContent = `${k + 1}/${ronda.length}`;
  $("aciertos-adivinar").textContent = `Aciertos: ${aciertos}`;
  $("versos").innerHTML = versosHTML(a, false);
  $("mensaje-adivinar").textContent = "";
  $("mensaje-adivinar").className = "mensaje-juego";
  $("revelado").hidden = true;
  $("btn-pista").hidden = false;
  $("btn-siguiente-adivinar").hidden = true;
  capi($("capi-adivinar"), "pensando");
  const cont = $("opciones-adivinar");
  cont.innerHTML = "";
  mezclar([a.respuesta, ...a.trampas]).forEach((op) => {
    const b = document.createElement("button");
    b.className = "opcion";
    b.textContent = op;
    b.addEventListener("click", () => responder(b, op));
    cont.appendChild(b);
  });
}

function responder(boton, op) {
  const a = ronda[k];
  if (op !== a.respuesta) {
    primerIntento = false;
    boton.disabled = true;
    boton.classList.add("incorrecta");
    Aprende.sonido.error();
    Aprende.efecto.sacudir(boton);
    capi($("capi-adivinar"), "lengua");
    $("mensaje-adivinar").textContent = `¡Casi! No es ${op}. Lee otra vez y prueba otra.`;
    $("mensaje-adivinar").className = "mensaje-juego error";
    return;
  }
  const cuenta = primerIntento && !usoPista;
  if (cuenta) aciertos++;
  $("aciertos-adivinar").textContent = `Aciertos: ${aciertos}`;
  document.querySelectorAll("#opciones-adivinar .opcion").forEach((b) => (b.disabled = true));
  boton.classList.add("correcta");
  Aprende.sonido.acierto();
  capi($("capi-adivinar"), "feliz");
  Aprende.efecto.rebote($("capi-adivinar"));
  $("mensaje-adivinar").textContent = cuenta ? "¡Adivinaste! 🎉" : usoPista ? "¡Bien! (Con pista no suma, pero vale igual.)" : "¡Ahí está! A la próxima, al primer intento.";
  $("mensaje-adivinar").className = "mensaje-juego exito";
  // La respuesta grande y, si estaba escondida en los versos, dónde.
  $("versos").innerHTML = versosHTML(a, true);
  $("revelado").innerHTML = `<span class="emoji-grande">${a.emoji}</span><strong>¡Es ${esc(a.respuesta)}!</strong>${
    a.escondida ? '<span class="pista-suave">Mira: la respuesta estaba escondida en la adivinanza (en amarillo).</span>' : ""
  }`;
  $("revelado").hidden = false;
  $("btn-pista").hidden = true;
  $("btn-siguiente-adivinar").hidden = false;
  $("btn-siguiente-adivinar").textContent = k === ronda.length - 1 ? "Ver resultado →" : "Siguiente →";
}

function terminarAdivinanzas() {
  const estrellas = Aprende.estrellasPorAciertos(aciertos, ronda.length);
  mostrar("fin");
  $("fin-estrellas").textContent = Aprende.textoEstrellas(estrellas);
  $("fin-felicitacion").textContent =
    estrellas === 3 ? "¡Eres una campeona de las adivinanzas!" : estrellas === 2 ? "¡Muy bien! Tu cabeza está en forma." : estrellas === 1 ? "¡Bien! Cada vez te van a salir más." : "¡Buen intento! Las adivinanzas engañan… ¡prueba otra vez!";
  $("fin-resumen").textContent = `Adivinaste ${aciertos} de ${ronda.length} al primer intento (nivel ${NIVELES_ADIVINANZAS[nivel].nombre}).`;
  Aprende.finDePartida("chistes", nivel, estrellas);
}

$("btn-pista").addEventListener("click", () => {
  usoPista = true;
  $("mensaje-adivinar").textContent = "Pista: " + ronda[k].pista;
  $("mensaje-adivinar").className = "mensaje-juego";
  capi($("capi-adivinar"), "sorprendida");
});
$("btn-siguiente-adivinar").addEventListener("click", () => {
  Aprende.sonido.paso();
  if (k === ronda.length - 1) terminarAdivinanzas();
  else {
    k++;
    pintarAdivinanza();
  }
});
$("btn-salir-adivinar").addEventListener("click", () => mostrar("adivinanzas"));
$("btn-otra-vez").addEventListener("click", () => empezarAdivinanzas(nivel));
$("btn-niveles").addEventListener("click", () => mostrar("adivinanzas"));
document.querySelectorAll(".nivel[data-nivel]").forEach((b) => b.addEventListener("click", () => empezarAdivinanzas(b.dataset.nivel)));

// ==== Pestañas ====

document.querySelectorAll(".pestana").forEach((b) =>
  b.addEventListener("click", () => {
    Aprende.sonido.clic();
    history.replaceState(null, "", b.dataset.pestana === "adivinanzas" ? "#adivinanzas" : location.pathname);
    mostrar(b.dataset.pestana);
  })
);

pintarCategorias();
otroChiste();
mostrar(location.hash === "#adivinanzas" ? "adivinanzas" : "chistes");
