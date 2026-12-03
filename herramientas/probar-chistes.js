// Revisa los datos de Chistes y adivinanzas (js/chistes-datos.js):
// ids únicos, categorías y niveles que existen, 3 trampas distintas que no
// son la respuesta, que las partes "escondidas" estén de verdad en el texto
// y que cada nivel alcance para una partida sin repetir.
// Uso: node herramientas/probar-chistes.js  (última línea: TODO BIEN)

const D = require("../js/chistes-datos.js");
let errores = 0;
const mal = (m) => {
  errores++;
  console.log("❌ " + m);
};

const ids = new Set();
const categorias = new Set(D.CATEGORIAS_CHISTES.map((c) => c.id));
for (const c of D.CHISTES) {
  if (ids.has("c:" + c.id)) mal(`chiste repetido: ${c.id}`);
  ids.add("c:" + c.id);
  if (!categorias.has(c.cat)) mal(`chiste ${c.id}: categoría ${c.cat} no existe`);
  if (!c.p || !c.r) mal(`chiste ${c.id}: le falta la pregunta o el remate`);
  if (c.cat === "ingles" && !c.truco) mal(`chiste ${c.id}: en inglés necesita "truco"`);
  if ((c.p + c.r).length > 190) mal(`chiste ${c.id}: muy largo para ser corto`);
}
for (const cat of categorias) {
  const n = D.CHISTES.filter((c) => c.cat === cat).length;
  if (n < 5) mal(`categoría ${cat}: solo ${n} chistes`);
}

const respuestas = new Set();
for (const a of D.ADIVINANZAS) {
  if (ids.has("a:" + a.id)) mal(`adivinanza repetida: ${a.id}`);
  ids.add("a:" + a.id);
  if (!D.NIVELES_ADIVINANZAS[a.nivel]) mal(`adivinanza ${a.id}: nivel ${a.nivel} no existe`);
  if (respuestas.has(a.respuesta)) mal(`respuesta repetida entre adivinanzas: ${a.respuesta}`);
  respuestas.add(a.respuesta);
  if (a.trampas.length !== 3 || new Set(a.trampas).size !== 3) mal(`adivinanza ${a.id}: necesita 3 trampas distintas`);
  if (a.trampas.includes(a.respuesta)) mal(`adivinanza ${a.id}: una trampa es la respuesta`);
  if (!a.pista || !a.emoji) mal(`adivinanza ${a.id}: le falta pista o emoji`);
  const texto = a.texto.join(" ");
  for (const e of a.escondida || []) if (!texto.includes(e)) mal(`adivinanza ${a.id}: "${e}" no está en el texto`);
}
for (const nivel of Object.keys(D.NIVELES_ADIVINANZAS)) {
  const n = D.ADIVINANZAS.filter((a) => a.nivel === nivel).length;
  if (n < D.POR_PARTIDA_ADIVINANZAS) mal(`nivel ${nivel}: ${n} adivinanzas, hacen falta ${D.POR_PARTIDA_ADIVINANZAS}`);
}

console.log(`${D.CHISTES.length} chistes en ${categorias.size} categorías; ${D.ADIVINANZAS.length} adivinanzas`);
console.log(errores ? `${errores} problemas` : "TODO BIEN");
process.exit(errores ? 1 : 0);
