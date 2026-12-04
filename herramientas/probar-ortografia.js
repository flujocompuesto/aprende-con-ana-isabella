// Prueba los ejercicios de Ortografía (js/ortografia-datos.js).
//   node herramientas/probar-ortografia.js
// Lo importante es no enseñar algo mal:
// - En cada ejercicio, solo UNA forma puede ser una palabra que existe: si la
//   letra equivocada arma otra palabra (vaca/baca, ola/hola, rio/río), no
//   sirve. EXISTEN es la lista de esas palabras (agregar las que aparezcan).
// - Las tildes no se creen: se sacan de la regla (aguda, llana, esdrújula,
//   hiato) y se revisa que la tilde esté en la sílaba que corresponde.
// - Mayúsculas: la buena empieza con mayúscula y no pone mayúscula a días,
//   meses ni idiomas.
// Termina con "TODO BIEN" o con la lista de problemas.

const { REGLAS_ORTO, NIVELES_ORTO, POR_PARTIDA_ORTO, EJERCICIOS_ORTO } = require("../js/ortografia-datos.js");

// Palabras que EXISTEN y que se arman cambiando una letra o la tilde de una
// palabra común. Ninguna puede ser la forma "equivocada" de un ejercicio.
const EXISTEN = new Set(
  `baca vaca bello vello tubo tuvo botar votar bota vota basto vasto sabia savia grabar gravar
  haya aya halla hola ola hecho echo hay ay ahí has as haz hora ora honda onda hasta asta hierba hierva
  casa caza cien sien ciento siento cocer coser abrasar abrazar vez ves voz vos sima cima cegar segar
  cerrar serrar ciervo siervo meses meces losa loza tasa taza poso pozo rosa roza peses peces
  poyo pollo rallo rayo callado cayado valla vaya baya olla hoya malla maya arrollo arroyo huya hulla
  gira jira vienes bienes bacilo vacilo barón varón cabo cavo rebelar revelar acerbo acervo baso vaso
  corro zorra sorra zebra cebra freza fresa ingles inglés rio río frio frío bebe bebé numero número
  ultimo último maquina máquina dolar dólar papa papá mama mamá esta está compas compás sabana sábana
  jugo jugó publico público continuo continúo practico práctico termino término animo ánimo
  coger cojer ojear hojear ora hora`.split(/\s+/).filter(Boolean)
);

const problemas = [];
const revisar = (cond, texto) => {
  if (!cond) problemas.push(texto);
};

const sinTildes = (s) => s.normalize("NFD").replace(/[̀-́]/g, "").normalize("NFC");
const tieneTilde = (s) => /[áéíóú]/.test(s);

// Núcleos de sílaba (las vocales que van juntas en una sílaba): dos fuertes
// (a, e, o) se separan; una í o ú con tilde se separa; débil + otra vocal
// van juntas (ie, ua…). La u de que, qui, gue, gui no suena. La h entre
// vocales no separa la cuenta (bú-ho igual da dos núcleos).
function nucleos(palabra) {
  const p = palabra.toLowerCase().replace(/([qg])u([eéií])/g, "$1$2");
  const fuertes = "aeoáéó";
  const vocales = "aeiouáéíóúü";
  const lista = []; // cada núcleo: { tilde }
  let anterior = null; // la vocal anterior si estaba pegada (o con h en el medio)
  for (let i = 0; i < p.length; i++) {
    const c = p[i];
    if (!vocales.includes(c)) {
      if (c !== "h") anterior = null;
      continue;
    }
    const separa =
      anterior === null ||
      (fuertes.includes(anterior) && fuertes.includes(c)) ||
      "íú".includes(c) ||
      "íú".includes(anterior);
    if (separa) lista.push({ tilde: false });
    if (/[áéíóú]/.test(c)) lista[lista.length - 1].tilde = true;
    anterior = c;
  }
  return lista;
}

const CUENTA_DESDE_EL_FINAL = { aguda: 1, llana: 2, esdrujula: 3 };
const DIAS_MESES_IDIOMAS =
  /\b(Lunes|Martes|Miércoles|Jueves|Viernes|Sábado|Domingo|Enero|Febrero|Marzo|Abril|Mayo|Junio|Julio|Agosto|Septiembre|Octubre|Noviembre|Diciembre|Inglés|Español|Portugués|Francés|Alemán|Italiano|Chino|Japonés)\b/;

