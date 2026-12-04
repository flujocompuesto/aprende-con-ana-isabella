// Prueba los retos de Ciencias naturales (js/ciencias-datos.js).
//   node herramientas/probar-ciencias.js
// Revisa la forma de cada reto (los datos científicos se revisaron a mano: ver
// el encabezado de ciencias-datos.js): 4 opciones distintas en los quiz,
// verdadero o falso de verdad, que cada cosa a clasificar vaya a un grupo que
// existe y que se usen todos los grupos, pasos para ordenar sin repetir, un
// «¿Sabías que…?» en cada uno y que cada tema alcance para una partida.
// Termina con "TODO BIEN" o con la lista de problemas.

const { TEMAS_CIENCIAS, POR_PARTIDA_CIENCIAS, RETOS_CIENCIAS } = require("../js/ciencias-datos.js");

const problemas = [];
const revisar = (cond, texto) => {
  if (!cond) problemas.push(texto);
};

const ids = new Set();
const preguntas = new Set();
for (const r of RETOS_CIENCIAS) {
  const donde = r.id;
  revisar(!ids.has(r.id), `${donde}: id repetido`);
  ids.add(r.id);
  revisar(TEMAS_CIENCIAS[r.tema], `${donde}: tema desconocido`);
  revisar(r.pregunta && r.pregunta.length <= 110, `${donde}: sin pregunta o muy larga`);
  revisar(!preguntas.has(r.pregunta), `${donde}: pregunta repetida`);
  preguntas.add(r.pregunta);
  revisar(r.dato && r.dato.length >= 15 && r.dato.length <= 140, `${donde}: el «¿Sabías que…?» falta o es muy largo`);
  if (r.tipo === "quiz") {
    revisar(r.opciones.length === 4, `${donde}: ${r.opciones.length} opciones`);
    revisar(new Set(r.opciones.map((o) => o.toLowerCase())).size === r.opciones.length, `${donde}: opciones repetidas`);
  } else if (r.tipo === "vf") {
    revisar(typeof r.verdad === "boolean", `${donde}: verdad debe ser true o false`);
  } else if (r.tipo === "clasifica") {
    revisar(r.grupos.length >= 2 && r.grupos.length <= 5, `${donde}: entre 2 y 5 grupos`);
    revisar(r.items.length >= 4 && r.items.length <= 6, `${donde}: entre 4 y 6 cosas`);
    revisar(r.items.every(([, g]) => r.grupos.includes(g)), `${donde}: una cosa va a un grupo que no existe`);
    revisar(r.grupos.every((g) => r.items.some(([, x]) => x === g)), `${donde}: un grupo queda vacío`);
    revisar(new Set(r.items.map(([c]) => c)).size === r.items.length, `${donde}: cosas repetidas`);
  } else if (r.tipo === "ordena") {
    revisar(r.pasos.length >= 3 && r.pasos.length <= 5, `${donde}: entre 3 y 5 pasos`);
    revisar(new Set(r.pasos).size === r.pasos.length, `${donde}: pasos repetidos`);
  } else {
    problemas.push(`${donde}: tipo desconocido ${r.tipo}`);
  }
}

for (const [id, tema] of Object.entries(TEMAS_CIENCIAS)) {
  const del = RETOS_CIENCIAS.filter((r) => r.tema === id);
  revisar(del.length >= POR_PARTIDA_CIENCIAS + 4, `${id}: solo ${del.length} retos`);
  revisar(new Set(del.map((r) => r.tipo)).size >= 3, `${id}: hacen falta al menos 3 tipos de reto`);
  revisar(del.filter((r) => r.tipo === "vf" && !r.verdad).length >= 1, `${id}: falta algún «falso»`);
  revisar(tema.nombre && tema.icono && tema.detalle, `${id}: tema incompleto`);
}

if (problemas.length) {
  console.log(problemas.join("\n"));
  console.log(`\n${problemas.length} problema(s)`);
  process.exit(1);
}
console.log(`${RETOS_CIENCIAS.length} retos en ${Object.keys(TEMAS_CIENCIAS).length} temas.`);
console.log("TODO BIEN");