const ids = new Set();
for (const ej of EJERCICIOS_ORTO) {
  const donde = `${ej.id}`;
  revisar(!ids.has(ej.id), `${donde}: id repetido`);
  ids.add(ej.id);
  revisar(NIVELES_ORTO[ej.nivel], `${donde}: nivel desconocido`);
  revisar(REGLAS_ORTO[ej.regla], `${donde}: regla desconocida ${ej.regla}`);
  revisar(ej.pista && ej.pista.length <= 90, `${donde}: sin pista o muy larga`);

  if (ej.tipo === "hueco") {
    revisar((ej.hueco.match(/_/g) || []).length === 1, `${donde}: el hueco debe tener un solo _`);
    revisar(new Set(ej.letras).size === ej.letras.length && ej.letras.length >= 2, `${donde}: letras repetidas o pocas`);
    const buenas = ej.letras.filter((l) => ej.hueco.replace("_", l) === ej.palabra);
    revisar(buenas.length === 1, `${donde}: ${buenas.length} letras arman «${ej.palabra}»`);
    for (const l of ej.letras) {
      const formada = ej.hueco.replace("_", l);
      if (formada === ej.palabra) continue;
      revisar(!EXISTEN.has(formada.toLowerCase()), `${donde}: con «${l}» queda «${formada}», que también existe`);
    }
  } else if (ej.tipo === "elige") {
    revisar(ej.opciones.length >= 2 && ej.opciones.length <= 3, `${donde}: entre 2 y 3 opciones`);
    revisar(new Set(ej.opciones).size === ej.opciones.length, `${donde}: opciones repetidas`);
    revisar(ej.opciones.filter((o) => o === ej.palabra).length === 1, `${donde}: la buena debe estar una vez`);
    for (const o of ej.opciones) {
      if (o === ej.palabra) continue;
      revisar(!EXISTEN.has(o.toLowerCase()), `${donde}: «${o}» también existe`);
    }
  } else {
    problemas.push(`${donde}: tipo desconocido`);
  }

  // Tildes: la regla decide, no lo que se escribió.
  if (ej.acento) {
    const p = ej.palabra;
    const terminaVNS = /[aeiouns]$/.test(sinTildes(p));
    const lleva = tieneTilde(p);
    if (ej.acento === "aguda") revisar(lleva === terminaVNS, `${donde}: aguda ${terminaVNS ? "terminada en vocal, n o s: lleva" : "terminada en otra letra: no lleva"} tilde`);
    if (ej.acento === "llana") revisar(lleva === !terminaVNS, `${donde}: llana ${terminaVNS ? "terminada en vocal, n o s: no lleva" : "terminada en otra letra: lleva"} tilde`);
    if (ej.acento === "esdrujula") revisar(lleva, `${donde}: las esdrújulas siempre llevan tilde`);
    if (ej.acento === "hiato") {
      revisar(/[íú]/.test(p), `${donde}: el hiato lleva tilde en la í o la ú`);
      revisar(/[aeiou]h?[íú]|[íú]h?[aeiou]/.test(p), `${donde}: la í o la ú tiene que estar junto a otra vocal`);
    }
    // Que la tilde esté en la sílaba de la regla.
    if (lleva && CUENTA_DESDE_EL_FINAL[ej.acento]) {
      const n = nucleos(p);
      const conTilde = n.findIndex((x) => x.tilde);
      const desdeElFinal = n.length - conTilde;
      revisar(desdeElFinal === CUENTA_DESDE_EL_FINAL[ej.acento], `${donde}: la tilde está en la sílaba ${desdeElFinal} desde el final (${n.length} sílabas)`);
    }
    // Las otras opciones: la misma palabra con la tilde en otro lado o sin tilde.
    for (const o of ej.opciones) revisar(sinTildes(o) === sinTildes(p), `${donde}: «${o}» no es la misma palabra`);
  }

  // Mayúsculas.
  if (ej.regla === "mayusculas" || ej.regla === "minusculas") {
    revisar(/^[A-ZÁÉÍÓÚÑ¿¡]/.test(ej.palabra), `${donde}: la buena empieza con mayúscula`);
    revisar(!DIAS_MESES_IDIOMAS.test(ej.palabra), `${donde}: días, meses e idiomas van con minúscula`);
    for (const o of ej.opciones) revisar(o.toLowerCase() === ej.palabra.toLowerCase(), `${donde}: «${o}» cambia algo más que mayúsculas`);
  }
}

// Que alcancen para una partida y que no sea toda de una sola regla.
for (const nivel of Object.keys(NIVELES_ORTO)) {
  const del = EJERCICIOS_ORTO.filter((x) => x.nivel === nivel);
  revisar(del.length >= POR_PARTIDA_ORTO * 2, `${nivel}: solo ${del.length} ejercicios`);
  revisar(new Set(del.map((x) => x.regla)).size >= 4, `${nivel}: muy pocas reglas distintas`);
}
for (const id of Object.keys(REGLAS_ORTO)) {
  revisar(EJERCICIOS_ORTO.some((x) => x.regla === id), `regla ${id} sin ejercicios`);
}

// La cuenta de sílabas con palabras conocidas (para confiar en ella).
const SILABAS = { murciélago: 4, océano: 4, canción: 2, árbol: 2, azúcar: 3, máquina: 3, búho: 2, país: 2, león: 2, después: 2, policía: 4, pingüino: 3, guitarra: 3 };
for (const [p, n] of Object.entries(SILABAS)) revisar(nucleos(p).length === n, `contar sílabas: «${p}» dio ${nucleos(p).length}, son ${n}`);

if (problemas.length) {
  console.log(problemas.join("\n"));
  console.log(`\n${problemas.length} problema(s)`);
  process.exit(1);
}
const porNivel = Object.keys(NIVELES_ORTO).map((n) => `${n} ${EJERCICIOS_ORTO.filter((x) => x.nivel === n).length}`).join(", ");
console.log(`${EJERCICIOS_ORTO.length} ejercicios (${porNivel}), ${Object.keys(REGLAS_ORTO).length} reglas.`);
console.log("TODO BIEN");
